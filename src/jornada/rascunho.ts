"use client";

import { useSyncExternalStore } from "react";
import type { NomeCota, Respostas } from "@/motor";
import { PERFIL_VAZIO, type Origem, type Perfil } from "./telas";

/** Rascunho do detentor, guardado só neste navegador até existirem contas. */
export interface Rascunho {
  respostas: Respostas;
  perfil: Perfil;
  origens: Record<string, Origem>;
  /** Ajustes do detentor nas contrapartidas: item → cota → valor digitado. */
  ajustes: Record<string, Partial<Record<NomeCota, string>>>;
  tela: string;
}

const CHAVES: Record<keyof Rascunho, string> = {
  respostas: "vale-patrocinar:respostas",
  perfil: "vale-patrocinar:perfil",
  origens: "vale-patrocinar:origens",
  ajustes: "vale-patrocinar:contrapartidas",
  tela: "vale-patrocinar:tela",
};

const VAZIO: Rascunho = { respostas: {}, perfil: PERFIL_VAZIO, origens: {}, ajustes: {}, tela: "perfil" };

function ler<T>(chave: string, padrao: T): T {
  try {
    const s = localStorage.getItem(chave);
    return s ? (JSON.parse(s) as T) : padrao;
  } catch {
    return padrao;
  }
}

function carregar(): Rascunho {
  return {
    respostas: ler(CHAVES.respostas, {}),
    perfil: { ...PERFIL_VAZIO, ...ler<Partial<Perfil>>(CHAVES.perfil, {}) },
    origens: ler(CHAVES.origens, {}),
    ajustes: ler(CHAVES.ajustes, {}),
    tela: ler(CHAVES.tela, "perfil"),
  };
}

let atual: Rascunho | null = null;
const ouvintes = new Set<() => void>();

function snapshot(): Rascunho {
  if (!atual) atual = carregar();
  return atual;
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  const aoMudarEmOutraAba = (e: StorageEvent) => {
    if (e.key?.startsWith("vale-patrocinar:")) {
      atual = carregar();
      ouvinte();
    }
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

export function atualizarRascunho(f: (r: Rascunho) => Rascunho) {
  const antes = snapshot();
  const depois = f(antes);
  atual = depois;
  for (const k of Object.keys(CHAVES) as (keyof Rascunho)[]) {
    if (depois[k] === antes[k]) continue;
    try {
      localStorage.setItem(CHAVES[k], JSON.stringify(depois[k]));
    } catch {
      // Sem espaço (logo grande, por exemplo): o rascunho segue em memória nesta aba.
    }
  }
  for (const o of ouvintes) o();
}

export function limparRascunho() {
  for (const chave of Object.values(CHAVES)) localStorage.removeItem(chave);
  atual = { ...VAZIO };
  for (const o of ouvintes) o();
}

export function useRascunho(): Rascunho {
  return useSyncExternalStore(assinar, snapshot, () => VAZIO);
}

const nada = () => () => {};
/** true depois que o rascunho do navegador foi lido (evita piscar a tela vazia). */
export function useMontado(): boolean {
  return useSyncExternalStore(
    nada,
    () => true,
    () => false,
  );
}
