import { spawnSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const repository = "Motion-Provider/motion-provider";
const apps = ["landing", "docs", "playground"];
const deploymentStates = new Set([
  "cancelled", "error", "failure", "inactive", "in_progress", "pending", "queued", "success",
]);
const isSha = (value) =>
  typeof value === "string" && /^[a-f0-9]{40}$/.test(value);

export function isDeploymentPlanningEvent(env) {
  return (
    env.GITHUB_REPOSITORY === repository &&
    env.GITHUB_EVENT_NAME === "push" &&
    env.GITHUB_REF === "refs/heads/main" &&
    env.RELEASE_RUN !== "true" &&
    env.NETLIFY_DEPLOY_ENABLED === "true"
  );
}

async function* readDeploymentPages(path, { token, fetchPage }) {
  const url = new URL(
    `/repos/${repository}/deployments${path}`,
    "https://api.github.com",
  );
  url.searchParams.set("per_page", "100");

  for (let page = 1; ; page += 1) {
    url.searchParams.set("page", String(page));
    let response;
    try {
      response = await fetchPage(url.toString(), {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
        redirect: "error",
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new Error(`GitHub request failed for ${url.pathname}.`);
    }
    if (!response.ok) {
      throw new Error(`GitHub returned HTTP ${response.status} for ${url.pathname}.`);
    }
    const records = await response.json().catch(() => null);
    if (!Array.isArray(records)) {
      throw new Error(`GitHub returned an invalid list for ${url.pathname}.`);
    }
    yield* records;
    if (!/;\s*rel="next"/.test(response.headers.get("link") ?? "")) return;
  }
}

export async function findDeploymentBaseline(app, { token, fetchPage = fetch }) {
  if (!apps.includes(app)) throw new Error("Unknown production application.");
  if (!token) throw new Error("A GitHub token with deployments: read is required.");
  const environment = `production-${app}`;
  const options = { token, fetchPage };

  // GitHub lists the newest deployments first. A previously successful deployment
  // may later be marked inactive, so look through its status history.
  for await (const deployment of readDeploymentPages(
    `?environment=${environment}`,
    options,
  )) {
    if (
      !Number.isSafeInteger(deployment?.id) ||
      deployment.id <= 0 ||
      !isSha(deployment.sha) ||
      deployment.environment !== environment
    ) {
      throw new Error(`GitHub returned an invalid deployment for ${environment}.`);
    }
    for await (const status of readDeploymentPages(
      `/${deployment.id}/statuses`,
      options,
    )) {
      if (!deploymentStates.has(status?.state)) {
        throw new Error(`GitHub returned an invalid status for deployment ${deployment.id}.`);
      }
      if (status.state === "success") return deployment.sha;
    }
  }
  return null;
}

export function parseAffectedTasks(stdout) {
  let report;
  try {
    report = JSON.parse(stdout);
  } catch {
    throw new Error("Turbo returned invalid dry-run JSON.");
  }
  if (
    !Array.isArray(report?.tasks) ||
    report.tasks.some((entry) => {
      const { taskId, package: workspace, task } = entry ?? {};
      return (
        typeof taskId !== "string" ||
        typeof workspace !== "string" ||
        workspace.length === 0 ||
        typeof task !== "string" ||
        task.length === 0 ||
        taskId !== `${workspace}#${task}`
      );
    })
  ) {
    throw new Error("Turbo returned an invalid dry-run task list.");
  }
  return new Set(report.tasks.map(({ taskId }) => taskId));
}

export async function planDeployments(
  target,
  { getBaseline, compareBaseline, getAffectedTasks },
) {
  if (!isSha(target)) throw new Error("A full target commit SHA is required.");
  const baselines = await Promise.all(apps.map(getBaseline));
  const comparisons = new Map();
  const decisions = apps.map((app, index) => {
    const baseline = baselines[index];
    const row = { app, baseline, target };
    if (baseline === null) return { ...row, reason: "no successful deployment" };
    if (!isSha(baseline)) throw new Error(`Invalid production baseline for ${app}.`);

    if (!comparisons.has(baseline)) {
      const reason = compareBaseline(baseline, target);
      const tasks = reason ? new Set() : getAffectedTasks(baseline, target);
      comparisons.set(baseline, { reason, tasks });
    }
    const { reason, tasks } = comparisons.get(baseline);
    return {
      ...row,
      reason: reason ?? (tasks.has(`${app}#build`) ? "build affected" : "build unaffected"),
    };
  });
  const include = decisions
    .filter(({ reason }) => reason !== "build unaffected")
    .map((row) => ({ ...row, baseline: row.baseline ?? "" }));
  return { decisions, matrix: { include }, hasChanges: include.length > 0 };
}

function runCommand(command, args, { cwd, env, statuses = [0], shell = false }) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    env,
    maxBuffer: 32 * 1024 * 1024,
    shell,
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.error || !statuses.includes(result.status)) {
    throw new Error(`${command} ${args.join(" ")} failed (${result.error?.code ?? result.status ?? result.signal}).`);
  }
  return result;
}

export function gitAndTurbo(env, cwd = process.cwd()) {
  const git = (args, statuses) => runCommand("git", args, { cwd, env, statuses });
  return {
    checkoutSha: () => git(["rev-parse", "HEAD"]).stdout.trim(),
    compareBaseline(baseline, target) {
      if (git(["rev-parse", "--verify", "--quiet", `${baseline}^{commit}`], [0, 1]).status === 1) {
        return "baseline unavailable in history";
      }
      if (git(["merge-base", "--is-ancestor", baseline, target], [0, 1]).status === 1) {
        return "baseline is not an ancestor";
      }
      return null;
    },
    getAffectedTasks(baseline, target) {
      const args = ["--no-install", "turbo", "run", "build", "--affected", "--dry=json"];
      const turboEnv = { ...env, TURBO_SCM_BASE: baseline, TURBO_SCM_HEAD: target };
      const { stdout } = process.platform === "win32"
        ? runCommand(`npx ${args.join(" ")}`, [], { cwd, env: turboEnv, shell: true })
        : runCommand("npx", args, { cwd, env: turboEnv });
      return parseAffectedTasks(stdout);
    },
  };
}

export async function runDeploymentPlanner(
  env,
  { fetchPage = fetch, cwd } = {},
) {
  if (!isDeploymentPlanningEvent(env)) {
    throw new Error("Deployment planning requires an enabled push to the repository’s main branch.");
  }
  const {
    GITHUB_TOKEN: token,
    GITHUB_SHA: target,
    GITHUB_OUTPUT: output,
    GITHUB_STEP_SUMMARY: summary,
  } = env;
  if (!output || !summary) throw new Error("GitHub Actions output and summary paths are required.");
  // Git and Turbo only need the checkout. Keep the API credential out of child processes.
  const commandEnv = { ...env };
  delete commandEnv.GITHUB_TOKEN;
  const tooling = gitAndTurbo(commandEnv, cwd);
  if (!isSha(target) || tooling.checkoutSha() !== target) {
    throw new Error("The checked-out commit does not match the target SHA.");
  }
  const plan = await planDeployments(target, {
    ...tooling,
    getBaseline: (app) => findDeploymentBaseline(app, { token, fetchPage }),
  });

  const rows = plan.decisions.map(({ app, reason, baseline, target: sha }) =>
    `| ${app} | ${reason} | ${baseline ?? "—"} | ${sha} |`,
  );
  appendFileSync(summary, [
    "## Website deployment plan",
    "",
    "| App | Reason | Baseline SHA | Target SHA |",
    "| --- | --- | --- | --- |",
    ...rows,
    "",
  ].join("\n"));
  appendFileSync(output, `matrix=${JSON.stringify(plan.matrix)}\nhas_changes=${plan.hasChanges}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runDeploymentPlanner(process.env).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
