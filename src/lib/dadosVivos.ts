// Dados vivos: avisos, grade de shows, estações com fila e links de contato.
// A organização publica pelo painel; o app busca o arquivo do próprio site ao abrir,
// a cada 2 minutos com o app aberto e quando a pessoa volta para o app.
// O arquivo não leva nada do participante: é só um download, igual ao das fotos do app.
// A última versão boa fica guardada no aparelho, para o app funcionar com sinal ruim.

import { useEffect, useState } from "react";
import VIVOS_DO_APP from "../dados/vivos.json";
import { ESTACOES, LINKS, PALCOS, SHOWS } from "../dados/festival";
import { valido, type Aviso, type DadosVivos } from "../dados/vivosTipos";
import { ler, gravar } from "./guardar";
import { SERVICO_LIGADO, lerData, lerLinha } from "./servicoDados";

const CHAVE_CACHE = "mooai.dados-festival";
// Com o serviço de dados ligado, o app confere a cada minuto (só a data, resposta pequena).
const INTERVALO_MS = (SERVICO_LIGADO ? 1 : 2) * 60_000;
export const ENDERECO_DADOS = `${import.meta.env.BASE_URL}dados/festival.json`;

let atual: DadosVivos = VIVOS_DO_APP as DadosVivos;
let versao = 0;
const ouvintes = new Set<() => void>();

/** Põe os dados novos nas listas que o app inteiro usa (atualização no lugar). */
function aplicar(d: DadosVivos) {
  atual = d;
  SHOWS.splice(0, SHOWS.length, ...d.shows.map((s) => ({ ...s })));
  ESTACOES.splice(0, ESTACOES.length, ...d.estacoes.map((e) => ({ ...e, cat: [...e.cat] })));
  (Object.keys(PALCOS) as (keyof typeof PALCOS)[]).forEach((k) => Object.assign(PALCOS[k], d.palcos[k]));
  LINKS.forEach((l) => {
    const novo = d.links.find((n) => n.id === l.id);
    if (novo) { l.url = novo.url; l.sub = novo.sub; }
  });
  versao++;
  ouvintes.forEach((f) => f());
}

/** Só troca se o arquivo for válido e mais novo do que o que o app já tem. */
export function receber(d: unknown, guardar = true): boolean {
  if (!valido(d)) return false;
  const novo = d.atualizadoEm ? Date.parse(d.atualizadoEm) : 0;
  const velho = atual.atualizadoEm ? Date.parse(atual.atualizadoEm) : 0;
  if (novo <= velho) return false;
  aplicar(d);
  if (guardar) gravar(CHAVE_CACHE, JSON.stringify(d));
  return true;
}

async function buscarNoSite() {
  // O número no fim evita receber uma cópia antiga guardada pelo caminho.
  const r = await fetch(`${ENDERECO_DADOS}?v=${Math.floor(Date.now() / 60_000)}`, { cache: "no-store" });
  if (r.ok) receber(await r.json());
}

async function buscarNoServico() {
  const data = await lerData();
  if (!data || Date.parse(data) <= (atual.atualizadoEm ? Date.parse(atual.atualizadoEm) : 0)) return;
  const linha = await lerLinha();
  if (linha?.dados) receber(linha.dados);
}

export async function buscarAgora(): Promise<void> {
  try {
    if (!SERVICO_LIGADO) return await buscarNoSite();
    try {
      await buscarNoServico();
    } catch {
      await buscarNoSite(); // serviço fora do ar: usa a cópia do site, se houver
    }
  } catch { /* sem sinal: fica com o que tem */ }
}

let iniciado = false;
function iniciar() {
  if (iniciado) return;
  iniciado = true;
  try {
    const guardado = ler(CHAVE_CACHE);
    if (guardado) receber(JSON.parse(guardado), false);
  } catch { /* cópia guardada estragada: ignora */ }
  void buscarAgora();
  setInterval(() => { if (document.visibilityState === "visible") void buscarAgora(); }, INTERVALO_MS);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") void buscarAgora(); });
}

export const agendaDeExemplo = () => atual.exemplo.agenda;
export const comidaDeExemplo = () => atual.exemplo.comida;
export const atualizadoEm = () => atual.atualizadoEm;
export const todosOsAvisos = (): Aviso[] => atual.avisos;
export const servicoLigado = () => SERVICO_LIGADO;
export const algumaFilaInformada = () => ESTACOES.some((e) => e.fila);

/** Frase que acompanha horários enquanto a grade é de exemplo (vazia quando é a oficial). */
export const avisoHorario = () =>
  atual.exemplo.agenda ? "Os horários ainda são exemplos, até o festival divulgar a programação oficial." : "";
/** Junta frases sem deixar espaço sobrando quando alguma está vazia. */
export const frases = (...partes: (string | false | undefined)[]) => partes.filter(Boolean).join(" ");

/** Faz o componente desenhar de novo quando chegam dados novos. Devolve um número que muda a cada troca. */
export function useDadosVivos(): number {
  const [v, setV] = useState(versao);
  useEffect(() => {
    iniciar();
    const f = () => setV(versao);
    ouvintes.add(f);
    f();
    return () => { ouvintes.delete(f); };
  }, []);
  return v;
}
