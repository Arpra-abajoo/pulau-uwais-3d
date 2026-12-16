import assert from "node:assert/strict";
import { clock, totals } from "../src/report.js";
const d = {};
let menu = true,
  t = 100,
  interval;
globalThis.performance = { now: () => t };
globalThis.document = Object.assign(new EventTarget(), {
  hidden: false,
  querySelector: () => menu,
});
globalThis.window = new EventTarget();
globalThis.localStorage = { setItem() {} };
globalThis.setInterval = (f) => {
  interval = f;
};
const wait = (seconds) => {
  for (let i = 0; i < seconds; i++) {
    t += 1000;
    interval();
  }
};
const click = () => window.dispatchEvent(new Event("click"));
const hide = (v) => {
  document.hidden = v;
  document.dispatchEvent(new Event("visibilitychange"));
};
clock(d);
click();
wait(20);
assert.equal(totals(d, 1).seconds, 0);
menu = false;
click();
wait(85);
assert.equal(totals(d, 1).seconds, 60);
click();
wait(4);
hide(true);
wait(30);
hide(false);
assert.equal(totals(d, 1).seconds, 64);
click();
wait(7);
menu = true;
click();
wait(25);
assert.equal(totals(d, 1).seconds, 71);
console.log("Menu, idle, hidden tab, resume OK");
