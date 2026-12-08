import type { IdIlustracao } from "@/components/Ilustracao";
import { fatoresEscolhidos, METODOLOGIA_ATUAL, numero, type Fator, type Respostas } from "@/motor";

export type EtapaId = "pesquisa" | "quem" | "publico" | "fatores" | "blocos" | "propriedades" | "incentivos" | "revisao";

export const ETAPAS: { id: EtapaId; nome: string }[] = [
  { id: "pesquisa", nome: "Sua entidade" },
  { id: "quem", nome: "Quem é você" },
  { id: "publico", nome: "Seu público" },
  { id: "fatores", nome: "O que você entrega" },
  { id: "blocos", nome: "Seus fatores" },
  { id: "propriedades", nome: "Propriedades físicas" },
  { id: "incentivos", nome: "Incentivos" },
  { id: "revisao", nome: "Revisão" },
];

/** Dados da entidade que não entram no cálculo, só no plano. */
export interface Perfil {
  nome: string;
  site: string;
  cnpj: string;
  outraPlataforma: string;
  responsavel: string;
  email: string;
  telefone: string;
  /** Logo em data URL (fica só neste navegador). */
  logo: string;
}

export const PERFIL_VAZIO: Perfil = {
  nome: "",
  site: "",
  cnpj: "",
  outraPlataforma: "",
  responsavel: "",
  email: "",
  telefone: "",
  logo: "",
};

/** Origem de uma resposta, para o índice de confiabilidade. */
export interface Origem {
  naoSei?: boolean;
  fonte?: string;
}

interface Base {
  id: string;
  etapa: EtapaId;
}

export type Tela =
  | (Base & { tipo: "perfil" })
  | (Base & { tipo: "redes" })
  | (Base & {
      tipo: "perguntas";
      titulo?: string;
      ajuda?: string;
      codigos: string[];
      fator?: Fator;
      ilustracao?: IdIlustracao;
      /** Código da taxa de engajamento calculada a partir dos campos da tela. */
      engajamento?: string;
    })
  | (Base & { tipo: "multipla"; titulo: string; ajuda?: string; codigos: string[]; lista: string; fator?: Fator })
  | (Base & { tipo: "fatores" })
  | (Base & { tipo: "fator"; fator: Fator })
  | (Base & { tipo: "revisao" });

type Cond = (r: Respostas, p: Perfil) => boolean;
const sim =
  (c: string): Cond =>
  (r) =>
    String(r[c] ?? "").trim().toLowerCase() === "sim";
const positivo =
  (c: string): Cond =>
  (r) =>
    numero(r[c]) > 0;
const tem =
  (c: string): Cond =>
  (r) =>
    String(r[c] ?? "").trim() !== "";
const noPerfil =
  (k: keyof Perfil): Cond =>
  (_, p) =>
    p[k].trim() !== "";

const para = (codigos: string[], cond: Cond) => Object.fromEntries(codigos.map((c) => [c, cond]));

/** Perguntas que só aparecem quando a resposta anterior abre o caminho. */
export const CONDICAO: Record<string, Cond> = {
  "2.01.14": (r) => tem("2.01.13")(r, PERFIL_VAZIO) && r["2.01.13"] !== "Nenhuma",
  ...para(["2.01.28", "2.01.29"], sim("2.01.27")),
  "2.03.02": sim("2.03.01"),
  "2.03.10": positivo("2.03.09"),
  "2.03.12": sim("2.03.11"),
  ...para(["2.06.01", "2.06.02", "2.06.03"], tem("2.01.24")),
  ...para(["2.06.04", "2.06.05", "2.06.06"], tem("2.01.25")),
  ...para(["2.06.07", "2.06.08", "2.06.09"], noPerfil("outraPlataforma")),
  "2.06.11": sim("2.06.10"),
  "2.06.12": noPerfil("site"),
  ...para(["2.06.13", "2.06.14", "2.06.15"], tem("2.01.20")),
  ...para(["2.06.17", "2.06.18", "2.06.19"], tem("2.01.22")),
  ...para(["2.06.21", "2.06.22", "2.06.23"], tem("2.01.23")),
  ...para(["2.06.25", "2.06.26", "2.06.27"], tem("2.01.21")),
  "2.07.02": sim("2.07.01"),
  ...para(["2.07.04", "2.07.05"], sim("2.07.03")),
  ...para(["2.07.10", "2.07.11"], sim("2.07.09")),
  ...para(["2.08.02", "2.08.03", "2.08.04", "2.08.05", "2.08.06"], sim("2.08.01")),
  ...para(["2.08.08", "2.08.09", "2.08.10", "2.08.11"], sim("2.08.07")),
  ...para(["2.08.13", "2.08.14", "2.08.15", "2.08.16"], sim("2.08.12")),
};

export const visivel = (codigo: string, r: Respostas, p: Perfil) => CONDICAO[codigo]?.(r, p) ?? true;

/**
 * Respostas que entram no cálculo: tira as de perguntas escondidas pela ramificação
 * (resposta antiga que ficou para trás) e as marcadas como "não sei".
 */
export function respostasEfetivas(r: Respostas, p: Perfil, origens: Record<string, Origem>): Respostas {
  const out: Respostas = {};
  for (const [c, v] of Object.entries(r)) {
    if (!visivel(c, r, p) || origens[c]?.naoSei) continue;
    out[c] = v;
  }
  return out;
}

type Bloco = {
  titulo?: string;
  ajuda?: string;
  codigos: string[];
  ilustracao?: IdIlustracao;
  engajamento?: string;
  multipla?: string;
  soSe?: (escolhidos: Fator[]) => boolean;
};

const DICA_REDES = "Os números estão no painel profissional da rede (Insights ou Estatísticas), no período de 12 meses.";

export const BLOCOS: Record<Fator, Bloco[]> = {
  visibilidade: [
    { codigos: ["2.08.01"] },
    { titulo: "TV aberta na última temporada", codigos: ["2.08.02", "2.08.05", "2.08.03", "2.08.04", "2.08.06"], ilustracao: "tv" },
    { codigos: ["2.08.07"] },
    { titulo: "TV fechada na última temporada", codigos: ["2.08.08", "2.08.09", "2.08.10", "2.08.11"] },
    { codigos: ["2.08.12"] },
    { titulo: "Streaming na última temporada", codigos: ["2.08.13", "2.08.14", "2.08.15", "2.08.16"] },
    { codigos: ["2.08.20"] },
    { codigos: ["2.08.19"] },
    { codigos: ["2.08.18"] },
  ],
  digital: [
    { titulo: "Instagram", ajuda: DICA_REDES, codigos: ["2.06.17", "2.06.18", "2.06.19"], engajamento: "2.06.20" },
    { titulo: "YouTube", ajuda: "No YouTube Studio, em Análises, escolha os últimos 12 meses.", codigos: ["2.06.01", "2.06.02", "2.06.03"] },
    { titulo: "TikTok", ajuda: DICA_REDES, codigos: ["2.06.21", "2.06.22", "2.06.23"], engajamento: "2.06.24" },
    { titulo: "Facebook", ajuda: DICA_REDES, codigos: ["2.06.25", "2.06.26", "2.06.27"], engajamento: "2.06.29" },
    { titulo: "X (antigo Twitter)", ajuda: DICA_REDES, codigos: ["2.06.13", "2.06.14", "2.06.15"], engajamento: "2.06.16" },
    { titulo: "Twitch", codigos: ["2.06.04", "2.06.05", "2.06.06"] },
    { titulo: "Outra plataforma de vídeo", codigos: ["2.06.07", "2.06.08", "2.06.09"] },
    { codigos: ["2.06.12"] },
    { codigos: ["2.06.10"] },
    { codigos: ["2.06.11"] },
    { codigos: ["2.06.31"] },
    { codigos: ["2.06.32"] },
    { codigos: ["2.06.30"] },
  ],
  comunidade: [
    { codigos: ["2.03.04"] },
    { codigos: ["2.03.01"] },
    { codigos: ["2.03.02"] },
    { codigos: ["2.03.09"] },
    { codigos: ["2.03.10"] },
    { codigos: ["2.03.05"] },
    { codigos: ["2.03.06"] },
    { codigos: ["2.03.03"] },
    { codigos: ["2.03.13"] },
    { codigos: ["2.03.14"] },
    { codigos: ["2.03.15"] },
    { codigos: ["2.03.11"] },
    { codigos: ["2.03.12"] },
    { codigos: ["2.03.08"] },
  ],
  premium: [
    { codigos: ["2.07.01"] },
    { codigos: ["2.07.02"] },
    { codigos: ["2.07.03"] },
    { titulo: "Camarotes", codigos: ["2.07.04", "2.07.05"], ilustracao: "camarote" },
    { codigos: ["2.07.07"] },
    { codigos: ["2.07.08"] },
    { codigos: ["2.07.09"] },
    { titulo: "Eventos corporativos", codigos: ["2.07.10", "2.07.11"], ilustracao: "evento-corporativo" },
    { codigos: ["2.07.06"] },
  ],
  receitas: [
    { codigos: ["2.05.06"] },
    { codigos: ["2.03.04"], soSe: (f) => !f.includes("comunidade") },
    { codigos: ["2.05.07"] },
    { codigos: ["2.05.08"] },
    { codigos: ["2.05.09"] },
    { codigos: ["2.05.01"] },
    { codigos: ["2.05.05"] },
    { codigos: ["2.05.04"] },
    { codigos: ["2.05.02"] },
    { codigos: ["2.05.03"] },
  ],
  esg: [
    { codigos: ["2.04.01"] },
    { codigos: ["2.04.10"] },
    { codigos: ["2.04.02"] },
    { codigos: ["2.04.03"] },
    { codigos: ["2.04.04"] },
    { codigos: ["2.04.05"] },
    { codigos: ["2.04.06"] },
    { codigos: ["2.04.07"] },
    { codigos: ["2.04.08"] },
    { codigos: ["2.04.09"] },
  ],
  endomarketing: [
    {
      titulo: "Que ações vocês podem oferecer ao público interno da marca?",
      ajuda: "Escolha até 3. Público interno são os funcionários, fornecedores e acionistas da empresa patrocinadora.",
      codigos: ["2.02.01", "2.02.02", "2.02.03"],
      multipla: "endomarketing",
    },
    { codigos: ["2.02.04"] },
    { codigos: ["2.02.05"] },
  ],
};

const PROPRIEDADES: Bloco[] = [
  { titulo: "Uniformes", ajuda: "Quantas marcas de patrocinadores cabem em cada peça.", codigos: ["2.09.01", "2.09.03", "2.09.02"] },
  { codigos: ["2.09.06"] },
  { codigos: ["2.09.07"] },
  { codigos: ["2.09.04"] },
  { codigos: ["2.09.08"] },
  { codigos: ["2.09.09"] },
  { codigos: ["2.09.05"] },
  { codigos: ["2.09.10"] },
  { codigos: ["2.09.11"] },
];

function tela(b: Bloco, etapa: EtapaId, id: string, fator?: Fator): Tela {
  if (b.multipla)
    return { id, etapa, tipo: "multipla", titulo: b.titulo ?? "", ajuda: b.ajuda, codigos: b.codigos, lista: b.multipla, fator };
  return {
    id,
    etapa,
    tipo: "perguntas",
    titulo: b.titulo,
    ajuda: b.ajuda,
    codigos: b.codigos,
    fator,
    ilustracao: b.ilustracao,
    engajamento: b.engajamento,
  };
}

const uma = (codigo: string, etapa: EtapaId): Tela => ({ id: codigo, etapa, tipo: "perguntas", codigos: [codigo] });

/** Telas da jornada, já filtradas pela ramificação das respostas. */
export function montarTelas(r: Respostas, p: Perfil): Tela[] {
  const escolhidos = fatoresEscolhidos(METODOLOGIA_ATUAL, r);
  const telas: Tela[] = [
    { id: "perfil", etapa: "pesquisa", tipo: "perfil" },
    { id: "redes", etapa: "pesquisa", tipo: "redes" },
    ...["2.01.01", "2.01.09", "2.01.10", "2.01.11", "2.01.12", "2.01.13", "2.01.14", "2.01.15"].map((c) => uma(c, "quem")),
    {
      id: "geracoes",
      etapa: "publico",
      tipo: "multipla",
      titulo: "Que gerações mais acompanham a sua entidade?",
      ajuda: "Escolha até 2. Pense em quem assiste, pratica e segue vocês nas redes.",
      codigos: ["2.01.05", "2.01.06"],
      lista: "geracoes",
    },
    {
      id: "renda",
      etapa: "publico",
      tipo: "multipla",
      titulo: "Qual a renda familiar da maior parte do seu público?",
      ajuda: "Escolha até 2 faixas. Sem pesquisa, use a sua melhor estimativa.",
      codigos: ["2.01.07", "2.01.08"],
      lista: "renda",
    },
    {
      id: "atributos",
      etapa: "publico",
      tipo: "multipla",
      titulo: "Quais valores mais combinam com a sua entidade?",
      ajuda: "Escolha até 3. As marcas procuram propriedades que compartilham os seus valores.",
      codigos: ["2.01.02", "2.01.03", "2.01.04"],
      lista: "atributos",
    },
    { id: "fatores", etapa: "fatores", tipo: "fatores" },
  ];
  for (const f of escolhidos) {
    telas.push({ id: `fator-${f}`, etapa: "blocos", tipo: "fator", fator: f });
    BLOCOS[f].forEach((b, i) => {
      if (b.soSe && !b.soSe(escolhidos)) return;
      telas.push(tela(b, "blocos", `${f}-${i}`, f));
    });
  }
  PROPRIEDADES.forEach((b, i) => telas.push(tela(b, "propriedades", `propriedades-${i}`)));
  telas.push(
    uma("2.01.27", "incentivos"),
    { id: "lei", etapa: "incentivos", tipo: "perguntas", titulo: "Lei de incentivo", codigos: ["2.01.28", "2.01.29"] },
    {
      id: "inovacao",
      etapa: "incentivos",
      tipo: "perguntas",
      titulo: "Inovação com as marcas",
      ajuda: "Cada \"sim\" soma um bônus de pesquisa e desenvolvimento (P&D) ao valor do patrocínio.",
      codigos: ["2.01.16", "2.01.17", "2.01.18", "2.01.19"],
    },
    { id: "revisao", etapa: "revisao", tipo: "revisao" },
  );
  return telas.filter((t) => t.tipo !== "perguntas" || t.codigos.some((c) => visivel(c, r, p)));
}
