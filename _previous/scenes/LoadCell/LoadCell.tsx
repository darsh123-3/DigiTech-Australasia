import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Slots } from "~/components/Reading";
import { canRun3D, useInView } from "~/lib/hooks";
import { useReducedMotion } from "~/motion/useReducedMotion";
import { LABELS, plan, signalPath, step } from "./plan";
import still from "./still-labels.json";

const CellCanvas = lazy(() => import("./CellCanvas"));
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

const steps = [
  "A load cell is a solid piece of metal, machined thin in two places. Fine foil gauges are bonded over the thin parts.",
  "Put a weight on it and the thin parts bend, by a fraction of a millimetre. It feels solid. The gauges know otherwise.",
  "As the metal stretches, so does the foil, and its electrical resistance shifts. That small change becomes your reading.",
];
const CAPTION = "Bending exaggerated to show the principle";

const Label = ({ i, at }: { i: number; at?: number[] }) => {
  const l = LABELS[i]!;
  const len = Math.abs(l.up);
  return (
    <span style={at ? { left: `${at[0]}%`, top: `${at[1]}%` } : undefined}>
      <i style={{ height: len, top: l.up > 0 ? -len : 0, left: 0 }} />
      <b className={`absolute font-[650] ${l.side < 0 ? "max-md:!right-auto max-md:!left-[-2px]" : ""}`} style={{ [l.up > 0 ? "bottom" : "top"]: len + 2, [l.side > 0 ? "left" : "right"]: -2 }}>{l.name}</b>
    </span>
  );
};

/** Everything the moving scene says, as two still pictures. Also what is in the HTML. */
function Stills() {
  return (
    <div className="wrap grid gap-x-14 gap-y-12 pb-20 lg:grid-cols-2 lg:pb-28">
      <figure>
        <div className="relative">
          <img src="/scenes/load-cell-open.webp" alt="Drawing of a load cell taken apart: cover, strain gauges, metal body and cable" width="1200" height="900" loading="lazy" className="h-auto w-full" />
          <div className="cell-labels absolute inset-0" aria-hidden="true">{LABELS.map((l, i) => <Label key={l.name} i={i} at={still.open[i]} />)}</div>
        </div>
        <figcaption className="mt-4 max-w-[34em]">{steps[0]}</figcaption>
      </figure>
      <figure>
        <img src="/scenes/load-cell-loaded.webp" alt="Drawing of the load cell with a weight on its free end, bending" width="1200" height="900" loading="lazy" className="h-auto w-full" />
        <figcaption className="mt-4 max-w-[34em]"><p>{steps[1]}</p><p className="mt-3">{steps[2]}</p><p className="mt-3 text-quiet">{CAPTION}</p></figcaption>
      </figure>
    </div>
  );
}

export function LoadCell() {
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  const [near, isNear] = useInView<HTMLElement>({ once: true, rootMargin: "900px 0px" });
  const [now, setNow] = useState(0);
  const progress = useRef(0);
  const wake = useRef(() => {});
  const labels = useRef<HTMLDivElement>(null);
  const trace = useRef<HTMLDivElement>(null);
  const kg = useRef<HTMLSpanElement>(null);

  useBefore(() => setLive(!reduced && matchMedia("(prefers-reduced-motion: no-preference)").matches && canRun3D()), [reduced]);

  const show = useCallback((p: number) => {
    progress.current = p;
    setNow(step(p));
    wake.current();
    if (trace.current) trace.current.style.clipPath = `inset(-20px ${(100 - p * 100).toFixed(2)}% -20px 0)`;
    const text = Math.max(0, plan(p).bend * 20).toFixed(2).padStart(5, "0");
    kg.current?.querySelectorAll(".slot,.slot-point").forEach((el, i) => { if (el.textContent !== text[i]) el.textContent = text[i]!; });
  }, []);

  useEffect(() => {
    if (!live || !isNear) return;
    let gone = false, stop = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default: gsap }, { ScrollTrigger }]) => {
      if (gone || !near.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const s = { p: 0 };
      const t = gsap.to(s, { p: 1, ease: "none", onUpdate: () => show(s.p), scrollTrigger: { trigger: near.current, start: "top top", end: "bottom bottom", scrub: 0.4 } });
      stop = () => { t.scrollTrigger?.kill(); t.kill(); };
      // Arriving part-way down (reload, back button, link): start from where the page already is.
      t.scrollTrigger!.refresh();
      s.p = t.scrollTrigger!.progress;
      show(s.p);
    });
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__cell = show;
    return () => { gone = true; stop(); };
  }, [live, isNear, near, show]);

  const head = <h2 id="cell-h" className="title">Inside a load cell</h2>;
  if (!live) {
    return (
      <section ref={near} aria-labelledby="cell-h" className="bg-mist">
        <div className="wrap pt-20 pb-10 lg:pt-28">{head}</div>
        <Stills />
      </section>
    );
  }
  return (
    <section ref={near} aria-labelledby="cell-h" className="cell-live bg-mist">
      <div className="cell-pin">
        <div className="absolute inset-x-0 top-[22svh] bottom-[13svh] md:top-[8svh]" aria-hidden="true">
          {isNear && <Suspense fallback={null}><CellCanvas progress={progress} wake={wake} labels={labels} /></Suspense>}
          <div ref={labels} className="cell-labels absolute inset-0" style={{ opacity: 0 }}>{LABELS.map((l, i) => <Label key={l.name} i={i} />)}</div>
        </div>
        <div className="wrap relative pt-[5.4rem] md:pt-[17svh]">
          {head}
          <div className="relative mt-3 grid max-w-[36rem] md:mt-6 md:max-w-[23rem]">
            {steps.map((t, i) => <p key={t} className="cell-step lead col-start-1 row-start-1 max-md:!text-[1.06rem]" style={{ opacity: now === i ? 1 : 0 }}>{t}</p>)}
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-[3.9rem] h-[20svh] md:bottom-[2.9rem] md:h-[23svh]" aria-hidden="true">
          <div ref={trace} className="absolute inset-0" style={{ clipPath: "inset(-20px 100% -20px 0)" }}>
            <svg className="h-full w-full" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d={signalPath(1000, 200)} fill="none" stroke="var(--color-marigold)" strokeWidth="4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>
          </div>
        </div>
        <p className="absolute bottom-3 left-[clamp(1rem,4vw,4rem)] max-w-[45%] text-[0.92rem] md:max-w-none leading-tight text-quiet">{CAPTION}</p>
        <p className="absolute right-[clamp(1rem,4vw,4rem)] bottom-3 flex items-baseline gap-x-3 max-md:flex-col max-md:items-end" aria-hidden="true">
          <span className="text-[0.85rem] text-quiet">Demo reading</span>
          <span className="text-[1.5rem] leading-none font-bold"><span ref={kg}><Slots text="00.00" /></span> kg</span>
        </p>
      </div>
    </section>
  );
}
