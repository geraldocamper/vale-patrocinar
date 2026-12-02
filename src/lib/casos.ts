import cbtm from "../../tests/casos/cbtm-2026.json";
import cbbs from "../../tests/casos/cbbs-2025.json";
import cbcricket from "../../tests/casos/cbcricket-2025.json";
import cbfa from "../../tests/casos/cbfa-2025.json";
import cbsquash from "../../tests/casos/cbsquash-2025.json";
import {
  calcularValuation,
  METODOLOGIA_ATUAL,
  METODOLOGIA_V2,
  type Metodologia,
  type Respostas,
  type Resultado,
} from "@/motor";

/**
 * Valuations já entregues por Geraldo (CBTM, CBBS, CBCricket, CBFA, CBSquash).
 * Uso INTERNO: balizadores e testes de regressão. Não exibir na interface pública.
 */
export interface CasoExemplo {
  slug: string;
  entidade: string;
  sigla: string;
  ano: string;
  respostas: Respostas;
  /** Metodologia exatamente como aplicada na planilha entregue (v2.0). */
  metodologiaEntregue: Metodologia;
}

type Bruto = {
  case: string;
  entity: string;
  sigla?: string;
  answers: Respostas;
  ajustesPlanilha?: Partial<Pick<Metodologia, "gatilhoLeiIncentivo" | "multiplicadorPessoas">>;
};

const brutos = [cbtm, cbbs, cbcricket, cbfa, cbsquash] as unknown as Bruto[];

export const CASOS: CasoExemplo[] = brutos.map((c) => {
  const { gatilhoLeiIncentivo, multiplicadorPessoas } = c.ajustesPlanilha ?? {};
  return {
    slug: c.case,
    entidade: c.entity,
    sigla: c.sigla ?? c.case.split("-")[0].toUpperCase(),
    ano: c.case.split("-")[1],
    respostas: c.answers,
    metodologiaEntregue: {
      ...METODOLOGIA_V2,
      ...(gatilhoLeiIncentivo && { gatilhoLeiIncentivo }),
      ...(multiplicadorPessoas && { multiplicadorPessoas }),
    },
  };
});

export const casoPorSlug = (slug: string) => CASOS.find((c) => c.slug === slug);

/** Valor entregue ao cliente: não muda com revisões da metodologia. */
export const valuationEntregue = (c: CasoExemplo): Resultado => calcularValuation(c.metodologiaEntregue, c.respostas);

/** Mesmas respostas recalculadas pela metodologia atual. */
export const valuationAtual = (c: CasoExemplo): Resultado => calcularValuation(METODOLOGIA_ATUAL, c.respostas);
