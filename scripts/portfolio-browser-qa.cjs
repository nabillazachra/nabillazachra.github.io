const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

(async () => {
  const output = process.env.QA_OUTPUT || "qa-output";
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch();
  const base = process.env.QA_URL || "http://127.0.0.1:3000";
  const errors = [];
  const issues = [];
  try {
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      page.on("pageerror", error => errors.push(error.message));
      for (const route of ["/", "/lab"]) {
        const response = await page.goto(base + route, { waitUntil: "networkidle" });
        assert.equal(response.status(), 200, route);
        await page.locator("main").waitFor();
        const over = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
        if (over) issues.push("Horizontal overflow: " + route + " @ " + width);
        if (route === "/lab" || width === 390 || width === 1440) {
          await page.screenshot({ path: output + "/" + (route === "/" ? "home" : "lab") + "-" + width + ".png", fullPage: true });
        }
      }
      await page.getByRole("button", { name: "Try the interaction" }).click();
      assert.equal(await page.getByText("Activated 1 time", { exact: true }).count(), 1);
      await page.getByLabel("Color", { exact: true }).selectOption("#174c91");
      assert.equal(await page.getByRole("button", { name: "Try the interaction" }).evaluate(el => getComputedStyle(el).backgroundColor), "rgb(23, 76, 145)");
      await page.getByLabel("Elevation", { exact: true }).check();
      assert.notEqual(await page.getByRole("button", { name: "Try the interaction" }).evaluate(el => getComputedStyle(el).boxShadow), "none");
      await page.getByRole("button", { name: "Reset controls" }).click();
      assert.equal(await page.getByText("Activated 0 times", { exact: true }).count(), 1);
      await page.getByRole("button", { name: /Research/ }).click();
      assert.equal(await page.getByRole("button", { name: /Research/ }).getAttribute("aria-pressed"), "true");
      await page.getByLabel("Find published portfolio evidence").fill("zzzz-no-match-zzzz");
      await page.getByText("No matching published entry.", { exact: false }).waitFor();
      await page.getByLabel("Find published portfolio evidence").fill("");
      await page.keyboard.press("Control+k");
      const dialog = page.getByRole("dialog", { name: "Quick navigation" });
      await dialog.waitFor();
      await dialog.getByRole("searchbox").fill("recruiter");
      assert.equal(await dialog.getByRole("link").count(), 1);
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await page.getByRole("button", { name: "Open quick navigation" }).click();
      await dialog.getByRole("searchbox").fill("selected work");
      await dialog.getByRole("link", { name: "Selected work" }).click();
      await page.waitForURL("**/#work");
      await page.locator("#work").waitFor();
      await page.close();
    }
    const page = await browser.newPage();
    await page.goto(base + "/");
    const routes = await page.locator('a[href^="/work/"]').evaluateAll(nodes => Array.from(new Set(nodes.map(node => node.getAttribute("href")))));
    for (const route of routes) {
      const response = await page.goto(base + route);
      if (response.status() !== 200) issues.push(route + " returned " + response.status());
    }
    const missing = await page.goto(base + "/qa-intentionally-missing-route");
    assert.equal(missing.status(), 404);
    await page.getByRole("link", { name: /Return home/ }).waitFor();
    await page.close();
    assert.deepEqual(errors, [], "Browser runtime errors");
    assert.deepEqual(issues, [], "Layout or navigation regressions");
    console.log("Browser QA passed across six viewports, interactions, case links and 404.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
