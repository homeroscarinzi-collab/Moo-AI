import { ler, gravar } from "./guardar";

// O nome que a pessoa digitou no primeiro acesso. Fica só neste celular e continua lá
// depois das atualizações do app (só some com o botão "Apagar meus dados" ou limpando o navegador).
const CHAVE_NOME = "mooai.nome";

export function lerNome(): string {
  return (ler(CHAVE_NOME) ?? "").trim();
}
export function gravarNome(nome: string) {
  gravar(CHAVE_NOME, limparNome(nome));
}
export function limparNome(nome: string): string {
  return nome.replace(/\s+/g, " ").trim().slice(0, 40);
}
export function primeiroNome(nome: string): string {
  return limparNome(nome).split(" ")[0] ?? "";
}
