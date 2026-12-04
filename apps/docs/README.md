# Motion Provider docs


The documentation site publishes guides, component and hook references, and hands-on tutorials. Astro renders Markdown and MDX pages as a static site. Interactive examples use React and Motion Provider.

[Visit docs.motionprovider.dev](https://docs.motionprovider.dev)

## Run locally

Use the [repository prerequisites](../../README.md#develop-locally) and run these commands from the root.

```sh
npm ci
npm run build -w motion-provider
npm run build -w @motion/ui
npm run dev -w docs
```

Open [localhost:18863](http://localhost:18863). After building the workspace dependencies above, run `npm run typecheck -w docs` to check the Astro app or `npm run build -w docs` to generate the static site in `apps/docs/dist/`.

## Edit the docs

- Write guides and tutorials in the [root `docs/` directory](../../docs). The collection schema in [`src/content.config.ts`](src/content.config.ts) defines the frontmatter fields.
- Edit interactive example source in [`docs/examples/`](../../docs/examples).
- Update the docs homepage and search endpoint in [`src/pages/`](src/pages), or the shared article layout in [`src/layouts/DocLayout.astro`](src/layouts/DocLayout.astro).
