import { useEffect, useRef } from "react";
import { GRAIN, GRAIN_CREASE, WEIGHT_R } from "~/components/Wordmark";
import { brand } from "~/config/brand";
import type { Opening } from "./opening";

const letters = [..."DıgıTech"];
const second = [...brand.wordmark[1]];

/** The dots: a wheat grain for agriculture, a small round weight for weighing. */
function Dot({ kind }: { kind: "grain" | "weight" }) {
  return (
    <span className="dot-anchor">
      <svg viewBox="-320 -320 640 640" className="dot" data-dot={kind}>
        {kind === "grain" ? (
          <g transform="rotate(-17)"><path d={GRAIN} fill="var(--color-marigold)" /><path d={GRAIN_CREASE} fill="none" stroke="#b87a00" strokeWidth="22" strokeLinecap="round" /></g>
        ) : (
          <circle r={WEIGHT_R} fill="var(--color-ink)" />
        )}
      </svg>
    </span>
  );
}

export function HeroName() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.opening !== "wait" || !root.current) return;
    let opening: Opening | undefined;
    let gone = false;
    const settleNow = () => delete html.dataset.opening;
    // If the type or the script is slow, do not keep anyone waiting for the name.
    const limit = window.setTimeout(() => { gone = true; settleNow(); }, 2500);
    Promise.all([import("./opening"), document.fonts.load('800 100px "Anek Latin"', "DıgıTech0")])
      .then(([{ playOpening }]) => {
        window.clearTimeout(limit);
        if (gone || !root.current) return;
        sessionStorage.setItem("dt-opened", "1");
        const level = document.querySelector<HTMLElement>("[data-level]")!;
        opening = playOpening(root.current, level);
      })
      .catch(settleNow);
    return () => {
      gone = true;
      window.clearTimeout(limit);
      // Left mid-way: finish tidily. Not started yet: leave it waiting for the next mount.
      if (opening) { opening.revert(); settleNow(); }
    };
  }, []);

  return (
    <h1 className="hero-name">
      <span className="sr-only">{brand.name}</span>
      <div ref={root} aria-hidden="true">
        <div className="name-row" data-row>
          {letters.map((l, i) => (
            <span key={i} className="cell" data-cell>
              <span className="glyph">{l}</span>
              <span className="reel"><span data-a>0</span><span data-b /></span>
              {i === 1 && <Dot kind="grain" />}
              {i === 3 && <Dot kind="weight" />}
            </span>
          ))}
        </div>
      </div>
    </h1>
  );
}

/** Second line: one level line of type, in front of the wheat. */
export const HeroLevel = () => (
  <div className="hero-name hero-name-front" aria-hidden="true">
    <div className="name-level" data-level>{second.map((l, i) => <span key={i}>{l}</span>)}</div>
  </div>
);
