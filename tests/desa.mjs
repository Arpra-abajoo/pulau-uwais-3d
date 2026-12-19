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
  p.setDefaultTimeout(55000);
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

const a = await device(390, 844),
  b = await device(1024, 768);
const snap = (p, k) =>
  p.screenshot({ path: "test-results/desa-" + k + ".jpg" });
try {
  await a.goto(base);
  await a.locator(".reefGo").tap();
  await tap(a, "karya");
  await snap(a, "start");

  await tap(a, "desa29");
  await tap(a, "garden29");
  for (let i = 0; i < 3; i++) await tap(a, "plant29");
  await a.waitForTimeout(500);
  await snap(a, "fruit");
  await tap(a, "plant29");
  assert.equal((await state(a)).village.fruit, 1);
  await tap(a, "desa29");
  await tap(a, "mine29");
  for (const v of ["KAYU", "BATU", "GERGAJI", "PALU", "TANGGA"])
    await tap(a, "raw29-" + v);
  await tap(a, "move29");
  await tap(a, "rotate29");
  await a.touchscreen.tap(90, 498);
  await a.waitForTimeout(400);
  await snap(a, "move");
  const v = (await state(a)).village;
  assert.equal(v.lots[0][2], 1);
  assert.notEqual(v.lots[0][0], -3);
  for (let i = 0; i < 3; i++) await tap(a, "more29");
  for (let j = 0; j < 2; j++) {
    await tap(a, "make29");
    await tap(a, "make29");
    await tap(a, "more29");
  }
  assert.deepEqual((await state(a)).village.extra, [2, 2]);
  await tap(a, "karya");
  await tap(a, "desa29");
  await tap(a, "ride29");
  await a.touchscreen.tap(170, 395);
  await a.waitForTimeout(450);
  await snap(a, "ride");
  await tap(a, "desa29");
  await tap(a, "share29");
  await b.goto(await a.locator(".share29 input").inputValue());
  await b.locator(".visit29").waitFor();
  await b.waitForTimeout(500);
  await snap(b, "visit");
  assert.equal((await state(b))?.village?.extra?.[0] || 0, 0);
  console.log("garden build move visit OK");
  await tap(a, "desa29");
  await tap(a, "karya");
  const c = await device(375, 812),
    d = await device(820, 1180);
  const baseSave = await state(a);
  for (const [page, fish] of [
    [c, 0],
    [d, 1],
  ])
    await page.addInitScript(
      ([key, save, fish]) => {
        if (!localStorage.getItem(key))
          localStorage.setItem(
            key,
            JSON.stringify({
              ...save,
              legend: true,
              village: { ...save.village, fish },
            }),
          );
      },
      [key, baseSave, fish],
    );
  await tap(a, "duo");
  await a.locator(".four29").tap();
  await a.locator(".play28").waitFor();
  const url = await a.locator("aside input").inputValue();
  await Promise.all(
    [b, c, d].map(async (p) => {
      await p.goto(url);
      await p.locator(".play28").waitFor();
    }),
  );
  await a.getByText(/4\/4/).waitFor();
  await b.locator(".play28").waitFor();
  console.log("joined");
  await Promise.all(
    [a, b, c, d].map(async (p) => {
      await p.locator(".play28").tap();
      for (const v of "AIUEO") {
        await p.waitForFunction(
          (v) =>
            document.querySelector(".welcome")?.textContent.endsWith(" " + v) &&
            document.querySelector(".gate")?.style.left &&
            !document.querySelector(".correct"),
          v,
        );
        if (p === b && v === "A") {
          const bad = await p
            .locator('.gate:not([data-do="answer-A"])')
            .first()
            .boundingBox();
          await p.touchscreen.tap(
            bad.x + bad.width / 2,
            bad.y + bad.height / 2,
          );
          await p.waitForTimeout(450);
        }
        const r = await p.locator('[data-do="answer-' + v + '"]').boundingBox();
        await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
        await tap(p, "pull");
        await tap(p, "pull");
      }
      await p.locator(".duo").waitFor();
      console.log("finished", p.viewportSize().width);
      await p.getByText(/Juara/).waitFor();
      const saved = await state(p);
      assert.equal(saved.record, p === b ? 90 : 100);
      assert.equal(saved.legend, p !== b);
      assert.equal(saved.village.fish, p === c ? 1 : p === d ? 2 : 0);
      assert.match(await p.locator(".duo p").textContent(), /90/);

      await snap(p, "result" + p.viewportSize().width);
    }),
  );
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  console.log(errors);
  await browser.close();
}
