import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Relatorio } from "@/components/Relatorio";
import { CASOS, casoPorSlug, valuationAtual, valuationEntregue } from "@/lib/casos";
import { inteiro, percentual, reais, reaisCentavos } from "@/lib/formato";

export function generateStaticParams() {
  return CASOS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/casos/[slug]">): Promise<Metadata> {
  const caso = casoPorSlug((await params).slug);
  return { title: caso ? `Valuation ${caso.sigla} ${caso.ano}` : "Caso" };
}

export default async function Caso({ params }: PageProps<"/casos/[slug]">) {
  const caso = casoPorSlug((await params).slug);
  if (!caso) notFound();
  const entregue = valuationEntregue(caso);
  const atual = valuationAtual(caso);
  const variacao = atual.valorJusto / entregue.valorJusto - 1;
  return (
    <div className="space-y-8">
      <header>
        <Link href="/casos" className="text-sm text-neutral-500 hover:underline">
          ← Casos
        </Link>
        <h1 className="mt-2 text-3xl font-semibold">{caso.entidade}</h1>
        <p className="text-neutral-500">Valuation {caso.ano}, como entregue (metodologia v2.0)</p>
      </header>

      <Relatorio resultado={entregue} />

      <aside className="space-y-2 rounded-2xl border border-neutral-200 p-6 text-sm dark:border-neutral-800">
        <h2 className="text-lg font-semibold">Se recalculado hoje (metodologia {atual.versao})</h2>
        <p>
          Valor justo {reais(atual.valorJusto)} ({variacao >= 0 ? "+" : ""}
          {percentual(variacao)}), faixa {atual.faixa.replace("Propriedades ", "")}. {inteiro(atual.pessoas)} pessoas
          alcançadas a {reaisCentavos(atual.custoPerCapita)} cada; {inteiro(atual.impactos)} impactos a{" "}
          {reaisCentavos(atual.cpm)} por mil.
        </p>
        {atual.alertas.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-amber-800 dark:text-amber-300">
            {atual.alertas.map((a, i) => (
              <li key={i}>{a.mensagem}</li>
            ))}
          </ul>
        )}
        <p className="text-neutral-500">
          O valor entregue não muda. <Link href="/metodologia" className="underline">Veja o que mudou na v2.1</Link>.
        </p>
      </aside>
    </div>
  );
}
