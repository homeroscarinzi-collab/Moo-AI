import { useEffect, useRef, useState } from "react";
import { responder, SUGESTOES, type Resposta } from "../lib/concierge";

type Msg = { de: "eu" | "ia" } & Resposta;

const BOAS_VINDAS: Msg = {
  de: "ia",
  texto: "Oi, eu sou o MOO Concierge. Pergunte o que quiser sobre o festival: shows, comida, bebida, regras, ingressos ou setores.",
};

export function Concierge({ favs }: { favs: string[] }) {
  const [aberto, setAberto] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([BOAS_VINDAS]);
  const [texto, setTexto] = useState("");
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => { fim.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, aberto]);

  const perguntar = (p: string) => {
    const q = p.trim();
    if (!q) return;
    setMsgs((m) => [...m, { de: "eu", texto: q }, { de: "ia", ...responder(q, favs) }]);
    setTexto("");
  };

  if (!aberto) {
    return (
      <button className="concierge-botao" onClick={() => setAberto(true)} aria-label="Abrir o MOO Concierge">
        <svg viewBox="0 0 24 24"><path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z" /><path d="M8.5 10.5h7M8.5 13.5h4" /></svg>
        <span>Pergunte</span>
      </button>
    );
  }

  return (
    <div className="concierge-painel" role="dialog" aria-label="MOO Concierge">
      <div className="concierge-topo">
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div className="concierge-avatar">AI</div>
          <div>
            <div className="disp" style={{ fontSize: 15 }}>MOO Concierge</div>
            <div style={{ fontSize: 11.5, color: "var(--creme-fraco)" }}>Responde com as informações oficiais do festival</div>
          </div>
        </div>
        <button onClick={() => setAberto(false)} aria-label="Fechar" className="concierge-fechar">×</button>
      </div>

      <div className="concierge-conversa">
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.de}`} style={{ marginTop: 8 }}>
            {m.texto}
            {m.link && (
              <a href={m.link.url} target="_blank" rel="noopener noreferrer" className="concierge-link">{m.link.nome} ↗</a>
            )}
          </div>
        ))}
        {msgs.length <= 3 && (
          <div className="chips" style={{ marginTop: 14 }}>
            {SUGESTOES.map((s) => <button key={s} className="chip" onClick={() => perguntar(s)}>{s}</button>)}
          </div>
        )}
        <div ref={fim} />
      </div>

      <form className="composer" style={{ margin: "8px 16px 12px" }} onSubmit={(e) => { e.preventDefault(); perguntar(texto); }}>
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Pergunte alguma coisa" autoComplete="off" aria-label="Sua pergunta" />
        <button type="submit" aria-label="Enviar">↑</button>
      </form>
    </div>
  );
}
