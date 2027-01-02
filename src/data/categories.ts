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
  { id: "ed-pcb-making", range: "education", name: "PCB manufacturing lab" },
  { id: "ed-fabrication", range: "education", name: "Digital fabrication" },
  // Embedded was part of education at first, so its ids start with "ed-" too. They are in links and stay as they are.
  { id: "ed-pcb-prototyping", range: "embedded", name: "PCB lab" },
  { id: "ed-dsp", range: "embedded", name: "DSP lab" },
  { id: "ed-embedded", range: "embedded", name: "Embedded lab" },
  { id: "ed-iot", range: "embedded", name: "IoT lab" },
  { id: "ed-microcontroller", range: "embedded", name: "Microcontroller lab" },
  { id: "ed-vlsi", range: "embedded", name: "VLSI and FPGA lab" },
  { id: "pw-controllers", range: "power", name: "Power factor controllers" },
  { id: "pw-switches", range: "power", name: "Thyristor switches" },
  { id: "pw-reactors", range: "power", name: "Detuned reactors" },
  { id: "pw-systems", range: "power", name: "Power factor systems" },
  { id: "pw-monitoring", range: "power", name: "SCADA system" },
  { id: "pw-modems", range: "power", name: "Data modems" },
];

/**
 * Education has two levels: its main categories, each with its sub-categories.
 * `about` is the line on the sub-category's card, `face` the product whose photo stands for it.
 */
export type Sub = { id: string; about: string; face: string };
export type MainCategory = { id: string; name: string; face: string; subs: Sub[] };
export const mainCategories: MainCategory[] = [
  { id: "automation", name: "Automation labs", face: "plc-hmi-training-kit", subs: [
    { id: "ed-automation", about: "PLCs, touch screens, sensors, servo motors and drives to wire and program.", face: "plc-hmi-training-kit" },
    { id: "ed-mechatronics", about: "Small working production lines that feed, check, assemble and store parts.", face: "mechatronics-training-platform" },
    { id: "ed-pneumatics", about: "Build air circuits by hand, then run them by relay or PLC.", face: "electro-pneumatic-trainer-kit" },
    { id: "ed-hydraulics", about: "Valves, cylinders and a power pack for building hydraulic circuits.", face: "hydraulic-component-training-kit" },
    { id: "ed-process", about: "Control level, flow, pressure and temperature on a real process rig.", face: "process-automation-trainer" },
    { id: "ed-e-mobility", about: "Batteries, motor controllers and charging, with faults you can switch in.", face: "e-mobility-lab" },
  ] },
  { id: "robotics", name: "Robotics and AI", face: "humanoid-robot", subs: [
    { id: "ed-robotics", about: "Robot arms, cobots, mobile robots and humanoids, with safe training cells.", face: "humanoid-robot" },
    { id: "ed-industry-4", about: "Connected factories in miniature, with live data and digital twins.", face: "smart-factory-digital-twin" },
    { id: "ed-ai", about: "Cameras, sensors and AI that see, map a room and find faults.", face: "physical-ai-robotics-kit" },
  ] },
  { id: "simulators", name: "Simulators and VR", face: "vr-welding-simulator", subs: [
    { id: "ed-cnc", about: "Practise turning and milling with no metal to waste and nothing to break.", face: "cnc-milling-simulator" },
    { id: "ed-welding", about: "Practise MIG, TIG and stick welds in a headset, without using any steel.", face: "vr-welding-simulator" },
    { id: "ed-ar-vr", about: "Headsets, computers and lessons for walking around machines in 3D.", face: "ar-vr-lab-setup" },
  ] },
  { id: "fabrication", name: "Fabrication and PCB", face: "pcb-milling-prototype-machine", subs: [
    { id: "ed-fabrication", about: "Print parts in resin, metal or plastic, and circuit boards on a desk.", face: "3d-printers" },
    { id: "ed-pcb-making", about: "Mill a circuit board, then place and solder its parts.", face: "pcb-milling-prototype-machine" },
    { id: "ed-idea", about: "Rooms and benches set up for project work, from 3D printing to robots.", face: "centre-of-excellence-lab" },
  ] },
];
/** The types of every other range, in the order they are shown. */
export type Listed = "agriculture" | "weighing" | "embedded" | "power";
export const subCategories: Record<Listed, Sub[]> = { agriculture: [
  { id: "irrigation", about: "Controllers and valves that water each plot on time and dose the fertiliser.", face: "irrigation-controller" },
  { id: "soil", about: "Read the moisture where the roots are, with or without a cable.", face: "4g-soil-sensor" },
  { id: "climate", about: "Solar weather stations for the paddock, and sensors for the greenhouse.", face: "weather-station" },
  { id: "water-air", about: "Test water, or the gases in a shed or cold store, on the spot.", face: "water-testing-device" },
  { id: "crop-livestock", about: "An ear tag that watches over cattle, an insect trap and a plant tying tool.", face: "cow-health-ear-tag" },
], weighing: [
  { id: "systems", about: "Weigh what is in a tank or hopper, or what passes along a belt.", face: "belt-weighers" },
  { id: "scales", about: "Floor, bench, crane, pallet and counting scales with digital displays.", face: "crane-scales" },
  { id: "checkweighers", about: "Check every pack in motion, and flag the light and heavy ones.", face: "online-checkweighers" },
  { id: "load-cells", about: "The sensor inside a scale, ready to build into your own machine.", face: "pan-cake-load-cell" },
  { id: "controllers", about: "Show the weight, then act on it: fill a bag, mix a batch or stop a feeder.", face: "wt-m10fb-tft-touch-ration-batching-controller-4-scale" },
  { id: "smart-scales", about: "Bench scales with a screen that count and check, and a scale that prints.", face: "wt-aa7-series-intelligent-scale" },
  { id: "labelling", about: "Weigh the item and print its label in one step.", face: "barcode-label-printing-scales" },
], embedded: [
  { id: "ed-pcb-prototyping", about: "Mill a circuit board, plate its holes and press its layers in your own lab.", face: "pcb-milling-machine" },
  { id: "ed-dsp", about: "Process audio and video signals in real time.", face: "tms320c6748-dsp-board" },
  { id: "ed-embedded", about: "ARM boards with the screen, keypad and motor drivers already fitted.", face: "stm32f407-cortex-m4-board" },
  { id: "ed-iot", about: "An Arduino trainer with a set of sensors, RFID, Bluetooth and Wi-Fi.", face: "arduino-iot-trainer" },
  { id: "ed-microcontroller", about: "8051, ATmega and PIC boards for a first program, and sensor modules to add.", face: "8051-development-board-pro" },
  { id: "ed-vlsi", about: "FPGA boards for designing and testing your own digital hardware.", face: "artix-7-fpga-board" },
], power: [
  { id: "pw-controllers", about: "Watch the supply, and switch capacitors in and out to hold your power factor on target.", face: "spf-21yp-power-factor-controller" },
  { id: "pw-switches", about: "Switch capacitors fast and without a sound, with no moving contacts to wear.", face: "tsc-26y-thyristor-switch" },
  { id: "pw-reactors", about: "Protect capacitors from harmonics on sites with drives and rectifiers.", face: "detuned-reactor" },
  { id: "pw-systems", about: "A complete cabinet that corrects up to 100 kVAR, with its controller in the door.", face: "power-factor-correction-system" },
  { id: "pw-monitoring", about: "See every panel live in a web browser, change its settings and get alarms.", face: "cloud-power-monitoring" },
  { id: "pw-modems", about: "Send readings from your panels to the cloud over the mobile network.", face: "4g-data-modem" },
] };
/** The product whose photo stands for a category, where one is chosen. */
export const faceOf = (category: string) => [...mainCategories.flatMap((m) => m.subs), ...Object.values(subCategories).flat()].find((s) => s.id === category)?.face;
const mainOf = new Map(mainCategories.flatMap((m) => m.subs.map((s) => [s.id, m] as const)));
/** The many indicators and controllers, sorted by what they do. The first that fits the name counts. */
export const controllerKinds = [
  { id: "belt", name: "Belt and feeder controllers", fits: /Weighfeeder|Belt Weigher/ },
  { id: "packing", name: "Packing and filling controllers", fits: /Packing|Filling/ },
  { id: "batching", name: "Batching controllers", fits: /Batching/ },
  { id: "force", name: "Force controllers", fits: /Force Controller/ },
  { id: "modules", name: "Modules and amplifiers", fits: /Module|Amplifier|Transmitter/ },
  { id: "indicators", name: "Weighing indicators", fits: /Indicator/ },
  { id: "weighing", name: "Weighing controllers", fits: /./ },
] as const;
export const kindOf = (p: { category: string; name: string }) => (p.category === "controllers" ? controllerKinds.find((k) => k.fits.test(p.name)) : undefined);
/** The main category a sub-category belongs to. Only education has them. */
export const mainCategoryOf = (category: string) => mainOf.get(category);

export const ranges: { id: Range; name: string }[] = [
  { id: "agriculture", name: "Agriculture" },
  { id: "weighing", name: "Weighing" },
  { id: "laboratory", name: "Laboratory" },
  { id: "education", name: "Education" },
  { id: "embedded", name: "Embedded" },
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
