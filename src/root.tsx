import { useEffect, useRef, type ReactNode } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useRouteError } from "react-router";
import "./app.css";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { PageLoader } from "./components/PageLoader";
import { EmptyReading } from "./components/EmptyReading";
import { mendBoot } from "./lib/mend";
import { themeBoot } from "./lib/theme";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-AU" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f3f7fd" />
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        <script dangerouslySetInnerHTML={{ __html: mendBoot }} />
        <link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/** Once a page is ready, fetch the pictures further down, so none is blank when you reach it. */
function useReadyPictures() {
  const { pathname } = useLocation();
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (net?.saveData || /2g|3g/.test(net?.effectiveType ?? "")) return;
    let id = 0;
    const some = () => {
      const left = [...document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')];
      left.slice(0, 5).forEach((img) => { img.loading = "eager"; });
      if (left.length > 5) id = window.setTimeout(some, 110);
    };
    const go = (wait: number) => { id = window.setTimeout(some, wait); };
    const first = () => go(200);
    if (document.readyState === "complete") go(1600); // moving between pages: let the opening finish first
    else window.addEventListener("load", first, { once: true });
    return () => { window.clearTimeout(id); window.removeEventListener("load", first); };
  }, [pathname]);
}

/** The first page opens with only its top laid out (see "Opening" in app.css). The parts below follow one at a time, straight after. */
function useRestOfPage() {
  const { pathname } = useLocation();
  const first = useRef(pathname);
  useEffect(() => {
    const html = document.documentElement;
    if (pathname !== first.current) { html.dataset.laid = ""; return; }
    if ("laid" in html.dataset) return;
    const left = [...document.querySelectorAll<HTMLElement>("main section + section, #enquire, footer")];
    let id = 0;
    const next = () => {
      const el = left.shift();
      if (!el) { html.dataset.laid = ""; return; }
      el.style.contentVisibility = "visible";
      id = window.setTimeout(next, 90);
    };
    const go = () => { id = window.setTimeout(next, 150); };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => { window.clearTimeout(id); window.removeEventListener("load", go); };
  }, [pathname]);
}

export default function App() {
  useEffect(() => { (window as Window & { dtLive?: boolean }).dtLive = true; }, []); // see lib/mend.ts
  useRestOfPage();
  useReadyPictures();
  return (
    <>
      <a href="#main" className="btn btn-blue fixed top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
      <Header />
      <PageLoader />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <>
      <Header />
      <main id="main" >
        <EmptyReading title={missing ? "Nothing on the scale" : "Something went wrong"} text={missing ? "There is no page at this address." : "The page could not be shown. Please try again, or call us."} />
      </main>
    </>
  );
}
