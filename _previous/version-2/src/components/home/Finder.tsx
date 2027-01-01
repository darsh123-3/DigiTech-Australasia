import { useState } from "react";
import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { imageInfo, panelStyle, Picture } from "~/components/ProductImage";
import { products, type Measure } from "~/data";

type Item = { id: Measure; name: string; long: string; image: string; n: number };
const item = (id: Measure, name: string, long: string, image: string): Item => ({ id, name, long, image, n: products.filter((p) => p.measures.includes(id)).length });
const farm = [item("soil", "Soil", "Soil", "4g-soil-sensor"), item("water", "Water", "Water", "irrigation-controller"), item("weather", "Weather", "Weather", "weather-station"), item("animals", "Animals", "Animals", "cow-health-ear-tag"), item("gas", "Gas", "Gas", "gas-sensor")];
const plant = [item("floor", "Floor", "Weight on a floor", "industrial-platform-scales"), item("belt", "Belt", "Weight on a belt", "conveyor-weighing-systems"), item("tank", "Tank", "Weight in a tank", "hopper-vessel-weighing-systems"), item("pack", "Pack", "Weight in a pack", "intelligent-weighing-labelling-solutions-tsi-pro-series"), item("hook", "Hook", "Weight on a hook", "crane-scales")];
const all = [...farm, ...plant];

/** Ten enormous words. Point at one and its product appears; press and you are looking at the range. */
export function Finder() {
  const [on, setOn] = useState<Measure>("soil");
  const now = all.find((x) => x.id === on)!;
  const list = (title: string, items: Item[]) => (
    <div>
      <h3 className="mb-2 text-[1.05rem] font-medium tracking-normal text-marigold">{title}</h3>
      <ul>{items.map((x) => (
        <li key={x.id}>
          <Link to={`/products?measures=${x.id}`} onPointerEnter={() => setOn(x.id)} onFocus={() => setOn(x.id)} className={`find-word ${on === x.id ? "is-on" : ""}`}>
            <span aria-hidden="true">{x.name}</span><span className="sr-only">{x.long}, {x.n} {x.n === 1 ? "product" : "products"}</span>
          </Link>
        </li>
      ))}</ul>
    </div>
  );
  return (
    <section id="find" aria-labelledby="find-h" className="on-dusk scroll-mt-16 bg-night text-white">
      <div className="wrap py-14 lg:py-16">
        <h2 id="find-h" className="title">What do you want to measure?</h2>
        <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-stretch">
          <div className="grid grid-cols-2 gap-x-6">{list("On the farm", farm)}{list("In the plant", plant)}</div>
          <Link to={`/products?measures=${on}`} tabIndex={-1} aria-hidden="true" className="find-stage group max-lg:order-first">
            {all.map((x) => (
              <span key={x.id} className={`find-photo ${on === x.id ? "is-on" : ""}`} style={panelStyle(x.image)}>
                <Picture name={x.image} alt="" sizes="(min-width: 64rem) 42vw, 92vw" className={`h-full w-full ${farm.includes(x) && imageInfo(x.image)?.edge ? "object-cover" : "object-contain p-[7%]"}`} />
              </span>
            ))}
            <span className="absolute right-0 bottom-0 flex items-center gap-2 rounded-tl-plate bg-marigold px-5 py-3 font-semibold text-ink">See {now.n} {now.n === 1 ? "product" : "products"} <ArrowIcon /></span>
          </Link>
        </div>
      </div>
    </section>
  );
}
