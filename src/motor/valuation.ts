import {
  COTAS,
  FATORES,
  NOME_COTA,
  NOME_FATOR,
  type Categoria,
  type Fator,
  type FaixaCotas,
  type Metodologia,
  type Pergunta,
  type Resposta,
  type Respostas,
  type Resultado,
  type ResultadoCota,
  type ResultadoFator,
} from "./tipos";

const CATEGORIAS: Categoria[] = ["geral", ...FATORES, "propriedades"];

/** Converte uma resposta em número. Aceita "1.234,56" e "16.000" (pt-BR) e "1234.56". */
export function numero(r: Resposta): number {
  if (r === null || r === undefined || r === "") return 0;
  if (typeof r === "number") return Number.isFinite(r) ? r : 0;
  const s = r.trim();
  const normalizado =
    /,\d+$/.test(s) || /^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)
      ? s.replace(/\./g, "").replace(",", ".")
      : s.replace(/,/g, "");
  const n = Number(normalizado);
  return Number.isFinite(n) ? n : 0;
}

function preenchida(r: Resposta): boolean {
  return !(r === null || r === undefined || (typeof r === "string" && r.trim() === ""));
}

function ehSim(r: Resposta): boolean {
  return typeof r === "string" && r.trim().toLowerCase() === "sim";
}

/** Taxa de engajamento por post e por seguidor, como na planilha: (engajamento / seguidores) / posts. */
export function taxaEngajamento(m: Metodologia, codigo: string, respostas: Respostas): number {
  const fontes = m.fontesEngajamento[codigo];
  if (!fontes) return numero(respostas[codigo]);
  const [eng, seg, posts] = fontes.map((c) => numero(respostas[c]));
  if (seg === 0 || posts === 0) return 0;
  return eng / seg / posts;
}

export function pontuar(m: Metodologia, p: Pergunta, respostas: Respostas): number {
  const r = respostas[p.codigo];
  const regra = p.regra;
  switch (regra.tipo) {
    case "quantidade":
    case "direto":
      return numero(r);
    case "preenchido":
      return preenchida(r) ? regra.pontos : 0;
    case "simNao":
      return ehSim(r) ? regra.pontos : 0;
    case "modalidade": {
      if (typeof r !== "string") return 0;
      const chave = r.trim().toLocaleUpperCase("pt-BR");
      return (m.modalidades[chave] ?? 0) * 10;
    }
    case "tabela": {
      if (typeof r !== "string") return 0;
      return m.tabelas[regra.tabela]?.[r.trim()] ?? 0;
    }
    case "engajamento": {
      const t = taxaEngajamento(m, p.codigo, respostas);
      const [l1, l2] = regra.limites ?? [0.005, 0.01];
      if (t < l1) return 0;
      if (t <= l2) return 1;
      return 2;
    }
    case "faixas": {
      const v = numero(r);
      for (const [limite, pontos] of regra.faixas) if (v > limite) return pontos;
      return 0;
    }
  }
}

export function faixaDoValor(faixas: FaixaCotas[], valor: number): FaixaCotas {
  for (const f of faixas) if (f.ate !== null && valor < f.ate) return f;
  return faixas[faixas.length - 1];
}

/**
 * Calcula o valuation de uma propriedade esportiva.
 *
 *   ID ajustado      = base × (3 × I_geral) + gatilho × %bônus × base
 *   Valor do fator   = Σ (quantidade × ID ajustado) × (1 + I_fator)
 *   Bônus P&D        = base_PD × s + base_PD × 3 × I_geral ÷ s   (s = pontos P&D ÷ máximo P&D)
 *   Valor justo      = Σ valor dos fatores + bônus P&D
 */
export function calcularValuation(m: Metodologia, respostas: Respostas): Resultado {
  const pontuacoes: Record<string, number> = {};
  for (const p of m.perguntas) pontuacoes[p.codigo] = pontuar(m, p, respostas);

  const soma: Record<string, number> = {};
  const maximo: Record<string, number> = {};
  let somaTotal = 0;
  let maximoTotal = 0;
  for (const p of m.perguntas) {
    if (p.classificacao !== "intangivel") continue;
    soma[p.categoria] = (soma[p.categoria] ?? 0) + pontuacoes[p.codigo];
    maximo[p.categoria] = (maximo[p.categoria] ?? 0) + (p.maximo ?? 0);
    somaTotal += pontuacoes[p.codigo];
    maximoTotal += p.maximo ?? 0;
  }
  const indices = Object.fromEntries(
    CATEGORIAS.map((c) => [c, maximo[c] ? soma[c] / maximo[c] : 0]),
  ) as Record<Categoria, number>;
  const iGeral = indices.geral;

  const gatilho =
    m.gatilhoLeiIncentivo.modo === "pontuacao"
      ? pontuacoes[m.gatilhoLeiIncentivo.codigo] ?? 0
      : ehSim(respostas[m.gatilhoLeiIncentivo.codigo])
        ? 1
        : 0;

  const fatores: ResultadoFator[] = FATORES.map((fator: Fator) => {
    let pessoas = 0;
    let reais = 0;
    let acoes = 0;
    let bruto = 0;
    for (const p of m.perguntas) {
      if (p.categoria !== fator || p.classificacao !== "tangivel" || !p.idvp) continue;
      if (p.unidade !== "pessoas" && p.unidade !== "acoes" && p.unidade !== "reais") continue;
      const q = pontuacoes[p.codigo];
      const { base, multiplicaIndiceGeral, bonusLeiIncentivo } = p.idvp;
      const preco = base * (multiplicaIndiceGeral ? 3 * iGeral : 1) + gatilho * bonusLeiIncentivo * base;
      bruto += q * preco;
      if (p.unidade === "pessoas") pessoas += q * (m.multiplicadorPessoas?.[p.codigo] ?? 1);
      else if (p.unidade === "reais") reais += q;
      else acoes += q;
    }
    const indice = indices[fator];
    const valor = bruto * (1 + indice);
    return {
      fator,
      nome: NOME_FATOR[fator],
      indice,
      pessoas,
      reais,
      acoes,
      valor,
      custoPerCapita: pessoas ? valor / pessoas : 0,
    };
  });

  let pontosPD = 0;
  let maximoPD = 0;
  for (const c of m.perguntasPD) {
    pontosPD += pontuacoes[c] ?? 0;
    maximoPD += m.perguntas.find((p) => p.codigo === c)?.maximo ?? 0;
  }
  const s = maximoPD ? pontosPD / maximoPD : 0;
  const bonusPD =
    s <= 0
      ? 0
      : m.formulaPD === "proporcional"
        ? m.baseBonusPD * 3 * iGeral * s
        : m.baseBonusPD * s + (m.baseBonusPD * 3 * iGeral) / s;

  const valorJusto = fatores.reduce((a, f) => a + f.valor, 0) + bonusPD;
  const pessoas = fatores.reduce((a, f) => a + f.pessoas, 0);

  const faixa = faixaDoValor(m.faixasCotas, valorJusto);
  const cotas: ResultadoCota[] = COTAS.map((cota) => {
    const percentual = faixa.percentuais[cota] ?? 0;
    const marcas = faixa.marcas[cota] ?? 0;
    const valor = valorJusto * percentual;
    return {
      cota,
      nome: NOME_COTA[cota],
      percentual,
      valor,
      marcas,
      valorPorMarca: marcas ? valor / marcas : null,
    };
  });

  const destaques = [...fatores]
    .filter((f) => f.valor > 0)
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 3)
    .map((f) => f.fator);

  return {
    versao: m.versao,
    pontuacoes,
    indices,
    indiceIntangivelTotal: maximoTotal ? somaTotal / maximoTotal : 0,
    fatores,
    bonusPD,
    valorJusto,
    pessoas,
    custoPerCapita: pessoas ? valorJusto / pessoas : 0,
    faixa: faixa.faixa,
    cotas,
    destaques,
    valorLeiIncentivo: numero(respostas["2.01.29"]),
  };
}
