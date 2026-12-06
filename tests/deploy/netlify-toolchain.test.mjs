import assert from "node:assert/strict";
import test from "node:test";

const manifest = import.meta.resolve("netlify-cli/package.json");

for (const command of ["build", "deploy"]) {
  test(`the pinned Netlify CLI loads its ${command} command`, async () => {
    const entry = new URL(`./dist/commands/${command}/${command}.js`, manifest);
    const module = await import(entry.href);
    assert.equal(typeof module[command], "function");
  });
}
