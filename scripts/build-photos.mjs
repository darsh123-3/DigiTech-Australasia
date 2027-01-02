/** Makes web sizes of the pictures in /photos. Run after adding or replacing one: npm run photos (or npm run photos -- --only=wheat,silos) */
import fs from "node:fs/promises";
import sharp from "sharp";

const sizes = [640, 1024, 1600, 2200];
await fs.mkdir("public/photos", { recursive: true });
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const wanted = (name) => !only || only.includes(name);
const list = only ? JSON.parse(await fs.readFile("src/data/photos.generated.json", "utf8")) : {};
// The opening picture and the wheat are lifted a little: brighter and warmer, nothing added or removed.
const grade = (img, name) => (name.startsWith("paddock") ? img.modulate({ brightness: 1.22, saturation: 1.3 }).linear([1.06, 1, 0.93], [0, 0, 0]) : name.startsWith("wheat") ? img.modulate({ brightness: 1.2, saturation: 1.1 }) : img);
const save = async (img, name) => {
  const { data, info } = await img.toBuffer({ resolveWithObject: true });
  const widths = [...new Set(sizes.map((w) => Math.min(w, info.width)))];
  await Promise.all(widths.flatMap((w) => [
    sharp(data).resize(w).avif({ quality: 50, effort: 5 }).toFile(`public/photos/${name}-${w}.avif`),
    sharp(data).resize(w).webp({ quality: 72 }).toFile(`public/photos/${name}-${w}.webp`),
  ]));
  await sharp(data).resize(160).webp({ quality: 70 }).toFile(`public/photos/${name}-160.webp`); // for small buttons
  list[name] = { w: info.width, h: info.height, widths };
};
for (const f of (await fs.readdir("photos")).filter((f) => f.endsWith(".jpg") && wanted(f.slice(0, -4))).sort()) await save(grade(sharp(`photos/${f}`).rotate(), f), f.slice(0, -4));
// A tall cut of the opening picture for phones.
const m = await sharp("photos/paddock.jpg").metadata();
const w = Math.round(m.height * 0.72);
if (wanted("paddock-tall")) await save(grade(sharp("photos/paddock.jpg").extract({ left: 0, top: 0, width: w, height: m.height }), "paddock"), "paddock-tall");
// Real training rooms from the client's product photos. "lab" is clear. The "-soft" ones are out of focus, like a room behind a subject, and only ever stand behind a product.
const room = (f) => sharp(`photos/products/${f}.webp`).flatten({ background: "#fff" });
if (wanted("lab")) await save(room("advanced-plc-hmi-training-kit"), "lab");
if (wanted("lab-soft")) await save(room("cnc-simulation-lab").resize(2000).blur(9).modulate({ brightness: 0.92 }), "lab-soft");
if (wanted("panels-soft")) await save(room("advanced-plc-hmi-training-kit").resize(2000, 1250, { position: "centre" }).blur(9).modulate({ brightness: 0.9 }), "panels-soft");
if (wanted("bench-soft")) await save(room("advanced-plc-hmi-training-kit").extract({ left: 520, top: 380, width: 557, height: 348 }).flop().resize(2000).blur(13).modulate({ brightness: 0.86 }), "bench-soft");
// The conveyor hall, out of focus, behind small instruments and load cells.
if (wanted("plant-soft")) await save(grade(sharp("photos/conveyor.jpg").rotate(), "conveyor").resize(2000).blur(11).modulate({ brightness: 0.88 }), "plant-soft");
await fs.writeFile("src/data/photos.generated.json", JSON.stringify(list, null, 1) + "\n");
console.log(Object.keys(list).join(", "));
