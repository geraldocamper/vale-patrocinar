"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { NOME_COTA, type NomeCota } from "@/motor";
import { inteiro, mesAno, nomeFaixa, percentual, reais, reaisCentavos } from "@/lib/formato";
import { atualizarRascunho, useMontado, useRascunho } from "@/jornada/rascunho";
import type { Perfil } from "@/jornada/telas";
import { formatarCelula, GRUPOS, NOME_GRUPO } from "@/plano/contrapartidas";
import { montarPlano, type DadosPlano } from "@/plano/dados";
import { FatorIcone } from "../FatorIcone";
import { CAMPO } from "../jornada/CampoJornada";

const editarPerfil = (campo: keyof Perfil, valor: string) =>
  atualizarRascunho((r) => ({ ...r, perfil: { ...r.perfil, [campo]: valor } }));

function ajustar(item: string, cota: NomeCota, valor: string) {
  atualizarRascunho((r) => ({ ...r, ajustes: { ...r.ajustes, [item]: { ...r.ajustes[item], [cota]: valor } } }));
}

/** Reduz a imagem do logo (lado maior 480 px, PNG) para caber no navegador e no PDF. */
function lerLogo(arquivo: File): Promise<string> {
  return new Promise((ok, falha) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, 480 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * escala);
      c.height = Math.round(img.height * escala);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL("image/png"));
    };
    img.onerror = () => falha(new Error("Imagem inválida"));
    img.src = url;
  });
}

const nomeArquivo = (nome: string) =>
  `plano-de-patrocinio-${
    nome
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "entidade"
  }.pdf`;

export function Plano() {
  const montado = useMontado();
  const rascunho = useRascunho();
  const plano = useMemo(() => montarPlano(rascunho), [rascunho]);
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState("");

  if (!montado) return <div className="h-96 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-900" />;

  const { perfil } = rascunho;
  const r = plano.resultado;
  if (r.valorJusto === 0) {
    return (
      <div className="mx-auto max-w-xl space-y-4 text-center">
        <h1 className="text-2xl font-semibold">Ainda não há plano para montar</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Responda à jornada guiada: o plano usa as respostas sobre os fatores que você escolheu.
        </p>
        <Link
          href="/detentor"
          className="inline-block rounded-lg bg-emerald-600 px-5 py-3 font-medium text-white hover:bg-emerald-700"
        >
          Ir para a jornada
        </Link>
      </div>
    );
  }

  const data = new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  async function baixar() {
    setGerando(true);
    setErro("");
    try {
      const [{ pdf }, { PlanoPDF }] = await Promise.all([import("@react-pdf/renderer"), import("@/plano/PlanoPDF")]);
      const blob = await pdf(<PlanoPDF dados={plano} data={data} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nomeArquivo(perfil.nome);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      console.error(e);
      setErro("Não foi possível gerar o PDF. Tente de novo; se persistir, avise a equipe Vale Patrocinar.");
    } finally {
      setGerando(false);
    }
  }

  return (
    <div className="space-y-12">
      <header className="flex flex-wrap items-start gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Plano de patrocínio
          </p>
          <h1 className="text-3xl font-semibold">{perfil.nome || "Sua entidade"}</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Confira, ajuste as contrapartidas se quiser e baixe o PDF para apresentar às marcas.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <Link
            href="/detentor"
            onClick={() => atualizarRascunho((x) => ({ ...x, tela: "revisao" }))}
            className="rounded-lg px-4 py-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
          >
            Voltar às respostas
          </Link>
          <button
            type="button"
            onClick={baixar}
            disabled={gerando}
            className="rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {gerando ? "Gerando PDF…" : "Baixar PDF"}
          </button>
        </div>
        {erro && <p className="w-full text-sm text-red-700">{erro}</p>}
      </header>

      <Secao titulo="Capa e contato" ajuda="Aparecem na capa e na última página do PDF.">
        <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
          <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 p-3 text-center text-sm text-neutral-500 hover:border-emerald-500 dark:border-neutral-700">
            {perfil.logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- data URL local, sem otimização
              <img src={perfil.logo} alt="Logo da entidade" className="max-h-20 max-w-full object-contain" />
            ) : (
              <span>Enviar logo</span>
            )}
            {perfil.logo && <span className="text-xs underline">trocar</span>}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  editarPerfil("logo", await lerLogo(f));
                } catch {
                  setErro("Não consegui ler essa imagem. Use PNG ou JPG.");
                }
              }}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["responsavel", "Responsável pelo contato", "Nome e cargo"],
                ["email", "E-mail", "contato@suaentidade.org.br"],
                ["telefone", "Telefone ou WhatsApp", "(00) 00000-0000"],
                ["site", "Site", "www.suaentidade.org.br"],
              ] as [keyof Perfil, string, string][]
            ).map(([campo, rotulo, exemplo]) => (
              <label key={campo} className="block text-sm">
                <span className="font-medium">{rotulo}</span>
                <input
                  value={perfil[campo]}
                  onChange={(e) => editarPerfil(campo, e.target.value)}
                  placeholder={exemplo}
                  className={CAMPO}
                />
              </label>
            ))}
          </div>
        </div>
      </Secao>

      <Secao titulo="Por quanto vale">
        <div className="grid gap-4 sm:grid-cols-4">
          <Numero rotulo="Valor justo anual" valor={reais(r.valorJusto)} nota={nomeFaixa(r.faixa)} destaque />
          <Numero rotulo="Pessoas alcançadas" valor={inteiro(r.pessoas)} nota="contadas uma vez" />
          <Numero rotulo="Impactos" valor={inteiro(r.impactos)} nota="todos os contatos" />
          <Numero
            rotulo="Custo por pessoa"
            valor={r.pessoas ? reaisCentavos(r.custoPerCapita) : "–"}
            nota={`CPM ${reaisCentavos(r.cpm)}`}
          />
        </div>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Confiabilidade das informações: <strong>{plano.confiabilidade.nivel}</strong> (
          {percentual(plano.confiabilidade.indice)} do valor com fonte informada).
        </p>
      </Secao>

      <QuemSomos plano={plano} />

      <Secao
        titulo="Fatores em destaque"
        ajuda="Cada fator vira uma página do PDF, com o que a entidade entrega e quanto vale."
      >
        <div className="grid gap-4 md:grid-cols-3">
          {plano.fatores.map((f, i) => (
            <article
              key={f.fator}
              className="space-y-3 rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800"
            >
              <div className="flex items-center gap-3">
                <FatorIcone fator={f.fator} className="h-10 w-10 text-emerald-600" />
                <div>
                  <p className="text-xs text-neutral-500">Fator {i + 1}</p>
                  <h3 className="font-semibold">{f.titulo}</h3>
                </div>
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">{f.uso}</p>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <dt className="text-neutral-500">Valor</dt>
                <dd className="text-right font-medium tabular-nums">{reais(f.valor)}</dd>
                {f.pessoas > 0 && (
                  <>
                    <dt className="text-neutral-500">Pessoas</dt>
                    <dd className="text-right tabular-nums">{inteiro(f.pessoas)}</dd>
                    <dt className="text-neutral-500">Custo por pessoa</dt>
                    <dd className="text-right tabular-nums">{reaisCentavos(f.custoPorPessoa)}</dd>
                  </>
                )}
              </dl>
              {f.pessoas === 0 && <p className="text-xs text-neutral-500">Público já contado em outro fator.</p>}
              {f.oportunidades.length > 0 && (
                <ul className="space-y-1 border-t border-neutral-200 pt-3 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                  {f.oportunidades.map((o) => (
                    <li key={o.codigo} className="flex justify-between gap-2">
                      <span>{o.rotulo}</span>
                      <span className="tabular-nums">{inteiro(o.quantidade)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </Secao>

      <Secao titulo="Cotas de patrocínio" ajuda="Quanto cada marca investe por ano. A soma das cotas é o valor justo.">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-neutral-500 dark:border-neutral-800">
                <th className="py-2 font-medium">Cota</th>
                <th className="py-2 text-right font-medium">Marcas</th>
                <th className="py-2 text-right font-medium">Investimento por marca</th>
                <th className="py-2 text-right font-medium">Total da cota</th>
                <th className="py-2 text-right font-medium">% do plano</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {plano.cotas.map((c) => (
                <tr key={c.cota} className="border-b border-neutral-100 dark:border-neutral-900">
                  <td className="py-2 font-medium">{NOME_COTA[c.cota]}</td>
                  <td className="py-2 text-right">{c.marcas}</td>
                  <td className="py-2 text-right">{reais(c.valorPorMarca ?? c.valor)}</td>
                  <td className="py-2 text-right">{reais(c.valor)}</td>
                  <td className="py-2 text-right">{percentual(c.percentual)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Secao>

      <Contrapartidas plano={plano} ajustes={rascunho.ajustes} />

      {plano.lei && (
        <Secao titulo="Lei de incentivo">
          <p className="max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
            O projeto está aprovado em lei de incentivo: a empresa pode destinar parte do imposto que pagaria de
            qualquer forma, dentro dos limites de cada lei. O custo líquido depende do regime tributário dela.
          </p>
          {plano.lei.captacao > 0 && (
            <p className="text-sm">
              Valor aprovado para captação: <strong>{reais(plano.lei.captacao)}</strong>
            </p>
          )}
          {plano.lei.leis.length > 0 && (
            <ul className="list-disc pl-5 text-sm">
              {plano.lei.leis.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          )}
        </Secao>
      )}

      <p className="text-xs text-neutral-500">
        Metodologia Vale Patrocinar {plano.versao}, preços de referência de {mesAno(plano.dataPrecos)}.{" "}
        <Link href="/metodologia" className="underline">
          Como calculamos
        </Link>
      </p>
    </div>
  );
}

function Secao({ titulo, ajuda, children }: { titulo: string; ajuda?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">{titulo}</h2>
        {ajuda && <p className="text-sm text-neutral-600 dark:text-neutral-400">{ajuda}</p>}
      </div>
      {children}
    </section>
  );
}

function Numero({
  rotulo,
  valor,
  nota,
  destaque,
}: {
  rotulo: string;
  valor: string;
  nota?: string;
  destaque?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-5 ${destaque ? "bg-emerald-600 text-white" : "border border-neutral-200 dark:border-neutral-800"}`}
    >
      <div className={`text-xs uppercase tracking-wide ${destaque ? "text-emerald-100" : "text-neutral-500"}`}>
        {rotulo}
      </div>
      <div className="mt-1 text-xl font-semibold tabular-nums">{valor}</div>
      {nota && <div className={`mt-1 text-xs ${destaque ? "text-emerald-100" : "text-neutral-500"}`}>{nota}</div>}
    </div>
  );
}

function QuemSomos({ plano }: { plano: DadosPlano }) {
  const q = plano.quemSomos;
  const fatos: [string, string][] = [
    ["Tipo de entidade", q.propriedade],
    ["Modalidade", q.modalidade],
    ["Abrangência", q.abrangencia],
    ["Temporadas seguidas", q.anos ? `${inteiro(q.anos)} anos` : ""],
    ["Referência em", [q.referencia, q.porQue].filter(Boolean).join(": ")],
    ["Gerações do público", q.geracoes.join("; ")],
    ["Renda do público", q.renda.map((x) => x.split(" (")[0]).join(", ")],
    ["Valores", q.valores.join(", ")],
  ];
  return (
    <Secao titulo="Quem somos">
      {q.descricao && <p className="max-w-3xl text-lg">{q.descricao}</p>}
      <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
        {fatos
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs uppercase tracking-wide text-neutral-500">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
    </Secao>
  );
}

function Contrapartidas({
  plano,
  ajustes,
}: {
  plano: DadosPlano;
  ajustes: Record<string, Partial<Record<NomeCota, string>>>;
}) {
  const temAjuste = Object.keys(ajustes).length > 0;
  return (
    <Secao
      titulo="Contrapartidas por cota"
      ajuda="Sugestão calculada a partir do que vocês informaram, com as regras de rateio dos planos de referência. Clique em qualquer célula para ajustar."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
              <th className="py-2 text-left font-medium">Entrega</th>
              {plano.cotas.map((c) => (
                <th key={c.cota} className="w-28 py-2 text-center font-medium">
                  {NOME_COTA[c.cota]}
                </th>
              ))}
            </tr>
          </thead>
          {GRUPOS.map((g) => {
            const linhas = plano.contrapartidas.filter((l) => l.grupo === g);
            if (!linhas.length) return null;
            return (
              <tbody key={g}>
                <tr>
                  <th
                    colSpan={plano.cotas.length + 1}
                    className="bg-emerald-50 px-2 py-1.5 text-left font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"
                  >
                    {NOME_GRUPO[g]}
                  </th>
                </tr>
                {linhas.map((l) => (
                  <tr key={l.id} className="border-b border-neutral-100 dark:border-neutral-900">
                    <td className="py-1.5 pr-2">
                      {l.nome}
                      {l.nota && <span className="text-neutral-500"> ({l.nota})</span>}
                    </td>
                    {plano.cotas.map((c) =>
                      l.unidade === "texto" ? (
                        <td
                          key={c.cota}
                          className="px-1 py-1 text-center text-xs text-neutral-600 dark:text-neutral-400"
                        >
                          {formatarCelula(l.valores[c.cota], l.unidade)}
                        </td>
                      ) : (
                        <td key={c.cota} className="px-1 py-1">
                          <input
                            aria-label={`${l.nome}, cota ${NOME_COTA[c.cota]}`}
                            value={formatarCelula(l.valores[c.cota], l.unidade)}
                            onChange={(e) => ajustar(l.id, c.cota, e.target.value)}
                            placeholder="–"
                            className="w-full rounded border border-transparent bg-transparent px-1 py-1 text-center tabular-nums hover:border-neutral-300 focus:border-emerald-500 focus:outline-none dark:hover:border-neutral-700"
                          />
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
      {temAjuste && (
        <button
          type="button"
          onClick={() => atualizarRascunho((r) => ({ ...r, ajustes: {} }))}
          className="text-sm text-emerald-700 underline dark:text-emerald-400"
        >
          Voltar às sugestões calculadas
        </button>
      )}
    </Secao>
  );
}
