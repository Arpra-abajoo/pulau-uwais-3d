import { chromium } from "playwright";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "../cloud/worker.js";
const base = process.env.GAME_URL || "http://localhost:5193";
const key = "pulau-uwais.koleksi.v1",
  config = "pulau-uwais.family.v24";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const db = new DatabaseSync(":memory:");
db.exec(
  readFileSync(
    new URL("../cloud/drizzle/0000_saves.sql", import.meta.url),
    "utf8",
  ),
);
const env = {
  DB: {
    prepare(sql) {
      return {
        bind(...values) {
          const s = db.prepare(sql);
          return {
            first: () => s.get(...values),
            run: () => ({ meta: s.run(...values) }),
          };
        },
      };
    },
  },
};
const errors = [];
const tap = (p, id) =>
  p
    .locator('[data-do="' + id + '"]')
    .last()
    .tap();
const state = (p) =>
  p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const waitSync = (p, stars) =>
  p.waitForFunction(
    ([key, stars]) => JSON.parse(localStorage.getItem(key))?.stars === stars,
    [key, stars],
  );
const clean = (p) =>
  p.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k))?.dirty === false,
    config,
  );
async function device(width, height) {
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(35000);
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.on("response", (r) => {
    if (r.status() >= 400 && r.status() !== 409)
      errors.push(r.status() + " " + r.url().split("#")[0]);
  });
  if (new URL(base).hostname === "localhost") {
    await p.route("**/v1", async (route) => {
      if (!(await p.evaluate(() => navigator.onLine)))
        return route.abort("internetdisconnected");
      const req = route.request();
      const res = await worker.fetch(
        new Request(req.url(), {
          method: "POST",
          body: req.postData(),
          headers: { Origin: "https://arpra-abajoo.github.io" },
        }),
        env,
      );
      await route.fulfill({
        status: res.status,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": new URL(base).origin,
        },
        body: await res.text(),
      });
    });
  }
  return p;
}
async function fish(p, all) {
  await tap(p, "fishing");
  for (const v of all ? "AIUEO" : "A") {
    await p.waitForFunction(
      (v) =>
        document.querySelector(".welcome")?.textContent.endsWith(" " + v) &&
        document.querySelector(".gate")?.style.left,
      v,
    );
    const r = await p.locator('[data-do="answer-' + v + '"]').boundingBox();
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    const old = (await state(p))?.stars || 0;
    await tap(p, "pull");
    assert.equal((await state(p))?.stars || 0, old);
    await tap(p, "pull");
    await waitSync(p, old + 1);
  }
  if (all) {
    await p.locator(".reward2").waitFor();
    await tap(p, "album24");
    await p.locator(".species").first().waitFor();
    assert.equal((await state(p)).catchBook.length, 5);
  }
  await tap(p, "mekar");
  await tap(p, "home");
}
try {
  const a = await device(390, 844),
    b = await device(1024, 768);
  await a.goto(base);
  await a.locator(".bloomGo").tap();
  const games = {
    bunyi: ["🦋", "🌺", "🐝", "🌳", "🐛"],
    embun: ["A", "U", "A", "A", "U"],
    pita: [
      "Uwi menyiram bunga",
      "Mimi memetik apel",
      "Lebah mencari madu",
      "Ulat makan daun",
      "Kupu-kupu terbang tinggi",
    ],
  };
  for (const [game, rows] of Object.entries(games)) {
    await tap(a, "walk-" + game);
    await a.locator(".gardenGame").waitFor();
    if (game === "bunyi") {
      await tap(a, "grow-🐛");
      assert.equal(await a.locator(".owned").count(), 0);
    }
    for (const [n, row] of rows.entries()) {
      if (n === 2) await a.setViewportSize({ width: 844, height: 390 });
      if (n === 3) await a.setViewportSize({ width: 390, height: 844 });
      await a.waitForFunction(
        (n) =>
          document.querySelector(".rating")?.textContent ===
            "★".repeat(n) + "☆".repeat(5 - n) &&
          !document.querySelector(".gardenGame .owned"),
        n,
      );
      for (const w of row.split(" ")) await tap(a, "grow-" + w);
    }
    await a.locator(".reward2").waitFor();
    console.log(game, "OK");
    await tap(a, "mekar");
  }
  await a.waitForSelector(".joystick");
  await a.screenshot({ path: "test-results/butterflies24.jpg" });
  await fish(a, true);
  assert.equal((await state(a)).coins, 40);
  console.log("Fishing OK");
  await a.locator(".linkGo").tap();
  await a.locator("#create24").tap();
  await a.locator("#familyLink").waitFor();
  const link = await a.locator("#familyLink").inputValue();
  await a.locator("#close23").tap();
  await b.goto(link);
  await b.locator("#take24").tap();
  await waitSync(b, 20);
  assert.deepEqual((await state(b)).blooms, ["bunyi", "embun", "pita"]);
  assert.equal(new URL(b.url()).hash, "");
  assert.deepEqual((await state(b)).reading, (await state(a)).reading);
  console.log("Pair OK");
  await a.locator(".parents").tap();
  const beforeReport = await a.locator(".highlights>div").last().textContent();
  await b.locator(".bloomGo").tap();
  await b.waitForSelector(".joystick");
  await b.screenshot({ path: "test-results/tablet24.jpg" });
  await b.setViewportSize({ width: 768, height: 1024 });
  await fish(b, false);
  await clean(b);
  await a.bringToFront();
  await waitSync(a, 21);
  assert.notEqual(
    await a.locator(".highlights>div").last().textContent(),
    beforeReport,
  );
  await a.locator("#close25").tap();
  console.log("Live dashboard OK");
  assert.deepEqual((await state(a)).reading, (await state(b)).reading);
  console.log("Automatic sync OK");
  await a.locator(".bloomGo").tap();
  await a.context().setOffline(true);
  await fish(a, false);
  await a.waitForTimeout(900);
  assert.equal(
    await a.evaluate((k) => JSON.parse(localStorage.getItem(k)).dirty, config),
    true,
  );
  await a.context().setOffline(false);
  await clean(a);
  await b.bringToFront();
  await waitSync(b, 22);
  console.log("Offline retry OK");
  await b.locator(".bloomGo").tap();
  await b.context().setOffline(true);
  await a.bringToFront();
  await a.locator(".bloomGo").tap();
  await fish(a, false);
  await clean(a);
  await b.bringToFront();
  await fish(b, false);
  await b.context().setOffline(false);
  await b.waitForFunction(() =>
    document.querySelector(".linkGo")?.title.includes("Dua perangkat"),
  );
  await b.locator(".linkGo").tap();
  await b.locator("#take24").tap();
  await clean(b);
  assert.deepEqual(await state(a), await state(b));
  console.log("Conflict OK");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  db.close();
}
