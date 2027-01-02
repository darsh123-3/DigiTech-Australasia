/**
 * Makes the downloads: one PDF for every product, one catalogue for every product type, a full one
 * for each range, and a complete one with everything. They are made from the same data and photos as the site. They go to public/downloads, with a list the site reads
 * (src/data/downloads.generated.json). Only what has changed is made again.
 *
 *   npm run pdfs              after changing a product, its figures or its photo
 *   npm run pdfs -- --force   make every one again
 *   npm run pdfs -- --only=crane-scales,scales   a few, by product or category id (or full-agriculture, full-weighing, full-education, full-embedded, full-power, full-all)
 *
 * Needs Chrome or Edge on this computer (set CHROME to its path if it is somewhere unusual).
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { createServer } from "vite";

const root = path.resolve(import.meta.dirname, ".."), out = path.join(root, "public/downloads"), listFile = path.join(root, "src/data/downloads.generated.json");
const FORCE = process.argv.includes("--force"), ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const vite = await createServer({ configFile: false, root, resolve: { alias: { "~": path.join(root, "src") } }, server: { middlewareMode: true, ws: false, watch: null }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true } });
const load = (f) => vite.ssrLoadModule(`/src/${f}`);
const [{ products, approvalsConfirmed }, { categories, ranges }, { techOf }, { agriSpecs }, { weighingSpecs }, { educationSpecs }, { powerSpecs }, { drawingOf }, { modelText }, { brand, location, whatsappHref }] = await Promise.all(["data/index.ts", "data/categories.ts", "data/tech.ts", "data/specs.agri.ts", "data/specs.weighing.ts", "data/specs.education.ts", "data/specs.power.ts", "data/drawings.ts", "data/product.ts", "config/brand.ts"].map(load));
const images = JSON.parse(await readFile(path.join(root, "src/data/images.generated.json"), "utf8")), art = JSON.parse(await readFile(path.join(root, "src/components/logo-paths.json"), "utf8"));
await vite.close();
const specs = { ...agriSpecs, ...weighingSpecs, ...educationSpecs, ...powerSpecs };
await mkdir(out, { recursive: true });
const work = await mkdtemp(path.join(os.tmpdir(), "pdfs-"));

/* ---------- Words and pictures ---------- */
const h = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const edition = new Intl.DateTimeFormat("en-AU", { month: "long", year: "numeric" }).format(new Date());
const logo = (cls) => `<svg viewBox="0 0 ${art.w} ${art.h}" class="logo ${cls}" role="img" aria-label="${brand.name}"><path d="${art.markInk + art.nameInk}" class="ink"/><path d="${art.markHot + art.nameHot}" class="hot"/><path d="${art.sub}" class="sub"/><rect x="${art.line[0]}" y="${art.line[1]}" width="${art.line[2]}" height="${art.line[3]}" class="sub" opacity=".6"/></svg>`;
/** The one colour of every PDF, chosen by the client: covers, photo backgrounds and the strip at the foot. */
const SKY = "#d1e2f6";
const ground = (background, W, H) => ({ create: { width: W, height: H, channels: 3, background } });

/** The product on sky blue, or on white for a cover, as one JPEG, so a PDF stays small. W by H in pixels; top is kept clear for the logo. */
const shots = new Map();
function shot(p, W, H, top = 0, quality = 88, back = SKY) {
  const key = `${p.slug}-${W}x${H}-${quality}-${back.slice(1)}`;
  if (!shots.has(key)) shots.set(key, (async () => {
    const file = path.join(work, `${key}.jpg`), i = images[p.image], sizes = path.join(root, "public/products/sizes");
    const save = (s) => s.jpeg({ quality, chromaSubsampling: quality > 85 ? "4:4:4" : "4:2:0", mozjpeg: true }).toFile(file);
    if (!i && !p.scene) { // no photo yet: the same plain drawing as on the site
      const s = Math.min(W, H - top) * 0.58;
      await save(sharp(ground(back, W, H)).composite([{ left: 0, top: 0, input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path transform="translate(${(W - s) / 2} ${top + (H - top - s) / 2}) scale(${s / 96})" d="${drawingOf(p.slug, p.category)}" fill="none" stroke="#081330" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`) }]));
    } else if (!i) await save(sharp(path.join(root, `photos/${p.scene}.jpg`)).resize(W, H, { fit: "cover" }));
    else {
      const src = path.join(sizes, `${p.image}-${i.widths.at(-1)}.webp`), pad = i.scene ? 0 : Math.round(H * 0.07);
      // A cut-out fills the space without the empty air around it. Never enlarged by more than half, so it stays sharp.
      const own = i.scene ? await sharp(src).ensureAlpha().png().toBuffer() : await sharp(src).ensureAlpha().trim({ background: "#00000000", threshold: 24 }).png().toBuffer(), o = await sharp(own).metadata();
      const k = Math.min((W - pad * 2) / o.width, (H - pad * 2 - top) / o.height, i.scene ? 9 : 1.5);
      let pic = await sharp(own).resize(Math.round(o.width * k), Math.round(o.height * k), { fit: "fill" }).png().toBuffer(); const m = await sharp(pic).metadata();
      if (i.scene && m.width < W - 4) pic = await sharp(pic).composite([{ blend: "dest-in", input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${m.width}" height="${m.height}"><defs><linearGradient id="g"><stop stop-opacity="0"/><stop offset=".05"/><stop offset=".95"/><stop offset="1" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`) }]).png().toBuffer(); // its sides melt into the softened surroundings, as on the site
      const behind = i.scene ? await sharp(path.join(sizes, `${p.image}-soft.webp`)).resize(W, H, { fit: "cover" }).blur(Math.max(6, W / 30)).toBuffer() : await sharp(ground(back, W, H)).png().toBuffer();
      await save(sharp(behind).composite([{ input: pic, left: Math.round((W - m.width) / 2), top: Math.round(top + pad + (H - top - pad * 2 - m.height) / 2) }]).flatten({ background: "#fff" }));
    }
    return { url: pathToFileURL(file).href, v: createHash("sha1").update(await readFile(file)).digest("hex") };
  })());
  return shots.get(key);
}

const css = `
@font-face { font-family: Anek; src: url("${pathToFileURL(path.join(root, "assets/AnekLatin.ttf")).href}"); font-weight: 100 800; }
@page { size: 210mm 297mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font: 400 9.6pt/1.42 Anek, sans-serif; color: #081330; }
a { color: inherit; text-decoration: none; } ul { list-style: none; }
.page { position: relative; width: 210mm; height: 297mm; overflow: hidden; break-after: page; background: #fff; }
.page:last-child { break-after: auto; }
.logo { display: block; width: 46mm; } .logo .ink { fill: #0b1a44; } .logo .hot { fill: #ff5a1f; } .logo .sub { fill: #44526f; }
h1, h2, h3 { font-weight: 660; line-height: 1.06; letter-spacing: -0.017em; }
h3 { font-size: 11pt; letter-spacing: -0.008em; line-height: 1.2; }
.pic { position: relative; height: var(--ph, 118mm); overflow: hidden; } .pic img { display: block; width: 100%; height: 100%; object-fit: cover; }
.top { position: absolute; inset: 0 0 auto; display: flex; justify-content: space-between; align-items: center; padding: 9mm 14mm 0; }
.on-photo .top { inset: 0 0 auto; padding: 5mm 14mm; background: #fff; } .on-photo .pic { padding-top: 19mm; }
.top span { font-weight: 560; } .tag { position: absolute; left: 14mm; bottom: 5mm; padding: 1mm 3mm; border-radius: 9mm; background: #fff; font-size: 8.4pt; }
.body { padding: 8mm 14mm 0; }
.head { display: grid; grid-template-columns: 1fr 1fr; gap: 9mm; align-items: start; padding-bottom: 6.5mm; } .head :is(h1, h2) { font-size: 23pt; } .head .long { font-size: 18.5pt; } .model { margin-top: 1.6mm; color: #44526f; } .say { font-size: 12pt; line-height: 1.4; }
.cols { display: grid; grid-template-columns: 56mm 1fr; gap: 9mm; } .cols.solo { grid-template-columns: 1fr 1fr; } .cols.only { grid-template-columns: 1fr; }
.side section + section { margin-top: 5.5mm; } .side li { padding: 1.5mm 0; border-bottom: .25mm solid #cbd8ea; line-height: 1.3; } .side li b { display: block; font-weight: 640; } .side li small, .quiet { font-size: inherit; color: #44526f; }
h3 + * { margin-top: 1.6mm; }
dl div { display: grid; grid-template-columns: .82fr 1fr; gap: 4mm; padding: calc(1.35mm * var(--k, 1)) 0; border-bottom: .25mm solid #cbd8ea; line-height: 1.28; font-size: calc(9.6pt * var(--f, 1)); } dt { color: #44526f; } dd { font-weight: 560; }
dl.big div { padding: 2.6mm 0; font-size: 11.5pt; } table { width: 100%; border-collapse: collapse; font-size: calc(8.8pt * var(--f, 1)); line-height: 1.25; } th, td { text-align: left; vertical-align: top; padding: 1.3mm 3mm 1.3mm 0; } thead th { border-bottom: .5mm solid #ff5a1f; vertical-align: bottom; font-weight: 640; } tbody tr { border-bottom: .25mm solid #cbd8ea; } tbody th { font-weight: 600; }
.cols > div > section + section { margin-top: 4.5mm; } .two { columns: 2; column-gap: 10mm; } .two section { break-inside: avoid; margin-bottom: 7mm; } .wide { margin-top: 6mm; }
.note { position: absolute; left: 14mm; right: 14mm; bottom: 21mm; padding: 2.6mm 4mm; border-radius: 2.5mm; background: #e8f0fa; font-size: 8.5pt; line-height: 1.35; }
.foot { position: absolute; inset: auto 0 0; display: flex; flex-wrap: wrap; align-content: center; align-items: center; gap: 0.6mm 8mm; height: 15mm; padding: 0 14mm; background: ${SKY}; font-size: 9pt; } .foot b { font-weight: 640; font-size: 10.5pt; } .foot i { margin-left: auto; font-style: normal; color: #33415f; } .foot small { flex-basis: 100%; font-size: 7pt; color: #33415f; }
.sky { background: ${SKY}; }
.cover { padding: 18mm 16mm; } .cover .logo { width: 62mm; } .cover h1 { margin-top: 24mm; font-size: 41pt; line-height: .99; letter-spacing: -.045em; max-width: 160mm; } .cover .sub2 { margin-top: 6mm; font-size: 14pt; color: #33415f; }
.grid { position: absolute; left: 16mm; right: 16mm; bottom: 30mm; display: grid; gap: 4mm; grid-template-columns: 1fr 1fr; } .grid img { display: block; width: 100%; border-radius: 4mm; } .grid.one { grid-template-columns: 1fr; } .grid.three img:first-child { grid-column: 1 / -1; }
.cover p.end { position: absolute; left: 16mm; right: 16mm; bottom: 14mm; display: flex; justify-content: space-between; color: #33415f; }
.inner { padding: 20mm 16mm 0; } .inner h2 { font-size: 27pt; } .toc { margin-top: 8mm; } .toc a { display: grid; grid-template-columns: 1fr auto; gap: 6mm; align-items: center; padding: 1.15mm 0; border-bottom: .25mm solid #cbd8ea; font-weight: 560; } .toc.pics a { grid-template-columns: 30mm 1fr auto; padding: 2mm 0; } .toc img { display: block; width: 30mm; border-radius: 2mm; } .toc b { display: block; font-size: 11.5pt; font-weight: 640; } .toc small { display: block; font-size: 9pt; font-weight: 400; line-height: 1.3; color: #44526f; }
.index { columns: 2; column-gap: 11mm; margin-top: 7mm; } .index section { margin-bottom: 4mm; } .index h3 { break-after: avoid; font-size: 11.5pt; } .index a { display: grid; grid-template-columns: 1fr auto; gap: 4mm; padding: .74mm 0; border-bottom: .25mm solid #cbd8ea; font-size: 9.2pt; line-height: 1.25; break-inside: avoid; } .index h3 a { border-bottom: .5mm solid #ff5a1f; font-size: inherit; } .index h3 + a { margin-top: 0; }
.part h1 { font-size: 36pt; } .part .names { margin-top: 9mm; columns: 2; column-gap: 9mm; font-size: 10.5pt; line-height: 1.3; } .part .names a { display: flex; justify-content: space-between; gap: 4mm; padding: 1mm 0; border-bottom: .25mm solid rgb(8 19 48 / .22); break-inside: avoid; }
.last { padding: 18mm 16mm; } .last h2 { margin-top: 40mm; font-size: 34pt; max-width: 165mm; } .last .big { margin-top: 14mm; font-size: 30pt; font-weight: 660; letter-spacing: -.03em; } .last p { margin-top: 2.5mm; font-size: 12.5pt; } .last .small { position: absolute; left: 16mm; right: 16mm; bottom: 16mm; font-size: 9pt; color: #33415f; }
`;
/** Runs in the page: a full sheet gives up picture height first, then type size, until all of it fits. */
const fit = `addEventListener("load", async () => { await Promise.all([400, 560, 640, 660].map((w) => document.fonts.load(w + " 12px Anek")));
  for (const s of document.querySelectorAll(".sheet")) { const over = () => { const b = s.querySelector(".body").getBoundingClientRect(), n = (s.querySelector(".note") ?? s.querySelector(".foot")).getBoundingClientRect(); return b.bottom + 9 > n.top; };
    let ph = s.classList.contains("rest") ? 0 : 150; const set = () => s.style.setProperty("--ph", ph + "mm"); if (ph) { set(); while (over() && ph > 74) { ph -= 2; set(); } }
    for (let f = 1; over() && f > 0.78; f -= 0.03) { s.style.setProperty("--f", f); s.style.setProperty("--k", f * f); }
    if (ph && over()) while (over() && ph > 60) { ph -= 2; set(); }
    s.dataset.ph = ph;
    if (over()) document.documentElement.dataset.over = (document.documentElement.dataset.over ?? "") + " " + s.id; }
  for (const x of document.querySelectorAll(".index, .names, .toc")) { const p = x.closest(".page"), end = (p.querySelector(".foot, .grid") ?? p).getBoundingClientRect(); if (x.getBoundingClientRect().bottom + 6 > (p.querySelector(".foot, .grid") ? end.top : end.bottom)) document.documentElement.dataset.over = (document.documentElement.dataset.over ?? "") + " a list of contents"; }
  document.documentElement.dataset.ready = ""; });`;
const doc = (title, pages) => `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><title>${h(title)}</title><meta name="author" content="${brand.name}"><style>${css}</style></head><body>${pages.join("")}<script>${fit}</script></body></html>`;

/* ---------- Pages ---------- */
const foot = (n, of) => `<div class="foot"><a href="${brand.phoneHref}"><b>${brand.phone}</b></a><a href="mailto:${brand.email}">${brand.email}</a><a href="${brand.url}">${brand.domain}</a><i>${of > 1 ? `Page ${n} of ${of}` : edition}</i><small>© ${new Date().getFullYear()} ${brand.legalName}. All rights reserved.</small></div>`;
const table = (t) => `<table><thead><tr>${t.head.map((x) => `<th scope="col">${h(x)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, k) => (k ? `<td>${h(c || "–")}</td>` : `<th scope="row">${h(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table>`;
const list = (t) => `<dl class="${t.rows.length < 7 ? "big" : ""}">${t.rows.map(([k, v]) => `<div><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join("")}</dl>`;
/** Too much for one page: all but the first list goes on a second. */
const isLong = (p) => { const t = specs[p.slug] ?? [], rows = t.reduce((n, x) => n + x.rows.length, 0); return rows > 30 || (["education", "embedded", "power"].includes(p.range) && t.length > 1 && rows + (t.some((x) => x.head) ? 3 : 0) > 15); };
const pagesOf = (p) => (isLong(p) ? 2 : 1);

async function sheet(p, n, of) {
  const i = images[p.image], onPhoto = i ? i.scene : !!p.scene;
  const tech = techOf(p.slug), tables = specs[p.slug] ?? [], lists = tables.filter((t) => !t.head), grids = tables.filter((t) => t.head), long = isLong(p), model = modelText(p);
  const category = categories.find((c) => c.id === p.category).name;
  const side = [
    tech.length && `<section><h3>Technology inside</h3><ul>${tech.map((t) => `<li><b>${h(t.name)}</b><small>${h(t.what)}${t.optional ? " On some models, or as an option." : ""}</small></li>`).join("")}</ul></section>`,
    p.uses.length && `<section><h3>Where it is used</h3><ul>${p.uses.map((u) => `<li>${h(u)}</li>`).join("")}</ul></section>`,
  ].filter(Boolean);
  const block = (t) => `<section><h3>${h(t.title ?? "Specifications")}</h3>${list(t)}</section>`, more = long ? lists.slice(1) : [];
  const main = lists.length ? (long ? lists.slice(0, 1) : lists).map(block).join("") : tables.length ? "" : `<section><h3>Specifications</h3><p class="say">The maker does not publish figures for this one. Tell us about your job, and we will get them for you.</p></section>`;
  const cols = main ? `<div class="cols ${side.length ? "" : "only"}">${side.length ? `<div class="side">${side.join("")}</div>` : ""}<div>${main}</div></div>` : `<div class="cols solo side">${side.join("")}</div>`;
  const ask = approvalsConfirmed(p) ? "" : ` Approvals for Australia are not yet confirmed${p.range === "weighing" ? ", including whether it may be used to buy or sell by weight" : ""}${p.cellular ? ", nor which Australian mobile networks it works on" : ""}. Please ask us.`;
  const note = `<p class="note">${tables.length ? "Figures come from the maker. Please confirm any that matter to your job before you order." : ""}${ask}</p>`;
  const models = grids.map((t) => `<section class="wide"><h3>${h(t.title ?? (lists.length ? "Models" : "Specifications"))}</h3>${table(t)}</section>`).join("");
  const pages = [`<section class="page sheet ${onPhoto ? "on-photo" : ""}" id="${p.slug}"><div class="pic"><img data-shot="${p.slug}" alt="${h(i ? p.name : "Irrigation in a field")}">${i ? (p.photoNote ? `<span class="tag">${h(p.photoNote)}</span>` : "") : `<span class="tag">${p.scene ? "Field photo, not the product" : "Photo to come"}</span>`}</div><div class="top">${logo("")}<span>${h(category)}</span></div>
    <div class="body"><div class="head"><div><h1 class="${p.name.length > 34 ? "long" : ""}">${h(p.name)}</h1>${model ? `<p class="model">${h(model)}</p>` : ""}</div><p class="say">${h(p.summary)}</p></div>${cols}${long ? "" : models}</div>${note}${foot(n, of)}</section>`];
  if (long) pages.push(`<section class="page sheet rest" id="${p.slug}-2"><div class="top">${logo("")}<span>${h(p.name)}</span></div><div class="body" style="padding-top:26mm">${more.length ? `<div class="two">${more.map(block).join("")}</div>` : ""}${models}</div>${note}${foot(n + 1, of)}</section>`);
  return { pages, v: i?.v ?? p.scene };
}

async function productDoc(p) {
  const { pages, v } = await sheet(p, 1, pagesOf(p));
  return { file: `digitech-australasia-${p.slug}.pdf`, pages: pages.length, html: doc(`${p.name} | ${brand.name}`, pages), v };
}

const lastPage = `<section class="page sky last">${logo("")}<h2>Tell us what you want to sense, weigh or control.</h2><p class="big"><a href="${brand.phoneHref}">${brand.phone}</a></p><p><a href="${h(whatsappHref())}">WhatsApp on the same number</a></p><p><a href="mailto:${brand.email}">${brand.email}</a></p><p>${location}</p><p class="small">Figures in this catalogue come from the makers. Please confirm any that matter to your job before you order. Approvals for Australia are not yet confirmed unless we tell you so in writing.</p></section>`;
const grid = async (pics) => { const n = pics.length, all = await Promise.all(pics.map((p, i) => shot(p, n === 1 || (n === 3 && !i) ? 1400 : 760, n === 1 ? 940 : n === 3 && !i ? 560 : 500, 0, 88, "#ffffff"))); return `<div class="grid ${["", "one", "", "three", ""][n]}">${all.map((a) => `<img src="${a.url}" alt="">`).join("")}</div>`; };

async function catalogueDoc(c) {
  const mine = products.filter((p) => p.category === c.id), range = ranges.find((r) => r.id === c.range).name, pics = (mine.some((p) => images[p.image]) ? mine.filter((p) => images[p.image]) : mine.slice(0, 1)).slice(0, 4);
  const total = 3 + mine.reduce((n, p) => n + pagesOf(p), 0), withPics = mine.length <= 10;
  let at = 3; const rows = [], sheets = [], stamps = [];
  for (const p of mine) {
    const s = await sheet(p, at, total); sheets.push(...s.pages); stamps.push(s.v);
    const thumb = withPics && (await shot(p, 360, 240));
    rows.push(`<a href="#${p.slug}">${thumb ? `<img src="${thumb.url}" alt="">` : ""}<span>${withPics ? `<b>${h(p.name)}</b><small>${h(p.summary)}</small>` : h(p.name)}</span><span>${at}</span></a>`);
    at += pagesOf(p);
  }
  const cover = `<section class="page sky cover">${logo("")}<h1>${h(c.name)}</h1><p class="sub2">${range} catalogue, ${many(mine.length, "product")}</p>${await grid(pics)}<p class="end"><span>${brand.promise}</span><span>${edition}</span></p></section>`;
  const toc = `<section class="page"><div class="inner"><h2>In this catalogue</h2><nav class="${withPics ? "toc pics" : mine.length > 30 ? "index" : "toc"}">${rows.join("")}</nav></div>${foot(2, total)}</section>`;
  return { file: `digitech-australasia-${plain(c.name)}-catalogue.pdf`, pages: total, html: doc(`${c.name} catalogue | ${brand.name}`, [cover, toc, ...sheets, lastPage]), v: stamps.join("") };
}

/** Several types in one: the whole of a range, or everything. Each type opens with a page of its own. */
async function fullDoc(key, title, front) {
  const types = categories.filter((c) => key === "all" || c.range === key).map((c) => ({ c, mine: products.filter((p) => p.category === c.id) })).filter((t) => t.mine.length);
  const count = types.reduce((n, t) => n + t.mine.length, 0), opens = (t) => t.mine.length > 1;
  const of = (...r) => types.filter((t) => r.includes(t.c.range)), halves = (l) => (l.length > 12 ? [l.slice(0, 9), l.slice(9)] : [l]); // as much as fits on a page of contents
  const lists = (key === "all" ? [of("agriculture", "laboratory"), of("weighing"), ...halves(of("education")), of("embedded"), of("power")] : halves(types)).filter((l) => l.length);
  const total = 2 + lists.length + types.reduce((n, t) => n + (opens(t) ? 1 : 0) + t.mine.reduce((m, p) => m + pagesOf(p), 0), 0);
  let at = 2 + lists.length; const body = [], stamps = [], index = new Map();
  for (const t of types) {
    const start = at, rows = []; let first = at + (opens(t) ? 1 : 0); const sheets = [];
    for (const p of t.mine) { const s = await sheet(p, first, total); sheets.push(...s.pages.map((x) => x.replace(/<(\/?)h1/g, "<$1h2"))); stamps.push(s.v); rows.push([p, first]); first += pagesOf(p); }
    if (opens(t)) body.push(`<section class="page sky cover part" id="type-${t.c.id}">${logo("")}<h1 style="margin-top:${t.mine.length > 12 ? 11 : 20}mm">${h(t.c.name)}</h1><p class="sub2">${many(t.mine.length, "product")}</p><nav class="names">${rows.map(([p, n]) => `<a href="#${p.slug}"><span>${h(p.name)}</span><span>${n}</span></a>`).join("")}</nav>${t.mine.length > 12 ? "" : await grid((t.mine.some((p) => images[p.image]) ? t.mine.filter((p) => images[p.image]) : t.mine.slice(0, 1)).slice(0, 4))}</section>`);
    body.push(...sheets); index.set(t, `<section><h3><a href="#${opens(t) ? `type-${t.c.id}` : t.mine[0].slug}"><span>${h(t.c.name)}</span><span>${start}</span></a></h3>${rows.map(([p, n]) => `<a href="#${p.slug}"><span>${h(p.name)}</span><span>${n}</span></a>`).join("")}</section>`);
    at = first;
  }
  const cover = `<section class="page sky cover">${logo("")}<h1>${h(title)}</h1><p class="sub2">${many(count, "product")}, grouped by type</p>${await grid(front.map((s) => products.find((p) => p.slug === s)))}<p class="end"><span>${brand.promise}</span><span>${edition}</span></p></section>`;
  const contents = lists.map((l, i) => `<section class="page"><div class="inner"><h2>${i ? "Contents, continued" : "Contents"}</h2><nav class="index">${l.map((t) => index.get(t)).join("")}</nav></div>${foot(2 + i, total)}</section>`);
  return { file: `digitech-australasia-${plain(title)}.pdf`, pages: total, html: doc(`${title} | ${brand.name}`, [cover, ...contents, ...body, lastPage]), v: stamps.join("") };
}
const fulls = { agriculture: ["Full agriculture catalogue", ["weather-station", "4g-soil-sensor", "cow-health-ear-tag", "water-testing-device"]], weighing: ["Full weighing catalogue", ["crane-scales", "online-checkweighers", "industrial-bench-scales", "belt-weighers"]], education: ["Full education catalogue", ["humanoid-robot", "plc-hmi-training-kit", "cobot-training-cell", "3d-printers"]], embedded: ["Full embedded catalogue", ["arduino-iot-trainer", "8051-development-board-pro", "artix-7-fpga-board", "stm32f407-cortex-m4-board"]], power: ["Full power control catalogue", ["spf-21yp-power-factor-controller", "tsc-26y-thyristor-switch", "detuned-reactor", "stc-15-solid-state-contactor"]], all: ["Complete catalogue", ["weather-station", "crane-scales", "cobot-training-cell", "spf-21yp-power-factor-controller"]] };

/* ---------- Printing, with the browser already on this computer ---------- */
const chrome = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((f) => f && existsSync(f));
if (!chrome) throw new Error("Chrome or Edge was not found. Set CHROME to its path.");
const app = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${path.join(work, "profile")}`, "--no-first-run", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows", "--disable-extensions", "--allow-file-access-from-files", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
process.on("exit", () => app.kill());
const address = await new Promise((ok, no) => { let s = ""; app.stderr.on("data", (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); app.on("exit", () => no(new Error("The browser closed."))); });
const ws = new WebSocket(address); await new Promise((ok) => ws.addEventListener("open", ok, { once: true }));
let id = 0; const waiting = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data), w = waiting.get(m.id); if (w) { waiting.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } });
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId })); });

const before = existsSync(listFile) ? JSON.parse(await readFile(listFile, "utf8")) : {}, after = { products: {}, categories: {}, full: {} }, problems = [];
const jobs = [...products.map((p) => ["products", p.slug, () => productDoc(p)]), ...categories.filter((c) => products.some((p) => p.category === c.id)).map((c) => ["categories", c.id, () => catalogueDoc(c)]), ...Object.entries(fulls).map(([key, [title, front]]) => ["full", key, () => fullDoc(key, title, front)])];
const here = pathToFileURL(work).href;
let made = 0;
/** Another program, such as the dev server or a virus scanner, can hold a file for a moment. Try again for up to 10 seconds. */
const put = async (file, pdf) => { for (let i = 1; ; i++) { try { return await writeFile(file, pdf); } catch (e) { if (i === 20) throw e; await new Promise((ok) => setTimeout(ok, 500)); } } };
const saveList = (list) => put(listFile, JSON.stringify(list).replaceAll("},", "},\n") + "\n");
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" }), { sessionId: s } = await send("Target.attachToTarget", { targetId, flatten: true });
  for (let job; (job = queue.shift()); ) {
    const [kind, key, make] = job, old = before[kind]?.[key];
    if (ONLY && !ONLY.includes(kind === "full" ? `full-${key}` : key)) { if (old) after[kind][key] = old; continue; }
    const d = await make(), v = createHash("sha1").update(d.html.replaceAll(here, "") + d.v).digest("hex").slice(0, 8), file = path.join(out, d.file);
    if (!FORCE && old?.v === v && existsSync(file)) { after[kind][key] = old; continue; }
    const page = path.join(work, `${kind}-${key}.html`);
    await writeFile(page, d.html);
    await send("Page.navigate", { url: pathToFileURL(page).href }, s);
    for (let i = 0; ; i++) {
      const { result } = await send("Runtime.evaluate", { expression: `location.href.endsWith(${JSON.stringify(path.basename(page))}) && "ready" in document.documentElement.dataset ? "ok" + (document.documentElement.dataset.over ?? "") : ""` }, s);
      if (result.value) { if (result.value !== "ok") problems.push(`${key}: does not fit${result.value.slice(2)}`); break; }
      if (i > 1600) throw new Error(`${key}: the page did not get ready`);
      await new Promise((ok) => setTimeout(ok, 50));
    }
    // Now that each picture's space is known, its picture is made to that exact size, with the whole product in it.
    const { result: r } = await send("Runtime.evaluate", { returnByValue: true, expression: `[...document.querySelectorAll("[data-shot]")].map((i) => [i.dataset.shot, +i.closest(".sheet").dataset.ph, i.closest(".on-photo") ? 1 : 0])` }, s);
    const wide = kind === "full" ? 1200 : 1500; // a whole range is a big file, so its photos are a little lighter
    const pics = Object.fromEntries(await Promise.all(r.value.map(async ([slug, ph, onPhoto]) => [slug, (await shot(products.find((p) => p.slug === slug), wide, Math.round(((ph - (onPhoto ? 19 : 0)) / 210) * wide), onPhoto ? 0 : wide / 10, kind === "full" ? 80 : 88)).url])));
    await send("Runtime.evaluate", { awaitPromise: true, expression: `Promise.all([...document.querySelectorAll("[data-shot]")].map((i) => new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = (${JSON.stringify(pics)})[i.dataset.shot]; })))` }, s);
    const { data } = await send("Page.printToPDF", { printBackground: true, preferCSSPageSize: true, generateTaggedPDF: true, generateDocumentOutline: kind !== "products" }, s);
    const pdf = Buffer.from(data, "base64"), pages = (pdf.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length;
    if (pages !== d.pages) problems.push(`${key}: ${pages} pages, expected ${d.pages}`);
    await put(file, pdf);
    after[kind][key] = { file: d.file, kb: Math.round(pdf.length / 1024), pages: d.pages, v };
    made++;
  }
})).catch(async (e) => { // stopped halfway: remember what is done, so the next run carries on from there
  await saveList(Object.fromEntries(Object.keys(after).map((k) => [k, { ...before[k], ...after[k] }])));
  throw e;
});
await send("Browser.close").catch(() => {}); await new Promise((ok) => (app.exitCode === null ? app.once("exit", ok) : ok()));
const order = (o, keys) => Object.fromEntries(keys.filter((k) => o[k]).map((k) => [k, o[k]]));
after.products = order(after.products, products.map((p) => p.slug)); after.categories = order(after.categories, categories.map((c) => c.id)); after.full = order(after.full, Object.keys(fulls));
await saveList(after);
// Downloads of products that no longer exist.
const keep = new Set([...Object.values(after.products), ...Object.values(after.categories), ...Object.values(after.full)].map((f) => f.file));
for (const f of await readdir(out)) if (f.startsWith("digitech-australasia-") && f.endsWith(".pdf") && !keep.has(f)) await rm(path.join(out, f));
await rm(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
console.log(`${made} made, ${keep.size} downloads in all, ${(await Promise.all([...keep].map(async (f) => (await stat(path.join(out, f))).size))).reduce((a, b) => a + b, 0) / 1e6 | 0} MB`);
if (problems.length) { console.log(problems.join("\n")); process.exitCode = 1; }
