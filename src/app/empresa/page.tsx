import type { Metadata } from "next";
import { calcularValuation, METODOLOGIA_V2 } from "@/motor";
import { Matching } from "@/components/Matching";
import { CASOS } from "@/lib/casos";

export const metadata: Metadata = { title: "Para empresas" };

export default function Empresa() {
  const propriedades = CASOS.map((c) => ({
    slug: c.slug,
    entidade: c.entidade,
    resultado: calcularValuation(METODOLOGIA_V2, c.respostas),
  }));
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Encontre propriedades com o DNA da sua marca</h1>
        <p className="max-w-2xl text-neutral-600 dark:text-neutral-400">
          Escolha os objetivos estratégicos e o orçamento. As propriedades são ordenadas pelo quanto do seu valor
          justo vem justamente daquilo que você busca.
        </p>
      </header>
      <Matching propriedades={propriedades} />
    </div>
  );
}
