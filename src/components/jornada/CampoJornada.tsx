"use client";

import { useId, useState } from "react";
import { METODOLOGIA_ATUAL, numero, OPCOES_V2, type Pergunta, type Resposta } from "@/motor";
import { campoDa, frase } from "@/lib/campos";
import { inteiro } from "@/lib/formato";
import { TEXTOS } from "@/jornada/textos";
import type { Origem } from "@/jornada/telas";

const PERGUNTAS = new Map(METODOLOGIA_ATUAL.perguntas.map((p) => [p.codigo, p]));
export const perguntaDe = (codigo: string) => PERGUNTAS.get(codigo);

/** Perguntas de texto em que se marca mais de uma opção (gravadas separadas por "; "). */
const VARIAS: Record<string, string> = { "2.01.28": "leiIncentivo", "2.05.09": "segmentosPdv" };

type Tipo =
  | { k: "simNao" }
  | { k: "cartoes"; opcoes: string[] }
  | { k: "lista"; opcoes: string[] }
  | { k: "busca"; opcoes: string[] }
  | { k: "varias"; opcoes: string[] }
  | { k: "escala"; rotulos: string[] }
  | { k: "numero" }
  | { k: "texto"; longo: boolean };

function tipoDe(p: Pergunta): Tipo {
  if (VARIAS[p.codigo]) return { k: "varias", opcoes: OPCOES_V2[VARIAS[p.codigo]] ?? [] };
  if (p.regra.tipo === "modalidade") return { k: "busca", opcoes: OPCOES_V2.modalidades ?? [] };
  const escala = TEXTOS[p.codigo]?.escala;
  if (escala) return { k: "escala", rotulos: escala };
  if (p.regra.tipo === "simNao") return { k: "simNao" };
  const c = campoDa(p);
  if (c.tipo === "opcoes")
    return c.opcoes.length <= 10 ? { k: "cartoes", opcoes: c.opcoes } : { k: "lista", opcoes: c.opcoes };
  if (c.tipo === "numero") return { k: "numero" };
  return { k: "texto", longo: c.longo || p.codigo === "2.01.10" };
}

export const separarVarias = (v: Resposta) =>
  String(v ?? "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

const botao = (ativo: boolean) =>
  `rounded-xl border px-4 py-3 text-left text-sm transition ${
    ativo
      ? "border-emerald-600 bg-emerald-50 font-medium text-emerald-900 ring-1 ring-emerald-600 dark:bg-emerald-950 dark:text-emerald-100"
      : "border-neutral-300 hover:border-emerald-500 dark:border-neutral-700"
  }`;

export function CampoJornada({
  codigo,
  valor,
  origem,
  principal,
  onValor,
  onOrigem,
}: {
  codigo: string;
  valor: Resposta;
  origem?: Origem;
  /** Pergunta sozinha na tela: o texto vira o título. */
  principal?: boolean;
  onValor: (v: string) => void;
  onOrigem: (o: Origem) => void;
}) {
  const id = useId();
  const p = perguntaDe(codigo);
  const [verFonte, setVerFonte] = useState(Boolean(origem?.fonte));
  if (!p) return null;
  const t = TEXTOS[codigo];
  const texto = t?.pergunta ?? frase(p.texto);
  const tipo = tipoDe(p);
  const v = valor === undefined || valor === null ? "" : String(valor);
  const naoSei = Boolean(origem?.naoSei);
  const aceitaNaoSei = tipo.k === "numero";
  const aceitaFonte = tipo.k === "numero" && p.classificacao === "tangivel";

  const Rotulo = principal ? "h2" : "span";
  const cabecalho = (
    <div className="space-y-1">
      <Rotulo id={`${id}-r`} className={principal ? "text-2xl font-semibold leading-snug" : "block font-medium"}>
        {texto}
      </Rotulo>
      {t?.ajuda && <p className="text-sm text-neutral-600 dark:text-neutral-400">{t.ajuda}</p>}
      {t?.dica && <p className="text-sm text-emerald-800 dark:text-emerald-300">Dica: {t.dica}</p>}
    </div>
  );

  let entrada: React.ReactNode;
  switch (tipo.k) {
    case "simNao":
      entrada = (
        <div role="radiogroup" aria-labelledby={`${id}-r`} className="grid max-w-sm grid-cols-2 gap-3">
          {["Sim", "Não"].map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={v === o}
              onClick={() => onValor(v === o ? "" : o)}
              className={`${botao(v === o)} text-center text-base`}
            >
              {o}
            </button>
          ))}
        </div>
      );
      break;
    case "cartoes":
      entrada = (
        <div role="radiogroup" aria-labelledby={`${id}-r`} className="grid gap-2 sm:grid-cols-2">
          {tipo.opcoes.map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={v === o}
              onClick={() => onValor(v === o ? "" : o)}
              className={botao(v === o)}
            >
              {o}
              {t?.descricoes?.[o] && (
                <span className="mt-1 block text-xs font-normal text-neutral-600 dark:text-neutral-400">
                  {t.descricoes[o]}
                </span>
              )}
            </button>
          ))}
        </div>
      );
      break;
    case "escala":
      entrada = (
        <div role="radiogroup" aria-labelledby={`${id}-r`} className="grid gap-2 sm:grid-cols-4">
          {tipo.rotulos.map((r, i) => {
            const o = String(i + 1);
            return (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={v === o}
                onClick={() => onValor(v === o ? "" : o)}
                className={botao(v === o)}
              >
                <span className="block text-xs text-neutral-500">{o} de 4</span>
                {r}
              </button>
            );
          })}
        </div>
      );
      break;
    case "varias": {
      const marcadas = separarVarias(v);
      const alternar = (o: string) =>
        onValor((marcadas.includes(o) ? marcadas.filter((m) => m !== o) : [...marcadas, o]).join("; "));
      entrada = (
        <div role="group" aria-labelledby={`${id}-r`} className="grid gap-2 sm:grid-cols-2">
          {tipo.opcoes.map((o) => (
            <button
              key={o}
              type="button"
              role="checkbox"
              aria-checked={marcadas.includes(o)}
              onClick={() => alternar(o)}
              className={botao(marcadas.includes(o))}
            >
              <span aria-hidden className="mr-2">
                {marcadas.includes(o) ? "☑" : "☐"}
              </span>
              {o}
            </button>
          ))}
        </div>
      );
      break;
    }
    case "lista":
      entrada = (
        <select aria-labelledby={`${id}-r`} value={v} onChange={(e) => onValor(e.target.value)} className={CAMPO}>
          <option value="">Escolha…</option>
          {tipo.opcoes.map((o) => (
            <option key={o}>{o}</option>
          ))}
          {v && !tipo.opcoes.includes(v) && <option>{v}</option>}
        </select>
      );
      break;
    case "busca":
      entrada = (
        <>
          <input
            aria-labelledby={`${id}-r`}
            list={`${id}-l`}
            value={v}
            onChange={(e) => onValor(e.target.value)}
            placeholder="Ex.: Tênis de mesa"
            className={CAMPO}
          />
          <datalist id={`${id}-l`}>
            {tipo.opcoes.map((o) => (
              <option key={o} value={o} />
            ))}
          </datalist>
          {v && !tipo.opcoes.some((o) => o.toLowerCase() === v.trim().toLowerCase()) && (
            <p className="text-sm text-amber-700 dark:text-amber-400">
              Escolha uma modalidade da lista para que ela conte no cálculo.
            </p>
          )}
        </>
      );
      break;
    case "numero": {
      const n = numero(v);
      const invalido = v.trim() !== "" && n === 0 && !/^0+([.,]0*)?$/.test(v.trim());
      entrada = (
        <div className="space-y-2">
          <div className="flex max-w-md items-center gap-3">
            {t?.sufixo === "R$" && <span className="text-neutral-500">R$</span>}
            <input
              aria-labelledby={`${id}-r`}
              inputMode="decimal"
              value={naoSei ? "" : v}
              disabled={naoSei}
              onChange={(e) => onValor(e.target.value)}
              placeholder={naoSei ? "Não sei" : "0"}
              className={`${CAMPO} max-w-xs tabular-nums disabled:bg-neutral-100 dark:disabled:bg-neutral-800`}
            />
            {t?.sufixo && t.sufixo !== "R$" && <span className="shrink-0 text-sm text-neutral-500">{t.sufixo}</span>}
          </div>
          {invalido ? (
            <p className="text-sm text-amber-700 dark:text-amber-400">Use só números. Exemplo: 8000 ou 8.000.</p>
          ) : (
            n >= 1000 &&
            !naoSei && (
              <p className="text-sm text-neutral-500 tabular-nums">
                = {inteiro(n)} {t?.sufixo === "R$" ? "reais" : (t?.sufixo ?? "")}
              </p>
            )
          )}
        </div>
      );
      break;
    }
    case "texto":
      entrada = tipo.longo ? (
        <textarea
          aria-labelledby={`${id}-r`}
          value={v}
          maxLength={280}
          rows={3}
          onChange={(e) => onValor(e.target.value)}
          className={CAMPO}
        />
      ) : (
        <input aria-labelledby={`${id}-r`} value={v} onChange={(e) => onValor(e.target.value)} className={CAMPO} />
      );
      break;
  }

  return (
    <div className="space-y-3">
      {cabecalho}
      {entrada}
      {(aceitaNaoSei || aceitaFonte) && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {aceitaNaoSei && (
            <label className="inline-flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
              <input
                type="checkbox"
                checked={naoSei}
                onChange={(e) => onOrigem({ ...origem, naoSei: e.target.checked })}
              />
              Não sei
            </label>
          )}
          {aceitaFonte && !naoSei && !verFonte && (
            <button
              type="button"
              onClick={() => setVerFonte(true)}
              className="text-emerald-700 underline dark:text-emerald-400"
            >
              Informar a fonte deste número
            </button>
          )}
        </div>
      )}
      {aceitaFonte && !naoSei && verFonte && (
        <label className="block max-w-xl text-sm">
          <span className="text-neutral-600 dark:text-neutral-400">
            Fonte (link ou nome do documento). Números com fonte deixam o plano mais confiável para a marca.
          </span>
          <input
            value={origem?.fonte ?? ""}
            onChange={(e) => onOrigem({ ...origem, fonte: e.target.value })}
            placeholder="Ex.: relatório do Instagram de nov/2026, borderô dos jogos"
            className={CAMPO}
          />
        </label>
      )}
    </div>
  );
}

export const CAMPO =
  "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base dark:border-neutral-700 dark:bg-neutral-900";
