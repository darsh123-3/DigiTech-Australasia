import { useSearchParams } from "react-router";
import { EnquiryForm } from "~/components/EnquiryForm";
import { Fact } from "~/components/Placeholder";
import { brand, location } from "~/config/brand";
import { getProduct } from "~/data";
import { useHydrated } from "~/lib/hooks";
import { breadcrumb, organisation, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Contact us about sensors, scales and load cells",
    description: `Call ${brand.phone} or send an enquiry about farm sensors, weather stations, industrial scales and load cells. ${brand.name}, Lyndhurst, Victoria.`,
    path: "/contact",
    jsonLd: [organisation, breadcrumb([["Home", "/"], ["Contact", "/contact"]])],
  });

export default function Contact() {
  const [params] = useSearchParams();
  const product = useHydrated() ? getProduct(params.get("product")) : undefined;
  return (
    <div className="bg-linear-to-b from-mist to-[#dfe6e8] pb-24">
      <div className="wrap grid gap-x-14 gap-y-10 pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pt-40">
        <div>
          <h1 className="display">Tell us what you need measured</h1>
          <p className="lead mt-6">{product ? `You are asking about the ${product.name}. ` : ""}Calling is quickest. If you would rather write, use the form.</p>
          <address className="mt-8 not-italic">
            <a href={brand.phoneHref} className="btn btn-main text-[1.3rem]">Call {brand.phone}</a>
            <p className="mt-6"><a href={`mailto:${brand.email}`} className="link inline-flex min-h-11 items-center break-all">{brand.email}</a></p>
            <p className="mt-1">{location}</p>
            <Fact label="WhatsApp" value={brand.whatsapp} />
          </address>
        </div>
        <section aria-label="Enquiry form"><EnquiryForm initialProduct={product?.name} /></section>
      </div>
    </div>
  );
}
