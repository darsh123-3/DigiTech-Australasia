import { PlainPage } from "~/components/PlainPage";
import { brand } from "~/config/brand";
import { seo } from "~/lib/seo";

export const meta = () => seo({ title: "Terms of use", description: `Terms for using the ${brand.name} website.`, path: "/terms" });

export default function Terms() {
  return (
    <PlainPage title="Terms of use" updated="31/12/2026">
      <p>These terms cover your use of this website, run by {brand.legalName}.</p>
      <h2>Product information</h2>
      <p>Descriptions and figures come from the makers of the products. They may change. Please confirm anything that matters to your job with us before you order.</p>
      <p>Nothing on this website is an offer to sell. An order is agreed only when we confirm it with you in writing.</p>
      <h2>Australian approvals</h2>
      <p>Unless a product page says an approval is confirmed, do not assume the product has it. This includes approval to buy or sell by weight, electrical and radio compliance, and use in hazardous areas.</p>
      <h2>Demonstrations</h2>
      <p>Moving readings marked as a demo are illustrations. They do not come from a real device.</p>
      <h2>Names and pictures</h2>
      <p>Product names, logos and photos belong to their owners.</p>
      <h2>Your rights</h2>
      <p>Nothing here limits rights you have under the Australian Consumer Law or any other law that cannot be excluded.</p>
      <h2>Law</h2>
      <p>The law of Victoria, Australia applies to these terms.</p>
      <p>Questions? Write to <a className="link break-all" href={`mailto:${brand.email}`}>{brand.email}</a>.</p>
    </PlainPage>
  );
}
