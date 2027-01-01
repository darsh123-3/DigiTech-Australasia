/** Makes web sizes of the pictures in /photos. Run after adding or replacing one: npm run photos */
import fs from "node:fs/promises";
import sharp from "sharp";

const sizes = [640, 1024, 1600, 2200];
await fs.mkdir("public/photos", { recursive: true });
const list = {};
// The opening picture is lifted a little: brighter and warmer, nothing added or removed.
const grade = (img, name) => (name.startsWith("paddock") ? img.modulate({ brightness: 1.22, saturation: 1.3 }).linear([1.06, 1, 0.93], [0, 0, 0]) : img);
const save = async (img, name) => {
  const { data, info } = await img.toBuffer({ resolveWithObject: true });
  const widths = [...new Set(sizes.map((w) => Math.min(w, info.width)))];
  await Promise.all(widths.flatMap((w) => [
    sharp(data).resize(w).avif({ quality: 50, effort: 5 }).toFile(`public/photos/${name}-${w}.avif`),
    sharp(data).resize(w).webp({ quality: 72 }).toFile(`public/photos/${name}-${w}.webp`),
  ]));
  list[name] = { w: info.width, h: info.height, widths };
};
for (const f of (await fs.readdir("photos")).filter((f) => f.endsWith(".jpg")).sort()) await save(grade(sharp(`photos/${f}`).rotate(), f), f.slice(0, -4));
// A tall cut of the opening picture for phones.
const m = await sharp("photos/paddock.jpg").metadata();
const w = Math.round(m.height * 0.72);
await save(grade(sharp("photos/paddock.jpg").extract({ left: 0, top: 0, width: w, height: m.height }), "paddock"), "paddock-tall");
await fs.writeFile("src/data/photos.generated.json", JSON.stringify(list, null, 1) + "\n");
console.log(Object.keys(list).join(", "));
