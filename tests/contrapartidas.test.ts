import { describe, expect, it } from "vitest";
import { contrapartidas, type CotaAtiva } from "../src/plano/contrapartidas";

const ctx = { temSite: true, temRedes: true };
const linha = (ls: ReturnType<typeof contrapartidas>, id: string) => ls.find((l) => l.id === id)?.valores;

// Epic Slam (20/08/2024): cotas 35/30/20/10/5 % e 2/4/6/8/10 marcas; hospitalidade 1.000 lugares; 10 camarotes.
const EPIC: CotaAtiva[] = [
  { cota: "master", percentual: 0.35, marcas: 2 },
  { cota: "oficial", percentual: 0.3, marcas: 4 },
  { cota: "top", percentual: 0.2, marcas: 6 },
  { cota: "apoio", percentual: 0.1, marcas: 8 },
  { cota: "parceiro", percentual: 0.05, marcas: 10 },
];
// MadLand Experience (15/09/2024): 40/30/20/10 %, sem Parceiro; hospitalidade 600 lugares; 10 camarotes.
const MADLAND: CotaAtiva[] = [
  { cota: "master", percentual: 0.4, marcas: 2 },
  { cota: "oficial", percentual: 0.3, marcas: 4 },
  { cota: "top", percentual: 0.2, marcas: 6 },
  { cota: "apoio", percentual: 0.1, marcas: 8 },
  { cota: "parceiro", percentual: 0, marcas: 0 },
];

describe("rateio de contrapartidas reproduz os planos entregues", () => {
  const epic = contrapartidas(
    EPIC,
    { "2.09.05": 10, "2.07.02": 1000, "2.07.04": 10, "2.09.06": 12, "2.03.05": 1000, "2.09.02": 3 },
    ctx,
  );

  it("Epic Slam: espaço = percentual da cota", () => {
    expect(linha(epic, "backdrop")).toEqual({ master: 35, oficial: 30, top: 20, apoio: 10, parceiro: 5 });
    expect(linha(epic, "site")).toEqual({ master: 35, oficial: 30, top: 20, apoio: 10, parceiro: 5 });
  });

  it("Epic Slam: itens restritos renormalizam (convites 54/46; e-mail 37/32/21/11)", () => {
    expect(linha(epic, "convites")).toEqual({ master: 54, oficial: 46 });
    expect(linha(epic, "email")).toEqual({ master: 37, oficial: 32, top: 21, apoio: 11 });
  });

  it("Epic Slam: capacidade × percentual (hospitalidade 350/300/200/100/50; camarotes 4/4/2)", () => {
    expect(linha(epic, "hospitalidade")).toEqual({ master: 350, oficial: 300, top: 200, apoio: 100, parceiro: 50 });
    expect(linha(epic, "ingressos")).toEqual({ master: 350, oficial: 300, top: 200, apoio: 100, parceiro: 50 });
    expect(linha(epic, "camarotes")).toEqual({ master: 4, oficial: 4, top: 2 });
  });

  it("Epic Slam: placas uma por marca (2/4/6) e pesos fixos (40/33/27; 6/3/2/1)", () => {
    expect(linha(epic, "placa-competicao")).toEqual({ master: 2, oficial: 4, top: 6 });
    expect(linha(epic, "uniforme-passeio")).toEqual({ master: 40, oficial: 33, top: 27 });
    expect(linha(epic, "publipost")).toEqual({ master: 6, oficial: 3, top: 2, apoio: 1 });
  });

  it("MadLand: 600 lugares → 240/180/120/60; camarotes 4/3/2; convites 57/43", () => {
    const m = contrapartidas(MADLAND, { "2.07.02": 600, "2.07.04": 10 }, ctx);
    expect(linha(m, "hospitalidade")).toEqual({ master: 240, oficial: 180, top: 120, apoio: 60 });
    expect(linha(m, "camarotes")).toEqual({ master: 4, oficial: 3, top: 2 });
    expect(linha(m, "convites")).toEqual({ master: 57, oficial: 43 });
    expect(linha(m, "email")).toEqual({ master: 40, oficial: 30, top: 20, apoio: 10 });
  });

  it("estoque menor que o número de marcas: cotas mais altas primeiro", () => {
    const ls = contrapartidas(EPIC, { "2.09.06": 5 }, ctx);
    expect(linha(ls, "placa-competicao")).toEqual({ master: 2, oficial: 3, top: 0 });
  });

  it("só aparece o que o detentor tem", () => {
    const ls = contrapartidas(EPIC, {}, { temSite: false, temRedes: false });
    expect(ls.map((l) => l.id)).toEqual(["convites", "email", "presskit", "kits", "imagens", "termos"]);
  });
});
