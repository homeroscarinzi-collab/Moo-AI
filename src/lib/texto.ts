// Ajudantes de texto do MOO Concierge.

/** minúsculas e sem acento */
export function norm(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9& ]/g, " ");
}
/** Cada palavra-chave casa no começo de uma palavra da pergunta ("rg" não casa com "carga"). */
export const tem = (t: string, ...palavras: string[]) => palavras.some((p) => t.includes(p.startsWith(" ") ? p : " " + p));
export const lista = (itens: string[]) =>
  itens.length <= 1 ? itens.join("") : itens.slice(0, -1).join(", ") + " e " + itens[itens.length - 1];
