import { attempt } from "./report.js";
import * as T from "three";
import { animal, group, orb, cube, shape, batch } from "./village.js";
import { learn, blooms } from "./harian.js";
export const beds = {
  bunyi: [-3.25, 1.25, "👂", "Dengar"],
  embun: [3.25, 1.25, "💧", "Embun"],
  pita: [0, -2.55, "🎀", "Pita"],
};

export const catchNames = ["Badut", "Kepe", "Kakatua", "Buntal", "Emas"];
export function garden(root) {
  const p = new T.Group(),
    drum = new T.CylinderGeometry(1, 1, 1, 48);
  const disk = (c, x, y, z, r, h, d = r) => shape(p, drum, c, x, y, z, r, h, d);
  cube(p, 0x31bdd5, 0, -0.7, 0, 120, 0.5, 120);
  disk(0x8effee, 0, -0.43, 0, 9, 0.15, 7.65);
  disk(0xffc879, 0, -0.23, 0, 8.45, 0.42, 7.16);
  disk(0x92ce50, 0, -0.09, 0, 7.94, 0.19, 6.66);
  for (let i = 0; i < 42; i++) {
    const a = (i * Math.PI) / 21,
      x = 7.2 * Math.sin(a),
      z = 5.9 * Math.cos(a);
    orb(p, 0x25a16e, x, 0.23, z, 0.81, 0.48, 0.62);
    if (i % 3 === 0 && z < 4) {
      disk(0x975334, x, 0.94, z, 0.2, 1.9);
      for (let j = -1; j <= 1; j++)
        orb(
          p,
          j ? 0xff809e : 0xffb1c8,
          x + j * 0.64,
          j ? 1.9 : 2.56,
          z,
          0.95,
          0.89,
          0.9,
        );
    }
    for (let k = -2; k <= 2; k++)
      orb(p, k % 2 ? 0xff6593 : 0xfff7a1, x + k * 0.17, 0.75, z, 0.12);
  }
  const flowers = [];
  for (const [i, id] of blooms.entries()) {
    const [x, z] = beds[id];
    for (let j = 0; j < 6; j++)
      disk(0xffe4a5, (x * j) / 6, 0.02, (z * j) / 6, 0.4, 0.02, 0.3);
    disk(0xcf7950, x, 0.1, z, 1.24, 0.18);
    disk(0xffdc9e, x, 0.22, z, 1.1, 0.1);
    const npc = animal(p, ["Pipi", "Toto", "Mimi"][i]).root;
    npc.scale.setScalar(0.62);
    npc.position.set(x, 0.27, z + 0.14);
    for (const side of [-1, 1]) {
      const flower = group(root, x + 0.86 * side, 0.22, z - 0.46);
      cube(flower, 0x137650, 0, 0.7, 0, 0.11, 1.54, 0.11);
      for (let j = 0; j < 7; j++)
        orb(
          flower,
          [0xff7047, 0x8e63fc, 0xff4788][i],
          0.37 * Math.cos(j * 0.898),
          1.7 + 0.37 * Math.sin(j * 0.898),
          0,
          0.25,
        );
      orb(flower, 0xffd033, 0, 1.7, 0.2, 0.31);
      flowers.push([id, flower]);
    }
  }
  batch(p, root);
  const butterflies = Array.from({ length: 9 }, (_, i) => {
    const g = group(root);
    for (const side of [-1, 1])
      orb(
        g,
        [0xff8524, 0xff48b2, 0x47bcff][i % 3],
        side * 0.16,
        0,
        0,
        0.16,
        0.08,
        0.23,
      );
    orb(g, 0x502d5e, 0, 0.01, 0, 0.04, 0.05, 0.24);
    return g;
  });
  return (t, data) => {
    for (const [id, g] of flowers) {
      g.scale.setScalar(data.blooms.includes(id) ? 1 : 0.28);
      g.rotation.z = 0.08 * Math.sin(t * 2 + g.position.x);
    }
    butterflies.forEach((g, i) => {
      g.visible = i < 3 * data.blooms.length;
      if (g.visible) {
        g.position.set(
          Math.sin(t * 0.65 + i * 2) * 4,
          1.6 + 0.5 * Math.sin(t * 2 + i),
          Math.cos(t * 0.65 + i * 2) * 3,
        );
        g.rotation.y = t * 0.65 + i * 2;
        g.scale.x = 0.64 + 0.34 * Math.sin(16 * t + i);
      }
    });
  };
}
const rows = {
  bunyi: [
    ["Kupu-kupu", "🦋", "🐞", "🐛"],
    ["Bunga", "🌺", "🍎", "🌲"],
    ["Lebah", "🐝", "🦋", "🐌"],
    ["Pohon", "🌳", "🪵", "🍃"],
    ["Ulat", "🐛", "🐝", "🐞"],
  ],
  embun: [
    ["🍃 D_UN", "A", "I", "E"],
    ["🌺 B_NGA", "U", "A", "O"],
    ["🌱 AK_R", "A", "U", "I"],
    ["🐛 UL_T", "A", "E", "O"],
    ["🍯 MAD_", "U", "O", "I"],
  ],
  pita: [
    ["🦊💦🌷", "Uwi", "menyiram", "bunga"],
    ["🐰🍎", "Mimi", "memetik", "apel"],
    ["🐝🍯", "Lebah", "mencari", "madu"],
    ["🐛🍃", "Ulat", "makan", "daun"],
    ["🦋☁️", "Kupu-kupu", "terbang", "tinggi"],
  ],
};
export function playGarden(
  mode,
  { shell, data, btn, speak, save, chime, after },
) {
  let n = 0,
    step = 0,
    busy = false;
  const title = {
    bunyi: "Bantu Pipi mencari gambar",
    embun: "Siram bunga bersama Toto",
    pita: "Susun kalimat bersama Mimi",
  }[mode];
  function draw() {
    const [hint, ...options] = rows[mode][n];
    for (let i = 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    shell(
      '<article class="market gardenGame"><b>' +
        title +
        '</b><div class="rating">' +
        "★".repeat(n) +
        "☆".repeat(5 - n) +
        '</div><div class="seaHint">' +
        hint +
        '</div><div class="phrase"></div><div class="stock">' +
        options.map((v) => btn("grow-" + v, v)).join("") +
        "</div></article>",
    );
    speak(mode + n, n ? 0 : 3600);
  }
  draw();
  return (v, b) => {
    if (busy || b.disabled) return;
    attempt(
      data,
      mode === "pita" ? 3 : mode === "embun" ? 0 : 2,
      rows[mode][n][step + 1],
      v === rows[mode][n][step + 1],
    );
    if (v !== rows[mode][n][step + 1]) {
      b.animate([{ scale: 1 }, { scale: 0.8 }, { scale: 1 }], {
        duration: 300,
      });
      speak(mode + n);
      return;
    }
    b.classList.add("owned");
    b.disabled = true;
    if (mode === "pita") {
      document.querySelector(".phrase").textContent += " " + v;
      if (++step < 3) {
        chime([554]);
        return;
      }
    }
    step = 0;
    busy = true;
    n++;
    data.coins += 2;
    data.stars++;
    learn(data, mode);
    if (n === 5 && !data.blooms.includes(mode)) data.blooms.push(mode);
    save();
    chime([554, 659, 880]);
    document.querySelector(".rating").textContent =
      "★".repeat(n) + "☆".repeat(5 - n);
    document.querySelector("main header b").textContent = "🪙 " + data.coins;
    after(() => {
      if (n < 5) {
        busy = false;
        draw();
        return;
      }
      const all = data.blooms.length === 3;
      speak(all ? "pesta" : "panen");
      shell(
        '<footer class="reward2"><strong>' +
          (all ? "🦋 Pesta kupu-kupu!" : "🌸 Kebun mekar!") +
          "</strong><p>" +
          data.blooms.length +
          "/3 kebun · +10 🪙</p>" +
          btn("mekar", "Lihat kebun", "turq") +
          "</footer>",
      );
    }, 780);
  };
}
