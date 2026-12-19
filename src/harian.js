export const blooms = ["bunyi", "embun", "pita"];
export const games = ["awal", "rima", "jejak"];
export function today(now = Date.now()) {
  return new Date(now + 7 * 3600000).toISOString().slice(0, 10);
}
export function daily(d, day = today()) {
  if (d.daily?.day !== day)
    d.daily = { day, answers: 0, fish: 0, pearl: 0, claimed: false };
  return d.daily;
}
export function goals(d) {
  const q = daily(d);
  return [
    ["📚 Jawab benar", q.answers, 5],
    ["🎣 Tangkap ikan", q.fish, 3],
    ["🦪 Temukan mutiara", q.pearl, 1],
  ];
}
export function claim(d) {
  const q = daily(d);
  if (q.claimed || goals(d).some(([, n, g]) => n < g)) return false;
  q.claimed = true;
  d.coins += 12;
  return true;
}
export function level(d, id = d.pet) {
  return 1 + Math.floor((d.xp[id] || 0) / 5);
}
export function learn(d, mode) {
  const q = daily(d);
  q.answers = Math.min(5, q.answers + 1);
  if (mode === "fishing") q.fish = Math.min(3, q.fish + 1);
  if (d.pet) d.xp[d.pet] = Math.min(45, (d.xp[d.pet] || 0) + 1);
}
import { normalizeVillage } from "./plots.js";
export function normalize(d) {
  d.tackle = Object.fromEntries(
    ["boat", "rod"].map((k) => [
      k,
      [1, 2].includes(d.tackle?.[k]) ? d.tackle[k] : 0,
    ]),
  );
  d.reef = [0, 1, 2].filter((i) => Array.isArray(d.reef) && d.reef.includes(i));
  d.house = [1, 2].includes(d.house) ? d.house : 0;
  d.record =
    Number.isInteger(d.record) && d.record >= 0 && d.record <= 100
      ? d.record
      : 0;
  d.town = Array.from({ length: 3 }, (_, i) =>
    [1, 2].includes(d.town?.[i]) ? d.town[i] : 0,
  );
  d.plans = [0, 1, 2].filter(
    (i) => Array.isArray(d.plans) && d.plans.includes(i),
  );
  d.legend = d.legend === true;
  normalizeVillage(d);
  d.rare = [0, 1, 2].filter((n) => Array.isArray(d.rare) && d.rare.includes(n));
  d.reading = historyRows(d.reading);
  d.sky = ["kembar", "ketuk", "ujung"].filter(
    (id) => Array.isArray(d.sky) && d.sky.includes(id),
  );
  d.letterOffset =
    Number.isInteger(d.letterOffset) &&
    d.letterOffset >= 0 &&
    d.letterOffset < 26
      ? d.letterOffset
      : 0;
  d.xp = Object.fromEntries(
    d.friends.map((k) => [
      k,
      Number.isInteger(d.xp?.[k]) ? Math.max(0, Math.min(45, d.xp[k])) : 0,
    ]),
  );
  d.blooms = blooms.filter(
    (k) => Array.isArray(d.blooms) && d.blooms.includes(k),
  );
  d.catchBook = [0, 1, 2, 3, 4].filter(
    (i) => Array.isArray(d.catchBook) && d.catchBook.includes(i),
  );
  d.pearls = games.filter(
    (k) => Array.isArray(d.pearls) && d.pearls.includes(k),
  );
  const q = daily(d);
  for (const k of ["answers", "fish", "pearl"])
    if (!Number.isSafeInteger(q[k]) || q[k] < 0) q[k] = 0;
  q.claimed = q.claimed === true;
  return d;
}
export function historyRows(rows, now = Date.now()) {
  const days = {};
  for (let i = 0; i < 14; i++) {
    const key = today(now - i * 86400000),
      row = rows?.[key];
    if (
      Array.isArray(row) &&
      row.length === 61 &&
      row.every(
        (v, j) =>
          Number.isInteger(v) &&
          v >= 0 &&
          v <= (j ? 65535 : 86400) &&
          (j % 2 === 0 || v <= row[j + 1]),
      )
    )
      days[key] = row;
  }
  return days;
}
