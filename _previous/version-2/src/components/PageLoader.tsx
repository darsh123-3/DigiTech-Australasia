import { useNavigation } from "react-router";

/** The two dots, balancing. Only seen if a page takes a moment to arrive. */
export function PageLoader() {
  const busy = useNavigation().state === "loading";
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center">
      {busy && (
        <div className="loader rounded-plate bg-noon px-5 py-3 shadow-[0_6px_20px_rgb(19_33_31/0.18)]">
          <span className="sr-only">Loading</span>
          <svg viewBox="0 0 80 34" width="80" height="34" aria-hidden="true">
            <g className="loader-beam">
              <path d="M6 22H74" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="16" cy="13" rx="8.5" ry="6" fill="var(--color-marigold)" transform="rotate(-17 16 13)" />
              <circle cx="65" cy="13.500" r="6.500" fill="currentColor" />
            </g>
            <path d="M40 23l5 9H35z" fill="currentColor" />
          </svg>
        </div>
      )}
    </div>
  );
}
