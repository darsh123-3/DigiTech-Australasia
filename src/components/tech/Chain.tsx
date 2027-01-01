import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { Picture } from "~/components/ProductImage";

const steps = [
  { verb: "Sense", name: "S-Type Load Cell", slug: "s-type-load-cell", image: "s-type-load-cell" },
  { verb: "Send", name: "Signal Amplifier", slug: "wt-lc-load-cell-analog-signal-amplifier", image: "wt-lc-load-cell-analog-signal-amplifier" },
  { verb: "See", name: "Smart Indicator", slug: "wt-ew20-indicator", image: "wt-ew20-indicator" },
];

/** Page opening: three real products in the order a reading passes through them. The signal runs along the line a few times, then rests. */
export function Chain() {
  return (
    <div className="bleed grid gap-[clamp(0.5rem,0.8vw,0.8rem)] lg:min-h-[clamp(25rem,100svh-9rem,40rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="field-navy flex flex-col justify-between gap-8 rounded-panel p-[clamp(1.25rem,3vw,3rem)]">
        <h1 className="display">From the real world to your screen</h1>
        <p className="lead">A wet root zone and a full silo look nothing alike. The technology follows one path for both: something physical changes, a sensor turns it into a signal, and a link carries the data to you.</p>
      </div>
      <ol className="chain studio studio-clay rounded-panel">
        {steps.map((s, i) => (
          <li key={s.slug}>
            <Link to={`/products/${s.slug}`} className="chain-link">
              <span className="chain-pic"><Picture name={s.image} alt="" priority={i === 0} sizes="(min-width: 64rem) 16rem, 30vw" /></span>
              <span className="chain-dot" aria-hidden="true" />
              <b>{s.verb}</b>
              <span className="chain-name">{s.name} <ArrowIcon width={18} height={18} /></span>
            </Link>
          </li>
        ))}
        <li aria-hidden="true" className="chain-line"><i /></li>
      </ol>
    </div>
  );
}
