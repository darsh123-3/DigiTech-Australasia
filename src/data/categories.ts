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
  { id: "ed-automation", range: "education", name: "Industrial automation lab" },
  { id: "ed-mechatronics", range: "education", name: "Mechatronics lab" },
  { id: "ed-robotics", range: "education", name: "Industrial robotics lab" },
  { id: "ed-industry-4", range: "education", name: "Industry 4.0" },
  { id: "ed-ai", range: "education", name: "AI and machine learning kits" },
  { id: "ed-cnc", range: "education", name: "CNC simulators" },
  { id: "ed-welding", range: "education", name: "Welding simulators" },
  { id: "ed-pneumatics", range: "education", name: "Pneumatics lab" },
  { id: "ed-hydraulics", range: "education", name: "Hydraulics lab" },
  { id: "ed-process", range: "education", name: "Process automation lab" },
  { id: "ed-e-mobility", range: "education", name: "Electric mobility lab" },
  { id: "ed-ar-vr", range: "education", name: "AR and VR lab" },
  { id: "ed-idea", range: "education", name: "Centre of excellence and IDEA lab" },
  { id: "ed-microcontroller", range: "education", name: "Microcontroller lab" },
  { id: "ed-embedded", range: "education", name: "Embedded systems lab" },
  { id: "ed-iot", range: "education", name: "IoT lab" },
  { id: "ed-dsp", range: "education", name: "DSP lab" },
  { id: "ed-vlsi", range: "education", name: "VLSI and FPGA lab" },
  { id: "ed-pcb-making", range: "education", name: "PCB manufacturing lab" },
  { id: "ed-pcb-prototyping", range: "education", name: "PCB prototyping lab" },
  { id: "ed-fabrication", range: "education", name: "Digital fabrication" },
  { id: "pw-controllers", range: "power", name: "Power factor controllers" },
  { id: "pw-switches", range: "power", name: "Thyristor switches" },
  { id: "pw-reactors", range: "power", name: "Detuned reactors" },
  { id: "pw-monitoring", range: "power", name: "Remote power monitoring" },
];

export const ranges: { id: Range; name: string }[] = [
  { id: "agriculture", name: "Agriculture" },
  { id: "weighing", name: "Weighing" },
  { id: "laboratory", name: "Laboratory" },
  { id: "education", name: "Education" },
  { id: "power", name: "Power control" },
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
