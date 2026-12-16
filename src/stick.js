// The input vector uses screen directions, including positive Z toward the player.
export function joystick(el, move) {
  const knob = el.firstElementChild;
  const keys = new Set();
  let id = null;
  const events = new AbortController();
  const options = { signal: events.signal };
  function update(x, z) {
    const len = Math.hypot(x, z);
    const sensitivity = len < 0.12 ? 0 : 1 / Math.max(1, len);
    x *= sensitivity;
    z *= sensitivity;
    knob.style.transform = "translate(" + x * 68 + "%," + z * 68 + "%)";
    move(x, z);
  }
  function drag(e) {
    if (e.pointerId !== id) return;
    const b = el.getBoundingClientRect();
    update(
      (e.clientX - b.x - b.width / 2) / (b.width * 0.34),
      (e.clientY - b.y - b.height / 2) / (b.height * 0.34),
    );
  }
  function reset() {
    id = null;
    keys.clear();
    update(0, 0);
  }
  el.addEventListener(
    "pointerdown",
    (e) => {
      if (id !== null) return;
      id = e.pointerId;
      el.setPointerCapture(id);
      drag(e);
    },
    options,
  );
  el.addEventListener("pointermove", drag, options);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    el.addEventListener(
      type,
      (e) => {
        if (e.pointerId === id) reset();
      },
      options,
    );
  const directions = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    KeyW: [0, -1],
    KeyS: [0, 1],
    KeyA: [-1, 0],
    KeyD: [1, 0],
  };
  for (const type of ["keydown", "keyup"])
    window.addEventListener(
      type,
      (e) => {
        if (!directions[e.code]) return;
        e.preventDefault();
        if (type === "keydown") keys.add(e.code);
        else keys.delete(e.code);
        let x = 0,
          z = 0;
        for (const k of keys) {
          x += directions[k][0];
          z += directions[k][1];
        }
        update(x, z);
      },
      options,
    );
  window.addEventListener("blur", reset, options);
  document.addEventListener("visibilitychange", reset, options);
  return () => {
    events.abort();
    reset();
  };
}
