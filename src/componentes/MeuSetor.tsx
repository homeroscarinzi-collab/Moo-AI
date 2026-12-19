import { useState } from "react";
import { SETORES } from "../dados/festival";
import { CHAVE_SETOR, NOME_SETOR } from "../lib/concierge";
import { gravar, ler } from "../lib/guardar";

// O setor do ingresso, escolhido aqui ou dito ao Concierge ("sou VIP"): os dois usam a mesma chave.
// Fica só neste aparelho. Ainda não vem do ingresso, porque a integração com a Ingresse não existe.
export function MeuSetor() {
  const [setor, setSetor] = useState(() => Number(ler(CHAVE_SETOR)) || 0);
  const [editando, setEditando] = useState(false);
  const escolher = (n: number) => { gravar(CHAVE_SETOR, String(n)); setSetor(n); setEditando(false); };

  if (setor && !editando) {
    const s = SETORES[setor - 1];
    return (
      <div className="card card-pad" style={{ marginTop: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
          <div className="eyebrow">Meu setor</div>
          <button className="link-teste" onClick={() => setEditando(true)}>Trocar</button>
        </div>
        <div className="disp" style={{ fontSize: 22, marginTop: 4 }}>{NOME_SETOR[setor]}</div>
        <p style={{ fontSize: 14, lineHeight: 1.5, color: "var(--creme-sec)", margin: "4px 0 0" }}>{s.itens.join(" · ")}</p>
      </div>
    );
  }
  return (
    <div className="card card-pad" style={{ marginTop: 14 }}>
      <div className="eyebrow">Qual é o setor do seu ingresso?</div>
      <p style={{ fontSize: 14, lineHeight: 1.5, color: "var(--creme-sec)", margin: "6px 0 0" }}>
        Com o setor, o Concierge responde sobre o que o seu ingresso inclui, como estacionamento e bares exclusivos.
      </p>
      <div className="chips" style={{ marginTop: 10 }} role="group" aria-label="Setor do ingresso">
        {[1, 2, 3].map((n) => (
          <button key={n} className="chip" aria-pressed={setor === n} onClick={() => escolher(n)}>{NOME_SETOR[n]}</button>
        ))}
      </div>
    </div>
  );
}
