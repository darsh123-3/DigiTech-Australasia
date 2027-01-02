import { ClosingScene, NextSteps } from "~/components/Closing";
import { Hero } from "~/components/home/Hero";
import { Connected } from "~/components/home/Connected";
import { Finder } from "~/components/home/Finder";
import { Path } from "~/components/home/Path";
import { Shelf } from "~/components/home/Shelf";
import { EnquiryForm } from "~/components/EnquiryForm";
import { WhatsAppIcon, PhoneIcon } from "~/components/icons";
import { brand, whatsappHref } from "~/config/brand";
import { abs, organisation, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: `${brand.name}: smart farm sensors and digital weighing`,
    description: "Smart technology for Australian farms, plants and classrooms: soil sensors, weather stations, digital scales, robot training cells and power factor control.",
    path: "/",
    jsonLd: [organisation, { "@type": "WebSite", name: brand.name, url: abs("/"), inLanguage: "en-AU" }],
  });

/** Three pieces and no more: the opening picture, one sheet that holds everything to choose from, and the enquiry running into the footer. */
export default function Home() {
  return (
    <>
      <Hero />
      <div className="sheet bleed">
        <Connected />
        <Finder />
        <Path />
        <Shelf />
      </div>
      <section id="enquire" aria-labelledby="enquire-h" className="closing bleed">
        <ClosingScene />
        <div className="wrap grid gap-x-14 gap-y-9 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:py-20">
          <div>
            <h2 id="enquire-h" className="display">Ready to connect your farm, plant or classroom?</h2>
            <p className="lead mt-5">Tell us what you want to sense, weigh, teach or control. We will match the technology to the job, and tell you what we would still need to check.</p>
            <div className="mt-7 flex flex-wrap gap-3"><a href={brand.phoneHref} className="btn btn-main"><PhoneIcon /> Call {brand.phone}</a><a href={whatsappHref()} target="_blank" rel="noopener" className="btn btn-plain"><WhatsAppIcon /> WhatsApp</a></div>
            <NextSteps className="mt-12" />
          </div>
          <EnquiryForm />
        </div>
      </section>
    </>
  );
}
