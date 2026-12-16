import * as T from "three";
import { group, orb, cube, shape, batch } from "./village.js";
import { learn } from "./harian.js";
import { attempt, totals } from "./report.js";
export const docks = {
  kembar: [-3.3, 1.18, "Aa", "Kembar"],
  ketuk: [3.3, 1.18, "👏", "Ketuk"],
  ujung: [0, -2.5, "🔤", "Ujung"],
};
export function sky(root) {
  const p = new T.Group(),
    base = new T.CylinderGeometry(1, 1, 1, 48);
  cube(p, 0x7cbcf4, 0, -3, 0, 150, 1, 150);
  const cloud = (x, y, z, r) => {
    for (let j = -1; j <= 1; j++)
      orb(
        p,
        j ? 0xf5fbff : 0xffffff,
        x + j * r,
        y,
        z,
        r * 1.25,
        r * (j ? 0.64 : 1),
        r,
      );
  };
  for (let i = 0; i < 32; i++)
    cloud(Math.sin(i * 1.7) * 14, -1.35, Math.cos(i * 1.7) * 11, 1.22);
  shape(p, base, 0x8d80e3, 0, -0.46, 0, 8.36, 0.86, 6.7);
  shape(p, base, 0x8ce2be, 0, -0.12, 0, 8.16, 0.26, 6.54);
  for (let j = 0; j < 24; j++)
    cloud(7.9 * Math.sin(j * 0.262), 0, 6.5 * Math.cos(j * 0.262), 0.63);
  for (let i = 0; i < 4; i++) {
    const r = 3.9 - i * 0.38;
    for (let j = 0; j < 25; j++)
      orb(
        p,
        [0xff6782, 0xffbc41, 0x80da6d, 0x8064e2][i],
        Math.cos((j * Math.PI) / 24) * r,
        Math.sin((j * Math.PI) / 24) * r,
        -4.5,
        0.34,
      );
  }
  const balloons = [];
  Object.values(docks).forEach(([x, z], i) => {
    for (let j = 0; j < 5; j++)
      shape(
        p,
        base,
        0xfff1bd,
        (j * x) / 5,
        0.02,
        (j * z) / 5,
        0.32,
        0.025,
        0.25,
      );
    shape(p, base, 0xffe4a4, x, 0.06, z, 1.21, 0.1, 1.21);
    const g = group(root, x, 0.12, z);
    balloons.push(g);
    const color = [0xfd5d60, 0x8660e9, 0x068ed9][i];
    cube(g, 0xb86024, 0, 0.27, 0, 0.78, 0.5, 0.63);
    cube(g, 0xffae45, 0, 0.5, 0, 0.9, 0.12, 0.76);
    for (const a of [-1, 1])
      cube(g, 0x593143, a * 0.33, 0.87, 0, 0.05, 1, 0.06);
    for (let j = 0; j < 10; j++)
      orb(
        g,
        j % 2 ? color : 0xffefbf,
        Math.sin(j * 0.628) * 0.52,
        1.99,
        Math.cos(j * 0.628) * 0.52,
        0.405,
        1.04,
        0.405,
      );
    orb(g, color, 0, 1.88, 0, 0.81, 1.11, 0.81);
  });
  batch(p, root);
  return (t, d) =>
    balloons.forEach((g, i) => {
      g.position.y =
        0.23 +
        0.11 * Math.sin(t * 2 + i) +
        (d.sky.includes(Object.keys(docks)[i]) ? 0.88 : 0);
      g.rotation.z = 0.07 * Math.cos(t + i);
    });
}
const rows = {
  ketuk: [
    ["🎒 TAS", "1", "2", "3"],
    ["⚽ BOLA", "2", "3", "1"],
    ["🥥 KELAPA", "3", "1", "2"],
    ["🍞 ROTI", "2", "1", "3"],
    ["👟 SEPATU", "3", "2", "1"],
  ],
  ujung: [
    ["☁️ AWA_", "N", "M", "L"],
    ["🍎 APE_", "L", "P", "K"],
    ["🐟 IKA_", "N", "K", "I"],
    ["🎒 TA_", "S", "A", "M"],
    ["🕰️ JA_", "M", "N", "J"],
  ],
};
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function playSky(
  mode,
  { data, btn, shell, speak, chime, save, after },
  focus,
) {
  const priority = [
    ...new Set(
      [focus, ...totals(data, 7).letters.map((x) => x.letter)].filter(Boolean),
    ),
  ];
  const offset = data.letterOffset;
  const queue = [
    ...new Set([
      ...priority.slice(0, 3),
      ...alphabet.slice(offset),
      ...alphabet.slice(0, offset),
    ]),
  ];
  let n = 0,
    busy = false;
  const label = {
    kembar: "Mana huruf kecilnya?",
    ketuk: "Berapa suku katanya?",
    ujung: "Apa huruf terakhirnya?",
  }[mode];
  const sound = () => (mode === "kembar" ? "kecil" + queue[n] : mode + n);
  let expected;
  function draw() {
    const big = queue[n],
      idx = alphabet.indexOf(big);
    const [hint, ...choices] =
      mode === "kembar"
        ? [big, ...[0, 1, 5].map((k) => alphabet[(idx + k) % 26].toLowerCase())]
        : rows[mode][n];
    expected = choices[0];
    for (let i = 2; i; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    shell(
      '<article class="market cloudGame"><b>' +
        label +
        '</b><div class="rating">' +
        "★".repeat(n) +
        "☆".repeat(5 - n) +
        '</div><div class="seaHint">' +
        hint +
        '</div><div class="stock">' +
        choices.map((x) => btn("sky-" + x, x)).join("") +
        "</div></article>",
    );
    speak(sound(), n ? 0 : 3300);
  }
  draw();
  return (v, b) => {
    if (busy) return;
    attempt(data, mode === "ketuk" ? 1 : 0, expected, v === expected);
    if (v !== expected) {
      speak(sound());
      b.animate([{ scale: 1 }, { scale: 0.85 }, { scale: 1 }], {
        duration: 340,
      });
      return;
    }
    busy = true;
    b.classList.add("owned");
    n++;
    data.stars++;
    data.coins += 2;
    learn(data, mode);
    if (n === 5) {
      if (!data.sky.includes(mode)) data.sky.push(mode);
      if (mode === "kembar") data.letterOffset = (offset + 5) % 26;
    }
    save();
    chime([523, 659, 880]);
    document.querySelector(".rating").textContent =
      "★".repeat(n) + "☆".repeat(5 - n);
    document.querySelector("main header b").textContent = "🪙 " + data.coins;
    after(() => {
      if (n < 5) {
        busy = false;
        draw();
        return;
      }
      speak("terbang");
      shell(
        '<footer class="reward2"><strong>🎈 Balon terbang!</strong><p>' +
          data.sky.length +
          "/3 balon · +10 🪙</p>" +
          btn("awan", "Lihat pulau", "turq") +
          "</footer>",
      );
    }, 700);
  };
}
