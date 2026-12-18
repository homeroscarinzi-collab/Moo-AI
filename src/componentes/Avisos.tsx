import { useState } from "react";
import { avisosAtivos, type Aviso } from "../dados/vivosTipos";
import { todosOsAvisos } from "../lib/dadosVivos";
import { ler, gravar } from "../lib/guardar";
import { useAgora } from "../lib/useAgora";

// Avisos que a organização publica pelo painel. Aparecem no topo de todas as telas.
// Aviso comum ou importante pode ser fechado (fica guardado neste aparelho); aviso urgente fica até sair do ar.
const CHAVE_FECHADOS = "mooai.avisos-fechados";

function lerFechados(): string[] {
  try { return JSON.parse(ler(CHAVE_FECHADOS) ?? "[]"); } catch { return []; }
}

export function Avisos() {
  const agora = useAgora();
  const [fechados, setFechados] = useState<string[]>(lerFechados);
  const lista = avisosAtivos(todosOsAvisos(), agora).filter((a) => a.nivel === "urgente" || !fechados.includes(a.id));
  if (!lista.length) return null;

  const fechar = (a: Aviso) => {
    const novos = [...fechados.filter((id) => todosOsAvisos().some((x) => x.id === id)), a.id];
    gravar(CHAVE_FECHADOS, JSON.stringify(novos));
    setFechados(novos);
  };

  return (
    <section className="avisos" aria-label="Avisos do festival" aria-live="polite">
      {lista.map((a) => (
        <div key={a.id} className={`aviso-vivo aviso-${a.nivel}`} role={a.nivel === "urgente" ? "alert" : undefined}>
          <span className="aviso-rotulo">{a.nivel === "urgente" ? "Urgente" : a.nivel === "importante" ? "Importante" : "Aviso"}</span>
          <span className="aviso-texto">{a.texto}</span>
          {a.nivel !== "urgente" && (
            <button className="aviso-fechar" onClick={() => fechar(a)} aria-label="Fechar este aviso">×</button>
          )}
        </div>
      ))}
    </section>
  );
}
