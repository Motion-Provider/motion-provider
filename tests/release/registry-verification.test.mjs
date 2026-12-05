import assert from "node:assert/strict";
import { execSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

const workflow = readFileSync(new URL("../../.github/workflows/release.yml", import.meta.url), "utf8");
const registryScript = workflow.match(/run: &registry \|[\s\S]*?<<'JS'\r?\n([\s\S]*?)\r?\n +JS/)?.[1];
assert.ok(registryScript, "Expected the registry script shared by the publish and verify jobs");

const npmRoot = execSync("npm root --global", { encoding: "utf8" }).trim();
const integrity = `sha512-${Buffer.alloc(64, 1).toString("base64")}`;
const provenance = { provenance: { predicateType: "https://slsa.dev/provenance/v1" } };

function packument(current, dist) {
	const versions = { "0.8.4": { version: "0.8.4" }, "1.1.0": { version: "1.1.0" } };
	if (dist) versions["1.0.0"] = { version: "1.0.0", dist };
	return { name: "motion-provider", versions, "dist-tags": { latest: current } };
}

function verify(t, responses, mode = "published") {
	const dir = mkdtempSync(join(tmpdir(), "motion-provider-registry-test-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	const output = join(dir, "outputs");
	writeFileSync(output, "");
	const preload = `
		import { createRequire, syncBuiltinESMExports } from 'node:module';
		createRequire(import.meta.url)('node:timers/promises').setTimeout = async () => {};
		syncBuiltinESMExports();
		const responses = ${JSON.stringify(responses)};
		globalThis.fetch = async () => {
			const data = responses.length > 1 ? responses.shift() : responses[0];
			if (data === 'offline') throw new TypeError('fetch failed');
			if (typeof data === 'number') return new Response(null, { status: data });
			return Response.json(data);
		};`;
	// Give createRequire a file URL while running the unmodified workflow body on stdin.
	const fixture = join(dir, "preload.mjs");
	writeFileSync(fixture, preload);
	const run = spawnSync(process.execPath, ["--import", pathToFileURL(fixture).href, "--input-type=module", "-"], {
		input: registryScript,
		encoding: "utf8",
		timeout: 5_000,
		env: {
			...process.env,
			GITHUB_OUTPUT: output,
			NPM_MODULE_ROOT: npmRoot,
			VERSION: "1.0.0",
			DIST_TAG: "latest",
			ARCHIVE: "motion-provider-1.0.0.tgz",
			INTEGRITY: integrity,
			REGISTRY: "https://registry.npmjs.org/",
			REGISTRY_ACTION: "verify",
			VERIFY_MODE: mode,
		},
	});
	assert.ifError(run.error);
	return { status: run.status, logs: run.stdout + run.stderr, output: readFileSync(output, "utf8") };
}

test("verifies a publication that takes longer to propagate than the original retry window", (t) => {
	const run = verify(t, [
		503, "offline", 404, 429,
		...Array(4).fill(packument("0.8.4")),
		packument("0.8.4", { integrity, attestations: provenance }),
		packument("1.0.0", { integrity }),
		packument("1.0.0", { integrity, attestations: provenance }),
	]);
	assert.equal(run.status, 0, run.logs);
	assert.match(run.logs, /HTTP 503/);
	assert.match(run.logs, /request failed/);
	assert.match(run.logs, /version is not visible/);
	assert.match(run.logs, /latest points to 0\.8\.4/);
	assert.match(run.logs, /provenance is not visible/);
	assert.equal(run.output, "latest=true\n");
});

test("fails on a different SRI even with the expected channel and provenance", (t) => {
	const run = verify(t, [packument("1.0.0", { integrity: "different", attestations: provenance })]);
	assert.notEqual(run.status, 0);
	assert.match(run.logs, /different SHA-512 integrity/);
	assert.equal(run.output, "");
});

test("reports the last missing condition when verification times out", (t) => {
	const run = verify(t, [packument("1.0.0", { integrity })]);
	assert.notEqual(run.status, 0);
	assert.match(run.logs, /did not propagate: provenance is not visible/);
	assert.equal(run.output, "");
});

test("recovery respects a newer stable channel and never marks the older release latest", (t) => {
	const run = verify(t, [packument("1.1.0", { integrity, attestations: provenance })], "recover");
	assert.equal(run.status, 0, run.logs);
	assert.equal(run.output, "latest=false\n");
});
