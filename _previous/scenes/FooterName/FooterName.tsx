import { useEffect, useRef } from "react";
import { DOT_X, DOT_Y, GRAIN, LEFT, LINE2, RIGHT, S2, WEIGHT_R, wordmark, X2 } from "~/components/Wordmark";
import { drift, settle } from "~/motion/tokens";
import { useReducedMotion } from "~/motion/useReducedMotion";

const PIVOT = (DOT_X[0] + DOT_X[1]) / 2;
const TOP = DOT_Y - 230;

/** The ending: a level line, two dots, a tip, a balance, then the whole name. Finished name in the HTML. */
export function FooterName() {
  const ref = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const svg = ref.current;
    if (!svg || reduced || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    let revert = () => {};
    let gone = false;
    const near = new IntersectionObserver(([e]) => {
      if (!e!.isIntersecting) return;
      near.disconnect();
      import("gsap").then(({ default: gsap }) => {
        // Already on screen when the code arrived: leave the finished name alone.
        if (gone || svg.getBoundingClientRect().top < innerHeight * 0.85) return;
        let tl: gsap.core.Timeline | undefined;
        const q = gsap.utils.selector(svg);
        const ctx = gsap.context(() => {
          const drop = 0.42;
          gsap.set(q("[data-letter]"), { scaleY: 0, svgOrigin: "0 0" });
          gsap.set(q("[data-second]"), { opacity: 0, y: -160 });
          gsap.set(q("[data-beam] line"), { opacity: 1, scaleX: 0, svgOrigin: `${PIVOT} 0` });
          gsap.set(q("[data-grain]"), { y: -2600, opacity: 0 });
          gsap.set(q("[data-weight]"), { y: -2600, opacity: 0 });
          const rest = { grain: -DOT_Y - 180, weight: -DOT_Y - WEIGHT_R - 24 };
          tl = gsap.timeline({ paused: true })
            .to(q("[data-beam] line"), { scaleX: 1, duration: settle.duration * 0.8, ease: "power3.out" })
            .set(q("[data-grain]"), { opacity: 1 }, 0.5)
            .to(q("[data-grain]"), { y: rest.grain, duration: drop, ease: "power2.in" }, 0.5)
            .to(q("[data-beam]"), { rotation: -2.6, svgOrigin: `${PIVOT} 0`, duration: 0.3, ease: "power2.out" }, 0.5 + drop)
            .set(q("[data-weight]"), { opacity: 1 }, 1.02)
            .to(q("[data-weight]"), { y: rest.weight, duration: drop, ease: "power2.in" }, 1.02)
            .to(q("[data-beam]"), { rotation: 1.7, svgOrigin: `${PIVOT} 0`, duration: 0.26, ease: "power2.out" }, 1.02 + drop)
            .to(q("[data-beam]"), { rotation: 0, svgOrigin: `${PIVOT} 0`, duration: drift.duration * 0.17, ease: "elastic.out(1, 0.42)" })
            // The i stems lift the two dots as the letters stand up.
            .to(q("[data-letter]"), { scaleY: 1, svgOrigin: "0 0", duration: settle.duration, ease: settle.ease, stagger: 0 }, 2.35)
            .to(q("[data-grain],[data-weight]"), { y: 0, duration: settle.duration, ease: settle.ease }, 2.35)
            .to(q("[data-second]"), { opacity: 1, y: 0, duration: settle.duration * 0.8, ease: "power3.out" }, 2.6)
            .to(q("[data-beam] line"), { opacity: 0, duration: 0.4 }, 2.6);
        }, svg);
        const io = new IntersectionObserver(([v]) => { if (v!.isIntersecting) { tl?.play(); io.disconnect(); } }, { threshold: 0.75 });
        io.observe(svg);
        revert = () => { io.disconnect(); ctx.revert(); };
      });
    }, { rootMargin: "0px 0px 900px 0px" });
    near.observe(svg);
    return () => { gone = true; near.disconnect(); revert(); };
  }, [reduced]);

  return (
    <svg ref={ref} viewBox={`${LEFT} ${TOP} ${RIGHT - LEFT} ${1530 - TOP}`} fill="currentColor" aria-hidden="true" className="mt-16 h-auto w-full overflow-visible">
      {wordmark.line1.glyphs.map((g, i) => <path key={i} data-letter d={g.d} />)}
      <g data-beam>
        <line x1={LEFT} x2={RIGHT} y1="0" y2="0" stroke="var(--color-marigold)" strokeWidth="48" opacity="0" />
        <g data-grain><path d={GRAIN} transform={`translate(${DOT_X[0]} ${DOT_Y}) rotate(-17)`} /></g>
        <g data-weight><circle cx={DOT_X[1]} cy={DOT_Y} r={WEIGHT_R} /></g>
      </g>
      <g data-second><path d={LINE2} transform={`translate(${X2} 1500) scale(${S2})`} /></g>
    </svg>
  );
}
