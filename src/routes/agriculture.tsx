import { Link } from "react-router";
import { EnquireBand } from "~/components/Enquire";
import { DayDusk } from "~/components/Photo";
import { ArrowIcon } from "~/components/icons";
import { ProductCard } from "~/components/ProductCard";
import { PageHero } from "~/components/PageHero";
import { pick } from "~/data";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Smart farming: soil moisture sensors, weather stations and irrigation control",
    description: "Smart farming technology for Australian growers: soil moisture sensors, solar weather stations, irrigation controllers and livestock monitoring. Based in Victoria.",
    path: "/solutions/agriculture",
    jsonLd: [breadcrumb([["Home", "/"], ["Agriculture", "/solutions/agriculture"]])],
  });

const groups = [
  { id: "soil", name: "Soil", ask: "Is there water where the roots are?", text: "The surface can be dust while the root zone is wet, or the other way round. Our probes read the soil at the depth that matters, and several send the data to you without a cable.", link: ["All soil products", "/products?category=soil"], items: pick("multi-depth-soil-sensor", "4g-soil-sensor", "gauge-tensiometer", "pocket-soil-sensor", "soil-water-potential-sensor") },
  { id: "water", name: "Water", ask: "Which block gets water next?", text: "Automate it. Set the time for each plot once, and the controllers run the pump, open the valves and dose the fertiliser. One takes its orders from your phone.", link: ["All irrigation products", "/products?category=irrigation"], items: pick("irrigation-controller", "fertigation-controller", "4g-valve-controller", "solenoid-valve") },
  { id: "weather", name: "Weather", ask: "What is the air doing out there?", text: "Rain at the homestead is not rain in the back paddock. Put a solar station where the crop is, or a live screen where the seedlings are.", link: ["All weather products", "/products?category=climate"], items: pick("weather-station", "greenhouse-climate-monitor", "micro-weather-station", "temperature-humidity-sensor", "greenhouse-climate-controller") },
  { id: "stock", name: "Stock and crop", ask: "Which animal needs a look today?", text: "A smart ear tag watches temperature and signs of heat between your rounds, and alerts an app on your phone. The rest of this group looks after the crop.", link: ["All crop and livestock products", "/products?category=crop-livestock"], items: pick("cow-health-ear-tag", "insect-trapper", "garden-tools") },
  { id: "testing", name: "Testing", ask: "What is in the water, and in the shed?", text: "Digital testers give you the answer on the spot. Check a bore before it reaches the trough, or the gases in a cold store or cattle shed.", link: ["All testing products", "/products?category=water-air"], items: pick("water-testing-device", "gas-sensor") },
] as const;

export default function Agriculture() {
  return (
    <>
      <PageHero title="Smart farming, read from the roots up" lead="Sensors and controllers for soil, water, weather and livestock. They work day and night, and the connected ones report to your phone." tone="navy" picture={<DayDusk day="tractor" dusk="irrigator-dusk" alt={["Tractor working a bare paddock", "Irrigator over a bare paddock at dusk"]} sizes="(min-width: 64rem) 46vw, 100vw" className="h-full w-full" dayClass="object-[50%_60%]" duskClass="object-[45%_50%]" />}>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">{groups.map((g) => <a key={g.id} href={`#${g.id}`} className="chip">{g.name}</a>)}</nav>
      </PageHero>
      {groups.map((g, gi) => (
        <section key={g.id} aria-labelledby={g.id} className={`scroll-mt-24 ${gi % 2 ? "bleed rounded-panel bg-panel-2" : ""}`}><div className="wrap grid gap-x-12 gap-y-8 py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 id={g.id} className="title">{g.ask}</h2>
              <p className="mt-4 text-[1.08rem]">{g.text}</p>
              <Link to={g.link[1]} className="more mt-4">{g.link[0]} <ArrowIcon /></Link>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-9 lg:col-span-8 lg:gap-x-6">
            {g.items.map((p, i) => (
              <li key={p.slug} className={i === 0 && g.items.length % 2 === 1 ? "col-span-2" : ""}>
                <ProductCard product={p} showCategory={false} wide={i === 0 && g.items.length % 2 === 1} sizes={i === 0 && g.items.length % 2 === 1 ? "(min-width: 64rem) 58vw, 92vw" : "(min-width: 64rem) 28vw, 46vw"} />
              </li>
            ))}
          </ul>
        </div></section>
      ))}
      <EnquireBand title="Tell us about your place. We will match the technology to it." />
    </>
  );
}
