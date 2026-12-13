import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ hasTouch: true });
  page.setDefaultTimeout(10000);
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
      [1100, 700],
      [768, 1024],
      [1280, 720],
      [1024, 768],
    ][mode];
    await page.setViewportSize({ width, height });
    await page.waitForSelector(".card");
    if (!mode) await shot("home");
    await card(Math.floor(mode / 2));
    await card(mode % 2);
    await page.getByLabel("Putar Ulang Suara").tap();
    for (const [n, word] of list.entries()) {
      await page.waitForSelector(".sr button", { state: "attached" });
      if (!n) await shot("level-" + mode);
      console.log(mode, n, word);
      const tiles = await page.locator(".sr button").allTextContents();
      const h = Math.max(8.75, (10.95 * height) / width);
      const spacing = [1.41, 1.72, 1.41, 2.78][mode];
      const size = Math.min(
        1.48,
        ((h * width) / height - 0.7) / (tiles.length * spacing),
        h * 0.153,
      );
      const tap = async (i) => {
        const x =
          width / 2 +
          ((i - (tiles.length - 1) / 2) * size * spacing * height) / h;
        if (mode === 2) await page.mouse.click(x, height * 0.826);
        else await page.touchscreen.tap(x, height * 0.826);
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
