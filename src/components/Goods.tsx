import { Picture } from "./ProductImage";

/** A few products side by side on their studio colour, each shown whole. */
export function Goods({ items, alt, clay, apart, priority, sizes = "(min-width: 64rem) 24vw, 45vw" }: { items: string[]; alt: string; clay?: boolean; /** For flat things such as circuit boards, which must not overlap. */ apart?: boolean; priority?: boolean; sizes?: string }) {
  return (
    <div role={alt ? "img" : undefined} aria-label={alt || undefined} className={`goods studio ${clay ? "studio-clay" : ""} ${apart ? "is-apart" : ""}`}>
      {items.map((n) => <span key={n}><Picture name={n} alt="" priority={priority} sizes={sizes} className="h-full w-full object-contain" /></span>)}
    </div>
  );
}
