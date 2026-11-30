import type { Metadata } from "next";
import Link from "next/link";
import { NOME_FATOR } from "@/motor";
import { CASOS, valuationEntregue } from "@/lib/casos";
import { inteiro, reais, reaisCentavos } from "@/lib/formato";

export const metadata: Metadata = { title: "Casos" };

export default function Casos() {
  const linhas = CASOS.map((c) => ({ c, r: valuationEntregue(c) })).sort(
    (a, b) => b.r.valorJusto - a.r.valorJusto,
  );
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Casos</h1>
      <p className="max-w-2xl text-neutral-600 dark:text-neutral-400">
        Valuations entregues a confederações (metodologia v2.0), reproduzidos pelo motor da plataforma a partir das respostas originais. Cada caso mostra também o recálculo pela metodologia atual.
      </p>
      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {linhas.map(({ c, r }) => (
          <li key={c.slug}>
            <Link href={`/casos/${c.slug}`} className="flex flex-wrap items-baseline gap-x-6 gap-y-1 py-4 hover:text-emerald-600">
              <span className="w-full font-medium sm:w-80">
                {c.entidade} <span className="text-neutral-400">({c.ano})</span>
              </span>
              <span className="w-32 font-semibold tabular-nums">{reais(r.valorJusto)}</span>
              <span className="w-40 text-sm tabular-nums text-neutral-500">{inteiro(r.pessoas)} pessoas</span>
              <span className="text-sm text-neutral-500">
                CPP {reaisCentavos(r.custoPerCapita)} · {r.destaques.map((f) => NOME_FATOR[f]).slice(0, 2).join(", ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
