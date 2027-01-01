import type { CSSProperties } from "react";
import { Link } from "react-router";
import { categoryName } from "~/data/categories";
import { techOf } from "~/data/tech";
import type { Product } from "~/data/product";
import { Photo } from "./Photo";
import { imageInfo, NoPhoto, Picture, softUrl } from "./ProductImage";

/** A product on its studio colour: sky for the farm and lab ranges, clay for weighing. */
export function ProductShot({ product: p, sizes, priority, alt = "", pad = "p-[7%]" }: { product: Product; sizes: string; priority?: boolean; alt?: string; pad?: string }) {
  const i = imageInfo(p.image);
  if (i?.scene) // the whole photo, whatever the shape of its panel, over its own softened surroundings
    return (
      <span className="scene" style={{ "--shape": i.w / i.h } as CSSProperties}>
        <img src={softUrl(p.image!)} alt="" loading={priority ? "eager" : "lazy"} className="scene-soft" />
        <Picture name={p.image!} alt={alt} sizes={sizes} priority={priority} className="scene-whole" />
      </span>
    );
  if (i) return <Picture name={p.image!} alt={alt} sizes={sizes} priority={priority} className={`h-full w-full object-contain ${p.range === "weighing" ? pad : "p-[2%]"}`} />;
  return p.scene ? <Photo name={p.scene} alt={alt} sizes={sizes} priority={priority} className="h-full w-full" /> : <NoPhoto name={p.name} />;
}
export const studioFor = (p: Product) => `studio ${p.range === "weighing" ? "studio-clay" : ""}`;

type Props = { product: Product; sizes?: string; priority?: boolean; heading?: "h2" | "h3"; showCategory?: boolean; wide?: boolean };

export function ProductCard({ product: p, sizes = "(min-width: 80rem) 20rem, (min-width: 48rem) 30vw, 46vw", priority, heading: H = "h3", showCategory = true, wide }: Props) {
  const tags = techOf(p.slug).filter((t) => !t.optional).slice(0, 2);
  return (
    <Link to={`/products/${p.slug}`} className="lift group flex h-full flex-col">
      <div className={`tile ${studioFor(p)} ${wide ? "aspect-[4/3] sm:aspect-[2.3]" : "aspect-[4/3]"}`}>
        <ProductShot product={p} sizes={sizes} priority={priority} />
        {!imageInfo(p.image) && p.scene && <span className="!absolute bottom-2 left-2 rounded-full bg-panel px-3 py-0.5 text-[0.82rem]">Field photo, not the product</span>}
      </div>
      <div className="flex flex-1 flex-col pt-3.5 pr-2">
        <H className="text-[1.1rem] leading-tight tracking-[-0.015em] underline-offset-4 group-hover:underline">{p.name}</H>
        <p className="mt-1.5 text-[0.98rem] leading-snug text-quiet">{p.summary}</p>
        {tags.length > 0 && <p className="tags mt-2.5">{tags.map((t) => <span key={t.id}>{t.name}</span>)}</p>}
        {showCategory && <p className="mt-auto pt-2 text-[0.9rem] text-quiet">{categoryName(p.category)}</p>}
      </div>
    </Link>
  );
}
