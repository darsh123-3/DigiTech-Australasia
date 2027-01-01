import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { Photo, type PhotoName } from "~/components/Photo";
import { products } from "~/data";
import { categories } from "~/data/categories";

type Props = { to: string; range: "agriculture" | "weighing"; title: string; text: string; photo: PhotoName; at?: string; types: string[] };
const Half = ({ to, range, title, text, photo, at = "", types }: Props) => (
  <section aria-label={title} className={`half half-${range}`}>
    <div className="half-photo"><Photo name={photo} alt="" sizes="(min-width: 64rem) 54vw, 100vw" className={`h-full w-full ${at}`} /></div>
    <div className="half-text">
      <span aria-hidden="true" className="key key-hot half-go"><ArrowIcon width={26} height={26} /></span>
      <h2 className="display"><Link to={to} className="half-link">{title}</Link></h2>
      <p className="lead max-w-[27em]">{text}</p>
      <ul className="half-list">
        {types.map((id) => {
          const c = categories.find((x) => x.id === id)!;
          return <li key={id}><Link to={`/products?category=${id}`}><span>{c.name}</span> <b>{products.filter((p) => p.category === id).length}</b></Link></li>;
        })}
      </ul>
    </div>
  </section>
);

/** The two halves of the business, cut from one panel on a slant: a clear picture each, then what is inside. */
export function Ranges() {
  return (
    <div className="halves bleed">
      <Half to="/solutions/agriculture" range="agriculture" title="Connected farming" text="Sensors that read the soil, the water, the weather and the herd, day and night." photo="sprinkler" at="object-[40%_52%]" types={["soil", "irrigation", "climate", "crop-livestock"]} />
      <Half to="/solutions/weighing" range="weighing" title="Intelligent weighing" text="Digital weight from the floor, the hook, the belt, the tank and the pack, without slowing the work." photo="conveyor" at="object-[60%_74%]" types={["scales", "systems", "load-cells", "controllers"]} />
    </div>
  );
}
