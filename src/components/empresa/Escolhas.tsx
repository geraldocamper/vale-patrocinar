"use client";

import { useId } from "react";

const botao = (ativo: boolean) =>
  `rounded-xl border px-4 py-3 text-left text-sm transition disabled:opacity-40 ${
    ativo
      ? "border-emerald-600 bg-emerald-50 font-medium text-emerald-900 ring-1 ring-emerald-600 dark:bg-emerald-950 dark:text-emerald-100"
      : "border-neutral-300 hover:border-emerald-500 dark:border-neutral-700"
  }`;

export const CAMPO_EMPRESA =
  "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base dark:border-neutral-700 dark:bg-neutral-900";

export function Titulo({ children, ajuda }: { children: React.ReactNode; ajuda?: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-semibold leading-snug">{children}</h2>
      {ajuda && <p className="text-neutral-600 dark:text-neutral-400">{ajuda}</p>}
    </div>
  );
}

/** Uma opção entre cartões (clicar de novo desmarca). */
export function UmaOpcao({
  rotulo,
  opcoes,
  valor,
  onValor,
  descricoes,
  nomes,
}: {
  rotulo?: string;
  opcoes: string[];
  valor: string;
  onValor: (v: string) => void;
  descricoes?: Record<string, string>;
  nomes?: Record<string, string>;
}) {
  const id = useId();
  return (
    <div className="space-y-2">
      {rotulo && (
        <p id={id} className="font-medium">
          {rotulo}
        </p>
      )}
      <div role="radiogroup" aria-labelledby={rotulo ? id : undefined} className="grid gap-2 sm:grid-cols-2">
        {opcoes.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={valor === o}
            onClick={() => onValor(valor === o ? "" : o)}
            className={botao(valor === o)}
          >
            {nomes?.[o] ?? o}
            {descricoes?.[o] && (
              <span className="mt-1 block text-xs font-normal text-neutral-600 dark:text-neutral-400">
                {descricoes[o]}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Várias opções, com limite opcional. A ordem da escolha é mantida. */
export function VariasOpcoes<T extends string>({
  rotulo,
  ajuda,
  opcoes,
  valor,
  onValor,
  limite,
  nomes,
  destaque,
  numerar,
}: {
  rotulo?: string;
  ajuda?: string;
  opcoes: readonly T[];
  valor: T[];
  onValor: (v: T[]) => void;
  limite?: number;
  nomes?: Partial<Record<T, string>>;
  /** Opções sugeridas, marcadas com um selo. */
  destaque?: T[];
  /** Mostra a ordem da escolha. */
  numerar?: boolean;
}) {
  const id = useId();
  const cheio = limite !== undefined && valor.length >= limite;
  return (
    <div className="space-y-2">
      {rotulo && (
        <p id={id} className="font-medium">
          {rotulo}
          {limite !== undefined && <span className="font-normal text-neutral-500"> (até {limite})</span>}
        </p>
      )}
      {ajuda && <p className="text-sm text-neutral-600 dark:text-neutral-400">{ajuda}</p>}
      <div role="group" aria-labelledby={rotulo ? id : undefined} className="grid gap-2 sm:grid-cols-2">
        {opcoes.map((o) => {
          const k = valor.indexOf(o);
          const ativo = k >= 0;
          return (
            <button
              key={o}
              type="button"
              role="checkbox"
              aria-checked={ativo}
              disabled={!ativo && cheio}
              onClick={() => onValor(ativo ? valor.filter((v) => v !== o) : [...valor, o])}
              className={`${botao(ativo)} flex items-start gap-2`}
            >
              <span aria-hidden className="shrink-0">
                {ativo ? (numerar ? `${k + 1}.` : "☑") : "☐"}
              </span>
              <span>
                {nomes?.[o] ?? o}
                {destaque?.includes(o) && (
                  <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                    sugerido
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {limite !== undefined && (
        <p className="text-xs text-neutral-500">
          {valor.length} de {limite} escolhidas.
        </p>
      )}
    </div>
  );
}

/** Pílulas pequenas para editar listas dentro de um cartão. */
export function Pilulas<T extends string>({
  opcoes,
  valor,
  onValor,
  nomes,
  limite,
}: {
  opcoes: readonly T[];
  valor: T[];
  onValor: (v: T[]) => void;
  nomes?: Partial<Record<T, string>>;
  limite?: number;
}) {
  const cheio = limite !== undefined && valor.length >= limite;
  return (
    <div className="flex flex-wrap gap-1.5">
      {opcoes.map((o) => {
        const ativo = valor.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={ativo}
            disabled={!ativo && cheio}
            onClick={() => onValor(ativo ? valor.filter((v) => v !== o) : [...valor, o])}
            className={`rounded-full px-2.5 py-1 text-xs disabled:opacity-40 ${
              ativo
                ? "bg-emerald-600 text-white"
                : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
            }`}
          >
            {nomes?.[o] ?? o}
          </button>
        );
      })}
    </div>
  );
}

/** "Geração Y (nascidos entre 1981 e 1999)" → "Geração Y"; "A (renda …)" → "Classe A". */
export const curtoGeracao = (g: string) => g.replace(/\s*\(.*\)$/, "");
export const curtoRenda = (r: string) => `Classe ${r.replace(/\s*\(.*\)$/, "")}`;
