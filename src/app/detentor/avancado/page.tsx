import type { Metadata } from "next";
import Link from "next/link";
import { Questionario } from "@/components/Questionario";

export const metadata: Metadata = { title: "Modo avançado do questionário" };

export default function Avancado() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Modo avançado: todas as perguntas</h1>
        <p className="max-w-2xl text-neutral-600 dark:text-neutral-400">
          Para quem já conhece a metodologia. As respostas são as mesmas da{" "}
          <Link href="/detentor" className="text-emerald-700 underline dark:text-emerald-400">
            jornada guiada
          </Link>
          : o que mudar aqui aparece lá. Perguntas escondidas pela ramificação, de fatores não escolhidos ou marcadas
          como “não sei” não entram no valor.
        </p>
      </header>
      <Questionario />
    </div>
  );
}
