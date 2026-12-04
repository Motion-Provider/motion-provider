import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
	copyFileSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, isAbsolute, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { positionals, values } = parseArgs({
	allowPositionals: true,
	options: { node: { type: "string" } },
});
const [artifact, selection = "all"] = positionals;
const managers = ["npm", "pnpm", "yarn", "bun"];
assert.ok(
	positionals.length <= 2 &&
		artifact &&
		isAbsolute(artifact) &&
		artifact.endsWith(".tgz") &&
		(selection === "all" || managers.includes(selection)),
	"Usage: npm run test:distribution -w @motion/tests -- <absolute.tgz> [npm|pnpm|yarn|bun|all] [--node <absolute-node-path>]",
);
assert.ok(!values.node || isAbsolute(values.node), "--node requires an absolute path");
const npmCli = process.env.npm_execpath;
assert.ok(npmCli && isAbsolute(npmCli), "Run the fixture through npm run test:distribution");

const runtime = realpathSync(values.node ?? process.execPath);
const environment = {
	...process.env,
	NODE_OPTIONS: "",
	NODE_PATH: "",
	NODE_ENV: "development",
};
const pathKey = Object.keys(environment).find((key) => key.toLowerCase() === "path") ?? "PATH";
environment[pathKey] = [dirname(runtime), environment[pathKey]].join(delimiter);

function run(executable, args, cwd, capture = false) {
	const result = spawnSync(executable, args, {
		cwd,
		env: environment,
		encoding: "utf8",
		stdio: capture ? "pipe" : "inherit",
	});
	if (result.error) throw result.error;
	if (result.status !== 0) {
		if (capture && result.stderr) console.error(result.stderr.trim());
		throw new Error(`${executable} ${args[0]} exited with ${result.signal ?? result.status}`);
	}
	return capture ? result.stdout.trim() : undefined;
}

const archive = readFileSync(artifact);
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const digest = sha256(archive);
const temp = realpathSync(tmpdir());
const workspace = realpathSync(fileURLToPath(new URL("../../", import.meta.url)));
const root = mkdtempSync(join(temp, "motion-provider-distribution-"));
const registry = "https://registry.npmjs.org/";
const npmInstall = [
	"install",
	"--no-audit",
	"--no-fund",
	"--include=dev",
	"--registry",
	registry,
	"--cache",
	join(root, "npm-cache"),
];

function writeJson(file, data) {
	writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

function verifyManager(manager, tools, nodeVersion) {
	const { name, version, bin } = tools[manager];
	const toolDirectory = join(root, `${manager}-tool`);
	mkdirSync(toolDirectory);
	writeJson(join(toolDirectory, "package.json"), {
		name: "motion-provider-installer",
		private: true,
		devDependencies: { [name]: version },
		...(manager === "bun" && { allowScripts: { [`${name}@${version}`]: true } }),
	});
	run(
		process.execPath,
		[npmCli, ...npmInstall, ...(manager === "bun" ? [] : ["--ignore-scripts"])],
		toolDirectory,
	);
	const entry = join(toolDirectory, "node_modules", name, bin);
	const invoke = (args, cwd, capture) =>
		manager === "bun"
			? run(entry, args, cwd, capture)
			: run(runtime, [entry, ...args], cwd, capture);

	const consumer = join(root, `${manager}-consumer`);
	mkdirSync(consumer);
	const copy = join(consumer, "motion-provider.tgz");
	writeFileSync(copy, archive);
	writeJson(join(consumer, "package.json"), {
		name: "motion-provider-consumer",
		private: true,
		type: "module",
		dependencies: {
			"motion-provider": "file:./motion-provider.tgz",
			react: "19.2.8",
			"react-dom": "19.2.8",
		},
		devDependencies: {
			"@types/react": "19.3.3",
			"@types/react-dom": "19.3.0",
			esbuild: "0.28.2",
			typescript: "5.9.3",
		},
	});
	for (const file of ["bundle.mjs", "smoke.mjs", "tsconfig.json", "types.tsx"]) {
		copyFileSync(new URL(file, import.meta.url), join(consumer, file));
	}
	copyFileSync(
		new URL("../browser/types.tsx", import.meta.url),
		join(consumer, "config-types.tsx"),
	);

	if (manager === "yarn") {
		writeFileSync(
			join(consumer, ".yarnrc.yml"),
			[
				"nodeLinker: pnp",
				"pnpEnableEsmLoader: true",
				"enableGlobalCache: false",
				"globalFolder: ./.yarn/global",
				"enableScripts: false",
				`npmRegistryServer: ${registry}`,
				"",
			].join("\n"),
		);
	}
	if (manager === "pnpm") {
		writeFileSync(
			join(consumer, "pnpm-workspace.yaml"),
			"nodeLinker: isolated\nhoist: false\nstrictPeerDependencies: true\n",
		);
	}
	const installedVersion = invoke(["--version"], consumer, true);
	assert.equal(installedVersion, version, `${manager} version`);
	console.log(`\n${manager} ${installedVersion} | Node ${nodeVersion} | SHA-256 ${digest}`);

	switch (manager) {
		case "npm":
			invoke([...npmInstall, "--ignore-scripts"], consumer);
			break;
		case "pnpm":
			invoke(
				[
					"install",
					"--ignore-scripts",
					"--no-frozen-lockfile",
					"--registry",
					registry,
					"--store-dir",
					join(root, "pnpm-store"),
				],
				consumer,
			);
			break;
		case "yarn":
			invoke(["install", "--no-immutable"], consumer);
			break;
		case "bun":
			invoke(
				[
					"install",
					"--ignore-scripts",
					"--registry",
					registry,
					"--cache-dir",
					join(root, "bun-cache"),
				],
				consumer,
			);
			break;
	}
	assert.equal(sha256(readFileSync(copy)), digest, "Installer changed the tarball");
	const node = (args, capture) =>
		manager === "yarn"
			? invoke(["node", ...args], consumer, capture)
			: run(runtime, args, consumer, capture);
	const nodeFlags = nodeVersion.startsWith("v20.")
		? ["--experimental-import-meta-resolve"]
		: [];
	node([...nodeFlags, "smoke.mjs", manager]);

	const tsc = (args, capture) =>
		manager === "yarn"
			? invoke(["tsc", ...args], consumer, capture)
			: node(["node_modules/typescript/bin/tsc", ...args], capture);
	const typescript = tsc(["--version"], true);
	tsc(["-p", "tsconfig.json"]);
	tsc(["-p", "tsconfig.json", "--module", "ESNext", "--moduleResolution", "Bundler"]);
	console.log(`TypeScript ${typescript} passed NodeNext and bundler resolution.`);
	node(["bundle.mjs"]);
}

try {
	const fromWorkspace = relative(workspace, root);
	assert.ok(
		isAbsolute(fromWorkspace) || fromWorkspace === ".." || fromWorkspace.startsWith(`..${sep}`),
		"Consumer fixtures must be created outside the monorepo. Set the temporary directory accordingly.",
	);
	const nodeVersion = run(runtime, ["--version"], root, true);
	const tools = {
		npm: {
			name: "npm",
			version: nodeVersion.startsWith("v20.") ? "9.6.4" : "12.2.3",
			bin: "bin/npm-cli.js",
		},
		pnpm: { name: "pnpm", version: "10.32.1", bin: "bin/pnpm.cjs" },
		yarn: { name: "@yarnpkg/cli-dist", version: "4.12.0", bin: "bin/yarn.js" },
		bun: { name: "bun", version: "1.3.14", bin: "bin/bun.exe" },
	};
	const selected = selection === "all" ? managers : [selection];
	let passed = 0;
	for (const manager of selected) {
		try {
			verifyManager(manager, tools, nodeVersion);
			passed++;
		} catch (error) {
			console.error(`${manager} consumer failed: ${error.message}`);
		}
	}
	console.log(`\n${passed}/${selected.length} isolated consumers passed for SHA-256 ${digest}.`);
	if (passed !== selected.length) process.exitCode = 1;
} finally {
	assert.equal(dirname(realpathSync(root)), temp, "Unexpected temporary directory");
	rmSync(root, { force: true, recursive: true, maxRetries: 3 });
}
