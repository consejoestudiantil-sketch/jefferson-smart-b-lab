import type { ReactNode } from "react";

const shapes: Record<string, ReactNode> = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
  news: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h4m3 0h3M7 16h8"/></>,
  university: <path d="M2 9l10-6 10 6H2zm3 3v6m5-6v6m4-6v6m5-6v6M3 21h18"/>,
  case: <><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18m-11 0v3h4v-3"/></>,
  spark: <path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5h4"/></>,
};
export function Icon({ name }: { name: string }) {
  return <svg aria-hidden="true" className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}

export function Orbits() {
  return <svg className="orbits" aria-hidden="true" viewBox="0 0 640 360" fill="none">
    <g transform="rotate(-24 335 180)" stroke="currentColor">
      <ellipse cx="335" cy="180" rx="315" ry="94" />
      <ellipse cx="335" cy="180" rx="315" ry="63" transform="rotate(33 335 180)" />
      <ellipse cx="335" cy="180" rx="315" ry="104" transform="rotate(-24 335 180)" />
      <circle cx="650" cy="180" r="5" fill="currentColor"/><circle cx="335" cy="86" r="4" fill="currentColor"/>
    </g>
  </svg>;
}
export const sectionArt = [
  ["news", "Anuncios, fechas y galería"],
  ["university", "Instituciones y talleres"],
  ["case", "Perfiles de los invitados"],
  ["spark", "El evento de Elementary"],
];
