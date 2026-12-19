import { farm } from "./farm.js";
import { readVillage, defaultLots } from "./plots.js";
import { group, orb, cube, shape } from "./village.js";
import * as T from "three";
import { catchNames } from "./mekar.js";
import { rareNames } from "./tackle.js";
export const names = [
    ...catchNames,
    ...rareNames,
    "Surya Emas",
    "Bulan Biru",
    "Bara Laut",
  ],
  buildings = ["Rumah", "Sekolah", "Menara"],
  jobs = ["Rima", "Urutan", "Arti"];
export function project(i, n, btn) {
  const [cue, target, other] = [
    [
      ["bola", "pola", "sapi"],
      ["kaki", "koki", "bola"],
      ["batu", "satu", "pita"],
      ["mata", "kata", "topi"],
      ["buku", "kuku", "bola"],
    ],
    [
      ["📕 KU • BU", "BUKU", "KUBU"],
      ["🐎 DA • KU", "KUDA", "DAKU"],
      ["🌞 TA • MA • RI • HA", "MATAHARI", "HARIMATA"],
      ["🐄 PI • SA", "SAPI", "PISA"],
      ["🍞 TI • RO", "ROTI", "TIRO"],
    ],
    [
      ["Aku haus. Aku …", "minum", "tidur"],
      ["Burung bisa …", "terbang", "menulis"],
      ["Aku membaca …", "buku", "susu"],
      ["Ikan hidup di …", "air", "awan"],
      ["Aku tidur di …", "kasur", "piring"],
    ],
  ][i][n];
  return {
    i,
    target,
    html:
      "<h3>" +
      [
        "Pilih bunyi akhir yang sama",
        "Susun kata sesuai gambar",
        "Lengkapi kalimat",
      ][i] +
      " · " +
      (n + 1) +
      "/5</h3><p>" +
      cue +
      "</p>" +
      (Math.random() < 0.5 ? [target, other] : [other, target])
        .map((v) => btn("reef-" + v, v))
        .join("") +
      '<p role="status"></p>',
  };
}
export function scenery(scene) {
  const land = group(scene),
    sea = group(scene),
    roof = new T.ConeGeometry(1.6, 1, 4);
  cube(land, 0x36bada, 0, -0.63, 0, 120, 0.4, 120);
  shape(
    land,
    new T.CylinderGeometry(6.6, 7, 0.5, 32),
    0x98d848,
    0,
    -0.25,
    0,
    1,
    1,
    0.83,
  );
  for (let j = 0; j < 22; j++) {
    const x = 5.8 * Math.sin(j * 0.74),
      z = 4.65 * Math.cos(j * 0.74);
    if (z < 1) {
      cube(land, 0x985c3d, x, 0.45, z, 0.23, 0.95, 0.23);
      orb(land, j % 2 ? 0x00ac76 : 0x60bd39, x, 1.2, z, 0.58, 0.85, 0.58);
    } else {
      orb(land, 0x38a55b, x, 0.12, z, 0.43, 0.3, 0.36);
      orb(land, j % 2 ? 0xff5176 : 0xffeb63, x, 0.39, z, 0.14);
    }
  }
  for (let i = -3; i <= 3; i++)
    cube(land, 0xffe3a7, i * 0.55, 0.025, 1, 0.48, 0.045, 0.55);
  for (let i = 0; i < 4; i++)
    cube(land, 0xffe3a7, 0, 0.025, 0.4 - i * 0.52, 0.52, 0.04, 0.42);
  const ranch = farm(land);
  const lots = defaultLots.map(([x, z], i) => {
    const g = group(land, x, 0, z),
      base = group(g),
      top = group(g, 0, 1.6, 0);
    g.scale.setScalar(0.81);
    cube(g, 0xf4bf70, 0, 0.05, 0, 2.5, 0.1, 2.4);
    cube(
      base,
      [0xffd063, 0xf68390, 0xb4a3ff, 0x55dac9, 0xffd399][i],
      0,
      0.8,
      0,
      2,
      1.5,
      1.8,
    );
    cube(base, 0x784239, 0, 0.55, 0.92, 0.58, 1, 0.1);
    for (const a of [-0.68, 0.68])
      cube(base, 0x4ebfff, a, 1, 0.92, 0.4, 0.47, 0.1);
    if (i === 2) {
      cube(top, 0xfffaf0, 0, 0.7, 0, 1.6, 1.4, 1.6);
      orb(top, 0xffbf15, 0, 0.9, 0.82, 0.38, 0.38, 0.08);
    }
    shape(
      top,
      roof,
      [0xf05240, 0x386aba, 0x7c3ac9, 0xff4264, 0x048b9b][i],
      0,
      i === 2 ? 1.9 : 0.5,
      0,
      1,
      1,
      1,
    ).rotation.y = Math.PI / 4;
    if (i === 1) {
      cube(top, 0x754529, 0, 1.2, 0, 0.08, 1, 0.08);
      cube(top, 0xff3936, 0.28, 1.58, 0, 0.55, 0.32, 0.06);
    }
    if (i === 3)
      for (let j = -2; j <= 2; j++)
        cube(
          top,
          j % 2 ? 0xff4060 : 0xfff6c4,
          j * 0.42,
          -0.24,
          1,
          0.43,
          0.21,
          0.78,
        );
    return [base, top];
  });
  cube(sea, 0x158dc1, 0, 0, -4, 100, 100, 0.2);
  cube(sea, 0xffd779, 0, -8, 0, 40, 10.4, 16);
  for (let j = -10; j <= 10; j++)
    orb(
      sea,
      j % 2 ? 0x0cb89a : 0xff7e85,
      j * 0.6,
      -2.9,
      -2,
      0.3,
      0.55 + Math.sin(j) * 0.43,
      0.28,
    );
  const marker = group(land);
  for (const side of [-1, 1]) {
    cube(marker, 0x00fcff, side * 1.05, 0.12, 0, 0.1, 0.12, 2.15);
    cube(marker, 0x00fcff, 0, 0.12, side * 1.05, 2.15, 0.12, 0.1);
  }
  orb(marker, 0xff4730, 0, 0.26, 1, 0.16);
  const school = names.map((_, i) => {
    const g = group(sea),
      c = [
        0xff7021, 0xffdb30, 0x16e7ae, 0xcb87fb, 0xff9021, 0x9259ef, 0xff5599,
        0x76edff, 0xffcd00, 0x2360ff, 0xff3730,
      ][i];
    orb(g, c, 0, 0, 0, 0.58, i === 3 ? 0.54 : 0.36, 0.31);
    orb(g, c, -0.56, 0, 0, 0.19, 0.33, 0.11);
    orb(g, 0xfffcdf, 0.28, 0.09, 0.25, 0.12);
    orb(g, 0x212247, 0.31, 0.1, 0.35, 0.064);
    for (const a of [-1, 0, 1])
      orb(
        g,
        i >= 5 ? 0xffe022 : 0xffffff,
        -0.16 + a * 0.13,
        0.05,
        0.29,
        0.045,
        0.22,
        0.04,
      );
    if (i >= 8)
      for (const a of [-1, 0, 1])
        orb(g, 0xff8537, a * 0.16, 0.4, 0, 0.09, 0.19, 0.09);
    return g;
  });
  let selected = -1;
  return {
    land,
    sea,
    ranch,
    mark(i) {
      const g = lots[i][0].parent;
      marker.position.copy(g.position);
      marker.rotation.y = g.rotation.y;
    },
    show(mode, d) {
      const view = mode === "visit29" ? readVillage() || d : d;
      marker.visible = mode === "move29";
      ranch.show(view, mode, lots);
      lots.forEach(([base], i) => {
        const [x, z, r] = view.village.lots[i];
        base.parent.position.set(x, 0, z);
        base.parent.rotation.y = (r * Math.PI) / 2;
      });
      land.visible = [
        "karya",
        "duo",
        "plans",
        "desa29",
        "move29",
        "visit29",
        "ride29",
        "share29",
        "garden29",
        "mine29",
        ...jobs,
      ].includes(mode);
      sea.visible = mode === "dive";
      selected = -1;
      lots.forEach((pair, i) =>
        pair.forEach(
          (g, j) => (g.visible = [...view.town, ...view.village.extra][i] > j),
        ),
      );
      school.forEach(
        (g, i) =>
          (g.visible =
            i > 8
              ? d.village.fish >= i - 8
              : i === 8
                ? d.legend
                : i >= 5
                  ? d.rare.includes(i - 5)
                  : d.catchBook.includes(i)),
      );
    },
    pick(ray) {
      const hit = ray.intersectObjects(
        school.filter((g) => g.visible),
        true,
      )[0];
      selected = hit ? school.indexOf(hit.object.parent) : -1;
      return selected;
    },
    tick(t) {
      school.forEach((g, i) => {
        const a = t * 0.8 + i * 1.7,
          b = i === selected;
        g.position.set(
          b
            ? 0
            : (i > 8 ? (i - 9.5) * 2.7 : (Math.floor(i / 3) - 1) * 2.25) +
                Math.sin(a) * 0.72,
          b
            ? 0
            : i > 8
              ? -2.32
              : 1.55 - (i % 3) * 1.55 + 0.15 * Math.cos(a * 3),
          b ? 2 : Math.cos(a),
        );
        g.rotation.y = b ? Math.sin(t) * 0.65 : Math.sin(a) * 0.18;
        g.scale.setScalar(b ? 2.6 : selected >= 0 ? 0.55 : 1);
        if (!b && Math.cos(a) < 0) g.scale.x *= -1;
      });
    },
  };
}
