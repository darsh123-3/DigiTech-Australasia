import { useEffect, type ReactNode } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useRouteError } from "react-router";
import "./app.css";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { PageLoader } from "./components/PageLoader";
import { EmptyReading } from "./components/EmptyReading";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-AU" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0b1f1a" />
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
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let id = 0;
    const go = () => { id = window.setTimeout(() => document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img, i) => { if (i < 24) img.loading = "eager"; }), 200); };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => { window.clearTimeout(id); window.removeEventListener("load", go); };
  }, [pathname]);
}

export default function App() {
  useReadyPictures();
  return (
    <>
      <a href="#main" className="btn btn-dark fixed top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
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
      <main id="main" className="bg-mist">
        <EmptyReading title={missing ? "Nothing on the scale" : "Something went wrong"} text={missing ? "There is no page at this address." : "The page could not be shown. Please try again, or call us."} />
      </main>
    </>
  );
}
