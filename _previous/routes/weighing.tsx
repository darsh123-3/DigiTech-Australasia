import { Link } from "react-router";
import { ArrowIcon, PhoneIcon } from "~/components/icons";
import { Picture } from "~/components/ProductImage";
import { ProductCard } from "~/components/ProductCard";
import { brand } from "~/config/brand";
import { pick, products, type Measure, type Product } from "~/data";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Industrial scales, load cells and checkweighers",
    description: "Industrial scales, crane scales, belt weighers, tank and silo weighing, load cells and online checkweighers for Australian plants. Based in Melbourne’s south-east.",
    path: "/solutions/weighing",
    jsonLd: [breadcrumb([["Home", "/"], ["Weighing", "/solutions/weighing"]])],
  });

type Place = { id: string; where: string; text: string; image: string; lead: string; w: string; also: Product[]; measure: Measure };
const others = (m: Measure, lead: string, n = 5) => products.filter((p) => p.range === "weighing" && p.measures.includes(m) && p.slug !== lead && p.category !== "controllers" && p.category !== "load-cells").slice(0, n);
const places: Place[] = [
  { id: "floor", where: "On the floor", text: "Wheel it on, read it, wheel it off. Low steel platforms for pallets, bins and drums.", image: "industrial-floor-scales", lead: "industrial-floor-scales", w: "max-w-[62rem]", measure: "floor", also: others("floor", "industrial-floor-scales") },
  { id: "hook", where: "On the hook", text: "Hang the scale between the hook and the load, and lift.", image: "crane-scales", lead: "crane-scales", w: "max-w-[17rem]", measure: "hook", also: [] },
  { id: "belt", where: "On the belt", text: "Weigh without stopping. The frame sits inside your conveyor and counts the tonnes as they pass.", image: "belt-weighers", lead: "belt-weighers", w: "max-w-[60rem]", measure: "belt", also: others("belt", "belt-weighers") },
  { id: "tank", where: "In the tank", text: "Put the load cells under the legs and the whole silo becomes a scale.", image: "hopper-vessel-weighing-systems", lead: "tank-silo-weighing-systems", w: "max-w-[34rem]", measure: "tank", also: others("tank", "tank-silo-weighing-systems") },
  { id: "pack", where: "In the pack", text: "Every pack crosses the scale on its way to the carton. The light ones and heavy ones are pushed aside.", image: "showcase-checkweigher", lead: "online-checkweighers", w: "max-w-[30rem]", measure: "pack", also: others("pack", "online-checkweighers") },
];

export default function Weighing() {
  const cells = pick("shear-beam-load-cell", "s-type-load-cell", "pan-cake-load-cell", "single-point-load-cell", "button-type-load-cell", "bending-beam-load-cell");
  return (
    <>
      <div className="bg-linear-to-b from-mist to-noon">
        <div className="wrap pt-32 pb-10 lg:pt-40">
          <h1 className="display max-w-[12ch]">Where is the weight?</h1>
          <p className="lead mt-6">On a floor, a hook, a belt, in a tank or in a pack. Start there, and the right scale follows.</p>
          <nav aria-label="Where the weight is" className="mt-7 flex flex-wrap gap-2.5">
            {places.map((p) => <a key={p.id} href={`#${p.id}`} className="flex min-h-11 items-center rounded-plate border-[1.5px] border-ink/55 bg-white px-4 font-medium hover:border-ink">{p.where}</a>)}
          </nav>
        </div>
      </div>
      {places.map((p, i) => {
        const [lead] = pick(p.lead);
        const flip = i % 2 === 1;
        return (
          <section key={p.id} id={p.id} aria-labelledby={`${p.id}-h`} className="overflow-x-clip">
            <div className="wrap grid items-end gap-x-10 gap-y-6 pt-16 lg:grid-cols-12 lg:pt-28">
              <Link to={`/products/${p.lead}`} viewTransition tabIndex={-1} aria-hidden="true" className={`plate relative flex justify-center lg:col-span-7 ${flip ? "lg:order-2" : ""} ${p.id === "hook" ? "-mt-6 lg:-mt-40" : ""}`}>
                <div className={`plate-item w-full ${p.w} ${p.id === "hook" ? "w-[46%]" : ""} ${p.id === "floor" || p.id === "belt" ? "lg:-mx-10 lg:w-[107%] lg:max-w-none lg:shrink-0" : ""}`}>
                  <Picture name={p.image} alt="" sizes="(min-width: 64rem) 66vw, 92vw" priority={i === 0} className="h-auto w-full" />
                </div>
                {p.id !== "hook" && <span className="plate-shadow !bottom-[-1.5%] !h-[6%]" />}
              </Link>
              <div className={`pb-10 lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
                <h2 id={`${p.id}-h`} className="title text-steel">{p.where}</h2>
                <p className="lead mt-4">{p.text}</p>
                <Link to={`/products/${p.lead}`} viewTransition className="mt-4 inline-flex min-h-11 items-center gap-2 text-[1.12rem] font-semibold underline underline-offset-4">{lead!.name} <ArrowIcon /></Link>
                {p.also.length > 0 && (
                  <ul className="mt-3 border-t border-rule">
                    {p.also.map((q) => <li key={q.slug} className="border-b border-rule"><Link to={`/products/${q.slug}`} viewTransition className="flex min-h-11 items-center py-1.5 leading-tight underline-offset-4 hover:underline">{q.name}</Link></li>)}
                  </ul>
                )}
                {p.also.length > 0 && <Link to={`/products?range=weighing&measures=${p.measure}`} viewTransition className="mt-2 inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">See them all</Link>}
              </div>
            </div>
            <div className="h-[3px] bg-ink/75" />
          </section>
        );
      })}
      <section aria-labelledby="cells" className="wrap pt-20 lg:pt-28">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4"><h2 id="cells" className="title">Inside every one of them, a load cell</h2><p className="lead mt-4">Building your own machine? Take the sensor by itself.</p><Link to="/technology#load-cell" viewTransition className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline">See how one works <ArrowIcon /></Link></div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:col-span-8 lg:gap-x-6">{cells.map((p) => <li key={p.slug}><ProductCard product={p} showCategory={false} /></li>)}</ul>
        </div>
      </section>
      <section aria-labelledby="controllers" className="mt-20 bg-panel-weigh lg:mt-28">
        <div className="wrap grid items-center gap-x-12 gap-y-8 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-5">
            <h2 id="controllers" className="title">{products.filter((p) => p.category === "controllers").length} ways to read it and act on it</h2>
            <p className="lead mt-4">Indicators show the weight. Controllers do something about it: fill a bag, mix a batch, hold a feeder steady, stop a crane.</p>
            <Link to="/products?category=controllers" viewTransition className="btn btn-dark mt-7">See indicators and controllers</Link>
          </div>
          <div className="relative lg:col-span-7 lg:-my-32"><Picture name="showcase-controller" alt="Touch-screen weighing controller" sizes="(min-width: 64rem) 46vw, 92vw" className="mx-auto h-auto w-full max-w-[34rem]" /></div>
        </div>
      </section>
      <section className="on-dusk bg-steel text-white">
        <div className="wrap flex flex-wrap items-end justify-between gap-8 py-16 lg:py-24">
          <h2 className="title max-w-[17ch]">Tell us what you weigh, how much and how fast.</h2>
          <div className="flex flex-wrap gap-4"><Link to="/contact" viewTransition className="btn btn-main">Send an enquiry</Link><a href={brand.phoneHref} className="btn btn-plain"><PhoneIcon /> {brand.phone}</a></div>
        </div>
      </section>
    </>
  );
}
