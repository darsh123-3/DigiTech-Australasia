/**
 * Makes a product photo larger and clearer without drawing anything in: cleans up the specks and
 * smears left by heavy compression, enlarges, tightens soft edges without the bright outline that
 * ordinary sharpening leaves, and sets a full range from dark to light. Used by cut-out.mjs.
 */
import sharp from "sharp";

const lim = (v, a, b) => (v < a ? a : v > b ? b : v);

/** Evens out small differences while keeping real edges. Colour is cleaned over a wider area, led by the brightness, because compression blurs colour most. */
function clean(rgb, w, h, mask) {
  const n = w * h, Y = new Float32Array(n), U = new Float32Array(n), V = new Float32Array(n);
  for (let i = 0; i < n; i++) { const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2]; Y[i] = 0.299 * r + 0.587 * g + 0.114 * b; U[i] = b - Y[i]; V[i] = r - Y[i]; }
  const near = Float32Array.from({ length: 256 }, (_, d) => Math.exp(-(d * d) / (2 * 3.5 * 3.5))), wide = Float32Array.from({ length: 256 }, (_, d) => Math.exp(-(d * d) / (2 * 12 * 12)));
  const out = new Uint8Array(n * 3), R = 3;
  const far = []; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) far.push([x, y, Math.exp(-(x * x + y * y) / 2.4), Math.exp(-(x * x + y * y) / 9)]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (mask && !mask[i]) { out[i * 3] = rgb[i * 3]; out[i * 3 + 1] = rgb[i * 3 + 1]; out[i * 3 + 2] = rgb[i * 3 + 2]; continue; }
    let sy = 0, wy = 0, su = 0, sv = 0, wc = 0;
    for (const [dx, dy, a, b] of far) {
      const X = x + dx, Z = y + dy; if (X < 0 || Z < 0 || X >= w || Z >= h) continue;
      const j = Z * w + X; if (mask && !mask[j]) continue;
      const d = Math.abs(Y[j] - Y[i]) | 0, p = a * near[d], q = b * wide[d];
      sy += Y[j] * p; wy += p; su += U[j] * q; sv += V[j] * q; wc += q;
    }
    // A share of the finest detail stays, so brushed steel still looks like steel.
    const l = 0.65 * (sy / wy) + 0.35 * Y[i], u = su / wc, v = sv / wc, r = v + l, b = u + l, g = (l - 0.299 * r - 0.114 * b) / 0.587;
    out[i * 3] = lim(Math.round(r), 0, 255); out[i * 3 + 1] = lim(Math.round(g), 0, 255); out[i * 3 + 2] = lim(Math.round(b), 0, 255);
  }
  return out;
}

/** Sharpens brightness only, and never past the lightest or darkest value already close by, so edges get steeper and no halo appears. */
async function tighten(rgb, w, h, sigma, amount, over) {
  const n = w * h, Y = new Uint8Array(n);
  for (let i = 0; i < n; i++) Y[i] = Math.round(0.299 * rgb[i * 3] + 0.587 * rgb[i * 3 + 1] + 0.114 * rgb[i * 3 + 2]);
  const B = await sharp(Y, { raw: { width: w, height: h, channels: 1 } }).blur(sigma).extractChannel(0).raw().toBuffer(), r = Math.max(1, Math.round(sigma));
  const pass = (src, pick, step, len) => { const o = new Uint8Array(n); for (let i = 0; i < n; i++) { const at = step === 1 ? i % w : (i / w) | 0; let v = src[i]; for (let k = 1; k <= r; k++) { if (at - k >= 0) v = pick(v, src[i - k * step]); if (at + k < len) v = pick(v, src[i + k * step]); } o[i] = v; } return o; };
  const min = (a, b) => (a < b ? a : b), max = (a, b) => (a > b ? a : b);
  const lo = pass(pass(Y, min, 1, w), min, w, h), hi = pass(pass(Y, max, 1, w), max, w, h);
  for (let i = 0; i < n; i++) {
    const d = Y[i] - B[i], f = Math.min(1, Math.abs(d) / 3), to = lim(Y[i] + amount * f * d, lo[i] - over, hi[i] + over), add = to - Y[i];
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = lim(Math.round(rgb[i * 3 + c] + add), 0, 255);
  }
  return rgb;
}

/** Dark parts properly dark and light parts properly light, within narrow limits so no product changes colour. */
function range(rgb, mask) {
  const count = new Uint32Array(256); let all = 0;
  for (let i = 0; i < rgb.length / 3; i++) if (!mask || mask[i]) { count[Math.round(0.299 * rgb[i * 3] + 0.587 * rgb[i * 3 + 1] + 0.114 * rgb[i * 3 + 2])]++; all++; }
  let lo = 0, hi = 255, s = 0; while ((s += count[lo]) < all * 0.006) lo++; s = 0; while ((s += count[hi]) < all * 0.006) hi--;
  lo = Math.min(lo, 16); hi = Math.max(hi, 236);
  const k = 255 / (hi - lo);
  for (let i = 0; i < rgb.length; i += 3) {
    const r = (rgb[i] - lo) * k, g = (rgb[i + 1] - lo) * k, b = (rgb[i + 2] - lo) * k, l = 0.299 * r + 0.587 * g + 0.114 * b;
    rgb[i] = lim(Math.round(l + (r - l) * 1.05), 0, 255); rgb[i + 1] = lim(Math.round(l + (g - l) * 1.05), 0, 255); rgb[i + 2] = lim(Math.round(l + (b - l) * 1.05), 0, 255);
  }
  return rgb;
}

/** Brings out shape and surface a little, as good studio light would: each part is compared with its wider surroundings, product only. */
async function clarity(rgb, w, h, mask, amount = 0.24) {
  const n = w * h, one = { raw: { width: w, height: h, channels: 1 } }, L = new Uint8Array(n), M = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (!mask || mask[i]) { L[i] = Math.round(0.299 * rgb[i * 3] + 0.587 * rgb[i * 3 + 1] + 0.114 * rgb[i * 3 + 2]); M[i] = 255; }
  const soft = (b) => sharp(b, one).blur(Math.max(w, h) / 45).extractChannel(0).raw().toBuffer(), [A, B] = await Promise.all([soft(L), soft(M)]);
  for (let i = 0; i < n; i++) if (M[i]) {
    const l = L[i], d = l - (A[i] / Math.max(1, B[i])) * 255, room = Math.min(1, (l + 8) / 60, (263 - l) / 60), add = lim(d * amount, -16, 16) * Math.max(0, room);
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = lim(Math.round(rgb[i * 3 + c] + add), 0, 255);
  }
  return rgb;
}

/** rgb: three bytes a pixel. mask (optional): which pixels belong to the product. Returns the picture `up` times as large. */
export async function enhance(rgb, w, h, up, mask) {
  const W = w * up, H = h * up;
  let big = await clarity(range(clean(rgb, w, h, mask), mask), w, h, mask);
  if (up > 1) big = new Uint8Array(await sharp(big, { raw: { width: w, height: h, channels: 3 } }).resize(W, H, { kernel: "lanczos3", fit: "fill" }).raw().toBuffer());
  if (up > 1) for (const [s, a] of up > 2 ? [[2.4, 0.75], [1.3, 0.5]] : [[1.6, 0.8], [0.9, 0.5]]) big = await tighten(big, W, H, s, a, 5);
  else big = await tighten(big, W, H, 0.9, 0.8, 5);
  return Buffer.from(big);
}
