import { ClosingScene, NextSteps } from "~/components/Closing";
import { useSearchParams } from "react-router";
import { EnquiryForm } from "~/components/EnquiryForm";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "~/components/icons";
import { brand, locationLine, locationShort, whatsappHref } from "~/config/brand";
import { getProduct } from "~/data";
import { useHydrated } from "~/lib/hooks";
import { breadcrumb, organisation, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Contact us about smart sensors and digital scales",
    description: `Call ${brand.phone} or send an enquiry about farm sensors, weather stations, industrial scales and load cells. ${brand.name}, ${locationShort}.`,
    path: "/contact",
    jsonLd: [organisation, breadcrumb([["Home", "/"], ["Contact", "/contact"]])],
  });

export default function Contact() {
  const [params] = useSearchParams();
  const product = useHydrated() ? getProduct(params.get("product")) : undefined;
  return (
    <div className="closing bleed pb-10 lg:pb-14">
      <ClosingScene />
      <div className="wrap grid gap-x-14 gap-y-10 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pt-16">
        <div>
          <h1 className="display">Tell us what you want to sense, weigh or control</h1>
          <p className="lead mt-6">{product ? `You are asking about the ${product.name}. ` : ""}Calling is the quickest way to talk technology. If you would rather write, fill in the form and send it on WhatsApp or by email.</p>
          <address className="mt-8 not-italic">
            <div className="flex flex-wrap gap-3"><a href={brand.phoneHref} className="btn btn-main !min-h-14 !px-7 text-[1.25rem]"><PhoneIcon /> Call {brand.phone}</a>
            <a href={whatsappHref(product?.name)} target="_blank" rel="noopener" className="btn btn-plain !min-h-14 !px-7 text-[1.25rem]"><WhatsAppIcon /> WhatsApp</a></div>
            <p className="mt-5"><a href={`mailto:${brand.email}`} className="link inline-flex min-h-11 items-center gap-2.5 break-all"><MailIcon className="shrink-0" /> {brand.email}</a></p>
            <p className="flex min-h-11 items-center gap-2.5"><PinIcon /> {locationLine}</p>
          </address>
          <NextSteps className="mt-8" />
        </div>
        <section aria-label="Enquiry form"><EnquiryForm initialProduct={product?.name} /></section>
      </div>
    </div>
  );
}
