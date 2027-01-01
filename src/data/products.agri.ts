import { product, type Product } from "./product";

const p = (x: Omit<Parameters<typeof product>[0], "range"> & { range?: Product["range"] }) =>
  product({ range: "agriculture", image: x.slug, ...x });

/** Agriculture range. Facts from the source product pages, wording our own. */
export const agriProducts: Product[] = [
  p({
    slug: "irrigation-controller", name: "Irrigation Controller", category: "irrigation", measures: ["water"],
    summary: "Automates your pump and valves, with its own watering schedule for every plot.",
    uses: ["Field irrigation, plot by plot", "Pump and valve control", "Outdoor installation"],
  }),
  p({
    slug: "fertigation-controller", name: "Fertigation Controller", category: "irrigation", measures: ["water"],
    summary: "Doses liquid fertiliser into the irrigation water automatically, set from a touch screen.",
    uses: ["Feeding through irrigation lines", "Crops that need several fertilisers", "Pump and valve schedules"],
  }),
  p({
    slug: "auto-irrigation-system", name: "Auto Irrigation System", image: undefined, scene: "paddock", category: "irrigation", measures: ["water", "soil"],
    summary: "Lets the soil decide: it starts the pump when sensors read dry, and stops it when they read wet enough.",
    uses: ["Pump control from soil moisture", "Blocks watered to need, not to the clock"],
  }),
  p({
    slug: "4g-valve-controller", name: "4G Valve Controller", category: "irrigation", measures: ["water"], cellular: true,
    summary: "Solar-powered remote control: open, close and schedule irrigation valves from your phone.",
    uses: ["Valves a long way from the shed", "Sites without mains power"],
  }),
  p({
    slug: "solenoid-valve", name: "Pulse Solenoid Valve", category: "irrigation", measures: ["water"],
    summary: "Electronic valve that opens or closes with one short pulse, then holds its position using no power.",
    uses: ["Drip and sprinkler mains", "Solar valve controllers"],
  }),
  p({
    slug: "4g-soil-sensor", name: "4G Soil Sensor", category: "soil", measures: ["soil"], cellular: true,
    summary: "Connected probe that reads moisture, temperature, pH, EC and NPK, and sends them to your phone.",
    uses: ["Irrigation timing", "Fertiliser planning"],
  }),
  p({
    slug: "multi-depth-soil-sensor", name: "Multi-Depth Soil Sensor", category: "soil", measures: ["soil"],
    summary: "Solar-powered wireless probe that reads moisture and temperature at several depths, so you can see how far the water has soaked in.",
    uses: ["Checking water reaches the roots", "Deep-rooted crops", "Sites without mains power"],
  }),
  p({
    slug: "pocket-soil-sensor", name: "Pocket Soil Sensor", category: "soil", measures: ["soil"],
    summary: "Turns your phone into a soil tester: plug it in and have a reading in about a minute.",
    uses: ["Spot checks around the paddock", "Agronomist visits"],
  }),
  p({
    slug: "gauge-tensiometer", name: "Soil Tensiometer", category: "soil", measures: ["soil"],
    summary: "Digital reading of how hard the roots have to pull to get water, along with the soil temperature.",
    uses: ["Irrigation timing", "Crop and soil trials"],
  }),
  p({
    slug: "soil-water-potential-sensor", name: "Wireless Soil Water Sensor", category: "soil", measures: ["soil"],
    summary: "Buried at the roots, it reports by LoRa radio how easily the crop can draw water.",
    uses: ["Root-zone monitoring", "Paddocks where cables get in the way"],
  }),
  p({
    slug: "lysimeter", name: "Lysimeter", category: "soil", measures: ["soil", "water"],
    summary: "Precision weighing for a living block of soil and crop, to show how much water the crop uses and how much drains away.",
    uses: ["Crop water-use research", "Drainage and water-quality studies"],
  }),
  p({
    slug: "weather-station", name: "Weather Station", category: "climate", measures: ["weather"],
    summary: "Solar-powered station that logs temperature, humidity, rain, wind and sunlight right where your crop is.",
    uses: ["Spray and irrigation decisions", "Farm weather records", "Field research"],
  }),
  p({
    slug: "micro-weather-station", name: "Micro Weather Station", category: "climate", measures: ["weather", "soil"],
    summary: "Compact station with live weather and soil data, and a history you can search by date.",
    uses: ["Smaller blocks", "Season-to-season comparison"],
  }),
  p({
    slug: "greenhouse-climate-monitor", name: "Greenhouse Climate Monitor", category: "climate", measures: ["weather"],
    summary: "Live digital display of the temperature and humidity in your greenhouse, readable at a glance.",
    uses: ["Greenhouses", "Polyhouses", "Nurseries"],
  }),
  p({
    slug: "greenhouse-climate-controller", name: "4G Greenhouse Climate Controller", category: "climate", measures: ["weather"], cellular: true,
    summary: "Solar-powered monitor that sends greenhouse temperature and humidity to your phone, so you know when to cool, vent or mist.",
    uses: ["Greenhouses you cannot always be in", "Sites without mains power"],
  }),
  p({
    slug: "temperature-humidity-sensor", name: "Temperature and Humidity Sensor", category: "climate", measures: ["weather"],
    summary: "Shielded sensor that reads true air temperature and humidity, even in full sun.",
    uses: ["Greenhouses", "Open fields"],
  }),
  p({
    slug: "metal-waterproof-probe", name: "Metal Waterproof Probe", category: "climate", measures: ["weather"],
    summary: "Reads temperature and humidity in dusty or wet places where a plastic sensor would not last.",
    uses: ["Dusty sheds and stores", "Wet areas"],
  }),
  p({
    slug: "gas-sensor", name: "Gas Sensor EG-600M", model: "EG-600M", category: "water-air", measures: ["gas"],
    summary: "Handheld digital detector with its own pump. Reads carbon dioxide, other gases and fine dust.",
    uses: ["Greenhouses", "Cold storage", "Cattle sheds"],
  }),
  p({
    slug: "water-testing-device", name: "Water Testing Device", category: "water-air", measures: ["water"],
    summary: "Digital tester that reads salts, pH and temperature before the water reaches the crop or the trough.",
    uses: ["Bore and dam water", "Irrigation water", "Stock water"],
  }),
  p({
    slug: "insect-trapper", name: "Insect Trapper EVA-IK01", model: "EVA-IK01", category: "crop-livestock", measures: ["weather"],
    summary: "Solar lamp that draws in crop pests at night and kills them. Its sensors switch it by light, rain and time.",
    uses: ["Night-flying crop pests", "Growers who want to spray less"],
  }),
  p({
    slug: "cow-health-ear-tag", name: "Cattle Ear Tag", category: "crop-livestock", measures: ["animals"],
    summary: "Smart tag that alerts your phone when a cow may be on heat or its temperature is rising. The app works offline.",
    uses: ["Heat detection", "Early signs of illness"],
  }),
  p({
    slug: "weighing-scale-printer", name: "Weighing Scale with Printer", range: "weighing", category: "smart-scales", measures: ["pack", "hook"],
    summary: "Hanging scale that sends the weight to your phone by Bluetooth and prints it, with no signal needed.",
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
