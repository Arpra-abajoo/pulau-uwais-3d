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
export function normalize(d) {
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
