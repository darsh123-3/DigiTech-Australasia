import type { CSSProperties } from "react";
import { Link } from "react-router";
import { getProduct } from "~/data";
import { carry } from "./ProductCard";
import { Picture } from "./ProductImage";

/** Real products, whole, on one floor. The crane scale hangs from above. tall: percent of the height; off: how much clear space lies under the product in its photo. */
const line = [
  { slug: "crane-scales", tall: 60, hang: true },
  { slug: "industrial-bench-scales", tall: 48, off: "0%" },
  { slug: "online-checkweighers", tall: 76, off: "13%" },
  { slug: "weather-station", tall: 85, off: "0%" },
];

export function Lineup() {
  return (
    <div className="lineup-box"><ul className="lineup" aria-label="Some of our products">
      {line.map(({ slug, tall, hang, off }, i) => {
        const p = getProduct(slug)!;
        return (
          <li key={slug} className={hang ? "hangs-here" : ""} style={{ "--tall": tall, "--off": off, "--n": i } as CSSProperties}>
            <Link to={`/products/${slug}`} prefetch="intent" onClick={(e) => carry(e, slug)} aria-label={p.name}>
              <span className="lineup-pic">{hang && <span className="lineup-rope" />}<Picture name={p.image!} alt="" sizes="(min-width: 64rem) 20vw, 30vw" priority /></span>
              <span className="lineup-name" aria-hidden="true">{p.name}</span>
            </Link>
          </li>
        );
      })}
    </ul></div>
  );
}
