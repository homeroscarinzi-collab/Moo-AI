// Formato do arquivo de dados vivos (src/dados/vivos.json, publicado como dados/festival.json)
// e a conferência que o app e o painel fazem antes de usar um arquivo novo.
// Se qualquer parte vier errada, o arquivo inteiro é recusado e o app continua com o que tinha.

import type { Categoria, Estacao, Fila, LinkOficial, Palco, PalcoId, Show } from "./festival";

export type NivelAviso = "info" | "importante" | "urgente";
/** Aviso ao público. "ate" (opcional, data e hora ISO): depois disso o aviso some sozinho. */
export type Aviso = { id: string; texto: string; nivel: NivelAviso; ativo: boolean; ate?: string | null };

export type DadosVivos = {
  leiaMe?: string;
  /** Quando a organização publicou pela última vez (ISO). null = dados que vieram com o app. */
  atualizadoEm: string | null;
  /** Enquanto true, o app avisa que a grade e as estações são exemplos. */
  exemplo: { agenda: boolean; comida: boolean };
  avisos: Aviso[];
  palcos: Record<PalcoId, Palco>;
  shows: Show[];
  estacoes: Estacao[];
  links: LinkOficial[];
};

export const PALCO_IDS: PalcoId[] = ["sertanejo", "viola", "rock", "eletronico"];
export const CATEGORIA_IDS: Categoria[] = ["angus", "peixes", "burger", "suinos", "massas", "acomp", "veget", "vegan"];
export const FILAS: Exclude<Fila, null>[] = ["sem", "media", "longa", "fechada"];
export const LINK_IDS: LinkOficial["id"][] = ["whatsapp", "instagram", "spotify", "ingresse"];
export const NIVEIS: NivelAviso[] = ["info", "importante", "urgente"];
/** O festival vai das 13h (780) às 19h (1140). A grade aceita de 12h a 20h para ensaio e passagem de som. */
export const MIN_GRADE = 720, MAX_GRADE = 1200;

const texto = (v: unknown, max: number) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const cor = (v: unknown) => typeof v === "string" && /^#[0-9A-Fa-f]{6}$/.test(v);
const id = (v: unknown) => typeof v === "string" && /^[a-z0-9-]{1,24}$/.test(v);
const https = (v: unknown) => typeof v === "string" && /^https:\/\/[^\s"<>]+$/.test(v) && v.length <= 300;
const minuto = (v: unknown) => Number.isInteger(v) && (v as number) >= MIN_GRADE && (v as number) <= MAX_GRADE;
const dataIso = (v: unknown) => typeof v === "string" && !Number.isNaN(Date.parse(v));

/** Lista de problemas do arquivo. Vazia = pode usar. */
export function problemas(d: unknown): string[] {
  const p: string[] = [];
  if (!d || typeof d !== "object") return ["O arquivo não é um conjunto de dados."];
  const x = d as Record<string, unknown>;
  if (x.atualizadoEm !== null && !dataIso(x.atualizadoEm)) p.push("Data de atualização inválida.");
  const ex = x.exemplo as Record<string, unknown> | undefined;
  if (!ex || typeof ex.agenda !== "boolean" || typeof ex.comida !== "boolean") p.push("Falta dizer se a agenda e a comida são exemplo.");

  if (!Array.isArray(x.avisos)) p.push("Avisos: lista ausente.");
  else {
    if (x.avisos.length > 20) p.push("Avisos: no máximo 20.");
    x.avisos.forEach((a: Record<string, unknown>, i: number) => {
      const n = `Aviso ${i + 1}`;
      if (!a || !id(a.id)) p.push(`${n}: identificação inválida.`);
      else if (!texto(a.texto, 240)) p.push(`${n}: escreva o texto (até 240 letras).`);
      if (a && !NIVEIS.includes(a.nivel as NivelAviso)) p.push(`${n}: nível inválido.`);
      if (a && typeof a.ativo !== "boolean") p.push(`${n}: diga se está ligado.`);
      if (a && a.ate != null && !dataIso(a.ate)) p.push(`${n}: data de fim inválida.`);
    });
  }

  const palcos = x.palcos as Record<string, Record<string, unknown>> | undefined;
  if (!palcos || typeof palcos !== "object") p.push("Palcos: ausentes.");
  else {
    PALCO_IDS.forEach((pid) => {
      const pl = palcos[pid];
      if (!pl) p.push(`Palco ${pid}: ausente.`);
      else {
        if (!texto(pl.nome, 40)) p.push(`Palco ${pid}: nome vazio ou longo demais.`);
        if (!texto(pl.curto, 14)) p.push(`Palco ${pid}: nome curto vazio ou com mais de 14 letras.`);
        if (!cor(pl.cor)) p.push(`Palco ${pid}: cor inválida.`);
      }
    });
    if (Object.keys(palcos).some((k) => !PALCO_IDS.includes(k as PalcoId))) p.push("Palcos: só os quatro palcos do app são aceitos.");
  }

  const ids = new Set<string>();
  if (!Array.isArray(x.shows)) p.push("Shows: lista ausente.");
  else {
    if (x.shows.length > 80) p.push("Shows: no máximo 80.");
    x.shows.forEach((s: Record<string, unknown>, i: number) => {
      const n = s && texto(s.nome, 60) ? `Show "${s.nome}"` : `Show ${i + 1}`;
      if (!s || !id(s.id)) { p.push(`${n}: identificação inválida.`); return; }
      if (ids.has(s.id as string)) p.push(`${n}: identificação repetida.`);
      ids.add(s.id as string);
      if (!texto(s.nome, 60)) p.push(`${n}: escreva o nome (até 60 letras).`);
      if (!PALCO_IDS.includes(s.palco as PalcoId)) p.push(`${n}: palco inválido.`);
      if (!minuto(s.ini) || !minuto(s.fim)) p.push(`${n}: horário fora do dia do festival.`);
      else if ((s.fim as number) <= (s.ini as number)) p.push(`${n}: o fim precisa ser depois do início.`);
      if (s.confirmado !== undefined && typeof s.confirmado !== "boolean") p.push(`${n}: "confirmado" inválido.`);
    });
  }

  ids.clear();
  if (!Array.isArray(x.estacoes)) p.push("Estações: lista ausente.");
  else {
    if (x.estacoes.length > 80) p.push("Estações: no máximo 80.");
    x.estacoes.forEach((e: Record<string, unknown>, i: number) => {
      const n = e && texto(e.nome, 40) ? `Estação "${e.nome}"` : `Estação ${i + 1}`;
      if (!e || !id(e.id)) { p.push(`${n}: identificação inválida.`); return; }
      if (ids.has(e.id as string)) p.push(`${n}: identificação repetida.`);
      ids.add(e.id as string);
      if (!texto(e.nome, 40)) p.push(`${n}: escreva o nome (até 40 letras).`);
      if (!texto(e.prato, 60)) p.push(`${n}: escreva o prato (até 60 letras).`);
      if (typeof e.chef !== "string" || e.chef.length > 60) p.push(`${n}: chef longo demais.`);
      if (!Array.isArray(e.cat) || e.cat.length === 0 || e.cat.some((c) => !CATEGORIA_IDS.includes(c as Categoria))) p.push(`${n}: escolha ao menos uma categoria.`);
      if (!cor(e.cor)) p.push(`${n}: cor inválida.`);
      if (e.fila != null && !FILAS.includes(e.fila as Exclude<Fila, null>)) p.push(`${n}: fila inválida.`);
      if (e.filaEm != null && !dataIso(e.filaEm)) p.push(`${n}: hora do informe da fila inválida.`);
    });
  }

  if (!Array.isArray(x.links)) p.push("Links: lista ausente.");
  else {
    LINK_IDS.forEach((lid) => {
      const l = (x.links as Record<string, unknown>[]).find((k) => k && k.id === lid);
      if (!l) p.push(`Link ${lid}: ausente.`);
      else {
        if (!texto(l.nome, 40)) p.push(`Link ${lid}: nome vazio.`);
        if (typeof l.sub !== "string" || l.sub.length > 60) p.push(`Link ${lid}: texto longo demais.`);
        if (!https(l.url)) p.push(`Link ${lid}: o endereço precisa começar com https://`);
      }
    });
  }
  return p;
}

export const valido = (d: unknown): d is DadosVivos => problemas(d).length === 0;

/** Avisos que o público vê agora: ligados e ainda dentro do prazo. */
export function avisosAtivos(avisos: Aviso[], agora = new Date()): Aviso[] {
  const peso: Record<NivelAviso, number> = { urgente: 0, importante: 1, info: 2 };
  return avisos
    .filter((a) => a.ativo && (!a.ate || Date.parse(a.ate) > agora.getTime()))
    .sort((a, b) => peso[a.nivel] - peso[b.nivel]);
}

export const NOME_FILA: Record<Exclude<Fila, null>, string> = {
  sem: "Sem fila", media: "Fila média", longa: "Fila longa", fechada: "Fechada agora",
};
