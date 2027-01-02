import { useRef } from "react";
import { EnquireBand } from "~/components/Enquire";
import { GroupNav, Groups, type Group } from "~/components/Groups";
import { PageHero } from "~/components/PageHero";
import { Goods } from "~/components/Goods";
import { pick } from "~/data";
import { categoryName } from "~/data/categories";
import { useArrivals } from "~/lib/motion";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Training labs: robotics, PLC, CNC, Industry 4.0 and electronics",
    description: "Hands-on training equipment for universities, TAFEs and industry: robot cells, PLC kits, CNC and welding simulators, digital twins, FPGA and IoT boards.",
    path: "/solutions/education",
    jsonLd: [breadcrumb([["Home", "/"], ["Education", "/solutions/education"]])],
  });

const to = (...ids: string[]) => ids.map((id) => [categoryName(id), `/products?category=${id}`] as const);
const groups: Group[] = [
  { id: "factory", name: "Factory skills", ask: "Can they run a real machine on day one?", text: "Learners wire, program and fix the same PLCs, drives, valves and sensors they will meet at work. Every kit is a working piece of plant, sized for a classroom.", links: to("ed-automation", "ed-mechatronics", "ed-pneumatics", "ed-hydraulics", "ed-process"), items: pick("plc-hmi-training-kit", "advanced-plc-hmi-training-kit", "electro-pneumatic-trainer-kit", "electro-hydraulic-trainer-kit") },
  { id: "robots", name: "Robots", ask: "Who will program the robots?", text: "Robot arms, cobots, self-driving carriers and humanoids, in safe cells with their own control panel. Most come with a digital twin, so a program can be tried in software first.", links: to("ed-robotics", "ed-industry-4", "ed-ai"), items: pick("smart-factory-digital-twin", "cobot-training-cell", "humanoid-robot", "scara-robot-training-cell", "mobile-robots") },
  { id: "simulators", name: "Simulators", ask: "How do you practise without the risk?", text: "Cut metal, lay a weld or step inside an engine with nothing to break and nothing to waste. Learners make their mistakes here, and the simulator shows them why.", links: to("ed-cnc", "ed-welding", "ed-ar-vr", "ed-e-mobility"), items: pick("cnc-simulation-lab", "vr-welding-simulator") },
  { id: "electronics", name: "Electronics", ask: "What is happening on the board?", text: "Boards with the screen, keypad, sensors and motor drivers already fitted, so a class can start on the code. They run from a first 8051 program to FPGA design and live video.", links: to("ed-microcontroller", "ed-embedded", "ed-iot", "ed-dsp", "ed-vlsi"), items: pick("arduino-iot-trainer", "stm32f407-cortex-m4-board", "artix-7-fpga-board", "8051-development-board-pro") },
  { id: "making", name: "Making", ask: "Can they build what they design?", text: "Go from a drawing to a part in your hand. Print in resin, metal or plastic, or mill and plate a circuit board without sending it away.", links: to("ed-fabrication", "ed-pcb-making", "ed-pcb-prototyping", "ed-idea"), items: pick("3d-printers", "pcb-milling-machine") },
];

export default function Education() {
  const page = useRef<HTMLDivElement>(null);
  useArrivals(page, "");
  return (
    <div ref={page}>
      <PageHero title="Training labs for the work ahead" lead="Robots, PLCs, simulators and electronics that learners can touch, program and get wrong safely. For universities, TAFEs, schools and training centres." tone="navy" picture={<Goods items={["humanoid-robot", "electro-pneumatic-trainer-kit"]} alt="Humanoid robot beside a pneumatics training bench" priority />}>
        <GroupNav groups={groups} />
      </PageHero>
      <Groups groups={groups} />
      <EnquireBand title="Tell us what you teach. We will help you plan the lab." />
    </div>
  );
}
