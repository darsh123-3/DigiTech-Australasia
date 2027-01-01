import { Link } from "react-router";
import { ArrowIcon } from "./icons";
import { Picture } from "./ProductImage";

const steps: [string, string][] = [
  ["Solid metal", "One solid piece of metal, machined thin in places. Fine foil gauges are bonded over the thin parts."],
  ["A tiny bend", "Put weight on it and the thin parts bend by a fraction of a millimetre. It feels solid. The gauges know otherwise."],
  ["Your reading", "As the metal stretches, so does the foil, and its electrical resistance shifts. That small change becomes your number."],
];

/** A real load cell, very large, and a plain explanation. */
export function LoadCell() {
  return (
    <section aria-labelledby="cell-h" className="on-dusk cell bg-night text-white">
      <div className="wrap py-14 lg:pt-6 lg:pb-14">
        <div className="relative">
          <h2 id="cell-h" className="display relative z-10 max-w-[7ch]">Inside a load cell</h2>
          <Picture name="pan-cake-load-cell" alt="Round pancake load cell in machined steel" sizes="(min-width: 64rem) 58vw, 92vw" className="cell-photo" />
        </div>
        <ol className="mt-8 grid lg:mt-4 gap-x-10 gap-y-7 md:grid-cols-3">
          {steps.map(([a, b]) => <li key={a} className="border-t-[3px] border-marigold pt-4"><h3 className="subtitle">{a}</h3><p className="mt-1.5 text-mist/85">{b}</p></li>)}
        </ol>
        <Link to="/products?category=load-cells" className="more mt-6 text-marigold">See load cells <ArrowIcon /></Link>
      </div>
    </section>
  );
}
