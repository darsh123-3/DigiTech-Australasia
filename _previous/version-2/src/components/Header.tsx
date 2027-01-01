import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { brand } from "~/config/brand";
import { CloseIcon, MenuIcon, PhoneIcon } from "./icons";
import { Wordmark } from "./Wordmark";

const nav = [
  ["Products", "/products"],
  ["Agriculture", "/solutions/agriculture"],
  ["Weighing", "/solutions/weighing"],
  ["Technology", "/technology"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

export function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const d = menu.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <header className="on-dusk sticky top-0 z-40 bg-night text-white">
      <div className="wrap flex h-16 items-center gap-x-3 lg:h-[4.5rem] lg:gap-x-6">
        <Link to="/" aria-label={`${brand.name}, home`} className="-m-2 p-2">
          <Wordmark variant="two-line" decorative className="h-9 w-auto lg:h-[2.6rem]" />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden self-stretch lg:block">
          <ul className="flex h-full">
            {nav.slice(0, -1).map(([name, to]) => (
              <li key={to}>
                <NavLink to={to} className={({ isActive }) => `nav-link flex h-full items-center px-3.5 font-medium xl:px-4 ${isActive ? "is-here" : ""}`}>{name}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <a href={brand.phoneHref} className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-plate px-2 font-semibold whitespace-nowrap underline-offset-4 hover:underline lg:ml-2">
          <PhoneIcon /> <span className="max-[22rem]:sr-only">{brand.phone}</span>
        </a>
        <Link to="/contact" className="hidden min-h-11 items-center rounded-plate bg-marigold px-5 font-semibold text-ink hover:bg-[#ffbd2e] lg:inline-flex">Enquire</Link>
        <button type="button" className="-mr-2 grid size-11 place-items-center rounded-plate lg:hidden" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
          <MenuIcon width={26} height={26} /><span className="sr-only">Open menu</span>
        </button>
      </div>
      <dialog ref={menu} onClose={() => setOpen(false)} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none bg-pine p-0 text-white backdrop:bg-ink/40">
        <div className="wrap flex h-16 items-center justify-between">
          <Wordmark variant="two-line" decorative className="h-9 w-auto" />
          <button type="button" className="-mr-2 grid size-11 place-items-center rounded-plate" onClick={() => setOpen(false)}>
            <CloseIcon width={26} height={26} /><span className="sr-only">Close menu</span>
          </button>
        </div>
        <nav aria-label="Main" className="wrap pt-4 pb-10">
          <ul>
            {nav.map(([name, to]) => (
              <li key={to} className="border-b border-white/20">
                <NavLink to={to} onClick={() => setOpen(false)} className="flex min-h-14 items-center text-3xl font-bold">{name}</NavLink>
              </li>
            ))}
          </ul>
          <a href={brand.phoneHref} className="btn btn-main mt-8 w-full"><PhoneIcon /> Call {brand.phone}</a>
          <a href={`mailto:${brand.email}`} className="btn btn-plain mt-4 w-full break-all">Email us</a>
        </nav>
      </dialog>
    </header>
  );
}
