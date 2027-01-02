import { useRef } from "react";
import { EnquireBand } from "~/components/Enquire";
import { DayDusk } from "~/components/Photo";
import { Groups, type Group } from "~/components/Groups";
import { PageHero } from "~/components/PageHero";
import { SubCategories } from "~/components/SubCategories";
import { pick } from "~/data";
import { useArrivals } from "~/lib/motion";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Smart farming: soil moisture sensors, weather stations and irrigation control",
    description: "Smart farming technology for Australian growers: soil moisture sensors, solar weather stations, irrigation controllers and livestock monitoring. Based in Victoria.",
    path: "/solutions/agriculture",
    jsonLd: [breadcrumb([["Home", "/"], ["Agriculture", "/solutions/agriculture"]])],
  });

const groups: Group[] = [
  { id: "soil", name: "Soil", ask: "Is there water where the roots are?", text: "The surface can be dust while the root zone is wet, or the other way round. Our probes read the soil at the depth that matters, and several send the data to you without a cable.", links: [["All soil products", "/products?category=soil"]], items: pick("multi-depth-soil-sensor", "4g-soil-sensor", "gauge-tensiometer", "pocket-soil-sensor", "soil-water-potential-sensor") },
  { id: "water", name: "Water", ask: "Which block gets water next?", text: "Automate it. Set the time for each plot once, and the controllers run the pump, open the valves and dose the fertiliser. One takes its orders from your phone.", links: [["All irrigation products", "/products?category=irrigation"]], items: pick("irrigation-controller", "fertigation-controller", "4g-valve-controller", "solenoid-valve") },
  { id: "weather", name: "Weather", ask: "What is the air doing out there?", text: "Rain at the homestead is not rain in the back paddock. Put a solar station where the crop is, or a live screen where the seedlings are.", links: [["All weather products", "/products?category=climate"]], items: pick("weather-station", "greenhouse-climate-monitor", "micro-weather-station", "temperature-humidity-sensor", "greenhouse-climate-controller") },
  { id: "stock", name: "Stock and crop", ask: "Which animal needs a look today?", text: "A smart ear tag watches temperature and signs of heat between your rounds, and alerts an app on your phone. The rest of this group looks after the crop.", links: [["All crop and livestock products", "/products?category=crop-livestock"]], items: pick("cow-health-ear-tag", "insect-trapper", "garden-tools") },
  { id: "testing", name: "Testing", ask: "What is in the water, and in the shed?", text: "Digital testers give you the answer on the spot. Check a bore before it reaches the trough, or the gases in a cold store or cattle shed.", links: [["All testing products", "/products?category=water-air"]], items: pick("water-testing-device", "gas-sensor") },
];

export default function Agriculture() {
  const page = useRef<HTMLDivElement>(null);
  useArrivals(page, "");
  return (
    <div ref={page}>
      <PageHero title="Smart farming, read from the roots up" lead="Sensors and controllers for soil, water, weather and livestock. They work day and night, and the connected ones report to your phone." tone="navy" picture={<DayDusk day="tractor" dusk="irrigator-dusk" alt={["Tractor working a bare paddock", "Irrigator over a bare paddock at dusk"]} sizes="(min-width: 64rem) 46vw, 100vw" className="h-full w-full" dayClass="object-[50%_60%]" duskClass="object-[45%_50%]" />}>
        <a href="#categories" className="btn btn-plain mt-6">See all categories</a>
      </PageHero>
      <SubCategories range="agriculture" />
      <Groups groups={groups} />
      <EnquireBand title="Tell us about your place. We will match the technology to it." />
    </div>
  );
}
