import { smooth } from "~/scenes/GrainJourney/line";

/** What the load cell is doing at each point of the scroll (0 to 1). */
export const LAND = 0.7;
const ring = (p: number) => (p < LAND ? 0 : 1 - Math.exp(-(p - LAND) * 26) * Math.cos((p - LAND) * 62));
export const plan = (p: number) => {
  const away = smooth(p, 0.44, 0.58);
  const fall = Math.min(1, Math.max(0, (p - 0.6) / (LAND - 0.6)));
  return { away, open: smooth(p, 0.04, 0.26) * (1 - smooth(p, 0.46, 0.6)), fall: fall * fall, bend: ring(p) };
};
export const step = (p: number) => (p < 0.44 ? 0 : p < LAND + 0.02 ? 1 : 2);

/** The same bend, drawn as a signal across the page. */
export const signalPath = (w: number, h: number) => {
  let d = "";
  for (let i = 0; i <= 200; i++) d += `${i ? "L" : "M"}${((i / 200) * w).toFixed(1)} ${(h * 0.86 - ring(i / 200) * h * 0.6).toFixed(1)}`;
  return d;
};
export const LABELS = [
  { name: "Cover", up: 34, side: 1 },
  { name: "Strain gauges", up: 30, side: 1 },
  { name: "Metal body", up: -46, side: 1 },
  { name: "Cable", up: 34, side: -1 },
] as const;
