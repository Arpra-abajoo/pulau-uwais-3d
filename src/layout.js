/** Orthographic framing in metres. Keep the five-letter board in view. */
export function framing(w, h) {
  const aspect = w / h;
  const width = Math.max(6, (aspect > 1.15 ? 8.12 : 8.65) * aspect);
  const height = width / aspect;
  return { width, height, tall: Math.max(0, Math.min(1, (height - 8.65) / 3)) };
}

/** Positions are based on the original slots, even after a tile is used. */
export function choiceLayout(w, h, mode, count) {
  const { width, height, tall } = framing(w, h);
  const stacked = mode === 3 && w / h < 0.71;
  const columns = stacked ? 2 : count;
  const spacing = [1.28, 1.52, 1.18, 2.78][mode];
  const scale = Math.min(
    height * (stacked ? 0.116 : 0.163),
    (width * 0.956) / (columns * spacing),
  );
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns);
    const length = Math.min(columns, count - row * columns);
    const x = ((i % columns) - (length - 1) / 2) * spacing * scale;
    const center = stacked ? 0.765 + row * 0.133 : 0.846 - 0.042 * tall;
    return { x, center, scale };
  });
}
