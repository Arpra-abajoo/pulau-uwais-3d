import assert from "node:assert/strict";
import { chromium } from "playwright";
import { startLevel, nextLevel } from "../src/coach.js";
import { rareFish, upgrade } from "../src/tackle.js";
import { today } from "../src/harian.js";
import { fresh } from "../src/episode.js";
import { collection } from "../src/koleksi.js";
import { encode, decode } from "../src/sync.js";
const d = collection(fresh());
assert.ok(!upgrade(d, "rod"));
d.coins = 56;
for (const k of ["rod", "boat", "boat", "rod"]) assert.ok(upgrade(d, k));
assert.equal(d.coins, 0);
assert.equal(rareFish(d, 4), 2);
assert.deepEqual(decode(encode(fresh(), d))[2].tackle, d.tackle);
assert.equal(
  startLevel({
    breakdown: [
      { right: 4, total: 4 },
      { right: 1, total: 4 },
    ],
    letters: [],
  }),
  1,
);
assert.deepEqual(nextLevel(2, 1, false), [3, 0]);
assert.deepEqual(nextLevel(2, 1, true), [1, 0]);
const key = "pulau-uwais.koleksi.v1",
  directory = "pulau-uwais.profiles.v26";
const url = process.env.GAME_URL || "http://localhost:5193";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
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
    p.setDefaultTimeout(24000);
    p.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const tap = (s) => p.locator(s).last().tap();
    const act = (id) => tap('[data-do="' + id + '"]');
    const shot = async (name) => {
      await p.waitForTimeout(300);
      await p.screenshot({
        path: "test-results/family-" + width + "-" + name + ".jpg",
      });
    };
    const state = () =>
      p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
    const pin = async (n) => {
      await p.locator("dialog[open] form input[type=password]").last().fill(n);
      await tap("dialog[open] form button.primary26");
    };
    const mini = () => p.locator(".card").nth(1).tap();
    await p.addInitScript(() => {
      window.SpeechRecognition = class {
        start() {
          window.lang26 = this.lang;
          setTimeout(() => {
            if (window.mode26 === "error") this.onerror();
            else
              this.onresult({
                results: [
                  [
                    {
                      transcript:
                        window.mode26 === "ok"
                          ? document.querySelector(".hint26").textContent
                          : "bukan",
                    },
                  ],
                ],
              });
          }, 60);
        }
        abort() {}
      };
    });
    await p.goto(url);
    await p.locator(".parents").waitFor();
    await p.evaluate(
      (k) =>
        localStorage.setItem(
          k,
          JSON.stringify({
            version: 1,
            pet: null,
            coins: 56,
            owned: ["lamp"],
            stars: 0,
            slots: ["lamp", null, null],
          }),
        ),
      key,
    );
    await p.reload();
    await mini();
    await tap("#voice26");
    await p.locator(".choices26").waitFor();
    assert.equal(await p.locator("#mic26").count(), 0);
    await tap("#exit26");
    await tap("#smart26");
    for (const letter of ["a", "b"]) {
      await tap('[data-answer="' + letter + '"]');
      await p.waitForTimeout(900);
    }
    await p.getByText(/Suku kata · 3/).waitFor();
    await shot("adaptive");
    await tap("#exit26");
    await tap("#back");
    await tap(".parents");
    await tap("#control26");
    await p.locator("[name=voice]").check();
    for (const input of await p.locator("#prefs26 input[type=password]").all())
      await input.fill("2580");
    await Promise.all([
      p.waitForEvent("domcontentloaded"),
      tap("#prefs26 button"),
    ]);
    await tap(".parents");
    await pin("1234");
    await p.getByText("PIN belum cocok.").waitFor();
    await pin("2580");
    await tap("#control26");
    await p.locator("#add26 input").fill("Mila");
    await tap("#add26 button");
    await p.locator(".parents").filter({ hasText: "Mila" }).waitFor();
    await tap(".parents");
    await pin("2580");
    assert.equal(await p.locator("#score25").innerText(), "—");
    await tap("#control26");
    await tap(".kids26 button:enabled");
    await p.locator(".parents").filter({ hasText: "Uwais" }).waitFor();
    assert.equal((await state()).coins, 60);
    console.log(width, "profiles, PIN, migration, adaptive OK");
    await mini();
    await tap("#voice26");
    await tap("#mic26");
    await p.getByText(/Belum terdengar/).waitFor();
    assert.equal(await p.evaluate(() => window.lang26), "id-ID");
    await p.evaluate(() => (window.mode26 = "ok"));
    await tap("#mic26");
    await p.getByText(/Kata · 2/).waitFor();
    await p.evaluate(() => (window.mode26 = "error"));
    await tap("#mic26");
    await p.getByText(/Suara tidak tersedia/).waitFor();
    await tap("#exit26");
    await tap("#back");
    await tap(".bloomGo");
    await act("dock26");
    for (const id of ["rod", "boat", "rod", "boat"]) await act("upgrade-" + id);
    assert.equal((await state()).coins, 6);
    await shot("dock");
    await act("fishing");
    for (const [i, v] of [..."AIUEO"].entries()) {
      if (i === 1) await p.setViewportSize({ width: height, height: width });
      if (i === 2) await p.setViewportSize({ width, height });
      await p.waitForFunction(
        (v) =>
          document.querySelector(".welcome")?.textContent.endsWith(" " + v) &&
          document.querySelector(".gate")?.style.left &&
          !document.querySelector(".correct"),
        v,
      );
      if (!i) await shot("rare");
      const r = await p.locator('[data-do="answer-' + v + '"]').boundingBox();
      await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
      await act("pull");
    }
    await p.locator(".reward2").waitFor();
    assert.deepEqual((await state()).rare, [0, 1, 2]);
    assert.equal((await state()).coins, 31);
    await act("mekar");
    await act("home");
    console.log(width, "voice mock, upgrades, rare fish OK");
    await tap(".parents");
    await pin("2580");
    await tap("#control26");
    await p.locator("[name=minutes]").fill("1");
    await p.evaluate(
      ([k, day]) => {
        let d = JSON.parse(localStorage.getItem(k));
        d.reading[day][0] = 58;
        localStorage.setItem(k, JSON.stringify(d));
      },
      [key, today()],
    );
    await Promise.all([
      p.waitForEvent("domcontentloaded"),
      tap("#prefs26 button"),
    ]);
    await tap(".skyGo");
    await p.locator("#rest26").waitFor();
    await tap("#rest26 header button");
    await tap(".skyGo");
    await p.locator("#rest26").waitFor();
    assert.deepEqual(errors, []);
    console.log(width, "daily limit OK");
    await p.close();
  }
} finally {
  await browser.close();
}
