import type { IdIlustracao } from "@/components/Ilustracao";
import { NIVEIS_ABRANGENCIA } from "@/lib/mercados";

/**
 * Perguntas reescritas em linguagem simples (ISO 24495-1) para o detentor leigo.
 * O código e a regra de cálculo continuam os da metodologia; muda só como se pergunta.
 */
export interface Texto {
  pergunta: string;
  ajuda?: string;
  /** Como descobrir o número. */
  dica?: string;
  /** Unidade mostrada ao lado do campo. */
  sufixo?: string;
  /** Nome curto para relatórios e para o plano. */
  rotulo?: string;
  ilustracao?: IdIlustracao;
  /** Rótulos das opções 1 a 4 em perguntas de escala. */
  escala?: [string, string, string, string];
  /** Explicação curta de cada opção, mostrada no cartão. */
  descricoes?: Record<string, string>;
}

const TEMPORADA = "Considere a última temporada (os últimos 12 meses).";

export const TEXTOS: Record<string, Texto> = {
  // Quem é você
  "2.01.01": {
    pergunta: "Como a sua entidade se define?",
    ajuda: "Escolha a opção que melhor descreve quem vai receber o patrocínio.",
  },
  "2.01.09": {
    pergunta: "Qual modalidade o patrocínio vai apoiar?",
    ajuda: "Comece a digitar e escolha na lista. Se forem várias, escolha a principal.",
  },
  "2.01.10": {
    pergunta: "Descreva a sua entidade em uma frase",
    ajuda: "Até 280 caracteres. É a primeira coisa que a marca vai ler.",
    dica: 'Exemplos: "Somos o clube com a maior torcida do estado"; "Formamos 300 crianças por ano no tênis de mesa".',
  },
  "2.01.11": {
    pergunta: "Há quantos anos a atividade existe sem interrupção?",
    ajuda: "Conte as temporadas seguidas da atividade que busca patrocínio.",
    sufixo: "anos",
  },
  "2.01.12": {
    pergunta: "Até onde o seu projeto chega em uma temporada?",
    ajuda:
      "Escolha o tamanho do mercado que vocês atingem: da cidade ao mundo. Conta onde o público está, não onde fica a sede.",
    descricoes: Object.fromEntries(NIVEIS_ABRANGENCIA.map((n) => [n.opcao, n.resumo])),
  },
  "2.01.13": {
    pergunta: "Em que território a sua entidade é referência?",
    ajuda: 'Onde vocês lideram ou estão entre os melhores. Se em nenhum, escolha "Nenhuma".',
  },
  "2.01.14": {
    pergunta: "Por que vocês são referência nesse território?",
    ajuda: 'Uma frase. Exemplo: "Somos a equipe mais vencedora da cidade".',
  },
  "2.01.15": {
    pergunta: "Quantas pessoas trabalham na sua entidade?",
    ajuda: "Conte contratados e terceirizados que trabalham com regularidade.",
    sufixo: "pessoas",
  },

  // Inovação (P&D)
  "2.01.16": {
    pergunta: "Vocês podem testar e apresentar novidades dos patrocinadores?",
    ajuda: "Por exemplo, um produto novo usado em treinos ou competições.",
  },
  "2.01.17": { pergunta: "Vocês abrem as instalações para a marca montar um laboratório de testes?" },
  "2.01.18": { pergunta: "Atletas ou equipe podem testar tecnologias das marcas?" },
  "2.01.19": {
    pergunta:
      "Vocês têm equipe técnica (fisiologia, nutrição, análise de desempenho) para trocar experiências com as marcas?",
  },

  // Lei de incentivo
  "2.01.27": {
    pergunta: "O seu projeto está aprovado em alguma lei de incentivo ao esporte?",
    ajuda:
      "Com projeto aprovado, a empresa patrocina com parte do imposto que pagaria de qualquer forma. Isso torna a cota mais atraente e aumenta o valor do plano.",
  },
  "2.01.28": { pergunta: "Em quais leis o projeto está aprovado?", ajuda: "Marque todas que se aplicam." },
  "2.01.29": {
    pergunta: "Quanto vocês pretendem captar pela lei de incentivo?",
    ajuda: "Valor total aprovado para captação.",
    sufixo: "R$",
    rotulo: "Captação por lei de incentivo",
  },

  // Endomarketing
  "2.02.04": {
    pergunta: "Quantas pessoas vocês conseguem receber em uma ação exclusiva para a marca?",
    ajuda: "Uma ação de até 3 horas para funcionários, fornecedores ou acionistas da empresa.",
    sufixo: "pessoas",
    rotulo: "Pessoas por ação exclusiva",
  },
  "2.02.05": {
    pergunta: "Quantas dessas ações vocês conseguem fazer por ano?",
    sufixo: "ações por ano",
    rotulo: "Ações exclusivas por ano",
  },

  // Envolver a comunidade
  "2.03.01": {
    pergunta: "Vocês têm programa de sócio-torcedor, associados ou membros?",
    ajuda: "Qualquer forma de filiação com cadastro das pessoas.",
  },
  "2.03.02": {
    pergunta: "Quantos sócios ou membros ativos vocês têm hoje?",
    sufixo: "pessoas",
    rotulo: "Sócios e membros ativos",
  },
  "2.03.03": {
    pergunta: "Há espaço com bom fluxo de público para distribuir amostras ou brindes das marcas?",
    ajuda: "Por exemplo, a entrada do ginásio ou o caminho até a arquibancada.",
    ilustracao: "amostras",
  },
  "2.03.04": {
    pergunta: "Quantas pessoas foram aos seus jogos ou eventos?",
    ajuda: `Some o público de todos os jogos ou eventos que vocês organizam ou mandam. Exemplo: 10 jogos com 800 pessoas = 8.000. ${TEMPORADA}`,
    dica: "Use a venda de ingressos, o borderô ou a contagem na entrada.",
    sufixo: "pessoas",
    rotulo: "Público em jogos e eventos",
    ilustracao: "publico",
  },
  "2.03.05": {
    pergunta: "Quantos ingressos comuns por jogo vocês podem dar aos patrocinadores?",
    sufixo: "ingressos por jogo",
    rotulo: "Ingressos para patrocinadores",
  },
  "2.03.06": {
    pergunta: "Em quantos jogos ou eventos por temporada vocês controlam os ingressos ou a relação com o público?",
    sufixo: "jogos ou eventos",
    rotulo: "Jogos e eventos com relacionamento",
  },
  "2.03.08": {
    pergunta: "Quantas pessoas visitaram o museu da entidade?",
    ajuda: `Se não houver museu, deixe 0. ${TEMPORADA}`,
    sufixo: "pessoas",
    rotulo: "Visitantes do museu",
  },
  "2.03.09": {
    pergunta: "Quantos eventos especiais para fãs ou praticantes vocês fizeram?",
    ajuda: `Eventos fora da competição: festas, clínicas, encontros com atletas. ${TEMPORADA}`,
    sufixo: "eventos",
    rotulo: "Eventos especiais",
  },
  "2.03.10": {
    pergunta: "Quantas pessoas foram a esses eventos especiais, somadas?",
    sufixo: "pessoas",
    rotulo: "Público dos eventos especiais",
  },
  "2.03.11": {
    pergunta: "Vocês fazem visitas guiadas às instalações esportivas?",
    ajuda: "Visitas periódicas, como ação promocional.",
  },
  "2.03.12": {
    pergunta: "Quantas pessoas fizeram essas visitas?",
    ajuda: TEMPORADA,
    sufixo: "pessoas",
    rotulo: "Visitantes das instalações",
  },
  "2.03.13": { pergunta: "O local dos jogos tem telão que pode mostrar os patrocinadores?", ilustracao: "telao" },
  "2.03.14": { pergunta: "O local dos jogos tem som que pode anunciar os patrocinadores?", ilustracao: "som" },
  "2.03.15": { pergunta: "O local tem wi-fi livre para o público?" },

  // ESG
  "2.04.01": {
    pergunta: "Quantas crianças e adolescentes (até 17 anos) participam das suas atividades no contraturno escolar?",
    ajuda:
      "Use a média mensal de participantes. O plano também conta as famílias deles (2,79 pessoas por domicílio, Censo 2022).",
    sufixo: "crianças e adolescentes",
    rotulo: "Crianças e adolescentes no contraturno",
  },
  "2.04.10": {
    pergunta: "Quantos núcleos gratuitos de contraturno escolar vocês mantêm ou apoiam?",
    ajuda: "Núcleos com oferta gratuita para pessoas em situação de vulnerabilidade social.",
    sufixo: "núcleos",
    rotulo: "Núcleos gratuitos",
  },
  "2.04.02": {
    pergunta: "Quantas pessoas as suas ações sociais atenderam?",
    ajuda: `Campanhas, doações, mutirões de apoio à comunidade. ${TEMPORADA}`,
    sufixo: "pessoas",
    rotulo: "Pessoas em ações sociais",
  },
  "2.04.03": {
    pergunta: "Quantas pessoas participaram das suas ações ambientais?",
    ajuda: `Plantio, coleta, redução de impacto ambiental. ${TEMPORADA}`,
    sufixo: "pessoas",
    rotulo: "Pessoas em ações ambientais",
  },
  "2.04.04": {
    pergunta: "Quantas pessoas participaram das suas ações culturais?",
    ajuda: TEMPORADA,
    sufixo: "pessoas",
    rotulo: "Pessoas em ações culturais",
  },
  "2.04.05": {
    pergunta: "Quantas pessoas participaram das suas ações educacionais?",
    ajuda: `Visitas a escolas, palestras, doação de material. ${TEMPORADA}`,
    sufixo: "pessoas",
    rotulo: "Pessoas em ações educacionais",
  },
  "2.04.06": { pergunta: "A entidade recebeu certificação ou prêmio por práticas ambientais na última temporada?" },
  "2.04.07": {
    pergunta: "A entidade recebeu certificação ou prêmio por boas práticas de governança na última temporada?",
  },
  "2.04.08": {
    pergunta: "Quão sustentáveis são as suas instalações?",
    escala: ["Nenhuma solução", "Algumas soluções básicas", "Várias soluções", "As soluções mais modernas"],
  },
  "2.04.09": {
    pergunta: "Como é o programa de reciclagem da entidade?",
    escala: ["Não existe", "Básico", "Bem estruturado", "Referência, com as soluções mais modernas"],
  },

  // Novas receitas
  "2.05.01": {
    pergunta: "Quanto vocês faturaram com a venda de produtos oficiais licenciados?",
    ajuda: TEMPORADA,
    sufixo: "R$",
    rotulo: "Venda de licenciados",
  },
  "2.05.02": { pergunta: "Vocês fazem pesquisa, ao menos uma vez por ano, sobre o que os seus fãs consomem?" },
  "2.05.03": {
    pergunta: "Vocês fazem pesquisa, ao menos uma vez por ano, sobre as marcas que os fãs pretendem comprar?",
  },
  "2.05.04": { pergunta: "Vocês fazem campanhas para que os fãs prefiram as marcas patrocinadoras?" },
  "2.05.05": {
    pergunta: "Vocês têm plataforma digital para gerar e acompanhar contatos de fãs (leads) para os patrocinadores?",
  },
  "2.05.06": {
    pergunta: "Vocês podem oferecer espaço de venda (loja, quiosque) ou exclusividade de venda às marcas?",
    ilustracao: "estande",
  },
  "2.05.07": {
    pergunta:
      "Desse público, quantas pessoas estiveram em jogos ou eventos onde a marca pode vender ou fazer ativação?",
    ajuda: "Não pode passar do público total informado antes.",
    sufixo: "pessoas",
    rotulo: "Público com venda ou ativação",
  },
  "2.05.08": {
    pergunta: "Em quantos jogos ou eventos por temporada a marca pode vender direto ao público?",
    sufixo: "jogos ou eventos",
    rotulo: "Eventos com venda direta",
  },
  "2.05.09": {
    pergunta: "Que tipos de produto podem ser vendidos, ou ter exclusividade, nos seus eventos?",
    ajuda: "Marque todos que se aplicam.",
  },

  // Presença digital
  "2.06.01": { pergunta: "Inscritos no canal", sufixo: "inscritos", rotulo: "Inscritos no YouTube" },
  "2.06.02": { pergunta: "Vídeos publicados na última temporada", sufixo: "vídeos" },
  "2.06.03": {
    pergunta: "Visualizações na última temporada",
    sufixo: "visualizações",
    rotulo: "Visualizações no YouTube",
  },
  "2.06.04": { pergunta: "Inscritos no canal", sufixo: "inscritos", rotulo: "Inscritos na Twitch" },
  "2.06.05": { pergunta: "Vídeos publicados na última temporada", sufixo: "vídeos" },
  "2.06.06": {
    pergunta: "Visualizações na última temporada",
    sufixo: "visualizações",
    rotulo: "Visualizações na Twitch",
  },
  "2.06.07": { pergunta: "Inscritos no canal", sufixo: "inscritos", rotulo: "Inscritos em outra plataforma" },
  "2.06.08": { pergunta: "Vídeos publicados na última temporada", sufixo: "vídeos" },
  "2.06.09": {
    pergunta: "Visualizações na última temporada",
    sufixo: "visualizações",
    rotulo: "Visualizações em outra plataforma",
  },
  "2.06.10": {
    pergunta: "Vocês têm equipe dedicada a produzir conteúdo (fotos, vídeos, textos)?",
    ajuda: "Própria ou terceirizada.",
  },
  "2.06.11": { pergunta: "Quantas pessoas se dedicam só a isso?" },
  "2.06.12": {
    pergunta: "Quantos visitantes o site oficial teve na última temporada?",
    dica: 'No Google Analytics, veja "Usuários" nos últimos 12 meses.',
    sufixo: "visitantes",
    rotulo: "Visitantes do site",
  },
  "2.06.13": { pergunta: "Seguidores", sufixo: "seguidores", rotulo: "Seguidores no X" },
  "2.06.14": { pergunta: "Posts na última temporada", sufixo: "posts" },
  "2.06.15": {
    pergunta: "Curtidas + comentários na última temporada, somados",
    sufixo: "interações",
    rotulo: "Interações no X",
  },
  "2.06.17": { pergunta: "Seguidores", sufixo: "seguidores", rotulo: "Seguidores no Instagram" },
  "2.06.18": { pergunta: "Posts na última temporada", sufixo: "posts" },
  "2.06.19": {
    pergunta: "Curtidas + comentários na última temporada, somados",
    sufixo: "interações",
    rotulo: "Interações no Instagram",
  },
  "2.06.21": { pergunta: "Seguidores", sufixo: "seguidores", rotulo: "Seguidores no TikTok" },
  "2.06.22": { pergunta: "Posts na última temporada", sufixo: "posts" },
  "2.06.23": {
    pergunta: "Curtidas + comentários na última temporada, somados",
    sufixo: "interações",
    rotulo: "Interações no TikTok",
  },
  "2.06.25": { pergunta: "Seguidores", sufixo: "seguidores", rotulo: "Seguidores no Facebook" },
  "2.06.26": { pergunta: "Posts na última temporada", sufixo: "posts" },
  "2.06.27": {
    pergunta: "Curtidas + comentários na última temporada, somados",
    sufixo: "interações",
    rotulo: "Interações no Facebook",
  },
  "2.06.30": { pergunta: "Vocês atendem o público pelo WhatsApp, com equipe dedicada?" },
  "2.06.31": {
    pergunta: "Vocês já publicaram publipost de patrocinadores nas redes da entidade?",
    ajuda: "Publipost é um post em que a marca aparece como parceira paga.",
    ilustracao: "redes",
  },
  "2.06.32": {
    pergunta: "Vocês já publicaram vídeo-case de patrocinadores?",
    ajuda: "Vídeo que conta a história da parceria com a marca.",
  },

  // Relacionamento premium
  "2.07.01": {
    pergunta: "O local dos seus jogos ou eventos tem área de hospitalidade?",
    ajuda: "Lounge ou espaço exclusivo para receber convidados.",
    ilustracao: "hospitalidade",
  },
  "2.07.02": {
    pergunta: "Quantas pessoas cabem na área de hospitalidade?",
    sufixo: "pessoas",
    rotulo: "Lugares na hospitalidade",
  },
  "2.07.03": {
    pergunta: "Há camarotes para convidados dos patrocinadores?",
    ajuda: "Com visão privilegiada do jogo ou evento.",
    ilustracao: "camarote",
  },
  "2.07.04": {
    pergunta: "Quantos camarotes podem ficar com os patrocinadores?",
    sufixo: "camarotes",
    rotulo: "Camarotes",
  },
  "2.07.05": {
    pergunta: "Quantas pessoas cabem nesses camarotes, somados?",
    sufixo: "pessoas",
    rotulo: "Lugares em camarotes",
  },
  "2.07.06": {
    pergunta: "Quantas pessoas cuidam de relações públicas na entidade?",
    ajuda: "Próprias ou terceirizadas.",
    sufixo: "pessoas",
  },
  "2.07.07": {
    pergunta: "O local tem estrutura para servir comida e bebida (catering) nessas áreas?",
    ilustracao: "catering",
  },
  "2.07.08": {
    pergunta: "Há assentos ou setor exclusivo para convidados dos patrocinadores?",
    ilustracao: "espaco-exclusivo",
  },
  "2.07.09": {
    pergunta: "As instalações podem receber eventos corporativos das marcas?",
    ilustracao: "evento-corporativo",
  },
  "2.07.10": {
    pergunta: "Quantas diárias por ano vocês podem ceder para esses eventos?",
    sufixo: "diárias",
    rotulo: "Diárias para eventos das marcas",
  },
  "2.07.11": {
    pergunta: "Quantas pessoas cabem nesses eventos?",
    sufixo: "pessoas",
    rotulo: "Lugares em eventos das marcas",
  },

  // Visibilidade
  "2.08.01": {
    pergunta: "Algum jogo ou evento de vocês passou ao vivo em TV aberta?",
    ajuda: TEMPORADA,
    ilustracao: "tv",
  },
  "2.08.02": { pergunta: "Em qual canal?" },
  "2.08.03": { pergunta: "Quantas transmissões?", sufixo: "transmissões", rotulo: "Transmissões em TV aberta" },
  "2.08.04": { pergunta: "Quantas horas de transmissão, somadas?", sufixo: "horas" },
  "2.08.05": { pergunta: "Para onde foi transmitido?" },
  "2.08.06": {
    pergunta: "Audiência total (telespectadores), somando todas as transmissões",
    dica: "Peça ao canal o relatório de audiência, ou multiplique a audiência média por jogo pelo número de jogos.",
    sufixo: "pessoas",
    rotulo: "Audiência em TV aberta",
  },
  "2.08.07": {
    pergunta: "Algum jogo ou evento de vocês passou ao vivo em TV fechada?",
    ajuda: TEMPORADA,
    ilustracao: "tv",
  },
  "2.08.08": { pergunta: "Em qual canal?" },
  "2.08.09": { pergunta: "Quantas transmissões?", sufixo: "transmissões", rotulo: "Transmissões em TV fechada" },
  "2.08.10": { pergunta: "Quantas horas de transmissão, somadas?", sufixo: "horas" },
  "2.08.11": {
    pergunta: "Audiência total (telespectadores), somando todas as transmissões",
    sufixo: "pessoas",
    rotulo: "Audiência em TV fechada",
  },
  "2.08.12": {
    pergunta: "Algum jogo ou evento de vocês passou ao vivo em streaming?",
    ajuda: `Plataformas como CazéTV, GE TV, YouTube de terceiros. ${TEMPORADA}`,
  },
  "2.08.13": { pergunta: "Em qual plataforma?" },
  "2.08.14": { pergunta: "Quantas transmissões?", sufixo: "transmissões", rotulo: "Transmissões em streaming" },
  "2.08.15": { pergunta: "Quantas horas de transmissão, somadas?", sufixo: "horas" },
  "2.08.16": {
    pergunta: "Audiência total (espectadores), somando todas as transmissões",
    sufixo: "pessoas",
    rotulo: "Audiência em streaming",
  },
  "2.08.18": {
    pergunta: "Vocês fizeram pesquisa de lembrança das marcas patrocinadoras com o seu público?",
    ajuda: TEMPORADA,
  },
  "2.08.19": {
    pergunta: "Quantas camisas com marca de patrocinador foram vendidas?",
    ajuda: TEMPORADA,
    sufixo: "camisas",
    rotulo: "Camisas vendidas",
    ilustracao: "camisa",
  },
  "2.08.20": {
    pergunta: "Qual foi a audiência somada das reportagens sobre vocês?",
    ajuda: `Leitores, ouvintes, telespectadores e visualizações das reportagens espontâneas. ${TEMPORADA}`,
    dica: 'O relatório de clipping traz a audiência de cada veículo. Sem clipping, deixe em branco ou marque "não sei".',
    sufixo: "pessoas",
    rotulo: "Audiência das reportagens",
  },

  // Propriedades físicas
  "2.09.01": {
    pergunta: "Quantas marcas de patrocinadores cabem no uniforme de competição?",
    sufixo: "marcas",
    ilustracao: "uniforme-competicao",
  },
  "2.09.02": {
    pergunta: "Quantas marcas cabem no uniforme de passeio (viagem, staff, voluntários)?",
    sufixo: "marcas",
    ilustracao: "uniforme-passeio",
  },
  "2.09.03": {
    pergunta: "Quantas marcas cabem no uniforme de treino?",
    sufixo: "marcas",
    ilustracao: "uniforme-treino",
  },
  "2.09.04": {
    pergunta: "Quantas placas de patrocinadores cabem no local de treinamento?",
    sufixo: "placas",
    ilustracao: "placa-treino",
  },
  "2.09.05": {
    pergunta: "Quantas marcas cabem no backdrop de entrevistas?",
    ajuda: "Backdrop é o painel atrás de quem dá entrevista, com as marcas repetidas.",
    sufixo: "marcas",
    ilustracao: "backdrop",
  },
  "2.09.06": {
    pergunta: "Quantas placas cabem perto do campo, quadra, pista ou piscina?",
    ajuda: "As placas que aparecem nas fotos e transmissões.",
    sufixo: "placas",
    ilustracao: "placa-quadra",
  },
  "2.09.07": {
    pergunta: "Quantas placas cabem na testeira da arquibancada?",
    ajuda: "Testeira é a faixa na frente ou no alto da arquibancada.",
    sufixo: "placas",
    ilustracao: "testeira",
  },
  "2.09.08": {
    pergunta: "Quantos adesivos ou prismas cabem no piso de competição?",
    ajuda: "Marcas no chão da quadra, campo, pista ou na borda da piscina.",
    sufixo: "adesivos",
    ilustracao: "adesivo-quadra",
  },
  "2.09.09": {
    pergunta: "Quantas marcas cabem em equipamentos de competição?",
    ajuda: "Relógio, trave, rede, poste, maca, banco de reservas, rodo.",
    sufixo: "marcas",
    ilustracao: "equipamento",
  },
  "2.09.10": {
    pergunta: "Quantos estandes de patrocinadores cabem no local em dia de jogo ou evento?",
    sufixo: "estandes",
    ilustracao: "estande",
  },
  "2.09.11": {
    pergunta: "Quantas diárias de atletas, técnico ou dirigentes vocês podem ceder para ações das marcas?",
    ajuda: "Por ano. Exemplo: um atleta em um evento da empresa = 1 diária.",
    sufixo: "diárias",
    ilustracao: "diaria-atleta",
  },
};

/** Nome curto de um código para relatórios e plano. */
export function rotuloDe(codigo: string): string {
  const t = TEXTOS[codigo];
  return t?.rotulo ?? t?.pergunta ?? codigo;
}
