// Serviço de dados do festival (Supabase), opcional.
// Quando o endereço e a chave pública estão configurados (arquivo .env.production, ver SERVICO-DE-DADOS.md),
// o app lê avisos, filas e agenda direto do serviço, a cada minuto, e o painel grava lá.
// Sem configuração, tudo continua como antes: o app lê dados/festival.json do próprio site.
//
// A chave pública (sb_publishable_...) foi feita para ficar no app: ela só alcança o que as regras
// de acesso do banco (supabase/esquema.sql) permitem, que é ler a linha de dados do festival.

const URL_BASE = String(import.meta.env.VITE_SUPABASE_URL ?? "").replace(/\/+$/, "");
const CHAVE_PUBLICA = String(import.meta.env.VITE_SUPABASE_CHAVE_PUBLICA ?? "");

export const SERVICO_LIGADO = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(URL_BASE) && CHAVE_PUBLICA.length > 20;

const TABELA = `${URL_BASE}/rest/v1/festival_dados`;

export type Linha = { dados: unknown; atualizado_em: string | null };

function cabecalhos(token?: string): Record<string, string> {
  const h: Record<string, string> = { apikey: CHAVE_PUBLICA };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

export class ErroServico extends Error {
  constructor(public status: number, mensagem: string) { super(mensagem); }
}

async function pedir(url: string, init: RequestInit = {}, token?: string) {
  const r = await fetch(url, { ...init, cache: "no-store", headers: { ...cabecalhos(token), ...(init.headers as Record<string, string> | undefined) } });
  if (!r.ok) throw new ErroServico(r.status, await r.text().catch(() => ""));
  return r;
}

/** Só a data da última publicação: resposta pequena, usada a cada minuto. */
export async function lerData(): Promise<string | null> {
  const r = await pedir(`${TABELA}?id=eq.1&select=atualizado_em`);
  const linhas = (await r.json()) as { atualizado_em: string | null }[];
  return linhas[0]?.atualizado_em ?? null;
}

/** A linha inteira, só quando a data mudou. */
export async function lerLinha(token?: string): Promise<Linha | null> {
  const r = await pedir(`${TABELA}?id=eq.1&select=dados,atualizado_em`, {}, token);
  const linhas = (await r.json()) as Linha[];
  return linhas[0] ?? null;
}

// ---- Só o painel usa daqui para baixo ----

export type Sessao = { token: string; renovar: string; email: string };

async function pedirSessao(corpo: object, tipo: "password" | "refresh_token"): Promise<Sessao> {
  const r = await pedir(`${URL_BASE}/auth/v1/token?grant_type=${tipo}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  const j = await r.json();
  if (!j.access_token) throw new ErroServico(401, "sem token");
  return { token: j.access_token, renovar: j.refresh_token, email: j.user?.email ?? "" };
}

export const entrar = (email: string, senha: string) => pedirSessao({ email, password: senha }, "password");
export const renovar = (s: Sessao) => pedirSessao({ refresh_token: s.renovar }, "refresh_token");

/** Confere se o login está na lista de operadores (tabela operadores). */
export async function souOperador(s: Sessao): Promise<boolean> {
  const r = await pedir(`${URL_BASE}/rest/v1/rpc/sou_operador`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  }, s.token);
  return (await r.json()) === true;
}

/**
 * Grava os dados só se ninguém publicou desde a leitura (atualizado_em igual ao lido).
 * Devolve false quando outra pessoa publicou antes.
 */
export async function gravar(s: Sessao, dados: { atualizadoEm: string | null }, lidoEm: string | null): Promise<boolean> {
  const filtro = lidoEm ? `atualizado_em=eq.${encodeURIComponent(lidoEm)}` : "atualizado_em=is.null";
  const r = await pedir(`${TABELA}?id=eq.1&${filtro}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ dados, atualizado_em: dados.atualizadoEm }),
  }, s.token);
  const linhas = (await r.json()) as unknown[];
  return linhas.length === 1;
}

export function explicarServico(e: unknown): string {
  if (e instanceof ErroServico) {
    if (e.status === 400 && /invalid_grant|invalid login/i.test(e.message)) return "E-mail ou senha não conferem.";
    if (e.status === 400 || e.status === 401) return "A sessão acabou ou o login não confere. Entre de novo.";
    if (e.status === 403) return "Este login não tem permissão para publicar. Peça para incluir seu e-mail na lista de operadores do painel.";
    if (e.status === 404) return "A tabela de dados não foi encontrada. Confira se o arquivo supabase/esquema.sql foi rodado no projeto.";
    if (e.status === 429) return "Muitas tentativas seguidas. Espere um minuto e tente de novo.";
    if (e.status >= 500) return "O serviço de dados está fora do ar agora. Tente de novo em alguns minutos.";
  }
  return "Sem conexão com o serviço de dados. Confira a internet e tente de novo.";
}
