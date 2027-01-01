import { Link } from "react-router";
import { brand, whatsappHref } from "~/config/brand";
import { ArrowIcon, WhatsAppIcon, PhoneIcon } from "./icons";

/** The closing call on every page that has no form of its own. */
export function EnquireBand({ title }: { title: string }) {
  return (
    <section className="field-hot bleed rounded-panel">
      <div className="wrap flex flex-wrap items-end justify-between gap-8 py-14 lg:py-20">
        <h2 className="display max-w-[17ch]">{title}</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className="btn btn-dark">Send an enquiry <ArrowIcon /></Link>
          <a href={brand.phoneHref} className="btn btn-plain"><PhoneIcon /> {brand.phone}</a>
          <a href={whatsappHref()} target="_blank" rel="noopener" className="btn btn-plain"><WhatsAppIcon /> WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
