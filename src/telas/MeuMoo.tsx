import type { Aba } from "../App";
import { PALCOS, PARTICIPANTE_TESTE, SHOWS } from "../dados/festival";
import { conflitos } from "../lib/favoritos";
import { faltaParaFestival, hora, minutoDoFestival } from "../lib/tempo";
import { useAgora } from "../lib/useAgora";
import { Instalar } from "../componentes/Instalar";

type Props = { favs: string[]; irPara: (aba: Aba) => void };

export function MeuMoo({ favs, irPara }: Props) {
  const agora = useAgora();
  const falta = faltaParaFestival(agora);
  const minuto = minutoDoFestival(agora);
  const meus = SHOWS.filter((s) => favs.includes(s.id)).sort((a, b) => a.ini - b.ini);
  const conf = conflitos(favs);
  const proximo = minuto === null ? meus[0] : meus.find((s) => s.ini > minuto);

  return (
    <div style={{ padding: "20px 0 0" }}>
      <div className="eyebrow">Meu MOO</div>
      <h1 className="disp" style={{ marginTop: 6 }}>Olá,<br />{PARTICIPANTE_TESTE.primeiroNome}</h1>
      <p style={{ fontSize: 14, color: "var(--creme-sec)", margin: "9px 0 0" }}>
        {falta.comecou
          ? "O festival está acontecendo. Aproveite."
          : <>Faltam <b style={{ color: "var(--caramelo-luz)" }}>{falta.dias} dias</b> para o Moo. Já dá para montar o seu dia.</>}
      </p>

      <Instalar />

      {proximo ? (
        <div className="card card-pad" style={{ marginTop: 18, display: "flex", gap: 12, alignItems: "center" }}>
          <div className="selo" style={{ flex: "0 0 76px", padding: "9px 6px" }}>
            <span className="n" style={{ fontSize: 22 }}>{hora(proximo.ini)}</span>
            <span className="l" style={{ fontSize: 9, letterSpacing: ".1em" }}>no dia 22</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="eyebrow">Primeiro favorito</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginTop: 3 }}>{proximo.nome}</div>
            <div style={{ fontSize: 12.5, color: "var(--creme-fraco)", marginTop: 2 }}>{PALCOS[proximo.palco].nome}</div>
          </div>
        </div>
      ) : (
        <div className="card card-pad" style={{ marginTop: 18 }}>
          <div className="eyebrow">Seu dia ainda está vazio</div>
          <p style={{ fontSize: 14, lineHeight: 1.5, margin: "6px 0 12px" }}>
            Quatro palcos tocam ao mesmo tempo. Marque os shows que quer ver e o app avisa quando dois se cruzam.
          </p>
          <button className="btn" onClick={() => irPara("agenda")}>Montar minha agenda</button>
        </div>
      )}

      {conf.length > 0 && (
        <div className="aviso" style={{ marginTop: 11 }}>
          <b>Conflito de horário.</b> {conf[0][0].nome} e {conf[0][1].nome} tocam ao mesmo tempo. Abra a Agenda para decidir.
        </div>
      )}

      {meus.length > 0 && (
        <>
          <div className="rule" />
          <div className="eyebrow">Meus shows ({meus.length})</div>
          {meus.map((s) => (
            <div className="slot" key={s.id}>
              <div className="hora">{hora(s.ini)}</div>
              <div className="meio">
                <div className="nome">{s.nome}</div>
                <div className="palco">{PALCOS[s.palco].nome} · até {hora(s.fim)}</div>
              </div>
            </div>
          ))}
        </>
      )}

      <div className="rule" />
      <div className="eyebrow">Atalhos</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 9, marginTop: 10 }}>
        {([["comida", "Comida", "Estações e bares"], ["festival", "Diversão", "Balão, roda, tirolesa"], ["festival", "Setores", "Extra, VIP, Mesas"]] as [Aba, string, string][]).map(([aba, t, sub]) => (
          <button key={t} className="stitch" onClick={() => irPara(aba)} style={{ padding: "13px 8px", textAlign: "center", background: "rgba(0,0,0,.22)" }}>
            <div className="disp" style={{ fontSize: 13, color: "var(--caramelo-luz)" }}>{t}</div>
            <div style={{ fontSize: 10.5, color: "var(--creme-fraco)", marginTop: 4, lineHeight: 1.3 }}>{sub}</div>
          </button>
        ))}
      </div>
      <p style={{ fontSize: 11.5, color: "var(--creme-fraco)", margin: "14px 0 0" }}>Dúvidas? Toque em "Pergunte" e fale com o MOO Concierge. Em breve: o mapa do festival.</p>
    </div>
  );
}
