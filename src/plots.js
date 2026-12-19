export const sites29 = ["Rumah", "Sekolah", "Menara", "Kios", "Kincir"];
export const defaultLots = [
  [-3, 1],
  [3, 1],
  [0, -2.5],
  [-2.7, -2],
  [2.7, -2],
];
export const okPlace = (lots, i, x, z) =>
  Number.isFinite(x) &&
  Number.isFinite(z) &&
  Math.hypot(x / 4.94, z / 3.94) <= 1 &&
  Math.hypot(x, z - 2.65) > 1.95 &&
  lots.every(
    ([u, v], j) => j === i || Math.abs(u - x) >= 2.1 || Math.abs(v - z) >= 2.1,
  );
export function normalizeVillage(d) {
  const v = d.village || {},
    num = (n, m) => (Number.isInteger(n) && n >= 0 && n <= m ? n : 0);
  const lots = defaultLots.map(([x, z], i) => {
    const p = v.lots?.[i];
    return [p?.[0] ?? x, p?.[1] ?? z, num(p?.[2], 3)];
  });
  d.village = {
    lots: lots.every(([x, z], i) => okPlace(lots, i, x, z))
      ? lots
      : defaultLots.map((p) => [...p, 0]),
    extra: [0, 1].map((i) => num(v.extra?.[i], 2)),
    wood: num(v.wood, 99),
    stone: num(v.stone, 99),
    crop: num(v.crop, 3),
    fruit: num(v.fruit, 99),
    fish: num(v.fish, 2),
  };
}
export function snapshot(d) {
  return (
    location.href.split("#")[0] +
    "#desa=" +
    btoa(
      JSON.stringify([d.town, d.village.lots, d.village.extra, d.village.crop]),
    )
  );
}
export function readVillage() {
  try {
    const hash = location.hash.slice(6);
    if (hash.length > 600) return;
    const [town, lots, extra, crop] = JSON.parse(atob(hash));
    if (
      !Array.isArray(town) ||
      town.length !== 3 ||
      !town.every((n) => [0, 1, 2].includes(n))
    )
      return;
    const d = { town, village: { lots, extra, crop } };
    normalizeVillage(d);
    return d;
  } catch {
    return;
  }
}
