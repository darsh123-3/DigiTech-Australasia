import type { ReactNode } from "react";
import { Photo, type PhotoName } from "./Photo";

/** Page opening: words on the left, a real picture running to the right edge. */
export function PageHero({ title, lead, photo, at = "", children }: { title: string; lead: string; photo: PhotoName; at?: string; children?: ReactNode }) {
  return (
    <div className="on-dusk relative bg-night text-white">
      <div className="wrap lg:flex lg:min-h-[clamp(24rem,68svh,36rem)] lg:items-center">
        <div className="py-10 lg:w-1/2 lg:py-14 lg:pr-14">
          <h1 className="display">{title}</h1>
          <p className="lead mt-5 text-mist/85">{lead}</p>
          {children}
        </div>
      </div>
      <div className="h-60 sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-1/2">
        <Photo name={photo} alt="" priority sizes="(min-width: 64rem) 50vw, 100vw" className={`page-photo h-full w-full ${at}`} />
      </div>
    </div>
  );
}
