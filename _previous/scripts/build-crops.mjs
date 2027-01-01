/** Draws the wheat seen in the journey and the split view, once, as three repeating pictures. */
import sharp from "sharp";

const f = (n) => n.toFixed(1);
// The same small seeded generator every time, so the crop never changes between builds.
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** A wheat plant in side view: stem, leaves, and an ear once it is old enough. */
function plant(x, y, tall, ear, r) {
  const lean = (r() - 0.5) * tall * 0.16, top = y - tall;
  const stem = `M${f(x)} ${f(y)}Q${f(x)} ${f(y - tall * 0.5)} ${f(x + lean)} ${f(top)}`;
  let leaf = "", grain = "", awn = "";
  for (let i = 0; i < 3; i++) {
    const t = 0.25 + i * 0.2, s = r() > 0.5 ? 1 : -1, ly = y - tall * t, lx = x + lean * t * t, l = tall * (0.2 + r() * 0.12);
    leaf += `M${f(lx)} ${f(ly)}Q${f(lx + s * l * 0.5)} ${f(ly - l * 0.85)} ${f(lx + s * l)} ${f(ly - l * 0.1)}Q${f(lx + s * l * 0.5)} ${f(ly - l * 0.62)} ${f(lx)} ${f(ly + 2)}Z`;
  }
  if (ear) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const gy = top + tall * 0.02 - i * tall * 0.026, k = tall * 0.018 * (1 - Math.abs(i - 2) * 0.09), gx = x + lean + s * k * 0.75;
    grain += `M${f(gx - s * k * 0.4)} ${f(gy + k)}Q${f(gx + s * k * 1.3)} ${f(gy)} ${f(gx + s * k * 0.5)} ${f(gy - k * 1.7)}Q${f(gx - s * k * 0.7)} ${f(gy - k * 0.6)} ${f(gx - s * k * 0.4)} ${f(gy + k)}Z`;
    awn += `M${f(gx + s * k * 0.5)} ${f(gy - k * 1.7)}l${f(s * tall * 0.035)} ${f(-tall * 0.11)}`;
  }
  return { stem, leaf, grain, awn };
}

const W = 900;
async function tile(name, { tall, gap, ear, green, seed }) {
  const H = Math.round(tall * 1.3), r = seeded(seed), o = { stem: "", leaf: "", grain: "", awn: "" };
  for (let x = 0; x < W; x += gap * (0.6 + r() * 0.8)) {
    const p = plant(x, H, tall * (0.86 + r() * 0.24), ear, r);
    for (const k in o) o[k] += p[k];
  }
  const art = `<path d="${o.leaf}" fill="${green ? "#8ba36d" : "#cdb27a"}"/><path d="${o.stem}" fill="none" stroke="${green ? "#75925d" : "#c0a266"}" stroke-width="2"/><path d="${o.awn}" fill="none" stroke="#dcc58f" stroke-width="1"/><path d="${o.grain}" fill="${green ? "#a9b276" : "#c79c50"}"/>`;
  // Drawn three times side by side, so plants that lean over the edge meet their other half.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 1.6}" height="${H * 1.6}" viewBox="0 0 ${W} ${H}">${[-W, 0, W].map((d) => `<g transform="translate(${d} 0)">${art}</g>`).join("")}</svg>`;
  const i = await sharp(Buffer.from(svg)).avif({ quality: 48, effort: 7 }).toFile(`public/scenes/${name}.avif`);
  console.log(name, i.width, i.height, `${i.size >> 10} KB`);
}
await tile("crop-ripe", { tall: 216, gap: 14, ear: true, green: false, seed: 31 });
await tile("crop-green", { tall: 180, gap: 15, ear: true, green: true, seed: 21 });
await tile("crop-young", { tall: 135, gap: 58, ear: false, green: true, seed: 11 });
