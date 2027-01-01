import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { Photo, type PhotoName } from "~/components/Photo";
import { Picture } from "~/components/ProductImage";
import { products, type Measure } from "~/data";

type Item = { id: Measure; name: string; long: string; big?: boolean; image?: string; photo?: PhotoName; at?: string };
const items: Item[] = [
  { id: "soil", name: "Soil", long: "Soil", photo: "tractor", at: "object-[50%_70%]", big: true },
  { id: "water", name: "Water", long: "Water", photo: "sprinkler" },
  { id: "weather", name: "Weather", long: "Weather", photo: "irrigator-dusk", at: "object-[30%_40%]" },
  { id: "animals", name: "Animals", long: "Animals", photo: "cattle", at: "object-[60%_70%]" },
  { id: "gas", name: "Gas", long: "Gas", photo: "greenhouse", at: "object-[80%_60%]" },
  { id: "floor", name: "Floor", long: "Weight on a floor", image: "industrial-pallet-weighing-scales" },
  { id: "tank", name: "Tank", long: "Weight in a tank", image: "hopper-vessel-weighing-systems" },
  { id: "belt", name: "Belt", long: "Weight on a belt", photo: "conveyor", at: "object-[50%_70%]", big: true },
  { id: "pack", name: "Pack", long: "Weight in a pack", photo: "sorting" },
  { id: "hook", name: "Hook", long: "Weight on a hook", image: "crane-scales" },
];
const count = (id: Measure) => products.filter((p) => p.measures.includes(id)).length;

/** Ten things to sense. Press one and you are looking at the products that do it. */
export function Finder() {
  return (
    <section aria-labelledby="find" className="wrap band">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id="find" className="display max-w-[14ch]">What do you want to sense?</h2>
        <p className="max-w-[26em] text-[1.08rem] text-quiet">Ten kinds of reading, from moisture at the roots to weight on a moving belt. Pick one and see every device that takes it.</p>
      </div>
      <ul className="ten mt-9">
        {items.map((x) => {
          const n = count(x.id);
          return (
            <li key={x.id} className={x.big ? "big" : ""}>
              <Link to={`/products?measures=${x.id}`} className={`tile lift ${x.photo ? "in-photo" : "studio studio-clay"} flex h-full flex-col justify-between p-4 lg:p-5`}>
                <span className="!absolute inset-0">{x.photo ? <Photo name={x.photo} alt="" sizes={x.big ? "(min-width: 64rem) 46vw, 94vw" : "(min-width: 64rem) 23vw, 46vw"} className={`h-full w-full ${x.at ?? ""}`} /> : <Picture name={x.image!} alt="" sizes={x.big ? "(min-width: 64rem) 46vw, 94vw" : "(min-width: 64rem) 23vw, 46vw"} className={`h-full w-full object-contain ${x.big ? "p-[9%] pt-[16%]" : "p-5 pt-16"}`} />}</span>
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
