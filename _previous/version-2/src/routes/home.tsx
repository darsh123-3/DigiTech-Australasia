import { Hero } from "~/components/home/Hero";
import { Finder } from "~/components/home/Finder";
import { Showcase } from "~/components/home/Showcase";
import { Season } from "~/components/home/Season";
import { EnquiryForm } from "~/components/EnquiryForm";
import { LoadCell } from "~/components/LoadCell";
import { Photo } from "~/components/Photo";
import { PhoneIcon } from "~/components/icons";
import { brand } from "~/config/brand";
import { abs, organisation, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: `${brand.name}: farm sensors and precision weighing`,
    description: "Connected farm sensors and precision weighing for Australia: soil moisture sensors, weather stations, irrigation control, industrial scales and load cells.",
    path: "/",
    jsonLd: [organisation, { "@type": "WebSite", name: brand.name, url: abs("/"), inLanguage: "en-AU" }],
  });

export default function Home() {
  return (
    <>
      <Hero />
      <Finder />
      <Showcase />
      <Season />
      <LoadCell />
      <section aria-labelledby="vision" className="relative isolate flex min-h-[clamp(26rem,88svh,46rem)] items-end overflow-hidden bg-night text-white">
        <div className="drift absolute inset-0 -z-20"><Photo name="irrigator-dusk" alt="" className="h-full w-full object-[70%_60%]" /></div>
        <div className="vision-shade absolute inset-0 -z-10" />
        <div className="wrap pt-40 pb-12 lg:pb-16">
          <h2 id="vision" className="title max-w-[27ch]">One day, every grain will carry its own record: the rain it had, the day it was cut, what it weighed.</h2>
          <p className="mt-4 max-w-[36em] text-[1.08rem]">This is our vision for connected farming and weighing. It is where we are heading, not something you can buy today.</p>
        </div>
      </section>
      <section id="enquire" aria-labelledby="enquire-h" className="scroll-mt-16 bg-marigold">
        <div className="wrap grid gap-x-14 gap-y-9 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:py-20">
          <div>
            <h2 id="enquire-h" className="display">What would you like to measure first?</h2>
            <p className="lead mt-5">Tell us about the paddock or the plant. We will tell you which product suits, and what we would still need to check.</p>
            <a href={brand.phoneHref} className="btn btn-dark mt-7"><PhoneIcon /> Call {brand.phone}</a>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </>
  );
}
