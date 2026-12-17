import { useEffect, useRef, useState } from "react";
import { responder, SUGESTOES, type Resposta } from "../lib/concierge";

type Msg = { de: "eu" | "ia" } & Resposta;

const BOAS_VINDAS: Msg = {
  de: "ia",
  texto: "Oi, eu sou o MOO Concierge. Pergunte o que quiser sobre o festival: shows, comida, bebida, regras, ingressos ou setores.",
};

function Balao({ m }: { m: Msg }) {
  return (
    <div className={`msg ${m.de}`} style={{ marginTop: 8 }}>
      {m.texto}
      {m.link && (
        <a href={m.link.url} target="_blank" rel="noopener noreferrer" className="concierge-link">{m.link.nome} ↗</a>
      )}
    </div>
  );
}

export function Concierge({ favs }: { favs: string[] }) {
  const [aberto, setAberto] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([BOAS_VINDAS]);
  const [texto, setTexto] = useState("");
  const [verAnteriores, setVerAnteriores] = useState(false);
  const conversa = useRef<HTMLDivElement>(null);

  // Mostra só a última pergunta e a resposta. As anteriores ficam recolhidas num botão.
  const ultimaPergunta = msgs.map((m) => m.de).lastIndexOf("eu");
  const anteriores = ultimaPergunta > 0 ? msgs.slice(1, ultimaPergunta) : [];
  const visiveis = ultimaPergunta > 0 ? msgs.slice(ultimaPergunta) : msgs;
  const qtdAnteriores = anteriores.filter((m) => m.de === "eu").length;

  useEffect(() => { conversa.current?.scrollTo({ top: 0 }); }, [msgs, aberto]);

  const perguntar = (p: string) => {
    const q = p.trim();
    if (!q) return;
    setMsgs((m) => [...m, { de: "eu", texto: q }, { de: "ia", ...responder(q, favs) }]);
    setTexto("");
    setVerAnteriores(false);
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
            <div className="disp" style={{ fontSize: 21 }}>MOO Concierge</div>
            <div style={{ fontSize: 11.5, color: "var(--creme-fraco)" }}>Responde com as informações oficiais do festival</div>
          </div>
        </div>
        <button onClick={() => setAberto(false)} aria-label="Fechar" className="concierge-fechar">×</button>
      </div>

      <div className="concierge-conversa" ref={conversa}>
        {qtdAnteriores > 0 && (
          <button className="concierge-anteriores" onClick={() => setVerAnteriores((v) => !v)}>
            {verAnteriores ? "Esconder perguntas anteriores" : `Ver ${qtdAnteriores} pergunta${qtdAnteriores > 1 ? "s" : ""} anterior${qtdAnteriores > 1 ? "es" : ""}`}
          </button>
        )}
        {verAnteriores && (
          <div className="concierge-historico">
            {anteriores.map((m, i) => <Balao key={i} m={m} />)}
          </div>
        )}
        {visiveis.map((m, i) => <Balao key={`v${ultimaPergunta}-${i}`} m={m} />)}

        <div className="eyebrow" style={{ marginTop: 18 }}>{ultimaPergunta > 0 ? "Outras perguntas" : "Sugestões"}</div>
        <div className="chips" style={{ marginTop: 8 }}>
          {SUGESTOES.filter((s) => s !== msgs[ultimaPergunta]?.texto).map((s) => (
            <button key={s} className="chip" onClick={() => perguntar(s)}>{s}</button>
          ))}
        </div>
      </div>

      <form className="composer" style={{ margin: "8px 16px 12px" }} onSubmit={(e) => { e.preventDefault(); perguntar(texto); }}>
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Pergunte alguma coisa" autoComplete="off" aria-label="Sua pergunta" />
        <button type="submit" aria-label="Enviar">↑</button>
      </form>
    </div>
  );
}
