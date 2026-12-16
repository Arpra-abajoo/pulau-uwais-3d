import { village } from "./village.js";
import { framing, choiceLayout } from "./layout.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";

export async function setup(pick) {
  const canvas = document.querySelector("canvas");
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-6, 6, 4, -4, 0.1, 70);
  const loader = new GLTFLoader().setDRACOLoader(
    new DRACOLoader().setWorkerLimit(2),
  );
  const models = (
    await loader.loadAsync(import.meta.env.BASE_URL + "models/pulau.glb")
  ).scene;
  let world, villageScene, islandScene, travelTap;
  const sun = new T.DirectionalLight(0xffedd2, 2.15);
  sun.position.set(-5, 9, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.026;
  scene.add(new T.HemisphereLight(0xfffaff, 0xffdcdd, 1.92), sun);
  const fill = new T.DirectionalLight(0xc9edff, 1.1);
  fill.position.set(3, 4, -4);
  scene.add(fill);
  const group = new T.Group();
  scene.add(group);
  function add(name, x, y, z, s = 1, parent = group) {
    const o = models.getObjectByName(name).clone();
    o.position.set(x, y, z);
    o.scale.setScalar(s);
    o.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    parent.add(o);
    return o;
  }
  const island = new T.Group();
  scene.add(island);
  add("pulau", 0, 0, 0, 1, island);
  const circle = new T.CircleGeometry(1, 96);
  for (const [w, h, c, opacity] of [
    [5.88, 3.98, 0xfaffff, 0.64],
    [5.67, 3.82, 0x52e7e3, 1],
    [5.37, 3.63, 0x008eb3, 0.73],
  ]) {
    const foam = new T.Mesh(
      circle,
      new T.MeshBasicMaterial({ color: c, transparent: true, opacity }),
    );
    foam.scale.set(w, h, 1);
    foam.rotation.x = -Math.PI / 2;
    foam.position.y = 0.08 - w * 0.01;
    island.add(foam);
  }
  const slotGeometry = new T.BoxGeometry(1, 1, 0.24);
  const frame = new T.MeshStandardMaterial({ color: 0x2981ae });
  const glow = new T.MeshBasicMaterial({ color: 0xffeb77 });
  const idle = new T.MeshStandardMaterial({ color: 0xd6eeff });
  let mascot,
    star,
    choices = [],
    items = [],
    pitch = 0.31,
    height,
    tall,
    turn = 0,
    target = 0;
  let redraw = () => {},
    reward = 0;
  function resize() {
    const view = framing(innerWidth, innerHeight);
    const { width } = view;
    height = view.height;
    tall = view.tall;
    island.scale.x = T.MathUtils.clamp(width / 11.8, 1, 1.25);
    pitch = 0.255 + 0.055 * tall;
    target = turn = 0;
    Object.assign(camera, {
      left: -width / 2,
      right: width / 2,
      top: height / 2,
      bottom: -height / 2,
    });
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
    redraw();
  }
  resize();
  window.addEventListener("resize", resize);
  function render(state) {
    redraw = () => render(state);
    group.clear();
    choices = [];
    items = [];
    mascot = star = null;
    if (!state) {
      mascot = add("uwi", 0, 0.88, -0.32, 1.01 + 0.15 * tall);
      ["A", "B", "C"].forEach((l, i) => {
        const tile = add(
          "tile_" + l,
          (i - 1) * (1.06 + 0.19 * tall),
          0.889 - Math.abs(i - 1) * 0.075,
          1.93,
          0.99 + 0.18 * tall,
        );
        tile.rotation.y = (1 - i) * 0.17;
        tile.rotation.z = (1 - i) * 0.085;
      });
      return;
    }
    if (state.done) {
      star = add("hadiah", 0, 1.18, 0, 1.6);
      return;
    }
    const { mode, word, pool, board } = state;
    if (!state.won && mode === 0) {
      mascot = add("uwi", -1.35, 0.89, -0.58, 0.89 + 0.14 * tall);
      const o = add("tile_" + word, 1.04, 1.72, -0.58, 1.65 + 0.31 * tall);
      items.push(o);
    } else if (!state.won) {
      const obj = add(
        word,
        mode === 3 ? 0.98 : 0,
        1.42,
        -0.83,
        (word === "topi" ? 1.55 : 1.19) * (1 + 0.14 * tall),
      );
      items.push(obj);
      if (mode === 3)
        mascot = add("uwi", -1.31, 0.88, -0.87, 0.89 + 0.1 * tall);
    }
    let x = 0;
    const sizes = board.map((l) =>
      l
        ? Math.max(1, 0.42 * l.length + 0.42)
        : mode === 1
          ? 1.26
          : mode === 3
            ? 2.52
            : 1,
    );
    x = -sizes.reduce((a, b) => a + b + 0.1, 0) / 2;
    board.forEach((l, i) => {
      const w = sizes[i],
        cx = x + w / 2 + 0.05;
      if (l) add("tile_" + l, cx, 0.9, 1.64);
      else {
        const slot = new T.Mesh(
          slotGeometry,
          i === board.indexOf(null) ? glow : idle,
        );
        slot.scale.x = w;
        slot.position.set(cx, 1.41, 1.64);
        group.add(slot);
        const rim = new T.Mesh(slotGeometry, frame);
        rim.scale.set(w + 0.08, 1.09, 1);
        rim.position.set(cx, 1.41, 1.59);
        group.add(rim);
      }
      x += w + 0.1;
    });
    const layout = choiceLayout(innerWidth, innerHeight, mode, pool.length);
    pool.forEach((l, i) => {
      if (!l) return;
      const { x, center, scale } = layout[i];
      const y =
        1.52 +
        ((0.5 - center) * height + 4 * Math.sin(pitch)) / Math.cos(pitch) -
        0.51 * scale;
      const tile = add("tile_" + l, x, y, 4, scale);
      tile.rotation.x = -pitch;
      tile.userData = { i, y };
      choices.push(tile);
    });
    group.updateMatrixWorld(true);
    if (state.won) star = add("hadiah", 0, 2.27, 1.95, 0.95);
  }
  const ray = new T.Raycaster();
  function hit(e) {
    const p = new T.Vector2(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (2 * e.clientY) / innerHeight,
    );
    ray.setFromCamera(p, camera);
    let o = ray.intersectObjects(choices, true)[0]?.object;
    while (o && o.parent !== group) o = o.parent;
    return o;
  }
  canvas.onpointermove = (e) => {
    if (travelTap) return;
    target =
      e.pointerType === "touch" ? 0 : (e.clientX / innerWidth - 0.5) * 0.06;
    canvas.style.cursor = hit(e) ? "pointer" : "default";
  };
  canvas.onpointerleave = () => (target = 0);
  canvas.onclick = (e) => {
    if (travelTap) return travelTap(e);
    const t = hit(e);
    if (t) pick(t.userData.i);
  };
  const timer = new T.Timer();
  timer.connect(document);
  renderer.setAnimationLoop((ms) => {
    timer.update(ms);
    if (travelTap)
      return world.frame(renderer, Math.min(0.09, timer.getDelta()));
    const t = timer.getElapsed();
    turn = T.MathUtils.damp(turn, target, 4, Math.min(0.05, timer.getDelta()));
    camera.position.set(
      25 * Math.sin(turn),
      1.52 + 25 * Math.sin(pitch),
      25 * Math.cos(pitch) * Math.cos(turn),
    );
    camera.lookAt(0, 1.52, 0);
    if (mascot) mascot.rotation.y = 0.13 * Math.sin(t * 1.55);
    items.forEach((m) => (m.rotation.y = 0.34 * Math.sin(t * 1.4)));
    glow.color.setHSL(0.133, 0.99, 0.58 + 0.08 * Math.sin(t * 5));
    choices.forEach((o) => {
      const d = (ms - o.userData.bump) / 420;
      o.position.y =
        o.userData.y + (d >= 0 && d < 1 ? 0.29 * Math.sin(d * Math.PI) : 0);
      o.rotation.y = 0.115 * Math.sin(t * 1.65 + o.userData.i);
    });
    if (star) {
      const d = Math.max(0, (ms - reward) / 1200);
      star.rotation.y = d < 1 ? d * 2 * Math.PI : 0.42 * Math.sin(t * 2);
      star.position.y =
        (star.scale.x > 1 ? 1.18 : 2.27) +
        0.47 * Math.abs(Math.sin(d * Math.PI));
    }
    renderer.render(scene, camera);
  });
  return {
    enter(tap) {
      villageScene ??= village(models);
      world = villageScene;
      travelTap = tap;
      return world;
    },
    explore(build, tap) {
      islandScene ??= build(models);
      world = islandScene;
      travelTap = tap;
      return world;
    },
    leave() {
      travelTap = null;
    },
    render,
    bump(i) {
      const tile = choices.find((o) => o.userData.i === i);
      if (tile) tile.userData.bump = performance.now();
    },
    win() {
      reward = performance.now();
    },
  };
}
