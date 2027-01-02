import { useId, useState } from "react";
import { Link } from "react-router";
import { brand, locationLine, whatsappHref } from "~/config/brand";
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
  const pickCats = (...ids: string[]) => ids.map((id): [string, string] => [categories.find((c) => c.id === id)!.name, `/products?category=${id}`]);
  return (
    <footer className="foot-panel field-night bleed mt-3 mb-[clamp(0.5rem,1vw,1rem)] overflow-hidden rounded-panel dark:ring-1 dark:ring-line">
      {/* The road from the logo, drawn large and quiet behind everything. */}
      <svg viewBox="22 60 298 124" aria-hidden="true" className="foot-road"><defs><linearGradient id="road" x1="0" y1="1" x2="1" y2="0"><stop offset="0" style={{ stopColor: "var(--road)" }} stopOpacity="0" /><stop offset="0.55" style={{ stopColor: "var(--road)" }} stopOpacity="0.55" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0.9" /></linearGradient></defs><path d="M32 183.5C89.5 127.25 202 78.5 321.5 60C229.5 87 154.5 119.75 91.5 183.5Z" fill="url(#road)" /></svg>
      <div className="wrap relative pt-7 pb-5 sm:pt-10 sm:pb-6 lg:pt-14">
        <div className="grid gap-x-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-[minmax(0,1.5fr)_1fr_1fr_1.1fr_0.75fr]">
          <div className="max-sm:border-b max-sm:border-line max-sm:pb-3">
            <Link to="/" aria-label={`${brand.name}, home`} className="-mt-1 block w-fit rounded-lg py-1"><Logo decorative className="on-dark h-auto w-[min(13rem,60vw)] sm:w-[16rem] lg:w-[18rem]" /></Link>
            <p className="mt-3 text-[1.1rem] leading-tight font-semibold tracking-[-0.015em]">{brand.promise}</p>
            <address className="mt-4 not-italic sm:mt-5">
              <div className="foot-quick grid grid-cols-2 gap-2.5 sm:!hidden">
                <a href={brand.phoneHref} className="btn btn-main !px-2"><PhoneIcon /> Call</a>
                <a href={whatsappHref()} target="_blank" rel="noopener" className="btn btn-whatsapp !px-2"><WhatsAppIcon /> WhatsApp</a>
              </div>
              <h2 className="sr-only">Contact</h2>
              <p className="flex flex-wrap gap-x-7 font-semibold max-sm:hidden">
                <a href={brand.phoneHref} className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"><PhoneIcon /> {brand.phone}</a>
                <a href={whatsappHref()} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"><WhatsAppIcon /> WhatsApp us</a>
              </p>
              <a href={`mailto:${brand.email}`} className="inline-flex min-h-11 items-center break-all text-quiet underline underline-offset-4 hover:text-white max-sm:mt-2">{brand.email}</a>
              <p className="text-quiet">{locationLine}</p>
            </address>
          </div>
          <div className="sm:grid sm:content-start sm:gap-y-7"><Col title="Agriculture" items={cats("agriculture")} /><Col title="Power control" items={[...pickCats("pw-controllers", "pw-switches", "pw-systems"), ["All power control", "/solutions/power"]]} /></div>
          <Col title="Weighing" items={cats("weighing")} />
          <div className="sm:grid sm:content-start sm:gap-y-7"><Col title="Education" items={[...pickCats("ed-automation", "ed-robotics", "ed-industry-4"), ["All education", "/solutions/education"]]} /><Col title="Embedded" items={[...pickCats("ed-pcb-prototyping", "ed-microcontroller", "ed-vlsi"), ["All embedded", "/solutions/embedded"]]} /></div>
          <Col title="Company" items={[["All products", "/products"], ["Catalogues", "/catalogues"], ["About", "/about"], ["Contact", "/contact"]]} />
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 pt-4 text-[0.94rem] text-quiet max-sm:gap-x-5 max-sm:gap-y-0 sm:mt-10 sm:border-t sm:border-line sm:pt-5">
          <p className="max-sm:basis-full">© {__BUILD_YEAR__} {brand.legalName}. <span className="whitespace-nowrap">All rights reserved.</span></p>
          {brand.abn && <p>ABN {brand.abn}</p>}
          <Link to="/privacy" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-white hover:underline">Privacy policy</Link>
          <Link to="/terms" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-white hover:underline">Terms of use</Link>
          <a href="#top" className="totop ml-auto"><span className="max-sm:sr-only">Back to top</span> <span><ArrowIcon width={20} height={20} className="-rotate-90" /></span></a>
        </div>
      </div>
    </footer>
  );
}
