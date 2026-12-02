import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { calcularValuation, METODOLOGIA_ATUAL, type Respostas } from "../src/motor";
import { montarTelas, PERFIL_VAZIO, respostasEfetivas, visivel } from "../src/jornada/telas";
import { montarPlano } from "../src/plano/dados";

const casos: { case: string; answers: Respostas }[] = readdirSync(join(__dirname, "casos"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(__dirname, "casos", f), "utf8")));
const caso = (id: string) => casos.find((c) => c.case === id)!.answers;
const perfil = { ...PERFIL_VAZIO, nome: "Entidade Teste", site: "www.teste.org" };

describe("jornada guiada", () => {
  it("só mostra os blocos dos fatores escolhidos", () => {
    const telas = montarTelas(caso("cbtm-2026"), perfil);
    const fatores = telas.filter((t) => t.tipo === "fator").map((t) => (t.tipo === "fator" ? t.fator : ""));
    expect(fatores).toEqual(["comunidade", "digital", "receitas"]);
    expect(telas.some((t) => t.id.startsWith("premium-"))).toBe(false);
    expect(telas.at(-1)!.tipo).toBe("revisao");
  });

  it("2.03.04 entra em receitas só quando comunidade não foi escolhida", () => {
    const com = montarTelas(
      { "2.01.30": "Geração de Novas Receitas", "2.01.31": "Envolver Comunidade (Fãs/Praticantes)" },
      perfil,
    );
    const sem = montarTelas({ "2.01.30": "Geração de Novas Receitas" }, perfil);
    const em = (telas: typeof com, prefixo: string) =>
      telas.some((t) => t.id.startsWith(prefixo) && t.tipo === "perguntas" && t.codigos.includes("2.03.04"));
    expect(em(com, "receitas-")).toBe(false);
    expect(em(com, "comunidade-")).toBe(true);
    expect(em(sem, "receitas-")).toBe(true);
  });

  it("ramificação: perguntas dependentes só aparecem com a resposta que abre o caminho", () => {
    expect(visivel("2.07.02", { "2.07.01": "Não" }, perfil)).toBe(false);
    expect(visivel("2.07.02", { "2.07.01": "Sim" }, perfil)).toBe(true);
    expect(visivel("2.06.17", {}, perfil)).toBe(false);
    expect(visivel("2.06.17", { "2.01.22": "@teste" }, perfil)).toBe(true);
    expect(visivel("2.06.12", {}, { ...perfil, site: "" })).toBe(false);
  });

  it("respostas escondidas ou marcadas como 'não sei' não entram no cálculo", () => {
    const r: Respostas = { "2.07.01": "Não", "2.07.02": 500, "2.03.04": 8000 };
    const ef = respostasEfetivas(r, perfil, { "2.03.04": { naoSei: true } });
    expect(ef).toEqual({ "2.07.01": "Não" });
  });

  it("em casos coerentes com a ramificação, a jornada não muda o valor", () => {
    for (const id of ["cbtm-2026", "cbbs-2025"]) {
      const r = caso(id);
      const ef = respostasEfetivas(r, perfil, {});
      expect(calcularValuation(METODOLOGIA_ATUAL, ef).valorJusto).toBeCloseTo(
        calcularValuation(METODOLOGIA_ATUAL, r).valorJusto,
        6,
      );
    }
  });
});

describe("plano de patrocínio", () => {
  const plano = montarPlano({ respostas: caso("cbtm-2026"), perfil, origens: {}, ajustes: {} });

  it("traz os fatores escolhidos, cotas que somam o valor justo e contrapartidas", () => {
    expect(plano.fatores.map((f) => f.fator)).toEqual(["comunidade", "digital", "receitas"]);
    expect(plano.fatores.every((f) => f.oportunidades.length > 0)).toBe(true);
    const soma = plano.cotas.reduce((a, c) => a + c.valor, 0);
    expect(soma).toBeCloseTo(plano.resultado.valorJusto, 0);
    expect(plano.contrapartidas.length).toBeGreaterThan(5);
    expect(plano.contrapartidas.some((l) => l.id === "site")).toBe(true);
  });

  it("ajustes do detentor substituem a sugestão", () => {
    const id = plano.contrapartidas[0].id;
    const cota = plano.cotas[0].cota;
    const ajustado = montarPlano({
      respostas: caso("cbtm-2026"),
      perfil,
      origens: {},
      ajustes: { [id]: { [cota]: "70%" } },
    });
    expect(ajustado.contrapartidas[0].valores[cota]).toBe("70%");
  });

  it("confiabilidade sobe com fonte informada no maior item", () => {
    const maior = plano.resultado.contribuicoes[0].codigo;
    const com = montarPlano({
      respostas: caso("cbtm-2026"),
      perfil,
      origens: { [maior]: { fonte: "relatório" } },
      ajustes: {},
    });
    expect(com.confiabilidade.indice).toBeGreaterThan(plano.confiabilidade.indice);
  });
});
