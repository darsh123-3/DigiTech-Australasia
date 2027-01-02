import type { SVGProps } from "react";
const base = { width: 20, height: 20, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
export const PhoneIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M4.2 2.8h2.9l1.4 3.8-1.9 1.4a10.6 10.6 0 0 0 5.4 5.4l1.4-1.9 3.8 1.4v2.9c0 .8-.7 1.5-1.5 1.4C8.9 16.7 3.3 11.1 2.8 4.300c0-.8.6-1.5 1.4-1.500Z" /></svg>
);
/** A speech bubble with a handset in it. */
/** The WhatsApp logo in its own colours: the white ring keeps it clear on orange, green and dark. */
export const WhatsAppIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" className="shrink-0" {...p}>
    <path fill="#fff" d="M20.464 3.488A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    <path fill="#25d366" d="M12.051 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884Z" />
    <path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347Z" />
  </svg>
);
export const SearchIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><circle cx="8.8" cy="8.8" r="5.6" /><path d="m13 13 4.2 4.2" /></svg>
);
export const CloseIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="m4.5 4.5 11 11m0-11-11 11" /></svg>;
export const ArrowIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p} className={`go ${p.className ?? ""}`}><path d="M3.5 10h13m-5-5 5 5-5 5" /></svg>;
export const DownIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="m5.5 8 4.5 4.500L14.500 8" /></svg>;
export const PauseIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M7 4.500v11M13 4.500v11" strokeWidth={2.4} /></svg>;
export const PlayIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M6.500 4.200v11.600L16 10Z" fill="currentColor" /></svg>;
export const MailIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><rect x="2.500" y="4.500" width="15" height="11" rx="2" /><path d="m3 6 7 5.200L17 6" /></svg>;
export const SunIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><circle cx="10" cy="10" r="3.600" fill="currentColor" /><path d="M10 1.800v1.700M10 16.500v1.700M1.800 10h1.700M16.500 10h1.700M4.200 4.200l1.200 1.200M14.600 14.600l1.200 1.200M4.200 15.800l1.200-1.200M14.600 5.400l1.200-1.200" /></svg>;
export const MoonIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M16.600 11.900A7 7 0 0 1 8.100 3.400a7 7 0 1 0 8.500 8.500Z" fill="currentColor" /></svg>;
export const PersonIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} viewBox="0 0 24 24" strokeWidth={2.1} {...p}><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6" /></svg>;
export const PinIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} viewBox="0 0 24 24" strokeWidth={2.1} {...p}><path d="M12 21s7-6.1 7-11.5a7 7 0 0 0-14 0C5 14.9 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>;
export const BoxIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} viewBox="0 0 24 24" strokeWidth={2.1} {...p}><path d="M12 3 4 7v10l8 4 8-4V7l-8-4ZM4 7l8 4 8-4M12 11v10" /></svg>;
export const TickIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} viewBox="0 0 24 24" strokeWidth={2.1} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
export const DownloadIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path className="fall" d="M10 2.800v9.200m-4-3.700 4 3.900 4-3.900" /><path d="M3.200 13.500v2.200c0 .9.700 1.500 1.500 1.500h10.600c.800 0 1.500-.600 1.500-1.500v-2.200" /></svg>;
