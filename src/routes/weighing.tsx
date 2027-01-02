import { useRef } from "react";
import { Link } from "react-router";
import { EnquireBand } from "~/components/Enquire";
import { ArrowIcon } from "~/components/icons";
import { PageHero } from "~/components/PageHero";
import { DayDusk } from "~/components/Photo";
import { Picture } from "~/components/ProductImage";
import { ProductCard } from "~/components/ProductCard";
import { pick, products, type Measure } from "~/data";
import { useArrivals } from "~/lib/motion";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Digital weighing: industrial scales, load cells and checkweighers",
    description: "Digital weighing technology for Australian plants: industrial and crane scales, belt weighers, silo weighing, load cells and checkweighers. Based in Melbourne’s south-east.",
    path: "/solutions/weighing",
    jsonLd: [breadcrumb([["Home", "/"], ["Weighing", "/solutions/weighing"]])],
  });

const others = (m: Measure, lead: string, n = 4) => products.filter((p) => p.range === "weighing" && p.measures.includes(m) && p.slug !== lead && p.category !== "controllers" && p.category !== "load-cells").slice(0, n);
type Place = { id: Measure; where: string; text: string; image: string; lead: string };
const places: Place[] = [
  { id: "floor", where: "On the floor", text: "Wheel it on, read the display, wheel it off. Low steel platforms with digital readouts for pallets, bins and drums.", image: "industrial-floor-scales", lead: "industrial-floor-scales" },
  { id: "hook", where: "On the hook", text: "The scale hangs between the hook and the load, and reads the weight while it is in the air.", image: "crane-scales", lead: "crane-scales" },
  { id: "belt", where: "On the belt", text: "Weigh without stopping. Load cells and a speed sensor inside your conveyor count the tonnes as they pass.", image: "belt-weighers", lead: "belt-weighers" },
  { id: "tank", where: "In the tank", text: "Put load cells under the legs and the whole silo becomes a digital scale, with its level on your screen.", image: "hopper-vessel-weighing-systems", lead: "tank-silo-weighing-systems" },
  { id: "pack", where: "In the pack", text: "Every pack is checked in motion on its way to the carton. An optional reject system takes the light and heavy ones off the line.", image: "showcase-checkweigher", lead: "online-checkweighers" },
];

export default function Weighing() {
  const cells = pick("shear-beam-load-cell", "s-type-load-cell", "pan-cake-load-cell", "single-point-load-cell", "button-type-load-cell", "bending-beam-load-cell");
  const page = useRef<HTMLUListElement>(null);
  useArrivals(page, "");
  return (
    <>
      <PageHero title="Intelligent weighing for any load" lead="On a floor, a hook or a belt, in a tank or in a pack. Choose where your load is, and see the technology that weighs it there." tone="hot"
        picture={<DayDusk day="silos" dusk="conveyor" alt={["Row of steel grain silos with trucks", "Roller conveyor in a warehouse"]} sizes="(min-width: 64rem) 46vw, 100vw" className="h-full w-full" dayClass="object-[56%_50%]" />}>
        <nav aria-label="Where the weight is" className="mt-6 flex flex-wrap gap-2">
          {places.map((p) => <a key={p.id} href={`#${p.id}`} className="chip">{p.where}</a>)}
        </nav>
      </PageHero>
      <div className="wrap band space-y-3">
        {places.map((p, i) => {
          const also = others(p.id, p.lead), lead = pick(p.lead)[0]!;
          return (
            <section key={p.id} id={p.id} aria-labelledby={`${p.id}-h`} className="grid scroll-mt-24 gap-3 lg:min-h-[clamp(22rem,62svh,32rem)] lg:grid-cols-12">
              <Link to={`/products/${p.lead}`} tabIndex={-1} aria-hidden="true" className={`tile lift studio studio-clay h-72 sm:h-96 lg:col-span-7 lg:h-auto ${i % 2 ? "lg:order-last" : ""}`}>
                <span className="!absolute inset-0"><Picture name={p.image} alt="" priority={i === 0} sizes="(min-width: 64rem) 52vw, 92vw" className="h-full w-full object-contain p-[5%]" /></span>
              </Link>
              <div className="panel flex flex-col justify-between gap-8 !rounded-tile p-[clamp(1.25rem,2.6vw,2.5rem)] lg:col-span-5">
                <div>
                  <h2 id={`${p.id}-h`} className="title">{p.where}</h2>
                  <p className="lead mt-3">{p.text}</p>
                  <Link to={`/products/${p.lead}`} className="btn btn-blue mt-6">{lead.name} <ArrowIcon /></Link>
                </div>
                <ul className="border-t border-line pt-2">
                  {also.map((q) => <li key={q.slug}><Link to={`/products/${q.slug}`} className="inline-flex min-h-11 items-center leading-tight underline-offset-4 hover:underline lg:min-h-9">{q.name}</Link></li>)}
                  <li><Link to={`/products?range=weighing&measures=${p.id}`} className="more">See every one <ArrowIcon /></Link></li>
                </ul>
              </div>
            </section>
          );
        })}
      </div>
      <section aria-labelledby="cells" className="bleed rounded-panel bg-panel-2">
        <div className="wrap grid gap-8 py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4"><h2 id="cells" className="title">The sensor inside them all: a load cell</h2><p className="lead mt-4">Building your own machine? Start with the sensor and add the electronics you need.</p><Link to="/technology#load-cell" className="more mt-3">See how one works <ArrowIcon /></Link></div>
          <ul ref={page} className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:col-span-8 lg:gap-x-5">{cells.map((p) => <li key={p.slug}><ProductCard product={p} showCategory={false} /></li>)}</ul>
        </div>
      </section>
      <section aria-labelledby="controllers" className="wrap band grid items-center gap-x-12 gap-y-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="controllers" className="title">{products.filter((p) => p.category === "controllers").length} ways to put weight data to work</h2>
          <p className="lead mt-4">Indicators show the weight. Controllers act on it automatically: fill a bag, mix a batch, hold a feeder steady, stop a crane.</p>
          <Link to="/products?category=controllers" className="btn btn-blue mt-7">See indicators and controllers <ArrowIcon /></Link>
        </div>
        <div className="studio studio-clay aspect-[16/11] rounded-panel lg:col-span-7"><Picture name="wt-m10fb-tft-touch-ration-batching-controller-4-scale" alt="Touch-screen weighing controller" sizes="(min-width: 64rem) 46vw, 92vw" className="settle h-full w-full object-contain p-[5%]" /></div>
      </section>
      <EnquireBand title="Tell us what you weigh. We will find the technology for it." />
    </>
  );
}
