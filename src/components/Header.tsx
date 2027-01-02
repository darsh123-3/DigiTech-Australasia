import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { brand } from "~/config/brand";
import { switchTheme, useTheme } from "~/lib/theme";
import { DownIcon, MoonIcon, SunIcon } from "./icons";
import type { MenuOf } from "./RangeMenu";
import { Logo } from "./Logo";

const nav = [
  ["Home", "/"],
  ["Products", "/products"],
  ["Agriculture", "/solutions/agriculture"],
  ["Weighing", "/solutions/weighing"],
  ["Education", "/solutions/education"],
  ["Embedded", "/solutions/embedded"],
  ["Power", "/solutions/power"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

/** Fetched when the pointer or the keyboard reaches the header, so it is ready by the time it is asked for. */
const loadMenu = () => import("./RangeMenu").then((m) => m.default);
const menus: Record<string, MenuOf> = { Products: "products", Agriculture: "agriculture", Weighing: "weighing", Education: "education", Embedded: "embedded", Power: "power" };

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

  // The menus of Products and of each range: they open when a mouse rests on the word, or with the arrow beside it. Escape closes them.
  const [menu, setMenu] = useState<MenuOf>();
  const [RangeMenu, setRangeMenu] = useState<Awaited<ReturnType<typeof loadMenu>>>();
  const ready = () => { if (!RangeMenu) loadMenu().then((M) => setRangeMenu(() => M), () => {}); };
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined), bar = useRef<HTMLElement>(null);
  const turn = (open?: MenuOf, after = 0) => { clearTimeout(wait.current); if (after) wait.current = setTimeout(() => setMenu(open), after); else setMenu(open); };
  const resting = (e: PointerEvent, open?: MenuOf) => { if (e.pointerType === "mouse") { turn(open, menu && open ? 90 : open ? 130 : 220); } };
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => {
    if (!menu) return;
    const arrow = bar.current?.querySelector<HTMLButtonElement>('.menu-arrow[aria-expanded="true"]'), item = arrow?.closest("li");
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { if (item?.contains(document.activeElement)) arrow!.focus(); turn(); } };
    const press = (e: Event) => { if (!item?.contains(e.target as Node)) turn(); };
    addEventListener("keydown", key); addEventListener("pointerdown", press);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", press); };
  }, [menu]);

  useEffect(() => { setPill(null); turn(); }, [pathname]);
  const over = (e: { currentTarget: HTMLElement }) => setPill({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth });
  const left = (e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget)) setPill(null); };

  return (
    <>
    <header ref={bar} className="bar z-40 lg:sticky lg:top-0" onPointerEnter={ready} onFocus={ready} onBlur={left} onPointerLeave={(e) => { setPill(null); resting(e); }}>
      <div className="bleed pt-2 pb-2.5"><div className="slab flex h-14 items-center gap-x-2 rounded-[1.25rem] pr-2 pl-4 lg:h-16 lg:pr-3 lg:pl-6">
        <Link to="/" aria-label={`${brand.name}, home`} className="-ml-2 rounded-lg p-2">
          <Logo decorative className="h-auto w-[9.5rem] lg:w-[10.75rem]" />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden lg:block">
          <ul className="relative flex items-center">
            <li aria-hidden="true" className={`nav-pill ${pill ? "is-on" : ""}`} style={pill ? { transform: `translateX(${pill.x}px)`, width: pill.w } : undefined} />
            {nav.slice(0, -1).map(([name, to]) => (
              <li key={to} onPointerEnter={(e) => { over(e); resting(e, menus[name]); }} onFocus={over}
                onBlur={menus[name] && ((e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) turn(); })} className={menus[name] && "has-menu"}>
                <NavLink to={to} prefetch="intent" end={to === "/"} className={({ isActive }) => `nav-item ${isActive ? "is-here" : ""}`}><Roll>{name}</Roll></NavLink>
                {menus[name] && <>
                  <button type="button" className="menu-arrow" aria-label={`${name} categories`} aria-expanded={menu === menus[name]} aria-controls={menu === menus[name] ? "range-menu" : undefined} onClick={() => turn(menu === menus[name] ? undefined : menus[name])}><DownIcon width={16} height={16} /></button>
                  {menu === menus[name] && RangeMenu && <RangeMenu id="range-menu" of={menus[name]} close={() => turn()} />}
                </>}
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
