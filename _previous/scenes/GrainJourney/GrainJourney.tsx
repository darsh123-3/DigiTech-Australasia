import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { isCutout, panelFor, Picture } from "~/components/ProductImage";
import { Slots } from "~/components/Reading";
import { GRAIN, GRAIN_CREASE } from "~/components/Wordmark";
import { useInView } from "~/lib/hooks";
import { useReducedMotion } from "~/motion/useReducedMotion";
import { at, lineAt, linePath, restingPoint, smooth, tilt } from "./line";
import { Ground, Sack, Scenery } from "./Scenery";
import { stages, type Item } from "./stages";

const GROUND = { wide: 0.64, tall: 0.6 };
const SACK_AT = 0.76;

function Standing({ item }: { item: Item }) {
  const p = item.product;
  const image = item.image ?? p.image!;
  const cut = isCutout(image);
  const white = !cut && p.range === "weighing";
  return (
    <Link to={`/products/${p.slug}`} viewTransition className={`plate jr-item ${item.hang ? "jr-hang" : ""}`} style={{ "--size": item.size ?? 1 } as React.CSSProperties}>
      <span className={`plate-item jr-photo ${white ? "mix-blend-multiply" : ""} ${cut || white ? "" : `overflow-hidden rounded-t-plate shadow-[0_1px_10px_rgb(19_33_31/0.18)] ${panelFor(p)}`}`}>
        <Picture name={image} alt="" sizes="(min-width: 48rem) 24vw, 42vw" className={cut || white ? `h-full w-full object-contain object-bottom ${white ? "mix-blend-multiply" : ""}` : "h-full w-full object-cover"} />
      </span>
      {!item.hang && <span className="plate-shadow jr-shadow" />}
      <span className="jr-name">{item.label ?? p.name}</span>
    </Link>
  );
}

export function GrainJourney() {
  const [root, near] = useInView<HTMLElement>({ once: true, rootMargin: "-1px 0px" });
  const track = useRef<HTMLDivElement>(null);
  const grain = useRef<HTMLDivElement>(null);
  const kg = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [size, setSize] = useState({ w: 1440, h: 900 });
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = track.current?.querySelector<HTMLElement>(".jr-stage");
    if (!el) return;
    let last = 0;
    const read = () => {
      const w = el.clientWidth, h = el.clientHeight;
      // Phone address bars change height as you scroll: ignore small changes.
      setSize((s) => (s.w === w && Math.abs(s.h - h) < 120 && last++ ? s : { w, h }));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w, h } = size;
  const ground = h * (w < 1024 ? GROUND.tall : GROUND.wide);

  useEffect(() => {
    if (reduced || !near || !root.current || !track.current || !grain.current) return;
    const section = root.current, tr = track.current, seed = grain.current;
    const els = [...tr.querySelectorAll<HTMLElement>(".jr-stage")];
    let gone = false;
    let stop = () => {};
    const state = { p: 0 };
    let shown = -1, day = -1;
    const lines = els.map((el) => el.querySelector<HTMLElement>(".jr-live")!);
    const beam = els[5]!.querySelector<HTMLElement>(".jr-beam")!;
    const was: string[] = [];

    const draw = () => {
      const { x, work, fall } = at(state.p);
      tr.style.transform = `translate3d(${-x * w}px,0,0)`;
      const light = Math.round(Math.min(1, x / 3) * 24);
      if (light !== day) section.style.backgroundColor = `color-mix(in oklab, var(--color-mist), var(--color-noon) ${((day = light) / 24) * 100}%)`;
      // The grain keeps to the middle of the screen; the world moves beneath it.
      let gx = 0.5;
      const last = work[5]!;
      const ride = smooth(last, 0.12, 0.4), hop = smooth(last, 0.36, 0.52);
      gx += ride * (SACK_AT - 0.5);
      const world = x + gx;
      const stage = Math.min(5, Math.floor(world));
      const u = world - stage;
      let y = ground + lineAt(stage, u) * h;
      if (hop > 0) y -= Math.sin(hop * Math.PI) * h * 0.4 + hop * h * 0.13;
      const drop = 1 - fall * fall;
      const roll = x * 620 + ride * 200 + drop * 200;
      const s = w < 1024 ? 34 : 50;
      seed.style.transform = `translate3d(${gx * w - s / 2}px,${y - s * 0.76 - drop * h * 0.95}px,0) rotate(${roll}deg) scale(${1 - smooth(hop, 0.72, 1) * 0.9})`;
      seed.style.opacity = hop > 0.97 ? "0" : "1";
      els.forEach((el, i) => {
        // Only what is on screen, and only when it changed: phones thank you for it.
        const q = work[i]!.toFixed(3);
        const seen = Math.abs(i - x) < 1.05;
        if (q === was[i] && !seen) return;
        if (q !== was[i]) el.style.setProperty("--q", (was[i] = q));
        // The line exists only where the grain has been.
        const from = i === 0 ? 0.5 : 0, to = Math.min(1, Math.max(0, world - i));
        lines[i]!.style.clipPath = `inset(0 ${(100 - (fall < 1 ? (i ? 0 : 50) : to * 100)).toFixed(2)}% 0 ${from * 100}%)`;
      });
      beam.style.rotate = `${tilt(last).toFixed(3)}deg`;
      if (kg.current) {
        const v = (smooth(work[3]!, 0.35, 0.9) * 486).toFixed(1).padStart(5, "0");
        kg.current.querySelectorAll("[data-slots] > span > span").forEach((el, i) => { if (el.textContent !== v[i]) el.textContent = v[i] ?? ""; });
      }
      const now = Math.round(x);
      if (now !== shown) setCurrent((shown = now));
    };

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default: gsap }, { ScrollTrigger }]) => {
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      const ctx = gsap.context(() => {
        const ride = gsap.to(state, { p: 1, ease: "none", onUpdate: draw, scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.45 } });
        // Arriving part-way down: start from where the page already is.
        ride.scrollTrigger!.refresh();
        state.p = ride.scrollTrigger!.progress;
      }, section);
      section.dataset.live = "";
      draw();
      stop = () => {
        ctx.revert();
        delete section.dataset.live;
        tr.style.transform = "";
        section.style.backgroundColor = beam.style.rotate = "";
        els.forEach((el, i) => { el.style.removeProperty("--q"); lines[i]!.style.clipPath = ""; });
      };
    });
    return () => { gone = true; stop(); };
  }, [reduced, near, root, w, h, ground]);

  const go = (i: number, smoothly = true) => {
    const s = root.current;
    if (!s) return;
    if (reduced) return s.querySelectorAll(".jr-stage")[i]?.scrollIntoView();
    const top = s.getBoundingClientRect().top + window.scrollY + restingPoint(i) * (s.offsetHeight - window.innerHeight);
    window.scrollTo({ top, behavior: smoothly ? "smooth" : "instant" });
  };

  return (
    <section ref={root} aria-labelledby="journey" className="journey" id="journey-section">
      <div className="journey-pin">
        <h2 id="journey" className="sr-only">The journey of one grain, from soil to sack</h2>
        <a href="#find" className="jr-skip btn btn-plain">Skip to products</a>
        <div ref={track} className="journey-track">
          {stages.map((s, i) => (
            <div key={s.id} className={`jr-stage jr-${s.id}`} style={{ "--ground": `${((ground / h) * 100).toFixed(2)}%` } as React.CSSProperties} onFocus={(e) => { if (e.target.matches(":focus-visible")) go(i, false); }}>
              {(i === 2 || i === 3 ? [Scenery, Ground] : [Ground, Scenery]).map((Part, k) => (
                <svg key={k} className={`jr-scene ${Part === Scenery ? "jr-moving" : ""}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
                  <Part stage={i} w={w} h={h} ground={ground} near={near} />
                </svg>
              ))}
              {i < 5 && <svg className="jr-scene jr-live" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d={linePath(i, w, h, ground)} className="jr-line" /></svg>}
              <div className="jr-words">
                <h3 className="jr-verb">{s.verb}</h3>
                <p className="jr-text">{s.text}</p>
              </div>
              {i === 5 ? (
                <div className="jr-beam" style={{ transformOrigin: `50% ${((ground / h) * 100).toFixed(2)}%` }}>
                  <svg className="jr-scene" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
                    <rect x={w * 0.03} y={ground} width={w * 0.94} height={Math.max(9, h * 0.016)} rx="4" fill="#13211f" />
                    <Sack x={w * SACK_AT} y={ground} s={(h * 0.3) / 283 * (w < 1024 ? 0.72 : 1)} />
                  </svg>
                  <svg className="jr-scene jr-live" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d={`M${w * 0.03} ${ground}H${w * 0.97}`} className="jr-line" /></svg>
                  <div className="jr-items">{s.items.map((it) => <Standing key={it.product.slug} item={it} />)}</div>
                </div>
              ) : (
                <div className="jr-items">{s.items.map((it) => <Standing key={it.product.slug} item={it} />)}</div>
              )}
              {i === 3 && (
                <>
                  <svg className="jr-bag" viewBox="-110 -330 220 340" aria-hidden="true"><path d="M0-326L-70-262M0-326L70-262" stroke="#13211f" strokeWidth="5" /><Sack x={0} y={0} s={0.98} /></svg>
                  <p className="jr-kg"><span className="sr-only">Demonstration reading: 486.0 kilograms</span><span aria-hidden="true"><span className="block text-[0.8rem] font-normal">Demo reading</span><span ref={kg}><span data-slots><Slots text="486.0" /></span> kg</span></span></p>
                </>
              )}
            </div>
          ))}
        </div>
        <div ref={grain} className="jr-grain" aria-hidden="true">
          <svg viewBox="-280 -280 560 560"><path d={GRAIN} fill="var(--color-marigold)" /><path d={GRAIN_CREASE} fill="none" stroke="#a86f00" strokeWidth="24" strokeLinecap="round" /><path d="M-190-70C-120-140 20-160 120-120" fill="none" stroke="#ffdc8a" strokeWidth="26" strokeLinecap="round" /></svg>
        </div>
        <ol className="jr-nav" aria-label="Stages">
          {stages.map((s, i) => (
            <li key={s.id}><button type="button" aria-current={i === current ? "step" : undefined} onClick={() => go(i)}><span>{s.verb}</span></button></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
