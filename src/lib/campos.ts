import { METODOLOGIA_ATUAL, OPCOES_V2, type Pergunta } from "@/motor";

/** Listas de opções (aba Lista da planilha) usadas por perguntas de texto. */
const LISTA_POR_CODIGO: Record<string, string> = {
  "2.01.01": "propriedade",
  "2.01.02": "atributos",
  "2.01.03": "atributos",
  "2.01.04": "atributos",
  "2.01.05": "geracoes",
  "2.01.06": "geracoes",
  "2.01.07": "renda",
  "2.01.08": "renda",
  "2.01.09": "modalidades",
  "2.01.28": "leiIncentivo",
  "2.02.01": "endomarketing",
  "2.02.02": "endomarketing",
  "2.02.03": "endomarketing",
  "2.05.09": "segmentosPdv",
};

export type Campo =
  | { tipo: "opcoes"; opcoes: string[] }
  | { tipo: "numero" }
  | { tipo: "texto"; longo: boolean };

export function campoDa(p: Pergunta): Campo {
  const lista = LISTA_POR_CODIGO[p.codigo];
  if (lista && OPCOES_V2[lista]) return { tipo: "opcoes", opcoes: OPCOES_V2[lista] };
  switch (p.regra.tipo) {
    case "simNao":
      return { tipo: "opcoes", opcoes: ["Sim", "Não"] };
    case "tabela":
      return { tipo: "opcoes", opcoes: Object.keys(METODOLOGIA_ATUAL.tabelas[p.regra.tabela] ?? {}) };
    case "preenchido":
      return { tipo: "texto", longo: /DESCRI|DESCREVA/.test(p.texto) };
    case "escala":
    case "direto":
      return { tipo: "opcoes", opcoes: ["1", "2", "3", "4"] };
    default:
      return { tipo: "numero" };
  }
}

/** Texto de uma pergunta pelo código (metodologia atual). */
export const textoDa = (codigo: string) =>
  frase(METODOLOGIA_ATUAL.perguntas.find((p) => p.codigo === codigo)?.texto ?? codigo);

/** Texto da pergunta em caixa de frase (a planilha guarda tudo em maiúsculas). */
export function frase(texto: string): string {
  const t = texto.trim().toLocaleLowerCase("pt-BR");
  return t
    .charAt(0)
    .toLocaleUpperCase("pt-BR")
    .concat(t.slice(1))
    .replace(/\btv\b/g, "TV")
    .replace(/\besg\b/g, "ESG")
    .replace(/\bp&d\b/g, "P&D")
    .replace(/\bx\b/g, "X")
    .replace(/\byoutube\b/g, "YouTube")
    .replace(/\binstagram\b/g, "Instagram")
    .replace(/\bfacebook\b/g, "Facebook")
    .replace(/\btik tok\b/g, "TikTok")
    .replace(/\btwitch tv\b/g, "Twitch TV")
    .replace(/\bflickr\b/g, "Flickr")
    .replace(/\bwhatsapp\b/g, "WhatsApp");
}
