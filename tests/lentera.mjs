import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const key = "pulau-uwais.koleksi.v1";
const url = process.env.GAME_URL || "http://localhost:5186";
try {
  for (const [width, height] of [
    [390, 844],
    [1024, 768],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(20000);
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const tap = (id) =>
      p
        .locator('[data-do="' + id + '"]')
        .last()
        .tap();
    const shot = async (name) => {
      await p.waitForTimeout(350);
      await p.screenshot({
        path: "test-results/lentera-" + width + "-" + name + ".jpg",
      });
    };
    const state = () =>
      p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
    await p.goto(url);
    await p.evaluate(
      (key) =>
        localStorage.setItem(
          key,
          JSON.stringify({
            version: 1,
            coins: 7,
            stars: 3,
            pet: "lulu",
            owned: ["fish", "lamp", "plant"],
            slots: ["fish", "lamp", "plant"],
          }),
        ),
      key,
    );
    await p.reload();
    await p.locator(".nightStart").last().tap();
    await p.waitForFunction(
      () => document.querySelector("[data-pin]")?.style.left,
    );
    await shot("start");
    for (const id of ["pairs", "orders", "spell"]) {
      if (id === "pairs") await tap("walk-pairs");
      else {
        await tap("nightmap");
        await tap("visit-" + id);
      }
      await p.waitForSelector(".tile");
      const pick = (v) =>
        p
          .locator('.tile[data-value="' + v + '"]:enabled')
          .first()
          .tap();
      if (id === "pairs") {
        await pick("API");
        await pick("IKAN");
        await p.waitForFunction(
          () => !document.querySelector(".tile:disabled"),
        );
        for (const [i, word] of [
          "API",
          "IKAN",
          "KOPI",
          "RODA",
          "LAMPU",
        ].entries()) {
          await pick(word);
          await pick(["🔥", "🐟", "☕", "🛞", "💡"][i]);
          await p.waitForTimeout(250);
        }
      } else {
        const rounds =
          id === "orders"
            ? ["🍎🥛", "🍌🍞", "🥛🍌", "🍞🍎", "🍎🍌"]
            : ["API", "IKAN", "KOPI", "RODA", "LAMPU"];
        for (const [i, word] of rounds.entries()) {
          await p.waitForFunction(
            (word) =>
              [...document.querySelectorAll(".goal span")]
                .map((e) => e.textContent)
                .join("") === word,
            word,
          );
          if (i === 1)
            await p.setViewportSize({ width: height, height: width });
          if (i === 2) await p.setViewportSize({ width, height });
          if (!i) {
            await pick([...word][1]);
            assert.equal(await p.locator(".matched").count(), 0);
          }
          if (i === 1) await shot(id);
          for (const letter of word) await pick(letter);
        }
      }
      await p.waitForSelector(".reward2");
      console.log(width, id, (await state()).missions);
      await tap("lentera");
    }
    assert.equal((await state()).coins, 37);
    assert.equal((await state()).friends.length, 4);
    await tap("album");
    await tap("friend-moka");
    await p.waitForSelector("main.lentera");
    assert.equal((await state()).pet, "moka");
    await tap("lightup");
    await shot("festival");
    await tap("room");
    await tap("edit");
    await tap("item-lantern");
    await tap("rotate");
    const handle = p.locator("[data-handle=lantern]");
    await p.waitForFunction(
      () => document.querySelector("[data-handle=lantern]")?.style.left,
    );
    const box = await handle.boundingBox(),
      x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    const cdp = await p.context().newCDPSession(p);
    for (const [type, touchPoints] of [
      ["touchStart", [{ x, y }]],
      ["touchMove", [{ x: x + 72, y: y + 36 }]],
      ["touchEnd", []],
    ]) {
      await cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
      if (width > 500) await p.waitForTimeout(180);
    }
    await cdp.detach();
    await shot("edit");
    const d = await state();
    assert.ok(d.layout.lantern[0] > 0 && d.layout.lantern[2] > 0);
    assert.deepEqual(d.layout.fish, [-2, -0.49, 0]);
    assert.ok(d.lit);
    await tap("pack");
    await handle.waitFor({ state: "detached" });
    assert.equal((await state()).layout.lantern, undefined);
    await tap("item-lantern");
    await handle.waitFor();
    await p.reload();
    await p.locator(".nightStart").last().tap();
    await tap("nightmap");
    await tap("room");
    await tap("edit");
    await handle.waitFor();
    assert.equal(await p.locator("[data-handle]").count(), 4);
    assert.deepEqual(errors, []);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await browser.close();
}
