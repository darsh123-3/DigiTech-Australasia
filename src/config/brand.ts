/**
 * Every brand fact in one place. Leave a value empty until it is confirmed: the site then
 * says nothing about it. README.md lists what is still open.
 */
// Still to be confirmed: how the company relates to the two makers of the products (see docs/PLAN.md).
export const brand = {
  name: "DigiTech Australasia",
  wordmark: ["DigiTech", "Australasia"],
  legalName: "DigiTech Australasia Pty Ltd",
  domain: "digitechaustralasia.com",
  url: "https://digitechaustralasia.com",
  phone: "+61 494 652 185",
  phoneHref: "tel:+61494652185",
  phoneE164: "+61494652185",
  email: "sales@digitechaustralasia.com",
  address: { street: "71 Evica Road", suburb: "Clyde North", state: "VIC", postcode: "3978", country: "Australia" },
  /** The client sent the full address to be shown on 02/01/2027. false shows only the suburb. */
  showStreetAddress: true,
  market: "Australia first, then the wider Australasia region",
  /** Not confirmed yet. Shown in the footer once filled in. */
  abn: "" as string,
  /** The main number. The client uses it for WhatsApp too. */
  whatsapp: "61494652185",
  promise: "Smart sensing from paddock to pack.",
} as const;

/** Opens WhatsApp with a first line written, naming the product when there is one. The visitor presses send. */
export const whatsappHref = (product?: string) =>
  `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(product ? `Hello, I would like to know more about the ${product}.` : "Hello, I would like to ask about your products.")}`;

/** The company as it appears in the legal pages, with its ABN once that is filled in. */
export const legalLine = brand.abn ? `${brand.legalName} (ABN ${brand.abn})` : brand.legalName;

export const locationShort = `${brand.address.suburb}, Victoria`;
export const location = brand.showStreetAddress
  ? `${brand.address.street}, ${brand.address.suburb} ${brand.address.state} ${brand.address.postcode}, ${brand.address.country}`
  : locationShort;

/** The same for the pages: suburb, state and postcode never break over two lines. */
export const locationLine = location.replace(/[^,]*\d{4}(?=,)/, (part) => " " + part.trim().replaceAll(" ", "\u00a0"));
