import { ler, gravar } from "./lib/guardar";
import { useEffect, useRef, useState } from "react";
import { useFavoritos } from "./lib/favoritos";
import { BoasVindas } from "./telas/BoasVindas";
import { MeuMoo } from "./telas/MeuMoo";
import { Agenda } from "./telas/Agenda";
import { Comida } from "./telas/Comida";
import { Festival } from "./telas/Festival";
import { Conhecer } from "./telas/Conhecer";
import { Concierge } from "./componentes/Concierge";
import { lerNome, gravarNome } from "./lib/participante";

export type Aba = "inicio" | "agenda" | "comida" | "festival" | "conhecer";
const CHAVE_ENTROU = "mooai.entrou";

export default function App() {
  const [nome, setNome] = useState(() => lerNome());
  // Só entra direto quem já entrou antes E já tem nome guardado. Quem usava a versão antiga
  // (sem nome) vê a tela de boas-vindas uma vez para dizer o nome; favoritos e conversa continuam.
  const [entrou, setEntrou] = useState(() => ler(CHAVE_ENTROU) === "1" && lerNome() !== "");
  const [aba, setAba] = useState<Aba>("inicio");
  const { favs, alternar } = useFavoritos();
  const view = useRef<HTMLDivElement>(null);

  useEffect(() => { view.current?.scrollTo(0, 0); }, [aba, entrou]);

  const entrar = (novoNome: string) => {
    gravarNome(novoNome);
    gravar(CHAVE_ENTROU, "1");
    setNome(lerNome());
    setEntrou(true);
  };
  const trocarNome = (novoNome: string) => { gravarNome(novoNome); setNome(lerNome()); };

  return (
    <div className="device">
      <div className="statusbar">
        <img src={`${import.meta.env.BASE_URL}logo-mrmoo.png`} alt="Mr. Moo Festival, o maior churrasco do mundo pelo Guinness World Records" className="logo-topo" />
        <span>22 MAI 2027</span>
      </div>

      <main className="view" ref={view}>
        {!entrou && <BoasVindas onEntrar={entrar} nomeAtual={nome} />}
        {entrou && aba === "inicio" && <MeuMoo favs={favs} irPara={setAba} nome={nome} trocarNome={trocarNome} />}
        {entrou && aba === "agenda" && <Agenda favs={favs} alternar={alternar} />}
        {entrou && aba === "comida" && <Comida />}
        {entrou && aba === "festival" && <Festival />}
        {entrou && aba === "conhecer" && <Conhecer />}
      </main>

      {entrou && <Concierge favs={favs} />}

      {entrou && (
        <nav className="nav">
          <button aria-current={aba === "inicio" ? "page" : undefined} onClick={() => setAba("inicio")}>
            <svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></svg>Meu MOO
          </button>
          <button aria-current={aba === "agenda" ? "page" : undefined} onClick={() => setAba("agenda")}>
            <svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>Agenda
          </button>
          <button aria-current={aba === "comida" ? "page" : undefined} onClick={() => setAba("comida")}>
            <svg viewBox="0 0 24 24"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1-3 4-3 7h3v11" /></svg>Comida
          </button>
          <button aria-current={aba === "festival" ? "page" : undefined} onClick={() => setAba("festival")}>
            <svg viewBox="0 0 24 24"><path d="M4 20 12 4l8 16z" /><path d="M12 4v16M8.5 13h7" /></svg>Festival
          </button>
          <button aria-current={aba === "conhecer" ? "page" : undefined} onClick={() => setAba("conhecer")}>
            <svg viewBox="0 0 24 24"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>Conhecer
          </button>
        </nav>
      )}
    </div>
  );
}
