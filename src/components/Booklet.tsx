import { useEffect, useState } from "react";
import { getProduct, products } from "~/data";
import { faceOf, type Category } from "~/data/categories";
import { catalogueOf, fileHref, fileSize, fullOf, type File } from "./Download";
import { DownloadIcon, TickIcon } from "./icons";
import { Logo } from "./Logo";
import { ProductShot, studioFor } from "./ProductCard";

/** The product on the front of each catalogue. */
const face: Record<string, string> = {
  irrigation: "irrigation-controller", soil: "4g-soil-sensor", climate: "weather-station", "water-air": "water-testing-device", "crop-livestock": "cow-health-ear-tag",
  systems: "belt-weighers", scales: "crane-scales", checkweighers: "online-checkweighers", "load-cells": "pan-cake-load-cell", controllers: "wt-m10fb-tft-touch-ration-batching-controller-4-scale",
  "ed-automation": "plc-hmi-training-kit", "ed-robotics": "humanoid-robot", "ed-industry-4": "smart-factory-digital-twin", "pw-switches": "tsc-26y-thyristor-switch",
};

/** Says what happened, because a browser can save a file without showing anything. */
export function GetButton({ file: f, name, className = "btn btn-plain book-get" }: { file: File; name: string; className?: string }) {
  const [started, setStarted] = useState(0);
  useEffect(() => {
    if (!started) return;
    const t = setTimeout(() => setStarted(0), 6000);
    return () => clearTimeout(t);
  }, [started]);
  return (
    <>
      <a href={fileHref(f)} download={f.file} onClick={() => setStarted(Date.now())} className={className} aria-label={`Download the ${name} catalogue, PDF, ${fileSize(f)}`}>
        {started ? <><TickIcon width={20} height={20} /> Sent to downloads</> : <><DownloadIcon /> Download</>}
      </a>
      <span role="status" className="sr-only">{started ? `${name} catalogue: download started. Look in your downloads folder.` : ""}</span>
    </>
  );
}

/** One catalogue, standing as a booklet. */
export function Booklet({ category: c }: { category: Category }) {
  const f = catalogueOf(c.id), mine = products.filter((p) => p.category === c.id);
  const front = getProduct(face[c.id] ?? faceOf(c.id)) ?? mine.find((p) => p.image) ?? mine[0];
  if (!f || !front) return null;
  return (
    <article className="book">
      <a href={fileHref(f)} target="_blank" rel="noopener" className="book-cover" aria-label={`Open the ${c.name} catalogue, PDF, in a new tab`}>
        <span className="book-front">
          <span className="book-name" aria-hidden="true">{c.name}</span>
          <span className={`book-pic ${studioFor(front)}`}><ProductShot product={front} sizes="(min-width: 64rem) 17rem, 45vw" /></span>
          <span className="book-foot" aria-hidden="true"><Logo decorative className="on-dark h-auto w-[min(7.5rem,80%)]" /></span>
        </span>
      </a>
      <h3 className="sr-only">{c.name}</h3>
      <p className="book-note">{mine.length} {mine.length === 1 ? "product" : "products"}, {f.pages} pages, {fileSize(f)}</p>
      <GetButton file={f} name={c.name} />
    </article>
  );
}

/** Every product of a range, or all of them, in one PDF. */
export function FullCatalogue({ range, title, count, fan }: { range: string; title: string; count: number; fan: string[] }) {
  const f = fullOf(range);
  if (!f) return null;
  return (
    <article className="cat-full">
      <div>
        <h3>{title}</h3>
        <p>All {count} products, grouped by type. {f.pages} pages, {fileSize(f)}</p>
        <div className="cat-full-do">
          <GetButton file={f} name={title.replace(/ catalogue$/, "")} className="btn btn-main" />
          <a href={fileHref(f)} target="_blank" rel="noopener" aria-label={`Open the ${title}, PDF, in a new tab`}>Open it here</a>
        </div>
      </div>
      <div className="cat-fan" aria-hidden="true">{fan.map((s) => getProduct(s)!).map((p) => <span key={p.slug} className={studioFor(p)}><ProductShot product={p} sizes="9rem" /></span>)}</div>
    </article>
  );
}
