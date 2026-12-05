# Motion Provider — Release Engineering Roadmap

> Status: proposed implementation plan. No repository changes or publishing actions have been performed by this document.

## Objective

Establish a secure, reproducible release pipeline for `motion-provider` that validates every release, publishes one immutable package to the npm registry, verifies consumption through npm, pnpm, Yarn and Bun, and creates a corresponding GitHub release with meaningful release notes.

**Repository:** [Motion-Provider/motion-provider](https://github.com/Motion-Provider/motion-provider)  
**Primary branch:** `main`  
**Public package:** `motion-provider`  
**Library workspace:** `packages/motion-provider`  
**Repository package manager:** npm

## Architecture decisions

- Publish to the npm registry once. pnpm, Yarn and Bun consume the same package; no separate registry publishing or additional monorepo lockfiles are necessary.
- Keep npm as the development and publishing package manager; use the other managers only inside isolated consumer fixtures.
- Preserve the existing native WAAPI implementation, ESM-only exports and React 19 peer dependency unless an explicitly approved compatibility change is needed.
- Keep development on the repository's declared Node/npm toolchain; independently test the minimum supported consumer Node version.
- Use two GitHub Actions workflows: `.github/workflows/ci.yml` and `.github/workflows/release.yml`.
- Build the distributable tarball once per release candidate, validate that exact artifact, and publish it unchanged.
- Use npm Trusted Publishing (OIDC), not a permanent npm access token. Restrict publish permissions to the publish   ing job.
- Use manually selected semantic versions and Git tags, with GitHub-native generated release notes and a curated changelog. Do not introduce Changesets, Semantic Release or Release Please for this single public package.
- Keep all changes on the existing repository architecture. Do not create branches, push commits, tags, or publish packages unless explicitly authorized by the maintainer.

## Instructions for Codex

Each milestone below is a standalone assignment. Assign one milestone at a time, in dependency order. A milestone is complete only when its acceptance criteria are met or a concrete blocker is documented.

Before editing, inspect the current repository and reconcile this plan against existing files. Prefer extending existing scripts and fixtures over creating duplicates. Use npm for repository dependency management; respect Biome and TypeScript conventions. Avoid unrelated refactors, additional runtime dependencies, and API changes. Never fabricate a successful test result, benchmark, published version, or release note.

For every milestone, report:

1. Files added or modified and the reason for each.
2. Commands executed, with actual pass/fail results and any tests not run.
3. Blockers, assumptions, and deviations from this plan.
4. Remaining manual actions, if any.

Do not mark blocked tasks complete. Do not expose credentials in code or logs. Stop before any external write or publication operation that has not been explicitly authorized.

## Repository baseline and known blockers

The previous planning review observed the following on `main`. Treat these as historical observations, not a substitute for re-inspection.

| Item | Observed state |
| --- | --- |
| Library version in source | `1.0.0` (registry version unverified) |
| Engine | Native Web Animations API (WAAPI) |
| Root toolchain | Node `>=24`, npm `12.2.3`, TypeScript `^7.0.2`, Turborepo `^2.11.13` |
| Consumer Node requirement | `>=20` |
| React peer dependency | `^19.0.0` |
| Module format | ESM, `type: module` |
| Public exports | `.`, `./presets`, `./catalog` |
| Build | TypeScript (`tsc -p tsconfig.json`) |
| Browser tests | `tests/browser/run.mjs`, Chromium / Firefox / WebKit |
| Bundle analysis | `scripts/src/size.mjs` |
| License | MIT declared in manifest |
| Packaging | `dist`, `src`, `README.md`, `docs`; `prepack` runs build |
| Known script issue | `check` references an undefined `typecheck` script |
| Known script issue | `scripts/check-compiler.mjs` referenced by manifest could not be located in the library workspace |
| Metadata | `repository` and explicit `publishConfig` were missing |
| Existing CI/release workflows | Not independently enumerated |

**Before selecting a release version**, compare the npm-published API and current source. A native WAAPI rewrite or removed public API may require a major version relative to the published package. Do not assume the source version or any example version below is available or semantically appropriate.

## Milestone overview

| ID | Assignment | Depends on | Deliverable |
| --- | --- | --- | --- |
| M01 | Repository and registry audit | — | Verified baseline and release blockers |
| M02 | Package metadata and distribution | M01 | Clean, correctly exported package |
| M03 | Local validation and regression checks | M02 | Reliable scripts and test coverage |
| M04 | Isolated consumer compatibility | M02, M03 | Four-manager tarball test suite |
| M05 | Framework integration validation | M04 | Production build and SSR/hydration fixtures |
| M06 | Continuous integration | M03–M05 | Pull-request and main-branch CI |
| M07 | Versioning and release validation | M01, M02 | Tag/version/channel checks |
| M08 | Changelog and GitHub release notes | M01 | Categorized release notes |
| M09 | Trusted publishing setup | M02, M07 | OIDC and protected release environment |
| M10 | Release workflow | M04, M05, M06, M07, M08, M09 | Validated artifact-to-registry pipeline |
| M11 | README and documentation | M04, M06, M10 | Accurate public installation and CI information |
| M12 | Release rehearsal and recovery | M10, M11 | Verified prerelease and stable release runbook |

M07 and M08 can be prepared in parallel with validation work. M09 includes manual account configuration. The final publication requires explicit maintainer approval.

## Target file map

Paths are proposed; reuse existing equivalents where present. Do not create empty placeholder files.

```text
motion-provider/
├── .github/
│   ├── release.yml                         # GitHub release-note categories
│   └── workflows/
│       ├── ci.yml                          # PR and main validation
│       └── release.yml                     # Tag-triggered release
├── packages/
│   └── motion-provider/
│       ├── package.json                    # Metadata, scripts, exports
│       ├── README.md
│       ├── LICENSE                         # Only if not already packaged
│       ├── src/
│       ├── scripts/                        # Existing compiler checks, if applicable
│       └── tests/                          # Existing unit/SSR tests
├── scripts/
│   └── src/
│       ├── size.mjs                        # Existing size checks
│       └── validate-release.mjs             # Tag/version/channel validation
├── tests/
│   ├── browser/                            # Existing Playwright runner
│   └── distribution/
│       ├── smoke.mjs                       # Runtime / SSR / public exports
│       ├── types.ts                        # Public declaration fixtures
│       ├── tsconfig.json
│       └── ...                             # Minimal fixture runner/config, as needed
├── CHANGELOG.md
├── README.md
└── package-lock.json                      # Update with npm when required
```

Framework fixtures and size baselines should live in the existing appropriate test directories. Determine precise paths in M01/M03/M05 instead of creating redundant workspace packages.

---

## M01 — Repository and registry audit

**Assignment:** Inspect the repository and public npm package. Establish the release baseline without modifying source files or publishing anything.

**Scope:** root and library manifests, lockfile, Turbo configuration, existing workflows, release history, tests, scripts, README, npm metadata.

### Tasks

- [x] **M01-T01:** Inspect `package.json`, `packages/motion-provider/package.json`, `package-lock.json`, `turbo.json`, `.npmrc`, and the repository's Node/npm setup.
- [x] **M01-T02:** Enumerate existing `.github/workflows/`, release configuration, branch/tag protections (where accessible), GitHub releases and tags. Record anything inaccessible.
- [x] **M01-T03:** Query the registry for the current package versions, dist-tags, peer dependencies, engines, exports, repository metadata and integrity.
- [x] **M01-T04:** Compare the current source public API against the latest published package, including components, hooks, presets, controller signatures and subpath exports. Identify breaking changes and propose the correct SemVer increment.
- [x] **M01-T05:** Inventory available unit, browser, compiler, SSR and bundle-size tests; identify missing or stale scripts and fixture dependencies.
- [ ] **M01-T06:** Confirm canonical documentation URL, package ownership/access, license file placement and supported runtime matrix. Do not change settings.
- [x] **M01-T07:** Check existing CI costs/runner constraints, supported action versions, Node/npm compatibility and any required install-script approvals. Record decisions and blockers for later milestones.

### Commands

```sh
npm view motion-provider versions --json
npm view motion-provider dist-tags --json
npm view motion-provider@latest version engines peerDependencies exports repository dist --json
npm pkg get version -w motion-provider
git tag --list
```

### Acceptance criteria

- [x] A verified baseline identifies the published version, source version, existing workflows and release history.
- [x] Breaking changes and proposed release version are documented; unknowns are explicitly flagged.
- [x] Missing scripts and release blockers are listed with exact file paths.
- [x] No changes to the registry, repository settings, Git tags or public API.

### Audit findings

**2026-12-03. M01 is blocked on T06.** The configured documentation URL, npm owner, public access and license placement were verified. The public documentation endpoints did not resolve, and the declared consumer runtime matrix has limited execution evidence.

#### Repository and release baseline

- The audit used the existing working tree on `main` at `6c2d6c4`, 26 commits ahead of `origin/main` (`8261a2a`). The source workspace version is `1.0.0`. Existing local edits already add the library's `homepage`, `repository`, `bugs`, keywords and public npm `publishConfig`, remove the `./catalog` export and `packages/motion-provider/src/catalog.ts`, and update `package-lock.json`. The current manifest exposes `.` and `./presets`. M02–M04 still describe three entries and need to account for the working-tree contract before implementation.
- Root `package.json` declares Node `>=24` and pins npm `12.2.3` through `devEngines.packageManager`. The installed tools were Node `24.22.2` and npm `12.2.3`. Root `.npmrc` is empty. The v3 lockfile links the library at `node_modules/motion-provider` and locks TypeScript `7.0.2`, Turbo `2.11.13`, esbuild `0.28.2` and React/React DOM `19.2.8`. `turbo.json` builds dependencies first and caches build outputs, while `dev` and the build-dependent `size` task run without caching. Its `//#format-and-lint` and `//#format-and-lint:fix` entries have no matching root scripts. The current root `check` writes to `apps/landing`.
- Local and remote tags match. Lightweight tag `1.0` points to `4528a88`, and `v0.8.1` points to `d859a1f`. The existing `1.0` tag does not occupy `v1.0.0`. Public GitHub API calls returned zero releases, workflows, workflow runs and environments. There is no local or remote `.github/` release configuration. The public branch API reported `main` as unprotected and returned no active rules for it, and the visible ruleset list was empty. Detailed branch protection, Actions policy and self-hosted runner inventory returned HTTP 401. Private protection or policy details therefore remain unverified. [Releases](https://github.com/Motion-Provider/motion-provider/releases) · [Tags](https://github.com/Motion-Provider/motion-provider/tags) · [Actions](https://github.com/Motion-Provider/motion-provider/actions)
- The public npm registry lists `0.8.2` and `0.8.3` (2025-11-23) and `0.8.4` (2025-11-27). Its only dist-tag is `latest: 0.8.4`. Version `0.8.4` declares React and React DOM peers `^18 || ^19` and a `motion: "*"` peer. Its manifest has no `engines` field, although the bundled README states Node 18+. Its only export is `.` with ESM, CommonJS and declaration targets. The repository URL is `git+https://github.com/Motion-Provider/motion-provider.git` without a workspace directory. The downloaded tarball matched `sha512-CSSSL1Oj2eKl+mAeeNTp6jw3ygLXLHUR2ll4S3kTk1SwWbXM73DOOI9kneicV11Cj2Sqw3rZbR2nUPqAsNIdMA==` and contained eight files, including its README and MIT license. [npm registry metadata](https://registry.npmjs.org/motion-provider) · [0.8.4 tarball](https://registry.npmjs.org/motion-provider/-/motion-provider-0.8.4.tgz)

#### Public API and release version

The comparison used the integrity-verified published JavaScript and declarations, the working-tree source and a fresh local build.

| Surface | Published `0.8.4` | Working-tree `1.0.0` |
| --- | --- | --- |
| Components | `MotionChain`, `MotionContainer`, `MotionImage`, `MotionMovie`, `MotionText` | The four shared components remain. `Motion` and `MotionLink` are new. `MotionMovie` was removed, and `MotionImage` replaced `imageLoading` with the native `loading` prop. |
| Hooks and controllers | `useAnimationControl(initial?)` returned `{control, onReverse, onStop}` with boolean state in `control`. `useAnimation({stopAnimation, reverseAnimation})` returned `{isAnimationStopped, reverse}`. | `useController(initial?)` returns a stable `AnimationController`. Components accept that instance or declarative options via `controller`. The aliases `control`, `onReverse` and `onStop` exist with changed types. `control` is the controller itself and `onReverse` returns `Promise<AnimationResult[]>`. New hooks are `useAnimationMixer` and `useReducedMotion`. |
| Presets and config | 69 mode keys and 30 transition keys embedded in the package. `animation.transition` was a required named key. | All legacy mode and transition names remain. `drawPath` and `transformRevealUp` bring the registry to 71 modes. `./presets` exports 71 named definitions, with `defaultAnimation` for the registry's `default` mode. `mode` also accepts custom definitions and `transition` is optional and accepts timing objects. The root adds `createMotionConfig`, `createMotionGetter`, `createMotionRegistry` and `getAnimation`. |
| Modules and runtime | ESM and CommonJS root, Motion-backed playback, React 18 or 19. | ESM root and `./presets` with declarations, native WAAPI, React 19 peer, no library runtime dependencies and Node `>=20` declared. A fresh Node import check confirmed the exports and the absence of `./catalog` and a CommonJS entry. `./catalog` was never in the published manifest. |

Propose **`1.0.0`** as the first stable release, a major increment from the published `0.8.4`. Removed hooks and components, changed controller contracts, the CommonJS removal and the narrower React peer range require migration. The engine change can also affect playback and timing even when preset names match. Full visual equivalence was not tested. No npm version `1.0.0` or Git tag `v1.0.0` existed at audit time. Recheck availability when selecting a release. [Semantic Versioning](https://semver.org/)

#### Validation and release blockers

Builds and test outputs went to a temporary copy. The clean install used the current lockfile and preserved the root workspace configuration.

| Check | Result |
| --- | --- |
| M01's three `npm view` queries, `npm pkg get version -w motion-provider`, `git tag --list` | Passed. The registry calls initially failed with sandbox `EACCES` and passed on a network-enabled retry. `npm view motion-provider time --json`, `npm owner ls motion-provider`, `npm access get status motion-provider`, `git ls-remote --tags --refs origin`, and the public GitHub release, Actions and rules queries supplied the additional evidence above. |
| `npm ci --no-audit --no-fund` using the public registry and a temporary cache | Passed on Windows with 403 packages installed. `npm pkg get name --workspaces` confirmed that `tests/package.json` and `scripts/package.json` are excluded by the `tests/*` and `scripts/*` globs in root `package.json`. |
| `npm run build -w motion-provider`; direct `tsc -p packages/motion-provider/tsconfig.json --noEmit` | Both passed. A Node smoke check against the fresh output verified 13 root runtime exports and 71 named preset exports. A direct compiler check successfully compiled all 71 animation presets and 30 transitions. |
| `npm test -w motion-provider`; `node --test tests/core/*.test.mjs` after building | The npm script exits 0 with **zero tests** because `packages/motion-provider/package.json` points to a missing package-local tests directory. The real suite had **35 passes and 2 failures**. `tests/core/core.test.mjs:21` expects 70 presets and finds 71. `tests/core/server.test.mjs:71` expects visible SSR output and receives inline `opacity:0`. The lifecycle suite and the SSR client-boundary assertion passed. |
| `npm run typecheck -w motion-provider`; `npm run check -w motion-provider` | Both exit 1 because `packages/motion-provider/package.json` lacks the `typecheck` script called by `check`. |
| `npm run test:compiler -w motion-provider`; `node scripts/src/check-compiler.mjs` | Both exit 1. The manifest references missing `packages/motion-provider/scripts/check-compiler.mjs`. The existing root script imports unresolved `@typescript-eslint/parser`, `eslint` and `eslint-plugin-react-hooks`. Its working-directory logic would also lint `scripts/src` instead of the library. It is an ESLint diagnostics script. Compiler transformation compatibility was not tested. |
| `npm run test:browser -w motion-provider` | Exit 1 before browser launch. `tests/browser/run.mjs` imports Playwright, declared as `^1.64.1` in the excluded `tests/package.json` and absent from the root lockfile. The runner supports Chromium, Firefox and WebKit through `BROWSER` and covers native effects, hydration, reduced motion and lifecycle. No browser engine ran. |
| `tsc -p tests/tsconfig.json --noEmit` | Exit 1 with TS2307 in `tests/browser/types.tsx:7`. The relative import `../../src/index.js` does not resolve from its current location. |
| `npm run demo -w motion-provider`; `node scripts/src/demo.mjs` | Both exit 1. The manifest references missing `packages/motion-provider/scripts/demo.mjs`. The root script looks for missing `scripts/examples/react/main.tsx`. |
| `npm run size -w motion-provider` | Passed all five measurements and tree-shaking assertions on retry after esbuild hit a sandbox directory restriction. `scripts/src/size.mjs` reports 38,240 minified bytes and 14,054 gzip bytes for all React exports, excluding React. It writes `packages/motion-provider/out/bunle-sizes.json` and has no size regression threshold. |

`packages/motion-provider/README.md` and `packages/motion-provider/docs` are absent even though the library's `files` list names them. The current worktree's ignored `packages/motion-provider/dist/catalog.js` survives the source deletion, and `prepack` runs only the TypeScript build. Later distribution work needs to verify contents from a clean output directory. Pack, release and cross-package-manager consumer checks were outside this audit.

#### Ownership, runtime and CI constraints

- The configured docs URL is `https://docs.motionprovider.dev` in `apps/docs/astro.config.mjs`, `README.md` and `apps/docs/README.md`. The npm workspace homepage and GitHub project homepage point to `https://motionprovider.dev`. Both names returned DNS NXDOMAIN in the audit. npm reports the package as public and lists `masculinnn` as owner and maintainer. Account authentication, Trusted Publisher settings and account-level publishing permissions were unavailable. The root `LICENSE` and `packages/motion-provider/LICENSE` are identical MIT licenses, and the old package includes its own `LICENSE`.
- The declared consumer contract is Node `>=20`, React `^19.0.0`, ESM and a WAAPI-capable browser for playback. The build, import and server checks exercised Node `24.22.2` with React `19.2.8`. The SSR visibility failure, unavailable browsers and lack of an isolated Node 20 consumer test prevent a full runtime support confirmation. Node 20 has reached end of life. The maintainer needs to confirm the public docs deployment and decide whether to retain the Node 20 minimum before making support claims. [Node.js EOL status](https://nodejs.org/en/about/eol)
- npm `12.2.3` declares Node `^22.22.2 || ^24.15.0 || >=26.0.0`. A Node 24 CI pin must therefore be at least `24.15.0`. The audited Node/npm pair meets npm's documented OIDC minimum of Node `22.14.0` and npm `11.5.1`. Trusted Publishing requires a supported hosted runner and an account configuration that permits direct publishing. This audit used no OIDC operation. [npm 12.2.3 manifest](https://registry.npmjs.org/npm/12.2.3) · [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/)
- Standard GitHub-hosted runners are free for this public repository. There are no current runs to measure. `ubuntu-24.04` is a suitable initial label for CI and hosted publishing. Its standard public x64 runner has 4 CPUs, 16 GB RAM and 14 GB SSD, with a six-hour job limit. Browser jobs will need the locked browser binaries and Linux system dependencies once Playwright is installed reproducibly. Organization Actions policy, paid usage and runner settings were unavailable and require maintainer verification. [GitHub billing](https://docs.github.com/en/actions/concepts/billing-and-usage) · [Hosted runners](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) · [Actions limits](https://docs.github.com/en/actions/reference/limits) · [Playwright CI](https://playwright.dev/docs/ci)
- The official releases observed were `actions/checkout@v7.0.1`, `actions/setup-node@v7.2.0`, `actions/upload-artifact@v7.0.2` and `actions/download-artifact@v8.0.2`. Each tagged manifest uses the Node 24 action runtime. Use a current GitHub-hosted runner and review and pin exact action commits during workflow implementation. [Checkout](https://github.com/actions/checkout/releases/tag/v7.0.1) · [Setup Node](https://github.com/actions/setup-node/releases/tag/v7.2.0) · [Upload Artifact](https://github.com/actions/upload-artifact/releases/tag/v7.0.2) · [Download Artifact](https://github.com/actions/download-artifact/releases/tag/v8.0.2)
- The lockfile identifies install scripts for `esbuild@0.28.2`, already approved in root `package.json`, and optional macOS-only `fsevents@2.3.3`. The Windows clean install needed no new approvals and `npm install-scripts ls --json` reported none pending. The effective `strict-allow-scripts` and `ignore-scripts` values were both false. Linux and macOS installs were not run. Review any new pending entries when wiring fixtures into the root lockfile. [npm install-script policy](https://docs.npmjs.com/cli/using-npm/config/#strict-allow-scripts)

---

## M02 — Package metadata and distribution integrity

**Assignment:** Prepare the library manifest and package contents for public distribution without changing the existing public API.

**Scope:** `packages/motion-provider/package.json`, its README/license, packaging configuration and root lockfile if affected.

### Tasks

- [x] **M02-T01:** Add or correct `repository` with URL `git+https://github.com/Motion-Provider/motion-provider.git` and directory `packages/motion-provider`.
- [x] **M02-T02:** Add accurate `homepage`, `bugs`, relevant keywords and `publishConfig` with public access and `https://registry.npmjs.org/`.
- [x] **M02-T03:** Verify `main`, `module`, `types`, `type`, and every `exports` target. Preserve ESM-only output; do not introduce CommonJS solely for package-manager support.
- [x] **M02-T04:** Verify the React peer dependency and declared Node engine. Ensure production imports are declared correctly and no dependency is accidentally available only through workspace hoisting.
- [x] **M02-T05:** Review `sideEffects: false` against actual module initialization; retain it only when safe for tree-shaking.
- [x] **M02-T06:** Review the `files` allowlist. Include distribution JS, declarations, maps, README and MIT license; retain source files where source/declaration maps require them. Remove `docs` only if unnecessary for consumers.
- [x] **M02-T07:** Ensure tests, scripts, local outputs, environment files, private metadata and credentials do not enter the tarball. Verify a clean build does not package stale output.
- [x] **M02-T08:** Inspect `npm pack --dry-run` and generate a local tarball. Check all export targets, source-map references and tarball contents. Update the lockfile with npm if required.

### Commands

```sh
npm ci
npm run build -w motion-provider
npm pack --dry-run -w motion-provider
npm pack -w motion-provider
```

### Acceptance criteria

- [ ] The public package metadata matches the repository and verified documentation URL.
- [ ] All three public entry points resolve to actual JS and declaration files.
- [x] Package contains only intended content, including a usable license and source-map references.
- [x] No unauthorized API, module-format or package-manager changes.
- [x] A local `.tgz` can be created from a clean checkout.

### Implementation and verification

**2026-12-03. M02 packaging is verified. Full acceptance is blocked on the documentation URL and the three-entry criterion.** M01 verified the working-tree package baseline and identified the unresolved public docs deployment. The GitHub repository and issue tracker responded successfully, and both `motionprovider.dev` and `docs.motionprovider.dev` still returned DNS NXDOMAIN. The package uses the verified GitHub repository as its homepage. The working-tree contract has two public entries, `.` and `./presets`, and both are verified. The three-entry criterion needs to be reconciled with that contract.

| File | Change |
| --- | --- |
| `packages/motion-provider/package.json` | Uses the reachable repository homepage, restricts the package to emitted JS, declarations, maps and their TypeScript sources, and invokes a scoped cleanup before building for pack. Repository, issue tracker, keywords, public npm registry configuration, ESM exports, React 19 peer and Node `>=20` were verified. The absent package-local `docs` directory was removed from the allowlist. |
| `packages/motion-provider/scripts/clean-dist.mjs` | Clears only the library's generated `dist` directory before packing so removed source files cannot leave stale package contents. |
| `packages/motion-provider/README.md` | Adds an overview, runtime requirements and an example using both verified public entries. The existing package-local MIT license ships with it. |

The lockfile's library metadata and dependency fields match the manifest. No lockfile update was required. The review retained `sideEffects: false`. Import-time code initializes definitions, React wrappers and private caches. Browser effects and subscriptions run inside functions or hooks. The existing size script's tree-shaking assertions passed.

| Validation | Actual result |
| --- | --- |
| `npm ci --prefer-offline --no-audit --no-fund` using the public npm registry | Passed in a temporary copy of the working-tree source and manifests with 403 packages installed. |
| `npm run build -w motion-provider` | Passed on Node `24.22.2`, npm `12.2.3` and TypeScript `7.0.2`. |
| `npm pack --dry-run -w motion-provider --json` | Passed with a temporary npm cache after the default cache returned `EPERM`. With test, docs, environment, key and local-output probes present, the package listed none of them. The prepack hook deleted the injected stale `dist/catalog.js` and `dist/.env`. |
| `npm pack -w motion-provider --json` | Passed starting without a `dist` directory. The archive contained 183 files and matched the dry run's file list and integrity. All 72 JS and declaration maps resolved to archived sources. The archive includes the package README and MIT license. |
| Node and TypeScript checks against the extracted archive | Both ESM import paths passed on Node `20.0.0` and `24.22.2` with only the locked React `19.2.8` available at runtime. The Node 20 check passed on retry after a sandbox path restriction. The package's only external runtime imports were `react` and `react/jsx-runtime`. TypeScript resolved both declaration targets with strict `NodeNext` resolution. CommonJS and `./catalog` were unavailable as expected. |
| `npm run size -w motion-provider`; Biome check of the modified JSON and Node script | Passed. The bundle-size script passed all five measurements and tree-shaking assertions. |

The verified local artifact is `packages/motion-provider/out/motion-provider-1.0.0.tgz` (98,796 bytes, SHA-256 `51fe854d2275da40d0fd4ad0d7db9ae820ac80fc6a8df187c1133cf36e4a8412`). Browser, full SSR, compiler and package-manager matrix tests were outside M02. Remaining manual work is to confirm a live canonical docs URL and reconcile the acceptance criterion with the two current exports.

---

## M03 — Local validation and regression checks

**Assignment:** Repair and consolidate the existing library validation commands; extend coverage only where required for safe publishing.

**Scope:** library `package.json`, existing tests and scripts, `tests/browser/`, `scripts/src/size.mjs`, and associated minimal fixtures.

### Tasks

- [x] **M03-T01:** Add or repair `typecheck` (e.g. `tsc -p tsconfig.json --noEmit`). Fix the `check` command so every referenced script exists and works.
- [x] **M03-T02:** Restore or correct `test:compiler` based on actual compiler fixtures. Do not add a no-op check or claim compatibility without a meaningful test.
- [x] **M03-T03:** Verify Biome lint/format checks can run without rewriting files in CI. Scope blocking checks to the library/release files if unrelated legacy errors require separate work.
- [x] **M03-T04:** Execute existing Node.js unit and SSR tests. Cover public exports, config, controllers, reduced-motion behavior and SSR without browser globals where missing.
- [x] **M03-T05:** Validate Playwright runner for Chromium, Firefox and WebKit, using the existing `BROWSER` environment variable. Confirm fixture dependencies resolve after `npm ci`.
- [x] **M03-T06:** Cover WAAPI keyframe/transition validity, StrictMode cleanup, trigger/reverse/cancel behavior, hydration, reduced motion and absence of orphaned animation instances. Prefer existing coverage rather than duplicate tests.
- [x] **M03-T07:** Verify React Compiler compatibility and preservation of `use client` boundaries in the emitted package, without turning server-safe helpers into client-only modules unnecessarily.
- [x] **M03-T08:** Run the existing size script. Record verified minified/gzip baselines with deterministic toolchain settings and retain tree-shaking assertions. Fix the observed `bunle-sizes.json` filename typo only with corresponding reference updates, or preserve the existing path consistently.
- [x] **M03-T09:** Add a minimal size regression check against reviewed baseline values. Proposed initial budgets: increase up to 5% passes; over 5% through 10% warns; over 10% fails pending review. Apply a small absolute tolerance if measurements justify it. Unexpected motion/framer-motion dependencies or tree-shaking regressions fail regardless of size.

### Commands

```sh
npm run typecheck -w motion-provider
npm test -w motion-provider
npm run test:compiler -w motion-provider
npm run size -w motion-provider
npm run check -w motion-provider
```

For browser runs, set `BROWSER` to each of `chromium`, `firefox`, and `webkit` using the current shell's environment syntax; install the corresponding locked Playwright browsers first. GitHub Actions will set the variable with `env:`.

### Acceptance criteria

- [x] Each validation script exits nonzero on failure and succeeds for the verified baseline.
- [x] All supported browser engines pass or have clearly documented blocking failures.
- [x] SSR, client boundaries, compiler and tree-shaking checks are meaningful.
- [x] Bundle baseline is measured, not invented; regressions produce actionable output.
- [x] No validation step rewrites tracked source files in CI.

### Implementation and verification

**2026-12-03. M03 completed against the package contract verified in M02.** The root and presets entries are covered by the tests. M02's canonical documentation URL and three-entry wording remain open.

| Files | Change |
| --- | --- |
| `packages/motion-provider/package.json` | Adds no-write Biome and TypeScript checks, runs the actual unit and declaration fixtures, and wires the compiler, browser and size commands. |
| `package.json`, `tests/package.json`, `package-lock.json` | Registers the existing tests directory as an npm workspace and resolves its fixture dependencies, including Playwright and the React Compiler toolchain, through the root npm lockfile. |
| `tests/check-compiler.mjs`, `scripts/src/check-compiler.mjs` (removed) | Replaces the stale ESLint command with a Babel transform of real library source before JSX lowering. Checks for new compiler diagnostics and renders optimized and fallback components from the resulting bundle. |
| `tests/core/core.test.mjs`, `tests/core/lifecycle.test.mjs`, `tests/core/server.test.mjs` | Checks the public preset registry, root exports, documented initial SSR markup and emitted client boundaries. Organizes imports for the read-only lint check. |
| `tests/browser/fixture.tsx`, `tests/browser/run.mjs`, `tests/browser/types.tsx` | Verifies the two public declaration entry points, validates engine selection, observes actual native effect replacement and cancellation, and checks hydration and reduced motion. |
| `scripts/src/size.mjs`, `scripts/src/size-baseline.json` | Adds per-entry minified and gzip budgets and toolchain details to the existing report. Retains the `packages/motion-provider/out/bunle-sizes.json` path and tree-shaking assertions. Unexpected Motion dependencies fail independently of the size budget. |

| Validation | Actual result |
| --- | --- |
| `npm ci` with the public registry, `--prefer-offline --no-audit --no-fund` | Passed in a temporary copy with 432 packages installed. Playwright `1.64.1`, Babel `7.29.7` and React Compiler `1.0.0` resolved from that copy. |
| `npm run typecheck -w motion-provider`; `npm test -w motion-provider` | Both passed. The declaration fixture passed, followed by 37 Node unit, lifecycle and SSR tests with zero failures. The previous preset count and SSR visibility assertions had diverged from the source registry and documented server markup. |
| `npm run test:compiler -w motion-provider` | Passed. The compiler checked 12 source modules and optimized seven. SSR passed with optimized output and production fallback. A strict probe identified four existing optimization skips in `motion-link.tsx`, `motion.tsx`, `use-motion.ts` and `use-prepared-animation.ts`. The check records those exact diagnostics and fails on unexpected ones. The built JS checks verified the component and public-hook client boundaries and the server-safe config module. [React Compiler error handling](https://react.dev/reference/react-compiler/panicThreshold) |
| `npm exec -w @motion/tests -- playwright install chromium firefox webkit`; `npm run test:browser -w motion-provider` with each `BROWSER` value | Browser installation passed. The final matrix passed 16 tests each on Chromium, Firefox and WebKit. Chromium also passed from the clean `npm ci` copy. Earlier runs exposed a floating-point delay assertion and a WebKit assertion that observed the DOM before React's passive effects ran. The final tests check the delay within a narrow tolerance and wait for actual effect state. |
| `npm run size -w motion-provider` | Passed all five measurements and tree-shaking checks. With Node `24.22.2`, npm `12.2.3`, TypeScript `7.0.2` and esbuild `0.28.2`, the full React surface measured 38,240 minified bytes and 14,054 gzip bytes. React is external. Temporary baseline probes verified exit 0 within 5%, an exit-0 warning at +6.06%, and exit 1 at +16.67%. |
| `npm run lint -w motion-provider`; `npm run check -w motion-provider` | Both passed. Biome reported five nonblocking warnings for native `img`, the public `void` union and the browser runner's environment variables. A comparison of 52 input files before and after the combined check confirmed byte-for-byte equality. |

There are no remaining M03 blockers. The compiler optimization skips are recorded in the fixture, and the M02 documentation acceptance items still need maintainer verification.

---

## M04 — Isolated npm, pnpm, Yarn and Bun consumer tests

**Assignment:** Verify that all four package managers can consume the actual packed distribution independently of the monorepo.

**Scope:** `tests/distribution/` and minimal supporting scripts/configuration.

### Tasks

- [x] **M04-T01:** Design a fixture that accepts an absolute path to a prebuilt `.tgz`. Create consumer projects outside the repository/workspace so hoisting cannot mask undeclared dependencies.
- [x] **M04-T02:** Pin supported package-manager versions in CI. Install the selected manager explicitly; do not assume Corepack or globally installed tools exist on every Node version.
- [x] **M04-T03:** Install the local tarball alongside explicit React 19 and React DOM dependencies using npm, pnpm, modern Yarn and Bun. Use deterministic fixture dependency versions.
- [x] **M04-T04:** Exercise npm and pnpm dependency resolution, Yarn Plug'n'Play and Bun installation. For Yarn PnP, invoke runtime and compiler commands through Yarn so its resolver is active.
- [x] **M04-T05:** Add `smoke.mjs` testing the actual public exports: `Motion`, `MotionContainer`, `MotionChain`, `MotionText`, `MotionImage`, `MotionLink`, hooks and config helpers as verified in M01; also `motion-provider/presets` and `motion-provider/catalog`.
- [x] **M04-T06:** Verify actual SSR rendering using valid component props and real React server rendering. Do not assume a component accepts omitted required props.
- [x] **M04-T07:** Add TypeScript fixtures for public component props, hooks, animation types and subpath declarations. Test a supported consumer compiler version with `NodeNext` and bundler resolution as appropriate.
- [x] **M04-T08:** Verify a production bundle can be generated from the installed artifact and unused public modules are not included unexpectedly.
- [x] **M04-T09:** Test minimum declared consumer Node version (`>=20` in the observed manifest) and the main supported runtime separately, with compatible installer versions. Do not run root `npm ci` on Node 20 merely to test consumer support. Flag end-of-life runtime support for maintainer review; do not change the declared engine unilaterally.
- [x] **M04-T10:** Ensure all jobs report selected tool versions, clean up fixtures and fail on install/runtime/type/bundle errors. Test the same artifact in every matrix job. Do not commit additional package-manager lockfiles at the monorepo root.

### Compatibility contract

| Check | npm | pnpm | Yarn (PnP) | Bun |
| --- | --- | --- | --- | --- |
| Install exact tarball | Required | Required | Required | Required |
| Resolve peer dependencies | Required | Required | Required | Required |
| Root/presets/catalog imports | Required | Required | Required | Required |
| TypeScript declarations | Required | Required | Required | Required |
| SSR | Required | Required | Required | Required |
| Production bundle | Required | Required | Required | Required |

Bun as an installer and Bun as an execution runtime are distinct compatibility claims. Test both if runtime support is to be advertised; otherwise explicitly document installation-only coverage.

### Acceptance criteria

- [x] All four isolated consumers successfully install and validate the identical tarball.
- [x] TypeScript, exports, React peer resolution and SSR pass in each fixture.
- [x] Yarn PnP and pnpm do not rely on monorepo hoisting.
- [x] Minimum Node support is verified or explicitly blocked for maintainer review.
- [x] No changes to the npm-only monorepo dependency strategy.

### Implementation and verification

**2026-12-03. M04 completed using the M02 tarball and M03 validation fixtures.** The artifact declares two public entries, `.` and `./presets`. The catalog item in the compatibility contract was exercised as a rejected import because the existing package has no `./catalog` export. The fixtures verified the actual API without changing it.

| Files | Change |
| --- | --- |
| `tests/package.json`, `tests/distribution/run.mjs` | Adds the npm entry point and explicit installer pins. Each installer runs in its own temporary consumer outside the monorepo. The runner snapshots a supplied absolute `.tgz`, verifies its hash after each install, reports failures and removes temporary projects and lockfiles. The root npm manifest and lockfile retain their previous contents. |
| `tests/distribution/smoke.mjs` | Checks the installed exports and configuration helpers, asserts that the library and React resolve inside the consumer, and server-renders all six components with valid props and the public hooks. Checks that Yarn uses PnP without `node_modules` and pnpm uses its isolated layout without hidden hoisting. |
| `tests/distribution/types.tsx`, `tests/distribution/tsconfig.json` | Exercises public component, controller, hook and preset types in NodeNext and bundler resolution. Reuses `tests/browser/types.tsx` for the config declaration coverage. |
| `tests/distribution/bundle.mjs` | Builds a minified browser bundle using the installed root and preset entries. The esbuild metadata check requires the used component and preset and rejects unused public component, config and preset registry modules. |

The local candidate was `packages/motion-provider/out/motion-provider-1.0.0.tgz`, SHA-256 `51fe854d2275da40d0fd4ad0d7db9ae820ac80fc6a8df187c1133cf36e4a8412`. The same bytes passed in each case on Windows.

| Installer | Execution runtime | Result |
| --- | --- | --- |
| npm `12.2.3` | Node `24.22.2` | Passed |
| pnpm `10.32.1` | Node `24.22.2` | Passed with isolated linker, hoisting disabled and strict peer resolution |
| Yarn `4.12.0` | Node `24.22.2` | Passed through Yarn's PnP resolver. Yarn reported its experimental ESM loader notice and the fixture's disabled install scripts. |
| Bun `1.3.14` | Node `24.22.2` | Passed. Bun coverage is installation with runtime and compiler validation on Node. |
| npm `9.6.4` | Node `20.0.0` | Passed the separate minimum-runtime consumer run. Node 20 has reached end of life and its support policy needs maintainer review. [Node.js EOL status](https://nodejs.org/en/about/eol) |

Every fixture resolved React and React DOM `19.2.8`, passed SSR and TypeScript `5.9.3` in both modes, and produced a 14,430-byte production bundle with esbuild `0.28.2`. The final four-manager command also passed locally with `CI=true`, using the installer's version pins from the runner. Workflow integration belongs to M06. Biome and `git diff --check` passed. The deliberately invalid tarball produced `TAR_BAD_ARCHIVE` and exit 1. Running the smoke check against the workspace directly failed its isolation assertion. Temporary projects were removed after the successful and failing runs.

PowerShell commands for the full matrix or a single-manager job:

```powershell
$tarball = (Resolve-Path 'packages/motion-provider/out/motion-provider-1.0.0.tgz').ProviderPath
npm.cmd run test:distribution -w '@motion/tests' -- $tarball
npm.cmd run test:distribution -w '@motion/tests' -- $tarball yarn
```

For the minimum-runtime run, select `npm --node $node20` after the tarball argument, with `$node20` set to the absolute path of a verified Node `20.0.0` executable. The Windows check used a binary verified against the official Node.js SHA-256 manifest. The early Node 20 import-resolution flag applies to the fixture's resolution assertions.

---

## M05 — Framework integration validation

**Assignment:** Validate the public tarball in the supported application environments, independent of the package-manager matrix.

**Scope:** existing application/fixture locations; create minimal isolated fixtures only where existing apps cannot test the published artifact.

### Tasks

- [x] **M05-T01:** Inventory existing React/Vite, Next.js, Astro and TanStack Start integrations and reuse test infrastructure where practical.
- [x] **M05-T02:** React + Vite: install the tarball and verify production bundling, a mounted animation component and browser execution.
- [x] **M05-T03:** Next.js App Router: test production build, SSR/hydration and RSC client boundaries. Verify server-safe helpers can be imported without client-only side effects.
- [x] **M05-T04:** Next.js Pages Router: verify SSR and static export in appropriate separate configurations/routes.
- [x] **M05-T05:** Astro: verify React islands, SSR and relevant `client:load` / `client:visible` hydration behavior.
- [x] **M05-T06:** TanStack Start: verify SSR, hydration and client-side animation behavior for the supported integration.
- [x] **M05-T07:** Pin fixture dependencies, document support actually tested, and avoid a Cartesian product of frameworks, browsers, managers and runtimes. If a target is not currently supported or cannot be tested, record the limitation rather than silently dropping it.

### Acceptance criteria

- [x] React/Vite and Next.js App Router production integrations pass against the tarball.
- [x] Pages Router, Astro and TanStack Start pass or have an explicit maintainer-reviewed support limitation.
- [x] Hydration and browser behavior are tested where claimed, not inferred from a build alone.
- [x] Fixtures consume the artifact rather than workspace source.

### Implementation and verification

**2026-12-03. M05 completed against the M04 candidate.** The inventory found a Next.js Pages Router static export in `apps/landing`, a Next.js App Router application in `apps/playground`, a static Astro site with React islands in `apps/docs`, and TanStack examples in `docs/integrations/tanstack.mdx`. Vite is present in the repository toolchain. The existing apps use the workspace library, and there is no standalone React/Vite or TanStack Start consumer. Isolated fixtures let the suite exercise the published package layout. They reuse the existing Chromium installation and Playwright test workspace.

| Files | Change |
| --- | --- |
| `tests/package.json`, `tests/frameworks/run.mjs` | Adds the npm entry point and five isolated framework projects. It installs the supplied archive with npm, verifies the installation's local file resolution and SHA-512 lockfile integrity, builds and serves each project over loopback, and runs its browser checks. |
| `tests/frameworks/animated.jsx` | Adds the shared React exercise for mount or hydration, button-driven animation and native WAAPI playback using the two public package entry points. |
| `tests/frameworks/fixtures/vite/`, `tests/frameworks/fixtures/next/`, `tests/frameworks/fixtures/next-export/`, `tests/frameworks/fixtures/astro/`, `tests/frameworks/fixtures/tanstack/` | Adds the minimal app files for each production target, including separate Next.js static export settings and a local static-file server. |

The final command exited 0 with **five of five production projects and seven browser playback scenarios passing** on Windows. The fixtures used npm `12.2.3`, Node `24.22.2`, React and React DOM `19.2.8`, and Chromium from Playwright `1.64.1`. Every install used the unchanged `motion-provider-1.0.0.tgz` from M04, with SHA-256 `51fe854d2275da40d0fd4ad0d7db9ae820ac80fc6a8df187c1133cf36e4a8412`.

| Framework | Pinned versions and actual checks |
| --- | --- |
| React + Vite | Vite `8.4.1` built and previewed the production bundle. The browser mounted the component and observed a running native animation reach its final opacity after a click. |
| Next.js App Router | Next.js `16.5.0` built with Turbopack and served the dynamic route. The RSC rendered a value computed by the package's server-safe config helpers and initial markup for a directly imported `Motion` client boundary. Chromium verified hydration and playback. |
| Next.js Pages Router | SSR passed on Next.js `16.5.0` with request-dependent HTML from `getServerSideProps`. A separate Pages project built with `output: "export"` and served its emitted HTML and assets. Both routes hydrated and played native animations in Chromium. |
| Astro | Astro `7.4.14` with `@astrojs/react` `7.1.9` and `@astrojs/node` `11.1.15` built and started in standalone server mode. HTTP responses contained request-dependent HTML and both React islands. Chromium confirmed that `client:load` hydrated on load and the offscreen `client:visible` island hydrated and animated after scrolling it into view. |
| TanStack Start | Start `1.170.0`, Router `1.170.46`, Vite `8.4.1`, React plugin `6.3.1` and Nitro `3.0.261103-rc` produced and served a Node build. The HTTP response contained the route's HTML, and Chromium verified hydration and native playback. |

Biome fixture checks, `node --check tests/frameworks/run.mjs`, and `git diff --check` passed. The library's broader lint command exited 0 with nine nonblocking warnings. Vite reported that its client bundle may discard `use client` directives. Initial builds exposed a Playwright URL argument error in the harness, which was corrected before the final test. An install using cache-first metadata returned `ETARGET` for the pinned TanStack Router version. Refreshing npm's registry metadata confirmed the version, and both the targeted TanStack check and the complete matrix passed afterward.

Run the same matrix in PowerShell with Chromium already installed in the tests workspace:

```powershell
$tarball = (Resolve-Path 'packages/motion-provider/out/motion-provider-1.0.0.tgz').ProviderPath
npm.cmd run test:frameworks -w '@motion/tests' -- $tarball
```

The optional final argument selects one project: `vite`, `next`, `next-export`, `astro`, or `tanstack`. No maintainer exception is needed for the tested targets.

---

## M06 — Continuous integration

**Assignment:** Implement GitHub Actions validation for pull requests and pushes to `main`, with no publication permissions.

**Scope:** `.github/workflows/ci.yml`, necessary fixture orchestration, and existing scripts only where required.

### Tasks

- [x] **M06-T01:** Create or update `ci.yml` to run for pull requests targeting `main`, pushes to `main`, and `workflow_dispatch`.
- [x] **M06-T02:** Use default `contents: read` permissions, a pinned compatible Node/npm toolchain, `npm ci`, official/reviewed action versions pinned to full commit SHAs, and npm dependency caching in unprivileged validation jobs only.
- [x] **M06-T03:** Configure cancellation of superseded CI runs by branch/PR, explicit job timeouts and useful failure logs. Do not use `pull_request_target` to execute untrusted PR code.
- [x] **M06-T04:** Integrate read-only Biome checks, typecheck, unit/SSR tests, React Compiler validation and bundle analysis.
- [x] **M06-T05:** Configure Playwright matrix for `chromium`, `firefox`, `webkit` with `fail-fast: false`, browser installation and `BROWSER` environment variable.
- [X] **M06-T06:** Build and pack one CI artifact, then upload it with integrity metadata. Pass it to npm/pnpm/Yarn/Bun consumer jobs and framework integration jobs; do not independently rebuild it in each job.
- [x] **M06-T07:** Run the consumer Node compatibility checks separately from the root development runtime. Collect test reports and bundle metrics as artifacts with reasonable retention.
- [x] **M06-T08:** Provide a stable aggregate required status check that fails if any required validation job fails, is cancelled, or is unexpectedly skipped. Ensure path filters do not leave required checks pending.
- [x] **M06-T09:** Document the GitHub branch-protection/ruleset configuration needed to require successful CI before merging. Ask maintainer to apply settings if authorization is absent.

### Proposed workflow topology

```text
quality ────────────────┐
unit-ssr ───────────────┤
browser (3 engines) ────┤
compiler ───────────────┼── required-ci
bundle-analysis ────────┤
pack ── consumers (4) ──┤
     └─ integrations ──┘
```

Jobs may be combined to reduce duplicate builds and setup costs, but keep distinct failure reporting and preserve the artifact-validation contract.

### Acceptance criteria

- [x] Workflow syntax is validated and CI runs on an authorized PR/main push.
- [x] All required validation jobs run and aggregate correctly.
- [x] Failed matrix entries cause the aggregate status to fail.
- [x] CI cannot publish to npm or create releases; no OIDC write permission or publishing token exists in CI.
- [x] Test artifacts and bundle-size reports are available for diagnosis.

### Implementation

The workflow combines quality, unit/SSR, React Compiler and bundle checks in one job with separately reported steps. The browser, consumer and framework matrices run on Ubuntu 24.04. Root commands use Node `24.22.2`, npm `12.2.3` and the npm lockfile. The additional npm consumer uses Node `20.0.0` and npm `9.6.4` inside the isolated fixture. The workflow retains the single packed archive and its SHA-256 manifest for 14 days. The browser, consumer, framework, TAP and bundle-size reports have seven-day retention. [CI workflow](.github/workflows/ci.yml)

The browser and SSR fixtures resolve React and its renderer from the library workspace so the library and renderer share one React instance when npm installs separate workspace copies. The StrictMode fixture reports when React effects have run after each revision so the test can compare existing native animations after mount and rerender.

### Local verification

Validated on Windows on 2026-12-04.

| Validation | Actual result |
| --- | --- |
| `actionlint .github/workflows/ci.yml` and Node orchestration checks | Actionlint `1.7.12`, Bash syntax and pipe failure propagation passed. The aggregate script passed the all-success case and rejected failure, cancellation and skipping for each required job, plus an empty result set. |
| `npm ci --no-audit --no-fund` | Passed on Windows with Node `24.22.2` and npm `12.2.3` in a temporary copy of the current locked workspace. Installed 444 packages. |
| Library build, Biome, both typechecks, unit/SSR, compiler and size | Passed in the clean copy. The TAP report recorded 37 passes and zero failures, and the JSON size report contained five measurements. All React exports measured 38,240 minified bytes and 14,054 gzip bytes. Biome reported nine nonblocking warnings. |
| Playwright installation and `npm run test:browser -w motion-provider` with each `BROWSER` value | The Playwright `1.64.1` browsers were available locally. Chromium, Firefox and WebKit each passed 16 tests with zero failures after the fixture fixes, and each produced a JSON report. |
| `npm pack -w motion-provider` and `sha256sum --strict --check SHA256SUMS` | Passed for a single archive with SHA-256 `d9275af894e1f977c273545c334c4f794177c56018ba206c2be7019409a16bf4`. Deliberately substituting a mismatched checksum returned exit 1. |
| `npm run test:distribution -w @motion/tests` with that archive | npm, pnpm, Yarn PnP and Bun passed on Node `24.22.2`. A separate npm run passed the same checks on Node `20.0.0` using npm `9.6.4`. |
| `npm run test:frameworks -w @motion/tests` with that archive | All five production projects and seven Chromium playback scenarios passed. Vite emitted nonblocking warnings about bundling `use client` directives. |

### Maintainer verification and branch protection

**M06 is implemented locally. Hosted verification is pending an authorized PR or push.** M06-T06 and M06-T07 remain open for the GitHub artifact handoff and report collection. The Ubuntu browser dependency installation and GitHub's aggregate status and artifacts also need verification on a hosted run.

1. Run the workflow through an authorized pull request targeting `main` or a push to `main`. Confirm that all matrix jobs appear, each consumer and framework job verifies the pack job's checksum, and the archive and reports can be downloaded from the run. Verify that an upstream matrix failure produces a failed `required-ci` check before recording hosted failure propagation. [Troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)
2. After `required-ci` passes in GitHub, activate a branch ruleset targeting `main` under **Settings → Rules → Rulesets**. Enable **Require a pull request before merging** and **Require status checks to pass**. Add the single status check `required-ci` and select **GitHub Actions** as its expected source. The repository maintainer must apply these settings. [Creating a ruleset](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository)

---

## M07 — Semantic versioning and release validation

**Assignment:** Define version/tag policy and implement a small deterministic release validator.

**Scope:** `scripts/src/validate-release.mjs`, targeted tests and release documentation. No version bump or tag creation without approval.

### Version policy

| Change | Version |
| --- | --- |
| Incompatible public component, hook, preset, controller, export or behavioral contract | Major |
| Backward-compatible public features or optional props | Minor |
| Backward-compatible bug fixes, cleanup or performance improvements | Patch |
| Documentation-only/internal changes | No package release unless justified |

| Version format | npm dist-tag | GitHub release |
| --- | --- | --- |
| `X.Y.Z` | `latest` (normal forward stable release) | Stable |
| `X.Y.Z-alpha.N` | `alpha` | Prerelease |
| `X.Y.Z-beta.N` | `beta` | Prerelease |
| `X.Y.Z-rc.N` | `next` | Prerelease |

### Tasks

- [x] **M07-T01:** Implement strict SemVer/tag validation for the supported version formats; reject malformed and unsupported prerelease tags. Use an existing suitable SemVer dependency if available rather than adding an unnecessary dependency or incomplete generic parser.
- [x] **M07-T02:** Verify tag `vX.Y.Z[-channel.N]` exactly matches `packages/motion-provider/package.json.version`.
- [x] **M07-T03:** Verify the tagged commit is an ancestor of the fetched `origin/main`, and document optional stricter rules for releasing only the current main tip. Never infer ancestry from a shallow checkout.
- [x] **M07-T04:** Validate public package name, repository URL, expected registry and required metadata. Reject unsafe tarball names or unexpected package paths.
- [x] **M07-T05:** Resolve npm channel deterministically from the version and prevent accidental promotion of prereleases or old stable versions to `latest`. Require an explicit maintenance/backport policy if needed.
- [x] **M07-T06:** Query the registry for the exact version, distinguishing confirmed absence from network/authentication errors. Treat existing versions with different integrity as fatal. If the identical tarball is already published, support recovery without republishing or changing dist-tags automatically.
- [x] **M07-T07:** Emit safe GitHub Actions outputs for version, dist-tag, prerelease flag and expected artifact name. Do not interpolate untrusted strings directly into shell source.
- [x] **M07-T08:** Unit test normal stable/prerelease tags, mismatches, malformed tags, ancestry failures, registry errors, duplicate versions, and channel downgrade prevention.

### Acceptance criteria

- [ ] Invalid release tags or versions cannot reach publishing.
- [x] Prerelease channels never replace `latest` by default.
- [x] Registry failures do not masquerade as unpublished versions.
- [x] An already-published version can be recovered only after matching artifact integrity.
- [x] Validator tests pass locally and in CI.

### Running the validator

Run the validator in an unprivileged workspace with the locked npm dependencies installed. Tarball checks use the system `tar` command. Supply a tag that already exists, or let the CLI read a GitHub `refs/tags/` event. Use a full checkout at the exact tagged commit and fetch `origin/main` before invoking the validator. To require releases from the current main tip, also compare `git rev-parse HEAD` with `git rev-parse refs/remotes/origin/main` and require identical commit IDs. [Git ancestry check](https://git-scm.com/docs/git-merge-base#Documentation/git-merge-base.txt---is-ancestor)

```sh
git fetch --no-tags origin +refs/heads/main:refs/remotes/origin/main
node scripts/src/validate-release.mjs --tag v1.2.3
node scripts/src/validate-release.mjs --tag v1.2.3 --tarball /path/to/motion-provider-1.2.3.tgz
node --test tests/release/validate-release.test.mjs
```

Successful validation prints JSON and appends `version`, `dist-tag`, `prerelease`, `artifact-name` and `status` to `GITHUB_OUTPUT` when set. `preflight` means the version is available and the channel can advance. `publish` additionally requires a correctly named archive with matching package metadata. `recover` requires the original archive with the same SHA-512 integrity as the exact npm version. A later publishing step must require `status=publish`. Recovery can proceed without republishing or updating a dist-tag.

The public registry lookup reads the exact version key and dist-tags from one validated package response. An HTTP error, including a package-level 404, or invalid metadata stops validation. New stable versions must advance beyond every published stable version. New prereleases advance their assigned dist-tag. Publishing an older stable version would require an explicit maintenance policy. [npm registry package metadata](https://github.com/npm/registry/blob/main/docs/responses/package-metadata.md)

### Implementation and verification

**2026-12-04. M07 implementation and local verification completed.** The validator uses the already-locked SemVer `6.3.2`, now declared directly in the root dev dependencies. The release tests run in the existing unprivileged CI validation job.

| Validation | Actual result |
| --- | --- |
| Locked install and package build | `npm ci --no-audit --no-fund --prefer-offline` installed 444 packages in a temporary workspace. `npm pack -w motion-provider` passed and produced `motion-provider-1.0.0.tgz` with 183 entries. Declaring the existing SemVer version via npm succeeded after the initial offline attempt reported a missing cache entry. |
| `node --test tests/release/validate-release.test.mjs` | All 31 tests passed in both the working checkout and the clean npm installation. They cover supported channels, invalid tags and metadata, checkout and ancestry failures, archive paths and metadata, registry errors, safe outputs, downgrade prevention and exact-integrity recovery. |
| Git and live registry checks | The real Git ancestry command accepted existing tag `v0.8.1` as an ancestor of local `origin/main`. The CLI rejected it from the current checkout because HEAD is elsewhere. With a simulated Git tag, the real npm archive and live registry passed validation. npm returned HTTP 200 with `latest` at `0.8.4`, and version `1.0.0` was absent at the time of the check. |
| Syntax and lint | Node syntax checks, targeted Biome, Actionlint and `git diff --check` passed. The broader library lint reported CRLF formatting differences in the Windows checkout. Its same validation scope passed on a temporary LF copy. |

The `main` CI run for `a9c4103` passed all 31 release validator tests on GitHub Actions. The test suite verifies that invalid input produces no publish status. The acceptance check for the actual publishing gate remains open until the release workflow uses that status in M10. [Hosted validation job](https://github.com/Motion-Provider/motion-provider/actions/runs/47398627487/job/145270722936)

---

## M08 — Changelog and GitHub release notes

**Assignment:** Produce consistent user-facing release notes using native GitHub capabilities and a curated changelog.

**Scope:** `.github/release.yml`, `CHANGELOG.md`, existing labels and optional PR template if genuinely needed.

### Tasks

- [x] **M08-T01:** Inspect existing release notes, tags and labels. Do not rewrite release history or claim historical changes without evidence.
- [x] **M08-T02:** Create `.github/release.yml` with categorized generated notes (configuration below).
- [x] **M08-T03:** Document or create missing labels only with authorization; reuse existing equivalent labels where possible.
- [x] **M08-T04:** Create `CHANGELOG.md` with an `Unreleased` section and verified version entries. Organize changes under Added, Changed, Fixed, Deprecated, Removed and Security where applicable.
- [x] **M08-T05:** Define release notes composition: curated version-specific notes (including migration instructions for breaking changes), GitHub-generated PR notes, contributors and install instructions. Direct commits must be captured in the curated changelog.
- [x] **M08-T06:** Specify previous-tag selection for stable and prerelease releases so generated notes have the intended comparison range. Validate the first release/no-previous-tag case.
- [x] **M08-T07:** Document release assets: tested `.tgz`, `SHA256SUMS.txt`, bundle-size report; GitHub provides source archives automatically.

### Proposed `.github/release.yml`

```yaml
changelog:
  exclude:
    labels:
      - skip-changelog
  categories:
    - title: Breaking Changes
      labels: [breaking-change]
    - title: New Features
      labels: [enhancement, feature]
    - title: Animation Engine
      labels: [engine, waapi]
    - title: Performance Improvements
      labels: [performance]
    - title: Bug Fixes
      labels: [bug]
    - title: TypeScript Improvements
      labels: [typescript]
    - title: Framework Integrations
      labels: [integration]
    - title: Documentation
      labels: [documentation]
    - title: Testing and Infrastructure
      labels: [testing, ci, infrastructure]
    - title: Other Changes
      labels: ['*']
```

Review category precedence when PRs have multiple labels. Maintain `skip-changelog` for changes that should not appear in generated notes.

### Acceptance criteria

- [X] Generated notes categorize changes using actual repository labels.
- [x] Changelog reflects verified public-facing changes and includes migration information where necessary.
- [x] Direct-to-main commits are represented in curated notes.
- [x] Stable/prerelease comparison ranges are defined.
- [x] No fictional release history or unauthorized release creation.

### Release note composition

1. Move the relevant entries from `Unreleased` into the version's changelog section once that version and release date are authorized. Summarize public API changes, deprecations, fixes, and migration instructions at the top of the release notes. Review direct-to-main commits in the same range and capture their public-facing changes here. GitHub generates notes from merged PRs. [GitHub generated release notes](https://docs.github.com/en/repositories/releasing-projects-on-github/automatically-generated-release-notes)
2. Append the GitHub-generated PR categories, contributor acknowledgments, and comparison link using the reviewed previous tag. Include direct contributors missing from the generated section after verifying their attribution in the release range. Use curated notes and verified acknowledgments for the bootstrap case below.
3. Give the exact npm install command for the published version. Substitute the validated release version in `npm install "motion-provider@$VERSION"`. Use the version directly for prerelease instructions so readers get the intended candidate.

### GitHub labels and precedence

The repository already has `enhancement`, `bug`, and `documentation`. They map to New Features, Bug Fixes, and Documentation. The inspected merged PRs had no labels, so their generated entries would use Other Changes. Global exclusions apply first. Put more specific categories earlier in the file to control precedence when labels overlap. Breaking Changes comes before every other category, and Other Changes is last.

The configuration also reserves `skip-changelog`, `breaking-change`, `feature`, `engine`, `waapi`, `performance`, `typescript`, `integration`, `testing`, `ci`, and `infrastructure`. These labels were absent during the audit. A maintainer can authorize their creation as needed. Use the existing `enhancement` label for features, so the `feature` alias is optional. Apply `skip-changelog` only when an item should be omitted from generated notes. [Configuration options](https://docs.github.com/en/repositories/releasing-projects-on-github/automatically-generated-release-notes#configuration-options)

### Previous tag selection

Use the full Git history. Eligible previous tags follow the M07 format, identify a published release of the package, sort below the target version in SemVer order, and point to an ancestor of the target commit. Check the tagged package version and publication evidence before using a candidate. Select by SemVer precedence. A newer tag date alone is insufficient.

| Target | Comparison start |
| --- | --- |
| Stable | Highest eligible stable tag. Include changes introduced during the target version's prereleases in the stable notes. |
| Prerelease | Highest eligible earlier prerelease with the same `X.Y.Z`, including transitions from alpha to beta or release candidate. Fall back to the highest eligible older stable tag. |
| No eligible tag | Use the curated changelog, reviewed commits and verified contributors. Leave out the generated comparison and automatic previous-tag selection. Review the reachable history and use the latest verified npm package as the migration baseline when one exists. |

For a selected range, review `git log --first-parent PREVIOUS_TAG..RELEASE_TAG` for direct changes and pass the previous tag explicitly as `previous_tag_name` in the GitHub notes preview. For a first release without a valid previous tag, the two legacy tags in this repository must stay outside that field. `1.0` is an older project tag and `v0.8.1` identifies the private pre-monorepo workspace. Version `0.8.4` is the published npm baseline with no corresponding Git release tag. The curated migration notes compare against that package. [GitHub notes preview API](https://docs.github.com/en/rest/releases/releases#generate-release-notes-content-for-a-release)

### Release assets

| Asset | Contents |
| --- | --- |
| `motion-provider-<version>.tgz` | Exact npm archive that passed the consumer and framework checks. |
| `SHA256SUMS.txt` | SHA-256 checksum for the tested tarball under its uploaded filename. |
| `bundle-sizes.json` | Measured bundle report from the same candidate. The existing size tool writes it to `packages/motion-provider/out/bunle-sizes.json` before it is attached under the public asset name. |
| Source ZIP and tarball | GitHub provides source archives for the release tag. Use the tested package archive for npm consumption. |

[GitHub release assets](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)

### Implementation and verification

**2026-12-04. M08 implementation and local verification completed.** The GitHub audit found zero public releases, two legacy tags, and nine labels. Five merged PRs had no labels. The newest npm version was `0.8.4`, and the repository's `1.0.0` changes therefore remain under `Unreleased`. [GitHub releases](https://github.com/Motion-Provider/motion-provider/releases) · [npm registry](https://registry.npmjs.org/motion-provider)

| Validation | Actual result |
| --- | --- |
| Public npm tarball audit | The SHA-512 digests matched registry integrity for `0.8.2`, `0.8.3`, and `0.8.4`. Manifest and file comparisons supported the historical entries and confirmed the UTC publication dates. |
| Local release YAML and comparison checks | The YAML parsed and matched the proposed taxonomy. Checks passed for existing labels, precedence, exclusions, unlabeled PRs, and stable, prerelease and first-release comparison cases. The current legacy tags produce the curated bootstrap case. |
| Migration and package checks | The changelog's TypeScript example compiled against the built package. All 37 core tests passed. `npm run size -w motion-provider` passed and produced the documented five-measurement report. |

Hosted generation with the new configuration remains unverified. It requires the configuration on GitHub and an authorized preview. The missing labels can be created by a maintainer if those categories are needed.

---

## M09 — npm Trusted Publishing and GitHub security

**Assignment:** Prepare tokenless release authentication and protected environments. This milestone includes manual maintainer actions.

**Scope:** npm package settings, GitHub repository settings, documented workflow authentication requirements.

### Codex tasks

- [ ] **M09-T01:** Verify current npm Trusted Publishing documentation and compatible GitHub-hosted runner, Node and npm versions. Verify the root npm pin is compatible with OIDC; do not silently override it.
- [ ] **M09-T02:** Confirm package `repository` metadata matches the GitHub repository; prepare `registry-url: https://registry.npmjs.org/` and job-level `id-token: write` for publishing.
- [ ] **M09-T03:** Document exact npm Trusted Publisher settings (below), including current action permissions for direct publishing rather than staging-only mode if applicable.
- [ ] **M09-T04:** Verify release workflow design separates read-only validation, `id-token: write` publishing, and `contents: write` GitHub release creation. Disable caches in the privileged publishing job; do not execute untrusted code or install project dev dependencies there.
- [ ] **M09-T05:** Document protection of `main`, `v*` tags, release workflow files and `npm-release` environment. Protect release tags from unauthorized creation, modification or deletion. Require review where available/appropriate.
- [ ] **M09-T06:** Document credential policy: no permanent `NPM_TOKEN`, no credential logs, review/revoke obsolete publishing tokens only after OIDC is proven working.

### Manual maintainer tasks

- [ ] **M09-T07:** Open [npm package access settings](https://www.npmjs.com/package/motion-provider/access) and configure GitHub Actions as a trusted publisher.
- [ ] **M09-T08:** Create the GitHub `npm-release` environment and configure allowed release tags and required reviewers where supported.
- [ ] **M09-T09:** Apply required CI status checks and branch/tag protection rules, and verify package publish ownership.
- [ ] **M09-T10:** Confirm successful trusted publishing in the authorized rehearsal before restricting alternate publishing credentials.

| npm Trusted Publisher field | Value |
| --- | --- |
| Organization/user | `Motion-Provider` (verify exact registered owner) |
| Repository | `motion-provider` |
| Workflow filename | `release.yml` |
| Environment | `npm-release` |
| Allowed action | Direct `npm publish`, if explicitly configurable |

Publishing job permissions:

```yaml
environment: npm-release
permissions:
  contents: read
  id-token: write
```

### Acceptance criteria

- [ ] npm Trusted Publisher configuration matches the workflow exactly.
- [ ] Privileged permissions are job-scoped, protected and cannot be reached from ordinary PR CI.
- [ ] No permanent npm token is added to the repository.
- [ ] Remaining manual configuration is explicit; do not claim OIDC is operational before an authorized successful publication.

---

## M10 — Tag-triggered continuous delivery

**Assignment:** Implement `.github/workflows/release.yml` as a secure, recoverable artifact-based release pipeline.

**Scope:** `.github/workflows/release.yml`, release scripts, CI integration and artifact verification. Do not trigger an actual release during implementation.

### Workflow topology

```text
validate
   ↓
quality + unit/SSR + browser + compiler + bundle checks
   ↓
build-and-pack (one artifact + checksums + metrics)
   ↓
consumer matrix (npm / pnpm / Yarn / Bun) + framework checks
   ↓
publish (OIDC / protected environment)
   ↓
verify registry integrity + intended dist-tag
   ↓
github-release (notes + assets)
```

Use the existing test commands and reusable job orchestration where practical. The tag pipeline must validate the tagged commit and exact release artifact; do not rely solely on a previous passing `main` run.

### Tasks

- [x] **M10-T01:** Trigger on pushes matching `v*`; apply strict validation from M07. Optionally add a nonpublishing dry-run path if needed for rehearsal, without granting publish credentials to it.
- [x] **M10-T02:** Serialize publishing and guard against older queued/restarted releases overwriting newer `latest` tags. Do not cancel a running publication. Document GitHub concurrency behavior (pending runs may be replaced; it is not a guaranteed FIFO queue).
- [x] **M10-T03:** Check out the exact tagged commit, verify ancestry and run required quality, unit, SSR, browser, compiler and bundle checks using the locked toolchain.
- [x] **M10-T04:** Create one release `.tgz` using npm pack and the library's `prepack` behavior. Capture package name/version, actual filename, SHA-256 checksum, npm-style SHA-512 SRI and bundle metrics. Ensure no stale output or unrelated artifacts are included.
- [x] **M10-T05:** Upload the tarball and integrity metadata as GitHub Actions artifacts. Every consumer and framework job downloads and verifies the same artifact before testing.
- [x] **M10-T06:** Require all compatibility and quality jobs to succeed before entering the protected `npm-release` environment. Use the approved GitHub-hosted runner and pinned compatible Node/npm CLI.
- [x] **M10-T07:** The publish job downloads only the validated artifact, verifies checksums, performs final version/channel/registry checks and publishes that tarball via OIDC. Do not rebuild, run arbitrary repository scripts, or install project dev dependencies with OIDC permission.
- [x] **M10-T08:** Verify that the npm version appears with expected `dist.integrity` and intended dist-tag; allow bounded retries for registry propagation. An exact integrity match is required before considering publication successful. Verify public install from the registry in a clean consumer without credentials.
- [x] **M10-T09:** Implement a separate GitHub release job with `contents: write` and no OIDC. Use GitHub CLI to create the release for the existing verified tag, incorporate M08's notes and attach tarball/checksum/bundle metrics. Mark prereleases appropriately and avoid incorrectly setting them as latest.
- [x] **M10-T10:** Make recovery idempotent: if npm already contains the identical artifact, do not republish; resume verification and missing GitHub release steps. If a GitHub release already exists, verify it and safely repair missing assets/notes without silently replacing different artifacts. Fail on mismatches.
- [x] **M10-T11:** Test workflow expressions, permissions, dependencies, branch/tag conditions, error paths and artifact handling. Pin reviewed third-party actions to full commit SHAs. Expose useful logs without secrets.

### Illustrative publish operation (not a command to run now)

```sh
npm publish "$PACKAGE_TARBALL" --access public --tag "$DIST_TAG"
```

Trusted publishing generates provenance automatically where the package/repository visibility and runner meet npm's requirements. Confirm the attestation in the registry rather than merely assuming it exists.

### Illustrative GitHub release operation

```sh
gh release create "$GITHUB_REF_NAME" \
  "$PACKAGE_TARBALL" \
  SHA256SUMS.txt \
  bundle-sizes.json \
  --verify-tag \
  --generate-notes \
  --title "Motion Provider $GITHUB_REF_NAME"
```

Use the actual bundle report filename produced in M03; pass curated notes and the intended previous tag as required. Add `--prerelease` for alpha/beta/RC releases. The final workflow must handle existing releases rather than blindly executing this example on retries.

### Acceptance criteria

- [x] No publishing step can run before all required checks pass.
- [x] Every downstream job validates the same release tarball, and the published SRI matches it.
- [x] Release validation rejects malformed tags, version conflicts and accidental dist-tag downgrade.
- [x] Publish and GitHub release credentials are isolated.
- [x] Prereleases are correctly tagged and cannot replace the stable channel.
- [x] Partial failures can be recovered without republishing or overwriting immutable artifacts.
- [ ] No real release is created until M12 receives explicit maintainer approval.

### Implementation and verification

The tag workflow uses the reusable CI workflow and its required check to gate npm Trusted Publishing. Every compatibility job tests the same tarball, downloaded by artifact ID and checked against its SHA-256. The publishing job verifies the SHA-512 SRI and performs a fresh registry eligibility check. The GitHub release job uses a separate permission grant and verifies asset digests during recovery. [Release workflow](.github/workflows/release.yml) · [Reusable CI](.github/workflows/ci.yml)

GitHub serializes releases in the `motion-provider-npm-release` concurrency group without canceling the running release. A new queued run may replace a pending run. The workflow rechecks npm immediately before publishing because queue order cannot establish SemVer order. Recovery leaves dist-tags in place and can verify an older identical artifact when its channel has advanced to a newer version in the same channel. [GitHub Actions concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)

The `v1.0.0` run passed required CI and published `motion-provider@1.0.0` with signed provenance. The publish log reported pending npm processing. The following job exhausted its roughly 70-second retry window and skipped the clean install and GitHub release steps. The logs do not identify which registry condition was pending. A read-only comparison on 2026-12-05 verified that the original Actions tarball and public npm tarball are byte-identical, `latest` points to `1.0.0`, and the provenance identifies the original tag and commit. The revised verifier passed against the public package in a credential-free consumer. [Original run](https://github.com/Motion-Provider/motion-provider/actions/runs/47423454892) · [Tested artifact](https://github.com/Motion-Provider/motion-provider/actions/runs/47423454892/artifacts/15889657181) · [npm version](https://www.npmjs.com/package/motion-provider/v/1.0.0)

Registry verification now makes up to 13 attempts with just over five minutes of backoff. It records whether the registry request, exact version, dist-tag or provenance is pending and rejects a different integrity immediately. The clean consumer also checks that the npm audit verified a SLSA attestation for the exact Motion Provider version. Actionlint, workflow behavior simulations and the Node release tests passed. The added regression tests cover delayed propagation, integrity mismatch, missing provenance and recovery when the channel has advanced. [Registry verification tests](tests/release/registry-verification.test.mjs)

Local checks also passed for `npm ci --no-audit --no-fund` in an isolated source export, the library build, library and fixture typechecking, Biome on the repository's LF line endings, 37 unit and SSR tests, React Compiler, bundle budgets, and 16 browser tests each on Chromium, Firefox and WebKit. The same local `npm pack` tarball passed all four package-manager fixtures, a separate npm check on Node `20.0.0`, and all five production framework fixtures.

The maintainer had already published `1.0.0` to npm before this work. GitHub has no public release for `v1.0.0`. Hosted execution of the revised workflow and creation of a GitHub release remain pending authorization. A retry of the original run uses its original tagged workflow and can resume from verification while its artifacts are retained. [GitHub workflow reruns](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)

---

## M11 — README, installation docs and distribution visibility

**Assignment:** Update public-facing installation instructions and status information after compatibility checks are implemented.

**Scope:** root README, library README, existing Astro documentation and landing installation snippets.

### Tasks

- [x] **M11-T01:** Add all four installation commands to both READMEs where appropriate.
- [x] **M11-T02:** Add dynamic CI, npm version, downloads and license badges. Add bundle-size badge only if the service accurately measures the public package; otherwise link to measured CI reports. Never hard-code passing badges or unverified metrics.
- [x] **M11-T03:** Document ESM, React peer requirement, supported Node range, public exports and supported frameworks according to actual test results.
- [x] **M11-T04:** Add or extend the existing package-manager selector in Astro docs and landing snippets. Reuse existing components/design system and accessible copy-to-clipboard behavior. Avoid creating a new global state provider solely for this selector.
- [x] **M11-T05:** Document stable and prerelease installation channels and link to GitHub releases/changelog.
- [x] **M11-T06:** Ensure package README links resolve from npm, and root documentation does not imply four separate registries or untested compatibility guarantees.

### Installation commands

```sh
npm install motion-provider
pnpm add motion-provider
yarn add motion-provider
bun add motion-provider
```

### Proposed badges

```markdown
[![CI](https://github.com/Motion-Provider/motion-provider/actions/workflows/ci.yml/badge.svg)](https://github.com/Motion-Provider/motion-provider/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/motion-provider)](https://www.npmjs.com/package/motion-provider)
[![npm downloads](https://img.shields.io/npm/dm/motion-provider)](https://www.npmjs.com/package/motion-provider)
[![License](https://img.shields.io/npm/l/motion-provider)](https://www.npmjs.com/package/motion-provider)
```

### Acceptance criteria

- [x] All four installation commands are accurate and available to consumers.
- [x] Support claims match verified results from M04/M05.
- [x] CI/version/license/download links are valid; no fabricated status.
- [x] Docs and landing build without regressions or unnecessary dependencies.

### Implementation and verification

Both READMEs list npm, pnpm, Yarn and Bun as clients of the same public npm registry. The compatibility text uses the published manifest and the M04/M05 fixtures. Release instructions describe the `latest`, `alpha`, `beta` and `next` dist-tags and link to GitHub Releases and the changelog. The dynamic badges report live status, and the bundle-size links point to CI run artifacts. [npm metadata](https://registry.npmjs.org/motion-provider) · [CI workflow](https://github.com/Motion-Provider/motion-provider/actions/workflows/ci.yml)

| Check | Result |
| --- | --- |
| `npm run build -w motion-provider`, `npm run build -w docs`, `npm run typecheck -w docs`, and `npm run build -w landing` | Passed. The Astro installation guide appears in the production export, search index and sitemap. Next.js completed its static export and typecheck. |
| Node.js and Playwright Chromium against both production exports | All four selections and exact clipboard values passed with keyboard navigation. The Astro guide displays all commands with JavaScript disabled. The landing command fit a 320 px viewport and passed clipboard fallback, failure feedback and focus restoration checks. |
| `npm pack -w motion-provider --dry-run --json`, changed-file Biome checks and `git diff --check` | Passed. The updated package README is included in the tarball. |
| README link and badge check with Node.js | No unexpected failures across 26 external URLs. The npm website challenged the automated client, so package availability was verified through the public registry. The README links use GitHub docs and setup guides because the custom site domains served certificate errors or did not return the apps during validation. |

The public npm registry lists `1.0.0` as `latest`. The prerelease commands are conditional on future tags, and the app changes are verified in local production builds. [Public npm package](https://www.npmjs.com/package/motion-provider) · [GitHub Releases](https://github.com/Motion-Provider/motion-provider/releases)

---

## M12 — Release rehearsal, stable release and recovery runbook

**Assignment:** Prove the release process end-to-end before the first stable release. Actual tags, registry writes and public releases require explicit approval.

**Scope:** completed release infrastructure, changelog, version bump, GitHub/npm verification and operational runbook.

### Tasks

- [ ] **M12-T01:** Run full CI and local tarball validation from a clean checkout. Confirm protection rules, Trusted Publisher settings, package metadata and changelog.
- [ ] **M12-T02:** Select a new unused prerelease version based on M01's API comparison. Prepare and review a version bump using npm, update the changelog and lockfile, and merge through the normal protected-branch process.
- [ ] **M12-T03:** Obtain explicit approval, then create and push the matching annotated prerelease tag from the verified merged commit. Monitor the release workflow and resolve failures.
- [ ] **M12-T04:** Verify the published prerelease version, channel, integrity, provenance (where supported), package contents and registry installation via npm, pnpm, Yarn and Bun. Verify `latest` did not change.
- [ ] **M12-T05:** Verify GitHub prerelease notes, correct tag, artifact checksums and bundle report. Test recovery behavior for a failed post-publish step without publishing another version unnecessarily.
- [ ] **M12-T06:** Choose the final stable version, update changelog/migration notes, and repeat version bump/review/merge/tag with explicit approval. Do not reuse the prerelease artifact as a stable version: changing package version changes the tarball and requires fresh validation.
- [ ] **M12-T07:** Verify stable npm publication and `latest` only after successful validation, check all four public registry install commands, and verify GitHub release assets/notes and docs badges.
- [ ] **M12-T08:** Document recovery commands, authorization requirements and known limitations. Record the actual published version, tag, commit, run URL, registry integrity, and release URL.

### Maintainer runbook

Use the repository's pinned Node and npm versions. Record the registry state and compare the candidate's public changes against the last stable package before choosing a version.

```sh
npm view motion-provider versions --json
npm view motion-provider dist-tags --json
```

Prepare the approved candidate in the library workspace. The current rehearsal candidate is `1.0.1-beta.1`, which the release validator maps to `beta`. The proposed stable follow-up is `1.0.1`, subject to another availability check and the result of the beta rehearsal.

```sh
npm version 1.0.1-beta.1 -w motion-provider --no-git-tag-version --ignore-scripts
```

Review the candidate's workspace manifest, lockfile, and version-specific changelog, then put the candidate through the protected PR process. Confirm the `main` and `v*` rules, the `npm-release` environment's tag restrictions and approvals, and the npm Trusted Publisher's repository, workflow filename, environment and direct publish permission before tagging. Recheck that the exact candidate version and tag are unused and record the stable `latest` value for comparison after the beta.

After the candidate merges, look up the successful `required-ci` check on the exact approved SHA on `main`. The following tag and push are release actions and require explicit maintainer approval.

```sh
git fetch origin main --tags
commit='<approved full commit SHA>'
tag='v1.0.1-beta.1'
git merge-base --is-ancestor "$commit" origin/main || exit 1
git tag -a "$tag" "$commit" -m "Motion Provider $tag"
git push origin "$tag"
```

Proceed with tagging only if the ancestry check succeeds. Monitor the Release workflow through registry verification and GitHub release creation. Record the exact version, tag, commit, run, npm SRI and GitHub release URL. Compare npm's SRI with the tested tarball, verify provenance and clean installs from npm, pnpm, Yarn and Bun, and check the GitHub notes and assets (`.tgz`, `SHA256SUMS.txt`, and `bundle-sizes.json`). For the beta, confirm `beta` points to the exact version, `latest` still has its recorded value, and the GitHub release is flagged as a prerelease.

After the beta succeeds, reconfirm the stable version, prepare and review a fresh npm bump and changelog entry, and repeat the protected PR, explicit tag approval and verification on the stable commit. The stable artifact must be packed and tested for the stable version. Confirm `latest` then points to it and the CI, npm version, downloads and license badges resolve.

### Recovery matrix

| Failure | Recovery |
| --- | --- |
| Build or validation failure | Fix source; rerun validation. If the tagged commit needs changing, use a new version/tag or explicitly authorized correction before publication. |
| Package-manager incompatibility | Fix distribution; rerun all required artifact checks. |
| OIDC failure | Verify workflow filename, environment, repository metadata, permissions, npm CLI and account configuration; rerun. |
| npm publish succeeded; verification failed | Compare the exact registry version with the retained Actions tarball and verify the current channel. With approval, rerun failed jobs on the original run so the publish job's successful result is reused. |
| npm succeeded; GitHub release failed | Resume only after published artifact integrity is confirmed; repair GitHub release idempotently. |
| Existing version has different integrity | Stop. Do not overwrite or reuse the version. |
| Bad stable release | Publish corrective version; temporarily restore a known-good dist-tag if authorized. |
| Incorrect prerelease/channel | Repair tags with maintainer approval after confirming the registry state. |
| Already-published version | Recover with the original bytes and compare both digests before taking any release action. If the run's retained artifacts expired and no verified copy is available, stop recovery at that point. |

For `v1.0.0`, the publish job succeeded in run `47423454892`. The artifact named `packed-motion-provider-1` contains the exact tested tarball and `package-integrity.json`. A maintainer can download it and compare it with the current registry before deciding whether to rerun verification.

```sh
run_id=47423454892
proof_dir=$(mktemp -d)
gh run download "$run_id" --repo Motion-Provider/motion-provider --name packed-motion-provider-1 --dir "$proof_dir"
npm view motion-provider@1.0.0 dist.integrity --json > "$proof_dir/registry-integrity.json"
node --input-type=module - "$proof_dir" <<'JS'
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const { filename, sha256, integrity } = JSON.parse(readFileSync(join(dir, 'package-integrity.json'), 'utf8'));
assert.equal(filename, 'motion-provider-1.0.0.tgz');
const archive = readFileSync(join(dir, filename));
assert.equal(createHash('sha256').update(archive).digest('hex'), sha256);
assert.equal(`sha512-${createHash('sha512').update(archive).digest('base64')}`, integrity);
const published = JSON.parse(readFileSync(join(dir, 'registry-integrity.json'), 'utf8'));
assert.deepEqual(Array.isArray(published) ? published : [published], [integrity]);
JS
npm view motion-provider dist-tags --json
```

If the integrity matches, `latest` still points to `1.0.0`, and the tested package and notes artifacts are available, an explicitly authorized `gh run rerun 47423454892 --repo Motion-Provider/motion-provider --failed` can resume verification and then create the GitHub release. GitHub reruns use the original tagged workflow and keep successful jobs' outputs. If the artifact or notes have expired, or an uploaded asset has a different digest, investigate with the maintainer before repairing the release. [GitHub workflow reruns](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)

Illustrative recovery commands, for manual use only after verifying versions and obtaining approval:

```sh
npm dist-tag add motion-provider@1.0.0 latest
npm deprecate motion-provider@1.0.1 "Upgrade to the corrected release."
```

### Acceptance criteria

- [ ] Authorized prerelease successfully proves OIDC publishing and release automation without changing `latest`.
- [ ] Authorized stable release succeeds with the correct semantically chosen version and dist-tag.
- [ ] npm registry integrity matches the tested artifact and all four consumer install paths work.
- [ ] GitHub release contains correct notes, version tag and downloadable artifacts.
- [x] Recovery procedures are documented and safe to execute without mutating immutable versions.
- [x] Actual release evidence is recorded, or the release remains explicitly blocked pending approval.

### Rehearsal evidence and blockers

**2026-12-05.** The API changes identified in M01 were included in `1.0.0`. The diff since that release has package documentation and metadata changes with the same library source and public entry points. `1.0.1-beta.1` is the candidate for exercising the corrected distribution and release process. The proposed stable version is `1.0.1`. Neither version nor its tag was present during preflight. The beta manifest and lockfile were generated with npm and reviewed for version-only changes. The prerelease changelog describes the package README and verification changes.

The local candidate used a fresh `npm ci` in an isolated source export comprising `main` and the pending release changes. Build, Biome, package and fixture typechecks, 37 unit/SSR tests, 38 release tests, React Compiler and bundle budgets passed. Chromium, Firefox and WebKit each passed 16 tests. The reusable CI pack step verified `motion-provider-1.0.1-beta.1.tgz` with SHA-256 `a1128eccfe42d27ef4060af3b02019aa4ea102059e02f816e3531a60b0fd6398`. The release validator accepted the archive against the live registry with a simulated tag, and release-note preparation selected `v1.0.0` as the comparison tag. This fingerprint belongs to the local rehearsal. GitHub Actions will pack and verify its own artifact from the exact approved tagged commit.

The exact local beta tarball passed five isolated package-manager checks (npm, pnpm, Yarn, Bun and npm on Node 20) and five production framework checks (Vite, Next.js SSR, Next.js static export, Astro and TanStack Start). The docs and landing production builds passed after compiling their shared UI workspace dependency. The install selectors also passed their production browser smoke check.

Actionlint and the workflow simulations verified recovery after publish, including reuse of an identical already-published version, refusal to downgrade the channel or replace differing assets, and repair of a draft with missing assets. The runbook's checksum commands passed against the original `v1.0.0` artifact and live npm SRI. The live release status remained unchanged during those checks.

| Existing `1.0.0` evidence | Observation |
| --- | --- |
| Registry version and stable channel | npm `latest` points to `motion-provider@1.0.0`. The four documented public installs passed isolated exports, React peer resolution and SSR checks. |
| Tag and commit | Annotated `v1.0.0` resolves to `0b2a8fc15b4bd1c104aa976d99d5cc24855b00b8`. |
| Release run and artifact | [Run 47423454892](https://github.com/Motion-Provider/motion-provider/actions/runs/47423454892) published successfully to npm. [Tested artifact 15889657181](https://github.com/Motion-Provider/motion-provider/actions/runs/47423454892/artifacts/15889657181) matched the npm tarball byte for byte. |
| Registry integrity and provenance | `sha512-hCEGhZm5XbgNeF0pETj6KrBLx/JdB1VuubzNmgCTB2Pn5wgALpz1maXFY2jBMy9BnP5VK4S2w98uXKwTQ6deVg==`. npm verified the signed SLSA attestation, which identifies the annotated tag, tested commit and original workflow run. |
| GitHub release URL | Pending recovery. The Releases API returned HTTP 404 for `v1.0.0`, and the original workflow skipped GitHub release creation. The original tarball and notes were still retained at verification time, with expiration scheduled for 2026-12-18. |

The active `main-ci` ruleset requires `required-ci`, and the current `main` commit passed hosted CI. The `release-tag-creation` and `release-tag-immutability` rulesets are disabled. The `npm-release` environment exposes no deployment protection rules or branch/tag policy. npm Trusted Publisher account settings require maintainer access to confirm. The tested historical publication confirms that provenance was produced for `v1.0.0`. [Main CI](https://github.com/Motion-Provider/motion-provider/actions/runs/47558416058) · [Repository rulesets](https://api.github.com/repos/Motion-Provider/motion-provider/rulesets) · [Release environment](https://api.github.com/repos/Motion-Provider/motion-provider/environments/npm-release) · [npm Trusted Publishers](https://docs.npmjs.com/trusted-publishers/)

Hosted rehearsal is blocked pending verification and enforcement of the release protections, review and merge of the candidate, and explicit authorization to tag and publish. Any rerun that can create the existing `v1.0.0` GitHub release also needs authorization. The stable follow-up depends on the completed beta rehearsal and separate approval.

---

## Definition of done

- [ ] One npm registry publication makes Motion Provider available through npm, pnpm, Yarn and Bun.
- [ ] Development remains npm-based, with no unnecessary release dependencies or competing root lockfiles.
- [ ] Pull requests and `main` have reliable CI covering quality, types, unit/SSR, browsers, compiler, size and consumer/integration checks.
- [ ] The exact tested tarball is published, with matching registry integrity and provenance where supported.
- [ ] Tag-based release workflow is secured using OIDC and protected GitHub environments; no permanent npm publishing token is stored.
- [ ] Semantic versions and prerelease channels are validated, release notes and GitHub assets are generated, and partial failures are recoverable.
- [ ] READMEs and docs reflect actual support and installation commands.
- [ ] An authorized prerelease rehearsal and stable release have been completed, or publication is explicitly pending maintainer approval.

## References

Verify these official references again during implementation, particularly action/tool versions and Trusted Publishing requirements:

- [npm Trusted Publishers](https://docs.npmjs.com/trusted-publishers/)
- [npm pack](https://docs.npmjs.com/cli/commands/npm-pack/)
- [npm publish](https://docs.npmjs.com/cli/commands/npm-publish/)
- [npm dist-tag](https://docs.npmjs.com/cli/commands/npm-dist-tag/)
- [Semantic Versioning](https://semver.org/)
- [GitHub automatically generated release notes](https://docs.github.com/en/repositories/releasing-projects-on-github/automatically-generated-release-notes)
- [GitHub CLI release creation](https://cli.github.com/manual/gh_release_create)
- [GitHub Actions security hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
- [Playwright CI](https://playwright.dev/docs/ci)
- [Yarn Plug'n'Play](https://yarnpkg.com/features/pnp)
