import type { PhotoName } from "~/components/Photo";
import images from "./images.generated.json";
import { products } from "./index";
import type { Product } from "./product";
import trim from "./trim.generated.json";

/**
 * The opening of the home page. One round shows a product from every range, in the order of the header. The next round
 * brings another product from each, until all of them have had their turn. A range with fewer products starts again sooner.
 */
export const turns = ["Agriculture", "Weighing", "Education", "Embedded", "Power"] as const;

type Place = { photo: PhotoName; tall?: PhotoName; at?: string };
export type Scene = {
  slug: string; name: string; range: (typeof turns)[number]; image: string;
  /** Where it stands. */
  place: Place;
  /** The product inside its photo: left, top, width and height as shares of it. */
  box: [l: number, t: number, w: number, h: number];
  /** Width to height of the product. */
  shape: number;
  /** The widest it may be, in pixels, so that a small photo stays clear. */
  cap: number;
  /** How much of the height it may take. */
  tall: number;
  hang?: boolean; side?: boolean; flat?: boolean;
  /** Where its foot is and how wide, when that is not simply the whole width. */
  foot?: [x: string, wide: string];
};

/** The first rounds, chosen by hand. The rest follow by themselves. */
const first: Record<(typeof turns)[number], string[]> = {
  Agriculture: ["4g-soil-sensor", "solenoid-valve", "weather-station", "greenhouse-climate-monitor", "cow-health-ear-tag", "irrigation-controller", "pocket-soil-sensor", "garden-tools"],
  Weighing: ["belt-weighers", "crane-scales", "online-checkweighers", "industrial-pallet-weighing-scales", "s-type-load-cell", "industrial-bench-scales", "wt-t8-weighing-indicator"],
  Education: ["humanoid-robot", "plc-hmi-training-kit", "electro-pneumatic-trainer-kit", "siemens-plc-training-system", "mobile-robots", "cobot-training-cell", "cnc-lathe-simulator", "scara-robot-training-cell"],
  Embedded: ["arduino-iot-trainer", "spartan-7-fpga-board", "stm32f407-cortex-m4-board", "tms320c6748-dsp-board", "spartan-3e-fpga-board", "pic18f-development-board"],
  Power: ["tsc-26y-thyristor-switch", "spf-21yp-power-factor-controller", "detuned-reactor", "apf-09y-power-factor-controller", "4g-data-modem", "stc-15-solid-state-contactor"],
};
/** Another maker's logo is still on these photos. They join once the client has permission to take it off. */
const wait = new Set(["intelligent-weighing-labelling-solutions-tsi-pro-series", "wt-a11-a21-belt-loss-in-weight-weighfeeder-controller", "wt-b11-b21-material-level-weighing-controller", "wt-b11plus-b21-belt-loss-in-weight-weighfeeder-controller", "wt-d52-corrosion-proof-belt-weigher-indicator", "wt-e11-e01-e21-belt-loss-in-weight-weighfeeder-controller", "wt-e81-belt-loss-in-weight-weighfeeder-controller", "wt-mv-20c-isolated-bridge-amplifier"]);

/** By product or by photo. These do not cut free of their photo cleanly enough to stand here. They are on the Products page with everything else. */
const skip = new Set(["mechatronics-line", "metal-waterproof-probe", "wt-t7-series-intelligent-indicator", "tank-silo-weighing-systems", "pcb-milling-machine", "tsc-i-thyristor-switch", "tsc-m-thyristor-switch",
  "wt-m10al-tft-touch-ration-packing-controller-1-scale", "wt-m10eb-tft-touch-ration-batching-controller-1-scale"]);

const paddock: Place = { photo: "paddock", tall: "paddock-tall", at: "object-[50%_75%]" }, dusk: Place = { photo: "irrigator-dusk", at: "object-[20%_80%]" }, greenhouse: Place = { photo: "greenhouse", at: "object-[50%_60%]" };
const conveyor: Place = { photo: "conveyor", at: "object-[50%_100%]" }, sorting: Place = { photo: "sorting", at: "object-[50%_88%]" }, silos: Place = { photo: "silos", at: "object-[80%_100%]" }, plant: Place = { photo: "plant-soft", at: "object-[50%_70%]" };
/** The kind of place each type is used in. */
const byType: Record<string, Place> = { soil: paddock, climate: dusk, irrigation: { photo: "irrigator-wheels", at: "object-[81%_69%]" }, "water-air": { photo: "sprinkler", at: "object-[60%_100%]" }, "crop-livestock": paddock, systems: silos, scales: conveyor, checkweighers: sorting };
const own: Record<string, Partial<Scene>> = {
  "solenoid-valve": { image: "solenoid-valve-close", side: true, tall: 0.56 }, "4g-soil-sensor": { image: "4g-soil-sensor-close" }, "crane-scales": { hang: true, place: { photo: "conveyor", at: "object-[50%_12%]" } },
  "weather-station": { tall: 1, foot: ["62%", "44%"] }, "greenhouse-climate-monitor": { place: greenhouse }, "greenhouse-climate-controller": { place: greenhouse }, "temperature-humidity-sensor": { place: greenhouse }, "garden-tools": { place: greenhouse }, "insect-trapper": { place: dusk }, "digital-penetrometer": { place: { photo: "lab-soft" } },
  "humanoid-robot": { foot: ["46%", "70%"], tall: 0.96 }, "conveyor-weighing-systems": { place: sorting }, "flameproof-scales": { place: plant }, "online-checkweighers": { tall: 0.92 },
};
/** Names too long for one line here. */
const short: Record<string, string> = {
  "wt-b60t-weighing-totalizing-controller": "WT-B60[T] Totalising Controller", "wt-f11-weighing-totalizing-controller": "WT-F11 Totalising Controller", "wt-b60sl-mini-weighing-controller": "WT-B60S[L] Mini Controller", "wt-b60rf-mini-3d-3ch-force-measuring-controller": "WT-B60R[F] Mini Force Controller",
  "wt-m10al-tft-touch-ration-packing-controller-1-scale": "WT-M10[AL] Packing Controller", "wt-m10bh-tft-touch-ration-packing-controller-2-scale": "WT-M10[BH] Packing Controller", "wt-m10gh-tft-touch-ration-packing-controller-4-scale": "WT-M10[GH] Packing Controller",
  "wt-m10eb-tft-touch-ration-batching-controller-1-scale": "WT-M10[EB] Batching Controller", "wt-m10fb-tft-touch-ration-batching-controller-4-scale": "WT-M10[FB] Batching Controller", "wt-m10ck-tft-touch-auto-checkweigher-controller": "WT-M10[CK] Checkweigher Controller", "wt-m10bl-tft-touch-belt-loss-in-weight-weighfeeder-controller": "WT-M10[BL] Weighfeeder Controller",
  "wt-m60sl-din-rail-weighing-force-measuring-module": "WT-M60S[L] DIN Rail Module", "intelligent-weighing-labelling-solutions-tsi-pro-series": "TSI PRO Labelling Terminal", "smart-factory-digital-twin": "Smart Factory with Digital Twin",
  "spf-21yp-power-factor-controller": "Power Factor Controller", "stm32f407-cortex-m4-board": "STM32F407 Cortex-M4 Board", "tms320c6748-dsp-board": "TMS320C6748 DSP Board", "lpc1768-cortex-m3-board": "LPC1768 Cortex-M3 Board", "sensor-trainer-kit": "Sensor Trainer Kit", "spartan-7-fpga-board": "Spartan-7 FPGA Board", "spartan-3e-fpga-board": "Spartan-3E FPGA Board", "artix-7-fpga-board": "Artix-7 FPGA Board", "hopper-vessel-weighing-systems": "Hopper Weighing System", "apf-09y-power-factor-controller": "Power Factor Controller APF-09Y", "wt-b60sc-mini-crane-overload-protection-controller": "WT-B60S[C] Overload Controller", "tsc-i-thyristor-switch": "Thyristor Switch with Display",
};
const size = images as unknown as Record<string, { w: number; h: number; edge: string | null; scene?: boolean }>, inside = trim as unknown as Record<string, Scene["box"]>;

/** A photo taken in a room or a field has a second picture with only the product in it (scripts/stand.mjs). Without one, it is left out here. */
const standing = (p: Product) => (size[`${p.image}-stand`] ? `${p.image}-stand` : size[p.image!] && !size[p.image!]!.scene ? p.image! : null);

const rangeOf = (p: Product): Scene["range"] => ({ agriculture: "Agriculture", laboratory: "Agriculture", weighing: "Weighing", education: "Education", embedded: "Embedded", power: "Power" } as const)[p.range];
function scene(p: Product): Scene {
  const range = rangeOf(p), mine = own[p.slug] ?? {}, image = mine.image ?? standing(p)!, i = size[image]!, box = inside[image] ?? [0, 0, 1, 1];
  const place = byType[p.category] ?? { Agriculture: paddock, Weighing: plant, Education: { photo: "lab-soft" }, Embedded: { photo: "bench-soft" }, Power: { photo: "panels-soft" } }[range] as Place;
  const w = i.w * box[2], h = i.h * box[3];
  return { slug: p.slug, name: short[p.slug] ?? p.name, range, image, place, box, shape: +(w / h).toFixed(3), cap: image.endsWith("-close") ? 900 : Math.round(w * 1.4), tall: 0.84, flat: i.edge !== null, ...mine };
}

/** One slide for each photo. Products that share a photo would look like the same product twice. */
const lists = turns.map((range) => {
  const mine = products.filter((p) => p.image && standing(p) && rangeOf(p) === range && !wait.has(p.slug) && !skip.has(p.slug) && !skip.has(p.image)).sort((a, b) => Number(!!a.photoNote) - Number(!!b.photoNote));
  const one = mine.filter((p, n) => mine.findIndex((q) => q.image === p.image) === n);
  const lead = first[range].map((s) => one.find((p) => p.slug === s)).filter((p): p is Product => !!p), rest = one.filter((p) => !lead.includes(p));
  // Each type is spread evenly over the rounds, so the controllers do not all come in a row.
  const types = [...new Set(rest.map((p) => p.category))].map((c) => rest.filter((p) => p.category === c));
  const spread = types.flatMap((l) => l.map((p, n) => [p, (n + 0.5) / l.length] as const)).sort((a, b) => a[1] - b[1]).map(([p]) => p);
  return [...lead, ...spread].map(scene);
});
export const rounds = Math.max(...lists.map((l) => l.length)), shown = lists.map((l) => l.length);

/** The nth scene. 0 is the one in the page itself; "from" is the round this visitor had reached, so a new visit brings new products. */
export function sceneAt(n: number, from = 0): Scene {
  const turn = ((n % 5) + 5) % 5, list = lists[turn]!, round = Math.floor(n / 5) + (n && from ? from - (turn ? 0 : 1) : 0);
  return list[((round % list.length) + list.length) % list.length]!;
}
