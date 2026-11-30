import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { calcularValuation, METODOLOGIA_V2 } from "@/motor";
import { Relatorio } from "@/components/Relatorio";
import { CASOS, casoPorSlug } from "@/lib/casos";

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
  const r = calcularValuation(METODOLOGIA_V2, caso.respostas);
  return (
    <div className="space-y-8">
      <header>
        <Link href="/casos" className="text-sm text-neutral-500 hover:underline">
          ← Casos
        </Link>
        <h1 className="mt-2 text-3xl font-semibold">{caso.entidade}</h1>
        <p className="text-neutral-500">Valuation {caso.ano}</p>
      </header>
      <Relatorio resultado={r} />
    </div>
  );
}
