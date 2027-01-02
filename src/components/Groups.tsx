import { Link } from "react-router";
import type { Product } from "~/data";
import { ArrowIcon } from "./icons";
import { ProductCard } from "./ProductCard";

export type Group = { id: string; name: string; ask: string; text: string; links: (readonly [name: string, to: string])[]; items: Product[] };

/** One range, step by step: a question on the left that stays in view, the products that answer it on the right. */
export function Groups({ groups }: { groups: readonly Group[] }) {
  return (
    <>
      {groups.map((g, gi) => (
        <section key={g.id} aria-labelledby={g.id} className={`scroll-mt-24 ${gi % 2 ? "bleed rounded-panel bg-panel-2" : ""}`}><div className="wrap grid gap-x-12 gap-y-8 py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 id={g.id} className="title">{g.ask}</h2>
              <p className="mt-4 text-[1.08rem]">{g.text}</p>
              <ul className="mt-4">{g.links.map(([name, to]) => <li key={to}><Link to={to} className="more">{name} <ArrowIcon /></Link></li>)}</ul>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-9 lg:col-span-8 lg:gap-x-6">
            {g.items.map((p, i) => (
              <li key={p.slug} className={i === 0 && g.items.length % 2 === 1 ? "col-span-2" : ""}>
                <ProductCard product={p} showCategory={false} wide={i === 0 && g.items.length % 2 === 1} sizes={i === 0 && g.items.length % 2 === 1 ? "(min-width: 64rem) 58vw, 92vw" : "(min-width: 64rem) 28vw, 46vw"} />
              </li>
            ))}
          </ul>
        </div></section>
      ))}
    </>
  );
}

export const GroupNav = ({ groups }: { groups: readonly Group[] }) => <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">{groups.map((g) => <a key={g.id} href={`#${g.id}`} className="chip">{g.name}</a>)}</nav>;
