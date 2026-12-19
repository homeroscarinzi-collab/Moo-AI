import { ler, gravar } from "./guardar";
import { useEffect, useState } from "react";
import { SHOWS, type Show } from "../dados/festival";

const CHAVE = "mooai.favoritos";
// Como estava cada show favorito quando a pessoa viu pela última vez. Serve para avisar quando a
// organização muda o horário ou o palco de um favorito pelo painel, ou tira o show da grade.
const CHAVE_VISTOS = "mooai.favoritos-vistos";
type Visto = { nome: string; palco: Show["palco"]; ini: number; fim: number };
export type Mudanca = { id: string; nome: string; saiu: boolean; antes: Visto; depois?: Show };

function lerVistos(): Record<string, Visto> {
  try { const v = JSON.parse(ler(CHAVE_VISTOS) ?? "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; }
}
const foto = (s: Show): Visto => ({ nome: s.nome, palco: s.palco, ini: s.ini, fim: s.fim });

/** Guarda como os favoritos estão agora (a pessoa viu as mudanças, ou acabou de favoritar). */
export function marcarVistos(favs: string[]) {
  const vistos: Record<string, Visto> = {};
  favs.forEach((id) => { const s = SHOWS.find((x) => x.id === id); if (s) vistos[id] = foto(s); });
  gravar(CHAVE_VISTOS, JSON.stringify(vistos));
}

/** Favoritos que mudaram de horário ou de palco, ou saíram da grade, desde a última vez. */
export function mudancasNosFavoritos(favs: string[]): Mudanca[] {
  const vistos = lerVistos();
  const lista: Mudanca[] = [];
  let faltavaFoto = false;
  favs.forEach((id) => {
    const antes = vistos[id];
    const depois = SHOWS.find((x) => x.id === id);
    if (!antes) { if (depois) { vistos[id] = foto(depois); faltavaFoto = true; } return; } // favorito antigo: só guarda
    if (!depois) lista.push({ id, nome: antes.nome, saiu: true, antes });
    else if (depois.ini !== antes.ini || depois.fim !== antes.fim || depois.palco !== antes.palco) lista.push({ id, nome: depois.nome, saiu: false, antes, depois });
  });
  if (faltavaFoto) gravar(CHAVE_VISTOS, JSON.stringify(vistos));
  return lista;
}

/** Favoritos ficam guardados no próprio celular (sem servidor, por enquanto). */
export function useFavoritos() {
  const [favs, setFavs] = useState<string[]>(() => {
    try {
      return JSON.parse(ler(CHAVE) ?? "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => { gravar(CHAVE, JSON.stringify(favs)); }, [favs]);

  const alternar = (id: string) =>
    setFavs((f) => {
      const novo = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
      // Quem favorita agora já está vendo o horário atual; quem tira não precisa mais de aviso.
      const vistos = lerVistos();
      const s = SHOWS.find((x) => x.id === id);
      if (novo.includes(id) && s) vistos[id] = foto(s);
      else delete vistos[id];
      gravar(CHAVE_VISTOS, JSON.stringify(vistos));
      return novo;
    });

  return { favs, alternar, ehFavorito: (id: string) => favs.includes(id) };
}

/** Pares de shows favoritos que tocam ao mesmo tempo. */
export function conflitos(favs: string[]): [Show, Show][] {
  const lista = SHOWS.filter((s) => favs.includes(s.id)).sort((a, b) => a.ini - b.ini);
  const pares: [Show, Show][] = [];
  for (let i = 0; i < lista.length; i++)
    for (let j = i + 1; j < lista.length; j++)
      if (lista[i].ini < lista[j].fim && lista[j].ini < lista[i].fim) pares.push([lista[i], lista[j]]);
  return pares;
}
