import { useRef } from "react";
import { EnquireBand } from "~/components/Enquire";
import { Goods } from "~/components/Goods";
import { Groups, type Group } from "~/components/Groups";
import { PageHero } from "~/components/PageHero";
import { countOf, SubCategories } from "~/components/SubCategories";
import { pick } from "~/data";
import { categoryName } from "~/data/categories";
import { useArrivals } from "~/lib/motion";
import { breadcrumb, seo } from "~/lib/seo";

export const meta = () =>
  seo({
    title: "Embedded systems: microcontroller, ARM, FPGA, DSP and IoT boards",
    description: "Development boards and lab machines for embedded systems: 8051, ATmega, PIC and ARM boards, FPGA and DSP boards, an IoT trainer and machines for making circuit boards.",
    path: "/solutions/embedded",
    jsonLd: [breadcrumb([["Home", "/"], ["Embedded", "/solutions/embedded"]])],
  });

const to = (...ids: string[]) => ids.map((id) => [countOf(id) > 1 ? `All ${countOf(id)} in the ${categoryName(id)}` : `See the ${categoryName(id)}`, `/products?category=${id}`] as const);
const groups: Group[] = [
  { id: "program", name: "Program", ask: "Ready to write your first program?", text: "Boards with the screen, keypad and motor drivers already fitted, so you can start on the code. Begin with an 8051 and move up to an ARM Cortex-M4.", links: to("ed-microcontroller", "ed-embedded"), items: pick("8051-development-board-pro", "atmega328-development-board", "stm32f407-cortex-m4-board", "lpc1768-cortex-m3-board") },
  { id: "connect", name: "Sense and connect", ask: "How does a board know what is going on?", text: "Give it senses, then give it a way to talk. The IoT trainer comes with its own set of sensors, Wi-Fi and Bluetooth. The small modules add tilt and load to a board you already have.", links: to("ed-iot"), items: pick("arduino-iot-trainer", "accelerometer-module", "load-cell-amplifier-module") },
  { id: "design", name: "Design", ask: "What if no ready-made chip does the job?", text: "Design your own. On an FPGA you lay out the digital hardware yourself. A DSP board works on sound and video as they arrive.", links: to("ed-vlsi", "ed-dsp"), items: pick("artix-7-fpga-board", "spartan-7-fpga-board", "spartan-3e-fpga-board", "tms320c6748-dsp-board") },
  { id: "make", name: "Make", ask: "Can you make the circuit board too?", text: "Mill it, plate the holes and press the layers together, all in your own lab. Your design never has to leave the building.", links: to("ed-pcb-prototyping"), items: pick("pcb-milling-machine", "plated-through-hole-system", "multilayer-pcb-press") },
];

export default function Embedded() {
  const page = useRef<HTMLDivElement>(null);
  useArrivals(page, "");
  return (
    <div ref={page}>
      <PageHero title="From first program to finished board" lead="Microcontroller, ARM, FPGA, DSP and IoT boards, and the machines to make your own. For labs, classrooms and product teams." tone="navy" picture={<Goods items={["microiot-ultimate", "micro8051-pro"]} alt="Arduino IoT trainer and 8051 development board" apart priority />}>
        <a href="#categories" className="btn btn-plain mt-6">See all categories</a>
      </PageHero>
      <SubCategories range="embedded" />
      <Groups groups={groups} />
      <EnquireBand title="Tell us what you want to build. We will help you choose the board." />
    </div>
  );
}
