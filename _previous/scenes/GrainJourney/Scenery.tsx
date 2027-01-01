import { memo } from "react";
import { GRAIN } from "~/components/Wordmark";
import { seeded } from "~/lib/random";
import { lineAt, linePath } from "./line";

const f = (n: number) => n.toFixed(1);
type P = { stage: number; w: number; h: number; ground: number; near: boolean };

/** Roots that branch as they go down. Drawn in as the stage works. */
function roots(x: number, y: number, len: number, r: () => number) {
  const out: string[] = [];
  const grow = (px: number, py: number, a: number, l: number, depth: number) => {
    const mx = px + Math.cos(a + (r() - 0.5) * 0.7) * l * 0.5, my = py + Math.sin(a) * l * 0.5;
    const ex = px + Math.cos(a) * l, ey = py + Math.sin(a) * l;
    out.push(`M${f(px)} ${f(py)}Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}`);
    if (depth) for (let i = 0; i < 2 + (r() > 0.5 ? 1 : 0); i++) { const t = 0.35 + r() * 0.6; grow(px + (ex - px) * t, py + (ey - py) * t, a + (r() - 0.5) * 1.9, l * (0.4 + r() * 0.25), depth - 1); }
  };
  for (let i = 0; i < 3; i++) grow(x, y, Math.PI / 2 + (i - 1) * 0.55 + (r() - 0.5) * 0.25, len * (i === 1 ? 1 : 0.7), 2);
  return out;
}

const TILE = { ripe: [900, 281, 216], green: [900, 234, 180], young: [900, 176, 135] } as const;
/** A row of wheat standing on y: one picture, repeated (made by scripts/build-crops.mjs). */
export function Crop({ kind, from, to, y, tall }: { kind: keyof typeof TILE; from: number; to: number; y: number; tall: number }) {
  const [tw, th, base] = TILE[kind], k = tall / base, w = tw * k;
  return Array.from({ length: Math.ceil((to - from) / w) }, (_, i) => <image key={i} href={`/scenes/crop-${kind}.avif`} x={from + i * w} y={y - th * k} width={w + 0.6} height={th * k} preserveAspectRatio="none" />);
}

function Soil({ stage, w, h, ground }: P) {
  const r = seeded(100 + stage);
  let stones = "", crumbs = "";
  for (let i = 0; i < w / 16; i++) {
    const x = r() * w, y = ground + 14 + r() * (h - ground), s = 1.2 + r() * 3.4;
    const d = `M${f(x - s * 1.4)} ${f(y)}a${f(s * 1.4)} ${f(s)} ${f(r() * 40)} 1 0 ${f(s * 2.8)} 0a${f(s * 1.4)} ${f(s)} 0 1 0 ${f(-s * 2.8)} 0Z`;
    if (r() > 0.72) stones += d; else crumbs += d;
  }
  const top = stage === 2 ? `M0 ${ground}H${w}` : linePath(stage, w, h, ground);
  const band = (k: number, wob: number) => {
    let d = `M0 ${f(h)}V${f(ground + h * k)}`;
    for (let i = 1; i <= 8; i++) d += `L${f((i / 8) * w)} ${f(ground + h * k + (i < 8 ? Math.sin(i * 1.9 + stage * 3) * wob : 0))}`;
    return `${d}V${f(h)}Z`;
  };
  return (
    <>
      <path d={`${top}V${h}H0Z`} fill="#5f4836" />
      <path d={band(0.075, 5)} fill="#79593f" />
      <path d={band(0.2, 9)} fill="#8c6646" />
      <path d={crumbs} fill="#4b382a" opacity=".5" />
      <path d={stones} fill="#c3aa8c" opacity=".55" />
    </>
  );
}

function Sown({ w, h, ground }: P) {
  const r = seeded(5);
  const seeds = [0.07, 0.17, 0.28, 0.38];
  const y = (u: number) => ground + lineAt(0, u) * h;
  return (
    <>
      {seeds.map((u, i) => {
        const x = u * w, top = y(u) + h * 0.032;
        return (
          <g key={u}>
            {roots(x, top, h * (0.13 + (i % 2) * 0.05), r).map((d, k) => <path key={k} d={d} pathLength={1} className="jr-draw" style={{ "--at": (k % 9) * 0.05 } as React.CSSProperties} fill="none" stroke="#eadcc2" strokeWidth={k % 4 ? 1.1 : 2} strokeLinecap="round" />)}
            <path d={GRAIN} transform={`translate(${f(x)} ${f(top)}) scale(${0.03 * Math.min(1.1, h / 800)}) rotate(${-20 + i * 23})`} fill="#dcc58f" />
            <g className="jr-rise" style={{ transformOrigin: `${f(x)}px ${f(top)}px` }}>
              <path d={`M${f(x)} ${f(top)}Q${f(x + 2)} ${f(top - h * 0.05)} ${f(x - 1)} ${f(top - h * 0.085)}M${f(x)} ${f(top - h * 0.045)}Q${f(x + 6)} ${f(top - h * 0.08)} ${f(x + 15)} ${f(top - h * 0.092)}`} fill="none" stroke="#7f9c5d" strokeWidth="3.4" strokeLinecap="round" />
            </g>
          </g>
        );
      })}
    </>
  );
}

function Watered({ w, h, ground, near }: P) {
  const gap = Math.max(90, w * 0.085), n = Math.ceil(w / gap);
  return (
    <>
      {near && <Crop kind="young" from={0} to={w} y={ground + 4} tall={h * 0.15} />}
      {Array.from({ length: n }, (_, i) => {
        const x = (i + 0.5) * gap;
        return (
          <g key={i}>
            <ellipse cx={x} cy={ground + 5} rx={gap * 0.47} ry={h * 0.2} className="jr-soak" style={{ transformOrigin: `${f(x)}px ${f(ground)}px`, clipPath: `inset(50% -10% 0 -10%)` }} fill="#33271f" opacity=".5" />
            <path d={`M${f(x)} ${f(ground - 13)}c-3 5-4 6-4 8a4 4 0 0 0 8 0c0-2-1-3-4-8Z`} fill="#7ba3bd" className="jr-drip" style={{ "--at": (i % 4) * 0.25 } as React.CSSProperties} />
          </g>
        );
      })}
      <path d={`M0 ${ground - 17}H${w}`} stroke="#26302e" strokeWidth="7" />
      {Array.from({ length: n }, (_, i) => <rect key={i} x={(i + 0.5) * gap - 7} y={ground - 22} width="14" height="10" rx="2" fill="#26302e" />)}
    </>
  );
}

function Watched({ w, h, ground, near }: P) {
  return <g className="jr-grow" style={{ transformOrigin: `50% ${ground}px` }}>{near && <Crop kind="green" from={0} to={w} y={ground + 2} tall={h * 0.2} />}</g>;
}

function Harvested({ w, h, ground, near }: P) {
  const gap = Math.max(9, w * 0.009);
  const r = seeded(8);
  let stubble = "";
  for (let x = 0; x < w; x += gap * 0.7) stubble += `M${f(x)} ${f(ground + 2)}l${f((r() - 0.5) * 5)} ${f(-h * (0.028 + r() * 0.014))}`;
  return (
    <>
      <path d={stubble} stroke="#c9ab6c" strokeWidth="2.4" fill="none" />
      <svg className="jr-cut" x="0" y="0" width={w * 0.62} height={h}>{near && <Crop kind="ripe" from={0} to={w * 0.62} y={ground + 2} tall={h * 0.24} />}</svg>
    </>
  );
}

function Weighed({ w, h, ground }: P) {
  const floor = ground + h * 0.16, gap = Math.max(46, w * 0.05), n = Math.ceil(w / gap) + 1, rr = Math.max(9, h * 0.017);
  const r = seeded(19);
  let heap = "";
  for (let x = 0; x < w; x += 5) for (let k = 0; k < 3; k++) heap += `M${f(x + r() * 5)} ${f(ground - 2 - k * 3.4 - r() * 2)}l${f(3 + r() * 2)} ${f(-1.5 + r() * 3)}`;
  return (
    <>
      <rect x="0" y={floor} width={w} height={h - floor} fill="#c9d3dc" />
      <path d={`M0 ${floor}H${w}`} stroke="#93a3b1" strokeWidth="2" />
      {Array.from({ length: Math.ceil(n / 3) }, (_, i) => <path key={i} d={`M${f((i * 3 + 1) * gap)} ${f(ground + 26)}V${f(floor)}M${f((i * 3 + 1) * gap - 14)} ${f(floor)}h28`} stroke="#5b7085" strokeWidth="7" />)}
      <rect x="0" y={ground + rr * 2 + 10} width={w} height="10" fill="#7d90a2" />
      {Array.from({ length: n }, (_, i) => {
        const x = i * gap, y = ground + rr + 9;
        return (
          <g key={i} className="jr-turn" style={{ transformOrigin: `${f(x)}px ${f(y)}px` }}>
            <circle cx={x} cy={y} r={rr} fill="#dfe6ec" stroke="#5b7085" strokeWidth="2.5" /><path d={`M${f(x - rr * 0.6)} ${f(y)}H${f(x + rr * 0.6)}`} stroke="#5b7085" strokeWidth="2.5" />
          </g>
        );
      })}
      <rect x="0" y={ground} width={w} height="9" fill="#22303a" />
      <path d={heap} stroke="#d0ac64" strokeWidth="2.6" strokeLinecap="round" className="jr-flow" />
    </>
  );
}

/** Sack: filled on the scale beam, stitched and tagged. */
export function Sack({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s * 1000)}e-3)`}>
      <path d="M-86 0C-104-52-98-150-78-196-70-214-60-224-52-232L52-232C62-222 72-212 80-194 100-148 104-52 86 0 40 8-42 8-86 0Z" fill="#e6d6b4" />
      <path d="M-52-232C-64-250-70-262-74-276-30-266 32-266 74-276 70-262 64-250 52-232 20-224-22-224-52-232Z" fill="#cfba90" />
      <path d="M-70-272C-30-262 30-262 70-272 62-280 40-283 0-283S-62-280-70-272Z" fill="#8b7248" />
      <path d="M52-232C62-222 72-212 80-194 100-148 104-52 86 0 70 4 56 5 44 5 66-60 66-160 30-229Z" fill="#c8b283" opacity=".7" />
      <path d="M-56-228C-20-220 22-220 56-228" fill="none" stroke="#a98d5a" strokeWidth="4" strokeDasharray="9 6" />
      <g transform="translate(-6 -108) scale(.16) rotate(-17)"><path d={GRAIN} fill="none" stroke="#6b5532" strokeWidth="34" /></g>
    </g>
  );
}

function Packed({ w, h, ground }: P) {
  const floor = ground + h * 0.16;
  return (
    <>
      <rect x="0" y={floor} width={w} height={h - floor} fill="#c9d3dc" />
      <path d={`M0 ${floor}H${w}`} stroke="#93a3b1" strokeWidth="2" />
      <path d={`M${f(w / 2)} ${f(ground + 12)}L${f(w / 2 + h * 0.075)} ${floor}H${f(w / 2 - h * 0.075)}Z`} fill="#2f5486" />
      <circle cx={w / 2} cy={ground + 14} r="8" fill="#13211f" />
    </>
  );
}

const scenes = [Sown, Watered, Watched, Harvested, Weighed, Packed];

/** The still ground. Kept apart from the moving parts so it is painted once. */
export const Ground = memo(function Ground(p: P) { return p.stage < 4 ? <Soil {...p} /> : null; });
export const Scenery = memo(function Scenery(p: P) { const Scene = scenes[p.stage]!; return <Scene {...p} />; });
