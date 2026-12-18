// Onde o painel lê e grava os dados vivos.
// O site público sai do ramo gh-pages do repositório Moo-AI (GitHub Pages).
// O painel grava nos dois lugares: no site (o que o público vê) e no código do app (ramo main),
// para a próxima versão do app já sair com os dados novos e não voltar aos antigos.
// Se o app mudar para o Cloudflare Pages (HOSPEDAGEM.md), o site passa a sair do main:
// aí basta deixar só o destino "codigo" na lista abaixo.

export const GITHUB = { dono: "homeroscarinzi-collab", repo: "Moo-AI" };

export type Destino = { nome: string; ramo: string; caminho: string };
export const DESTINOS: Destino[] = [
  { nome: "site", ramo: "gh-pages", caminho: "dados/festival.json" },
  { nome: "codigo", ramo: "main", caminho: "src/dados/vivos.json" },
];
