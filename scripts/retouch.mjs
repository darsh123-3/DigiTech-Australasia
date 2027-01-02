/**
 * Three farm photos that an automatic cut-out cannot do justice: their outlines are drawn by hand here, in pixels of the
 * original, so every edge is sharp at any size, and flaws in the picture itself are mended. The finished pictures go to
 * photos/ready, and fetch-images.mjs uses those exactly as they are.
 *
 *   node scripts/retouch.mjs            all three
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

/**
 * The soil probe, the 4G station and the phone. The probe and the station are the maker's photo with a drawn outline. The
 * phone is a flat screen of plain shapes, too small in the photo to enlarge well, so it is set again: same layout, same
 * readings, same curves.
 */
async function soilSensor4g() {
  const { rgb, w, h } = await load("photos/clean/4g-soil-sensor.webp");
  const cap = (a, b, top, foot) => `<path d="M${a} ${foot - 2.4} L${a + 0.2} ${top + 9} C${a + 0.5} ${top + 3} ${a + 3} ${top} ${(a + b) / 2} ${top} C${b - 3} ${top} ${b - 0.5} ${top + 3} ${b - 0.2} ${top + 9} L${b} ${foot - 2.4} Q${b} ${foot} ${b - 2.4} ${foot} L${a + 2.4} ${foot} Q${a} ${foot} ${a} ${foot - 2.4}Z"/>`;
  const rods = `<path d="M112.1 212H119.4L119.2 308H112Z M142.4 212H150L149.6 308H142.4Z M171.3 212H178.9L178.8 308H171.3Z M201.1 212H208.6L208.2 308H201.3Z"/>`;
  const discs = `<path d="M284 378 L269 395.8 Q268.6 396.6 268.6 398 L268.7 403 Q269 404.4 271 404.8 L279.6 406.6 L270 419.4 L269.4 425 Q269.8 426.4 272 427 L279.4 428.8 L268.9 442.6 L268.5 446.6 Q268.8 448 271 448.6 L279 450.6 L269.6 463 L269.6 467 Q270 468.6 273 469.6 C288 473.6 312 475.4 336 475.5 L390 474 L416 460 L416 378Z"/>`;
  const dark = `<rect x="94.8" y="305.4" width="128.8" height="180.9" rx="16"/><path d="M141.4 484H177V498Q177 501.5 173.5 501.5H144.9Q141.4 501.5 141.4 498Z"/>
    <path d="M390.8 92.6 Q391 90 396 89.3 C406 88.3 424 88.3 432 89.3 Q437.2 90 437.4 92.6 V160 H390.8Z"/>
    <path d="M314.5 186 V174 Q315 161.4 327.4 160.6 L457 151.7 Q477.4 151.4 477.6 167 V402 Q477.2 410.4 469 410.6 L460 410.9 L436 410 V475.4 L474.6 479.4 Q479.6 479.8 479.7 481.6 V491.4 L448 504 Q444 505.8 438.6 505.6 L324.4 492.6 Q323.3 492.4 323.3 491.4 V482.4 Q323.4 481.2 325 480.7 L342 476 L380 440 L380 378.9 L340 378.6 L258 378 Q245.2 376.4 245.5 364.4 Q245.7 358.6 247.3 352 L284.4 196.4 Q287.6 185.4 298.6 184.7 L314.5 183.4Z"/>`;
  const holes = `<path d="M343.9 173.8 Q345 177.4 343.2 181.6 L341.7 181.2 Q341.6 176.6 343.9 173.8Z"/><path d="M452.8 167 C453.2 172.6 451 176 448.4 176.1 C446 174.2 446.6 167 452.8 167Z"/><ellipse cx="454.5" cy="390.5" rx="3.5" ry="6.6"/>`;
  const phone = `<path d="M508.5 207h3v11.4h-3zM508.5 231.6h3v24h-3zM508.5 268.6h3v26.6h-3zM705 245.4h3v44.6h-3z"/><rect x="509.6" y="136" width="197.4" height="362.2" rx="33"/>`;
  const caps = cap(109.9, 122.3, 172.2, 214.5) + cap(140.3, 152.7, 172.1, 214.5) + cap(169, 181.8, 172.1, 214.5) + cap(198.4, 211.1, 171.3, 214.3);
  const [alpha, gone] = await Promise.all([shape(w, h, rods + discs + dark + caps + phone), shape(w, h, holes)]);
  for (let i = 0; i < alpha.length; i++) alpha[i] = (alpha[i] * (255 - gone[i])) / 255;
  // The outermost pixels of a dark part are half backdrop. They take the colour of the part itself, so no pale line follows its edge.
  const one = (body) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`)).ensureAlpha().extractChannel(3).raw().toBuffer();
  const [hard, soft, all] = await Promise.all([one(dark + caps), one(discs + rods + `<path d="M284.4 196.4 Q287.6 185.4 298.6 184.7 L314.5 183.4 V187 H299 L290 196 L252 352 L254 377 L258 378 Q245.2 376.4 245.5 364.4 Q245.7 358.6 247.3 352Z"/>`), one(rods + discs + dark + caps + phone)]), good = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; good[i] = +(soft[i] > 250 || [0, 1, -1, w, -w].every((d) => hard[i + d] > 250)); }
  for (let turn = 0; turn < 5; turn++) {
    const now = Uint8Array.from(good);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (good[i]) continue;
      let n = 0, r = 0, g = 0, b = 0; for (const d of [1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w]) if (good[i + d]) { n++; r += rgb[(i + d) * 3]; g += rgb[(i + d) * 3 + 1]; b += rgb[(i + d) * 3 + 2]; }
      if (n) { rgb[i * 3] = r / n; rgb[i * 3 + 1] = g / n; rgb[i * 3 + 2] = b / n; now[i] = 1; }
    }
    good.set(now);
  }
  const big = await enhance(rgb, w, h, up, Uint8Array.from(all, (v) => (v > 60 ? 1 : 0)));
  // Straight edges and rods look stepped once they are three times as large. Each pixel there takes the mean of its
  // neighbours along the same line, and of nothing across it. From a to b, the product on the right hand side.
  const along = (ax, ay, bx, by, deep, reach, skin = 0.8) => {
    const was = Uint8Array.from(big), L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, W = w * up, H = h * up;
    for (let y = Math.floor((Math.min(ay, by) - deep) * up); y < (Math.max(ay, by) + deep) * up; y++) for (let x = Math.floor((Math.min(ax, bx) - deep) * up); x < (Math.max(ax, bx) + deep) * up; x++) {
      const px = (x + 0.5) / up - ax, py = (y + 0.5) / up - ay, t = px * ux + py * uy, d = py * ux - px * uy; if (t < 0 || t > L || d < -1.2 || d > deep) continue;
      const at = Math.max(skin, Math.min(deep - (skin > 0.7 ? 0 : skin), d)), sum = [0, 0, 0]; let n = 0;
      for (let s = Math.max(0, t - reach); s <= Math.min(L, t + reach); s += 0.5) {
        const X = (ax + ux * s - uy * at) * up - 0.5, Y = (ay + uy * s + ux * at) * up - 0.5, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0; if (x0 < 0 || y0 < 0 || x0 > W - 2 || y0 > H - 2) continue;
        const k = (y0 * W + x0) * 3; n++;
        for (let c = 0; c < 3; c++) sum[c] += (was[k + c] * (1 - fx) + was[k + 3 + c] * fx) * (1 - fy) + (was[k + W * 3 + c] * (1 - fx) + was[k + W * 3 + 3 + c] * fx) * fy;
      }
      const share = ease(t / 4) * ease((L - t) / 4) * ease((deep - d) / 0.8), i = (y * W + x) * 3; if (n) for (let c = 0; c < 3; c++) big[i + c] = Math.round(big[i + c] * (1 - share) + (sum[c] / n) * share);
    }
  };
  along(247.3, 352, 284.4, 196.4, 6, 26);
  along(327.4, 160.6, 390, 156.3, 2.6, 16); along(438, 153, 457, 151.7, 2.6, 8);
  for (const [a, b, c] of [[119.5, 119.2, 7.4], [150.1, 149.7, 7.7], [179, 178.9, 7.7], [208.7, 208.3, 7.4]]) along(a, 214.9, b, 304.9, c + 1, 22, 0.5);
  for (const [a, b] of [[109.9, 122.3], [140.3, 152.7], [169, 181.8], [198.4, 211.1]]) along(b, 180, b, 212.5, (b - a) / 2 + 0.8, 7), along(a, 212.5, a, 180, (b - a) / 2 + 0.8, 7);
  const text = (x, y, size, t, o = "") => `<text x="${x}" y="${y}" font-size="${size}" ${o}>${t}</text>`;
  const icon = (x, y, k, d, colour, width = 2) => `<path d="${d}" transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const heat = "M14.5 14.2V4.6a2.5 2.5 0 0 0-5 0v9.6a4.6 4.6 0 1 0 5 0Z", drops = "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05Z M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97";
  const rise = "M22 7 13.5 15.5 8.5 10.5 2 17M16 7h6v6", fall = "M22 17 13.5 8.5 8.5 13.5 2 7M16 17h6v-6";
  const card = (x, y, id, symbol, colour, value, unit, unitAt, line, up2, change) => `
    <rect x="${x}" y="${y}" width="80.6" height="106.6" rx="12.5" fill="#1d5a48" opacity="0.13" filter="url(#soft)"/><rect x="${x}" y="${y}" width="80.6" height="105.4" rx="12.5" fill="#fbfdfb"/><rect x="${x}" y="${y}" width="80.6" height="105.4" rx="12.5" fill="url(#${id})"/>
    <circle cx="${x + 16.3}" cy="${y + 19}" r="10.6" fill="${colour}" opacity="0.13"/>${symbol === heat ? icon(x + 8, y + 11.4, 0.69, heat, colour) : icon(x + 8.5, y + 11, 0.67, drops, colour)}
    ${text(x + 5.4, y + 49.4, 18.4, value, 'font-weight="700" fill="#15181b" letter-spacing="-0.1"')}${text(x + unitAt, y + 49.4, 10.6, unit, 'fill="#454b50"')}
    <path d="${line} V${y + 84} H${x + 5.6}Z" fill="${colour}" opacity="0.07"/><path d="${line}" fill="none" stroke="${colour}" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"/>
    ${icon(x + 5.2, y + 88.2, 0.42, up2 ? rise : fall, up2 ? "#1f9a4b" : "#cf2e35", 2.6)}${text(x + 17, y + 96.6, 9, change, `font-weight="600" fill="${up2 ? "#1f9a4b" : "#cf2e35"}"`)}
    <circle cx="${x + 68}" cy="${y + 93.4}" r="6" fill="#17b45a" opacity="0.14"/><circle cx="${x + 68}" cy="${y + 93.4}" r="2.7" fill="#14ad52"/>`;
  const tint = (id, colour) => `<linearGradient id="${id}" x1="1" y1="0" x2="0.25" y2="0.75"><stop offset="0" stop-color="${colour}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></linearGradient>`;
  const over = `
    <defs>${tint("c1", "#ffdccf")}${tint("c2", "#cbe4fb")}${tint("c3", "#fdebc2")}${tint("c4", "#b4f0f4")}
    <filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <linearGradient id="sc" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#eaf2ee"/><stop offset="0.45" stop-color="#d6f0e2"/><stop offset="1" stop-color="#e2f5ee"/></linearGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b4e51"/><stop offset="0.5" stop-color="#7d8184"/><stop offset="1" stop-color="#55585b"/></linearGradient>
    <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f5f5"/><stop offset="0.5" stop-color="#b9bdbf"/><stop offset="1" stop-color="#e3e5e6"/></linearGradient></defs>
    <path d="M508.5 207h3v11.4h-3zM508.5 231.6h3v24h-3zM508.5 268.6h3v26.6h-3zM705 245.4h3v44.6h-3z" fill="#3a3d40"/>
    <rect x="509.6" y="136" width="197.4" height="362.2" rx="33" fill="url(#rim)"/><rect x="511" y="137.3" width="194.6" height="359.4" rx="31.7" fill="url(#lit)"/><rect x="512.7" y="138.9" width="191.2" height="356" rx="30.2" fill="#050607"/>
    <rect x="519.6" y="145.5" width="177.4" height="341.6" rx="23.6" fill="url(#sc)"/><rect x="583.2" y="150.6" width="50.4" height="14" rx="7" fill="#050607"/><circle cx="626.3" cy="157.6" r="2.5" fill="#10161d"/><circle cx="626.3" cy="157.6" r="1.1" fill="#22344a"/>
    <g fill="#fff" opacity="0.72"><rect x="529.6" y="170" width="26.6" height="26.4" rx="8"/><rect x="607.6" y="170" width="25.6" height="26.4" rx="8"/><rect x="636.6" y="170" width="25.6" height="26.4" rx="8"/><rect x="664.6" y="170" width="25.6" height="26.4" rx="8"/></g>
    <path d="M542.2 189.6C541.9 184.6 543.6 181.4 547.6 179.6" fill="none" stroke="#4f9d12" stroke-width="1.3" stroke-linecap="round"/><path d="M549.8 177.3C550.4 183.4 547.8 187.2 542.6 186.2C541.8 180.6 544.6 177.6 549.8 177.3Z" fill="#57ab13"/><path d="M536.2 181.1C540 180.8 542 182.8 542.1 186.2C538.6 186.8 536.3 185 536.2 181.1Z" fill="#6cc01d"/>
    ${icon(613, 175.3, 0.62, "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5", "#1a1e21", 2.1)}${icon(670, 175.3, 0.62, "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", "#1a1e21", 2.1)}
    <g font-family="'Segoe UI', Roboto, Arial, sans-serif">${text(649.4, 186.2, 9.2, "EN", 'text-anchor="middle" font-weight="600" fill="#1a1e21"')}</g>
    <rect x="531.2" y="216.9" width="58.6" height="4.6" rx="2.3" fill="#0fae50"/>
    <g font-family="Arial, Helvetica, sans-serif">
    ${card(525.4, 232.8, "c1", heat, "#e8641c", "29.4", "°C", 45, "M531.4 296.4 L533.5 299.2 L535.4 297.1 L537.6 300.9 L538.9 299.6 L540.8 301.4 L543.5 301.8 L545.8 299.6 L547.0 300.5 L548.2 298.9 L550.1 302.6 L551.6 303.4 L553.9 298.0 L556.0 306.1 L560.8 300.5 L563.6 306.4 L565.1 305.1 L566.4 304.9 L568.6 301.4 L572.4 307.4 L575.8 303.6 L577.9 298.0 L580.8 303.6 L582.2 302.1 L583.5 304.5 L587.0 300.1 L591.1 307.4 L595.5 300.5 L597.4 302.6 L599.2 296.4", true, "+0.2")}
    ${card(611.6, 232.8, "c2", drops, "#1d86d2", "35.9", "%", 46.4, "M618.0 295.9 L620.1 300.5 L622.0 303.9 L624.5 302.0 L626.0 302.0 L627.2 300.1 L629.2 300.5 L631.4 299.9 L633.9 301.8 L636.4 299.5 L637.2 298.2 L640.5 298.0 L642.6 300.9 L646.0 305.1 L650.1 300.9 L652.0 302.6 L653.6 302.1 L656.1 304.5 L659.9 300.5 L662.0 300.9 L665.1 302.6 L667.6 300.5 L669.5 302.6 L671.6 301.1 L674.1 303.9 L676.4 302.6 L678.2 303.0 L680.1 300.8 L682.4 303.6 L684.8 303.4 L686.6 310.5", false, "-62.1")}
    ${card(525.4, 345.6, "c3", heat, "#e39a17", "23.6", "°C", 45, "M531.4 407.2 L533.5 410.4 L535.1 410.5 L537.0 412.0 L540.1 411.8 L543.9 412.2 L548.0 411.6 L551.4 413.2 L553.2 413.2 L556.0 417.4 L561.4 417.0 L564.5 418.5 L567.6 416.8 L572.6 418.5 L577.0 415.8 L580.8 415.4 L583.2 415.8 L587.0 414.5 L591.4 418.5 L594.8 415.5 L597.4 415.4 L599.8 412.6", false, "-5.4")}
    ${card(611.6, 345.6, "c4", drops, "#14a5c2", "2.8", "%", 35.4, "M618.2 420.8 L620.1 417.0 L622.0 410.5 L623.9 409.1 L627.2 408.2 L629.5 409.2 L635.1 409.5 L640.8 410.8 L644.2 408.9 L648.2 409.1 L653.9 410.4 L657.6 409.1 L660.1 410.1 L664.5 408.5 L672.0 409.1 L683.9 410.1 L686.6 420.8", true, "+1.1")}</g>`;
  await save("4g-soil-sensor", big, alpha, w, h, over);
}

const all = { "weather-station": weatherStation, "pocket-soil-sensor": pocketSoilSensor, "4g-soil-sensor": soilSensor4g };
await Promise.all(Object.entries(all).filter(([n]) => !process.argv[2] || n === process.argv[2]).map(([, make]) => make()));
