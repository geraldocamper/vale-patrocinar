import { NOME_FATOR, OPCOES_V2, type Fator } from "@/motor";
import { INFO_FATOR } from "@/jornada/fatores";

/**
 * Listas do lado da empresa patrocinadora.
 * Fonte: questionário "Vale Patrocinar 2.0 Valuation Geral Macro" (02/05/2023), blocos 1.1 a 1.11 e aba Lista.
 */

/** Os 10 fatores da estratégia de patrocínio: os 7 valorados no motor e mais 3 que a empresa pode buscar. */
export type Objetivo = Fator | "lei" | "mercados" | "pd";

export const OBJETIVOS: Objetivo[] = [
  "visibilidade",
  "digital",
  "comunidade",
  "premium",
  "receitas",
  "esg",
  "endomarketing",
  "mercados",
  "pd",
  "lei",
];

export const NOME_OBJETIVO: Record<Objetivo, string> = {
  ...NOME_FATOR,
  lei: "Lei de Incentivo",
  mercados: "Novos Mercados",
  pd: "P&D",
};

export const INFO_OBJETIVO: Record<Objetivo, { titulo: string; frase: string }> = {
  ...(Object.fromEntries(
    Object.entries(INFO_FATOR).map(([f, i]) => [f, { titulo: i.titulo, frase: i.frase }]),
  ) as Record<Fator, { titulo: string; frase: string }>),
  mercados: {
    titulo: "Novos mercados",
    frase: "Usar o esporte para entrar ou crescer em um território onde a marca ainda é pouco conhecida.",
  },
  pd: {
    titulo: "Pesquisa e desenvolvimento",
    frase: "Testar produtos e tecnologias com atletas, equipes e eventos.",
  },
  lei: {
    titulo: "Lei de incentivo",
    frase: "Apoiar projetos aprovados em leis de incentivo ao esporte, com dedução de impostos.",
  },
};

/**
 * Posição de cada fator no mapa estratégico (eixos de 0 a 10).
 * Fonte: aba "Desenho Macro" do questionário de 2023, a mesma do mapa da apresentação ao Itaú (2024).
 * Quadrantes: Comunicação (baixo, esquerda), Relacionamento (alto, esquerda),
 * Reputação (baixo, direita) e Retorno econômico direto (alto, direita).
 */
export const COORDENADAS: Record<Objetivo, [number, number]> = {
  visibilidade: [2.5, 2.5],
  digital: [3, 4.8],
  mercados: [5, 6.5],
  premium: [4, 9],
  esg: [9, 2],
  endomarketing: [2, 6],
  receitas: [9, 9],
  comunidade: [6, 8],
  pd: [10, 7],
  lei: [5.2, 5.2],
};

/** Contrapartidas que a empresa pode pedir em cada fator (perguntas 1.2.1 a 1.11.9). */
export const CONTRAPARTIDAS: Record<Objetivo, string[]> = {
  endomarketing: OPCOES_V2.endomarketing ?? [],
  comunidade: [
    "CRM",
    "Distribuição de Amostras ou Brindes",
    "Experimentação de Produto/Serviço",
    "Frequência em dias de jogos",
    "Ingressos Comuns por Jogo em Casa",
    "Licenciamento",
    "Loja Oficial",
    "Museu",
    "Participação em Eventos Especiais",
    "Pré-Evento em Jogos/Competições",
    "Visita a Instalações",
  ],
  esg: [
    "Ação Social Periódica",
    "Ações Ambientais em Eventos",
    "Ações com Impacto Cultural",
    "Ações com Impacto Educacional",
    "Demonstrar Responsabilidade Corporativa",
    "Certificação Ambiental de Patrocinado",
    "Certificação de Governança do Patrocinado",
    "Instalações Sustentáveis",
    "Programas de Reciclagem",
    "Projeto de Esporte em Contraturno",
  ],
  receitas: [
    "Aumento do Consumo perante Fãs/Praticantes",
    "Aumento da Intenção de Compra",
    "Fidelização de Clientes",
    "Geração de Leads para Funil de Vendas",
    "Oportunidade de Venda de Produto/Serviço no Evento",
  ],
  lei: OPCOES_V2.leiIncentivo ?? [],
  mercados: [
    "Ampliar Competitividade em Território",
    "Dividir Atenção com Concorrente",
    "Entrada em Novo Território",
    "Oportunidade de Crescimento",
  ],
  pd: [
    "Apresentação de Novidades",
    "Criação de Laboratório",
    "Possibilidade de Testar Tecnologias",
    "Transferência de Conhecimento",
  ],
  digital: [
    "Arena Conectada",
    "Canal de Vídeos",
    "Conteúdos Exclusivos",
    "Criação de Conteúdo Proprietário",
    "Engajamento Redes Sociais",
    "Fan Token",
    "Marca no Site Oficial",
    "Publipost",
    "Vídeo Case",
  ],
  premium: [
    "Área de Hospitalidade",
    "Camarote Exclusivo em Jogos/Eventos",
    "Relações Públicas",
    "Serviços de Catering",
    "Setor Exclusivo em Jogos/Eventos",
    "Uso de Instalações para Evento Corporativo",
    "Relacionamento B2B",
  ],
  visibilidade: [
    "Marca no Uniforme de Competição",
    "Marca no Uniforme de Treino",
    "Marca no Uniforme de Passeio",
    "Marca no Backdrop de Entrevistas",
    "Pacote de Mídia Incluso",
    "Publicidade Estática no Centro de Treinamento",
    "Publicidade Estática no Local de Competição",
    "Reconhecimento de Marca",
    "Venda de Camisas Oficiais com a Marca do Patrocinador",
  ],
};

/** Limite de escolhas por fator, como no questionário (Endomarketing até 3; P&D, 1 prioritária). */
export const LIMITE_CONTRAPARTIDAS: Partial<Record<Objetivo, number>> = { endomarketing: 3, mercados: 1, pd: 1 };

/** 1.1.1: seções da CNAE 2.0 (IBGE). */
export const ATIVIDADES = [
  "Administração Pública, Defesa e Seguridade Social",
  "Agricultura, Pecuária, Produção Florestal, Pesca e Aquicultura",
  "Água, Esgoto, Atividades de Gestão de Resíduos e Descontaminação",
  "Alojamento e Alimentação",
  "Artes, Cultura, Esporte e Recreação",
  "Atividades Administrativas e Serviços Complementares",
  "Atividades Financeiras, de Seguros e Serviços Relacionados",
  "Atividades Imobiliárias",
  "Atividades Profissionais, Científicas e Técnicas",
  "Comércio; Reparação de Veículos Automotores e Motocicletas",
  "Construção",
  "Educação",
  "Eletricidade e Gás",
  "Indústrias de Transformação",
  "Indústrias Extrativas",
  "Informação e Comunicação",
  "Organismos Internacionais e Outras Instituições Extraterritoriais",
  "Outras Atividades de Serviços",
  "Saúde Humana e Serviços Sociais",
  "Serviços Domésticos",
  "Transporte, Armazenagem e Correio",
];

export const MODELOS = ["B2B (Empresa para Empresa)", "B2C (Empresa para Consumidor)", "B2B e B2C"];

/** Aba Lista, "Riscos Identificados". */
export const RISCOS = ["Assédio", "Corrupção", "Doping", "Manipulação de Resultados", "Meio Ambiente", "Reputação"];

/** O que reduzir no contrato para cada risco marcado. */
export const PROTECAO_RISCO: Record<string, string> = {
  Assédio: "Exigir código de conduta, canal de denúncias e cláusula de rescisão por assédio.",
  Corrupção:
    "Cláusula anticorrupção (Lei 12.846/2013), prestação de contas do uso da verba e checagem de integridade do patrocinado.",
  Doping:
    "Cláusula de rescisão por violação das regras antidopagem e compromisso com o programa de educação antidopagem da modalidade.",
  "Manipulação de Resultados":
    "Cláusula de integridade esportiva, vedação a apostas pelos atletas e equipe, e adesão a monitoramento de apostas.",
  "Meio Ambiente": "Exigir licenças dos eventos e um plano de resíduos, com metas e relatório ao fim da temporada.",
  Reputação: "Cláusula de conduta (moralidade) com direito de suspender a exposição da marca.",
};

/** Aba Lista, "Serviços de Valor do Patrocinado": o que a empresa espera receber além das contrapartidas. */
export const SERVICOS = [
  "Acompanhamento de Efetividade de Promoções",
  "Estrutura e Ações Estruturadas de Ativações de Patrocinadores",
  "Mensuração de ROI/ROO",
  "Pesquisa de Retorno de Mídia",
  "Relatório Final",
  "Relatório Periódico",
];

/** Quem está ao redor do patrocinado: com quem a empresa pode fazer negócios além da cota. */
export type Publico = "fas" | "praticantes" | "atletas" | "rede" | "comunidade" | "eventos";

export const PUBLICOS: Publico[] = ["fas", "praticantes", "atletas", "rede", "comunidade", "eventos"];

export const NOME_PUBLICO: Record<Publico, string> = {
  fas: "Fãs e torcedores",
  praticantes: "Praticantes e alunos",
  atletas: "Atletas e equipe técnica",
  rede: "Clubes, escolinhas e academias da rede",
  comunidade: "Comunidade do entorno e escolas",
  eventos: "Público e fornecedores dos eventos",
};

/** Públicos sugeridos pelo tipo de propriedade (pergunta 2.01.01 do detentor). */
export const PUBLICOS_DO_TIPO: Record<string, Publico[]> = {
  "Arena/Instalação Esportiva": ["fas", "praticantes", "eventos", "comunidade"],
  Atleta: ["fas", "atletas"],
  "Clube/Associação/Equipe": ["fas", "praticantes", "atletas", "comunidade"],
  "Competição/Evento": ["fas", "atletas", "eventos"],
  Confederação: ["atletas", "rede", "praticantes", "eventos"],
  Federação: ["atletas", "rede", "praticantes", "eventos"],
  "Liga Municipal/Regional": ["rede", "atletas", "praticantes", "eventos"],
  "Liga Profissional": ["fas", "atletas", "rede", "eventos"],
  ONG: ["praticantes", "comunidade"],
  Seleção: ["fas", "atletas"],
};

/** O que a empresa tem para oferecer ao ecossistema do patrocinado (base dos investimentos cruzados). */
export type Ativo =
  | "credito"
  | "pagamentos"
  | "seguros"
  | "saude"
  | "educacao"
  | "tecnologia"
  | "consumo"
  | "material"
  | "construcao"
  | "energia"
  | "mobilidade"
  | "varejo"
  | "midia"
  | "turismo"
  | "gestao";

export const ATIVOS: Ativo[] = [
  "credito",
  "pagamentos",
  "seguros",
  "saude",
  "educacao",
  "tecnologia",
  "consumo",
  "material",
  "construcao",
  "energia",
  "mobilidade",
  "varejo",
  "midia",
  "turismo",
  "gestao",
];

export const NOME_ATIVO: Record<Ativo, string> = {
  credito: "Crédito e financiamento",
  pagamentos: "Conta, cartão e meios de pagamento",
  seguros: "Seguros e previdência",
  saude: "Saúde e bem-estar",
  educacao: "Educação e capacitação",
  tecnologia: "Tecnologia, dados e conectividade",
  consumo: "Alimentos, bebidas e bens de consumo",
  material: "Material esportivo e vestuário",
  construcao: "Construção, reforma e infraestrutura",
  energia: "Energia e soluções ambientais",
  mobilidade: "Transporte, logística e mobilidade",
  varejo: "Lojas e pontos de venda",
  midia: "Mídia, conteúdo e comunicação",
  turismo: "Viagens, hospedagem e alimentação",
  gestao: "Consultoria e serviços de gestão",
};

/** Ativos sugeridos pela atividade da empresa (seção CNAE). A empresa confirma ou muda. */
export const ATIVOS_DA_ATIVIDADE: Record<string, Ativo[]> = {
  "Administração Pública, Defesa e Seguridade Social": ["educacao", "construcao"],
  "Agricultura, Pecuária, Produção Florestal, Pesca e Aquicultura": ["consumo", "energia"],
  "Água, Esgoto, Atividades de Gestão de Resíduos e Descontaminação": ["energia", "construcao"],
  "Alojamento e Alimentação": ["turismo", "consumo"],
  "Artes, Cultura, Esporte e Recreação": ["midia", "material"],
  "Atividades Administrativas e Serviços Complementares": ["gestao"],
  "Atividades Financeiras, de Seguros e Serviços Relacionados": ["credito", "pagamentos", "seguros", "educacao"],
  "Atividades Imobiliárias": ["construcao"],
  "Atividades Profissionais, Científicas e Técnicas": ["gestao", "educacao"],
  "Comércio; Reparação de Veículos Automotores e Motocicletas": ["varejo", "consumo"],
  Construção: ["construcao"],
  Educação: ["educacao"],
  "Eletricidade e Gás": ["energia"],
  "Indústrias de Transformação": ["consumo", "material"],
  "Indústrias Extrativas": ["energia", "construcao"],
  "Informação e Comunicação": ["tecnologia", "midia"],
  "Outras Atividades de Serviços": ["gestao"],
  "Saúde Humana e Serviços Sociais": ["saude", "educacao"],
  "Transporte, Armazenagem e Correio": ["mobilidade"],
};
