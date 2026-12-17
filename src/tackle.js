export const rareNames = ["Pari Bulan", "Koi Pelangi", "Naga Laut"];
export function price(level) {
  return [10, 18][level];
}
export function upgrade(d, key) {
  if (!["boat", "rod"].includes(key)) return false;
  const cost = price(d.tackle[key]);
  if (!cost || d.coins < cost) return false;
  d.coins -= cost;
  d.tackle[key]++;
  return true;
}
export function rareFish(d, round) {
  const { boat, rod } = d.tackle;
  if (!boat || !rod) return -1;
  if (round === 4) return boat === 2 && rod === 2 ? 2 : boat === 2 ? 1 : 0;
  if (round === 2 && boat === 2) return rod === 2 ? 1 : 0;
  if (round === 0 && boat === 2 && rod === 2) return 0;
  return -1;
}
export function workshop(d, btn, note) {
  const parts = ["boat", "rod"]
    .map((key) => {
      const lv = d.tackle[key],
        cost = price(lv);
      return btn(
        "upgrade-" + key,
        (key === "boat" ? "⛵ Perahu" : "🎣 Joran") +
          " · Lv. " +
          (lv + 1) +
          "<small>" +
          (cost ? "Naik · " + cost + " 🪙" : "Maksimal ✓") +
          "</small>",
        cost ? "" : "owned",
      );
    })
    .join("");
  return (
    '<article class="market tackle26"><b>Dermaga Mekar</b><div class="tools">' +
    parts +
    "</div><p>" +
    (note || "Naikkan perahu dan joran ke Lv. 2 untuk bertemu ikan langka.") +
    '</p><div class="stock">' +
    rareNames
      .map(
        (name, i) =>
          '<div class="species">' +
          (d.rare.includes(i) ? "⭐" : "🔒") +
          "<br>" +
          name +
          "</div>",
      )
      .join("") +
    "</div><p>Perahu lebih cepat, joran memperbesar ikan. Lv. 3 cukup sekali gulung.</p>" +
    btn("fishing", "🎣 Mulai mancing", "turq") +
    "</article>"
  );
}
