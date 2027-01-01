import { EmptyReading } from "~/components/EmptyReading";
import { seo } from "~/lib/seo";

export const meta = () => seo({ title: "Page not found", description: "There is no page at this address.", path: "/404", noindex: true });

export default function NotFound() {
  return <div className="bg-mist"><EmptyReading title="Nothing on the scale" text="There is no page at this address. It may have moved, or the link may be mistyped." /></div>;
}
