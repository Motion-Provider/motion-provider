import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const app = fileURLToPath(new URL("../../apps/playground/", import.meta.url));
const { outputFiles } = await build({
	bundle: true,
	format: "esm",
	platform: "node",
	write: false,
	stdin: {
		resolveDir: app,
		contents: `
			export { settingsFor } from "./src/constants/motion.config";
			export { exportComponent } from "./src/lib/export";
			export { readMarkup } from "./src/lib/markup";
		`,
	},
});
const { exportComponent, readMarkup, settingsFor } = await import(
	`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`
);

test("indented imported headings and paragraphs export as readable JSX in either styling mode", () => {
	const html = `<article>
		<h3>
			David Forren
		</h3>
		<p>
			Founder &amp; CEO
		</p>
	</article>`;
	const project = { name: "Team", html, assignments: {} };

	for (const styling of ["css", "tailwind"]) {
		const source = exportComponent(project, readMarkup(html), "", styling);
		assert.ok(source.includes("<h3>David Forren</h3>"), source);
		assert.ok(source.includes("<p>Founder &amp; CEO</p>"), source);
		assert.doesNotMatch(source, /&#(?:10|32);/u);
	}
});

test("export keeps intentional whitespace and the exact text that MotionText animates", () => {
	const pre = "  A\n    B  ";
	const motion = "\n  First & second  \n";
	const html = `<pre>${pre}</pre><p><span>Hello</span>
		<em>world</em></p><h3>${motion}</h3>`;
	const markup = readMarkup(html);
	const heading = markup.layers.find(({ tag }) => tag === "h3");
	assert.ok(heading);
	const project = {
		name: "Whitespace",
		html,
		assignments: { [heading.id]: settingsFor("MotionText") },
	};
	const source = exportComponent(project, markup);

	assert.ok(source.includes(`<pre>{${JSON.stringify(pre)}}</pre>`), source);
	assert.match(source, /<span>Hello<\/span>\s+\{" "\}\s+<em>world<\/em>/u);
	assert.ok(source.includes(`>{${JSON.stringify(motion)}}</MotionText>`), source);
	assert.doesNotMatch(source, /&#(?:10|32);/u);
});

test("export preserves whitespace shaped by imported CSS", () => {
	const text = "\n  A\n  B\n";
	const html = `<style>.keep { white-space: pre-wrap; }</style><p class="keep">${text}</p>`;
	const source = exportComponent(
		{ name: "Styled", html, assignments: {} },
		readMarkup(html),
	);

	assert.ok(source.includes(`<p className="keep">{${JSON.stringify(text)}}</p>`), source);
});
