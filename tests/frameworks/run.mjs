import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { copyFileSync, cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, sep } from "node:path";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const targets = {
	vite: {
		dependencies: { vite: "8.4.1" },
		build: ["node_modules/vite/bin/vite.js", "build"],
		serve: (port) => ["node_modules/vite/bin/vite.js", "preview", "--host", host, "--port", String(port), "--strictPort"],
		checks: [{ id: "vite-animation" }],
	},
	next: {
		dependencies: { next: "16.5.0" },
		build: ["node_modules/next/dist/bin/next", "build"],
		serve: (port) => ["node_modules/next/dist/bin/next", "start", "--hostname", host, "--port", String(port)],
		checks: [
			{
				id: "next-app-animation",
				ssr: true,
				direct: "rsc-boundary",
				evidence: [/data-rsc-preset="fadeIn"/, /id="rsc-boundary" style="opacity:0"/],
			},
			{
				id: "next-pages-ssr-animation",
				path: "/pages-ssr?probe=from-request",
				ssr: true,
				evidence: [/data-pages-request="from-request"/],
			},
		],
	},
	"next-export": {
		dependencies: { next: "16.5.0" },
		build: ["node_modules/next/dist/bin/next", "build"],
		serve: () => ["serve.mjs"],
		checks: [{ id: "next-pages-export-animation", ssr: true }],
	},
	astro: {
		dependencies: { astro: "7.4.14", "@astrojs/react": "7.1.9", "@astrojs/node": "11.1.15" },
		build: ["node_modules/astro/bin/astro.mjs", "build"],
		serve: () => ["dist/server/entry.mjs"],
		checks: [{
			id: "astro-load-animation",
			deferred: "astro-visible-animation",
			path: "/?probe=from-request",
			ssr: true,
			evidence: [/data-astro-request=(?:"from-request"|from-request)/],
		}],
	},
	tanstack: {
		dependencies: {
			"@tanstack/react-router": "1.170.46",
			"@tanstack/react-start": "1.170.0",
			"@vitejs/plugin-react": "6.3.1",
			nitro: "3.0.261103-rc",
			vite: "8.4.1",
		},
		build: ["node_modules/vite/bin/vite.js", "build"],
		serve: () => [".output/server/index.mjs"],
		checks: [{ id: "tanstack-animation", ssr: true }],
	},
};
const [artifact, selection = "all", ...extra] = process.argv.slice(2);
assert.ok(
	artifact && isAbsolute(artifact) && artifact.endsWith(".tgz") && !extra.length &&
		(selection === "all" || Object.hasOwn(targets, selection)),
	`Usage: npm run test:frameworks -w @motion/tests -- <absolute.tgz> [${Object.keys(targets).join("|")}|all]`,
);
const npmCli = process.env.npm_execpath;
assert.ok(npmCli && isAbsolute(npmCli), "Run the fixture through npm run test:frameworks");

const archive = readFileSync(artifact);
const digest = createHash("sha256").update(archive).digest("hex");
const integrity = `sha512-${createHash("sha512").update(archive).digest("base64")}`;
const temp = realpathSync(tmpdir());
const workspace = realpathSync(fileURLToPath(new URL("../../", import.meta.url)));
const root = mkdtempSync(join(temp, "motion-provider-frameworks-"));
const host = "127.0.0.1";
const env = {
	...process.env,
	ASTRO_TELEMETRY_DISABLED: "1",
	NEXT_TELEMETRY_DISABLED: "1",
	NODE_OPTIONS: "",
	NODE_PATH: "",
};

function run(args, cwd) {
	const result = spawnSync(process.execPath, args, { cwd, env, stdio: "inherit" });
	if (result.error) throw result.error;
	assert.equal(result.status, 0, `${args[0]} ${args[1]} exited with ${result.signal ?? result.status}`);
}

function install(name, target) {
	const project = join(root, name);
	cpSync(new URL(`./fixtures/${name}`, import.meta.url), project, { recursive: true });
	copyFileSync(new URL("./animated.jsx", import.meta.url), join(project, "animated.jsx"));
	writeFileSync(join(project, "motion-provider.tgz"), archive);
	writeFileSync(join(project, "package.json"), JSON.stringify({
		name: `motion-provider-${name}-fixture`,
		private: true,
		type: "module",
		dependencies: {
			"motion-provider": "file:./motion-provider.tgz",
			react: "19.2.8",
			"react-dom": "19.2.8",
			...target.dependencies,
		},
	}, null, 2));
	run([
		npmCli, "install", "--ignore-scripts", "--include=dev", "--no-audit", "--no-fund",
		"--prefer-online", "--registry", "https://registry.npmjs.org/",
	], project);

	const lock = JSON.parse(readFileSync(join(project, "package-lock.json"), "utf8"));
	const installed = lock.packages["node_modules/motion-provider"];
	assert.equal(installed.resolved, "file:motion-provider.tgz");
	assert.equal(installed.integrity, integrity);
	const packagePath = join(project, "node_modules", "motion-provider");
	assert.equal(realpathSync(packagePath), packagePath, "Expected an installed tarball directory");
	return project;
}

async function unusedPort() {
	const server = createServer().listen(0, host);
	await once(server, "listening");
	const { port } = server.address();
	await new Promise((resolve) => server.close(resolve));
	return port;
}

async function waitForServer(url, server) {
	for (let attempt = 0; attempt < 120; attempt++) {
		assert.ok(server.exitCode === null && server.signalCode === null, `Server exited before responding at ${url}`);
		try {
			return await fetch(url, { signal: AbortSignal.timeout(2_000) });
		} catch {
			await setTimeout(250);
		}
	}
	throw new Error(`Timed out waiting for ${url}`);
}

async function verifyAnimation(page, id) {
	const section = page.locator(`#${id}`);
	await section.locator("[data-motion]").waitFor();
	await page.locator(`#${id}[data-hydrated="true"]`).waitFor();
	assert.equal(
		await section.locator("[data-motion]").evaluate((element) => getComputedStyle(element).opacity),
		"0",
	);
	await section.getByRole("button", { name: "Play animation" }).click();
	await page.waitForFunction((id) =>
		document.getElementById(id).querySelector("[data-motion]").getAnimations()
			.some((effect) => effect instanceof Animation && effect.playState === "running"), id);
	await page.waitForFunction((id) =>
		getComputedStyle(document.getElementById(id).querySelector("[data-motion]")).opacity === "1", id);
}

async function verifyBrowser(browser, url, check) {
	const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (message.type() === "error" || /hydration|did not match/i.test(message.text())) {
			errors.push(message.text());
		}
	});
	try {
		await page.goto(url.href);
		await verifyAnimation(page, check.id);
		if (check.direct) {
			await page.waitForFunction(
				(id) => getComputedStyle(document.getElementById(id)).opacity === "1",
				check.direct,
			);
		}
		if (check.deferred) {
			const island = page.locator(`#${check.deferred}`);
			assert.ok(await island.evaluate((element) => element.getBoundingClientRect().top > innerHeight));
			assert.equal(await island.getAttribute("data-hydrated"), "false");
			await island.scrollIntoViewIfNeeded();
			await verifyAnimation(page, check.deferred);
		}
		assert.deepEqual(errors, [], "Browser errors");
	} finally {
		await page.close();
	}
}

async function verifyFramework(browser, name, target) {
	console.log(`\n${name} | Node ${process.version} | SHA-256 ${digest}`);
	const project = install(name, target);
	run(target.build, project);
	const port = await unusedPort();
	const origin = `http://${host}:${port}`;
	const server = spawn(process.execPath, target.serve(port), {
		cwd: project,
		env: { ...env, HOST: host, PORT: String(port), NODE_ENV: "production" },
		stdio: "inherit",
	});
	const stopped = new Promise((resolve) => server.once("close", resolve));
	try {
		await once(server, "spawn");
		for (const check of target.checks) {
			const url = new URL(check.path ?? "/", origin);
			const response = await waitForServer(url, server);
			assert.ok(response.ok, `Production route returned ${response.status} for ${url}`);
			const html = await response.text();
			if (check.ssr) {
				for (const id of [check.id, check.deferred].filter(Boolean)) {
					const markup = html.match(new RegExp(`<section[^>]*\\bid=(?:"${id}"|${id}(?=\\s|>))[^>]*>`));
					assert.ok(markup, `Missing ${id} in the server HTML`);
					assert.match(markup[0], /data-hydrated=(?:"false"|false)/);
				}
				for (const evidence of check.evidence ?? []) {
					assert.ok(evidence.test(html), `Missing server HTML evidence: ${evidence}`);
				}
			}
			await verifyBrowser(browser, url, check);
			console.log(`PASS ${check.id}${check.deferred ? ` and ${check.deferred}` : ""}: ${check.ssr ? "server HTML, hydration, and" : "production mount and"} native playback`);
		}
	} finally {
		server.kill();
		await stopped;
	}
}

let browser;
try {
	const fromWorkspace = relative(workspace, root);
	assert.ok(
		isAbsolute(fromWorkspace) || fromWorkspace === ".." || fromWorkspace.startsWith(`..${sep}`),
		"Framework fixtures must be created outside the monorepo",
	);
	browser = await chromium.launch();
	const selected = selection === "all" ? Object.keys(targets) : [selection];
	let passed = 0;
	for (const name of selected) {
		try {
			await verifyFramework(browser, name, targets[name]);
			passed++;
		} catch (error) {
			console.error(`FAIL ${name}:`, error);
		}
	}
	console.log(`\n${passed}/${selected.length} framework projects passed for SHA-256 ${digest}.`);
	if (passed !== selected.length) process.exitCode = 1;
} finally {
	try {
		await browser?.close();
	} finally {
		assert.equal(dirname(realpathSync(root)), temp, "Unexpected temporary directory");
		rmSync(root, { force: true, recursive: true, maxRetries: 3 });
	}
}
