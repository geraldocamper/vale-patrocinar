import { COORDENADAS, OBJETIVOS, type Objetivo } from "@/empresa/listas";
import type { Avaliacao } from "@/empresa/calculo";

const L = 320;
/** Margem externa (rótulos dos quadrantes e eixos) e folga interna (pontos não encostam na borda). */
const M = 34;
const P = 10;
const px = (x: number) => M + P + (x / 10) * (L - 2 * M - 2 * P);
const py = (y: number) => L - M - P - (y / 10) * (L - 2 * M - 2 * P);

function Moldura({
  cantos,
  eixoX,
  eixoY,
  children,
  titulo,
}: {
  cantos: [string, string, string, string];
  eixoX?: string;
  eixoY?: string;
  children: React.ReactNode;
  titulo: string;
}) {
  const [se, sd, ie, id] = cantos;
  return (
    <svg viewBox={`0 0 ${L} ${L}`} role="img" aria-label={titulo} className="h-auto w-full max-w-md">
      <rect x={M} y={M} width={L - 2 * M} height={L - 2 * M} className="fill-neutral-50 dark:fill-neutral-900" />
      <rect
        x={px(5)}
        y={M}
        width={L - M - px(5)}
        height={py(5) - M}
        className="fill-emerald-50 dark:fill-emerald-950/60"
      />
      <line x1={px(5)} y1={M} x2={px(5)} y2={L - M} className="stroke-neutral-300 dark:stroke-neutral-700" />
      <line x1={M} y1={py(5)} x2={L - M} y2={py(5)} className="stroke-neutral-300 dark:stroke-neutral-700" />
      <g className="fill-neutral-500 text-[9px] font-semibold uppercase tracking-wide">
        <text x={M} y={M - 6}>
          {se}
        </text>
        <text x={L - M} y={M - 6} textAnchor="end">
          {sd}
        </text>
        <text x={M} y={L - M + 13}>
          {ie}
        </text>
        <text x={L - M} y={L - M + 13} textAnchor="end">
          {id}
        </text>
      </g>
      {eixoX && (
        <text x={L / 2} y={L - 3} textAnchor="middle" className="fill-neutral-500 text-[10px]">
          {eixoX} →
        </text>
      )}
      {eixoY && (
        <text
          x={20}
          y={L / 2}
          textAnchor="middle"
          transform={`rotate(-90 20 ${L / 2})`}
          className="fill-neutral-500 text-[10px]"
        >
          {eixoY} →
        </text>
      )}
      {children}
    </svg>
  );
}

const CURTO: Record<Objetivo, string> = {
  visibilidade: "Visibilidade",
  digital: "Digital",
  comunidade: "Comunidade",
  premium: "Premium",
  receitas: "Receitas",
  esg: "ESG",
  endomarketing: "Endomarketing",
  mercados: "Novos mercados",
  pd: "P&D",
  lei: "Lei de incentivo",
};

/** Mapa estratégico (apresentação ao Itaú, 2024): os 10 fatores e a posição da marca. */
export function MapaEstrategico({
  escolhidos,
  posicao,
  nome,
}: {
  escolhidos: Objetivo[];
  posicao: [number, number] | null;
  nome: string;
}) {
  return (
    <Moldura
      titulo="Mapa estratégico da marca"
      cantos={["Relacionamento", "Retorno econômico", "Comunicação", "Reputação"]}
    >
      {OBJETIVOS.map((o) => {
        const [x, y] = COORDENADAS[o];
        const ativo = escolhidos.includes(o);
        const direita = x >= 8;
        return (
          <g key={o}>
            <circle
              cx={px(x)}
              cy={py(y)}
              r={ativo ? 5 : 3.5}
              className={ativo ? "fill-emerald-600" : "fill-neutral-400 dark:fill-neutral-600"}
            />
            <text
              x={px(x) + (direita ? -7 : 7)}
              y={py(y) + 3}
              textAnchor={direita ? "end" : "start"}
              className={`text-[9px] ${ativo ? "fill-emerald-800 font-semibold dark:fill-emerald-300" : "fill-neutral-500"}`}
            >
              {CURTO[o]}
            </text>
          </g>
        );
      })}
      {posicao && (
        <g>
          <circle
            cx={px(posicao[0])}
            cy={py(posicao[1])}
            r={7}
            className="fill-neutral-900 stroke-white dark:fill-white dark:stroke-neutral-900"
            strokeWidth={2}
            fillOpacity={0.85}
          />
          <text
            x={px(posicao[0])}
            y={py(posicao[1]) - 13}
            textAnchor="middle"
            className="fill-neutral-900 text-[10px] font-semibold dark:fill-white"
          >
            {nome || "Sua marca"}
          </text>
        </g>
      )}
    </Moldura>
  );
}

/** Mapa de aderência (modelo Unimed, 2015): adequação à estratégia × aceitação na empresa. */
export function MapaAderencia({ avaliacoes }: { avaliacoes: Avaliacao[] }) {
  return (
    <Moldura
      titulo="Mapa de aderência das propostas"
      cantos={["Repensar", "Focar investimentos", "Não investir", "Rever estratégia"]}
      eixoX="Adequação à estratégia"
      eixoY="Aceitação na empresa"
    >
      {avaliacoes.map((a, k) =>
        a.x === null || a.y === null ? null : (
          <g key={a.proposta.id}>
            <circle cx={px(a.x)} cy={py(a.y)} r={9} className="fill-emerald-700" />
            <text x={px(a.x)} y={py(a.y) + 3.5} textAnchor="middle" className="fill-white text-[10px] font-semibold">
              {k + 1}
            </text>
          </g>
        ),
      )}
    </Moldura>
  );
}
