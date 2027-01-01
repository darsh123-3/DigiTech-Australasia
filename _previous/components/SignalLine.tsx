/** The live line, at rest. Four physical forms: soil surface, waveform, belt, beam. */
const forms = {
  soil: "M0 30C120 22 210 36 340 30S560 24 700 31 930 35 1060 29 1300 25 1440 30",
  wave: "M0 30H300C340 30 348 8 380 8S424 52 460 52 502 14 536 14 576 44 608 44 640 24 668 24 700 34 730 30H1440",
  belt: "M0 30H1440",
  beam: "M0 30H1440",
} as const;

export function SignalLine({ form = "soil", className = "" }: { form?: keyof typeof forms; className?: string }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" className={`block h-10 w-full md:h-14 ${className}`}>
      <path d={forms[form]} fill="none" stroke="var(--color-marigold)" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}
