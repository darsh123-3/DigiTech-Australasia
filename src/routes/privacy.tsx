import { Link } from "react-router";
import { PlainPage, type Section } from "~/components/PlainPage";
import { brand, legalLine, locationLine } from "~/config/brand";
import { seo } from "~/lib/seo";

export const meta = () => seo({ title: "Privacy policy", description: `What personal information ${brand.name} collects, why, who may see it, and how to see, correct or complain about it.`, path: "/privacy" });

const mail = <a className="link wrap-break-word" href={`mailto:${brand.email}`}>{brand.email}</a>;
const phone = <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>;

/** Covers each point of Australian Privacy Principle 1.4, and 1.7 on automated decisions. Keep it true: change it when the site or the way enquiries are handled changes. */
const sections: Section[] = [
  { id: "who-we-are", title: "Who we are", body: <>
    <p>This policy is from {legalLine}, {locationLine}. “We” and “us” mean this company.</p>
    <p>We handle personal information in line with the Privacy Act 1988 (Cth) and the Australian Privacy Principles.</p>
  </> },
  { id: "what-we-collect", title: "What we collect", body: <>
    <p>You can look at every page without telling us who you are. We collect what you choose to send us when you email, call or message us:</p>
    <ul>
      <li>your name, phone number and email address</li>
      <li>your postcode or delivery address</li>
      <li>your farm, business, school or other organisation</li>
      <li>what you want to measure, teach or control, and the products you ask about</li>
      <li>records of what you order from us and the help you ask for</li>
    </ul>
    <p>Please do not send us sensitive information, such as health details. We do not need it. If you leave out your contact details, we may not be able to answer you.</p>
  </> },
  { id: "how-we-collect", title: "How we collect it", body: <>
    <p>We collect it from you. The enquiry form on this website does not send or store anything by itself. It opens WhatsApp or your own email app, whichever you choose, with your message filled in. Nothing reaches us until you press send there.</p>
    <p>If someone else gives us your details, such as a person you work with, we use them only for the matter they were given for.</p>
  </> },
  { id: "why", title: "Why we use it", body: <>
    <p>We use your information to:</p>
    <ul>
      <li>answer your question and prepare a quote</li>
      <li>supply, deliver and support what you order</li>
      <li>keep the business records the law asks for</li>
    </ul>
    <p>We do not sell it. We send news or offers only if you have agreed to them, and you can stop them at any time.</p>
  </> },
  { id: "browser", title: "Cookies and your browser", body: <>
    <p>This website sets no cookies. It has no advertising trackers and no analytics. It keeps three small things in your own browser, and none of them is sent to us:</p>
    <ul>
      <li>how far down each page you had scrolled, so the back button returns you to the same place. This is cleared when you close the tab</li>
      <li>your choice of light or dark mode, if you make one</li>
      <li>how many rounds of products you have seen at the top of the home page, so your next visit shows you others</li>
    </ul>
    <p>You can clear them in your browser’s settings. The company that hosts this website may keep a technical record of visits, such as the internet address, time and page, to keep the site running and secure.</p>
  </> },
  { id: "who-sees-it", title: "Who else may see it", body: <>
    <p>We share personal information only where it is needed for the reasons above, or where the law requires it. It may be seen by:</p>
    <ul>
      <li>the companies that run our email, phone and website</li>
      <li>WhatsApp, if you choose to message us there. It handles your message under its own privacy policy</li>
      <li>couriers and installers, when you have ordered something</li>
      <li>the maker of a product, if only they can answer your question. We check with you before we pass on your name or contact details</li>
      <li>our accountants and other advisers</li>
    </ul>
  </> },
  { id: "overseas", title: "Information sent overseas", body: <>
    <p>Some of these companies may store or see information outside Australia. WhatsApp uses systems in the United States and other countries. Our email provider may also use systems overseas.</p>
    <p>Some products are made outside Australia. If we need to ask an overseas maker about your job, we will tell you which country they are in when we check with you.</p>
  </> },
  { id: "keeping-it-safe", title: "Keeping it safe", body: <>
    <p>We take reasonable steps to protect personal information from misuse, loss and access by people who should not see it. We keep it only as long as we need it for the reasons above or the law requires, and then delete it or remove what identifies you.</p>
    <p>If a data breach is likely to cause you serious harm, we will tell you and the Office of the Australian Information Commissioner.</p>
  </> },
  { id: "automated-decisions", title: "Automated decisions", body: <>
    <p>We do not use computer programs to make decisions about you. A person reads and answers every enquiry.</p>
  </> },
  { id: "your-details", title: "Seeing or correcting your details", body: <>
    <p>You can ask what we hold about you, and ask us to correct or delete it. Write to {mail} or call {phone}. Asking is free. We may need to check who you are first, and we aim to answer within 30 days. If we cannot do what you ask, we will tell you why in writing.</p>
  </> },
  { id: "complaints", title: "Complaints", body: <>
    <p>If you think we have mishandled your information, please write to {mail} and tell us what happened. We will look into it and aim to answer in writing within 30 days.</p>
    <p>If you are not satisfied with our answer, you can complain to the Office of the Australian Information Commissioner at <a className="link" href="https://www.oaic.gov.au/privacy/privacy-complaints">oaic.gov.au</a> or on <a className="link whitespace-nowrap" href="tel:1300363992">1300 363 992</a>.</p>
  </> },
  { id: "changes", title: "Changes to this policy", body: <>
    <p>When this policy changes, the new one appears on this page with a new date. If you need it in another form, such as on paper, ask us and we will send it free of charge. The <Link className="link" to="/terms">terms of use</Link> cover the rest of this website.</p>
  </> },
];

export default function Privacy() {
  return <PlainPage title="Privacy policy" lead="What we collect, why we need it, who may see it, and how you stay in control of it." updated="2 January 2027" sections={sections} />;
}
