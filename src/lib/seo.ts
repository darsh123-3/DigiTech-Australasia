import { brand, locationShort } from "~/config/brand";

type Meta = { title: string; description: string; path: string; jsonLd?: object[]; noindex?: boolean };

export const abs = (path: string) => brand.url + (path === "/" ? "/" : path);

export function seo({ title, description, path, jsonLd = [], noindex }: Meta) {
  const full = title.includes(brand.name) ? title : `${title} | ${brand.name}`;
  return [
    { title: full },
    { name: "description", content: description },
    ...(noindex ? [{ name: "robots", content: "noindex" }] : [{ tagName: "link", rel: "canonical", href: abs(path) }]),
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:url", content: abs(path) },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: brand.name },
    { property: "og:locale", content: "en_AU" },
    { property: "og:image", content: abs("/og.png") },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: `${brand.name}: ${brand.promise}` },
    { name: "twitter:card", content: "summary_large_image" },
    ...jsonLd.map((j) => ({ "script:ld+json": { "@context": "https://schema.org", ...j } })),
  ];
}

export const organisation = {
  "@type": "Organization",
  "@id": abs("/#organisation"),
  name: brand.name,
  legalName: brand.legalName,
  url: abs("/"),
  logo: abs("/icon-512.png"),
  email: brand.email,
  telephone: brand.phoneE164,
  areaServed: "AU",
  address: brand.showStreetAddress
    ? { "@type": "PostalAddress", streetAddress: brand.address.street, addressLocality: brand.address.suburb, addressRegion: brand.address.state, postalCode: brand.address.postcode, addressCountry: "AU" }
    : { "@type": "PostalAddress", addressLocality: locationShort.split(",")[0], addressRegion: brand.address.state, addressCountry: "AU" },
};

export const breadcrumb = (items: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});
