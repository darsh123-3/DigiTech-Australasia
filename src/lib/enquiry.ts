import { brand } from "~/config/brand";

export type Want = "sense" | "weigh" | "teach" | "control";
export type Enquiry = { want?: Want; name: string; phone: string; postcode?: string; product?: string; message: string };

export type EnquiryResult =
  /** Really delivered to us. Only a working backend may return this. */
  | { status: "sent" }
  /** The visitor's email app was asked to open. Nothing has been sent yet. */
  | { status: "handed-to-email"; href: string };

export const enquirySubject = (product?: string) =>
  product ? `Enquiry: ${product}` : `Enquiry for ${brand.name}`;

/** The whole enquiry as plain text, the same for email and WhatsApp. */
const asText = (e: Partial<Enquiry>) => [
  e.message?.trim() || (e.product ? `Hello, I would like to know more about the ${e.product}.` : "Hello,"),
  "",
  e.want && `I want to: ${e.want}`,
  e.product && `Product: ${e.product}`,
  e.name && `Name: ${e.name.trim()}`,
  e.phone && `Phone: ${e.phone.trim()}`,
  e.postcode && `Postcode: ${e.postcode.trim()}`,
].filter((l, i) => i < 2 || !!l);

export const mailtoFor = (e: Partial<Enquiry>) =>
  `mailto:${brand.email}?subject=${encodeURIComponent(enquirySubject(e.product))}&body=${encodeURIComponent(asText(e).join("\r\n"))}`;

/** Opens a WhatsApp chat with us, the enquiry already written in it. The visitor presses send. */
export const whatsappFor = (e: Enquiry) =>
  `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent([`Enquiry for ${brand.name}`, "", ...asText(e)].join("\n"))}`;

/**
 * Replace the body of this function when a backend exists, for example:
 *
 *   const res = await fetch("/api/enquiry", { method: "POST", body: JSON.stringify(e) });
 *   if (!res.ok) throw new Error("Enquiry was not accepted");
 *   return { status: "sent" };
 *
 * Throwing shows the error state. Never return "sent" unless it really was.
 */
export async function submitEnquiry(e: Enquiry): Promise<EnquiryResult> {
  const href = mailtoFor(e);
  window.location.href = href;
  return { status: "handed-to-email", href };
}
