import { NOME_COTA, numero, type NomeCota, type Respostas } from "@/motor";

/**
 * Contrapartidas por cota, distribuídas a partir do inventário declarado.
 *
 * As regras reproduzem os planos de patrocínio entregues pela Camper81
 * (Epic Slam, 20/08/2024; MadLand Experience, 15/09/2024):
 *  - espaço compartilhado (backdrop, site, e-mail): percentual da cota,
 *    renormalizado entre as cotas que recebem o item (convites: 35/65 e 30/65 = 54/46);
 *  - capacidade (ingressos, camarotes): total × percentual renormalizado, arredondado
 *    (MadLand: 600 lugares → 240/180/120/60; camarotes 10 → 4/3/2);
 *  - itens por marca (placas, equipamentos): um por marca da cota, enquanto houver estoque (2/4/6);
 *  - pesos fixos dos planos: uniformes de passeio 40/33/27 e publiposts 6/3/2/1. Convenção
 *    de organização adotada pelo autor do método, sem fonte externa (confirmado em 04/12/2026).
 * O detentor pode ajustar qualquer célula antes de gerar o plano.
 */

export type Grupo = "midia" | "arena" | "uniforme" | "direitos";

export const GRUPOS: Grupo[] = ["midia", "arena", "uniforme", "direitos"];

export const NOME_GRUPO: Record<Grupo, string> = {
  midia: "Materiais promocionais e mídia",
  arena: "Publicidade de arena",
  uniforme: "Peças de uniforme",
  direitos: "Direitos do patrocinador",
};

export interface CotaAtiva {
  cota: NomeCota;
  percentual: number;
  marcas: number;
}

export interface Contexto {
  temSite: boolean;
  temRedes: boolean;
}

const TODAS: NomeCota[] = ["master", "oficial", "top", "apoio", "parceiro"];
const TRES: NomeCota[] = ["master", "oficial", "top"];
const QUATRO: NomeCota[] = ["master", "oficial", "top", "apoio"];
const DUAS: NomeCota[] = ["master", "oficial"];

type Quantidade = (r: Respostas) => number;
const q =
  (codigo: string): Quantidade =>
  (r) =>
    Math.max(0, Math.floor(numero(r[codigo])));
const sim = (codigo: string) => (r: Respostas) => String(r[codigo] ?? "").trim().toLowerCase() === "sim";

type Regra =
  | { tipo: "espaco"; cotas: NomeCota[] }
  | { tipo: "pesos"; pesos: Partial<Record<NomeCota, number>> }
  | { tipo: "capacidade"; total: Quantidade; cotas: NomeCota[] }
  | { tipo: "porMarca"; total: Quantidade; cotas: NomeCota[] }
  | { tipo: "fixo"; valores: Partial<Record<NomeCota, number>> }
  | { tipo: "sim"; cotas: NomeCota[] }
  | { tipo: "termo" };

export type Unidade = "%" | "un" | "sim" | "texto";

export interface ItemContrapartida {
  id: string;
  grupo: Grupo;
  nome: string;
  unidade: Unidade;
  nota?: string;
  regra: Regra;
  disponivel?: (r: Respostas, ctx: Contexto) => boolean;
}

export const ITENS: ItemContrapartida[] = [
  // Materiais promocionais e mídia
  { id: "backdrop", grupo: "midia", nome: "Marca no backdrop de entrevistas", unidade: "%", regra: { tipo: "espaco", cotas: TODAS }, disponivel: (r) => q("2.09.05")(r) > 0 },
  { id: "convites", grupo: "midia", nome: "Marca em convites e credenciais", unidade: "%", regra: { tipo: "espaco", cotas: DUAS } },
  { id: "email", grupo: "midia", nome: "Marca em e-mail marketing e releases", unidade: "%", regra: { tipo: "espaco", cotas: QUATRO } },
  { id: "presskit", grupo: "midia", nome: "Marca no press kit", unidade: "%", regra: { tipo: "espaco", cotas: QUATRO } },
  { id: "site", grupo: "midia", nome: "Espaço de apresentação no site oficial", unidade: "%", regra: { tipo: "espaco", cotas: TODAS }, disponivel: (_, c) => c.temSite },
  { id: "redes", grupo: "midia", nome: "Redes sociais: marca em fotos e vídeos, abertura e encerramento", unidade: "%", regra: { tipo: "espaco", cotas: DUAS }, disponivel: (_, c) => c.temRedes },
  { id: "publipost", grupo: "midia", nome: "Publipost ou vídeo-case por ano, por marca", unidade: "un", regra: { tipo: "fixo", valores: { master: 6, oficial: 3, top: 2, apoio: 1 } }, disponivel: (_, c) => c.temRedes },
  { id: "telao", grupo: "midia", nome: "Mensagem publicitária no telão", unidade: "%", regra: { tipo: "espaco", cotas: TRES }, disponivel: sim("2.03.13") },
  { id: "som", grupo: "midia", nome: "Citação no sistema de som", unidade: "%", regra: { tipo: "espaco", cotas: TRES }, disponivel: sim("2.03.14") },
  // Publicidade de arena
  { id: "placa-competicao", grupo: "arena", nome: "Placas no local de competição, perto do campo ou quadra", unidade: "un", nota: "uma por marca", regra: { tipo: "porMarca", total: q("2.09.06"), cotas: TRES } },
  { id: "testeira", grupo: "arena", nome: "Placas em testeira de arquibancada", unidade: "un", nota: "uma por marca", regra: { tipo: "porMarca", total: q("2.09.07"), cotas: TRES } },
  { id: "placa-treino", grupo: "arena", nome: "Placas no local de treinamento", unidade: "un", nota: "uma por marca", regra: { tipo: "porMarca", total: q("2.09.04"), cotas: TRES } },
  { id: "equipamento", grupo: "arena", nome: "Marca em equipamentos de competição", unidade: "un", nota: "uma por marca", regra: { tipo: "porMarca", total: q("2.09.09"), cotas: TRES } },
  { id: "adesivo", grupo: "arena", nome: "Adesivo ou prisma no piso de competição", unidade: "un", regra: { tipo: "porMarca", total: q("2.09.08"), cotas: ["master"] } },
  { id: "estande", grupo: "arena", nome: "Espaço para estande, banners ou placas", unidade: "sim", regra: { tipo: "sim", cotas: TODAS }, disponivel: (r) => q("2.09.10")(r) > 0 },
  // Peças de uniforme
  { id: "uniforme-competicao", grupo: "uniforme", nome: "Uniforme de competição", unidade: "un", nota: "marcas", regra: { tipo: "porMarca", total: q("2.09.01"), cotas: DUAS } },
  { id: "uniforme-treino", grupo: "uniforme", nome: "Uniforme de treino", unidade: "un", nota: "marcas", regra: { tipo: "porMarca", total: q("2.09.03"), cotas: DUAS } },
  { id: "uniforme-passeio", grupo: "uniforme", nome: "Uniforme de passeio, staff e voluntários", unidade: "%", regra: { tipo: "pesos", pesos: { master: 40, oficial: 33, top: 27 } }, disponivel: (r) => q("2.09.02")(r) > 0 },
  // Direitos do patrocinador
  { id: "kits", grupo: "direitos", nome: "Material promocional nos kits de fãs e participantes", unidade: "sim", regra: { tipo: "sim", cotas: TODAS } },
  { id: "imagens", grupo: "direitos", nome: "Uso de imagens da propriedade em campanhas próprias", unidade: "sim", regra: { tipo: "sim", cotas: TODAS } },
  { id: "diarias-recinto", grupo: "direitos", nome: "Diárias do recinto para ações ou eventos da marca", unidade: "un", regra: { tipo: "porMarca", total: q("2.07.10"), cotas: TRES } },
  { id: "diarias-atletas", grupo: "direitos", nome: "Diárias de atletas, técnico ou dirigentes", unidade: "un", regra: { tipo: "capacidade", total: q("2.09.11"), cotas: TODAS } },
  { id: "camarotes", grupo: "direitos", nome: "Camarotes", unidade: "un", regra: { tipo: "capacidade", total: q("2.07.04"), cotas: TRES } },
  { id: "hospitalidade", grupo: "direitos", nome: "Ingressos na área de hospitalidade", unidade: "un", nota: "por jogo ou evento", regra: { tipo: "capacidade", total: q("2.07.02"), cotas: TODAS } },
  { id: "ingressos", grupo: "direitos", nome: "Ingressos comuns", unidade: "un", nota: "por jogo ou evento", regra: { tipo: "capacidade", total: q("2.03.05"), cotas: TODAS } },
  { id: "termos", grupo: "direitos", nome: "Uso de termos", unidade: "texto", regra: { tipo: "termo" } },
];

export type ValorCelula = number | string | null;

export interface LinhaContrapartida {
  id: string;
  grupo: Grupo;
  nome: string;
  unidade: Unidade;
  nota?: string;
  valores: Partial<Record<NomeCota, ValorCelula>>;
}

/** Cotas que existem no plano (com marcas e percentual). */
export function cotasAtivas(cotas: CotaAtiva[]): CotaAtiva[] {
  return cotas.filter((c) => c.marcas > 0 && c.percentual > 0);
}

function participacao(ativas: CotaAtiva[], lista: NomeCota[]): Map<NomeCota, number> {
  const dentro = ativas.filter((c) => lista.includes(c.cota));
  const soma = dentro.reduce((a, c) => a + c.percentual, 0);
  return new Map(dentro.map((c) => [c.cota, soma ? c.percentual / soma : 0]));
}

function distribuir(regra: Regra, ativas: CotaAtiva[], r: Respostas): Partial<Record<NomeCota, ValorCelula>> {
  const out: Partial<Record<NomeCota, ValorCelula>> = {};
  switch (regra.tipo) {
    case "espaco":
      for (const [cota, p] of participacao(ativas, regra.cotas)) out[cota] = Math.round(p * 100);
      return out;
    case "pesos": {
      const dentro = ativas.filter((c) => regra.pesos[c.cota]);
      const soma = dentro.reduce((a, c) => a + (regra.pesos[c.cota] ?? 0), 0);
      for (const c of dentro) out[c.cota] = Math.round(((regra.pesos[c.cota] ?? 0) / soma) * 100);
      return out;
    }
    case "capacidade": {
      const total = regra.total(r);
      for (const [cota, p] of participacao(ativas, regra.cotas)) out[cota] = Math.round(total * p);
      return out;
    }
    case "porMarca": {
      let estoque = regra.total(r);
      for (const c of ativas.filter((a) => regra.cotas.includes(a.cota))) {
        const n = Math.min(c.marcas, estoque);
        out[c.cota] = n;
        estoque -= n;
      }
      return out;
    }
    case "fixo":
      for (const c of ativas) if (regra.valores[c.cota] !== undefined) out[c.cota] = regra.valores[c.cota]!;
      return out;
    case "sim":
      for (const c of ativas) if (regra.cotas.includes(c.cota)) out[c.cota] = "Sim";
      return out;
    case "termo":
      for (const c of ativas) out[c.cota] = `Patrocinador ${NOME_COTA[c.cota]}`;
      return out;
  }
}

function temQuantidade(regra: Regra, r: Respostas): boolean {
  return regra.tipo === "capacidade" || regra.tipo === "porMarca" ? regra.total(r) > 0 : true;
}

/** Linhas de contrapartida por cota, só com os itens que o detentor tem. */
export function contrapartidas(cotas: CotaAtiva[], respostas: Respostas, ctx: Contexto): LinhaContrapartida[] {
  const ativas = cotasAtivas(cotas);
  return ITENS.filter((i) => temQuantidade(i.regra, respostas) && (i.disponivel?.(respostas, ctx) ?? true))
    .map((i) => ({
      id: i.id,
      grupo: i.grupo,
      nome: i.nome,
      unidade: i.unidade,
      nota: i.nota,
      valores: distribuir(i.regra, ativas, respostas),
    }))
    .filter((l) => Object.values(l.valores).some((v) => v !== null && v !== 0 && v !== ""));
}

/** Aplica os ajustes feitos pelo detentor (célula a célula) sobre as linhas calculadas. */
export function aplicarAjustes(
  linhas: LinhaContrapartida[],
  ajustes: Record<string, Partial<Record<NomeCota, string>>>,
): LinhaContrapartida[] {
  return linhas.map((l) => {
    const a = ajustes[l.id];
    if (!a) return l;
    const valores = { ...l.valores };
    for (const [cota, v] of Object.entries(a) as [NomeCota, string][]) valores[cota] = v;
    return { ...l, valores };
  });
}

export function formatarCelula(v: ValorCelula | undefined, unidade: Unidade): string {
  if (v === null || v === undefined || v === "" || v === 0) return "";
  if (typeof v === "string") return v;
  return unidade === "%" ? `${v}%` : v.toLocaleString("pt-BR");
}
