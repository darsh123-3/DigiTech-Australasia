import { Link } from "react-router";
import { PlainPage, type Section } from "~/components/PlainPage";
import { brand, legalLine, locationLine } from "~/config/brand";
import { seo } from "~/lib/seo";

export const meta = () => seo({ title: "Terms of use", description: `Terms for using the ${brand.name} website, its product information, pictures and catalogues.`, path: "/terms" });

const sections: Section[] = [
  { id: "about", title: "About these terms", body: <>
    <p>This website is run by {legalLine}, {locationLine}. By using it, you agree to these terms. If you do not agree, please do not use it.</p>
  </> },
  { id: "products", title: "Product information", body: <>
    <p>Descriptions, figures and pictures on this website and in our PDF catalogues come from the makers of the products. They may change, and a product may look different from its picture. Readings on screens in the pictures are examples.</p>
    <p>The information is general. It does not take your job or site into account. Please confirm anything that matters to you with us before you order.</p>
  </> },
  { id: "orders", title: "Quotes and orders", body: <>
    <p>You cannot buy on this website, and nothing on it is an offer to sell. An order is agreed only when we confirm it with you in writing. The price, delivery and any warranty are set out then.</p>
  </> },
  { id: "approvals", title: "Australian approvals", body: <>
    <p>Unless a product page says an approval is confirmed, do not assume the product has it. This includes approval to buy or sell by weight, electrical and radio compliance, and use in hazardous areas. Marks that can be seen on a product in a picture are not a statement by us that it is approved in Australia.</p>
  </> },
  { id: "consumer-rights", title: "Your consumer rights", body: <>
    <p>Goods and services can come with guarantees that cannot be excluded under the Australian Consumer Law. Nothing in these terms excludes, restricts or changes those guarantees, or any other right the law does not allow us to exclude.</p>
    <p>You can read about them at <a className="link" href="https://www.accc.gov.au/consumers">accc.gov.au</a>.</p>
  </> },
  { id: "copyright", title: "Copyright", body: <>
    <p>© {__BUILD_YEAR__} {brand.legalName}. All rights reserved.</p>
    <p>The {brand.name} name and logo, and the text, design and catalogues of this website, belong to us or are used with permission. Other product names, trade marks and photos belong to their owners.</p>
    <p>You may view, save and print pages and PDFs for your own use, or to share inside your organisation when you are choosing a product. For anything else, such as copying them to another website or selling them, ask us in writing first. This does not limit uses the Copyright Act 1968 (Cth) allows.</p>
  </> },
  { id: "pictures", title: "Pictures of places", body: <>
    <p>Pictures of fields, factories and labs are general photos. Products have been placed in front of some of them. They do not show our customers or our own sites.</p>
  </> },
  { id: "using-the-site", title: "Using this website", body: <>
    <p>Please do not use this website to break the law, spread harmful software, or try to get into or overload its systems.</p>
  </> },
  { id: "links", title: "Links to other websites", body: <>
    <p>Some links open services we do not run, such as WhatsApp. Their own terms and privacy policies apply there.</p>
  </> },
  { id: "our-responsibility", title: "Our responsibility", body: <>
    <p>We take care to keep this website correct and working, but we cannot promise that it will always be available or free of mistakes. Tell us if you find one and we will look into it.</p>
    <p>As far as the law allows, we are not responsible for loss caused by relying on general information here without confirming it with us. This does not affect your consumer rights above.</p>
  </> },
  { id: "privacy", title: "Privacy", body: <>
    <p>Our <Link className="link" to="/privacy">privacy policy</Link> explains how we handle personal information.</p>
  </> },
  { id: "changes-and-law", title: "Changes and law", body: <>
    <p>We may change these terms. The terms on this page on the day you use the website are the ones that apply. The law of Victoria, Australia applies to them, and its courts can decide any dispute.</p>
  </> },
  { id: "questions", title: "Questions", body: <>
    <p>Write to <a className="link wrap-break-word" href={`mailto:${brand.email}`}>{brand.email}</a> or call <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>.</p>
  </> },
];

export default function Terms() {
  return <PlainPage title="Terms of use" lead="What you can rely on here, what to confirm with us first, and how you may use our pages and catalogues." updated="2 January 2027" sections={sections} />;
}
