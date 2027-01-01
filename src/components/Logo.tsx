import type { SVGProps } from "react";
import { brand } from "~/config/brand";
import art from "./logo-paths.json";

/** The company logo, redrawn as outlines from the client's picture. Its colours are set in app.css (.logo), with a light version for dark places. */
export function Logo({ decorative, className = "", ...rest }: SVGProps<SVGSVGElement> & { decorative?: boolean }) {
  const [x, y, width, height] = art.line as [number, number, number, number];
  return (
    <svg viewBox={`0 0 ${art.w} ${art.h}`} className={`logo ${className}`} {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": brand.name })} {...rest}>
      <path d={art.markInk + art.nameInk} className="logo-ink" />
      <path d={art.markHot + art.nameHot} className="logo-hot" />
      <path d={art.sub} className="logo-sub" />
      <rect x={x} y={y} width={width} height={height} className="logo-sub" opacity={0.6} />
    </svg>
  );
}
