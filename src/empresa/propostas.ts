import type { DadosPlano } from "@/plano/dados";
import type { Proposta } from "./calculo";
import { PUBLICOS_DO_TIPO, type Objetivo } from "./listas";

const ACEITACAO_VAZIA: Proposta["aceitacao"] = { historico: "", combina: "", publicos: "", resistencia: "" };

export const novoId = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function propostaVazia(): Proposta {
  return {
    id: novoId(),
    origem: "manual",
    nome: "",
    tipo: "",
    modalidade: "",
    abrangencia: "",
    entrega: [],
    atributos: [],
    geracoes: [],
    renda: [],
    publicos: [],
    preco: "",
    cota: "",
    aceitacao: { ...ACEITACAO_VAZIA },
    cruzados: {},
  };
}

/** Converte o plano montado pelo detentor (neste navegador) em proposta para a empresa avaliar. */
export function propostaDoPlano(plano: DadosPlano): Proposta {
  const entrega: Objetivo[] = plano.fatores.filter((f) => f.valor > 0).map((f) => f.fator);
  if (plano.lei) entrega.push("lei");
  if (plano.resultado.bonusPD > 0) entrega.push("pd");
  const cota = plano.cotas.find((c) => c.valorPorMarca);
  const q = plano.quemSomos;
  return {
    ...propostaVazia(),
    id: "plano-local",
    origem: "plano",
    nome: plano.perfil.nome || "Plano montado neste navegador",
    tipo: q.propriedade,
    modalidade: q.modalidade,
    abrangencia: q.abrangencia,
    entrega,
    atributos: q.valores,
    geracoes: q.geracoes,
    renda: q.renda,
    publicos: PUBLICOS_DO_TIPO[q.propriedade] ?? ["fas", "praticantes"],
    preco: cota?.valorPorMarca ? String(Math.round(cota.valorPorMarca)) : "",
    cota: cota?.nome ?? "",
    valorJusto: plano.resultado.valorJusto,
    pessoas: plano.resultado.pessoas,
  };
}

const G = {
  x: "Geração X (nascidos entre 1965 e 1980)",
  y: "Geração Y (nascidos entre 1981 e 1999)",
  z: "Geração Z (nascidos entre 2000 e 2010)",
  alpha: "Geração Alpha (nascidos depois de 2010)",
};
const R = {
  a: "A (renda familiar mensal superior a R$ 28.240,00)",
  b1: "B1 (renda familiar mensal entre R$ 21.240,00 e 28.239,99)",
  b2: "B2 (renda familiar mensal entre R$ 14.120,00 e 21.239,99)",
  c1: "C1 (renda familiar mensal entre R$ 10.590,00 e 14.119,99)",
  d: "D (renda familiar mensal entre R$ 2.824,00 e R$ 5.647,99)",
  e: "E (renda familiar mensal inferior a R$ 2.823,99)",
};

/** Três propostas inventadas, só para experimentar a ferramenta. Não são entidades reais. */
export function propostasDeExemplo(): Proposta[] {
  const base = (p: Partial<Proposta>): Proposta => ({ ...propostaVazia(), origem: "exemplo", ...p });
  return [
    base({
      id: "exemplo-liga",
      nome: "Liga Exemplo de Vôlei de Praia (fictícia)",
      tipo: "Competição/Evento",
      modalidade: "Vôlei de Praia",
      abrangencia: "Regional",
      entrega: ["visibilidade", "digital", "comunidade", "receitas"],
      atributos: ["Superação", "Excelência", "Diversidade"],
      geracoes: [G.y, G.z],
      renda: [R.b2, R.c1],
      publicos: ["fas", "atletas", "eventos"],
      preco: "400000",
      cota: "Master",
      valorJusto: 450000,
      pessoas: 900000,
    }),
    base({
      id: "exemplo-instituto",
      nome: "Instituto Exemplo Esporte na Escola (fictício)",
      tipo: "ONG",
      modalidade: "Futsal",
      abrangencia: "Local: Mercados Médios",
      entrega: ["esg", "comunidade", "endomarketing", "lei"],
      atributos: ["Cidadania", "Equidade", "Comprometimento"],
      geracoes: [G.alpha, G.z],
      renda: [R.d, R.e],
      publicos: ["praticantes", "comunidade"],
      preco: "150000",
      cota: "Oficial",
      valorJusto: 180000,
      pessoas: 12000,
    }),
    base({
      id: "exemplo-federacao",
      nome: "Federação Exemplo de Tênis de Mesa (fictícia)",
      tipo: "Federação",
      modalidade: "Tênis de mesa",
      abrangencia: "Estadual",
      entrega: ["visibilidade", "premium", "pd", "digital"],
      atributos: ["Disciplina", "Excelência", "Inovação"],
      geracoes: [G.x, G.y],
      renda: [R.a, R.b1],
      publicos: ["atletas", "rede", "praticantes", "eventos"],
      preco: "250000",
      cota: "Master",
      valorJusto: 220000,
      pessoas: 60000,
    }),
  ];
}
