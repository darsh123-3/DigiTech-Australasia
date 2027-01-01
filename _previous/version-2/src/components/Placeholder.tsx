import { isPlaceholder } from "~/config/brand";

/** Shows a confirmed value. Unconfirmed ones are hidden live and marked in development. */
export function Fact({ label, value }: { label: string; value: string }) {
  if (!isPlaceholder(value)) return <p>{label} {value}</p>;
  if (!import.meta.env.DEV) return null;
  return (
    <p className="w-fit rounded border-2 border-dashed border-[#d0453a] bg-white px-2 py-1 text-sm text-[#8c231a]">
      Placeholder, hidden on the live site. {label}: {value}
    </p>
  );
}
