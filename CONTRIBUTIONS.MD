# Contributing to Motion Provider

## Set up the repository

Install Git, Node.js 24 or later, and the npm version pinned in the root [`package.json`](package.json) under `devEngines.packageManager`. Verify your versions with `node --version` and `npm --version`.

Fork the repository if you need your own remote to push to. Clone your fork or the main repository, then create a branch from `main`. Run the remaining commands from the repository root.

```sh
npm ci
```

The root `package-lock.json` covers the app and package workspaces. When adding a dependency, install it in the workspace that uses it, for example `npm install <package> -w playground`. Include the relevant manifest and lockfile changes in the same pull request. The standard local setup requires no `.env` file or service credentials. The app builds may need network access to download Google Fonts.

## Find the code

| Location | What belongs there |
| --- | --- |
| [`packages/motion-provider`](packages/motion-provider) | Published library. React components and hooks, the Web Animations API engine, preset definitions, and public types. |
| [`packages/ui`](packages/ui) | Shared UI used by the landing and docs apps. |
| [`packages/typescript-config`](packages/typescript-config) | Shared TypeScript configurations. |
| [`apps/landing`](apps/landing) | Next.js landing site, marketing sections, showcases, and interactive Learn previews. |
| [`apps/docs`](apps/docs) | Astro site, article layouts, navigation, and search. |
| [`apps/playground`](apps/playground) | Next.js animation workspace, Islands editors, and code export. |
| [`docs`](docs) and [`docs/examples`](docs/examples) | Published Markdown and MDX articles and their interactive examples. |
| [`tests/core`](tests/core) and [`tests/browser`](tests/browser) | Node tests for engine, lifecycle, and server rendering, plus Playwright tests for browser behavior. |
| [`scripts/src`](scripts/src) | Repository utilities for favicon sync, bundle size, and local cleanup. |

## Run and build the apps

Build the shared packages before starting an app directly. The apps consume compiled workspace exports from `dist/`. Rebuild a shared package after editing its source so the app picks up the changes.

```sh
npm run build -w motion-provider
npm run build -w @motion/ui
```

Only Landing and Docs need the `@motion/ui` build.

| App | Start development | Local address | Production build output |
| --- | --- | --- | --- |
| [Landing](apps/landing/README.md) | `npm run dev -w landing` | `http://localhost:62335` | `apps/landing/out/` |
| [Docs](apps/docs/README.md) | `npm run dev -w docs` | `http://localhost:18863` | `apps/docs/dist/` |
| [Playground](apps/playground/README.md) | `npm run dev -w playground` | `http://localhost:8312` | `apps/playground/.next/` |

Run `npm run dev` to start the app dev servers together. Run `npm run build` for a full build through Turborepo, which builds dependencies before their consumers. To build one app after building its shared dependencies, run `npm run build -w <workspace>` with `landing`, `docs`, or `playground`. See the app READMEs for serving or previewing each app.

The app dev and build scripts copy favicons from [`public/favicon`](public/favicon). Edit the source assets there and leave generated copies and build outputs out of commits.

## Make a change

- Follow the TypeScript and React patterns in the code you touch. [Biome](biome.json) configures formatting, lint, and import organization for the repository.
- For a library API change, check the public entry points in [`src/index.ts`](packages/motion-provider/src/index.ts), [`src/presets/index.ts`](packages/motion-provider/src/presets/index.ts), and the package [`exports`](packages/motion-provider/package.json). Update the public types, relevant docs, and affected examples together.
- For a named animation preset, put the typed definition in the [presets entry point](packages/motion-provider/src/presets/index.ts) and register the mode in the [animation map](packages/motion-provider/src/constants/animations.ts). Update the relevant tests and try it in a real browser.
- For a docs page, follow nearby Markdown or MDX files and the [content schema](apps/docs/src/content.config.ts). Each page needs a `title`. Use `order` to position it in its section and `draft: true` to keep it out of the production site. Put interactive examples in [`docs/examples`](docs/examples) and verify that the article and example render together.

## Check your changes

Run the applicable checks and report the results in your pull request.

| Check | Command |
| --- | --- |
| Repository lint | `npm run lint` |
| Biome checks for files you edited | `npx biome check <paths>` |
| Format files you edited | `npx biome format --write <paths>` |
| Library typecheck and build | `npm run build -w motion-provider` |
| Node tests | `node --test tests/core/*.test.mjs` after building the library |
| Docs typecheck | `npm run typecheck -w docs` after building shared packages |
| Bundle size and tree shaking | `npm run size -w motion-provider` after building the library |
| Production build | `npm run build` or `npm run build -w <workspace>` after building that app's shared dependencies |

The library's `npm test` script points to a missing package-local tests directory. Use the root `tests/core` command above. If you hit a failure, run the same check on your base revision before attributing it to your change.

For Web Animations API or browser lifecycle changes, run the Playwright suite. Install the Playwright version listed in [`tests/package.json`](tests/package.json) temporarily at the root, then install its Chromium binary once before running the suite.

```sh
npm install --no-save --no-package-lock "playwright@^1.64.1"
npx playwright install chromium
npm run test:browser -w motion-provider
```

The runner starts its own local server and defaults to Chromium. Set `BROWSER` to `firefox` or `webkit` after installing the corresponding browser. Set `BROWSER_EXECUTABLE` if you need to use a specific installed browser binary.

For UI changes, open the affected app and exercise the changed interaction. Check keyboard navigation, focus, reduced motion, and narrow layouts where relevant. Include screenshots or a short recording when the change is visible.

## Report issues and open a pull request

- Check existing issues and pull requests before starting substantial work. For a bug, include the affected version or commit, browser and OS where relevant, expected and actual behavior, and the smallest reproduction you can provide. For a feature, describe the use case and include an example of the proposed API or interaction. [GitHub issues](https://github.com/Motion-Provider/motion-provider/issues)
- Open a focused pull request against `main`. Explain what changed and why, link the issue if there is one, and list the verification commands and their results. Call out any API or behavior changes that users need to account for. [GitHub pull requests](https://github.com/Motion-Provider/motion-provider/pulls)
- Use descriptive commits. Recent commits often use a type and workspace scope, such as `fix(playground): preserve exported animation settings`.

The project is licensed under the [MIT License](LICENSE).
