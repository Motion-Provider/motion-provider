import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build, version } from "esbuild";

const PKG_ROOT = fileURLToPath(
	new URL("../../packages/motion-provider/", import.meta.url),
);
const DIST_ENTRY = path.join(PKG_ROOT, "dist", "index.js");
const OUT_DIR = path.join(PKG_ROOT, "out");
const OUT = path.join(OUT_DIR, "bunle-sizes.json");
const baseline = JSON.parse(
	readFileSync(new URL("./size-baseline.json", import.meta.url), "utf8"),
);
const WARN_PERCENT = 5;
const FAIL_PERCENT = 10;

if (!existsSync(DIST_ENTRY)) {
	throw new Error(
		`Missing build output at ${DIST_ENTRY}. Build packages/motion-provider first.`,
	);
}

const cases = {
	"Engine animateElement": `export {animateElement} from './dist/engine/index.js'`,
	"Lite component + fadeIn": `export {Motion} from './dist/components/motion.js';export {fadeIn} from './dist/presets/index.js'`,
	"MotionContainer + full preset registry": `export {MotionContainer} from './dist/index.js'`,
	"All React exports": `export * from './dist/index.js'`,
	"Config getter only": `export {createMotionRegistry} from './dist/config.js'`,
};

const rows = [];

for (const [name, source] of Object.entries(cases)) {
	const result = await build({
		absWorkingDir: PKG_ROOT,
		stdin: {
			contents: source,
			resolveDir: PKG_ROOT,
		},
		bundle: true,
		write: false,
		minify: true,
		format: "esm",
		target: "es2022",
		external: ["react", "react/*"],
		metafile: true,
		logLevel: "silent",
	});

	const code = result.outputFiles[0].contents;

	const inputs = Object.values(result.metafile.outputs).flatMap((output) =>
		Object.entries(output.inputs)
			.filter(([, value]) => value.bytesInOutput > 0)
			.map(([inputPath]) => inputPath),
	);
	const animationDependency = Object.keys(result.metafile.inputs).find((p) =>
		/node_modules\/(?:motion|framer-motion|motion-dom|motion-utils)(?:\/|$)/.test(
			p.replaceAll(path.sep, "/"),
		),
	);
	if (animationDependency)
		throw new Error(`${name}: unexpected animation dependency ${animationDependency}`);
	if (
		name === "Config getter only" &&
		inputs.some((p) => /components|presets/.test(p))
	)
		throw new Error(`${name}: server helper includes components or presets`);
	if (
		name === "MotionContainer + full preset registry" &&
		inputs.some((p) => /motion-(image|movie|text|chain|link)\.js/.test(p))
	)
		throw new Error(`${name}: bundle includes an unused component`);
	rows.push({
		entry: name,
		minifiedBytes: code.byteLength,
		gzipBytes: gzipSync(code).byteLength,
	});
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(
	OUT,
	`${JSON.stringify(
		{
			reactExcluded: true,
			tool: "esbuild",
			versions: { esbuild: version, node: process.versions.node, zlib: process.versions.zlib },
			measurements: rows,
		},
		null,
		2,
	)}\n`,
);
console.table(rows);

for (const row of rows) {
	for (const metric of ["minifiedBytes", "gzipBytes"]) {
		const previous = baseline[row.entry]?.[metric];
		if (!Number.isSafeInteger(previous) || previous <= 0) {
			throw new Error(`${row.entry}: missing or invalid ${metric} in size-baseline.json`);
		}
		const current = row[metric];
		const growth = (current - previous) * 100;
		const percent = (growth / previous).toFixed(2);
		const measurement = `${row.entry} ${metric}: ${previous} → ${current} bytes (+${percent}%)`;
		if (growth > previous * FAIL_PERCENT) {
			console.error(`FAIL ${measurement} exceeds the ${FAIL_PERCENT}% budget. Review the bundle before updating size-baseline.json.`);
			process.exitCode = 1;
		} else if (growth > previous * WARN_PERCENT) {
			console.warn(`WARN ${measurement} exceeds the ${WARN_PERCENT}% warning threshold.`);
		}
	}
}
