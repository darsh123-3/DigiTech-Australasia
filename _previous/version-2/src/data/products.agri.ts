import { product, type Product } from "./product";

const maker = "FZ Evergreen Agro Tech";
const p = (x: Omit<Parameters<typeof product>[0], "maker" | "range"> & { range?: Product["range"] }) =>
  product({ range: "agriculture", maker, image: x.slug, ...x });

/** Agriculture range. Facts from the maker's site, wording our own. */
export const agriProducts: Product[] = [
  p({
    slug: "irrigation-controller", name: "Irrigation Controller", category: "irrigation", measures: ["water"],
    summary: "Runs your pump and valves on a schedule, with its own watering time for every plot.",
    uses: ["Field irrigation, plot by plot", "Pump and valve control", "Outdoor installation"],
  }),
  p({
    slug: "fertigation-controller", name: "Fertigation Controller", category: "irrigation", measures: ["water"],
    summary: "Doses liquid fertiliser into the irrigation water, so every plant is fed as it is watered.",
    uses: ["Feeding through irrigation lines", "Crops that need several fertilisers", "Pump and valve schedules"],
  }),
  p({
    slug: "auto-irrigation-system", name: "Auto Irrigation System", image: undefined, scene: "sprinkler-above", category: "irrigation", measures: ["water", "soil"],
    summary: "Turns the water pump on when the soil is dry and off when it is wet enough.",
    uses: ["Pump control from soil moisture", "Blocks watered to need, not to the clock"],
  }),
  p({
    slug: "4g-valve-controller", name: "4G Valve Controller", category: "irrigation", measures: ["water"], cellular: true,
    summary: "Opens, closes and schedules irrigation valves from your phone, on solar power.",
    uses: ["Valves a long way from the shed", "Sites without mains power"],
  }),
  p({
    slug: "solenoid-valve", name: "Pulse Solenoid Valve", category: "irrigation", measures: ["water"],
    summary: "Opens or closes an irrigation line with one short pulse, then holds its position using no power.",
    uses: ["Drip and sprinkler mains", "Solar valve controllers"],
  }),
  p({
    slug: "4g-soil-sensor", name: "4G Soil Sensor", category: "soil", measures: ["soil"], cellular: true,
    summary: "Reads soil moisture, temperature, pH, EC and NPK, and sends them to your phone.",
    uses: ["Irrigation timing", "Fertiliser planning"],
  }),
  p({
    slug: "multi-depth-soil-sensor", name: "Multi-Depth Soil Sensor", category: "soil", measures: ["soil"],
    summary: "Reads moisture and temperature at several depths, so you can see how far the water has soaked in.",
    uses: ["Checking water reaches the roots", "Deep-rooted crops", "Sites without mains power"],
  }),
  p({
    slug: "pocket-soil-sensor", name: "Pocket Soil Sensor", category: "soil", measures: ["soil"],
    summary: "Plugs into your phone and tests the soil in about a minute.",
    uses: ["Spot checks around the paddock", "Agronomist visits"],
  }),
  p({
    slug: "gauge-tensiometer", name: "Soil Tensiometer", category: "soil", measures: ["soil"],
    summary: "Shows how hard the roots have to pull to get water, and the soil temperature.",
    uses: ["Irrigation timing", "Crop and soil trials"],
  }),
  p({
    slug: "soil-water-potential-sensor", name: "Wireless Soil Water Sensor", category: "soil", measures: ["soil"],
    summary: "Sits buried at the roots and reports, without cables, how easily the crop can draw water.",
    uses: ["Root-zone monitoring", "Paddocks where cables get in the way"],
  }),
  p({
    slug: "lysimeter", name: "Lysimeter", category: "soil", measures: ["soil", "water"],
    summary: "Weighs a block of soil with the crop growing in it, to show how much water the crop uses and how much drains away.",
    uses: ["Crop water-use research", "Drainage and water-quality studies"],
  }),
  p({
    slug: "weather-station", name: "Weather Station", category: "climate", measures: ["weather"],
    summary: "Solar station that records temperature, humidity, rain, wind and sunlight where your crop is.",
    uses: ["Spray and irrigation decisions", "Farm weather records", "Field research"],
  }),
  p({
    slug: "micro-weather-station", name: "Micro Weather Station", category: "climate", measures: ["weather", "soil"],
    summary: "Compact station that shows live weather and soil data, and lets you look up any past date.",
    uses: ["Smaller blocks", "Season-to-season comparison"],
  }),
  p({
    slug: "greenhouse-climate-monitor", name: "Greenhouse Climate Monitor", category: "climate", measures: ["weather"],
    summary: "Wall-mounted screen that shows the temperature and humidity in your greenhouse at a glance.",
    uses: ["Greenhouses", "Polyhouses", "Nurseries"],
  }),
  p({
    slug: "greenhouse-climate-controller", name: "4G Greenhouse Climate Controller", category: "climate", measures: ["weather"], cellular: true,
    summary: "Sends the greenhouse temperature and humidity to your phone, so you know when to cool, vent or mist.",
    uses: ["Greenhouses you cannot always be in", "Sites without mains power"],
  }),
  p({
    slug: "temperature-humidity-sensor", name: "Temperature and Humidity Sensor", category: "climate", measures: ["weather"],
    summary: "Reads true air temperature and humidity from behind a shield that keeps the sun off.",
    uses: ["Greenhouses", "Open fields"],
  }),
  p({
    slug: "metal-waterproof-probe", name: "Metal Waterproof Probe", category: "climate", measures: ["weather"],
    summary: "Reads temperature and humidity in dusty or wet places where a plastic sensor would not last.",
    uses: ["Dusty sheds and stores", "Wet areas"],
  }),
  p({
    slug: "gas-sensor", name: "Gas Sensor EG-600M", model: "EG-600M", category: "water-air", measures: ["gas"],
    summary: "Handheld detector with its own pump that reads carbon dioxide, other gases and fine dust.",
    uses: ["Greenhouses", "Cold storage", "Cattle sheds"],
  }),
  p({
    slug: "water-testing-device", name: "Water Testing Device", category: "water-air", measures: ["water"],
    summary: "Checks irrigation or stock water for salts, pH and temperature before it reaches the crop or the trough.",
    uses: ["Bore and dam water", "Irrigation water", "Stock water"],
  }),
  p({
    slug: "insect-trapper", name: "Insect Trapper EVA-IK01", model: "EVA-IK01", category: "crop-livestock", measures: ["weather"],
    summary: "Solar lamp that draws in crop pests at night and kills them. It switches itself by light, rain and time.",
    uses: ["Night-flying crop pests", "Growers who want to spray less"],
  }),
  p({
    slug: "cow-health-ear-tag", name: "Cattle Ear Tag", category: "crop-livestock", measures: ["animals"],
    summary: "Warns you when a cow may be on heat or its temperature is rising, on a phone app that works offline.",
    uses: ["Heat detection", "Early signs of illness"],
  }),
  p({
    slug: "weighing-scale-printer", name: "Weighing Scale with Printer", category: "crop-livestock", measures: ["pack", "hook"],
    summary: "Hanging scale that sends the weight to your phone and prints it, with no signal needed.",
    uses: ["Weighing produce in the field", "Packing sheds"],
  }),
  p({
    slug: "garden-tools", name: "Garden Tying Machine", category: "crop-livestock", measures: [],
    summary: "Hand tool that ties vines and plants to wires and stakes with one squeeze.",
    uses: ["Vines", "Staked plants"],
  }),
  p({
    slug: "digital-penetrometer", name: "Digital Penetrometer", range: "laboratory", category: "lab", measures: [],
    summary: "Laboratory instrument that measures how far a needle sinks into asphalt or bitumen.",
    uses: ["Asphalt and bitumen testing laboratories"],
  }),
];
