import { ler, gravar } from "../lib/guardar";
import { useEffect, useState } from "react";

// Mostra como colocar o MOO.AI na tela de início do celular.
// No iPhone isso é obrigatório para receber notificações (regra da Apple).

type EventoInstalar = Event & { prompt: () => Promise<void> };

const CHAVE_FECHADO = "mooai.instalar.fechado";

function jaInstalado() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function ehIphone() {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Mac") && "ontouchend" in document);
}

function ehSafari() {
  const ua = navigator.userAgent;
  return !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
}

function IconeCompartilhar() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" style={{ verticalAlign: -3 }} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-label="ícone Compartilhar">
      <path d="M12 3v12M8 7l4-4 4 4" /><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
    </svg>
  );
}

export function Instalar({ podeFechar = true }: { podeFechar?: boolean }) {
  const [fechado, setFechado] = useState(() => ler(CHAVE_FECHADO) === "1");
  const [eventoAndroid, setEventoAndroid] = useState<EventoInstalar | null>(null);

  useEffect(() => {
    const pegar = (e: Event) => { e.preventDefault(); setEventoAndroid(e as EventoInstalar); };
    window.addEventListener("beforeinstallprompt", pegar);
    return () => window.removeEventListener("beforeinstallprompt", pegar);
  }, []);

  if (jaInstalado() || (podeFechar && fechado)) return null;

  const iphone = ehIphone();
  if (!iphone && !eventoAndroid) return null; // computador ou navegador sem instalação

  const fechar = () => { gravar(CHAVE_FECHADO, "1"); setFechado(true); };

  return (
    <div className="card" style={{ marginTop: 18, borderColor: "rgba(72,124,148,.55)", textAlign: "left" }}>
      <div className="card-pad">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
          <div className="eyebrow" style={{ color: "var(--azul-luz)" }}>Coloque o MOO.AI no seu celular</div>
          {podeFechar && <button onClick={fechar} aria-label="Fechar" style={{ color: "var(--creme-fraco)", fontSize: 16, lineHeight: 1 }}>×</button>}
        </div>

        {iphone ? (
          <>
            <p style={{ fontSize: 13.5, lineHeight: 1.5, margin: "8px 0 0", color: "var(--creme-sec)" }}>
              No iPhone, os avisos do festival só chegam se o app estiver na Tela de Início.
            </p>
            {!ehSafari() && (
              <p className="aviso" style={{ margin: "10px 0 0" }}>
                <b>Abra este link no Safari.</b> Pelo Chrome ou outro navegador do iPhone não dá para adicionar.
              </p>
            )}
            <ol style={{ margin: "10px 0 0", paddingLeft: 20, fontSize: 13.5, lineHeight: 1.7 }}>
              <li>Toque em <b>Compartilhar</b> <IconeCompartilhar /> na barra do Safari</li>
              <li>Role e toque em <b>Adicionar à Tela de Início</b></li>
              <li>Toque em <b>Adicionar</b>, no canto de cima</li>
            </ol>
            <p style={{ fontSize: 12, color: "var(--creme-fraco)", margin: "8px 0 0" }}>
              Depois, abra o MOO.AI pelo ícone novo na tela do celular.
            </p>
          </>
        ) : (
          <>
            <p style={{ fontSize: 13.5, lineHeight: 1.5, margin: "8px 0 12px", color: "var(--creme-sec)" }}>
              Instale para abrir com um toque e receber os avisos do festival.
            </p>
            <button className="btn" onClick={() => eventoAndroid?.prompt()}>Instalar o MOO.AI</button>
          </>
        )}
      </div>
    </div>
  );
}
