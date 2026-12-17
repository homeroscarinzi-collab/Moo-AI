// Dados do festival. Tudo que é FICTÍCIO está marcado: troque pelos dados reais
// assim que o Mr. Moo enviar (line-up, estações, mapa).

export const FESTIVAL = {
  nome: "Mr. Moo Festival",
  cidade: "São José dos Campos · SP",
  // 22 de maio de 2027, 13h às 19h, horário de Brasília (UTC-3)
  inicio: new Date("2027-05-22T13:00:00-03:00"),
  fim: new Date("2027-05-22T19:00:00-03:00"),
};

// Regras oficiais. Nunca mostrar preço: o festival é all inclusive.
export const REGRAS = [
  { icone: "18", titulo: "Proibido para menores de 18 anos", texto: "Documento oficial com foto é obrigatório na entrada." },
  { icone: "∞", titulo: "All inclusive", texto: "Comida e bebida estão incluídas no ingresso." },
  { icone: "↺", titulo: "Sem reentrada", texto: "Não é permitido sair e entrar novamente." },
];

// Participante de teste. Nunca usar nomes de pessoas reais como dado de teste.
export const PARTICIPANTE_TESTE = { nome: "Bruno Moo", primeiroNome: "Bruno" };

export type PalcoId = "sertanejo" | "viola" | "rock" | "eletronico";

export const PALCOS: Record<PalcoId, { nome: string; cor: string }> = {
  sertanejo: { nome: "Palco Sertanejo", cor: "#C0863A" },
  viola: { nome: "Palco Moda de Viola", cor: "#7A9A52" },
  rock: { nome: "Rock in Moo", cor: "#C2501C" },
  eletronico: { nome: "Tenda Eletrônica Red Bull", cor: "#487C94" },
};

export type Show = { id: string; palco: PalcoId; nome: string; ini: number; fim: number };

// Horários em minutos desde a meia-noite (780 = 13h00).
// FICTÍCIO: o line-up de 2027 não foi anunciado. Única exceção: Jorge & Mateus,
// visto no Instagram do festival (confirmar com o Mr. Moo antes de apresentar).
export const SHOWS: Show[] = [
  { id: "s1", palco: "sertanejo", nome: "Rodeio & Rosas", ini: 780, fim: 840 },
  { id: "s2", palco: "sertanejo", nome: "Zenaide & Juliano", ini: 855, fim: 915 },
  { id: "s3", palco: "sertanejo", nome: "Os Boiadeiros do Vale", ini: 930, fim: 1005 },
  { id: "s4", palco: "sertanejo", nome: "Jorge & Mateus", ini: 1020, fim: 1140 },
  { id: "v1", palco: "viola", nome: "Mestre Firmino", ini: 810, fim: 870 },
  { id: "v2", palco: "viola", nome: "Viola de Dez Cordas", ini: 885, fim: 945 },
  { id: "v3", palco: "viola", nome: "Catira do Paraíba", ini: 960, fim: 1020 },
  { id: "v4", palco: "viola", nome: "Cantoria da Serra", ini: 1035, fim: 1095 },
  { id: "r1", palco: "rock", nome: "Churrasco Elétrico", ini: 780, fim: 840 },
  { id: "r2", palco: "rock", nome: "Gado Bravo", ini: 870, fim: 945 },
  { id: "r3", palco: "rock", nome: "Overdrive 92", ini: 960, fim: 1035 },
  { id: "r4", palco: "rock", nome: "Fogo & Fúria", ini: 1050, fim: 1140 },
  { id: "e1", palco: "eletronico", nome: "DJ Pampa", ini: 840, fim: 930 },
  { id: "e2", palco: "eletronico", nome: "Bloco Brasa", ini: 930, fim: 1020 },
  { id: "e3", palco: "eletronico", nome: "Nêga Som", ini: 1020, fim: 1140 },
];
