"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  CHAVE_FATORES_ADICIONAIS,
  FATORES,
  MEDIANAS_ENGAJAMENTO,
  METODOLOGIA_ATUAL,
  NOME_FATOR,
  OPCOES_V2,
  taxaEngajamento,
  type Fator,
  type Respostas,
} from "@/motor";
import { inteiro, percentual, reais, reaisCentavos } from "@/lib/formato";
import { INFO_FATOR } from "@/jornada/fatores";
import { atualizarRascunho, limparRascunho, useMontado, useRascunho, type Rascunho } from "@/jornada/rascunho";
import { ETAPAS, montarTelas, visivel, type Origem, type Perfil, type Tela } from "@/jornada/telas";
import { rotuloDe, TEXTOS } from "@/jornada/textos";
import { montarPlano } from "@/plano/dados";
import { FatorIcone } from "../FatorIcone";
import { Ilustracao } from "../Ilustracao";
import { CAMPO, CampoJornada } from "./CampoJornada";

const ESCOLHA = ["2.01.30", "2.01.31", "2.01.32"];

/** Grava uma resposta (vazio apaga). */
function responder(codigo: string, valor: string) {
  atualizarRascunho((r) => {
    const respostas = { ...r.respostas };
    if (valor.trim() === "") delete respostas[codigo];
    else respostas[codigo] = valor;
    return { ...r, respostas };
  });
}
function anotar(codigo: string, o: Origem) {
  atualizarRascunho((r) => ({ ...r, origens: { ...r.origens, [codigo]: o } }));
}
function editarPerfil(campo: keyof Perfil, valor: string) {
  atualizarRascunho((r) => ({ ...r, perfil: { ...r.perfil, [campo]: valor } }));
}
function irPara(id: string) {
  atualizarRascunho((r) => ({ ...r, tela: id }));
  window.scrollTo({ top: 0 });
}

const codigosDa = (t: Tela): string[] => (t.tipo === "perguntas" || t.tipo === "multipla" ? t.codigos : []);

export function Jornada() {
  const montado = useMontado();
  const rascunho = useRascunho();
  const { respostas, perfil } = rascunho;
  const telas = useMemo(() => montarTelas(respostas, perfil), [respostas, perfil]);
  const i = Math.max(
    0,
    telas.findIndex((t) => t.id === rascunho.tela),
  );
  const tela = telas[i];
  const etapa = ETAPAS.findIndex((e) => e.id === tela.etapa);

  if (!montado) return <div className="h-96 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-900" />;

  const podeSeguir =
    tela.tipo === "perfil" ? perfil.nome.trim() !== "" : tela.tipo === "fatores" ? Boolean(respostas["2.01.30"]) : true;
  const motivo =
    tela.tipo === "perfil"
      ? "Informe o nome da entidade para continuar."
      : tela.tipo === "fatores"
        ? "Escolha ao menos um fator."
        : "";

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Progresso etapaAtual={etapa} telas={telas} />

      <section aria-live="polite" className="min-h-[18rem] space-y-6">
        <TelaAtual tela={tela} telas={telas} rascunho={rascunho} />
      </section>

      {tela.tipo !== "revisao" && (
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
          {!podeSeguir && <span className="text-sm text-neutral-500">{motivo}</span>}
          <button
            type="button"
            disabled={!podeSeguir}
            onClick={() => irPara(telas[i + 1].id)}
            className="ml-auto rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Continuar
          </button>
        </div>
      )}

      <p className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-neutral-500">
        <span>O rascunho fica salvo neste navegador.</span>
        <Link href="/detentor/avancado" className="underline hover:text-neutral-800 dark:hover:text-neutral-200">
          Ver todas as perguntas de uma vez (modo avançado)
        </Link>
        <button
          type="button"
          onClick={() => window.confirm("Apagar todas as respostas deste navegador?") && limparRascunho()}
          className="underline hover:text-neutral-800 dark:hover:text-neutral-200"
        >
          Recomeçar do zero
        </button>
      </p>
    </div>
  );
}

function Progresso({ etapaAtual, telas }: { etapaAtual: number; telas: Tela[] }) {
  return (
    <nav aria-label="Etapas" className="space-y-2">
      <p className="text-sm text-neutral-500">
        Etapa {etapaAtual + 1} de {ETAPAS.length} ·{" "}
        <strong className="text-neutral-800 dark:text-neutral-200">{ETAPAS[etapaAtual].nome}</strong>
      </p>
      <ol className="grid grid-cols-8 gap-1">
        {ETAPAS.map((e, k) => {
          const primeira = telas.find((t) => t.etapa === e.id);
          return (
            <li key={e.id}>
              <button
                type="button"
                disabled={!primeira}
                onClick={() => primeira && irPara(primeira.id)}
                title={e.nome}
                aria-current={k === etapaAtual ? "step" : undefined}
                className={`block h-2 w-full rounded-full ${k < etapaAtual ? "bg-emerald-600" : k === etapaAtual ? "bg-emerald-400" : "bg-neutral-200 dark:bg-neutral-800"}`}
              >
                <span className="sr-only">{e.nome}</span>
              </button>
              <span
                className={`mt-1 hidden text-[11px] leading-tight sm:block ${k === etapaAtual ? "font-medium text-emerald-700 dark:text-emerald-400" : "text-neutral-500"}`}
              >
                {e.nome}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function TelaAtual({ tela, telas, rascunho }: { tela: Tela; telas: Tela[]; rascunho: Rascunho }) {
  switch (tela.tipo) {
    case "perfil":
      return <TelaPerfil perfil={rascunho.perfil} />;
    case "redes":
      return <TelaRedes respostas={rascunho.respostas} perfil={rascunho.perfil} />;
    case "fatores":
      return <TelaFatores respostas={rascunho.respostas} />;
    case "fator":
      return <TelaFator fator={tela.fator} respostas={rascunho.respostas} />;
    case "multipla":
      return <TelaMultipla tela={tela} respostas={rascunho.respostas} />;
    case "perguntas":
      return <TelaPerguntas tela={tela} rascunho={rascunho} />;
    case "revisao":
      return <TelaRevisao rascunho={rascunho} telas={telas} />;
  }
}

function Titulo({ children, ajuda }: { children: React.ReactNode; ajuda?: string }) {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-semibold leading-snug">{children}</h2>
      {ajuda && <p className="text-neutral-600 dark:text-neutral-400">{ajuda}</p>}
    </div>
  );
}

function TelaPerfil({ perfil }: { perfil: Perfil }) {
  return (
    <>
      <Titulo ajuda="Vamos montar, juntos, o plano de patrocínio da sua entidade. São perguntas curtas, uma de cada vez. Quando não souber uma resposta, marque “não sei” e siga em frente.">
        Para começar, como se chama a sua entidade?
      </Titulo>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="font-medium">Nome da entidade</span>
          <input
            value={perfil.nome}
            onChange={(e) => editarPerfil("nome", e.target.value)}
            placeholder="Ex.: Associação Esportiva Vila Nova"
            className={CAMPO}
          />
        </label>
        <label className="block">
          <span className="font-medium">Site oficial</span> <span className="text-sm text-neutral-500">(se tiver)</span>
          <input
            value={perfil.site}
            onChange={(e) => editarPerfil("site", e.target.value)}
            placeholder="www.suaentidade.org.br"
            className={CAMPO}
          />
        </label>
        <label className="block">
          <span className="font-medium">CNPJ</span> <span className="text-sm text-neutral-500">(opcional)</span>
          <input
            value={perfil.cnpj}
            onChange={(e) => editarPerfil("cnpj", e.target.value)}
            inputMode="numeric"
            placeholder="00.000.000/0000-00"
            className={CAMPO}
          />
        </label>
      </div>
    </>
  );
}

const REDES: { codigo: string; nome: string; exemplo: string }[] = [
  { codigo: "2.01.22", nome: "Instagram", exemplo: "@suaentidade" },
  { codigo: "2.01.24", nome: "YouTube", exemplo: "@suaentidade" },
  { codigo: "2.01.23", nome: "TikTok", exemplo: "@suaentidade" },
  { codigo: "2.01.21", nome: "Facebook", exemplo: "facebook.com/suaentidade" },
  { codigo: "2.01.20", nome: "X (antigo Twitter)", exemplo: "@suaentidade" },
  { codigo: "2.01.25", nome: "Twitch", exemplo: "twitch.tv/suaentidade" },
  { codigo: "2.01.26", nome: "Flickr", exemplo: "flickr.com/suaentidade" },
];

function TelaRedes({ respostas, perfil }: { respostas: Respostas; perfil: Perfil }) {
  return (
    <>
      <Titulo ajuda="Preencha só as redes que a entidade usa. Mais à frente, perguntaremos os números de cada uma delas, e só delas.">
        Onde a sua entidade está nas redes sociais?
      </Titulo>
      <div className="grid gap-4 sm:grid-cols-2">
        {REDES.map((r) => (
          <label key={r.codigo} className="block">
            <span className="font-medium">{r.nome}</span>
            <input
              value={String(respostas[r.codigo] ?? "")}
              onChange={(e) => responder(r.codigo, e.target.value)}
              placeholder={r.exemplo}
              className={CAMPO}
            />
          </label>
        ))}
        <label className="block">
          <span className="font-medium">Outra plataforma de vídeo</span>
          <input
            value={perfil.outraPlataforma}
            onChange={(e) => editarPerfil("outraPlataforma", e.target.value)}
            placeholder="Ex.: Kwai"
            className={CAMPO}
          />
        </label>
      </div>
    </>
  );
}

function TelaFatores({ respostas }: { respostas: Respostas }) {
  const escolhidos = ESCOLHA.map((c) => FATORES.find((f) => NOME_FATOR[f] === respostas[c])).filter((f): f is Fator =>
    Boolean(f),
  );
  const gravar = (lista: Fator[]) =>
    atualizarRascunho((r) => {
      const novo = { ...r.respostas };
      ESCOLHA.forEach((c, k) => {
        if (lista[k]) novo[c] = NOME_FATOR[lista[k]];
        else delete novo[c];
      });
      const extras = String(novo[CHAVE_FATORES_ADICIONAIS] ?? "")
        .split(";")
        .map((s) => s.trim())
        .filter((s) => s && !lista.some((f) => NOME_FATOR[f] === s));
      if (extras.length) novo[CHAVE_FATORES_ADICIONAIS] = extras.join("; ");
      else delete novo[CHAVE_FATORES_ADICIONAIS];
      return { ...r, respostas: novo };
    });
  const alternar = (f: Fator) => {
    if (escolhidos.includes(f)) gravar(escolhidos.filter((x) => x !== f));
    else if (escolhidos.length < 3) gravar([...escolhidos, f]);
  };

  return (
    <>
      <Titulo ajuda="Escolha de 1 a 3, começando pelo mais forte. As próximas perguntas serão só sobre os fatores que você escolher, e o valor do patrocínio é calculado a partir deles.">
        O que a sua entidade entrega de melhor para uma marca?
      </Titulo>
      <div className="grid gap-3 sm:grid-cols-2">
        {FATORES.map((f) => {
          const ordem = escolhidos.indexOf(f);
          const ativo = ordem >= 0;
          const info = INFO_FATOR[f];
          return (
            <button
              key={f}
              type="button"
              aria-pressed={ativo}
              disabled={!ativo && escolhidos.length >= 3}
              onClick={() => alternar(f)}
              className={`relative flex gap-4 rounded-2xl border p-4 text-left transition disabled:opacity-40 ${
                ativo
                  ? "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600 dark:bg-emerald-950"
                  : "border-neutral-300 hover:border-emerald-500 dark:border-neutral-700"
              }`}
            >
              <FatorIcone
                fator={f}
                className={`h-12 w-12 shrink-0 ${ativo ? "text-emerald-600" : "text-neutral-400"}`}
              />
              <span className="space-y-1">
                <span className="block font-semibold">{info.titulo}</span>
                <span className="block text-sm text-neutral-600 dark:text-neutral-400">{info.frase}</span>
                <span className="block text-xs text-neutral-500">Ex.: {info.exemplos.join("; ")}</span>
              </span>
              {ativo && (
                <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
                  {ordem + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

function TelaFator({ fator, respostas }: { fator: Fator; respostas: Respostas }) {
  const info = INFO_FATOR[fator];
  const escolhidos = ESCOLHA.map((c) => respostas[c]);
  const ordem = escolhidos.indexOf(NOME_FATOR[fator]);
  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 sm:flex-row dark:border-emerald-900 dark:bg-emerald-950/40">
      <FatorIcone fator={fator} className="h-20 w-20 shrink-0 text-emerald-600" />
      <div className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
          {ordem >= 0 ? `Fator ${ordem + 1}` : "Fator acrescentado"}
        </p>
        <h2 className="text-2xl font-semibold">{info.titulo}</h2>
        <p>{info.frase}</p>
        <p className="text-sm text-neutral-700 dark:text-neutral-300">
          <strong>Para a marca, serve para:</strong> {info.uso}
        </p>
        <p className="text-sm text-neutral-700 dark:text-neutral-300">
          <strong>Exemplos de entrega:</strong> {info.exemplos.join("; ")}.
        </p>
        <p className="text-sm text-neutral-500">A seguir, perguntas sobre o que vocês têm para entregar neste fator.</p>
      </div>
    </div>
  );
}

function TelaMultipla({ tela, respostas }: { tela: Extract<Tela, { tipo: "multipla" }>; respostas: Respostas }) {
  const opcoes = OPCOES_V2[tela.lista] ?? [];
  const marcadas = tela.codigos.map((c) => String(respostas[c] ?? "")).filter(Boolean);
  const gravar = (lista: string[]) =>
    atualizarRascunho((r) => {
      const novo = { ...r.respostas };
      tela.codigos.forEach((c, k) => {
        if (lista[k]) novo[c] = lista[k];
        else delete novo[c];
      });
      return { ...r, respostas: novo };
    });
  const cheio = marcadas.length >= tela.codigos.length;
  return (
    <>
      <Titulo ajuda={tela.ajuda}>{tela.titulo}</Titulo>
      <div className="grid gap-2 sm:grid-cols-2">
        {opcoes.map((o) => {
          const ativo = marcadas.includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={ativo}
              disabled={!ativo && cheio}
              onClick={() => gravar(ativo ? marcadas.filter((m) => m !== o) : [...marcadas, o])}
              className={`rounded-xl border px-4 py-3 text-left text-sm transition disabled:opacity-40 ${
                ativo
                  ? "border-emerald-600 bg-emerald-50 font-medium ring-1 ring-emerald-600 dark:bg-emerald-950"
                  : "border-neutral-300 hover:border-emerald-500 dark:border-neutral-700"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
      <p className="text-sm text-neutral-500">
        {marcadas.length} de {tela.codigos.length} escolhidas.
      </p>
    </>
  );
}

const REDE_DO_ENGAJAMENTO: Record<string, { nome: string; mediana: number }> = {
  "2.06.16": { nome: "X", mediana: MEDIANAS_ENGAJAMENTO.x },
  "2.06.20": { nome: "Instagram", mediana: MEDIANAS_ENGAJAMENTO.instagram },
  "2.06.24": { nome: "TikTok", mediana: MEDIANAS_ENGAJAMENTO.tiktok },
  "2.06.29": { nome: "Facebook", mediana: MEDIANAS_ENGAJAMENTO.facebook },
};

function TelaPerguntas({ tela, rascunho }: { tela: Extract<Tela, { tipo: "perguntas" }>; rascunho: Rascunho }) {
  const { respostas, perfil, origens } = rascunho;
  const codigos = tela.codigos.filter((c) => visivel(c, respostas, perfil));
  const sozinha = codigos.length === 1 && !tela.titulo;
  const ilustracao = tela.ilustracao ?? (codigos.length === 1 ? TEXTOS[codigos[0]]?.ilustracao : undefined);
  return (
    <>
      {tela.titulo && <Titulo ajuda={tela.ajuda}>{tela.titulo}</Titulo>}
      <div className={ilustracao ? "grid items-start gap-6 sm:grid-cols-[1fr_14rem]" : ""}>
        <div className="space-y-8">
          {codigos.map((c) => (
            <CampoJornada
              key={c}
              codigo={c}
              valor={respostas[c]}
              origem={origens[c]}
              principal={sozinha}
              onValor={(v) => responder(c, v)}
              onOrigem={(o) => anotar(c, o)}
            />
          ))}
          {tela.engajamento && <Engajamento codigo={tela.engajamento} respostas={respostas} />}
        </div>
        {ilustracao && (
          <figure className="order-first sm:order-last">
            <Ilustracao id={ilustracao} className="mx-auto" />
            <figcaption className="mt-1 text-center text-xs text-neutral-500">
              Em verde, onde entra a marca do patrocinador.
            </figcaption>
          </figure>
        )}
      </div>
    </>
  );
}

function Engajamento({ codigo, respostas }: { codigo: string; respostas: Respostas }) {
  const rede = REDE_DO_ENGAJAMENTO[codigo];
  const taxa = taxaEngajamento(METODOLOGIA_ATUAL, codigo, respostas);
  if (!rede || taxa === 0) return null;
  const vezes = taxa / rede.mediana;
  const limite = METODOLOGIA_ATUAL.validacao?.engajamentoMaximoVezesMediana ?? 10;
  const fmt = (x: number) => `${(x * 100).toLocaleString("pt-BR", { maximumFractionDigits: 3 })}%`;
  return (
    <div
      className={`rounded-xl border p-4 text-sm ${vezes > limite ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950" : "border-neutral-200 dark:border-neutral-800"}`}
    >
      <p>
        Taxa de engajamento por post: <strong>{fmt(taxa)}</strong>. A mediana do {rede.nome} é {fmt(rede.mediana)}
        {vezes >= 1
          ? `; vocês estão ${vezes.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} vezes acima.`
          : "; vocês estão abaixo da mediana."}
      </p>
      {vezes > limite && (
        <p className="mt-2 text-amber-800 dark:text-amber-300">
          Está mais de {limite} vezes acima da mediana. Confira se as interações são da última temporada e se os posts
          são do mesmo período.
        </p>
      )}
      <p className="mt-2 text-xs text-neutral-500">
        Fonte da mediana: Rival IQ, 2025 Social Media Industry Benchmark Report.
      </p>
    </div>
  );
}

function TelaRevisao({ rascunho, telas }: { rascunho: Rascunho; telas: Tela[] }) {
  const plano = useMemo(() => montarPlano(rascunho), [rascunho]);
  const { resultado: r, confiabilidade: conf } = plano;
  const { respostas, perfil, origens } = rascunho;
  const telaDe = (codigo: string) =>
    telas.find((t) => codigosDa(t).includes(codigo) || (t.tipo === "perguntas" && t.engajamento === codigo));

  const emBranco = telas.flatMap((t) =>
    codigosDa(t)
      .filter((c) => visivel(c, respostas, perfil))
      .filter((c) => (respostas[c] ?? "") === "" && !origens[c]?.naoSei)
      .map((c) => ({ c, tela: t.id })),
  );
  const semFonte = r.contribuicoes.filter((c) => !origens[c.codigo]?.fonte?.trim()).slice(0, 3);
  const naoEscolhidos = FATORES.filter((f) => !r.fatoresEscolhidos.includes(f));
  const extras = String(respostas[CHAVE_FATORES_ADICIONAIS] ?? "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  const acrescentar = (f: Fator) => {
    responder(CHAVE_FATORES_ADICIONAIS, [...extras, NOME_FATOR[f]].join("; "));
    irPara(`fator-${f}`);
  };
  const retirar = (f: Fator) =>
    responder(CHAVE_FATORES_ADICIONAIS, extras.filter((e) => e !== NOME_FATOR[f]).join("; "));

  return (
    <div className="space-y-8">
      <Titulo ajuda="Confira o resultado antes de montar o plano. Você pode voltar a qualquer pergunta pelos links abaixo ou pela barra de etapas.">
        {perfil.nome ? `${perfil.nome}: ` : ""}quanto vale o seu patrocínio
      </Titulo>

      <div className="grid gap-4 sm:grid-cols-3">
        <Numero rotulo="Valor justo anual" valor={reais(r.valorJusto)} destaque />
        <Numero
          rotulo="Pessoas alcançadas"
          valor={inteiro(r.pessoas)}
          nota={`${inteiro(r.impactos)} impactos no total`}
        />
        <Numero rotulo="Custo por pessoa alcançada" valor={r.pessoas ? reaisCentavos(r.custoPerCapita) : "–"} />
      </div>

      <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
        <h3 className="font-semibold">
          Confiabilidade das informações:{" "}
          <span
            className={
              conf.nivel === "Alta" ? "text-emerald-700" : conf.nivel === "Média" ? "text-amber-700" : "text-red-700"
            }
          >
            {conf.nivel}
          </span>
        </h3>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
          <div className="h-full bg-emerald-600" style={{ width: `${Math.round(conf.indice * 100)}%` }} />
        </div>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          {percentual(conf.indice)} do valor está apoiado em números com fonte informada. As marcas confiam mais em
          planos com fonte.
        </p>
        {semFonte.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm">
            {semFonte.map((c) => {
              const t = telaDe(c.codigo);
              return (
                <li key={c.codigo}>
                  {rotuloDe(c.codigo)} ({reais(c.valor)}){" "}
                  {t && (
                    <button
                      type="button"
                      onClick={() => irPara(t.id)}
                      className="text-emerald-700 underline dark:text-emerald-400"
                    >
                      informar a fonte
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {r.alertas.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm dark:border-amber-800 dark:bg-amber-950">
          <h3 className="mb-2 font-semibold">Respostas a conferir</h3>
          <ul className="space-y-2">
            {r.alertas.map((a, k) => {
              const t = a.codigo ? telaDe(a.codigo) : undefined;
              return (
                <li key={k}>
                  {legivel(a.mensagem)}{" "}
                  {t && (
                    <button
                      type="button"
                      onClick={() => irPara(t.id)}
                      className="text-emerald-800 underline dark:text-emerald-300"
                    >
                      corrigir
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-lg font-semibold">De onde vem o valor</h3>
        {plano.fatores.map((f) => (
          <div
            key={f.fator}
            className="flex items-center gap-4 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
          >
            <FatorIcone fator={f.fator} className="h-10 w-10 shrink-0 text-emerald-600" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">{f.titulo}</span>
                <span className="tabular-nums">{reais(f.valor)}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div className="h-full bg-emerald-600" style={{ width: `${Math.round(f.participacao * 100)}%` }} />
              </div>
              <p className="mt-1 text-xs text-neutral-500">
                {percentual(f.participacao)} do valor
                {f.pessoas > 0 ? ` · ${inteiro(f.pessoas)} pessoas` : " · público já contado em outro fator"}
                {f.valor === 0 && " · sem respostas com valor ainda"}
                {extras.includes(NOME_FATOR[f.fator]) && (
                  <>
                    {" · "}
                    <button type="button" onClick={() => retirar(f.fator)} className="underline">
                      retirar
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        ))}
        {r.bonusPD > 0 && (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Mais {reais(r.bonusPD)} de bônus por abrir a entidade à inovação das marcas (P&D).
          </p>
        )}
        {naoEscolhidos.length > 0 && (
          <details className="rounded-xl border border-dashed border-neutral-300 p-4 text-sm dark:border-neutral-700">
            <summary className="cursor-pointer font-medium">Tem mais algum fator forte? Acrescente ao plano</summary>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
              Cada fator acrescentado traz as perguntas dele e passa a contar no valor.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {naoEscolhidos.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => acrescentar(f)}
                  className="rounded-full border border-neutral-300 px-3 py-1 hover:border-emerald-500 dark:border-neutral-700"
                >
                  + {INFO_FATOR[f].titulo}
                </button>
              ))}
            </div>
          </details>
        )}
      </div>

      {emBranco.length > 0 && (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Ficaram {emBranco.length} {emBranco.length === 1 ? "pergunta" : "perguntas"} em branco. Cada resposta pode
          aumentar o valor.{" "}
          <button
            type="button"
            onClick={() => irPara(emBranco[0].tela)}
            className="text-emerald-700 underline dark:text-emerald-400"
          >
            Ir para a primeira
          </button>
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-5 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => irPara(telas[telas.length - 2].id)}
          className="rounded-lg px-4 py-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
        >
          Voltar
        </button>
        <Link
          href="/detentor/plano"
          aria-disabled={r.valorJusto === 0}
          className={`ml-auto rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700 ${r.valorJusto === 0 ? "pointer-events-none opacity-40" : ""}`}
        >
          Montar o plano de patrocínio
        </Link>
      </div>
    </div>
  );
}

const REDES_NO_ALERTA: Record<string, string> = {
  TWITTER: "X",
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  "TIK TOK": "TikTok",
  YOUTUBE: "YouTube",
};
/** Alertas do motor citam códigos e nomes em maiúsculas; troca pelos nomes que o detentor viu. */
const legivel = (m: string) =>
  m
    .replace(/\b\d\.\d{2}\.\d{2}\b/g, (c) => `“${rotuloDe(c)}”`)
    .replace(/\b(TWITTER|INSTAGRAM|FACEBOOK|TIK TOK|YOUTUBE)\b/g, (r) => REDES_NO_ALERTA[r]);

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
      <div className="mt-1 text-2xl font-semibold tabular-nums">{valor}</div>
      {nota && <div className={`mt-1 text-xs ${destaque ? "text-emerald-100" : "text-neutral-500"}`}>{nota}</div>}
    </div>
  );
}
