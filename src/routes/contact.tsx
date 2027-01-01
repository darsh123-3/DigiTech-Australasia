import { useSearchParams } from "react-router";
import { EnquiryForm } from "~/components/EnquiryForm";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "~/components/icons";
import { brand, location, whatsappHref } from "~/config/brand";
import { getProduct } from "~/data";
import { useHydrated } from "~/lib/hooks";
import { breadcrumb, organisation, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Contact us about smart sensors and digital scales",
    description: `Call ${brand.phone} or send an enquiry about farm sensors, weather stations, industrial scales and load cells. ${brand.name}, Lyndhurst, Victoria.`,
    path: "/contact",
    jsonLd: [organisation, breadcrumb([["Home", "/"], ["Contact", "/contact"]])],
  });

const next = ["We read what you want to sense, weigh or control.", "We match the technology to the job.", "We tell you what we would still need to confirm."];

export default function Contact() {
  const [params] = useSearchParams();
  const product = useHydrated() ? getProduct(params.get("product")) : undefined;
  return (
    <div className="field-hot bleed rounded-panel pb-12 lg:pb-16">
      <div className="wrap grid gap-x-14 gap-y-10 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pt-16">
        <div>
          <h1 className="display">Tell us what you want to sense, weigh or control</h1>
          <p className="lead mt-6">{product ? `You are asking about the ${product.name}. ` : ""}Calling is the quickest way to talk technology. If you would rather write, fill in the form and send it on WhatsApp or by email.</p>
          <address className="mt-8 not-italic">
            <div className="flex flex-wrap gap-3"><a href={brand.phoneHref} className="btn btn-dark !min-h-14 !px-7 text-[1.25rem]"><PhoneIcon /> Call {brand.phone}</a>
            <a href={whatsappHref(product?.name)} target="_blank" rel="noopener" className="btn btn-plain !min-h-14 !px-7 text-[1.25rem]"><WhatsAppIcon /> WhatsApp</a></div>
            <p className="mt-5"><a href={`mailto:${brand.email}`} className="link inline-flex min-h-11 items-center gap-2.5 break-all"><MailIcon className="shrink-0" /> {brand.email}</a></p>
            <p className="flex min-h-11 items-center gap-2.5"><PinIcon /> {location}</p>
          </address>
          <div className="mt-8 border-t border-white/30 pt-6 max-lg:hidden">
            <h2 className="subtitle">What happens next</h2>
            <ol className="next">{next.map((t) => <li key={t}>{t}</li>)}</ol>
          </div>
        </div>
        <section aria-label="Enquiry form"><EnquiryForm initialProduct={product?.name} /></section>
      </div>
    </div>
  );
}
