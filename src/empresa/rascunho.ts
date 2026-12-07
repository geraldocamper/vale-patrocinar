"use client";

import { useSyncExternalStore } from "react";
import { EMPRESA_VAZIA, type Empresa, type Proposta } from "./calculo";

/** Rascunho da empresa patrocinadora, guardado só neste navegador até existirem contas. */
export interface RascunhoEmpresa {
  empresa: Empresa;
  propostas: Proposta[];
  tela: string;
}

const CHAVE = "vale-patrocinar:empresa";
const VAZIO: RascunhoEmpresa = { empresa: EMPRESA_VAZIA, propostas: [], tela: "perfil" };

function carregar(): RascunhoEmpresa {
  try {
    const s = localStorage.getItem(CHAVE);
    if (!s) return VAZIO;
    const r = JSON.parse(s) as Partial<RascunhoEmpresa>;
    return {
      empresa: { ...EMPRESA_VAZIA, ...r.empresa, interno: { ...EMPRESA_VAZIA.interno, ...r.empresa?.interno } },
      propostas: Array.isArray(r.propostas) ? r.propostas : [],
      tela: typeof r.tela === "string" ? r.tela : "perfil",
    };
  } catch {
    return VAZIO;
  }
}

let atual: RascunhoEmpresa | null = null;
const ouvintes = new Set<() => void>();
const snapshot = () => (atual ??= carregar());

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  const outraAba = (e: StorageEvent) => {
    if (e.key === CHAVE) {
      atual = carregar();
      ouvinte();
    }
  };
  window.addEventListener("storage", outraAba);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener("storage", outraAba);
  };
}

export function atualizarEmpresa(f: (r: RascunhoEmpresa) => RascunhoEmpresa) {
  atual = f(snapshot());
  try {
    localStorage.setItem(CHAVE, JSON.stringify(atual));
  } catch {
    // Sem espaço: segue em memória nesta aba.
  }
  for (const o of ouvintes) o();
}

export const editarEmpresa = (parcial: Partial<Empresa>) =>
  atualizarEmpresa((r) => ({ ...r, empresa: { ...r.empresa, ...parcial } }));

export function limparEmpresa() {
  localStorage.removeItem(CHAVE);
  atual = VAZIO;
  for (const o of ouvintes) o();
}

export function useEmpresa(): RascunhoEmpresa {
  return useSyncExternalStore(assinar, snapshot, () => VAZIO);
}
