import { PlainPage } from "~/components/PlainPage";
import { brand } from "~/config/brand";
import { seo } from "~/lib/seo";

export const meta = () => seo({ title: "Privacy", description: `How ${brand.name} handles the details you send us through this website.`, path: "/privacy" });

export default function Privacy() {
  return (
    <PlainPage title="Privacy" updated="31/12/2026">
      <p>This page explains what {brand.legalName} does with personal information that reaches us through this website.</p>
      <h2>What this website collects</h2>
      <p>The enquiry form does not send or store anything by itself. It opens your own email app with your message filled in, and nothing reaches us until you press send there.</p>
      <p>This website has no advertising trackers and no analytics. The only thing it keeps in your browser is how far down each page you had scrolled, so the back button returns you to the same place. That is cleared when you close the tab.</p>
      <h2>What you send us</h2>
      <p>If you email or call, we receive what you choose to tell us, such as your name, phone number, postcode and what you want to measure. We use it to answer you and to supply what you ask for. We do not sell it.</p>
      <h2>Who else may see it</h2>
      <p>Our email is provided by Google, so messages are stored on its systems, which may be outside Australia. If a question needs the maker of a product, we may ask them about it. We will check with you before we pass on your name or contact details.</p>
      <h2>Seeing or correcting your details</h2>
      <p>Ask us at any time what we hold about you, or ask us to correct or delete it. Write to <a className="link break-all" href={`mailto:${brand.email}`}>{brand.email}</a> or call <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>.</p>
      <h2>Complaints</h2>
      <p>Please tell us first so we can put it right. If you are not satisfied, you can contact the Office of the Australian Information Commissioner at <a className="link" href="https://www.oaic.gov.au">oaic.gov.au</a>.</p>
    </PlainPage>
  );
}
