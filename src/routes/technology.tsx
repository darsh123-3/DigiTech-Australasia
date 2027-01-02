import { Link } from "react-router";
import { EnquireBand } from "~/components/Enquire";
import { ArrowIcon } from "~/components/icons";
import { Picture } from "~/components/ProductImage";
import { Chain } from "~/components/tech/Chain";
import { Links } from "~/components/tech/Links";
import { Senses } from "~/components/tech/Senses";
import { pick } from "~/data";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "The technology inside our sensors and scales",
    description: "How smart soil sensors read moisture, how a load cell turns weight into data, and how 4G, LoRa, Bluetooth and wired links carry it to your screen.",
    path: "/technology",
    jsonLd: [breadcrumb([["Home", "/"], ["Technology", "/technology"]])],
  });

const cell: [string, string][] = [
  ["Solid metal", "One solid piece of metal, machined thin in places. Fine foil gauges are bonded over the thin parts."],
  ["A tiny bend", "Put weight on it and the thin parts bend by a fraction of a millimetre. It feels solid. The gauges know otherwise."],
  ["Digital data", "As the metal stretches, so does the foil, and its electrical resistance shifts. Electronics turn that small change into the number on your screen."],
];
const shapes = pick("pan-cake-load-cell", "shear-beam-load-cell", "button-type-load-cell", "bending-beam-load-cell", "double-ended-shear-beam-load-cell");

const words: [string, string][] = [
  ["EC", "Electrical conductivity. In soil or water, a guide to how much dissolved salt or fertiliser is there."],
  ["NPK", "Nitrogen, phosphorus and potassium: the three main plant foods."],
  ["Tare", "The weight of the container, taken off so you see only what is in it."],
  ["Division", "The smallest step a scale shows. A scale reading 0.5 kg steps has a 0.5 kg division."],
  ["mV/V", "How much signal a load cell gives at full load for each volt you feed it."],
  ["IP67", "Two digits for sealing. The first is dust, the second is water. 67 means dust-tight and safe from brief immersion."],
  ["PLC", "Programmable logic controller. The small, tough computer that runs a machine."],
  ["Digital twin", "A copy of a machine in software that behaves like the real one, for testing and teaching."],
  ["Power factor", "How much of the current you draw does useful work. 1 is perfect."],
  ["kVAR", "The size of a capacitor bank: how much idle current it can cancel out."],
  ["Loss in weight", "Feeding a material by watching how fast its hopper gets lighter."],
];

export default function Technology() {
  return (
    <>
      <Chain />
      <Senses />
      <section id="load-cell" aria-labelledby="cell-h" className="field-night bleed scroll-mt-24 rounded-panel dark:ring-1 dark:ring-line">
        <div className="wrap py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <h2 id="cell-h" className="display">Inside a load cell</h2>
            <Link to="/products?category=load-cells" className="btn btn-main">See load cells <ArrowIcon /></Link>
          </div>
          <ol className="cell-steps">{cell.map(([a, b]) => <li key={a}><h3 className="subtitle">{a}</h3><p className="mt-1.5 text-quiet">{b}</p></li>)}</ol>
          <ul className="shapes">
            {shapes.map((p, i) => (
              <li key={p.slug}><Link to={`/products/${p.slug}`} className="studio studio-clay">
                <Picture name={p.image!} alt="" sizes={i ? "(min-width: 64rem) 20rem, 45vw" : "(min-width: 64rem) 36rem, 92vw"} />
                <b>{p.name} <ArrowIcon width={18} height={18} /></b>
              </Link></li>
            ))}
          </ul>
        </div>
      </section>
      <Links />
      <section aria-labelledby="words" className="bleed mb-3 rounded-panel bg-panel-2">
        <div className="wrap glossary py-12 lg:py-16">
          <h2 id="words" className="title">The language of sensing</h2>
          <dl className="contents">{words.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
      </section>
      <EnquireBand title="Not sure which technology suits? Ask us." />
    </>
  );
}
