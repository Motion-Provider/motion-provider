import assert from "node:assert/strict";
import { chromium } from "playwright";

// Use a normal browser so this checks the published container and its triggers.
const [site, loaderId, streamId] = process.argv.slice(2);
assert.ok(site && loaderId && streamId, "Expected URL, loader ID and GA4 measurement ID");
const browser = await chromium.launch({ executablePath: chromium.executablePath() });
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageViews = [];
  const loaders = [];
  context.on("response", (response) => {
    const url = new URL(response.url());
    if (url.hostname === "www.googletagmanager.com" && url.pathname === "/gtm.js"
      && url.searchParams.get("id") === loaderId) loaders.push(response.status());
    if (url.hostname.endsWith(".google-analytics.com") && url.pathname === "/g/collect"
      && url.searchParams.get("en") === "page_view") {
      pageViews.push([url.searchParams.get("tid"), url.searchParams.get("gcs"), response.status()]);
    }
  });
  await page.goto(site, { waitUntil: "domcontentloaded" });
  const deadline = Date.now() + 30_000;
  while (pageViews.length === 0 && Date.now() < deadline) await page.waitForTimeout(250);
  await page.waitForTimeout(2000);
  assert.deepEqual(loaders, [200], "Expected one successful loader response");
  assert.equal(pageViews.length, 1, "Expected one initial page_view response");
  const [[destination, consent, status]] = pageViews;
  assert.equal(destination, streamId);
  assert.equal(consent, "G100", "Expected denied analytics and ad storage");
  assert.ok(status >= 200 && status < 300, `Collection returned HTTP ${status}`);
  assert.deepEqual((await context.cookies()).map(({ name }) => name), []);
  console.log(`${site}  ${loaderId} -> ${destination}  page_view HTTP ${status}, zero cookies`);
} finally {
  await browser.close();
}
