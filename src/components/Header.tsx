import { useEffect, useRef, useState, type FocusEvent } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { brand } from "~/config/brand";
import { products } from "~/data";
import { categories } from "~/data/categories";
import { switchTheme, useTheme } from "~/lib/theme";
import { ArrowIcon, DownIcon, MoonIcon, SunIcon } from "./icons";
import { Picture } from "./ProductImage";
import { Logo } from "./Logo";

const nav = [
  ["Home", "/"],
  ["Products", "/products"],
  ["Technology", "/technology"],
  ["Agriculture", "/solutions/agriculture"],
  ["Weighing", "/solutions/weighing"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;
const count = (id: string) => products.filter((p) => p.category === id).length;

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

/** Every product type, one hover or key press from any page. */
function Mega({ open, onPick }: { open: boolean; onPick: () => void }) {
  const col = (title: string, range: string, to: string) => (
    <div>
      <Link to={to} onClick={onPick} className="subtitle inline-flex min-h-11 items-center gap-2 hover:underline">{title} <ArrowIcon /></Link>
      <ul className={range === "weighing" ? "grid grid-cols-2 gap-x-10" : ""}>
        {categories.filter((c) => c.range === range).map((c) => (
          <li key={c.id}><Link to={`/products?category=${c.id}`} onClick={onPick} className="mega-link"><span>{c.name}</span><span className="text-sm text-quiet">{count(c.id)}</span></Link></li>
        ))}
      </ul>
    </div>
  );
  return (
    <div id="mega" className={`mega ${open ? "is-open" : ""}`}>
      <div className="bleed">
        <div className="mega-panel panel grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_15rem] gap-10 p-7 shadow-[0_30px_80px_-20px_rgb(4_12_40/0.45)] ring-1 ring-line">
          {col("Agriculture", "agriculture", "/solutions/agriculture")}
          {col("Weighing", "weighing", "/solutions/weighing")}
          <Link to="/products" onClick={onPick} className="studio lift flex flex-col justify-between rounded-tile p-5">
            <Picture name="wt-m10fb-tft-touch-ration-batching-controller-4-scale" alt="" sizes="13rem" className="mx-auto h-36 w-full object-contain" />
            <span className="flex items-center justify-between gap-3 font-semibold text-ink">All {products.length} products <ArrowIcon /></span>
          </Link>
        </div>
      </div>
    </div>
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
        {nav.map(([name, to]) => <li key={to}><NavLink to={to} end={to === "/"} className={({ isActive }) => `nav-item ${isActive ? "is-here" : ""}`}>{name}</NavLink></li>)}
      </ul></div>
    </nav>
  );
}

export function Header() {
  const { pathname, search } = useLocation();
  const [mega, setMega] = useState(false);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const products_ = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);

  useEffect(() => { setMega(false); setPill(null); }, [pathname, search]);
  useEffect(() => {
    if (!mega) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMega(false); products_.current?.focus(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [mega]);

  // A short pause before opening or closing, so crossing the bar does not flash the panel.
  const soon = (on: boolean) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setMega(on), on ? 90 : 180); };
  const over = (e: { currentTarget: HTMLElement }) => setPill({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth });
  const left = (e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget)) { setMega(false); setPill(null); } };

  return (
    <>
    <header className="bar z-40 lg:sticky lg:top-0" onBlur={left} onPointerLeave={() => { soon(false); setPill(null); }}>
      <div className="bleed pt-2 pb-2.5"><div className="slab flex h-14 items-center gap-x-2 rounded-[1.25rem] pr-2 pl-4 lg:h-16 lg:pr-3 lg:pl-6">
        <Link to="/" aria-label={`${brand.name}, home`} className="-ml-2 rounded-lg p-2">
          <Logo decorative className="h-auto w-[9.5rem] lg:w-[10.75rem]" />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden lg:block">
          <ul className="relative flex items-center">
            <li aria-hidden="true" className={`nav-pill ${pill ? "is-on" : ""}`} style={pill ? { transform: `translateX(${pill.x}px)`, width: pill.w } : undefined} />
            {nav.slice(0, -1).map(([name, to]) => (
              <li key={to} onPointerEnter={(e) => { over(e); soon(to === "/products"); }} onFocus={over}>
                {to === "/products" ? (
                  <span className="flex items-center">
                    <NavLink to={to} className={({ isActive }) => `nav-item !pr-1 ${isActive ? "is-here" : ""}`}><Roll>{name}</Roll></NavLink>
                    <button ref={products_} type="button" aria-expanded={mega} aria-controls="mega" aria-label="Product types" className="relative z-1 grid h-11 w-8 cursor-pointer place-items-center rounded-full" onClick={() => { clearTimeout(timer.current); setMega((v) => !v); }}>
                      <DownIcon width={16} height={16} className={`transition-transform duration-200 ${mega ? "rotate-180" : ""}`} />
                    </button>
                  </span>
                ) : <NavLink to={to} end={to === "/"} className={({ isActive }) => `nav-item ${isActive ? "is-here" : ""}`}><Roll>{name}</Roll></NavLink>}
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex lg:ml-0"><ModeSwitch /></div>
        <Link to="/contact" className="btn btn-main ml-2 !hidden !min-h-11 lg:!inline-flex">Enquire</Link>
        <div className="bar-rail" aria-hidden="true"><div className="bar-progress" /></div>
      </div></div>
      <div className="hidden lg:block" onPointerEnter={() => clearTimeout(timer.current)}><Mega open={mega} onPick={() => setMega(false)} /></div>
    </header>
    <PagesRow path={pathname} />
    </>
  );
}
