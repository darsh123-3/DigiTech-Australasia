import { Link } from "react-router";
import { ArrowIcon, PhoneIcon } from "~/components/icons";
import { ProductCard } from "~/components/ProductCard";
import { SignalLine } from "~/components/SignalLine";
import { Horizon } from "~/components/Horizon";
import { brand } from "~/config/brand";
import { pick } from "~/data";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Soil moisture sensors, farm weather stations and irrigation control",
    description: "Soil moisture sensors, farm weather stations, irrigation and fertigation controllers, and livestock monitoring for Australian growers. Based in Victoria.",
    path: "/solutions/agriculture",
    jsonLd: [breadcrumb([["Home", "/"], ["Agriculture", "/solutions/agriculture"]])],
  });

const groups = [
  { id: "soil", ask: "Is there water where the roots are?", text: "The surface can be dust while the root zone is wet, or the other way round. Read the soil at the depth that matters, then decide.", link: ["All soil products", "/products?category=soil"], items: pick("multi-depth-soil-sensor", "4g-soil-sensor", "gauge-tensiometer", "pocket-soil-sensor", "soil-water-potential-sensor") },
  { id: "water", ask: "Which block gets water next?", text: "Set the time for each plot once. The controller runs the pump, opens the valves and doses the fertiliser.", link: ["All irrigation products", "/products?category=irrigation"], items: pick("irrigation-controller", "fertigation-controller", "4g-valve-controller", "solenoid-valve") },
  { id: "weather", ask: "What is the air doing out there?", text: "Rain at the homestead is not rain in the back paddock. Put the station where the crop is, or a screen where the seedlings are.", link: ["All weather products", "/products?category=climate"], items: pick("weather-station", "greenhouse-climate-monitor", "micro-weather-station", "temperature-humidity-sensor", "greenhouse-climate-controller") },
  { id: "stock", ask: "Which animal needs a look today?", text: "An ear tag watches temperature and signs of heat between your rounds. The rest of this group looks after the crop and the pick.", link: ["All crop and livestock products", "/products?category=crop-livestock"], items: pick("cow-health-ear-tag", "insect-trapper", "weighing-scale-printer") },
  { id: "testing", ask: "What is in the water, and in the shed?", text: "Check a bore before it reaches the trough. Check the air before you walk into a closed store.", link: ["All testing products", "/products?category=water-air"], items: pick("water-testing-device", "gas-sensor") },
] as const;

export default function Agriculture() {
  return (
    <>
      <div className="relative overflow-hidden bg-linear-to-b from-mist to-[#f3ecd9]">
        <Horizon className="absolute inset-x-0 bottom-0 h-40 w-full md:h-56" />
        <div className="wrap relative pt-32 pb-48 lg:pt-40 lg:pb-72">
          <h1 className="display max-w-[13ch]">Know the paddock before you drive out to it.</h1>
          <p className="lead mt-6">Sensors and controllers for soil, water, weather and livestock. They read the farm day and night, and tell you when something needs doing.</p>
        </div>
      </div>
      <SignalLine form="soil" className="relative z-10 -mt-5 md:-mt-7" />
      {groups.map((g, gi) => (
        <section key={g.id} aria-labelledby={g.id} className="wrap grid gap-x-12 gap-y-8 py-14 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 id={g.id} className="title text-eucalypt">{g.ask}</h2>
              <p className="lead mt-4">{g.text}</p>
              <Link to={g.link[1]} viewTransition className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline">{g.link[0]} <ArrowIcon /></Link>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-9 lg:col-span-8 lg:gap-x-6">
            {g.items.map((p, i) => (
              <li key={p.slug} className={i === 0 && g.items.length % 2 === 1 ? "col-span-2" : ""}>
                <ProductCard product={p} showCategory={false} priority={gi === 0 && i === 0} sizes={i === 0 && g.items.length % 2 === 1 ? "(min-width: 64rem) 58vw, 92vw" : "(min-width: 64rem) 28vw, 46vw"} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="bg-eucalypt text-white on-dusk">
        <div className="wrap flex flex-wrap items-end justify-between gap-8 py-16 lg:py-24">
          <h2 className="title max-w-[16ch]">Tell us about your place and we will tell you what fits.</h2>
          <div className="flex flex-wrap gap-4"><Link to="/contact" viewTransition className="btn btn-main">Send an enquiry</Link><a href={brand.phoneHref} className="btn btn-plain"><PhoneIcon /> {brand.phone}</a></div>
        </div>
      </section>
    </>
  );
}
