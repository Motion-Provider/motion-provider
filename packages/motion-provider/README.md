# Motion Provider

Motion Provider is a preset-driven animation library for React and the DOM, built on the Web Animations API.

The package uses ES modules and declares Node.js 20 or later and React 19. Browser playback requires the Web Animations API.

## Usage

```jsx
import { Motion } from "motion-provider";
import { fadeIn } from "motion-provider/presets";

export function Intro() {
  return <Motion definition={fadeIn}>Hello, Motion Provider.</Motion>;
}
```

The main entry exports React components, hooks, and configuration helpers. Use `motion-provider/presets` to import individual animation definitions.

Motion Provider is released under the MIT license. [Project repository](https://github.com/Motion-Provider/motion-provider)
