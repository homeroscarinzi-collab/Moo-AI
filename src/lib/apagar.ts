/** Apaga tudo o que o MOO.AI guardou neste celular (nome, favoritos, setor, conversa) e recarrega o app. */
export function apagarDados() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith("mooai.")).forEach((k) => localStorage.removeItem(k));
  } catch { /* sem armazenamento: nada a apagar */ }
  try { history.replaceState(null, "", location.pathname + location.search); } catch { /* sem histórico */ }
  location.reload();
}
