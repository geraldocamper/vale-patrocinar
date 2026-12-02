import type { Fator } from "@/motor";

/** Os 7 fatores valorados, explicados para quem não é de marketing. */
export const INFO_FATOR: Record<Fator, { titulo: string; frase: string; exemplos: [string, string]; uso: string }> = {
  visibilidade: {
    titulo: "Visibilidade",
    frase: "A marca aparece para muita gente: TV, streaming, imprensa e camisas vendidas.",
    exemplos: ["Placas em jogos transmitidos", "Marca na camisa"],
    uso: "Lembrança de marca em larga escala.",
  },
  digital: {
    titulo: "Presença digital",
    frase: "A marca conversa com os seus seguidores nas redes, no YouTube e no site.",
    exemplos: ["Publiposts e vídeo-cases", "Marca em fotos e vídeos oficiais"],
    uso: "Interação com os fãs em meio digital.",
  },
  comunidade: {
    titulo: "Envolver a comunidade",
    frase: "A marca vive a experiência com fãs e praticantes, no local dos jogos e eventos.",
    exemplos: ["Ações no dia de jogo", "Distribuição de amostras"],
    uso: "Proporcionar experiência ao público.",
  },
  premium: {
    titulo: "Relacionamento premium",
    frase: "A marca recebe clientes e parceiros em camarotes, hospitalidade e eventos exclusivos.",
    exemplos: ["Camarote para convidados", "Evento corporativo nas instalações"],
    uso: "Relacionamento com clientes de alto valor, pensado no longo prazo.",
  },
  receitas: {
    titulo: "Novas receitas",
    frase: "A marca vende direto ao público e gera contatos de novos clientes.",
    exemplos: ["Quiosque de vendas no evento", "Cadastro de fãs para a marca"],
    uso: "Estratégia comercial: vendas e funil de clientes.",
  },
  esg: {
    titulo: "ESG",
    frase: "A marca se associa a projetos sociais, ambientais e de boa governança.",
    exemplos: ["Projeto social no contraturno escolar", "Ações ambientais nos eventos"],
    uso: "Metas de responsabilidade social e ambiental da empresa.",
  },
  endomarketing: {
    titulo: "Endomarketing",
    frase: "A marca usa o esporte para engajar funcionários, fornecedores e acionistas.",
    exemplos: ["Visita de ídolos na empresa", "Ação exclusiva para colaboradores"],
    uso: "Engajamento do público interno da empresa.",
  },
};
