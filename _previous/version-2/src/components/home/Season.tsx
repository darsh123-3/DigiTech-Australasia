import { Link } from "react-router";
import { Photo } from "~/components/Photo";
import { GRAIN } from "~/components/Wordmark";
import { pick } from "~/data";

const stages: { verb: string; text: string; slugs: string[] }[] = [
  { verb: "Sown", text: "Sensors tell you whether the soil around the grain is wet, warm and fed.", slugs: ["4g-soil-sensor", "multi-depth-soil-sensor"] },
  { verb: "Watered", text: "Water arrives when the root zone needs it, with fertiliser mixed in.", slugs: ["irrigation-controller", "fertigation-controller", "4g-valve-controller"] },
  { verb: "Watched", text: "Rain, wind, heat and pests, read day and night while the crop comes up.", slugs: ["weather-station", "greenhouse-climate-monitor", "insect-trapper"] },
  { verb: "Harvested", text: "The first weight of the season, taken where it was cut.", slugs: ["weighing-scale-printer", "crane-scales"] },
  { verb: "Weighed", text: "Load cells under the silo and the belt count every tonne as it goes past.", slugs: ["tank-silo-weighing-systems", "belt-weighers", "s-type-load-cell"] },
  { verb: "Packed", text: "Into the bag, checked, labelled and ready to go.", slugs: ["online-checkweighers", "intelligent-weighing-labelling-solutions-tsi-pro-series"] },
];
const short: Record<string, string> = { "intelligent-weighing-labelling-solutions-tsi-pro-series": "TSI PRO labelling" };

/** Six stages of one crop, each with the products that do that job. A plain list: nothing moves. */
export function Season() {
  return (
    <section aria-labelledby="season" className="on-dusk bg-pine text-white">
      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div><div className="h-72 sm:h-96 lg:sticky lg:top-[4.5rem] lg:h-[calc(100svh-4.5rem)]"><Photo name="wheat" alt="Ripe wheat, close up" sizes="(min-width: 64rem) 42vw, 100vw" className="h-full w-full" /></div></div>
        <div className="px-[clamp(1rem,4vw,4rem)] py-14 lg:max-w-[52rem] lg:py-20">
          <h2 id="season" className="display">From soil to sack</h2>
          <p className="lead mt-4 text-mist/85">Follow one grain through the season. At every step, something needs measuring.</p>
          <ol className="season mt-8">
            {stages.map((s) => (
              <li key={s.verb}>
                <svg viewBox="-290 -210 580 420" width="29" height="21" aria-hidden="true"><path d={GRAIN} transform="rotate(-17)" fill="var(--color-marigold)" /></svg>
                <h3 className="subtitle">{s.verb}</h3>
                <div>
                  <p>{s.text}</p>
                  <p className="flex flex-wrap gap-x-5">{pick(...s.slugs).map((p) => <Link key={p.slug} to={`/products/${p.slug}`} className="link inline-flex min-h-11 items-center font-medium lg:min-h-9">{short[p.slug] ?? p.name}</Link>)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
