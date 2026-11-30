import cbtm from "../../tests/casos/cbtm-2026.json";
import cbbs from "../../tests/casos/cbbs-2025.json";
import cbcricket from "../../tests/casos/cbcricket-2025.json";
import cbfa from "../../tests/casos/cbfa-2025.json";
import cbsquash from "../../tests/casos/cbsquash-2025.json";
import type { Respostas } from "@/motor";

/** Casos reais usados como exemplo e como teste de regressão do motor. */
export interface CasoExemplo {
  slug: string;
  entidade: string;
  sigla: string;
  ano: string;
  respostas: Respostas;
}

const brutos = [cbtm, cbbs, cbcricket, cbfa, cbsquash] as unknown as {
  case: string;
  entity: string;
  sigla?: string;
  answers: Respostas;
}[];

export const CASOS: CasoExemplo[] = brutos.map((c) => ({
  slug: c.case,
  entidade: c.entity,
  sigla: c.sigla ?? c.case.split("-")[0].toUpperCase(),
  ano: c.case.split("-")[1],
  respostas: c.answers,
}));

export const casoPorSlug = (slug: string) => CASOS.find((c) => c.slug === slug);
