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

const a = await device(390, 844),
  b = await device(1024, 768);
const snap = (p, k) =>
  p.screenshot({ path: "test-results/karya-" + k + ".jpg" });
try {
  await a.goto(base);
  await a.locator(".reefGo").tap();
  await tap(a, "karya");
  await snap(a, "start");
  for (const [id, words] of Object.entries({
    Rima: ["pola", "koki", "satu", "kata", "kuku"],
    Urutan: ["BUKU", "KUDA", "MATAHARI", "SAPI", "ROTI"],
    Arti: ["minum", "terbang", "buku", "air", "kasur"],
  })) {
    await tap(a, "plans");
    await tap(a, id);
    for (const [n, v] of words.entries()) {
      await a
        .getByText(new RegExp(n + 1 + "/5"))
        .first()
        .waitFor();
      await tap(a, "reef-" + v);
    }
    await a.locator(".card27 [data-do=karya]").tap();
    await tap(a, "build28");
    await tap(a, "build28");
    console.log(id);
  }
  assert.deepEqual((await state(a)).town, [2, 2, 2]);
  await a.waitForTimeout(500);
  await snap(a, "built");
  await tap(a, "duo");
  await a.locator(".create28").tap();
  await a.locator(".play28").waitFor();
  await b.goto(await a.locator("aside input").inputValue());
  await b.locator(".play28").waitFor();
  console.log("joined");
  await Promise.all(
    [a, b].map(async (p) => {
      await p.locator(".play28").tap();
      for (const v of "AIUEO") {
        await p.waitForFunction(
          (v) =>
            document.querySelector(".welcome")?.textContent.endsWith(" " + v) &&
            document.querySelector(".gate")?.style.left &&
            !document.querySelector(".correct"),
          v,
        );
        const r = await p.locator('[data-do="answer-' + v + '"]').boundingBox();
        await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
        await tap(p, "pull");
        await tap(p, "pull");
      }
      await p.locator(".duo").waitFor();
      console.log("finished", p.viewportSize().width);
      await p.getByText(/Seri!/).waitFor();
      assert.equal((await state(p)).legend, true);
      await tap(p, "karya");
      await tap(p, "dive");
      await p.waitForTimeout(800);
      await snap(p, "sea" + p.viewportSize().width);
      const { width, height } = p.viewportSize(),
        unit = Math.min(width / 7.4, height / 9);
      for (const dx of [-2.25, -1.7, -2.85, -2.25]) {
        await p.touchscreen.tap(width / 2 + unit * dx, height / 2);
        if ((await p.locator(".welcome").textContent()) === "Kepe") break;
      }
      assert.equal(await p.locator(".welcome").textContent(), "Kepe");
      await snap(p, "close" + width);
    }),
  );
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  console.log(errors);
  await browser.close();
}
