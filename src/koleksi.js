import { vault } from "./profiles.js";
import { normalize } from "./harian.js";
export const goods = {
  lantern: ["🏮", "Lentera", Infinity],
  plant: ["🪴", "Tanaman", 4],
  lamp: ["💡", "Lampu", 6],
  books: ["📚", "Rak buku", 8],
  fish: ["🐠", "Akuarium", 10],
  cake: ["🎂", "Kue", 6],
  bear: ["🧸", "Boneka", 8],
};
export const pets = {
  kiki: ["🐥", "Kiki", "Pipi"],
  lulu: ["🐰", "Lulu", "Mimi"],
  bimo: ["🐢", "Bimo", "Toto"],
  lumi: ["🐱", "Lumi", "Lumi", "pairs"],
  moka: ["🐻", "Moka", "Moka", "orders"],
  nala: ["🐨", "Nala", "Nala", "spell"],
};
export const missions = Object.values(pets)
  .map((p) => p[3])
  .filter(Boolean);
export function collection(old) {
  const d = loadBase(old);
  const list = (k) => (Array.isArray(d[k]) ? d[k] : []);
  d.missions = missions.filter((id) => list("missions").includes(id));
  d.friends = Object.keys(pets).filter(
    (id) =>
      id === d.pet ||
      list("friends").includes(id) ||
      d.missions.includes(pets[id][3]),
  );
  d.lit = d.lit === true && d.missions.length === 3;
  const layout = {};
  for (const id of d.owned) {
    const v = d.layout?.[id],
      i = d.slots.indexOf(id);
    if (
      Array.isArray(v) &&
      v.length === 3 &&
      v.every(Number.isFinite) &&
      Math.abs(v[0]) <= 3 &&
      v[1] >= -1 &&
      v[1] <= 3
    )
      layout[id] = v;
    else if (i >= 0) layout[id] = [(i - 1) * 2, -0.49, 0];
  }
  d.layout = layout;
  return normalize(d);
}
const key = "pulau-uwais.koleksi.v1";
function loadBase(old) {
  let d;
  try {
    d = JSON.parse(vault.getItem(key) ?? "null");
  } catch {}
  const valid = (k) => Object.hasOwn(goods, k);
  if (
    d?.version === 1 &&
    Number.isSafeInteger(d.coins) &&
    d.coins >= 0 &&
    Number.isInteger(d.stars) &&
    d.stars >= 0 &&
    (d.pet === null || Object.hasOwn(pets, d.pet)) &&
    Array.isArray(d.owned) &&
    d.owned.every(valid) &&
    Array.isArray(d.slots) &&
    d.slots.length === 3 &&
    d.slots.every((k) => k === null || d.owned.includes(k))
  )
    return d;
  const completed = old.tk.step + old.sd.step;
  return {
    version: 1,
    coins: 4 * completed,
    stars: 0,
    pet: null,
    owned: [],
    slots: [null, null, null],
  };
}
export function storeCollection(d) {
  try {
    vault.setItem(key, JSON.stringify(d));
    window.dispatchEvent(new Event("uwais-save"));
    return true;
  } catch {
    return false;
  }
}
export function buy(d, id) {
  if (
    !Object.hasOwn(goods, id) ||
    d.owned.includes(id) ||
    d.coins < goods[id][2]
  )
    return false;
  d.owned.push(id);
  d.coins -= goods[id][2];
  return true;
}
export function place(d, id, slot) {
  if ((id !== null && !d.owned.includes(id)) || ![0, 1, 2].includes(slot))
    return;
  const previous = d.slots.indexOf(id);
  if (id && previous >= 0) d.slots[previous] = d.slots[slot];
  const displaced = d.slots[slot];
  if (displaced) {
    if (id && previous >= 0 && previous !== slot)
      d.layout[displaced] = [(previous - 1) * 2, -0.49, 0];
    else delete d.layout[displaced];
  }
  if (id) d.layout[id] = [(slot - 1) * 2, -0.49, 0];
  d.slots[slot] = id;
}
