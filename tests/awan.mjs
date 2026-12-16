import { chromium } from "playwright";
import assert from "node:assert/strict";
import { historyRows, today } from "../src/harian.js";
import { totals } from "../src/report.js";
import { encode, decode } from "../src/sync.js";
import { fresh } from "../src/episode.js";
import { collection } from "../src/koleksi.js";
const oneDay = 86400000;
const rows = {};
for (let i = 0; i < 15; i++) {
  const r = Array(61).fill(0);
  r[0] = 90 + i;
  r[1] = 4;
  r[2] = 5;
  r[9] = 2;
  r[10] = 3;
  rows[today(Date.now() - i * oneDay)] = r;
}
const data = collection(fresh());
assert.deepEqual(data.reading, {});
data.reading = historyRows(rows);
assert.equal(Object.keys(data.reading).length, 14);
assert.equal(totals(data, 7, 7).right, 28);
assert.equal(totals(data, 7).letters[0].wrong, 7);
assert.deepEqual(decode(encode(fresh(), data))[2], data);
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const url = process.env.GAME_URL || "http://localhost:5193";
const key = "pulau-uwais.koleksi.v1";
try {
  for (const [width, height] of [
    [390, 844],
    [1024, 768],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.setDefaultTimeout(25000);
    const tap = (id) =>
      p
        .locator('[data-do="' + id + '"]')
        .last()
        .tap();
    const state = () =>
      p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
    const shot = async (name) => {
      await p.waitForTimeout(400);
      await p.screenshot({
        path: "test-results/awan-" + width + "-" + name + ".jpg",
      });
    };
    const fits = async () =>
      assert.deepEqual(
        await p.locator("main button:visible").evaluateAll((bs) =>
          bs
            .filter((b) => {
              const r = b.getBoundingClientRect();
              return (
                r.left < 0 ||
                r.right > innerWidth + 1 ||
                r.top < 0 ||
                r.bottom > innerHeight + 1
              );
            })
            .map((b) => b.className),
        ),
        [],
      );
    await p.goto(url);
    await p.locator(".skyGo").waitFor();
    await shot("home");
    await fits();
    await p.locator(".parents").tap();
    assert.equal(await p.locator("#score25").innerText(), "—");
    await p.locator("#close25").tap();
    await p.locator(".skyGo").tap();
    await p.waitForFunction(
      () => document.querySelector("[data-pin]")?.style.left,
    );
    await shot("island");
    for (const [name, answers] of Object.entries({
      kembar: "abcde",
      ketuk: "12323",
      ujung: "NLNSM",
    })) {
      await tap("walk-" + name);
      await p.locator(".cloudGame").waitFor();
      if (name === "kembar") {
        await tap("sky-b");
        await tap("sky-f");
      }
      for (const [i, x] of [...answers].entries()) {
        await p.waitForFunction(
          (n) =>
            document.querySelector(".rating")?.textContent ===
              "★".repeat(n) + "☆".repeat(5 - n) &&
            !document.querySelector(".cloudGame .owned"),
          i,
        );
        if (i === 1) {
          await p.setViewportSize({ width: height, height: width });
          await fits();
        }
        if (i === 2) await p.setViewportSize({ width, height });
        await tap("sky-" + x);
      }
      await p.locator(".reward2").waitFor();
      await tap("awan");
      console.log(width, name);
    }
    await tap("home");
    await p.locator(".parents").tap();
    await shot("report");
    assert.equal(await p.locator("#score25").innerText(), "93%");
    assert.equal(await p.locator("[data-letter=A]").count(), 1);
    assert.equal(await p.locator("[data-letter]").count(), 1);
    const d = await state();
    assert.equal(d.sky.length, 3);
    assert.equal(totals(d, 1).total, 15);
    assert.ok(totals(d, 1).seconds > 0);
    await p.waitForTimeout(2200);
    assert.deepEqual((await state()).reading, d.reading);
    await p.locator("[data-letter=A]").tap();
    await p.locator(".cloudGame").waitFor();
    assert.equal(await p.locator(".seaHint").innerText(), "A");
    await tap("sky-a");
    await p.waitForFunction(
      (k) => JSON.parse(localStorage.getItem(k)).stars === 16,
      key,
    );
    await p.reload();
    await p.locator(".parents").tap();
    await p.locator('[data-days="1"]').tap();
    assert.equal(await p.locator("#score25").innerText(), "94%");
    assert.deepEqual(errors, []);
    console.log(width, "Report OK");
    await p.close();
  }
} finally {
  await browser.close();
}
