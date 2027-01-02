import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from "react";
import { Link } from "react-router";
import { ArrowIcon, DownIcon, PauseIcon, PlayIcon } from "~/components/icons";
import { Photo, type PhotoName } from "~/components/Photo";
import { Picture } from "~/components/ProductImage";
import { brand } from "~/config/brand";

/** A place with a product standing in it. by: its height, foot: where it touches the ground, side: it stands to the right. */
type Scene = { word: string; name: string; does: string; to: string; photo: PhotoName; tall?: PhotoName; at?: string; image: string; hang?: boolean; side?: boolean; by?: string; foot?: [x: string, wide: string]; /** The same on a phone, where a product may take the whole width. */ phone?: { by: string; foot?: [x: string, wide: string] } };
const scenes: Scene[] = [
  { word: "Belt", name: "Belt Weigher", does: "Weighs while the belt runs", to: "/products/belt-weighers", image: "belt-weighers", photo: "silos", at: "object-[80%_100%]", by: "64%", foot: ["50%", "92%"] },
  { word: "Robots", name: "Humanoid Robot", does: "Learners program it to move", to: "/products/humanoid-robot", image: "humanoid-robot", photo: "lab-soft", by: "96%", foot: ["50%", "52%"], phone: { by: "78%", foot: ["50%", "52%"] } },
  { word: "Irrigation", name: "Pulse Solenoid Valve", does: "One pulse, then no power", to: "/products/solenoid-valve", image: "solenoid-valve-close", photo: "irrigator-wheels", at: "object-[81%_69%]", by: "54%", foot: ["76%", "46%"], side: true, phone: { by: "82%", foot: ["64%", "70%"] } },
  { word: "Hook", name: "Crane Scale", does: "Reads the load as it hangs", to: "/products/crane-scales", image: "crane-scales", photo: "conveyor", at: "object-[50%_12%]", hang: true },
  { word: "Power", name: "Thyristor Switch", does: "Switches capacitors in silence", to: "/products/tsc-26y-thyristor-switch", image: "tsc-26y", photo: "panels-soft", by: "78%", foot: ["50%", "66%"], phone: { by: "72%", foot: ["50%", "60%"] } },
  { word: "Soil", name: "4G Soil Sensor", does: "Five soil readings on your phone", to: "/products/4g-soil-sensor", image: "4g-soil-sensor-close", by: "76%", foot: ["50%", "88%"], photo: "paddock", tall: "paddock-tall", at: "object-[50%_75%]" },
  { word: "Pack", name: "Online Checkweigher", does: "Checks every pack in motion", to: "/products/online-checkweighers", image: "online-checkweighers", photo: "sorting", at: "object-[50%_88%]", by: "88%", foot: ["50%", "74%"], phone: { by: "103%", foot: ["50%", "78%"] } },
];

/**
 * Real places, each with a product that is used there. Every four seconds one slanted edge sweeps across and uncovers
 * the next place. The pictures never move or zoom, only the edge does, and then the product rises into its place.
 * Previous sweeps the other way. Only transforms and opacity are animated, so it stays smooth.
 */
export function Hero() {
  const [[on, was, by], go] = useState([0, -1, 1]);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [rest, setRest] = useState(false); // the page is ready, so the places next to this one may be fetched
  const [got, setGot] = useState<number[]>([0]); // the places fetched so far: this one and its neighbours, never all seven at once
  useEffect(() => {
    let id = 0;
    const later = () => { id = window.setTimeout(() => setRest(true), 700); };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => { clearTimeout(id); window.removeEventListener("load", later); };
  }, []);
  useEffect(() => {
    if (rest) setGot((g) => [...new Set([...g, on, (on + 1) % scenes.length, (on - 1 + scenes.length) % scenes.length])]);
  }, [rest, on]);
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
  const step = (d: number) => { setRest(true); go(([now]) => [(now! + d + scenes.length) % scenes.length, now!, d]); };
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
  const moving = was >= 0; // nothing slides on the first view
  const state = (i: number) => (i === on ? "is-on" : i === was ? "was" : i === (on + 1) % scenes.length ? "soon" : "");
  return (
    <section ref={hero} aria-label={brand.name} className={`hero bleed ${playing ? "" : "is-paused"} ${by < 0 ? "is-back" : ""}`}>
      <div className={`places ${moving ? "is-moving" : ""}`}>
        {scenes.map((s, i) => got.includes(i) && (
          <div key={s.word} className={`place ${state(i)}`}>
            <div className="sweep"><div className="still">
              <Photo name={s.photo} tall={s.tall} alt="" priority={i === 0} sync className={s.at} />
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
          {scenes.map((s, i) => {
            if (!got.includes(i)) return null;
            const picture = <Picture name={s.image} alt="" priority={i === 0} sizes="(min-width: 64rem) 44vw, 92vw" className="figure-img" />;
            return <div key={s.word} className={`figure ${s.hang ? "hangs" : s.side ? "aside" : ""} ${state(i)}`} inert={i !== on} style={{ "--by": s.by, "--fx": s.foot?.[0], "--fw": s.foot?.[1], "--pby": s.phone?.by, "--pfx": s.phone?.foot?.[0], "--pfw": s.phone?.foot?.[1] } as CSSProperties}>
              <Link to={s.to} className="figure-link">
                <span className="figure-in">
                  {s.hang
                    ? <span className="pendulum"><span className="cable" />{picture}</span>
                    : <>{s.foot && <span className="foot"><span className="foot-in" /></span>}{picture}</>}
                </span>
                <span className="plate"><span>{s.name}<small>{s.does}</small></span><ArrowIcon /></span>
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
      <p className="sr-only" aria-live={playing ? "off" : "polite"}>{moving ? scenes[on]!.name : ""}</p>
    </section>
  );
}
