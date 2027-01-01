import type { ReactNode } from "react";
export const PlainPage = ({ title, updated, children }: { title: string; updated: string; children: ReactNode }) => (
  <>
    <div className="bleed field-night rounded-panel dark:ring-1 dark:ring-line"><div className="wrap pt-16 pb-10 lg:pt-24 lg:pb-14">
      <h1 className="display">{title}</h1>
      <p className="mt-4 text-quiet">Last updated {updated}</p>
    </div></div>
    <div className="wrap pt-10 pb-20"><div className="prose-plain text-[1.08rem]">{children}</div></div>
  </>
);
