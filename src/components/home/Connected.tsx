import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { Picture } from "~/components/ProductImage";
import { products } from "~/data";
import { techSlugs, type TechId } from "~/data/tech";

/**
 * slug: the device on the stand. wide: its width, as a share of the stand.
 * full, left, foot: the clear space around it in its picture, as shares of its own width, so it stands exactly on the top.
 */
type Stand = { id: TechId | "scales" | "robots" | "power"; /** Where its link goes, when it is not a technology. */ see?: [name: string, category: string]; word: string; name: string; text: string; slug: string; /** Its picture, when that has another name. */ image?: string; wide: number; full: number; left: number; foot: number; rest: number };
const stands: Stand[] = [
  { id: "4g", word: "4G", name: "4G Soil Sensor", text: "Soil, valves and greenhouse air, reported to your phone over the mobile network. Ask us which Australian networks suit before you plan around one.", slug: "4g-soil-sensor", wide: 0.98, full: 1.012, left: 0.006, foot: 0.006, rest: 1.4 },
  { id: "solar", word: "Solar", name: "Weather Station", text: "Stations, probes and valve controllers that make their own power, far from the nearest plug.", slug: "weather-station", wide: 0.58, full: 1.115, left: 0.03, foot: 0, rest: 1.9 },
  { id: "robots", see: ["Robots", "ed-robotics"], word: "Robotics", name: "Humanoid Robot", text: "Learners write the program and the robot carries it out. The range runs from training cells and mobile robots to grippers and software.", slug: "humanoid-robot", image: "humanoid-robot", wide: 0.8, full: 1.301, left: 0.151, foot: 0, rest: 1.5 },
  { id: "scales", see: ["Digital scales", "scales"], word: "Digital scale", name: "Industrial Bench Scale", text: "A 24-bit processor turns the load into a clear number on a bright LED display. The range also weighs on the floor, the hook and the pallet jack.", slug: "industrial-bench-scales", wide: 0.84, full: 1.019, left: 0.013, foot: 0.022, rest: 1.2 },
  { id: "power", see: ["Thyristor switches", "pw-switches"], word: "Power", name: "Thyristor Switch", text: "Switches capacitor banks without a click or a spark, so the power factor stays on target.", slug: "tsc-26y-thyristor-switch", image: "tsc-26y", wide: 0.78, full: 1.039, left: 0.012, foot: 0.014, rest: 1.8 },
  { id: "network", word: "Network", name: "Online Checkweigher", text: "Scales and controllers that pass their data to your own system. On some models the port is an option.", slug: "online-checkweighers", wide: 0.86, full: 1.249, left: 0.13, foot: 0.056, rest: 1.6 },
];
const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
const moved = (e: PointerEvent) => e.pointerType === "mouse" && (e.movementX !== 0 || e.movementY !== 0);

/** A showroom: six real devices on round stands, from all four sides of the business. Point at one and its stand comes up and turns orange. */
export function Connected() {
  const [on, setOn] = useState(0);
  const [seen, setSeen] = useState(false);
  const room = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { setSeen(true); o.disconnect(); } });
    o.observe(room.current!);
    return () => o.disconnect();
  }, []);
  const t = stands[on]!;
  const [n, to] = t.see ? [products.filter((p) => p.category === t.see![1]).length, `/products?category=${t.see[1]}`] : [techSlugs(t.id as TechId).length, `/products?tech=${t.id}`];
  return (
    <section aria-labelledby="showroom" className="showroom">
      <div className="wrap showroom-words">
        <h2 id="showroom" className="title">Meet the technology, up close</h2>
        <div className="hidden lg:block">
          <p key={t.id} className="showroom-text">{t.text}</p>
          <Link to={to} className="more">See all {n}: {t.see?.[0] ?? t.word} <ArrowIcon /></Link>
        </div>
        <div className="lg:hidden">
          <p>Six devices, each with the technology that makes it work. Tap one to open it.</p>
          <Link to="/products" className="more">See all {products.length} products <ArrowIcon /></Link>
        </div>
      </div>
      <ul ref={room} className={`stands wrap ${seen ? "is-seen" : ""}`}>
        {stands.map((s, i) => (
          <li key={s.id}>
            <Link to={`/products/${s.slug}`} className={`stand ${i === on ? "is-on" : ""}`} style={{ "--i": i, "--rest": `${s.rest}rem` } as CSSProperties}
              onPointerMove={(e) => moved(e) && i !== on && setOn(i)} onFocus={(e) => e.target.matches(":focus-visible") && setOn(i)}>
              <span className="stand-shot">
                <span className="stand-device" style={{ width: pct(s.wide) }}>
                  <Picture name={s.image ?? s.slug} alt="" sizes="(min-width: 64rem) 25vw, (min-width: 40rem) 48vw, 74vw" style={{ width: pct(s.full), left: pct(-s.left), marginBottom: pct(-s.foot) }} />
                </span>
              </span>
              <span className="stand-base"><span className="stand-words"><b>{s.word}</b><span className="sr-only">: </span><small>{s.name}</small></span></span>
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="wrap ledge"><span /></div>
    </section>
  );
}
