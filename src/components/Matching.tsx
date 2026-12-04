"use client";

import { useMemo, useState } from "react";
import { FATORES, NOME_FATOR, type Fator, type Resultado } from "@/motor";
import { inteiro, percentual, reais, reaisCentavos } from "@/lib/formato";

export interface Propriedade {
  slug: string;
  entidade: string;
  resultado: Resultado;
}

/**
 * Aderência marca × propriedade (heurística preliminar, a calibrar):
 *   70 % participação dos fatores escolhidos no valor da propriedade
 *   30 % existência de uma cota cujo valor por marca cabe no orçamento
 */
function avaliar(p: Propriedade, objetivos: Fator[], orcamento: number) {
  const total = p.resultado.fatores.reduce((a, f) => a + f.valor, 0) || 1;
  const foco = objetivos.length
    ? p.resultado.fatores.filter((f) => objetivos.includes(f.fator)).reduce((a, f) => a + f.valor, 0) / total
    : 0;
  const cota = [...p.resultado.cotas]
    .filter((c) => c.valorPorMarca !== null && (!orcamento || c.valorPorMarca <= orcamento))
    .sort((a, b) => (b.valorPorMarca ?? 0) - (a.valorPorMarca ?? 0))[0];
  return { foco, cota, nota: 0.7 * foco + 0.3 * (cota ? 1 : 0) };
}

export function Matching({ propriedades }: { propriedades: Propriedade[] }) {
  const [objetivos, setObjetivos] = useState<Fator[]>(["comunidade", "digital"]);
  const [orcamento, setOrcamento] = useState("500000");

  const ranking = useMemo(() => {
    const o = Number(orcamento.replace(/\D/g, "")) || 0;
    return propriedades
      .map((p) => ({ p, ...avaliar(p, objetivos, o) }))
      .sort((a, b) => b.nota - a.nota);
  }, [propriedades, objetivos, orcamento]);

  const alternar = (f: Fator) =>
    setObjetivos((o) => (o.includes(f) ? o.filter((x) => x !== f) : [...o, f]));

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="mb-2 font-medium">O que a sua marca quer do patrocínio?</legend>
        <div className="flex flex-wrap gap-2">
          {FATORES.map((f) => (
            <button
              key={f}
              onClick={() => alternar(f)}
              aria-pressed={objetivos.includes(f)}
              className={`rounded-full px-3 py-1 text-sm ${objetivos.includes(f) ? "bg-emerald-600 text-white" : "bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800"}`}
            >
              {NOME_FATOR[f]}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block max-w-xs">
        <span className="font-medium">Orçamento anual por propriedade (R$)</span>
        <input
          inputMode="numeric"
          value={orcamento}
          onChange={(e) => setOrcamento(e.target.value)}
          className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
        />
      </label>

      {ranking.length === 0 && (
        <p className="rounded-xl border border-dashed border-neutral-300 p-6 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
          Ainda não há planos de patrocínio publicados. Quando os detentores publicarem os seus, eles aparecem aqui,
          ordenados pela aderência aos objetivos e ao orçamento da sua marca.
        </p>
      )}
      <ol className="space-y-3">
        {ranking.map(({ p, foco, cota, nota }, i) => (
          <li key={p.slug} className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
            <div className="flex flex-wrap items-baseline gap-x-4">
              <span className="text-neutral-400">{i + 1}.</span>
              <span className="font-medium">{p.entidade}</span>
              <span className="ml-auto text-sm text-neutral-500">Aderência {percentual(nota)}</span>
            </div>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              {percentual(foco)} do valor vem dos seus objetivos · valor justo {reais(p.resultado.valorJusto)} ·{" "}
              {inteiro(p.resultado.pessoas)} pessoas · CPP {reaisCentavos(p.resultado.custoPerCapita)}
            </p>
            <p className="mt-1 text-sm">
              {cota ? (
                <>
                  Cota que cabe no orçamento: <strong>{cota.nome}</strong>, {reais(cota.valorPorMarca ?? 0)} por marca.
                </>
              ) : (
                <span className="text-amber-700 dark:text-amber-400">Nenhuma cota cabe neste orçamento.</span>
              )}
            </p>
          </li>
        ))}
      </ol>
      <p className="text-xs text-neutral-500">
        Ordenação preliminar: 70 % aderência aos objetivos, 30 % orçamento. Os pesos serão calibrados com o
        questionário completo do patrocinador (público, território, atributos e modalidade).
      </p>
    </div>
  );
}
