export const goods = {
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
};
const key = "pulau-uwais.koleksi.v1";
export function collection(old) {
  let d;
  try {
    d = JSON.parse(globalThis.window?.localStorage.getItem(key) ?? "null");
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
    localStorage.setItem(key, JSON.stringify(d));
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
  d.slots[slot] = id;
}
