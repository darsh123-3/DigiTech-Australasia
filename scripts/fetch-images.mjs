/**
 * Downloads every product image once into photos/products/ (never published), then writes
 * AVIF and WebP copies at several widths into public/products/sizes/ plus a manifest the
 * site reads (src/data/images.generated.json).
 *
 * framing.json holds the part of each photo the site shows: [left, top, width, height] in
 * pixels of the original. It is used where
 * the maker's badge sits beside the product: the frame holds the product and leaves the badge out.
 * A photo without a line here is shown in full.
 *
 *   npm run images            download anything missing, rebuild changed sizes
 *   npm run images -- --force download everything again
 *
 * To swap in a clean photo: replace photos/products/{name}.webp (same name), take its
 * line out of framing.json and run "npm run images -- --only={name}". Local files are never overwritten without --force.
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile, stat, utimes } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { outlined, backdrop, clearBackdrop, clearWhite, finish, rowBackdrop, tidy } from "./cut-out.mjs";

const root = path.resolve(import.meta.dirname, "..");
sharp.concurrency(2); // three photos at a time with two threads each: the computer stays usable meanwhile
const outDir = path.join(root, "photos/products");
const sizeDir = path.join(root, "public/products/sizes");
const manifestFile = path.join(root, "src/data/images.generated.json");
const FORCE = process.argv.includes("--force");
const WIDTHS = [240, 480, 800, 1200, 1600];
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(","); // redo a few, whatever their dates
const FRESH = process.argv.includes("--keep"); // with --only: leave sizes that are already newer than their photo
const A = "https://fzevergreenagro.com/img/products/";
const W = "https://weightech-self.vercel.app/images/";

const list = JSON.parse(await readFile(path.join(root, "scripts/image-list.json"), "utf8"));
const framingFile = path.join(root, "scripts/framing.json");
const framing = JSON.parse(await readFile(framingFile, "utf8"));
/** The copy without the maker's logo, where remove-logos.mjs made one. */
const cleaned = (file) => { const copy = path.join(root, "photos/clean", path.basename(file)); return existsSync(copy) ? copy : file; };
const jobs = [
  ...list.agriculture.map((n) => ({ name: n, url: `${A}${n}.webp` })),
  ...list.weighing.map((n) => ({ name: n, url: `${W}products/${n}.webp` })),
  // Pictures the client sent us. They have no address: the original has to be in photos/products.
  ...list.client.map((n) => ({ name: n })),
  ...list.showcase.map((n) => ({ name: `showcase-${n}`, url: `${W}showcase/${n}.webp` })),
];

await mkdir(outDir, { recursive: true });
await mkdir(sizeDir, { recursive: true });
const failed = [];
const manifest = ONLY ? JSON.parse(await readFile(manifestFile, "utf8")) : {};

async function download({ name, url }) {
  const file = path.join(outDir, `${name}.webp`);
  if (existsSync(file) && (!FORCE || !url)) return file;
  if (!url) throw new Error("the client's photo is missing from photos/products");
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (!(res.headers.get("content-type") ?? "").startsWith("image/")) throw new Error("not an image");
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
  return file;
}

/** Edge colour of an opaque photo, so its panel can match. Null if the photo is a cut-out. */
async function edgeColour(file) {
  const { data, info } = await sharp(file).ensureAlpha().resize(64, 64, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  const at = (x, y) => [...data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 4)];
  const pts = [at(1, 1), at(62, 1), at(1, 32), at(62, 32), at(1, 50), at(32, 1)];
  if (pts.filter((p) => p[3] < 40).length >= 3) return null;
  const mid = [0, 1, 2].map((c) => pts.map((p) => p[c]).sort((a, b) => a - b)[3]);
  return "#" + mid.map((v) => v.toString(16).padStart(2, "0")).join("");
}

/** Writes beside the old file, then swaps. Waits and tries again while a dev server or a build is reading it (Windows refuses then). */
async function save(picture, out) {
  const data = await picture.toBuffer();
  for (let n = 1; ; n++) {
    try { await writeFile(`${out}.part`, data); await rename(`${out}.part`, out); return; }
    catch (e) { if (n === 12) { await rm(`${out}.part`, { force: true }); throw e; } await new Promise((r) => setTimeout(r, 120 * n)); }
  }
}

const cutter = { mtimeMs: Math.max(...(await Promise.all(["cut-out.mjs", "enhance.mjs"].map((n) => stat(path.join(import.meta.dirname, n))))).map((s) => s.mtimeMs)) };
const near = (hex, to) => hex && [1, 3, 5].every((i) => Math.abs(parseInt(hex.slice(i, i + 2), 16) - parseInt(to.slice(i, i + 2), 16)) < 5);
const GREEN = "#edf5ea";
let plate; // the farm photos' shared backdrop, worked out once
const farm = new Set(list.agriculture);
/** Products photographed in a real place. Never cut out: the site shows the whole photo, and softly carries it on to the sides. */
const SCENE = new Set(["4g-valve-controller", "greenhouse-climate-controller", "irrigation-controller", "fertigation-controller", "lysimeter", "gauge-tensiometer", "digital-penetrometer", "gas-sensor", "insect-trapper", "temperature-humidity-sensor", "wt-gm02-weighing-indicator", "wt-gmt-p1-weighing-transmitter",
  "3d-printers", "advanced-plc-hmi-training-kit", "automation-lab", "cnc-mill", "cnc-simulation-lab", "cobot-training-cell", "electro-hydraulic-trainer-kit", "handling-robot-training-cell", "industry-4-platform", "mechatronics-line", "mig-welding-robot-training-cell", "mobile-robots", "pcb-milling-machine", "plated-through-hole", "scara-robot-training-cell", "sensor-trainer-kit", "servo-motor-drive-kit", "smart-factory", "vfd-two-axis-plotter-kit"]);

/** On white, but with the product touching the edge, so the edge colour alone does not show it. */
const ON_WHITE = new Set(["apf-09y", "wt-e11-e01-e21-belt-loss-in-weight-weighfeeder-controller"]);
/** Circuit boards photographed from above, edge to edge: shown as a loose board, with a little air and slightly rounded corners. */
const BOARD = new Set(list.client.filter((n) => n.startsWith("micro")));
async function loose(name, file) {
  const m = await sharp(file).metadata(), [x, y, w, h] = framing[name] ?? [0, 0, m.width, m.height], pad = Math.round(Math.max(w, h) * 0.03), r = Math.round(Math.max(w, h) * 0.012);
  const shape = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}"/></svg>`);
  const part = await sharp(file).ensureAlpha().extract({ left: x, top: y, width: w, height: h }).composite([{ input: shape, blend: "dest-in" }]).png().toBuffer();
  return sharp(part).extend({ left: pad, right: pad, top: pad, bottom: pad, background: "#00000000" }).png().toBuffer();
}
/** What lies around a scene photo: its own outermost pixels, drawn outwards and softened. 5 times as wide, 2.2 times as tall. */
async function surroundings(name, file) {
  const small = await sharp(file).flatten({ background: "#fff" }).resize({ width: 120 }).blur(1.6).png().toBuffer(), { width: w, height: h } = await sharp(small).metadata();
  const wide = await sharp(small).extend({ left: w * 2, right: w * 2, top: Math.round(h * 0.6), bottom: Math.round(h * 0.6), extendWith: "copy" }).png().toBuffer();
  await save(sharp(wide).blur(4).webp({ quality: 80 }), path.join(sizeDir, `${name}-soft.webp`));
}

/** The photo with its plain background cleared, or null when it should stay as it is. */
async function cleared(name, file) {
  if (SCENE.has(name)) return null;
  if (BOARD.has(name)) return loose(name, file);
  const shape = await outlined(name, file);
  if (shape) return shape;
  const edge = await edgeColour(file);
  if (name === "weather-station") return clearBackdrop(name, file, await rowBackdrop(file));
  if (farm.has(name)) {
    if (!near(edge, GREEN)) return null;
    plate ??= (async () => {
      const files = [];
      for (const n of list.agriculture) { const f = path.join(outDir, `${n}.webp`); if (existsSync(f) && near(await edgeColour(f), GREEN)) files.push(f); }
      return backdrop(files);
    })();
    return clearBackdrop(name, file, await plate);
  }
  return ON_WHITE.has(name) || near(edge, "#ffffff") ? clearWhite(name, file) : null;
}

async function variants(name, source) {
  const ready = path.join(root, `photos/ready/${name}.webp`); // made by retouch.mjs: only the sizes are left to do
  if (existsSync(ready)) return sizesOf(name, ready, (await stat(ready)).mtimeMs, await sharp(ready).metadata());
  const s = await stat(source), src = { mtimeMs: Math.max(s.mtimeMs, cutter.mtimeMs) };
  source = await tidy(name, source);
  const cut = (await cleared(name, source)) ?? source, seeThrough = !(await sharp(cut).stats()).isOpaque;
  const edge = seeThrough ? null : await edgeColour(cut); // a product that touches the sides of its picture can still be a cut-out
  let { width, height } = await sharp(cut).metadata(); // the site is told the true size of the photo
  let file = await finish(cut, seeThrough), full = (await sharp(file).metadata()).width;
  if (framing[name] && !BOARD.has(name)) {
    file = await frame(file, framing[name], full / width);
    [, , width, height] = framing[name];
    full = (await sharp(file).metadata()).width;
  }
  if (SCENE.has(name)) await surroundings(name, file);
  await sizesOf(name, file, src.mtimeMs, { width, height }, edge);
}

async function sizesOf(name, file, madeAt, { width, height }, edge = null) {
  const full = (await sharp(file).metadata()).width, widths = WIDTHS.filter((w) => w < full);
  if (full <= WIDTHS.at(-1)) widths.push(full);
  // A photo that comes out exactly as it was needs no new sizes. One WebP copy is compared; the AVIF copies are what takes the time.
  const files = widths.flatMap((w) => ["avif", "webp"].map((e) => path.join(sizeDir, `${name}-${w}.${e}`)));
  if (!FORCE && !ONLY && files.every((f) => existsSync(f)) && (await Promise.all(files.map((f) => stat(f)))).some((s) => s.mtimeMs <= madeAt)) {
    const probe = path.join(sizeDir, `${name}-${widths.at(-1)}.webp`), now = await sharp(file).resize({ width: widths.at(-1) }).webp({ quality: 88, smartSubsample: true }).toBuffer();
    if (now.equals(await readFile(probe))) for (const f of files) if ((await stat(f)).mtimeMs <= madeAt) await utimes(f, new Date(), new Date());
  }
  for (const w of widths) {
    for (const [ext, opt] of [["avif", { quality: 68, effort: 4 }], ["webp", { quality: 88, smartSubsample: true }]]) {
      const out = path.join(sizeDir, `${name}-${w}.${ext}`);
      if ((!ONLY || FRESH) && existsSync(out) && (await stat(out)).mtimeMs > madeAt) continue;
      await save(sharp(file).resize({ width: w })[ext](opt), out);
    }
  }
  manifest[name] = { w: width, h: height, widths, edge, ...(SCENE.has(name) && { scene: true }) };
}

/** One rectangle of the photo. */
async function frame(file, [x, y, w, h], k) {
  const m = await sharp(file).metadata(), box = [x, y, x + w, y + h].map((v) => Math.round(v * k));
  const l = Math.max(0, box[0]), t = Math.max(0, box[1]), r = Math.min(m.width, box[2]), b = Math.min(m.height, box[3]);
  const part = await sharp(file).ensureAlpha().extract({ left: l, top: t, width: r - l, height: b - t }).png().toBuffer();
  return sharp(part).extend({ left: l - box[0], top: t - box[1], right: box[2] - r, bottom: box[3] - b, background: "#00000000" }).png().toBuffer();
}

/** The same pictures without the empty backdrop, for the opening of the home page. */
const CLOSE = ["solenoid-valve", "4g-soil-sensor"];
async function closeUp(name) {
  const ready = path.join(root, `photos/ready/${name}.webp`); // made by retouch.mjs
  const file = existsSync(ready) ? ready : await finish(await cleared(name, cleaned(path.join(outDir, `${name}.webp`))), true);
  const cut = await sharp(file).trim({ background: "#00000000", threshold: 40 }).png().toBuffer();
  const { width, height } = await sharp(cut).metadata(), widths = [240, 480, 900].filter((w) => w < width * 0.8);
  widths.push(width);
  for (const w of widths) {
    await save(sharp(cut).resize({ width: w }).avif({ quality: 68, effort: 4 }), path.join(sizeDir, `${name}-close-${w}.avif`));
    await save(sharp(cut).resize({ width: w }).webp({ quality: 88, smartSubsample: true }), path.join(sizeDir, `${name}-close-${w}.webp`));
  }
  manifest[`${name}-close`] = { w: width, h: height, widths, edge: null };
}

const queue = jobs.filter((j) => (!ONLY || ONLY.includes(j.name)));
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let job; (job = queue.shift()); ) {
      try {
        await variants(job.name, cleaned(await download(job)));
      } catch (e) {
        failed.push(`${job.name}  ${job.url ?? ""}  ${e.message}`);
      }
    }
  }),
);

for (const n of CLOSE) if (!ONLY || ONLY.includes(n)) await closeUp(n);
// A short stamp of the picture itself. It goes in the address, so browsers fetch a changed picture at once.
for (const [name, i] of Object.entries(manifest)) if (!ONLY || ONLY.includes(name) || !i.v) i.v = createHash("sha1").update(await readFile(path.join(sizeDir, `${name}-${i.widths.at(-1)}.webp`))).digest("hex").slice(0, 8);
if (ONLY) { const now = JSON.parse(await readFile(manifestFile, "utf8")); for (const n of Object.keys(now)) if (!ONLY.some((o) => n === o || n === `${o}-close`)) manifest[n] = now[n]; } // another run may have added some meanwhile
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await mkdir(path.dirname(manifestFile), { recursive: true });
for (let n = 1; ; n++) try { await writeFile(manifestFile, JSON.stringify(sorted, null, 0).replaceAll("},", "},\n") + "\n"); break; } catch (e) { if (n > 20) throw e; await new Promise((ok) => setTimeout(ok, 250)); } // another program may be reading it
// Sizes this script made earlier and no page asks for any more.
if (!failed.length) {
  const wanted = new Set(Object.entries(manifest).flatMap(([n, i]) => [...i.widths.flatMap((w) => [`${n}-${w}.avif`, `${n}-${w}.webp`]), ...(i.scene ? [`${n}-soft.webp`] : [])]));
  const stale = (await readdir(sizeDir)).filter((f) => /-(\d+|soft)\.(avif|webp)$/.test(f) && !wanted.has(f) && jobs.some((j) => f.startsWith(j.name) && (!ONLY || ONLY.includes(j.name))));
  for (const f of stale) await rm(path.join(sizeDir, f), { force: true });
  if (stale.length) console.log(`${stale.length} old sizes removed.`);
}
await import("./stand.mjs"); // after the full photos, because it cuts from them
await import("./trim.mjs");
console.log(`${Object.keys(manifest).length} images ready.`);
if (failed.length) {
  console.log(`\nFailed (${failed.length}). The site shows a neutral placeholder for these:\n${failed.join("\n")}`);
  process.exitCode = 1;
}
