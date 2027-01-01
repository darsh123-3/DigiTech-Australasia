import list from "~/data/photos.generated.json";

export type PhotoName = keyof typeof list;
const set = (name: PhotoName, ext: string) => list[name].widths.map((w) => `/photos/${name}-${w}.${ext} ${w}w`).join(", ");

/** For old browsers that cannot choose: the largest size up to 1024. */
const plain = (name: PhotoName) => `/photos/${name}-${Math.max(...list[name].widths.filter((w) => w <= 1024))}.webp`;

type Props = { name: PhotoName; tall?: PhotoName; alt: string; sizes?: string; priority?: boolean; sync?: boolean; className?: string };

/** General pictures of fields and plants. Never used as a picture of a product. */
export function Photo({ name, tall, alt, sizes = "100vw", priority, sync = priority, className = "" }: Props) {
  const p = list[name];
  return (
    <picture className="contents">
      {tall && <source media="(max-width: 40rem)" type="image/avif" srcSet={set(tall, "avif")} sizes={sizes} width={list[tall].w} height={list[tall].h} />}
      {tall && <source media="(max-width: 40rem)" type="image/webp" srcSet={set(tall, "webp")} sizes={sizes} width={list[tall].w} height={list[tall].h} />}
      <source type="image/avif" srcSet={set(name, "avif")} sizes={sizes} />
      <img src={plain(name)} srcSet={set(name, "webp")} sizes={sizes} width={p.w} height={p.h} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding={sync ? "sync" : "async"} className={`object-cover ${className}`} />
    </picture>
  );
}

/** The day picture in light mode, the dusk one in dark mode. The hidden one is not downloaded. */
export function DayDusk({ day = "paddock", dusk = "irrigator-dusk", tall, alt, sizes, className = "", dayClass = "", duskClass = "", sync }: { day?: PhotoName; dusk?: PhotoName; tall?: PhotoName; alt: [day: string, dusk: string]; sizes?: string; className?: string; dayClass?: string; duskClass?: string; sync?: boolean }) {
  return (
    <>
      <Photo name={day} tall={tall} alt={alt[0]} sizes={sizes} sync={sync} className={`by-day ${className} ${dayClass}`} />
      <Photo name={dusk} alt={alt[1]} sizes={sizes} sync={sync} className={`by-dusk ${className} ${duskClass}`} />
    </>
  );
}
