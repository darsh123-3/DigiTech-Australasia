/** Accepts Australian mobiles, landlines, 13/1300/1800 numbers and +61, plus New Zealand numbers. */
export function checkPhone(raw: string): { ok: true; country: "AU" | "NZ" } | { ok: false } {
  const s = raw.replace(/[\s().-]/g, "");
  if (!/^\+?\d+$/.test(s)) return { ok: false };
  // Australia: 04/05 mobiles, 02/03/07/08 landlines, with 0, +61, 61, 0061 or +61(0)
  if (/^(?:0|(?:\+|00)?610?)(?:[45]\d{8}|[2378]\d{8})$/.test(s)) return { ok: true, country: "AU" };
  if (/^(?:1300|1800)\d{6}$/.test(s) || /^13\d{4}$/.test(s)) return { ok: true, country: "AU" };
  // New Zealand: +64 (or 0064), landline 3/4/6/7/9 + 7 digits, mobile 2x + 6 to 8 digits
  if (/^(?:\+|00)?640?(?:[34679][2-9]\d{6}|2\d{7,9})$/.test(s)) return { ok: true, country: "NZ" };
  // New Zealand written locally: 021 / 022 / 027 mobiles and 9-digit landlines
  if (/^02[0-9]\d{6,8}$/.test(s) && s.length !== 10) return { ok: true, country: "NZ" };
  if (/^02[1279]\d{7}$/.test(s)) return { ok: true, country: "NZ" };
  if (/^0[34679][2-9]\d{6}$/.test(s)) return { ok: true, country: "NZ" };
  return { ok: false };
}

/** Australian postcodes are 0200 to 9999; New Zealand ones are also four digits. */
export const checkPostcode = (raw: string) => /^\d{4}$/.test(raw.trim()) && Number(raw) >= 110;
