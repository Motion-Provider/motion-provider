import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import * as publicApi from "motion-provider";
import { fadeIn } from "motion-provider/presets";

// Use the same React instance as the library, even when npm nests workspace dependencies.
const requireFromProvider = createRequire(new URL(import.meta.resolve("motion-provider")));
const { createElement } = requireFromProvider("react");
const { renderToString } = requireFromProvider("react-dom/server");

const {
	Motion,
	MotionChain,
	MotionContainer,
	MotionImage,
	MotionLink,
	MotionText,
} = publicApi;

test("all public components render their initial state without browser globals", () => {
	assert.equal(typeof window, "undefined");
	assert.equal(typeof document, "undefined");
	const html = renderToString(
		createElement(
			"main",
			null,
			createElement(Motion, { definition: fadeIn, id: "lite" }, "Lite"),
			createElement(
				MotionContainer,
				{
					animation: {
						mode: "fadeIn",
					},
					id: "box",
				},
				"Hello",
			),
			createElement(
				MotionText,
				{
					animation: {
						mode: "fadeUp",
					},
					elementType: "h1",
				},
				"👋 Hello",
			),
			createElement(
				MotionChain,
				{
					animation: {
						mode: "fadeIn",
					},
				},
				"One",
				"Two",
			),
			createElement(MotionImage, {
				animation: {
					mode: "fadeIn",
				},
				config: {
					img: "/photo.svg",
					pieces: 4,
				},
				alt: "Photo",
			}),
			createElement(
				MotionLink,
				{
					href: "/next",
				},
				"Next",
			),
		),
	);
	assert.match(html, /<div id="lite" style="opacity:0">Lite<\/div>/);
	assert.match(html, /<div id="box" style="opacity:0">Hello<\/div>/);
	assert.match(html, /👋 Hello<\/span><span aria-hidden="true">/);
	assert.match(html, />One<\/div><div style="opacity:0">Two<\/div>/);
	assert.match(html, /alt="Photo"/);
	assert.match(html, /<a href="\/next">Next<\/a>/);
});
test("the root ESM exports and client boundaries are preserved", () => {
	assert.deepEqual(Object.keys(publicApi).sort(), [
		"Motion",
		"MotionChain",
		"MotionContainer",
		"MotionImage",
		"MotionLink",
		"MotionText",
		"createMotionConfig",
		"createMotionGetter",
		"createMotionRegistry",
		"getAnimation",
		"useAnimationMixer",
		"useController",
		"useReducedMotion",
	]);
	const pkg = JSON.parse(
		readFileSync(
			new URL("../../packages/motion-provider/package.json", import.meta.url),
		),
	);
	assert.deepEqual(pkg.dependencies ?? {}, {});
	assert.equal(pkg.sideEffects, false);
	for (const name of [
		"components/motion",
		"components/motion-container",
		"components/motion-text",
		"components/motion-chain",
		"components/motion-image",
		"components/motion-link",
		"hooks",
		"hooks/use-reduced-motion",
	]) {
		assert.match(
			readFileSync(
			new URL(`../../packages/motion-provider/dist/${name}.js`, import.meta.url),
				"utf8",
			),
			/^['"]use client['"];/,
		);
	}
	assert.doesNotMatch(
		readFileSync(new URL("../../packages/motion-provider/dist/config.js", import.meta.url), "utf8"),
		/from ['"]react|use client/,
	);
});
