/** Draws the favicon set and the sharing picture from the wordmark outlines. */
import fs from "node:fs/promises";
import sharp from "sharp";

const art = JSON.parse(await fs.readFile("src/components/wordmark-paths.json", "utf8"));
const src = await fs.readFile("src/components/Wordmark.tsx", "utf8");
const GRAIN = src.match(/GRAIN = "([^"]+)"/)[1];
const R = 196, Y = -(art.xHeight + 300);
const i = art.line1.glyphs[1], x = (i.box[0] + i.box[2]) / 2;
const j = art.line1.glyphs[3], x2 = (j.box[0] + j.box[2]) / 2;
const mark = `<path d="${i.d}"/><g transform="translate(${x} ${Y}) rotate(-17)"><path d="${GRAIN}" fill="#f5a800"/></g>`;
const cy = (Y - 200) / 2;
const icon = (pad, r) => { const s = 1500 + pad * 2; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - s / 2} ${cy - s / 2} ${s} ${s}"><rect x="${x - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="${s * r}" fill="#1b2a41"/><g fill="#fff">${mark}</g></svg>`; };
await fs.writeFile("public/favicon.svg", icon(110, 0.16));
const png = (svg, n) => sharp(Buffer.from(svg), { density: 300 }).resize(n, n).png().toBuffer();
await fs.writeFile("public/apple-touch-icon.png", await png(icon(300, 0), 180));
await fs.writeFile("public/icon-512.png", await png(icon(420, 0), 512));
await fs.writeFile("public/icon-192.png", await png(icon(420, 0), 192));
// An .ico file is a small header in front of a PNG.
const p32 = await png(icon(60, 0.12), 32), h = Buffer.alloc(22);
h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h[6] = 32; h[7] = 32; h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(p32.length, 14); h.writeUInt32LE(22, 18);
await fs.writeFile("public/favicon.ico", Buffer.concat([h, p32]));
await fs.writeFile("public/site.webmanifest", JSON.stringify({ name: "DigiTech Australasia", short_name: "DigiTech Australasia", start_url: "/", display: "browser", background_color: "#e6ecee", theme_color: "#e6ecee", icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "any maskable" })) }, null, 2) + "\n");

const g1 = art.line1.glyphs, g2 = art.line2.glyphs, L = g1[0].box[0], W = g1.at(-1).box[2] - L, s2 = W / (g2.at(-1).box[2] - g2[0].box[0]);
const k = 1040 / W;
const field = await sharp("public/scenes/field-wide.webp").resize(1200, 250, { fit: "cover", position: "top" }).png().toBuffer();
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#dfe7ea"/><stop offset=".6" stop-color="#f1ece0"/><stop offset=".8" stop-color="#f6e8c9"/></linearGradient></defs><rect width="1200" height="630" fill="url(#s)"/><rect y="440" width="1200" height="190" fill="#c9ad72"/><g fill="#13211f" transform="translate(${80 - L * k} 264) scale(${k})">${g1.map((g) => `<path d="${g.d}"/>`).join("")}<g transform="translate(${x} ${Y}) rotate(-17)"><path d="${GRAIN}" fill="#f5a800"/></g><circle cx="${x2}" cy="${Y}" r="${R}"/><g transform="translate(${L - g2[0].box[0] * s2} 1330) scale(${s2})">${g2.map((g) => `<path d="${g.d}"/>`).join("")}</g></g></svg>`;
await sharp(Buffer.from(og)).composite([{ input: field, left: 0, top: 440 }]).png({ palette: true, quality: 90 }).toFile("public/og.png");
console.log("icons and og.png written");
