import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { Photo, type PhotoName } from "~/components/Photo";
import { Picture } from "~/components/ProductImage";
import { products, type Measure } from "~/data";

/** to: where a tile goes that is not a kind of reading. */
type Item = { id: Measure | "education" | "power"; to?: string; name: string; long: string; big?: boolean; image?: string; photo?: PhotoName; at?: string };
const items: Item[] = [
  { id: "soil", name: "Soil", long: "Soil", photo: "tractor", at: "object-[50%_70%]", big: true },
  { id: "water", name: "Water", long: "Water", photo: "sprinkler" },
  { id: "weather", name: "Weather", long: "Weather", photo: "irrigator-dusk", at: "object-[30%_40%]" },
  { id: "education", to: "/products?range=education", name: "Training", long: "Training labs", photo: "lab", at: "object-[30%_50%]", big: true },
  { id: "animals", name: "Animals", long: "Animals", photo: "cattle", at: "object-[60%_70%]" },
  { id: "gas", name: "Gas", long: "Gas", photo: "greenhouse", at: "object-[80%_60%]" },
  { id: "power", to: "/products?range=power", name: "Power", long: "Power control", image: "tsc-26y", big: true },
  { id: "floor", name: "Floor", long: "Weight on a floor", image: "industrial-pallet-weighing-scales" },
  { id: "tank", name: "Tank", long: "Weight in a tank", image: "hopper-vessel-weighing-systems" },
  { id: "belt", name: "Belt", long: "Weight on a belt", photo: "conveyor", at: "object-[50%_70%]", big: true },
  { id: "pack", name: "Pack", long: "Weight in a pack", photo: "sorting" },
  { id: "hook", name: "Hook", long: "Weight on a hook", image: "crane-scales" },
];
const count = (id: Item["id"]) => products.filter((p) => p.range === id || (p.measures as string[]).includes(id)).length;

/** Ten things to sense, and the two newer ranges. Press one and you are looking at the products that do it. */
export function Finder() {
  return (
    <section aria-labelledby="find" className="wrap sheet-part">
      <div className="sheet-head">
        <h2 id="find" className="title max-w-[19ch]">What do you want to sense, teach or control?</h2>
        <p>Ten kinds of reading, a full set of training labs and everything for the switchboard. Pick one and see every product for it.</p>
      </div>
      <ul className="ten mt-9">
        {items.map((x) => {
          const n = count(x.id);
          return (
            <li key={x.id} className={x.big ? "big" : ""}>
              <Link to={x.to ?? `/products?measures=${x.id}`} className={`tile lift ${x.photo ? "in-photo" : "in-white"} flex h-full flex-col justify-between p-4 lg:p-5`}>
                <span className="!absolute inset-0">{x.photo ? <Photo name={x.photo} alt="" sizes={x.big ? "(min-width: 64rem) 33vw, 94vw" : "(min-width: 64rem) 17vw, 46vw"} className={`h-full w-full ${x.at ?? ""}`} /> : <Picture name={x.image!} alt="" sizes={x.big ? "(min-width: 64rem) 33vw, 94vw" : "(min-width: 64rem) 17vw, 46vw"} className={`h-full w-full object-contain ${x.big ? "object-right-bottom p-5 pt-14 pl-[38%] lg:p-6 lg:pt-20 lg:pl-[28%]" : "p-5 pt-16"}`} />}</span>
                <span className="flex items-start justify-between gap-2">
                  <span className="ten-word">{x.name}<span className="sr-only">{x.long !== x.name ? `: ${x.long.toLowerCase()}` : ""}, {n} {n === 1 ? "product" : "products"}</span></span>
                  <span className="tile-arrow max-sm:hidden"><ArrowIcon /></span>
                </span>
                {x.big && <span aria-hidden="true" className="w-fit rounded-full bg-panel px-4 text-ink py-1.5 font-semibold">{n} products</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
