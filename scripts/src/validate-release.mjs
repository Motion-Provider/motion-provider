import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, lstatSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import semver from "semver";

const PACKAGE = "motion-provider";
const WORKSPACE = "packages/motion-provider";
const REPOSITORY = "https://github.com/Motion-Provider/motion-provider";
const REGISTRY = "https://registry.npmjs.org/";
const CHANNELS = { alpha: "alpha", beta: "beta", rc: "next" };
const VERSION = /^\d+\.\d+\.\d+(?:-(alpha|beta|rc)\.\d+)?$/;
const ROOT = new URL("../../", import.meta.url);

function runGit(args) {
	return spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
}

function gitText(git, args, message) {
	const result = git(args);
	if (result.status !== 0) throw new Error(message, { cause: result.error });
	return result.stdout.trim();
}

function releaseManifest(tag, git, fromMain) {
	const shallow = gitText(
		git,
		["rev-parse", "--is-shallow-repository"],
		"Cannot inspect Git checkout.",
	);
	if (shallow !== "false") throw new Error("Release validation requires a full Git checkout.");

	const head = gitText(git, ["rev-parse", "--verify", "HEAD^{commit}"], "Cannot resolve HEAD.");
	const ref = `refs/tags/${tag}`;
	if (fromMain) {
		const existingTag = git(["show-ref", "--exists", ref]);
		if (existingTag.status === 0) {
			const target = gitText(
				git,
				["rev-parse", "--verify", "--end-of-options", `${ref}^{commit}`],
				`Existing tag ${tag} must point to a commit.`,
			);
			if (target !== head) {
				throw new Error(`Tag ${tag} already points to another commit. Use a fresh package version.`);
			}
		} else if (existingTag.status !== 2) {
			throw new Error(`Cannot check whether tag ${tag} exists.`);
		}
	} else {
		const target = gitText(
			git,
			["rev-parse", "--verify", "--end-of-options", `${ref}^{commit}`],
			"Release tag must exist and point to a commit.",
		);
		if (target !== head) throw new Error("Check out the exact release tag before validation.");
	}

	const main = gitText(
		git,
		["rev-parse", "--verify", "refs/remotes/origin/main^{commit}"],
		"Fetch origin/main before release validation.",
	);
	const ancestry = git(["merge-base", "--is-ancestor", head, main]);
	if (ancestry.status === 1) throw new Error("Release commit is outside the history of origin/main.");
	if (ancestry.status !== 0) throw new Error("Cannot verify release ancestry.", { cause: ancestry.error });

	return JSON.parse(
		gitText(git, ["show", `${head}:${WORKSPACE}/package.json`], "Release package manifest is missing."),
	);
}

function validateManifest(manifest, version, distTag) {
	if (manifest?.name !== PACKAGE || manifest.private) {
		throw new Error("Expected the public motion-provider package.");
	}
	if (manifest.version !== version) {
		throw new Error(
			`Package version must exactly match the release tag. Expected ${version}, found ${JSON.stringify(manifest.version)}. ` +
				`Check ${WORKSPACE}/package.json at the release commit.`,
		);
	}
	if (
		manifest.repository?.type !== "git" ||
		manifest.repository.url !== `git+${REPOSITORY}.git` ||
		manifest.repository.directory !== WORKSPACE
	) {
		throw new Error("Package repository URL or workspace directory is incorrect.");
	}
	const config = manifest.publishConfig;
	if (config?.registry !== REGISTRY || config.access !== "public") {
		throw new Error("Package must target the public npm registry.");
	}
	if (config.tag !== undefined && config.tag !== distTag) {
		throw new Error("Package publishConfig.tag conflicts with the release channel.");
	}
	if (Object.keys(config).some((key) => !["registry", "access", "tag"].includes(key))) {
		throw new Error("Unexpected publishConfig setting in the release manifest.");
	}
	if (
		![manifest.description, manifest.license].every(
			(value) => typeof value === "string" && value.trim(),
		) ||
		typeof manifest.homepage !== "string" ||
		!URL.canParse(manifest.homepage) ||
		new URL(manifest.homepage).protocol !== "https:" ||
		manifest.bugs?.url !== `${REPOSITORY}/issues`
	) {
		throw new Error("Package requires a description, license, HTTPS homepage and repository issue tracker.");
	}
}

function tarOutput(args, archive) {
	const result = spawnSync("tar", args, { input: archive, encoding: "utf8", timeout: 10_000 });
	if (result.status !== 0) throw new Error("Cannot inspect the release tarball.", { cause: result.error });
	return result.stdout;
}

function validateTarball(tarball, artifactName, version, distTag) {
	if (basename(tarball) !== artifactName || !lstatSync(tarball).isFile()) {
		throw new Error(`Expected a regular release tarball named ${artifactName}.`);
	}
	const archive = readFileSync(tarball);
	// List and read the manifest through stdin so both checks use the bytes we hash.
	const entries = tarOutput(["-tzf", "-"], archive).split(/\r?\n/).filter(Boolean);
	if (
		entries.some(
			(entry) =>
				!/^package\/(?:[\w.-]+\/)*[\w.-]*$/.test(entry) ||
				entry.split("/").some((part) => part === "." || part === ".."),
		) ||
		entries.filter((entry) => entry === "package/package.json").length !== 1
	) {
		throw new Error("Unexpected release tarball paths or missing unique package manifest.");
	}
	const manifest = JSON.parse(tarOutput(["-xOzf", "-", "package/package.json"], archive));
	validateManifest(manifest, version, distTag);
	return `sha512-${createHash("sha512").update(archive).digest("base64")}`;
}

export async function registryMetadata(request = fetch) {
	const response = await request(new URL(PACKAGE, REGISTRY), {
		headers: { accept: "application/vnd.npm.install-v1+json" },
		cache: "no-store",
		redirect: "error",
		signal: AbortSignal.timeout(10_000),
	}).catch((cause) => {
		throw new Error("Cannot query the npm registry.", { cause });
	});
	// A package-level 404 or incomplete response cannot confirm absence of an exact version.
	if (response.status !== 200) throw new Error(`npm registry returned HTTP ${response.status}.`);
	const data = await response.json().catch((cause) => {
		throw new Error("Invalid npm registry JSON.", { cause });
	});
	const versions = Object.entries(data?.versions ?? {});
	if (
		data?.name !== PACKAGE ||
		!versions.length ||
		versions.some(([version, manifest]) => !semver.valid(version) || manifest?.version !== version) ||
		!data["dist-tags"] ||
		typeof data["dist-tags"] !== "object" ||
		Array.isArray(data["dist-tags"])
	) {
		throw new Error("Invalid npm registry package metadata.");
	}
	return data;
}

function releaseStatus(data, version, distTag, integrity, prepare) {
	if (Object.hasOwn(data.versions, version)) {
		if (prepare && integrity === undefined) return "preflight";
		if (!integrity || data.versions[version]?.dist?.integrity !== integrity) {
			throw new Error("Version already exists. Recovery requires the original tarball and matching SHA-512 integrity.");
		}
		return "recover";
	}

	if (Object.hasOwn(data["dist-tags"], distTag)) {
		const current = data["dist-tags"][distTag];
		if (!semver.valid(current) || !Object.hasOwn(data.versions, current)) {
			throw new Error(`Invalid registry version for dist-tag ${distTag}.`);
		}
		if (!semver.gt(version, current)) throw new Error(`Release would move dist-tag ${distTag} backwards.`);
	}
	if (
		distTag === "latest" &&
		Object.keys(data.versions).some((published) => !semver.prerelease(published) && semver.gt(published, version))
	) {
		throw new Error("An older stable release requires an explicit maintenance policy.");
	}
	return integrity ? "publish" : "preflight";
}

export function releaseIdentity(tag) {
	const version = typeof tag === "string" && tag.startsWith("v") ? tag.slice(1) : "";
	const match = VERSION.exec(version);
	if (!match || semver.valid(version) !== version) {
		throw new Error("Expected vX.Y.Z, vX.Y.Z-alpha.N, vX.Y.Z-beta.N or vX.Y.Z-rc.N.");
	}
	const channel = match[1];
	const distTag = channel ? CHANNELS[channel] : "latest";
	const artifactName = `${PACKAGE}-${version}.tgz`;
	if (artifactName.length > 255) throw new Error("Release tarball filename is too long.");
	return { version, distTag, artifactName, channel };
}

export async function validateRelease({
	tag, tarball, prepare = false, fromMain = false, outputFile, git = runGit, request = fetch,
}) {
	const { version, distTag, artifactName, channel } = releaseIdentity(tag);
	validateManifest(releaseManifest(tag, git, fromMain), version, distTag);
	const integrity = tarball === undefined
		? undefined
		: validateTarball(tarball, artifactName, version, distTag);
	const status = releaseStatus(await registryMetadata(request), version, distTag, integrity, prepare);
	const outputs = {
		version,
		"dist-tag": distTag,
		prerelease: String(Boolean(channel)),
		"artifact-name": artifactName,
		status,
	};
	if (outputFile) {
		const lines = Object.entries(outputs)
			.map(([key, value]) => `${key}=${value}\n`)
			.join("");
		appendFileSync(outputFile, lines);
	}
	return outputs;
}

if (import.meta.main) {
	try {
		const { values } = parseArgs({
			options: {
				tag: { type: "string" },
				tarball: { type: "string" },
				prepare: { type: "boolean" },
				"from-main": { type: "boolean" },
			},
		});
		const { GITHUB_REF, GITHUB_OUTPUT } = process.env;
		if (values["from-main"] && GITHUB_REF !== "refs/heads/main") {
			throw new Error("Run the Release workflow from main.");
		}
		const tag = values.tag ?? (
			GITHUB_REF?.startsWith("refs/tags/") ? GITHUB_REF.slice("refs/tags/".length) : undefined
		);
		const outputs = await validateRelease({
			tag, tarball: values.tarball, prepare: values.prepare, fromMain: values["from-main"], outputFile: GITHUB_OUTPUT,
		});
		console.log(JSON.stringify(outputs));
	} catch (error) {
		console.error(`Release validation failed: ${error.message}`);
		process.exitCode = 1;
	}
}
