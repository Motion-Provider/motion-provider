import assert from "node:assert/strict";
import { build, version } from "esbuild";

const result = await build({
	stdin: {
		contents: `
			import { createElement } from "react";
			import { Motion } from "motion-provider";
			import { fadeIn } from "motion-provider/presets";
			export function Reveal() {
				return createElement(Motion, { definition: fadeIn }, "Packed component");
			}
		`,
		resolveDir: process.cwd(),
	},
	bundle: true,
	minify: true,
	format: "esm",
	platform: "browser",
	target: "es2022",
	define: { "process.env.NODE_ENV": JSON.stringify("production") },
	external: ["react", "react/*"],
	write: false,
	metafile: true,
});

const [output] = Object.values(result.metafile.outputs);
const libraryInputs = Object.entries(output.inputs)
	.filter(([, input]) => input.bytesInOutput > 0)
	.map(([file]) => file.replaceAll("\\", "/"))
	.filter((file) => file.includes("/motion-provider/dist/"));

for (const used of ["components/motion.js", "presets/index.js"]) {
	assert.ok(
		libraryInputs.some((file) => file.endsWith(`/motion-provider/dist/${used}`)),
		`Missing ${used} from the bundled tarball`,
	);
}
assert.deepEqual(
	libraryInputs.filter((file) =>
		/\/dist\/(?:components\/motion-[^/]+\.js|config\.js|constants\/animations\.js)$/.test(file),
	),
	[],
	"Unused public components, configuration, or the named registry leaked into the bundle",
);
assert.ok(result.outputFiles[0].contents.length > 0);
console.log(`esbuild ${version} produced a ${output.bytes}-byte production bundle and tree-shook the unused public modules.`);
