import assert from "node:assert/strict";
import { chromium } from "playwright";

const [site, loaderId, streamId] = process.argv.slice(2);
assert.ok(site && loaderId && streamId, "Expected URL, loader ID and GA4 measurement ID");
const loaderPath = loaderId.startsWith("GTM-") ? "/gtm.js" : "/gtag/js";
const browser = await chromium.launch({ executablePath: chromium.executablePath() });

async function visit(cookies = []) {
  const context = await browser.newContext();
  try {
    await context.addCookies(cookies);
    const page = await context.newPage();
    const pageViews = [];
    const loaders = [];
    context.on("response", (response) => {
      const url = new URL(response.url());
      if (url.hostname === "www.googletagmanager.com" && url.pathname === loaderPath
        && url.searchParams.get("id") === loaderId) loaders.push(response.status());
      if (url.hostname.endsWith(".google-analytics.com") && url.pathname === "/g/collect"
        && url.searchParams.get("en") === "page_view") {
        pageViews.push({ destination: url.searchParams.get("tid"), client: url.searchParams.get("cid"), status: response.status() });
      }
    });
    await page.goto(site, { waitUntil: "domcontentloaded" });
    const deadline = Date.now() + 30_000;
    while (!pageViews.length && Date.now() < deadline) await page.waitForTimeout(250);
    await page.waitForTimeout(2000);
    assert.deepEqual(loaders, [200], "Expected one successful loader response");
    assert.equal(pageViews.length, 1, "Expected one page view per visit");
    const [{ destination, client, status }] = pageViews;
    assert.equal(destination, streamId);
    assert.ok(client, "Expected a GA4 client ID");
    assert.ok(status >= 200 && status < 300, `Collection returned HTTP ${status}`);
    const cookie = (await context.cookies(site)).find(({ name }) => name === "_ga");
    assert.ok(cookie && cookie.expires > Date.now() / 1000, "Expected a persistent first-party _ga cookie");
    return { client, cookie };
  } finally {
    await context.close();
  }
}

try {
  const first = await visit();
  const returning = await visit([first.cookie]);
  assert.ok(first.client === returning.client, "Expected a returning browser to retain its GA4 client ID");
  console.log(`${site} -> ${streamId}: both page views accepted with the same client ID`);
} finally {
  await browser.close();
}
