/** Draws the favicon set and the sharing picture from the logo outlines. */
import fs from "node:fs/promises";
import sharp from "sharp";

const art = JSON.parse(await fs.readFile("src/components/logo-paths.json", "utf8"));
// The mark alone, on white, with room around it. pad: how much, in the logo's own units.
const mark = `<g fill-rule="evenodd"><path d="${art.markInk}" fill="#081a37"/><path d="${art.markHot}" fill="#fd6214"/></g>`;
const icon = (pad, r) => { const s = art.markW + pad * 2, x = -pad, y = (art.h - s) / 2; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${s} ${s}"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * r}" fill="#fff"/>${mark}</svg>`; };
await fs.writeFile("public/favicon.svg", icon(20, 0.16));
const png = (svg, n) => sharp(Buffer.from(svg), { density: 300 }).resize(n, n).png().toBuffer();
await fs.writeFile("public/apple-touch-icon.png", await png(icon(48, 0), 180));
await fs.writeFile("public/icon-512.png", await png(icon(72, 0), 512));
await fs.writeFile("public/icon-192.png", await png(icon(72, 0), 192));
// An .ico file is a small header in front of a PNG.
const p32 = await png(icon(8, 0.12), 32), h = Buffer.alloc(22);
h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h[6] = 32; h[7] = 32; h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(p32.length, 14); h.writeUInt32LE(22, 18);
await fs.writeFile("public/favicon.ico", Buffer.concat([h, p32]));
await fs.writeFile("public/site.webmanifest", JSON.stringify({ name: "DigiTech Australasia", short_name: "DigiTech Australasia", start_url: "/", display: "browser", background_color: "#f3f7fd", theme_color: "#f3f7fd", icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "any maskable" })) }, null, 2) + "\n");

const k = 1000 / art.w, [lx, ly, lw, lh] = art.line;
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#081330" opacity=".72"/><g fill-rule="evenodd" transform="translate(100 ${315 - art.h * k / 2}) scale(${k})"><path d="${art.markInk + art.nameInk}" fill="#f3f7ff"/><path d="${art.markHot + art.nameHot}" fill="#fd6214"/><path d="${art.sub}" fill="#c3cfe6"/><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="#c3cfe6" opacity=".6"/></g></svg>`;
await sharp("photos/irrigator-dusk.jpg").resize(1200, 630, { fit: "cover" }).composite([{ input: Buffer.from(og) }]).png({ palette: true, quality: 85 }).toFile("public/og.png");
console.log("icons and og.png written");
