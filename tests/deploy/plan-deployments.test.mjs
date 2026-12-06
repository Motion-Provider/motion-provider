import assert from "node:assert/strict";
import test from "node:test";
import {
  findDeploymentBaseline,
  isDeploymentPlanningEvent,
  parseAffectedTasks,
  planDeployments,
} from "../../scripts/src/plan-deployments.mjs";

const base = "a".repeat(40);
const older = "b".repeat(40);
const head = "c".repeat(40);
const token = "fixture-token";

const validEvent = {
  GITHUB_REPOSITORY: "Motion-Provider/motion-provider",
  GITHUB_EVENT_NAME: "push",
  GITHUB_REF: "refs/heads/main",
  NETLIFY_DEPLOY_ENABLED: "true",
  RELEASE_RUN: "false",
};

test("only an enabled direct push to main can plan deployments", () => {
  assert.equal(isDeploymentPlanningEvent(validEvent), true);
  for (const change of [
    { GITHUB_REPOSITORY: "another-owner/motion-provider" },
    { GITHUB_EVENT_NAME: "pull_request" },
    { GITHUB_EVENT_NAME: "workflow_dispatch" },
    { GITHUB_REF: "refs/tags/v1.0.2" },
    { GITHUB_REF: "refs/heads/topic" },
    { NETLIFY_DEPLOY_ENABLED: "" },
    { NETLIFY_DEPLOY_ENABLED: "TRUE" },
    { RELEASE_RUN: "true" },
  ]) {
    assert.equal(isDeploymentPlanningEvent({ ...validEvent, ...change }), false);
  }
});

test("paginates deployments and statuses until it finds a successful SHA", async () => {
  const next = { link: '<https://api.github.com/next?per_page=100&page=2>; rel="next"' };
  const deployment = (id, sha) => ({ id, sha, environment: "production-docs" });
  const expected = [
    ["deployments", "1", [deployment(30, head), deployment(29, head)], next],
    ["30/statuses", "1", [{ state: "queued" }, { state: "pending" }]],
    ["29/statuses", "1", [{ state: "failure" }, { state: "cancelled" }]],
    ["deployments", "2", [deployment(28, base), deployment(27, older)]],
    ["28/statuses", "1", [{ state: "inactive" }], next],
    ["28/statuses", "2", [{ state: "success" }]],
  ];
  const fetchPage = async (input, options) => {
    const url = new URL(input);
    const [suffix, page, records, headers] = expected.shift();
    assert.equal(url.origin, "https://api.github.com");
    assert.ok(url.pathname.endsWith(`/${suffix}`), url.pathname);
    assert.equal(url.searchParams.get("page"), page);
    assert.equal(url.searchParams.get("per_page"), "100");
    if (suffix === "deployments") {
      assert.equal(url.searchParams.get("environment"), "production-docs");
    }
    assert.equal(options.headers.Authorization, `Bearer ${token}`);
    return Response.json(records, { headers });
  };
  assert.equal(await findDeploymentBaseline("docs", { token, fetchPage }), base);
  assert.equal(expected.length, 0);
});

test("distinguishes empty or unsuccessful history from REST errors", async () => {
  const empty = async () => Response.json([]);
  assert.equal(await findDeploymentBaseline("docs", { token, fetchPage: empty }), null);
  const unsuccessful = async (url) => new URL(url).pathname.endsWith("/statuses")
    ? Response.json([{ state: "error" }, { state: "in_progress" }])
    : Response.json([{ id: 9, sha: base, environment: "production-docs" }]);
  assert.equal(await findDeploymentBaseline("docs", { token, fetchPage: unsuccessful }), null);
  for (const status of [403, 404, 429, 500]) {
    await assert.rejects(findDeploymentBaseline("docs", {
      token,
      fetchPage: async () => new Response(token, { status }),
    }), { message: new RegExp(`GitHub returned HTTP ${status} for`) });
  }
  await assert.rejects(findDeploymentBaseline("docs", {
    token,
    fetchPage: async () => { throw new Error(token); },
  }), { message: /^GitHub request failed for [^\s]+\.$/ });
  await assert.rejects(findDeploymentBaseline("docs", {
    token,
    fetchPage: async () => Response.json({ unexpected: [] }),
  }), /invalid list/);
  await assert.rejects(findDeploymentBaseline("docs", {
    token,
    fetchPage: async () => Response.json([{ id: 9, sha: "main", environment: "production-docs" }]),
  }), /invalid deployment/);
  await assert.rejects(findDeploymentBaseline("docs", {
    token,
    fetchPage: async (url) => url.includes("/statuses")
      ? new Response("API error", { status: 503 })
      : Response.json([{ id: 9, sha: base, environment: "production-docs" }]),
  }), /HTTP 503.*statuses/);
  await assert.rejects(findDeploymentBaseline("docs", {
    token,
    fetchPage: async (url) => url.includes("/statuses")
      ? Response.json([{ state: "unknown" }])
      : Response.json([{ id: 9, sha: base, environment: "production-docs" }]),
  }), /invalid status/);
});

test("runs Turbo once per distinct baseline and only matches exact app build task IDs", async () => {
  const calls = [];
  const plan = await planDeployments(head, {
    getBaseline: (app) => app === "docs" ? older : base,
    compareBaseline: () => null,
    getAffectedTasks(baseline, target) {
      calls.push([baseline, target]);
      return new Set(baseline === older
        ? ["docs#build", "landing#build"]
        : ["playground#build", "docs#build", "extra-landing#build", "landing#typecheck"]);
    },
  });
  assert.deepEqual(calls, [[base, head], [older, head]]);
  assert.deepEqual(plan.matrix.include, [
    { app: "docs", baseline: older, target: head, reason: "build affected" },
    { app: "playground", baseline: base, target: head, reason: "build affected" },
  ]);
  assert.equal(plan.hasChanges, true);
  assert.equal(plan.decisions[0].reason, "build unaffected");
});

test("selects missing, unreachable and non-ancestor baselines conservatively", async () => {
  const plan = await planDeployments(head, {
    getBaseline: (app) => ({ landing: null, docs: base, playground: older })[app],
    compareBaseline: (sha) => sha === base ? "baseline unavailable in history" : "baseline is not an ancestor",
    getAffectedTasks: () => assert.fail("Turbo must not compare missing or divergent history"),
  });
  assert.deepEqual(plan.matrix.include.map(({ app, reason }) => [app, reason]), [
    ["landing", "no successful deployment"],
    ["docs", "baseline unavailable in history"],
    ["playground", "baseline is not an ancestor"],
  ]);
  assert.equal(plan.matrix.include[0].baseline, "");
});

test("returns an empty matrix when all healthy baselines are unaffected", async () => {
  const plan = await planDeployments(head, {
    getBaseline: () => base,
    compareBaseline: () => null,
    getAffectedTasks: () => new Set(),
  });
  assert.deepEqual(plan.matrix, { include: [] });
  assert.equal(plan.hasChanges, false);
});

test("validates Turbo output and propagates command failures", async () => {
  assert.deepEqual(parseAffectedTasks('{"tasks":[]}'), new Set());
  assert.deepEqual(parseAffectedTasks('{"tasks":[{"taskId":"docs#build","package":"docs","task":"build"}]}'), new Set(["docs#build"]));
  assert.throws(() => parseAffectedTasks("Turbo error"), /invalid dry-run JSON/);
  for (const raw of ["{}", '{"tasks":[null]}', '{"tasks":[{"taskId":"docs#build","package":"landing","task":"build"}]}']) {
    assert.throws(() => parseAffectedTasks(raw), /invalid dry-run task list/);
  }
  await assert.rejects(planDeployments(head, {
    getBaseline: () => base,
    compareBaseline: () => null,
    getAffectedTasks: () => { throw new Error("Turbo failed"); },
  }), /Turbo failed/);
});
