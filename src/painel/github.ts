// Conversa com o GitHub usando a chave de acesso da organização.
// A chave fica só na memória desta aba: some ao fechar ou recarregar a página.

import { GITHUB, type Destino } from "./config";

const API = "https://api.github.com";

export class ErroGithub extends Error {
  constructor(public status: number, mensagem: string) { super(mensagem); }
}

async function chamar(chave: string, caminho: string, init: RequestInit = {}) {
  const r = await fetch(`${API}${caminho}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${chave}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!r.ok) {
    let msg = "";
    try { msg = (await r.json()).message ?? ""; } catch { /* sem corpo */ }
    throw new ErroGithub(r.status, msg);
  }
  return r.json();
}

/** Confere se a chave abre o repositório e pode gravar nele. */
export async function conferirChave(chave: string): Promise<"ok" | "sem-gravar"> {
  const repo = await chamar(chave, `/repos/${GITHUB.dono}/${GITHUB.repo}`);
  return repo?.permissions?.push ? "ok" : "sem-gravar";
}

function paraBase64(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}
function deBase64(b64: string): string {
  const bin = atob(b64.replace(/\s/g, ""));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export type Arquivo = { texto: string; sha: string } | null;

/** Lê o arquivo do destino. null = ainda não existe lá. */
export async function lerArquivo(chave: string, d: Destino): Promise<Arquivo> {
  try {
    const r = await chamar(chave, `/repos/${GITHUB.dono}/${GITHUB.repo}/contents/${d.caminho}?ref=${encodeURIComponent(d.ramo)}`);
    return { texto: deBase64(r.content), sha: r.sha };
  } catch (e) {
    if (e instanceof ErroGithub && e.status === 404) return null;
    throw e;
  }
}

/** Grava o arquivo no destino. Lê a versão atual logo antes, para não apagar a gravação de outra pessoa sem querer. */
export async function gravarArquivo(chave: string, d: Destino, texto: string, mensagem: string, shaEsperado: string | null | undefined) {
  const atual = await lerArquivo(chave, d);
  if (shaEsperado !== undefined && (atual?.sha ?? null) !== shaEsperado) {
    throw new ErroGithub(409, "outra-pessoa");
  }
  await chamar(chave, `/repos/${GITHUB.dono}/${GITHUB.repo}/contents/${d.caminho}`, {
    method: "PUT",
    body: JSON.stringify({ message: mensagem, content: paraBase64(texto), branch: d.ramo, ...(atual ? { sha: atual.sha } : {}) }),
  });
}

/** Explica um erro do GitHub em português simples. */
export function explicar(e: unknown): string {
  if (e instanceof ErroGithub) {
    if (e.message === "outra-pessoa" || e.status === 409) return "Outra pessoa publicou enquanto você editava. Recarregue o painel para ver a versão nova e refaça a sua mudança.";
    if (e.status === 401) return "A chave não foi aceita pelo GitHub. Confira se copiou inteira e se ainda está dentro da validade.";
    if (e.status === 403) return "A chave não tem permissão para isso. Ela precisa de acesso de leitura e gravação ao conteúdo do repositório Moo-AI.";
    if (e.status === 404) return "O GitHub não achou o repositório com esta chave. Confira se a chave dá acesso ao Moo-AI.";
    if (e.status === 422) return "O GitHub recusou a gravação. Pode haver uma regra de proteção no ramo. Detalhe: " + e.message;
    return `O GitHub respondeu com erro ${e.status}. ${e.message}`;
  }
  return "Não consegui falar com o GitHub. Confira a internet e tente de novo.";
}
