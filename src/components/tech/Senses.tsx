import { useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { ArrowIcon, DownIcon } from "~/components/icons";
import { Picture } from "~/components/ProductImage";
import { pick } from "~/data";

const senses = [
  { name: "Soil moisture", how: "How well the soil around the probe holds an electric charge. Wet soil holds more.", read: "A percentage of water", unit: "%", slug: "multi-depth-soil-sensor" },
  { name: "Soil tension", how: "How hard the soil holds on to its water, which is how hard roots must pull.", read: "Kilopascals", unit: "kPa", slug: "soil-water-potential-sensor" },
  { name: "Rain and wind", how: "A tipping bucket and a spinning cup, each counted turn by turn.", read: "Millimetres, and metres a second", unit: "mm", slug: "weather-station" },
  { name: "Salt in water", how: "How easily the water carries a current. More salt, more current.", read: "Electrical conductivity", unit: "EC", slug: "water-testing-device" },
  { name: "Weight", how: "How far a metal body bends. Too little to see, enough to measure.", read: "Grams, kilograms or tonnes", unit: "kg", slug: "single-point-load-cell" },
];

/** Five things our sensors feel. Open one and the sensor that feels it takes the stand, under the unit it reads in. */
export function Senses() {
  const [on, setOn] = useState(0);
  return (
    <section aria-labelledby="sense" className="wrap band">
      <h2 id="sense" className="title">What our sensors pick up</h2>
      <div className="mt-8 grid gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="sense-stage">
          {senses.map((s, i) => {
            const p = pick(s.slug)[0]!;
            return (
              <div key={s.slug} className={`sense-view studio ${p.range === "weighing" ? "studio-clay" : ""} ${i === on ? "is-on" : ""}`} inert={i !== on}>
                <span className="sense-unit" aria-hidden="true">{s.unit}</span>
                <Picture name={p.image!} alt={p.name} sizes="(min-width: 64rem) 34rem, 90vw" className="sense-pic" />
                <Link to={`/products/${p.slug}`} className="sense-plate">{p.name} <ArrowIcon /></Link>
              </div>
            );
          })}
        </div>
        <ul className="sense-list">
          {senses.map((s, i) => (
            <li key={s.slug} className={i === on ? "is-on" : ""}>
              <h3><button type="button" aria-expanded={i === on} aria-controls={`sense-${i}`} onClick={() => setOn(i)}>{s.name}<DownIcon /></button></h3>
              <div id={`sense-${i}`} className="sense-more" style={{ "--i": i } as CSSProperties} inert={i !== on}><div>
                <p>{s.how}</p><p className="mt-1.5 pb-5 font-semibold"><span className="font-normal text-quiet">You read: </span>{s.read}</p>
              </div></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
