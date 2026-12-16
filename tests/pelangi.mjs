import assert from "node:assert/strict";
import { chromium } from "playwright";
import { collection, buy, place } from "../src/koleksi.js";

const legacy = collection({ tk: { step: 5 }, sd: { step: 2 } });
assert.equal(legacy.coins, 28);
assert.ok(buy(legacy, "fish"));
assert.ok(!buy(legacy, "fish"));
assert.equal(legacy.coins, 18);
place(legacy, "fish", 2);
place(legacy, "fish", 0);
assert.deepEqual(legacy.slots, ["fish", null, null]);
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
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
    p.setDefaultTimeout(18000);
    const errors = [];
    p.on("pageerror", (err) => {
      errors.push(err.message);
      console.log(err.message);
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const find = (id) => p.locator('[data-do="' + id + '"]');
    const tap = (id) => find(id).tap();
    const state = () =>
      p.evaluate(() =>
        JSON.parse(localStorage.getItem("pulau-uwais.koleksi.v1")),
      );
    const check = async (name) => {
      await p.waitForSelector("main." + name);
      await p.waitForTimeout(350);
      const bad = await p.locator("button:visible").evaluateAll((els) =>
        els
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.width < 47.8 ||
              r.height < 47.8 ||
              r.left < -0.2 ||
              r.right > innerWidth + 1 ||
              r.top < -0.2 ||
              r.bottom > innerHeight + 1
            );
          })
          .map((el) => el.outerHTML.slice(0, 75)),
      );
      assert.deepEqual(bad, [], name + " " + bad);
      await p.screenshot({
        path: "test-results/new-" + width + "-" + name + ".jpg",
      });
    };
    const drag = async () => {
      const stick = p.locator(".joystick");
      const box = await stick.boundingBox();
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      const session = await p.context().newCDPSession(p);
      for (const [type, points] of [
        ["touchStart", [{ x, y }]],
        ["touchMove", [{ x: x + 48, y: y - 13 }]],
        ["touchEnd", []],
      ]) {
        await session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: points,
        });
        if (type === "touchMove") {
          await p.waitForTimeout(520);
          assert.ok(
            !(
              await stick.locator("i").evaluate((i) => i.style.transform)
            ).includes("translate(0%, 0%)"),
          );
        }
      }
      await session.detach();
      await p.waitForTimeout(200);
      assert.match(
        await stick.locator("i").evaluate((i) => i.style.transform),
        /translate\(0%, 0%\)/,
      );
    };
    await p.goto(url);
    await p.locator(".sailNow").tap();
    await check("sail");
    await check("island");
    await drag();
    await tap("shop");
    await check("shop");
    await tap("buy-fish");
    assert.match(await p.locator(".market p").innerText(), /belum cukup/);
    await tap("island");
    const play = async (game, answers) => {
      await tap("destinations");
      await check("destinations");
      await tap("visit-" + game);
      await check(game);
      for (let i = 0; i < answers.length; i++) {
        if (i === 2) await p.setViewportSize({ width: height, height: width });
        if (i === 3) await p.setViewportSize({ width, height });
        await p.waitForFunction(
          (n) =>
            document
              .querySelector(".rounds")
              ?.textContent.startsWith("★".repeat(n)) &&
            !document.querySelector(".correct") &&
            document.querySelector(".gate")?.style.left,
          i,
        );
        const hit = async (l) => {
          const bounds = await find("answer-" + l).boundingBox();
          await p.touchscreen.tap(
            bounds.x + bounds.width / 2,
            bounds.y + bounds.height / 2,
          );
        };
        if (!i) {
          await hit(game === "fishing" ? "I" : "BU");
          assert.equal(await p.locator(".correct").count(), 0);
        }
        await hit(answers[i]);
        await p.waitForSelector(".correct", { state: "attached" });
      }
      await p.waitForSelector(".reward2");
    };
    await play("fishing", [..."AIUEO"]);
    assert.equal((await state()).coins, 10);
    await tap("nest");
    await check("nest");
    await tap("adopt-lulu");
    await tap("feed");
    await tap("play");
    await tap("island");
    await check("island");
    await play("racing", ["BO", "BU", "TO", "BA", "ME"]);
    assert.equal((await state()).coins, 20);
    await tap("shop");
    for (const key of ["fish", "plant", "lamp", "fish"])
      await tap("buy-" + key);
    assert.equal((await state()).coins, 0);
    await tap("room");
    for (const [i, id] of ["fish", "plant", "lamp"].entries()) {
      await tap("decor-" + id);
      await tap("slot-" + i);
    }
    await check("room");
    await tap("decor-plant");
    await tap("slot-2");
    await p.reload();
    assert.deepEqual((await state()).slots, ["fish", "lamp", "plant"]);
    assert.equal((await state()).pet, "lulu");
    await p.locator(".hut").tap();
    await p.locator("[data-act=decorate]").tap();
    await check("room");
    await tap("remove");
    await tap("slot-1");
    assert.deepEqual((await state()).slots, ["fish", null, "plant"]);
    await tap("island");
    await tap("home");
    await p.locator(".card").first().tap();
    await p.locator(".card").first().tap();
    await p.locator("[data-act=map]").last().tap();
    await p.locator("[data-act=explore]").tap();
    await drag();
    await p.locator("[data-act=next]").tap();
    await p.locator("[data-act=help]").tap();
    await p.locator("[data-act=pick-A]").tap();
    assert.equal((await state()).coins, 4);
    assert.deepEqual(errors, []);
    console.log("Lulus", width, height);
    await p.close();
  }
} finally {
  await browser.close();
}
