import files from "~/data/downloads.generated.json";
import { categoryName } from "~/data/categories";
import { DownloadIcon } from "./icons";

export type File = { file: string; kb: number; pages: number; v: string };
const all = files as { products: Record<string, File>; categories: Record<string, File>; full: Record<string, File> };
export const sheetOf = (slug: string) => all.products[slug];
export const catalogueOf = (category: string) => all.categories[category];
/** Everything in one range, or every product we have ("all"), in one PDF. */
export const fullOf = (range: string) => all.full?.[range];
export const fileHref = (f: File) => `/downloads/${f.file}?v=${f.v}`;
export const fileSize = (f: File) => (f.kb < 1000 ? `${f.kb} KB` : `${(f.kb / 1000).toFixed(1)} MB`);

/** One product's details as a PDF. */
export function SheetButton({ slug, name, className = "btn btn-plain" }: { slug: string; name: string; className?: string }) {
  const f = sheetOf(slug);
  return f ? <a href={fileHref(f)} download={f.file} className={className} aria-label={`Download PDF: ${name}, ${fileSize(f)}`}><DownloadIcon /> Download PDF</a> : null;
}

/** The same, as a row that shows its size. */
export function SheetLink({ slug, name }: { slug: string; name: string }) {
  const f = sheetOf(slug);
  return f ? <Row f={f} title={`${name} details`} note={`${f.pages} ${f.pages === 1 ? "page" : "pages"}, PDF, ${fileSize(f)}`} /> : null;
}

/** Every product of one type in one PDF. */
export function CatalogueLink({ category, count, className = "" }: { category: string; count?: number; className?: string }) {
  const f = catalogueOf(category);
  return f ? <Row f={f} className={className} title={`${categoryName(category)} catalogue`} note={`${count ? `${count} ${count === 1 ? "product" : "products"}, ` : ""}PDF, ${fileSize(f)}`} /> : null;
}

/** A whole range in one PDF. */
export function FullLink({ range, name, count, className = "" }: { range: string; name: string; count: number; className?: string }) {
  const f = fullOf(range);
  return f ? <Row f={f} className={className} title={`Full ${name.toLowerCase()} catalogue`} note={`All ${count} products, PDF, ${fileSize(f)}`} /> : null;
}

const Row = ({ f, title, note, className = "" }: { f: File; title: string; note: string; className?: string }) => (
  <a href={fileHref(f)} download={f.file} className={`take ${className}`}><span className="take-icon"><DownloadIcon /></span><span className="min-w-0"><b>{title}</b><small>{note}</small></span></a>
);
