import { Link } from "react-router";
import { PhoneIcon } from "~/components/icons";
import { Photo } from "~/components/Photo";
import { brand } from "~/config/brand";

export function Hero() {
  return (
    <section aria-label={brand.name} className="hero on-dusk relative isolate flex overflow-hidden bg-night text-white">
      <div className="hero-photo absolute inset-0 -z-20"><Photo name="paddock" tall="paddock-tall" alt="Irrigator standing in a wheat paddock under a clear sky" priority className="h-full w-full object-[50%_70%]" /></div>
      <div className="hero-shade absolute inset-0 -z-10" />
      <div className="wrap flex flex-col justify-between gap-8 pt-7 pb-8 lg:pt-9 lg:pb-10">
        <h1 className="hero-title"><span className="sr-only">{brand.promise}</span><span aria-hidden="true"><i><b>From paddock</b></i><i><b>to pack,</b></i><i><b>measured.</b></i></span></h1>
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <p className="lead !max-w-[32em] font-medium">{brand.name} supplies sensors for soil, water, weather and livestock, and scales and load cells for everything you grow, handle and pack.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/products" className="btn btn-main">See products</Link>
            <a href={brand.phoneHref} className="btn btn-plain"><PhoneIcon /> Call {brand.phone}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
