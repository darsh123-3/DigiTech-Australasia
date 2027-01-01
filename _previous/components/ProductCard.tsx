import { Link, useHref, useViewTransitionState } from "react-router";
import { categoryName } from "~/data/categories";
import type { Product } from "~/data/product";
import { imageInfo, isCutout, NoPhoto, panelFor, Picture } from "./ProductImage";

type Props = { product: Product; sizes?: string; priority?: boolean; heading?: "h2" | "h3"; showCategory?: boolean };

/** The product rests on a plate. Hover or focus and it settles, as if placed on a scale. */
export function ProductCard({ product: p, sizes = "(min-width: 80rem) 20rem, (min-width: 48rem) 30vw, 46vw", priority, heading: H = "h3", showCategory = true }: Props) {
  const to = `/products/${p.slug}`;
  const moving = useViewTransitionState(useHref(to));
  const info = imageInfo(p.image);
  const cut = isCutout(p.image);
  // Outdoor and studio farm photos fill the panel; everything else sits inside it.
  const fill = info?.edge && p.range !== "weighing";
  return (
    <Link to={to} viewTransition className="plate group flex h-full flex-col rounded-plate">
      <div className={`relative aspect-[4/3] overflow-hidden rounded-t-plate ${panelFor(p)}`}>
        {info ? (
          <div
            className={`plate-item absolute ${fill ? "inset-0" : "inset-x-[9%] top-[9%] bottom-[5%] flex items-end justify-center"}`}
            style={moving ? { viewTransitionName: "product-photo" } : undefined}
          >
            <Picture name={p.image!} alt="" sizes={sizes} priority={priority} className={fill ? "h-full w-full object-cover" : "max-h-full max-w-full h-full w-full object-contain object-bottom"} />
          </div>
        ) : (
          <NoPhoto name={p.name} />
        )}
        {cut && <span className="plate-shadow -z-0" />}
      </div>
      <div className="plate-line" />
      <div className="flex flex-1 flex-col pt-3 pb-1 pr-2">
        <H className="text-[1.08rem] leading-tight font-semibold tracking-normal group-hover:underline underline-offset-4 decoration-2">{p.name}</H>
        <p className="mt-1.5 text-[0.94rem] leading-snug text-quiet">{p.summary}</p>
        {showCategory && <p className="mt-auto pt-2 text-[0.85rem] text-quiet">{categoryName(p.category)}</p>}
      </div>
    </Link>
  );
}
