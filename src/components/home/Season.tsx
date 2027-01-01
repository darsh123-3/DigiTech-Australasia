import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "react-router";
import { ArrowIcon, PauseIcon, PlayIcon } from "~/components/icons";
import { Photo, type PhotoName } from "~/components/Photo";
import { ProductShot, studioFor } from "~/components/ProductCard";
import { pick } from "~/data";

const stages: { verb: string; text: string; photo: PhotoName; at?: string; slugs: string[] }[] = [
  { verb: "Sown", text: "Probes in the root zone read moisture, warmth and nutrients, and send them to your phone.", photo: "irrigator-dusk", at: "object-[42%_70%]", slugs: ["4g-soil-sensor", "multi-depth-soil-sensor"] },
  { verb: "Watered", text: "Open a valve from your phone. The controller runs on the sun, and the valve holds its place using no power.", photo: "sprinkler", at: "object-[45%_50%]", slugs: ["solenoid-valve", "4g-valve-controller"] },
  { verb: "Watched", text: "A solar station logs rain, wind, heat and light, while a solar lamp deals with pests after dark.", photo: "paddock", at: "object-[8%_60%]", slugs: ["weather-station", "insect-trapper"] },
  { verb: "Harvested", text: "Weigh it where it was cut. The weight goes to your phone by Bluetooth, and prints on the spot.", photo: "wheat", slugs: ["weighing-scale-printer", "crane-scales"] },
  { verb: "Weighed", text: "Load cells turn the silo and the belt into digital scales that count every tonne.", photo: "silos", at: "object-[34%_50%]", slugs: ["hopper-vessel-weighing-systems", "belt-weighers"] },
  { verb: "Packed", text: "Every pack is weighed as it moves, checked against its limits and given its label.", photo: "sorting", at: "object-[40%_50%]", slugs: ["online-checkweighers", "intelligent-weighing-labelling-solutions-tsi-pro-series"] },
];
const short: Record<string, string> = { "intelligent-weighing-labelling-solutions-tsi-pro-series": "TSI PRO Labelling", "hopper-vessel-weighing-systems": "Hopper Weighing", "insect-trapper": "Insect Trapper" };

const moved = (e: PointerEvent) => e.pointerType === "mouse" && (e.movementX !== 0 || e.movementY !== 0);

/**
 * One crop, six sheets laid over each other like a hand of cards. A new one slides across every
 * four seconds (the line at the foot of the sheet is the clock, see .sheet-time in app.css).
 * Pointing at a sheet opens it. The clock stops off screen, on the product links, and on Pause.
 * On phones the sheets sit in a row, and a swipe hands control to the visitor.
 */
export function Season() {
  const [on, setOn] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const fan = useRef<HTMLOListElement>(null);
  const wait = useRef({ timer: 0, to: -1 });
  const forget = () => { clearTimeout(wait.current.timer); wait.current.to = -1; };
  const soon = (i: number) => {
    if (wait.current.to === i) return;
    forget();
    wait.current = { to: i, timer: window.setTimeout(() => { setOn(i); wait.current.to = -1; }, 90) };
  };
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: 0.4 });
    o.observe(fan.current!);
    return () => { o.disconnect(); clearTimeout(wait.current.timer); };
  }, []);
  const next = () => {
    const i = (on + 1) % stages.length, f = fan.current!;
    setOn(i);
    if (f.scrollWidth > f.clientWidth && getComputedStyle(f).display === "flex") f.scrollTo({ left: (f.children[i] as HTMLElement).offsetLeft - 16, behavior: "smooth" });
  };
  const swiped = () => {
    const f = fan.current!;
    if (playing || getComputedStyle(f).display !== "flex") return;
    const at = [...f.children].map((c) => Math.abs((c as HTMLElement).offsetLeft - 16 - f.scrollLeft));
    setOn(at.indexOf(Math.min(...at)));
  };
  return (
    <section aria-labelledby="season" className="band">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id="season" className="display">The connected season</h2>
        <div className="flex items-center gap-5"><p className="max-w-[19em] text-[1.08rem] text-quiet">Follow one crop from soil to sack. Every step has a device that reads, acts or weighs.</p><button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the season" : "Play the season"} className="key shrink-0 motion-reduce:!hidden">{playing ? <PauseIcon /> : <PlayIcon />}</button></div>
      </div>
      <div className="wrap mt-6 max-lg:!px-0">
        <ol ref={fan} className={`fan ${playing && seen && !held ? "" : "is-held"}`} onPointerLeave={forget} onTouchStart={() => setPlaying(false)} onScroll={swiped} onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)} onBlur={() => setHeld(false)}>
          {stages.map((s, i) => (
            <li key={s.verb} className={`sheet-card ${i === on ? "is-on" : ""}`} style={{ "--i": i, "--gap": i > on ? 1 : 0 } as CSSProperties} onPointerMove={(e) => moved(e) && (i === on ? forget() : soon(i))}>
              <Photo name={s.photo} alt="" sizes="(min-width: 64rem) 52vw, 84vw" className={`absolute inset-0 h-full w-full ${s.at ?? ""}`} />
              <div className="sheet-shade" />
              <h3><button type="button" aria-current={i === on} onClick={() => setOn(i)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOn(i)} className="sheet-tab"><span>{s.verb}</span></button></h3>
              <div className="sheet-body">
                <p className="display" aria-hidden="true">{s.verb}</p>
                <p className="lead mt-2 max-w-[24em]">{s.text}</p>
                <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2" onPointerMove={(e) => moved(e) && setHeld(true)} onPointerLeave={() => setHeld(false)}>
                  {pick(...s.slugs).map((p) => (
                    <li key={p.slug}><Link to={`/products/${p.slug}`} className="lift flex items-center gap-3 rounded-[1rem] bg-panel p-1.5 pr-3 font-semibold text-ink">
                      <span className={`${studioFor(p)} h-16 w-20 shrink-0 rounded-[0.7rem] max-[23rem]:w-16`}><ProductShot product={p} sizes="6rem" /></span>
                      <span className="min-w-0 flex-1 leading-tight">{short[p.slug] ?? p.name}</span><ArrowIcon className="shrink-0 max-[23rem]:hidden" />
                    </Link></li>
                  ))}
                </ul>
              </div>
              <i className="sheet-time" aria-hidden="true" onAnimationEnd={i === on ? next : undefined} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
