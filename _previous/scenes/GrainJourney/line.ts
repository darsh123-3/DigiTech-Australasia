/** The live line: height above (-) or below (+) the ground, as a fraction of stage height. u is 0 to 1 across a stage. */
export function lineAt(stage: number, u: number): number {
  const edge = Math.min(1, Math.min(u, 1 - u) / 0.07); // every stage meets the next at zero
  if (stage <= 1) return (Math.sin(u * 11 + stage * 2) * 0.0045 + Math.sin(u * 27 + stage) * 0.0022) * edge;
  if (stage === 2) {
    // Soil becomes signal: lifts off, runs as a waveform, comes back down.
    const on = smooth(u, 0.03, 0.12) * (1 - smooth(u, 0.4, 0.5));
    const t = u * 62;
    return -on * (0.075 + 0.046 * Math.sin(t) * (0.55 + 0.45 * Math.sin(u * 21)) + 0.012 * Math.sin(t * 2.6));
  }
  if (stage === 3) return Math.sin(u * 14) * 0.003 * edge;
  return 0;
}
export const smooth = (v: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function linePath(stage: number, w: number, h: number, ground: number, from = 0, to = 1) {
  const n = stage >= 4 ? 1 : stage === 2 ? 260 : 80;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const u = from + ((to - from) * i) / n;
    d += `${i ? "L" : "M"}${(u * w).toFixed(1)} ${(ground + lineAt(stage, u) * h).toFixed(1)}`;
  }
  return d;
}

/* Scroll plan: a short fall, then each stage holds still while it works, then moves on. */
const FALL = 0.45, HOLD = 1, MOVE = 0.85, N = 6;
export const TOTAL = FALL + N * HOLD + (N - 1) * MOVE;
const start = (i: number) => FALL + i * (HOLD + MOVE);

/** Scroll position (0 to 1) at which a stage is at rest and its work is under way. */
export const restingPoint = (i: number) => (start(i) + HOLD * (i === N - 1 ? 0.95 : 0.62)) / TOTAL;

export function at(p: number) {
  const t = p * TOTAL;
  let x = 0;
  const work: number[] = [];
  for (let i = 0; i < N; i++) {
    const s = start(i);
    if (i) x += smooth(t, s - MOVE, s);
    // Work begins a little before the scene stops, so nothing arrives frozen.
    work.push(Math.min(1, Math.max(0, (t - (s - MOVE * 0.35)) / (HOLD + MOVE * 0.35))));
  }
  return { x, work, fall: Math.min(1, t / FALL) };
}

/** The sack lands, the beam tips, swings back and comes level. Degrees. */
export const tilt = (q: number) => (q < 0.52 ? 0 : 2.3 * Math.exp(-7 * (q - 0.52)) * Math.cos(19 * (q - 0.52)) * smooth(q, 0.52, 0.56) * (1 - smooth(q, 0.86, 0.97)));
