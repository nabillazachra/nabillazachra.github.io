const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

(async () => {
  const output = process.env.QA_OUTPUT || "qa-output";
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch(process.env.QA_CHROMIUM ? { executablePath: process.env.QA_CHROMIUM, args: ["--no-sandbox"] } : {});
  const base = process.env.QA_URL || "http://127.0.0.1:3000";
  const errors = [];
  const issues = [];
  try {
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      console.log("Testing reduced motion at " + width + "px");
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
      await page.getByRole("button", { name: "Ocean", exact: true }).click();
      assert.equal(await page.getByRole("button", { name: "Save changes" }).evaluate(el => getComputedStyle(el).backgroundColor), "rgb(35, 84, 184)");
      await page.getByRole("combobox", { name: "Corner radius" }).selectOption("24");
      assert.equal(await page.getByRole("button", { name: "Save changes" }).evaluate(el => getComputedStyle(el).borderRadius), "24px");
      await page.getByRole("combobox", { name: "Elevation" }).selectOption("5");
      assert.notEqual(await page.getByRole("button", { name: "Save changes" }).evaluate(el => getComputedStyle(el).boxShadow), "none");
      await page.getByRole("button", { name: "Dark", exact: true }).click();
      assert.equal(await page.locator("[data-preview-theme]").getAttribute("data-preview-theme"), "dark");
      await page.getByRole("button", { name: "Save changes" }).click();
      await page.getByRole("button", { name: "Forest", exact: true }).click();
      await page.getByRole("button", { name: "Cancel", exact: true }).click();
      assert.equal(await page.getByRole("button", { name: "Ocean", exact: true }).getAttribute("aria-pressed"), "true");
      await page.getByRole("button", { name: /Reset tokens/ }).click();
      await page.getByRole("button", { name: /Confirm reset/ }).click();
      assert.equal(await page.getByRole("button", { name: "Nucleus", exact: true }).getAttribute("aria-pressed"), "true");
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
    // Exercise the motion itself as well as the reduced-motion regression matrix.
    console.log("Testing motion, keyboard, clipboard, hold reset and TrackOne");
    const motion = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
    motion.on("pageerror", error => errors.push(error.message));
    await motion.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await motion.goto(base + "/lab/", {waitUntil:"networkidle"});
    const switchControl = motion.getByRole("switch", { name: "Include token sync preference" });
    await switchControl.focus();
    await motion.keyboard.press("Space");
    assert.equal(await switchControl.isChecked(), false);
    await motion.keyboard.press("Space");
    assert.equal(await switchControl.isChecked(), true);
    const surface = motion.getByRole("group", {name:"Choose light or dark"});
    await motion.getByRole("button", {name:"Dark", exact:true}).click();
    await motion.waitForFunction(() => {
      const group = document.querySelector('[aria-label="Choose light or dark"][data-glide-ready]');
      const button = group?.querySelector('[aria-pressed="true"]');
      return button && Math.abs(parseFloat(group.style.getPropertyValue("--glide-x"))-button.offsetLeft)<1;
    });
    assert.equal(await surface.getAttribute("data-glide-ready"), "");
    await motion.getByRole("button", {name:"Save changes"}).click();
    await motion.getByText("Demo preferences saved.").waitFor();
    await motion.getByRole("button", {name:"Copy CSS"}).click();
    await motion.getByText("Copied CSS.", {exact:true}).waitFor();
    assert.match(await motion.evaluate(() => navigator.clipboard.readText()), /--brand-500/);
    const reset = motion.getByRole("button", {name:/Reset tokens/});
    await reset.scrollIntoViewIfNeeded();
    const resetBox = await reset.boundingBox();
    await motion.mouse.move(resetBox.x+resetBox.width/2, resetBox.y+resetBox.height/2);
    await motion.mouse.down();
    await motion.getByText("Tokens reset.", {exact:true}).waitFor();
    await motion.mouse.up();
    assert.equal(await motion.getByRole("button",{name:"Light",exact:true}).getAttribute("aria-pressed"),"true");
    await motion.getByRole("button",{name:"Open quick navigation"}).click();
    const quick = motion.getByRole("dialog",{name:"Quick navigation"});
    await quick.waitFor();
    assert.equal(await quick.getByRole("searchbox").evaluate(el=>document.activeElement===el),true);
    assert.notEqual(await quick.evaluate(el=>el.style.getPropertyValue("--dialog-origin-x")),"");
    await motion.keyboard.press("Escape");
    await quick.waitFor({state:"hidden"});
    await motion.waitForFunction(() => document.activeElement?.getAttribute("aria-label")==="Open quick navigation");
    await motion.goto(base + "/work/trackone-fleet-management/", {waitUntil:"networkidle"});
    // Find the case through its published link if the route slug differs.
    if (!(await motion.locator(".to-steps").count())) {
      await motion.goto(base + "/");
      const route = await motion.locator('a[href^="/work/"][href*="trackone"]').first().getAttribute("href");
      assert.ok(route);
      await motion.goto(base + route, {waitUntil:"networkidle"});
    }
    await motion.getByRole("button",{name:/Monitor$/,exact:false}).first().click();
    await motion.getByRole("heading",{name:"See fleet activity in context."}).waitFor();
    await motion.getByRole("button",{name:"Monitoring & reports",exact:true}).click();
    assert.equal(await motion.getByRole("button",{name:"Monitoring & reports",exact:true}).getAttribute("aria-pressed"),"true");
    await motion.getByRole("button",{name:/Inspect GPS tracking/}).click();
    const screen = motion.getByRole("dialog",{name:"GPS tracking"});
    await screen.waitFor();
    await motion.keyboard.press("Escape");
    await screen.waitFor({state:"hidden"});
    await motion.close();

    console.log("Testing touch targets and mobile confirmation");
    const touch = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "no-preference" });
    touch.on("pageerror", error => errors.push(error.message));
    await touch.goto(base + "/lab/", {waitUntil:"networkidle"});
    await touch.getByRole("switch").tap();
    assert.equal(await touch.getByRole("switch").isChecked(), false);
    await touch.getByRole("button", {name:"Dark", exact:true}).tap();
    await touch.getByRole("button", {name:/Reset tokens/}).tap();
    await touch.getByRole("button", {name:/Confirm reset/}).tap();
    assert.equal(await touch.getByRole("switch").isChecked(), true);
    assert.equal(await touch.getByRole("button", {name:"Light", exact:true}).getAttribute("aria-pressed"), "true");
    await touch.getByRole("button", {name:"Open quick navigation"}).tap();
    await touch.getByRole("dialog",{name:"Quick navigation"}).waitFor();
    await touch.getByRole("button", {name:"Close navigation"}).tap();
    await touch.getByRole("dialog",{name:"Quick navigation"}).waitFor({state:"hidden"});
    await touch.close();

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
