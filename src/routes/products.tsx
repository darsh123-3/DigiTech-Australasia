import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { CloseIcon, SearchIcon } from "~/components/icons";
import { ProductCard } from "~/components/ProductCard";
import { products, type Measure, type Product, type Range } from "~/data";
import { hasTech, techOf, techs } from "~/data/tech";
import { categories, measures, ranges } from "~/data/categories";
import { useHydrated } from "~/lib/hooks";
import { breadcrumb, seo } from "~/lib/seo";
import { brand } from "~/config/brand";

export const meta = () =>
  seo({
    title: "Smart sensors, digital scales and controllers",
    description: `Browse ${products.length} products: connected soil sensors, solar weather stations, irrigation controllers, digital scales, load cells and checkweighers.`,
    path: "/products",
    jsonLd: [breadcrumb([["Home", "/"], ["Products", "/products"]])],
  });

const plain = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]+/g, " ");
const index = new Map(products.map((p) => [p.slug, plain([p.name, p.model, p.summary, ...p.uses, ...categories.filter((c) => c.id === p.category).map((c) => c.name), ...techOf(p.slug).map((t) => t.name), ...p.measures.map((x) => measures.find((y) => y.id === x)?.name ?? "")].join(" "))]));

type Filters = { q: string; range: Range | ""; category: string; measures: Measure | ""; tech: string };
const matches = (p: Product, f: Filters) =>
  (!f.range || p.range === f.range) && (!f.category || p.category === f.category) && (!f.measures || p.measures.includes(f.measures)) && (!f.tech || hasTech(p.slug, f.tech)) &&
  plain(f.q).split(" ").filter(Boolean).every((w) => index.get(p.slug)!.includes(w));

export default function Products() {
  const [params, setParams] = useSearchParams();
  const live = useHydrated();
  const get = (k: string) => (live ? (params.get(k) ?? "") : "");
  const f: Filters = { q: get("q"), range: get("range") as Range | "", category: get("category"), measures: get("measures") as Measure | "", tech: get("tech") };
  const [text, setText] = useState("");
  useEffect(() => setText(params.get("q") ?? ""), [params]);

  const set = (patch: Partial<Filters>) =>
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      for (const [k, v] of Object.entries(patch)) v ? n.set(k, v) : n.delete(k);
      return n;
    }, { replace: true, preventScrollReset: true });

  const key = useDeferredValue(JSON.stringify(f));
  const shown = useMemo(() => products.filter((p) => matches(p, JSON.parse(key))), [key]);
  // Kept as it is while you type, so each key answers at once and the cards follow.
  const list = useMemo(() => (
    <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:gap-x-5">
      {shown.map((p, i) => (
        <li key={p.slug} className={i > 7 ? "[contain-intrinsic-size:auto_24rem] [content-visibility:auto]" : ""}><ProductCard product={p} heading="h2" priority={i < 2} /></li>
      ))}
    </ul>
  ), [shown]);
  const active = !!(f.q || f.range || f.category || f.measures || f.tech);
  const count = (patch: Partial<Filters>) => products.filter((p) => matches(p, { ...f, ...patch })).length;
  const cats = categories.filter((c) => !f.range || c.range === f.range);

  const select = (label: string, k: "category" | "measures" | "tech", options: { id: string; name: string }[]) => (
    <label className="block min-w-0">
      <span className="mb-1.5 block font-semibold">{label}</span>
      <select className="field" value={f[k]} onChange={(e) => set({ [k]: e.target.value } as Partial<Filters>)}>
        <option value="">All</option>
        {options.map((o) => {
          const n = count({ [k]: o.id } as Partial<Filters>);
          return <option key={o.id} value={o.id} disabled={!n && f[k] !== o.id}>{o.name} ({n})</option>;
        })}
      </select>
    </label>
  );
  const pickRange = (id: string) => set({ range: id as Range | "", category: categories.find((c) => c.id === f.category)?.range === id || !id ? f.category : "" });

  return (
    <>
      <div className="field-navy bleed rounded-panel">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pt-10 pb-8 lg:pt-14 lg:pb-10">
          <div>
            <h1 className="display">Explore the technology</h1>
            <p className="lead mt-3">{products.length} sensors, scales, controllers and tools for the paddock, the shed and the plant.</p>
          </div>
          <form role="search" onSubmit={(e) => { e.preventDefault(); set({ q: text.trim() }); }} className="w-full max-w-md">
            <label className="block">
              <span className="mb-1.5 block font-semibold">Search</span>
              <span className="relative block text-ink">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2" />
                <input type="search" className="field !min-h-14 !rounded-full !border-transparent !pl-12" value={text} placeholder="Soil, crane, WT-K3S" onChange={(e) => { setText(e.target.value); set({ q: e.target.value.trim() }); }} />
              </span>
            </label>
          </form>
        </div>
      </div>
      <div className="wrap grid items-start gap-x-10 pt-7 pb-16 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:pt-10">
        <aside aria-label="Filters" className="lg:sticky lg:top-24">
          <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1" role="group" aria-label="Range">
            {[{ id: "", name: "Everything" }, ...ranges].map((r) => (
              <button key={r.id} type="button" aria-pressed={f.range === r.id} onClick={() => pickRange(r.id)} className="chip lg:justify-between lg:!shadow-none lg:not-aria-pressed:bg-transparent lg:hover:not-aria-pressed:bg-panel-2">
                {r.name}<span className="text-sm opacity-75 max-lg:hidden">{products.filter((p) => !r.id || p.range === r.id).length}</span>
              </button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 max-sm:[&>:last-child]:col-span-2 sm:grid-cols-3 lg:grid-cols-1">
            {select("Type", "category", cats)}
            {select("What it senses", "measures", measures)}
            {select("Technology inside", "tech", techs)}
          </div>
        </aside>
        <div>
          <div className="mt-5 flex min-h-11 flex-wrap items-center gap-x-4 lg:mt-0">
            <p role="status" className="text-quiet">{shown.length} {shown.length === 1 ? "product" : "products"}</p>
            {active && <button type="button" onClick={() => setParams({}, { replace: true, preventScrollReset: true })} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-2 font-medium underline underline-offset-4"><CloseIcon width={16} height={16} /> Clear filters</button>}
          </div>
          {shown.length ? (
            list
          ) : (
            <div className="mt-4 max-w-xl rounded-tile bg-panel-2 p-7">
              <h2 className="subtitle">Nothing matches that.</h2>
              <p className="mt-2">Try fewer filters, or tell us what you need to sense or weigh and we will look for it. Call <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
