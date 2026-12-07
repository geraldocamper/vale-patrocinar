import type { Metadata } from "next";
import Link from "next/link";
import { Decisao } from "@/components/empresa/Decisao";

export const metadata: Metadata = { title: "Decisão de patrocínio" };

export default function PaginaDecisao() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Da estratégia à decisão de patrocínio</h1>
        <p className="max-w-3xl text-neutral-600 dark:text-neutral-400">
          Compare as propostas com a estratégia da sua marca, veja onde cada uma cai no mapa de aderência e descubra
          investimentos que vão além da cota.{" "}
          <Link href="/empresa" className="text-emerald-700 underline dark:text-emerald-400">
            Rever a estratégia
          </Link>
        </p>
      </header>
      <Decisao />
    </div>
  );
}
