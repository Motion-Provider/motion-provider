import assert from "node:assert/strict";
import { test } from "node:test";
import { curatedReleaseNotes, previousReleaseTag } from "../../scripts/src/prepare-release-notes.mjs";

test("chooses an eligible stable or same-series prerelease tag by SemVer precedence", () => {
	const published = [
		"0.8.4", "1.0.0", "1.0.0-rc.3", "1.1.0-alpha.9", "1.1.0-beta.2", "1.1.0-beta.10", "1.1.0-rc.1",
	];
	const versions = Object.fromEntries(published.map((version) => [version, { dist: { integrity: "published" } }]));
	const tags = ["1.0", "v0.8.1", "v1.0.1", ...published.map((version) => `v${version}`)];
	const manifestAt = (tag) => ({
		name: "motion-provider",
		version: tag === "v1.1.0-rc.1" ? "1.1.0-beta.10" : tag.slice(1),
	});

	assert.equal(previousReleaseTag("v1.1.0", tags, versions, manifestAt), "v1.0.0");
	assert.equal(previousReleaseTag("v1.1.0-rc.2", tags, versions, manifestAt), "v1.1.0-beta.10");
	assert.equal(previousReleaseTag("v1.1.0-alpha.0", tags, versions, manifestAt), "v1.0.0");
	assert.equal(previousReleaseTag("v1.0.0", ["1.0", "v0.8.1"], versions, manifestAt), undefined);
});

test("uses curated version notes and requires changelog entries before release", () => {
	const version = "1.0.0-beta.0";
	const unreleased = "# Changelog\n\n## Unreleased\n\nUnreviewed change.\n";
	const heading = `\n## ${version} - 2026-01-01\n`;
	const notes = curatedReleaseNotes(
		`${unreleased}${heading}\n[Migration](docs/migrate.mdx)\n\n## 0.8.4\n\nPrevious release.\n`,
		version, "abc123", ["Direct Author", "Direct Author"],
	);

	assert.match(notes.changes, /\/blob\/abc123\/docs\/migrate\.mdx/);
	assert.doesNotMatch(notes.changes, /Unreviewed|Previous/);
	assert.equal(notes.contributors, "## Commit authors\n\n- Direct Author");
	assert.match(notes.install, /npm install "motion-provider@1\.0\.0-beta\.0"/);
	const duplicate = `${unreleased}${heading}One\n${heading}Two`;
	for (const changelog of [unreleased, unreleased + heading, duplicate]) {
		assert.throws(() => curatedReleaseNotes(changelog, version, "", []), /one nonempty section/);
	}
	const options = { allowMissing: true };
	assert.match(curatedReleaseNotes(unreleased, version, "", [], options).changes, /Published motion-provider@1\.0\.0-beta\.0/);
	assert.throws(() => curatedReleaseNotes(duplicate, version, "", [], options), /one nonempty section/);
});
