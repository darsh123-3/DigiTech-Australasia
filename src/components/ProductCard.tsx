import { Fragment, type CSSProperties, type MouseEvent } from "react";
import { Link } from "react-router";
import { categoryName } from "~/data/categories";
import { techOf } from "~/data/tech";
import { drawingOf } from "~/data/drawings";
import type { Product } from "~/data/product";
import { Photo } from "./Photo";
import { imageInfo, NoPhoto, Picture, roomFor, softUrl } from "./ProductImage";

/** A product on its studio colour: sky for the farm, lab, education and embedded ranges, clay for weighing and power. */
export function ProductShot({ product: p, sizes, priority, alt = "", pad = "p-[7%]" }: { product: Product; sizes: string; priority?: boolean; alt?: string; pad?: string }) {
  const i = imageInfo(p.image), room = i && roomFor(i);
  if (i?.scene) // the whole photo, whatever the shape of its panel, over its own softened surroundings
    return (
      <span className="scene" style={{ "--shape": i.w / i.h, ...(room && { "--cap": `${room.w}px` }) } as CSSProperties}>
        <img src={softUrl(p.image!)} alt="" loading={priority ? "eager" : "lazy"} className="scene-soft" />
        <Picture name={p.image!} alt={alt} sizes={sizes} priority={priority} className="scene-whole" />
      </span>
    );
  if (i && room) return <Picture name={p.image!} alt={alt} sizes={sizes} priority={priority} className={`absolute inset-0 m-auto h-full w-full object-contain ${pad}`} style={{ maxWidth: room.w, maxHeight: room.h }} />;
  if (i) return <Picture name={p.image!} alt={alt} sizes={sizes} priority={priority} className={`h-full w-full object-contain ${p.range === "agriculture" || p.range === "laboratory" ? "p-[2%]" : pad}`} />;
  return p.scene ? <Photo name={p.scene} alt={alt} sizes={sizes} priority={priority} className="h-full w-full" /> : <NoPhoto name={p.name} drawing={drawingOf(p.slug, p.category)} />;
}
/** Where the picture of the pressed card was and which file it showed, so the product page can move it into place from there. */
type Carried = { slug: string; x: number; y: number; w: number; src: string; at: number };
let carried: Carried | undefined;
export const carry = (e: MouseEvent<HTMLElement>, slug: string) => {
  const img = e.currentTarget.querySelector<HTMLImageElement>("img:not(.scene-soft)"), r = (e.currentTarget.querySelector(".tile") ?? img)?.getBoundingClientRect();
  if (r) carried = { slug, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, src: img?.currentSrc ?? "", at: performance.now() };
};
/** Only for the page that opens right after the press. */
export const carriedFor = (slug: string) => (carried?.slug === slug && performance.now() - carried.at < 3000 ? carried : undefined);
export const wasOpened = () => !!carried;
export const studioFor = (p: Product) => `studio ${p.range === "weighing" || p.range === "power" ? "studio-clay" : ""}`;

/** The description comes in two words at a time. One at a time meant twice as much moving at once. */
const pairs = (text: string) => text.match(/\S+(?: \S+)?/g) ?? [];

type Props = { product: Product; sizes?: string; priority?: boolean; heading?: "h2" | "h3"; showCategory?: boolean; wide?: boolean };

export function ProductCard({ product: p, sizes = "(min-width: 80rem) 20rem, (min-width: 48rem) 30vw, 46vw", priority, heading: H = "h3", showCategory = true, wide }: Props) {
  const tags = techOf(p.slug).filter((t) => !t.optional).slice(0, 2);
  return (
    <Link to={`/products/${p.slug}`} prefetch="intent" onClick={(e) => carry(e, p.slug)} className="lift group flex h-full flex-col">
      <div className={`tile ${studioFor(p)} ${wide ? "aspect-[4/3] sm:aspect-[2.3]" : "aspect-[4/3]"}`}>
        <ProductShot product={p} sizes={sizes} priority={priority} />
        {!imageInfo(p.image) && p.scene && <span className="!absolute bottom-2 left-2 rounded-full bg-panel px-3 py-0.5 text-[0.82rem]">Field photo, not the product</span>}
        {p.photoNote && <span className="photo-note">{p.photoNote}</span>}
      </div>
      <div className="flex flex-1 flex-col pt-3.5 pr-2">
        <H className="text-[1.1rem] leading-tight tracking-[-0.015em] underline-offset-4 group-hover:underline">{p.name}</H>
        <p className="say" data-in="say">{pairs(p.summary).map((w, i) => <Fragment key={i}>{i > 0 && " "}<span style={{ "--i": i } as CSSProperties}>{w}</span></Fragment>)}</p>
        {tags.length > 0 && <p className="tags mt-2.5">{tags.map((t) => <span key={t.id}>{t.name}</span>)}</p>}
        {showCategory && <p className="mt-auto pt-2 text-[0.9rem] text-quiet">{categoryName(p.category)}</p>}
      </div>
    </Link>
  );
}
