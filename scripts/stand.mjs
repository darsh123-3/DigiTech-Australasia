/**
 * Products photographed in a room or on a white floor, cut free for the opening of the home page, where every product
 * stands in the same kind of place. The photo itself stays whole everywhere else. Nothing of a product is drawn or removed:
 * only what lies around it goes. Outlines are in the photo's own pixels (w and h in images.generated.json).
 * Runs at the end of `npm run images`. On its own: node scripts/stand.mjs name name
 */
import { createHash } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { finish } from "./cut-out.mjs";
import { CUTS } from "./stand.outlines.mjs";

const root = path.resolve(import.meta.dirname, ".."), dir = path.join(root, "public/products/sizes"), manifestFile = path.join(root, "src/data/images.generated.json");
const images = JSON.parse(await readFile(manifestFile, "utf8"));
const only = process.argv[1]?.endsWith("stand.mjs") ? process.argv.slice(2) : process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",") ?? [];
const save = async (picture, out) => { const data = await picture.toBuffer(); for (let n = 1; ; n++) try { await writeFile(`${out}.part`, data); await rename(`${out}.part`, out); return data; } catch (e) { if (n > 12) throw e; await new Promise((ok) => setTimeout(ok, 120 * n)); } };
/** One value for each pixel: how much of it the drawn shapes cover. */
const shape = (d, i, W, H, soft) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${i.w} ${i.h}"><rect width="100%" height="100%" fill="#000"/>${d.trim().startsWith("<") ? d : `<path d="${d}" fill="#fff"/>`}</svg>`)).blur(soft).extractChannel(0).raw().toBuffer();

async function cut(name, c) {
  const i = images[name], { data, info } = await sharp(path.join(dir, `${name}-${i.widths.at(-1)}.webp`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, n = W * H, k = W / i.w;
  const outline = c.outline && (await shape(c.outline, i, W, H, 0.7)), away = c.away && (await shape(c.away, i, W, H, 0.7)), keep = c.keep && (await shape(c.keep, i, W, H, 0.5));
  if (c.white) { // everything light and even that can be reached from the edge, or from a point inside a gap
    const min = (p) => Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]), max = (p) => Math.max(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
    const { floor = 196, step = 4, tint = 16, low = 1e9 } = c.white, // below "low" lies the floor, where the shadows get darker
      at = (p) => (p >= low * k * W ? 84 : floor), seen = new Uint8Array(n), queue = new Int32Array(n); let a = 0, b = 0;
    const add = (from, p) => { if (seen[p] || (keep && keep[p] > 100)) return; const v = min(p); if (v < at(p) || max(p) - v > tint || (from >= 0 && Math.abs(v - min(from)) > (v > 236 ? step * 2 : step))) return; seen[p] = 1; queue[b++] = p; };
    for (let x = 0; x < W; x++) { add(-1, x); add(-1, n - W + x); }
    for (let y = 0; y < H; y++) { add(-1, y * W); add(-1, y * W + W - 1); }
    if (outline) for (let p = 0; p < n; p++) if (outline[p] < 20) add(-1, p);
    for (const [x, y] of c.gaps ?? []) add(-1, Math.round(y * k) * W + Math.round(x * k));
    while (a < b) { const p = queue[a++], x = p % W; if (x) add(p, p - 1); if (x < W - 1) add(p, p + 1); if (p >= W) add(p, p - W); if (p < n - W) add(p, p + W); }
    const src = Uint8Array.from(data);
    for (let p = 0; p < n; p++) {
      const v = Math.min(src[p * 4], src[p * 4 + 1], src[p * 4 + 2]);
      if (seen[p]) { const s = v < 232 ? Math.round((1 - v / 232) * 255) : 0; data[p * 4] = data[p * 4 + 1] = data[p * 4 + 2] = 0; data[p * 4 + 3] = Math.min(80, s); continue; }
      const x = p % W; if (!((x && seen[p - 1]) || (x < W - 1 && seen[p + 1]) || (p >= W && seen[p - W]) || (p < n - W && seen[p + W]))) continue;
      const al = Math.min(1, (250 - v) / 90); if (al >= 1 || (keep && keep[p] > 100)) continue;
      for (let q = 0; q < 3; q++) data[p * 4 + q] = Math.max(0, Math.min(255, Math.round((src[p * 4 + q] - 250 * (1 - al)) / Math.max(al, 0.1))));
      data[p * 4 + 3] = Math.round(255 * Math.max(0, al));
    }
  }
  for (let p = 0; p < n; p++) { if (outline) data[p * 4 + 3] = (data[p * 4 + 3] * outline[p]) / 255; if (away) data[p * 4 + 3] = (data[p * 4 + 3] * (255 - away[p])) / 255; }
  const rough = await sharp(data, { raw: info }).png().toBuffer(), fine = await sharp(await finish(rough, true)).resize({ width: W }).png().toBuffer();
  const part = await sharp(fine).trim({ background: "#00000000", threshold: 60 }).png().toBuffer(), m = await sharp(part).metadata();
  const widths = [480, 768].filter((w) => w < m.width * 0.85); widths.push(Math.min(m.width, 1200));
  let last;
  for (const w of widths) { await save(sharp(part).resize({ width: w }).avif({ quality: 66, effort: 4 }), path.join(dir, `${name}-stand-${w}.avif`)); last = await save(sharp(part).resize({ width: w }).webp({ quality: 88, smartSubsample: true }), path.join(dir, `${name}-stand-${w}.webp`)); }
  return { w: Math.round(m.width / k), h: Math.round(m.height / k), widths, edge: null, v: createHash("sha1").update(last).digest("hex").slice(0, 8) };
}

const made = {}, todo = Object.entries(CUTS).filter(([name]) => images[name] && (!only.length || only.includes(name)));
await Promise.all([0, 1, 2].map(async () => { for (let t; (t = todo.shift()); ) made[`${t[0]}-stand`] = await cut(...t); }));
const now = { ...JSON.parse(await readFile(manifestFile, "utf8")), ...made };
await writeFile(manifestFile, JSON.stringify(Object.fromEntries(Object.entries(now).sort(([a], [b]) => a.localeCompare(b)))).replaceAll("},", "},\n") + "\n");
console.log(`${Object.keys(made).length} products cut free for the opening.`);
