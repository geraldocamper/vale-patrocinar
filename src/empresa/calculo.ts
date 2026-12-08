import { numero } from "@/motor";
import { nivelAbrangencia } from "@/lib/mercados";
import { IDEIAS, type IdeiaCruzada, type Porte } from "./cruzados";
import { COORDENADAS, CONTRAPARTIDAS, type Ativo, type Objetivo, type Publico } from "./listas";

/**
 * Lado da empresa patrocinadora: da estratégia da marca à decisão de investimento.
 *
 * Segue a lógica do modelo feito para a Unimed (Vale Patrocinar, 2015):
 *   Afinidade (eixo x) = (2 × estratégia + atributos + público + território) ÷ 5 − 0,5 × rejeição
 *   Aceitação (eixo y) = aceitação − rejeição
 * e o mapa estratégico da apresentação ao Itaú (2024): a posição da marca é a média dos fatores escolhidos.
 * Pesos ROC, regra de território, aceitação por 4 perguntas e corte 5: aprovados pelo autor em 08/12/2026.
 */

/** Respostas da empresa. Entre parênteses, as perguntas do questionário de 2023. */
export interface Empresa {
  nome: string;
  /** 1.1.1 */
  atividade: string;
  /** 1.1.2 */
  modelo: string;
  /** Onde a marca atua hoje (mesma escala de abrangência do detentor). */
  mercado: string;
  /** 1.1.3 a 1.1.5 */
  atributos: string[];
  /** 1.1.6 e 1.1.7 */
  geracoesHoje: string[];
  /** 1.1.8 e 1.1.9 */
  geracoesAlvo: string[];
  /** 1.1.10 e 1.1.11 */
  rendaHoje: string[];
  /** 1.1.12 e 1.1.13 */
  rendaAlvo: string[];
  /** 1.1.14 a 1.1.17: até 4 fatores, do mais importante para o menos. */
  objetivos: Objetivo[];
  /** 1.2.1 a 1.11.9: o que a marca quer receber em cada fator escolhido. */
  contrapartidas: Partial<Record<Objetivo, string[]>>;
  /** 1.2.4 a 1.2.9: público interno hoje e meta. */
  interno: {
    colaboradores: string;
    colaboradoresMeta: string;
    fornecedores: string;
    fornecedoresMeta: string;
    acionistas: string;
    acionistasMeta: string;
  };
  /** 1.7.2: até onde quer chegar (mesma escala de abrangência). */
  mercadoAlvo: string;
  /** 1.7.3 e 1.8.3 */
  textoMercados: string;
  textoPD: string;
  /** 1.8.2 */
  retornoPD: string;
  /** Modalidades que a marca já patrocina ou patrocinou. */
  historico: string[];
  riscos: string[];
  servicos: string[];
  /** Verba anual para patrocínio esportivo, em reais. */
  orcamento: string;
  /** O que a empresa pode oferecer ao ecossistema do patrocinado. */
  ativos: Ativo[];
}

export const EMPRESA_VAZIA: Empresa = {
  nome: "",
  atividade: "",
  modelo: "",
  mercado: "",
  atributos: [],
  geracoesHoje: [],
  geracoesAlvo: [],
  rendaHoje: [],
  rendaAlvo: [],
  objetivos: [],
  contrapartidas: {},
  interno: {
    colaboradores: "",
    colaboradoresMeta: "",
    fornecedores: "",
    fornecedoresMeta: "",
    acionistas: "",
    acionistasMeta: "",
  },
  mercadoAlvo: "",
  textoMercados: "",
  textoPD: "",
  retornoPD: "",
  historico: [],
  riscos: [],
  servicos: [],
  orcamento: "",
  ativos: [],
};

export type Resposta3 = "sim" | "parte" | "nao" | "";

/** Uma proposta de patrocínio em avaliação pela empresa. */
export interface Proposta {
  id: string;
  origem: "plano" | "manual" | "exemplo";
  nome: string;
  tipo: string;
  modalidade: string;
  abrangencia: string;
  /** Fatores que a propriedade entrega. */
  entrega: Objetivo[];
  atributos: string[];
  geracoes: string[];
  renda: string[];
  publicos: Publico[];
  /** Preço pedido por ano (cota oferecida). */
  preco: string;
  cota: string;
  /** Do plano do detentor, quando houver. */
  valorJusto?: number;
  pessoas?: number;
  /** Aceitação dentro da empresa (como as perguntas MOD1 a MOD4 da pesquisa Unimed). */
  aceitacao: { historico: Resposta3; combina: Resposta3; publicos: Resposta3; resistencia: Resposta3 };
  /** Investimentos cruzados marcados: id da ideia → interesse. */
  cruzados: Record<string, "interessa" | "talvez" | "descartar">;
}

/** Pesos por ordem de importância (rank order centroid; Barron e Barrett, 1996, Management Science 42(11)). */
export function pesosROC(n: number): number[] {
  return Array.from({ length: n }, (_, i) => {
    let s = 0;
    for (let k = i + 1; k <= n; k++) s += 1 / k;
    return s / n;
  });
}

const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const limitar = (x: number) => Math.max(0, Math.min(10, x));
const arred = (x: number) => Math.round(x * 10) / 10;

/** Posição da marca no mapa estratégico: média simples das coordenadas dos fatores escolhidos. */
export function posicaoEstrategica(objetivos: Objetivo[]): [number, number] | null {
  if (!objetivos.length) return null;
  const pts = objetivos.map((o) => COORDENADAS[o]);
  return [media(pts.map((p) => p[0])), media(pts.map((p) => p[1]))];
}

export type Quadrante = "Comunicação" | "Relacionamento" | "Reputação" | "Retorno econômico direto";
export function quadranteEstrategico([x, y]: [number, number]): Quadrante {
  if (x < 5) return y < 5 ? "Comunicação" : "Relacionamento";
  return y < 5 ? "Reputação" : "Retorno econômico direto";
}

/** Parte do item da empresa que a proposta também tem (0 a 1), ou null sem dado dos dois lados. */
function cobertura(daEmpresa: string[], daProposta: string[]): number | null {
  if (!daEmpresa.length || !daProposta.length) return null;
  return daEmpresa.filter((x) => daProposta.includes(x)).length / daEmpresa.length;
}

/** Nível de mercado que a empresa busca: o alvo de Novos Mercados, se houver, ou onde atua hoje. */
export function mercadoBuscado(e: Empresa): number {
  const alvo = e.objetivos.includes("mercados") ? nivelAbrangencia(e.mercadoAlvo) : 0;
  return alvo || nivelAbrangencia(e.mercado);
}

/**
 * Território (0 a 10): 10 quando a propriedade chega ao mercado que a marca busca.
 * Cada nível a menos tira 2,5 (não cobre o mercado); cada nível a mais tira 1, até 5 (alcance que a marca não usa).
 */
export function notaTerritorio(buscado: number, daPropriedade: number): number | null {
  if (!buscado || !daPropriedade) return null;
  const d = daPropriedade - buscado;
  return d >= 0 ? Math.max(5, 10 - d) : Math.max(0, 10 + 2.5 * d);
}

export interface Componentes {
  estrategia: number | null;
  atributos: number | null;
  publico: number | null;
  territorio: number | null;
}

export const PESO_COMPONENTE: Record<keyof Componentes, number> = {
  estrategia: 2,
  atributos: 1,
  publico: 1,
  territorio: 1,
};

export function componentes(e: Empresa, p: Proposta): Componentes {
  const pesos = pesosROC(e.objetivos.length);
  const estrategia = e.objetivos.length
    ? 10 * e.objetivos.reduce((s, o, i) => s + (p.entrega.includes(o) ? pesos[i] : 0), 0)
    : null;
  const atr = cobertura(e.atributos, p.atributos);
  const ger = cobertura(e.geracoesAlvo.length ? e.geracoesAlvo : e.geracoesHoje, p.geracoes);
  const ren = cobertura(e.rendaAlvo.length ? e.rendaAlvo : e.rendaHoje, p.renda);
  const pub = [ger, ren].filter((x): x is number => x !== null);
  return {
    estrategia,
    atributos: atr === null ? null : 10 * atr,
    publico: pub.length ? 10 * media(pub) : null,
    territorio: notaTerritorio(mercadoBuscado(e), nivelAbrangencia(p.abrangencia)),
  };
}

const VALOR3: Record<Resposta3, number | null> = { sim: 1, parte: 0.5, nao: 0, "": null };

export type QuadranteDecisao = "Focar investimentos" | "Rever estratégia" | "Repensar" | "Não investir";

export const ACAO_QUADRANTE: Record<QuadranteDecisao, string> = {
  "Focar investimentos": "Combina com a estratégia e tem apoio na empresa. Negocie as contrapartidas e feche.",
  "Rever estratégia":
    "Combina com a estratégia, mas falta apoio dentro da empresa. Apresente o caso a quem resiste antes de investir.",
  Repensar:
    "Tem apoio, mas combina pouco com a estratégia. Só invista se for possível ajustar as contrapartidas aos fatores da marca.",
  "Não investir": "Combina pouco com a estratégia e tem pouco apoio. Não é prioridade.",
};

export interface Avaliacao {
  proposta: Proposta;
  componentes: Componentes;
  /** Adequação à estratégia (0 a 10), antes da rejeição. */
  adequacao: number | null;
  aceitacao: number | null;
  rejeicao: number;
  /** Coordenadas no mapa de aderência (0 a 10). */
  x: number | null;
  y: number | null;
  quadrante: QuadranteDecisao | null;
  /** Soma das notas, para ordenar (como o índice de aderência da Unimed). */
  aderencia: number | null;
  preco: number;
  cabeNoOrcamento: boolean | null;
  /** Preço ÷ valor justo do plano. */
  precoSobreValor: number | null;
  custoPorPessoa: number | null;
}

export function avaliar(e: Empresa, p: Proposta): Avaliacao {
  const c = componentes(e, p);
  let soma = 0;
  let pesos = 0;
  for (const k of Object.keys(PESO_COMPONENTE) as (keyof Componentes)[]) {
    const v = c[k];
    if (v === null) continue;
    soma += PESO_COMPONENTE[k] * v;
    pesos += PESO_COMPONENTE[k];
  }
  const adequacao = pesos ? soma / pesos : null;

  const a = p.aceitacao;
  const sims = [a.historico, a.combina, a.publicos].map((r) => VALOR3[r]).filter((x): x is number => x !== null);
  const aceitacao = sims.length ? 10 * media(sims) : null;
  const rejeicao = 10 * (VALOR3[a.resistencia] ?? 0);

  const x = adequacao === null ? null : arred(limitar(adequacao - 0.5 * rejeicao));
  const y = aceitacao === null ? null : arred(limitar(aceitacao - rejeicao));
  const quadrante =
    x === null || y === null
      ? null
      : x >= 5
        ? y >= 5
          ? "Focar investimentos"
          : "Rever estratégia"
        : y >= 5
          ? "Repensar"
          : "Não investir";

  const preco = numero(p.preco);
  const orc = numero(e.orcamento);
  return {
    proposta: p,
    componentes: c,
    adequacao: adequacao === null ? null : arred(adequacao),
    aceitacao: aceitacao === null ? null : arred(aceitacao),
    rejeicao,
    x,
    y,
    quadrante,
    aderencia: x === null || y === null ? null : arred(x + y),
    preco,
    cabeNoOrcamento: preco && orc ? preco <= orc : null,
    precoSobreValor: preco && p.valorJusto ? preco / p.valorJusto : null,
    custoPorPessoa: preco && p.pessoas ? preco / p.pessoas : null,
  };
}

const ORDEM_Q: (QuadranteDecisao | null)[] = [
  "Focar investimentos",
  "Rever estratégia",
  "Repensar",
  "Não investir",
  null,
];

/** Ordena por quadrante e, dentro dele, pela aderência. */
export function ranking(e: Empresa, ps: Proposta[]): Avaliacao[] {
  return ps
    .map((p) => avaliar(e, p))
    .sort(
      (a, b) =>
        ORDEM_Q.indexOf(a.quadrante) - ORDEM_Q.indexOf(b.quadrante) ||
        (b.aderencia ?? b.adequacao ?? -1) - (a.aderencia ?? a.adequacao ?? -1),
    );
}

export interface ComoInvestir {
  /** Fatores da marca que a proposta entrega, com as contrapartidas a pedir. */
  pedir: { objetivo: Objetivo; itens: string[] }[];
  /** Fatores da marca que a proposta não entrega. */
  faltam: Objetivo[];
  /** Fatores que a proposta entrega e a marca não busca (moeda de negociação). */
  sobram: Objetivo[];
}

export function comoInvestir(e: Empresa, p: Proposta): ComoInvestir {
  return {
    pedir: e.objetivos
      .filter((o) => p.entrega.includes(o))
      .map((o) => ({ objetivo: o, itens: e.contrapartidas[o] ?? [] })),
    faltam: e.objetivos.filter((o) => !p.entrega.includes(o)),
    sobram: p.entrega.filter((o) => !e.objetivos.includes(o)),
  };
}

export interface IdeiaAvaliada extends IdeiaCruzada {
  /** Quanto a ideia serve à estratégia da marca (0 a 1, pelos pesos da ordem dos fatores). */
  relevancia: number;
  /** Fatores da marca que a ideia atende. */
  atende: Objetivo[];
  /** A ideia é viável para o porte do mercado onde a empresa atua (true se o porte não foi informado). */
  doPorte: boolean;
}

/** Porte da empresa pela abrangência de onde atua hoje: 1 a 3 local, 4 e 5 regional, 6 ou mais nacional. */
export function porteDaEmpresa(e: Empresa): Porte | null {
  const n = nivelAbrangencia(e.mercado);
  return n === 0 ? null : n <= 3 ? "local" : n <= 5 ? "regional" : "nacional";
}

/**
 * Ideias de investimento cruzado para uma proposta: o que a empresa oferece (ligado ao setor) × públicos
 * do patrocinado, com o porte do mercado da empresa. Ordem: viáveis para o porte, depois relevância.
 */
export function ideiasCruzadas(e: Empresa, p: Proposta): IdeiaAvaliada[] {
  const pesos = pesosROC(e.objetivos.length);
  const porte = porteDaEmpresa(e);
  return IDEIAS.filter((i) => e.ativos.includes(i.ativo) && p.publicos.includes(i.publico))
    .map((i) => {
      const atende = e.objetivos.filter((o) => i.objetivos.includes(o));
      const relevancia = e.objetivos.reduce((s, o, k) => s + (i.objetivos.includes(o) ? pesos[k] : 0), 0);
      return { ...i, atende, relevancia, doPorte: porte === null || i.portes.includes(porte) };
    })
    .sort(
      (a, b) =>
        Number(b.doPorte) - Number(a.doPorte) || b.relevancia - a.relevancia || a.titulo.localeCompare(b.titulo),
    );
}

/** Contrapartidas válidas para o fator (descarta as que não existem na lista). */
export const contrapartidasDe = (o: Objetivo, marcadas: string[] | undefined) =>
  (marcadas ?? []).filter((m) => CONTRAPARTIDAS[o].includes(m));
