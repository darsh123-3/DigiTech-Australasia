import { useRef } from "react";
import { Booklet, FullCatalogue } from "~/components/Booklet";
import { products } from "~/data";
import { categories, mainCategories, ranges } from "~/data/categories";
import { useArrivals, Words } from "~/lib/motion";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Product catalogues to download",
    description: "Free PDF catalogues of our farm sensors, digital scales, education labs and power factor controllers, one for each type of product.",
    path: "/catalogues",
    jsonLd: [breadcrumb([["Home", "/"], ["Catalogues", "/catalogues"]])],
  });

/** Products shown beside each full catalogue. */
const fans: Record<string, string[]> = { all: ["weather-station", "crane-scales", "cobot-training-cell", "spf-21yp-power-factor-controller"], agriculture: ["4g-soil-sensor", "weather-station", "cow-health-ear-tag", "water-testing-device"], weighing: ["industrial-bench-scales", "crane-scales", "online-checkweighers", "pan-cake-load-cell"], education: ["plc-hmi-training-kit", "cobot-training-cell", "humanoid-robot", "3d-printers"], embedded: ["arduino-iot-trainer", "8051-development-board-pro", "artix-7-fpga-board", "stm32f407-cortex-m4-board"], power: ["spf-21yp-power-factor-controller", "tsc-26y-thyristor-switch", "stc-15-solid-state-contactor", "detuned-reactor"] };

export default function Catalogues() {
  const shelf = useRef<HTMLDivElement>(null);
  useArrivals(shelf, "");
  return (
    <>
      <div className="shop-top cat-head bleed">
        <div className="wrap cat-top">
          <div>
            <h1 className="display"><Words text="Download a catalogue" step={85} rise /></h1>
            <p className="lead mt-3">Take everything in one PDF, one range, or just one type. Each has the photo, uses and specifications of every product in it.</p>
          </div>
          <ul className="shop-quick" aria-label="On this page">{ranges.map((r) => <li key={r.id}><a href={`#${r.id}`}>{r.name}</a></li>)}</ul>
        </div>
      </div>
      <div ref={shelf} className="wrap pb-16 lg:pb-24">
        <section aria-labelledby="everything" className="cat-row">
          <h2 id="everything" className="title">Everything</h2>
          <FullCatalogue range="all" title="Complete catalogue" count={products.length} fan={fans.all!} />
        </section>
        {ranges.map((r) => (
          <section key={r.id} id={r.id} aria-labelledby={`${r.id}-h`} className="cat-row">
            <h2 id={`${r.id}-h`} className="title">{r.name}</h2>
            {fans[r.id] && <><FullCatalogue range={r.id} title={`Full ${r.name.toLowerCase()} catalogue`} count={products.filter((p) => p.range === r.id).length} fan={fans[r.id]!} /><p className="lead cat-or">Or choose one type:</p></>}
            {r.id === "education"
              ? mainCategories.map((m) => <div key={m.id} className="cat-main"><h3 className="subtitle">{m.name}</h3><ul>{m.subs.map((s) => categories.find((c) => c.id === s.id)!).map((c) => <li key={c.id} data-in><Booklet category={c} /></li>)}</ul></div>)
              : <ul>{categories.filter((c) => c.range === r.id).map((c) => <li key={c.id} data-in><Booklet category={c} /></li>)}</ul>}
          </section>
        ))}
      </div>
    </>
  );
}
