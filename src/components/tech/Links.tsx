import { useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { ProductShot, studioFor } from "~/components/ProductCard";
import { pick } from "~/data";
import { techSlugs, type TechId } from "~/data/tech";

/** reach: how many of the steps below it covers. It is an order, not a distance: no figures are claimed. */
const reach = ["In your hand", "Across the plant", "Across the property", "Anywhere with coverage"];
const links: { name: string; air: boolean; reach: number; what: string; good: string; slugs: string[]; tech: TechId }[] = [
  { name: "4G", air: true, reach: 4, what: "The mobile phone network.", good: "Remote sites with coverage and no other connection.", slugs: ["4g-soil-sensor", "4g-valve-controller"], tech: "4g" },
  { name: "LoRa", air: true, reach: 3, what: "A long-range, low-power radio for small messages.", good: "Many small sensors spread across a property.", slugs: ["soil-water-potential-sensor"], tech: "wireless" },
  { name: "Bluetooth", air: true, reach: 1, what: "Short-range radio to the phone in your hand.", good: "Readings you take while standing there.", slugs: ["cow-health-ear-tag", "weighing-scale-printer"], tech: "bluetooth" },
  { name: "RS485", air: false, reach: 2, what: "Two wires and Modbus, a shared language that most plant equipment speaks.", good: "Long cable runs and PLCs.", slugs: ["wt-k3s", "metal-waterproof-probe"], tech: "serial" },
  { name: "4–20 mA", air: false, reach: 2, what: "The weight sent as a current. If the wire breaks, it reads zero and you know.", good: "Older control rooms and simple loops.", slugs: ["wt-lc-load-cell-analog-signal-amplifier", "wt-gm02-weighing-indicator"], tech: "analog" },
  { name: "Ethernet", air: false, reach: 2, what: "Your ordinary wired network.", good: "Scales that share a product list and send reports.", slugs: ["wt-ew20-indicator", "online-checkweighers"], tech: "network" },
];

/** Six ways a reading travels. Pick one: how far it goes, what it suits, and the products that use it. */
export function Links() {
  const [on, setOn] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const key = (e: KeyboardEvent) => {
    const to = { ArrowRight: on + 1, ArrowLeft: on - 1, Home: 0, End: links.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = (to + links.length) % links.length;
    setOn(i);
    tabs.current[i]?.focus();
  };
  return (
    <section aria-labelledby="travel" className="wrap band">
      <h2 id="travel" className="title">How the data reaches you</h2>
      <p className="lead mt-3">A far paddock and a control room need different links. Pick one to see where it fits.</p>
      <div role="tablist" aria-label="Links" className="ways mt-7" onKeyDown={key}>
        {links.map((l, i) => (
          <button key={l.name} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`way-${i}`} aria-selected={i === on} aria-controls={`way-panel-${i}`} tabIndex={i === on ? 0 : -1} onClick={() => setOn(i)}>
            {l.name}<small>{l.air ? "By radio" : "By cable"}</small>
          </button>
        ))}
      </div>
      {links.map((l, i) => {
        const all = techSlugs(l.tech).length;
        return (
          <div key={l.name} role="tabpanel" id={`way-panel-${i}`} aria-labelledby={`way-${i}`} hidden={i !== on} className="way">
            <div className="way-say field-navy">
              <div>
                <h3 className="display">{l.name}</h3>
                <p className="lead mt-4 font-semibold">{l.what}</p>
                <p className="mt-2 text-[#c9d7f5]">Good for: {l.good.charAt(0).toLowerCase() + l.good.slice(1)}</p>
              </div>
              <div>
                <p className="mb-3 font-semibold sm:sr-only">Reach: {reach[l.reach - 1]!.charAt(0).toLowerCase() + reach[l.reach - 1]!.slice(1)}</p>
                <ol className={`way-reach ${l.air ? "" : "by-cable"}`} aria-hidden="true">{reach.map((r, n) => <li key={r} className={n < l.reach ? "is-in" : ""}><span>{r}</span></li>)}</ol>
              </div>
            </div>
            <div className={`way-goods ${l.slugs.length > 1 ? "" : "is-one"}`}>
              {pick(...l.slugs).map((p) => (
                <Link key={p.slug} to={`/products/${p.slug}`} className="way-good">
                  <span className={`tile ${studioFor(p)}`}><ProductShot product={p} sizes="(min-width: 64rem) 20rem, 46vw" /></span>
                  <b>{p.name}</b>
                </Link>
              ))}
              <Link to={`/products?tech=${l.tech}`} className="more way-all">See all {all}<span className="sr-only"> products with {l.name}</span> <ArrowIcon /></Link>
            </div>
          </div>
        );
      })}
      <p className="measure mt-4 text-quiet">We have not yet confirmed which Australian mobile networks our 4G products work on. Ask us before you plan around one.</p>
    </section>
  );
}
