import * as T from "three";
import { animal, group, shape, orb, cube, batch } from "./village.js";
export const ports = {
  pairs: [-3.55, 2, "🃏", "Kartu", "lumi"],
  orders: [3.55, 2, "🍌", "Kedai", "moka"],
  spell: [0, -2, "✨", "Eja", "nala"],
};
export function lighthouse(root) {
  const p = new T.Group(),
    cone = new T.ConeGeometry(1, 1, 10),
    cylinder = new T.CylinderGeometry(1, 1, 1, 48);
  const disc = (c, x, y, z, r, h, d = r) =>
    shape(p, cylinder, c, x, y, z, r, h, d);
  const gold = 0xffc342,
    ivory = 0xffefc0,
    red = 0xe94753;
  cube(p, 0x36469e, 0, -0.65, 0, 110, 0.5, 110);
  for (let i = 0; i < 190; i++)
    orb(
      p,
      i % 5 ? 0x728be7 : ivory,
      (((i * 37) % 97) - 48) * 0.41,
      -0.39,
      (((i * 71) % 199) - 99) * 0.18,
      0.07 + (i % 4) * 0.1,
      0.01,
      0.04,
    );
  disc(0x47cadb, 0, -0.39, 0, 9, 0.07, 7.4);
  disc(0xffad70, 0, -0.23, 0, 8.3, 0.45, 6.9);
  disc(0x399f99, 0, -0.075, 0, 7.95, 0.17, 6.4);
  for (let i = 0; i < 30; i++) {
    const x = 7 * Math.cos(i * 0.21),
      z = 5.65 * Math.sin(i * 0.21);
    orb(p, 0x156070, x, 0.22, z, 0.8, 0.46, 0.7);
    orb(p, gold, x, 0.68, z, 0.13);
    if (i % 2 && z < 4)
      for (let j = 0; j < 3; j++)
        shape(
          p,
          cone,
          [0x433380, 0x7153bb, 0xbc7bda][j],
          x,
          0.85 + j * 0.62,
          z,
          0.96 - j * 0.17,
          1.65,
          0.96 - j * 0.17,
        );
  }
  for (let j = 0; j < 6; j++)
    disc(j % 2 ? ivory : red, 0, 0.31 + j * 0.55, -4.35, 1.01 - j * 0.08, 0.56);
  disc(0x443675, 0, 3.4, -4.35, 1, 0.19);
  disc(0x696cca, 0, 3.98, -4.35, 0.59, 1);
  shape(p, cone, red, 0, 4.93, -4.35, 1.08, 1, 1.08);
  orb(p, gold, 0, 5.52, -4.35, 0.19);
  const lamps = [];
  for (const [id, [x, z]] of Object.entries(ports)) {
    for (let j = 0; j < 6; j++)
      disc(0xffbc86, (x * j) / 6, 0.026, (z * j) / 6, 0.37, 0.024, 0.29);
    disc(0x48347e, x, 0.08, z, 1.33, 0.13);
    disc(0xffdf98, x, 0.16, z, 1.22, 0.07);
    const npc = animal(
      p,
      ports[id][4][0].toUpperCase() + ports[id][4].slice(1),
    ).root;
    npc.position.set(x, 0.2, z + 0.29);
    npc.scale.setScalar(0.62);
    for (const a of [-1, 1])
      cube(p, 0x70365f, x + a, 0.98, z - 0.66, 0.13, 2, 0.13);
    for (let j = -3; j <= 3; j++)
      cube(
        p,
        j % 2 ? ivory : [red, 0x6950cb, 0xff8534][lamps.length],
        x + j * 0.36,
        2.04,
        z - 0.66,
        0.36,
        0.28,
        1.27,
      ).rotation.x = 0.18;
    lamps.push([id, orb(root, gold, x, 2.63, z - 0.64, 0.39, 0.5, 0.39)]);
  }
  batch(p, root);
  const glow = group(root, 0, 3.98, -4.35);
  orb(glow, 0xffed64, 0, 0, 0, 0.75);
  const beam = shape(glow, cone, 0xffed95, 3.7, 0, 0, 1.32, 7.4, 1.32);
  beam.rotation.z = Math.PI / 2;
  beam.material = new T.MeshBasicMaterial({
    color: 0xffef93,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  return (t, data) => {
    glow.visible = data.lit;
    glow.rotation.y = t * 1.6;
    for (const [id, o] of lamps) {
      o.visible = data.missions.includes(id);
      o.position.y = 2.64 + 0.13 * Math.sin(t * 3 + o.position.x);
    }
  };
}
