import perguntas from "./dados/perguntas-v2.json";
import listas from "./dados/listas-v2.json";
import modalidades from "./dados/modalidades-v2.json";
import cotas from "./dados/cotas-v2.json";
import type { FaixaCotas, Metodologia, Pergunta } from "./tipos";

/**
 * Média de moradores por domicílio no Brasil, IBGE, Censo Demográfico 2022
 * (3,3 em 2010). Atualizar a cada novo Censo.
 */
export const MORADORES_POR_DOMICILIO = 2.79;

/**
 * Metodologia v2.0, extraída das planilhas
 * "Vale Patrocinar 2.0 – Detentor de Direitos Esportivos" (2025) e BD_VP.xlsx
 * (abas 02_lista, 03_idvp, 06_score_modalidades).
 */
export const METODOLOGIA_V2: Metodologia = {
  versao: "v2.0-2025",
  perguntas: perguntas as Pergunta[],
  tabelas: listas.tabelas as Record<string, Record<string, number>>,
  modalidades: modalidades as Record<string, number>,
  faixasCotas: cotas as FaixaCotas[],
  baseBonusPD: 72000,
  perguntasPD: ["2.01.16", "2.01.17", "2.01.18", "2.01.19"],
  fontesEngajamento: {
    "2.06.16": ["2.06.15", "2.06.13", "2.06.14"],
    "2.06.20": ["2.06.19", "2.06.17", "2.06.18"],
    "2.06.24": ["2.06.23", "2.06.21", "2.06.22"],
    "2.06.29": ["2.06.27", "2.06.25", "2.06.26"],
  },
  gatilhoLeiIncentivo: { codigo: "2.01.27", modo: "simNao" },
  // Cada criança em contraturno alcança indiretamente a sua família.
  multiplicadorPessoas: { "2.04.01": MORADORES_POR_DOMICILIO },
};

export const OPCOES_V2 = listas.opcoes as Record<string, string[]>;
