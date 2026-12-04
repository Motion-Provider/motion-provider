import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { transformFileAsync } from "@babel/core";
import reactCompiler from "babel-plugin-react-compiler";
import { build } from "esbuild";
import { createElement, Fragment } from "react";
import { renderToString } from "react-dom/server";

const source = fileURLToPath(
	new URL("../packages/motion-provider/src/", import.meta.url),
);
const modules = globSync(["components/*.tsx", "hooks/*.ts", "hooks.ts"], {
	cwd: source,
}).sort();
const knownSkips = new Map([
	[
		"components/motion-link.tsx",
		"(BuildHIR::lowerStatement) Handle TryStatement with a finalizer ('finally') clause",
	],
	["components/motion.tsx", "Cannot access refs during render"],
	[
		"hooks/use-motion.ts",
		"Support value blocks (conditional, logical, optional chaining, etc) within a try/catch statement",
	],
	[
		"hooks/use-prepared-animation.ts",
		"Existing memoization could not be preserved",
	],
]);
const compiled = new Map();
const optimized = new Set();

for (const name of modules) {
	const filename = path.join(source, name);
	const relative = name.replaceAll(path.sep, "/");
	const loader = name.endsWith(".tsx") ? "tsx" : "ts";
	const diagnostics = [];
	const result = await transformFileAsync(filename, {
		babelrc: false,
		configFile: false,
		parserOpts: {
			plugins: loader === "tsx" ? ["typescript", "jsx"] : ["typescript"],
		},
		plugins: [
			[
				reactCompiler,
				{
					target: "19",
					panicThreshold: "none",
					logger: {
						logEvent(_filename, event) {
							if (event.kind === "CompileError") {
								diagnostics.push(event.detail.reason ?? event.detail.options?.reason);
							}
							if (event.kind === "PipelineError") diagnostics.push(event.kind);
						},
					},
				},
			],
		],
	});
	assert.ok(result?.code, `React Compiler produced no output for ${relative}`);
	if (diagnostics.length) {
		assert.deepEqual(
			diagnostics,
			[knownSkips.get(relative)],
			`Unexpected React Compiler diagnostic in ${relative}`,
		);
		console.warn(
			`React Compiler skipped optimization in ${relative}: ${diagnostics[0]}`,
		);
	}
	compiled.set(filename, {
		contents: result.code,
		loader,
		resolveDir: path.dirname(filename),
	});

	if (result.code.includes("react/compiler-runtime")) {
		optimized.add(relative);
	}
}

for (const name of ["components/motion-text.tsx", "hooks.ts"]) {
	assert.ok(optimized.has(name), `React Compiler did not optimize ${name}`);
}

const bundle = fileURLToPath(new URL("./out/compiler.mjs", import.meta.url));
await build({
	entryPoints: [path.join(source, "index.ts")],
	bundle: true,
	format: "esm",
	jsx: "automatic",
	platform: "node",
	external: ["react", "react/*"],
	outfile: bundle,
	plugins: [
		{
			name: "use-compiler-output",
			setup(builder) {
				builder.onLoad({ filter: /\.tsx?$/ }, ({ path: filename }) =>
					compiled.get(filename),
				);
			},
		},
	],
});
assert.match(readFileSync(bundle, "utf8"), /from "react\/compiler-runtime"/);
const { Motion, MotionText } = await import(pathToFileURL(bundle).href);
const html = renderToString(
	createElement(
		Fragment,
		null,
		createElement(
			Motion,
			{ definition: { initial: { opacity: 0 }, animate: { opacity: 1 } } },
			"Fallback",
		),
		createElement(MotionText, { animation: { mode: "fadeUp" } }, "Optimized"),
	),
);
assert.match(html, /opacity:0">Fallback<\/div>/);
assert.match(html, />Optimized<\/span>/);

console.log(
	`React Compiler checked ${modules.length} source modules and optimized ${optimized.size}. SSR passed with compiler output and fallback.`,
);
