import { seeded } from "~/lib/random";

const f = (n: number) => n.toFixed(1);
const blob = (x: number, y: number, rx: number, ry: number) => `M${f(x - rx)} ${f(y)}a${f(rx)} ${f(ry)} 0 1 0 ${f(rx * 2)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-rx * 2)} 0Z`;

/** A gum: tall pale trunk forking into rising limbs, foliage in loose clumps with sky between. */
function gum(x: number, h: number, r: () => number) {
  const lean = (r() - 0.5) * h * 0.16;
  let trunk = "", crown = "";
  const w = h * 0.021;
  const fork = -h * (0.3 + r() * 0.12);
  const bx = x + lean * 0.5;
  trunk += `M${f(x - w * 1.3)} 0Q${f(x + lean * 0.2 - w)} ${f(fork * 0.5)} ${f(bx - w * 0.7)} ${f(fork)}H${f(bx + w * 0.7)}Q${f(x + lean * 0.2 + w)} ${f(fork * 0.5)} ${f(x + w * 1.3)} 0Z`;
  const limbs = 4 + Math.floor(r() * 2);
  for (let i = 0; i < limbs; i++) {
    const side = (i / (limbs - 1) - 0.5) * 2;
    const reach = side * h * (0.2 + r() * 0.12);
    const ex = bx + lean * 0.6 + reach;
    const ey = -h * (0.94 - Math.abs(side) * (0.2 + r() * 0.16) - r() * 0.05);
    const mx = bx + reach * 0.35, my = (fork + ey) * 0.52;
    trunk += `M${f(bx - w * 0.5)} ${f(fork)}Q${f(mx - w * 0.3)} ${f(my)} ${f(ex)} ${f(ey)}Q${f(mx + w * 0.5)} ${f(my)} ${f(bx + w * 0.5)} ${f(fork)}Z`;
    // Clumps hang around the end of each limb and a little way down it.
    for (let k = 0; k < 6; k++) {
      const down = r();
      const cx = ex + (mx - ex) * down * 0.5 + (r() - 0.5) * h * 0.15;
      const cy = ey + (my - ey) * down * 0.45 + (r() - 0.45) * h * 0.1;
      const s = h * (0.036 + r() * 0.05);
      crown += blob(cx, cy, s * 1.15, s * (0.72 + r() * 0.25));
    }
  }
  return { trunk, crown };
}

const r = seeded(41);
const trees = (() => {
  const near = { trunk: "", crown: "" }, far: string[] = [];
  // Distant scrub along the fence line, with gaps.
  for (let x = -10; x < 1450; x += 9 + r() * 16) {
    if ((x > 330 && x < 470) || (x > 880 && x < 1010)) continue;
    const h = 5 + r() * 9;
    far.push(blob(x, -h * 0.55, 7 + r() * 9, h * 0.55));
  }
  for (const [x, h] of [[46, 66], [84, 92], [131, 58], [196, 74], [500, 44], [531, 56], [566, 40], [1046, 48], [1092, 70], [1126, 98], [1176, 62], [1268, 54], [1366, 82], [1410, 104]] as const) {
    const g = gum(x, h, r);
    near.trunk += g.trunk;
    near.crown += g.crown;
  }
  return { ...near, scrub: far.join("") };
})();

/** Low blue range, a thin line of gums, and nothing else. Bottom edge is the horizon. */
export function Horizon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 -200 1440 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      <path d="M0 0V-44C90-58 150-84 236-92 300-97 342-74 402-71 470-68 520-98 590-104 650-109 700-86 770-78 850-69 900-60 980-58 1070-56 1140-76 1230-74 1310-72 1370-58 1440-60V0Z" fill="#c6d1d4" />
      <path d="M0 0V-26C120-34 220-50 330-46 430-42 500-30 620-32 760-34 850-48 960-42 1080-36 1200-26 1440-36V0Z" fill="#b3c1c3" />
      <path d={trees.scrub} fill="#93a49c" />
      <path d={trees.trunk} fill="#a29f91" />
      <path d={trees.crown} fill="#778c80" fillOpacity=".92" />
    </svg>
  );
}
