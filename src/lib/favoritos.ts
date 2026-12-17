import { ler, gravar } from "./guardar";
import { useEffect, useState } from "react";
import { SHOWS, type Show } from "../dados/festival";

const CHAVE = "mooai.favoritos";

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
    setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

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
