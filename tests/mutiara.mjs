import assert from "node:assert/strict";
import { chromium } from "playwright";
import { claim, today, daily, learn, level } from "../src/harian.js";
import { decode } from "../src/sync.js";
const midnight = Date.parse("2026-12-16T17:00:00Z");
assert.equal(today(midnight - 1), "2026-12-16");
assert.equal(today(midnight), "2026-12-17");
const d = { coins: 0, xp: {}, pet: "kiki" };
for (let i = 0; i < 50; i++) learn(d, "fishing");
assert.equal(level(d), 10);
d.pet = "bimo";
assert.equal(level(d), 1);
assert.equal(claim(d), false);
daily(d).pearl = 1;
assert.ok(claim(d) && !claim(d) && d.coins === 12);
assert.equal(daily(d, "2030-01-01").answers, 0);
assert.throws(() => decode("bad!"));
const key = "pulau-uwais.koleksi.v1",
  story = "pulau-uwais.piknik.v1";
const url = process.env.GAME_URL || "http://localhost:5186";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let link, saved;
  for (const [width, height] of [
    [390, 844],
    [1024, 768],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    p.setDefaultTimeout(25000);
    const errors = [];
    p.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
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
        path: "test-results/sea-" + width + "-" + name + ".jpg",
      });
    };
    await p.goto(url);
    await p.locator(".seaGo").waitFor();
    if (link) {
      await p.goto("about:blank");
      await p.goto(link);
      await p.locator("#accept23").waitFor();
      assert.equal(await state(), null);
      await p.locator("#accept23").tap();
      await p.waitForFunction((k) => !!localStorage.getItem(k), key);
      await p.waitForLoadState("load");
      assert.deepEqual(await state(), saved);
      assert.equal(
        await p.evaluate(
          (k) => JSON.parse(localStorage.getItem(k)).tk.step,
          story,
        ),
        2,
      );
      console.log("Sync OK");
    } else {
      await p.evaluate(
        ([key, story]) => {
          localStorage.setItem(
            key,
            JSON.stringify({
              version: 1,
              pet: "lulu",
              friends: ["lulu"],
              stars: 3,
              coins: 4,
              owned: ["lamp"],
              slots: [null, "lamp", null],
              layout: { lamp: [0.5, 0.5, 1] },
            }),
          );
          localStorage.setItem(
            story,
            JSON.stringify({
              version: 1,
              tk: { step: 2, path: "bunga" },
              sd: { step: 0, path: null },
              hats: [],
              wear: null,
            }),
          );
        },
        [key, story],
      );
      await p.reload();
    }
    await shot("home");
    await p.locator(".seaGo").tap();
    await p.waitForFunction(
      () => document.querySelector("[data-pin]")?.style.left,
    );
    await shot("island");
    for (const [game, rows] of Object.entries({
      awal: ["S", "M", "I", "B", "T"],
      rima: ["KUKU", "GULA", "TOPI", "MATA", "SEPATU"],
      jejak: ["KE LA PA", "PE PA YA", "SE PA TU", "PE RA HU", "PE LA NGI"],
    })) {
      await tap("walk-" + game);
      await p.locator(".lagoon").waitFor();
      if (game === "awal") {
        await tap("sea-B");
        assert.equal(await p.locator(".owned").count(), 0);
      }
      for (const [i, row] of rows.entries()) {
        if (i === 2) await p.setViewportSize({ width: height, height: width });
        if (i === 3) await p.setViewportSize({ width, height });
        await p.waitForFunction(
          (n) =>
            document.querySelector(".lagoon .rating")?.textContent ===
              "★".repeat(n) + "☆".repeat(5 - n) &&
            !document.querySelector(".lagoon button:disabled"),
          i,
        );
        for (const v of row.split(" ")) await tap("sea-" + v);
      }
      await p.locator(".reward2").waitFor();
      console.log(width, game);
      await tap("mutiara");
    }
    await tap("fishing");
    await tap("left");
    await tap("right");
    await shot("fishing");
    for (const v of "AIUEO") {
      await p.waitForFunction(
        (v) =>
          document.querySelector(".welcome")?.textContent.endsWith(" " + v) &&
          !document.querySelector(".correct") &&
          document.querySelector(".gate")?.style.left,
        v,
      );
      const r = await p.locator(`[data-do="answer-${v}"]`).boundingBox();
      await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    }
    await p.locator(".reward2").waitFor();
    await tap("mutiara");
    await tap("harian");
    if (!link) await tap("claim");
    await p.getByText(/sudah diambil/).waitFor();
    await shot("daily");
    const current = await state();
    assert.equal(current.coins, link ? 96 : 56);
    assert.equal(current.xp.lulu, link ? 40 : 20);
    assert.equal(current.pearls.length, 3);
    await tap("home");
    await p.locator(".linkGo").tap();
    await p.locator("#sync23 canvas").waitFor();
    await shot("qr");
    assert.ok(
      await p
        .locator("#sync23")
        .evaluate((d) => d.scrollWidth <= d.clientWidth),
    );
    if (!link) {
      link = await p.locator("#sync23 input").inputValue();
      saved = await state(); // Includes the last active seconds flushed on returning home.
      assert.deepEqual(decode(link.split("#uwais=")[1])[2], saved);
    } else {
      await p.locator("#undo23").tap();
      await p.locator("#accept23").tap();
      await p.waitForFunction(
        (k) => JSON.parse(localStorage.getItem(k))?.coins === 0,
        key,
      );
      console.log("Restore OK");
    }
    assert.deepEqual(errors, []);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await browser.close();
}
