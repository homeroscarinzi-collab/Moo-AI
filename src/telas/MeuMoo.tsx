import type { Aba, IrPara } from "../App";
import { apagarDados } from "../lib/apagar";
import { FESTIVAL, PALCOS, SHOWS } from "../dados/festival";
import { useState } from "react";
import { limparNome, primeiroNome } from "../lib/participante";
import { conflitos } from "../lib/favoritos";
import { faltaParaFestival, hora, minutoDoFestival } from "../lib/tempo";
import { useAgora } from "../lib/useAgora";
import { Instalar } from "../componentes/Instalar";
import { MeuSetor } from "../componentes/MeuSetor";
import { AntesDoDia } from "../componentes/AntesDoDia";
import { MudancasFavoritos } from "../componentes/MudancasFavoritos";
import { agendaDeExemplo, servicoLigado } from "../lib/dadosVivos";

type Props = { favs: string[]; irPara: IrPara; nome: string; trocarNome: (nome: string) => void };

export function MeuMoo({ favs, irPara, nome, trocarNome }: Props) {
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState(nome);
  const agora = useAgora();
  const falta = faltaParaFestival(agora);
  const minuto = minutoDoFestival(agora);
  const meus = SHOWS.filter((s) => favs.includes(s.id)).sort((a, b) => a.ini - b.ini);
  const conf = conflitos(favs);
  const terminou = agora > FESTIVAL.fim;
  const tocandoAgora = minuto === null ? undefined : meus.find((s) => s.ini <= minuto && s.fim > minuto);
  const proximo = terminou ? undefined : minuto === null ? meus[0] : tocandoAgora ?? meus.find((s) => s.ini > minuto);
  // Na última semana antes do festival, os passos de "Antes do dia 22" sobem para o topo.
  const semanaDoFestival = !falta.comecou && falta.dias < 7;

  return (
    <div style={{ padding: "20px 0 0" }}>
      <div className="eyebrow">Meu MOO</div>
      <h1 className="disp" style={{ marginTop: 6 }}>Olá,<br />{primeiroNome(nome) || "você"}</h1>
      {editando ? (
        <form
          onSubmit={(e) => { e.preventDefault(); if (limparNome(rascunho)) { trocarNome(rascunho); setEditando(false); } }}
          style={{ display: "flex", gap: 8, marginTop: 8 }}
        >
          <input className="campo-nome" aria-label="Seu nome" value={rascunho} onChange={(e) => setRascunho(e.target.value)} maxLength={40} autoFocus />
          <button className="btn" type="submit" style={{ width: "auto", fontSize: 17, padding: "10px 14px 8px" }} disabled={!limparNome(rascunho)}>Salvar</button>
        </form>
      ) : (
        <button className="link-teste" style={{ textAlign: "left", marginTop: 4 }} onClick={() => { setRascunho(nome); setEditando(true); }}>
          Não é você? Trocar nome
        </button>
      )}
      <p style={{ fontSize: 14, color: "var(--creme-sec)", margin: "9px 0 0" }}>
        {terminou
          ? "O festival deste ano terminou. Obrigado por ter vindo!"
          : falta.comecou
          ? "O festival está acontecendo. Aproveite."
          : <>Faltam <b style={{ color: "var(--caramelo-luz)" }}>{falta.dias} dias</b> para o Moo. Já dá para montar o seu dia.</>}
      </p>

      {semanaDoFestival && <AntesDoDia favs={favs} irPara={irPara} />}

      {!falta.comecou && <Instalar />}

      {!terminou && <MudancasFavoritos favs={favs} />}

      {proximo ? (
        <div className="card card-pad" style={{ marginTop: 18, display: "flex", gap: 12, alignItems: "center" }}>
          <div className="selo" style={{ flex: "0 0 76px", padding: "9px 6px" }}>
            <span className="n" style={{ fontSize: 30 }}>{hora(proximo.ini)}</span>
            <span className="l" style={{ fontSize: 10.5, letterSpacing: ".1em" }}>{minuto === null ? "no dia 22" : proximo === tocandoAgora ? "agora" : "hoje"}</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="eyebrow">{minuto === null ? "Primeiro favorito" : proximo === tocandoAgora ? "Tocando agora" : "Próximo favorito"}</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginTop: 3 }}>{proximo.nome}</div>
            <div style={{ fontSize: 14, color: "var(--creme-fraco)", marginTop: 2 }}>{PALCOS[proximo.palco].nome}</div>
          </div>
        </div>
      ) : meus.length > 0 || terminou ? (
        <div className="card card-pad" style={{ marginTop: 18 }}>
          <div className="eyebrow">{terminou ? "O festival terminou" : "Seus favoritos de hoje já tocaram"}</div>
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

      {conf.length > 0 && !terminou && (
        <div className="aviso" style={{ marginTop: 11 }}>
          <b>{conf.length > 1 ? `${conf.length} conflitos de horário.` : "Conflito de horário."}</b> {conf[0][0].nome} e {conf[0][1].nome} tocam ao mesmo tempo{conf.length > 1 ? ", entre outros" : ""}. Abra a Agenda para decidir.
        </div>
      )}

      {/* Antes do festival, o setor vem logo aqui. No dia, ele desce para depois dos shows. */}
      {!falta.comecou && <MeuSetor />}
      {!falta.comecou && !semanaDoFestival && <AntesDoDia favs={favs} irPara={irPara} />}

      {meus.length > 0 && (
        <>
          <div className="rule" />
          <div className="eyebrow">Meus shows ({meus.length}){agendaDeExemplo() ? " · horários de exemplo" : ""}</div>
          {meus.map((s) => (
            <button className="slot slot-botao" key={s.id} onClick={() => irPara("agenda", "meus")} aria-label={`${s.nome}, ${hora(s.ini)}, ${PALCOS[s.palco].nome}. Abrir na Agenda`}>
              <div className="hora">{hora(s.ini)}</div>
              <div className="meio">
                <div className="nome">{s.nome}</div>
                <div className="palco">{PALCOS[s.palco].nome} · até {hora(s.fim)}</div>
              </div>
              <span className="seta" aria-hidden="true">›</span>
            </button>
          ))}
        </>
      )}

      {falta.comecou && !terminou && <MeuSetor />}

      <div className="rule" />
      <div className="eyebrow">Atalhos</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 9, marginTop: 10 }}>
        {([["comida", undefined, "Comida", "Estações e bares"], ["festival", "diversao", "Diversão", "Balão, roda, tirolesa"], ["festival", "setores", "Setores", "Extra, VIP, Mesas"], ["festival", "hoteis", "Hotéis", "Onde ficar em SJC e Jacareí"]] as [Aba, string | undefined, string, string][]).map(([aba, secao, t, sub]) => (
          <button key={t} className="stitch" onClick={() => irPara(aba, secao)} style={{ padding: "13px 8px", textAlign: "center", background: "rgba(0,0,0,.22)", minHeight: 76 }}>
            <div className="disp" style={{ fontSize: 20, color: "var(--caramelo-luz)" }}>{t}</div>
            <div style={{ fontSize: 14, color: "var(--creme-fraco)", marginTop: 4, lineHeight: 1.3 }}>{sub}</div>
          </button>
        ))}
      </div>
      <p style={{ fontSize: 14, color: "var(--creme-fraco)", margin: "14px 0 0", lineHeight: 1.45 }}>Dúvidas? Toque no botão vermelho de conversa, no canto da tela, e fale com o MOO Concierge. Em breve: o mapa do festival.</p>

      <div className="rule" />
      <div className="eyebrow" id="privacidade">Privacidade</div>
      <p style={{ fontSize: 14, lineHeight: 1.5, color: "var(--creme-sec)", margin: "8px 0 0" }}>
        Nesta versão de teste, o MOO.AI guarda só neste aparelho o seu nome, os seus favoritos, o setor que você informar e a conversa com o Concierge. Nada disso é enviado ao festival nem a outra empresa. Evite escrever documentos, telefone ou dados de saúde na conversa. {servicoLigado()
          ? "Para mostrar horários, filas e avisos atualizados, o app consulta o serviço de dados do festival (Supabase). Essa consulta não leva nenhuma informação sua; como em qualquer acesso à internet, o serviço recebe o endereço de rede do aparelho."
          : "Para mostrar horários, filas e avisos atualizados, o app baixa do próprio site do app um arquivo com esses dados do festival; esse download não leva nenhuma informação sua."}
      </p>
      {/* A CONFIRMAR antes de publicar: razão social e CNPJ do controlador e nome e contato do encarregado (LGPD).
          Enquanto isso, o texto diz que está "ainda em definição", sem colchetes à vista do público. */}
      <p style={{ fontSize: 14, lineHeight: 1.5, color: "var(--creme-fraco)", margin: "6px 0 0" }}>
        Controlador dos dados e encarregado (DPO): ainda em definição.
      </p>
      <button className="btn sec" style={{ marginTop: 12, width: "100%" }} onClick={apagarDados}>Apagar meus dados deste aparelho</button>
    </div>
  );
}
