import { memo } from "react";
import manifest from "~/data/images.generated.json";

type Info = { w: number; h: number; widths: number[]; edge: string | null };
const images = manifest as Record<string, Info>;
export const imageInfo = (name?: string): Info | undefined => (name ? images[name] : undefined);

/** Cut-outs have a clear background and can stand free of any panel. */
export const isCutout = (name?: string) => !!name && images[name]?.edge === null;

const isPale = (hex: string) => [1, 3, 5].every((i) => parseInt(hex.slice(i, i + 2), 16) > 232);

/** Panel behind a product: the photo's own background colour, so its edge disappears. */
export const panelStyle = (name?: string) => {
  const edge = name ? images[name]?.edge : null;
  return { backgroundColor: edge && isPale(edge) ? edge : "#fff" };
};

type Props = {
  name: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  style?: React.CSSProperties;
};

export const Picture = memo(function Picture({ name, alt, sizes, className = "", priority, style }: Props) {
  const i = images[name];
  if (!i) return null;
  const set = (ext: string) => i.widths.map((w) => `/products/sizes/${name}-${w}.${ext} ${w}w`).join(", ");
  const mid = i.widths.find((w) => w >= 480) ?? i.widths.at(-1);
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img
        src={`/products/sizes/${name}-${mid}.webp`}
        srcSet={set("webp")}
        sizes={sizes}
        width={i.w}
        height={i.h}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={className}
        style={style}
      />
    </picture>
  );
});

/** Neutral stand-in where no photo exists. Never an invented picture of a product. */
export function NoPhoto({ name }: { name: string }) {
  return (
    <div role="img" aria-label={`${name}: no photo yet`} className="grid h-full w-full place-items-center">
      <span className="rounded-plate border-2 border-dashed border-quiet/50 px-4 py-2 text-sm text-quiet">Photo to come</span>
    </div>
  );
}
