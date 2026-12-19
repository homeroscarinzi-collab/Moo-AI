import { ler, gravar } from "./lib/guardar";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFavoritos } from "./lib/favoritos";
import { BoasVindas } from "./telas/BoasVindas";
import { MeuMoo } from "./telas/MeuMoo";
import { Agenda } from "./telas/Agenda";
import { Comida } from "./telas/Comida";
import { Festival } from "./telas/Festival";
import { Conhecer } from "./telas/Conhecer";
import { Concierge } from "./componentes/Concierge";
import { Avisos } from "./componentes/Avisos";
import { useDadosVivos } from "./lib/dadosVivos";
import { lerNome, gravarNome, limparNome } from "./lib/participante";
import { destinoAtual, empilhar, trocar, type Aba, type Destino } from "./lib/navegacao";

export type { Aba };
/** Leva a uma aba e, se quiser, direto a uma seção dela (ou, na Agenda, a um filtro). */
export type IrPara = (aba: Aba, secao?: string) => void;
const CHAVE_ENTROU = "mooai.entrou";

const ABAS: [Aba, string, ReactNode][] = [
  ["inicio", "Meu MOO", <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />],
  ["agenda", "Agenda", <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>],
  ["comida", "Comida", <path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1-3 4-3 7h3v11" />],
  ["festival", "Festival", <><path d="M4 20 12 4l8 16z" /><path d="M12 4v16M8.5 13h7" /></>],
  ["conhecer", "Conhecer", <><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>],
];

export default function App() {
  const [nome, setNome] = useState(() => lerNome());
  // Só entra direto quem já entrou antes E já tem nome guardado. Quem usava a versão antiga
  // (sem nome) vê a tela de boas-vindas uma vez para dizer o nome; favoritos e conversa continuam.
  const [entrou, setEntrou] = useState(() => ler(CHAVE_ENTROU) === "1" && lerNome() !== "");
  const [destino, setDestino] = useState<Destino>(() => destinoAtual());
  const aba = destino.aba;
  const { favs, alternar } = useFavoritos();
  // Grade, estações, filas e avisos podem mudar pelo painel: este número muda e as telas se redesenham.
  const dados = useDadosVivos();
  const view = useRef<HTMLDivElement>(null);
  // O botão do Concierge some enquanto a pessoa rola a tela, para não tapar o conteúdo.
  const [rolando, setRolando] = useState(false);
  const pararDeRolar = useRef<number | undefined>(undefined);

  // Guarda a aba atual no histórico e acompanha o botão Voltar do celular.
  useEffect(() => {
    trocar({ aba: destino.aba, secao: destino.secao });
    const aoVoltar = () => setDestino(destinoAtual());
    window.addEventListener("popstate", aoVoltar);
    return () => window.removeEventListener("popstate", aoVoltar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ao trocar de aba, vai para o topo; se o destino tem uma seção, rola direto até ela.
  useEffect(() => {
    const secao = destino.secao;
    const el = secao ? document.getElementById(secao) : null;
    if (el) el.scrollIntoView({ block: "start" });
    else view.current?.scrollTo(0, 0);
  }, [destino, entrou]);

  const irPara: IrPara = (novaAba, secao) => {
    const novo = { aba: novaAba, secao };
    empilhar(novo, novaAba);
    setDestino(novo);
  };

  const aoRolar = () => {
    setRolando(true);
    window.clearTimeout(pararDeRolar.current);
    pararDeRolar.current = window.setTimeout(() => setRolando(false), 700);
  };

  const entrar = (novoNome: string) => {
    gravarNome(novoNome);
    gravar(CHAVE_ENTROU, "1");
    // Usa o nome digitado, não o que foi lido de volta: se o navegador não guardar, o nome vale mesmo assim.
    setNome(limparNome(novoNome));
    setEntrou(true);
  };
  const trocarNome = (novoNome: string) => { gravarNome(novoNome); setNome(limparNome(novoNome)); };

  return (
    <div className="device">
      <div className="statusbar">
        <img src={`${import.meta.env.BASE_URL}logo-mrmoo.png`} alt="Mr. Moo Festival, o maior churrasco do mundo pelo Guinness World Records" className="logo-topo" />
        <span>22 MAI 2027</span>
      </div>

      <main className="view" ref={view} onScroll={aoRolar}>
        {entrou && <Avisos key={dados} />}
        {!entrou && <BoasVindas onEntrar={entrar} nomeAtual={nome} />}
        {entrou && aba === "inicio" && <MeuMoo favs={favs} irPara={irPara} nome={nome} trocarNome={trocarNome} />}
        {entrou && aba === "agenda" && <Agenda key={`${destino.secao ?? "todos"}-${dados}`} favs={favs} alternar={alternar} filtroInicial={destino.secao} />}
        {entrou && aba === "comida" && <Comida />}
        {entrou && aba === "festival" && <Festival />}
        {entrou && aba === "conhecer" && <Conhecer />}
      </main>

      {entrou && <Concierge favs={favs} escondido={rolando} aba={aba} />}

      {entrou && (
        <nav className="nav">
          {ABAS.map(([id, rotulo, icone]) => (
            <button key={id} aria-current={aba === id ? "page" : undefined} onClick={() => irPara(id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{icone}</svg>{rotulo}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
