import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowIcon } from "./icons";
import { Picture } from "./ProductImage";

export type Tone = "leaf" | "marigold" | "steel" | "wheat" | "pine" | "white";
export type StageProps = { id?: string; word: string; tone: Tone; image: string; alt: string; line: string; to: string; link: string; hang?: boolean; priority?: boolean; children?: ReactNode };

/** One product, one colour, one enormous word standing behind it. */
export function Stage({ id, word, tone, image, alt, line, to, link, hang, priority, children }: StageProps) {
  return (
    <section id={id} aria-labelledby={`${id ?? word}-w`} className={`stage tone-${tone} ${hang ? "stage-hang" : ""} ${children ? "stage-more" : ""}`}>
      <div className="stage-in wrap">
        <h2 id={`${id ?? word}-w`} className="stage-word">{word}</h2>
        <Link to={to} tabIndex={-1} aria-hidden="true" className="stage-photo"><Picture name={image} alt={alt} priority={priority} sizes="(min-width: 64rem) 56vw, 92vw" className="h-full w-full object-contain" /></Link>
        <div className="stage-text">
          <p className="lead">{line}</p>
          <Link to={to} className="stage-link">{link} <ArrowIcon /></Link>
          {children}
        </div>
      </div>
    </section>
  );
}
