import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ProductPicker } from "~/components/ProductPicker";
import { brand } from "~/config/brand";
import { BoxIcon, MailIcon, PersonIcon, PhoneIcon, PinIcon, TickIcon, WhatsAppIcon } from "~/components/icons";
import { Picture } from "~/components/ProductImage";
import { mailtoFor, submitEnquiry, whatsappFor, type Enquiry, type Want } from "~/lib/enquiry";
import { checkPhone, checkPostcode } from "~/lib/validate";

type Errors = Partial<Record<keyof Enquiry, string>>;
type Via = "whatsapp" | "email";
type State = { step: "editing" | "working" } | { step: "sent" } | { step: "handed"; via: Via; href: string } | { step: "failed" };

const wants: { id: Want; name: string; what: string; image: string }[] = [
  { id: "sense", name: "Sense", what: "Soil, water, weather, livestock", image: "4g-soil-sensor-close" },
  { id: "weigh", name: "Weigh", what: "Scales, load cells, checkweighers", image: "industrial-bench-scales" },
  { id: "teach", name: "Teach", what: "Robots, PLCs, electronics, CNC", image: "humanoid-robot" },
  { id: "control", name: "Control", what: "Irrigation, filling, power factor", image: "solenoid-valve-close" },
];
const order: (keyof Enquiry)[] = ["name", "phone", "postcode", "message"];

function validate(e: Enquiry): Errors {
  const x: Errors = {};
  if (e.name.trim().length < 2) x.name = "Enter your name.";
  if (!e.phone.trim()) x.phone = "Enter a phone number so we can call you back.";
  else if (!checkPhone(e.phone).ok) x.phone = "Check the number. Use an Australian or New Zealand number, such as 0412 345 678 or +64 21 123 4567.";
  if (e.postcode?.trim() && !checkPostcode(e.postcode)) x.postcode = "Postcodes have four digits, such as 3978.";
  if (e.message.trim().length < 5) x.message = "Tell us what you want to sense, weigh, teach or control.";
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
  }, [state]);

  const set = (k: keyof Enquiry) => (e: { target: { value: string } }) => {
    const next = { ...v, [k]: e.target.value };
    setV(next);
    if (errors[k]) setErrors((o) => ({ ...o, [k]: validate(next)[k] }));
  };

  /** WhatsApp opens beside this page, so what was typed stays here and can go by email as well. */
  function send(via: "whatsapp") {
    const href = whatsappFor(v);
    window.open(href, "_blank", "noopener");
    setState({ step: "handed", via, href });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(v);
    setErrors(found);
    const first = order.find((k) => found[k]);
    if (first) return (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
    if (((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value !== "email") return send("whatsapp");
    setState({ step: "working" });
    try {
      const r = await submitEnquiry(v);
      setState(r.status === "sent" ? { step: "sent" } : { step: "handed", via: "email", href: r.href });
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
  const err = (k: keyof Enquiry) => (errors[k] ? <p id={`${id}-${k}-error`} className="mt-1.5 font-medium text-bad">{errors[k]}</p> : null);

  return (
      <form ref={form} onSubmit={onSubmit} noValidate className="ask">
        <div className="ask-top" role="radiogroup" aria-labelledby={`${id}-want`}>
          <p id={`${id}-want`} className="subtitle">What do you want to do? <span className="text-base font-normal tracking-normal text-quiet">(optional)</span></p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {wants.map((w) => (
              <label key={w.id} className="want">
                <input type="radio" name="want" value={w.id} checked={v.want === w.id} onChange={() => setV((o) => ({ ...o, want: w.id }))} className="sr-only" />
                <span className="want-pic studio"><Picture name={w.image} alt="" sizes="11rem" className="h-full w-full object-contain" /></span>
                <span className="want-words"><b>{w.name}</b><small>{w.what}</small></span>
                <span className="want-tick" aria-hidden="true"><TickIcon width={16} height={16} strokeWidth={3} /></span>
              </label>
            ))}
          </div>
        </div>
        <div className="p-5 sm:p-7">
        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-6">
          <div className="sm:col-span-3">{label("name", "Name")}<div className="ask-in"><PersonIcon /><input {...props("name")} autoComplete="name" required /></div>{err("name")}</div>
          <div className="sm:col-span-3">{label("phone", "Phone")}<div className="ask-in"><PhoneIcon /><input {...props("phone")} type="tel" inputMode="tel" autoComplete="tel" required /></div>{err("phone")}</div>
          <div className="sm:col-span-4">
            {label("product", "Product", true)}
            <div className="ask-in"><BoxIcon /><ProductPicker id={`${id}-product`} value={v.product ?? ""} onChange={(name) => set("product")({ target: { value: name } })} /></div>
          </div>
          <div className="sm:col-span-2">{label("postcode", "Postcode", true)}<div className="ask-in"><PinIcon /><input {...props("postcode")} inputMode="numeric" autoComplete="postal-code" maxLength={4} /></div>{err("postcode")}</div>
          <div className="sm:col-span-6">{label("message", "Tell us about the job")}<textarea {...props("message")} rows={3} required />{err("message")}</div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button type="submit" value="whatsapp" className="btn btn-whatsapp !min-h-13"><WhatsAppIcon /> Send on WhatsApp</button>
          <button type="submit" value="email" className="btn btn-plain !min-h-13" disabled={state.step === "working"}><MailIcon /> {state.step === "working" ? "One moment" : "Send by email"}</button>
        </div>
        <p className="mt-3 text-[0.94rem] leading-snug text-quiet">Your message opens there with everything filled in. You press send. {brand.legalName} uses your details only to answer you and supply what you ask for. Read our <Link to="/privacy" target="_blank" className="link">privacy policy<span className="sr-only"> (opens in a new tab)</span></Link>.</p>
        <div ref={result} tabIndex={-1} aria-live="polite" className="outline-none">
          {state.step === "handed" && (
            <div className="arrive mt-6 border-t-[3px] border-ink pt-4">
              <p className="text-lg font-semibold">One step left: press send in {state.via === "whatsapp" ? "WhatsApp" : "your email app"}.</p>
              <p className="mt-1">Your message should be open there. If nothing opened, {state.via === "whatsapp" ? <a className="link" href={state.href} target="_blank" rel="noopener">open WhatsApp again</a> : <><a className="link" href={state.href}>try again</a> or write to <a className="link break-all" href={`mailto:${brand.email}`}>{brand.email}</a></>}, or call <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>.</p>
              <p className="mt-4">{state.via === "whatsapp"
                ? <a className="btn btn-plain" href={mailtoFor(v)}><MailIcon /> Send it by email too</a>
                : <a className="btn btn-plain" href={whatsappFor(v)} target="_blank" rel="noopener"><WhatsAppIcon /> Send it on WhatsApp too</a>}</p>
            </div>
          )}
          {state.step === "sent" && (
            <div className="arrive mt-6 border-t-[3px] border-ink pt-4">
              <p className="text-lg font-semibold">Your enquiry has been sent.</p><p className="mt-1">We will call you on {v.phone}.</p>
            </div>
          )}
          {state.step === "failed" && (
            <div className="mt-6 border-t-[3px] border-bad pt-4">
              <p className="text-lg font-semibold text-bad">Your enquiry was not sent.</p>
              <p className="mt-1">What you wrote is still here. <a className="link" href={mailtoFor(v)}>Send it by email instead</a>, or call <a className="link whitespace-nowrap" href={brand.phoneHref}>{brand.phone}</a>.</p>
            </div>
          )}
        </div>
        </div>
      </form>
  );
}
