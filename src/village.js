import { pets } from "./koleksi.js";
import * as T from "three";
import { stops } from "./episode.js";

const mint = 0x069c94,
  cream = 0xfff1ce,
  ink = 0x38253c,
  pink = 0xff8885,
  orange = 0xff7925,
  honey = 0xffbc23,
  brown = 0x95412c;
const ball = new T.SphereGeometry(1, 16, 12),
  box = new T.BoxGeometry(),
  cone = new T.ConeGeometry(1, 1, 20);
const palette = new Map();
function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
function shape(parent, geo, color, x, y, z, w, h = w, d = w) {
  if (!palette.has(color))
    palette.set(color, new T.MeshStandardMaterial({ color, roughness: 0.84 }));
  const m = new T.Mesh(geo, palette.get(color));
  parent.add(m);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  return m;
}
const orb = (p, c, ...args) => shape(p, ball, c, ...args);
const cube = (p, c, ...args) => shape(p, box, c, ...args);

function animal(scene, name) {
  const fox = name === "Uwi",
    bunny = name === "Mimi",
    turtle = name === "Toto";
  const fur =
    { Lumi: 0xf6ab63, Moka: 0xb36b48, Nala: 0x90a5cc }[name] ??
    (fox ? orange : bunny ? 0xfff8ee : turtle ? 0x85d13f : honey);
  const root = group(scene),
    body = group(root),
    head = group(body, 0, 1.6, 0),
    legs = [],
    arms = [];
  const scale = fox ? 1 : 0.85;
  root.scale.setScalar(scale);
  orb(root, 0xbf964b, 0, 0.015, 0, 0.81, 0.018, 0.43);
  orb(body, fur, 0, 0.82, 0, 0.53, 0.6, 0.43);
  orb(body, cream, 0, 0.73, 0.275, 0.395, 0.44, 0.2);
  orb(
    body,
    fox ? mint : bunny ? pink : turtle ? 0x2d9a6f : 0x339ce5,
    0,
    1.11,
    0,
    0.57,
    0.16,
    0.52,
  );
  if (fox) {
    const tail = group(body, -0.31, 0.54, -0.21);
    tail.rotation.z = 0.98;
    orb(tail, orange, 0, 0.45, 0, 0.29, 0.65, 0.24);
    orb(tail, cream, 0, 0.99, 0, 0.22, 0.32, 0.18);
  }
  if (turtle) orb(body, 0x1e9b64, 0, 0.84, -0.26, 0.68, 0.59, 0.44);
  orb(head, fur, 0, 0.14, 0, 0.86, 0.69, 0.65);
  for (const a of [-1, 1]) {
    const leg = group(root, a * 0.275, 0.52, 0);
    legs.push(leg);
    orb(leg, fur, 0, -0.15, 0, 0.17, 0.27, 0.16);
    orb(leg, fox ? brown : fur, 0, -0.345, 0.06, 0.21, 0.17, 0.26);
    const arm = group(body, a * 0.49, 1, 0);
    arms.push(arm);
    orb(arm, fur, a * 0.08, -0.17, 0, 0.155, 0.31, 0.16);
    orb(arm, fox ? brown : fur, a * 0.1, -0.4, 0, 0.145);
    if (name === "Moka" || name === "Nala") {
      const r = name === "Moka" ? 0.3 : 0.43;
      orb(head, fur, a * 0.68, 0.56, -0.07, r);
      orb(head, pink, a * 0.68, 0.56, 0.05, r * 0.7);
    } else if (fox || name === "Lumi") {
      const ear = group(head, a * 0.56, 0.61, 0);
      ear.rotation.z = -a * 0.26;
      shape(ear, cone, fur, 0, 0.11, 0, 0.37, 0.86, 0.27);
      shape(ear, cone, pink, 0, 0.14, 0.1, 0.235, 0.59, 0.21);
      orb(head, cream, a * 0.3, -0.053, 0.44, 0.47, 0.29, 0.24).rotation.z =
        a * 0.22;
    } else if (bunny) {
      const ear = group(head, a * 0.34, 0.8, 0);
      ear.rotation.z = -a * 0.19;
      orb(ear, fur, 0, 0, 0, 0.23, 0.53, 0.21);
      orb(ear, pink, 0, 0, 0.143, 0.136, 0.391, 0.09);
    }
    orb(head, ink, a * 0.32, 0.21, 0.606, 0.082, 0.116, 0.063);
    orb(head, 0xffffff, a * 0.34, 0.257, 0.659, 0.028);
    orb(head, pink, a * 0.504, 0.034, 0.605, 0.098, 0.052, 0.037);
  }
  orb(
    head,
    fox || name === "Moka" || name === "Nala"
      ? ink
      : bunny
        ? pink
        : turtle
          ? 0x52952b
          : orange,
    0,
    0.053,
    0.665,
    0.105,
    0.066,
    0.072,
  );
  orb(head, ink, 0, -0.084, 0.66, 0.085, 0.082, 0.046);
  orb(head, 0xf5636f, 0, -0.118, 0.692, 0.055, 0.036, 0.025);
  return { root, body, head, arms, legs };
}

// Group stationary scenery by shape to keep the draw count low on phones.
function batch(source, dest) {
  source.updateMatrixWorld(true);
  const groups = new Map();
  source.traverse((m) => {
    if (!m.isMesh) return;
    // Each stretch of road can be culled independently.
    const key =
      m.geometry.id + ":" + Math.floor(m.matrixWorld.elements[12] / 8);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m);
  });
  groups.forEach((list) => {
    const geometry = list[0].geometry;
    const mesh = new T.InstancedMesh(
      geometry,
      new T.MeshStandardMaterial(),
      list.length,
    );
    list.forEach((o, i) => {
      mesh.setMatrixAt(i, o.matrixWorld);
      mesh.setColorAt(i, o.material.color);
    });
    dest.add(mesh);
  });
}
function landscape(scene) {
  const details = new T.Group();
  let seed = 81;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [start, end] of [
    [-16, 11],
    [16, 56],
  ]) {
    const center = (start + end) / 2;
    cube(details, 0x81cd54, center, -0.49, 0, end - start, 0.95, 15);
    cube(details, 0xffcd75, center, -1.16, 0, end - start, 1.12, 15.12);
    cube(details, 0xffd285, center, -0.025, 0, end - start, 0.048, 2.6);
    for (let i = start; i < end; i++) {
      for (const side of [-1, 1]) {
        const z = side * (1.8 + random() * 1.7);
        orb(details, 0x53b74d, i, 0.047, z, 0.59, 0.19, 0.42);
        for (let k = 0; k < 3; k++)
          orb(
            details,
            [honey, 0xff687c, cream][k],
            i + random() * 0.58 - 0.25,
            0.247,
            z + random() * 0.12,
            0.09,
          );
      }
      orb(
        details,
        0xf2bc69,
        i + random(),
        0.004,
        random() * 2 - 1,
        0.108,
        0.006,
        0.069,
      );
    }
    for (let x = start + 1; x < end; x += 2.7 + random()) {
      const z = -3.9 - random() * 1.3;
      if (stops.some((s) => Math.abs(x - s.x) < 1.6)) continue;
      cube(details, 0x9e5e35, x, 1, z, 0.31, 2, 0.31);
      for (let j = -1; j <= 1; j++) {
        orb(
          details,
          [0x39ba67, 0x8bd542, 0x26af7d][j + 1],
          x + j * 0.59,
          2.22 - Math.abs(j) * 0.49,
          z,
          0.94,
          1.09,
          0.99,
        );
        orb(
          details,
          0xff5235,
          x + j * 0.63,
          2 + random() * 0.44,
          z + 0.86,
          0.152,
        );
      }
    }
  }
  for (let i = -15; i < 58; i += 3) {
    orb(details, 0x4ec6b4, i, -1.22, -10, 4, 2.8 + random() * 2.3, 2);
    for (let k = 0; k < 3; k++)
      orb(
        details,
        0x27a984,
        i + k,
        -0.19,
        -6,
        0.94,
        0.97 + random() * 0.4,
        0.8,
      );
    if (i % 9 === 0)
      for (let j = -1; j <= 1; j++)
        orb(
          details,
          0xffffff,
          i + j * 0.77,
          4.1,
          -9,
          0.99,
          j ? 0.41 : 0.86,
          0.57,
        );
  }
  for (const x of [-4, 5, 25, 35, 43]) {
    const house = group(details, x, 0, -3.45);
    cube(house, cream, 0, 0.94, 0, 2.68, 1.88, 1.8);
    shape(
      house,
      new T.ConeGeometry(2.38, 1.62, 4),
      x === 25 ? mint : 0xf46548,
      0,
      2.64,
      0,
      1,
    ).rotation.y = Math.PI / 4;
    cube(house, brown, 0, 0.67, 0.94, 0.69, 1.34, 0.1);
    orb(house, honey, 0.22, 0.69, 1.02, 0.057);
    for (const a of [-1, 1]) {
      cube(house, 0x31b6d3, a * 0.87, 1, 1, 0.53, 0.65, 0.09);
      cube(house, cream, a * 0.87, 1, 1.06, 0.04, 0.65, 0.04);
      cube(house, cream, a * 0.87, 1, 1.06, 0.53, 0.04, 0.04);
    }
  }
  cube(details, 0x22cce5, 13.5, -0.45, 0, 5.2, 0.41, 17);
  for (let i = 0; i < 45; i++)
    orb(
      details,
      0x8ff6ff,
      11 + random() * 5,
      -0.24,
      random() * 14 - 7,
      0.23,
      0.02,
      0.057,
    );
  // Two real paths meet again at the hill.
  for (let j = 0; j <= 20; j++)
    for (const a of [-1, 1]) {
      const x = 16 + j * 0.25,
        z = Math.sin((j * Math.PI) / 20) * a * 1.6;
      orb(details, 0xffd285, x, 0.008, z, 0.65, 0.012, 0.63);
      if (j % 3 === 0)
        orb(details, a === 1 ? pink : honey, x, 0.14, z + 0.76 * a, 0.127);
    }
  batch(details, scene);
}

export function village(models) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6, 6, 4, -4, 0.1, 75);
  const light = new T.DirectionalLight(0xffefd3, 2.07);
  light.position.set(-4, 8, 5);
  scene.add(light, new T.HemisphereLight(0xfff8fa, 0xffe5d2, 1.96));
  landscape(scene);
  function model(name, parent, x, y, z, s) {
    const o = models.getObjectByName(name).clone();
    parent.add(o);
    o.position.set(x, y, z);
    o.scale.setScalar(s);
    return o;
  }
  const hero = animal(scene, "Uwi");
  const hat = model("topi", hero.head, 0, 0.53, 0.05, 0.93);
  const badge = group(hat, 0, 1.065, 0.671);
  for (let i = 0; i < 5; i++)
    orb(
      badge,
      cream,
      0.134 * Math.sin(i * 1.257),
      0.134 * Math.cos(i * 1.257),
      0,
      0.093,
    );
  orb(badge, honey, 0, 0, 0.052, 0.083);
  const wings = group(hat, 0, 1.065, 0.671);
  for (const a of [-1, 1])
    orb(wings, 0x76edff, 0.11 * a, 0, 0, 0.108, 0.182, 0.056).rotation.z =
      -0.6 * a;
  orb(wings, ink, 0, 0, 0.05, 0.04, 0.154, 0.045);
  const people = stops.map((s) => {
    const a = animal(scene, s.npc);
    a.root.position.x = s.x + 1.29;
    a.root.rotation.y = -0.32;
    return a;
  });
  const props = stops.map((s) => {
    const o = model(s.item, scene, s.x, 1, 0.4, 0.57);
    o.traverse((m) => {
      if (m.isMesh) m.userData.real = m.material;
    });
    return o;
  });
  const grey = new T.MeshStandardMaterial({ color: 0xe3e1cc });
  const bridge = Array.from({ length: 9 }, (_, i) => {
    const block = model("bata", scene, 11.27 + i * 0.557, -0.31, 0, 0.37);
    block.rotation.y = Math.PI / 2;
    block.scale.set(1.6, 0.47, 0.7);
    return block;
  });
  const basket = group(hero.body, 0.49, 0.46, 0.3);
  shape(
    basket,
    new T.CylinderGeometry(0.34, 0.24, 0.31, 16),
    0xb76a2a,
    0,
    0,
    0,
    1,
  );
  shape(
    basket,
    new T.TorusGeometry(0.29, 0.031, 8, 24),
    0xffc455,
    0,
    0.14,
    0,
    1,
  );
  const fruit = model("apel", basket, 0, 0.09, 0, 0.26);
  const tableFruit = model("apel", scene, 39, 0.86, 0.42, 0.39);
  const picnic = group(scene, 39, 0, 0.25);
  for (let i = -3; i <= 3; i++)
    for (let j = -1; j <= 1; j++)
      cube(
        picnic,
        (i + j) % 2 ? cream : 0xff6761,
        i * 0.61,
        0.023,
        j * 0.62,
        0.61,
        0.02,
        0.62,
      );
  const friends = group(scene, 39, 0, -3.5);
  for (const a of [-1, 1]) {
    const guest = animal(friends, a === 1 ? "Mimi" : "Pipi");
    guest.root.position.x = a * 0.55 + 0.12;
    guest.root.scale.setScalar(0.61);
  }
  const butterfly = group(scene);
  const petals = [-1, 1].map((side) => {
    const pivot = group(butterfly);
    orb(pivot, 0x5879ff, side * 0.155, 0, 0, 0.153, 0.195, 0.06);
    orb(pivot, 0xff98c9, side * 0.114, -0.163, 0, 0.11, 0.102, 0.06);
    return pivot;
  });
  orb(butterfly, ink, 0, 0, 0, 0.032, 0.21, 0.036);
  let elapsed = 0,
    arrival = null,
    goal = 0,
    focus = 0,
    step = 0,
    path = null,
    wear = null,
    rolling = -10,
    changed = -10;
  let dx = 0,
    dz = 0,
    lateral = 0,
    buddy;
  const companions = {};
  function companion(id) {
    if (buddy) buddy.visible = false;
    if (!id) return;
    companions[id] ??= animal(scene, pets[id][2]).root;
    buddy = companions[id];
    buddy.scale.setScalar(0.4);
    buddy.visible = true;
  }
  function direction(x, z) {
    dx = x;
    dz = z;
  }
  const X = () => hero.root.position.x;
  function walk(x, callback) {
    lateral = 0;
    goal = x;
    arrival = callback;
  }
  function sync(progress, equipped, animate = false) {
    step = progress.step;
    path = progress.path;
    wear = equipped;
    changed = animate ? elapsed : -10;
    props[3].position.set(stops[3].x, 1, 0.4);
    props[3].rotation.z = 0;
    props.forEach((o, i) =>
      o.traverse((m) => {
        if (m.isMesh) m.material = i < step ? m.userData.real : grey;
      }),
    );
  }
  function jump(x) {
    lateral = 0;
    hero.root.position.x = goal = x;
    focus = x + 1.21;
    arrival = null;
    rolling = -10;
  }
  function roll() {
    rolling = elapsed;
  }
  function frame(renderer, delta) {
    elapsed += delta;
    const t = elapsed,
      dt = t - changed;
    if (dx || dz) {
      goal = T.MathUtils.clamp(
        X() + dx * delta * 4.25,
        -5,
        step === 2 && !path ? 10.7 : stops[Math.min(step, 4)].x - 1.21,
      );
      lateral = T.MathUtils.clamp(lateral + dz * delta * 3.2, -1, 1);
    }
    const distance = goal - X(),
      moving = Math.abs(distance) > 0.005 || dz !== 0;
    const a = hero.root;
    if (moving) {
      const speed = Math.min(Math.abs(distance), delta * 4.25);
      a.position.x += Math.sign(distance) * speed;
    } else if (arrival) {
      const cb = arrival;
      arrival = null;
      cb();
    }
    const x = X();
    const fork = x > 16 && x < 21 ? Math.sin(((x - 16) * Math.PI) / 5) : 0;
    butterfly.visible = path === "kupu" && step >= 2;
    butterfly.position.set(x + 1.05, 2.87 + 0.17 * Math.sin(t * 4), 0.1);
    petals.forEach(
      (wing, i) => (wing.rotation.y = (i ? 1 : -1) * Math.sin(t * 12)),
    );
    a.position.z = lateral + fork * (path === "bunga" ? 1.6 : -1.6);
    a.rotation.y = T.MathUtils.damp(
      a.rotation.y,
      dx || dz
        ? Math.atan2(dx, dz)
        : moving
          ? Math.sign(distance) * 1.42
          : 0.28,
      11,
      delta,
    );
    if (buddy)
      buddy.position.set(
        x - 1,
        0.06 + (moving ? 0.16 * Math.abs(Math.sin(t * 9)) : 0),
        a.position.z + 0.45,
      );
    const stride = moving ? Math.sin(t * 14) : 0;
    hero.body.position.y = moving
      ? 0.075 * Math.abs(stride)
      : 0.023 * Math.sin(t * 3);
    hero.head.rotation.z = 0.05 * Math.sin(t * 2);
    hero.legs.forEach((l, i) => {
      const swing = (i ? 1 : -1) * stride;
      l.rotation.x = 0.75 * swing;
      hero.arms[i].rotation.x = -0.77 * swing;
    });
    hat.visible = !!wear;
    badge.visible = wear === "bunga";
    wings.visible = !badge.visible;
    hat.position.y = 0.145 + (step === 3 ? Math.max(0, 1 - dt) * 1.4 : 0);
    people.forEach((npc, i) => {
      npc.body.position.y = 0.034 * Math.sin(t * 3 + i);
      npc.arms[1].rotation.z = 1.94 + 0.35 * Math.sin(t * 5 + i);
    });
    bridge.forEach((m, i) => {
      m.visible = step >= 2;
      m.position.y = -0.31 - Math.max(0, 1 + i * 0.095 - dt * 1.65) * 1.4;
    });
    picnic.visible = tableFruit.visible = friends.visible = step === 5;
    basket.visible = step > 0 && step < 5;
    fruit.visible = step !== 1 || dt > 0.75;
    props.forEach((p, i) => {
      p.visible = i === step;
      p.position.y = 1.05 + 0.079 * Math.sin(t * 2);
      p.rotation.y = 0.32 * Math.sin(t * 1.8);
    });
    if (step === 1 && dt < 0.75) {
      const f = dt / 0.75;
      props[0].visible = true;
      props[0].position.set(
        -0.68 * f,
        1.09 + Math.sin(f * Math.PI) * 0.89 - 0.51 * f,
        0.49,
      );
    } else props[0].position.x = 0;
    if (step === 5) {
      props[4].visible = true;
      props[4].position.y = 0.05;
      props[4].rotation.y = 0;
    }
    if (step >= 4) {
      const p = props[3],
        d = t - rolling;
      p.visible = true;
      p.position.set(
        (step === 5 ? 39 : 30) +
          (d < 1.5 ? -1.08 * Math.cos((d * Math.PI) / 0.75) : 0),
        0.055 + (d < 1.5 ? 0.15 * Math.abs(Math.sin(d * 9)) : 0),
        step === 5 ? 1.92 : 1.06,
      );
      p.rotation.z = d < 1.5 ? Math.cos((d * Math.PI) / 0.75) * 2 : 0;
    }
    const h = Math.max(6.4, (6.28 * innerHeight) / innerWidth),
      w = (h * innerWidth) / innerHeight;
    focus = T.MathUtils.damp(focus, x + 1.21, 8, delta);
    const cy = h * 0.091;
    Object.assign(camera, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    });
    camera.position.set(focus, cy + 6, 22);
    camera.lookAt(focus, cy, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function tap(event) {
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (event.clientX / innerWidth) * 2 - 1,
        1 - (event.clientY / innerHeight) * 2,
      ),
      camera,
    );
    const hit = ray.intersectObjects(
      [...people.map((p) => p.root), ...props.filter((p) => p.visible)],
      true,
    )[0];
    let o = hit?.object;
    while (o && o.parent !== scene) o = o.parent;
    const index = people.findIndex((v) => v.root === o);
    return {
      npc: index,
      item: props.indexOf(o),
      x: focus + (event.clientX / innerWidth - 0.5) * camera.right * 2,
    };
  }
  return { frame, walk, jump, roll, sync, tap, companion, direction };
}

export { group, shape, orb, cube, animal, batch };
