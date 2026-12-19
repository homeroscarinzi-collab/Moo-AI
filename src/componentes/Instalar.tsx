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

/** Dentro de outra página (ex.: a POC aberta no Claude): instalar não faz sentido. */
function dentroDeOutraPagina() {
  try { return window.self !== window.top; } catch { return true; }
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

// Na tela de boas-vindas (podeFechar=false) o aviso aparece aberto.
// Depois que a pessoa entrou com o nome (Meu MOO), ele vira uma linha discreta que se abre ao tocar,
// some com "Já instalei" ou "×", e nunca aparece quando o app já está aberto pelo ícone.
export function Instalar({ podeFechar = true }: { podeFechar?: boolean }) {
  const [fechado, setFechado] = useState(() => ler(CHAVE_FECHADO) === "1");
  const [aberto, setAberto] = useState(!podeFechar);
  const [eventoAndroid, setEventoAndroid] = useState<EventoInstalar | null>(null);

  useEffect(() => {
    const pegar = (e: Event) => { e.preventDefault(); setEventoAndroid(e as EventoInstalar); };
    const instalou = () => { gravar(CHAVE_FECHADO, "1"); setFechado(true); setEventoAndroid(null); };
    window.addEventListener("beforeinstallprompt", pegar);
    window.addEventListener("appinstalled", instalou);
    return () => {
      window.removeEventListener("beforeinstallprompt", pegar);
      window.removeEventListener("appinstalled", instalou);
    };
  }, []);

  if (jaInstalado() || (podeFechar && (fechado || dentroDeOutraPagina()))) return null;

  const iphone = ehIphone();
  if (!iphone && !eventoAndroid) return null; // computador ou navegador sem instalação

  const fechar = () => { gravar(CHAVE_FECHADO, "1"); setFechado(true); };

  if (!aberto) {
    return (
      <div className="card card-pad" style={{ marginTop: 18, borderColor: "rgba(72,124,148,.55)", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px" }}>
        <button onClick={() => setAberto(true)} style={{ flex: 1, textAlign: "left", fontSize: 14, color: "var(--creme-sec)", lineHeight: 1.4 }}>
          <span style={{ color: "var(--azul-luz)", fontWeight: 600 }}>Ainda não instalou?</span> Veja como colocar o MOO.AI no celular ›
        </button>
        <button onClick={fechar} aria-label="Não mostrar mais" style={{ color: "var(--creme-fraco)", fontSize: 18, lineHeight: 1, width: 32, height: 32 }}>×</button>
      </div>
    );
  }

  return (
    <div className="card" style={{ marginTop: 18, borderColor: "rgba(72,124,148,.55)", textAlign: "left" }}>
      <div className="card-pad">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
          <div className="eyebrow" style={{ color: "var(--azul-luz)" }}>Coloque o MOO.AI no seu celular</div>
          {podeFechar && <button onClick={fechar} aria-label="Fechar" style={{ color: "var(--creme-fraco)", fontSize: 16, lineHeight: 1 }}>×</button>}
        </div>

        {iphone ? (
          <>
            <p style={{ fontSize: 14, lineHeight: 1.5, margin: "8px 0 0", color: "var(--creme-sec)" }}>
              No iPhone, adicione o MOO.AI à Tela de Início para abrir com um toque, como um app.
            </p>
            {!ehSafari() && (
              <p className="aviso" style={{ margin: "10px 0 0" }}>
                <b>Abra este link no Safari.</b> Pelo Chrome ou outro navegador do iPhone não dá para adicionar.
              </p>
            )}
            <ol style={{ margin: "10px 0 0", paddingLeft: 20, fontSize: 14, lineHeight: 1.7 }}>
              <li>Toque em <b>Compartilhar</b> <IconeCompartilhar /> na barra do Safari</li>
              <li>Role e toque em <b>Adicionar à Tela de Início</b></li>
              <li>Toque em <b>Adicionar</b>, no canto de cima</li>
            </ol>
            <p style={{ fontSize: 14, color: "var(--creme-fraco)", margin: "8px 0 0" }}>
              Depois, abra o MOO.AI pelo ícone novo na tela do celular.
            </p>
            {!podeFechar && (
              <p style={{ fontSize: 14, color: "var(--creme-fraco)", margin: "6px 0 0" }}>
                Dica: instale primeiro e digite seu nome já no app instalado. O iPhone não leva para o ícone o que foi feito no Safari.
              </p>
            )}
            {podeFechar && (
              <button className="btn sec" style={{ marginTop: 12, fontSize: 17 }} onClick={fechar}>Já instalei</button>
            )}
          </>
        ) : (
          <>
            <p style={{ fontSize: 14, lineHeight: 1.5, margin: "8px 0 12px", color: "var(--creme-sec)" }}>
              Instale para abrir com um toque, como um app.
            </p>
            <button className="btn" onClick={() => eventoAndroid?.prompt()}>Instalar o MOO.AI</button>
          </>
        )}
      </div>
    </div>
  );
}
