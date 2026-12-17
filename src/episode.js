import { vault } from "./profiles.js";
export const stops = [
  {
    x: 0,
    place: "Kebun Apel",
    npc: "Mimi",
    item: "apel",
    symbol: "🍎",
    tk: ["Huruf awal APEL", "A", "I", "A", "U"],
    sd: ["Susun APEL", "A P E L", "L", "P", "E", "A"],
  },
  {
    x: 9,
    place: "Tepi Sungai",
    npc: "Toto",
    item: "bata",
    symbol: "🌊",
    tk: ["… TA", "BA", "MA", "BO", "BA"],
    sd: ["Susun BATA", "BA TA", "TA", "MA", "BA"],
  },
  {
    x: 21,
    place: "Bukit Angin",
    npc: "Pipi",
    item: "topi",
    symbol: "🌻",
    tk: ["TO …", "PI", "PI", "TI", "PA"],
    sd: ["Uwi memakai …", "topi", "apel", "bola", "topi"],
  },
  {
    x: 30,
    place: "Lapangan",
    npc: "Mimi",
    item: "bola",
    symbol: "⚽",
    tk: ["… LA", "BO", "BA", "BO", "BU"],
    sd: ["Susun BOLA", "B O L A", "L", "A", "B", "O"],
  },
  {
    x: 39,
    place: "Taman Piknik",
    npc: "Toto",
    item: "meja",
    symbol: "🧺",
    tk: ["… JA", "ME", "MI", "MA", "ME"],
    sd: ["Taruh apel di meja", "apel meja", "meja", "apel", "bola"],
  },
];
export const paths = { bunga: "🌸", kupu: "🦋" };
const key = "pulau-uwais.piknik.v1";
export function fresh() {
  return {
    version: 1,
    tk: { step: 0, path: null },
    sd: { step: 0, path: null },
    hats: [],
    wear: null,
  };
}
export function load() {
  try {
    const data = JSON.parse(vault.getItem(key));
    if (
      data?.version === 1 &&
      ["tk", "sd"].every((k) => {
        const s = data[k];
        return (
          Number.isInteger(s.step) &&
          s.step >= 0 &&
          s.step <= 5 &&
          (s.path === null ? s.step <= 2 : Object.hasOwn(paths, s.path))
        );
      }) &&
      Array.isArray(data.hats) &&
      data.hats.every((h) => Object.hasOwn(paths, h)) &&
      (!data.wear || data.hats.includes(data.wear))
    )
      return data;
  } catch {
    /* Storage can be unavailable in a private tab. */
  }
  return fresh();
}
export function save(data) {
  try {
    vault.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event("uwais-save"));
    return true;
  } catch {
    return false;
  }
}
