import { useState } from "react";
import type { IrPara } from "../App";
import { FESTIVAL, LINKS } from "../dados/festival";
import { gravar, ler } from "../lib/guardar";

// Três passos antes do festival, cada um com quando e onde fazer. A pessoa marca o que já fez
// (guardado só neste aparelho). "Escolher seus shows" se marca sozinho quando há um favorito.
const CHAVE = "mooai.antes-do-dia";

/** 72 horas antes do início, pela regra de transferência de ingressos da Ingresse. */
const LIMITE_TRANSFERENCIA = new Date(FESTIVAL.inicio.getTime() - 72 * 3600_000);
const dataHora = (d: Date) => {
  const p = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "numeric" }).formatToParts(d);
  const v = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${v("day")}/${v("month")}, às ${Number(v("hour"))}h`;
};

function lerFeitos(): string[] {
  try { const v = JSON.parse(ler(CHAVE) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}

type Props = { favs: string[]; irPara: IrPara };

export function AntesDoDia({ favs, irPara }: Props) {
  const [feitos, setFeitos] = useState<string[]>(lerFeitos);
  const ingresse = LINKS.find((l) => l.nome === "Comprar ingresso");
  const passos = [
    {
      id: "transferir",
      titulo: "Transferir ingressos de convidados",
      quando: Date.now() > LIMITE_TRANSFERENCIA.getTime()
        ? `O prazo terminou em ${dataHora(LIMITE_TRANSFERENCIA)}. Para dúvidas, fale com a Ingresse.`
        : `Até ${dataHora(LIMITE_TRANSFERENCIA)}, 72 horas antes do início.`,
      onde: "Na Ingresse. Só se você comprou ingressos para outras pessoas.",
      acao: ingresse && <a className="chip" href={ingresse.url} target="_blank" rel="noopener noreferrer">Abrir a Ingresse ↗</a>,
    },
    {
      id: "documento",
      titulo: "Separar o documento oficial com foto",
      quando: "Na véspera, antes de sair de casa.",
      onde: "Ele é pedido na entrada. Menores de 18 anos não entram.",
    },
    {
      id: "shows",
      titulo: "Escolher seus shows",
      quando: "Antes do dia 22.",
      onde: "Na Agenda. Quatro palcos tocam ao mesmo tempo.",
      acao: <button className="chip" onClick={() => irPara("agenda")}>Abrir a Agenda</button>,
      automatico: favs.length > 0,
    },
  ];
  const feito = (p: (typeof passos)[number]) => !!p.automatico || feitos.includes(p.id);
  const alternar = (id: string) => {
    const novo = feitos.includes(id) ? feitos.filter((x) => x !== id) : [...feitos, id];
    gravar(CHAVE, JSON.stringify(novo));
    setFeitos(novo);
  };
  const prontos = passos.filter(feito).length;

  if (prontos === passos.length) {
    return (
      <div className="card card-pad" style={{ marginTop: 14 }}>
        <div className="eyebrow">Antes do dia 22</div>
        <p style={{ fontSize: 14, margin: "6px 0 0", color: "var(--creme-sec)" }}>Tudo pronto. Os três passos estão feitos.</p>
      </div>
    );
  }
  return (
    <div className="card card-pad" style={{ marginTop: 14 }}>
      <div className="eyebrow">Antes do dia 22 · {prontos} de {passos.length} feitos</div>
      {passos.map((p) => (
        <div key={p.id} className="passo">
          <label className="passo-marca">
            <input type="checkbox" checked={feito(p)} disabled={!!p.automatico} onChange={() => alternar(p.id)} />
            <span className={feito(p) ? "passo-titulo feito" : "passo-titulo"}>{p.titulo}</span>
          </label>
          {!feito(p) && (
            <div className="passo-detalhe">
              <div><b>Quando:</b> {p.quando}</div>
              <div><b>Onde:</b> {p.onde}</div>
              {p.acao && <div style={{ marginTop: 8 }}>{p.acao}</div>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
