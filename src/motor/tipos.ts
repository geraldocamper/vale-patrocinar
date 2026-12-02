/**
 * Tipos do motor de valuation Vale Patrocinar (metodologia v2.0).
 *
 * O motor é puro: recebe respostas e parâmetros, devolve o resultado.
 * Não acessa banco, rede ou relógio, para que qualquer valuation seja
 * reprodutível e auditável.
 */

export type Categoria =
  | "geral"
  | "endomarketing"
  | "comunidade"
  | "esg"
  | "receitas"
  | "digital"
  | "premium"
  | "visibilidade"
  | "propriedades";

/** Categorias que viram fatores estratégicos com valor monetário. */
export type Fator = Exclude<Categoria, "geral" | "propriedades">;

export const FATORES: Fator[] = [
  "endomarketing",
  "comunidade",
  "esg",
  "receitas",
  "digital",
  "premium",
  "visibilidade",
];

export const NOME_FATOR: Record<Fator, string> = {
  endomarketing: "Endomarketing",
  comunidade: "Envolver Comunidade (Fãs/Praticantes)",
  esg: "ESG",
  receitas: "Geração de Novas Receitas",
  digital: "Presença Digital",
  premium: "Relacionamento Premium",
  visibilidade: "Visibilidade",
};

export const NOME_CATEGORIA: Record<Categoria, string> = {
  geral: "Geral",
  ...NOME_FATOR,
  propriedades: "Inventário de propriedades",
};

export type Unidade = "pessoas" | "acoes" | "reais" | "info" | "horas";

export type Regra =
  | { tipo: "quantidade" }
  | { tipo: "preenchido"; pontos: number }
  | { tipo: "simNao"; pontos: number }
  | { tipo: "modalidade" }
  | { tipo: "tabela"; tabela: string }
  /** Pontos: 0 se taxa < limites[0]; 1 se ≤ limites[1]; 2 acima. Padrão [0,5 %; 1 %]. */
  | { tipo: "engajamento"; limites?: [number, number] }
  | { tipo: "direto" }
  | { tipo: "faixas"; faixas: [number, number][] }
  /** Escala de min a max, convertida linearmente em 0 a pontos (o mínimo vale zero). */
  | { tipo: "escala"; min: number; max: number; pontos: number };

export interface ParametroIdvp {
  /** Preço unitário de referência (R$ por pessoa, por ação ou fração do R$). */
  base: number;
  /** Se o preço é multiplicado por 3 × índice Geral. */
  multiplicaIndiceGeral: boolean;
  /** Acréscimo sobre a base quando há bônus de lei de incentivo (0,2 = 20 %). */
  bonusLeiIncentivo: number;
  memoria?: string;
  justificativa?: string;
}

export interface Pergunta {
  codigo: string;
  categoria: Categoria;
  classificacao: "tangivel" | "intangivel";
  texto: string;
  explicacao: string;
  maximo: number | null;
  regra: Regra;
  unidade?: Unidade;
  idvp?: ParametroIdvp;
  /**
   * A resposta é um subconjunto da resposta de outra pergunta: a quantidade é
   * limitada por ela, e as pessoas não são contadas de novo.
   */
  subconjuntoDe?: string;
  /** Fora do questionário e do cálculo nesta versão (mantida para histórico). */
  inativa?: boolean;
}

export type Resposta = string | number | null | undefined;
export type Respostas = Record<string, Resposta>;

/** Fatores acrescentados além dos 3 escolhidos (nomes separados por ";"). */
export const CHAVE_FATORES_ADICIONAIS = "extra.fatoresAdicionais";

export interface FaixaCotas {
  faixa: string;
  de: number;
  ate: number | null;
  percentuais: Record<NomeCota, number>;
  marcas: Record<NomeCota, number>;
}

export type NomeCota = "master" | "oficial" | "top" | "apoio" | "parceiro";
export const COTAS: NomeCota[] = ["master", "oficial", "top", "apoio", "parceiro"];
export const NOME_COTA: Record<NomeCota, string> = {
  master: "Máster",
  oficial: "Oficial",
  top: "Top",
  apoio: "Apoio",
  parceiro: "Parceiro Estratégico",
};

export interface Metodologia {
  versao: string;
  perguntas: Pergunta[];
  tabelas: Record<string, Record<string, number>>;
  modalidades: Record<string, number>;
  faixasCotas: FaixaCotas[];
  /** Valor anual de referência do bônus de P&D (aluguel equivalente de laboratório). */
  baseBonusPD: number;
  /** Códigos das perguntas que compõem o bônus de P&D. */
  perguntasPD: string[];
  /** Fontes das taxas de engajamento: [engajamento, seguidores, posts]. */
  fontesEngajamento: Record<string, [string, string, string]>;
  /**
   * Pergunta que aciona o acréscimo de lei de incentivo (2.01.27, "Sim" = 1).
   * O acréscimo valoriza a verba que vem de dedução de imposto, e não só do
   * caixa do patrocinador. A planilha CBTM 2026 apontava por erro para 2.01.19.
   */
  gatilhoLeiIncentivo: { codigo: string; modo: "pontuacao" | "simNao" };
  /**
   * Multiplicadores aplicados só à contagem de pessoas impactadas (não ao
   * valor), para o alcance indireto. Ex.: crianças em contraturno × moradores
   * por domicílio.
   */
  multiplicadorPessoas?: Record<string, number>;
  /**
   * Fórmula do bônus de P&D (s = pontos P&D ÷ máximo):
   * "v2" = base·s + base·3·I_geral ÷ s (planilha); "proporcional" = base·3·I_geral·s.
   */
  formulaPD?: "v2" | "proporcional";
  /** Multiplicador do índice Geral no preço ajustado (padrão 3). */
  multiplicadorIndiceGeral?: number;
  /**
   * Correção monetária acumulada dos preços em pessoas e ações desde
   * `dataPrecos` (ex.: IPCA). 1 = sem correção. Não se aplica a preços em
   * fração de R$ (licenciamento, retorno de mídia).
   */
  correcaoPrecos?: number;
  dataPrecos?: string;
  /**
   * Separação entre pessoas alcançadas (únicas, na medida do possível) e
   * impactos (todos os contatos). Sem isto, todo item em pessoas conta como
   * pessoa, como na v2.0.
   */
  alcance?: {
    /** Itens que contam como pessoas. */
    pessoas: string[];
    /** Grupos em que só o maior valor conta (ex.: seguidores de várias redes). */
    maiorEntre: string[][];
  };
  /** Cotas com percentuais interpolados dentro de cada faixa (preço contínuo). */
  cotasContinuas?: boolean;
  /**
   * v2.1: o valuation soma só os fatores que o detentor escolheu como destaque
   * (perguntas listadas + fatores adicionais em CHAVE_FATORES_ADICIONAIS).
   * Sem nenhum fator escolhido, todos os fatores contam (compatibilidade).
   */
  apenasFatoresEscolhidos?: { perguntas: string[] };
  /** Regras de consistência das respostas. */
  validacao?: {
    /** Alerta quando a taxa de engajamento passa de N vezes a mediana de mercado. */
    engajamentoMaximoVezesMediana: number;
    /** Alerta quando um único item responde por mais desta fração do valor justo. */
    pesoMaximoItem: number;
    /** Pares [pergunta Sim/Não, quantidade] que precisam ser coerentes. */
    coerencia: [string, string][];
  };
}

export interface Alerta {
  codigo?: string;
  nivel: "atencao" | "info";
  mensagem: string;
}

export interface Contribuicao {
  codigo: string;
  fator: Fator;
  quantidade: number;
  precoUnitario: number;
  /** Valor do item já com o prêmio do índice do fator. */
  valor: number;
}

export interface ResultadoFator {
  fator: Fator;
  nome: string;
  indice: number;
  /** Pessoas alcançadas no fator (na v2.0, igual a impactos). */
  pessoas: number;
  impactos: number;
  reais: number;
  acoes: number;
  valor: number;
  custoPerCapita: number;
  /** Fator escolhido como destaque (ou todos, se a metodologia não restringe). */
  escolhido: boolean;
}

export interface ResultadoCota {
  cota: NomeCota;
  nome: string;
  percentual: number;
  valor: number;
  marcas: number;
  valorPorMarca: number | null;
}

export interface Resultado {
  versao: string;
  pontuacoes: Record<string, number>;
  indices: Record<Categoria, number>;
  indiceIntangivelTotal: number;
  fatores: ResultadoFator[];
  /** Fatores escolhidos pelo detentor, na ordem da escolha (vazio = nenhum escolhido). */
  fatoresEscolhidos: Fator[];
  bonusPD: number;
  valorJusto: number;
  /** Pessoas alcançadas. Na v2.0 é a soma de todos os itens em pessoas (= impactos). */
  pessoas: number;
  /** Todos os contatos: pessoas, engajamentos, visualizações, audiências. */
  impactos: number;
  /** Se a metodologia separa pessoas de impactos (v2.1 em diante). */
  alcanceSeparado: boolean;
  /** Valor justo ÷ pessoas alcançadas. */
  custoPerCapita: number;
  /** Custo por mil impactos. */
  cpm: number;
  faixa: string;
  cotas: ResultadoCota[];
  /** Os 3 fatores de maior valor: o posicionamento recomendado. */
  destaques: Fator[];
  valorLeiIncentivo: number;
  /** Memória de cálculo: cada item tangível com valor, do maior para o menor. */
  contribuicoes: Contribuicao[];
  alertas: Alerta[];
}
