import { Fragment, startTransition, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useNavigationType, useParams } from "react-router";
import { CatalogueLink, SheetButton, SheetLink, catalogueOf } from "~/components/Download";
import { ArrowIcon, WhatsAppIcon, MailIcon, PhoneIcon, TickIcon } from "~/components/icons";
import { carriedFor, ProductCard, ProductShot, studioFor } from "~/components/ProductCard";
import { imageInfo, imageUrl } from "~/components/ProductImage";
import { brand, whatsappHref } from "~/config/brand";
import { techOf } from "~/data/tech";
import { approvalsConfirmed, getProduct, products, related, type Product } from "~/data";
import { categoryName, mainCategoryOf, ranges } from "~/data/categories";
import { modelText, type SpecTable } from "~/data/product";
import { educationSpecs } from "~/data/specs.education";
import { powerSpecs } from "~/data/specs.power";
import { agriSpecs } from "~/data/specs.agri";
import { weighingSpecs } from "~/data/specs.weighing";
import { mailtoFor } from "~/lib/enquiry";
import { useHydrated } from "~/lib/hooks";
import { pieces, Words, useArrivals } from "~/lib/motion";
import { abs, breadcrumb, seo } from "~/lib/seo";
import NotFound from "./not-found";

export const meta = ({ params }: { params: { slug?: string } }) => {
  const p = getProduct(params.slug);
  if (!p) return seo({ title: "Page not found", description: "There is no page at this address.", path: "/404", noindex: true });
  const path = `/products/${p.slug}`;
  return seo({
    title: p.name,
    description: `${p.summary} Ask ${brand.name} for details: ${brand.phone}.`,
    path,
    jsonLd: [
      {
        "@type": "Product", name: p.name, description: p.summary, url: abs(path), category: categoryName(p.category),
        ...(p.model && { model: p.model }), ...(p.image && imageInfo(p.image) && { image: abs(imageUrl(p.image)) }), brand: { "@type": "Brand", name: brand.name },
      },
      breadcrumb([["Home", "/"], ["Products", "/products"], [p.name, path]]),
    ],
  });
};

function Specs({ tables, name }: { tables: SpecTable[]; name: string }) {
  return tables.map((t, i) => (
    <div key={i} className={i ? "mt-10" : ""}>
      {t.title && <h3 className="subtitle mb-3" data-in>{t.title}</h3>}
      {t.head ? (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${name}, ${t.title?.toLowerCase() ?? "models"}`} data-in>
          <table className="w-full min-w-[40rem] border-collapse text-left text-[0.97rem]">
            <thead><tr className="border-b-2 border-hot">{t.head.map((h, k) => !h ? <td key={k} /> : <th key={h} scope="col" className="py-2.5 pr-5 align-bottom font-semibold">{h}</th>)}</tr></thead>
            <tbody>{t.rows.map((r, j) => <tr key={j} className="border-b border-line">{r.map((c, k) => k ? <td key={k} className="py-2.5 pr-5 align-top">{c || "–"}</td> : <th key={k} scope="row" className="py-2.5 pr-5 text-left align-top font-medium">{c}</th>)}</tr>)}</tbody>
          </table>
        </div>
      ) : (
        <dl className={t.rows.length < 8 ? "facts" : "spec-rows"}>{t.rows.map(([k, v], j) => <div key={j} data-in="row"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      )}
    </div>
  ));
}

/** Up to three short facts for the opening: what matters most first. */
const FIRST = [/^capacity|^capacitor size/i, /^payload/i, /^reach/i, /^(processor|controller|fpga|plc|robot)$/i, /^measures/i, /^controls/i, /^accuracy|^precision/i, /^connection/i, /^display/i, /^power( supply)?$/i, /^platform/i, /^(ip|sealing|protection)/i, /^material|^housing/i];
function atAGlance(p: Product, tables?: SpecTable[]): [string, string][] {
  const rows = (tables?.filter((t) => !t.head && !t.title).flatMap((t) => t.rows) ?? []).filter(([k, v]) => k && v && k.length < 26 && v.length < 40) as [string, string][];
  const rank = (k: string) => { const i = FIRST.findIndex((r) => r.test(k)); return i < 0 ? 99 : i; };
  const best = rows.map((r, i) => ({ r, n: rank(r[0]) * 100 + i })).filter((x) => x.n < 9900).sort((a, b) => a.n - b.n).slice(0, 3).map((x) => x.r);
  while (best.length > 1 && best.reduce((w, [k, v]) => w + Math.max(k.length * 0.9, v.length) + 5, 0) > 58) best.pop(); // one line, never two
  return best.length ? best : p.uses.length ? [["Where it is used", p.uses.slice(0, 2).join(", ")]] : [];
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Keyed by product, so moving from one to the next plays its opening again. */
export default function ProductPage() {
  const p = getProduct(useParams().slug);
  return p ? <Detail key={p.slug} product={p} /> : <NotFound />;
}

function Detail({ product: p }: { product: Product }) {
  const page = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const live = useHydrated(), back = useNavigationType() === "POP";
  const [from] = useState(() => (back ? undefined : carriedFor(p.slug)));
  // Opened from another page, the specifications and the cards below wait until the picture has landed, so nothing heavy happens while it moves.
  const [all, setAll] = useState(!live || back);
  useEffect(() => {
    if (all) return;
    const id = window.setTimeout(() => startTransition(() => setAll(true)), 900);
    return () => clearTimeout(id);
  }, [all]);
  useArrivals(page, `${p.slug} ${all}`);
  // The picture moves from its card to its place here. Only its position and size change, which costs the computer almost nothing.
  useIsoLayoutEffect(() => {
    const el = stage.current!, img = el.querySelector<HTMLImageElement>("img:not(.scene-soft)");
    if (!from) return;
    if (img?.closest("picture") && from.src && !img.complete) { // the small copy from the card stands in until the large one is ready
      const small = img.cloneNode() as HTMLImageElement;
      small.removeAttribute("srcset");
      small.alt = "";
      small.decoding = "sync"; // it is already in memory, so it shows from the very first frame
      small.src = from.src;
      if (!img.matches(".scene-whole")) Object.assign(small.style, { position: "absolute", inset: "0" });
      img.closest("picture")!.after(small);
      const clear = () => requestAnimationFrame(() => small.remove());
      img.decode().then(clear, clear);
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.parentElement!.getBoundingClientRect(), x = r.left + el.offsetWidth / 2, y = r.top + scrollY + el.offsetHeight / 2; // the page is about to start from its top
    const move = el.animate([{ transform: `translate(${from.x - x}px, ${from.y - y}px) scale(${from.w / el.offsetWidth})` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    return () => move.cancel();
  }, [from]);
  const info = imageInfo(p.image);
  const tables = agriSpecs[p.slug] ?? weighingSpecs[p.slug] ?? educationSpecs[p.slug] ?? powerSpecs[p.slug];
  const enquire = `/contact?product=${p.slug}`;
  const inside = techOf(p.slug);
  const range = ranges.find((r) => r.id === p.range)!, main = mainCategoryOf(p.category);
  const facts = atAGlance(p, tables);
  // The order of the opening: the picture lands, the description slides out from behind it, then the name, the words, the facts and the buttons.
  const out = from ? 200 : 60, name = out + 160, start = name + 130;
  const said = start + pieces(p.summary, 2).length * 38;
  const after = (n: number) => ({ "--at": `${said + n * 55}ms` }) as CSSProperties;
  return (
    <article ref={page} className="pb-14 lg:pb-20">
      <div className="wrap pt-2">
        <nav aria-label="Breadcrumb" className="text-[0.94rem]">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/products">Products</Link></li>
            {[...(main ? [["Education", "/products?range=education"], [main.name, `/products?range=education&group=${main.id}`]] : []), ...(!main && p.range !== "laboratory" ? [[range.name, `/products?range=${p.range}`]] : [])].map(([name, to]) => (
              <Fragment key={to}><li aria-hidden="true">/</li><li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to={to!}>{name}</Link></li></Fragment>
            ))}
            <li aria-hidden="true">/</li>
            <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to={`/products?category=${p.category}`}>{categoryName(p.category)}</Link></li>
          </ol>
        </nav>
        <div className="pd">
          {/* The product stays in view while its description goes by. */}
          <div ref={stage} className={`pd-stage tile ${studioFor(p)}`}>
            <div className={`!absolute inset-0 ${!from && !info?.scene ? "pd-enter" : ""}`}><ProductShot product={p} alt={info ? `${p.name}${modelText(p) && `, ${modelText(p)}`}` : p.scene ? "Irrigation in a field" : ""} sizes="(min-width: 64rem) 54vw, 92vw" priority pad="p-[6%]" /></div>
          </div>
          <div className="pd-say">
            <div className="pd-slot"><div className="pd-open" style={{ "--at": `${out}ms` } as CSSProperties}>
              <h1 className="title pd-name"><Words text={p.name} from={name} step={55} rise /></h1>
              {modelText(p) && <p className="pd-after mt-2 text-quiet" style={{ "--at": `${start}ms` } as CSSProperties}>{modelText(p)}</p>}
              <p className="pd-summary"><Words text={p.summary} from={start} step={38} by={2} /></p>
              {facts.length > 0 && <dl className="pd-facts">{facts.map(([k, v], i) => <div key={k} className="pd-after" style={after(i)}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
              <div className="pd-after mt-6 flex flex-wrap gap-3" style={after(facts.length)}>
                <Link to={enquire} className="btn btn-main">Enquire <ArrowIcon /></Link>
                <SheetButton slug={p.slug} name={p.name} />
              </div>
              <p className="pd-after mt-3 flex flex-wrap gap-x-6" style={after(facts.length + 1)}>
                <a href={whatsappHref(p.name)} target="_blank" rel="noopener" className="pd-way"><WhatsAppIcon /> WhatsApp</a>
                <a href={brand.phoneHref} className="pd-way" aria-label={`Call ${brand.phone}`}><PhoneIcon /> Call</a>
                <a href={mailtoFor({ product: p.name })} className="pd-way"><MailIcon /> Email</a>
              </p>
              {!info && p.scene && <p className="mt-5 text-[0.95rem] text-quiet">This is a general photo of irrigation in a field, not the product. A photo of the product is still to come.</p>}
              {p.photoNote && <p className="mt-5 text-[0.95rem] text-quiet">{p.photoNote}. Ask us for a photo of this exact one.</p>}
            </div></div>

            {inside.length > 0 && (
              <section aria-labelledby="inside">
                <h2 id="inside" className="subtitle" data-in>Technology inside</h2>
                <ul className="pd-tech">{inside.map((t) => <li key={t.id} data-in="row"><Link to={`/products?tech=${t.id}`}>{t.name}</Link>{t.optional && <span className="text-quiet"> on some models, or as an option</span>}<p>{t.what}</p></li>)}</ul>
              </section>
            )}
            {p.uses.length > 0 && (
              <section aria-labelledby="uses">
                <h2 id="uses" className="subtitle" data-in>Where it is used</h2>
                <ul className="pd-uses">{p.uses.map((u) => <li key={u} data-in><span><TickIcon width={16} height={16} strokeWidth={3} /></span>{u}</li>)}</ul>
              </section>
            )}
            {!approvalsConfirmed(p) && (
              <section aria-labelledby="approvals" className="rounded-tile bg-panel-2 p-6" data-in>
                <h2 id="approvals" className="subtitle">Ask us about Australian approvals</h2>
                <p className="mt-2 leading-snug">
                  {p.range === "weighing" ? "We have not yet confirmed approvals for this product in Australia, including whether it may be used to buy or sell by weight." : "We have not yet confirmed approvals for this product in Australia."}
                  {p.cellular && " We have also not confirmed which Australian mobile networks it works on."}
                </p>
                <Link to={enquire} className="more mt-2">Ask about this product <ArrowIcon /></Link>
              </section>
            )}
          </div>
        </div>
      </div>

      {all && <><section aria-labelledby="specs" className="wrap mt-16 lg:mt-24">
        <h2 id="specs" className="title mb-7" data-in>Specifications</h2>
        {tables ? (
          <><Specs tables={tables} name={p.name} /><p className="mt-5 text-[0.92rem] text-quiet">Figures come from the maker. Please confirm any that matter to your job before you order.</p></>
        ) : (
          <div className="panel !rounded-tile p-6 lg:p-8" data-in><p className="lead">The maker does not publish figures for this one. Tell us about your job, and we will get them for you.</p><Link to={enquire} className="btn btn-blue mt-6">Ask for the figures <ArrowIcon /></Link></div>
        )}
        {catalogueOf(p.category) && (
          <div className="pd-take" data-in>
            <p className="subtitle">Take it with you</p>
            <SheetLink slug={p.slug} name={p.name} />
            <CatalogueLink category={p.category} count={products.filter((q) => q.category === p.category).length} />
          </div>
        )}
      </section>

      <section aria-labelledby="related" className="wrap mt-16 lg:mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 id="related" className="title" data-in>More technology like this</h2>
          <Link to={`/products?range=${p.range}`} className="more">All {range.name.toLowerCase()} products <ArrowIcon /></Link>
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4 lg:gap-x-6">{related(p).map((q) => <li key={q.slug} data-in><ProductCard product={q} showCategory={false} /></li>)}</ul>
      </section></>}

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-line bg-ground px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
        <a href={mailtoFor({ product: p.name })} className="btn btn-main flex-1">Email an enquiry</a>
        <a href={brand.phoneHref} className="btn btn-plain" aria-label={`Call ${brand.phone}`}><PhoneIcon /> Call</a>
      </div>
      <div className="h-6 lg:hidden" />
    </article>
  );
}
