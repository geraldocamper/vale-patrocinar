import {
  calcularValuation,
  METODOLOGIA_ATUAL,
  numero,
  type Fator,
  type NomeCota,
  type Respostas,
  type Resultado,
  type ResultadoCota,
} from "@/motor";
import { confiabilidade } from "@/jornada/confiabilidade";
import { INFO_FATOR } from "@/jornada/fatores";
import { respostasEfetivas, type Origem, type Perfil } from "@/jornada/telas";
import { rotuloDe } from "@/jornada/textos";
import { aplicarAjustes, contrapartidas, type LinhaContrapartida } from "./contrapartidas";

export interface Oportunidade {
  codigo: string;
  rotulo: string;
  quantidade: number;
  valor: number;
}

export interface FatorPlano {
  fator: Fator;
  titulo: string;
  frase: string;
  uso: string;
  exemplos: [string, string];
  valor: number;
  /** Parte do valor justo que vem deste fator. */
  participacao: number;
  pessoas: number;
  impactos: number;
  custoPorPessoa: number;
  /** Índice do fator (0 a 1): o quanto a entidade está estruturada para entregá-lo. */
  indice: number;
  /** Itens que mais geram valor no fator, do maior para o menor. */
  oportunidades: Oportunidade[];
}

export interface DadosPlano {
  perfil: Perfil;
  resultado: Resultado;
  confiabilidade: ReturnType<typeof confiabilidade>;
  quemSomos: {
    descricao: string;
    propriedade: string;
    modalidade: string;
    abrangencia: string;
    anos: number;
    referencia: string;
    porQue: string;
    pessoasNaEquipe: number;
    geracoes: string[];
    renda: string[];
    valores: string[];
  };
  fatores: FatorPlano[];
  cotas: ResultadoCota[];
  contrapartidas: LinhaContrapartida[];
  lei: { leis: string[]; captacao: number } | null;
  versao: string;
  dataPrecos?: string;
}

const txt = (r: Respostas, c: string) => String(r[c] ?? "").trim();
const lista = (r: Respostas, ...codigos: string[]) => codigos.map((c) => txt(r, c)).filter(Boolean);

/** Tudo o que o plano de patrocínio mostra, na tela e no PDF, a partir do rascunho. */
export function montarPlano(entrada: {
  respostas: Respostas;
  perfil: Perfil;
  origens: Record<string, Origem>;
  ajustes: Record<string, Partial<Record<NomeCota, string>>>;
}): DadosPlano {
  const { perfil, origens } = entrada;
  const r = respostasEfetivas(entrada.respostas, perfil, origens);
  const resultado = calcularValuation(METODOLOGIA_ATUAL, r);
  const escolhidos = resultado.fatoresEscolhidos.length
    ? resultado.fatoresEscolhidos
    : resultado.fatores.filter((f) => f.valor > 0).map((f) => f.fator);

  const fatores: FatorPlano[] = escolhidos.map((f) => {
    const rf = resultado.fatores.find((x) => x.fator === f)!;
    const info = INFO_FATOR[f];
    return {
      fator: f,
      titulo: info.titulo,
      frase: info.frase,
      uso: info.uso,
      exemplos: info.exemplos,
      valor: rf.valor,
      participacao: resultado.valorJusto ? rf.valor / resultado.valorJusto : 0,
      pessoas: rf.pessoas,
      impactos: rf.impactos,
      custoPorPessoa: rf.custoPerCapita,
      indice: rf.indice,
      oportunidades: resultado.contribuicoes
        .filter((c) => c.fator === f && c.valor > 0)
        .slice(0, 4)
        .map((c) => ({ codigo: c.codigo, rotulo: rotuloDe(c.codigo), quantidade: c.quantidade, valor: c.valor })),
    };
  });

  const cotas = resultado.cotas.filter((c) => c.marcas > 0 && c.percentual > 0);
  const temRedes = ["2.01.20", "2.01.21", "2.01.22", "2.01.23", "2.01.24", "2.01.25", "2.01.26"].some((c) => txt(r, c));
  const linhas = aplicarAjustes(
    contrapartidas(cotas, r, {
      temSite: perfil.site.trim() !== "",
      temRedes: temRedes || perfil.outraPlataforma.trim() !== "",
    }),
    entrada.ajustes,
  );

  const aprovado = txt(r, "2.01.27").toLowerCase() === "sim";
  return {
    perfil,
    resultado,
    confiabilidade: confiabilidade(resultado, origens),
    quemSomos: {
      descricao: txt(r, "2.01.10"),
      propriedade: txt(r, "2.01.01"),
      modalidade: txt(r, "2.01.09"),
      abrangencia: txt(r, "2.01.12"),
      anos: numero(r["2.01.11"]),
      referencia: txt(r, "2.01.13") === "Nenhuma" ? "" : txt(r, "2.01.13"),
      porQue: txt(r, "2.01.14"),
      pessoasNaEquipe: numero(r["2.01.15"]),
      geracoes: lista(r, "2.01.05", "2.01.06"),
      renda: lista(r, "2.01.07", "2.01.08"),
      valores: lista(r, "2.01.02", "2.01.03", "2.01.04"),
    },
    fatores,
    cotas,
    contrapartidas: linhas,
    lei: aprovado
      ? {
          leis: txt(r, "2.01.28")
            .split(";")
            .map((s) => s.trim())
            .filter(Boolean),
          captacao: numero(r["2.01.29"]),
        }
      : null,
    versao: resultado.versao,
    dataPrecos: METODOLOGIA_ATUAL.dataPrecos,
  };
}
