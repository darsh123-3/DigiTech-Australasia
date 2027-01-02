/**
 * Clears the plain background around a product photo so it can stand on any colour,
 * light or dark. Only background that touches the edge of the picture goes. The
 * product and its label are left exactly as they are, and soft shadows stay as
 * shadows. Used by fetch-images.mjs; the files in photos/products are never changed.
 */
import sharp from "sharp";
import { enhance } from "./enhance.mjs";

const raw = (file) => sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const png = (data, { width, height }) => sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer();

/** Every pixel reachable from the edge (or from extra seeds) for which ok(from, to) holds. */
function flood(w, h, ok, seeds = []) {
  const n = w * h, seen = new Uint8Array(n), queue = new Int32Array(n);
  let a = 0, b = 0;
  const add = (from, i) => { if (!seen[i] && ok(from, i)) { seen[i] = 1; queue[b++] = i; } };
  for (let x = 0; x < w; x++) { add(-1, x); add(-1, n - w + x); }
  for (let y = 0; y < h; y++) { add(-1, y * w); add(-1, y * w + w - 1); }
  for (const s of seeds) add(-1, s);
  while (a < b) {
    const i = queue[a++], x = i % w;
    if (x) add(i, i - 1);
    if (x < w - 1) add(i, i + 1);
    if (i >= w) add(i, i - w);
    if (i < n - w) add(i, i + w);
  }
  return seen;
}
const touches = (seen, i, w, n) => { const x = i % w; return (x && seen[i - 1]) || (x < w - 1 && seen[i + 1]) || (i >= w && seen[i - w]) || (i < n - w && seen[i + w]); };

/* ---------- Weighing photos: a white background ---------- */

/** Pale cases that need a stricter idea of "white", and photos with white showing through a gap. */
const STRICT = { "wt-ew20-indicator": 250, "wt-w10-intelligent-indicator": 250 };
const GAPS = new Set(["multilayer-pcb-press", "wt-t6-t9-v6-weighing-indicator", "wt-t8-weighing-indicator", "double-ended-shear-beam-load-cell", "wt-lc-load-cell-analog-signal-amplifier"]);
/** Where white shows between a machine's legs: left, top, right, bottom as shares of the photo. White above, such as a belt, stays. */
const LEGS = {
  "4g-data-modem": [[0.7, 0.2, 1, 1]], // the loops of the antenna cable
  "welding-simulator": [[0.05, 0.15, 0.16, 0.28], [0.1, 0.25, 0.516, 1]],
  "hydraulic-workstation": [[0.29, 0.58, 0.72, 0.69], [0.29, 0.69, 0.51, 0.835]],
  "process-trainer": [[0.372, 0.53, 0.535, 0.78], [0.42, 0.84, 0.6, 0.98]],
  "online-checkweighers": [[0, 0.54, 1, 1]],
  "conveyor-weighing-systems": [[0, 0.55, 1, 1], [0.3, 0.38, 0.5, 0.5]],
};

/** A photo with two colours behind the product: cut along this outline, in the photo's own pixels. */
const OUTLINE = { "wt-t3-weighing-indicator": "M47 110 L48.6 60 L49.6 43 Q51 35 60 32.5 Q70 30 85 29.3 L135 28.6 L180 27.3 L500 26.2 L594 26.2 Q606 27.5 617 33.5 L617 404 L42 404 Q36.5 399 36.6 388 L36.4 366 L38 320 Z" };
export async function outlined(name, file) {
  const { width, height } = await sharp(file).metadata();
  return OUTLINE[name] ? sharp(file).ensureAlpha().composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path d="${OUTLINE[name]}"/></svg>`), blend: "dest-in" }]).png().toBuffer() : null;
}

export async function clearWhite(name, file) {
  const { data, info } = await raw(file);
  const { width: w, height: h } = info, n = w * h, floor = STRICT[name] ?? 236;
  const low = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
  let seen = flood(w, h, (_, i) => low(i) >= floor);
  const legs = LEGS[name], between = (i) => !legs || legs.some(([l, t, r, b]) => { const x = (i % w) / w, y = Math.floor(i / w) / h; return x >= l && x <= r && y >= t && y <= b; });
  if (GAPS.has(name) || legs) {
    // Large pure white areas inside the outline are background too, and any white between legs.
    const tried = new Uint8Array(n);
    for (let s = 0; s < n; s++) {
      if (seen[s] || tried[s] || low(s) < (legs ? 246 : 252) || !between(s)) continue;
      const patch = [s]; tried[s] = 1;
      for (let a = 0; a < patch.length; a++) for (const j of [patch[a] - 1, patch[a] + 1, patch[a] - w, patch[a] + w]) if (j >= 0 && j < n && !seen[j] && !tried[j] && low(j) >= (legs ? 236 : 244) && between(j)) { tried[j] = 1; patch.push(j); }
      if (patch.length > (legs ? 24 : n * 0.004)) for (const i of patch) seen[i] = 1;
    }
  }
  const src = Uint8Array.from(data);
  for (let i = 0; i < n; i++) {
    const p = i * 4, v = Math.min(src[p], src[p + 1], src[p + 2]);
    if (seen[i]) { data[p] = data[p + 1] = data[p + 2] = 0; data[p + 3] = v >= 252 ? 0 : 255 - v; continue; }
    if (!touches(seen, i, w, n)) continue;
    const al = Math.min(1, (255 - v) / 90); // the rim is part product, part white: take the white out
    if (al >= 1) continue;
    for (let c = 0; c < 3; c++) data[p + c] = Math.max(0, Math.min(255, Math.round((src[p + c] - 255 * (1 - al)) / Math.max(al, 0.05))));
    data[p + 3] = Math.round(255 * al);
  }
  return png(data, info);
}

/* ---------- Farm photos: all share one pale green backdrop and a logo badge ---------- */

/** The empty backdrop, worked out from the photos that share it (the value most of them agree on at each point). */
export async function backdrop(files) {
  const all = await Promise.all(files.map(raw));
  const { width: w, height: h } = all[0].info, n = w * h;
  let out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let best = 0, votes = -1;
    for (let k = 0; k < all.length; k++) {
      const a = all[k].data, p = i * 4;
      if (a[p] < 205) continue;
      let v = 0;
      for (const o of all) if (Math.abs(o.data[p] - a[p]) < 3 && Math.abs(o.data[p + 1] - a[p + 1]) < 3 && Math.abs(o.data[p + 2] - a[p + 2]) < 3) v++;
      if (v > votes) { votes = v; best = k; }
    }
    for (let c = 0; c < 3; c++) out[i * 3 + c] = all[best].data[i * 4 + c];
  }
  // The real backdrop is a smooth gradient, so even out single odd points.
  const tmp = await sharp(Buffer.from(Uint8Array.from(out)), { raw: { width: w, height: h, channels: 3 } }).median(9).blur(5).raw().toBuffer();
  // Most of the photos have a badge in the same corner. Under it, the backdrop runs on from its surroundings.
  const plate = Float32Array.from(tmp), [l, t, r, b] = [BADGE[0] - 12, BADGE[1] - 12, BADGE[2] + 9, BADGE[3] + 9];
  for (let y = t + 1; y < b; y++) for (let x = l + 1; x < r; x++) for (let c = 0; c < 3; c++) {
    const at = (px, py) => tmp[(py * w + px) * 3 + c], u = (x - l) / (r - l), v = (y - t) / (b - t);
    plate[(y * w + x) * 3 + c] = (at(l, y) * (1 - u) + at(r, y) * u + at(x, t) * (1 - v) + at(x, b) * v) / 2;
  }
  return plate;
}
/** A rounded rectangle: left, top, right, bottom, corner. */
const inside = ([x0, y0, x1, y1, r], x, y) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
  return dx * dx + dy * dy <= r * r;
};
const within = (poly, x, y) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const BADGE = [614, 492, 783, 584, 13];

/** Pictures set in their own frame: the frame stays whole. */
const FRAME = {
  "4g-valve-controller": [110, 44, 690, 547, 21], "digital-penetrometer": [245, 44, 555, 547, 21], "gas-sensor": [190, 44, 609, 547, 21],
  "insect-trapper": [276, 44, 522, 547, 21], "temperature-humidity-sensor": [210, 44, 589, 547, 21],
};
/** White parts of a product that are nearly the colour of the backdrop. */
const plates = [[285, 384], [270, 402], [270, 408], [280, 412], [270, 425], [271, 430], [281, 434], [270, 446], [271, 451], [281, 456], [270, 470], [273, 476], [300, 478], [395, 474], [415, 464], [414, 380], [300, 380]];
const WHITE = {
  "4g-soil-sensor": (x, y) => within(plates, x, y),
  "micro-weather-station": (x, y) => within(plates, x + 131, y - 8),
  "multi-depth-soil-sensor": (x, y) => (x > 377 && x < 456 && y > 159 && y < 188) || (x > 383 && x < 447 && y > 186 && y < 236),
  "cow-health-ear-tag": (x, y) => inside([170, 258, 347, 547, 88], x, y),
  "weather-station": (x, y) => (x > 393 && x < 418 && y > 156) || within([[352, 508], [424, 506], [424, 546], [332, 543]], x, y),
  "weighing-scale-printer": (x, y) => within([[510, 227], [635, 222], [665, 396], [536, 403], [526, 330], [513, 262]], x, y),
};
/** Backdrop showing through a gap in the product: a point inside each gap. */
const HOLES = { "weather-station": [[462, 152]] };
/** Mounting slots that show plain white: a point inside each. */
const SLOTS = { "greenhouse-climate-monitor": [[375, 93], [482, 88]], "soil-water-potential-sensor": [[275, 168], [390, 168]] };
/** Pale floor shadow in front of a dark base: left, right, from this row down. */
const FLOOR = { "4g-soil-sensor": [0, 500, 486], "micro-weather-station": [0, 430, 486], "cow-health-ear-tag": [0, 613, 541] };
/** The floor right under a product, shadow and reflection: outlines that follow the product's bottom edge. It stays as shadow only. */
const UNDER = {
  "4g-soil-sensor": [[[500, 492.5], [523, 492.5], [529, 496], [541, 498.5], [674, 498.5], [686, 496], [692, 492.5], [800, 492.5], [800, 600], [500, 600]]],
  "micro-weather-station": [[[430, 501], [462, 501], [469, 504.5], [482, 507], [659, 507], [672, 504.5], [679, 501], [800, 501], [800, 600], [430, 600]]],
  "cow-health-ear-tag": [[[613, 538.5], [800, 538.5], [800, 600], [613, 600]]],
  "weighing-scale-printer": [[[240, 502], [270, 502], [280, 506], [290, 508.5], [449, 508.5], [459, 506], [469, 502], [500, 502], [500, 600], [240, 600]], [[500, 504], [520, 504], [528, 511], [540, 515], [606, 513.5], [625, 511], [625, 600], [500, 600]]],
};
/** Corners with nothing of the product in them, only the trace of a covered mark: left, top. All of it goes. */
const EMPTY = { "4g-soil-sensor": [596, 502] };
/** Clear glass on a pale backdrop cannot be separated, so this one keeps its backdrop. */
const LEAVE = new Set(["gauge-tensiometer"]);

/** A backdrop that only changes from top to bottom: each row takes the colour of its own left edge. */
export async function rowBackdrop(file) {
  const { data, info: { width: w, height: h } } = await raw(file);
  const out = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let c = 0; c < 3; c++) {
    let sum = 0;
    for (let x = 2; x < 90; x++) sum += data[(y * w + x) * 4 + c];
    for (let x = 0; x < w; x++) out[(y * w + x) * 3 + c] = sum / 88;
  }
  return out;
}

export async function clearBackdrop(name, file, plate) {
  if (LEAVE.has(name)) return null;
  const { data, info } = await raw(file);
  const { width: w, height: h } = info, n = w * h, frame = FRAME[name], white = WHITE[name];
  if (frame) {
    for (let i = 0; i < n; i++) if (!inside(frame, i % w, (i / w) | 0)) data[i * 4 + 3] = 0;
    return png(data, info);
  }
  const k = new Float32Array(n), tint = new Float32Array(n), keep = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = data[i * 4] / plate[i * 3], g = data[i * 4 + 1] / plate[i * 3 + 1], b = data[i * 4 + 2] / plate[i * 3 + 2];
    k[i] = Math.min(r, g, b); tint[i] = Math.max(r, g, b) - k[i];
    const x = i % w, y = (i / w) | 0;
    keep[i] = white?.(x, y) ? 1 : 0;
    // The very bottom of the weather station photo is a shade off its own left edge.
    if (name === "weather-station" && y > 556 && x > 428 && !keep[i]) { k[i] = 1; tint[i] = 0; }
  }
  const seen = flood(w, h, (from, i) => !keep[i] && k[i] < 1.022 && tint[i] < 0.035 && (k[i] > 0.965 || (k[i] > 0.72 && from >= 0 && Math.abs(k[i] - k[from]) < 0.014)), (HOLES[name] ?? []).map(([x, y]) => y * w + x));
  for (const [x, y] of SLOTS[name] ?? []) {
    const part = [y * w + x]; seen[part[0]] = 1;
    for (let a = 0; a < part.length; a++) for (const j of [part[a] - 1, part[a] + 1, part[a] - w, part[a] + w]) if (!seen[j] && Math.min(data[j * 4], data[j * 4 + 1], data[j * 4 + 2]) > 222) { seen[j] = 1; part.push(j); }
    for (const i of part) k[i] = 1;
  }
  const floor = FLOOR[name];
  if (floor) for (let y = floor[2]; y < h; y++) for (let x = floor[0]; x < floor[1]; x++) { const i = y * w + x; if (!keep[i] && k[i] > 0.6 && tint[i] < 0.08) seen[i] = 1; }
  for (const edge of UNDER[name] ?? []) for (let i = 0; i < n; i++) if (k[i] > 0.25 && within(edge, i % w, (i / w) | 0)) seen[i] = 1;
  // Small pale islands left over in the open are backdrop too.
  const tried = new Uint8Array(n);
  for (let s = 0; s < n; s++) {
    if (seen[s] || tried[s] || keep[s]) continue;
    const patch = [s]; tried[s] = 1;
    let pale = 0;
    for (let a = 0; a < patch.length; a++) {
      if (k[patch[a]] > 0.93) pale++;
      for (const j of [patch[a] - 1, patch[a] + 1, patch[a] - w, patch[a] + w]) if (j >= 0 && j < n && !seen[j] && !tried[j] && !keep[j]) { tried[j] = 1; patch.push(j); }
    }
    if (patch.length < n * 0.004 && pale > patch.length * 0.6) for (const i of patch) seen[i] = 1;
  }
  const src = Uint8Array.from(data);
  for (let i = 0; i < n; i++) {
    const p = i * 4;
    if (keep[i]) continue;
    if (seen[i]) { data[p] = data[p + 1] = data[p + 2] = 0; const a = 1 - k[i]; data[p + 3] = a < 0.03 ? 0 : Math.round(255 * Math.min(1, a)); continue; }
    if (!touches(seen, i, w, n)) continue;
    const al = Math.min(1, (1 - k[i]) / 0.4 + 0.15);
    if (al >= 1) continue;
    for (let c = 0; c < 3; c++) data[p + c] = Math.max(0, Math.min(255, Math.round((src[p + c] - plate[i * 3 + c] * (1 - al)) / al)));
    data[p + 3] = Math.round(255 * al);
  }
  const bare = EMPTY[name];
  if (bare) for (let y = bare[1]; y < h; y++) for (let x = bare[0]; x < w; x++) data[(y * w + x) * 4 + 3] = 0;
  return png(data, info);
}

/* ---------- Specks in a maker's photo that are not part of the product ---------- */

/** Centre and radius of each, in pixels of the original. They take the colour around them. */
const SPECKS = {
  "temperature-humidity-sensor": [[263, 109, 6], [241, 194, 7], [532, 109, 6], [220, 258, 6], [217, 268, 6], [214, 279, 6], [211, 291, 6], [209, 302, 6]],
  "metal-waterproof-probe": [[267, 190, 9]],
};
export async function tidy(name, file) {
  if (!SPECKS[name]) return file;
  const { data, info } = await raw(file), { width: w, height: h } = info;
  for (const [cx, cy, r] of SPECKS[name]) {
    const ring = Array.from({ length: 24 }, (_, k) => [Math.round(cx + Math.cos((k / 12) * Math.PI) * (r + 2)), Math.round(cy + Math.sin((k / 12) * Math.PI) * (r + 2))]).filter(([x, y]) => x >= 0 && y >= 0 && x < w && y < h).map(([x, y]) => [x, y, ...data.subarray((y * w + x) * 4, (y * w + x) * 4 + 3)]);
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 > r * r || x < 0 || y < 0 || x >= w || y >= h) continue;
      const s = [0, 0, 0]; let all = 0;
      for (const [rx, ry, ...rgb] of ring) { const k = 1 / ((rx - x) ** 2 + (ry - y) ** 2); all += k; for (let c = 0; c < 3; c++) s[c] += rgb[c] * k; }
      for (let c = 0; c < 3; c++) data[(y * w + x) * 4 + c] = s[c] / all;
    }
  }
  return png(data, info);
}

/* ---------- Finishing: clean edges and a crisp, larger picture ---------- */

/**
 * Last step for every photo. Takes the white fringe off the rim of a cut-out by giving it the
 * colour just inside, smooths the stair-steps in the outline, and doubles small pictures with a
 * larger copy (enhance.mjs) so the browser never has to stretch them. Nothing is drawn in or removed.
 */
export async function finish(input, cutout) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, n = w * h, up = w < 400 ? 3 : w < 1000 ? 2 : 1, W = w * up, H = h * up;
  if (!cutout) {
    const flat = await sharp(input).removeAlpha().toColourspace("srgb").raw().toBuffer();
    return sharp(await enhance(flat, w, h, up), { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
  }

  const rgb = new Uint8Array(n * 3), solid = new Uint8Array(n), shadow = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * 4, a = data[p + 3], soft = a < 90 && data[p] + data[p + 1] + data[p + 2] < 6;
    (soft ? shadow : solid)[i] = a;
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = data[p + c];
  }
  // How far each product pixel is from the outline, counted in from it.
  const R = Math.max(3, Math.round(w / 200)), dist = new Uint8Array(n).fill(255), rings = [[]];
  const near = (i) => { const x = i % w, o = []; if (x) o.push(i - 1); if (x < w - 1) o.push(i + 1); if (i >= w) o.push(i - w); if (i < n - w) o.push(i + w); return o; };
  for (let i = 0; i < n; i++) if (solid[i] < 100) { dist[i] = 0; rings[0].push(i); }
  for (let d = 1; d <= R + 1; d++) { rings[d] = []; for (const i of rings[d - 1]) for (const j of near(i)) if (dist[j] === 255) { dist[j] = d; rings[d].push(j); } }
  // The outermost two pixels are a blend with the old background, and pale ones a little further in are leftovers of it.
  // They take the colour of the product beside them, averaged along the edge: taken pixel by pixel it left a comb of small stripes.
  const beside = async (from, sigma) => {
    const part = new Uint8Array(n * 3), some = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (from(i)) { some[i] = 255; for (let c = 0; c < 3; c++) part[i * 3 + c] = rgb[i * 3 + c]; }
    const as = (channels) => ({ raw: { width: w, height: h, channels } }), [sum, share] = await Promise.all([sharp(part, as(3)).blur(sigma).raw().toBuffer(), sharp(some, as(1)).blur(sigma).extractChannel(0).raw().toBuffer()]);
    return (i) => (share[i] > 9 ? [0, 1, 2].map((c) => Math.min(255, (sum[i * 3 + c] / share[i]) * 255)) : null);
  };
  const [close, wide, any] = await Promise.all([beside((i) => dist[i] > 2, 1.3), beside((i) => dist[i] > 2, 2.6), beside((i) => solid[i] > 200, 1.3)]);
  const done = new Uint8Array(n), was = Uint8Array.from(rgb);
  for (let d = R; d >= 1; d--) for (const i of rings[d]) {
    const to = close(i) ?? wide(i) ?? (solid[i] > 200 ? null : any(i)), pale = Math.min(was[i * 3], was[i * 3 + 1], was[i * 3 + 2]);
    if (to && (d <= 2 || (pale > 120 && pale - Math.min(...to) > 26))) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.round(to[c]);
  }
  // The same colour a few pixels outwards, so smoothing the outline cannot pick up black or white.
  let edge = rings[0].filter((i) => near(i).some((j) => dist[j] === 1));
  for (let k = 0; k < 5; k++) {
    const next = new Set();
    const paint = edge.map((i) => { const from = near(i).filter((j) => dist[j] > 0 || done[j]), s = [0, 0, 0]; for (const j of from) for (let c = 0; c < 3; c++) s[c] += rgb[j * 3 + c]; return [i, close(i) ?? wide(i) ?? (from.length ? s.map((v) => v / from.length) : null)]; });
    for (const [i, to] of paint) if (to) { for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.round(to[c]); done[i] = 1; }
    for (const [i] of paint) for (const j of near(i)) if (dist[j] === 0 && !done[j]) next.add(j);
    edge = [...next];
  }
  // Small farm photos have ragged outlines. Their bodies get a firm smoothing; aerials and other
  // thin parts, which that would wipe out, are kept apart and only touched lightly.
  const thin = new Uint8Array(n);
  if (up > 1) {
    const body = new Uint8Array(n);
    let ring = [];
    for (let i = 0; i < n; i++) if (dist[i] >= 3) { body[i] = 1; ring.push(i); }
    for (let k = 0; k < 4; k++) { const next = []; for (const i of ring) for (const j of near(i)) if (!body[j] && dist[j] > 0) { body[j] = 1; next.push(j); } ring = next; }
    const tried = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (body[i] || dist[i] === 0 || tried[i]) continue;
      const patch = [i]; tried[i] = 1;
      for (let a = 0; a < patch.length; a++) for (const j of near(patch[a])) if (!body[j] && dist[j] > 0 && !tried[j]) { tried[j] = 1; patch.push(j); }
      // Kept only when it reaches well away from the body: crumbs along the outline are not parts.
      let reach = 0, edge = patch.filter((j) => near(j).some((q) => body[q])), far = new Set(edge);
      if (!edge.length) reach = patch.length > 40 ? 99 : 0;
      while (edge.length) { const next = []; for (const j of edge) for (const q of near(j)) if (!far.has(q) && !body[q] && dist[q] > 0) { far.add(q); next.push(q); } edge = next; reach++; }
      if (reach > 7) for (const j of patch) { thin[j] = solid[j]; for (const q of near(j)) if (body[q]) thin[q] = solid[q]; }
    }
    for (let i = 0; i < n; i++) if (!body[i]) solid[i] = 0;
  }
  const one = { raw: { width: w, height: h, channels: 1 } };
  const [colour, outline, soft, fine] = await Promise.all([
    enhance(rgb, w, h, up, Uint8Array.from(dist, (d, i) => (d > 0 || done[i] ? 1 : 0))),
    sharp(solid, one).resize(W, H, { kernel: "cubic" }).blur(up > 2 ? 4.6 : up > 1 ? 3.8 : 1).extractChannel(0).raw().toBuffer(),
    sharp(shadow, one).resize(W, H, { kernel: "cubic" }).blur(1.2).extractChannel(0).raw().toBuffer(),
    sharp(thin, one).resize(W, H, { kernel: "cubic" }).blur(0.8).extractChannel(0).raw().toBuffer(),
  ]);
  const out = Buffer.alloc(W * H * 4), steep = up > 1 ? 4.2 : 1.5, limit = (v) => Math.max(0, Math.min(1, v));
  for (let i = 0; i < W * H; i++) {
    const a = Math.max(limit((outline[i] / 255 - 0.54) * steep + 0.5), limit((fine[i] / 255 - 0.4) * 1.8 + 0.5)), s = (soft[i] / 255) * (1 - a), t = a + s;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = t ? (colour[i * 3 + c] * a) / t : 0;
    out[i * 4 + 3] = Math.round(t * 255);
  }
  return png(out, { width: W, height: H });
}
