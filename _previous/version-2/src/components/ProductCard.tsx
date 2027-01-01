import { Link } from "react-router";
import { categoryName } from "~/data/categories";
import type { Product } from "~/data/product";
import { Photo } from "./Photo";
import { imageInfo, NoPhoto, panelStyle, Picture } from "./ProductImage";

type Props = { product: Product; sizes?: string; priority?: boolean; heading?: "h2" | "h3"; showCategory?: boolean };

export function ProductCard({ product: p, sizes = "(min-width: 80rem) 20rem, (min-width: 48rem) 30vw, 46vw", priority, heading: H = "h3", showCategory = true }: Props) {
  const info = imageInfo(p.image);
  // Farm photos fill the panel; everything else sits inside it.
  const fill = info?.edge && p.range !== "weighing";
  return (
    <Link to={`/products/${p.slug}`} className="card group flex h-full flex-col">
      <div className="card-photo aspect-[4/3]" style={panelStyle(p.image)}>
        {info ? <Picture name={p.image!} alt="" sizes={sizes} priority={priority} className={`h-full w-full ${fill ? "object-cover" : "object-contain p-[8%]"}`} />
          : p.scene ? <><Photo name={p.scene} alt="" sizes={sizes} className="h-full w-full" /><span className="absolute bottom-2 left-2 rounded-[4px] bg-white px-2 py-0.5 text-[0.8rem] text-ink">Field photo, not the product</span></>
          : <NoPhoto name={p.name} />}
      </div>
      <div className="flex flex-1 flex-col pt-3 pr-2">
        <H className="text-[1.08rem] leading-tight font-semibold tracking-normal underline-offset-4 group-hover:underline">{p.name}</H>
        <p className="mt-1.5 text-[0.95rem] leading-snug text-quiet">{p.summary}</p>
        {showCategory && <p className="mt-auto pt-2 text-[0.88rem] text-quiet">{categoryName(p.category)}</p>}
      </div>
    </Link>
  );
}
