import { Link, useParams } from "react-router";
import { ArrowIcon, WhatsAppIcon, MailIcon, PhoneIcon } from "~/components/icons";
import { ProductCard, ProductShot, studioFor } from "~/components/ProductCard";
import { imageInfo, imageUrl } from "~/components/ProductImage";
import { brand, whatsappHref } from "~/config/brand";
import { techOf } from "~/data/tech";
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
        ...(p.model && { model: p.model }), ...(p.image && imageInfo(p.image) && { image: abs(imageUrl(p.image)) }), brand: { "@type": "Brand", name: brand.name },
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
            <thead><tr className="border-b-2 border-hot">{t.head.map((h) => <th key={h} scope="col" className="py-2.5 pr-5 align-bottom font-semibold">{h}</th>)}</tr></thead>
            <tbody>{t.rows.map((r, j) => <tr key={j} className="border-b border-line">{r.map((c, k) => k ? <td key={k} className="py-2.5 pr-5 align-top">{c || "–"}</td> : <th key={k} scope="row" className="py-2.5 pr-5 text-left align-top font-medium">{c}</th>)}</tr>)}</tbody>
          </table>
        </div>
      ) : (
        <table className="w-full border-collapse text-left">
          <tbody>{t.rows.map(([k, v], j) => (
            <tr key={j} className="border-b border-line"><th scope="row" className="w-[42%] py-2.5 pr-5 align-top font-medium text-quiet">{k}</th><td className="py-2.5 align-top">{v}</td></tr>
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
  const tables = agriSpecs[p.slug] ?? weighingSpecs[p.slug];
  const enquire = `/contact?product=${p.slug}`;
  const inside = techOf(p.slug);
  const range = ranges.find((r) => r.id === p.range)!;
  return (
    <article className="pb-14 lg:pb-20">
      <div className="pt-2">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="text-[0.94rem]">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/products">Products</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to={`/products?category=${p.category}`}>{categoryName(p.category)}</Link></li>
            </ol>
          </nav>
          <div className="mt-2 grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div className={`tile ${studioFor(p)} aspect-[4/3] !rounded-panel lg:aspect-auto lg:min-h-[clamp(22rem,100svh-11rem,38rem)]`}>
              <div className="!absolute inset-0"><ProductShot product={p} alt={info ? `${p.name}${p.model && !p.name.includes(p.model) ? `, ${p.model} series` : ""}` : "Irrigation in a field"} sizes="(min-width: 64rem) 54vw, 92vw" priority pad="p-[6%]" /></div>
            </div>
            <div className="panel flex flex-col justify-center p-[clamp(1.25rem,2.8vw,2.75rem)]">
              <h1 className="title">{p.name}</h1>
              {p.model && !p.name.includes(p.model) && <p className="mt-2 text-quiet">{p.model} series</p>}
              <p className="lead mt-4">{p.summary}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={enquire} className="btn btn-main">Enquire about this product <ArrowIcon /></Link>
                <a href={whatsappHref(p.name)} target="_blank" rel="noopener" className="btn btn-plain !px-5"><WhatsAppIcon /> WhatsApp</a>
                <a href={brand.phoneHref} className="btn btn-plain !px-5" aria-label={`Call ${brand.phone}`}><PhoneIcon /> Call</a>
                <a href={mailtoFor({ product: p.name })} className="btn btn-plain !px-5"><MailIcon /> Email</a>
              </div>
              {!info && p.scene && <p className="mt-6 text-[0.95rem] text-quiet">This is a general photo of irrigation in a field, not the product. A photo of the product is still to come.</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap mt-14 grid items-start gap-x-3 gap-y-10 lg:mt-20 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-x-10">
        <section aria-labelledby="specs" className="min-w-0">
          <h2 id="specs" className="subtitle mb-4">Specifications</h2>
          {tables ? (
            <><Specs tables={tables} name={p.name} /><p className="mt-4 text-[0.92rem] text-quiet">Figures come from the maker. Please confirm any that matter to your job before you order.</p></>
          ) : (
            <div className="panel !rounded-tile p-6 lg:p-8"><p className="lead">The maker does not publish figures for this one. Tell us your capacity and site, and we will get them for you.</p><Link to={enquire} className="btn btn-blue mt-6">Ask for the figures <ArrowIcon /></Link></div>
          )}
        </section>
        <div className="space-y-12">
          {inside.length > 0 && (
            <section aria-labelledby="inside">
              <h2 id="inside" className="subtitle mb-3">Technology inside</h2>
              <ul>{inside.map((t) => <li key={t.id} className="border-b border-line py-2.5"><Link to={`/products?tech=${t.id}`} className="font-semibold underline-offset-4 hover:underline">{t.name}</Link>{t.optional && " (on some models or as an option)"}<span className="block text-quiet">{t.what}</span></li>)}</ul>
            </section>
          )}
          {p.uses.length > 0 && (
            <section aria-labelledby="uses">
              <h2 id="uses" className="subtitle mb-3">Where it is used</h2>
              <ul>{p.uses.map((u) => <li key={u} className="border-b border-line py-2.5">{u}</li>)}</ul>
            </section>
          )}
          {!approvalsConfirmed(p) && (
            <section aria-labelledby="approvals" className="rounded-tile bg-panel-2 p-6">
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

      <section aria-labelledby="related" className="wrap mt-16 lg:mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 id="related" className="title">More technology like this</h2>
          <Link to={`/products?range=${p.range}`} className="more">All {range.name.toLowerCase()} products <ArrowIcon /></Link>
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4 lg:gap-x-6">{related(p).map((q) => <li key={q.slug}><ProductCard product={q} showCategory={false} /></li>)}</ul>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-line bg-ground px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
        <a href={mailtoFor({ product: p.name })} className="btn btn-main flex-1">Email an enquiry</a>
        <a href={brand.phoneHref} className="btn btn-plain" aria-label={`Call ${brand.phone}`}><PhoneIcon /> Call</a>
      </div>
      <div className="h-6 lg:hidden" />
    </article>
  );
}
