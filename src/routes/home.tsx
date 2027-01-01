import { Hero } from "~/components/home/Hero";
import { Connected } from "~/components/home/Connected";
import { Finder } from "~/components/home/Finder";
import { Path } from "~/components/home/Path";
import { Ranges } from "~/components/home/Ranges";
import { Shelf } from "~/components/home/Shelf";
import { Season } from "~/components/home/Season";
import { EnquiryForm } from "~/components/EnquiryForm";
import { WhatsAppIcon, PhoneIcon } from "~/components/icons";
import { brand, whatsappHref } from "~/config/brand";
import { abs, organisation, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: `${brand.name}: smart farm sensors and digital weighing`,
    description: "Smart sensing technology for Australian farms and plants: connected soil sensors, weather stations, irrigation control, digital scales and load cells.",
    path: "/",
    jsonLd: [organisation, { "@type": "WebSite", name: brand.name, url: abs("/"), inLanguage: "en-AU" }],
  });

export default function Home() {
  return (
    <>
      <Hero />
      <Connected />
      <Finder />
      <Shelf />
      <Season />
      <Ranges />
      <Path />
      <section id="enquire" aria-labelledby="enquire-h" className="field-hot bleed rounded-panel">
        <div className="wrap grid gap-x-14 gap-y-9 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:py-20">
          <div>
            <h2 id="enquire-h" className="display">Ready to connect your farm or plant?</h2>
            <p className="lead mt-5">Tell us what you want to sense, weigh or control. We will match the technology to the job, and tell you what we would still need to check.</p>
            <div className="mt-7 flex flex-wrap gap-3"><a href={brand.phoneHref} className="btn btn-dark"><PhoneIcon /> Call {brand.phone}</a><a href={whatsappHref()} target="_blank" rel="noopener" className="btn btn-plain"><WhatsAppIcon /> WhatsApp</a></div>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </>
  );
}
