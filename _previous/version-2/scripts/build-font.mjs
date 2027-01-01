/**
 * Subsets Anek Latin (variable, weight + width) and draws the wordmark outlines
 * from the same typeface.   npm run fonts
 * Source: assets/AnekLatin.ttf (SIL Open Font Licence, see assets/OFL.txt)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import subsetFont from "subset-font";
import opentype from "opentype.js";

const root = path.resolve(import.meta.dirname, "..");
const src = await readFile(path.join(root, "assets/AnekLatin.ttf"));
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");
const chars = ascii + "ı°µμ±×÷–—‘’“”…≤≥−²³₂·•→←↑↓½¼©®™éèēāīōūĀĒĪŌŪΩ∙\u00a0\u202f";

await mkdir(path.join(root, "public/fonts"), { recursive: true });
const full = await subsetFont(src, chars, { targetFormat: "woff2" });
await writeFile(path.join(root, "public/fonts/anek-latin.woff2"), full);

const cut = async (text, wght, wdth) => {
  const buf = await subsetFont(src, text, { targetFormat: "truetype", variationAxes: { wght, wdth } });
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
const draw = (font, text, tracking = 0) => {
  let x = 0;
  const glyphs = [...text].map((ch, i, all) => {
    const g = font.charToGlyph(ch);
    const b = g.getBoundingBox();
    const out = { ch, x, adv: g.advanceWidth, d: g.getPath(x, 0, font.unitsPerEm).toPathData(1), box: [x + b.x1, -b.y2, x + b.x2, -b.y1] };
    const next = all[i + 1] && font.charToGlyph(all[i + 1]);
    x += g.advanceWidth + (next ? font.getKerningValue(g, next) : 0) + tracking;
    return out;
  });
  return { glyphs, width: x - tracking };
};

const big = await cut("DigıTech", 800, 115);
const small = await cut("Australasia", 560, 125);
const line1 = draw(big, "DıgıTech");
const line2 = draw(small, "Australasia");
const out = { upm: big.unitsPerEm, line1, line2, iBox: line1.glyphs[1].box, xHeight: -line1.glyphs[1].box[1], cap: -line1.glyphs[0].box[1] };
await writeFile(path.join(root, "src/components/wordmark-paths.json"), JSON.stringify(out));
const missing = [...new Set(chars)].filter((c) => !opentype.parse(src.buffer.slice(src.byteOffset, src.byteOffset + src.byteLength)).charToGlyphIndex(c));
console.log(`font ${(full.length / 1024).toFixed(1)} KB, wordmark ${out.line1.width} / ${out.line2.width} upm ${out.upm} x-height ${out.xHeight} cap ${out.cap}`);
console.log("not in the font:", missing.join(" ") || "none");
