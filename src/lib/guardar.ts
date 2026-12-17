// Guarda pequenas preferências no próprio celular. Se o navegador bloquear o armazenamento
// (por exemplo, dentro de outro app ou numa janela restrita), o valor fica na memória enquanto
// o app estiver aberto, para que nome, favoritos e conversa continuem funcionando.
const memoria = new Map<string, string>();

export function ler(chave: string): string | null {
  try {
    const valor = localStorage.getItem(chave);
    if (valor !== null) return valor;
  } catch { /* sem armazenamento: usa a memória */ }
  return memoria.get(chave) ?? null;
}
export function gravar(chave: string, valor: string) {
  memoria.set(chave, valor);
  try { localStorage.setItem(chave, valor); } catch { /* sem armazenamento: fica só na memória */ }
}
/** Esquece as chaves que começam com o prefixo, no aparelho e na memória. */
export function apagarComPrefixo(prefixo: string) {
  [...memoria.keys()].filter((k) => k.startsWith(prefixo)).forEach((k) => memoria.delete(k));
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(prefixo)).forEach((k) => localStorage.removeItem(k));
  } catch { /* sem armazenamento: nada a apagar no aparelho */ }
}
