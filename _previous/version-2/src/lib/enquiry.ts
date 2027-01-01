import { brand } from "~/config/brand";

export type Enquiry = { name: string; phone: string; postcode?: string; product?: string; message: string };

export type EnquiryResult =
  /** Really delivered to us. Only a working backend may return this. */
  | { status: "sent" }
  /** The visitor's email app was asked to open. Nothing has been sent yet. */
  | { status: "handed-to-email"; href: string };

export const enquirySubject = (product?: string) =>
  product ? `Enquiry: ${product}` : `Enquiry for ${brand.name}`;

export function mailtoFor(e: Partial<Enquiry>): string {
  const body = [
    e.message?.trim() || (e.product ? `Hello, I would like to know more about the ${e.product}.` : "Hello,"),
    "",
    e.product && `Product: ${e.product}`,
    e.name && `Name: ${e.name}`,
    e.phone && `Phone: ${e.phone}`,
    e.postcode && `Postcode: ${e.postcode}`,
  ].filter((l, i) => i < 2 || !!l);
  return `mailto:${brand.email}?subject=${encodeURIComponent(enquirySubject(e.product))}&body=${encodeURIComponent(body.join("\r\n"))}`;
}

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
