import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  gitAndTurbo,
  planDeployments,
  runDeploymentPlanner,
} from "../../scripts/src/plan-deployments.mjs";

const source = fileURLToPath(new URL("../..", import.meta.url));
const all = ["landing", "docs", "playground"];
const playgroundEditor = "apps/playground/src/features/islands/island-editor.tsx";
const docsArticle = "docs/getting-started/installation.mdx";

function createFixture(t) {
  const tmp = realpathSync(tmpdir());
  const prefix = "motion-deploy-test-";
  const cwd = mkdtempSync(join(tmp, prefix));
  t.after(() => {
    const target = realpathSync(cwd);
    assert.equal(dirname(target), tmp);
    assert.ok(basename(target).startsWith(prefix));
    rmSync(target, { recursive: true, force: true, maxRetries: 3 });
  });

  const env = { ...process.env, TURBO_TELEMETRY_DISABLED: "1" };
  const git = (...args) => execFileSync("git", [
    "-c", "user.name=Selector fixture",
    "-c", "user.email=selector@example.invalid",
    "-c", "commit.gpgsign=false",
    "-c", `core.hooksPath=${join(cwd, "no-hooks")}`,
    ...args,
  ], { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: source, encoding: "utf8" })
    .split("\0")
    .filter(Boolean);
  for (const path of new Set([...tracked, "apps/playground/turbo.json"])) {
    const destination = join(cwd, path);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(source, path), destination);
  }

  git("init", "-q", "-b", "main");
  git("add", "--all");
  git("commit", "-qm", "Baseline");
  symlinkSync(resolve(source, "node_modules"), join(cwd, "node_modules"), "junction");

  const tooling = gitAndTurbo(env, cwd);
  const base = tooling.checkoutSha();
  function change(path, parent = base) {
    git("checkout", "-q", "--detach", parent);
    appendFileSync(join(cwd, path), "\n");
    git("add", "--", path);
    git("commit", "-qm", `Change ${path}`);
    return tooling.checkoutSha();
  }
  return { base, change, cwd, env, tooling };
}

test("the pinned Turbo selector follows the website build inputs in a temporary checkout", async (t) => {
  const { base, change, cwd, env, tooling } = createFixture(t);
  const cases = [
    ["apps/landing/src/pages/showcase/2.tsx", ["landing"]],
    [docsArticle, ["docs"]],
    [playgroundEditor, ["playground"]],
    ["docs/examples/learn/animating-lists/1.tsx", ["landing", "docs"]],
    ["apps/docs/src/data/learnCards.data.ts", ["landing", "docs"]],
    ["packages/ui/src/wordmark.tsx", ["landing", "docs"]],
    ["packages/motion-provider/src/config.ts", all],
    ["public/favicon/favicon.ico", all],
    ["scripts/src/sync-favicons.mjs", all],
    ["package-lock.json", all],
    ["turbo.json", all],
    ["README.md", []],
    ["public/brand-lockup.png", ["docs", "playground"]],
    ["public/assets/backgrounds/motion-chain-illustration.webp", ["landing", "playground"]],
    ["apps/playground/src/features/islands/island-preview.tsx", ["landing", "playground"]],
  ];
  for (const [file, expected] of cases) {
    await t.test(file, async () => {
      const target = change(file);
      const plan = await planDeployments(target, { ...tooling, getBaseline: () => base });
      assert.deepEqual(plan.matrix.include.map(({ app }) => app), expected);
    });
  }

  const failedDocs = change(docsArticle);
  const target = change(playgroundEditor, failedDocs);
  const output = join(cwd, "github-output");
  const summary = join(cwd, "github-summary");
  const plannerEnv = {
    ...env,
    GITHUB_REPOSITORY: "Motion-Provider/motion-provider",
    GITHUB_EVENT_NAME: "push",
    GITHUB_REF: "refs/heads/main",
    GITHUB_SHA: target,
    GITHUB_TOKEN: "fixture-token",
    GITHUB_OUTPUT: output,
    GITHUB_STEP_SUMMARY: summary,
    NETLIFY_DEPLOY_ENABLED: "true",
    RELEASE_RUN: "false",
  };

  await t.test("failed Docs then Playground change, using the real output entry point", async () => {
    const fetchPage = async (input) => {
      const url = new URL(input);
      const environment = url.searchParams.get("environment");
      if (environment === "production-docs") {
        return Response.json([
          { id: 2, sha: failedDocs, environment },
          { id: 1, sha: base, environment },
        ]);
      }
      if (environment) return Response.json([{ id: 3, sha: failedDocs, environment }]);
      return Response.json([{ state: url.pathname.endsWith("/2/statuses") ? "failure" : "success" }]);
    };
    await runDeploymentPlanner(plannerEnv, { cwd, fetchPage });
    const [matrix, hasChanges] = readFileSync(output, "utf8").trim().split("\n");
    assert.equal(hasChanges, "has_changes=true");
    assert.deepEqual(JSON.parse(matrix.slice("matrix=".length)).include, [
      { app: "docs", baseline: base, target, reason: "build affected" },
      { app: "playground", baseline: failedDocs, target, reason: "build affected" },
    ]);
    const markdown = readFileSync(summary, "utf8");
    assert.ok(markdown.includes(`| landing | build unaffected | ${failedDocs} | ${target} |`));
    assert.ok(markdown.includes(`| docs | build affected | ${base} | ${target} |`));
  });

  await t.test("first deploy and invalid history", async () => {
    const first = await planDeployments(target, { ...tooling, getBaseline: () => null });
    assert.deepEqual(first.matrix.include.map(({ app }) => app), all);
    const unrelated = change("README.md");
    assert.equal(tooling.compareBaseline(target, unrelated), "baseline is not an ancestor");
    assert.equal(tooling.compareBaseline("0".repeat(40), unrelated), "baseline unavailable in history");
    await assert.rejects(runDeploymentPlanner(plannerEnv, {
      cwd,
      fetchPage: () => assert.fail("A mismatched checkout must fail before reading history"),
    }), /checked-out commit does not match/);
  });
});
