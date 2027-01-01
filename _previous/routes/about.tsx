import { Link } from "react-router";
import { Fact } from "~/components/Placeholder";
import { Picture } from "~/components/ProductImage";
import { SignalLine } from "~/components/SignalLine";
import { brand, location } from "~/config/brand";
import { breadcrumb, organisation, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: `About ${brand.name}`,
    description: `${brand.name} is a new Australian company in Lyndhurst, Victoria. We supply connected sensors for farming and precision weighing for industry.`,
    path: "/about",
    jsonLd: [organisation, breadcrumb([["Home", "/"], ["About", "/about"]])],
  });

export default function About() {
  return (
    <>
      <div className="bg-linear-to-b from-mist to-noon">
        <div className="wrap pt-32 pb-12 lg:pt-40">
          <h1 className="display max-w-[15ch]">Two trades that belong together</h1>
          <p className="lead mt-6">{brand.name} is a new company in Lyndhurst, Victoria. We supply sensors that read the farm and scales that weigh what comes off it.</p>
        </div>
      </div>
      <div className="wrap grid items-end gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="pb-10 lg:col-span-5">
          <h2 className="title">Why both</h2>
          <div className="mt-5 space-y-4 text-[1.08rem]">
            <p>Growers usually buy moisture probes from one supplier and scales from another. Yet the two answer the same question from either end of the season: what did we get for what we put in?</p>
            <p>The work is alike, too. A soil probe and a load cell both sit in dirt, damp and heat, and both turn something physical into a number someone has to trust.</p>
            <p>So we put them under one roof. One phone number for the paddock, the shed and the plant.</p>
          </div>
        </div>
        <div className="relative lg:col-span-7">
          <Picture name="industrial-floor-scales" alt="Industrial floor scale" sizes="(min-width: 64rem) 56vw, 92vw" className="h-auto w-full" />
          <span className="plate-shadow !bottom-[-2%] !h-[7%]" />
        </div>
      </div>
      <SignalLine form="belt" />
      <section className="wrap grid gap-x-12 gap-y-6 py-14 lg:grid-cols-12 lg:py-24">
        <h2 className="title lg:col-span-5">The names behind the products</h2>
        <div className="measure space-y-4 text-[1.08rem] lg:col-span-7">
          <p>The farm range is made by FZ Evergreen Agro Tech and the weighing range by Weightec Automations. You will see their names on the devices in our photos.</p>
          <p>We tell you what we know and what we have yet to confirm. If an Australian approval matters for your job, ask us, and we will give you a straight answer before you order.</p>
          <Fact label="Relationship to the makers" value={brand.relationship} />
        </div>
      </section>
      <section className="bg-mist">
        <div className="wrap grid gap-x-12 gap-y-6 py-14 lg:grid-cols-12 lg:py-20">
          <h2 className="title lg:col-span-5">Talk to us</h2>
          <div className="lg:col-span-7">
            <p className="text-[clamp(2rem,4.6vw,3.6rem)] leading-tight font-bold" style={{ fontStretch: "112%" }}><a href={brand.phoneHref} className="underline-offset-8 hover:underline">{brand.phone}</a></p>
            <p className="mt-2"><a href={`mailto:${brand.email}`} className="link inline-flex min-h-11 items-center break-all">{brand.email}</a></p>
            <p className="mt-1">{location}</p>
            <Link to="/contact" viewTransition className="btn btn-main mt-6">Send an enquiry</Link>
          </div>
        </div>
      </section>
    </>
  );
}
