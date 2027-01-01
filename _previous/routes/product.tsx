import { Link, useParams } from "react-router";
import { ArrowIcon, PhoneIcon } from "~/components/icons";
import { ProductCard } from "~/components/ProductCard";
import { imageInfo, isCutout, NoPhoto, panelFor, Picture } from "~/components/ProductImage";
import { brand } from "~/config/brand";
import { approvalsConfirmed, getProduct, related } from "~/data";
import { categoryName, ranges } from "~/data/categories";
import type { SpecTable } from "~/data/product";
import { agriSpecs } from "~/data/specs.agri";
import { weighingSpecs } from "~/data/specs.weighing";
import { mailtoFor } from "~/lib/enquiry";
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
        ...(p.model && { model: p.model }), ...(p.image && { image: abs(`/products/${p.image}.webp`) }), manufacturer: { "@type": "Organization", name: p.maker },
      },
      breadcrumb([["Home", "/"], ["Products", "/products"], [p.name, path]]),
    ],
  });
};

function Specs({ tables, name }: { tables: SpecTable[]; name: string }) {
  return tables.map((t, i) => (
    <div key={i} className={i ? "mt-10" : ""}>
      {t.head ? (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${name}, models`}>
          <table className="w-full min-w-[40rem] border-collapse text-left text-[0.97rem]">
            <thead><tr className="border-b-2 border-ink">{t.head.map((h) => <th key={h} scope="col" className="py-2.5 pr-5 align-bottom font-semibold">{h}</th>)}</tr></thead>
            <tbody>{t.rows.map((r, j) => <tr key={j} className="border-b border-rule">{r.map((c, k) => k ? <td key={k} className="py-2.5 pr-5 align-top">{c || "–"}</td> : <th key={k} scope="row" className="py-2.5 pr-5 text-left align-top font-medium">{c}</th>)}</tr>)}</tbody>
          </table>
        </div>
      ) : (
        <table className="w-full border-collapse text-left">
          <tbody>{t.rows.map(([k, v], j) => (
            <tr key={j} className="border-b border-rule"><th scope="row" className="w-[42%] py-2.5 pr-5 align-top font-medium text-quiet">{k}</th><td className="py-2.5 align-top">{v}</td></tr>
          ))}</tbody>
        </table>
      )}
    </div>
  ));
}

export default function ProductPage() {
  const p = getProduct(useParams().slug);
  if (!p) return <NotFound />;
  const info = imageInfo(p.image);
  const cut = isCutout(p.image);
  const fill = info?.edge && p.range !== "weighing";
  const tables = agriSpecs[p.slug] ?? weighingSpecs[p.slug];
  const enquire = `/contact?product=${p.slug}`;
  const range = ranges.find((r) => r.id === p.range)!;
  return (
    <article className="pb-20 lg:pb-28">
      <div className="bg-linear-to-b from-mist to-noon pt-20 lg:pt-28">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="text-[0.94rem]">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/products" viewTransition>Products</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to={`/products?category=${p.category}`} viewTransition>{categoryName(p.category)}</Link></li>
            </ol>
          </nav>
          <div className="mt-3 grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
            <div className={`relative rounded-plate ${panelFor(p)} ${fill ? "aspect-[4/3] overflow-hidden" : "aspect-[4/3] lg:aspect-[5/4]"}`}>
              {info ? (
                <div className={`absolute ${fill ? "inset-0" : "inset-x-[5%] top-[6%] bottom-[6%] lg:-right-[4%] lg:left-[4%]"}`} style={{ viewTransitionName: "product-photo" }}>
                  <Picture name={p.image!} alt={`${p.name}${p.model && !p.name.includes(p.model) ? `, ${p.model} series` : ""}`} sizes="(min-width: 64rem) 52vw, 92vw" priority className={fill ? "h-full w-full object-cover" : "h-full w-full object-contain object-bottom"} />
                </div>
              ) : <NoPhoto name={p.name} />}
              {cut && <span className="plate-shadow" style={{ bottom: "3.5%" }} />}
            </div>
            <div>
              <h1 className="title">{p.name}</h1>
              {p.model && !p.name.includes(p.model) && <p className="mt-2 text-quiet">{p.model} series</p>}
              <p className="lead mt-4">{p.summary}</p>
              <div className="mt-7 flex flex-wrap gap-x-4 gap-y-5">
                <Link to={enquire} viewTransition className="btn btn-main">Enquire about this product</Link>
                <a href={mailtoFor({ product: p.name })} className="btn btn-plain">Email us now</a>
                <a href={brand.phoneHref} className="btn btn-plain"><PhoneIcon /> {brand.phone}</a>
              </div>
              {info && <p className="mt-6 text-[0.88rem] text-quiet">Photo: {p.maker}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap mt-16 grid gap-x-14 gap-y-14 lg:mt-24 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section aria-labelledby="specs" className="min-w-0">
          <h2 id="specs" className="subtitle mb-4">Specifications</h2>
          {tables ? (
            <><Specs tables={tables} name={p.name} /><p className="mt-4 text-[0.92rem] text-quiet">Figures from the maker, {p.maker}.</p></>
          ) : (
            <p className="measure">The maker does not publish figures for this one. Tell us your capacity and site, and we will get them for you.</p>
          )}
        </section>
        <div className="space-y-12">
          {p.uses.length > 0 && (
            <section aria-labelledby="uses">
              <h2 id="uses" className="subtitle mb-3">Where it is used</h2>
              <ul>{p.uses.map((u) => <li key={u} className="border-b border-rule py-2.5">{u}</li>)}</ul>
            </section>
          )}
          {!approvalsConfirmed(p) && (
            <section aria-labelledby="approvals" className="rounded-plate bg-mist p-6">
              <h2 id="approvals" className="subtitle">Ask us about Australian approvals</h2>
              <p className="mt-2 leading-snug">
                {p.range === "weighing" ? "We have not yet confirmed approvals for this product in Australia, including whether it may be used to buy or sell by weight." : "We have not yet confirmed approvals for this product in Australia."}
                {p.cellular && " We have also not confirmed which Australian mobile networks it works on."}
              </p>
              <Link to={enquire} viewTransition className="link mt-3 inline-flex min-h-11 items-center font-semibold">Ask about this product</Link>
            </section>
          )}
        </div>
      </div>

      <section aria-labelledby="related" className="wrap mt-20 lg:mt-28">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 id="related" className="title">Goes with this</h2>
          <Link to={`/products?range=${p.range}`} viewTransition className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline">All {range.name.toLowerCase()} products <ArrowIcon /></Link>
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4 lg:gap-x-6">{related(p).map((q) => <li key={q.slug}><ProductCard product={q} showCategory={false} /></li>)}</ul>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-rule bg-noon px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
        <a href={mailtoFor({ product: p.name })} className="btn btn-main flex-1">Email an enquiry</a>
        <a href={brand.phoneHref} className="btn btn-plain" aria-label={`Call ${brand.phone}`}><PhoneIcon /> Call</a>
      </div>
      <div className="h-6 lg:hidden" />
    </article>
  );
}
