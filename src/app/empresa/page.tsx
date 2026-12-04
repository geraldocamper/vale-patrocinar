import type { Metadata } from "next";
import { Matching } from "@/components/Matching";

export const metadata: Metadata = { title: "Para empresas" };

export default function Empresa() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Encontre propriedades com o DNA da sua marca</h1>
        <p className="max-w-2xl text-neutral-600 dark:text-neutral-400">
          Escolha os objetivos estratégicos e o orçamento. As propriedades são ordenadas pelo quanto do seu valor
          justo vem justamente daquilo que você busca.
        </p>
      </header>
      {/* Vitrine alimentada pelos planos que os detentores publicarem (fase de contas e publicação). */}
      <Matching propriedades={[]} />
    </div>
  );
}
