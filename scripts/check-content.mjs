/** Reads every finished page and stops on wording the business has not confirmed. Run after a build. */
import fs from "node:fs/promises";
import path from "node:path";

const out = "build/client";
const banned = [
  [/australian[- ]made|locally (made|manufactured)|made in australia/i, "origin claim"],
  [/trade[- ]approved|legal for trade|suitable for trade|approved for trade|NMI[- ]approved/i, "trade approval claim"],
  [/\bOIML\b|\bCE (mark|certified|approved)|\bRCM\b (mark|compliant|certified|approved)|\bATEX\b|\bIECEx\b/i, "certificate claim"],
  [/accuracy (class|grade)|class (III|II|C3)\b/i, "accuracy class"],
  [/hazardous area|explosion[- ]proof|intrinsically safe/i, "hazardous area claim"],
  [/25\+ years|150\+ clients|years of experience|trusted by|award[- ]winning|satisfied customers/i, "borrowed or invented proof"],
  [/works? on (the )?(telstra|optus|vodafone|australian (mobile )?network)/i, "4G network claim"],
  [/revolutioni[sz]e|cutting[- ]edge|seamless|empower|\bunlock|next[- ]gen|solutions for tomorrow/i, "banned word"],
  [/to be confirmed|\[TBC|lorem ipsum|undefined|\bNaN\b|\[object/i, "placeholder or broken text"],
  [/(evergreen|weightec|weightech|pratik|indiamart|powertek|\bTAS\b|microembedded|fpgatech|hytech|booster|thy[- ]?speed|pf maestro|data-?bridge|vajra)/i, "maker name (the client asked for DigiTech Australasia only)"],
  [/₹|\bRs\.? ?\d|\$\d/, "price"],
  [/0419 ?382|61419382|kvjoshi|Bluemist|Lyndhurst/i, "old contact details"],
  [/DigiTech(?! Australasia)(?!\s*<)/, "short brand name"],
];
// Sentences that say something is NOT claimed are allowed.
const allowed = /not (yet )?(been )?confirmed|confirm(ed)? .{0,60}(before|first)|ask us|have not|do not|cannot|can't|not suitable|until/i;

async function* html(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* html(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}
const seen = new Map();
let pages = 0;
const titles = new Map(), descriptions = new Map();
for await (const file of html(out)) {
  pages++;
  const src = await fs.readFile(file, "utf8");
  const t = src.match(/<title>(.*?)<\/title>/)?.[1], d = src.match(/name="description" content="(.*?)"/)?.[1];
  const name = path.relative(out, file).replaceAll("\\", "/");
  for (const [map, v, k] of [[titles, t, "title"], [descriptions, d, "description"]]) {
    if (!v) seen.set(`missing ${k}: ${name}`, [name]);
    else map.set(v, [...(map.get(v) ?? []), name]);
  }
  const h1 = (src.match(/<h1\b/g) ?? []).length;
  if (h1 !== 1) seen.set(`${h1} h1 headings`, [...(seen.get(`${h1} h1 headings`) ?? []), name]);
  const text = src.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/g, " ").replace(/<(\/?)(p|div|li|td|th|dt|dd|h\d|section|figcaption|option|title)\b[^>]*>/g, "\n").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
  const attrs = [...src.matchAll(/(?:alt|content|aria-label|placeholder)="([^"]*)"/g)].map((m) => m[1]);
  for (const line of [...text.split("\n"), ...attrs]) {
    const l = line.replace(/\s+/g, " ").trim();
    if (!l) continue;
    for (const [re, why] of banned) if (re.test(l) && !allowed.test(l)) seen.set(`${why}: "${l.slice(0, 170)}"`, [...(seen.get(`${why}: "${l.slice(0, 170)}"`) ?? []), name]);
  }
}
for (const [map, k] of [[titles, "title"], [descriptions, "description"]]) for (const [v, files] of map) if (files.length > 1) seen.set(`same ${k}: "${v}"`, files);
for (const [what, files] of seen) console.log(`- ${what}\n    ${files.length} page(s): ${files.slice(0, 3).join(", ")}`);
console.log(`${pages} pages checked, ${seen.size} thing(s) to look at`);
process.exitCode = seen.size ? 1 : 0;
