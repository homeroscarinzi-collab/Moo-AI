// Painel de operação do MOO.AI: a organização muda avisos, filas, grade de shows, estações,
// palcos e links de contato e publica no app sem gerar versão nova.
// Só entra quem tem a chave de acesso do GitHub ao repositório Moo-AI (com permissão de gravar).
// O modo ensaio fica disponível para todos, inclusive no painel publicado: ele não grava em lugar nenhum
// e serve para a equipe treinar antes do festival (roteiro de treino na tela e em TREINO-PAINEL.md).

import { useMemo, useState, type ReactNode } from "react";
import VIVOS_DO_APP from "../dados/vivos.json";
import { CATEGORIAS, type Categoria, type Fila, type PalcoId } from "../dados/festival";
import {
  FILAS, MIN_GRADE, MAX_GRADE, NOME_FILA, PALCO_IDS, problemas, type Aviso, type DadosVivos, type NivelAviso,
} from "../dados/vivosTipos";
import { DESTINOS } from "./config";
import { conferirChave, explicar, gravarArquivo, lerArquivo } from "./github";
import {
  SERVICO_LIGADO, entrar as entrarNoServico, explicarServico, gravar as gravarNoServico, lerLinha, renovar, souOperador,
  ErroServico, type Sessao as SessaoServico,
} from "../lib/servicoDados";

const CORES = ["#C0863A", "#C2501C", "#7A9A52", "#487C94", "#8C5A2B", "#B8472A", "#6E8F4E"];
const novoId = (prefixo: string) => `${prefixo}${Date.now().toString(36)}${Math.floor(Math.random() * 36).toString(36)}`;
const copiar = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

/** 870 -> "14:30" (campo de hora). */
const paraHora = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const deHora = (h: string) => { const [a, b] = h.split(":").map(Number); return a * 60 + (b || 0); };
/** ISO -> valor do campo "data e hora" no horário de Brasília. */
function paraCampoData(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(Date.parse(iso) - 3 * 3600_000);
  return d.toISOString().slice(0, 16);
}
const deCampoData = (v: string) => (v ? new Date(`${v}:00-03:00`).toISOString() : null);
const quando = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "nunca (dados que vieram com o app)";

type Aba = "avisos" | "filas" | "agenda" | "comida" | "contato" | "publicar";
const ABAS: [Aba, string][] = [
  ["avisos", "Avisos"], ["filas", "Filas"], ["agenda", "Agenda"], ["comida", "Comida"], ["contato", "Palcos e contato"], ["publicar", "Publicar"],
];

type Sessao =
  | { modo: "github"; chave: string; shaSite: string | null; shaCodigo: string | null }
  | { modo: "servico"; login: SessaoServico; lidoEm: string | null }
  | { modo: "ensaio" };

export function Painel() {
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [original, setOriginal] = useState<DadosVivos | null>(null);
  const [dados, setDados] = useState<DadosVivos | null>(null);

  if (!sessao || !dados || !original) {
    return <Entrada aoEntrar={(s, d) => { setSessao(s); setOriginal(d); setDados(copiar(d)); }} />;
  }
  return (
    <Editor
      sessao={sessao}
      original={original}
      dados={dados}
      mudar={(f) => setDados((d) => { const c = copiar(d!); f(c); return c; })}
      aoPublicar={(d, s) => { setOriginal(d); setDados(copiar(d)); setSessao(s); }}
      sair={() => { setSessao(null); setDados(null); setOriginal(null); }}
    />
  );
}

// ---------------------------------------------------------------- entrada

function Entrada({ aoEntrar }: { aoEntrar: (s: Sessao, d: DadosVivos) => void }) {
  return (
    <div className="painel">
      <div className="eyebrow">MOO.AI · organização</div>
      <h1 className="disp" style={{ marginTop: 6 }}>Painel de operação</h1>
      <p className="p-txt">
        Aqui a organização muda avisos, filas, horários dos shows, estações de comida e contatos. O app dos participantes
        recebe a mudança {SERVICO_LIGADO ? "em até um minuto" : "em poucos minutos"}, sem precisar de versão nova.
      </p>
      {SERVICO_LIGADO ? <EntradaServico aoEntrar={aoEntrar} /> : <EntradaGithub aoEntrar={aoEntrar} />}
      <button className="btn sec" style={{ marginTop: 16 }} onClick={() => aoEntrar({ modo: "ensaio" }, copiar(VIVOS_DO_APP) as DadosVivos)}>
        Treinar no modo ensaio (não publica nada)
      </button>
      <p className="p-ajuda">O modo ensaio não pede login e não muda o app de ninguém. Use para aprender antes do festival.</p>
    </div>
  );
}

function EntradaServico({ aoEntrar }: { aoEntrar: (s: Sessao, d: DadosVivos) => void }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const entrar = async () => {
    setErro(""); setCarregando(true);
    try {
      const login = await entrarNoServico(email.trim().toLowerCase(), senha);
      if (!(await souOperador(login))) { setErro("Este login existe, mas não está na lista de operadores do painel. Peça para incluir seu e-mail."); return; }
      const linha = await lerLinha(login.token);
      const d = linha?.dados ?? copiar(VIVOS_DO_APP);
      const p = problemas(d);
      if (p.length) { setErro(`Os dados publicados têm problemas e não foram abertos: ${p.slice(0, 3).join(" ")}`); return; }
      setSenha("");
      aoEntrar({ modo: "servico", login, lidoEm: linha?.atualizado_em ?? null }, d as DadosVivos);
    } catch (e) {
      setErro(explicarServico(e));
    } finally {
      setCarregando(false);
    }
  };

  return (
    <form className="card card-pad" style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); if (email.trim() && senha) void entrar(); }}>
      <label className="p-rot" htmlFor="email">E-mail do operador</label>
      <input id="email" className="p-campo" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label className="p-rot" htmlFor="senha">Senha</label>
      <input id="senha" className="p-campo" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
      <button className="btn" type="submit" disabled={!email.trim() || !senha || carregando} style={{ marginTop: 12 }}>{carregando ? "Entrando..." : "Entrar"}</button>
      {erro && <p className="aviso" style={{ marginTop: 12 }}>{erro}</p>}
      <p className="p-ajuda">Só entra quem a organização cadastrou como operador. O login vale só nesta aba e some ao fechar ou recarregar a página.</p>
    </form>
  );
}

function EntradaGithub({ aoEntrar }: { aoEntrar: (s: Sessao, d: DadosVivos) => void }) {
  const [chave, setChave] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const entrar = async () => {
    setErro(""); setCarregando(true);
    try {
      const c = chave.trim();
      if ((await conferirChave(c)) !== "ok") { setErro("Esta chave abre o repositório, mas não pode gravar nele. Crie uma chave com permissão de leitura e gravação no conteúdo (Contents)."); return; }
      const [site, codigo] = await Promise.all(DESTINOS.map((d) => lerArquivo(c, d)));
      const fonte = site ?? codigo;
      const d = fonte ? JSON.parse(fonte.texto) : copiar(VIVOS_DO_APP);
      const p = problemas(d);
      if (p.length) { setErro(`O arquivo publicado tem problemas e não foi aberto: ${p.slice(0, 3).join(" ")}`); return; }
      aoEntrar({ modo: "github", chave: c, shaSite: site?.sha ?? null, shaCodigo: codigo?.sha ?? null }, d);
    } catch (e) {
      setErro(explicar(e));
    } finally {
      setCarregando(false);
    }
  };

  return (
    <>
      <form className="card card-pad" style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); if (chave.trim()) void entrar(); }}>
        <label className="p-rot" htmlFor="chave">Chave de acesso do GitHub</label>
        <input id="chave" className="p-campo" type="password" autoComplete="off" spellCheck={false} value={chave} onChange={(e) => setChave(e.target.value)} placeholder="github_pat_..." />
        <button className="btn" type="submit" disabled={!chave.trim() || carregando} style={{ marginTop: 12 }}>{carregando ? "Conferindo..." : "Entrar"}</button>
        {erro && <p className="aviso" style={{ marginTop: 12 }}>{erro}</p>}
        <p className="p-ajuda">
          A chave fica só nesta aba e some quando você fecha ou recarrega a página. Sem a chave, ninguém vê nem muda nada aqui.
        </p>
      </form>
      <details className="p-detalhe">
        <summary>Como criar a chave</summary>
        <ol>
          <li>No GitHub, abra Settings, depois Developer settings, depois Personal access tokens, depois Fine-grained tokens.</li>
          <li>Toque em Generate new token. Dê um nome, como "Painel MOO.AI", e escolha uma validade curta.</li>
          <li>Em Repository access, escolha Only select repositories e marque só o Moo-AI.</li>
          <li>Em Permissions, procure Contents e escolha Read and write. Não marque mais nada.</li>
          <li>Gere a chave, copie e cole aqui. Guarde num gerenciador de senhas: o GitHub não mostra de novo.</li>
        </ol>
      </details>
    </>
  );
}

// ---------------------------------------------------------------- editor

type EditorProps = {
  sessao: Sessao;
  original: DadosVivos;
  dados: DadosVivos;
  mudar: (f: (d: DadosVivos) => void) => void;
  aoPublicar: (d: DadosVivos, s: Sessao) => void;
  sair: () => void;
};

function Editor({ sessao, original, dados, mudar, aoPublicar, sair }: EditorProps) {
  const [aba, setAba] = useState<Aba>("avisos");
  const mudancas = useMemo(() => contarMudancas(original, dados), [original, dados]);

  return (
    <div className="painel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <div className="eyebrow">{sessao.modo === "ensaio" ? "Modo ensaio · nada é publicado" : "Painel de operação"}</div>
        <button className="link-teste" onClick={sair}>Sair</button>
      </div>
      <p className="p-ajuda" style={{ marginTop: 4 }}>Última publicação: {quando(original.atualizadoEm)}</p>
      {sessao.modo === "ensaio" && <RoteiroDeTreino irPara={setAba} />}
      <nav className="chips" style={{ marginTop: 10 }} aria-label="Partes do painel">
        {ABAS.map(([id, nome]) => (
          <button key={id} className="chip" aria-pressed={aba === id} onClick={() => setAba(id)}>
            {nome}{id === "publicar" && mudancas.total ? ` (${mudancas.total})` : ""}
          </button>
        ))}
      </nav>

      {aba === "avisos" && <EditarAvisos dados={dados} mudar={mudar} />}
      {aba === "filas" && <EditarFilas dados={dados} mudar={mudar} />}
      {aba === "agenda" && <EditarAgenda dados={dados} mudar={mudar} />}
      {aba === "comida" && <EditarComida dados={dados} mudar={mudar} />}
      {aba === "contato" && <EditarContato dados={dados} mudar={mudar} />}
      {aba === "publicar" && <Publicar sessao={sessao} original={original} dados={dados} mudancas={mudancas} aoPublicar={aoPublicar} />}

      {aba !== "publicar" && mudancas.total > 0 && (
        <div className="p-barra">
          <span>{mudancas.total} mudança{mudancas.total > 1 ? "s" : ""} ainda não publicada{mudancas.total > 1 ? "s" : ""}</span>
          <button className="btn" onClick={() => setAba("publicar")}>Revisar e publicar</button>
        </div>
      )}
    </div>
  );
}

type Mudar = { dados: DadosVivos; mudar: EditorProps["mudar"] };

// ---------------------------------------------------------------- treino (só no modo ensaio)

/** Três exercícios, cada um com um exemplo feito junto e um caso novo para fazer sozinho. */
const EXERCICIOS: { aba: Aba; titulo: string; exemplo: string; sozinho: string }[] = [
  {
    aba: "avisos",
    titulo: "Avisar o público",
    exemplo: "Crie um aviso Importante: \"O show do Palco Sertanejo vai atrasar 20 minutos.\" e programe para sair do ar em 40 minutos.",
    sozinho: "Agora, sem olhar o exemplo: um aviso Urgente de chuva forte pedindo para as pessoas irem às áreas cobertas.",
  },
  {
    aba: "filas",
    titulo: "Atualizar as filas",
    exemplo: "Marque Fila longa na primeira estação e depois Sem fila.",
    sozinho: "Agora: a carne acabou numa estação. Marque como Fechada agora.",
  },
  {
    aba: "agenda",
    titulo: "Mudar um horário (só organizador)",
    exemplo: "Atrase um show em 20 minutos editando o início e o fim. Não apague o show: quem favoritou deixaria de ver.",
    sozinho: "Agora: troque um show de palco e veja o aviso que o painel dá se ele cruzar com outro.",
  },
];

function RoteiroDeTreino({ irPara }: { irPara: (a: Aba) => void }) {
  return (
    <details className="card card-pad p-item" style={{ marginTop: 12 }} open>
      <summary style={{ fontWeight: 600 }}>Roteiro de treino</summary>
      <p className="p-ajuda">Faça cada exercício e termine em Publicar: a tela mostra o que mudou e o que precisa ser corrigido. Nada sai daqui.</p>
      <ol style={{ margin: "8px 0 0", paddingLeft: 20, fontSize: 14, lineHeight: 1.55 }}>
        {EXERCICIOS.map((e) => (
          <li key={e.titulo} style={{ marginTop: 8 }}>
            <b>{e.titulo}.</b> {e.exemplo} {e.sozinho}{" "}
            <button className="link-teste" onClick={() => irPara(e.aba)}>Abrir</button>
          </li>
        ))}
      </ol>
    </details>
  );
}

function Secao({ titulo, children, ajuda }: { titulo: string; children: ReactNode; ajuda?: string }) {
  return (
    <section style={{ marginTop: 18 }}>
      <h2 className="disp">{titulo}</h2>
      {ajuda && <p className="p-ajuda">{ajuda}</p>}
      {children}
    </section>
  );
}

// ---------------------------------------------------------------- avisos

const NOME_NIVEL: Record<NivelAviso, string> = { info: "Aviso comum", importante: "Importante", urgente: "Urgente (não dá para fechar)" };

function EditarAvisos({ dados, mudar }: Mudar) {
  const novo = () => mudar((d) => { d.avisos.unshift({ id: novoId("a"), texto: "", nivel: "info", ativo: true, ate: null }); });
  const mexer = (i: number, f: (a: Aviso) => void) => mudar((d) => f(d.avisos[i]));
  return (
    <Secao titulo="Avisos ao público" ajuda="O aviso aparece no topo de todas as telas do app. Ele não toca no celular: a pessoa vê quando abre o app.">
      <button className="btn sec" style={{ marginTop: 10 }} onClick={novo} disabled={dados.avisos.length >= 20}>+ Novo aviso</button>
      {dados.avisos.length === 0 && <p className="vazio">Nenhum aviso. O app não mostra nada no topo.</p>}
      {dados.avisos.map((a, i) => (
        <div key={a.id} className="card card-pad p-item">
          <label className="p-rot" htmlFor={`av-${a.id}`}>Texto ({a.texto.length}/240)</label>
          <textarea id={`av-${a.id}`} className="p-campo" rows={3} maxLength={240} value={a.texto} onChange={(e) => mexer(i, (x) => { x.texto = e.target.value; })} placeholder="Ex.: O show do Palco Sertanejo vai atrasar 20 minutos." />
          <div className="p-linha">
            <label className="p-rot">Tipo
              <select className="p-campo" value={a.nivel} onChange={(e) => mexer(i, (x) => { x.nivel = e.target.value as NivelAviso; })}>
                {(Object.keys(NOME_NIVEL) as NivelAviso[]).map((n) => <option key={n} value={n}>{NOME_NIVEL[n]}</option>)}
              </select>
            </label>
            <label className="p-rot">Sai do ar em (opcional)
              <input className="p-campo" type="datetime-local" value={paraCampoData(a.ate)} onChange={(e) => mexer(i, (x) => { x.ate = deCampoData(e.target.value); })} />
            </label>
          </div>
          <div className="p-linha" style={{ alignItems: "center" }}>
            <label className="p-check"><input type="checkbox" checked={a.ativo} onChange={(e) => mexer(i, (x) => { x.ativo = e.target.checked; })} /> No ar</label>
            <button className="link-teste" onClick={() => mudar((d) => { d.avisos.splice(i, 1); })}>Apagar aviso</button>
          </div>
        </div>
      ))}
    </Secao>
  );
}

// ---------------------------------------------------------------- filas

function EditarFilas({ dados, mudar }: Mudar) {
  const opcoes: [Fila, string][] = [...FILAS.map((f) => [f, NOME_FILA[f]] as [Fila, string]), [null, "Não informar"]];
  return (
    <Secao titulo="Filas das estações" ajuda="Toque no estado de cada estação e depois em Publicar. O app mostra o último informe na aba Comida, com a hora. Tocar de novo no mesmo estado renova a hora.">
      <div className="p-linha" style={{ marginTop: 10 }}>
        <button className="btn sec" onClick={() => mudar((d) => { const agora = new Date().toISOString(); d.estacoes.forEach((e) => { e.fila = "sem"; e.filaEm = agora; }); })}>Todas sem fila</button>
        <button className="btn sec" onClick={() => mudar((d) => d.estacoes.forEach((e) => { e.fila = null; e.filaEm = null; }))}>Parar de informar</button>
      </div>
      {dados.estacoes.map((e, i) => (
        <div key={e.id} className="card card-pad p-item">
          <div style={{ fontWeight: 600 }}>{e.nome}</div>
          <div className="p-ajuda" style={{ marginTop: 0 }}>{e.prato}</div>
          <div className="chips" style={{ marginTop: 8 }} role="group" aria-label={`Fila da estação ${e.nome}`}>
            {opcoes.map(([f, nome]) => (
              <button key={String(f)} className="chip" aria-pressed={(e.fila ?? null) === f} onClick={() => mudar((d) => { d.estacoes[i].fila = f; d.estacoes[i].filaEm = f ? new Date().toISOString() : null; })}>{nome}</button>
            ))}
          </div>
        </div>
      ))}
    </Secao>
  );
}

// ---------------------------------------------------------------- agenda

function EditarAgenda({ dados, mudar }: Mudar) {
  const ordem = dados.shows.map((s, i) => ({ s, i })).sort((a, b) => a.s.ini - b.s.ini || a.s.palco.localeCompare(b.s.palco));
  const cruzam = (i: number) => {
    const s = dados.shows[i];
    return dados.shows.some((o, j) => j !== i && o.palco === s.palco && o.ini < s.fim && s.ini < o.fim);
  };
  const novo = () => mudar((d) => { d.shows.push({ id: novoId("s"), palco: "sertanejo", nome: "", ini: 780, fim: 840 }); });
  return (
    <Secao titulo="Agenda de shows" ajuda="Horários de 12h às 20h. O app avisa quem favoritou se dois shows se cruzam.">
      <label className="p-check" style={{ marginTop: 10 }}>
        <input type="checkbox" checked={dados.exemplo.agenda} onChange={(e) => mudar((d) => { d.exemplo.agenda = e.target.checked; })} />
        A grade ainda é de exemplo (o app avisa que nomes e horários não são oficiais)
      </label>
      <button className="btn sec" style={{ marginTop: 10 }} onClick={novo} disabled={dados.shows.length >= 80}>+ Novo show</button>
      {ordem.map(({ s, i }) => (
        <div key={s.id} className="card card-pad p-item">
          <label className="p-rot">Atração
            <input className="p-campo" value={s.nome} maxLength={60} onChange={(e) => mudar((d) => { d.shows[i].nome = e.target.value; })} />
          </label>
          <div className="p-linha">
            <label className="p-rot">Palco
              <select className="p-campo" value={s.palco} onChange={(e) => mudar((d) => { d.shows[i].palco = e.target.value as PalcoId; })}>
                {PALCO_IDS.map((p) => <option key={p} value={p}>{dados.palcos[p].nome}</option>)}
              </select>
            </label>
            <label className="p-rot">Começa
              <input className="p-campo" type="time" step={300} min={paraHora(MIN_GRADE)} max={paraHora(MAX_GRADE)} value={paraHora(s.ini)} onChange={(e) => e.target.value && mudar((d) => { d.shows[i].ini = deHora(e.target.value); })} />
            </label>
            <label className="p-rot">Termina
              <input className="p-campo" type="time" step={300} min={paraHora(MIN_GRADE)} max={paraHora(MAX_GRADE)} value={paraHora(s.fim)} onChange={(e) => e.target.value && mudar((d) => { d.shows[i].fim = deHora(e.target.value); })} />
            </label>
          </div>
          {cruzam(i) && <p className="aviso" style={{ marginTop: 8 }}>Este show se cruza com outro no mesmo palco.</p>}
          <div className="p-linha" style={{ alignItems: "center" }}>
            <label className="p-check"><input type="checkbox" checked={!!s.confirmado} onChange={(e) => mudar((d) => { d.shows[i].confirmado = e.target.checked; })} /> Confirmado pelo festival</label>
            <button className="link-teste" onClick={() => mudar((d) => { d.shows.splice(i, 1); })}>Tirar da grade</button>
          </div>
        </div>
      ))}
    </Secao>
  );
}

// ---------------------------------------------------------------- comida

function EditarComida({ dados, mudar }: Mudar) {
  const novo = () => mudar((d) => {
    d.estacoes.push({ id: novoId("c"), nome: "", prato: "", chef: "", cat: ["angus"], cor: CORES[d.estacoes.length % CORES.length], fila: null });
  });
  return (
    <Secao titulo="Estações de comida" ajuda="Bebidas do open bar continuam fixas no app.">
      <label className="p-check" style={{ marginTop: 10 }}>
        <input type="checkbox" checked={dados.exemplo.comida} onChange={(e) => mudar((d) => { d.exemplo.comida = e.target.checked; })} />
        Nomes das estações e chefs ainda são de exemplo
      </label>
      <button className="btn sec" style={{ marginTop: 10 }} onClick={novo} disabled={dados.estacoes.length >= 80}>+ Nova estação</button>
      {dados.estacoes.map((e, i) => (
        <div key={e.id} className="card card-pad p-item">
          <label className="p-rot">Estação<input className="p-campo" value={e.nome} maxLength={40} onChange={(ev) => mudar((d) => { d.estacoes[i].nome = ev.target.value; })} /></label>
          <label className="p-rot">Prato<input className="p-campo" value={e.prato} maxLength={60} onChange={(ev) => mudar((d) => { d.estacoes[i].prato = ev.target.value; })} /></label>
          <label className="p-rot">Chef ou equipe<input className="p-campo" value={e.chef} maxLength={60} onChange={(ev) => mudar((d) => { d.estacoes[i].chef = ev.target.value; })} /></label>
          <div className="p-rot" style={{ marginTop: 8 }}>Categorias</div>
          <div className="chips" style={{ marginTop: 6 }}>
            {CATEGORIAS.map(([c, nome]) => (
              <button key={c} className="chip" aria-pressed={e.cat.includes(c)} onClick={() => mudar((d) => {
                const cat = d.estacoes[i].cat;
                d.estacoes[i].cat = cat.includes(c) ? cat.filter((x) => x !== c) : [...cat, c as Categoria];
              })}>{nome}</button>
            ))}
          </div>
          <button className="link-teste" style={{ marginTop: 10 }} onClick={() => mudar((d) => { d.estacoes.splice(i, 1); })}>Tirar estação</button>
        </div>
      ))}
    </Secao>
  );
}

// ---------------------------------------------------------------- palcos e contato

function EditarContato({ dados, mudar }: Mudar) {
  return (
    <>
      <Secao titulo="Palcos" ajuda="O app tem quatro palcos. Dá para mudar o nome de cada um. O nome curto aparece nos filtros da Agenda (até 14 letras).">
        {PALCO_IDS.map((p) => (
          <div key={p} className="card card-pad p-item">
            <label className="p-rot">Nome<input className="p-campo" value={dados.palcos[p].nome} maxLength={40} onChange={(e) => mudar((d) => { d.palcos[p].nome = e.target.value; })} /></label>
            <label className="p-rot">Nome curto<input className="p-campo" value={dados.palcos[p].curto} maxLength={14} onChange={(e) => mudar((d) => { d.palcos[p].curto = e.target.value; })} /></label>
          </div>
        ))}
      </Secao>
      <Secao titulo="Contato e links" ajuda="Só endereços que começam com https:// são aceitos.">
        {dados.links.map((l, i) => (
          <div key={l.id} className="card card-pad p-item">
            <div style={{ fontWeight: 600 }}>{l.nome}</div>
            <label className="p-rot">Texto de apoio<input className="p-campo" value={l.sub} maxLength={60} onChange={(e) => mudar((d) => { d.links[i].sub = e.target.value; })} /></label>
            <label className="p-rot">Endereço<input className="p-campo" type="url" value={l.url} onChange={(e) => mudar((d) => { d.links[i].url = e.target.value.trim(); })} /></label>
          </div>
        ))}
      </Secao>
    </>
  );
}

// ---------------------------------------------------------------- publicar

type Contagem = { total: number; partes: string[] };

function contarMudancas(a: DadosVivos, b: DadosVivos): Contagem {
  const partes: string[] = [];
  const dif = (x: unknown, y: unknown) => JSON.stringify(x) !== JSON.stringify(y);
  const porId = <T extends { id: string }>(xs: T[], ys: T[], nome: string) => {
    const antes = new Map(xs.map((x) => [x.id, JSON.stringify(x)]));
    const depois = new Map(ys.map((y) => [y.id, JSON.stringify(y)]));
    const novos = ys.filter((y) => !antes.has(y.id)).length;
    const tirados = xs.filter((x) => !depois.has(x.id)).length;
    const mudados = ys.filter((y) => antes.has(y.id) && antes.get(y.id) !== depois.get(y.id)).length;
    if (novos) partes.push(`${novos} ${nome} novo${novos > 1 ? "s" : ""}`);
    if (mudados) partes.push(`${mudados} ${nome} mudado${mudados > 1 ? "s" : ""}`);
    if (tirados) partes.push(`${tirados} ${nome} tirado${tirados > 1 ? "s" : ""}`);
  };
  porId(a.avisos, b.avisos, "aviso");
  porId(a.shows, b.shows, "show");
  porId(a.estacoes.map(({ fila: _f, filaEm: _h, ...e }) => e), b.estacoes.map(({ fila: _f, filaEm: _h, ...e }) => e), "estação");
  // Tocar de novo no mesmo estado também conta: renova a hora do informe que o público vê.
  const filas = b.estacoes.filter((e) => a.estacoes.find((x) => x.id === e.id && ((x.fila ?? null) !== (e.fila ?? null) || (x.filaEm ?? null) !== (e.filaEm ?? null)))).length;
  if (filas) partes.push(`${filas} fila${filas > 1 ? "s" : ""} atualizada${filas > 1 ? "s" : ""}`);
  if (dif(a.palcos, b.palcos)) partes.push("nomes de palco");
  if (dif(a.links, b.links)) partes.push("links de contato");
  if (a.exemplo.agenda !== b.exemplo.agenda) partes.push(b.exemplo.agenda ? "agenda volta a ser exemplo" : "agenda passa a ser oficial");
  if (a.exemplo.comida !== b.exemplo.comida) partes.push(b.exemplo.comida ? "estações voltam a ser exemplo" : "estações passam a ser oficiais");
  return { total: partes.length, partes };
}

function Publicar({ sessao, original, dados, mudancas, aoPublicar }: { sessao: Sessao; original: DadosVivos; dados: DadosVivos; mudancas: Contagem; aoPublicar: EditorProps["aoPublicar"] }) {
  const [estado, setEstado] = useState<"" | "publicando" | "feito">("");
  const [erro, setErro] = useState("");
  const [ensaio, setEnsaio] = useState("");
  const [resumoEnsaio, setResumoEnsaio] = useState<string[]>([]);
  const erros = problemas(dados);
  const shows = new Set(dados.shows.map((s) => s.id));
  const favoritosPerdidos = original.shows.filter((s) => !shows.has(s.id)).length;

  const publicar = async () => {
    setErro(""); setEstado("publicando");
    const agora = new Date().toISOString();
    // A hora do informe de cada fila é a hora da publicação, que é quando o público passa a ver.
    const estacoes = dados.estacoes.map((e) => {
      const o = original.estacoes.find((x) => x.id === e.id);
      const mexeu = !o || (o.fila ?? null) !== (e.fila ?? null) || (o.filaEm ?? null) !== (e.filaEm ?? null);
      return mexeu ? { ...e, filaEm: e.fila ? agora : null } : e;
    });
    const novo: DadosVivos = { ...dados, estacoes, atualizadoEm: agora };
    const texto = JSON.stringify(novo, null, 2) + "\n";
    if (sessao.modo === "ensaio") { setEnsaio(texto); setResumoEnsaio(mudancas.partes); setEstado("feito"); aoPublicar(novo, sessao); return; }
    if (sessao.modo === "servico") {
      let login = sessao.login;
      try {
        let ok: boolean;
        try {
          ok = await gravarNoServico(login, novo, sessao.lidoEm);
        } catch (e) {
          if (!(e instanceof ErroServico) || e.status !== 401) throw e;
          login = await renovar(login); // login vencido: renova uma vez e tenta de novo
          ok = await gravarNoServico(login, novo, sessao.lidoEm);
        }
        if (!ok) {
          setErro("Outra pessoa publicou depois que você abriu o painel. Saia, entre de novo para ver a versão nova e refaça suas mudanças.");
          setEstado(""); return;
        }
        aoPublicar(novo, { modo: "servico", login, lidoEm: novo.atualizadoEm });
        setEstado("feito");
      } catch (e) { setErro(explicarServico(e)); setEstado(""); }
      return;
    }
    const msg = `Painel: ${mudancas.partes.join(", ") || "dados do festival"}`;
    const [site, codigo] = DESTINOS;
    try {
      await gravarArquivo(sessao.chave, site, texto, msg, sessao.shaSite);
    } catch (e) { setErro(explicar(e)); setEstado(""); return; }
    try {
      await gravarArquivo(sessao.chave, codigo, texto, msg, sessao.shaCodigo);
    } catch (e) {
      setErro(`O app já recebeu a mudança, mas a cópia no código do app não foi gravada. Publique de novo daqui a pouco, senão a próxima versão do app volta aos dados antigos. ${explicar(e)}`);
    }
    const [s2, c2] = await Promise.all(DESTINOS.map((d) => lerArquivo(sessao.chave, d).catch(() => null)));
    aoPublicar(novo, { ...sessao, shaSite: s2?.sha ?? null, shaCodigo: c2?.sha ?? null });
    setEstado("feito");
  };

  return (
    <Secao titulo="Revisar e publicar">
      {mudancas.total === 0 && estado !== "feito" && <p className="vazio">Nenhuma mudança para publicar.</p>}
      {mudancas.total > 0 && (
        <ul className="p-lista">{mudancas.partes.map((p) => <li key={p}>{p}</li>)}</ul>
      )}
      {erros.length > 0 && (
        <div className="aviso" style={{ marginTop: 12 }}>
          <b>Arrume antes de publicar:</b>
          <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>{erros.slice(0, 8).map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}
      {favoritosPerdidos > 0 && (
        <p className="aviso" style={{ marginTop: 12 }}>
          {favoritosPerdidos} show{favoritosPerdidos > 1 ? "s" : ""} sai{favoritosPerdidos > 1 ? "em" : ""} da grade. Quem tinha favoritado recebe o aviso de que o show saiu da programação. Para trocar só o horário ou o nome, edite o show em vez de apagar.
        </p>
      )}
      {mudancas.total > 0 && (
        <button className="btn" style={{ marginTop: 14 }} disabled={erros.length > 0 || estado === "publicando"} onClick={() => void publicar()}>
          {estado === "publicando" ? "Publicando..." : sessao.modo === "ensaio" ? "Ensaiar publicação" : "Publicar no app"}
        </button>
      )}
      {erro && <p className="aviso" style={{ marginTop: 12 }}>{erro}</p>}
      {estado === "feito" && !erro && (
        <p className="p-ok">
          {sessao.modo === "ensaio"
            ? "Ensaio concluído. Nada foi publicado. Se fosse de verdade, o público veria estas mudanças:"
            : sessao.modo === "servico"
              ? "Publicado. O app de cada pessoa recebe a novidade ao abrir e em até um minuto com o app aberto."
              : "Publicado. O site leva alguns minutos para atualizar, e o app de cada pessoa busca a novidade ao abrir e a cada 2 minutos com o app aberto."}
        </p>
      )}
      {ensaio && (
        <>
          {resumoEnsaio.length > 0 && <ul className="p-lista">{resumoEnsaio.map((p) => <li key={p}>{p}</li>)}</ul>}
          <details style={{ marginTop: 10 }}>
            <summary className="p-ajuda">Ver o arquivo técnico (para quem cuida do app)</summary>
            <pre className="p-json">{ensaio}</pre>
          </details>
        </>
      )}
    </Secao>
  );
}
