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
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const home = pathname === "/";

  useEffect(() => {
    const read = () => setSolid(window.scrollY > (home ? window.innerHeight * 0.6 : 8));
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, [home]);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const d = menu.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // On the home page the name is standing in the field, so the header stays quiet until it scrolls away.
  const showName = !home || solid;
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${solid ? "bg-noon/95 shadow-[0_1px_0_var(--color-rule)]" : ""}`}>
      <div className="wrap flex h-16 items-center gap-6 lg:h-[4.5rem]">
        <Link to="/" aria-label={`${brand.name}, home`} className={`-m-2 p-2 transition-opacity duration-200 ${showName ? "" : "pointer-events-none opacity-0 focus-visible:opacity-100"}`} tabIndex={showName ? undefined : -1}>
          <Wordmark variant="two-line" decorative className="h-9 w-auto lg:hidden" />
          <Wordmark variant="one-line" decorative className="hidden h-[1.65rem] w-auto lg:block" />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map(([name, to]) => (
              <li key={to}>
                <NavLink to={to} viewTransition className={({ isActive }) => `flex min-h-11 items-center px-3 text-[0.97rem] font-medium underline-offset-[0.5em] decoration-2 hover:underline ${isActive ? "underline" : ""}`}>
                  {name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <a href={brand.phoneHref} className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-plate px-2 font-semibold underline-offset-4 hover:underline lg:ml-0">
          <PhoneIcon /> <span className="max-[22rem]:sr-only">{brand.phone}</span>
        </a>
        <button type="button" className="-mr-2 grid size-11 place-items-center rounded-plate lg:hidden" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
          <MenuIcon width={26} height={26} /><span className="sr-only">Open menu</span>
        </button>
      </div>
      <dialog ref={menu} onClose={() => setOpen(false)} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none bg-noon p-0 text-ink backdrop:bg-ink/40">
        <div className="wrap flex h-16 items-center justify-between">
          <Wordmark variant="two-line" decorative className="h-9 w-auto" />
          <button type="button" className="-mr-2 grid size-11 place-items-center rounded-plate" onClick={() => setOpen(false)}>
            <CloseIcon width={26} height={26} /><span className="sr-only">Close menu</span>
          </button>
        </div>
        <nav aria-label="Main" className="wrap pt-4 pb-10">
          <ul>
            {nav.map(([name, to]) => (
              <li key={to} className="border-b border-rule">
                <NavLink to={to} onClick={() => setOpen(false)} className="flex min-h-14 items-center text-3xl font-bold" style={{ fontStretch: "112%" }}>{name}</NavLink>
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
