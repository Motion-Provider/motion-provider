# Motion Provider Playground

The Playground is a Next.js app for building and previewing Motion Provider animations in the browser. Import HTML or start from a preset layout, configure animations per layer, and preview a layer or replay the full sequence. Use the Islands editors to explore individual Motion Provider components and export their JSX.

[Visit playground.motionprovider.dev](https://playground.motionprovider.dev)

## Run locally

Use the [repository prerequisites](../../README.md#develop-locally) and run these commands from the root.

```sh
npm ci
npm run build -w motion-provider
npm run dev -w playground
```

Open [localhost:8312](http://localhost:8312).

## Static deployment

After building the library above, run `npm run build -w playground` from the root. The static site is generated in `apps/playground/out`. Use `npm run start -w playground` to preview it locally, or upload the `out` folder to Netlify.

## Import and export

- Paste rendered HTML or open an HTML file. The sandbox supports inline styles, embedded style blocks, and standard Tailwind utilities. Include any custom class definitions in a style block. Use absolute image URLs for assets hosted elsewhere.
- Plain text tags can use `MotionText`. Rich text keeps its nested markup and can use `MotionContainer`. Images with a source can use `MotionImage`. Lists and repeated siblings can use `MotionChain`.
- Drafts and saved projects are stored in the current browser. A copied project link contains the project's HTML and animation settings.
- **Export code** lets you copy or download a TSX component with CSS or Tailwind CSS, or copy a project link. Workspace exports include a typed `createMotionConfig` registry when they use animations.

## Where to make changes

- [`src/app/page.tsx`](src/app/page.tsx) opens the main workspace and [`src/features/`](src/features) contains its editor and dialogs.
- [`src/features/islands/`](src/features/islands) contains the single-component editors.
- [`src/lib/export.ts`](src/lib/export.ts) generates workspace exports.
