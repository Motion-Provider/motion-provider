# Motion Provider landing site

The public site introduces the library through interactive Learn demos, library comparisons, a video tour of the Playground, and animation showcases. It uses the Next.js Pages Router and builds to a static site.

[Visit motionprovider.dev](https://motionprovider.dev)

## Run locally

Use the [repository prerequisites](../../README.md#develop-locally) and run these commands from the root.

```sh
npm ci
npm run build -w motion-provider
npm run build -w @motion/ui
npm run dev -w landing
```

Open [localhost:62335](http://localhost:62335). After building the workspace dependencies above, run `npm run build -w landing` from the root. The static export goes to `apps/landing/out/`.

## Where to make changes

- [`src/pages/index.tsx`](src/pages/index.tsx) assembles the homepage, and [`src/sections/`](src/sections) contains its sections.
- [`src/constants/navigation.data.ts`](src/constants/navigation.data.ts) defines the site navigation and links to the docs and Playground.
- [`public/assets/videos/`](public/assets/videos) holds the Playground tour videos.
