import { useEffect, useRef, useState, type FocusEvent } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { brand } from "~/config/brand";
import { switchTheme, useTheme } from "~/lib/theme";
import { MoonIcon, SunIcon } from "./icons";
import { Logo } from "./Logo";

const nav = [
  ["Home", "/"],
  ["Products", "/products"],
  ["Technology", "/technology"],
  ["Agriculture", "/solutions/agriculture"],
  ["Weighing", "/solutions/weighing"],
  ["Education", "/solutions/education"],
  ["Power", "/solutions/power"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

/** The word sits on a small block that rolls to its orange side when pointed at. */
const Roll = ({ children }: { children: string }) => <span className="roll"><span className="roll-block"><span>{children}</span><span aria-hidden="true">{children}</span></span></span>;

function ModeSwitch() {
  const dark = useTheme() === "dark";
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Dark mode" title={dark ? "Switch to light mode" : "Switch to dark mode"} className="mode"
      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); switchTheme(r.left + r.width / 2, r.top + r.height / 2); }}>
      <span className="mode-knob"><SunIcon className="sun" width={18} height={18} /><MoonIcon className="moon" width={17} height={17} /></span>
    </button>
  );
}

/** On phones the same words as the desktop bar, in one row under it, which stays at the top while you scroll. Swipe for the rest. The page you are on is brought into view. */
function PagesRow({ path }: { path: string }) {
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = row.current, here = ul?.querySelector<HTMLElement>(".is-here");
    if (ul && here) ul.scrollLeft = here.offsetLeft - (ul.clientWidth - here.offsetWidth) / 2;
  }, [path]);
  return (
    <nav aria-label="Pages" className="pages-bar lg:hidden">
      <div className="pages"><ul ref={row}>
        {nav.map(([name, to]) => <li key={to}><NavLink to={to} prefetch="intent" end={to === "/"} className={({ isActive }) => `nav-item ${isActive ? "is-here" : ""}`}>{name}</NavLink></li>)}
      </ul></div>
    </nav>
  );
}

export function Header() {
  const { pathname } = useLocation();
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useEffect(() => setPill(null), [pathname]);
  const over = (e: { currentTarget: HTMLElement }) => setPill({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth });
  const left = (e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget)) setPill(null); };

  return (
    <>
    <header className="bar z-40 lg:sticky lg:top-0" onBlur={left} onPointerLeave={() => setPill(null)}>
      <div className="bleed pt-2 pb-2.5"><div className="slab flex h-14 items-center gap-x-2 rounded-[1.25rem] pr-2 pl-4 lg:h-16 lg:pr-3 lg:pl-6">
        <Link to="/" aria-label={`${brand.name}, home`} className="-ml-2 rounded-lg p-2">
          <Logo decorative className="h-auto w-[9.5rem] lg:w-[10.75rem]" />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden lg:block">
          <ul className="relative flex items-center">
            <li aria-hidden="true" className={`nav-pill ${pill ? "is-on" : ""}`} style={pill ? { transform: `translateX(${pill.x}px)`, width: pill.w } : undefined} />
            {nav.slice(0, -1).map(([name, to]) => (
              <li key={to} onPointerEnter={over} onFocus={over}>
                <NavLink to={to} prefetch="intent" end={to === "/"} className={({ isActive }) => `nav-item ${isActive ? "is-here" : ""}`}><Roll>{name}</Roll></NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex lg:ml-0"><ModeSwitch /></div>
        <Link to="/contact" prefetch="intent" className="btn btn-main ml-2 !hidden !min-h-11 lg:!inline-flex">Enquire</Link>
        <div className="bar-rail" aria-hidden="true"><div className="bar-progress" /></div>
      </div></div>
    </header>
    <PagesRow path={pathname} />
    </>
  );
}
