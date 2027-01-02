import { ClosingScene } from "~/components/Closing";
import { Link } from "react-router";
import { WhatsAppIcon } from "~/components/icons";
import { PageHero } from "~/components/PageHero";
import { DayDusk, Photo } from "~/components/Photo";
import { brand, locationLine, locationShort, whatsappHref } from "~/config/brand";
import { breadcrumb, organisation, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: `About ${brand.name}`,
    description: `${brand.name} is a new technology company in ${locationShort}. We supply connected sensors for farming, digital weighing, technical training labs, embedded development boards and power control.`,
    path: "/about",
    jsonLd: [organisation, breadcrumb([["Home", "/"], ["About", "/about"]])],
  });

export default function About() {
  return (
    <>
      <PageHero title="New technology for field and factory" lead={`${brand.name} is a new technology company in ${locationShort}. We supply sensors that read the farm, scales that weigh what comes off it, labs that teach the skills, boards to build your own electronics, and controls that keep the power efficient.`} tone="night" picture={<DayDusk alt={["Irrigator standing in a wheat paddock", "Irrigator over a bare paddock at dusk"]} sizes="(min-width: 64rem) 46vw, 100vw" className="h-full w-full" dayClass="object-[8%_60%]" duskClass="object-[45%_50%]" />} />
      <div className="wrap band grid items-center gap-x-14 gap-y-9 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="title">One company, both ends of the data</h2>
          <div className="mt-5 space-y-4 text-[1.08rem]">
            <p>Growers usually buy moisture probes from one supplier and scales from another. Yet both give you data on the same question, from either end of the season: what did we get for what we put in?</p>
            <p>The technology is alike, too. A soil probe and a load cell both sit in dirt, damp and heat, and both turn something physical into data that someone has to trust.</p>
            <p>So we put them under one roof: sensors, controllers, wireless links and weighing, with one phone number for the paddock, the shed and the plant.</p>
          </div>
        </div>
        <div className="grid grid-cols-[1.3fr_1fr] gap-3 lg:col-span-7"><div><Photo name="silos" alt="Row of steel grain silos" sizes="(min-width: 64rem) 32vw, 52vw" className="h-[clamp(16rem,40vw,30rem)] w-full rounded-panel object-[58%_50%]" /></div><div className="pt-[18%]"><Photo name="sorting" alt="Fruit moving along a grading line" sizes="(min-width: 64rem) 24vw, 40vw" className="h-[clamp(14rem,32vw,24rem)] w-full rounded-panel object-[30%_50%]" /></div></div>
      </div>
      <section className="bleed rounded-panel bg-panel-2"><div className="wrap grid gap-x-12 gap-y-6 py-14 lg:grid-cols-12 lg:py-20">
        <h2 className="title lg:col-span-5">Straight answers about the technology</h2>
        <div className="measure space-y-4 text-[1.08rem] lg:col-span-7">
          <p>{brand.name} is the name to call for everything on this site, from a soil probe to a silo scale. Some devices in our photos carry their maker’s label.</p>
          <p>We tell you what we know and what we have yet to confirm. If an Australian approval matters for your job, ask us, and we will give you a straight answer before you order.</p>
        </div>
      </div></section>
      <section className="closing bleed mt-3">
        <ClosingScene />
        <div className="wrap grid gap-x-12 gap-y-6 py-14 lg:grid-cols-12 lg:py-20">
          <h2 className="title lg:col-span-5">Talk to us</h2>
          <div className="lg:col-span-7">
            <p className="display"><a href={brand.phoneHref} className="underline-offset-8 hover:underline">{brand.phone}</a></p>
            <p className="mt-2"><a href={`mailto:${brand.email}`} className="link inline-flex min-h-11 items-center break-all">{brand.email}</a></p>
            <p className="mt-1">{locationLine}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/contact" className="btn btn-main">Send an enquiry</Link>
              <a href={whatsappHref()} target="_blank" rel="noopener" className="btn btn-plain"><WhatsAppIcon /> WhatsApp us</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
