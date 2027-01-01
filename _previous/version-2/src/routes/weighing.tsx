import { Link } from "react-router";
import { ArrowIcon, PhoneIcon } from "~/components/icons";
import { PageHero } from "~/components/PageHero";
import { Picture } from "~/components/ProductImage";
import { Stage, type Tone } from "~/components/Stage";
import { ProductCard } from "~/components/ProductCard";
import { brand } from "~/config/brand";
import { pick, products, type Measure } from "~/data";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Industrial scales, load cells and checkweighers",
    description: "Industrial scales, crane scales, belt weighers, tank and silo weighing, load cells and online checkweighers for Australian plants. Based in Melbourne’s south-east.",
    path: "/solutions/weighing",
    jsonLd: [breadcrumb([["Home", "/"], ["Weighing", "/solutions/weighing"]])],
  });

const others = (m: Measure, lead: string, n = 4) => products.filter((p) => p.range === "weighing" && p.measures.includes(m) && p.slug !== lead && p.category !== "controllers" && p.category !== "load-cells").slice(0, n);
type Place = { id: Measure; where: string; word: string; tone: Tone; text: string; image: string; lead: string; hang?: boolean };
const places: Place[] = [
  { id: "floor", where: "On the floor", word: "Floor", tone: "wheat", text: "Wheel it on, read it, wheel it off. Low steel platforms for pallets, bins and drums.", image: "industrial-floor-scales", lead: "industrial-floor-scales" },
  { id: "hook", where: "On the hook", word: "Hook", tone: "steel", text: "Hang the scale between the hook and the load, and lift.", image: "crane-scales", lead: "crane-scales", hang: true },
  { id: "belt", where: "On the belt", word: "Belt", tone: "marigold", text: "Weigh without stopping. The frame sits inside your conveyor and counts the tonnes as they pass.", image: "belt-weighers", lead: "belt-weighers" },
  { id: "tank", where: "In the tank", word: "Tank", tone: "white", text: "Put the load cells under the legs and the whole silo becomes a scale.", image: "hopper-vessel-weighing-systems", lead: "tank-silo-weighing-systems" },
  { id: "pack", where: "In the pack", word: "Pack", tone: "pine", text: "Every pack crosses the scale on its way to the carton. The light ones and heavy ones are pushed aside.", image: "showcase-checkweigher", lead: "online-checkweighers" },
];

export default function Weighing() {
  const cells = pick("shear-beam-load-cell", "s-type-load-cell", "pan-cake-load-cell", "single-point-load-cell", "button-type-load-cell", "bending-beam-load-cell");
  return (
    <>
      <PageHero title="Where is the weight?" lead="On a floor, a hook, a belt, in a tank or in a pack. Start there, and the right scale follows." photo="silos">
        <nav aria-label="Where the weight is" className="mt-7 flex flex-wrap gap-2">
          {places.map((p) => <a key={p.id} href={`#${p.id}`} className="chip chip-dark">{p.where}</a>)}
        </nav>
      </PageHero>
      {places.map((p, i) => {
        const also = others(p.id, p.lead);
        return (
          <Stage key={p.id} id={p.id} word={p.word} tone={p.tone} image={p.image} alt="" line={p.text} to={`/products/${p.lead}`} link={pick(p.lead)[0]!.name} hang={p.hang} priority={i === 0}>
            {also.length > 0 && <ul className="mt-1 flex flex-wrap gap-x-5">{also.map((q) => <li key={q.slug}><Link to={`/products/${q.slug}`} className="link inline-flex min-h-11 items-center leading-tight lg:min-h-9">{q.name}</Link></li>)}<li><Link to={`/products?range=weighing&measures=${p.id}`} className="link inline-flex min-h-11 items-center font-semibold lg:min-h-9">See them all</Link></li></ul>}
          </Stage>
        );
      })}
      <section aria-labelledby="cells" className="wrap py-14 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4"><h2 id="cells" className="title">Inside every one of them, a load cell</h2><p className="lead mt-4">Building your own machine? Take the sensor by itself.</p><Link to="/technology#load-cell" className="more mt-3">See how one works <ArrowIcon /></Link></div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:col-span-8 lg:gap-x-6">{cells.map((p) => <li key={p.slug}><ProductCard product={p} showCategory={false} /></li>)}</ul>
        </div>
      </section>
      <section aria-labelledby="controllers" className="bg-mist">
        <div className="wrap grid items-center gap-x-12 gap-y-8 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-5">
            <h2 id="controllers" className="title">{products.filter((p) => p.category === "controllers").length} ways to read it and act on it</h2>
            <p className="lead mt-4">Indicators show the weight. Controllers do something about it: fill a bag, mix a batch, hold a feeder steady, stop a crane.</p>
            <Link to="/products?category=controllers" className="btn btn-dark mt-7">See indicators and controllers</Link>
          </div>
          <div className="lg:col-span-7"><Picture name="showcase-controller" alt="Touch-screen weighing controller" sizes="(min-width: 64rem) 46vw, 92vw" className="mx-auto h-auto w-full max-w-[34rem]" /></div>
        </div>
      </section>
      <section className="bg-marigold">
        <div className="wrap flex flex-wrap items-end justify-between gap-8 py-16 lg:py-24">
          <h2 className="display max-w-[17ch]">Tell us what you weigh, how much and how fast.</h2>
          <div className="flex flex-wrap gap-4"><Link to="/contact" className="btn btn-dark">Send an enquiry</Link><a href={brand.phoneHref} className="btn btn-plain"><PhoneIcon /> {brand.phone}</a></div>
        </div>
      </section>
    </>
  );
}
