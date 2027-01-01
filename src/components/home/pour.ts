/** Grain falling into a bin on a load cell, and the signal going to the display. Plain canvas, no libraries. */
type Grain = { x: number; y: number; vx: number; vy: number; a: number; c: number };
type Opts = { onKg: (kg: number, steady: boolean) => void; onState: (pouring: boolean) => void };
const FULL = 25; // kg in a full bin
const tones = ["#ffd27a", "#efa038", "#fff0c9"];
const rnd = Math.random;

export function startPour(canvas: HTMLCanvasElement, screen: HTMLElement, { onKg, onState }: Opts) {
  const g = canvas.getContext("2d")!;
  const heap = document.createElement("canvas"), hg = heap.getContext("2d")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const col = 4;
  let w = 0, h = 0, d = 1, wide = true, bw = 0, bh = 0, bx = 0, by = 0, ex = 0, ey = 0, down = false;
  let hill: number[] = [], air: Grain[] = [], put = 0, total = 1;
  let pouring = false, auto = !calm, drain = 0, shown = 0, wait = 0, radio = true, frame = 0, last = 0, seen = false, clock = 0, slow = 0, skip = false;

  const set = (on: boolean) => { if (pouring !== on) { pouring = on; onState(on); } };
  const dash = (c: CanvasRenderingContext2D, x: number, y: number, a: number, l = 3.1) => { c.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); };
  /** Let one grain roll down the heap to where it stays. */
  const settle = (x: number, c: number) => {
    let i = Math.max(0, Math.min(hill.length - 1, Math.floor((x + rnd() * 24 - 12) / col)));
    for (let n = 0; n < 60; n++) {
      const l = i > 0 ? hill[i - 1] : Infinity, r = i < hill.length - 1 ? hill[i + 1] : Infinity;
      if (hill[i] - Math.min(l, r) < 2.4) break;
      i += l < r || (l === r && rnd() < 0.5) ? -1 : 1;
    }
    hill[i] += 2.1; put++;
    hg.strokeStyle = tones[c]; hg.lineWidth = 2.5; hg.lineCap = "round"; hg.beginPath();
    for (let k = 0; k < 2; k++) dash(hg, (i + rnd()) * col, bh - hill[i] + 2 + k * 2, (rnd() - 0.5) * 1.5);
    hg.stroke();
  };
  const clear = () => { hill = new Array(Math.floor(bw / col)).fill(0); put = 0; hg.clearRect(0, 0, bw, bh); };
  const fill = (part: number) => { while (put < total * part) settle(bw / 2 + (rnd() - 0.5) * 40, Math.floor(rnd() * 3)); };

  const fit = () => {
    const part = put / total;
    const box = canvas.parentElement!.getBoundingClientRect(), s = screen.getBoundingClientRect();
    w = box.width; h = box.height; d = Math.min(devicePixelRatio || 1, 2); wide = w >= 860;
    canvas.width = w * d; canvas.height = h * d;
    bw = Math.round((wide ? Math.min(w * 0.235, 290) : Math.min(w * 0.6, 260)) / col) * col;
    bh = Math.round(wide ? Math.min(h * 0.4, 190) : 136);
    bx = Math.round((wide ? w * 0.19 : w / 2) - bw / 2); by = Math.round(wide ? h * 0.17 : 62);
    down = !wide;
    ex = down ? s.left - box.left + s.width * 0.94 : s.left - box.left; ey = down ? s.top - box.top : s.top - box.top + s.height / 2;
    heap.width = bw * d; heap.height = bh * d; hg.setTransform(d, 0, 0, d, 0, 0);
    total = Math.round((bw * (bh - 34)) / col / 2.1);
    clear(); fill(part);
  };

  const steel = (x0: number, y0: number, x1: number, y1: number) => { const s = g.createLinearGradient(x0, y0, x1, y1); s.addColorStop(0, "#8794ad"); s.addColorStop(0.28, "#eef3fb"); s.addColorStop(0.55, "#b3bfd3"); s.addColorStop(1, "#66738f"); return s; };
  const draw = () => {
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const load = shown / FULL, bend = load * 11, mid = bx + bw / 2, top = by + bend;
    // spout
    g.fillStyle = steel(mid - 20, 0, mid + 20, 0); g.beginPath(); g.roundRect(mid - 20, -10, 40, 34, 5); g.fill(); g.beginPath(); g.roundRect(mid - 25, 18, 50, 10, 4); g.fill();
    // grains in the air
    g.lineCap = "round"; g.lineWidth = 2.5;
    for (let c = 0; c < 3; c++) { g.strokeStyle = tones[c]; g.beginPath(); for (const p of air) if (p.c === c) dash(g, p.x, p.y, p.a); g.stroke(); }
    // bin, cut open so the heap shows
    g.fillStyle = "rgb(255 255 255 / 0.07)"; g.fillRect(bx, top, bw, bh);
    g.save(); g.beginPath(); g.rect(bx, top - 40, bw, bh + 40); g.clip(); g.drawImage(heap, bx, top + drain * bh, bw, bh); g.restore();
    g.fillStyle = steel(bx - 9, 0, bx + bw + 9, 0);
    for (const x of [bx - 9, bx + bw]) { g.beginPath(); g.roundRect(x, top - 8, 9, bh + 14, 3); g.fill(); }
    g.beginPath(); g.roundRect(bx - 16, top + bh, bw + 32, 11, 4); g.fill();
    // the bar that bends: fixed on the right, loaded on the left
    const L = bw * 0.86, x0 = mid - L / 2, y0 = by + bh + 27, T = 27, sag = (t: number) => bend * (1 - t) ** 2 * (1 + t / 2);
    g.fillStyle = steel(0, y0 - 16, 0, y0); g.fillRect(x0 + 8, top + bh + 10, 34, y0 - by - bh - 9);
    g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(x0 + (L * i) / 24, y0 + sag(i / 24)); for (let i = 24; i >= 0; i--) g.lineTo(x0 + (L * i) / 24, y0 + T + sag(i / 24)); g.closePath(); g.fillStyle = steel(0, y0, 0, y0 + T + 8); g.fill();
    g.fillStyle = "#0b1433"; for (const t of [0.42, 0.56]) { g.beginPath(); g.arc(x0 + L * t, y0 + T / 2 + sag(t), 8.2, 0, 7); g.fill(); } g.fillRect(x0 + L * 0.42, y0 + T / 2 - 3 + sag(0.49), L * 0.14, 6);
    g.strokeStyle = `rgb(255 ${Math.round(150 - load * 62)} ${Math.round(90 - load * 60)})`; g.lineWidth = 4.5; for (const t of [0.42, 0.56]) { g.beginPath(); g.moveTo(x0 + L * t - 11, y0 + sag(t) - 0.5); g.lineTo(x0 + L * t + 11, y0 + sag(t) - 0.5); g.stroke(); }
    g.fillStyle = steel(0, y0 + T, 0, y0 + T + 24); g.fillRect(x0 + L - 46, y0 + T, 40, 15); g.beginPath(); g.roundRect(x0 - 12, y0 + T + 15, L + 24, 8, 3); g.fill();
    // the signal
    const ax = x0 + L, ay = y0 + T / 2, busy = (pouring || drain > 0 ? 1 : 0.35) * (0.35 + load * 0.65);
    const c1x = down ? ax + 46 : ax + (ex - ax) * 0.5, c1y = ay, c2x = down ? ex : ax + (ex - ax) * 0.5, c2y = down ? ey - 46 : ey;
    const at = (t: number): [number, number, number, number] => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t; const X = 3 * u * u * (c1x - ax) + 6 * u * t * (c2x - c1x) + 3 * t * t * (ex - c2x), Y = 3 * u * u * (c1y - ay) + 6 * u * t * (c2y - c1y) + 3 * t * t * (ey - c2y), q = Math.hypot(X, Y) || 1; return [a * ax + b * c1x + c * c2x + e * ex, a * ay + b * c1y + c * c2y + e * ey, -Y / q, X / q]; };
    const far = Math.hypot(ex - ax, ey - ay), size = down ? 6 : 15;
    if (radio) {
      const n = Math.round(far / 15); g.fillStyle = "#ff7a47";
      for (let i = 0; i <= n; i++) { const t = i / n, [x, y, nx, ny] = at(t), s = Math.sin(t * far * 0.055 - clock * 7), e = Math.sin(t * Math.PI) * size * busy * s; g.globalAlpha = 0.55 + 0.45 * Math.max(0, s); g.beginPath(); g.arc(x + nx * e, y + ny * e, 2.3 + 1.7 * Math.max(0, s), 0, 7); g.fill(); }
      g.globalAlpha = 1;
    } else {
      const n = Math.round(far / 3); g.strokeStyle = "#ff5a1f"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath();
      for (let i = 0; i <= n; i++) { const t = i / n, [x, y, nx, ny] = at(t), edge = Math.min(1, t * 8, (1 - t) * 8), e = (Math.sin(t * far * 0.05 - clock * 7) > 0.25 ? 1 : 0) * -size * busy * edge; g.lineTo(x + nx * e, y + ny * e); }
      g.stroke();
    }
    g.fillStyle = "#ff5a1f"; g.beginPath(); g.arc(ex, ey, 6, 0, 7); g.fill();
  };

  const tick = (t: number) => {
    if (!seen) { frame = 0; return; }
    frame = requestAnimationFrame(tick);
    // A computer that cannot keep up gets every second frame, so scrolling stays smooth.
    if (slow > 6 && (skip = !skip)) return;
    const gap = t - last; if (slow <= 6) slow = Math.max(0, slow + (gap > 21 ? 1 : -0.15));
    const dt = Math.min(0.05, gap / 1000 || 0); last = t; clock += dt;
    const mid = bx + bw / 2, bend = (shown / FULL) * 11;
    if (auto && !drain && !pouring) { wait -= dt; if (wait <= 0) { if (put >= total) drain = 0.001; else set(true); wait = put >= total ? 0 : 3.4; } }
    if (pouring && put + air.length < total) { const n = (total / 5.2) * dt; for (let i = Math.floor(n + rnd()); i > 0; i--) air.push({ x: mid + (rnd() - 0.5) * 26, y: 26 + rnd() * 8, vx: (rnd() - 0.5) * 34, vy: 90 + rnd() * 70, a: rnd() * 3, c: Math.floor(rnd() * 3) }); }
    if (pouring && put >= total && !air.length) { set(false); wait = 3.4; }
    air = air.filter((p) => { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 9; const i = Math.max(0, Math.min(hill.length - 1, Math.floor((p.x - bx) / col))); if (p.y < by + bend + bh - hill[i]) return true; settle(p.x - bx, p.c); return false; });
    if (drain) { drain += dt * 0.95; if (drain >= 1) { drain = 0; clear(); wait = 0.9; } }
    const goal = (Math.min(1, put / total) * FULL) * (1 - drain); shown += (goal - shown) * Math.min(1, dt * 9); if (Math.abs(goal - shown) < 0.004) shown = goal;
    onKg(shown, shown === goal); draw();
  };
  const run = () => { if (!frame && seen && !calm) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const still = () => { shown = Math.min(1, put / total) * FULL; onKg(shown, true); draw(); };

  fit(); if (calm) { fill(0.55); still(); } else draw();
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.25 }); eye.observe(canvas.parentElement!);
  // The drawing takes no memory or work while it is far from the screen.
  const close = new IntersectionObserver(([e]) => { canvas.style.display = e.isIntersecting ? "" : "none"; }, { rootMargin: "150px" }); close.observe(canvas.parentElement!);
  const size = new ResizeObserver(() => { const b = canvas.parentElement; if (!b?.clientWidth) return; if (b.clientWidth !== Math.round(w) || Math.abs(b.clientHeight - h) > 2) { air = []; fit(); if (calm) still(); else draw(); } }); size.observe(canvas.parentElement!);
  return {
    pour() { auto = false; if (calm) { if (put >= total) clear(); fill(Math.min(1, put / total + 0.15)); still(); return; } if (pouring) set(false); else { if (put >= total && !drain) { clear(); } set(true); } },
    empty() { auto = false; set(false); air = []; if (calm) { clear(); still(); } else if (put) drain = drain || 0.001; },
    radio(on: boolean) { radio = on; draw(); },
    stop() { cancelAnimationFrame(frame); frame = 0; seen = false; eye.disconnect(); close.disconnect(); size.disconnect(); },
  };
}
