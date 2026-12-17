// Navegação com o botão Voltar do celular.
// Cada troca de aba (e a abertura do Concierge) entra no histórico do navegador,
// assim o Voltar leva à tela anterior em vez de fechar o app.
// Em lugares que não deixam mexer no histórico (como uma prévia dentro de outra página),
// o app continua funcionando, só sem esse recurso.

export type Aba = "inicio" | "agenda" | "comida" | "festival" | "conhecer";
export type Destino = { aba: Aba; secao?: string };

const ABAS: Aba[] = ["inicio", "agenda", "comida", "festival", "conhecer"];

export function ehAba(x: unknown): x is Aba {
  return typeof x === "string" && (ABAS as string[]).includes(x);
}

/** Lê a aba do histórico atual (ou do endereço, como #agenda). */
export function destinoAtual(): Destino {
  try {
    const st = history.state as { aba?: unknown; secao?: unknown } | null;
    if (st && ehAba(st.aba)) return { aba: st.aba, secao: typeof st.secao === "string" ? st.secao : undefined };
    const h = location.hash.replace(/^#/, "");
    if (ehAba(h)) return { aba: h };
  } catch { /* sem acesso ao histórico */ }
  return { aba: "inicio" };
}

function estado(): Record<string, unknown> {
  try { return (history.state as Record<string, unknown> | null) ?? {}; } catch { return {}; }
}

/** Grava uma nova entrada no histórico. Devolve false se o navegador não deixou. */
export function empilhar(dados: Record<string, unknown>, aba?: Aba): boolean {
  try {
    const url = aba === undefined ? undefined : aba === "inicio" ? location.pathname + location.search : `#${aba}`;
    history.pushState(dados, "", url);
    return true;
  } catch {
    return false;
  }
}

/** Troca a entrada atual do histórico, sem criar outra. */
export function trocar(dados: Record<string, unknown>) {
  try { history.replaceState({ ...estado(), ...dados }, ""); } catch { /* sem acesso ao histórico */ }
}

export function voltar(): boolean {
  try { history.back(); return true; } catch { return false; }
}

export function estadoAtual() { return estado(); }
