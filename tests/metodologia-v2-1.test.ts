import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  calcularValuation,
  cotasDaFaixa,
  COTAS,
  MEDIANAS_ENGAJAMENTO,
  METODOLOGIA_V2,
  METODOLOGIA_V2_1 as M,
  CHAVE_FATORES_ADICIONAIS,
  fatoresEscolhidos,
  type Respostas,
} from "../src/motor";

const casos: { case: string; answers: Respostas }[] = readdirSync(join(__dirname, "casos"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(__dirname, "casos", f), "utf8")));
const caso = (id: string) => casos.find((c) => c.case === id)!.answers;
const pergunta = (codigo: string) => M.perguntas.find((p) => p.codigo === codigo)!;

/** Referência da v2.1 (30/11/2026). Mudou? Só com decisão metodológica registrada. */
const REFERENCIA_V2_1: Record<string, number> = {
  "cbbs-2025": 892_227,
  "cbcricket-2025": 5_809_912,
  "cbfa-2025": 623_933,
  "cbsquash-2025": 265_028,
  "cbtm-2026": 6_097_421,
};

describe("metodologia v2.1: casos de referência", () => {
  it.each(Object.entries(REFERENCIA_V2_1))("%s", (id, valor) => {
    expect(Math.abs(calcularValuation(M, caso(id)).valorJusto - valor)).toBeLessThan(1);
  });

  it("mantém 291 pontos de intangível e acrescenta a audiência de reportagens", () => {
    const ativas = M.perguntas.filter((p) => !p.inativa);
    expect(ativas).toHaveLength(142);
    expect(ativas.filter((p) => p.classificacao === "intangivel").reduce((a, p) => a + (p.maximo ?? 0), 0)).toBe(291);
    expect(pergunta("2.08.20").idvp?.base).toBe(0.05);
  });
});

describe("1. correções de erro", () => {
  it("1.1 bônus de P&D cresce com a abertura (base × 3 × I_geral × s)", () => {
    const r = calcularValuation(M, caso("cbtm-2026"));
    expect(r.bonusPD).toBeCloseTo(72_000 * 3 * r.indices.geral * (7 / 15), 6);
    const so1 = calcularValuation(M, { "2.01.16": "Sim" });
    const todos = calcularValuation(M, { "2.01.16": "Sim", "2.01.17": "Sim", "2.01.18": "Sim", "2.01.19": "Sim" });
    expect(todos.bonusPD).toBeGreaterThan(so1.bonusPD);
  });

  it("1.2 público com venda (2.05.07) é parte de 2.03.04: limitado e contado uma vez", () => {
    const r = calcularValuation(M, { "2.03.04": 8_000, "2.05.07": 34_104 });
    expect(r.pontuacoes["2.05.07"]).toBe(8_000);
    expect(r.pessoas).toBe(8_000);
    expect(r.impactos).toBe(8_000);
    expect(r.alertas.some((a) => a.codigo === "2.05.07" && a.mensagem.includes("não pode ser maior"))).toBe(true);
  });

  it("1.3 governança (2.04.07) vale 4 pontos, como o máximo", () => {
    expect(calcularValuation(M, { "2.04.07": "Sim" }).pontuacoes["2.04.07"]).toBe(4);
  });

  it("1.4 posts não têm valor; visitas ao site levam o multiplicador do índice Geral", () => {
    const r = calcularValuation(M, { "2.06.18": 500, "2.06.12": 1_000, "2.01.01": "Confederação" });
    expect(r.contribuicoes.find((c) => c.codigo === "2.06.18")).toBeUndefined();
    expect(r.contribuicoes.find((c) => c.codigo === "2.06.12")!.precoUnitario).toBeCloseTo(0.5 * 3 * r.indices.geral, 9);
  });
});

describe("2. medição", () => {
  it("2.1 separa pessoas alcançadas de impactos e conta a maior base de seguidores", () => {
    const r = calcularValuation(M, {
      "2.03.02": 1_000,
      "2.06.17": 50_000,
      "2.06.25": 20_000,
      "2.06.19": 300_000,
      "2.04.01": 100,
    });
    expect(r.alcanceSeparado).toBe(true);
    expect(r.pessoas).toBeCloseTo(1_000 + 50_000 + 279, 9);
    expect(r.impactos).toBeCloseTo(1_000 + 50_000 + 20_000 + 300_000 + 279, 9);
    expect(calcularValuation(METODOLOGIA_V2, caso("cbtm-2026")).alcanceSeparado).toBe(false);
  });

  it("2.2 limiares de engajamento pela mediana de cada rede", () => {
    // X: 1 ponto a partir de 0,015 % e 2 pontos acima de 0,030 % por post.
    const x = (eng: number) =>
      calcularValuation(M, { "2.06.15": eng, "2.06.13": 100_000, "2.06.14": 100 }).pontuacoes["2.06.16"];
    expect(x(1_000)).toBe(0); // 0,010 %
    expect(x(2_000)).toBe(1); // 0,020 %
    expect(x(5_000)).toBe(2); // 0,050 %
    expect(pergunta("2.06.24").regra).toEqual({
      tipo: "engajamento",
      limites: [MEDIANAS_ENGAJAMENTO.tiktok, 2 * MEDIANAS_ENGAJAMENTO.tiktok],
    });
  });

  it("2.3 alerta respostas fora da curva e incoerentes", () => {
    const cbtm = calcularValuation(M, caso("cbtm-2026"));
    expect(cbtm.alertas.filter((a) => a.mensagem.startsWith("Engajamento")).map((a) => a.codigo)).toEqual([
      "2.06.16",
      "2.06.20",
      "2.06.29",
    ]);
    expect(calcularValuation(M, caso("cbcricket-2025")).alertas.some((a) => a.codigo === "2.04.01")).toBe(true);
    const tv = calcularValuation(M, { "2.08.01": "Não", "2.08.03": 4 });
    expect(tv.alertas.some((a) => a.codigo === "2.08.03")).toBe(true);
  });

  it("2.4 retorno de mídia (AVE) fica fora; audiência de reportagens entra", () => {
    const r = calcularValuation(M, { "2.08.17": 1_000_000, "2.08.20": 10_000, "2.01.01": "Clube" });
    expect(r.contribuicoes.map((c) => c.codigo)).toEqual(["2.08.20"]);
  });
});

describe("3. calibração", () => {
  it("3.3 o valor de cada cota nunca cai quando o valor justo sobe", () => {
    let anterior = COTAS.map(() => 0);
    for (let v = 1_000; v <= 40_000_000; v += 2_500) {
      const f = cotasDaFaixa(M.faixasCotas, v, true);
      const soma = COTAS.reduce((a, c) => a + f.percentuais[c], 0);
      expect(soma).toBeCloseTo(1, 9);
      const atual = COTAS.map((c) => v * f.percentuais[c]);
      atual.forEach((x, i) => expect(x).toBeGreaterThanOrEqual(anterior[i] - 1e-6));
      anterior = atual;
    }
  });

  it("3.4 sustentabilidade: 1 (nenhuma solução) vale zero e 4 vale 4", () => {
    const pts = (v: number) => calcularValuation(M, { "2.04.08": v }).pontuacoes["2.04.08"];
    expect(pts(1)).toBe(0);
    expect(pts(4)).toBe(4);
    expect(pts(2)).toBeCloseTo(4 / 3, 9);
  });

  it("3.1 correção monetária multiplica preços em pessoas e ações, não frações de R$", () => {
    const resp = { "2.03.02": 1_000, "2.05.01": 100_000, "2.01.01": "Clube" };
    const a = calcularValuation(M, resp);
    const b = calcularValuation({ ...M, correcaoPrecos: 1.05 }, resp);
    const preco = (r: typeof a, c: string) => r.contribuicoes.find((x) => x.codigo === c)!.precoUnitario;
    expect(preco(b, "2.03.02") / preco(a, "2.03.02")).toBeCloseTo(1.05, 9);
    expect(preco(b, "2.05.01")).toBeCloseTo(preco(a, "2.05.01"), 9);
  });
});

describe("4. valuation só dos fatores escolhidos (02/12/2026)", () => {
  it("nos 5 casos entregues, os fatores com valor já são exatamente os escolhidos", () => {
    for (const c of casos) {
      const r = calcularValuation(M, c.answers);
      expect(r.fatoresEscolhidos).toHaveLength(3);
      const comValor = r.fatores.filter((f) => f.valor > 0).map((f) => f.fator);
      expect(r.fatoresEscolhidos).toEqual(expect.arrayContaining(comValor));
    }
  });

  it("resposta em fator não escolhido não muda o valor", () => {
    const base = caso("cbtm-2026");
    const comExtra = { ...base, "2.07.02": 5_000, "2.04.02": 10_000 }; // premium e ESG não escolhidos
    expect(calcularValuation(M, comExtra).valorJusto).toBeCloseTo(calcularValuation(M, base).valorJusto, 6);
  });

  it("fator acrescentado na revisão passa a contar", () => {
    const base = { ...caso("cbtm-2026"), "2.07.02": 5_000 };
    const r = calcularValuation(M, { ...base, [CHAVE_FATORES_ADICIONAIS]: "Relacionamento Premium" });
    expect(r.fatoresEscolhidos).toContain("premium");
    expect(r.fatores.find((f) => f.fator === "premium")!.valor).toBeGreaterThan(0);
    expect(r.valorJusto).toBeGreaterThan(calcularValuation(M, base).valorJusto);
  });

  it("P&D e Novos Mercados não são fatores valorados; sem escolha, todos contam", () => {
    expect(fatoresEscolhidos(M, { "2.01.30": "P&D", "2.01.31": "Novos Mercados", "2.01.32": "ESG" })).toEqual(["esg"]);
    const semEscolha: Respostas = { ...caso("cbtm-2026"), "2.07.02": 100 };
    for (const c of ["2.01.30", "2.01.31", "2.01.32"]) delete semEscolha[c];
    const r = calcularValuation(M, semEscolha);
    expect(r.fatoresEscolhidos).toEqual([]);
    expect(r.fatores.find((f) => f.fator === "premium")!.valor).toBeGreaterThan(0);
  });

  it("a v2.0 (entregues) não aplica a regra", () => {
    expect(METODOLOGIA_V2.apenasFatoresEscolhidos).toBeUndefined();
  });
});
