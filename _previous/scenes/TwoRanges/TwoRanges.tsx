import { memo, useState } from "react";
import { Link } from "react-router";
import { useInView } from "~/lib/hooks";
import { Crop, Sack } from "~/scenes/GrainJourney/Scenery";

const W = 1600, H = 760, G = 560;
const slats = [0, 1, 2, 3, 4];

/** One signal across both worlds: the weather's slow swing, then a scale taking its load and holding still. */
const signal = (() => {
  let d = "";
  for (let x = 0; x <= W; x += 4) {
    const live = Math.sin(x / 34) * 15 + Math.sin(x / 13.7) * 6 + Math.sin(x / 90) * 12;
    let y = 318 + live;
    if (x > 790) {
      const fade = Math.exp(-(x - 790) / 26);
      const level = [830, 1120, 1360].reduce((sum, at) => sum + (x > at ? 34 * (1 - Math.exp(-(x - at) / 11) * Math.cos((x - at) / 7)) : 0), 0);
      y = 318 + live * fade + 20 * (1 - fade) - level;
    }
    d += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`;
  }
  return d;
})();

const Field = memo(({ near }: { near: boolean }) => (
  <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="tr-sky" x2="0" y2="1"><stop stopColor="#dde7ea" /><stop offset=".72" stopColor="#f5ead0" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#tr-sky)" />
    <path d={`M0 452C180 420 300 432 470 414S800 440 980 424 1340 402 1600 436V${G}H0Z`} fill="#a9b9b6" />
    <path d={`M0 476C260 456 420 470 700 462S1220 474 1600 458V${G}H0Z`} fill="#8ea39a" />
    <rect y={G - 50} width={W} height="60" fill="#d9c28a" />
    {near && <g opacity=".7"><Crop kind="ripe" from={0} to={W} y={G - 34} tall={140} /></g>}
    <path d={`M0 ${G}C300 ${G - 8} 520 ${G + 6} 800 ${G}S1300 ${G - 6} 1600 ${G}V${H}H0Z`} fill="#5f4836" />
    <path d={`M0 640C260 628 480 650 780 638S1320 652 1600 640V${H}H0Z`} fill="#79593f" />
    {near && <><Crop kind="ripe" from={-560} to={300} y={G + 6} tall={205} /><Crop kind="ripe" from={900} to={W} y={G + 6} tall={205} /></>}
    {/* Weather station */}
    <g>
      <path d="M622 566 640 548 658 566" stroke="#6d7d84" strokeWidth="6" fill="none" />
      <rect x="635" y="150" width="10" height="414" fill="#dfe6e8" /><rect x="641" y="150" width="4" height="414" fill="#aab7bb" />
      <rect x="572" y="186" width="140" height="7" fill="#aab7bb" />
      <path d="M578 186V158" stroke="#13211f" strokeWidth="4" /><g fill="#13211f"><circle cx="556" cy="156" r="10" /><circle cx="600" cy="156" r="10" /><rect x="556" y="154" width="44" height="4" /></g>
      <path d="M704 186V160M682 160H736" stroke="#13211f" strokeWidth="4" /><path d="M724 148 746 141V179L724 172Z" fill="#2f5486" />
      {slats.map((i) => <path key={i} d={`M${650} ${250 + i * 12}h48l5 8h-58Z`} fill="#fff" stroke="#aab7bb" />)}
      <path d="M560 262 628 240 636 288 568 312Z" fill="#1b2a41" /><path d="M594 251 602 300M564 287 632 264" stroke="#5d7594" strokeWidth="2" />
      <rect x="618" y="366" width="44" height="62" rx="4" fill="#fff" stroke="#aab7bb" strokeWidth="2" /><rect x="626" y="376" width="28" height="15" fill="#3f6b5c" />
    </g>
    {/* Multi-depth soil probe */}
    <g><rect x="741" y="520" width="26" height="46" rx="5" fill="#fff" stroke="#aab7bb" strokeWidth="2" /><path d="M754 520V488" stroke="#13211f" strokeWidth="4" /><rect x="746" y="566" width="16" height="150" rx="6" fill="#26302e" />{[0, 1, 2, 3].map((i) => <rect key={i} x="744" y={584 + i * 32} width="20" height="9" rx="2" fill="#c9d2d3" />)}</g>
  </svg>
));

const Silo = ({ x, s = 1, pale }: { x: number; s?: number; pale?: boolean }) => (
  <g transform={`translate(${x} ${G}) scale(${s})`} opacity={pale ? 0.55 : 1}>
    <path d="M-78-22V-190M78-22V-190M-34-22V-190M34-22V-190" stroke="#5b7085" strokeWidth="9" />
    <path d="M-88-170H88L24-86H-24Z" fill="#a9b6c1" /><path d="M20-170H88L24-86H8Z" fill="#8fa0ae" />
    <rect x="-88" y="-420" width="176" height="252" fill="#d5dde3" /><rect x="30" y="-420" width="58" height="252" fill="#b7c3cd" />
    <path d="M-88-420 0-462 88-420Z" fill="#c3cdd6" /><path d="M-88-360H88M-88-298H88M-88-236H88" stroke="#a3b1bc" strokeWidth="3" />
    {[-78, 78].map((k) => <g key={k}><rect x={k - 15} y="-24" width="30" height="16" rx="2" fill="#2f5486" /><rect x={k - 21} y="-8" width="42" height="8" fill="#13211f" /></g>)}
  </g>
);

const Factory = memo(() => (
  <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width={W} height={H} fill="#e3e9ed" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}><rect x={i * 200 + 20} y="206" width="160" height="96" fill="#f7f9f8" /><path d={`M${i * 200 + 100} 206v96M${i * 200 + 20} 254h160`} stroke="#c8d2da" strokeWidth="5" /><rect x={i * 200 - 8} y="0" width="16" height={G} fill="#d2dbe2" /></g>)}
    <rect y={G} width={W} height={H - G} fill="#b9c5cf" /><path d={`M0 ${G}H${W}`} stroke="#8b9cab" strokeWidth="3" />
    <Silo x={250} s={0.86} pale /><Silo x={940} />
    {/* Floor scale with a loaded pallet */}
    <g><path d={`M520 ${G + 26}H790L772 ${G + 2}H538Z`} fill="#8e9dab" /><rect x="520" y={G + 26} width="270" height="16" fill="#5b7085" />
      <path d={`M560 ${G + 10}h190M560 ${G - 8}h190`} stroke="#8b7248" strokeWidth="9" /><path d={`M572 ${G - 8}v18M655 ${G - 8}v18M738 ${G - 8}v18`} stroke="#6b5532" strokeWidth="12" />
      {[600, 655, 710].map((x) => <Sack key={x} x={x} y={G - 12} s={0.36} />)}{[628, 683].map((x) => <Sack key={x} x={x} y={G - 88} s={0.36} />)}
      <path d={`M806 ${G + 40}V${G - 130}`} stroke="#5b7085" strokeWidth="8" /><rect x="776" y={G - 178} width="62" height="48" rx="4" fill="#13211f" /><rect x="784" y={G - 169} width="46" height="20" fill="#dfe6e8" /></g>
    {/* Belt weigher carrying packs */}
    <g><path d={`M1070 ${G - 84}H1600`} stroke="#22303a" strokeWidth="13" /><path d={`M1070 ${G - 58}H1600`} stroke="#7d90a2" strokeWidth="10" />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={1086 + i * 56} cy={G - 66} r="13" fill="#dfe6ec" stroke="#5b7085" strokeWidth="3" />)}
      <path d={`M1100 ${G - 54}V${G + 20}M1300 ${G - 54}V${G + 20}M1500 ${G - 54}V${G + 20}`} stroke="#5b7085" strokeWidth="9" />
      <rect x="1254" y={G - 50} width="92" height="17" fill="#2f5486" />
      {[1130, 1300, 1470].map((x) => <Sack key={x} x={x} y={G - 91} s={0.44} />)}</g>
  </svg>
));

export function TwoRanges() {
  const [at, setAt] = useState(50);
  const [box, near] = useInView<HTMLDivElement>({ once: true, rootMargin: "1200px 0px" });
  const word = at > 62 ? `Mostly field, ${at} percent` : at < 38 ? `Mostly factory, ${100 - at} percent` : "Half field, half factory";
  return (
    <section aria-labelledby="ranges" className="bg-noon pt-20 lg:pt-32">
      <div className="wrap grid items-end gap-x-14 gap-y-4 pb-9 lg:grid-cols-[1.25fr_1fr]">
        <h2 id="ranges" className="title max-w-[11ch]">Two ranges, one signal</h2>
        <p className="lead">A sensor in the soil and a load cell under a silo do the same job. They turn something you can feel into a number you can act on.</p>
      </div>
      <div ref={box} className="split" style={{ "--split": `calc(1.8rem + (100% - 3.6rem) * ${at / 100})` } as React.CSSProperties}>
        <div className="split-layer"><Factory /><p className="split-word right-[clamp(1rem,4vw,4rem)]" aria-hidden="true">Factory</p></div>
        <div className="split-layer split-field"><Field near={near} /><p className="split-word left-[clamp(1rem,4vw,4rem)]" aria-hidden="true">Field</p></div>
        <svg className="split-line" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d={signal} fill="none" stroke="var(--color-marigold)" strokeWidth="6" strokeLinejoin="round" /></svg>
        <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(+e.target.value)} className="split-range" aria-label="Move the divider between field and factory" aria-valuetext={word} />
        <div className="split-handle" aria-hidden="true"><span className="split-knob"><svg width="30" height="16" viewBox="0 0 30 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2 2 8l6 6M22 2l6 6-6 6" /></svg></span></div>
      </div>
      <div className="wrap grid gap-x-14 gap-y-10 py-10 sm:grid-cols-2 lg:pb-28">
        <div>
          <h3 className="subtitle">Agricultural technology</h3>
          <p className="mt-2 max-w-[34em]">Soil, water, weather, pests, animals and gas, measured where they are and sent to where you are.</p>
          <Link to="/solutions/agriculture" viewTransition className="btn btn-plain mt-5">See the farm range</Link>
        </div>
        <div className="sm:text-right sm:[&>p]:ml-auto">
          <h3 className="subtitle">Weighing systems</h3>
          <p className="mt-2 max-w-[34em]">Scales, load cells, belt weighers, tank systems and checkweighers, from one gram to a full silo.</p>
          <Link to="/solutions/weighing" viewTransition className="btn btn-plain mt-5">See the weighing range</Link>
        </div>
      </div>
    </section>
  );
}
