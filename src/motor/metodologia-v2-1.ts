import { METODOLOGIA_V2, MORADORES_POR_DOMICILIO } from "./metodologia-v2";
import type { Metodologia, Pergunta } from "./tipos";

/**
 * Medianas de engajamento por post (ou vídeo) por seguidor, todas as
 * indústrias, dados de 2024. Rival IQ, 2025 Social Media Industry Benchmark
 * Report. Rever a cada edição anual.
 */
export const MEDIANAS_ENGAJAMENTO = {
  x: 0.00015,
  instagram: 0.0036,
  tiktok: 0.0173,
  facebook: 0.00046,
} as const;

const LIMITES_ENGAJAMENTO: Record<string, number> = {
  "2.06.16": MEDIANAS_ENGAJAMENTO.x,
  "2.06.20": MEDIANAS_ENGAJAMENTO.instagram,
  "2.06.24": MEDIANAS_ENGAJAMENTO.tiktok,
  "2.06.29": MEDIANAS_ENGAJAMENTO.facebook,
};

/** Posts e vídeos publicados: só ritmo de publicação, sem valor (memória de cálculo da 03_idvp). */
const SO_RITMO = ["2.06.02", "2.06.05", "2.06.08", "2.06.14", "2.06.18", "2.06.22", "2.06.26"];

/** Audiência das reportagens: substitui o retorno de mídia por equivalência publicitária (AVE). */
const AUDIENCIA_REPORTAGENS: Pergunta = {
  codigo: "2.08.20",
  categoria: "visibilidade",
  classificacao: "tangivel",
  texto: "QUAL FOI A AUDIÊNCIA TOTAL ESTIMADA DAS REPORTAGENS SOBRE A SUA ENTIDADE ESPORTIVA NA ÚLTIMA TEMPORADA?",
  explicacao:
    "Some a audiência (leitores, ouvintes, telespectadores, visualizações) das reportagens espontâneas em mídia tradicional e internet, conforme o relatório de clipping.",
  maximo: null,
  regra: { tipo: "quantidade" },
  unidade: "pessoas",
  idvp: {
    base: 0.05,
    multiplicaIndiceGeral: true,
    bonusLeiIncentivo: 0,
    memoria: "ID multiplicado por 3 vezes o percentual da nota do intangível Geral",
    justificativa:
      "Mesmo piso de R$ 0,05 por visualização usado para streaming e vídeo. Substitui a equivalência publicitária (AVE), rejeitada pelos Princípios de Barcelona (AMEC).",
  },
};

function revisar(p: Pergunta): Pergunta {
  // 1.2 A plateia é contada uma vez (2.03.04); 2.05.07 passa a ser a parte dela
  // presente em eventos com venda ou ativação de parceiros.
  if (p.codigo === "2.05.07")
    return {
      ...p,
      subconjuntoDe: "2.03.04",
      texto:
        "DESSE PÚBLICO PRESENTE (2.03.04), QUANTAS PESSOAS ESTIVERAM EM JOGOS OU EVENTOS EM QUE É POSSÍVEL VENDA DIRETA OU ATIVAÇÃO DE PARCEIROS?",
      explicacao:
        "Parte do público informado em 2.03.04 que esteve em eventos com possibilidade de venda ou ativação comercial. Não pode ser maior que 2.03.04.",
    };
  // 1.3 Pontuação alinhada ao máximo declarado (e a 2.04.06).
  if (p.codigo === "2.04.07") return { ...p, regra: { tipo: "simNao", pontos: 4 } };
  // 1.4 Coerência com a memória de cálculo.
  if (SO_RITMO.includes(p.codigo) && p.idvp) return { ...p, idvp: { ...p.idvp, base: 0 } };
  if (p.codigo === "2.06.12" && p.idvp) return { ...p, idvp: { ...p.idvp, multiplicaIndiceGeral: true } };
  // 2.2 Limiares de engajamento por rede: mediana e o dobro da mediana.
  const mediana = LIMITES_ENGAJAMENTO[p.codigo];
  if (mediana) return { ...p, regra: { tipo: "engajamento", limites: [mediana, 2 * mediana] } };
  // 2.4 Retorno de mídia (AVE) sai do cálculo.
  if (p.codigo === "2.08.17") return { ...p, inativa: true };
  // 3.4 Escala de sustentabilidade: "1 = nenhuma solução" passa a valer zero.
  if (p.codigo === "2.04.08" || p.codigo === "2.04.09")
    return { ...p, regra: { tipo: "escala", min: 1, max: 4, pontos: 4 } };
  return p;
}

const perguntas = METODOLOGIA_V2.perguntas.map(revisar);
perguntas.splice(perguntas.findIndex((p) => p.codigo === "2.08.19") + 1, 0, AUDIENCIA_REPORTAGENS);

/**
 * Metodologia v2.1 (30/11/2026): v2.0 com as correções da revisão aprovada.
 * Vale para novos valuations; os valuations entregues seguem na v2.0.
 */
export const METODOLOGIA_V2_1: Metodologia = {
  ...METODOLOGIA_V2,
  versao: "v2.1-2026",
  perguntas,
  // 1.1 Bônus de P&D proporcional à abertura: base × 3 × I_geral × s.
  formulaPD: "proporcional",
  multiplicadorIndiceGeral: 3,
  // 3.1 Preços de jul/2025; atualizar pelo IPCA acumulado a cada calibração anual.
  correcaoPrecos: 1,
  dataPrecos: "2025-07",
  multiplicadorPessoas: { "2.04.01": MORADORES_POR_DOMICILIO },
  // 2.1 Pessoas alcançadas × impactos.
  alcance: {
    pessoas: [
      "2.02.04", // público interno do patrocinador em ações de endomarketing
      "2.03.02", // associados e sócios
      "2.03.04", // público presente em jogos e eventos (uma vez)
      "2.03.08", // visitantes do museu
      "2.03.10", // público de eventos especiais
      "2.03.12", // visitantes das instalações
      "2.04.01", // crianças em contraturno (× moradores por domicílio)
      "2.04.02", // ações sociais
      "2.04.03", // ações ambientais
      "2.04.04", // ações culturais
      "2.04.05", // ações educacionais
    ],
    // Seguidores e inscritos de várias redes se sobrepõem: conta a maior base.
    maiorEntre: [["2.06.01", "2.06.04", "2.06.07", "2.06.13", "2.06.17", "2.06.21", "2.06.25"]],
  },
  // 3.3 Preço das cotas contínuo entre faixas.
  cotasContinuas: true,
  // 02/12/2026: o valuation soma só os fatores escolhidos como destaque, como nos
  // planos Epic Slam e MadLand. Nos 5 casos entregues não muda nenhum valor.
  apenasFatoresEscolhidos: { perguntas: ["2.01.30", "2.01.31", "2.01.32"] },
  // 2.3 Consistência das respostas.
  validacao: {
    engajamentoMaximoVezesMediana: 10,
    pesoMaximoItem: 0.4,
    coerencia: [
      ["2.08.01", "2.08.03"],
      ["2.08.01", "2.08.06"],
      ["2.08.07", "2.08.09"],
      ["2.08.07", "2.08.11"],
      ["2.08.12", "2.08.14"],
      ["2.08.12", "2.08.16"],
      // 02/12/2026: em 3 dos 5 casos entregues, 2.03.01 = "Não" com sócios informados em 2.03.02.
      ["2.03.01", "2.03.02"],
      ["2.03.11", "2.03.12"],
      ["2.07.01", "2.07.02"],
      ["2.07.03", "2.07.04"],
      ["2.07.03", "2.07.05"],
      ["2.07.09", "2.07.10"],
      ["2.07.09", "2.07.11"],
    ],
  },
};

/** Metodologia usada em novos valuations. */
export const METODOLOGIA_ATUAL = METODOLOGIA_V2_1;
