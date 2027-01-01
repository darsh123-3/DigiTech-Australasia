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
import { mkdir, readFile, writeFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { backdrop, clearBackdrop, clearWhite, finish, rowBackdrop } from "./cut-out.mjs";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "photos/products");
const sizeDir = path.join(root, "public/products/sizes");
const manifestFile = path.join(root, "src/data/images.generated.json");
const FORCE = process.argv.includes("--force");
const WIDTHS = [240, 480, 800, 1200, 1600];
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(","); // redo a few, whatever their dates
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
  ...list.showcase.map((n) => ({ name: `showcase-${n}`, url: `${W}showcase/${n}.webp` })),
];

await mkdir(outDir, { recursive: true });
await mkdir(sizeDir, { recursive: true });
const failed = [];
const manifest = ONLY ? JSON.parse(await readFile(manifestFile, "utf8")) : {};

async function download({ name, url }) {
  const file = path.join(outDir, `${name}.webp`);
  if (existsSync(file) && !FORCE) return file;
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

const cutter = await stat(path.join(import.meta.dirname, "cut-out.mjs"));
const near = (hex, to) => hex && [1, 3, 5].every((i) => Math.abs(parseInt(hex.slice(i, i + 2), 16) - parseInt(to.slice(i, i + 2), 16)) < 5);
const GREEN = "#edf5ea";
let plate; // the farm photos' shared backdrop, worked out once
const farm = new Set(list.agriculture);
/** Products photographed in a real place. Never cut out: the site shows the whole photo, and softly carries it on to the sides. */
const SCENE = new Set(["4g-valve-controller", "greenhouse-climate-controller", "pocket-soil-sensor", "irrigation-controller", "fertigation-controller", "lysimeter", "gauge-tensiometer", "digital-penetrometer", "gas-sensor", "insect-trapper", "temperature-humidity-sensor", "wt-gm02-weighing-indicator", "wt-gmt-p1-weighing-transmitter", "wt-t3-weighing-indicator"]);

/** On white, but with the product touching the edge, so the edge colour alone does not show it. */
const ON_WHITE = new Set(["wt-e11-e01-e21-belt-loss-in-weight-weighfeeder-controller"]);
/** What lies around a scene photo: its own outermost pixels, drawn outwards and softened. 5 times as wide, 2.2 times as tall. */
async function surroundings(name, file) {
  const small = await sharp(file).flatten({ background: "#fff" }).resize({ width: 120 }).blur(1.6).png().toBuffer(), { width: w, height: h } = await sharp(small).metadata();
  const wide = await sharp(small).extend({ left: w * 2, right: w * 2, top: Math.round(h * 0.6), bottom: Math.round(h * 0.6), extendWith: "copy" }).png().toBuffer();
  await sharp(wide).blur(4).webp({ quality: 80 }).toFile(path.join(sizeDir, `${name}-soft.webp`));
}

/** The photo with its plain background cleared, or null when it should stay as it is. */
async function cleared(name, file) {
  if (SCENE.has(name)) return null;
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
  const s = await stat(source), src = { mtimeMs: Math.max(s.mtimeMs, cutter.mtimeMs) };
  const cut = (await cleared(name, source)) ?? source, edge = await edgeColour(cut);
  let { width, height } = await sharp(cut).metadata(); // the site is told the true size of the photo
  let file = await finish(cut, edge === null), full = (await sharp(file).metadata()).width;
  if (framing[name]) {
    file = await frame(file, framing[name], full / width);
    [, , width, height] = framing[name];
    full = (await sharp(file).metadata()).width;
  }
  if (SCENE.has(name)) await surroundings(name, file);
  const widths = WIDTHS.filter((w) => w < full);
  if (full <= WIDTHS.at(-1)) widths.push(full);
  for (const w of widths) {
    for (const [ext, opt] of [["avif", { quality: 60, effort: 3 }], ["webp", { quality: 82 }]]) {
      const out = path.join(sizeDir, `${name}-${w}.${ext}`);
      if (!ONLY && existsSync(out) && (await stat(out)).mtimeMs > src.mtimeMs) continue;
      await sharp(file).resize({ width: w })[ext](opt).toFile(out);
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
  const file = await finish(await cleared(name, cleaned(path.join(outDir, `${name}.webp`))), true);
  const cut = await sharp(file).trim({ background: "#00000000", threshold: 40 }).png().toBuffer();
  const { width, height } = await sharp(cut).metadata(), widths = [240, 480].filter((w) => w < width);
  widths.push(width);
  for (const w of widths) {
    await sharp(cut).resize({ width: w }).avif({ quality: 62, effort: 4 }).toFile(path.join(sizeDir, `${name}-close-${w}.avif`));
    await sharp(cut).resize({ width: w }).webp({ quality: 84 }).toFile(path.join(sizeDir, `${name}-close-${w}.webp`));
  }
  manifest[`${name}-close`] = { w: width, h: height, widths, edge: null };
}

const queue = jobs.filter((j) => (!ONLY || ONLY.includes(j.name)));
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let job; (job = queue.shift()); ) {
      try {
        await variants(job.name, cleaned(await download(job)));
      } catch (e) {
        failed.push(`${job.name}  ${job.url}  ${e.message}`);
      }
    }
  }),
);

for (const n of CLOSE) if (!ONLY || ONLY.includes(n)) await closeUp(n);
// A short stamp of the picture itself. It goes in the address, so browsers fetch a changed picture at once.
for (const [name, i] of Object.entries(manifest)) i.v = createHash("sha1").update(await readFile(path.join(sizeDir, `${name}-${i.widths.at(-1)}.webp`))).digest("hex").slice(0, 8);
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await mkdir(path.dirname(manifestFile), { recursive: true });
await writeFile(manifestFile, JSON.stringify(sorted, null, 0).replaceAll("},", "},\n") + "\n");
console.log(`${Object.keys(manifest).length} images ready.`);
if (failed.length) {
  console.log(`\nFailed (${failed.length}). The site shows a neutral placeholder for these:\n${failed.join("\n")}`);
  process.exitCode = 1;
}
