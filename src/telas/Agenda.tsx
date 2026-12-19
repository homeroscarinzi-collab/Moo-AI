import { useState } from "react";
import { PALCOS, SHOWS, type PalcoId } from "../dados/festival";
import { conflitos } from "../lib/favoritos";
import { hora, minutoDoFestival } from "../lib/tempo";
import { useAgora } from "../lib/useAgora";
import { agendaDeExemplo, atualizadoEm } from "../lib/dadosVivos";
import { MudancasFavoritos } from "../componentes/MudancasFavoritos";

type Props = { favs: string[]; alternar: (id: string) => void; filtroInicial?: string };
type Filtro = PalcoId | "todos" | "meus";

export function Agenda({ favs, alternar, filtroInicial }: Props) {
  const [filtro, setFiltro] = useState<Filtro>(() =>
    filtroInicial === "meus" || (filtroInicial && filtroInicial in PALCOS) ? (filtroInicial as Filtro) : "todos",
  );
  const minuto = minutoDoFestival(useAgora());
  const conf = conflitos(favs);
  const exemplo = agendaDeExemplo();
  const data = atualizadoEm();
  const quando = data ? new Date(data).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).replace(",", " às") : "";

  const lista = SHOWS.filter((s) =>
    filtro === "todos" ? true : filtro === "meus" ? favs.includes(s.id) : s.palco === filtro,
  ).sort((a, b) => a.ini - b.ini || a.palco.localeCompare(b.palco));

  const filtros: [typeof filtro, string][] = [
    ["todos", "Todos"],
    ["meus", "Meus"],
    ...(Object.keys(PALCOS) as PalcoId[]).map((p) => [p, PALCOS[p].curto] as [PalcoId, string]),
  ];

  return (
    <div style={{ padding: "20px 0 0" }}>
      <div className="eyebrow">Um dia · 13h às 19h</div>
      <h1 className="disp" style={{ marginTop: 6 }}>Agenda</h1>
      <p style={{ fontSize: 14, color: "var(--creme-sec)", margin: "8px 0 0", lineHeight: 1.5 }}>
        Quatro palcos tocam ao mesmo tempo. Favorite o que quer ver e o app avisa quando dois se cruzam.
      </p>
      {exemplo && (
        <p className="aviso" style={{ marginTop: 12 }}>
          Só {SHOWS.filter((s) => s.confirmado).map((s) => s.nome).join(" e ")} estão confirmados pelo festival. Os outros nomes e todos os horários são exemplos até a programação oficial sair.
        </p>
      )}
      <MudancasFavoritos favs={favs} />
      {quando && <p className="atualizado">Atualizada pela organização em {quando}.</p>}

      <div className="chips" style={{ marginTop: 14 }}>
        {filtros.map(([id, nome]) => (
          <button key={id} className="chip" aria-pressed={filtro === id} aria-label={id in PALCOS ? PALCOS[id as PalcoId].nome : undefined} onClick={() => setFiltro(id)}>{nome}</button>
        ))}
      </div>

      {conf.length > 0 && (
        <div className="aviso" style={{ marginTop: 14 }}>
          <b>{conf.length} conflito{conf.length > 1 ? "s" : ""} na sua lista.</b>
          {conf.map(([a, b]) => (
            <div key={a.id + b.id}>{a.nome} × {b.nome} · {hora(Math.max(a.ini, b.ini))}</div>
          ))}
          <div style={{ marginTop: 6 }}>Toque no coração de um deles para tirar da sua lista.</div>
        </div>
      )}

      <div style={{ marginTop: 10 }}>
        {lista.length === 0 && <div className="vazio">Você ainda não favoritou nenhum show.</div>}
        {lista.map((s) => {
          const agora = minuto !== null && s.ini <= minuto && s.fim > minuto;
          const fav = favs.includes(s.id);
          return (
            <div className="slot" key={s.id}>
              <div className="hora">{hora(s.ini)}</div>
              <div className="meio">
                <div className="nome">
                  {s.nome} {exemplo && (s.confirmado ? <span className="tag t-ok" style={{ verticalAlign: 2 }}>artista confirmado · horário a confirmar</span> : <span className="tag t-med" style={{ verticalAlign: 2 }}>exemplo</span>)} {agora && <span className="tag t-agora" style={{ verticalAlign: 2 }}>agora</span>}
                </div>
                <div className="palco">
                  <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: PALCOS[s.palco].cor, marginRight: 5, verticalAlign: 1 }} />
                  {PALCOS[s.palco].nome} · até {hora(s.fim)}
                </div>
              </div>
              <button className="fav" aria-pressed={fav} aria-label={fav ? `Tirar ${s.nome} dos favoritos` : `Favoritar ${s.nome}`} onClick={() => alternar(s.id)}>♥</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
