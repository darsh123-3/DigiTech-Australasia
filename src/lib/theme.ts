import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "theme";
const BAR = { light: "#f3f7fd", dark: "#0b0d12" };

/**
 * Runs before anything is drawn, so the page never flashes the wrong colours. It also
 * starts the opening photo of the page for the mode in use (the same names and sizes as
 * in Hero and the PageHero of each page). Kept tiny: it sits in every page.
 */
export const themeBoot = `(()=>{var d=document,e=d.documentElement,t;try{t=localStorage.getItem("${KEY}")}catch(_){}
if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";e.dataset.theme=t;
var m=d.querySelector('meta[name="theme-color"]');if(m)m.content=t==="dark"?"${BAR.dark}":"${BAR.light}";
var o={"/":["silos","silos"],"/about":["paddock","irrigator-dusk"],"/solutions/agriculture":["tractor","irrigator-dusk"],"/solutions/weighing":["silos","conveyor"]}[location.pathname];
if(o){var h=location.pathname==="/",n=o[t==="dark"?1:0],l=d.createElement("link");l.rel="preload";l.as="image";l.type="image/avif";l.fetchPriority="high";l.imageSizes=h?"100vw":"(min-width: 64rem) 46vw, 100vw";
l.imageSrcset=[640,1024,1600,2200].map(function(w){return"/photos/"+n+"-"+w+".avif "+w+"w"}).join(", ");d.head.append(l)}})()`;

const listen = (fn: () => void) => { addEventListener("themechange", fn); return () => removeEventListener("themechange", fn); };
const now = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
/** "light" in the prerendered page, then the real one. */
export const useTheme = () => useSyncExternalStore(listen, now, () => "light" as Theme);

/** Switches mode. Where the browser can, the new colours open out from the point given. */
export function switchTheme(x: number, y: number) {
  const next: Theme = now() === "dark" ? "light" : "dark";
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch { /* private window: lasts until the tab closes */ }
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = BAR[next];
    dispatchEvent(new Event("themechange"));
  };
  root.style.setProperty("--sx", `${x}px`);
  root.style.setProperty("--sy", `${y}px`);
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) apply();
  else {
    root.dataset.switching = ""; // so the circle opens for this, and not when moving between pages
    document.startViewTransition(apply).finished.finally(() => { delete root.dataset.switching; });
  }
}
