/**
 * Takes the makers' logos off copies of the product photos. FZ Evergreen and Weightec agreed
 * to this (confirmed by the client, January 2027). The originals in photos/products stay as they are;
 * the cleaned copies go to photos/clean, and fetch-images.mjs uses those first.
 *
 *   node scripts/remove-logos.mjs            every photo in logos.json
 *   node scripts/remove-logos.mjs name,name  only these
 *
 * logos.json: for each photo, patches with
 *   poly  outline drawn round the logo, in pixels of the original
 *   ink   which pixels inside it are logo: "all", "white" (brighter than t), "blue" (bluer than t)
 *         or "odd" (further than t from the surface around the outline)
 *   d     how far to grow the ink, light: take the surface only from pale pixels (the plain backdrop), dark: only from dark ones
 *   from  [dx, dy] copy the pattern from this far away instead (solar cells)
 *   plain  with from: copy exactly, for soil and frame rails that were behind a corner badge
 *   columns fill every column from the surface above the logo to the surface below it
 *   mirror  a phone's hidden corner is its other corner, turned over at this x
 * Logo pixels take the colour of the surface around them, with the same grain. Nothing else changes.
 */
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const all = JSON.parse(await readFile(path.join(root, "scripts/logos.json"), "utf8"));
const only = process.argv[2]?.split(",");
await mkdir(path.join(root, "photos/clean"), { recursive: true });

const inside = (poly, x, y) => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = poly[i], [c, d] = poly[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
};

/** Stretches the colours at the rim of the hole smoothly across it. */
function stretch(src, hole, usable, w, h) {
  const out = Float32Array.from(src), cells = [];
  const mean = [0, 0, 0]; let n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (!hole[i]) continue;
    const next = [i - 1, i + 1, i - w, i + w].filter((q) => hole[q] || usable[q]);
    cells.push([i, next]);
    for (const q of next) if (!hole[q]) { for (let c = 0; c < 3; c++) mean[c] += src[q * 3 + c]; n++; }
  }
  for (const [i] of cells) for (let c = 0; c < 3; c++) out[i * 3 + c] = mean[c] / (n || 1);
  // Flat lists, because this is the part that takes the time.
  const N = cells.length, at = new Int32Array(N), by = new Int32Array(N * 4), count = new Uint8Array(N);
  cells.forEach(([i, next], m) => { at[m] = i * 3; count[m] = next.length; next.forEach((q, k) => { by[m * 4 + k] = q * 3; }); });
  const turns = Math.min(700, 120 + Math.max(w, h) * 2);
  for (let k = 0; k < turns; k++) for (let j = 0; j < N; j++) {
    const m = k % 2 ? N - 1 - j : j, i = at[m], z = count[m];
    if (!z) continue;
    let r = 0, g = 0, u = 0;
    for (let v = m * 4; v < m * 4 + z; v++) { const q = by[v]; r += out[q]; g += out[q + 1]; u += out[q + 2]; }
    out[i] += 1.85 * (r / z - out[i]); out[i + 1] += 1.85 * (g / z - out[i + 1]); out[i + 2] += 1.85 * (u / z - out[i + 2]);
  }
  return out;
}

async function clean(name, patches) {
  const { data, info } = await sharp(path.join(root, `photos/products/${name}.webp`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (const { poly, ink = "odd", t = 14, d, from, light, dark, mirror, plain, columns } of patches) {
    const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), pad = 8;
    const x0 = Math.max(0, Math.floor(Math.min(...xs)) - pad), y0 = Math.max(0, Math.floor(Math.min(...ys)) - pad);
    const w = Math.min(W, Math.ceil(Math.max(...xs)) + pad) - x0, h = Math.min(H, Math.ceil(Math.max(...ys)) + pad) - y0;
    const src = new Float32Array(w * h * 3), area = new Uint8Array(w * h), usable = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, p = ((y + y0) * W + x + x0) * 4;
      for (let c = 0; c < 3; c++) src[i * 3 + c] = data[p + c];
      area[i] = inside(poly, x + x0 + 0.5, y + y0 + 0.5) && data[p + 3] > 200 ? 1 : 0;
      usable[i] = data[p + 3] > 250 && (!light || Math.min(data[p], data[p + 1], data[p + 2]) > 212) && (!dark || Math.max(data[p], data[p + 1], data[p + 2]) < 70) ? 1 : 0;
    }
    if (columns) {
      // Each column runs from the surface just above the logo to the surface just below it ("top" or "end" keeps to one of them).
      const spans = [];
      for (let x = 0; x < w; x++) {
        let a = -1, z = -1;
        for (let y = 0; y < h; y++) if (area[y * w + x]) { if (a < 0) a = y; z = y; }
        if (a >= 0) spans.push({ x, a, z });
      }
      const mean = (x, from, c) => { let t = 0; for (let k = 0; k < 9; k++) t += data[(Math.min(H - 1, Math.max(0, from + k)) * W + x) * 4 + c]; return t / 9; };
      // A cable or a letter above the logo is skipped, then the colours are eased sideways.
      const even = (rows) => {
        const light = rows.map(([r, g, b]) => r + g + b), mid = [...light].sort((p, q) => p - q)[rows.length >> 1];
        const good = rows.map((_, i) => i).filter((i) => light[i] > mid * 0.72 && light[i] < mid * 1.35);
        const kept = rows.map((row, i) => (good.includes(i) ? row : rows[good.reduce((p, q) => (Math.abs(q - i) < Math.abs(p - i) ? q : p), good[0])]));
        return kept.map((_, i) => [0, 1, 2].map((c) => { let t = 0, n = 0; for (let m = Math.max(0, i - 9); m <= Math.min(rows.length - 1, i + 9); m++) { t += kept[m][c]; n++; } return t / n; }));
      };
      const tops = even(spans.map(({ x, a }) => [0, 1, 2].map((c) => mean(x + x0, a + y0 - 11, c)))), ends = even(spans.map(({ x, z }) => [0, 1, 2].map((c) => mean(x + x0, z + y0 + 3, c))));
      spans.forEach(({ x, a, z }, i) => {
        for (let y = a; y <= z; y++) {
          const u = (y - a) / (z - a || 1), e = columns === "top" ? 0 : columns === "end" ? 1 : u * u * (3 - 2 * u), g = (random() + random()) * 1.6;
          for (let c = 0; c < 3; c++) data[((y + y0) * W + x + x0) * 4 + c] = Math.max(0, Math.min(255, tops[i][c] * (1 - e) + ends[i][c] * e + g));
        }
      });
      continue;
    }
    if (mirror) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (area[y * w + x]) for (let c = 0; c < 3; c++) data[((y + y0) * W + x + x0) * 4 + c] = data[((y + y0) * W + Math.round(2 * mirror - x - x0)) * 4 + c];
      continue;
    }
    if (from && plain) {
      const was = data.slice();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (area[y * w + x]) for (let c = 0; c < 3; c++) data[((y + y0) * W + x + x0) * 4 + c] = was[((y + y0 + from[1]) * W + x + x0 + from[0]) * 4 + c];
      continue;
    }
    if (from) {
      // Copy the pattern from beside the logo, then ease its colours into the surroundings.
      const diff = new Float32Array(w * h * 3), copy = new Float32Array(w * h * 3);
      const at = (x, y, c) => { const fx = Math.floor(x), fy = Math.floor(y), u = x - fx, v = y - fy, g = (a, b) => data[(b * W + a) * 4 + c]; return (g(fx, fy) * (1 - u) + g(fx + 1, fy) * u) * (1 - v) + (g(fx, fy + 1) * (1 - u) + g(fx + 1, fy + 1) * u) * v; };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { const i = (y * w + x) * 3 + c; copy[i] = at(x + x0 + from[0], y + y0 + from[1], c); diff[i] = src[i] - copy[i]; }
      const ease = stretch(diff, area, usable, w, h);
      for (let i = 0; i < w * h; i++) if (area[i]) for (let c = 0; c < 3; c++) data[((Math.floor(i / w) + y0) * W + (i % w) + x0) * 4 + c] = Math.max(0, Math.min(255, copy[i * 3 + c] + ease[i * 3 + c] * 0.6));
      continue;
    }
    let hole = area;
    if (ink !== "all") {
      const calm = ink === "odd" ? stretch(src, area, usable, w, h) : null;
      hole = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        if (!area[i]) continue;
        const [r, g, b] = src.subarray(i * 3, i * 3 + 3);
        const is = ink === "white" ? Math.min(r, g, b) > t : ink === "blue" ? b - (r + g) / 2 > t : Math.max(...[r, g, b].map((v, c) => Math.abs(v - calm[i * 3 + c]))) > t;
        if (is) hole[i] = 1;
      }
      const grow = d ?? Math.max(2, Math.round(w / 90));
      for (let k = 0; k < grow; k++) {
        const was = hole.slice();
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!was[i] && area[i] && (was[i - 1] || was[i + 1] || was[i - w] || was[i + w])) hole[i] = 1; }
      }
    }
    const fill = stretch(src, hole, usable, w, h);
    // How grainy the surface is, so the new part does not look ironed flat.
    const rough = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if ([i, i - 1, i + 1, i - w, i + w].some((q) => hole[q] || !usable[q])) continue;
      rough.push(Math.abs(src[i * 3 + 1] - (src[(i - 1) * 3 + 1] + src[(i + 1) * 3 + 1] + src[(i - w) * 3 + 1] + src[(i + w) * 3 + 1]) / 4));
    }
    rough.sort((a, b) => a - b);
    const grain = Math.min(5, (rough[Math.floor(rough.length / 2)] ?? 0) * 1.3);
    for (let i = 0; i < w * h; i++) {
      if (!hole[i]) continue;
      const g = (random() + random()) * grain * 0.7, p = ((Math.floor(i / w) + y0) * W + (i % w) + x0) * 4;
      for (let c = 0; c < 3; c++) data[p + c] = Math.max(0, Math.min(255, Math.round(fill[i * 3 + c] + g)));
    }
  }
  await sharp(data, { raw: info }).webp({ lossless: true }).toFile(path.join(root, `photos/clean/${name}.webp`));
}

const names = Object.keys(all).filter((n) => !only || only.includes(n));
await Promise.all(names.map((n) => clean(n, all[n])));
console.log(`${names.length} photos cleaned.`);
