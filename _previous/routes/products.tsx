import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { CloseIcon, SearchIcon } from "~/components/icons";
import { ProductCard } from "~/components/ProductCard";
import { Reading } from "~/components/Reading";
import { products, type Measure, type Product, type Range } from "~/data";
import { categories, measures, ranges } from "~/data/categories";
import { useHydrated } from "~/lib/hooks";
import { breadcrumb, seo } from "~/lib/seo";
import { brand } from "~/config/brand";

export const meta = () =>
  seo({
    title: "Farm sensors and industrial scales",
    description: `Browse ${products.length} products: soil moisture sensors, farm weather stations, irrigation controllers, industrial scales, load cells and checkweighers.`,
    path: "/products",
    jsonLd: [breadcrumb([["Home", "/"], ["Products", "/products"]])],
  });

const plain = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]+/g, " ");
const index = new Map(products.map((p) => [p.slug, plain([p.name, p.model, p.summary, ...p.uses, ...categories.filter((c) => c.id === p.category).map((c) => c.name), ...p.measures.map((x) => measures.find((y) => y.id === x)?.name ?? "")].join(" "))]));

type Filters = { q: string; range: Range | ""; category: string; measures: Measure | "" };
const matches = (p: Product, f: Filters) =>
  (!f.range || p.range === f.range) && (!f.category || p.category === f.category) && (!f.measures || p.measures.includes(f.measures)) &&
  plain(f.q).split(" ").filter(Boolean).every((w) => index.get(p.slug)!.includes(w));

export default function Products() {
  const [params, setParams] = useSearchParams();
  const live = useHydrated();
  const get = (k: string) => (live ? (params.get(k) ?? "") : "");
  const f: Filters = { q: get("q"), range: get("range") as Range | "", category: get("category"), measures: get("measures") as Measure | "" };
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
    <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
      {shown.map((p, i) => (
        <li key={p.slug} className={i > 7 ? "[contain-intrinsic-size:auto_24rem] [content-visibility:auto]" : ""}><ProductCard product={p} heading="h2" priority={i < 2} /></li>
      ))}
    </ul>
  ), [shown]);
  const active = !!(f.q || f.range || f.category || f.measures);
  const count = (patch: Partial<Filters>) => products.filter((p) => matches(p, { ...f, ...patch })).length;
  const cats = categories.filter((c) => !f.range || c.range === f.range);

  const select = (label: string, k: "category" | "measures", options: { id: string; name: string }[]) => (
    <label className="block min-w-0 flex-1">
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

  return (
    <>
      <div className="bg-linear-to-b from-mist to-noon pt-28 lg:pt-36">
        <div className="wrap">
          <h1 className="display"><Reading value={String(products.length)} /> products</h1>
          <p className="lead mt-5">Everything we supply for the paddock, the shed and the plant.</p>
        </div>
      </div>
      <div className="wrap pt-10 pb-24">
        <search className="block">
          <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] md:items-end">
            <form onSubmit={(e) => { e.preventDefault(); set({ q: text.trim() }); }}>
              <label className="block">
                <span className="mb-1.5 block font-semibold">Search</span>
                <span className="relative block">
                  <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2" />
                  <input type="search" className="field pl-11" value={text} placeholder="Soil, crane, WT-K3S" onChange={(e) => { setText(e.target.value); set({ q: e.target.value.trim() }); }} />
                </span>
              </label>
            </form>
            {select("Type", "category", cats)}
            {select("What it measures", "measures", measures)}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2.5" role="group" aria-label="Range">
            {[{ id: "", name: "Everything" }, ...ranges].map((r) => (
              <button key={r.id} type="button" aria-pressed={f.range === r.id} onClick={() => set({ range: r.id as Range | "", category: categories.find((c) => c.id === f.category)?.range === r.id || !r.id ? f.category : "" })}
                className="min-h-11 rounded-plate border-[1.5px] border-ink/55 bg-white px-4 font-medium hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
                {r.name}
              </button>
            ))}
            <p role="status" className="ml-1 text-quiet">{shown.length} {shown.length === 1 ? "product" : "products"}</p>
            {active && <button type="button" onClick={() => setParams({}, { replace: true, preventScrollReset: true })} className="inline-flex min-h-11 items-center gap-1.5 px-2 font-medium underline underline-offset-4"><CloseIcon width={16} height={16} /> Clear filters</button>}
          </div>
        </search>
        {shown.length ? (
          list
        ) : (
          <div className="mt-14 max-w-xl">
            <h2 className="subtitle">Nothing matches that.</h2>
            <p className="mt-2">Try fewer filters, or tell us what you need to measure and we will look for it. Call <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>.</p>
          </div>
        )}
      </div>
    </>
  );
}
