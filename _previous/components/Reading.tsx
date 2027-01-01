import { useEffect, useState } from "react";
import { useInView } from "~/lib/hooks";
import { useReducedMotion } from "~/motion/useReducedMotion";

/** A string laid out in fixed slots, one per digit. Decorative: pair with real text. */
export const Slots = ({ text }: { text: string }) => (
  <span aria-hidden="true" className="whitespace-nowrap">
    {[...text].map((c, i) => (
      <span key={i} className={/[.,]/.test(c) ? "slot-point" : "slot"}>{c}</span>
    ))}
  </span>
);

/** Rolls from random digits to its value once, the first time it is seen. */
export function Reading({ value, className }: { value: string; className?: string }) {
  const reduced = useReducedMotion();
  const [ref, seen] = useInView<HTMLSpanElement>({ once: true, threshold: 0.6 });
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!seen || reduced) return;
    const started = performance.now();
    const span = 900;
    let id = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / span);
      // Settles from the left, the way a scale firms up its reading.
      const fixed = Math.floor(t * t * (value.length + 1));
      setShown([...value].map((c, i) => (i < fixed || !/\d/.test(c) ? c : String((Math.floor(now / 45) * (i + 3)) % 10))).join(""));
      if (t < 1) id = requestAnimationFrame(tick);
      else setShown(value);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [seen, reduced, value]);
  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <Slots text={shown} />
    </span>
  );
}
