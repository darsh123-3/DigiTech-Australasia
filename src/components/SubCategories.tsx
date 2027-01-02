import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { pick, products } from "~/data";
import { categoryName, mainCategories, subCategories, type Listed, type Sub } from "~/data/categories";
import { ArrowIcon } from "./icons";
import { MainTabs } from "./MainTabs";
import { ProductShot, studioFor } from "./ProductCard";

const counts = new Map<string, number>();
for (const p of products) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
export const countOf = (...ids: string[]) => ids.reduce((n, id) => n + (counts.get(id) ?? 0), 0);
export const amount = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;

const all: Record<"education" | Listed, (Sub & { main?: string })[]> = {
  education: mainCategories.flatMap((m) => m.subs.map((s) => ({ ...s, main: m.id }))),
  ...subCategories,
};

/** Every category of a range as a card in one row. For education, the main categories above it jump along the row, and follow it as it moves. */
export function SubCategories({ range }: { range: "education" | Listed }) {
  const cards = all[range];
  const row = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState({ main: mainCategories[0]!.id, start: true, stop: false });
  const going = useRef<string | undefined>(undefined); // the main category just pressed, until the row gets there
  const read = () => {
    const r = row.current;
    if (!r) return;
    const start = r.scrollLeft < 8, stop = r.scrollLeft > r.scrollWidth - r.clientWidth - 8;
    const edge = r.scrollLeft + parseFloat(getComputedStyle(r).paddingLeft) - 12;
    const i = [...r.children].findIndex((c) => (c as HTMLElement).offsetLeft - r.offsetLeft >= edge);
    const main = going.current ?? cards[Math.max(0, i)]!.main ?? "";
    setAt((a) => (a.main === main && a.start === start && a.stop === stop ? a : { main, start, stop }));
  };
  useEffect(() => {
    const r = row.current!, done = () => { going.current = undefined; };
    read();
    for (const e of ["wheel", "touchstart", "pointerdown"] as const) r.addEventListener(e, done, { passive: true });
    return () => { for (const e of ["wheel", "touchstart", "pointerdown"] as const) r.removeEventListener(e, done); };
  }, []);
  const slide = (left: number) => row.current!.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  const step = () => { const r = row.current!; return (r.children[1] as HTMLElement).offsetLeft - (r.children[0] as HTMLElement).offsetLeft; };
  const move = (by: number) => { const r = row.current!; going.current = undefined; slide(r.scrollLeft + by * Math.max(1, Math.floor(r.clientWidth / step())) * step()); };
  const jump = (id: string) => { going.current = id; setAt((a) => ({ ...a, main: id })); slide(cards.findIndex((c) => c.main === id) * step()); };
  return (
    <section aria-labelledby="categories" className="overflow-x-clip scroll-mt-24 pt-10 pb-12 lg:pt-14 lg:pb-16">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="categories" className="title">Choose a category</h2>
          <div className="flex items-center gap-2 max-sm:w-full">
            <Link to={`/products?range=${range}`} className="more sm:mr-3">View all {countOf(...cards.map((c) => c.id))} products <ArrowIcon /></Link>
            <button type="button" className="key max-sm:!hidden" aria-label="Back along the categories" disabled={at.start} onClick={() => move(-1)}><ArrowIcon className="rotate-180" /></button>
            <button type="button" className="key max-sm:!hidden" aria-label="Forward along the categories" disabled={at.stop} onClick={() => move(1)}><ArrowIcon /></button>
          </div>
        </div>
        {range === "education" && <div className="mt-5"><MainTabs items={mainCategories} value={at.main} onPick={jump} /></div>}
      </div>
      <ul ref={row} onScroll={read} className="shelf sub-shelf mt-6">
        {cards.map((c) => (
          <li key={c.id}>
            <Link to={`/products?category=${c.id}`} className="lift sub-card">
              {pick(c.face).map((p) => <span key={p.slug} className={`${studioFor(p)} sub-pic`}><ProductShot product={p} sizes="(min-width: 64rem) 30vw, (min-width: 40rem) 44vw, 82vw" pad="p-[4%]" /></span>)}
              <span className="sub-say">
                <span className="text-[0.92rem] text-quiet">{amount(countOf(c.id))}</span>
                <span className="subtitle">{categoryName(c.id)}</span>
                <span className="mt-1.5 text-quiet">{c.about}</span>
                <span className="sub-go">View category <ArrowIcon /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
