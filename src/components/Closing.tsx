import { Photo } from "./Photo";

/** The picture behind the last section of a page. */
export const ClosingScene = () => <div className="closing-scene" aria-hidden="true"><Photo name="irrigator-dusk" alt="" sizes="100vw" /></div>;

const next = ["We read what you want to sense, weigh, teach or control.", "We match the technology to the job.", "We tell you what we would still need to confirm."];

/** What a visitor can expect after sending the form. */
export function NextSteps({ className = "" }: { className?: string }) {
  return (
    <div className={`border-t border-white/25 pt-6 max-lg:hidden ${className}`}>
      <h2 className="subtitle">What happens next</h2>
      <ol className="next">{next.map((t) => <li key={t}>{t}</li>)}</ol>
    </div>
  );
}
