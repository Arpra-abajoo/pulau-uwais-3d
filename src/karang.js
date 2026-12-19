import { catchNames } from "./mekar.js";
import { rareNames } from "./tackle.js";
export const bays = {
  jejak: [-3.3, 1.18, "🐚", "Jejak"],
  sambung: [3.3, 1.18, "🐢", "Pasang"],
  cerita27: [0, -2.5, "🐬", "Cerita"],
};
const cards = [
  ["⚽", "BOLA", "Uwi menendang"],
  ["📕", "BUKU", "Uwi membaca"],
  ["🧢", "TOPI", "Uwi memakai"],
  ["🍞", "ROTI", "Uwi makan"],
  ["🐴", "KUDA", "Uwi naik"],
];
export function quiz(mode, n, btn) {
  const i = Object.keys(bays).indexOf(mode),
    [icon, w, line] = cards[n];
  const values = cards.map(([, v]) => [v[1], v.slice(2), v][i]);
  const answers = [...new Set(i === 0 ? [...values, "A", "I"] : values)]
    .filter((v) => v !== values[n])
    .slice(-2);
  answers.splice(Math.floor(Math.random() * 3), 0, values[n]);
  return {
    i,
    target: values[n],
    html:
      "<h3>" +
      ["Cari huruf yang hilang", "Sambung suku kata", "Lengkapi cerita"][i] +
      " · " +
      (n + 1) +
      '/5</h3><div class="image27">' +
      icon +
      "</div><p>" +
      [w[0] + " _ " + w.slice(2), w.slice(0, 2) + " + …", line + " …"][i] +
      "</p>" +
      answers.map((v) => btn("reef-" + v, v)).join("") +
      '<p role="status"></p>',
  };
}
export function aquarium(d, btn) {
  const fish = [...catchNames, ...rareNames],
    seen = (i) => (i < 5 ? d.catchBook.includes(i) : d.rare.includes(i - 5));
  return (
    "<h3>Akuarium · " +
    fish.filter((_, i) => seen(i)).length +
    '/8</h3><div class="pool27">' +
    fish
      .map((f, i) =>
        seen(i)
          ? '<span style="top:' +
            (i % 4) * 21 +
            "%;animation-delay:-" +
            i * 2.3 +
            's">' +
            [..."🐠🐟🐠🐡🐟🐋🐠🐉"][i] +
            "</span>"
          : "",
      )
      .join("") +
    '</div><div class="list27">' +
    fish
      .map((f, i) => "<small>" + (seen(i) ? "✓ " : "🔒 ") + f + "</small>")
      .join("") +
    "</div>" +
    btn("dock26", "🎣 Dermaga Mekar")
  );
}
