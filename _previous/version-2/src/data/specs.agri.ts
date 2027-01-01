import type { SpecTable } from "./product";

const t = (rows: Record<string, string>): SpecTable[] => [{ rows: Object.entries(rows) }];

/** Maker's figures. If the maker does not publish it, it is not here. */
export const agriSpecs: Record<string, SpecTable[]> = {
  "irrigation-controller": t({ Controls: "Water pump and field valves", Schedule: "Daily, with a time and duration for each plot", Operation: "Display and buttons on the cabinet", Housing: "Outdoor cabinet" }),
  "fertigation-controller": t({ Controls: "Fertiliser dosing, irrigation pump, valves", Channels: "Several fertiliser tanks", Operation: "Touch screen" }),
  "auto-irrigation-system": t({ Controls: "Water pump on and off", "Decides from": "Soil moisture and weather in your field" }),
  "4g-valve-controller": t({ Controls: "Open, close and schedule valves", Connection: "4G", Power: "Solar" }),
  "solenoid-valve": t({ Type: "Latching, pulse operated", Body: "Plastic", Connection: "Threaded ends" }),
  "4g-soil-sensor": t({ Measures: "Moisture, temperature, pH, EC, NPK", Connection: "4G" }),
  "multi-depth-soil-sensor": t({ Measures: "Soil moisture and temperature at several depths", "Probe length": "62.5 cm", Connection: "Wireless", Power: "Solar" }),
  "pocket-soil-sensor": t({ Connection: "Plugs into a phone", "Test time": "About a minute" }),
  "gauge-tensiometer": t({ Range: "−100 to 0 kPa", "Soil temperature": "−20 to 60 °C", Output: "RS485", "Probe lengths": "6, 10, 15 or 18 cm" }),
  "soil-water-potential-sensor": t({ Range: "0–239 kPa", Connection: "LoRa wireless", Sealing: "IP68", Power: "Rechargeable battery" }),
  lysimeter: t({ Measures: "Crop water use and drainage below the roots", Capacity: "10 kg", Accuracy: "0.1 g", Body: "Mild steel", Battery: "1 year" }),
  "weather-station": t({ Measures: "Temperature, humidity, rain, wind, sunlight", Power: "Solar" }),
  "micro-weather-station": t({ Measures: "Live weather and soil data", Records: "Past readings by date" }),
  "greenhouse-climate-monitor": t({ Measures: "Air temperature and humidity", Display: "Wall-mounted screen" }),
  "greenhouse-climate-controller": t({ Measures: "Air temperature and humidity", Connection: "4G", Power: "Solar", Shield: "Sun shield over the sensor" }),
  "temperature-humidity-sensor": t({ Measures: "Air temperature and humidity", Shield: "Radiation shield" }),
  "metal-waterproof-probe": t({ Temperature: "−40 to 120 °C, ±0.3 °C", Humidity: "0–100 %RH, ±3 %RH", Output: "RS485", Cable: "1 m", Housing: "Metal, waterproof" }),
  "gas-sensor": t({ "Carbon dioxide": "0–5000 ppm", "Also reads": "Ethylene, oxygen, ammonia, nitrogen", Dust: "PM2.5 and PM10", Climate: "Temperature and humidity", Sampling: "Built-in pump" }),
  "water-testing-device": t({ Measures: "TDS, EC, pH, salinity, temperature" }),
  "insect-trapper": t({ Power: "Solar", Control: "Rain, light, time and remote" }),
  "cow-health-ear-tag": t({ Alerts: "Possible heat, rising temperature", Connection: "Bluetooth", App: "Works offline" }),
  "weighing-scale-printer": t({ Capacity: "Up to 75 kg", Printer: "58 mm", Connection: "Bluetooth", App: "Works offline" }),
  "garden-tools": t({ Operation: "One hand" }),
  "digital-penetrometer": t({ Range: "0–50 mm", Reading: "0.01 mm", Needle: "100 g", "Power supply": "220 V" }),
};
