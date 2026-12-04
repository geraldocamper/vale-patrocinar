import type { ReactNode } from "react";

/**
 * Ilustrações em traço simples para o detentor leigo ver onde cada propriedade fica.
 * Neutro = estrutura; verde = onde entra a marca do patrocinador.
 */
export type IdIlustracao =
  | "placa-quadra"
  | "testeira"
  | "placa-treino"
  | "adesivo-quadra"
  | "equipamento"
  | "backdrop"
  | "estande"
  | "uniforme-competicao"
  | "uniforme-passeio"
  | "uniforme-treino"
  | "diaria-atleta"
  | "hospitalidade"
  | "camarote"
  | "catering"
  | "espaco-exclusivo"
  | "evento-corporativo"
  | "telao"
  | "som"
  | "publico"
  | "tv"
  | "camisa"
  | "amostras"
  | "redes";

function Marca({ x, y, w, h, vertical }: { x: number; y: number; w: number; h: number; vertical?: boolean }) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const fs = Math.min(9, (vertical ? w : h) * 0.55);
  return (
    <g className="text-emerald-600 dark:text-emerald-400">
      <rect x={x} y={y} width={w} height={h} rx={2} fill="currentColor" fillOpacity={0.18} stroke="currentColor" strokeWidth={1.5} />
      <text
        x={cx}
        y={cy + fs / 3}
        textAnchor="middle"
        fontSize={fs}
        fontWeight={700}
        fill="currentColor"
        stroke="none"
        transform={vertical ? `rotate(-90 ${cx} ${cy})` : undefined}
      >
        MARCA
      </text>
    </g>
  );
}

const pessoa = (x: number, y: number, s = 1) => (
  <g key={`${x}-${y}`}>
    <circle cx={x} cy={y} r={4 * s} />
    <path d={`M${x - 6 * s} ${y + 16 * s}q${6 * s} ${-12 * s} ${12 * s} 0`} />
  </g>
);

const DESENHOS: Record<IdIlustracao, ReactNode> = {
  "placa-quadra": (
    <>
      <polygon points="20,128 220,128 186,66 54,66" />
      <line x1="120" y1="66" x2="120" y2="128" />
      <ellipse cx="120" cy="97" rx="20" ry="9" />
      <rect x="40" y="44" width="38" height="16" />
      <rect x="161" y="44" width="38" height="16" />
      <Marca x={80} y={44} w={38} h={16} />
      <Marca x={121} y={44} w={38} h={16} />
    </>
  ),
  testeira: (
    <>
      <path d="M20 128H220M30 112H210M40 96H200M50 80H190M60 64H180" />
      {[70, 95, 120, 145, 170].map((x) => pessoa(x, 70, 0.6))}
      {[55, 85, 115, 145, 175].map((x) => pessoa(x, 86, 0.6))}
      <Marca x={60} y={36} w={120} h={20} />
      <path d="M60 56V64M180 56V64" />
    </>
  ),
  "placa-treino": (
    <>
      <rect x="24" y="16" width="192" height="80" />
      <path d="M24 96L10 130M216 96L230 130M10 130H230" />
      <Marca x={84} y={36} w={72} h={30} />
      <path d="M60 126l8 -16l8 16zM150 126l8 -16l8 16zM104 126l8 -16l8 16z" />
    </>
  ),
  "adesivo-quadra": (
    <>
      <rect x="20" y="20" width="200" height="100" />
      <line x1="120" y1="20" x2="120" y2="120" />
      <circle cx="120" cy="70" r="22" />
      <Marca x={98} y={62} w={44} h={16} />
      <Marca x={150} y={104} w={50} h={12} />
    </>
  ),
  equipamento: (
    <>
      <path d="M40 30V128M200 30V128M14 128H226" />
      <rect x="40" y="34" width="160" height="34" />
      {[60, 80, 100, 120, 140, 160, 180].map((x) => (
        <line key={x} x1={x} y1="34" x2={x} y2="68" />
      ))}
      <line x1="40" y1="51" x2="200" y2="51" />
      <Marca x={30} y={78} w={20} h={46} vertical />
      <Marca x={190} y={78} w={20} h={46} vertical />
    </>
  ),
  backdrop: (
    <>
      <rect x="30" y="10" width="180" height="92" />
      <Marca x={40} y={20} w={46} h={18} />
      <rect x="97" y="20" width="46" height="18" />
      <Marca x={154} y={20} w={46} h={18} />
      <rect x="40" y="46" width="46" height="18" />
      <Marca x={97} y={46} w={46} h={18} />
      <rect x="154" y="46" width="46" height="18" />
      <Marca x={40} y={72} w={46} h={18} />
      <rect x="97" y="72" width="46" height="18" />
      <Marca x={154} y={72} w={46} h={18} />
      <rect x="50" y="108" width="140" height="12" />
      <path d="M90 108v-12M150 108v-12M70 120v14M170 120v14" />
      <circle cx="90" cy="94" r="3" />
      <circle cx="150" cy="94" r="3" />
    </>
  ),
  estande: (
    <>
      <path d="M50 54L120 16L190 54Z" />
      <path d="M58 54V128M182 54V128M40 128H200" />
      <rect x="70" y="84" width="100" height="44" />
      <Marca x={84} y={92} w={72} h={22} />
      <Marca x={92} y={34} w={56} h={14} />
    </>
  ),
  "uniforme-competicao": (
    <>
      <path d="M84 16l-44 22l14 28l18 -8v70h96v-70l18 8l14 -28l-44 -22q-16 14 -36 0z" />
      <Marca x={92} y={60} w={56} h={22} />
      <Marca x={46} y={38} w={16} h={14} />
    </>
  ),
  "uniforme-passeio": (
    <>
      <path d="M86 16l-46 24l12 30l20 -8v70h96v-70l20 8l12 -30l-46 -24l-34 22z" />
      <path d="M120 38v94" />
      <path d="M86 16l34 22l34 -22" />
      <Marca x={132} y={52} w={30} h={14} />
    </>
  ),
  "uniforme-treino": (
    <>
      <path d="M58 10l-30 14l8 20l12 -5v46h68v-46l12 5l8 -20l-30 -14q-12 10 -24 0z" />
      <Marca x={66} y={44} w={36} h={14} />
      <path d="M148 40h64l6 70h-30l-6 -40l-6 40h-30z" />
      <Marca x={154} y={46} w={22} h={12} />
    </>
  ),
  "diaria-atleta": (
    <>
      {pessoa(70, 44, 2.2)}
      <rect x="130" y="30" width="86" height="78" rx="4" />
      <path d="M130 50H216M150 24v12M196 24v12" />
      {[0, 1, 2, 3].flatMap((c) =>
        [0, 1, 2].map((l) => <rect key={`${c}${l}`} x={140 + c * 18} y={58 + l * 16} width="12" height="10" />),
      )}
      <Marca x={158} y={74} w={12} h={10} />
    </>
  ),
  hospitalidade: (
    <>
      <path d="M14 128H226M24 16H216" />
      <Marca x={84} y={24} w={72} h={18} />
      {[60, 120, 180].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={96} rx={18} ry={6} />
          <path d={`M${x} 102v20`} />
          {pessoa(x - 26, 78, 0.8)}
          {pessoa(x + 26, 78, 0.8)}
        </g>
      ))}
    </>
  ),
  camarote: (
    <>
      <path d="M10 130L60 80H180L230 130" />
      <path d="M30 110H210M45 95H195" />
      <rect x="70" y="20" width="100" height="44" />
      <path d="M70 40H170M103 20v20M137 20v20" />
      {pessoa(88, 26, 0.6)}
      {pessoa(120, 26, 0.6)}
      {pessoa(152, 26, 0.6)}
      <Marca x={86} y={46} w={68} h={14} />
    </>
  ),
  catering: (
    <>
      <ellipse cx="120" cy="100" rx="96" ry="22" />
      <ellipse cx="82" cy="94" rx="24" ry="8" />
      <ellipse cx="146" cy="94" rx="24" ry="8" />
      <path d="M182 60h16l-4 34h-8zM40 60h14l-2 34h-10z" />
      <Marca x={92} y={110} w={56} h={12} />
    </>
  ),
  "espaco-exclusivo": (
    <>
      {[0, 1, 2].flatMap((l) =>
        [0, 1, 2, 3, 4, 5].map((c) => (
          <rect key={`${l}${c}`} x={36 + c * 30} y={40 + l * 28} width="20" height="16" rx="3" />
        )),
      )}
      <path d="M20 34H220" strokeDasharray="6 4" />
      <path d="M20 34v-8M220 34v-8" />
      <Marca x={84} y={10} w={72} h={16} />
    </>
  ),
  "evento-corporativo": (
    <>
      <rect x="50" y="12" width="140" height="56" />
      <Marca x={80} y={28} w={80} h={22} />
      <path d="M30 78H210" />
      {[0, 1, 2, 3, 4, 5, 6].map((c) => pessoa(48 + c * 24, 96, 0.7))}
      {[0, 1, 2, 3, 4, 5].map((c) => pessoa(60 + c * 24, 118, 0.7))}
    </>
  ),
  telao: (
    <>
      <rect x="40" y="10" width="160" height="90" rx="4" />
      <rect x="50" y="20" width="140" height="70" />
      <Marca x={78} y={40} w={84} h={30} />
      <path d="M110 100v28M130 100v28M90 130H150" />
    </>
  ),
  som: (
    <>
      <rect x="40" y="30" width="56" height="84" rx="6" />
      <circle cx="68" cy="88" r="16" />
      <circle cx="68" cy="50" r="8" />
      <path d="M112 54q12 18 0 36M124 44q22 28 0 56M136 34q32 38 0 76" />
      <Marca x={150} y={60} w={72} h={22} />
    </>
  ),
  publico: (
    <>
      <path d="M10 130H230M20 110H220M30 90H210M40 70H200" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((c) => pessoa(36 + c * 24, 112, 0.6))}
      {[0, 1, 2, 3, 4, 5, 6].map((c) => pessoa(48 + c * 24, 92, 0.6))}
      {[0, 1, 2, 3, 4, 5].map((c) => pessoa(60 + c * 24, 72, 0.6))}
      <Marca x={70} y={24} w={100} h={22} />
    </>
  ),
  tv: (
    <>
      <rect x="30" y="12" width="180" height="104" rx="6" />
      <rect x="40" y="22" width="160" height="84" />
      <polygon points="60,100 180,100 160,60 80,60" />
      <Marca x={46} y={28} w={50} h={14} />
      <path d="M100 116l-12 14M140 116l12 14" />
    </>
  ),
  camisa: (
    <>
      <path d="M120 6v10" />
      <path d="M84 22l-40 20l12 26l16 -7v68h96v-68l16 7l12 -26l-40 -20q-16 12 -32 0z" />
      <Marca x={94} y={62} w={52} h={20} />
      <path d="M180 100l26 0l0 22l-26 0l-8 -11z" />
    </>
  ),
  amostras: (
    <>
      {pessoa(60, 40, 2)}
      <rect x="110" y="70" width="40" height="40" />
      <path d="M110 70l20 -14l20 14M130 56v14" />
      <Marca x={114} y={84} w={32} h={14} />
      <rect x="170" y="80" width="30" height="30" />
      <Marca x={172} y={88} w={26} h={12} />
    </>
  ),
  redes: (
    <>
      <rect x="84" y="6" width="72" height="128" rx="10" />
      <rect x="92" y="20" width="56" height="56" />
      <Marca x={98} y={40} w={44} h={16} />
      <path d="M96 92q6 -8 12 0q6 -8 12 0q0 8 -12 16q-12 -8 -12 -16z" />
      <path d="M128 90h18M128 100h14" />
    </>
  ),
};

export function Ilustracao({ id, className }: { id: IdIlustracao; className?: string }) {
  return (
    <svg
      viewBox="0 0 240 140"
      role="img"
      aria-hidden
      className={`h-auto w-full max-w-xs text-neutral-400 dark:text-neutral-500 ${className ?? ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {DESENHOS[id]}
    </svg>
  );
}
