/**
 * Downloads every product image once into public/products/, then writes AVIF and
 * WebP copies at several widths into public/products/sizes/ plus a manifest the
 * site reads (src/data/images.generated.json).
 *
 *   npm run images            download anything missing, rebuild changed sizes
 *   npm run images -- --force download everything again
 *
 * To swap in a clean photo: replace public/products/{name}.webp (same name) and
 * run "npm run images". Local files are never overwritten without --force.
 */
import { mkdir, readFile, writeFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "public/products");
const sizeDir = path.join(outDir, "sizes");
const manifestFile = path.join(root, "src/data/images.generated.json");
const FORCE = process.argv.includes("--force");
const WIDTHS = [240, 480, 800, 1200];
const A = "https://fzevergreenagro.com/img/products/";
const W = "https://weightech-self.vercel.app/images/";

const list = JSON.parse(await readFile(path.join(root, "scripts/image-list.json"), "utf8"));
const jobs = [
  ...list.agriculture.map((n) => ({ name: n, url: `${A}${n}.webp` })),
  ...list.weighing.map((n) => ({ name: n, url: `${W}products/${n}.webp` })),
  ...list.showcase.map((n) => ({ name: `showcase-${n}`, url: `${W}showcase/${n}.webp` })),
];

await mkdir(sizeDir, { recursive: true });
const failed = [];
const manifest = {};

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

async function variants(name, file) {
  const src = await stat(file);
  const { width, height } = await sharp(file).metadata();
  const widths = WIDTHS.filter((w) => w < width);
  if (width <= WIDTHS.at(-1)) widths.push(width);
  for (const w of widths) {
    for (const [ext, opt] of [["avif", { quality: 55, effort: 3 }], ["webp", { quality: 78 }]]) {
      const out = path.join(sizeDir, `${name}-${w}.${ext}`);
      if (existsSync(out) && (await stat(out)).mtimeMs > src.mtimeMs) continue;
      await sharp(file).resize({ width: w })[ext](opt).toFile(out);
    }
  }
  manifest[name] = { w: width, h: height, widths, edge: await edgeColour(file) };
}

const queue = [...jobs];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let job; (job = queue.shift()); ) {
      try {
        await variants(job.name, await download(job));
      } catch (e) {
        failed.push(`${job.name}  ${job.url}  ${e.message}`);
      }
    }
  }),
);

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await mkdir(path.dirname(manifestFile), { recursive: true });
await writeFile(manifestFile, JSON.stringify(sorted, null, 0).replaceAll("},", "},\n") + "\n");
console.log(`${Object.keys(manifest).length} of ${jobs.length} images ready.`);
if (failed.length) {
  console.log(`\nFailed (${failed.length}). The site shows a neutral placeholder for these:\n${failed.join("\n")}`);
  process.exitCode = 1;
}
