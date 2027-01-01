import { Link } from "react-router";
import { Slots } from "./Reading";

/** An empty scale. */
export function EmptyReading({ title, text }: { title: string; text: string }) {
  return (
    <div className="wrap flex min-h-[88svh] flex-col justify-center pt-28 pb-16">
      <p className="font-bold leading-none" style={{ fontSize: "clamp(4rem, 19vw, 17rem)", fontStretch: "88%", letterSpacing: "-0.02em" }}>
        <span className="sr-only">0.000 kg</span>
        <Slots text="0.000" /> <span aria-hidden="true" className="text-[0.4em]">kg</span>
      </p>
      <div className="mt-3 h-[3px] w-full bg-ink" />
      <h1 className="title mt-8">{title}</h1>
      <p className="lead mt-3">{text}</p>
      <p className="mt-7 flex flex-wrap gap-4">
        <Link to="/" className="btn btn-main">Go to the home page</Link>
        <Link to="/products" className="btn btn-plain">See products</Link>
      </p>
    </div>
  );
}
