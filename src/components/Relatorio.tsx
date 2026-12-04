import { NOME_CATEGORIA, NOME_FATOR, type Resultado } from "@/motor";
import { textoDa } from "@/lib/campos";
import { inteiro, percentual, reais, reaisCentavos } from "@/lib/formato";

/** Relatório de valuation. Componente puro: serve ao servidor e ao cliente. */
export function Relatorio({ resultado: r, titulo }: { resultado: Resultado; titulo?: string }) {
  const maior = Math.max(...r.fatores.map((f) => f.valor), 1);
  return (
    <section className="space-y-10">
      {titulo && <h2 className="text-2xl font-semibold">{titulo}</h2>}

      {r.alcanceSeparado ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Indicador rotulo="Valor justo anual" valor={reais(r.valorJusto)} destaque />
          <Indicador rotulo="Faixa da propriedade" valor={r.faixa.replace("Propriedades ", "")} />
          <Indicador rotulo="Bônus de P&D" valor={reais(r.bonusPD)} />
          <Indicador rotulo="Pessoas alcançadas" valor={inteiro(r.pessoas)} nota="Contadas uma vez" />
          <Indicador rotulo="Custo por pessoa alcançada" valor={reaisCentavos(r.custoPerCapita)} />
          <Indicador
            rotulo="Impactos · CPM"
            valor={`${inteiro(r.impactos)} · ${reaisCentavos(r.cpm)}`}
            nota="Todos os contatos; CPM = custo por mil impactos"
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Indicador rotulo="Valor justo anual" valor={reais(r.valorJusto)} destaque />
          <Indicador rotulo="Pessoas impactadas" valor={inteiro(r.pessoas)} />
          <Indicador rotulo="Custo por pessoa impactada" valor={reaisCentavos(r.custoPerCapita)} />
          <Indicador rotulo="Faixa da propriedade" valor={r.faixa.replace("Propriedades ", "")} />
        </div>
      )}

      {r.alertas.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-800 dark:bg-amber-950">
          <h3 className="mb-2 font-semibold">Respostas a conferir antes de usar este valor</h3>
          <ul className="list-disc space-y-1 pl-5">
            {r.alertas.map((a, i) => (
              <li key={i}>{a.mensagem}</li>
            ))}
          </ul>
        </div>
      )}

      {r.destaques.length > 0 && (
        <div>
          <h3 className="mb-2 text-lg font-semibold">Posicionamento recomendado</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Os fatores que mais geram valor e que devem liderar a oferta às marcas:
          </p>
          <ol className="mt-3 flex flex-wrap gap-2">
            {r.destaques.map((f, i) => (
              <li key={f} className="rounded-full bg-emerald-600 px-3 py-1 text-sm font-medium text-white">
                {i + 1}. {NOME_FATOR[f]}
              </li>
            ))}
          </ol>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-lg font-semibold">Valor por fator estratégico</h3>
        <table className="w-full text-sm">
          <thead className="text-left text-neutral-500">
            <tr>
              <th className="py-1 font-normal">Fator</th>
              <th className="py-1 font-normal">Índice intangível</th>
              <th className="py-1 text-right font-normal">{r.alcanceSeparado ? "Impactos" : "Pessoas"}</th>
              <th className="py-1 text-right font-normal">Ações</th>
              <th className="py-1 text-right font-normal">Valor</th>
            </tr>
          </thead>
          <tbody>
            {r.fatores.map((f) => (
              <tr key={f.fator} className="border-t border-neutral-200 dark:border-neutral-800">
                <td className="py-2 pr-2">
                  <div>{f.nome}</div>
                  <div className="mt-1 h-1.5 rounded bg-neutral-100 dark:bg-neutral-800">
                    <div className="h-1.5 rounded bg-emerald-600" style={{ width: `${(f.valor / maior) * 100}%` }} />
                  </div>
                </td>
                <td className="py-2">{percentual(f.indice)}</td>
                <td className="py-2 text-right tabular-nums">{inteiro(f.impactos)}</td>
                <td className="py-2 text-right tabular-nums">{inteiro(f.acoes)}</td>
                <td className="py-2 text-right tabular-nums">{reais(f.valor)}</td>
              </tr>
            ))}
            <tr className="border-t border-neutral-200 dark:border-neutral-800">
              <td className="py-2" colSpan={4}>
                Bônus de P&amp;D (abertura para inovação com marcas)
              </td>
              <td className="py-2 text-right tabular-nums">{reais(r.bonusPD)}</td>
            </tr>
            <tr className="border-t-2 border-neutral-300 font-semibold dark:border-neutral-700">
              <td className="py-2" colSpan={4}>
                Valor justo
              </td>
              <td className="py-2 text-right tabular-nums">{reais(r.valorJusto)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold">Plano de cotas sugerido</h3>
        <table className="w-full text-sm">
          <thead className="text-left text-neutral-500">
            <tr>
              <th className="py-1 font-normal">Cota</th>
              <th className="py-1 text-right font-normal">% do valor</th>
              <th className="py-1 text-right font-normal">Marcas</th>
              <th className="py-1 text-right font-normal">Total da cota</th>
              <th className="py-1 text-right font-normal">Por marca</th>
            </tr>
          </thead>
          <tbody>
            {r.cotas
              .filter((c) => c.percentual > 0)
              .map((c) => (
                <tr key={c.cota} className="border-t border-neutral-200 dark:border-neutral-800">
                  <td className="py-2">{c.nome}</td>
                  <td className="py-2 text-right tabular-nums">{percentual(c.percentual)}</td>
                  <td className="py-2 text-right tabular-nums">{c.marcas}</td>
                  <td className="py-2 text-right tabular-nums">{reais(c.valor)}</td>
                  <td className="py-2 text-right tabular-nums">{c.valorPorMarca ? reais(c.valorPorMarca) : "–"}</td>
                </tr>
              ))}
          </tbody>
        </table>
        {r.valorLeiIncentivo > 0 && (
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
            Até {reais(Math.min(r.valorLeiIncentivo, r.valorJusto))} podem vir de lei de incentivo, com dedução do imposto
            de renda do patrocinador nos limites da Lei 11.438/2006. Custo líquido mínimo para o conjunto de marcas:{" "}
            {reais(Math.max(0, r.valorJusto - r.valorLeiIncentivo))}.
          </p>
        )}
      </div>

      {r.contribuicoes.length > 0 && (
        <div>
          <h3 className="mb-1 text-lg font-semibold">Memória de cálculo</h3>
          <p className="mb-3 text-sm text-neutral-600 dark:text-neutral-400">
            Os itens que mais geram valor: quantidade × preço unitário ajustado × (1 + índice do fator).
          </p>
          <table className="w-full text-sm">
            <thead className="text-left text-neutral-500">
              <tr>
                <th className="py-1 font-normal">Item</th>
                <th className="py-1 text-right font-normal">Quantidade</th>
                <th className="py-1 text-right font-normal">Preço unitário</th>
                <th className="py-1 text-right font-normal">Valor</th>
                <th className="py-1 text-right font-normal">% do total</th>
              </tr>
            </thead>
            <tbody>
              {r.contribuicoes.slice(0, 10).map((c) => (
                <tr key={c.codigo} className="border-t border-neutral-200 dark:border-neutral-800">
                  <td className="py-2 pr-3">
                    <span className="mr-2 font-mono text-xs text-neutral-400">{c.codigo}</span>
                    {textoDa(c.codigo)}
                  </td>
                  <td className="py-2 text-right tabular-nums">{inteiro(c.quantidade)}</td>
                  <td className="py-2 text-right tabular-nums">{reaisCentavos(c.precoUnitario)}</td>
                  <td className="py-2 text-right tabular-nums">{reais(c.valor)}</td>
                  <td className="py-2 text-right tabular-nums">{percentual(c.valor / r.valorJusto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-lg font-semibold">Índices de intangível</h3>
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          {(["geral", "visibilidade", "digital", "receitas", "premium", "comunidade", "esg", "endomarketing"] as const).map(
            (c) => (
              <div key={c} className="flex justify-between border-b border-neutral-100 py-1 dark:border-neutral-800">
                <dt>{NOME_CATEGORIA[c]}</dt>
                <dd className="tabular-nums">{percentual(r.indices[c])}</dd>
              </div>
            ),
          )}
        </dl>
        <p className="mt-3 text-xs text-neutral-500">
          Metodologia {r.versao}. O índice Geral multiplica o preço de referência de cada entrega (× 3 × índice); o
          índice de cada fator acrescenta um prêmio sobre o valor tangível daquele fator.
        </p>
      </div>
    </section>
  );
}

function Indicador({ rotulo, valor, destaque, nota }: { rotulo: string; valor: string; destaque?: boolean; nota?: string }) {
  return (
    <div
      className={`rounded-xl border p-4 ${destaque ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950" : "border-neutral-200 dark:border-neutral-800"}`}
    >
      <div className="text-xs uppercase tracking-wide text-neutral-500">{rotulo}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{valor}</div>
      {nota && <div className="mt-1 text-xs text-neutral-500">{nota}</div>}
    </div>
  );
}
