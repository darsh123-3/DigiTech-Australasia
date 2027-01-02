import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from "react";
import { Link } from "react-router";
import { ArrowIcon, DownIcon, PauseIcon, PlayIcon } from "~/components/icons";
import { Photo } from "~/components/Photo";
import { Picture } from "~/components/ProductImage";
import { brand } from "~/config/brand";
import { sceneAt, type Scene } from "~/data/hero";

/** The round this visitor had reached, kept in their own browser, so the next visit opens with products they have not seen. */
const KEY = "dt-round";
const reached = () => { try { return Math.max(0, Math.floor(Number(localStorage.getItem(KEY)) || 0)); } catch { return 0; } };
const keep = (round: number) => { try { localStorage.setItem(KEY, String(round)); } catch { /* private window: starts from the first round again */ } };

/**
 * Real places, each with a product that is used there. Every four seconds one slanted edge sweeps across and uncovers
 * the next place, first one from every range, then another from each. The pictures never move or zoom, only the edge does, and then the product rises into its place.
 * Previous sweeps the other way. Only transforms and opacity are animated, so it stays smooth.
 */
export function Hero() {
  const [[on, was, by], go] = useState<[on: number, was: number | null, by: number]>([0, null, 1]);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [rest, setRest] = useState(false); // the page is ready, so the places next to this one may be fetched
  const [from, setFrom] = useState(0);
  useEffect(() => setFrom(reached()), []);
  useEffect(() => { if (on >= 3) keep(from + Math.floor((on + 2) / 5)); }, [on, from]);
  useEffect(() => {
    let id = 0;
    const later = () => { id = window.setTimeout(() => setRest(true), 700); };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => { clearTimeout(id); window.removeEventListener("load", later); };
  }, []);
  // Only this scene, the two beside it and the one just left exist at a time, never all of them.
  const got = [...new Set(rest || on ? [on, was ?? on, on + 1, on - 1] : [on])].sort((a, b) => a - b).map((n): [number, Scene] => [n, sceneAt(n, from)]);
  const hero = useRef<HTMLElement>(null);
  // The product glides left and right with the mouse, and eases back to its place when the mouse leaves.
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const h = hero.current!, box = h.querySelector<HTMLElement>(".figures")!;
    let to = 0, at = 0, id = 0;
    const draw = () => {
      at += (to - at) * 0.09;
      if (Math.abs(to - at) < 0.1) at = to;
      box.style.setProperty("--glide", `${at.toFixed(1)}px`);
      id = at === to ? 0 : requestAnimationFrame(draw);
    };
    const aim = (x: number) => { to = x; id ||= requestAnimationFrame(draw); };
    const move = (e: globalThis.PointerEvent) => { const r = h.getBoundingClientRect(); aim(((e.clientX - r.left) / r.width * 2 - 1) * 42); };
    const away = () => aim(0);
    h.addEventListener("pointermove", move, { passive: true });
    h.addEventListener("pointerleave", away);
    return () => { cancelAnimationFrame(id); h.removeEventListener("pointermove", move); h.removeEventListener("pointerleave", away); };
  }, []);
  const step = (d: number) => { setRest(true); go(([now]) => [now + d, now, d]); };
  // The next scene after four seconds, but only while someone can see it and nobody is pointing at it.
  useEffect(() => {
    if (held || !playing || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (document.hidden || hero.current!.getBoundingClientRect().bottom < 80) return;
      step(1);
    }, 4000);
    return () => clearInterval(id);
  }, [held, playing, on]); // a new scene always gets its full four seconds
  const leave = (e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); };
  const hold = { onPointerMove: (e: PointerEvent) => { if (e.pointerType === "mouse" && (e.movementX || e.movementY)) setHeld(true); }, onPointerLeave: () => setHeld(false), onFocus: (e: FocusEvent<HTMLElement>) => { if (e.target.matches(":focus-visible")) setHeld(true); }, onBlur: leave };
  const moving = was !== null; // nothing slides on the first view
  const state = (i: number) => (i === on ? "is-on" : i === was ? "was" : i === on + 1 ? "soon" : "");
  return (
    <section ref={hero} aria-label={brand.name} className={`hero bleed ${playing ? "" : "is-paused"} ${by < 0 ? "is-back" : ""}`}>
      <div className={`places ${moving ? "is-moving" : ""}`}>
        {got.map(([i, s]) => (
          <div key={i} className={`place ${state(i)}`}>
            <div className="sweep"><div className="still">
              <Photo name={s.place.photo} tall={s.place.tall} alt="" priority={i === 0} sync className={s.place.at} />
            </div></div>
          </div>
        ))}
      </div>
      <div className="hero-shade" />
      <div className="hero-body wrap">
        <div className="hero-words">
          <h1 className="hero-title"><span className="sr-only">{brand.promise}</span><span aria-hidden="true"><i><b>Smart sensing</b></i><i><b>from paddock</b></i><i><b>to pack.</b></i></span></h1>
          <div>
            <p className="lead max-w-[33em] font-medium max-lg:hidden">{brand.name} brings connected technology to the land and the line: sensors for soil, water, weather and livestock, digital weighing for everything you grow and pack, training labs for the people who will run it, and power control to keep it efficient.</p>
            <p className="font-medium lg:hidden">Connected sensors for soil, water, weather and livestock, digital weighing, training labs and power control.</p>
            <Link to="/products" className="btn btn-main mt-4">See products <ArrowIcon /></Link>
          </div>
        </div>
        <div className="figures" {...hold}>
          {got.map(([i, s]) => {
            const [l, t, w, h] = s.box, wide = `calc(min(44vw, 80vh * ${s.shape}, ${s.cap}px) / ${w})`, phone = `calc(min(92vw, 20rem * ${s.shape}, ${s.cap}px) / ${w})`;
            const picture = <Picture name={s.image} alt="" priority={i === 0} sizes={s.hang ? "(min-width: 64rem) 44vw, 92vw" : `(min-width: 64rem) ${wide}, ${phone}`} className={s.hang ? "figure-img" : "fit-img"} />;
            return <div key={i} className={`figure ${s.hang ? "hangs" : s.side ? "aside" : ""} ${state(i)}`} inert={i !== on}>
              <Link to={`/products/${s.slug}`} className="figure-link">
                <span className="figure-in">
                  {s.hang
                    ? <span className="pendulum"><span className="cable" />{picture}</span>
                    : <span className={`fit ${s.flat ? "is-flat" : ""}`} style={{ "--shape": s.shape, "--cap": `${s.cap}px`, "--tall": s.tall, "--l": l, "--t": t, "--w": w, "--h": h, "--fx": s.foot?.[0], "--fw": s.foot?.[1] } as CSSProperties}>
                        <span className="foot"><span className="foot-in" /></span>{picture}
                      </span>}
                </span>
                <span className="plate"><span>{s.name}<small>{s.range}</small></span><ArrowIcon /></span>
              </Link>
            </div>;
          })}
        </div>
      </div>
      <div role="group" aria-label="Scenes" className="hero-keys">
        <button type="button" onClick={() => step(-1)} aria-label="Previous scene" className="hero-key"><DownIcon className="rotate-90" /></button>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the scenes" : "Play the scenes"} className="hero-key motion-reduce:!hidden">{playing ? <PauseIcon /> : <PlayIcon />}</button>
        <button type="button" onClick={() => step(1)} aria-label="Next scene" className="hero-key"><DownIcon className="-rotate-90" /></button>
      </div>
      <p className="sr-only" aria-live={playing ? "off" : "polite"}>{moving ? `${sceneAt(on, from).range}: ${sceneAt(on, from).name}` : ""}</p>
    </section>
  );
}
