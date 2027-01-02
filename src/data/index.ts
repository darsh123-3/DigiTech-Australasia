import { agriProducts } from "./products.agri";
import { weighingProducts } from "./products.weighing";
import { educationProducts } from "./products.education";
import { powerProducts } from "./products.power";
import type { Product } from "./product";

/** Shown first wherever products are listed. */
const lead = [
  "weather-station", "4g-soil-sensor", "online-checkweighers", "belt-weighers", "multi-depth-soil-sensor", "crane-scales",
  "cobot-training-cell", "spf-21yp-power-factor-controller", "irrigation-controller", "industrial-floor-scales", "tank-silo-weighing-systems", "s-type-load-cell", "greenhouse-climate-monitor",
  "intelligent-weighing-labelling-solutions-tsi-pro-series", "pan-cake-load-cell", "cow-health-ear-tag", "water-testing-device",
  "shear-beam-load-cell", "industrial-pallet-weighing-scales", "fertigation-controller", "wt-aa7-series-intelligent-scale", "wt-k3s",
  "mobile-robots", "smart-factory-digital-twin", "plc-hmi-training-kit", "scara-robot-training-cell", "arduino-iot-trainer", "3d-printers", "tsc-26y-thyristor-switch",
];
const rank = (p: Product) => {
  const i = lead.indexOf(p.slug);
  return i < 0 ? lead.length : i;
};

/** Products still waiting for a photo come after the others. */
const blank = (p: Product) => !p.image && !p.scene;

export const products: Product[] = [...agriProducts, ...weighingProducts, ...educationProducts, ...powerProducts].sort((a, b) => rank(a) - rank(b) || Number(blank(a)) - Number(blank(b)));
const bySlug = new Map(products.map((p) => [p.slug, p]));
export const getProduct = (slug: string | null | undefined) => (slug ? bySlug.get(slug) : undefined);
export const pick = (...slugs: string[]) => slugs.map((s) => bySlug.get(s)).filter((p): p is Product => !!p);

export function related(p: Product, n = 4): Product[] {
  const score = (q: Product) =>
    (q.category === p.category ? 3 : 0) + q.measures.filter((m) => p.measures.includes(m)).length * 2 + (q.range === p.range ? 1 : 0) + (rank(q) < lead.length ? 1 : 0);
  return products.filter((q) => q.slug !== p.slug).sort((a, b) => score(b) - score(a)).slice(0, n);
}
export * from "./product";
