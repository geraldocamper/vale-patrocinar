import type { Resultado } from "@/motor";
import type { Origem } from "./telas";

export type Nivel = "Alta" | "Média" | "Baixa";

/**
 * Confiabilidade das informações (o "Baixa → Alta" dos planos): parcela do valor
 * tangível apoiada em resposta com fonte informada (link ou documento).
 * Faixas propostas em 02/12/2026, a calibrar: Alta ≥ 70 %, Média ≥ 40 %.
 */
export function confiabilidade(r: Resultado, origens: Record<string, Origem>) {
  const total = r.contribuicoes.reduce((a, c) => a + c.valor, 0);
  const comFonte = r.contribuicoes.filter((c) => origens[c.codigo]?.fonte?.trim()).reduce((a, c) => a + c.valor, 0);
  const indice = total ? comFonte / total : 0;
  const nivel: Nivel = indice >= 0.7 ? "Alta" : indice >= 0.4 ? "Média" : "Baixa";
  const naoSei = Object.values(origens).filter((o) => o.naoSei).length;
  return { indice, nivel, naoSei };
}
