import type { ReactNode } from "react";

export type Section = { id: string; title: string; body: ReactNode };

/** A page of plain reading, such as the privacy policy: a list of what is in it, then the sections. */
export const PlainPage = ({ title, lead, updated, sections }: { title: string; lead: ReactNode; updated: string; sections: Section[] }) => (
  <>
    <div className="bleed field-night rounded-panel dark:ring-1 dark:ring-line"><div className="wrap pt-16 pb-10 lg:pt-24 lg:pb-14">
      <h1 className="display">{title}</h1>
      <p className="lead mt-4 max-w-[38em]">{lead}</p>
      <p className="mt-4 text-quiet">Last updated {updated}</p>
    </div></div>
    <div className="wrap grid gap-x-16 gap-y-8 pt-10 pb-20 lg:grid-cols-[17rem_minmax(0,1fr)] lg:pt-12">
      <nav aria-label="On this page" className="sticky top-24 self-start max-lg:hidden">
        <ul>
          {sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="inline-flex min-h-9 items-center leading-tight text-quiet underline-offset-4 hover:text-ink hover:underline">{s.title}</a></li>)}
        </ul>
      </nav>
      <div className="prose-plain text-[1.08rem]">
        {sections.map((s) => <div key={s.id} className="first:*:first:!mt-0"><h2 id={s.id}>{s.title}</h2>{s.body}</div>)}
      </div>
    </div>
  </>
);
