import { useEffect, useRef, useState } from "react";
import { responder, SUGESTOES, SUGESTOES_DA_TELA, type Resposta } from "../lib/concierge";
import { agendaDeExemplo, comidaDeExemplo } from "../lib/dadosVivos";
import { gravar, ler } from "../lib/guardar";
import { empilhar, estadoAtual, trocar, voltar } from "../lib/navegacao";

const CHAVE_CONVERSA = "mooai.conversa";

type Msg = { de: "eu" | "ia" } & Resposta;

const BOAS_VINDAS: Msg = {
  de: "ia",
  texto: "Oi, eu sou o MOO Concierge. Pergunte o que quiser sobre o festival: shows, comida, bebida, regras, ingressos ou setores.",
};

function Balao({ m, parecidas, perguntar }: { m: Msg; parecidas?: string[]; perguntar?: (p: string) => void }) {
  return (
    <div className={`msg ${m.de}`} style={{ marginTop: 8 }}>
      {m.texto}
      {m.link && (
        <a href={m.link.url} target="_blank" rel="noopener noreferrer" className="concierge-link">{m.link.nome} ↗</a>
      )}
      {m.naoSei && parecidas && perguntar && (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 14, color: "var(--creme-fraco)" }}>Talvez ajude:</div>
          <div className="chips" style={{ marginTop: 6 }}>
            {parecidas.map((p) => <button key={p} className="chip" onClick={() => perguntar(p)}>{p}</button>)}
          </div>
        </div>
      )}
    </div>
  );
}

/** aba: a tela aberta quando a pessoa chamou o Concierge; as sugestões dela vêm primeiro. */
export function Concierge({ favs, escondido = false, aba = "inicio" }: { favs: string[]; escondido?: boolean; aba?: string }) {
  const [aberto, setAberto] = useState(false);

  // O Concierge entra no histórico: o botão Voltar do celular fecha a conversa e fica no app.
  useEffect(() => {
    if (estadoAtual().concierge) trocar({ concierge: undefined });
    const aoVoltar = () => { if (!estadoAtual().concierge) setAberto(false); };
    window.addEventListener("popstate", aoVoltar);
    return () => window.removeEventListener("popstate", aoVoltar);
  }, []);
  const abrir = () => {
    empilhar({ ...estadoAtual(), concierge: true });
    setAberto(true);
  };
  const fechar = () => {
    if (estadoAtual().concierge && voltar()) return; // o Voltar fecha pelo aviso acima
    setAberto(false);
  };
  // A conversa fica guardada só neste celular (até 40 mensagens), para não sumir ao fechar.
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    try {
      const salvas = JSON.parse(ler(CHAVE_CONVERSA) ?? "null");
      return Array.isArray(salvas) && salvas.length ? salvas : [BOAS_VINDAS];
    } catch {
      return [BOAS_VINDAS];
    }
  });
  useEffect(() => { gravar(CHAVE_CONVERSA, JSON.stringify([msgs[0], ...msgs.slice(1).slice(-40)])); }, [msgs]);
  const [texto, setTexto] = useState("");
  const [verAnteriores, setVerAnteriores] = useState(false);
  const conversa = useRef<HTMLDivElement>(null);

  // Mostra só a última pergunta e a resposta. As anteriores ficam recolhidas num botão.
  const ultimaPergunta = msgs.map((m) => m.de).lastIndexOf("eu");
  const anteriores = ultimaPergunta > 0 ? msgs.slice(1, ultimaPergunta) : [];
  const visiveis = ultimaPergunta > 0 ? msgs.slice(ultimaPergunta) : msgs;
  const qtdAnteriores = anteriores.filter((m) => m.de === "eu").length;

  useEffect(() => { conversa.current?.scrollTo({ top: 0 }); }, [msgs, aberto]);

  // Sugestões da tela aberta primeiro, depois as gerais, sem repetir.
  const daTela = SUGESTOES_DA_TELA[aba] ?? [];
  const sugestoes = [...daTela, ...SUGESTOES.filter((s) => !daTela.includes(s))];

  const perguntar = (p: string) => {
    const q = p.trim();
    if (!q) return;
    setMsgs((m) => [...m, { de: "eu", texto: q }, { de: "ia", ...responder(q, favs) }]);
    setTexto("");
    setVerAnteriores(false);
  };

  if (!aberto) {
    return (
      <button className={escondido ? "concierge-botao escondido" : "concierge-botao"} onClick={abrir} aria-label="Pergunte ao MOO Concierge" title="Pergunte ao MOO Concierge">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z" /><path d="M8.5 10.5h7M8.5 13.5h4" /></svg>
      </button>
    );
  }

  return (
    <div className="concierge-painel" role="dialog" aria-label="MOO Concierge">
      <div className="concierge-topo">
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div className="concierge-avatar" aria-hidden="true">MOO</div>
          <div>
            <div className="disp" style={{ fontSize: 21 }}>MOO Concierge</div>
            <div style={{ fontSize: 14, color: "var(--creme-fraco)" }}>
              Responde com o que o festival já divulgou.{agendaDeExemplo() || comidaDeExemplo() ? " Horários e estações ainda são exemplo." : ""}
            </div>
          </div>
        </div>
        <button onClick={fechar} aria-label="Fechar" className="concierge-fechar">×</button>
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
        {visiveis.map((m, i) => <Balao key={`v${ultimaPergunta}-${i}`} m={m} parecidas={daTela.slice(0, 2)} perguntar={perguntar} />)}

        <div className="eyebrow" style={{ marginTop: 18 }}>{ultimaPergunta > 0 ? "Outras perguntas" : "Sugestões"}</div>
        <div className="chips" style={{ marginTop: 8 }}>
          {sugestoes.filter((s) => s !== msgs[ultimaPergunta]?.texto).map((s) => (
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
