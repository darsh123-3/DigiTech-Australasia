import type { Measure, Range } from "./product";

export type Category = { id: string; range: Range; name: string };

export const categories: Category[] = [
  { id: "irrigation", range: "agriculture", name: "Smart irrigation" },
  { id: "soil", range: "agriculture", name: "Soil sensors" },
  { id: "climate", range: "agriculture", name: "Weather and climate sensors" },
  { id: "water-air", range: "agriculture", name: "Water and gas testing" },
  { id: "crop-livestock", range: "agriculture", name: "Crop and livestock" },
  { id: "systems", range: "weighing", name: "Tank, hopper and belt systems" },
  { id: "scales", range: "weighing", name: "Industrial digital scales" },
  { id: "checkweighers", range: "weighing", name: "Online checkweighers" },
  { id: "load-cells", range: "weighing", name: "Load cells" },
  { id: "controllers", range: "weighing", name: "Digital indicators and controllers" },
  { id: "smart-scales", range: "weighing", name: "Smart scales" },
  { id: "labelling", range: "weighing", name: "Weighing and labelling" },
  { id: "lab", range: "laboratory", name: "Lab instruments" },
];

export const ranges: { id: Range; name: string }[] = [
  { id: "agriculture", name: "Agriculture" },
  { id: "weighing", name: "Weighing" },
  { id: "laboratory", name: "Laboratory" },
];

/** "What do you want to measure?" */
export const measures: { id: Measure; name: string; finder: boolean }[] = [
  { id: "soil", name: "Soil", finder: true },
  { id: "water", name: "Water", finder: true },
  { id: "weather", name: "Weather", finder: true },
  { id: "animals", name: "Animals", finder: true },
  { id: "gas", name: "Gas", finder: true },
  { id: "floor", name: "Weight on a floor", finder: true },
  { id: "belt", name: "Weight on a belt", finder: true },
  { id: "tank", name: "Weight in a tank", finder: true },
  { id: "pack", name: "Weight in a pack", finder: true },
  { id: "hook", name: "Weight on a hook", finder: false },
  { id: "force", name: "Force", finder: false },
];

export const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? id;
export const measureName = (id: Measure) => measures.find((m) => m.id === id)?.name;
