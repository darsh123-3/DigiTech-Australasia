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
  phone: "0419 382 000",
  phoneHref: "tel:+61419382000",
  phoneE164: "+61419382000",
  email: "kvjoshi.digitech@gmail.com",
  address: { street: "3 Bluemist Circuit", suburb: "Lyndhurst", state: "VIC", postcode: "3975", country: "Australia" },
  /** Keep false until the client approves showing the full street address. */
  showStreetAddress: false,
  market: "Australia first, then the wider Australasia region",
  /** Not confirmed yet. Shown in the footer once filled in. */
  abn: "" as string,
  /** Confirmed by the client on 31/12/2026: the main number is on WhatsApp. */
  whatsapp: "61419382000",
  promise: "Smart sensing from paddock to pack.",
} as const;

/** Opens WhatsApp with a first line written, naming the product when there is one. The visitor presses send. */
export const whatsappHref = (product?: string) =>
  `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(product ? `Hello, I would like to know more about the ${product}.` : "Hello, I would like to ask about your products.")}`;

export const locationShort = "Lyndhurst, Victoria";
export const location = brand.showStreetAddress
  ? `${brand.address.street}, ${brand.address.suburb} ${brand.address.state} ${brand.address.postcode}, ${brand.address.country}`
  : locationShort;
