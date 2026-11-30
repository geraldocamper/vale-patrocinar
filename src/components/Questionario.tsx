"use client";

import { useEffect, useMemo, useState } from "react";
import {
  calcularValuation,
  METODOLOGIA_ATUAL,
  NOME_CATEGORIA,
  taxaEngajamento,
  type Categoria,
  type Pergunta,
  type Respostas,
} from "@/motor";
import { campoDa, frase } from "@/lib/campos";
import { percentual, reais } from "@/lib/formato";
import type { CasoExemplo } from "@/lib/casos";
import { Relatorio } from "./Relatorio";

const ORDEM: Categoria[] = [
  "geral",
  "visibilidade",
  "digital",
  "receitas",
  "premium",
  "comunidade",
  "esg",
  "endomarketing",
  "propriedades",
];
const CHAVE = "vale-patrocinar:respostas";

export function Questionario({ exemplos }: { exemplos: Pick<CasoExemplo, "slug" | "sigla" | "respostas">[] }) {
  const [respostas, setRespostas] = useState<Respostas>({});
  const [aba, setAba] = useState<Categoria>("geral");
  const [verRelatorio, setVerRelatorio] = useState(false);

  useEffect(() => {
    const salvo = localStorage.getItem(CHAVE);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restaura rascunho salvo no navegador
    if (salvo) setRespostas(JSON.parse(salvo));
  }, []);
  useEffect(() => {
    localStorage.setItem(CHAVE, JSON.stringify(respostas));
  }, [respostas]);

  const resultado = useMemo(() => calcularValuation(METODOLOGIA_ATUAL, respostas), [respostas]);
  const porCategoria = useMemo(() => {
    const g = new Map<Categoria, Pergunta[]>();
    for (const p of METODOLOGIA_ATUAL.perguntas.filter((q) => !q.inativa)) g.set(p.categoria, [...(g.get(p.categoria) ?? []), p]);
    return g;
  }, []);
  const respondidas = (c: Categoria) =>
    (porCategoria.get(c) ?? []).filter((p) => respostas[p.codigo] !== undefined && respostas[p.codigo] !== "").length;

  const definir = (codigo: string, valor: string) => setRespostas((r) => ({ ...r, [codigo]: valor }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="text-neutral-500">Carregar exemplo real:</span>
        {exemplos.map((e) => (
          <button
            key={e.slug}
            onClick={() => setRespostas(e.respostas)}
            className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            {e.sigla}
          </button>
        ))}
        <button
          onClick={() => confirmarLimpar() && setRespostas({})}
          className="ml-auto text-neutral-500 underline hover:text-neutral-800"
        >
          Limpar respostas
        </button>
      </div>

      <nav className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3 dark:border-neutral-800">
        {ORDEM.map((c) => (
          <button
            key={c}
            onClick={() => setAba(c)}
            className={`rounded-full px-3 py-1 text-sm ${aba === c ? "bg-emerald-600 text-white" : "bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800"}`}
          >
            {NOME_CATEGORIA[c]}{" "}
            <span className="opacity-70">
              {respondidas(c)}/{porCategoria.get(c)?.length ?? 0}
            </span>
          </button>
        ))}
      </nav>

      <ol className="space-y-5">
        {(porCategoria.get(aba) ?? []).map((p) => (
          <li key={p.codigo}>
            <Questao p={p} valor={respostas[p.codigo]} respostas={respostas} onChange={(v) => definir(p.codigo, v)} />
          </li>
        ))}
      </ol>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
        <div>
          <div className="text-xs uppercase text-neutral-500">Valor justo parcial</div>
          <div className="text-xl font-semibold tabular-nums">{reais(resultado.valorJusto)}</div>
        </div>
        <div className="text-sm text-neutral-500">
          Índice Geral {percentual(resultado.indices.geral)}
          {resultado.alertas.length > 0 && (
            <span className="ml-3 text-amber-700 dark:text-amber-400">
              {resultado.alertas.length} {resultado.alertas.length === 1 ? "resposta a conferir" : "respostas a conferir"}
            </span>
          )}
        </div>
        <button
          onClick={() => setVerRelatorio((v) => !v)}
          className="ml-auto rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700"
        >
          {verRelatorio ? "Ocultar relatório" : "Ver relatório"}
        </button>
      </div>

      {verRelatorio && (
        <div className="rounded-2xl border border-neutral-200 p-6 dark:border-neutral-800">
          <Relatorio resultado={resultado} titulo={`Seu valuation (metodologia ${resultado.versao})`} />
        </div>
      )}
    </div>
  );
}

function confirmarLimpar() {
  return window.confirm("Apagar todas as respostas deste navegador?");
}

function Questao({
  p,
  valor,
  respostas,
  onChange,
}: {
  p: Pergunta;
  valor: Respostas[string];
  respostas: Respostas;
  onChange: (v: string) => void;
}) {
  const id = `q-${p.codigo}`;
  const v = valor === undefined || valor === null ? "" : String(valor);
  const rotulo = (
    <label htmlFor={id} className="block text-sm font-medium">
      <span className="mr-2 font-mono text-xs text-neutral-400">{p.codigo}</span>
      {frase(p.texto)}
    </label>
  );
  const ajuda = p.explicacao ? <p className="mt-1 text-xs text-neutral-500">{p.explicacao}</p> : null;
  const classe =
    "mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900";

  if (p.regra.tipo === "engajamento") {
    const t = taxaEngajamento(METODOLOGIA_ATUAL, p.codigo, respostas);
    return (
      <div>
        {rotulo}
        <p className="mt-2 text-sm">
          Calculada: <strong>{(t * 100).toLocaleString("pt-BR", { maximumFractionDigits: 3 })}%</strong> por post
          (engajamento ÷ seguidores ÷ posts).
        </p>
      </div>
    );
  }

  const campo = campoDa(p);
  return (
    <div>
      {rotulo}
      {ajuda}
      {campo.tipo === "opcoes" ? (
        <select id={id} value={v} onChange={(e) => onChange(e.target.value)} className={classe}>
          <option value="">Selecione…</option>
          {campo.opcoes.map((o) => (
            <option key={o}>{o}</option>
          ))}
          {v && !campo.opcoes.includes(v) && <option>{v}</option>}
        </select>
      ) : campo.tipo === "numero" ? (
        <input
          id={id}
          inputMode="decimal"
          value={v}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0"
          className={classe}
        />
      ) : campo.longo ? (
        <textarea id={id} value={v} onChange={(e) => onChange(e.target.value)} rows={3} className={classe} />
      ) : (
        <input id={id} value={v} onChange={(e) => onChange(e.target.value)} className={classe} />
      )}
    </div>
  );
}
