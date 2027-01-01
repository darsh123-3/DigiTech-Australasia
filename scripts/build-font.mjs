/**
 * Subsets Anek Latin (variable, weight + width).   npm run fonts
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

const missing = [...new Set(chars)].filter((c) => !opentype.parse(src.buffer.slice(src.byteOffset, src.byteOffset + src.byteLength)).charToGlyphIndex(c));
console.log(`font ${(full.length / 1024).toFixed(1)} KB`);
console.log("not in the font:", missing.join(" ") || "none");
