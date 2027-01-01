import type { Product } from "~/data";
import { pick } from "~/data";

export type Item = { product: Product; image?: string; hang?: boolean; label?: string; size?: number };
export type Stage = { id: string; verb: string; text: string; items: Item[] };

const item = (slug: string, extra: Partial<Item> = {}): Item => ({ product: pick(slug)[0]!, ...extra });

/** Six stages, each with the product that does that job. */
export const stages: Stage[] = [
  { id: "sown", verb: "Sown", text: "A grain goes into the ground. Sensors tell you whether the soil around it is wet, warm and fed.", items: [item("4g-soil-sensor"), item("multi-depth-soil-sensor")] },
  { id: "watered", verb: "Watered", text: "Water arrives when the root zone needs it, with fertiliser mixed in, one block at a time.", items: [item("irrigation-controller"), item("fertigation-controller"), item("4g-valve-controller")] },
  { id: "watched", verb: "Watched", text: "Rain, wind, heat and pests, read day and night while the crop comes up.", items: [item("weather-station"), item("greenhouse-climate-monitor"), item("insect-trapper")] },
  { id: "harvested", verb: "Harvested", text: "Off the stalk and onto the hook. The first weight of the season, taken where it was cut.", items: [item("weighing-scale-printer"), item("crane-scales", { hang: true })] },
  { id: "weighed", verb: "Weighed", text: "Load cells under the silo and the belt count every tonne as it goes past.", items: [item("belt-weighers", { size: 1.5 }), item("tank-silo-weighing-systems", { size: 0.9 }), item("s-type-load-cell", { size: 0.55 })] },
  { id: "packed", verb: "Packed", text: "Into the bag, checked, labelled and ready to go. Every pack the weight it says it is.", items: [item("online-checkweighers", { image: "showcase-checkweigher", size: 0.95 }), item("intelligent-weighing-labelling-solutions-tsi-pro-series", { size: 1.15, label: "TSI PRO Labelling" })] },
];
