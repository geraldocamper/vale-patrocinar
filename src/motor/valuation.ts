import {
  CHAVE_FATORES_ADICIONAIS,
  COTAS,
  FATORES,
  NOME_COTA,
  NOME_FATOR,
  type Categoria,
  type Fator,
  type FaixaCotas,
  type Metodologia,
  type Alerta,
  type Contribuicao,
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

const FATOR_POR_NOME = new Map<string, Fator>(FATORES.map((f) => [NOME_FATOR[f].toLowerCase(), f]));

/**
 * Fatores escolhidos como destaque, na ordem da escolha, sem repetição.
 * Opções que não são fatores valorados (P&D, Novos Mercados) são ignoradas.
 */
export function fatoresEscolhidos(m: Metodologia, respostas: Respostas): Fator[] {
  const perguntas = m.apenasFatoresEscolhidos?.perguntas ?? [];
  const nomes = [
    ...perguntas.map((c) => respostas[c]),
    ...String(respostas[CHAVE_FATORES_ADICIONAIS] ?? "").split(";"),
  ];
  const fatores: Fator[] = [];
  for (const n of nomes) {
    const f = typeof n === "string" ? FATOR_POR_NOME.get(n.trim().toLowerCase()) : undefined;
    if (f && !fatores.includes(f)) fatores.push(f);
  }
  return fatores;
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
  if (p.inativa) return 0;
  const r = respostas[p.codigo];
  const regra = p.regra;
  switch (regra.tipo) {
    case "quantidade":
      return p.subconjuntoDe ? Math.min(numero(r), numero(respostas[p.subconjuntoDe])) : numero(r);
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
    case "escala": {
      if (!preenchida(r)) return 0;
      const f = (numero(r) - regra.min) / (regra.max - regra.min);
      return Math.min(1, Math.max(0, f)) * regra.pontos;
    }
  }
}

export function faixaDoValor(faixas: FaixaCotas[], valor: number): FaixaCotas {
  for (const f of faixas) if (f.ate !== null && valor < f.ate) return f;
  return faixas[faixas.length - 1];
}

/**
 * Percentuais e marcas da faixa. Com `continuas`, os percentuais andam em linha
 * reta do início desta faixa até os da faixa seguinte, para que o preço de
 * nenhuma cota caia quando o valor justo cruza uma fronteira. Uma cota que só
 * existe na faixa seguinte entra aos poucos, já com o número de marcas dela.
 */
export function cotasDaFaixa(
  faixas: FaixaCotas[],
  valor: number,
  continuas = false,
): Pick<FaixaCotas, "faixa" | "percentuais" | "marcas"> {
  const f = faixaDoValor(faixas, valor);
  const i = faixas.indexOf(f);
  const prox = faixas[i + 1];
  if (!continuas || !prox) return f;
  const t = Math.min(1, Math.max(0, (valor - f.de) / (prox.de - f.de)));
  const percentuais = {} as FaixaCotas["percentuais"];
  const marcas = {} as FaixaCotas["marcas"];
  for (const c of COTAS) {
    percentuais[c] = f.percentuais[c] + t * (prox.percentuais[c] - f.percentuais[c]);
    marcas[c] = percentuais[c] > 0 ? f.marcas[c] || prox.marcas[c] : 0;
  }
  return { faixa: f.faixa, percentuais, marcas };
}

const REDE = /\bN[OA] (TWITTER|X|INSTAGRAM|TIK TOK|FACEBOOK|YOUTUBE)\b/;

/**
 * Calcula o valuation de uma propriedade esportiva.
 *
 *   ID ajustado      = base × c × (k × I_geral) + gatilho × %bônus × base × c   (k = 3; c = correção monetária)
 *   Valor do fator   = Σ (quantidade × ID ajustado) × (1 + I_fator)
 *   Bônus P&D        = v2.0: base_PD·s + base_PD·3·I_geral ÷ s  |  v2.1: base_PD·3·I_geral·s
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
    if (p.classificacao !== "intangivel" || p.inativa) continue;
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
  const k = m.multiplicadorIndiceGeral ?? 3;
  const correcao = m.correcaoPrecos ?? 1;
  const multPessoas = (codigo: string) => pontuacoes[codigo] * (m.multiplicadorPessoas?.[codigo] ?? 1);

  // Pessoas alcançadas por fator (v2.1): itens listados + o maior de cada grupo.
  const alcancePorFator: Partial<Record<Fator, number>> = {};
  if (m.alcance) {
    const fatorDe = (c: string) => m.perguntas.find((p) => p.codigo === c)?.categoria as Fator;
    for (const c of m.alcance.pessoas) alcancePorFator[fatorDe(c)] = (alcancePorFator[fatorDe(c)] ?? 0) + multPessoas(c);
    for (const grupo of m.alcance.maiorEntre) {
      const maior = Math.max(0, ...grupo.map(multPessoas));
      alcancePorFator[fatorDe(grupo[0])] = (alcancePorFator[fatorDe(grupo[0])] ?? 0) + maior;
    }
  }

  const escolhidos = m.apenasFatoresEscolhidos ? fatoresEscolhidos(m, respostas) : [];
  const conta = (f: Fator) => escolhidos.length === 0 || escolhidos.includes(f);

  const contribuicoes: Contribuicao[] = [];
  const fatores: ResultadoFator[] = FATORES.map((fator: Fator) => {
    if (!conta(fator))
      return {
        fator,
        nome: NOME_FATOR[fator],
        indice: indices[fator],
        pessoas: 0,
        impactos: 0,
        reais: 0,
        acoes: 0,
        valor: 0,
        custoPerCapita: 0,
        escolhido: false,
      };
    let impactos = 0;
    let reais = 0;
    let acoes = 0;
    let bruto = 0;
    const itens: Contribuicao[] = [];
    for (const p of m.perguntas) {
      if (p.categoria !== fator || p.classificacao !== "tangivel" || !p.idvp || p.inativa) continue;
      if (p.unidade !== "pessoas" && p.unidade !== "acoes" && p.unidade !== "reais") continue;
      const q = pontuacoes[p.codigo];
      const { multiplicaIndiceGeral, bonusLeiIncentivo } = p.idvp;
      const base = p.idvp.base * (p.unidade === "reais" ? 1 : correcao);
      const preco = base * (multiplicaIndiceGeral ? k * iGeral : 1) + gatilho * bonusLeiIncentivo * base;
      bruto += q * preco;
      if (q * preco > 0) itens.push({ codigo: p.codigo, fator, quantidade: q, precoUnitario: preco, valor: q * preco });
      if (p.subconjuntoDe) continue; // as pessoas já foram contadas na pergunta de origem
      if (p.unidade === "pessoas") impactos += multPessoas(p.codigo);
      else if (p.unidade === "reais") reais += q;
      else acoes += q;
    }
    const indice = indices[fator];
    const valor = bruto * (1 + indice);
    for (const it of itens) contribuicoes.push({ ...it, valor: it.valor * (1 + indice) });
    const pessoas = m.alcance ? (alcancePorFator[fator] ?? 0) : impactos;
    return {
      fator,
      nome: NOME_FATOR[fator],
      indice,
      pessoas,
      impactos,
      reais,
      acoes,
      valor,
      custoPerCapita: pessoas ? valor / pessoas : 0,
      escolhido: escolhidos.length === 0 || escolhidos.includes(fator),
    };
  });
  contribuicoes.sort((a, b) => b.valor - a.valor);

  let pontosPD = 0;
  let maximoPD = 0;
  for (const c of m.perguntasPD) {
    pontosPD += pontuacoes[c] ?? 0;
    maximoPD += m.perguntas.find((p) => p.codigo === c)?.maximo ?? 0;
  }
  const s = maximoPD ? pontosPD / maximoPD : 0;
  const basePD = m.baseBonusPD * correcao;
  const bonusPD =
    s <= 0
      ? 0
      : m.formulaPD === "proporcional"
        ? basePD * k * iGeral * s
        : basePD * s + (basePD * 3 * iGeral) / s;

  const valorJusto = fatores.reduce((a, f) => a + f.valor, 0) + bonusPD;
  const pessoas = fatores.reduce((a, f) => a + f.pessoas, 0);
  const impactos = fatores.reduce((a, f) => a + f.impactos, 0);

  const faixa = cotasDaFaixa(m.faixasCotas, valorJusto, m.cotasContinuas);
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
    fatoresEscolhidos: escolhidos,
    bonusPD,
    valorJusto,
    pessoas,
    impactos,
    alcanceSeparado: Boolean(m.alcance),
    custoPerCapita: pessoas ? valorJusto / pessoas : 0,
    cpm: impactos ? (valorJusto / impactos) * 1000 : 0,
    faixa: faixa.faixa,
    cotas,
    destaques,
    valorLeiIncentivo: numero(respostas["2.01.29"]),
    contribuicoes,
    alertas: validar(m, respostas, contribuicoes, valorJusto),
  };
}

/** Alertas de consistência das respostas (só nas metodologias que definem `validacao`). */
export function validar(
  m: Metodologia,
  respostas: Respostas,
  contribuicoes: Contribuicao[],
  valorJusto: number,
): Alerta[] {
  const v = m.validacao;
  if (!v) return [];
  const alertas: Alerta[] = [];
  const pct = (x: number, casas = 1) => `${(x * 100).toLocaleString("pt-BR", { maximumFractionDigits: casas })}%`;

  for (const p of m.perguntas) {
    if (p.regra.tipo !== "engajamento" || !p.regra.limites) continue;
    const t = taxaEngajamento(m, p.codigo, respostas);
    const mediana = p.regra.limites[0];
    if (mediana > 0 && t > v.engajamentoMaximoVezesMediana * mediana) {
      const rede = p.texto.match(REDE)?.[1] ?? "rede";
      alertas.push({
        codigo: p.codigo,
        nivel: "atencao",
        mensagem:
          `Engajamento no ${rede} de ${pct(t, 3)} por post, ${Math.round(t / mediana)} vezes a mediana de mercado (${pct(mediana, 3)}). ` +
          "Confira se o total informado são interações da temporada (curtidas + comentários), e não impressões ou visualizações.",
      });
    }
  }

  for (const c of contribuicoes) {
    if (valorJusto > 0 && c.valor / valorJusto > v.pesoMaximoItem)
      alertas.push({
        codigo: c.codigo,
        nivel: "atencao",
        mensagem: `O item ${c.codigo} responde sozinho por ${pct(c.valor / valorJusto, 0)} do valor justo. Recomenda-se comprovar esta resposta.`,
      });
  }

  for (const [simNao, qtd] of v.coerencia) {
    const n = numero(respostas[qtd]);
    if (n > 0 && !ehSim(respostas[simNao]))
      alertas.push({
        codigo: qtd,
        nivel: "atencao",
        mensagem: `A pergunta ${simNao} não está como "Sim", mas ${qtd} informa ${n.toLocaleString("pt-BR")}.`,
      });
  }

  for (const p of m.perguntas) {
    if (!p.subconjuntoDe || p.inativa) continue;
    const parte = numero(respostas[p.codigo]);
    const todo = numero(respostas[p.subconjuntoDe]);
    if (parte > todo)
      alertas.push({
        codigo: p.codigo,
        nivel: "atencao",
        mensagem: `${p.codigo} (${parte.toLocaleString("pt-BR")}) é parte de ${p.subconjuntoDe} e não pode ser maior que ela (${todo.toLocaleString("pt-BR")}). O cálculo usa ${todo.toLocaleString("pt-BR")}.`,
      });
  }

  if (ehSim(respostas[m.gatilhoLeiIncentivo.codigo]) && !numero(respostas["2.01.29"]))
    alertas.push({
      codigo: "2.01.29",
      nivel: "info",
      mensagem: "Há lei de incentivo, mas o valor pretendido de captação (2.01.29) não foi informado.",
    });

  return alertas;
}
