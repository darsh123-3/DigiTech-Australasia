/**
 * Two farm photos that an automatic cut-out cannot do justice: their outlines are drawn by hand here, in pixels of the
 * original, so every edge is sharp at any size, and flaws in the picture itself are mended. The finished pictures go to
 * photos/ready, and fetch-images.mjs uses those exactly as they are.
 *
 *   node scripts/retouch.mjs            both
 *   node scripts/retouch.mjs name       one of them, then: npm run images -- --only=name
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { enhance } from "./enhance.mjs";

const root = path.resolve(import.meta.dirname, ".."), up = 3;
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * up}" height="${h * up}" viewBox="0 0 ${w} ${h}">${body}</svg>`);
const load = async (file) => { const { data, info } = await sharp(path.join(root, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { rgb: new Uint8Array(data), w: info.width, h: info.height }; };
const shape = async (w, h, body) => sharp(svg(w, h, body)).ensureAlpha().extractChannel(3).raw().toBuffer();
const ease = (v) => Math.max(0, Math.min(1, v));

/** Joins colour and outline, adds what is drawn on top, and trims the empty sides. */
async function save(name, rgb, alpha, w, h, over) {
  const W = w * up, H = h * up, out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { for (let c = 0; c < 3; c++) out[i * 4 + c] = rgb[i * 3 + c]; out[i * 4 + 3] = alpha[i]; }
  let whole = sharp(out, { raw: { width: W, height: H, channels: 4 } });
  if (over) whole = sharp(await whole.composite([{ input: svg(w, h, over) }]).png().toBuffer());
  const cut = await sharp(await whole.png().toBuffer()).trim({ background: "#00000000", threshold: 8 }).png().toBuffer();
  await mkdir(path.join(root, "photos/ready"), { recursive: true });
  const info = await sharp(cut).extend({ top: 12, bottom: 12, left: 12, right: 12, background: "#00000000" }).webp({ quality: 96, alphaQuality: 100, smartSubsample: true }).toFile(path.join(root, `photos/ready/${name}.webp`));
  console.log(name, info.width, info.height);
}

/** A white mast on a white backdrop. Smears left beside it by the maker's own editing stay outside the outline. */
async function weatherStation() {
  const { rgb, w, h } = await load("photos/products/weather-station.webp");
  const at = (x, y) => (y * w + x) * 3, was = Uint8Array.from(rgb);
  // A white smear over four solar cells: the same cells again from two rows further up the panel.
  for (let y = 494; y < 517; y++) for (let x = 268; x < 292; x++) {
    const share = ease((516 - y) / 2) * ease((291 - x) / 2);
    for (let c = 0; c < 3; c++) rgb[at(x, y) + c] = was[at(x, y) + c] * (1 - share) + was[at(x + 16, y - 18) + c] * share;
  }
  // A grey streak down the blue housing, and a pale spot on its corner.
  for (let y = 181; y < 201; y++) for (let x = 311; x < 326; x++) { const t = (x - 310) / 16; for (let c = 0; c < 3; c++) rgb[at(x, y) + c] = was[at(310, y) + c] * (1 - t) + was[at(326, y) + c] * t; }
  for (let y = 182; y < 196; y++) for (let x = 294; x < 302; x++) for (let c = 0; c < 3; c++) rgb[at(x, y) + c] = was[at(303, y) + c];
  const body = `
    <path d="M405 18 L406.6 18 L407.4 140 L404.2 140Z"/>
    <path d="M392.6 156 L418.4 156 L418.4 600 L393 600Z"/>
    <path d="M424.1 515 L425 515 L425 600 L424.1 600Z"/>
    <path d="M351 505.5 L402 508.3 L418 507.6 L422 509.5 L424.4 514 L424.6 539 L421 543.4 L393 543.6 L327 541.4Z"/>
    <path d="M332.2 160 L332.4 139 C335 132.6 344 129.8 354 129.8 C366 130 374.6 133.4 376 139 L376 155 L345 171 C336 167.6 332.6 163.6 332.2 160Z"/>
    <path d="M444.8 98 L445.4 75 C447.4 67.4 457 62.8 470 62.8 C484 62.8 493.6 67.4 495.4 74 L496 90 L484 100 L457 110 C448.4 106.4 445.2 102.4 444.8 98Z"/>
    <path d="M484 124 L484 153 C481 155 479.2 157 479 160 L480 168 L521 171 C523.6 168.4 524.4 160.6 523.4 158 C522 154.4 519.4 152.4 518.2 152 L518.2 131.4 C522 129.6 525.6 127 526.2 124 L526 116Z"/>
    <path d="M297.4 188 C298.2 185 302 183.4 310 181.9 L326 179.8 L375 153 L405 136 L440 117.9 L481 97.4 C482.4 90.4 488.4 82.4 511 78.8 C528 79.4 538.8 85.4 540.6 91 L540.6 107 C539.6 113.6 528 119 511 119.9 L503 120.6 L443.4 150.5 L500 166.3 C512 166.9 522.4 171.3 524.5 178 L524.5 190 C522.6 196.6 511 199.6 500 199.6 C489 199.6 478.6 195.6 476.6 189.6 L460 182 L460 170 L430 175 L418 170.4 L392.6 174.4 L350 193.6 L342.8 198.8 C341.6 205.6 333 210 321 210 C307 210 298 204.8 297 199Z"/>
    <path d="M421.6 126.2 L440 117 L446 115.6 L446 120 L426 128Z"/>
    <path d="M430.6 176 L447 165.9 L452 165.6 L459 169.8 L463 175.2 L470 172 L473.8 174.5 L470.8 178 L459.2 183 L459.2 191 L441.4 191 L438.6 186.6 L434 182Z"/>
    <path d="M441.6 184 L441.6 198.4 C431.4 204.4 425.6 216 424.4 231 L423.6 234.8 L426.4 240 L427.4 264 C430.4 276.6 440 284.4 451 284.4 C462.6 284.4 473.4 276.6 475.4 264 L476.4 240 L478.4 234 L478 229 C476.6 214.4 469.6 203.6 459 198.4 L459 181Z"/>
    <path d="M307 157 L321.6 149.8 L328 138.6 L331 135.8 L338 130.2 L338.6 131 L332.2 137 L331 145 L323.4 150.4 L324 163 L327 168 L327.2 181 L313 183 L313.4 169 L317.2 163 L317 152.6 L307.4 157.9Z"/>
    <ellipse cx="490" cy="58.6" rx="5.3" ry="6.2"/><ellipse cx="538.2" cy="53" rx="5.7" ry="6.5"/>
    <path d="M508.6 27.6 C503 28.6 500.8 32.6 501.2 36 C501.8 39.8 504 41.4 507.4 41.6 L509 45 L506.8 46.6 L507 49.4 L494 55 L494.6 57 L507 52 L507 61 L502.6 66 L501.8 82 L517 82 L516.8 64 L515 61.6 L515 50.8 L533 52.8 L533.4 50.8 L515 48.4 L514.8 46 L511.4 44.4 L510 39Z"/>
    <path d="M242.6 542.3 L246.8 540 L277 506.4 L290 491.7 L317.2 461 L322 459.4 L355.4 453.4 L355.4 442.6 L357.2 442.6 L357.2 453 L371 449.7 L375 453.6 L364 467.5 L367 474 L367 481.5 L312.4 545.6 L306 547.6 L268 551.2 L262.8 547.4 L243.6 543.3Z"/>`;
  const alpha = await shape(w, h, body);
  const mask = await sharp(Buffer.from(alpha), { raw: { width: w * up, height: h * up, channels: 1 } }).resize(w, h).extractChannel(0).raw().toBuffer();
  await save("weather-station", await enhance(rgb, w, h, up, Uint8Array.from(mask, (v) => (v > 60 ? 1 : 0))), alpha, w, h);
}

/** A black sensor on a washed-out field. The cable is told from the field by its darkness, everything else has a drawn outline. */
async function pocketSoilSensor() {
  const { rgb, w, h } = await load("photos/clean/pocket-soil-sensor.webp"), W = w * up, H = h * up;
  // A mark left on the housing where the maker's name was.
  for (let y = 200; y < 212; y++) for (let x = 190; x < 204; x++) for (let c = 0; c < 3; c++) rgb[(y * w + x) * 3 + c] = rgb[((y - 14) * w + x) * 3 + c];
  const big = await enhance(rgb, w, h, up);
  const rod = (a, b, top, c, d) => `<path d="M${a} ${top} L${b} ${top} L${d} 124 L${c} 124Z"/>`;
  const cap = (a, b, top, foot) => `<path d="M${a} ${foot - 1.5} L${a} ${top + 8} C${a} ${top + 2.5} ${a + 2} ${top} ${(a + b) / 2} ${top} C${b - 2} ${top} ${b} ${top + 2.5} ${b} ${top + 8} L${b} ${foot - 1.5} Q${b} ${foot} ${b - 1.5} ${foot} L${a + 1.5} ${foot} Q${a} ${foot} ${a} ${foot - 1.5}Z"/>`;
  const black = `<path d="M187.6 136 C187.8 127 193 122.6 200 122.2 L284 123.4 C293 123.8 297.6 128.6 297.6 136 L295.7 280 C295 292 290 299 280 300 L222 300 L190 292 L181.8 262Z"/><rect x="607.6" y="436" width="27.6" height="48.6" rx="1.6"/>`;
  const solid = `
    ${rod(204.6, 209.6, 44, 202.9, 207)}${rod(228.7, 234.6, 46, 227.9, 233.4)}${rod(253.1, 259.4, 43, 252.6, 258.4)}${rod(277.6, 283.5, 38, 277.6, 283)}
    <g transform="rotate(1.6 208 28)">${cap(203.7, 212.8, 11.2, 45.6)}</g>${cap(227.6, 236.7, 11.8, 47.6)}${cap(252, 261.3, 10.8, 44.6)}${cap(276.7, 285.1, 4.6, 39.6)}
    <path d="M248 341.8 L254.4 345 C249 353 241 357 235 364 C229 371 227 380 222.6 384 L218 388.6 L211.8 384 C217 379 220 376 223 367 C227 357 238 348 248 341.8Z"/>
    ${black}<path d="M614.4 484 L629.8 484 L627 503 L617.2 503Z"/>
    <path d="M598 551.8 C606.5 545 618 527 622.2 500" fill="none" stroke="#000" stroke-width="9.2"/>
    <rect x="516" y="16.4" width="209.6" height="424" rx="37"/>
    <path d="M515 69.5h1.6v11h-1.6zM515 84h1.6v22h-1.6zM515 128h1.6v22h-1.6zM725 112h1.9v48h-1.9z"/>`;
  const drawn = await shape(w, h, solid), alpha = new Uint8Array(W * H), rim = [17, 19, 21];
  // Only near the cable and the sensor: the smudge beside the plug and the phone's surroundings never count.
  const near = await shape(w, h, `<path d="M36 236 L300 236 L300 345 L398 352 L460 359 Q470.6 361.5 470.6 372 L470.6 388 Q469 393.5 459.5 399 L474 440 L496 515 L540 553 L612 538 L606 556 L560 575 L500 566 L462 500 L446 402 L436 402 L436 500 L380 545 L230 545 L200 400 L36 370Z"/>`);
  const dark = await shape(w, h, black), Y = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) Y[i] = Math.round(0.299 * big[i * 3] + 0.587 * big[i * 3 + 1] + 0.114 * big[i * 3 + 2]);
  const even = await sharp(Y, { raw: { width: W, height: H, channels: 1 } }).blur(2.4).extractChannel(0).raw().toBuffer(), keys = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) keys[i] = ease((112 - even[i]) / 34 + 0.5) * (near[i] / 255);
  // Specks of dark soil between the loops go, and a shine along the cable is not a hole in it.
  const seen = new Uint8Array(W * H);
  for (let s = 0; s < W * H; s++) {
    if (seen[s]) continue;
    const on = keys[s] > 0.5, part = [s]; seen[s] = 1;
    for (let a = 0; a < part.length; a++) { const i = part[a], x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !seen[j] && keys[j] > 0.5 === on) { seen[j] = 1; part.push(j); } }
    if (part.length < (on ? 2500 : 420)) for (const i of part) { keys[i] = on ? 0 : 1; if (on) for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const j = i + y * W + x; if (j >= 0 && j < W * H && keys[j] < 0.5) keys[j] = 0; } }
  }
  for (let i = 0; i < W * H; i++) {
    const l = Y[i], key = keys[i], d = drawn[i] / 255, a = Math.max(key, d);
    alpha[i] = Math.round(a * 255);
    // The rim of a black cable is black, not half field.
    if ((key > d || dark[i] > 0) && l > 44) { const t = ease((l - 44) / 30); for (let c = 0; c < 3; c++) big[i * 3 + c] = Math.round(big[i * 3 + c] * (1 - t) + rim[c] * t); }
  }
  const text = (x, y, size, t, o = "") => `<text x="${x}" y="${y}" font-size="${size}" ${o}>${t}</text>`;
  const arc = (cx, cy, r, a, b, colour) => { const p = (v) => { const t = (v * Math.PI) / 180; return `${(cx + r * Math.sin(t)).toFixed(2)} ${(cy - r * Math.cos(t)).toFixed(2)}`; }; return `<path d="M${p(a)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}" fill="none" stroke="${colour}" stroke-width="5.6"/>`; };
  // The part of the cable that the maker's badge covered, and the phone's screen: same layout and readings as in the
  // maker's picture, set again because its words were blurred past reading. Labels that could not be read are left out.
  const over = `
    <defs><clipPath id="s"><rect x="528.4" y="28" width="185.6" height="401.6" rx="24"/></clipPath>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc79a"/><stop offset="1" stop-color="#e6f5eb"/></linearGradient>
    <linearGradient id="c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0e10"/><stop offset="0.35" stop-color="#2a2e32"/><stop offset="1" stop-color="#0c0e10"/></linearGradient></defs>
    <path d="M598 551.8 C606.5 545 618 527 622.2 500" fill="none" stroke="#0b0d0d" stroke-width="9.2"/>
    <path d="M614.4 484 L629.8 484 L627 503 L617.2 503Z" fill="url(#c)"/>
    <path d="M615.4 489h13.6M616 493.4h12.4M616.6 497.8h11.2" stroke="#050607" stroke-width="1"/>
    <g clip-path="url(#s)" font-family="Roboto, 'Segoe UI', Arial, sans-serif">
      <rect x="528" y="27" width="187" height="404" fill="#f6f8f7"/><rect x="528" y="27" width="187" height="44.6" fill="#2b9348"/><rect x="528" y="71.6" width="187" height="26" fill="#fff"/>
      <g stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M544.6 56.6h-7.6m3.4-3.6-3.6 3.6 3.6 3.6"/></g><g fill="#fff"><circle cx="703.4" cy="52.8" r="1.1"/><circle cx="703.4" cy="56.8" r="1.1"/><circle cx="703.4" cy="60.8" r="1.1"/>
      ${text(621, 61, 11.4, "Soil Testing", 'text-anchor="middle" font-weight="600"')}
      <path d="M676 38.4h1.4v-2H676zM678.4 38.4h1.4v-3.4h-1.4zM680.8 38.4h1.4V33.4h-1.4z"/><path d="M685.6 34.8a5.6 5.6 0 0 1 7.6 0l-3.8 4z"/><rect x="695.6" y="33.2" width="10" height="5.4" rx="1.4"/></g>
      ${text(574.4, 86.6, 7, "Overview", 'text-anchor="middle" font-weight="600" fill="#1d7a3c"')}${text(667.6, 86.6, 7, "Positions", 'text-anchor="middle" fill="#7d8783"')}<rect x="528" y="95" width="92.6" height="1.8" fill="#1d7a3c"/>
      <g fill="#fff" stroke="#e4e9e6" stroke-width="0.7"><rect x="532.6" y="101.6" width="177" height="125" rx="3.4"/><rect x="532.6" y="231.6" width="85.4" height="97" rx="3.4"/><rect x="624" y="231.6" width="85.6" height="97" rx="3.4"/><rect x="532.6" y="333.4" width="177" height="58.4" rx="3.4"/></g>
      <g fill="none" stroke="#4c5a54" stroke-width="1"><circle cx="698" cy="113.4" r="3.4"/><circle cx="698" cy="113.4" r="1.2" fill="#4c5a54"/></g>
      <g stroke="#edf1ef" stroke-width="0.6"><path d="M552.6 124.6H697.6M552.6 139.6H697.6M552.6 154.6H697.6M552.6 169.6H697.6M552.6 184.6H697.6"/></g>
      <path d="M552.6 199 C560 184 569 166.4 583.4 165.8 C592 165.6 600 170.4 609 170.4 C620 170 626 138.4 640.4 138.2 C652 138 658 156.4 669.6 156.4 C680 156.4 689 149 697.6 144.6 L697.6 199.4 L552.6 199.4Z" fill="url(#g)"/>
      <path d="M552.6 199 C560 184 569 166.4 583.4 165.8 C592 165.6 600 170.4 609 170.4 C620 170 626 138.4 640.4 138.2 C652 138 658 156.4 669.6 156.4 C680 156.4 689 149 697.6 144.6" fill="none" stroke="#2f7d52" stroke-width="1.3"/>
      <g fill="#7d8783">${["100", "80", "60", "40", "20", "0"].map((t, i) => text(548.4, 126.6 + i * 15, 5.6, t, 'text-anchor="end"')).join("")}${["0", "20", "40", "60", "80", "100"].map((t, i) => text(552.6 + i * 29, 207.6, 5.6, t, 'text-anchor="middle"')).join("")}</g>
      <g fill="#1b2420" font-weight="600">${text(540.4, 248, 8.2, "Moisture Levels")}${text(632, 248, 8.2, "NPK")}${text(540.4, 350.4, 8.2, "pH")}${text(667.4, 290, 8.6, "16%", 'text-anchor="middle"')}</g>
      <g fill="#55605b">${text(576, 318.6, 7.4, "Moisture", 'text-anchor="middle"')}${text(667.4, 318.6, 7.4, "NPK", 'text-anchor="middle"')}</g>
      ${arc(576, 286.4, 25, -140, 12, "#1f8a50")}${arc(576, 286.4, 25, 16, 140, "#e3e7e5")}${arc(667.4, 286.4, 25, -140, -58, "#e0713a")}${arc(667.4, 286.4, 25, -56, -3, "#e2cf3f")}${arc(667.4, 286.4, 25, -1, 56, "#2f9457")}${arc(667.4, 286.4, 25, 58, 70, "#b8283f")}${arc(667.4, 286.4, 25, 72, 140, "#e3e7e5")}
      <path d="M576 277.6 C579.6 283 583 286.6 583 290 a7 7 0 0 1 -14 0 C569 286.6 572.4 283 576 277.6Z" fill="#3b95d6"/>
      <clipPath id="p"><rect x="540" y="366" width="162.4" height="15.8" rx="2.6"/></clipPath><g clip-path="url(#p)">${["#6b4fa0", "#2f86d0", "#1aa596", "#7cc04b", "#f7ae28", "#f8503c"].map((c, i) => `<rect x="${540 + i * 27.07}" y="366" width="27.3" height="16" fill="${c}"/>`).join("")}</g>
      <g fill="#3b4641">${text(608.8, 363, 5.8, "8", 'text-anchor="middle"')}${text(635, 363, 5.8, "9", 'text-anchor="middle"')}${text(661.6, 363, 5.8, "10", 'text-anchor="middle"')}</g>
      <rect x="528" y="395.4" width="187" height="36" fill="#fff"/><path d="M528 395.4H715" stroke="#e4e9e6" stroke-width="0.7"/><circle cx="621.2" cy="397" r="16.4" fill="#fff"/><circle cx="621.2" cy="397" r="14.4" fill="#14954a"/>
      <path d="M621.2 404.6v-9.4M621.2 398.4c-5 0-6.6-2.8-6.6-6.6 4.6 0 6.6 2.4 6.6 6.6Zm0-2.4c0-4 2-6 6.2-6 0 3.8-1.8 6-6.2 6Z" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M541 409.6l6.2-5.6 6.2 5.6v7h-4.2v-4.4h-4v4.4H541z" fill="#1d7a3c"/><g fill="none" stroke="#8b9590" stroke-width="1.5"><circle cx="584" cy="410.4" r="5"/><path d="M582 412.6l1.2-3.2 3.2-1.2-1.2 3.2z" stroke-width="1"/><rect x="653" y="405.6" width="10" height="9.6" rx="1.6"/><path d="M653 408.8h10M656 404.4v2M660 404.4v2"/><circle cx="695.6" cy="407.6" r="2.5"/><path d="M690.6 415.8c0-3 2.2-4.2 5-4.2s5 1.2 5 4.2z"/></g>
      <path d="M567.6 26 h106.4 c-3 0-4 2-4.2 5 -0.4 8-3 11.6-10 11.6 h-78 c-7 0-9.6-3.6-10-11.6 -0.2-3-1.2-5-4.2-5Z" fill="#06080a"/><rect x="608" y="30.8" width="24" height="2.4" rx="1.2" fill="#20262b"/><circle cx="642" cy="32" r="1.9" fill="#1c2a3c"/>
    </g>`;
  await save("pocket-soil-sensor", big, alpha, w, h, over);
}

const all = { "weather-station": weatherStation, "pocket-soil-sensor": pocketSoilSensor };
await Promise.all(Object.entries(all).filter(([n]) => !process.argv[2] || n === process.argv[2]).map(([, make]) => make()));
