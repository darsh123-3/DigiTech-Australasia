import { startTransition, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link, useSearchParams } from "react-router";
import { CatalogueLink, FullLink } from "~/components/Download";
import { CloseIcon, DownloadIcon, SearchIcon } from "~/components/icons";
import { Lineup } from "~/components/Lineup";
import { MainTabs } from "~/components/MainTabs";
import { ProductCard, wasOpened } from "~/components/ProductCard";
import { products, type Measure, type Product, type Range } from "~/data";
import { hasTech, techOf, techs } from "~/data/tech";
import { categories, categoryName, controllerKinds, kindOf, mainCategories, mainCategoryOf, measures, ranges, subCategories, type Listed } from "~/data/categories";
import { useHydrated } from "~/lib/hooks";
import { useArrivals, Words } from "~/lib/motion";
import { breadcrumb, seo } from "~/lib/seo";
import { brand } from "~/config/brand";

export const meta = () =>
  seo({
    title: "Sensors, scales, training labs, embedded boards and power control",
    description: `Browse ${products.length} products: connected soil sensors, solar weather stations, irrigation controllers, digital scales, robot training cells and power factor controllers.`,
    path: "/products",
    jsonLd: [breadcrumb([["Home", "/"], ["Products", "/products"]])],
  });

/** One press from the top of the page to the types people look for by name. */
const quick = [["soil", "Soil"], ["scales", "Scales"], ["ed-robotics", "Robots"], ["pw-controllers", "Power"]] as const;

const plain = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]+/g, " ");
const index = new Map(products.map((p) => [p.slug, plain([p.name, p.model, p.summary, ...p.uses, ...categories.filter((c) => c.id === p.category).map((c) => c.name), mainCategoryOf(p.category)?.name ?? "", kindOf(p)?.name ?? "", ...techOf(p.slug).map((t) => t.name), ...p.measures.map((x) => measures.find((y) => y.id === x)?.name ?? "")].join(" "))]));

/** The page opens with this many cards and makes six more at a time, a good way before they are reached: all 174 at once made it slow to open. */
const batch = 24;
/** How many there were when a product was opened, so coming back lands on the same card. */
let kept = batch;

type Filters = { q: string; range: Range | ""; group: string; category: string; /** Which kind of controller. */ kind: string; measures: Measure | ""; tech: string };
const matches = (p: Product, f: Filters) =>
  (!f.range || p.range === f.range) && (!f.group || mainCategoryOf(p.category)?.id === f.group) && (!f.category || p.category === f.category) && (!f.kind || kindOf(p)?.id === f.kind) && (!f.measures || p.measures.includes(f.measures)) && (!f.tech || hasTech(p.slug, f.tech)) &&
  plain(f.q).split(" ").filter(Boolean).every((w) => index.get(p.slug)!.includes(w));

export default function Products() {
  const [params, setParams] = useSearchParams();
  const live = useHydrated();
  const get = (k: string) => (live ? (params.get(k) ?? "") : "");
  // A link to one type is enough: its range and main category follow from it.
  const category = get("category");
  const f: Filters = { q: get("q"), range: get("range") as Range | "" || categories.find((c) => c.id === category)?.range || "", group: mainCategoryOf(category)?.id ?? get("group"), category, kind: category === "controllers" ? get("kind") : "", measures: get("measures") as Measure | "", tech: get("tech") };
  const [text, setText] = useState("");
  useEffect(() => setText(params.get("q") ?? ""), [params]);

  const set = (patch: Partial<Filters>) =>
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      if ("category" in patch && !("kind" in patch)) n.delete("kind");
      for (const [k, v] of Object.entries(patch)) v ? n.set(k, v) : n.delete(k);
      return n;
    }, { replace: true, preventScrollReset: true });

  const results = useRef<HTMLDivElement>(null);
  const toResults = () => results.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const [back] = useState(wasOpened); // coming back from a product: the cards are simply there

  const key = useDeferredValue(JSON.stringify(f));
  const shown = useMemo(() => products.filter((p) => matches(p, JSON.parse(key))), [key]);
  const [room, setRoom] = useState(back ? kept : batch);
  const [roomFor, setRoomFor] = useState(key);
  if (roomFor !== key) { setRoomFor(key); setRoom(batch); } // other filters start from the top again
  useEffect(() => { kept = room; }, [room]);
  const end = useRef<HTMLDivElement>(null);
  const more = room < shown.length;
  useEffect(() => {
    const gap = end.current;
    if (!gap) return;
    if (!more) { gap.style.height = ""; return; }
    // The cards still to come keep their place, so the page has its full length from the start and a fast scroll never meets a false end.
    const made = gap.previousElementSibling as HTMLElement, across = getComputedStyle(made).gridTemplateColumns.split(" ").length;
    gap.style.height = `${Math.round((made.offsetHeight / Math.ceil(made.children.length / across)) * Math.ceil((shown.length - room) / across))}px`;
    const o = new IntersectionObserver(([e]) => {
      if (!e!.isIntersecting) return;
      const far = e!.boundingClientRect.top > innerHeight; // in view already: catch up with more at once
      startTransition(() => setRoom((n) => n + (far ? 6 : 18)));
    }, { rootMargin: "1800px 0px" });
    o.observe(gap);
    return () => o.disconnect();
  }, [more, room, shown]);
  // Kept as it is while you type, so each key answers at once and the cards follow.
  const list = useMemo(() => (
    <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:gap-x-5">
      {shown.slice(0, room).map((p, i) => (
        <li key={p.slug} data-in style={{ "--n": i % 3 } as CSSProperties} className={i < 6 && !back ? "card-in" : i > 7 ? "[contain-intrinsic-size:auto_24rem] [content-visibility:auto]" : ""}><ProductCard product={p} heading="h2" priority={i < 2} /></li>
      ))}
    </ul>
  ), [shown, back, room]);
  useArrivals(results, `${key} ${room}`);
  const active = !!(f.q || f.range || f.category || f.measures || f.tech);
  /** How many products there would be with this choice added. */
  const count = (patch: Partial<Filters>) => products.filter((p) => matches(p, { ...f, ...patch })).length;
  const cats = categories.filter((c) => !f.range || c.range === f.range);

  const select = (label: string, k: "category" | "measures" | "tech", options: { id: string; name: string }[]) => {
    const line = (o: { id: string; name: string }) => {
      const n = count(k === "category" ? { category: o.id, group: "", kind: "" } : ({ [k]: o.id } as Partial<Filters>));
      return <option key={o.id} value={o.id} disabled={!n && f[k] !== o.id}>{o.name} ({n})</option>;
    };
    return <label className="block min-w-0">
      <span className="mb-1.5 block font-semibold">{label}</span>
      <select className="field" value={f[k]} onChange={(e) => set(k === "category" ? { category: e.target.value, range: categories.find((c) => c.id === e.target.value)?.range ?? f.range, group: mainCategoryOf(e.target.value)?.id ?? f.group } : ({ [k]: e.target.value } as Partial<Filters>))}>
        <option value="">All</option>
        {k === "category" && !f.range ? ranges.map((r) => <optgroup key={r.id} label={r.name}>{options.filter((o) => categories.find((c) => c.id === o.id)?.range === r.id).map(line)}</optgroup>) : k === "category" && f.range === "education" ? mainCategories.map((m) => <optgroup key={m.id} label={m.name}>{typesOf(m.subs).map(line)}</optgroup>) : options.map(line)}
      </select>
    </label>;
  };
  const pickRange = (id: string) => set({ range: id as Range | "", group: id === f.range ? f.group : "", category: id === f.range ? f.category : "" });
  const listed = f.range && f.range in subCategories ? (f.range as Listed) : undefined;
  const main = mainCategories.find((m) => m.id === f.group), typesOf = (ids: { id: string }[]) => categories.filter((c) => ids.some((s) => s.id === c.id));

  return (
    <>
      <div className="shop-top bleed">
        <div className="wrap shop-in">
          <div className="shop-say">
            <h1 className="display"><Words text="Explore the technology" step={85} rise /></h1>
            <p className="lead mt-1.5">{products.length} products for the farm, the plant, the classroom, the workbench and the switchboard.</p>
            <form role="search" onSubmit={(e) => { e.preventDefault(); set({ q: text.trim() }); toResults(); }} className="shop-find">
              <SearchIcon className="shop-glass" />
              <input type="search" aria-label="Search products" value={text} placeholder="Soil, crane, robot, WT-K3S" onChange={(e) => { setText(e.target.value); set({ q: e.target.value.trim() }); }} />
              <button type="submit" className="btn btn-main">Search</button>
            </form>
            <ul className="shop-quick" aria-label="Quick choices">
              {quick.map(([id, name]) => <li key={id}><button type="button" aria-pressed={f.category === id} onClick={() => { setParams(f.category === id ? {} : { category: id }, { replace: true, preventScrollReset: true }); toResults(); }}>{name}</button></li>)}
              <li><Link to="/catalogues" prefetch="intent"><DownloadIcon width={18} height={18} /> Catalogues</Link></li>
            </ul>
          </div>
          <Lineup />
        </div>
      </div>
      <div ref={results} className="wrap grid scroll-mt-16 items-start gap-x-10 pt-7 pb-16 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:pt-10">
        <aside aria-label="Filters" className="side">
          <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1" role="group" aria-label="Range">
            {[{ id: "", name: "Everything" }, ...ranges].map((r) => (
              <button key={r.id} type="button" aria-pressed={f.range === r.id} onClick={() => pickRange(r.id)} className="chip lg:justify-between lg:!shadow-none lg:not-aria-pressed:bg-transparent lg:hover:not-aria-pressed:bg-panel-2">
                {r.name}<span className="text-sm opacity-75 max-lg:hidden">{products.filter((p) => !r.id || p.range === r.id).length}</span>
              </button>
            ))}
          </div>
          <div className="side-pick mt-5 grid grid-cols-2 gap-4 max-sm:[&>:last-child]:col-span-2 sm:grid-cols-3 lg:grid-cols-1">
            {select("Type", "category", cats)}
            {select("What it senses", "measures", measures)}
            {select("Technology inside", "tech", techs)}
          </div>
        </aside>
        <div className="min-w-0">
          {f.range === "education" && (
            <nav aria-label="Education categories" className="levels">
              <MainTabs items={mainCategories} all="All education" value={f.group} onPick={(id) => set({ range: "education", group: id, category: "" })} />
              {main && (
                <div role="group" aria-label={`Sub-categories of ${main.name}`} className="subs">
                  {main.subs.map((s) => {
                    const on = f.category === s.id;
                    return <button key={s.id} type="button" aria-pressed={on} onClick={() => set({ range: "education", group: main.id, category: on ? "" : s.id })}>{categoryName(s.id)} <span>{products.filter((p) => p.category === s.id).length}</span></button>;
                  })}
                </div>
              )}
            </nav>
          )}
          {listed && (
            <nav aria-label={`${ranges.find((r) => r.id === listed)?.name} categories`} className="levels"><MainTabs items={subCategories[listed].map((s) => ({ id: s.id, name: categoryName(s.id) }))} all={`All ${listed}`} value={f.category} onPick={(id) => set({ range: listed, category: id })} />
              {f.category === "controllers" && (
                <div role="group" aria-label="Kinds of controller" className="subs">
                  {controllerKinds.map((k) => <button key={k.id} type="button" aria-pressed={f.kind === k.id} onClick={() => set({ category: "controllers", kind: f.kind === k.id ? "" : k.id })}>{k.name} <span>{products.filter((p) => kindOf(p)?.id === k.id).length}</span></button>)}
                </div>
              )}
            </nav>
          )}
          <div className="mt-5 flex min-h-11 flex-wrap items-center gap-x-4 lg:mt-0">
            <p role="status" className="text-quiet">{shown.length} {shown.length === 1 ? "product" : "products"}</p>
            {active && <button type="button" onClick={() => setParams({}, { replace: true, preventScrollReset: true })} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-2 font-medium underline underline-offset-4"><CloseIcon width={16} height={16} /> Clear filters</button>}
          </div>
          {f.category && <CatalogueLink key={f.category} category={f.category} count={products.filter((p) => p.category === f.category).length} className="mt-3 take-now" />}
          {f.range && !f.category && !main && <FullLink range={f.range} name={ranges.find((r) => r.id === f.range)?.name ?? ""} count={products.filter((p) => p.range === f.range).length} className="mt-3 take-now" />}
          {shown.length ? (
            <>
              {list}
              <div ref={end} />
              <noscript><ul className="mt-9 grid gap-2">{products.slice(batch).map((p) => <li key={p.slug}><a href={`/products/${p.slug}`}>{p.name}</a></li>)}</ul></noscript>
            </>
          ) : (
            <div className="mt-4 max-w-xl rounded-tile bg-panel-2 p-7">
              <h2 className="subtitle">Nothing matches that.</h2>
              <p className="mt-2">Try fewer filters, or tell us what you need and we will look for it. Call <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
