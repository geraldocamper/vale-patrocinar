"use client";

import Link from "next/link";
import { useMemo } from "react";
import { numero, OPCOES_V2 } from "@/motor";
import { inteiro } from "@/lib/formato";
import { NIVEIS_ABRANGENCIA } from "@/lib/mercados";
import { posicaoEstrategica, quadranteEstrategico, type Empresa } from "@/empresa/calculo";
import {
  ATIVIDADES,
  ATIVOS,
  ATIVOS_DA_ATIVIDADE,
  CONTRAPARTIDAS,
  INFO_OBJETIVO,
  LIMITE_CONTRAPARTIDAS,
  MODELOS,
  NOME_ATIVO,
  OBJETIVOS,
  RISCOS,
  SERVICOS,
  type Objetivo,
} from "@/empresa/listas";
import { atualizarEmpresa, editarEmpresa, limparEmpresa, useEmpresa } from "@/empresa/rascunho";
import { useMontado } from "@/jornada/rascunho";
import { CAMPO_EMPRESA, curtoGeracao, curtoRenda, Titulo, UmaOpcao, VariasOpcoes } from "./Escolhas";
import { MapaEstrategico } from "./Mapas";

type EtapaId = "marca" | "dna" | "estrategia" | "contrapartidas" | "cuidados" | "ativos" | "resumo";
const ETAPAS: { id: EtapaId; nome: string }[] = [
  { id: "marca", nome: "Sua marca" },
  { id: "dna", nome: "DNA da marca" },
  { id: "estrategia", nome: "Estratégia" },
  { id: "contrapartidas", nome: "O que receber" },
  { id: "cuidados", nome: "Histórico e cuidados" },
  { id: "ativos", nome: "O que oferecer" },
  { id: "resumo", nome: "Resumo" },
];

type Tela =
  | {
      id:
        | "perfil"
        | "mercado"
        | "atributos"
        | "geracoes"
        | "renda"
        | "estrategia"
        | "historico"
        | "orcamento"
        | "ativos"
        | "resumo";
      etapa: EtapaId;
    }
  | { id: `fator-${Objetivo}`; etapa: "contrapartidas"; objetivo: Objetivo };

function montarTelas(e: Empresa): Tela[] {
  return [
    { id: "perfil", etapa: "marca" },
    { id: "mercado", etapa: "marca" },
    { id: "atributos", etapa: "dna" },
    { id: "geracoes", etapa: "dna" },
    { id: "renda", etapa: "dna" },
    { id: "estrategia", etapa: "estrategia" },
    ...e.objetivos.map((o) => ({ id: `fator-${o}` as const, etapa: "contrapartidas" as const, objetivo: o })),
    { id: "historico", etapa: "cuidados" },
    { id: "orcamento", etapa: "cuidados" },
    { id: "ativos", etapa: "ativos" },
    { id: "resumo", etapa: "resumo" },
  ];
}

function irPara(id: string) {
  atualizarEmpresa((r) => ({ ...r, tela: id }));
  window.scrollTo({ top: 0 });
}

const ABRANGENCIAS = NIVEIS_ABRANGENCIA.map((n) => n.opcao);
const DESCRICAO_ABRANGENCIA = Object.fromEntries(NIVEIS_ABRANGENCIA.map((n) => [n.opcao, n.resumo]));

export function JornadaEmpresa() {
  const montado = useMontado();
  const { empresa: e, tela: idTela } = useEmpresa();
  const telas = useMemo(() => montarTelas(e), [e]);
  const i = Math.max(
    0,
    telas.findIndex((t) => t.id === idTela),
  );
  const tela = telas[i];
  const etapa = ETAPAS.findIndex((x) => x.id === tela.etapa);

  if (!montado) return <div className="h-96 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-900" />;

  const bloqueio =
    tela.id === "perfil" && !e.nome.trim()
      ? "Informe o nome da empresa para continuar."
      : tela.id === "estrategia" && !e.objetivos.length
        ? "Escolha ao menos um fator."
        : "";

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <nav aria-label="Etapas" className="space-y-2">
        <p className="text-sm text-neutral-500">
          Etapa {etapa + 1} de {ETAPAS.length} ·{" "}
          <strong className="text-neutral-800 dark:text-neutral-200">{ETAPAS[etapa].nome}</strong>
        </p>
        <ol className="grid grid-cols-7 gap-1">
          {ETAPAS.map((x, k) => {
            const primeira = telas.find((t) => t.etapa === x.id);
            return (
              <li key={x.id}>
                <button
                  type="button"
                  disabled={!primeira}
                  onClick={() => primeira && irPara(primeira.id)}
                  title={x.nome}
                  aria-current={k === etapa ? "step" : undefined}
                  className={`block h-2 w-full rounded-full ${k < etapa ? "bg-emerald-600" : k === etapa ? "bg-emerald-400" : "bg-neutral-200 dark:bg-neutral-800"}`}
                >
                  <span className="sr-only">{x.nome}</span>
                </button>
                <span
                  className={`mt-1 hidden text-[11px] leading-tight sm:block ${k === etapa ? "font-medium text-emerald-700 dark:text-emerald-400" : "text-neutral-500"}`}
                >
                  {x.nome}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      <section aria-live="polite" className="min-h-[18rem] space-y-6">
        <TelaAtual tela={tela} e={e} />
      </section>

      {tela.id !== "resumo" && (
        <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-5 dark:border-neutral-800">
          {i > 0 && (
            <button
              type="button"
              onClick={() => irPara(telas[i - 1].id)}
              className="rounded-lg px-4 py-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
            >
              Voltar
            </button>
          )}
          {bloqueio && <span className="text-sm text-neutral-500">{bloqueio}</span>}
          <button
            type="button"
            disabled={Boolean(bloqueio)}
            onClick={() => irPara(telas[i + 1].id)}
            className="ml-auto rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Continuar
          </button>
        </div>
      )}

      <p className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-neutral-500">
        <span>As respostas ficam salvas neste navegador.</span>
        <button
          type="button"
          onClick={() =>
            window.confirm("Apagar as respostas e as propostas da empresa neste navegador?") && limparEmpresa()
          }
          className="underline hover:text-neutral-800 dark:hover:text-neutral-200"
        >
          Recomeçar do zero
        </button>
      </p>
    </div>
  );
}

function TelaAtual({ tela, e }: { tela: Tela; e: Empresa }) {
  if ("objetivo" in tela) return <TelaFator objetivo={tela.objetivo} e={e} />;
  switch (tela.id) {
    case "perfil":
      return (
        <>
          <Titulo ajuda="Em poucos passos, a sua empresa define o que quer do patrocínio esportivo. No fim, compara as propostas que recebe e encontra investimentos que vão além da cota.">
            Para começar, qual é a empresa?
          </Titulo>
          <label className="block">
            <span className="font-medium">Nome da empresa ou da marca</span>
            <input
              value={e.nome}
              onChange={(x) => editarEmpresa({ nome: x.target.value })}
              placeholder="Ex.: Padaria Pão Nosso"
              className={CAMPO_EMPRESA}
            />
          </label>
          <label className="block">
            <span className="font-medium">Atividade principal</span>{" "}
            <span className="text-sm text-neutral-500">(seção da CNAE)</span>
            <select
              value={e.atividade}
              onChange={(x) => editarEmpresa({ atividade: x.target.value })}
              className={CAMPO_EMPRESA}
            >
              <option value="">Escolha…</option>
              {ATIVIDADES.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <UmaOpcao
            rotulo="Para quem a empresa vende?"
            opcoes={MODELOS}
            valor={e.modelo}
            onValor={(v) => editarEmpresa({ modelo: v })}
          />
        </>
      );
    case "mercado":
      return (
        <>
          <Titulo ajuda="Use a mesma régua que os detentores usam para dizer até onde o projeto deles chega. Assim dá para comparar.">
            Onde a sua marca atua hoje?
          </Titulo>
          <UmaOpcao
            opcoes={ABRANGENCIAS}
            valor={e.mercado}
            onValor={(v) => editarEmpresa({ mercado: v })}
            descricoes={DESCRICAO_ABRANGENCIA}
          />
          <p className="text-xs text-neutral-500">
            Cortes de população: até 250 mil, de 250 mil a 900 mil e acima de 900 mil habitantes. Fontes: IBGE, Censo
            2022 e REGIC 2018.
          </p>
        </>
      );
    case "atributos":
      return (
        <>
          <Titulo ajuda="São os valores que a marca espera encontrar em quem patrocina. As propostas que compartilham esses valores ficam mais bem colocadas.">
            Quais valores a sua marca mais quer ver no patrocinado?
          </Titulo>
          <VariasOpcoes
            opcoes={OPCOES_V2.atributos ?? []}
            valor={e.atributos}
            onValor={(v) => editarEmpresa({ atributos: v })}
            limite={3}
          />
        </>
      );
    case "geracoes":
      return (
        <>
          <Titulo ajuda="Compare o público de hoje com o que a marca quer conquistar. Na comparação com as propostas, vale o público desejado.">
            Com quais gerações a sua marca quer se relacionar?
          </Titulo>
          <VariasOpcoes
            rotulo="Hoje, quem mais compra ou se relaciona com a marca"
            opcoes={OPCOES_V2.geracoes ?? []}
            valor={e.geracoesHoje}
            onValor={(v) => editarEmpresa({ geracoesHoje: v })}
            limite={2}
          />
          <VariasOpcoes
            rotulo="Quem a marca mais deseja conquistar agora"
            opcoes={OPCOES_V2.geracoes ?? []}
            valor={e.geracoesAlvo}
            onValor={(v) => editarEmpresa({ geracoesAlvo: v })}
            limite={2}
          />
        </>
      );
    case "renda":
      return (
        <>
          <Titulo ajuda="Classes de renda familiar mensal. Na comparação com as propostas, vale o público desejado.">
            E em renda, qual é o público da marca?
          </Titulo>
          <VariasOpcoes
            rotulo="Hoje"
            opcoes={OPCOES_V2.renda ?? []}
            valor={e.rendaHoje}
            onValor={(v) => editarEmpresa({ rendaHoje: v })}
            limite={2}
          />
          <VariasOpcoes
            rotulo="O que a marca deseja conquistar"
            opcoes={OPCOES_V2.renda ?? []}
            valor={e.rendaAlvo}
            onValor={(v) => editarEmpresa({ rendaAlvo: v })}
            limite={2}
          />
        </>
      );
    case "estrategia":
      return <TelaEstrategia e={e} />;
    case "historico":
      return <TelaHistorico e={e} />;
    case "orcamento":
      return (
        <>
          <Titulo ajuda="Quanto a empresa pode investir por ano em patrocínio esportivo, somando todas as propostas. Serve para indicar o que cabe no bolso.">
            Qual é a verba anual para patrocínio esportivo?
          </Titulo>
          <div className="flex max-w-md items-center gap-3">
            <span className="text-neutral-500">R$</span>
            <input
              inputMode="decimal"
              value={e.orcamento}
              onChange={(x) => editarEmpresa({ orcamento: x.target.value })}
              placeholder="0"
              className={`${CAMPO_EMPRESA} max-w-xs tabular-nums`}
            />
          </div>
          {numero(e.orcamento) >= 1000 && (
            <p className="text-sm text-neutral-500 tabular-nums">= {inteiro(numero(e.orcamento))} reais por ano</p>
          )}
          <p className="text-sm text-emerald-800 dark:text-emerald-300">
            Dica: se ainda não há verba definida, uma referência é partir da verba de marketing. Grandes empresas
            destinam, em média, 7,7% da receita ao marketing (Gartner, CMO Spend Survey 2025). No modelo Vale Patrocinar
            de 2015, a referência foi destinar cerca de 10% da verba de marketing ao esporte.
          </p>
        </>
      );
    case "ativos":
      return <TelaAtivos e={e} />;
    case "resumo":
      return <TelaResumo e={e} />;
  }
}

function TelaEstrategia({ e }: { e: Empresa }) {
  const posicao = posicaoEstrategica(e.objetivos);
  return (
    <>
      <Titulo ajuda="Escolha até 4 fatores, começando pelo mais importante. A ordem conta: o primeiro pesa mais na hora de comparar as propostas.">
        O que a sua marca espera do patrocínio?
      </Titulo>
      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="grid gap-2 sm:grid-cols-2">
          {OBJETIVOS.map((o) => {
            const k = e.objetivos.indexOf(o);
            const ativo = k >= 0;
            return (
              <button
                key={o}
                type="button"
                aria-pressed={ativo}
                disabled={!ativo && e.objetivos.length >= 4}
                onClick={() =>
                  editarEmpresa({
                    objetivos: ativo ? e.objetivos.filter((x) => x !== o) : [...e.objetivos, o],
                  })
                }
                className={`relative rounded-2xl border p-4 text-left transition disabled:opacity-40 ${
                  ativo
                    ? "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600 dark:bg-emerald-950"
                    : "border-neutral-300 hover:border-emerald-500 dark:border-neutral-700"
                }`}
              >
                <span className="block pr-8 font-semibold">{INFO_OBJETIVO[o].titulo}</span>
                <span className="mt-1 block text-sm text-neutral-600 dark:text-neutral-400">
                  {INFO_OBJETIVO[o].frase}
                </span>
                {ativo && (
                  <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
                    {k + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <figure className="space-y-2">
          <MapaEstrategico escolhidos={e.objetivos} posicao={posicao} nome={e.nome} />
          <figcaption className="text-xs text-neutral-500">
            {posicao
              ? `A sua marca fica no campo de ${quadranteEstrategico(posicao).toLowerCase()}: é a média dos fatores escolhidos.`
              : "Escolha os fatores para ver onde a sua marca fica no mapa."}
          </figcaption>
        </figure>
      </div>
    </>
  );
}

function TelaFator({ objetivo: o, e }: { objetivo: Objetivo; e: Empresa }) {
  const marcadas = e.contrapartidas[o] ?? [];
  const gravar = (v: string[]) => editarEmpresa({ contrapartidas: { ...e.contrapartidas, [o]: v } });
  const k = e.objetivos.indexOf(o);
  const interno = (campo: keyof Empresa["interno"], rotulo: string) => (
    <label className="block">
      <span className="text-sm font-medium">{rotulo}</span>
      <input
        inputMode="numeric"
        value={e.interno[campo]}
        onChange={(x) => editarEmpresa({ interno: { ...e.interno, [campo]: x.target.value } })}
        className={`${CAMPO_EMPRESA} tabular-nums`}
      />
    </label>
  );
  const pergunta =
    o === "mercados"
      ? "Qual é a principal necessidade da marca para chegar a novos mercados?"
      : o === "pd"
        ? "O que mais interessa à marca em pesquisa e desenvolvimento?"
        : o === "lei"
          ? "Quais leis de incentivo se encaixam no perfil da empresa?"
          : `Em ${INFO_OBJETIVO[o].titulo.toLowerCase()}, o que faz sentido receber?`;
  return (
    <>
      <p className="text-sm font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
        Fator {k + 1}: {INFO_OBJETIVO[o].titulo}
      </p>
      <Titulo ajuda="Marque o que a marca quer receber em troca. Isso vira a lista do que pedir na negociação.">
        {pergunta}
      </Titulo>
      <VariasOpcoes opcoes={CONTRAPARTIDAS[o]} valor={marcadas} onValor={gravar} limite={LIMITE_CONTRAPARTIDAS[o]} />
      {o === "lei" && (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Na lei federal (Lei 11.438/2006), só a empresa tributada pelo lucro real deduz o patrocínio do imposto de
          renda. As leis estaduais (ICMS) e municipais (ISS) têm regras próprias.
        </p>
      )}
      {o === "endomarketing" && (
        <div className="space-y-2">
          <p className="font-medium">Quantas pessoas a marca quer envolver em uma temporada?</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {interno("colaboradores", "Colaboradores hoje")}
            {interno("colaboradoresMeta", "Colaboradores a envolver")}
            {interno("fornecedores", "Fornecedores hoje")}
            {interno("fornecedoresMeta", "Fornecedores a envolver")}
            {interno("acionistas", "Acionistas hoje")}
            {interno("acionistasMeta", "Acionistas a envolver")}
          </div>
        </div>
      )}
      {o === "mercados" && (
        <>
          <UmaOpcao
            rotulo="Até onde a marca quer chegar?"
            opcoes={ABRANGENCIAS}
            valor={e.mercadoAlvo}
            onValor={(v) => editarEmpresa({ mercadoAlvo: v })}
            descricoes={DESCRICAO_ABRANGENCIA}
          />
          <label className="block">
            <span className="font-medium">Conte mais (opcional)</span>
            <textarea
              value={e.textoMercados}
              maxLength={280}
              rows={3}
              onChange={(x) => editarEmpresa({ textoMercados: x.target.value })}
              placeholder="Ex.: abrir lojas no interior do estado em 2027"
              className={CAMPO_EMPRESA}
            />
          </label>
        </>
      )}
      {o === "pd" && (
        <>
          <UmaOpcao
            rotulo="A marca espera retorno financeiro com P&D no curto prazo (durante o patrocínio e até 1 ano depois)?"
            opcoes={["Sim", "Não"]}
            valor={e.retornoPD}
            onValor={(v) => editarEmpresa({ retornoPD: v })}
          />
          <label className="block">
            <span className="font-medium">Conte mais (opcional)</span>
            <textarea
              value={e.textoPD}
              maxLength={280}
              rows={3}
              onChange={(x) => editarEmpresa({ textoPD: x.target.value })}
              placeholder="Ex.: testar um tecido novo com atletas de alto rendimento"
              className={CAMPO_EMPRESA}
            />
          </label>
        </>
      )}
    </>
  );
}

function TelaHistorico({ e }: { e: Empresa }) {
  const modalidades = OPCOES_V2.modalidades ?? [];
  return (
    <>
      <Titulo ajuda="O histórico ajuda a avaliar a aceitação de cada proposta dentro da empresa. Os cuidados viram cláusulas de proteção no contrato.">
        Histórico e cuidados da marca
      </Titulo>
      <div className="space-y-2">
        <p className="font-medium">Quais modalidades a marca já patrocinou ou patrocina?</p>
        <input
          list="modalidades-empresa"
          placeholder="Digite e escolha uma modalidade"
          className={CAMPO_EMPRESA}
          onChange={(x) => {
            const v = x.target.value;
            if (modalidades.includes(v) && !e.historico.includes(v)) {
              editarEmpresa({ historico: [...e.historico, v] });
              x.target.value = "";
            }
          }}
        />
        <datalist id="modalidades-empresa">
          {modalidades.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
        {e.historico.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {e.historico.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => editarEmpresa({ historico: e.historico.filter((x) => x !== m) })}
                className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-900 hover:bg-emerald-200 dark:bg-emerald-900 dark:text-emerald-100"
                aria-label={`Tirar ${m}`}
              >
                {m} ×
              </button>
            ))}
          </div>
        )}
      </div>
      <VariasOpcoes
        rotulo="Quais riscos preocupam a marca?"
        opcoes={RISCOS}
        valor={e.riscos}
        onValor={(v) => editarEmpresa({ riscos: v })}
      />
      <VariasOpcoes
        rotulo="Que serviços a marca espera do patrocinado, além das contrapartidas?"
        opcoes={SERVICOS}
        valor={e.servicos}
        onValor={(v) => editarEmpresa({ servicos: v })}
      />
    </>
  );
}

function TelaAtivos({ e }: { e: Empresa }) {
  const sugeridos = ATIVOS_DA_ATIVIDADE[e.atividade] ?? [];
  return (
    <>
      <Titulo ajuda="O patrocínio também abre um canal de negócios: fãs, atletas, clubes da rede e a comunidade podem virar clientes da empresa. Marque o que a empresa tem para oferecer a eles.">
        Além da verba, o que a empresa pode oferecer ao ecossistema do esporte?
      </Titulo>
      {sugeridos.length > 0 && e.ativos.length === 0 && (
        <button
          type="button"
          onClick={() => editarEmpresa({ ativos: sugeridos })}
          className="rounded-lg border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"
        >
          Marcar os sugeridos para a sua atividade
        </button>
      )}
      <VariasOpcoes
        opcoes={ATIVOS}
        valor={e.ativos}
        onValor={(v) => editarEmpresa({ ativos: v })}
        nomes={NOME_ATIVO}
        destaque={sugeridos}
      />
    </>
  );
}

function TelaResumo({ e }: { e: Empresa }) {
  const posicao = posicaoEstrategica(e.objetivos);
  const linha = (rotulo: string, itens: string[]) =>
    itens.length > 0 && (
      <div>
        <dt className="text-xs uppercase tracking-wide text-neutral-500">{rotulo}</dt>
        <dd>{itens.join(", ")}</dd>
      </div>
    );
  return (
    <div className="space-y-8">
      <Titulo ajuda="Este é o perfil que será comparado com as propostas. Você pode voltar a qualquer etapa pela barra de cima.">
        {e.nome ? `${e.nome}: o que buscamos no patrocínio` : "O que buscamos no patrocínio"}
      </Titulo>
      <div className="grid gap-6 sm:grid-cols-2">
        <figure className="space-y-2">
          <MapaEstrategico escolhidos={e.objetivos} posicao={posicao} nome={e.nome} />
          {posicao && (
            <figcaption className="text-sm text-neutral-600 dark:text-neutral-400">
              Posição da marca: campo de <strong>{quadranteEstrategico(posicao).toLowerCase()}</strong>.
            </figcaption>
          )}
        </figure>
        <dl className="space-y-3 text-sm">
          {linha("Valores", e.atributos)}
          {linha("Modelo de negócio", e.modelo ? [e.modelo] : [])}
          {linha("Onde atua", e.mercado ? [e.mercado] : [])}
          {linha("Gerações desejadas", (e.geracoesAlvo.length ? e.geracoesAlvo : e.geracoesHoje).map(curtoGeracao))}
          {linha("Renda desejada", (e.rendaAlvo.length ? e.rendaAlvo : e.rendaHoje).map(curtoRenda))}
          {linha("Verba anual", numero(e.orcamento) ? [`R$ ${inteiro(numero(e.orcamento))}`] : [])}
        </dl>
      </div>
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Estratégia e contrapartidas esperadas</h3>
        <ol className="space-y-2">
          {e.objetivos.map((o, k) => (
            <li key={o} className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
              <p className="font-medium">
                {k + 1}. {INFO_OBJETIVO[o].titulo}
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {(e.contrapartidas[o] ?? []).join("; ") || "Nenhuma contrapartida marcada."}
              </p>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-5 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => irPara("ativos")}
          className="rounded-lg px-4 py-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
        >
          Voltar
        </button>
        <Link
          href="/empresa/decisao"
          className="ml-auto rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700"
        >
          Avaliar propostas
        </Link>
      </div>
    </div>
  );
}
