import type { ReactNode } from "react";
import { Link } from "react-router";
import { pick, products } from "~/data";
import { categories, categoryName, controllerKinds, kindOf, mainCategories, ranges, subCategories, type Listed } from "~/data/categories";
import { ArrowIcon } from "./icons";
import { ProductShot, studioFor } from "./ProductCard";

export type MenuOf = "products" | "education" | Listed;
const title: Record<MenuOf, string> = { products: "All our products", agriculture: "Agriculture by type", weighing: "Weighing by type", education: "Education by category", embedded: "Embedded by lab", power: "Power by type" };
/** The product that stands for each range in the Products menu. */
const faces = { agriculture: "weather-station", weighing: "industrial-bench-scales", education: "humanoid-robot", embedded: "arduino-iot-trainer", power: "tsc-26y-thyristor-switch" } as const;

type Line = readonly [name: string, to: string];
const Column = ({ name, to, face, lines, children }: { name: string; to: string; face: string; lines?: Line[]; children?: ReactNode }) => (
  <div>
    <Link to={to} className="menu-main">
      {pick(face).map((p) => <span key={p.slug} className={`${studioFor(p)} menu-pic`}><ProductShot product={p} sizes="15rem" pad="p-[5%]" /></span>)}
      <span>{name}</span>{children}
    </Link>
    {lines && <ul>{lines.map(([line, at]) => <li key={at}><Link to={at} className="menu-sub">{line}</Link></li>)}</ul>}
  </div>
);

const typeTo = (id: string) => `/products?category=${id}`;
const types = (list: { id: string }[]) => list.map((s): Line => [categoryName(s.id), typeTo(s.id)]);

/** The heading above already says what these are, so the words it repeats are left out. */
const brief = (name: string) => name.replace(/ (Load Cell|Weighing System|controllers)$/, "").replace(/^Weighing (?=indicators)/, "").replace(/^Industrial | Weighing(?= Scale$)/g, "").replace(/^./, (c) => c.toUpperCase());

/** What is listed under a type: its products, or the kinds of controller, because there are so many of those. A long list ends in a link to all of it. */
function under(category: string): Line[] {
  const all = products.filter((p) => p.category === category), rest: Line = [`All ${all.length}`, typeTo(category)];
  if (category === "controllers") return controllerKinds.filter((k) => all.some((p) => kindOf(p)?.id === k.id)).map((k): Line => [k.id === "weighing" ? k.name : brief(k.name), `${typeTo(category)}&kind=${k.id}`]);
  const lines = all.map((p): Line => [p.range === "power" ? p.model ?? p.name : p.range === "weighing" ? brief(p.name) : p.name, `/products/${p.slug}`]);
  return lines.length > 7 ? [...lines.slice(0, 6), rest] : lines;
}

function columns(of: MenuOf) {
  if (of === "products") {
    const lists: Record<keyof typeof faces, Line[]> = {
      agriculture: types(categories.filter((c) => c.range === "agriculture" || c.range === "laboratory")), weighing: types(subCategories.weighing),
      education: mainCategories.map((m) => [m.name, `/products?range=education&group=${m.id}`]), embedded: types(subCategories.embedded), power: types(subCategories.power),
    };
    return (Object.keys(faces) as (keyof typeof faces)[]).map((id) => <Column key={id} name={ranges.find((r) => r.id === id)!.name} to={`/products?range=${id}`} face={faces[id]} lines={lists[id]} />);
  }
  if (of === "education") return mainCategories.map((m) => <Column key={m.id} name={m.name} to={`/products?range=education&group=${m.id}`} face={m.face} lines={types(m.subs)} />);
  if (of === "embedded") return subCategories.embedded.map((s) => <Column key={s.id} name={categoryName(s.id)} to={typeTo(s.id)} face={s.face}><small>{s.about}</small></Column>);
  return subCategories[of].map((s) => <Column key={s.id} name={categoryName(s.id)} to={typeTo(s.id)} face={s.face} lines={under(s.id)} />);
}

/** Opens under the header: a picture and a name for each type, with what belongs to it underneath. Made only when it opens. */
export default function RangeMenu({ id, of, close }: { id: string; of: MenuOf; close: () => void }) {
  const made = columns(of);
  return (
    <div id={id} className="menu" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}>
      <div className="menu-top">
        <p className="subtitle">{title[of]}</p>
        {of === "products" ? <Link to="/products" className="more">See all {products.length} <ArrowIcon /></Link> : <Link to={`/products?range=${of}`} className="more">All {of} products <ArrowIcon /></Link>}
      </div>
      <div className={`menu-cols ${made.length > 5 ? "is-many" : ""}`} style={{ gridTemplateColumns: `repeat(${made.length}, minmax(0, 1fr))` }}>{made}</div>
    </div>
  );
}
