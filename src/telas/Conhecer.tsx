import { CONHECER_FONTE, LUGARES, RESTAURANTE_MR_MOO, linkMapa } from "../dados/conhecer";

export function Conhecer() {
  const r = RESTAURANTE_MR_MOO;
  return (
    <div style={{ padding: "20px 0 0" }}>
      <div className="eyebrow">Antes ou depois do festival</div>
      <h1 className="disp" style={{ marginTop: 6 }}>Conheça São José</h1>
      <p style={{ fontSize: 14, color: "var(--creme-sec)", margin: "8px 0 0", lineHeight: 1.5 }}>
        O festival é num sábado, das 13h às 19h, e não tem reentrada. Aproveite a sexta ou o domingo para conhecer a cidade.
      </p>

      <div className="card card-pad" style={{ marginTop: 14 }}>
        <div className="eyebrow" style={{ color: "var(--caramelo-luz)" }}>Restaurante</div>
        <div className="disp" style={{ fontSize: 24, marginTop: 4 }}>{r.nome}</div>
        <p style={{ fontSize: 14, lineHeight: 1.5, color: "var(--creme-sec)", margin: "6px 0 0" }}>{r.texto}</p>
        <p style={{ fontSize: 14, lineHeight: 1.45, color: "var(--creme-fraco)", margin: "6px 0 0" }}>{r.endereco}</p>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <a className="chip" href={r.instagram.url} target="_blank" rel="noopener noreferrer">{r.instagram.sub} ↗</a>
          <a className="chip" href={linkMapa(r.nome, r.endereco)} target="_blank" rel="noopener noreferrer">Ver no mapa ↗</a>
        </div>
      </div>

      <div className="rule" />
      <div className="eyebrow">Passeios na cidade</div>
      {LUGARES.map((l) => (
        <div key={l.nome} className="item" style={{ display: "block" }}>
          <div style={{ fontSize: 14, color: "var(--creme-fraco)" }}>{l.tipo}</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{l.nome}</div>
          <p style={{ fontSize: 14, lineHeight: 1.45, color: "var(--creme-sec)", margin: "4px 0 0" }}>{l.texto}</p>
          <div style={{ fontSize: 14, color: "var(--creme-fraco)", marginTop: 5, lineHeight: 1.4 }}>{l.endereco}</div>
          <div style={{ fontSize: 14, color: "var(--creme-fraco)", marginTop: 2, lineHeight: 1.4 }}>{l.horario}</div>
          <a href={linkMapa(l.nome, l.endereco)} target="_blank" rel="noopener noreferrer"
             style={{ display: "inline-flex", alignItems: "center", minHeight: 44, marginTop: 2, fontSize: 14, color: "var(--caramelo-luz)" }}>Ver no mapa ↗</a>
        </div>
      ))}
      <p style={{ fontSize: 14, color: "var(--creme-fraco)", margin: "10px 0 0", lineHeight: 1.45 }}>{CONHECER_FONTE}</p>
    </div>
  );
}
