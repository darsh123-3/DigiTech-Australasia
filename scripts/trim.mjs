/**
 * Where the product itself is inside each cut-out photo: left, top, width and height as shares of the picture.
 * The home page uses it to stand every product on the ground at a good size. Runs at the end of `npm run images`.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const images = JSON.parse(await readFile(path.join(root, "src/data/images.generated.json"), "utf8")), out = {};
for (const [name, i] of Object.entries(images)) {
  const width = i.widths.find((w) => w >= 480) ?? i.widths.at(-1);
  const { data, info } = await sharp(path.join(root, `public/products/sizes/${name}-${width}.webp`)).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, across = new Uint32Array(w), down = new Uint32Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[y * w + x] > 90) { across[x]++; down[y]++; }
  const first = (a) => a.findIndex((n) => n > 1), last = (a) => a.length - 1 - [...a].reverse().findIndex((n) => n > 1);
  const l = first(across), r = last(across) + 1, t = first(down), b = last(down) + 1;
  if (l > 1 || t > 1 || w - r > 1 || h - b > 1) out[name] = [l / w, t / h, (r - l) / w, (b - t) / h].map((n) => +n.toFixed(3));
}
await writeFile(path.join(root, "src/data/trim.generated.json"), JSON.stringify(out).replaceAll("],", "],\n") + "\n");
