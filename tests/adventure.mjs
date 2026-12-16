import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const url = process.env.GAME_URL || "http://localhost:5186";
try {
  for (const grade of ["tk", "sd"]) {
    const phone = grade === "tk";
    const view = phone
      ? { width: 360, height: 800 }
      : { width: 1024, height: 768 };
    const p = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: view,
    });
    const errors = [];
    p.setDefaultTimeout(22000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const shot = async (n) => {
      await p.waitForTimeout(360);
      await p.screenshot({ path: "test-results/" + grade + "-" + n + ".jpg" });
    };
    const click = (id) =>
      p
        .locator('[data-act="' + id + '"]')
        .last()
        .tap();
    const start = async () => {
      await p.locator(".card").first().tap();
      await p
        .locator(".card")
        .nth(phone ? 0 : 1)
        .tap();
    };
    const check = async (name) => {
      await p.waitForSelector("main." + name);
      const issues = await p.evaluate(() => {
        const rects = [
          ...document.querySelectorAll("button:not(:disabled)"),
        ].map((el) => ({
          id: el.dataset.act || el.id,
          r: el.getBoundingClientRect(),
        }));
        return rects
          .filter(
            ({ r }, i) =>
              r.width < 47.9 ||
              r.height < 47.9 ||
              r.x < 0 ||
              r.y < 0 ||
              r.right > innerWidth + 1 ||
              r.bottom > innerHeight + 1 ||
              rects
                .slice(i + 1)
                .some(
                  ({ r: b }) =>
                    Math.min(r.right, b.right) - Math.max(r.left, b.left) > 2 &&
                    Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 2,
                ),
          )
          .map((x) => x.id);
      });
      assert.deepEqual(issues, [], name + " " + issues);
    };
    await p.goto(url);
    await start();
    await check("intro");
    await click("voice");
    await click("map");
    await check("map");
    assert.equal(await p.locator(".pin:disabled").count(), 4);
    if (phone) {
      await p.setViewportSize({ width: 800, height: 360 });
      await check("map");
      await shot("wide");
      await p.setViewportSize(view);
    }
    await shot("map");
    await click("to-0");
    await check("dialog");
    await shot("village");
    const solutions = phone
      ? ["A", "BA", "PI", "BO", "ME"]
      : ["A P E L", "BA TA", "topi", "B O L A", "apel meja"];
    for (let i = 0; i < 5; i++) {
      if (i === 2) {
        await check("fork");
        await click(phone ? "bunga" : "kupu");
      }
      await check("dialog");
      await click("help");
      await check("quiz");
      if (!i) {
        const wrong = phone ? "I" : "L";
        for (let j = 0; j < 3; j++) await click("pick-" + wrong);
        assert.equal(await p.locator(".hint").count(), 1);
        assert.equal(await p.locator(".token").count(), 2);
      }
      for (const [k, l] of solutions[i].split(" ").entries()) {
        await click("pick-" + l);
        if (!phone && i === 0 && k === 0) {
          await p.setViewportSize({ width: view.height, height: view.width });
          await check("quiz");
          await click("map");
          await click("map");
          assert.ok((await p.locator(".placed").textContent()).includes("A"));
          await p.setViewportSize(view);
        }
      }
      await check("reward");
      assert.match(
        await p.locator(".journal strong").textContent(),
        new RegExp(i + 1 + "/5"),
      );
      if (i === 1) {
        await p.waitForTimeout(1050);
        await shot("river");
      }
      if (i === 2) {
        await p.waitForTimeout(1150);
        await shot("hat");
        await p.reload();
        await start();
        await check("map");
        await click("to-3");
      } else {
        if (i === 3) await click("roll");
        await click("next");
      }
      console.log(grade, "misi", i + 1, "OK");
    }
    await check("finish");
    await shot("picnic");
    await click("roll");
    await click("book");
    await check("book");
    assert.ok(
      (await p.locator(".book p").textContent()).includes(
        phone ? "taman bunga" : "kupu-kupu",
      ),
    );
    await click("exit");
    await p.locator(".hut").tap();
    await click("bare");
    await click("wear-" + (phone ? "bunga" : "kupu"));
    await click("exit");
    await start();
    await check("finish");
    await click("restart");
    await check("intro");
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
