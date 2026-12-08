"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { numero, OPCOES_V2 } from "@/motor";
import { inteiro, percentual, reais, reaisCentavos } from "@/lib/formato";
import { NIVEIS_ABRANGENCIA, nivelAbrangencia } from "@/lib/mercados";
import { NOME_PORTE } from "@/empresa/cruzados";
import {
  ACAO_QUADRANTE,
  comoInvestir,
  ideiasCruzadas,
  porteDaEmpresa,
  ranking,
  type Avaliacao,
  type Empresa,
  type Proposta,
  type Resposta3,
} from "@/empresa/calculo";
import {
  INFO_OBJETIVO,
  NOME_ATIVO,
  NOME_PUBLICO,
  OBJETIVOS,
  PROTECAO_RISCO,
  PUBLICOS,
  PUBLICOS_DO_TIPO,
  type Objetivo,
} from "@/empresa/listas";
import { propostaDoPlano, propostasDeExemplo, propostaVazia } from "@/empresa/propostas";
import { atualizarEmpresa, useEmpresa } from "@/empresa/rascunho";
import { useMontado, useRascunho } from "@/jornada/rascunho";
import { montarPlano } from "@/plano/dados";
import { CAMPO_EMPRESA, curtoGeracao, curtoRenda, Pilulas } from "./Escolhas";
import { MapaAderencia } from "./Mapas";

const TITULO_OBJ = Object.fromEntries(OBJETIVOS.map((o) => [o, INFO_OBJETIVO[o].titulo])) as Record<Objetivo, string>;
const nota = (x: number | null) => (x === null ? "–" : x.toLocaleString("pt-BR", { maximumFractionDigits: 1 }));

function salvarProposta(p: Proposta) {
  atualizarEmpresa((r) => ({ ...r, propostas: r.propostas.map((x) => (x.id === p.id ? p : x)) }));
}
function incluir(ps: Proposta[]) {
  atualizarEmpresa((r) => ({
    ...r,
    propostas: [...r.propostas.filter((x) => !ps.some((p) => p.id === x.id)), ...ps],
  }));
}
function tirar(id: string) {
  atualizarEmpresa((r) => ({ ...r, propostas: r.propostas.filter((x) => x.id !== id) }));
}

export function Decisao() {
  const montado = useMontado();
  const { empresa: e, propostas } = useEmpresa();
  const detentor = useRascunho();
  const plano = useMemo(() => montarPlano(detentor), [detentor]);
  const avaliacoes = useMemo(() => ranking(e, propostas), [e, propostas]);
  const [aberta, setAberta] = useState<string | null>(null);
  const [escolhida, setEscolhida] = useState<string>("");

  if (!montado) return <div className="h-96 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-900" />;

  if (!e.objetivos.length)
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
        <p>Antes de avaliar propostas, defina a estratégia da sua marca. Leva poucos minutos.</p>
        <Link href="/empresa" className="inline-block rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white">
          Definir a estratégia
        </Link>
      </div>
    );

  const temPlano = plano.resultado.valorJusto > 0;
  const nova = () => {
    const p = propostaVazia();
    incluir([p]);
    setAberta(p.id);
  };
  const foco = avaliacoes.find((a) => a.proposta.id === escolhida) ?? avaliacoes[0];

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">1. Propostas em avaliação</h2>
        <p className="max-w-3xl text-neutral-600 dark:text-neutral-400">
          Cadastre as propostas que a empresa recebeu. Para cada uma, responda quatro perguntas sobre a aceitação dentro
          da empresa. O mapa e as recomendações se atualizam na hora.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={nova} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white">
            + Cadastrar proposta recebida
          </button>
          {temPlano && !propostas.some((p) => p.id === "plano-local") && (
            <button
              type="button"
              onClick={() => incluir([propostaDoPlano(plano)])}
              className="rounded-lg border border-emerald-600 px-4 py-2 font-medium text-emerald-700 dark:text-emerald-300"
            >
              + Trazer o plano montado neste navegador ({plano.perfil.nome || "detentor"})
            </button>
          )}
          {!propostas.some((p) => p.origem === "exemplo") && (
            <button
              type="button"
              onClick={() => incluir(propostasDeExemplo())}
              className="rounded-lg border border-neutral-300 px-4 py-2 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300"
            >
              Experimentar com 3 propostas fictícias
            </button>
          )}
        </div>
        {propostas.length === 0 && (
          <p className="rounded-xl border border-dashed border-neutral-300 p-6 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
            Nenhuma proposta ainda. Quando os detentores publicarem os planos na plataforma, eles poderão ser trazidos
            direto para cá.
          </p>
        )}
        <ol className="space-y-3">
          {avaliacoes.map((a, k) => (
            <CartaoProposta
              key={a.proposta.id}
              ordem={k + 1}
              a={a}
              e={e}
              aberta={aberta === a.proposta.id}
              alternar={() => setAberta(aberta === a.proposta.id ? null : a.proposta.id)}
            />
          ))}
        </ol>
      </section>

      {avaliacoes.length > 0 && (
        <>
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">2. Mapa de aderência</h2>
            <p className="max-w-3xl text-neutral-600 dark:text-neutral-400">
              No eixo horizontal, o quanto a proposta combina com a estratégia da marca. No vertical, o apoio que ela
              tem dentro da empresa. A resistência interna puxa a proposta para baixo e para a esquerda.
            </p>
            <div className="grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
              <MapaAderencia avaliacoes={avaliacoes} />
              <TabelaAderencia avaliacoes={avaliacoes} />
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">3. Como investir</h2>
            <div className="space-y-4">
              {avaliacoes.map((a, k) => (
                <ComoInvestirCartao key={a.proposta.id} ordem={k + 1} a={a} e={e} />
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">4. Investimentos cruzados</h2>
            <p className="max-w-3xl text-neutral-600 dark:text-neutral-400">
              O patrocínio abre um canal para a empresa oferecer o que já faz a quem está ao redor do patrocinado. As
              ideias cruzam o que a empresa pode oferecer com os públicos da proposta e vêm em ordem de quanto ajudam a
              estratégia da marca.
            </p>
            <label className="block max-w-md">
              <span className="text-sm font-medium">Proposta</span>
              <select
                value={foco?.proposta.id ?? ""}
                onChange={(x) => setEscolhida(x.target.value)}
                className={CAMPO_EMPRESA}
              >
                {avaliacoes.map((a, k) => (
                  <option key={a.proposta.id} value={a.proposta.id}>
                    {k + 1}. {a.proposta.nome || "Sem nome"}
                  </option>
                ))}
              </select>
            </label>
            {foco && <Cruzados a={foco} e={e} />}
          </section>

          <Resumo avaliacoes={avaliacoes} e={e} />
        </>
      )}
    </div>
  );
}

const PERGUNTAS_ACEITACAO: { chave: keyof Proposta["aceitacao"]; texto: string }[] = [
  { chave: "historico", texto: "A empresa já investiu nesta modalidade ou em projeto parecido?" },
  { chave: "combina", texto: "A proposta combina com o tipo de patrocínio que a empresa costuma fazer?" },
  { chave: "publicos", texto: "Clientes, colaboradores ou acionistas gostariam de ver a marca neste projeto?" },
  { chave: "resistencia", texto: "Há resistência interna ou risco de imagem com esta proposta?" },
];

function Tres({ valor, onValor }: { valor: Resposta3; onValor: (v: Resposta3) => void }) {
  const ops: [Resposta3, string][] = [
    ["sim", "Sim"],
    ["parte", "Em parte"],
    ["nao", "Não"],
  ];
  return (
    <div role="radiogroup" className="flex gap-1">
      {ops.map(([v, r]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={valor === v}
          onClick={() => onValor(valor === v ? "" : v)}
          className={`rounded-lg border px-3 py-1 text-sm ${valor === v ? "border-emerald-600 bg-emerald-600 text-white" : "border-neutral-300 dark:border-neutral-700"}`}
        >
          {r}
        </button>
      ))}
    </div>
  );
}

const ROTULO_ORIGEM: Record<Proposta["origem"], string> = {
  plano: "Plano Vale Patrocinar",
  manual: "Cadastrada",
  exemplo: "Exemplo fictício",
};

function CartaoProposta({
  ordem,
  a,
  e,
  aberta,
  alternar,
}: {
  ordem: number;
  a: Avaliacao;
  e: Empresa;
  aberta: boolean;
  alternar: () => void;
}) {
  const p = a.proposta;
  const mudar = (parcial: Partial<Proposta>) => salvarProposta({ ...p, ...parcial });
  const historicoBate = p.modalidade && e.historico.includes(p.modalidade);
  return (
    <li className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white">
          {ordem}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{p.nome || "Proposta sem nome"}</p>
          <p className="text-xs text-neutral-500">
            {[ROTULO_ORIGEM[p.origem], p.modalidade, p.abrangencia, a.preco ? reais(a.preco) + " por ano" : ""]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <span className="text-sm">{a.quadrante ?? "Responda a aceitação"}</span>
        <button type="button" onClick={alternar} className="text-sm text-emerald-700 underline dark:text-emerald-400">
          {aberta ? "Fechar" : "Editar"}
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {PERGUNTAS_ACEITACAO.map((q) => (
          <div key={q.chave} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              {q.texto}
              {q.chave === "historico" && historicoBate && (
                <span className="ml-1 text-emerald-700 dark:text-emerald-400">(a modalidade está no histórico)</span>
              )}
            </span>
            <Tres
              valor={p.aceitacao[q.chave]}
              onValor={(v) => mudar({ aceitacao: { ...p.aceitacao, [q.chave]: v } })}
            />
          </div>
        ))}
      </div>

      {aberta && (
        <div className="mt-5 space-y-4 border-t border-neutral-200 pt-4 dark:border-neutral-800">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium">Nome</span>
              <input value={p.nome} onChange={(x) => mudar({ nome: x.target.value })} className={CAMPO_EMPRESA} />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Tipo</span>
              <select
                value={p.tipo}
                onChange={(x) =>
                  mudar({
                    tipo: x.target.value,
                    publicos: p.publicos.length ? p.publicos : (PUBLICOS_DO_TIPO[x.target.value] ?? []),
                  })
                }
                className={CAMPO_EMPRESA}
              >
                <option value="">Escolha…</option>
                {(OPCOES_V2.propriedade ?? []).map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium">Modalidade</span>
              <input
                list="modalidades-proposta"
                value={p.modalidade}
                onChange={(x) => mudar({ modalidade: x.target.value })}
                className={CAMPO_EMPRESA}
              />
              <datalist id="modalidades-proposta">
                {(OPCOES_V2.modalidades ?? []).map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </label>
            <label className="block">
              <span className="text-sm font-medium">Até onde chega</span>
              <select
                value={p.abrangencia}
                onChange={(x) => mudar({ abrangencia: x.target.value })}
                className={CAMPO_EMPRESA}
              >
                <option value="">Escolha…</option>
                {NIVEIS_ABRANGENCIA.map((n) => (
                  <option key={n.opcao} value={n.opcao}>
                    {n.opcao}: {n.resumo}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium">Preço pedido por ano (R$)</span>
              <input
                inputMode="decimal"
                value={p.preco}
                onChange={(x) => mudar({ preco: x.target.value })}
                className={`${CAMPO_EMPRESA} tabular-nums`}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Cota oferecida</span>
              <input
                value={p.cota}
                onChange={(x) => mudar({ cota: x.target.value })}
                placeholder="Ex.: Master"
                className={CAMPO_EMPRESA}
              />
            </label>
          </div>
          <Campo rotulo="O que a proposta entrega">
            <Pilulas opcoes={OBJETIVOS} valor={p.entrega} onValor={(v) => mudar({ entrega: v })} nomes={TITULO_OBJ} />
          </Campo>
          <Campo rotulo="Valores da propriedade (até 3)">
            <Pilulas
              opcoes={OPCOES_V2.atributos ?? []}
              valor={p.atributos}
              onValor={(v) => mudar({ atributos: v })}
              limite={3}
            />
          </Campo>
          <Campo rotulo="Gerações do público (até 2)">
            <Pilulas
              opcoes={OPCOES_V2.geracoes ?? []}
              valor={p.geracoes}
              onValor={(v) => mudar({ geracoes: v })}
              limite={2}
              nomes={Object.fromEntries((OPCOES_V2.geracoes ?? []).map((g) => [g, curtoGeracao(g)]))}
            />
          </Campo>
          <Campo rotulo="Renda do público (até 2)">
            <Pilulas
              opcoes={OPCOES_V2.renda ?? []}
              valor={p.renda}
              onValor={(v) => mudar({ renda: v })}
              limite={2}
              nomes={Object.fromEntries((OPCOES_V2.renda ?? []).map((r) => [r, curtoRenda(r)]))}
            />
          </Campo>
          <Campo rotulo="Quem está ao redor do patrocinado">
            <Pilulas
              opcoes={PUBLICOS}
              valor={p.publicos}
              onValor={(v) => mudar({ publicos: v })}
              nomes={NOME_PUBLICO}
            />
          </Campo>
          <button
            type="button"
            onClick={() => window.confirm("Tirar esta proposta da avaliação?") && tirar(p.id)}
            className="text-sm text-red-700 underline dark:text-red-400"
          >
            Tirar da avaliação
          </button>
        </div>
      )}
    </li>
  );
}

function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{rotulo}</p>
      {children}
    </div>
  );
}

function TabelaAderencia({ avaliacoes }: { avaliacoes: Avaliacao[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-neutral-500">
          <tr className="border-b border-neutral-200 dark:border-neutral-800">
            <th className="py-2 pr-2">#</th>
            <th className="py-2 pr-2">Proposta</th>
            <th className="py-2 pr-2 text-right" title="Peso 2">
              Estratégia
            </th>
            <th className="py-2 pr-2 text-right">Valores</th>
            <th className="py-2 pr-2 text-right">Público</th>
            <th className="py-2 pr-2 text-right">Território</th>
            <th className="py-2 pr-2 text-right">Aceitação</th>
            <th className="py-2 pr-2 text-right">Resistência</th>
            <th className="py-2">Recomendação</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {avaliacoes.map((a, k) => (
            <tr key={a.proposta.id} className="border-b border-neutral-100 dark:border-neutral-900">
              <td className="py-2 pr-2">{k + 1}</td>
              <td className="py-2 pr-2">{a.proposta.nome || "Sem nome"}</td>
              <td className="py-2 pr-2 text-right">{nota(a.componentes.estrategia)}</td>
              <td className="py-2 pr-2 text-right">{nota(a.componentes.atributos)}</td>
              <td className="py-2 pr-2 text-right">{nota(a.componentes.publico)}</td>
              <td className="py-2 pr-2 text-right">{nota(a.componentes.territorio)}</td>
              <td className="py-2 pr-2 text-right">{nota(a.aceitacao)}</td>
              <td className="py-2 pr-2 text-right">{nota(a.rejeicao)}</td>
              <td className="py-2 font-medium">{a.quadrante ?? "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-neutral-500">
        Notas de 0 a 10. Adequação = (2 × estratégia + valores + público + território) ÷ 5, menos metade da resistência.
        Aceitação = média das três primeiras perguntas, menos a resistência. Corte dos quadrantes: 5. Sem dado, o item
        fica fora da média.
      </p>
    </div>
  );
}

function ComoInvestirCartao({ ordem, a, e }: { ordem: number; a: Avaliacao; e: Empresa }) {
  const c = comoInvestir(e, a.proposta);
  const orc = numero(e.orcamento);
  return (
    <article className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
      <h3 className="font-semibold">
        {ordem}. {a.proposta.nome || "Sem nome"}
        {a.quadrante && <span className="ml-2 font-normal text-neutral-500">· {a.quadrante}</span>}
      </h3>
      {a.quadrante && <p className="mt-1 text-sm">{ACAO_QUADRANTE[a.quadrante]}</p>}
      <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        <div className="space-y-2">
          <p className="font-medium">O que pedir na negociação</p>
          {c.pedir.length ? (
            <ul className="space-y-1">
              {c.pedir.map(({ objetivo, itens }) => (
                <li key={objetivo}>
                  <strong>{INFO_OBJETIVO[objetivo].titulo}:</strong>{" "}
                  {itens.length ? itens.join("; ") : "defina as contrapartidas na estratégia da marca"}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-neutral-600 dark:text-neutral-400">A proposta não entrega nenhum fator da estratégia.</p>
          )}
          {c.faltam.length > 0 && (
            <p className="text-amber-800 dark:text-amber-300">
              Não entrega: {c.faltam.map((o) => INFO_OBJETIVO[o].titulo).join(", ")}. Pergunte se dá para incluir.
            </p>
          )}
          {c.sobram.length > 0 && (
            <p className="text-neutral-600 dark:text-neutral-400">
              Entrega também {c.sobram.map((o) => INFO_OBJETIVO[o].titulo.toLowerCase()).join(", ")}, que a marca não
              busca: use como moeda de troca para baixar o preço.
            </p>
          )}
        </div>
        <div className="space-y-2">
          <p className="font-medium">Preço</p>
          <ul className="space-y-1">
            {a.preco > 0 && orc > 0 && (
              <li>
                {a.cabeNoOrcamento
                  ? `Cabe na verba anual (usa ${percentual(a.preco / orc)} dela).`
                  : `Passa da verba anual em ${percentual(a.preco / orc - 1)}.`}
              </li>
            )}
            {a.precoSobreValor !== null && (
              <li>
                Preço pedido {a.precoSobreValor > 1 ? "acima" : "abaixo"} do valor justo calculado pelo plano (
                {reais(a.proposta.valorJusto ?? 0)}): {percentual(Math.abs(a.precoSobreValor - 1))}{" "}
                {a.precoSobreValor > 1 ? "a mais. Negocie." : "a menos."}
              </li>
            )}
            {a.custoPorPessoa !== null && (
              <li>
                {reaisCentavos(a.custoPorPessoa)} por pessoa alcançada ({inteiro(a.proposta.pessoas ?? 0)} pessoas).
              </li>
            )}
            {!a.preco && <li className="text-neutral-500">Informe o preço pedido para comparar com a verba.</li>}
          </ul>
          {e.objetivos.includes("lei") && a.proposta.entrega.includes("lei") && (
            <p className="text-neutral-600 dark:text-neutral-400">
              Projeto com lei de incentivo: na lei federal, a dedução vale só para empresa no lucro real.
            </p>
          )}
        </div>
        {(e.riscos.length > 0 || e.servicos.length > 0) && (
          <div className="space-y-2 sm:col-span-2">
            <p className="font-medium">No contrato</p>
            <ul className="list-disc space-y-1 pl-5">
              {e.riscos.map((r) => (
                <li key={r}>
                  <strong>{r}:</strong> {PROTECAO_RISCO[r]}
                </li>
              ))}
              {e.servicos.length > 0 && <li>Serviços a exigir do patrocinado: {e.servicos.join("; ")}.</li>}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}

const INTERESSE: { v: "interessa" | "talvez" | "descartar"; r: string }[] = [
  { v: "interessa", r: "Interessa" },
  { v: "talvez", r: "Talvez" },
  { v: "descartar", r: "Descartar" },
];

function Cruzados({ a, e }: { a: Avaliacao; e: Empresa }) {
  const p = a.proposta;
  const ideias = ideiasCruzadas(e, p);
  if (!e.ativos.length)
    return (
      <p className="text-sm">
        Marque o que a empresa pode oferecer na etapa{" "}
        <Link href="/empresa" className="text-emerald-700 underline dark:text-emerald-400">
          “O que oferecer”
        </Link>{" "}
        da estratégia.
      </p>
    );
  if (!p.publicos.length)
    return <p className="text-sm">Edite a proposta e marque quem está ao redor do patrocinado.</p>;
  if (!ideias.length)
    return (
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Nenhuma ideia cruza {e.ativos.map((x) => NOME_ATIVO[x].toLowerCase()).join(", ")} com os públicos desta
        proposta. Experimente marcar outros públicos ou outros ativos.
      </p>
    );
  const marcar = (id: string, v: (typeof INTERESSE)[number]["v"]) => {
    const cruzados = { ...p.cruzados };
    if (cruzados[id] === v) delete cruzados[id];
    else cruzados[id] = v;
    salvarProposta({ ...p, cruzados });
  };
  const item = (i: (typeof ideias)[number]) => (
    <li
      key={i.id}
      className={`rounded-xl border p-4 ${p.cruzados[i.id] === "descartar" ? "border-neutral-200 opacity-50 dark:border-neutral-800" : "border-neutral-200 dark:border-neutral-800"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            {i.tipo} · {NOME_ATIVO[i.ativo]} para {NOME_PUBLICO[i.publico].toLowerCase()}
          </p>
          <p className="font-medium">{i.titulo}</p>
          <p className="text-xs text-neutral-500">
            {i.atende.length
              ? `Ajuda em: ${i.atende.map((o) => INFO_OBJETIVO[o].titulo).join(", ")}`
              : "Não ajuda diretamente nos fatores escolhidos"}{" "}
            · Medir por: {i.indicador.toLowerCase()}
          </p>
        </div>
        <div className="flex gap-1">
          {INTERESSE.map((x) => (
            <button
              key={x.v}
              type="button"
              aria-pressed={p.cruzados[i.id] === x.v}
              onClick={() => marcar(i.id, x.v)}
              className={`rounded-lg border px-2.5 py-1 text-xs ${p.cruzados[i.id] === x.v ? "border-emerald-600 bg-emerald-600 text-white" : "border-neutral-300 dark:border-neutral-700"}`}
            >
              {x.r}
            </button>
          ))}
        </div>
      </div>
    </li>
  );
  const porte = porteDaEmpresa(e);
  const viaveis = ideias.filter((i) => i.doPorte);
  const uteis = viaveis.filter((i) => i.relevancia > 0);
  const outras = viaveis.filter((i) => i.relevancia === 0);
  const deOutroPorte = ideias.filter((i) => !i.doPorte);
  const alemDoMercado =
    nivelAbrangencia(p.abrangencia) > nivelAbrangencia(e.mercado) && nivelAbrangencia(e.mercado) > 0;
  const grupo = (titulo: string, lista: typeof ideias) =>
    lista.length > 0 && (
      <details className="rounded-xl border border-dashed border-neutral-300 p-4 dark:border-neutral-700">
        <summary className="cursor-pointer text-sm font-medium">{titulo}</summary>
        <ul className="mt-3 space-y-3">{lista.map(item)}</ul>
      </details>
    );
  return (
    <div className="space-y-3">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Ideias ajustadas ao que a empresa oferece ({e.ativos.map((x) => NOME_ATIVO[x].toLowerCase()).join(", ")})
        {porte ? ` e ao porte do mercado onde ela atua (${NOME_PORTE[porte]})` : ""}.
        {alemDoMercado &&
          " A proposta chega além de onde a marca atua: aplique as ideias nas cidades e estados onde a marca já está, ou use-as para abrir mercado."}
      </p>
      {uteis.length > 0 || outras.length > 0 ? (
        <ul className="space-y-3">{(uteis.length ? uteis : outras).map(item)}</ul>
      ) : (
        <p className="text-sm">Nenhuma ideia viável para o porte da empresa com os públicos desta proposta.</p>
      )}
      {uteis.length > 0 &&
        grupo(
          outras.length === 1
            ? "Outra ideia, que não ajuda diretamente nos fatores escolhidos"
            : `Outras ${outras.length} ideias, que não ajudam diretamente nos fatores escolhidos`,
          outras,
        )}
      {grupo(
        `${deOutroPorte.length} ${deOutroPorte.length === 1 ? "ideia pensada" : "ideias pensadas"} para empresas de outro porte de mercado`,
        deOutroPorte,
      )}
    </div>
  );
}

function Resumo({ avaliacoes, e }: { avaliacoes: Avaliacao[]; e: Empresa }) {
  const focar = avaliacoes.filter((a) => a.quadrante === "Focar investimentos");
  const total = focar.reduce((s, a) => s + a.preco, 0);
  const orc = numero(e.orcamento);
  const escolhidas = avaliacoes.flatMap((a) =>
    ideiasCruzadas(e, a.proposta)
      .filter((i) => a.proposta.cruzados[i.id] === "interessa")
      .map((i) => ({ proposta: a.proposta.nome, ideia: i })),
  );
  return (
    <section className="space-y-4 rounded-2xl bg-emerald-50 p-6 dark:bg-emerald-950/50">
      <h2 className="text-2xl font-semibold">5. Resumo da decisão</h2>
      {focar.length ? (
        <p>
          Focar em <strong>{focar.map((a) => a.proposta.nome || "Sem nome").join(", ")}</strong>
          {total > 0 && (
            <>
              , somando {reais(total)} por ano
              {orc > 0 && ` (${percentual(total / orc)} da verba)`}
            </>
          )}
          .
        </p>
      ) : (
        <p>Nenhuma proposta está, por enquanto, no quadrante “Focar investimentos”.</p>
      )}
      {escolhidas.length > 0 && (
        <div>
          <p className="font-medium">Investimentos cruzados que interessam</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {escolhidas.map(({ proposta, ideia }) => (
              <li key={`${proposta}-${ideia.id}`}>
                {ideia.titulo} <span className="text-neutral-500">({proposta})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-lg border border-emerald-700 px-4 py-2 text-sm font-medium text-emerald-800 dark:text-emerald-200"
      >
        Imprimir ou salvar em PDF
      </button>
    </section>
  );
}
