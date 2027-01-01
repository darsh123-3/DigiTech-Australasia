import type { ReactNode } from "react";
export const PlainPage = ({ title, updated, children }: { title: string; updated: string; children: ReactNode }) => (
  <div className="wrap pt-10 pb-20 lg:pt-14">
    <h1 className="display">{title}</h1>
    <p className="mt-4 text-quiet">Last updated {updated}</p>
    <div className="prose-plain mt-8 text-[1.05rem]">{children}</div>
  </div>
);
