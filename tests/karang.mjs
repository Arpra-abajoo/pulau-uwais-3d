import assert from "node:assert/strict";
import { chromium } from "playwright";
const key = "pulau-uwais.koleksi.v1";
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
    p.setDefaultTimeout(10000);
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
        path: "test-results/reef-" + width + "-" + name + ".jpg",
      });
    };
    const state = () =>
      p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);

    await p.goto(url);
    await tap(".reefGo");
    await shot("map");
    await act("walk-jejak");
    for (const [mode, targets] of Object.entries({
      jejak: [..."OUOOU"],
      sambung: ["LA", "KU", "PI", "TI", "DA"],
      cerita27: ["BOLA", "BUKU", "TOPI", "ROTI", "KUDA"],
    })) {
      if (mode !== "jejak") await act(mode);
      for (const [n, v] of targets.entries()) {
        await p
          .getByText(new RegExp(n + 1 + "/5"))
          .first()
          .waitFor();
        await act("reef-" + v);
      }
      await p.locator(".card27 [data-do=club]").waitFor();
      await act("club");
      console.log(width, mode);
    }
    assert.equal((await state()).reef.length, 3);
    await shot("club");
    await act("room");
    await act("house27");
    await act("house27");
    await shot("house");
    assert.equal((await state()).house, 2);
    await act("tank");
    await act("club");
    await act("cup27");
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
      await act("pull");
    }
    await p.locator(".reward2").waitFor();

    assert.equal((await state()).record, 100);
    await act("tank");
    await shot("tank");
    assert.equal(await p.locator(".pool27 span").count(), 5);
    await p.reload();
    await tap(".reefGo");
    await act("club");
    await p.getByText(/Rekor 100/).waitFor();
    assert.deepEqual(errors, []);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await browser.close();
}
