/**
 * The technology in each product, read from the makers' own figures (the specs files).
 * If the maker does not say it, it is not here. A "?" after a product means it is an optional extra.
 */
export type TechId = "4g" | "wireless" | "bluetooth" | "phone" | "solar" | "touch" | "network" | "serial" | "analog" | "twin" | "cloud";
export type Tech = { id: TechId; name: string; what: string };

export const techs: Tech[] = [
  { id: "4g", name: "4G", what: "Sends its readings over the mobile phone network." },
  { id: "wireless", name: "Wireless probe", what: "Reports by radio, so there is no cable to run through the paddock." },
  { id: "bluetooth", name: "Bluetooth", what: "Talks to an app on a phone nearby, even where there is no signal." },
  { id: "phone", name: "On your phone", what: "Shows its readings or takes its orders on your phone." },
  { id: "solar", name: "Solar powered", what: "Runs on sunlight, so it can stand where there is no mains power." },
  { id: "touch", name: "Touch screen", what: "Set up and read from a colour touch screen." },
  { id: "network", name: "Network port", what: "Plugs into your wired network to share its data." },
  { id: "serial", name: "RS485 or RS232", what: "Connects by cable to a PLC, a computer or a printer." },
  { id: "analog", name: "4–20 mA", what: "Sends its reading as a standard signal that control systems read." },
  { id: "twin", name: "Digital twin", what: "Has a working copy in software, so a program can be tested before the machine moves." },
  { id: "cloud", name: "Cloud dashboard", what: "Shows its data in a web browser, wherever you are." },
];

const has: Record<TechId, string> = {
  "4g": "4g-soil-sensor 4g-valve-controller greenhouse-climate-controller 4g-data-modem",
  wireless: "multi-depth-soil-sensor soil-water-potential-sensor",
  bluetooth: "arduino-iot-trainer humanoid-robot cow-health-ear-tag weighing-scale-printer",
  phone: "4g-soil-sensor 4g-valve-controller greenhouse-climate-controller pocket-soil-sensor cow-health-ear-tag weighing-scale-printer",
  solar: "weather-station multi-depth-soil-sensor 4g-valve-controller greenhouse-climate-controller insect-trapper",
  touch: "plc-hmi-training-kit advanced-plc-hmi-training-kit vfd-two-axis-plotter-kit handling-robot-training-cell 3d-printers wt-m10fb-tft-touch-ration-batching-controller-4-scale wt-aa7-series-intelligent-scale intelligent-weighing-labelling-solutions-tsi-pro-series fertigation-controller wt-t7-series-intelligent-indicator wt-w10-intelligent-indicator wt-m10al-tft-touch-ration-packing-controller-1-scale wt-m10bh-tft-touch-ration-packing-controller-2-scale wt-m10gh-tft-touch-ration-packing-controller-4-scale wt-m10fl-tft-touch-ration-filling-controller wt-m10eb-tft-touch-ration-batching-controller-1-scale wt-m10ck-tft-touch-auto-checkweigher-controller wt-m10sf-ff-tft-touch-force-measuring-controller wt-m10bl-tft-touch-belt-loss-in-weight-weighfeeder-controller",
  network: "advanced-plc-hmi-training-kit cobot-training-cell tms320c6748-dsp-board stm32f407-cortex-m4-board artix-7-fpga-board online-checkweighers wt-aw20 wt-gm02-weighing-indicator wt-tw20 wt-ew20-indicator wt-gmt-p1-weighing-transmitter tank-silo-weighing-systems? hopper-vessel-weighing-systems? conveyor-weighing-systems? wt-f11-weighing-totalizing-controller? wt-h16a-d-ration-packing-controller? wt-h18f-e-ration-batching-controller? wt-b11-b21-material-level-weighing-controller? wt-m10al-tft-touch-ration-packing-controller-1-scale? wt-m10bh-tft-touch-ration-packing-controller-2-scale? wt-m10gh-tft-touch-ration-packing-controller-4-scale? wt-m10fl-tft-touch-ration-filling-controller? wt-m10eb-tft-touch-ration-batching-controller-1-scale? wt-m10fb-tft-touch-ration-batching-controller-4-scale? wt-m10ck-tft-touch-auto-checkweigher-controller? wt-m10sf-ff-tft-touch-force-measuring-controller? wt-m10bl-tft-touch-belt-loss-in-weight-weighfeeder-controller? wt-e11-e01-e21-belt-loss-in-weight-weighfeeder-controller? wt-e81-belt-loss-in-weight-weighfeeder-controller? wt-a11-a21-belt-loss-in-weight-weighfeeder-controller? wt-b11plus-b21-belt-loss-in-weight-weighfeeder-controller? wt-d52-corrosion-proof-belt-weigher-indicator?",
  serial: "spf-21yp-power-factor-controller spf-21ys-power-factor-controller spf-21x-power-factor-controller? tsc-26y-thyristor-switch 4g-data-modem gauge-tensiometer metal-waterproof-probe online-checkweighers wt-k3s wt-k3a wt-t3-weighing-indicator wt-t6-t9-v6-weighing-indicator wt-t8-weighing-indicator wt-gm02-weighing-indicator wt-b60t-weighing-totalizing-controller wt-f11-weighing-totalizing-controller wt-b60sl-mini-weighing-controller wt-h16a-d-ration-packing-controller wt-b66a-d-ration-packing-controller wt-m10al-tft-touch-ration-packing-controller-1-scale wt-m10bh-tft-touch-ration-packing-controller-2-scale wt-m10gh-tft-touch-ration-packing-controller-4-scale wt-m10fl-tft-touch-ration-filling-controller wt-h18f-e-ration-batching-controller wt-b68u-ration-batching-controller wt-m10eb-tft-touch-ration-batching-controller-1-scale wt-m10fb-tft-touch-ration-batching-controller-4-scale wt-m10ck-tft-touch-auto-checkweigher-controller wt-b11-b21-material-level-weighing-controller wt-b60sc-mini-crane-overload-protection-controller wt-b60f-force-measuring-controller wt-b60rf-mini-3d-3ch-force-measuring-controller wt-m10sf-ff-tft-touch-force-measuring-controller wt-m10bl-tft-touch-belt-loss-in-weight-weighfeeder-controller wt-e11-e01-e21-belt-loss-in-weight-weighfeeder-controller wt-e81-belt-loss-in-weight-weighfeeder-controller wt-a11-a21-belt-loss-in-weight-weighfeeder-controller wt-b11plus-b21-belt-loss-in-weight-weighfeeder-controller wt-d52-corrosion-proof-belt-weigher-indicator wt-k5-din-rail-weighing-module wt-tw20 wt-aw20 wt-ew20-indicator industrial-table-top-scales tank-silo-weighing-systems? hopper-vessel-weighing-systems? conveyor-weighing-systems?",
  analog: "wt-k3s wt-k3a? wt-gm02-weighing-indicator wt-lc-load-cell-analog-signal-amplifier tank-silo-weighing-systems? hopper-vessel-weighing-systems? conveyor-weighing-systems?",
  twin: "smart-factory-digital-twin advanced-plc-hmi-training-kit cobot-training-cell handling-robot-training-cell mig-welding-robot-training-cell scara-robot-training-cell humanoid-robot ai-mini-factory machine-simulator-suite industry-4-advanced-manufacturing",
  cloud: "cloud-power-monitoring smart-factory-digital-twin industry-4-basic-platform",
};

const inside = new Map<string, (Tech & { optional: boolean })[]>();
for (const t of techs)
  for (const s of has[t.id].split(" ")) {
    const slug = s.replace("?", "");
    inside.set(slug, [...(inside.get(slug) ?? []), { ...t, optional: s.endsWith("?") }]);
  }

export const techOf = (slug: string) => inside.get(slug) ?? [];
export const hasTech = (slug: string, id: string) => techOf(slug).some((t) => t.id === id);
export const techSlugs = (id: TechId) => has[id].split(" ").map((s) => s.replace("?", ""));
