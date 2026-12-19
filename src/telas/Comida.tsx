import { useState } from "react";
import { BEBIDAS, CATEGORIAS, ESTACOES, type Categoria, type Fila } from "../dados/festival";
import { NOME_FILA } from "../dados/vivosTipos";
import { algumaFilaInformada, comidaDeExemplo } from "../lib/dadosVivos";

/** "2027-05-22T18:02:00Z" -> "15h02", no horário de Brasília. */
function horaDoInforme(iso: string) {
  const p = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
  const v = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${Number(v("hour"))}h${v("minute")}`;
}

const CLASSE_FILA: Record<Exclude<Fila, null>, string> = { sem: "t-ok", media: "t-med", longa: "t-longa", fechada: "t-fechada" };

export function Comida() {
  const [filtro, setFiltro] = useState<Categoria | "todos">("todos");
  const lista = ESTACOES.filter((e) => filtro === "todos" || e.cat.includes(filtro));

  return (
    <div style={{ padding: "20px 0 0" }}>
      <div className="eyebrow">Open food · open bar premium</div>
      <h1 className="disp" style={{ marginTop: 6 }}>Comida e bebida</h1>
      <p style={{ fontSize: 14, color: "var(--creme-sec)", margin: "8px 0 0", lineHeight: 1.5 }}>
        Tudo incluído no ingresso. Cortes Black Angus, peixes, burger, massas e opções vegetarianas e veganas.
      </p>

      <div className="scroller" style={{ marginTop: 14 }}>
        <button className="chip" aria-pressed={filtro === "todos"} onClick={() => setFiltro("todos")}>Tudo</button>
        {CATEGORIAS.map(([id, nome]) => (
          <button key={id} className="chip" aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{nome}</button>
        ))}
      </div>

      <div style={{ marginTop: 6 }}>
        {lista.map((e) => (
          <div className="item" key={e.id}>
            <div className="thumb" style={{ background: e.cor }}>{e.nome.charAt(0)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{e.prato}</div>
              <div style={{ fontSize: 14, color: "var(--creme-sec)", marginTop: 2 }}>{e.nome}</div>
              <div style={{ fontSize: 14, color: "var(--creme-fraco)", marginTop: 2 }}>{e.chef}</div>
              {e.fila && (
                <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span className={`tag ${CLASSE_FILA[e.fila]}`}>{NOME_FILA[e.fila]}</span>
                  {e.filaEm && <span style={{ fontSize: 14, color: "var(--creme-fraco)" }}>informada às {horaDoInforme(e.filaEm)}</span>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <p style={{ fontSize: 14, color: "var(--creme-fraco)", margin: "10px 0 0", lineHeight: 1.45 }}>
        {comidaDeExemplo() && "Nomes das estações e dos chefs são exemplos até o Mr. Moo divulgar a lista oficial. "}
        {algumaFilaInformada() ? "As filas mostram o último informe da organização e podem ter mudado nos últimos minutos." : "Filas ao vivo entram no app para o dia do festival."}
      </p>

      <div className="rule" />
      <div className="eyebrow">Open bar premium</div>
      <div className="card card-pad" style={{ marginTop: 10 }}>
        <div className="disp" style={{ fontSize: 24, color: "var(--caramelo-luz)" }}>Mais de 200 m de bares</div>
        <div className="chips" style={{ marginTop: 12 }}>
          {BEBIDAS.map((b) => <span key={b} className="chip">{b}</span>)}
        </div>
      </div>
    </div>
  );
}
