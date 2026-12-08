import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Respostas } from "../src/motor";
import {
  avaliar,
  componentes,
  EMPRESA_VAZIA,
  ideiasCruzadas,
  notaTerritorio,
  pesosROC,
  porteDaEmpresa,
  posicaoEstrategica,
  quadranteEstrategico,
  ranking,
  type Empresa,
} from "../src/empresa/calculo";
import { IDEIAS } from "../src/empresa/cruzados";
import { ATIVOS, CONTRAPARTIDAS, OBJETIVOS, PUBLICOS, type Publico } from "../src/empresa/listas";
import { propostaDoPlano, propostasDeExemplo } from "../src/empresa/propostas";
import { PERFIL_VAZIO } from "../src/jornada/telas";
import { NIVEIS_ABRANGENCIA, nivelAbrangencia } from "../src/lib/mercados";
import { OPCOES_V2 } from "../src/motor";
import { montarPlano } from "../src/plano/dados";
import listas from "../src/motor/dados/listas-v2.json";

const G = (OPCOES_V2.geracoes ?? []) as string[];
const R = (OPCOES_V2.renda ?? []) as string[];

const empresa: Empresa = {
  ...EMPRESA_VAZIA,
  nome: "Empresa Teste",
  mercado: "Regional",
  objetivos: ["comunidade", "digital", "visibilidade", "premium"],
  atributos: ["Superação", "Excelência", "Inovação"],
  geracoesAlvo: [G[2], G[3]],
  rendaAlvo: [R[2], R[3]],
  ativos: ["credito", "pagamentos"],
};
const [liga, instituto] = propostasDeExemplo();
const sim = { historico: "sim", combina: "sim", publicos: "sim", resistencia: "nao" } as const;

describe("tamanhos de mercado", () => {
  it("cobre as 10 opções de abrangência da metodologia, na ordem", () => {
    expect(NIVEIS_ABRANGENCIA.map((n) => [n.opcao, n.nivel])).toEqual(Object.entries(listas.tabelas.abrangencia));
    expect(NIVEIS_ABRANGENCIA.map((n) => n.nivel)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(nivelAbrangencia("Nacional")).toBe(6);
    expect(nivelAbrangencia("qualquer coisa")).toBe(0);
  });
});

describe("mapa estratégico (apresentação Itaú, 2024)", () => {
  it("a posição da marca é a média dos fatores: Itaú fica em (3,875; 6,075)", () => {
    const [x, y] = posicaoEstrategica(["comunidade", "digital", "visibilidade", "premium"])!;
    expect(x).toBeCloseTo(3.875, 6);
    expect(y).toBeCloseTo(6.075, 6);
    expect(quadranteEstrategico([x, y])).toBe("Relacionamento");
    expect(posicaoEstrategica([])).toBeNull();
  });

  it("todo fator tem lista de contrapartidas", () => {
    for (const o of OBJETIVOS) expect(CONTRAPARTIDAS[o].length).toBeGreaterThan(0);
  });
});

describe("aderência (modelo Unimed, 2015)", () => {
  it("pesos pela ordem de importância (ROC) somam 1 e caem com a posição", () => {
    const w = pesosROC(4);
    expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
    expect(w[0]).toBeCloseTo(0.5208, 4);
    expect(w[3]).toBeCloseTo(0.0625, 4);
    expect(pesosROC(1)).toEqual([1]);
  });

  it("território: 10 no mesmo nível; perde mais quando não cobre o mercado do que quando sobra alcance", () => {
    expect(notaTerritorio(3, 3)).toBe(10);
    expect(notaTerritorio(3, 1)).toBe(5);
    expect(notaTerritorio(6, 3)).toBe(2.5);
    expect(notaTerritorio(3, 6)).toBe(7);
    expect(notaTerritorio(1, 10)).toBe(5);
    expect(notaTerritorio(0, 4)).toBeNull();
  });

  it("componentes da proposta fictícia da liga", () => {
    const c = componentes(empresa, liga);
    expect(c.estrategia).toBeCloseTo(9.375, 3); // entrega os 3 primeiros fatores
    expect(c.atributos).toBeCloseTo(20 / 3, 6); // 2 de 3 valores
    expect(c.publico).toBe(10);
    expect(c.territorio).toBe(10);
  });

  it("quadrantes: apoio e aderência levam a focar; resistência derruba", () => {
    const a = avaliar(empresa, { ...liga, aceitacao: sim });
    expect(a.adequacao).toBeCloseTo(9.1, 1);
    expect(a.quadrante).toBe("Focar investimentos");
    const r = avaliar(empresa, { ...liga, aceitacao: { ...sim, resistencia: "sim" } });
    expect(r.x).toBeCloseTo(4.1, 1);
    expect(r.y).toBe(0);
    expect(r.quadrante).toBe("Não investir");
    const semAceite = avaliar(empresa, liga);
    expect(semAceite.quadrante).toBeNull();
  });

  it("sem dado, o componente sai da média em vez de contar zero", () => {
    const semValores = { ...empresa, atributos: [] };
    const a = avaliar(semValores, { ...liga, aceitacao: sim });
    expect(a.componentes.atributos).toBeNull();
    expect(a.adequacao).toBeCloseTo((2 * 9.375 + 10 + 10) / 4, 1);
  });

  it("orçamento e preço frente ao valor justo", () => {
    const a = avaliar({ ...empresa, orcamento: "300000" }, liga);
    expect(a.cabeNoOrcamento).toBe(false);
    expect(a.precoSobreValor).toBeCloseTo(400000 / 450000, 6);
    expect(a.custoPorPessoa).toBeCloseTo(400000 / 900000, 6);
  });

  it("o ranking põe primeiro quem está em focar investimentos", () => {
    const lista = ranking(empresa, [
      { ...instituto, aceitacao: sim },
      { ...liga, aceitacao: sim },
    ]);
    expect(lista[0].proposta.id).toBe(liga.id);
  });
});

describe("investimentos cruzados", () => {
  it("cruza os ativos da empresa com os públicos da proposta e ordena pela estratégia", () => {
    const ideias = ideiasCruzadas(empresa, { ...liga, publicos: ["fas", "rede"] });
    expect(ideias.length).toBeGreaterThan(0);
    expect(ideias.every((i) => empresa.ativos.includes(i.ativo))).toBe(true);
    expect(ideias.every((i) => ["fas", "rede"].includes(i.publico))).toBe(true);
    expect(ideias[0].relevancia).toBeGreaterThanOrEqual(ideias.at(-1)!.relevancia);
    expect(ideias[0].id).toBe("pag-fas"); // comunidade (1.º) e digital (2.º)
  });

  it("adapta ao porte do mercado da empresa: escala para quem atua além do local", () => {
    const proposta = { ...liga, publicos: ["fas", "rede", "eventos"] as Publico[] };
    const local = ideiasCruzadas(
      { ...empresa, mercado: "Local: Mercados Médios", ativos: ["pagamentos", "midia"] },
      proposta,
    );
    const nacional = ideiasCruzadas({ ...empresa, mercado: "Nacional", ativos: ["pagamentos", "midia"] }, proposta);
    const doPorte = (l: typeof local, id: string) => l.find((i) => i.id === id)?.doPorte;
    expect(porteDaEmpresa({ ...empresa, mercado: "Local: Mercados Grandes" })).toBe("local");
    expect(porteDaEmpresa({ ...empresa, mercado: "Regional" })).toBe("regional");
    expect(porteDaEmpresa({ ...empresa, mercado: "Global" })).toBe("nacional");
    expect(porteDaEmpresa({ ...empresa, mercado: "" })).toBeNull();
    expect(doPorte(local, "pag-fas")).toBe(false); // cartão com a marca do patrocinado pede escala
    expect(doPorte(nacional, "pag-fas")).toBe(true);
    expect(doPorte(local, "mid-local")).toBe(true);
    expect(doPorte(nacional, "mid-local")).toBe(false);
    // as viáveis vêm antes das de outro porte
    const primeiraFora = local.findIndex((i) => !i.doPorte);
    expect(local.slice(primeiraFora).every((i) => !i.doPorte)).toBe(true);
  });

  it("as ideias usam só ativos, públicos e fatores conhecidos, sem repetir id", () => {
    const ids = new Set(IDEIAS.map((i) => i.id));
    expect(ids.size).toBe(IDEIAS.length);
    for (const i of IDEIAS) {
      expect(ATIVOS).toContain(i.ativo);
      expect(PUBLICOS).toContain(i.publico);
      for (const o of i.objetivos) expect(OBJETIVOS).toContain(o);
      expect(i.portes.length).toBeGreaterThan(0);
    }
  });
});

describe("proposta a partir do plano do detentor", () => {
  it("leva fatores, público, valores, preço da maior cota e valor justo", () => {
    const caso = JSON.parse(readFileSync(join(__dirname, "casos", "cbtm-2026.json"), "utf8")) as {
      answers: Respostas;
    };
    const plano = montarPlano({
      respostas: caso.answers,
      perfil: { ...PERFIL_VAZIO, nome: "Entidade Teste" },
      origens: {},
      ajustes: {},
    });
    const p = propostaDoPlano(plano);
    expect(p.nome).toBe("Entidade Teste");
    expect(p.entrega).toEqual(expect.arrayContaining(["comunidade", "digital", "receitas"]));
    expect(p.valorJusto).toBe(plano.resultado.valorJusto);
    expect(Number(p.preco)).toBeGreaterThan(0);
    expect(p.publicos.length).toBeGreaterThan(0);
  });
});
