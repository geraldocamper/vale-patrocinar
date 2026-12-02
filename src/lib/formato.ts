const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const brl2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const pct = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 });

export const reais = (v: number) => brl.format(v);
export const reaisCentavos = (v: number) => brl2.format(v);
export const inteiro = (v: number) => int.format(v);
export const percentual = (v: number) => pct.format(v);

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
/** "2025-07" → "jul/2025". */
export const mesAno = (iso?: string) => {
  const m = /^(\d{4})-(\d{2})/.exec(iso ?? "");
  return m ? `${MESES[Number(m[2]) - 1]}/${m[1]}` : (iso ?? "");
};
/** "Propriedades A" → "Faixa A". */
export const nomeFaixa = (faixa: string) => faixa.replace(/^Propriedades /, "Faixa ");
