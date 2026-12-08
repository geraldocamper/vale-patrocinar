import type { Fator } from "@/motor";

const ICONES: Record<Fator, React.ReactNode> = {
  visibilidade: (
    <>
      <path d="M4 24s8-12 20-12 20 12 20 12-8 12-20 12S4 24 4 24z" />
      <circle cx="24" cy="24" r="6" />
    </>
  ),
  digital: (
    <>
      <rect x="14" y="4" width="20" height="40" rx="4" />
      <path d="M20 22q2-4 4 0q2-4 4 0q0 3-4 6q-4-3-4-6z" />
      <path d="M21 38h6" />
    </>
  ),
  comunidade: (
    <>
      <circle cx="24" cy="15" r="5" />
      <circle cx="11" cy="20" r="4" />
      <circle cx="37" cy="20" r="4" />
      <path d="M14 40q10-18 20 0M3 38q8-14 16-4M45 38q-8-14-16-4" />
    </>
  ),
  premium: <path d="M24 5l5.6 11.6 12.8 1.8-9.3 9 2.3 12.6L24 34l-11.4 6 2.3-12.6-9.3-9 12.8-1.8z" />,
  receitas: (
    <>
      <path d="M10 16h28l-3 26H13z" />
      <path d="M18 16v-3a6 6 0 0 1 12 0v3" />
      <path d="M24 22v14M28 25h-6a2.5 2.5 0 0 0 0 5h4a2.5 2.5 0 0 1 0 5h-6" />
    </>
  ),
  esg: (
    <>
      <path d="M10 38C8 18 22 8 40 8c0 18-10 30-30 30z" />
      <path d="M10 38L30 18" />
    </>
  ),
  endomarketing: (
    <>
      <rect x="8" y="8" width="20" height="34" />
      <path d="M13 14h4M19 14h4M13 20h4M19 20h4M13 26h4M19 26h4" />
      <circle cx="36" cy="24" r="4" />
      <path d="M29 42q7-14 14 0" />
    </>
  ),
};

export function FatorIcone({ fator, className }: { fator: Fator; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className={className ?? "h-10 w-10"}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONES[fator]}
    </svg>
  );
}
