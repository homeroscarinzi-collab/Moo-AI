import { useEffect, useState } from "react";
import { PALCOS } from "../dados/festival";
import { marcarVistos, mudancasNosFavoritos, type Mudanca } from "../lib/favoritos";
import { hora } from "../lib/tempo";

// Aviso de que um show favorito mudou de horário ou de palco, ou saiu da grade,
// depois que a organização mexeu na agenda pelo painel. Fica até a pessoa tocar em Entendi.

function frase(m: Mudanca) {
  if (m.saiu) return `${m.nome} saiu da programação.`;
  const d = m.depois!;
  const palco = d.palco !== m.antes.palco ? `, ${PALCOS[d.palco].nome}` : "";
  if (d.ini !== m.antes.ini || d.fim !== m.antes.fim)
    return `${m.nome}: agora das ${hora(d.ini)} às ${hora(d.fim)}${palco}. Antes era às ${hora(m.antes.ini)}.`;
  return `${m.nome} mudou de palco: ${PALCOS[d.palco].nome}.`;
}

export function MudancasFavoritos({ favs }: { favs: string[] }) {
  const [, redesenhar] = useState(0);
  // Só compara depois da primeira pintura: aí o app já aplicou a última grade guardada no aparelho,
  // e a comparação não acusa uma "mudança" que é só a grade que veio com o app.
  const [pronto, setPronto] = useState(false);
  useEffect(() => { setPronto(true); }, []);
  if (!pronto) return null;
  const lista = mudancasNosFavoritos(favs);
  if (!lista.length) return null;
  return (
    <div className="aviso aviso-mudanca" role="status" style={{ marginTop: 14 }}>
      <b>{lista.length > 1 ? "Mudanças nos seus shows" : "Mudança num show seu"}</b>
      <ul>
        {lista.map((m) => <li key={m.id}>{frase(m)}</li>)}
      </ul>
      <button className="btn sec" style={{ marginTop: 8, width: "100%" }} onClick={() => { marcarVistos(favs); redesenhar((n) => n + 1); }}>
        Entendi
      </button>
    </div>
  );
}
