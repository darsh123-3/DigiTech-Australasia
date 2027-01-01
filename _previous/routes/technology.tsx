import { Link } from "react-router";
import { SignalLine } from "~/components/SignalLine";
import { pick } from "~/data";
import { breadcrumb, seo } from "~/lib/seo";
import { LoadCell } from "~/scenes/LoadCell/LoadCell";

export const meta = () =>
  seo({
    title: "How soil sensors and load cells work",
    description: "How a soil sensor reads moisture, how a load cell turns weight into a signal, and how the number travels from the paddock or plant to your screen.",
    path: "/technology",
    jsonLd: [breadcrumb([["Home", "/"], ["Technology", "/technology"]])],
  });

const senses: [string, string, string][] = [
  ["Soil moisture", "How well the soil around the probe holds an electric charge. Wet soil holds more.", "A percentage of water"],
  ["Soil tension", "How hard the soil holds on to its water, which is how hard roots must pull.", "Kilopascals (kPa)"],
  ["Rain and wind", "A tipping bucket and a spinning cup, each counted turn by turn.", "Millimetres, metres a second"],
  ["Salt in water", "How easily the water carries a current. More salt, more current.", "Electrical conductivity (EC)"],
  ["Weight", "How far a metal body bends. Too little to see, enough to measure.", "Grams, kilograms, tonnes"],
];

const links: { name: string; what: string; good: string; slugs: string[] }[] = [
  { name: "4G", what: "The mobile phone network.", good: "Remote sites with coverage and no other connection.", slugs: ["4g-soil-sensor", "4g-valve-controller"] },
  { name: "LoRa", what: "A long-range, low-power radio for small messages.", good: "Many small sensors spread across a property.", slugs: ["soil-water-potential-sensor"] },
  { name: "Bluetooth", what: "Short-range radio to the phone in your hand.", good: "Readings you take while standing there.", slugs: ["cow-health-ear-tag", "weighing-scale-printer"] },
  { name: "RS485 and Modbus", what: "Two wires and a shared language that most plant equipment speaks.", good: "Long cable runs and PLCs.", slugs: ["gauge-tensiometer", "wt-k3s"] },
  { name: "4–20 mA", what: "The weight sent as a current. If the wire breaks, it reads zero and you know.", good: "Older control rooms and simple loops.", slugs: ["wt-lc-load-cell-analog-signal-amplifier", "wt-gm02-weighing-indicator"] },
  { name: "Ethernet", what: "Your ordinary wired network.", good: "Scales that share a product list and send reports.", slugs: ["wt-ew20-indicator", "wt-aa7-series-intelligent-scale"] },
];

const words: [string, string][] = [
  ["EC", "Electrical conductivity. In soil or water, a guide to how much dissolved salt or fertiliser is there."],
  ["NPK", "Nitrogen, phosphorus and potassium: the three main plant foods."],
  ["Tare", "The weight of the container, taken off so you see only what is in it."],
  ["Division", "The smallest step a scale shows. A scale reading 0.5 kg steps has a 0.5 kg division."],
  ["mV/V", "How much signal a load cell gives at full load for each volt you feed it."],
  ["IP67", "Two digits for sealing. The first is dust, the second is water. 67 means dust-tight and safe from brief immersion."],
  ["Loss in weight", "Feeding a material by watching how fast its hopper gets lighter."],
];

export default function Technology() {
  return (
    <>
      <div className="bg-linear-to-b from-mist to-noon">
        <div className="wrap pt-32 pb-8 lg:pt-40">
          <h1 className="display max-w-[13ch]">How a thing becomes a number</h1>
          <p className="lead mt-6">A wet root zone and a full silo look nothing alike. Measuring them follows the same path: something physical changes, a sensor feels it, and a signal carries it to you.</p>
        </div>
        <SignalLine form="wave" />
      </div>
      <section aria-labelledby="sense" className="wrap py-14 lg:py-20">
        <h2 id="sense" className="title">What the sensor feels</h2>
        <dl className="mt-8 border-t-2 border-ink">
          {senses.map(([a, b, c]) => (
            <div key={a} className="grid gap-x-8 gap-y-1 border-b border-rule py-5 md:grid-cols-[1fr_2fr_1fr] md:items-baseline">
              <dt className="subtitle font-bold">{a}</dt><dd className="measure">{b}</dd><dd className="text-quiet md:text-right"><span className="md:sr-only">You read: </span>{c}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div id="load-cell"><LoadCell /></div>
      <section aria-labelledby="travel" className="wrap py-14 lg:py-24">
        <h2 id="travel" className="title max-w-[15ch]">How the number gets to you</h2>
        <p className="lead mt-4">Different places need different links. These are the ones our products use.</p>
        <div className="mt-9 grid gap-x-12 lg:grid-cols-2">
          {links.map((l) => (
            <div key={l.name} className="border-t border-rule py-6">
              <h3 className="subtitle">{l.name}</h3>
              <p className="mt-1.5">{l.what} <span className="text-quiet">Good for: {l.good.charAt(0).toLowerCase() + l.good.slice(1)}</span></p>
              <p className="mt-1.5 flex flex-wrap gap-x-5">{pick(...l.slugs).map((p) => <Link key={p.slug} to={`/products/${p.slug}`} viewTransition className="link inline-flex min-h-11 items-center">{p.name}</Link>)}</p>
            </div>
          ))}
        </div>
        <p className="measure mt-4 text-quiet">We have not yet confirmed which Australian mobile networks our 4G products work on. Ask us before you plan around one.</p>
      </section>
      <section aria-labelledby="words" className="bg-mist">
        <div className="wrap grid gap-x-12 gap-y-6 py-16 lg:grid-cols-[1fr_2fr] lg:py-24">
          <h2 id="words" className="title">Words you will meet</h2>
          <dl>{words.map(([a, b]) => <div key={a} className="grid gap-x-6 border-b border-ink/15 py-4 sm:grid-cols-[9rem_1fr]"><dt className="font-bold">{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
      </section>
    </>
  );
}
