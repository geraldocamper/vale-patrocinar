import type { Ativo, Objetivo, Publico } from "./listas";

/**
 * Investimentos cruzados: o patrocínio abre um canal para a empresa oferecer o que já faz
 * ao ecossistema do patrocinado (fãs, atletas, clubes da rede, comunidade), além da cota.
 *
 * Modelo: penúltimo slide da apresentação ao Itaú (Vale Patrocinar, 2024), "Empreendedor Feito de Futuro":
 * incentivos ao ecossistema (linha de crédito, conta especial, modernização de espaços, capacitação em gestão)
 * e inserção da marca (local de treino e eventos, websérie com histórias).
 * Base conceitual: valor compartilhado (Porter e Kramer, 2011, Harvard Business Review).
 */

export type TipoCruzado = "Incentivo ao ecossistema" | "Negócio direto" | "Inserção da marca";

/**
 * Porte do mercado onde a empresa atua (pela régua de abrangência):
 * local = níveis 1 a 3 (até uma metrópole); regional = 4 e 5 (um ou mais estados); nacional = 6 em diante.
 */
export type Porte = "local" | "regional" | "nacional";
export const PORTES: Porte[] = ["local", "regional", "nacional"];
export const NOME_PORTE: Record<Porte, string> = {
  local: "local",
  regional: "estadual ou regional",
  nacional: "nacional ou internacional",
};

export interface IdeiaCruzada {
  id: string;
  ativo: Ativo;
  publico: Publico;
  titulo: string;
  tipo: TipoCruzado;
  /** Fatores da estratégia que a ideia ajuda a cumprir. */
  objetivos: Objetivo[];
  /** Como medir. */
  indicador: string;
  /** Portes de empresa para os quais a ideia é viável. */
  portes: Porte[];
}

const I = (
  id: string,
  ativo: Ativo,
  publico: Publico,
  tipo: TipoCruzado,
  titulo: string,
  objetivos: Objetivo[],
  indicador: string,
): Omit<IdeiaCruzada, "portes"> => ({ id, ativo, publico, tipo, titulo, objetivos, indicador });

const INC: TipoCruzado = "Incentivo ao ecossistema";
const NEG: TipoCruzado = "Negócio direto";
const INS: TipoCruzado = "Inserção da marca";

const BASE: Omit<IdeiaCruzada, "portes">[] = [
  // Crédito e financiamento
  I(
    "credito-rede",
    "credito",
    "rede",
    INC,
    "Linha de crédito para clubes, escolinhas e academias modernizarem espaços e equipamentos",
    ["receitas", "mercados", "esg"],
    "Volume de crédito concedido e inadimplência",
  ),
  I(
    "credito-fas",
    "credito",
    "fas",
    NEG,
    "Financiamento em condição especial para torcedores (sócio-torcedor, ingressos de temporada)",
    ["receitas", "comunidade"],
    "Contratos fechados com torcedores",
  ),
  I(
    "credito-eventos",
    "credito",
    "eventos",
    NEG,
    "Capital de giro para fornecedores e organizadores dos eventos",
    ["receitas", "premium"],
    "Novos clientes empresariais",
  ),
  I(
    "credito-atletas",
    "credito",
    "atletas",
    INC,
    "Crédito e orientação financeira para atletas em formação",
    ["esg", "receitas"],
    "Atletas atendidos",
  ),
  // Conta, cartão e pagamentos
  I(
    "pag-rede",
    "pagamentos",
    "rede",
    NEG,
    "Conta especial e meios de pagamento para clubes e academias (mensalidades, inscrições, bilheteria)",
    ["receitas", "mercados"],
    "Contas abertas e volume transacionado",
  ),
  I(
    "pag-fas",
    "pagamentos",
    "fas",
    NEG,
    "Cartão ou conta com a marca do patrocinado e benefícios no dia de jogo",
    ["receitas", "comunidade", "digital"],
    "Cartões emitidos e uso em dias de jogo",
  ),
  I(
    "pag-eventos",
    "pagamentos",
    "eventos",
    INS,
    "Pagamento sem dinheiro no local do evento, operado pela marca",
    ["receitas", "comunidade", "pd"],
    "Transações no evento",
  ),
  I(
    "pag-atletas",
    "pagamentos",
    "atletas",
    INC,
    "Conta digital e educação financeira para atletas",
    ["esg", "endomarketing"],
    "Atletas com conta e participação nas aulas",
  ),
  // Seguros
  I(
    "seg-atletas",
    "seguros",
    "atletas",
    NEG,
    "Seguro de atletas e da equipe técnica",
    ["receitas", "esg"],
    "Apólices emitidas",
  ),
  I(
    "seg-praticantes",
    "seguros",
    "praticantes",
    NEG,
    "Seguro para alunos de escolinhas e participantes de eventos",
    ["receitas", "comunidade"],
    "Vidas seguradas",
  ),
  I(
    "seg-rede",
    "seguros",
    "rede",
    NEG,
    "Seguro patrimonial e de responsabilidade civil para clubes da rede",
    ["receitas", "mercados"],
    "Clubes segurados",
  ),
  // Saúde
  I(
    "saude-atletas",
    "saude",
    "atletas",
    INS,
    "Atendimento de saúde e fisioterapia da equipe, com a marca como provedora oficial",
    ["visibilidade", "pd", "receitas"],
    "Atendimentos e conteúdo gerado",
  ),
  I(
    "saude-praticantes",
    "saude",
    "praticantes",
    INC,
    "Avaliação física e programas de saúde para alunos e praticantes",
    ["esg", "comunidade", "receitas"],
    "Pessoas avaliadas",
  ),
  I(
    "saude-comunidade",
    "saude",
    "comunidade",
    INC,
    "Ações de saúde para a comunidade nos dias de evento",
    ["esg", "comunidade"],
    "Atendimentos realizados",
  ),
  // Educação e capacitação
  I(
    "edu-rede",
    "educacao",
    "rede",
    INC,
    "Capacitação em gestão para dirigentes de clubes e escolinhas (finanças, governança, marketing)",
    ["esg", "mercados", "endomarketing"],
    "Dirigentes formados",
  ),
  I(
    "edu-atletas",
    "educacao",
    "atletas",
    INC,
    "Bolsas de estudo e preparação para a carreira depois do esporte",
    ["esg", "endomarketing"],
    "Bolsas concedidas",
  ),
  I(
    "edu-comunidade",
    "educacao",
    "comunidade",
    INC,
    "Projeto educacional com esporte no contraturno escolar",
    ["esg", "comunidade", "lei"],
    "Crianças atendidas e frequência escolar",
  ),
  // Tecnologia
  I(
    "tec-eventos",
    "tecnologia",
    "eventos",
    INS,
    "Conectividade e aplicativo oficial no local de jogo (arena conectada)",
    ["digital", "pd", "comunidade"],
    "Usuários conectados e downloads",
  ),
  I(
    "tec-atletas",
    "tecnologia",
    "atletas",
    INS,
    "Teste de tecnologias de desempenho com a equipe (laboratório vivo)",
    ["pd", "visibilidade"],
    "Testes realizados e produtos lançados",
  ),
  I(
    "tec-rede",
    "tecnologia",
    "rede",
    NEG,
    "Sistema de gestão para os clubes da rede, em condição especial",
    ["mercados", "receitas"],
    "Clubes usuários",
  ),
  I(
    "tec-fas",
    "tecnologia",
    "fas",
    INS,
    "Plataforma de conteúdo exclusivo para fãs, com dados próprios da marca",
    ["digital", "comunidade", "receitas"],
    "Cadastros e engajamento",
  ),
  // Bens de consumo
  I(
    "cons-fas",
    "consumo",
    "fas",
    NEG,
    "Venda e experimentação de produtos no local dos jogos",
    ["receitas", "comunidade"],
    "Vendas e amostras distribuídas",
  ),
  I(
    "cons-praticantes",
    "consumo",
    "praticantes",
    INS,
    "Kit de produtos para alunos e participantes de eventos",
    ["comunidade", "visibilidade"],
    "Kits entregues",
  ),
  I(
    "cons-comunidade",
    "consumo",
    "comunidade",
    INC,
    "Doação de produtos nas ações sociais do patrocinado",
    ["esg"],
    "Pessoas atendidas",
  ),
  // Material esportivo
  I(
    "mat-atletas",
    "material",
    "atletas",
    INS,
    "Fornecimento de material e uniformes, com a marca no uniforme",
    ["visibilidade", "pd"],
    "Exposição da marca no uniforme",
  ),
  I(
    "mat-rede",
    "material",
    "rede",
    NEG,
    "Equipar clubes e escolinhas da rede, com condição especial de compra",
    ["receitas", "mercados", "comunidade"],
    "Pedidos da rede",
  ),
  I(
    "mat-fas",
    "material",
    "fas",
    NEG,
    "Linha licenciada de produtos do patrocinado",
    ["receitas", "comunidade"],
    "Unidades vendidas",
  ),
  // Construção
  I(
    "cons-rede",
    "construcao",
    "rede",
    INC,
    "Reforma ou construção de espaços esportivos, com a assinatura da marca",
    ["esg", "visibilidade", "comunidade"],
    "Espaços entregues e usuários",
  ),
  I(
    "cons-comunidade2",
    "construcao",
    "comunidade",
    INC,
    "Quadras comunitárias no entorno dos projetos",
    ["esg", "comunidade", "lei"],
    "Quadras entregues e uso",
  ),
  // Energia
  I(
    "ener-eventos",
    "energia",
    "eventos",
    INS,
    "Energia limpa e redução de resíduos no local de jogo, com selo da marca",
    ["esg", "pd"],
    "Energia renovável usada e resíduos reciclados",
  ),
  I(
    "ener-rede",
    "energia",
    "rede",
    NEG,
    "Energia solar para clubes da rede, com financiamento",
    ["esg", "receitas", "mercados"],
    "Clubes atendidos e economia gerada",
  ),
  // Mobilidade
  I(
    "mob-atletas",
    "mobilidade",
    "atletas",
    INS,
    "Transporte oficial da equipe",
    ["visibilidade", "receitas"],
    "Exposição da marca nos deslocamentos",
  ),
  I(
    "mob-fas",
    "mobilidade",
    "fas",
    NEG,
    "Mobilidade para o público em dias de jogo",
    ["comunidade", "receitas"],
    "Viagens realizadas",
  ),
  I(
    "mob-rede",
    "mobilidade",
    "rede",
    NEG,
    "Logística de material para as competições da rede",
    ["mercados", "receitas"],
    "Entregas realizadas",
  ),
  // Varejo
  I(
    "var-fas",
    "varejo",
    "fas",
    NEG,
    "Produtos oficiais do patrocinado vendidos nas lojas da marca",
    ["receitas", "comunidade", "mercados"],
    "Vendas e fluxo nas lojas",
  ),
  I("var-eventos", "varejo", "eventos", NEG, "Loja da marca no local do evento", ["receitas"], "Vendas no evento"),
  // Mídia e conteúdo
  I(
    "mid-fas",
    "midia",
    "fas",
    INS,
    "Websérie com histórias do patrocinado nos canais da marca",
    ["digital", "visibilidade"],
    "Visualizações e engajamento",
  ),
  I(
    "mid-rede",
    "midia",
    "rede",
    INS,
    "Série de histórias de clubes e escolinhas da rede",
    ["digital", "esg", "mercados"],
    "Visualizações e menções",
  ),
  I(
    "mid-atletas",
    "midia",
    "atletas",
    INS,
    "Atletas como criadores de conteúdo da marca",
    ["digital", "visibilidade"],
    "Alcance e engajamento",
  ),
  // Viagens, hospedagem e alimentação
  I(
    "tur-eventos",
    "turismo",
    "eventos",
    NEG,
    "Hospedagem e alimentação oficiais das delegações",
    ["receitas", "visibilidade"],
    "Diárias e refeições vendidas",
  ),
  I(
    "tur-fas",
    "turismo",
    "fas",
    NEG,
    "Pacotes de viagem para torcedores em jogos fora de casa",
    ["receitas", "premium"],
    "Pacotes vendidos",
  ),
  // Gestão
  I(
    "ges-rede",
    "gestao",
    "rede",
    INC,
    "Consultoria de gestão e governança para clubes da rede",
    ["esg", "mercados"],
    "Clubes com plano de gestão",
  ),
  I(
    "ges-atletas",
    "gestao",
    "atletas",
    INC,
    "Assessoria jurídica e contábil para atletas",
    ["esg", "endomarketing"],
    "Atletas atendidos",
  ),
  // Ideias de mercado local
  I(
    "var-desconto",
    "varejo",
    "fas",
    NEG,
    "Desconto nas lojas da marca para sócios, alunos e torcedores cadastrados",
    ["receitas", "comunidade"],
    "Vendas com o desconto e cadastros novos",
  ),
  I(
    "var-ingressos",
    "varejo",
    "eventos",
    NEG,
    "Venda de ingressos e inscrições nas lojas da marca, levando o público ao ponto de venda",
    ["receitas", "comunidade", "mercados"],
    "Fluxo nas lojas e ingressos vendidos",
  ),
  I(
    "credito-entorno",
    "credito",
    "comunidade",
    INC,
    "Microcrédito para comerciantes do entorno do local de jogos e treinos",
    ["esg", "receitas", "mercados"],
    "Comerciantes atendidos e volume concedido",
  ),
  I(
    "mid-local",
    "midia",
    "fas",
    INS,
    "Programa na rádio, TV ou portal local com a agenda e os bastidores do patrocinado",
    ["visibilidade", "digital", "comunidade"],
    "Audiência do programa",
  ),
  // Ideia que pede escala
  I(
    "ges-selo",
    "gestao",
    "rede",
    INC,
    "Selo da marca para clubes da rede que cumprirem metas de gestão, com prêmio aos melhores",
    ["esg", "mercados", "visibilidade"],
    "Clubes certificados",
  ),
];

/**
 * Ideias que pedem escala (emissão de cartão, produção licenciada, distribuição para uma rede de clubes,
 * tecnologia própria): só fazem sentido para empresas que atuam além do mercado local.
 */
const PEDEM_ESCALA = new Set([
  "pag-fas",
  "mat-fas",
  "mat-rede",
  "mob-rede",
  "tec-eventos",
  "tec-fas",
  "tec-atletas",
  "tec-rede",
  "mid-rede",
  "ges-selo",
]);
/** Ideias de alcance local: para empresas nacionais, a mídia própria já cobre esse papel. */
const SO_LOCAIS = new Set(["mid-local"]);

export const IDEIAS: IdeiaCruzada[] = BASE.map((i) => ({
  ...i,
  portes: PEDEM_ESCALA.has(i.id) ? ["regional", "nacional"] : SO_LOCAIS.has(i.id) ? ["local", "regional"] : [...PORTES],
}));
