import { framing, choiceLayout } from "../src/layout.js";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ hasTouch: true, isMobile: true });
  page.setDefaultTimeout(22000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto(process.env.GAME_URL || "http://localhost:5186");
  const shot = async (name) => {
    await page.waitForTimeout(350);
    await page.screenshot({ path: "test-results/" + name + ".jpg" });
  };
  const card = (i) => page.locator(".card").nth(i).tap();
  const words = ["apel", "bola", "buku", "topi", "rumah"];
  const sessions = [
    [..."AIUEO"],
    ["bo", "bu", "to", "ba", "me"],
    words.map((w) => w.toUpperCase()),
    words,
  ];
  for (const [mode, list] of sessions.entries()) {
    const [width, height] = [
      [390, 844],
      [768, 1024],
      [1024, 768],
      [360, 800],
    ][mode];
    await page.setViewportSize({ width, height });
    await page.waitForSelector(".card");
    if (!mode) await shot("home");
    await card(1);
    await card(Math.floor(mode / 2));
    await card(mode % 2);
    await page.getByLabel("Putar Ulang Suara").tap();
    for (const [n, word] of list.entries()) {
      await page.waitForSelector(".sr button", { state: "attached" });
      if (!n) await shot("level-" + mode);
      console.log(mode, n, word);
      const tiles = await page.locator(".sr button").allTextContents();
      const layout = choiceLayout(width, height, mode, tiles.length);
      const unit = width / framing(width, height).width;
      const tap = async (i) => {
        const tile = layout[i];
        const x = width / 2 + tile.x * unit;
        const y = tile.center * height;
        assert.ok(tile.scale * unit >= 48, "Balok kurang dari 48px");
        if (mode === 2) await page.mouse.click(x, y);
        else await page.touchscreen.tap(x, y);
      };
      const answer = mode === 2 ? [...word] : [word];
      await tap(tiles.findIndex((t) => t !== answer[0]));
      assert.equal(await page.locator(".sr button").count(), tiles.length);
      for (const [k, l] of answer.entries()) {
        const index = tiles.indexOf(l);
        assert.ok(index >= 0, l);
        await tap(index);
        tiles[index] = null;
        assert.equal(
          await page.locator(".sr button").count(),
          k === answer.length - 1 ? 0 : tiles.length - 1 - k,
        );
      }
      assert.equal(await page.locator("em").textContent(), "★".repeat(n + 1));
      if (!n) await shot("reward-" + mode);
    }
    await page.waitForSelector("h2");
    await shot("end-" + mode);
    await card(1);
    console.log("Lulus level", mode + 1);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
