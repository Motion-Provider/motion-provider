import assert from "node:assert/strict";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { isAbsolute, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
	createMotionConfig,
	createMotionGetter,
	createMotionRegistry,
	getAnimation,
	Motion,
	MotionChain,
	MotionContainer,
	MotionImage,
	MotionLink,
	MotionText,
	useAnimationMixer,
	useController,
	useReducedMotion,
} from "motion-provider";
import { fadeIn, fadeUp } from "motion-provider/presets";
import { createElement, version as reactVersion } from "react";
import { version as reactDomVersion, renderToString } from "react-dom/server";

const manager = process.argv[2];
const fixture = realpathSync(fileURLToPath(new URL(".", import.meta.url)));

function assertIsolated(file) {
	const fromFixture = relative(fixture, realpathSync(file));
	assert.ok(
		!isAbsolute(fromFixture) && fromFixture !== ".." && !fromFixture.startsWith(`..${sep}`),
		`Dependency resolved outside the consumer: ${file}`,
	);
}

const root = await import.meta.resolve("motion-provider");
const presets = await import.meta.resolve("motion-provider/presets");
const server = await import.meta.resolve("react-dom/server");
for (const url of [root, presets, server]) assertIsolated(fileURLToPath(url));

const manifest = JSON.parse(readFileSync(new URL("../package.json", root), "utf8"));
assert.equal(manifest.name, "motion-provider");
assert.deepEqual(Object.keys(manifest.exports).sort(), [".", "./presets"]);
assert.deepEqual(manifest.peerDependencies, { react: "^19.0.0" });
await assert.rejects(import("motion-provider/catalog"), {
	code: "ERR_PACKAGE_PATH_NOT_EXPORTED",
});

const react = realpathSync(createRequire(import.meta.url).resolve("react"));
assertIsolated(react);
for (const entry of [root, server]) {
	assert.equal(realpathSync(createRequire(entry).resolve("react")), react);
}
assert.match(reactVersion, /^19\./);
assert.equal(reactDomVersion, reactVersion);
if (manager === "yarn") {
	assert.ok(process.versions.pnp, "Yarn's Plug'n'Play resolver is inactive");
	assert.equal(existsSync(new URL("./node_modules", import.meta.url)), false);
}
if (manager === "pnpm") {
	assert.ok(existsSync(new URL("./node_modules/.pnpm", import.meta.url)));
	assert.equal(existsSync(new URL("./node_modules/.pnpm/node_modules", import.meta.url)), false);
}

assert.equal(typeof window, "undefined");
assert.equal(typeof document, "undefined");
assert.deepEqual(fadeIn.initial, { opacity: 0 });
const props = { animation: { mode: "fadeIn" } };
const config = createMotionConfig({ greeting: { type: "MotionContainer", props } });
assert.deepEqual(getAnimation(config, "greeting"), props);
assert.deepEqual(createMotionGetter(config)("greeting"), props);
assert.deepEqual(createMotionRegistry(config).getAnimation("greeting"), props);

function App() {
	const controller = useController();
	const definition = useAnimationMixer({ animations: [fadeIn, fadeUp] });
	const reducedMotion = useReducedMotion();
	return createElement(
		"main",
		{ "data-reduced": reducedMotion },
		createElement(Motion, { definition, controller, id: "lite" }, "Lite"),
		createElement(MotionContainer, { ...props, id: "greeting" }, "Hello"),
		createElement(MotionText, props, "Animated text"),
		createElement(MotionChain, props, createElement("b", null, "Chain item")),
		createElement(MotionImage, {
			...props,
			config: { img: "/photo.svg", pieces: 4 },
			alt: "Fixture photo",
		}),
		createElement(MotionLink, { href: "/next", controller }, "Next"),
	);
}

const html = renderToString(createElement(App));
assert.match(html, /^<link[^>]+\/photo\.svg[^>]*\/><main data-reduced="false">/);
assert.match(html, /id="lite"[^>]*>Lite<\/div>/);
assert.match(html, /id="greeting" style="opacity:0">Hello<\/div>/);
assert.match(html, />Animated text<\/span><span aria-hidden="true">/);
assert.match(html, />Chain item<\/b>/);
assert.match(html, /<img[^>]+alt="Fixture photo"/);
assert.match(html, /<a href="\/next">Next<\/a>/);

console.log(
	`Exports, isolated React ${reactVersion} peer resolution, and SSR passed for ${manifest.name}@${manifest.version} on ${process.version}.`,
);
