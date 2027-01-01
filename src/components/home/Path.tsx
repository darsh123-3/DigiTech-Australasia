import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { startPour } from "./pour";

const links = [["4G", true], ["LoRa", true], ["Bluetooth", true], ["RS485", false], ["4–20 mA", false], ["Ethernet", false]] as const;

/** Pour grain into a bin and watch its weight bend steel, travel, and turn into a number. */
export function Path() {
  const canvas = useRef<HTMLCanvasElement>(null), screen = useRef<HTMLDivElement>(null), kg = useRef<HTMLSpanElement>(null), bar = useRef<HTMLElement>(null);
  const pour = useRef<ReturnType<typeof startPour>>(null);
  const [pouring, setPouring] = useState(false);
  const [by, setBy] = useState("LoRa");
  const [said, setSaid] = useState("");
  const asked = useRef(false);
  useEffect(() => {
    const p = startPour(canvas.current!, screen.current!, {
      onState: setPouring,
      onKg: (n, steady) => {
        const t = n.toFixed(2);
        if (kg.current && kg.current.textContent !== t) { kg.current.textContent = t; bar.current!.style.transform = `scaleX(${n / 25})`; }
        if (steady && asked.current) { asked.current = false; setSaid(`Demo scale reads ${t} kilograms`); }
      },
    });
    pour.current = p;
    return () => p.stop();
  }, []);
  return (
    <section aria-labelledby="path" className="wrap band">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
        <h2 id="path" className="title">Watch a weight become data</h2>
        <Link to="/technology" className="more">See the technology <ArrowIcon /></Link>
      </div>
      <div className="pour mt-7">
        <canvas ref={canvas} role="img" aria-label="Drawing: grain pours into a bin, the bin bends a steel bar under it, and a signal runs from the bar to a display." />
        <div className="pour-do">
          <button type="button" className="btn btn-main" onClick={() => { asked.current = true; pour.current?.pour(); }}>{pouring ? "Stop" : "Pour grain"}</button>
          <button type="button" className="btn pour-empty" onClick={() => { asked.current = true; pour.current?.empty(); }}>Empty</button>
        </div>
        <div role="group" aria-label="Send the reading by" className="pour-links">
          {links.map(([name, radio]) => <button key={name} type="button" aria-pressed={by === name} onClick={() => { setBy(name); pour.current?.radio(radio); }}>{name}</button>)}
        </div>
        <div ref={screen} className="pour-screen">
          <p className="pour-kg" aria-hidden="true"><span ref={kg}>0.00</span> <small>kg</small></p>
          <div className="pour-bar" aria-hidden="true"><i ref={bar} /></div>
          <p className="mt-3 text-[0.92rem] text-[#b9c8ec]">Demo, not a live reading</p>
        </div>
        <p className="sr-only" aria-live="polite">{said}</p>
      </div>
      <ol className="pour-steps">
        <li><h3 className="subtitle">Sense</h3><p className="mt-1 text-quiet">A load cell feels the steel bend by a fraction of a millimetre. We drew the bend bigger, so you can see it.</p></li>
        <li><h3 className="subtitle">Send</h3><p className="mt-1 text-quiet">Over the air from a far paddock, or down two wires across the plant. Pick a link and watch the signal change.</p></li>
        <li><h3 className="subtitle">See</h3><p className="mt-1 text-quiet">A clear digital reading, on a screen in the plant or the phone in your hand.</p></li>
      </ol>
    </section>
  );
}
