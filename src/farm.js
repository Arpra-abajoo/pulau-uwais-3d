import { group, cube, orb } from "./village.js";
export function farm(land) {
  const tractor = group(land),
    orchard = group(land, 0, 0, 2.65),
    tree = group(orchard),
    fruit = group(tree),
    wind = group(land);
  cube(orchard, 0x915629, 0, 0.06, 0, 1.88, 0.15, 1.8);
  cube(tree, 0x894225, 0, 0.55, 0, 0.27, 1.1, 0.27);
  orb(tree, 0x3abe47, 0, 1.34, 0, 0.97, 0.9, 0.93);
  for (let i = 0; i < 9; i++)
    orb(
      fruit,
      0xff3e34,
      Math.sin(i * 2.4) * 0.79,
      1.4 + 0.4 * Math.cos(i),
      Math.cos(i * 2.4) * 0.79,
      0.18,
    );
  cube(tractor, 0xe94e29, 0, 0.45, 0.36, 1.2, 0.64, 1.44);
  cube(tractor, 0xfac842, 0, 1.62, 0, 1.4, 0.15, 1.17);
  cube(tractor, 0xffb01e, 0, 0.39, 1.28, 1.85, 0.48, 0.17);
  for (const x of [-0.68, 0.68]) {
    cube(tractor, 0x34405b, x, 1, -0.43, 0.085, 1.18, 0.09);
    for (const z of [-0.35, 0.8]) {
      orb(tractor, 0x203455, x, 0.32, z, 0.22, 0.41, 0.41);
      orb(tractor, 0xffce32, x * 1.24, 0.32, z, 0.09, 0.22, 0.22);
    }
  }
  for (let j = 0; j < 4; j++) {
    const blade = group(wind);
    blade.rotation.z = (j * Math.PI) / 2;
    cube(blade, 0xfffae1, 0, 0.55, 0, 0.23, 1, 0.15);
  }
  orb(wind, 0xff9027, 0, 0, 0.14, 0.24);
  const rain = group(land);
  for (let j = 0; j < 55; j++)
    cube(
      rain,
      0x9feaff,
      6 * Math.sin(j * 7),
      j % 6,
      5 * Math.cos(j * 13),
      0.035,
      0.32,
      0.035,
    );
  return {
    show(d, mode, lots) {
      const v = d.village;
      tree.visible = v.crop > 0;
      tree.scale.setScalar([0, 0.32, 0.64, 1][v.crop]);
      fruit.visible = v.crop === 3;
      wind.visible = v.extra[1] === 2;
      wind.parent?.remove(wind);
      lots[4][0].parent.add(wind);
      wind.position.set(0, 1.68, 1.2);
      tractor.visible = mode === "ride29";
    },
    frame(t, pos, angle, sun) {
      wind.rotation.z = t * 1.55;
      tractor.position.copy(pos);
      tractor.rotation.y = angle;
      const phase = Math.floor(t / 30) % 3;
      rain.visible = phase === 1;
      if (rain.visible)
        rain.children.forEach(
          (o, i) => (o.position.y = (i + 6 - ((t * 5) % 6)) % 6),
        );
      sun.intensity = phase === 2 ? 0.42 : phase === 1 ? 1.18 : 2;
      sun.color.setHex([0xffefd7, 0xcceaff, 0x7787ff][phase]);
      const el = document.querySelector("#sky29");
      if (el) el.textContent = ["☀️", "🌧️", "🌙"][phase];
    },
  };
}
