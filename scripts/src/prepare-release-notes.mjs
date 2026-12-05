import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import semver from "semver";
import { registryMetadata, releaseIdentity } from "./validate-release.mjs";

const ROOT = new URL("../../", import.meta.url);
const MANIFEST = "packages/motion-provider/package.json";

function git(...args) {
	return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
}

export function previousReleaseTag(tag, ancestorTags, packageVersions, manifestAt) {
	const target = releaseIdentity(tag);
	const candidates = [];
	for (const previous of ancestorTags) {
		let candidate;
		try {
			candidate = releaseIdentity(previous);
		} catch {
			continue;
		}
		if (!semver.lt(candidate.version, target.version) ||
			!packageVersions[candidate.version]?.dist?.integrity) continue;

		if (candidate.channel && (!target.channel ||
			semver.major(candidate.version) !== semver.major(target.version) ||
			semver.minor(candidate.version) !== semver.minor(target.version) ||
			semver.patch(candidate.version) !== semver.patch(target.version))) continue;

		candidates.push({ ...candidate, tag: previous });
	}
	candidates.sort((left, right) => semver.rcompare(left.version, right.version));
	return candidates.find(({ tag: previous, version }) => {
		const manifest = manifestAt(previous);
		return manifest?.name === "motion-provider" && manifest.version === version;
	})?.tag;
}

export function curatedReleaseNotes(changelog, version, commit, contributors, { allowMissing = false } = {}) {
	const sections = changelog.replaceAll("\r\n", "\n").split(/^## /m).slice(1);
	const matching = sections.filter((section) => {
		const heading = section.split("\n", 1)[0].trim();
		return heading === version || heading.split(" - ", 1)[0] === version;
	});
	const curated = matching[0]?.split("\n").slice(1).join("\n").trim();
	if (!(allowMissing && matching.length === 0) && (matching.length !== 1 || !curated)) {
		throw new Error(`CHANGELOG.md must have one nonempty section for ${version}.`);
	}
	const repo = "https://github.com/Motion-Provider/motion-provider";
	const changes = (curated ?? `Published motion-provider@${version}.`).replace(/\]\((?![a-z][a-z\d+.-]*:|\/|#)([^\s)]+)\)/gi,
		(_match, path) => `](${repo}/blob/${commit}/${path})`);
	const install = `## Installation\n\n\`\`\`sh\nnpm install "motion-provider@${version}"\n\`\`\``;
	const authors = [...new Set(contributors)].filter(Boolean).map(
		(name) => `- ${name.replace(/[\\`*_{}[\]<>@]/g, "\\$&")}`,
	);
	return {
		changes,
		contributors: authors.length ? `## Commit authors\n\n${authors.join("\n")}` : "",
		install,
	};
}

if (import.meta.main) {
	try {
		const { values } = parseArgs({
			options: { tag: { type: "string" }, output: { type: "string" }, "allow-missing": { type: "boolean" } },
		});
		const { version } = releaseIdentity(values.tag);
		const commit = git("rev-parse", "HEAD^{commit}");
		const ancestorTags = git("tag", "--merged", commit).split("\n");
		const { versions } = await registryMetadata();
		const previousTag = previousReleaseTag(values.tag, ancestorTags, versions, (tag) => {
			const ref = `refs/tags/${tag}`;
			if (!git("ls-tree", "--name-only", ref, "--", MANIFEST)) return undefined;
			return JSON.parse(git("show", `${ref}:${MANIFEST}`));
		});
		const range = previousTag ? `refs/tags/${previousTag}..${commit}` : commit;
		const contributors = git("log", "--format=%aN", range, "--").split("\n");
		const changelog = readFileSync(new URL("CHANGELOG.md", ROOT), "utf8");
		const notes = {
			commit,
			previousTag,
			...curatedReleaseNotes(changelog, version, commit, contributors, { allowMissing: values["allow-missing"] }),
		};
		writeFileSync(values.output, `${JSON.stringify(notes, null, 2)}\n`);
		console.log(previousTag ? `Release notes compare from ${previousTag}.` : "Preparing bootstrap release notes.");
	} catch (error) {
		console.error(`Release notes preparation failed: ${error.message}`);
		process.exitCode = 1;
	}
}
