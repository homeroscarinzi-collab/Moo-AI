import { FESTIVAL, REGRAS, PARTICIPANTE_TESTE } from "../dados/festival";
import { faltaParaFestival } from "../lib/tempo";
import { useAgora } from "../lib/useAgora";
import { Instalar } from "../componentes/Instalar";
import { useState } from "react";
import { limparNome } from "../lib/participante";
import { servicoLigado } from "../lib/dadosVivos";

type Props = { onEntrar: (nome: string) => void; nomeAtual?: string };

export function BoasVindas({ onEntrar, nomeAtual = "" }: Props) {
  const falta = faltaParaFestival(useAgora());
  const [nome, setNome] = useState(nomeAtual);
  const pronto = limparNome(nome) !== "";

  return (
    <div style={{ padding: "30px 0 0", textAlign: "center" }}>
      <div className="eyebrow">{FESTIVAL.cidade}</div>
      <div className="scr" style={{ fontSize: 40, color: "var(--azul-luz)", lineHeight: 0.9, margin: "14px 0 -4px" }}>
        Viva o
      </div>
      <h1 className="disp" style={{ fontSize: "clamp(40px, 13vw, 54px)" }}>Extraordinário</h1>
      <div className="disp" style={{ fontSize: 21, color: "var(--caramelo)", marginTop: 10 }}>
        22 de maio de 2027 · 13h às 19h
      </div>

      <div className="contagem" style={{ margin: "24px 0 0" }} aria-label="Contagem regressiva">
        <div className="selo"><span className="n">{falta.dias}</span><span className="l">dias</span></div>
        <div className="selo"><span className="n">{falta.horas}</span><span className="l">horas</span></div>
        <div className="selo"><span className="n">{falta.minutos}</span><span className="l">min</span></div>
      </div>

      <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--creme-sec)", margin: "22px 4px 0" }}>
        O maior churrasco do mundo. Seis horas, quatro palcos ao mesmo tempo e centenas de estações.
        O MOO.AI existe para você não perder o que importa.
      </p>

      <Instalar podeFechar={false} />

      <div className="rule" />
      <ul className="regras">
        {REGRAS.map((r) => (
          <li key={r.titulo}>
            <span className="ic">{r.icone}</span>
            <span><b>{r.titulo}.</b> {r.texto}</span>
          </li>
        ))}
      </ul>

      <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
        <form
          onSubmit={(e) => { e.preventDefault(); if (pronto) onEntrar(nome); }}
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          <label htmlFor="nome" className="disp" style={{ fontSize: 22, color: "var(--caramelo-luz)" }}>
            Como você quer ser chamado?
          </label>
          <input
            id="nome"
            className="campo-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome"
            maxLength={40}
            autoComplete="given-name"
            enterKeyHint="go"
          />
          <button className="btn" type="submit" disabled={!pronto}>Entrar</button>
        </form>
        <button className="link-teste" onClick={() => onEntrar(PARTICIPANTE_TESTE.nome)}>
          Só quero ver: entrar como {PARTICIPANTE_TESTE.nome} (teste)
        </button>
        <p style={{ fontSize: 14, color: "var(--creme-fraco)", margin: 0, lineHeight: 1.45 }}>
          Versão de teste. O acesso pelo ingresso comprado entra quando a integração com a Ingresse estiver definida. Privacidade: nesta versão, seu nome, seus favoritos, seu setor e a conversa com o Concierge ficam só neste aparelho, não são enviados a ninguém e continuam lá quando o app for atualizado. {servicoLigado() ? "O app só consulta o serviço de dados do festival (Supabase) para buscar horários, filas e avisos, sem enviar nada seu." : "O app só baixa do site dele os horários, filas e avisos do festival."} Você pode apagar tudo no fim da tela Meu MOO.
        </p>
      </div>
    </div>
  );
}
