import { EnquiryForm } from "~/components/EnquiryForm";
import { ProductFinder } from "~/components/ProductFinder";
import { PhoneIcon } from "~/components/icons";
import { brand } from "~/config/brand";
import { abs, organisation, seo } from "~/lib/seo";
import { GrainJourney } from "~/scenes/GrainJourney/GrainJourney";
import { HeroField } from "~/scenes/HeroField/HeroField";
import { LoadCell } from "~/scenes/LoadCell/LoadCell";
import { TwoRanges } from "~/scenes/TwoRanges/TwoRanges";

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
      <HeroField />
      <GrainJourney />
      <TwoRanges />
      <LoadCell />
      <section id="find" className="wrap scroll-mt-20 py-20 lg:py-32"><ProductFinder /></section>
      <section aria-labelledby="vision" className="on-dusk bg-linear-to-b from-noon via-[#8d8f9d] to-dusk text-white">
        <div className="wrap flex min-h-[110svh] flex-col justify-end pt-[42svh] pb-[16svh]">
          <h2 id="vision" className="display max-w-[15ch]">One day, every grain will carry its own record: the rain it had, the day it was cut, what it weighed.</h2>
          <p className="lead mt-8 text-mist">This is our vision for connected farming and weighing. It is where we are heading, not something you can buy today.</p>
        </div>
      </section>
      <section id="enquire" aria-labelledby="enquire-h" className="on-dusk scroll-mt-16 bg-dusk text-mist">
        <div className="wrap grid gap-x-14 gap-y-9 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:py-24">
          <div>
            <h2 id="enquire-h" className="title text-white">What would you like to measure first?</h2>
            <p className="lead mt-4">Tell us about the paddock or the plant. We will tell you which product suits, and what we would still need to check.</p>
            <a href={brand.phoneHref} className="btn btn-plain mt-7"><PhoneIcon /> Call {brand.phone}</a>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </>
  );
}
