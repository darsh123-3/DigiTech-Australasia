import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { ProductShot } from "~/components/ProductCard";
import { pick, products } from "~/data";

const shelves = [
  { id: "education", tab: "Classroom", more: "education products", items: pick("humanoid-robot", "plc-hmi-training-kit", "cobot-training-cell", "3d-printers", "mobile-robots", "smart-factory-digital-twin", "cnc-simulation-lab") },
  { id: "embedded", tab: "Workbench", more: "embedded products", items: pick("arduino-iot-trainer", "8051-development-board-pro", "stm32f407-cortex-m4-board", "artix-7-fpga-board", "pcb-milling-machine", "tms320c6748-dsp-board", "spartan-7-fpga-board") },
  { id: "power", tab: "Switchboard", more: "power products", items: pick("spf-21yp-power-factor-controller", "tsc-26y-thyristor-switch", "detuned-reactor", "tsc-i-thyristor-switch", "stc-15-solid-state-contactor", "4g-data-modem") },
  { id: "agriculture", tab: "Farm", more: "farm products", items: pick("weather-station", "4g-soil-sensor", "multi-depth-soil-sensor", "cow-health-ear-tag", "solenoid-valve", "greenhouse-climate-monitor", "water-testing-device") },
  { id: "weighing", tab: "Plant", more: "weighing products", items: pick("crane-scales", "belt-weighers", "online-checkweighers", "industrial-pallet-weighing-scales", "s-type-load-cell", "wt-t7-series-intelligent-indicator", "industrial-platform-scales", "hopper-vessel-weighing-systems") },
] as const;

/** A shelf you can walk along: whole cards, real names, arrows to move. */
export function Shelf() {
  const [on, setOn] = useState(0);
  const [end, setEnd] = useState({ start: true, stop: false });
  const row = useRef<HTMLUListElement>(null);
  const read = () => {
    const r = row.current;
    if (!r) return;
    const start = r.scrollLeft < 8, stop = r.scrollLeft > r.scrollWidth - r.clientWidth - 8;
    setEnd((e) => (e.start === start && e.stop === stop ? e : { start, stop }));
  };
  useEffect(() => { row.current?.scrollTo({ left: 0, behavior: "instant" }); read(); }, [on]);
  const move = (by: number) => {
    const r = row.current!;
    const card = (r.children[1] as HTMLElement).offsetLeft - (r.children[0] as HTMLElement).offsetLeft;
    const n = Math.max(1, Math.floor(r.clientWidth / card));
    r.scrollBy({ left: by * n * card, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const s = shelves[on]!, n = products.filter((p) => p.range === s.id).length;
  return (
    <section aria-labelledby="all" className="sheet-part">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 id="all" className="title max-w-[16ch]">Smart technology, ready for work.</h2>
        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Choose a range" className="groove shelf-tabs flex rounded-full p-1.5">
            {shelves.map((x, i) => <button key={x.id} type="button" aria-pressed={i === on} onClick={() => setOn(i)} className="groove-item">{x.tab}</button>)}
          </div>
          <div className="flex gap-2 max-sm:hidden">
            <button type="button" className="key" aria-label="Back along the shelf" disabled={end.start} onClick={() => move(-1)}><ArrowIcon className="rotate-180" /></button>
            <button type="button" className="key" aria-label="Forward along the shelf" disabled={end.stop} onClick={() => move(1)}><ArrowIcon /></button>
          </div>
        </div>
      </div>
      <ul ref={row} key={s.id} onScroll={read} className="shelf mt-7">
        {s.items.map((p) => (
          <li key={p.slug}>
            <Link to={`/products/${p.slug}`} className="lift flex h-full flex-col rounded-tile bg-panel p-2 text-ink">
              <span className="studio block aspect-[5/3.7] rounded-[0.8rem]"><ProductShot product={p} sizes="(min-width: 64rem) 23vw, (min-width: 40rem) 44vw, 78vw" /></span>
              <span className="flex flex-1 items-end justify-between gap-3 p-2.5 pt-3">
                <span className="self-start leading-tight font-semibold">{p.name}</span>
                <span className="tile-arrow shrink-0 !bg-panel-2"><ArrowIcon /></span>
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link to={`/products?range=${s.id}`} className="field-navy lift flex h-full flex-col justify-between gap-8 rounded-tile p-5">
            <span className="title">All {n} {s.more}</span><span className="tile-arrow !h-14 !w-14 !bg-white !text-[#081330]"><ArrowIcon width={24} height={24} /></span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
