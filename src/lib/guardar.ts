// Guarda pequenas preferências no próprio celular. Se o navegador bloquear, o app segue funcionando.
export function ler(chave: string): string | null {
  try { return localStorage.getItem(chave); } catch { return null; }
}
export function gravar(chave: string, valor: string) {
  try { localStorage.setItem(chave, valor); } catch { /* sem armazenamento: ignora */ }
}
