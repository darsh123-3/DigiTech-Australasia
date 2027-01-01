import type { SVGProps } from "react";
import { brand } from "~/config/brand";
import art from "./wordmark-paths.json";

/* The two dots. Drawn around 0,0 in font units, both sitting level at DOT_Y. */
export const GRAIN = "M-262 6C-250-110-150-186-6-186C132-186 226-104 262-8C226 100 132 186-6 186C-150 186-250 122-262 6Z";
export const GRAIN_CREASE = "M-196 8C-80 44 84 44 206-4";
export const WEIGHT_R = 196;
export const DOT_Y = -(art.xHeight + 300);
const I = [art.line1.glyphs[1]!, art.line1.glyphs[3]!];
export const DOT_X = I.map((g) => (g.box[0]! + g.box[2]!) / 2) as [number, number];

export const wordmark = art;
export const LINE1 = art.line1.glyphs.map((g) => g.d).join("");
export const LINE2 = art.line2.glyphs.map((g) => g.d).join("");
const TOP = DOT_Y - 230;

/* Line 2 is scaled so both lines share the same left and right edges. */
const g1 = art.line1.glyphs, g2 = art.line2.glyphs;
export const LEFT = g1[0]!.box[0]!;
export const RIGHT = g1.at(-1)!.box[2]!;
export const S2 = (RIGHT - LEFT) / (g2.at(-1)!.box[2]! - g2[0]!.box[0]!);
export const X2 = LEFT - g2[0]!.box[0]! * S2;

function Dots({ crease }: { crease?: boolean }) {
  return (
    <>
      <g transform={`translate(${DOT_X[0]} ${DOT_Y}) rotate(-17)`}>
        <path d={GRAIN} />
        {crease && <path d={GRAIN_CREASE} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="26" />}
      </g>
      <circle cx={DOT_X[1]} cy={DOT_Y} r={WEIGHT_R} />
    </>
  );
}

type Props = SVGProps<SVGSVGElement> & { variant?: "two-line" | "one-line" | "icon"; decorative?: boolean };

/** One colour (currentColor), clear at 24px high. */
export function Wordmark({ variant = "one-line", decorative, ...rest }: Props) {
  const a11y = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": brand.name };
  const w1 = art.line1.width;
  if (variant === "icon") {
    const g = I[0]!;
    return (
      <svg viewBox={`${DOT_X[0] - 790} ${TOP} 1580 1580`} fill="currentColor" {...a11y} {...rest}>
        <path d={g.d} />
        <g transform={`translate(${DOT_X[0]} ${DOT_Y}) rotate(-17)`}><path d={GRAIN} /></g>
      </svg>
    );
  }
  if (variant === "two-line") {
    return (
      <svg viewBox={`${LEFT} ${TOP} ${RIGHT - LEFT} ${1530 - TOP}`} fill="currentColor" {...a11y} {...rest}>
        <path d={LINE1} />
        <Dots />
        <path d={LINE2} transform={`translate(${X2} 1500) scale(${S2})`} />
      </svg>
    );
  }
  const gap = 520;
  return (
    <svg viewBox={`${LEFT} ${TOP} ${w1 + gap + art.line2.width - LEFT - 40} ${410 - TOP}`} fill="currentColor" {...a11y} {...rest}>
      <path d={LINE1} />
      <Dots />
      <path d={LINE2} transform={`translate(${w1 + gap} 0)`} />
    </svg>
  );
}
