import type { ReactNode } from "react";

/** Page opening: a field of colour with the words, and a picture beside it. */
export function PageHero({ title, lead, tone, picture, children }: { title: string; lead: string; tone: "navy" | "hot" | "night"; picture: ReactNode; children?: ReactNode }) {
  return (
    <div className="bleed grid gap-[clamp(0.5rem,0.8vw,0.8rem)] lg:min-h-[clamp(25rem,100svh-9rem,40rem)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className={`field-${tone} flex flex-col justify-between gap-8 rounded-panel p-[clamp(1.25rem,3vw,3rem)]`}>
        <h1 className="display">{title}</h1>
        <div>
          <p className="lead">{lead}</p>
          {children}
        </div>
      </div>
      <div className="studio h-64 rounded-panel sm:h-96 lg:h-auto"><div className="drift absolute inset-0">{picture}</div></div>
    </div>
  );
}
