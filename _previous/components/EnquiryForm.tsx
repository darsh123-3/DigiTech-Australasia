import { LazyMotion } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { brand } from "~/config/brand";
import { products } from "~/data";
import { categories } from "~/data/categories";
import { mailtoFor, submitEnquiry, type Enquiry } from "~/lib/enquiry";
import { checkPhone, checkPostcode } from "~/lib/validate";
import { motionFeatures } from "~/motion/features";
import { settleSpring } from "~/motion/tokens";

type Errors = Partial<Record<keyof Enquiry, string>>;
type State = { step: "editing" | "working" } | { step: "sent" } | { step: "handed"; href: string } | { step: "failed" };

const order: (keyof Enquiry)[] = ["name", "phone", "postcode", "message"];

function validate(e: Enquiry): Errors {
  const x: Errors = {};
  if (e.name.trim().length < 2) x.name = "Enter your name.";
  if (!e.phone.trim()) x.phone = "Enter a phone number so we can call you back.";
  else if (!checkPhone(e.phone).ok) x.phone = "Check the number. Use an Australian or New Zealand number, such as 0412 345 678 or +64 21 123 4567.";
  if (e.postcode?.trim() && !checkPostcode(e.postcode)) x.postcode = "Postcodes have four digits, such as 3975.";
  if (e.message.trim().length < 5) x.message = "Tell us what you want to measure or weigh.";
  return x;
}

const starter = (name?: string) => (name ? `I would like to know more about the ${name}.` : "");

export function EnquiryForm({ initialProduct }: { initialProduct?: string }) {
  const id = useId();
  const [v, setV] = useState<Enquiry>({ name: "", phone: "", postcode: "", product: initialProduct ?? "", message: starter(initialProduct) });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<State>({ step: "editing" });
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);

  // The product arrives from the address once the page is live.
  useEffect(() => {
    if (initialProduct) setV((o) => ({ ...o, product: initialProduct, message: o.message && o.message !== starter(o.product) ? o.message : starter(initialProduct) }));
  }, [initialProduct]);
  useEffect(() => {
    if (state.step === "sent" || state.step === "handed" || state.step === "failed") result.current?.focus();
  }, [state.step]);

  const set = (k: keyof Enquiry) => (e: { target: { value: string } }) => {
    const next = { ...v, [k]: e.target.value };
    setV(next);
    if (errors[k]) setErrors((o) => ({ ...o, [k]: validate(next)[k] }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(v);
    setErrors(found);
    const first = order.find((k) => found[k]);
    if (first) return (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
    setState({ step: "working" });
    try {
      const r = await submitEnquiry(v);
      setState(r.status === "sent" ? { step: "sent" } : { step: "handed", href: r.href });
    } catch {
      setState({ step: "failed" });
    }
  }

  const props = (k: keyof Enquiry) => ({
    id: `${id}-${k}`, name: k, value: v[k] ?? "", onChange: set(k), className: "field",
    "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${id}-${k}-error` : undefined,
  });
  const label = (k: keyof Enquiry, text: string, optional?: boolean) => (
    <label htmlFor={`${id}-${k}`} className="mb-1.5 block font-semibold">{text}{optional && <span className="font-normal text-quiet"> (optional)</span>}</label>
  );
  const err = (k: keyof Enquiry) => (errors[k] ? <p id={`${id}-${k}-error`} className="mt-1.5 font-medium text-[#8c231a]">{errors[k]}</p> : null);

  return (
    <LazyMotion features={motionFeatures}>
      <form ref={form} onSubmit={onSubmit} noValidate className="rounded-plate bg-noon p-5 text-ink sm:p-8">
        <div className="grid gap-x-5 gap-y-5 sm:grid-cols-6">
          <div className="sm:col-span-6">{label("name", "Name")}<input {...props("name")} autoComplete="name" required />{err("name")}</div>
          <div className="sm:col-span-4">{label("phone", "Phone")}<input {...props("phone")} type="tel" inputMode="tel" autoComplete="tel" required />{err("phone")}</div>
          <div className="sm:col-span-2">{label("postcode", "Postcode", true)}<input {...props("postcode")} inputMode="numeric" autoComplete="postal-code" maxLength={4} />{err("postcode")}</div>
          <div className="sm:col-span-6">
            {label("product", "Product", true)}
            <select {...props("product")}>
              <option value="">Not sure yet</option>
              {categories.map((c) => (
                <optgroup key={c.id} label={c.name}>
                  {products.filter((p) => p.category === c.id).map((p) => <option key={p.slug} value={p.name}>{p.name}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="sm:col-span-6">{label("message", "What do you want to measure or weigh?")}<textarea {...props("message")} rows={4} required />{err("message")}</div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="submit" className="btn btn-main" disabled={state.step === "working"}>{state.step === "working" ? "One moment" : "Write the email"}</button>
          <p className="max-w-[26em] text-[0.94rem] leading-snug text-quiet">This opens your email app with everything filled in. You press send.</p>
        </div>
        <div ref={result} tabIndex={-1} aria-live="polite" className="outline-none">
          {state.step === "handed" && (
            <m.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={settleSpring} className="mt-6 border-t-[3px] border-ink pt-4">
              <p className="text-lg font-semibold">Not sent yet: finish it in your email app.</p>
              <p className="mt-1">Your message should be open there, ready to send. If nothing opened, <a className="link" href={state.href}>try again</a>, write to <a className="link break-all" href={`mailto:${brand.email}`}>{brand.email}</a>, or call <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>.</p>
            </m.div>
          )}
          {state.step === "sent" && (
            <m.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={settleSpring} className="mt-6 border-t-[3px] border-eucalypt pt-4">
              <p className="text-lg font-semibold">Your enquiry has been sent.</p><p className="mt-1">We will call you on {v.phone}.</p>
            </m.div>
          )}
          {state.step === "failed" && (
            <div className="mt-6 border-t-[3px] border-[#a3271c] pt-4">
              <p className="text-lg font-semibold text-[#8c231a]">Your enquiry was not sent.</p>
              <p className="mt-1">What you wrote is still here. <a className="link" href={mailtoFor(v)}>Send it by email instead</a>, or call <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>.</p>
            </div>
          )}
        </div>
      </form>
    </LazyMotion>
  );
}
