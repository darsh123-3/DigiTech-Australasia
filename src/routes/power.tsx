import { useRef } from "react";
import { EnquireBand } from "~/components/Enquire";
import { Groups, type Group } from "~/components/Groups";
import { PageHero } from "~/components/PageHero";
import { Goods } from "~/components/Goods";
import { countOf, SubCategories } from "~/components/SubCategories";
import { pick } from "~/data";
import { useArrivals } from "~/lib/motion";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Power factor control: controllers, thyristor switches and reactors",
    description: "Power factor correction technology for factories and large buildings: automatic controllers, silent thyristor switches, detuned reactors, complete systems, SCADA and data modems.",
    path: "/solutions/power",
    jsonLd: [breadcrumb([["Home", "/"], ["Power control", "/solutions/power"]])],
  });

const all = (id: string, name: string) => [`All ${countOf(id)} ${name}`, `/products?category=${id}`] as const;
const groups: Group[] = [
  { id: "correct", name: "Correct", ask: "Are you paying for power you never use?", text: "Motors, welders and drives draw current that does no work, and some electricity tariffs charge for it. These controllers watch the supply and switch capacitors in and out to hold it on target. Choose a controller for your own panel, or a complete cabinet.", links: [all("pw-controllers", "power factor controllers"), ["Power factor systems", "/products?category=pw-systems"]], items: pick("spf-21yp-power-factor-controller", "spf-21x-power-factor-controller", "apf-09y-power-factor-controller", "power-factor-correction-system") },
  { id: "switch", name: "Switch", ask: "Does your load change by the second?", text: "A contactor bangs, sparks and wears out. A thyristor switch has no moving contacts, so it can follow a crane or a welder all day without a sound.", links: [all("pw-switches", "thyristor switches")], items: pick("tsc-26y-thyristor-switch", "tsc-i-thyristor-switch", "stc-15-solid-state-contactor", "tsc-m-thyristor-switch") },
  { id: "protect", name: "Protect and watch", ask: "What is wearing out your capacitors?", text: "Drives and rectifiers put harmonics on the supply, and capacitors suffer first. A detuned reactor shields them. A modem and a web dashboard tell you how every panel is doing.", links: [["Detuned reactors", "/products?category=pw-reactors"], ["SCADA system", "/products?category=pw-monitoring"], ["Data modems", "/products?category=pw-modems"]], items: pick("detuned-reactor", "4g-data-modem", "cloud-power-monitoring") },
];

const steps: [string, string][] = [
  ["Measure", "The controller reads voltage and current, and works out how much of the current does no work."],
  ["Switch", "It adds just enough capacitor to cancel that part out, one step at a time."],
  ["Hold", "As machines start and stop, it adds and removes steps to keep the supply on target."],
];

export default function Power() {
  const page = useRef<HTMLDivElement>(null);
  useArrivals(page, "");
  return (
    <div ref={page}>
      <PageHero title="Get more work from the same power" lead="Controllers, switches and reactors that keep your power factor on target, and the links to watch it all from your desk." tone="hot" picture={<Goods items={["spf-21y", "tsc-26y", "stc-15"]} alt="Power factor controller, thyristor switch and solid-state contactor" clay priority />}>
        <a href="#categories" className="btn btn-plain mt-6">See all categories</a>
      </PageHero>
      <SubCategories range="power" />
      <section aria-labelledby="how" className="wrap pt-2 lg:pt-4">
        <h2 id="how" className="title" data-in>How power factor control works</h2>
        <ol className="cell-steps">{steps.map(([a, b]) => <li key={a} data-in><h3 className="subtitle">{a}</h3><p className="mt-1.5 text-quiet">{b}</p></li>)}</ol>
      </section>
      <Groups groups={groups} />
      <EnquireBand title="Tell us about your load. We will match the control to it." />
    </div>
  );
}
