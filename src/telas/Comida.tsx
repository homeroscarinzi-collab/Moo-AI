import { useState } from "react";
import { BEBIDAS, CATEGORIAS, ESTACOES, type Categoria } from "../dados/festival";

export function Comida() {
  const [filtro, setFiltro] = useState<Categoria | "todos">("todos");
  const lista = ESTACOES.filter((e) => filtro === "todos" || e.cat.includes(filtro));

  return (
    <div style={{ padding: "20px 0 0" }}>
      <div className="eyebrow">Open food · open bar premium</div>
      <h1 className="disp" style={{ marginTop: 6 }}>Comida e bebida</h1>
      <p style={{ fontSize: 13.5, color: "var(--creme-sec)", margin: "8px 0 0", lineHeight: 1.5 }}>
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
              <div style={{ fontSize: 12.5, color: "var(--creme-sec)", marginTop: 2 }}>{e.nome}</div>
              <div style={{ fontSize: 12, color: "var(--creme-fraco)", marginTop: 2 }}>{e.chef}</div>
            </div>
          </div>
        ))}
      </div>
      <p style={{ fontSize: 11.5, color: "var(--creme-fraco)", margin: "10px 0 0", lineHeight: 1.45 }}>
        Nomes das estações e dos chefs são exemplos até o Mr. Moo divulgar a lista oficial. Filas ao vivo entram no app para o dia do festival.
      </p>

      <div className="rule" />
      <div className="eyebrow">Open bar premium</div>
      <div className="card card-pad" style={{ marginTop: 10 }}>
        <div className="disp" style={{ fontSize: 17, color: "var(--caramelo-luz)" }}>Mais de 200 m de bares</div>
        <div className="chips" style={{ marginTop: 12 }}>
          {BEBIDAS.map((b) => <span key={b} className="chip">{b}</span>)}
        </div>
      </div>
    </div>
  );
}
