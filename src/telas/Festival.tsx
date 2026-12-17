import { CUPOM_ACCOR, DIVERSAO, FOTO_DIVERSAO, HOTEIS, HOTEIS_AVISO, HOTEIS_FONTE, LINKS, ONDE_FICAR, PARCEIROS, REGRAS, REGRAS_INGRESSO, SETORES } from "../dados/festival";
import { linkMapa } from "../dados/conhecer";

function Regras({ lista }: { lista: typeof REGRAS }) {
  return (
    <ul className="regras" style={{ marginTop: 10 }}>
      {lista.map((r) => (
        <li key={r.titulo}><span className="ic">{r.icone}</span><span><b>{r.titulo}.</b> {r.texto}</span></li>
      ))}
    </ul>
  );
}

/** Apaga tudo o que o MOO.AI guardou neste celular (nome, favoritos, setor, conversa) e recarrega o app. */
function apagarDados() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith("mooai.")).forEach((k) => localStorage.removeItem(k));
  } catch { /* sem armazenamento: nada a apagar */ }
  location.reload();
}

export function Festival() {
  return (
    <div style={{ padding: "20px 0 0" }}>
      <div className="eyebrow">O maior churrasco do mundo</div>
      <h1 className="disp" style={{ marginTop: 6 }}>Festival</h1>

      <div className="rule" />
      <div className="eyebrow">Diversão</div>
      <figure className="foto-larga">
        <img src={`${import.meta.env.BASE_URL}${FOTO_DIVERSAO.arquivo}`} alt="Balões, roda-gigante e a área de bares do festival" loading="lazy" />
        <figcaption>{FOTO_DIVERSAO.legenda}</figcaption>
      </figure>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 9, marginTop: 10 }}>
        {DIVERSAO.map((d) => (
          <div key={d.nome} className="stitch" style={{ overflow: "hidden", background: "rgba(0,0,0,.22)" }}>
            {d.foto && <img className="foto-card" src={`${import.meta.env.BASE_URL}${d.foto}`} alt={d.nome} loading="lazy" />}
            <div style={{ padding: "10px 10px 12px" }}>
              <div className="disp" style={{ fontSize: 18, color: "var(--caramelo-luz)" }}>{d.nome}</div>
              <div style={{ fontSize: 12.5, color: "var(--creme-fraco)", marginTop: 5, lineHeight: 1.35 }}>{d.texto}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="rule" />
      <div className="eyebrow">Setores</div>
      {SETORES.map((s) => (
        <div key={s.nome} className="card card-pad" style={{ marginTop: 10 }}>
          <div className="disp" style={{ fontSize: 24 }}>{s.nome}</div>
          <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: 13.5, lineHeight: 1.55, color: "var(--creme-sec)" }}>
            {s.itens.map((i) => <li key={i}>{i}</li>)}
          </ul>
        </div>
      ))}

      <div className="rule" />
      <div className="eyebrow">Regras do festival</div>
      <Regras lista={REGRAS} />
      <div className="eyebrow" style={{ marginTop: 18 }}>Ingressos</div>
      <Regras lista={REGRAS_INGRESSO} />

      <div className="rule" />
      <div className="eyebrow">Onde ficar</div>
      <p style={{ fontSize: 13.5, lineHeight: 1.5, color: "var(--creme-sec)", margin: "8px 0 0" }}>{ONDE_FICAR.intro}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 9, marginTop: 10 }}>
        {ONDE_FICAR.cidades.map((c) => (
          <div key={c.nome} className="stitch" style={{ padding: "12px 10px", background: "rgba(0,0,0,.22)" }}>
            <div className="disp" style={{ fontSize: 18, color: "var(--caramelo-luz)" }}>{c.nome}</div>
            <div style={{ fontSize: 12.5, color: "var(--creme-fraco)", marginTop: 5, lineHeight: 1.35 }}>{c.texto}</div>
          </div>
        ))}
      </div>
      <ul style={{ margin: "12px 0 0", paddingLeft: 18, fontSize: 13, lineHeight: 1.55, color: "var(--creme-sec)" }}>
        {ONDE_FICAR.dicas.map((d) => <li key={d}>{d}</li>)}
      </ul>
      <p style={{ fontSize: 12.5, color: "var(--creme-fraco)", margin: "8px 0 0" }}>{ONDE_FICAR.parceiros}</p>

      <div className="eyebrow" style={{ marginTop: 18 }}>Hotéis</div>
      <p className="hotel-aviso">{HOTEIS_AVISO}</p>
      {HOTEIS.map((h) => (
        <div key={h.nome} className={h.accor ? "card card-pad hotel hotel-accor" : "card card-pad hotel"} style={{ marginTop: 10 }}>
          {h.accor && (
            <div className="selo-accor" aria-label="Accor preferencial, exemplo">
              <span className="selo-ic" aria-hidden="true">★</span> Accor preferencial <span className="selo-ex">exemplo</span>
            </div>
          )}
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: h.accor ? 8 : 0 }}>{h.nome}</div>
          <div style={{ fontSize: 12, color: "var(--creme-fraco)", marginTop: 2 }}>{h.rede} · {h.cidade}</div>
          <div style={{ fontSize: 12.5, color: "var(--creme-sec)", marginTop: 5, lineHeight: 1.4 }}>{h.endereco}</div>
          {h.accor && (
            <div className="cupom">
              <span className="cupom-cod">{CUPOM_ACCOR.codigo}</span>
              <span className="cupom-txt">{CUPOM_ACCOR.texto}</span>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            <a className="chip" href={h.site} target="_blank" rel="noopener noreferrer">Site do hotel ↗</a>
            <a className="chip" href={linkMapa(h.nome, `${h.endereco}, ${h.cidade}`)} target="_blank" rel="noopener noreferrer">Ver no mapa ↗</a>
          </div>
        </div>
      ))}
      <p style={{ fontSize: 12.5, color: "var(--creme-fraco)", margin: "10px 0 0", lineHeight: 1.45 }}>{HOTEIS_FONTE}</p>

      <div className="rule" />
      <div className="eyebrow">Fale com o festival</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
        {LINKS.map((l) => (
          <a key={l.nome} href={l.url} target="_blank" rel="noopener noreferrer" className="card card-pad"
             style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "inherit", textDecoration: "none" }}>
            <span>
              <span style={{ fontSize: 15, fontWeight: 600, display: "block" }}>{l.nome}</span>
              <span style={{ fontSize: 12, color: "var(--creme-fraco)" }}>{l.sub}</span>
            </span>
            <span style={{ color: "var(--caramelo-luz)", fontSize: 18 }}>↗</span>
          </a>
        ))}
      </div>

      <div className="rule" />
      <div className="eyebrow">Parceiros e reconhecimento</div>
      {PARCEIROS.map((p) => (
        <div key={p.nome} className="card card-pad" style={{ marginTop: 10 }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{p.nome}</div>
          <p style={{ fontSize: 13, lineHeight: 1.5, color: "var(--creme-sec)", margin: "5px 0 0" }}>{p.texto}</p>
        </div>
      ))}

      <div className="rule" />
      <div className="eyebrow">Privacidade</div>
      <p style={{ fontSize: 13, lineHeight: 1.5, color: "var(--creme-sec)", margin: "8px 0 0" }}>
        Nesta versão de teste, o MOO.AI guarda só neste aparelho o seu nome, os seus favoritos, o setor que você informar e a conversa com o Concierge. Nada disso é enviado ao festival nem a outra empresa. Evite escrever documentos, telefone ou dados de saúde na conversa.
      </p>
      {/* A CONFIRMAR antes de publicar: quem é o controlador dos dados e quem é o encarregado (LGPD). */}
      <p style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--creme-fraco)", margin: "6px 0 0" }}>
        Controlador dos dados: [RAZÃO SOCIAL E CNPJ A CONFIRMAR]. Encarregado (DPO): [NOME E CONTATO A CONFIRMAR].
      </p>
      <button className="btn" style={{ marginTop: 12, width: "100%" }} onClick={apagarDados}>Apagar meus dados deste aparelho</button>
    </div>
  );
}
