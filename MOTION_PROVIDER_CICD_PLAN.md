# Motion Provider · CI/CD execution plan

**Goal** — Publish only the affected static applications from a validated push to `main`. Build each selected app once, upload its verified output to its existing Netlify project, and recover independently after a failed deployment.

**Codex assignment** — Work in milestone order. Inspect the developer’s local changes before editing. Mark a task complete only with evidence. Report any pending account settings separately. Preserve the existing npm release contract, branch protection, DNS and Netlify projects. Do not print credentials or commit generated output.

## Configure GitHub first

Open [Settings → Environments](https://github.com/Motion-Provider/motion-provider/settings/environments). Create the following environments. Under **Deployment branches and tags**, select **Selected branches and tags** and add a branch rule for `main` only. Leave required reviewers disabled for unattended deployment.

| GitHub environment | Environment secret | Environment variable | Production host |
| --- | --- | --- | --- |
| `production-landing` | `NETLIFY_AUTH_TOKEN` | `NETLIFY_SITE_ID` = Landing project ID | `motionprovider.dev` |
| `production-docs` | `NETLIFY_AUTH_TOKEN` | `NETLIFY_SITE_ID` = Docs project ID | `docs.motionprovider.dev` |
| `production-playground` | `NETLIFY_AUTH_TOKEN` | `NETLIFY_SITE_ID` = Playground project ID | `playground.motionprovider.dev` |

Use **Add environment secret** for a dedicated, expiring [Netlify personal access token](https://app.netlify.com/user/applications). Use **Add environment variable** for each project ID. A single token may be entered in all three environments if it has access to all three projects. That token retains its Netlify account permissions across sites. GitHub environment boundaries control when a job can read it.

Keep the token out of repository secrets, `npm-release`, build jobs, public environment variables and local files in Git. Local CLI login is sufficient for local checks only. Leave the repository variable `NETLIFY_DEPLOY_ENABLED` unset until cutover.

## Verified baseline · 5 December 2026

[main at a2f66b9](https://github.com/Motion-Provider/motion-provider/commit/a2f66b90206acc0c9cb7e0c60a989bedde220aab) · `chore(release): prepare motion-provider 1.0.2 (#9)` · [CI #17 passed](https://github.com/Motion-Provider/motion-provider/actions/runs/47576430141). This run validates the existing package checks. It does not prove that all three sites exported successfully.

| Workspace | Source at reviewed commit | Required publish directory |
| --- | --- | --- |
| `landing` | [Next.js static export](https://github.com/Motion-Provider/motion-provider/blob/a2f66b90206acc0c9cb7e0c60a989bedde220aab/apps/landing/next.config.ts) | `apps/landing/out` |
| `docs` | [Astro static build](https://github.com/Motion-Provider/motion-provider/blob/a2f66b90206acc0c9cb7e0c60a989bedde220aab/apps/docs/astro.config.mjs) | `apps/docs/dist` |
| `playground` | [Next config](https://github.com/Motion-Provider/motion-provider/blob/a2f66b90206acc0c9cb7e0c60a989bedde220aab/apps/playground/next.config.ts) still defines a favicon rewrite and lacks static export. [Home page](https://github.com/Motion-Provider/motion-provider/blob/a2f66b90206acc0c9cb7e0c60a989bedde220aab/apps/playground/src/app/page.tsx) declares hourly revalidation. | `apps/playground/out` |

The developer reports a successful local Playground export and three configured TOML files. The reviewed commit contained none of the three app-level `netlify.toml` files, no root TOML and no root `netlify-cli` dependency. Treat local work as pending reconciliation. The local CLI session and dashboard settings were outside this review.

## Architecture and file map

Extend [CI](https://github.com/Motion-Provider/motion-provider/blob/a2f66b90206acc0c9cb7e0c60a989bedde220aab/.github/workflows/ci.yml) with a planning job after `required-ci` succeeds. A matrix then calls the local reusable deployment workflow once per selected app. This keeps the original push SHA throughout the pipeline. Keep the deployment workflow callable only through `workflow_call`.

| File | Responsibility |
| --- | --- |
| `.github/workflows/ci.yml` | Add the planning job and per-app matrix. Scope cancellation appropriately. Preserve all five existing required jobs, release inputs and artifact outputs. |
| `.github/workflows/deploy.yml` | Accept one app per call. Build and validate it, then publish its artifact in a separate environment-bound job. |
| `scripts/src/plan-deployments.mjs` | Resolve per-app baselines, run Turbo dry runs and emit an allowlisted matrix with selection reasons. |
| `tests/deploy/plan-deployments.test.mjs` | Exercise selection, missing history, failures and event guards using Node’s test runner and fixtures. |
| `turbo.json`, `apps/*/turbo.json` | Preserve existing inputs and correct only demonstrated dependency gaps. |
| `apps/*/netlify.toml`, Playground config and page | Reconcile local edits and verify static export behavior. |
| `package.json`, `package-lock.json`, `.gitignore` | Pin the CLI, lock dependencies and ignore local Netlify state. |
| `.github/workflows/release.yml` | Leave unchanged. Verify its reusable CI call and `npm-release` environment still work. |

## M1 · Reconcile the working tree and prove the export

- [x] Fetch `origin/main`. Record `git rev-parse origin/main`, `git status --short --untracked-files=all`, staged changes and unstaged changes. Compare the local branch with the latest remote SHA. Preserve local work.
- [ ] Inspect all three TOML files. Confirm the repository root is the base, each project selects its own workspace, and publish paths match the table. Check ignored files with `git check-ignore -v` if needed.
- [x] Confirm Playground uses `output: "export"`. Remove any remaining reliance on runtime revalidation or Next.js rewrites. Preserve favicon behavior with a static file or the existing Netlify rule. Check image handling and any dynamic routes.
- [x] Ignore `.netlify/` at every workspace depth. Keep TOML files tracked. Pin the CLI at the root with `npm install --save-dev --save-exact netlify-cli` if absent. Review the lockfile diff.
- [x] Use the CI versions of Node and npm, currently `24.22.2` and `12.2.3`. Run the following in a clean checkout containing the reconciled changes.

```bash
npm ci --no-audit --no-fund
npx turbo run build --filter=landing --filter=docs --filter=playground --force
npx netlify sites:list
```

**Accept** — All three publish directories contain a fresh, nonempty `index.html` and their referenced assets. Confirm the project IDs against the intended domains. The reviewed diff includes the local configuration and excludes CLI state, tokens and generated output.

### M1 evidence

- The fetch confirmed `origin/main` at `a2f66b90206acc0c9cb7e0c60a989bedde220aab`. Local `main` was at `5c626176038dce5b47b84e38ad181b37720028ee`, 10 commits ahead and zero behind. The staged and unstaged diffs were empty. The plan and the three app-level `netlify.toml` files were the only untracked files.
- Netlify’s local config resolver selected each original TOML when given its workspace as the package directory. It resolved the repository root as the build directory and all three publish paths as specified above. The three TOMLs were staged with their original contents. `git check-ignore -v` confirmed the `.netlify/` rule at the root and across workspace depths.
- The existing exact root pin is `netlify-cli@27.23.0`. The first clean build showed that `@motion/ui` could compile before `motion-provider`. Declaring the existing peer as a development dependency gives Turbo a build edge. npm added that dependency to the lockfile and synchronized the existing `motion-provider` workspace version from `1.0.1` to `1.0.2`. The resolved Netlify CLI version stayed at `27.23.0`.
- In a fresh checkout with those changes, `npm ci --no-audit --no-fund` and the forced Turbo build passed under Node `24.22.2` and npm `12.2.3`. The three fresh index files were 138,654 bytes (Landing), 144,638 bytes (Docs), and 83,689 bytes (Playground). Node checks verified the local HTML and CSS asset references, Landing’s `/showcase/2`, Docs’ `/getting-started/installation`, and all six Playground islands, the favicon, and the manifest. All 40 existing release tests passed.
- The authenticated site lookup used `npx --no-install netlify sites:list --filter=landing --json` to bypass the CLI’s interactive workspace selection. Docs and Playground matched their intended domains. M1 acceptance remains open pending the Landing domain mapping and the dashboard settings below.

### Manual dashboard configuration

| Project | Read-only observation | Pending confirmation |
| --- | --- | --- |
| Landing | `motionprovider.netlify.app` is linked to this repository with the root base, `apps/landing` as the package directory, and `apps/landing/out` as the publish directory. Netlify did not list `motionprovider.dev` on the project, and the HTTPS check could not resolve the apex hostname. | Confirm the intended custom domain on the existing Landing project before accepting its ID. |
| Docs | The project ID matches `docs.motionprovider.dev`. Netlify reports an unset base and package directory, with `out` as the publish directory. | Confirm the root base, set or verify the `apps/docs` package directory, and verify `apps/docs/dist` as the effective publish directory. |
| Playground | The project ID matches `playground.motionprovider.dev`. The project list did not report base, package, or publish settings. | Verify the root base, `apps/playground` package directory, and `apps/playground/out` publish directory. |

The three GitHub environments described above are manual setup. Keep `NETLIFY_DEPLOY_ENABLED` unset until authorized cutover. No dashboard settings were changed during M1.

## M2 · Select only affected applications

- [ ] Verify the locked Turbo version supports `futureFlags.affectedUsingTaskInputs`. Enable it and retain `^build`, global favicon inputs, Docs’ root `docs/**` and Landing’s selected learning inputs. Audit root assets and cross-workspace imports against the actual graph.
- [ ] Fetch complete history in the planning job with `fetch-depth: 0`. Give it `contents: read` and `deployments: read`. Never give it a Netlify token.
- [ ] Query GitHub deployments by environment. Page through statuses to find each app’s last successful production SHA. Ignore failed, pending and cancelled attempts. Distinguish an empty history from an API error. Fail visibly on permission or API errors.
- [ ] For each distinct baseline, set `TURBO_SCM_BASE` to that SHA and `TURBO_SCM_HEAD` to the validated push SHA. Run `npx turbo run build --affected --dry=json`. Match exact task IDs such as `docs#build` against the corresponding app. Select an app conservatively if its baseline is absent, unreachable or no longer an ancestor.
- [ ] Emit an allowlisted JSON matrix and a separate `has_changes` output. Skip the matrix before expansion when empty. Include app, reason, baseline and target SHA in the job summary. Reject malformed output.
- [ ] Add deterministic tests to the existing validation job. Verify cross-workspace cases against real Turbo dry runs in a temporary checkout. If Turbo misses an external input, add a narrow explicit check for that input and a regression test.

**Accept** — The selection table below passes. A failed Docs deployment remains eligible on the next push, even if that push changes only Playground.

## M3 · Connect the existing CI gate

- [ ] Add the planning job with `needs: required-ci`. Run it only for a successful direct `push` to `refs/heads/main` in `Motion-Provider/motion-provider`, with `inputs.release != true` and repository variable `NETLIFY_DEPLOY_ENABLED == 'true'`.
- [ ] Exclude pull requests, tags, manual CI runs and release calls. Keep deployment outside the `required-ci` dependency list. Preserve the `release` and `release-tag` inputs and all four package outputs. Avoid `secrets: inherit`.
- [ ] Grant the caller the read permissions needed by the reusable workflow. Pin actions to reviewed full SHAs as in current CI. Check out `github.sha` with persisted credentials disabled.
- [ ] Scope the existing workflow cancellation so a later push cannot interrupt a production upload. Preserve PR cancellation. Serialize publishing per app with `cancel-in-progress: false`. Check the current `main` SHA before publishing and reject stale runs without recording a successful deployment.

**Accept** — A failed required job blocks publishing. CI and npm releases run with deployment disabled. A manual release from `main` triggers no website upload.

## M4 · Build once and publish verified files

- [ ] Call `./.github/workflows/deploy.yml` once per selected app with `strategy.fail-fast: false`. Validate the app name, map it to the fixed publish directory, and use pinned tooling and `npm ci`. Execute `npx turbo run build --filter="$APP"` for each selected app. Keep production credentials out of builds. Supply any required public build values explicitly and include them in Turbo’s hashed inputs.
- [ ] Validate the selected directory, HTML, static assets and representative route. Upload one immutable artifact per app and SHA. Fail on missing files. Include any required hidden public files deliberately. Exclude `.next`, source files and secrets.
- [ ] Within each reusable workflow, make the publish job depend only on its own build. Check out the same SHA, install locked tooling before restoring the artifact, and keep credentials out of installation.
- [ ] In the publish job, bind `environment: production-<app>` using the allowlisted app name. Restore only the matching artifact to its expected path. Use the pinned CLI and check the project ID against its intended hostname. Expose the token only to the Netlify steps.
- [ ] Run the command below from the repository root. Set `APP` and `PUBLISH_DIR` from the fixed mapping, `NETLIFY_SITE_ID` from `vars.NETLIFY_SITE_ID`, and `NETLIFY_AUTH_TOKEN` from `secrets.NETLIFY_AUTH_TOKEN`.

```bash
npx --no-install netlify deploy \
  --filter="$APP" --site="$NETLIFY_SITE_ID" --dir="$PUBLISH_DIR" \
  --no-build --prod --message="$APP $GITHUB_SHA" --json
```

- [ ] Record the deploy ID and URL. Check the deployed URL and production hostname over HTTPS with bounded retries. Verify app-specific content and a referenced asset. Fail the job if checks fail so the baseline remains unchanged.

**Accept** — One selected app produces one build and one static upload. Netlify starts no second build. The other two sites retain their previous deployment IDs.

## M5 · Verify behavior before enabling production

- [ ] Run `node --test tests/deploy/*.test.mjs`, validate workflow syntax with `actionlint`, and confirm existing CI passes. Test real selectors with these changes in isolation.

| Change or condition | Expected website jobs |
| --- | --- |
| Landing showcase page only | Landing |
| Docs MDX outside shared examples | Docs |
| Playground editor only | Playground |
| `docs/examples/learn/**` or `apps/docs/src/data/learnCards.data.ts` | Landing and Docs |
| `packages/ui/src/**` | Landing and Docs |
| Library source, shared favicons or sync script | All three |
| Root lockfile or global Turbo inputs | Conservatively select all three |
| Root README only, with healthy baselines | None |
| No production history | All three on first deployment |
| Docs failed previously, then Playground changed | Docs and Playground |
| Failed CI, PR, tag, manual release or stale SHA | No production upload |

- [ ] Use the existing local CLI login to create one draft per app with the M4 command **without** `--prod`. Set `GITHUB_SHA` locally from `git rev-parse HEAD`. Pass the correct project ID explicitly. Test Landing’s `/showcase/2`, a real Docs deep link, Playground’s editor and favicon, hard refreshes and a missing route.
- [ ] Test a failed upload, a retry and two rapid pushes with mocks or drafts. Confirm that credentials never appear in logs and that a failed site cannot mark itself successful.

**Accept** — Record the test outcomes and three working draft URLs. Production is unchanged.

## M6 · Cut over and recover

- [ ] Merge the verified changes with the deployment variable still disabled. Record each site’s current published deploy ID. Confirm all three environment mappings and that the GitHub workflow can access the intended environment names.
- [ ] Stop automatic Git builds on all three Netlify projects immediately before enabling Actions. Keep their links and domains. This also stops native Netlify PR previews. Leave any already-stopped project unchanged.
- [ ] Set the GitHub repository **variable** `NETLIFY_DEPLOY_ENABLED=true`. Trigger one controlled push to `main` through the existing branch rules. A variable change alone does not run CI. Verify first-run baselines, HTTPS, deploy IDs and absence of duplicate builds.
- [ ] Verify a subsequent single-app change deploys only that application. Re-run failed jobs only while their SHA remains current. Otherwise use the latest validated push and the last successful per-app baseline.
- [ ] For rollback, disable the variable and stop pending uploads before restoring the affected site’s previous published deploy in Netlify. Revert or fix the source, reconcile the affected environment’s baseline with the restored version, and validate the corrective deployment before resuming automatic publishing.

**Done** — Return the commit SHA, CI run, per-app selection reasons, deployment IDs, smoke-test results and any unverified dashboard steps. Never report a draft as a production deployment.

## Implementation references

- [GitHub environments and protection rules](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) · [Reusable workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows) · [Deployment statuses](https://docs.github.com/en/rest/deployments/statuses)
- [Turborepo task inputs](https://turborepo.dev/docs/reference/configuration) · [Affected and dry runs](https://turborepo.dev/docs/reference/run)
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports) · [Netlify CLI authentication](https://docs.netlify.com/api-and-cli-guides/cli-guides/get-started-with-cli/) · [Deploy flags](https://cli.netlify.com/commands/deploy/) · [Stop automatic builds](https://docs.netlify.com/build/configure-builds/stop-or-activate-builds/)
