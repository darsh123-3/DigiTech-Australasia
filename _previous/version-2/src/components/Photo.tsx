import list from "~/data/photos.generated.json";

export type PhotoName = keyof typeof list;
const set = (name: PhotoName, ext: string) => list[name].widths.map((w) => `/photos/${name}-${w}.${ext} ${w}w`).join(", ");

type Props = { name: PhotoName; tall?: PhotoName; alt: string; sizes?: string; priority?: boolean; className?: string };

/** General pictures of fields and plants. Never used as a picture of a product. */
export function Photo({ name, tall, alt, sizes = "100vw", priority, className = "" }: Props) {
  const p = list[name];
  return (
    <picture className="contents">
      {tall && <source media="(max-width: 40rem)" type="image/avif" srcSet={set(tall, "avif")} sizes={sizes} width={list[tall].w} height={list[tall].h} />}
      {tall && <source media="(max-width: 40rem)" type="image/webp" srcSet={set(tall, "webp")} sizes={sizes} width={list[tall].w} height={list[tall].h} />}
      <source type="image/avif" srcSet={set(name, "avif")} sizes={sizes} />
      <img src={`/photos/${name}-1024.webp`} srcSet={set(name, "webp")} sizes={sizes} width={p.w} height={p.h} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" className={`object-cover ${className}`} />
    </picture>
  );
}
