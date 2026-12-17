import { useEffect, useRef, useState } from "react";
import { useFavoritos } from "./lib/favoritos";
import { BoasVindas } from "./telas/BoasVindas";
import { MeuMoo } from "./telas/MeuMoo";
import { Agenda } from "./telas/Agenda";

type Aba = "inicio" | "agenda";
const CHAVE_ENTROU = "mooai.entrou";

export default function App() {
  const [entrou, setEntrou] = useState(() => localStorage.getItem(CHAVE_ENTROU) === "1");
  const [aba, setAba] = useState<Aba>("inicio");
  const { favs, alternar } = useFavoritos();
  const view = useRef<HTMLDivElement>(null);

  useEffect(() => { view.current?.scrollTo(0, 0); }, [aba, entrou]);

  const entrar = () => { localStorage.setItem(CHAVE_ENTROU, "1"); setEntrou(true); };

  return (
    <div className="device">
      <div className="statusbar">
        <span style={{ fontFamily: "var(--d)", fontSize: 11, letterSpacing: ".08em", color: "var(--caramelo)" }}>MR.MOO</span>
        <span>22 MAI 2027</span>
      </div>

      <main className="view" ref={view}>
        {!entrou && <BoasVindas onEntrar={entrar} />}
        {entrou && aba === "inicio" && <MeuMoo favs={favs} irPara={setAba} />}
        {entrou && aba === "agenda" && <Agenda favs={favs} alternar={alternar} />}
      </main>

      {entrou && (
        <nav className="nav">
          <button aria-current={aba === "inicio" ? "page" : undefined} onClick={() => setAba("inicio")}>
            <svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></svg>Meu MOO
          </button>
          <button aria-current={aba === "agenda" ? "page" : undefined} onClick={() => setAba("agenda")}>
            <svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>Agenda
          </button>
        </nav>
      )}
    </div>
  );
}
