/**
 * Every brand fact in one place. A value still in [square brackets] is hidden on
 * the live site and shown as a marked placeholder in development.
 */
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
  abn: "[to be confirmed]",
  whatsapp: "[to be confirmed: is WhatsApp active on this number?]",
  relationship:
    "[to be confirmed: how DigiTech Australasia relates to FZ Evergreen Agro Tech and Weightec Automations, e.g. distributor, partner, same group]",
  promise: "From paddock to pack, measured.",
} as const;

export const isPlaceholder = (v: string) => v.trim().startsWith("[");

export const locationShort = "Lyndhurst, Victoria";
export const location = brand.showStreetAddress
  ? `${brand.address.street}, ${brand.address.suburb} ${brand.address.state} ${brand.address.postcode}, ${brand.address.country}`
  : locationShort;
