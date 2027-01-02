import { useEffect, useRef } from "react";

/** The categories of a range in one row. On phones it swipes, and the chosen one is brought into view. */
export function MainTabs({ items, value, onPick, all }: { items: readonly { id: string; name: string }[]; value: string; onPick: (id: string) => void; all?: string }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = row.current, on = r?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (r && on && r.scrollWidth > r.clientWidth) r.scrollTo({ left: on.offsetLeft - r.offsetLeft - (r.clientWidth - on.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [value]);
  return (
    <div ref={row} role="group" aria-label="Main categories" className="mains">
      {(all ? [{ id: "", name: all }, ...items] : items).map((m) => <button key={m.id} type="button" className="chip" aria-pressed={value === m.id} onClick={() => onPick(m.id)}>{m.name}</button>)}
    </div>
  );
}
