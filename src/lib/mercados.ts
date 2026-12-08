/**
 * Tamanhos de mercado: o que cada nível de abrangência quer dizer.
 *
 * Os cortes são os do autor da metodologia (comentários na lista "Abrangência" do questionário
 * Vale Patrocinar 2.0, de 02/05/2023). Os números de apoio são do IBGE:
 *  - Censo Demográfico 2022, municípios por faixa de população;
 *  - REGIC 2018 (Regiões de Influência das Cidades): 15 metrópoles, 97 capitais regionais.
 * As faixas definem como o detentor e a empresa se classificam; não mudam o cálculo (nível 1 a 10).
 * Definições aprovadas pelo autor em 08/12/2026 (inclusive "Global = todos os continentes").
 */

export interface NivelAbrangencia {
  /** Texto exato da opção na lista da metodologia. */
  opcao: string;
  nivel: number;
  /** Frase curta, para o cartão da pergunta. */
  resumo: string;
  /** Explicação com o critério e o dado de apoio. */
  detalhe: string;
}

export const NIVEIS_ABRANGENCIA: NivelAbrangencia[] = [
  {
    opcao: "Local: Mercados Menores",
    nivel: 1,
    resumo: "Uma cidade, ou cidades vizinhas, com até 250 mil habitantes no total.",
    detalhe:
      "É o caso de 5.454 dos 5.570 municípios do país, onde vivem 58% dos brasileiros (IBGE, Censo 2022). Quando o projeto atende cidades vizinhas, some a população delas.",
  },
  {
    opcao: "Local: Mercados Médios",
    nivel: 2,
    resumo: "Uma cidade, ou cidades vizinhas, de 250 mil a 900 mil habitantes.",
    detalhe:
      "São 100 municípios, com 21% da população (IBGE, Censo 2022). Exemplos: Ribeirão Preto, Londrina, Campina Grande, Joinville.",
  },
  {
    opcao: "Local: Mercados Grandes",
    nivel: 3,
    resumo: "Uma cidade com mais de 900 mil habitantes ou uma região metropolitana de metrópole.",
    detalhe:
      "São 16 municípios com 20% da população (IBGE, Censo 2022); 13 deles são o centro de uma das 15 metrópoles do IBGE (REGIC 2018). Florianópolis e Vitória também entram aqui, por serem metrópoles, mesmo com menos de 900 mil habitantes na cidade.",
  },
  {
    opcao: "Estadual",
    nivel: 4,
    resumo: "Vários mercados locais dentro de um mesmo estado.",
    detalhe: "Exemplo: um campeonato estadual com equipes de várias cidades, ou um circuito com etapas no interior.",
  },
  {
    opcao: "Regional",
    nivel: 5,
    resumo: "Mais de um estado, até cinco estados.",
    detalhe: "Exemplo: uma liga do Nordeste ou uma competição com etapas no Sul e em São Paulo.",
  },
  {
    opcao: "Nacional",
    nivel: 6,
    resumo: "Mais de cinco estados, de regiões diferentes do país.",
    detalhe: "Exemplo: um campeonato brasileiro ou uma seleção nacional que joga em várias regiões.",
  },
  {
    opcao: "Internacional: Restrito",
    nivel: 7,
    resumo: "De 2 a 4 países.",
    detalhe: "Exemplo: um torneio entre o Brasil e países vizinhos.",
  },
  {
    opcao: "Internacional: Regional",
    nivel: 8,
    resumo: "De 5 a 74 países.",
    detalhe: "Exemplo: um campeonato sul-americano ou pan-americano.",
  },
  {
    opcao: "Internacional: Amplo",
    nivel: 9,
    resumo: "75 países ou mais.",
    detalhe: "Exemplo: um circuito internacional com etapas em vários continentes.",
  },
  {
    opcao: "Global",
    nivel: 10,
    resumo: "Alcance mundial, em todos os continentes.",
    detalhe: "Exemplo: Jogos Olímpicos, Jogos Paralímpicos ou um campeonato mundial transmitido no mundo todo.",
  },
];

const POR_OPCAO = new Map(NIVEIS_ABRANGENCIA.map((n) => [n.opcao, n]));

export const nivelAbrangencia = (opcao: string | undefined | null): number => POR_OPCAO.get(opcao ?? "")?.nivel ?? 0;
export const definicaoAbrangencia = (opcao: string) => POR_OPCAO.get(opcao);

/** Municípios por faixa de população (IBGE, Censo 2022). Total: 5.570 municípios, 203,1 milhões de pessoas. */
export const MUNICIPIOS_POR_FAIXA = [
  { faixa: "Até 250 mil habitantes", municipios: 5454, populacao: 0.581 },
  { faixa: "De 250 mil a 900 mil", municipios: 100, populacao: 0.215 },
  { faixa: "Mais de 900 mil", municipios: 16, populacao: 0.204 },
] as const;

export const FONTES_MERCADO = [
  "IBGE. Censo Demográfico 2022: população e domicílios, primeiros resultados. Rio de Janeiro, 2023.",
  "IBGE. Regiões de Influência das Cidades 2018 (REGIC). Rio de Janeiro, 2020.",
  "Motta, D.; Da Mata, D. A importância da cidade média. Ipea, Desafios do Desenvolvimento, 2009.",
];
