import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { calcularValuation, METODOLOGIA_V2, MORADORES_POR_DOMICILIO, numero, type Fator, type Metodologia, type Respostas } from "../src/motor";

/**
 * Testes de regressão: cada caso é uma planilha real de valuation v2.0
 * (valores "esperados" lidos das células calculadas pelo Excel).
 * Critério de aceite: diferença máxima de R$ 1 por fator.
 */

interface Caso {
  case: string;
  entity: string;
  answers: Respostas;
  /** Divergências conhecidas da planilha original, reproduzidas só no teste. */
  ajustesPlanilha?: Partial<Pick<Metodologia, "gatilhoLeiIncentivo" | "multiplicadorPessoas">>;
  expected: {
    scores: Record<string, number>;
    indices: Record<string, number>;
    fatores: Record<string, { pax: number; brl: number; acoes: number; valor: number }>;
    bonusPD: number;
    valorJusto: number;
    pessoas: number;
    custoPerCapita: number;
    cotas: Record<string, { pct: number; valor: number; marcas: number }>;
  };
}

const dir = join(__dirname, "casos");
const casos: Caso[] = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));

const FATOR_PLANILHA: Record<Fator, string> = {
  endomarketing: "Endomarketing",
  comunidade: "Envolver Comunidade (Fãs/Praticantes)",
  esg: "ESG",
  receitas: "Geração de Novas Receitas",
  digital: "Presença Digital",
  premium: "Relacionamento Premium",
  visibilidade: "Visibilidade",
};

const INDICE_PLANILHA: Record<string, string> = {
  geral: "GERAL",
  endomarketing: "ENDOMARKETING",
  comunidade: "ENVOLVER COMUNIDADE",
  esg: "ESG",
  receitas: "GERAÇÃO DE NOVAS RECEITAS",
  digital: "PRESENÇA DIGITAL",
  premium: "RELACIONAMENTO PREMIUM",
  visibilidade: "VISIBILIDADE",
};

const COTA_PLANILHA: Record<string, string> = {
  master: "Master",
  oficial: "Oficial",
  top: "Top",
  apoio: "Apoio",
  parceiro: "Parceiro",
};

describe("metodologia v2.0", () => {
  it("tem 142 perguntas e 291 pontos de intangível", () => {
    expect(METODOLOGIA_V2.perguntas).toHaveLength(142);
    const max = METODOLOGIA_V2.perguntas
      .filter((p) => p.classificacao === "intangivel")
      .reduce((a, p) => a + (p.maximo ?? 0), 0);
    expect(max).toBe(291);
  });
});

describe.each(casos)("caso $case ($entity)", (caso) => {
  const { gatilhoLeiIncentivo, multiplicadorPessoas } = caso.ajustesPlanilha ?? {};
  const metodologia: Metodologia = {
    ...METODOLOGIA_V2,
    ...(gatilhoLeiIncentivo && { gatilhoLeiIncentivo }),
    ...(multiplicadorPessoas && { multiplicadorPessoas }),
  };
  const r = calcularValuation(metodologia, caso.answers);

  it("pontua cada pergunta como a planilha", () => {
    for (const [codigo, esperado] of Object.entries(caso.expected.scores)) {
      const p = metodologia.perguntas.find((q) => q.codigo === codigo)!;
      // Itens de inventário e textos tangíveis não pontuam no motor.
      if (p.classificacao === "tangivel") continue;
      expect(r.pontuacoes[codigo], codigo).toBeCloseTo(esperado ?? 0, 9);
    }
  });

  it("calcula os índices de intangível por categoria", () => {
    for (const [cat, nome] of Object.entries(INDICE_PLANILHA)) {
      expect(r.indices[cat as keyof typeof r.indices], cat).toBeCloseTo(caso.expected.indices[nome], 9);
    }
  });

  it("calcula valor, pessoas, ações e R$ por fator (diferença ≤ R$ 1)", () => {
    for (const f of r.fatores) {
      const e = caso.expected.fatores[FATOR_PLANILHA[f.fator]];
      expect(Math.abs(f.valor - e.valor), `${f.fator} valor`).toBeLessThanOrEqual(1);
      expect(f.pessoas, `${f.fator} pessoas`).toBeCloseTo(e.pax, 6);
      expect(f.reais, `${f.fator} R$`).toBeCloseTo(e.brl, 6);
      expect(f.acoes, `${f.fator} ações`).toBeCloseTo(e.acoes, 6);
    }
  });

  it("calcula bônus P&D, valor justo, pessoas e custo per capita", () => {
    expect(Math.abs(r.bonusPD - (caso.expected.bonusPD ?? 0))).toBeLessThanOrEqual(1);
    expect(Math.abs(r.valorJusto - caso.expected.valorJusto)).toBeLessThanOrEqual(1);
    expect(r.pessoas).toBeCloseTo(caso.expected.pessoas, 6);
    expect(r.custoPerCapita).toBeCloseTo(caso.expected.custoPerCapita, 6);
  });

  it("distribui as cotas pela faixa de valor", () => {
    for (const c of r.cotas) {
      const e = caso.expected.cotas[COTA_PLANILHA[c.cota]];
      expect(c.percentual, c.cota).toBeCloseTo(e.pct ?? 0, 9);
      expect(c.marcas, c.cota).toBe(e.marcas ?? 0);
      expect(Math.abs(c.valor - (e.valor ?? 0)), c.cota).toBeLessThanOrEqual(1);
    }
  });
});

describe("numero", () => {
  it("lê formatos pt-BR e internacionais", () => {
    expect(numero("16.000")).toBe(16000);
    expect(numero("1.234,56")).toBe(1234.56);
    expect(numero("1234.56")).toBe(1234.56);
    expect(numero("0.5")).toBe(0.5);
    expect(numero("0.125")).toBe(0.125);
    expect(numero("")).toBe(0);
  });
});

describe("regras corrigidas (decisão de 2026-11-30)", () => {
  const cbtm = casos.find((c) => c.case === "cbtm-2026")!;

  it("aplica o bônus de lei de incentivo pela pergunta 2.01.27 na CBTM 2026", () => {
    const r = calcularValuation(METODOLOGIA_V2, cbtm.answers);
    expect(r.valorJusto).toBeCloseTo(6_155_850.09, 1);
    expect(r.valorJusto).toBeGreaterThan(cbtm.expected.valorJusto);
  });

  it("multiplica crianças em contraturno pelos moradores por domicílio (Censo 2022)", () => {
    expect(MORADORES_POR_DOMICILIO).toBe(2.79);
    const r = calcularValuation(METODOLOGIA_V2, { "2.04.01": 100 });
    expect(r.fatores.find((f) => f.fator === "esg")!.pessoas).toBeCloseTo(279, 9);
  });
});
