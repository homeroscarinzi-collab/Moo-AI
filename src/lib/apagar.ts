import { apagarComPrefixo } from "./guardar";

/** Apaga tudo o que o MOO.AI guardou neste celular (nome, favoritos, setor, conversa) e recarrega o app. */
export function apagarDados() {
  apagarComPrefixo("mooai.");
  try { history.replaceState(null, "", location.pathname + location.search); } catch { /* sem histórico */ }
  location.reload();
}
