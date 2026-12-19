import { scenery } from "./karya.js";
import { bays } from "./karang.js";
import { sky, docks } from "./awan.js";
import { garden, beds } from "./mekar.js";
import { ports, lighthouse } from "./mercusuar.js";
import { level } from "./harian.js";
import * as T from "three";
import { animal, group, shape, orb, cube, batch } from "./village.js";
import { pets, goods } from "./koleksi.js";

const yellow = 0xffbf20,
  red = 0xff5246,
  light = 0xfff5d9,
  wood = 0x9c532d,
  blue = 0x2d85f5,
  mint = 0x14bc9d,
  green = 0x84cf44,
  ink = 0x253355;
const drum = new T.CylinderGeometry(1, 1, 1, 36),
  point = new T.ConeGeometry(1, 1, 12);
const disc = (p, c, x, y, z, r, h, d = r) =>
  shape(p, drum, c, x, y, z, r, h, d);
export const sites = {
  fishing: [-4, 2.9, "🎣", "Memancing"],
  racing: [4, 2.9, "🏎️", "Balapan"],
  nest: [0, -2.7, "🥚", "Sarang"],
  shop: [-4, -1.45, "🛍️", "Toko"],
  room: [4, -1.45, "🏡", "Rumah"],
};
function palm(p, x, z, s) {
  const trunk = group(p, x, 0, z);
  trunk.scale.setScalar(s);
  for (let i = 0; i < 7; i++)
    disc(
      trunk,
      i % 2 ? 0xd48043 : wood,
      0.08 * Math.sin(i * 0.6),
      0.16 + i * 0.32,
      0,
      0.2 - i * 0.009,
      0.35,
    );
  for (let i = 0; i < 9; i++) {
    const leaf = group(trunk, 0, 2.23, 0);
    leaf.rotation.y = i * 0.698;
    orb(
      leaf,
      i % 2 ? 0x41c653 : 0x079c64,
      0.64,
      0,
      0,
      0.93,
      0.154,
      0.33,
    ).rotation.z = i % 2 ? 0.1 : -0.41;
  }
  orb(trunk, wood, -0.19, 2, 0.14, 0.23);
  orb(trunk, wood, 0.17, 2, 0.19, 0.23);
}
function sea(parent) {
  const water = group(parent);
  const surface = cube(water, 0x26c8e3, 0, -0.64, 0, 110, 0.48, 110);
  const ripples = group(water);
  for (let i = 0; i < 220; i++)
    orb(
      ripples,
      i % 3 ? 0x62e1ef : 0xfffdee,
      ((i * 71) % 197) * 0.17 - 16,
      -0.39,
      ((i * 103) % 239) * 0.15 - 17,
      0.14 + (i % 7) * 0.066,
      0.008,
      0.042,
    );
  return { ripples, surface };
}
export const reefs = {
  awal: [-3.35, 1.25, "🐮", "Awal"],
  rima: [3.35, 1.25, "🎶", "Rima"],
  jejak: [0, -2.55, "👣", "Jejak"],
};
function pearlBeach(root) {
  const p = new T.Group();
  sea(p);
  disc(p, 0x8dffff, 0, -0.38, 0, 9, 0.09, 7.7);
  disc(p, 0xea9774, 0, -0.23, 0, 8.6, 0.43, 7.25);
  disc(p, 0xffdd94, 0, -0.11, 0, 8.35, 0.24, 7);
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18,
      x = 7.4 * Math.sin(a),
      z = 6 * Math.cos(a);
    orb(p, 0xffba85, x, 0.08, z, 0.66, 0.15, 0.58);
    if (i === 0) continue;
    if (i % 5 === 0) palm(p, x, z, 0.84);
    else
      for (let k = -1; k <= 1; k++)
        orb(
          p,
          [0xfa697e, 0x1baea7, 0x9e73e8][i % 3],
          x + k * 0.26,
          0.34,
          z,
          0.16,
          k ? 0.36 : 0.68,
          0.16,
        ).rotation.z = -k * 0.47;
  }
  for (let i = 0; i < 10; i++)
    cube(p, i % 2 ? wood : 0xcd7846, 0, 0.09, 3 + i * 0.52, 1.88, 0.16, 0.49);
  for (const x of [-0.88, 0.88])
    for (const z of [3, 5, 7]) disc(p, wood, x, 0.32, z, 0.13, 0.72);
  const pearls = [];
  for (const [id, [x, z]] of Object.entries(reefs)) {
    const c = { awal: 0xff5894, rima: 0x8356ce, jejak: 0x149dae }[id];
    for (let i = 1; i < 5; i++)
      disc(p, light, (x * i) / 5, 0.027, (z * i) / 5, 0.22, 0.025, 0.16);
    disc(p, c, x, 0.17, z, 1.26, 0.31);
    disc(p, 0xffede4, x, 0.35, z, 1.16, 0.1);
    for (let k = -3; k <= 3; k++) {
      const a = k * 0.36;
      orb(
        p,
        c,
        x + Math.sin(a) * 0.65,
        1 + Math.cos(a) * 0.4,
        z - 0.52,
        0.39,
        1.02,
        0.2,
      ).rotation.z = -a;
      orb(
        p,
        light,
        x + Math.sin(a) * 1.52,
        1 + Math.cos(a) * 1.25,
        z - 0.31,
        0.085,
      );
    }
    pearls.push([id, orb(root, 0xfff8df, x, 0.95, z, 0.54)]);
  }
  batch(p, root);
  return (t, d) => {
    for (const [id, o] of pearls) {
      o.position.y = 1 + 0.12 * Math.sin(t * 3 + o.position.x);
      o.scale.setScalar(d.pearls.includes(id) ? 0.68 : 0.42);
    }
  };
}
function terrain(root) {
  const p = new T.Group();
  sea(p);
  disc(p, 0xa4fcf8, 0, -0.43, 0, 9, 0.1, 7.4);
  disc(p, 0xffdb84, 0, -0.26, 0, 8.5, 0.49, 7);
  disc(p, green, 0, -0.1, 0, 7.9, 0.21, 6.3);
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16,
      x = Math.cos(a) * 7,
      z = Math.sin(a) * 5.7;
    if (Math.abs(x + 4) < 1 && z > 3) continue;
    orb(p, i % 2 ? 0x37bb64 : 0xa6df44, x, 0.13, z, 0.52, 0.42, 0.54);
    orb(p, i % 3 ? yellow : red, x, 0.5, z, 0.14);
  }
  for (const [x, z] of [
    [-6, 1],
    [6, 1],
    [2.4, -4.8],
    [-2.4, -4.8],
    [-5.7, -3],
    [5.7, -3],
    [-5.75, 3.9],
    [5.75, 3.9],
  ])
    palm(p, x, z, 1);
  for (const [id, [x, z]] of Object.entries(sites)) {
    const road = group(p, x * 0.5, 0.02, z * 0.5);
    road.rotation.y = Math.atan2(x, z);
    cube(road, 0xffdb88, 0, 0, 0, 1.48, 0.015, Math.hypot(x, z));
    disc(p, 0xffdb88, x, 0.02, z, 1.38, 0.032);
    const hut = group(p, x, 0.042, z - 0.55);
    if (id === "room" || id === "shop") {
      cube(hut, light, 0, 0.71, 0, 2.03, 1.42, 1.36);
      if (id === "room") {
        shape(
          hut,
          new T.ConeGeometry(1.91, 1.23, 4),
          red,
          0,
          2,
          0,
          1,
        ).rotation.y = Math.PI / 4;
        cube(hut, wood, 0, 0.56, 0.72, 0.64, 1.12, 0.1);
        for (const a of [-1, 1])
          cube(hut, blue, 0.66 * a, 0.8, 0.72, 0.39, 0.46, 0.1);
      } else {
        cube(hut, wood, 0, 0.86, 0.69, 1.82, 0.98, 0.04);
        for (let j = -3; j <= 3; j++) {
          cube(
            hut,
            j % 2 ? mint : light,
            j * 0.334,
            1.6,
            0.44,
            0.34,
            0.19,
            1.8,
          ).rotation.x = 0.2;
          orb(
            hut,
            j % 2 ? mint : light,
            j * 0.334,
            1.36,
            1.29,
            0.174,
            0.19,
            0.098,
          );
          orb(hut, j % 2 ? red : yellow, j * 0.24, 0.72, 0.9, 0.142);
        }
        cube(hut, 0xffae3a, 0, 0.45, 0.9, 2.12, 0.28, 0.64);
      }
    } else if (id === "fishing") {
      for (let j = 0; j < 9; j++)
        cube(hut, j % 2 ? wood : 0xe49851, 0, 0.09, j * 0.49, 1.8, 0.14, 0.45);
      for (const a of [-1, 1])
        disc(hut, wood, a * 0.88, 0.38, 0.27, 0.11, 0.79);
    } else if (id === "racing") {
      for (const a of [-1, 1]) cube(hut, red, a, 0.82, 0, 0.14, 1.64, 0.14);
      for (let i = 0; i < 10; i++)
        for (let k = 0; k < 2; k++)
          cube(
            hut,
            (i + k) % 2 ? ink : light,
            (i - 4.5) * 0.22,
            1.61 + k * 0.22,
            0,
            0.22,
            0.22,
            0.18,
          );
    } else {
      orb(hut, wood, 0, 0.16, 0, 0.87, 0.29, 0.7);
      orb(hut, light, 0, 0.72, 0, 0.52, 0.68, 0.5);
      for (let i = 0; i < 5; i++)
        orb(
          hut,
          i % 2 ? mint : yellow,
          Math.cos(i * 1.34) * 0.36,
          0.67 + Math.sin(i * 1.34) * 0.4,
          0.34,
          0.106,
        );
    }
  }
  disc(p, 0xffdb88, 0, 0.04, 0, 1.42, 0.032);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    orb(
      p,
      light,
      Math.cos(a) * 1.13,
      0.065,
      Math.sin(a) * 1.13,
      0.12,
      0.034,
      0.12,
    );
  }
  batch(p, root);
}
function interior(root, models) {
  const p = new T.Group();
  cube(p, 0xffdf9c, 0, -0.13, 0, 27, 0.24, 56);
  for (let i = -12; i <= 12; i++) cube(p, 0xe6ad69, i, 0, 0, 0.025, 0.012, 54);
  cube(p, 0x8de6d6, 0, 3, -2, 28, 7, 0.23);
  for (let j = -3; j <= 3; j++) {
    const x = j * 4;
    cube(p, light, x, 2.46, -1.78, 2.28, 2.13, 0.23);
    cube(p, 0x5dcafa, x, 2.46, -1.62, 2.04, 1.92, 0.16);
    for (let i = -1; i < 2; i++)
      orb(p, light, x + i * 0.26, 2.67, -1.5, 0.32, i ? 0.11 : 0.2, 0.05);
    cube(p, light, x, 2.46, -1.42, 0.09, 2, 0.08);
    cube(p, light, x, 2.46, -1.42, 2, 0.09, 0.08);
  }
  disc(p, red, 0, 0.012, 0.92, 3.65, 0.017, 1.65);
  disc(p, 0xffaf78, 0, 0.023, 0.92, 3.42, 0.015, 1.49);

  batch(p, root);
  const decor = {};
  for (const key of Object.keys(goods)) {
    const g = (decor[key] = group(root));
    if (key === "lantern") {
      for (const y of [0.12, 1.13]) disc(g, wood, 0, y, 0, 0.39, 0.16);
      orb(g, red, 0, 0.63, 0, 0.48, 0.58, 0.48);
      for (const y of [0.31, 0.63, 0.95])
        disc(g, yellow, 0, y, 0, y === 0.63 ? 0.51 : 0.43, 0.07);
      cube(g, light, 0, 0.65, 0.48, 0.21, 0.34, 0.04);
    } else if (key === "plant") {
      disc(g, red, 0, 0.27, 0, 0.36, 0.54);
      for (let i = -1; i < 2; i++)
        orb(
          g,
          i ? mint : green,
          i * 0.25,
          0.87,
          0,
          0.19,
          i ? 0.48 : 0.68,
          0.19,
        ).rotation.z = -i * 0.55;
    } else if (key === "lamp") {
      disc(g, wood, 0, 0.08, 0, 0.36, 0.16);
      disc(g, wood, 0, 0.71, 0, 0.065, 1.3);
      shape(
        g,
        new T.CylinderGeometry(0.28, 0.56, 0.61, 18),
        yellow,
        0,
        1.24,
        0,
        1,
      );
      orb(g, light, 0, 0.93, 0, 0.193);
    } else if (key === "books") {
      cube(g, wood, 0, 0.62, 0, 1.42, 1.24, 0.47);
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 2; j++)
          cube(
            g,
            [blue, mint, red, yellow, light][(i + j) % 5],
            (i - 2) * 0.24,
            0.336 + j * 0.574,
            0.24,
            0.213,
            0.47,
            0.29,
          );
    } else if (key === "fish") {
      cube(g, 0x42d6f7, 0, 0.6, 0, 1.41, 1.03, 0.76);
      for (const y of [0.08, 1.16]) cube(g, ink, 0, y, 0, 1.49, 0.14, 0.8);
      orb(g, orange, 0, 0.61, 0.4, 0.33, 0.21, 0.062);
      orb(g, ink, 0.16, 0.65, 0.46, 0.038);
      shape(g, point, red, -0.36, 0.61, 0.4, 0.17, 0.3, 0.08).rotation.z =
        -Math.PI / 2;
    } else if (key === "cake") {
      disc(g, pink, 0, 0.3, 0, 0.65, 0.6);
      disc(g, light, 0, 0.6, 0, 0.66, 0.16);
      orb(g, red, 0, 0.82, 0, 0.19);
    } else {
      for (let i of [-1, 1]) {
        orb(g, wood, i * 0.323, 1.13, 0, 0.19);
        orb(g, wood, i * 0.28, 0.16, 0.1, 0.18);
      }
      orb(g, 0xd68c53, 0, 0.47, 0, 0.417);
      orb(g, 0xd68c53, 0, 0.93, 0, 0.46);
      orb(g, light, 0, 0.81, 0.37, 0.19, 0.133, 0.144);
      orb(g, ink, 0, 0.85, 0.503, 0.057);
      for (let i of [-1, 1]) orb(g, ink, i * 0.18, 1, 0.429, 0.05);
    }
  }
  return decor;
}
const orange = 0xff7836,
  pink = 0xff96b3;
function circuit(root) {
  const p = new T.Group();
  cube(p, green, 0, -0.25, 0, 50, 0.42, 70);
  cube(p, 0x546582, 0, 0, 0, 6.25, 0.08, 60);
  for (let i = -11; i < 10; i++) {
    for (const a of [-1, 1]) {
      cube(p, i % 2 ? red : light, a * 3.11, 0.067, i * 1.3, 0.33, 0.15, 1.3);
      if (i % 3 === 0) palm(p, a * 4.47, i * 1.3, 0.82);
    }
  }
  batch(p, root);
  const lines = group(root);
  for (let i = -9; i < 8; i++)
    for (const a of [-1, 1])
      cube(lines, light, a, 0.052, i * 2, 0.1, 0.02, 1.15);
  const flags = group(root);
  for (let i = -5; i < 6; i++)
    for (const a of [-1, 1]) {
      disc(flags, light, a * 3.43, 0.7, i * 4, 0.049, 1.41);
      cube(
        flags,
        a === 1 ? yellow : mint,
        a * 3.66,
        1.2,
        i * 4,
        0.56,
        0.42,
        0.05,
      );
    }
  const car = group(root);
  cube(car, red, 0, 0.48, 0, 1.24, 0.55, 1.89);
  orb(car, yellow, 0, 0.77, 0.1, 0.606, 0.48, 0.625);
  cube(car, 0x2f7bba, 0, 0.88, 0.51, 1, 0.36, 0.21);
  for (let a of [-1, 1]) {
    for (let b of [-1, 1])
      disc(car, ink, a * 0.63, 0.31, b * 0.58, 0.313, 0.22).rotation.z = 1.57;
    orb(car, 0xffc553, a * 0.38, 0.49, 0.96, 0.107);
  }
  return { car, lines, flags };
}

export function archipelago(models) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 80);
  const sun = new T.DirectionalLight(0xffefd7, 2);
  sun.position.set(-5, 10, 6);
  scene.add(sun, new T.HemisphereLight(0xfffafe, 0xffe2ce, 2));
  const island = group(scene),
    ocean = group(scene),
    room = group(scene),
    race = group(scene);
  terrain(island);
  const beach = group(scene),
    wave = pearlBeach(beach);
  const district = scenery(scene);
  const atoll = group(scene),
    rug = group(room),
    lights = group(room);
  disc(rug, 0x763dc3, 0, 0.024, 1, 3, 0.024, 1.65);
  disc(rug, 0xffc341, 0, 0.04, 1, 2.7, 0.012, 1.38);
  for (let i = -10; i <= 10; i++)
    orb(
      lights,
      i % 2 ? yellow : red,
      i * 0.45,
      3.32 + 0.26 * Math.cos(i),
      -1.25,
      0.15,
    );
  cube(atoll, 0x18c8dd, 0, -0.66, 0, 160, 0.4, 160);
  disc(atoll, 0xffb367, 0, -0.32, 0, 7, 0.55, 6);
  disc(atoll, 0xffe5a1, 0, -0.1, 0, 6.8, 0.2, 5.8);
  for (let i = 0; i < 42; i++) {
    const x = Math.sin(i * 2.4) * 6.45,
      z = Math.cos(i * 2.4) * 5.45;
    orb(
      atoll,
      [red, mint, 0xab78fc][i % 3],
      x,
      0,
      z,
      0.33,
      0.35 + (i % 4) * 0.18,
      0.32,
    );
  }
  const pearls = [];
  for (const [x, z] of Object.values(bays)) {
    for (let i = -3; i <= 3; i++)
      orb(
        atoll,
        i % 2 ? 0xff778c : 0xffb4bd,
        x + i * 0.28,
        0.45,
        z,
        0.34,
        1.25 - Math.abs(i) * 0.21,
        0.45,
      );
    pearls.push(orb(atoll, yellow, x, 2, z, 0.34));
    orb(atoll, light, x, 0.48, z + 0.44, 0.56);
    for (const j of [-1, 1])
      orb(atoll, ink, x + j * 0.17, 0.56, z + 0.96, 0.06);
  }
  palm(atoll, -4, -3, 1);
  palm(atoll, 4, -3, 1);
  const clouds = group(scene),
    drift = sky(clouds);
  const grove = group(scene),
    flutter = garden(grove);
  const night = group(scene),
    illuminate = lighthouse(night);
  let activeSites = sites;
  const { ripples: water, surface } = sea(ocean);
  const coast = group(ocean);
  for (const x of [-4.6, 4.2]) {
    disc(coast, 0xffda86, x, -0.17, -6, 2.43, 0.49, 1.28);
    orb(coast, green, x, 0.06, -6, 2, 0.59, 1);
    palm(coast, x, 0.02 - 6, 1.2);
    for (let j = -1; j <= 1; j++)
      orb(coast, light, x + j * 0.73, 4, -9, 1, j ? 0.32 : 0.64, 0.54);
  }
  const coral = group(ocean);
  for (let i = 0; i < 19; i++) {
    const x = Math.sin(i * 1.72) * 11,
      z = Math.cos(i * 1.72) * 6;
    orb(coral, 0x42d9eb, x, -0.37, z, 0.63, 0.02, 0.31);
    orb(coral, 0xb0f7ff, x + 0.14, -0.34, z, 0.2, 0.02, 0.1);
  }

  const furniture = interior(room);
  const { car, lines, flags } = circuit(race);
  const boat = group(ocean);
  orb(boat, wood, 0, 0.05, 0, 2.12, 0.62, 0.91);
  orb(boat, red, 0, 0.22, 0, 2.125, 0.46, 0.924);
  orb(boat, yellow, 0, 0.34, 0, 1.92, 0.43, 0.84);
  disc(boat, wood, -0.91, 1.9, 0, 0.065, 3.45);
  const sail = new T.Shape();
  sail.moveTo(0, 0);
  sail.lineTo(-1.39, 0);
  sail.lineTo(0, 2.3);
  shape(
    boat,
    new T.ExtrudeGeometry(sail, { depth: 0.04, bevelEnabled: false }),
    light,
    -0.94,
    1.21,
    0,
    1,
  );
  cube(boat, red, -0.57, 3.55, 0, 0.66, 0.32, 0.08);
  const fishes = [red, yellow, mint].map((c, i) => {
    const f = group(ocean);
    orb(f, c, 0, 0, 0, 0.76, 0.49, 0.52);
    shape(f, point, c, -0.78, 0, 0, 0.46, 0.62, 0.28).rotation.z = -Math.PI / 2;
    orb(f, light, 0.37, 0.21, 0.32, 0.183);
    orb(f, ink, 0.403, 0.239, 0.466, 0.091);
    orb(f, c, 0, 0.4, 0, 0.24, 0.256, 0.124);
    for (let k = -1; k <= 1; k++)
      orb(
        f,
        i === 0 ? light : i === 1 ? ink : yellow,
        k * 0.22 - 0.16,
        0.06,
        0.08,
        0.058,
        0.47,
        0.46,
      );
    return f;
  });
  const foam = Array.from({ length: 12 }, () =>
    orb(ocean, light, 0, 0, 0, 0.082),
  );
  const float = orb(ocean, red, 0, 0, 0, 0.16);
  const fins = fishes.map((f) => {
    const g = group(f);
    for (const s of [-1, 1]) {
      orb(g, 0xffc029, s * 0.25, 0.55, 0, 0.11, 0.31, 0.11).rotation.z =
        -s * 0.49;
      orb(g, 0xfffe97, s * 0.39, 0.83, 0, 0.095);
    }
    orb(g, 0xffc029, 0, 0.65, 0, 0.13, 0.4, 0.13);
    return g;
  });
  const rails = group(boat),
    crest = group(boat);
  for (const s of [-1, 1]) {
    orb(rails, 0x136cc2, s * 1.51, 0.22, 0.58, 0.49, 0.28, 0.27);
    orb(crest, 0xffce24, s * 1.48, 0.48, 0.59, 0.24);
  }
  const reel = disc(boat, 0x1173ac, 1.11, 1.42, 0.59, 0.23, 0.16);
  reel.rotation.x = 1.57;
  const gem = orb(boat, 0xffdd14, 1.11, 1.42, 0.72, 0.13);
  let species = 0;
  function shoal(n, rare = -1, lane = -1) {
    species = n;
    fishes.forEach((f, i) => {
      const special = rare >= 0 && lane === i;
      fins[i].visible = special;
      const color = special
        ? [0x7642ff, 0xff31aa, 0x00acc4, 0xffcc00, 0x2360ff, 0xff3730][rare]
        : [0xff6036, 0xffcd12, 0x13b79e, 0x998aff, 0xff9600][(i + n) % 5];
      for (const k of [0, 1, 4]) {
        const part = f.children[k];
        if (!part.userData.dyed) {
          part.material = part.material.clone();
          part.userData.dyed = true;
        }
        part.material.color.setHex(color);
      }
    });
  }
  const ribbon = group(boat);
  for (let i = 0; i < 3; i++)
    orb(ribbon, light, -1.4 - i * 0.45, -0.29, 0.21, 0.39, 0.08, 0.25);
  const hook = disc(ocean, ink, 0, 0, 0, 0.018, 1);
  const rod = disc(boat, wood, 1.47, 1.72, 0.54, 0.05, 2.03);
  rod.rotation.z = -0.84;
  const tip = orb(boat, red, 2.22, 2.4, 0.54, 0.099);
  let steer = 0;
  function row(sign) {
    steer = T.MathUtils.clamp(steer + sign, -1, 1);
  }
  const hero = animal(scene, "Uwi");
  const hat = models.getObjectByName("topi").clone();
  hero.head.add(hat);
  hat.position.set(0, 0.16, 0);
  hat.scale.setScalar(0.9);
  const buddies = Object.fromEntries(
    Object.entries(pets).map(([id, [, , name]]) => [
      id,
      animal(scene, name).root,
    ]),
  );
  const egg = group(scene);
  orb(egg, light, 0, 0.95, 0, 0.73, 0.93, 0.72);
  for (let i = 0; i < 6; i++)
    orb(
      egg,
      i % 2 ? yellow : mint,
      0.51 * Math.cos(i * 1.047),
      0.91 + 0.53 * Math.sin(i * 1.047),
      0.5,
      0.14,
    );
  const apple = models.getObjectByName("apel").clone();
  apple.scale.setScalar(0.42);
  scene.add(apple);
  const ball = models.getObjectByName("bola").clone();
  ball.scale.setScalar(0.5);
  scene.add(ball);
  const pos = hero.root.position;
  let mode = "",
    data,
    t = 0,
    elapsed = 0,
    moveX = 0,
    moveZ = 0,
    dest = null,
    reach = null,
    action = "",
    since = 0,
    answer = -1,
    distance = 0;
  let xp = 0,
    zp = 2,
    fx = 0,
    fz = 2;
  function show(next, save, wear) {
    mode = next;
    data = save;
    elapsed = 0;
    answer = -1;
    action = "";
    dest = null;
    moveX = moveZ = 0;
    island.visible = ["island", "shop", "destinations"].includes(mode);
    district.show(mode, data);
    sun.color.setHex(0xffefd7);
    sun.intensity = 2;
    const before = activeSites;
    night.visible = [
      "lentera",
      "nightmap",
      "pairs",
      "orders",
      "spell",
      "festival",
    ].includes(mode);
    beach.visible = ["mutiara", "harian", ...Object.keys(reefs)].includes(mode);
    grove.visible = [
      "mekar",
      "album24",
      "dock26",
      ...Object.keys(beds),
    ].includes(mode);
    clouds.visible = ["awan", ...Object.keys(docks)].includes(mode);
    pearls.forEach((p, i) => (p.visible = data.reef.includes(i)));
    rug.visible = data.house >= 1;
    lights.visible = data.house === 2;
    atoll.visible = ["karang", "club", "tank", ...Object.keys(bays)].includes(
      mode,
    );
    activeSites = district.land.visible
      ? bays
      : atoll.visible
        ? bays
        : clouds.visible
          ? docks
          : grove.visible
            ? beds
            : beach.visible
              ? reefs
              : night.visible
                ? ports
                : sites;
    room.visible = ["room", "nest", "edit", "album"].includes(mode);
    race.visible = mode === "racing";
    ocean.visible = ["sail", "fishing"].includes(mode);
    coast.visible = mode === "sail";
    boat.visible = ocean.visible;
    rails.visible = data.tackle.boat >= 1;
    crest.visible = data.tackle.boat === 2;
    reel.visible = mode === "fishing" && data.tackle.rod >= 1;
    gem.visible = mode === "fishing" && data.tackle.rod === 2;
    rod.visible = tip.visible = mode === "fishing";
    steer = 0;
    boat.scale.setScalar(mode === "fishing" ? 0.74 : 1);
    coral.visible = mode === "fishing";
    hero.root.visible =
      !district.sea.visible &&
      mode !== "move29" &&
      mode !== "edit" &&
      !race.visible;
    hat.visible = !!wear;
    egg.visible = mode === "nest" && !data.pet;
    for (const [id, o] of Object.entries(furniture)) {
      o.visible = !!data.layout[id] && ["room", "edit"].includes(mode);
      if (o.visible) moveItem(id);
    }
    if (before !== activeSites || mode === "sail" || mode === "festival") {
      xp = fx = 0;
      zp = fz = 2;
    }
    pos.set(xp, 0.065, zp);
    hero.root.scale.setScalar(
      mode === "room"
        ? 0.59
        : mode === "fishing"
          ? 0.53
          : mode === "sail"
            ? 0.7
            : 0.84,
    );
    for (const [id, o] of Object.entries(buddies)) {
      o.visible = id === data.pet && hero.root.visible && mode !== "sail";
      o.position.set(xp - 0.8, 0.05, zp + 0.5);
    }
  }
  function direction(x, z) {
    moveX = x;
    moveZ = z;
    if (x || z) dest = null;
  }
  function go(x, z, cb) {
    dest = [x, z];
    reach = cb;
  }
  function pointAt(e) {
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      ),
      camera,
    );
    if (district.sea.visible) return district.pick(ray);
    const v = ray.ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), 0),
      new T.Vector3(),
    );
    if (mode === "move29") return v;
    if (mode === "fishing") {
      const hit = ray.intersectObjects(fishes, true)[0];
      if (hit) return fishes.indexOf(hit.object.parent);
    } else if (
      v &&
      [
        "island",
        "lentera",
        "mutiara",
        "mekar",
        "karya",
        "ride29",
        "visit29",
        "garden29",
        "karang",
        "awan",
      ].includes(mode)
    ) {
      const radius = Math.max(1, Math.hypot(v.x / 7.15, v.z / 5.34));
      go(v.x / radius, v.z / radius);
    }
  }
  function animate(name, index = -1) {
    action = name;
    answer = index;
    since = t;
  }
  function frame(renderer, dt) {
    t += dt;
    elapsed += dt;
    const age = t - since;
    let x = 0,
      z = 0,
      y = 0.73,
      pitch = 0.43,
      height = 6.5,
      width = 7.8,
      speed = 0;
    const pet = buddies[data.pet];
    if (
      island.visible ||
      night.visible ||
      beach.visible ||
      grove.visible ||
      district.land.visible ||
      atoll.visible ||
      clouds.visible
    ) {
      if (clouds.visible) drift(t, data);
      if (grove.visible) flutter(t, data);
      if (beach.visible) wave(t, data);
      if (night.visible) illuminate(t, data);
      pitch = 0.84;
      height = 10.8;
      width = 10.4;
      let dx = moveX,
        dz = moveZ;
      if (dest) {
        dx = dest[0] - xp;
        dz = dest[1] - zp;
        const len = Math.hypot(dx, dz);
        if (len < Math.max(0.13, dt * 3.9)) {
          dest = null;
          dx = dz = 0;
          const cb = reach;
          reach = null;
          cb?.();
        } else {
          dx /= len;
          dz /= len;
        }
      }
      speed = Math.hypot(dx, dz);
      xp += dx * dt * 3.9;
      zp += dz * dt * 3.9;
      const radius = Math.max(1, Math.hypot(xp / 7.15, zp / 5.34));
      xp /= radius;
      zp /= radius;
      for (const [sx, sz] of district.land.visible
        ? []
        : Object.values(activeSites)) {
        const gap = Math.hypot(xp - sx, zp - sz + 0.55);
        if (gap > 0.001 && gap < 1.15 && !dest) {
          xp = sx + ((xp - sx) / gap) * 1.15;
          zp = sz - 0.55 + ((zp - sz + 0.55) / gap) * 1.15;
        }
      }
      pos.set(xp, 0.065, zp);
      fx = T.MathUtils.damp(fx, xp * 0.78, 7, dt);
      fz = T.MathUtils.damp(fz, zp * 0.7, 7, dt);
      x =
        beach.visible ||
        grove.visible ||
        district.land.visible ||
        atoll.visible ||
        clouds.visible
          ? fx * 0.31
          : fx;
      z =
        beach.visible ||
        grove.visible ||
        district.land.visible ||
        atoll.visible ||
        clouds.visible
          ? fz * 0.4
          : fz;
      if (night.visible) {
        pitch = 0.64;
        z = fz * 0.58;
        width = 11.3;
        height = 12.5;
      }
      if (mode === "festival") {
        x = 0;
        z = -4.35;
        pitch = 0.24;
        y = 2.3;
        width = 7;
        height = 9;
      }
      hero.root.rotation.y = speed ? Math.atan2(dx, dz) : 0.12;
      if (pet) {
        pet.scale.setScalar(0.43 + 0.012 * (level(data) - 1));
        pet.position.x = T.MathUtils.damp(pet.position.x, xp - 0.9, 5, dt);
        pet.position.z = T.MathUtils.damp(pet.position.z, zp + 0.5, 5, dt);
        pet.position.y = 0.051 + Math.abs(Math.sin(t * 10)) * 0.2 * speed;
      }
    } else if (mode === "sail") {
      pitch = 0.22;
      width = 6.3;
      boat.position.set(
        Math.min(0.41, elapsed * 1.06 - 1.45),
        0.12 * Math.sin(t * 4),
        0,
      );
      boat.rotation.z = 0.055 * Math.sin(t * 4);
      pos.set(boat.position.x + 0.52, 0.65 + boat.position.y, 0);
      y = 1.6;
      hero.root.rotation.y = 0.5;
      surface.scale.z = 74;
      surface.position.z = 24;
      water.scale.z = 0.68;
      water.position.x = -elapsed * 3;
      coast.position.x = 1.6 - elapsed * 0.86;
    } else if (room.visible) {
      width = 7.6;
      height = 6.5;
      if (mode === "edit") {
        pitch = 0.94;
        height = 9;
        z = 1.76;
      }
      y = 0.35;
      pos.set(mode === "room" ? 0 : -1.24, 0.05, 1.16);
      hero.root.rotation.y = 0.29;
      egg.visible =
        mode === "nest" && (!data.pet || (action === "hatch" && age < 0.5));
      egg.position.set(1.18, 0.02, 0.62);
      egg.rotation.z = 0.11 * Math.sin(t * 3);
      egg.scale.setScalar(
        action === "hatch" ? Math.max(0.001, 1 - age * 2) : 1,
      );
      if (pet) {
        pet.scale.setScalar(
          (mode === "room" ? 0.41 : 0.78) *
            (action === "hatch" ? Math.min(1, age * 1.95) : 1),
        );
        pet.position.set(
          1.1,
          0.046 +
            (action && age < 1.5 ? 0.54 * Math.abs(Math.sin(age * 6)) : 0),
          1.1,
        );
      }
    } else if (race.visible) {
      pitch = 0.82;
      z = 0;
      y = 0;
      width = 7.1;
      height = 8.8;
      const carX = answer < 0 ? 0 : (answer - 1) * 2;
      car.position.x = T.MathUtils.damp(car.position.x, carX, 7, dt);
      car.rotation.y = (car.position.x - carX) * 0.17;
      const heightNow = Math.max(height, (width * innerHeight) / innerWidth);
      car.position.z =
        ((0.24 - (answer < 0 ? 0 : 0.345 * Math.min(1, age / 0.86))) *
          heightNow) /
        Math.sin(pitch);
      distance += dt * (answer < 0 ? 1.6 : 9);
      lines.position.z = distance % 2;
      flags.position.z = distance % 4;
    } else {
      surface.scale.z = 110;
      surface.position.z = 0;
      water.scale.z = 1;
      water.position.x = 0.4 * Math.sin(t);
      pitch = 0.58;
      width = 7.5;
      height = 10.5;
      y = 0.65;
      const span = Math.max(height, (width * innerHeight) / innerWidth);
      boat.position.set(
        T.MathUtils.damp(
          boat.position.x,
          steer * 1.62,
          6 + data.tackle.boat * 5,
          dt,
        ),
        0.07 * Math.sin(t * 3),
        -0.16 * span,
      );
      boat.rotation.z = 0.038 * Math.sin(t * 3);
      pos.set(boat.position.x + 0.29, boat.position.y + 0.55, boat.position.z);
      hero.root.rotation.y = 0.27;
      if (pet) {
        pet.position.set(
          boat.position.x - 0.25,
          boat.position.y + 0.51,
          boat.position.z + 0.31,
        );
        pet.scale.setScalar(0.26);
      }
    }
    hero.body.position.y =
      0.027 * Math.sin(t * 3) + speed * 0.082 * Math.abs(Math.sin(t * 13));
    hero.legs.forEach((l, i) => {
      l.rotation.x = (i ? 1 : -1) * speed * 0.72 * Math.sin(t * 13);
      hero.arms[i].rotation.x = -l.rotation.x;
    });
    ball.visible = mode === "nest" && action === "play" && age < 2;
    apple.visible = mode === "nest" && action === "feed" && age < 1.5;
    ball.position.set(
      1.23 * Math.sin(age * 5),
      0.075 + Math.abs(Math.cos(age * 5)) * 0.62,
      1.88,
    );
    apple.position.set(
      Math.min(0.97, age * 1.7 - 1),
      0.99 + 0.46 * Math.sin(age * 2),
      1.63,
    );
    if (district.land.visible) {
      district.ranch.frame(t, pos, hero.root.rotation.y, sun);
      if (mode === "ride29") pos.y += 0.42;
      if (mode === "garden29") {
        pos.set(-1.54, 0.08, 2.46);
        hero.root.rotation.y = 0.6;
        x = 0;
        z = 2.38;
        y = 0.42;
        width = 6.5;
      }
      if (mode === "move29") {
        x = z = y = 0;
        pitch = 1.45;
        width = 11;
        height = 15;
      }
    }
    if (district.sea.visible) {
      x = y = z = pitch = 0;
      width = 7.4;
      height = 9;
      district.tick(t);
    }
    const h = Math.max(height, (width * innerHeight) / innerWidth),
      w = (h * innerWidth) / innerHeight;
    Object.assign(camera, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    });
    camera.position.set(x, y + 26 * Math.sin(pitch), z + 26 * Math.cos(pitch));
    camera.lookAt(x, y, z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const anchor = (el, v) => {
      if (!el) return;
      v.project(camera);
      el.style.left = (v.x + 1) * 50 + "%";
      el.style.top = (1 - v.y) * 50 + "%";
    };
    if (mode === "edit")
      for (const el of document.querySelectorAll("[data-handle]"))
        anchor(
          el,
          furniture[el.dataset.handle].position
            .clone()
            .add(new T.Vector3(0, 0.64, 0)),
        );
    if (
      mode === "island" ||
      mode === "lentera" ||
      mode === "mutiara" ||
      mode === "mekar" ||
      mode === "karang" ||
      mode === "awan"
    ) {
      for (const [id, [sx, sz]] of Object.entries(activeSites)) {
        const el = document.querySelector('[data-pin="' + id + '"]');
        if (!el) continue;
        anchor(
          el,
          beach.visible ||
            grove.visible ||
            district.land.visible ||
            atoll.visible ||
            clouds.visible
            ? new T.Vector3(sx || 2.29, 0, sz + (sx ? 1.15 : 0.3))
            : night.visible
              ? sx === 0
                ? new T.Vector3(2.52, 1.3, sz)
                : new T.Vector3(sx, 0, sz + 2.45)
              : new T.Vector3(sx, 1.24, sz),
        );
        const px = (parseFloat(el.style.left) * innerWidth) / 100,
          py = (parseFloat(el.style.top) * innerHeight) / 100;
        const near = Math.hypot(xp - sx, zp - sz) < 1.99;
        el.classList.toggle("near", near);
        if (near) {
          el.style.top =
            night.visible && data.missions.length === 3
              ? "30%"
              : innerHeight < 530
                ? "10%"
                : "15.5%";
          el.style.left = "50%";
        }
        if (
          !near &&
          py >= innerHeight * 0.125 &&
          py < innerHeight * 0.215 &&
          Math.abs(px - innerWidth / 2) < 120
        )
          el.style.top = "23%";
        if (!near)
          el.style.left = Math.max(46, Math.min(innerWidth - 46, px)) + "px";
        el.hidden =
          !near &&
          (py < innerHeight * 0.125 ||
            py > innerHeight * 0.78 ||
            px < 20 ||
            px > innerWidth - 20);
      }
    }
    hook.visible = mode === "fishing" && answer >= 0;
    float.visible = hook.visible;
    for (const o of foam) o.visible = hook.visible;
    fishes.forEach((f, i) => {
      f.visible = mode === "fishing";
      if (!f.visible) return;
      const lift =
        answer !== i || action === "bite"
          ? 0
          : action === "pull"
            ? 0.37
            : action === "reel"
              ? 0.37 + 0.63 * T.MathUtils.smoothstep(age, 0, 0.85)
              : T.MathUtils.smoothstep(age, 0.23, 1);
      f.position.set(
        (i - 1) * w * 0.28 + 0.29 * Math.sin(t * 1.32 + i),
        0.12,
        ((i === 1 ? 0.298 : 0.16) * h) / Math.sin(pitch) +
          0.32 * Math.cos(t * 2 + i),
      );
      f.rotation.y = 0.24 * Math.sin(t + i);
      f.scale.setScalar(Math.min(1.48, w / 7.3) * (1 + data.tackle.rod * 0.06));
      if ((species + i) % 5 === 3) f.scale.y *= 1.4;
      if (answer === i) {
        const end = tip.getWorldPosition(new T.Vector3());
        f.position.lerp(end, lift * 0.92);
        f.scale.multiplyScalar(1 - 0.56 * lift);
        float.position.copy(f.position);
        float.position.y += 0.42 + 0.09 * Math.sin(t * 15);
        foam.forEach((o, j) => {
          const phase = (t * 1.5 + j * 0.27) % 1;
          o.position.set(
            f.position.x + Math.sin(j * 2) * phase,
            phase * (1 - phase) * 2.5,
            f.position.z + Math.cos(j * 2) * phase,
          );
          o.scale.setScalar(0.11 * (1 - phase));
        });
        const vec = f.position
          .clone()
          .sub(end)
          .multiplyScalar(
            action === "pull" || action === "reel" ? 1 : Math.min(1, age * 5),
          );
        hook.position.copy(end).addScaledVector(vec, 0.5);
        hook.scale.y = vec.length();
        if (hook.scale.y)
          hook.quaternion.setFromUnitVectors(
            new T.Vector3(0, 1, 0),
            vec.normalize(),
          );
      }
      anchor(
        document.querySelector('[data-lane="' + i + '"]'),
        f.position
          .clone()
          .add(new T.Vector3(0, Math.max(0.73 * f.scale.x, 0.089 * h), 0.12)),
      );
    });
    if (race.visible)
      for (let i = 0; i < 3; i++)
        anchor(
          document.querySelector('[data-lane="' + i + '"]'),
          new T.Vector3((i - 1) * 2, 0.04, (-0.112 * h) / Math.sin(pitch)),
        );
    renderer.render(scene, camera);
  }
  function moveItem(id) {
    const [x, z, r] = data.layout[id];
    furniture[id].position.set(x, 0.05, z);
    furniture[id].rotation.y = r;
  }
  function dragItem(id, start, dx, dz) {
    const unit = (2 * camera.top) / innerHeight;
    data.layout[id] = [
      T.MathUtils.clamp(start[0] + dx * unit, -3, 3),
      T.MathUtils.clamp(start[1] + (dz * unit) / Math.sin(0.94), -1, 3),
      start[2],
    ];
    moveItem(id);
  }
  return {
    mark: district.mark,
    shoal,
    row,
    dragItem,
    show,
    frame,
    go,
    direction,
    pointAt,
    animate,
  };
}
