import { useRef } from "react";
import { EnquireBand } from "~/components/Enquire";
import { Groups, type Group } from "~/components/Groups";
import { PageHero } from "~/components/PageHero";
import { Goods } from "~/components/Goods";
import { countOf, SubCategories } from "~/components/SubCategories";
import { pick } from "~/data";
import { mainCategories } from "~/data/categories";
import { useArrivals } from "~/lib/motion";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Training labs: robotics, PLC, CNC, Industry 4.0 and simulators",
    description: "Hands-on training equipment for universities, TAFEs and industry: robot cells, PLC kits, CNC and welding simulators, digital twins and 3D printers.",
    path: "/solutions/education",
    jsonLd: [breadcrumb([["Home", "/"], ["Education", "/solutions/education"]])],
  });

/** From the featured products of a main category to everything in it. */
const to = (id: string) => { const m = mainCategories.find((c) => c.id === id)!; return [[`All ${countOf(...m.subs.map((s) => s.id))} in ${m.name}`, `/products?range=education&group=${id}`]] as const; };
const groups: Group[] = [
  { id: "factory", name: "Factory skills", ask: "Can they run a real machine on day one?", text: "Learners wire, program and fix the same PLCs, drives, valves and sensors they will meet at work. Every kit is a working piece of plant, sized for a classroom.", links: to("automation"), items: pick("plc-hmi-training-kit", "advanced-plc-hmi-training-kit", "electro-pneumatic-trainer-kit", "electro-hydraulic-trainer-kit") },
  { id: "robots", name: "Robots", ask: "Who will program the robots?", text: "Robot arms, cobots, self-driving carriers and humanoids, in safe cells with their own control panel. Most come with a digital twin, so a program can be tried in software first.", links: to("robotics"), items: pick("smart-factory-digital-twin", "cobot-training-cell", "humanoid-robot", "scara-robot-training-cell", "mobile-robots") },
  { id: "simulators", name: "Simulators", ask: "How do you practise without the risk?", text: "Cut metal, lay a weld or step inside an engine with nothing to break and nothing to waste. Learners make their mistakes here, and the simulator shows them why.", links: to("simulators"), items: pick("cnc-simulation-lab", "vr-welding-simulator") },
  { id: "making", name: "Making", ask: "Can they build what they design?", text: "Go from a drawing to a part in your hand. Print in resin, metal or plastic, or mill a circuit board without sending it away.", links: to("fabrication"), items: pick("3d-printers", "pcb-milling-prototype-machine") },
];

export default function Education() {
  const page = useRef<HTMLDivElement>(null);
  useArrivals(page, "");
  return (
    <div ref={page}>
      <PageHero title="Training labs for the work ahead" lead="Robots, PLCs and simulators that learners can touch, program and get wrong safely. For universities, TAFEs, schools and training centres." tone="navy" picture={<Goods items={["humanoid-robot", "electro-pneumatic-trainer-kit"]} alt="Humanoid robot beside a pneumatics training bench" priority />}>
        <a href="#categories" className="btn btn-plain mt-6">See all categories</a>
      </PageHero>
      <SubCategories range="education" />
      <Groups groups={groups} />
      <EnquireBand title="Tell us what you teach. We will help you plan the lab." />
    </div>
  );
}
