import type { SVGProps } from "react";
const base = { width: 20, height: 20, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
export const PhoneIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M4.2 2.8h2.9l1.4 3.8-1.9 1.4a10.6 10.6 0 0 0 5.4 5.4l1.4-1.9 3.8 1.4v2.9c0 .8-.7 1.5-1.5 1.4C8.9 16.7 3.3 11.1 2.8 4.300c0-.8.6-1.5 1.4-1.500Z" /></svg>
);
export const SearchIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><circle cx="8.8" cy="8.8" r="5.6" /><path d="m13 13 4.2 4.2" /></svg>
);
export const CloseIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="m4.5 4.5 11 11m0-11-11 11" /></svg>;
export const MenuIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M2.5 6h15M2.5 14h15" /></svg>;
export const ArrowIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M3.5 10h13m-5-5 5 5-5 5" /></svg>;
