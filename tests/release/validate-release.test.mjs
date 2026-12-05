import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { validateRelease } from "../../scripts/src/validate-release.mjs";

const manifest = JSON.parse(readFileSync(new URL("../../packages/motion-provider/package.json", import.meta.url), "utf8"));
const COMMIT = "a".repeat(40);
const MAIN = "b".repeat(40);

function packageMetadata(versions = { "0.8.4": {} }, tags = { latest: "0.8.4" }) {
	return {
		name: manifest.name,
		versions: Object.fromEntries(
			Object.entries(versions).map(([version, metadata]) => [version, { version, ...metadata }]),
		),
		"dist-tags": tags,
	};
}

function release(version = manifest.version, options = {}) {
	const tag = `v${version}`;
	const git = (args) => {
		const success = (stdout = "") => ({ status: 0, stdout });
		switch (args.join(" ")) {
			case "rev-parse --is-shallow-repository":
				return success(String(options.shallow ?? false));
			case `show-ref --exists refs/tags/${tag}`:
				return { status: options.tagRefStatus ?? (options.missingTag ? 2 : 0) };
			case `rev-parse --verify --end-of-options refs/tags/${tag}^{commit}`:
				return options.missingTag ? { status: 128 } : success(options.tagCommit ?? COMMIT);
			case "rev-parse --verify HEAD^{commit}":
				return success(options.head ?? COMMIT);
			case "rev-parse --verify refs/remotes/origin/main^{commit}":
				return options.missingMain ? { status: 128 } : success(MAIN);
			case `merge-base --is-ancestor ${COMMIT} ${MAIN}`:
				return { status: options.ancestry ?? 0 };
			case `show ${COMMIT}:packages/motion-provider/package.json`:
				return success(JSON.stringify({ ...manifest, version, ...options.manifest }));
			default:
				assert.fail(`Unexpected Git invocation: ${args}`);
		}
	};
	return {
		tag,
		git,
		request: async (url, init) => {
			assert.equal(url.href, "https://registry.npmjs.org/motion-provider");
			assert.equal(init.redirect, "error");
			return Response.json(options.metadata ?? packageMetadata());
		},
	};
}

test("manual release validates both the main commit and its archive before a tag exists", async (t) => {
	const options = { ...release("1.0.1", { missingTag: true }), fromMain: true };
	assert.equal((await validateRelease({ ...options, prepare: true })).status, "preflight");
	const { tarball } = packFixture(t, "1.0.1");
	assert.equal((await validateRelease({ ...options, tarball })).status, "publish");
});

test("manual release accepts the same tag on retry and rejects a tag on a different commit", async () => {
	assert.equal((await validateRelease({ ...release("1.0.1"), fromMain: true, prepare: true })).status, "preflight");
	await assert.rejects(
		validateRelease({ ...release("1.0.1", { tagCommit: MAIN }), fromMain: true }),
		/Tag v1\.0\.1 already points to another commit/,
	);
	await assert.rejects(
		validateRelease({ ...release("1.0.1", { tagRefStatus: 1 }), fromMain: true }),
		/Cannot check whether tag v1\.0\.1 exists/,
	);
});

function tempDirectory(t) {
	const parent = realpathSync(tmpdir());
	const directory = mkdtempSync(join(parent, "motion-provider-release-"));
	t.after(() => {
		assert.equal(dirname(realpathSync(directory)), parent);
		rmSync(directory, { force: true, recursive: true, maxRetries: 3 });
	});
	return directory;
}

function packFixture(t, version, { filename, metadata, extraPath } = {}) {
	const directory = tempDirectory(t);
	const tarball = join(directory, filename ?? `motion-provider-${version}.tgz`);
	mkdirSync(join(directory, "package"));
	writeFileSync(join(directory, "package", "package.json"), JSON.stringify({ ...manifest, version, ...metadata }));
	const entries = ["package"];
	if (extraPath) {
		writeFileSync(join(directory, extraPath), "outside the package");
		entries.push(extraPath);
	}
	const packed = spawnSync("tar", ["-czf", tarball, "-C", directory, ...entries], { encoding: "utf8" });
	assert.equal(packed.status, 0, packed.stderr);
	return { tarball, integrity: `sha512-${createHash("sha512").update(readFileSync(tarball)).digest("base64")}` };
}

for (const [version, tag, prerelease] of [
	["1.0.0", "latest", "false"],
	["1.0.0-alpha.0", "alpha", "true"],
	["1.0.0-beta.12", "beta", "true"],
	["1.0.0-rc.3", "next", "true"],
]) {
	test(`maps ${version} to ${tag}`, async () => {
		assert.deepEqual(await validateRelease(release(version)), {
			version,
			"dist-tag": tag,
			prerelease,
			"artifact-name": `motion-provider-${version}.tgz`,
			status: "preflight",
		});
	});
}

test("rejects malformed, unsupported and unsafe tags before invoking Git", async () => {
	for (const tag of [
		undefined, "1.0.0", "V1.0.0", "v1.0", "v01.0.0", "v1.01.0", "v1.0.01", "v1.0.0+build",
		"v1.0.0-alpha", "v1.0.0-beta.01", "v1.0.0-rc.1.2", "v1.0.0-nightly.1", "v1.0.0-RC.1",
		"v1.0.0\n", "v1.0.0\r\nstatus=publish", "../v1.0.0", "v9007199254740992.0.0",
	]) {
		await assert.rejects(validateRelease({ tag, git: () => assert.fail("unexpected Git call") }), /Expected vX/);
	}
	await assert.rejects(
		validateRelease({ tag: `v1.0.0-rc.${"9".repeat(240)}`, git: () => assert.fail("unexpected Git call") }),
		/filename is too long/,
	);
});

for (const [options, expectedError] of [
	[{ shallow: true }, /full Git checkout/],
	[{ missingTag: true }, /tag must exist/],
	[{ head: MAIN }, /exact release tag/],
	[{ missingMain: true }, /Fetch origin\/main/],
	[{ ancestry: 1 }, /outside the history/],
	[{ ancestry: 128 }, /Cannot verify release ancestry/],
]) {
	test(`fails closed for Git state ${JSON.stringify(options)}`, async () => {
		await assert.rejects(
			validateRelease({ ...release("1.0.0", options), request: () => assert.fail("unexpected registry request") }),
			expectedError,
		);
	});
}

for (const [metadata, expectedError] of [
	[{ version: "1.0.1" }, /Expected 1\.0\.0-rc\.1, found "1\.0\.1"/],
	[{ name: "another-package" }, /public motion-provider package/],
	[{ private: true }, /public motion-provider package/],
	[{ repository: { ...manifest.repository, directory: "../wrong" } }, /workspace directory/],
	[{ repository: { ...manifest.repository, url: "https://github.com/elsewhere" } }, /repository URL/],
	[{ publishConfig: { ...manifest.publishConfig, registry: "https://registry.example/" } }, /public npm registry/],
	[{ publishConfig: { ...manifest.publishConfig, access: "restricted" } }, /public npm registry/],
	[{ publishConfig: { ...manifest.publishConfig, tag: "latest" } }, /conflicts with the release channel/],
	[{ publishConfig: { ...manifest.publishConfig, provenance: false } }, /Unexpected publishConfig/],
	[{ description: " " }, /requires a description/],
	[{ license: undefined }, /license/],
	[{ homepage: "http://example.org" }, /HTTPS homepage/],
	[{ bugs: { url: "https://github.com/elsewhere/issues" } }, /issue tracker/],
]) {
	test(`rejects invalid metadata for ${Object.keys(metadata)[0]}`, async () => {
		await assert.rejects(validateRelease(release("1.0.0-rc.1", { manifest: metadata })), expectedError);
	});
}

test("checks archive filename, archive paths and packed manifest", async (t) => {
	const version = "1.0.0";
	for (const [fixture, expectedError] of [
		[{ filename: "unrelated.tgz" }, /regular release tarball named/],
		[{ extraPath: "unrelated.txt" }, /Unexpected release tarball paths/],
		[{ metadata: { version: "2.0.0" } }, /exactly match/],
		[{ metadata: { name: "another-package" } }, /public motion-provider package/],
	]) {
		const { tarball } = packFixture(t, version, fixture);
		await assert.rejects(validateRelease({ ...release(version), tarball }), expectedError);
	}
});

test("auth, missing packument, throttling and server errors fail closed", async () => {
	for (const status of [206, 401, 403, 404, 429, 503]) {
		const request = async () => Response.json({}, { status });
		await assert.rejects(validateRelease({ ...release(), request }), new RegExp(`HTTP ${status}`));
	}
});

test("network, invalid JSON and malformed package metadata fail closed", async () => {
	const request = async () => { throw new Error("offline"); };
	await assert.rejects(validateRelease({ ...release(), request }), /Cannot query the npm registry/);
	const invalidJson = async () => new Response("{");
	await assert.rejects(validateRelease({ ...release(), request: invalidJson }), /Invalid npm registry JSON/);
	for (const metadata of [
		{}, packageMetadata([]), packageMetadata({}), packageMetadata({}, []),
		packageMetadata({ "0.8.4": { version: null } }),
	]) {
		await assert.rejects(validateRelease(release("1.0.0", { metadata })), /Invalid npm registry package metadata/);
	}
});

test("rejects moving latest backwards and stable backports even if latest is stale", async () => {
	const versions = { "0.8.4": {}, "1.2.0": {} };
	const newestLatest = packageMetadata(versions, { latest: "1.2.0" });
	await assert.rejects(validateRelease(release("1.1.0", { metadata: newestLatest })), /move dist-tag latest backwards/);
	await assert.rejects(validateRelease(release("1.1.0", { metadata: packageMetadata(versions) })), /maintenance policy/);
});

test("rejects a prerelease channel downgrade and invalid channel targets", async () => {
	const versions = { "0.8.4": {}, "1.0.0-rc.3": {} };
	const metadata = packageMetadata(versions, { latest: "0.8.4", next: "1.0.0-rc.3" });
	await assert.rejects(validateRelease(release("1.0.0-rc.2", { metadata })), /move dist-tag next backwards/);
	assert.equal((await validateRelease(release("1.0.0-rc.10", { metadata })))["dist-tag"], "next");
	const broken = packageMetadata(versions, { latest: "0.8.4", next: "1.0.0-rc.5" });
	await assert.rejects(validateRelease(release("1.0.0-rc.6", { metadata: broken })), /Invalid registry version/);
});

test("writes safe Actions outputs only after validating an unpublished artifact", async (t) => {
	const version = "1.0.0-rc.1";
	const { tarball } = packFixture(t, version);
	const outputFile = join(dirname(tarball), "outputs");
	await assert.rejects(validateRelease({ ...release(version), tag: "v1.0.0\nstatus=publish", outputFile }), /Expected vX/);
	assert.equal(existsSync(outputFile), false);
	const outputs = await validateRelease({ ...release(version), tarball, outputFile });
	assert.equal(outputs.status, "publish");
	assert.equal(
		readFileSync(outputFile, "utf8"),
		"version=1.0.0-rc.1\ndist-tag=next\nprerelease=true\nartifact-name=motion-provider-1.0.0-rc.1.tgz\nstatus=publish\n",
	);
});

test("recovers an older published version only with the identical tarball", async (t) => {
	const version = "1.0.0";
	const { tarball, integrity } = packFixture(t, version);
	const metadata = packageMetadata({ [version]: { dist: { integrity } }, "1.1.0": {} }, { latest: "1.1.0" });
	const options = release(version, { metadata });
	await assert.rejects(validateRelease(options), /matching SHA-512 integrity/);
	assert.equal((await validateRelease({ ...options, prepare: true })).status, "preflight");

	const different = packFixture(t, version, { metadata: { description: "Different bytes" } });
	await assert.rejects(
		validateRelease({ ...options, prepare: true, tarball: different.tarball }),
		/matching SHA-512 integrity/,
	);
	assert.equal((await validateRelease({ ...options, tarball })).status, "recover");
	assert.equal(metadata["dist-tags"].latest, "1.1.0");
});

test("CLI rejects a branch ref and writes no Actions outputs", (t) => {
	const script = fileURLToPath(new URL("../../scripts/src/validate-release.mjs", import.meta.url));
	const outputFile = join(tempDirectory(t), "outputs");
	const result = spawnSync(process.execPath, [script], {
		env: { ...process.env, GITHUB_REF: "refs/heads/v1.0.0", GITHUB_OUTPUT: outputFile },
		encoding: "utf8",
	});
	assert.equal(result.status, 1, result.stderr);
	assert.match(result.stderr, /Expected vX/);
	assert.equal(existsSync(outputFile), false);
});
