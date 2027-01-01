import { useRef, type FocusEvent } from "react";
import { Stage, type StageProps } from "~/components/Stage";

const scenes: StageProps[] = [
  { word: "Soil", tone: "leaf", image: "multi-depth-soil-sensor", alt: "", line: "One probe, several depths. See how far the water has really soaked in.", to: "/products/multi-depth-soil-sensor", link: "Multi-Depth Soil Sensor" },
  { word: "Belt", tone: "marigold", image: "belt-weighers", alt: "", line: "Weigh without stopping. The frame sits inside your conveyor and counts the tonnes as they pass.", to: "/products/belt-weighers", link: "Belt Weigher" },
  { word: "Hook", tone: "steel", image: "crane-scales", alt: "", line: "Hang the scale between the hook and the load, and lift.", to: "/products/crane-scales", link: "Crane Scale", hang: true },
  { word: "Floor", tone: "wheat", image: "industrial-floor-scales", alt: "", line: "Wheel it on, read it, wheel it off. Low steel platforms for pallets, bins and drums.", to: "/products/industrial-floor-scales", link: "Industrial Floor Scale" },
  { word: "Pack", tone: "pine", image: "showcase-checkweigher", alt: "", line: "Every pack crosses the scale on its way to the carton. The light and the heavy are pushed aside.", to: "/products/online-checkweighers", link: "Online Checkweigher" },
];

/** Colour panels that slide over one another. Ordinary scrolling and CSS only. */
export function Showcase() {
  const stack = useRef<HTMLDivElement>(null);
  // Tabbing to a link whose panel is covered brings that panel back.
  const reveal = (e: FocusEvent) => {
    if (!e.target.matches(":focus-visible")) return;
    const panels = [...stack.current!.children] as HTMLElement[];
    const i = panels.findIndex((p) => p.contains(e.target));
    if (i < 0 || getComputedStyle(panels[i]!).position !== "sticky") return;
    const top = panels.slice(0, i).reduce((h, p) => h + p.offsetHeight, 0);
    const header = parseFloat(getComputedStyle(panels[i]!).top) || 0;
    window.scrollTo(0, stack.current!.getBoundingClientRect().top + window.scrollY + top - header);
  };
  return <div ref={stack} className="stack" onFocus={reveal}>{scenes.map((s) => <Stage key={s.word} {...s} />)}</div>;
}
