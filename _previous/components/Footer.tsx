import { Link } from "react-router";
import { brand, location } from "~/config/brand";
import { categories } from "~/data/categories";
import { FooterName } from "~/scenes/FooterName/FooterName";
import { Fact } from "./Placeholder";

const Col = ({ title, items }: { title: string; items: [string, string][] }) => (
  <div>
    <h2 className="text-base font-semibold tracking-normal">{title}</h2>
    <ul className="mt-2">
      {items.map(([name, to]) => (
        <li key={to}><Link to={to} className="inline-flex min-h-9 items-center text-mist/85 underline-offset-4 hover:text-white hover:underline max-lg:min-h-11">{name}</Link></li>
      ))}
    </ul>
  </div>
);

export function Footer() {
  const cats = (r: string) => categories.filter((c) => c.range === r).map((c): [string, string] => [c.name, `/products?category=${c.id}`]);
  return (
    <footer className="on-dusk overflow-clip bg-dusk text-mist">
      <div className="wrap pt-20 pb-10">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.8fr]">
          <address className="not-italic">
            <h2 className="sr-only">Contact</h2>
            <a href={brand.phoneHref} className="flex min-h-11 w-fit items-center text-[clamp(2rem,3.4vw,2.9rem)] leading-tight font-bold underline-offset-8 hover:underline" style={{ fontStretch: "112%" }}>{brand.phone}</a>
            <a href={`mailto:${brand.email}`} className="mt-1 inline-flex min-h-11 items-center break-all text-mist/90 underline underline-offset-4 hover:text-white">{brand.email}</a>
            <p className="mt-1 text-mist/85">{location}</p>
          </address>
          <Col title="Agriculture" items={cats("agriculture")} />
          <Col title="Weighing" items={cats("weighing")} />
          <Col title="Company" items={[["All products", "/products"], ["Technology", "/technology"], ["About", "/about"], ["Contact", "/contact"], ["Privacy", "/privacy"], ["Terms", "/terms"]]} />
        </div>
        <FooterName />
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2 text-[0.9rem] text-mist/80">
          <p>© {__BUILD_YEAR__} {brand.legalName}</p>
          <Fact label="ABN" value={brand.abn} />
          <Fact label="WhatsApp" value={brand.whatsapp} />
        </div>
      </div>
    </footer>
  );
}
