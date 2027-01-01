import { LazyMotion } from "motion/react";
import * as m from "motion/react-m";
import { useId, useState } from "react";
import { Link } from "react-router";
import { products, type Measure } from "~/data";
import { measures } from "~/data/categories";
import { motionFeatures } from "~/motion/features";
import { settleSpring } from "~/motion/tokens";
import { useReducedMotion } from "~/motion/useReducedMotion";
import { ProductCard } from "./ProductCard";

const choices = measures.filter((x) => x.finder);

export function ProductFinder() {
  const [choice, setChoice] = useState<Measure>("soil");
  const [touched, setTouched] = useState(false);
  const reduced = useReducedMotion();
  const name = useId();
  const all = products.filter((p) => p.measures.includes(choice));
  const shown = all.slice(0, 4);
  const label = choices.find((c) => c.id === choice)!.name.toLowerCase();
  return (
    <LazyMotion features={motionFeatures}>
      <fieldset>
        <legend className="title max-w-[14ch] font-[750]" style={{ fontStretch: "112%", lineHeight: 1.02, letterSpacing: "-0.015em" }}>What do you want to measure?</legend>
        <div className="mt-8 flex flex-wrap gap-2.5">
          {choices.map((c) => (
            <label key={c.id} className="relative cursor-pointer">
              <input type="radio" name={name} value={c.id} checked={choice === c.id} onChange={() => { setChoice(c.id); setTouched(true); }} className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
              <span className="flex min-h-12 items-center rounded-plate border-[1.5px] border-ink/55 bg-white px-4 text-[1.08rem] font-medium transition-[translate,background-color] duration-150 peer-checked:translate-y-[3px] peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink hover:border-ink">{c.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className="mt-9 text-quiet">{all.length} {all.length === 1 ? "product" : "products"} for {label}</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        {shown.map((p, i) => (
          <m.li key={choice + p.slug} initial={touched && !reduced ? { y: -14, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ ...settleSpring, delay: i * 0.05 }}>
            <ProductCard product={p} showCategory={false} />
          </m.li>
        ))}
      </ul>
      {all.length > shown.length && (
        <Link to={`/products?measures=${choice}`} viewTransition className="btn btn-plain mt-9">See all {all.length}</Link>
      )}
    </LazyMotion>
  );
}
