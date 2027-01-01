import { useId, useState } from "react";
import { Link } from "react-router";
import { brand, location, whatsappHref } from "~/config/brand";
import { categories } from "~/data/categories";
import { ArrowIcon, DownIcon, PhoneIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./Logo";

function Col({ title, items }: { title: string; items: [string, string][] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="max-sm:border-b max-sm:border-line">
      <h2 className="text-base font-semibold tracking-normal"><span className="max-sm:hidden">{title}</span><button type="button" className="foot-toggle sm:!hidden" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{title}<DownIcon width={22} height={22} /></button></h2>
      <ul id={id} className={`foot-list sm:mt-2 ${open ? "is-open" : ""}`}>
        {items.map(([name, to]) => (
          <li key={to}><Link to={to} className="inline-flex min-h-9 items-center leading-tight text-quiet underline-offset-4 hover:text-white hover:underline max-lg:min-h-11">{name}</Link></li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const cats = (r: string) => categories.filter((c) => c.range === r).map((c): [string, string] => [c.name, `/products?category=${c.id}`]);
  return (
    <footer className="foot-panel field-night bleed mt-3 mb-[clamp(0.5rem,1vw,1rem)] overflow-hidden rounded-panel dark:ring-1 dark:ring-line">
      {/* The road from the logo, drawn large and quiet behind everything. */}
      <svg viewBox="22 60 298 124" aria-hidden="true" className="foot-road"><defs><linearGradient id="road" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#24397d" stopOpacity="0" /><stop offset="0.55" stopColor="#24397d" stopOpacity="0.55" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0.9" /></linearGradient></defs><path d="M32 183.5C89.5 127.25 202 78.5 321.5 60C229.5 87 154.5 119.75 91.5 183.5Z" fill="url(#road)" /></svg>
      <div className="wrap relative pt-7 pb-5 sm:pt-10 sm:pb-6 lg:pt-14">
        <div className="grid items-center gap-x-8 gap-y-4 pb-5 sm:grid-cols-2 sm:pb-10 lg:grid-cols-[1.6fr_1fr_1fr_0.8fr] lg:pb-12">
          <Link to="/" aria-label={`${brand.name}, home`} className="w-fit rounded-lg py-1 lg:col-span-2"><Logo decorative className="on-dark h-auto w-[min(13rem,60vw)] sm:w-[17.5rem] lg:w-[21rem]" /></Link>
          <p className="lg:col-span-2 text-[clamp(1.1rem,2.1vw,1.9rem)] leading-[1.12] font-semibold tracking-[-0.025em] [font-stretch:112%]">{brand.promise}</p>
        </div>
        <div className="grid gap-x-8 border-t border-line pt-5 sm:grid-cols-2 sm:gap-y-10 sm:pt-10 lg:grid-cols-[1.6fr_1fr_1fr_0.8fr]">
          <address className="not-italic max-sm:border-b max-sm:border-line max-sm:pb-3">
            <div className="grid grid-cols-2 gap-2.5 sm:hidden">
              <a href={brand.phoneHref} className="btn btn-main !px-2"><PhoneIcon /> Call</a>
              <a href={whatsappHref()} target="_blank" rel="noopener" className="btn btn-whatsapp !px-2"><WhatsAppIcon /> WhatsApp</a>
            </div>
            <h2 className="sr-only">Contact</h2>
            <a href={brand.phoneHref} className="title flex max-sm:hidden min-h-11 w-fit items-center underline-offset-8 hover:underline">{brand.phone}</a>
            <a href={whatsappHref()} target="_blank" rel="noopener" className="mt-2 flex max-sm:hidden min-h-11 w-fit items-center gap-2 font-semibold underline-offset-4 hover:underline"><WhatsAppIcon /> WhatsApp us</a>
            <a href={`mailto:${brand.email}`} className="mt-1 inline-flex max-sm:mt-3 min-h-11 items-center break-all text-quiet underline underline-offset-4 hover:text-white">{brand.email}</a>
            <p className="text-quiet sm:mt-1">{location}</p>
          </address>
          <Col title="Agriculture" items={cats("agriculture")} />
          <Col title="Weighing" items={cats("weighing")} />
          <Col title="Company" items={[["All products", "/products"], ["Technology", "/technology"], ["About", "/about"], ["Contact", "/contact"], ["Privacy", "/privacy"], ["Terms", "/terms"]]} />
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 pt-4 text-[0.94rem] text-quiet max-sm:flex-nowrap max-sm:gap-x-3 sm:mt-10 sm:border-t sm:border-line sm:pt-5">
          <p>© {__BUILD_YEAR__} {brand.legalName}</p>
          {brand.abn && <p>ABN {brand.abn}</p>}
          <a href="#top" className="totop ml-auto"><span className="max-sm:sr-only">Back to top</span> <span><ArrowIcon width={20} height={20} className="-rotate-90" /></span></a>
        </div>
      </div>
    </footer>
  );
}
