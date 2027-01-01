import * as THREE from "three";

/**
 * One wheat plant as a single mesh. Each vertex carries:
 *   part  0 stem, 1 leaf, 2 grain, 3 awn (whisker)
 *   t     0 at the ground, 1 at the tip of the ear
 * Height is 1. Near plants get full ears; far ones a simplified ear.
 */
export function stalkGeometry(detail: "near" | "far") {
  const pos: number[] = [], nor: number[] = [], part: number[] = [];
  const tri = (a: number[], b: number[], c: number[], p: number, n?: number[]) => {
    const m = n ?? (() => {
      const u = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!], v = [c[0]! - a[0]!, c[1]! - a[1]!, c[2]! - a[2]!];
      const k = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
      const l = Math.hypot(k[0]!, k[1]!, k[2]!) || 1;
      return k.map((x) => x / l);
    })();
    for (const q of [a, b, c]) { pos.push(q[0]!, q[1]!, q[2]!); nor.push(m[0]!, m[1]!, m[2]!); part.push(p); }
  };
  const near = detail === "near";
  const earBase = 0.82;

  // Stem: crossed ribbons, bending over a few segments.
  const seg = near ? 5 : 2;
  const wide = near ? 0.0042 : 0.0062;
  for (const [cx, cz] of near ? [[1, 0], [0, 1]] : [[1, 0]]) {
    for (let i = 0; i < seg; i++) {
      const y0 = (i / seg) * earBase, y1 = ((i + 1) / seg) * earBase;
      const A = [-wide * cx!, y0, -wide * cz!], B = [wide * cx!, y0, wide * cz!], C = [-wide * cx!, y1, -wide * cz!], D = [wide * cx!, y1, wide * cz!];
      const n = [cz! * 0.5, 0.2, cx! * 0.85];
      tri(A, B, C, 0, n); tri(B, D, C, 0, n);
    }
  }
  // Two dry leaves that arch away and droop.
  const leaf = (y: number, dir: number, len: number) => {
    const n = near ? 4 : 2;
    const pt = (k: number, side: number) => {
      const s = k / n, w = 0.0085 * Math.sin(Math.PI * Math.min(1, s * 0.86 + 0.14)) * side;
      return [Math.cos(dir) * len * s - Math.sin(dir) * w, y + len * (0.75 * s - 1.15 * s * s), Math.sin(dir) * len * s + Math.cos(dir) * w];
    };
    for (let k = 0; k < n; k++) { const a = pt(k, -1), b = pt(k, 1), c = pt(k + 1, -1), d = pt(k + 1, 1); tri(a, b, c, 1); tri(b, d, c, 1); }
  };
  leaf(0.46, 0.6, 0.24);
  if (near) leaf(0.62, 3.6, 0.19);

  // Ear: two ranks of plump grains, each with an awn.
  if (near) {
    const rows = 7;
    for (let i = 0; i < rows; i++) {
      for (const s of [-1, 1]) {
        const y = earBase - 0.005 + i * 0.0225 + (s > 0 ? 0.011 : 0);
        const size = 1 - Math.pow((i - 2.4) / 6.2, 2) * 0.9;
        const w = 0.0088 * size, l = 0.034 * size, ox = s * 0.0066 * size;
        const base = [ox * 0.4, y, 0], tip = [ox + s * 0.0075, y + l, 0];
        const mid = (a: number) => [ox + s * 0.0035 + Math.cos(a) * w, y + l * 0.42, Math.sin(a) * w * 0.95];
        const ring = [0, 1, 2, 3, 4].map((k) => mid((k / 5) * Math.PI * 2));
        ring.forEach((p, k) => { const q = ring[(k + 1) % 5]!; tri(base, q, p, 2); tri(tip, p, q, 2); });
        const al = 0.085 + 0.02 * Math.sin(i * 2.1);
        const end = [tip[0]! + s * al * 0.34, tip[1]! + al, (i % 3 - 1) * 0.014];
        tri([tip[0]! - 0.0009, tip[1]! - 0.004, 0], [tip[0]! + 0.0009, tip[1]! - 0.004, 0], end, 3, [0, 0.4, 0.9]);
      }
    }
  } else {
    const ring = [0, 1, 2, 3].map((k) => [Math.cos((k / 4) * Math.PI * 2) * 0.014, earBase + 0.055, Math.sin((k / 4) * Math.PI * 2) * 0.012]);
    ring.forEach((p, k) => { const q = ring[(k + 1) % 4]!; tri([0, earBase - 0.01, 0], q, p, 2); tri([0, earBase + 0.17, 0], p, q, 2); });
    for (const s of [-1, 0, 1]) tri([s * 0.006 - 0.0022, earBase + 0.09, 0], [s * 0.006 + 0.0022, earBase + 0.09, 0], [s * 0.05, earBase + 0.25, s * 0.012], 3, [0, 0.4, 0.9]);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("part", new THREE.Float32BufferAttribute(part, 1));
  return g;
}
