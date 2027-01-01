import { Link } from "react-router";

/** An empty scale. */
export function EmptyReading({ title, text }: { title: string; text: string }) {
  return (
    <div className="bleed field-navy flex min-h-[76svh] flex-col justify-center rounded-panel p-[clamp(1.25rem,4vw,4rem)]">
      <p className="font-bold leading-none" style={{ fontSize: "clamp(3.6rem, min(15vw, 32vh), 13rem)", fontStretch: "120%", letterSpacing: "-0.05em" }}>
        <span className="sr-only">0.000 kg</span>
        <span aria-hidden="true">0.000</span> <span aria-hidden="true" className="text-[0.4em] tracking-[-0.01em]">kg</span>
      </p>
      <div className="mt-3 h-[3px] w-full bg-white" />
      <h1 className="title mt-8">{title}</h1>
      <p className="lead mt-3">{text}</p>
      <p className="mt-7 flex flex-wrap gap-3">
        <Link to="/" className="btn btn-main">Go to the home page</Link>
        <Link to="/products" className="btn btn-plain">See products</Link>
      </p>
    </div>
  );
}
