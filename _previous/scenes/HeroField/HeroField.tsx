import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Horizon } from "~/components/Horizon";
import { PhoneIcon } from "~/components/icons";
import { Slots } from "~/components/Reading";
import { brand } from "~/config/brand";
import { canRun3D, useInView } from "~/lib/hooks";
import { useReducedMotion } from "~/motion/useReducedMotion";
import { field } from "./field-bus";
import { HeroLevel, HeroName } from "./HeroName";

const FieldCanvas = lazy(() => import("./FieldCanvas"));

export function HeroField() {
  const [ref, inView] = useInView<HTMLElement>();
  const reduced = useReducedMotion();
  const [want3D, setWant3D] = useState(false);
  const [ready, setReady] = useState(false);
  const readout = useRef<HTMLSpanElement>(null);

  // Text first. The field is fetched once the page is idle.
  useEffect(() => {
    if (reduced || !canRun3D()) return;
    // Phones have one hand free at a time: the opening finishes on the still field, then the live one takes over.
    const small = matchMedia("(max-width: 47.99rem)").matches;
    let timer = 0;
    const go = () => {
      if (small && (document.documentElement.dataset.opening || document.readyState !== "complete")) timer = window.setTimeout(go, 250);
      else setWant3D(true);
    };
    timer = window.setTimeout(go, small ? 500 : 60);
    return () => clearTimeout(timer);
  }, [reduced]);
  const onReady = useCallback(() => {
    setReady(true);
    if (window.innerWidth < 768) field.ripple(0.5, 1);
  }, []);
  const live = want3D && !reduced;

  return (
    <section ref={ref} aria-label={brand.name} className="hero relative isolate overflow-hidden">
      <div className="hero-sky absolute inset-0 -z-10" />
      <Horizon className="hero-range absolute inset-x-0 -z-10 w-full" />
      <div className="hero-ground absolute inset-x-0 bottom-0 -z-10" />

      <div className="wrap relative z-30 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-[4.7rem] lg:pt-28">
        <div>
          <p className="hero-line font-[760]">{brand.promise}</p>
          <p className="lead mt-2.5 !max-w-[31em] max-md:!text-[1.06rem] max-md:!leading-snug">Sensors for soil, water, weather and livestock. Scales and load cells for everything you grow, handle and pack.</p>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-3.5 pb-1 md:gap-x-4">
          <Link to="/products" viewTransition className="btn btn-main">See products</Link>
          <a href={brand.phoneHref} className="btn btn-plain"><PhoneIcon /> Call {brand.phone}</a>
        </div>
      </div>

      <HeroName />

      <div className="hero-field pointer-events-none absolute inset-x-0 bottom-0 z-20" aria-hidden="true">
        <picture className={ready && live ? "opacity-0 transition-opacity duration-500" : ""}>
          <source media="(max-width: 47.99rem)" type="image/avif" srcSet="/scenes/field-tall.avif" width="585" height="492" />
          <source type="image/avif" srcSet="/scenes/field-wide.avif" width="1920" height="399" />
          <source media="(max-width: 47.99rem)" srcSet="/scenes/field-tall.webp" width="585" height="492" />
          <img src="/scenes/field-wide.webp" alt="" width="1920" height="399" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-top" />
        </picture>
        {live && (
          <Suspense fallback={null}>
            <FieldCanvas active={inView} hero={ref} readout={readout} onReady={onReady} />
          </Suspense>
        )}
      </div>

      <HeroLevel />

      {live && ready && (
        <div className="absolute right-[clamp(1rem,4vw,4rem)] bottom-5 z-30 flex items-baseline gap-3 rounded-plate bg-noon/92 px-3.5 py-2" aria-hidden="true">
          <span className="text-[0.82rem] text-quiet">Interactive demo</span>
          <span className="text-[1.35rem] leading-none font-bold"><span ref={readout}><Slots text="0000" /></span> g</span>
        </div>
      )}
    </section>
  );
}
