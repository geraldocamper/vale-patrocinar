import type { Metadata } from "next";
import { Questionario } from "@/components/Questionario";
import { CASOS } from "@/lib/casos";

export const metadata: Metadata = { title: "Questionário do detentor de direitos" };

export default function Detentor() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Valuation da sua propriedade esportiva</h1>
        <p className="max-w-2xl text-neutral-600 dark:text-neutral-400">
          Responda pelas abas, na ordem que preferir. O valor é recalculado a cada resposta e o rascunho fica salvo
          neste navegador. Use dados dos últimos 12 meses.
        </p>
      </header>
      <Questionario exemplos={CASOS.map(({ slug, sigla, respostas }) => ({ slug, sigla, respostas }))} />
    </div>
  );
}
