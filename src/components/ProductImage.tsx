import { memo } from "react";
import manifest from "~/data/images.generated.json";

type Info = { v: string; w: number; h: number; widths: number[]; edge: string | null; scene?: boolean };
/** A small photo is never blown up until it blurs: this is the widest and tallest it may be shown, in pixels. */
export const roomFor = (i: { w: number; h: number; widths: number[] }) => (i.w < 520 ? { w: Math.round(i.w * 1.7), h: Math.round(i.h * 1.7) } : undefined);
const images = manifest as Record<string, Info>;
/** v changes whenever the picture does, so a browser never shows an old saved copy. */
const file = (name: string, width: number, ext: string) => `/products/sizes/${name}-${width}.${ext}?v=${images[name]!.v}`;
/** The largest copy, for search engines. */
export const imageUrl = (name: string) => file(name, images[name]!.widths.at(-1)!, "webp");
/** What lies around a scene photo, softened, to fill the rest of its panel. */
export const softUrl = (name: string) => `/products/sizes/${name}-soft.webp?v=${images[name]!.v}`;
export const imageInfo = (name?: string): Info | undefined => (name ? images[name] : undefined);

/** Cut-outs have a clear background and stand on the studio colour. */
export const isCutout = (name?: string) => !!name && images[name]?.edge === null;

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
  const set = (ext: string) => i.widths.map((w) => `${file(name, w, ext)} ${w}w`).join(", ");
  const mid = i.widths.find((w) => w >= 480) ?? i.widths.at(-1)!;
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img
        src={file(name, mid, "webp")}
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

/** Neutral stand-in where no photo exists: a plain drawing of the kind of thing it is, never an invented picture of the product. */
export function NoPhoto({ name, drawing }: { name: string; drawing: string }) {
  return (
    <span role="img" aria-label={`${name}: no photo yet`} className="no-photo">
      <svg viewBox="0 0 96 96" aria-hidden="true"><path d={drawing} /></svg>
      <span>Photo to come</span>
    </span>
  );
}
