// Dados do festival. Tudo que é FICTÍCIO está marcado: troque pelos dados reais
// assim que o Mr. Moo enviar (line-up, estações, mapa).
//
// Palcos, shows, estações de comida (com a fila), links de contato e avisos ficam em
// src/dados/vivos.json: a organização muda esses dados pelo painel de operação (painel.html),
// sem publicar versão nova do app. O app começa com a cópia que veio junto e troca pela do site
// quando ela chega (src/lib/dadosVivos.ts). As listas abaixo são atualizadas no lugar, então quem
// importa SHOWS, ESTACOES, PALCOS ou LINKS sempre vê os dados mais novos.
// Regras de entrada, setores e hotéis continuam fixos aqui de propósito: não mudam no dia.

import VIVOS from "./vivos.json";

export const FESTIVAL = {
  nome: "Mr. Moo Festival",
  cidade: "São José dos Campos · SP",
  // 22 de maio de 2027, 13h às 19h, horário de Brasília (UTC-3)
  inicio: new Date("2027-05-22T13:00:00-03:00"),
  fim: new Date("2027-05-22T19:00:00-03:00"),
};

// Regras oficiais. Nunca mostrar preço: o festival é all inclusive.
// Fonte: FAQ do site oficial mrmoofestival.com (conferido em 17/12/2026).
export const REGRAS = [
  { icone: "18", titulo: "Proibido para menores de 18 anos", texto: "Menores não entram nem acompanhados dos pais. Documento oficial com foto é obrigatório." },
  { icone: "∞", titulo: "All inclusive", texto: "Comida, bebida e shows estão incluídos no ingresso." },
  { icone: "↺", titulo: "Sem reentrada", texto: "Não é permitido sair e entrar novamente." },
];

// Regras de ingresso, mostradas na tela Festival.
export const REGRAS_INGRESSO = [
  { icone: "½", titulo: "Não há meia-entrada", texto: "Nem para estudantes, nem para outros casos." },
  { icone: "✓", titulo: "Só pela Ingresse", texto: "Os ingressos são vendidos apenas online, em ingresse.com. Não compre de terceiros." },
  { icone: "72", titulo: "Ingresso de convidado", texto: "Comprou para outras pessoas? Transfira cada ingresso pela Ingresse até 72h antes do festival." },
];

// Participante de teste. Nunca usar nomes de pessoas reais como dado de teste.
export const PARTICIPANTE_TESTE = { nome: "Bruno Moo", primeiroNome: "Bruno" };

export type PalcoId = "sertanejo" | "viola" | "rock" | "eletronico";

/** curto: nome usado nos filtros da Agenda, para os quatro palcos caberem na tela. */
export type Palco = { nome: string; curto: string; cor: string };
export const PALCOS: Record<PalcoId, Palco> = { ...(VIVOS.palcos as Record<PalcoId, Palco>) };

export type Show = { id: string; palco: PalcoId; nome: string; ini: number; fim: number; confirmado?: boolean };

// Horários em minutos desde a meia-noite (780 = 13h00).
// Jorge & Mateus e Leonardo: citados no site oficial (FAQ) como shows incluídos no ingresso.
// Os HORÁRIOS deles e todas as outras atrações são FICTÍCIOS até o Mr. Moo divulgar o line-up.
// Nomes dos palcos também são provisórios.
export const SHOWS: Show[] = (VIVOS.shows as Show[]).map((x) => ({ ...x }));

// ---------------------------------------------------------------------------
// COMIDA E BEBIDA
// Categorias e bebidas: site oficial. Nomes de estações e chefs: FICTÍCIOS.

export type Categoria = "angus" | "peixes" | "burger" | "suinos" | "massas" | "acomp" | "veget" | "vegan";

export const CATEGORIAS: [Categoria, string][] = [
  ["angus", "Black Angus"],
  ["peixes", "Peixes"],
  ["burger", "Burger"],
  ["suinos", "Suínos"],
  ["massas", "Massas"],
  ["acomp", "Acompanhamentos"],
  ["veget", "Vegetariano"],
  ["vegan", "Vegano"],
];

/** Como está a fila da estação agora. null = a organização ainda não informou. */
export type Fila = "sem" | "media" | "longa" | "fechada" | null;
/** filaEm: quando a organização informou a fila pela última vez (ISO), para o app mostrar a hora do informe. */
export type Estacao = { id: string; nome: string; prato: string; chef: string; cat: Categoria[]; cor: string; fila?: Fila; filaEm?: string | null };

export const ESTACOES: Estacao[] = (VIVOS.estacoes as Estacao[]).map((x) => ({ ...x }));

// Open bar premium (site oficial).
export const BEBIDAS = [
  "Absolut", "Chivas", "Beefeater", "Beefeater Pink", "Campari",
  "Heineken", "Heineken Ultimate", "Heineken 0.0", "Red Bull", "Refrigerante", "Suco", "Água",
];

// ---------------------------------------------------------------------------
// FESTIVAL: diversão, setores, links e parceiros (site oficial, sem preços).

// Fotos: publicadas pelo próprio festival em mrmoofestival.com (edições anteriores).
// Para a versão final, pedir ao Mr. Moo autorização e as fotos em alta qualidade.
export const FOTO_DIVERSAO = { arquivo: "fotos/diversao-panorama.jpg", legenda: "Balões, roda-gigante e bares numa edição anterior. Foto: Mr. Moo Festival." };

export const DIVERSAO: { nome: string; texto: string; foto?: string }[] = [
  { nome: "Balão", texto: "Subida de balão sobre o festival.", foto: "fotos/balao.jpg" },
  { nome: "Roda-gigante", texto: "Vista do alto da cidade do churrasco.", foto: "fotos/roda-gigante.jpg" },
  { nome: "Tirolesa", texto: "Travessia pelo alto do festival." },
  { nome: "Rock in Moo", texto: "O palco de rock do festival." },
  { nome: "Tenda Eletrônica Red Bull", texto: "Música eletrônica na tenda da Red Bull." },
  { nome: "Ativações de marcas", texto: "Espaços das grandes marcas parceiras." },
];

export const SETORES = [
  {
    nome: "MOO Extraordinário",
    itens: ["Open bar premium e open food", "Shows de Jorge & Mateus e Leonardo", "Rock in Moo e Tenda Eletrônica Red Bull", "Balão, roda-gigante, tirolesa e ativações"],
  },
  {
    nome: "MOO VIP",
    itens: ["Tudo do Extraordinário", "Entrada e estacionamento separados", "Bares e estações exclusivos", "Ativações premium e banheiros de luxo"],
  },
  {
    nome: "Mesas MOO",
    itens: ["Acesso ao Extraordinário e ao VIP", "Mesa reservada para até 10 pessoas", "Atendimento dedicado com garçom, limpeza e segurança", "Banheiros de luxo"],
  },
];

/** id fixo: o Concierge acha o link pelo id. O painel muda só o endereço e a linha de baixo. */
export type LinkOficial = { id: "whatsapp" | "instagram" | "spotify" | "ingresse"; nome: string; sub: string; url: string };
export const LINKS: LinkOficial[] = (VIVOS.links as LinkOficial[]).map((x) => ({ ...x }));

export const PARCEIROS = [
  { nome: "Guinness World Records", texto: "O Mr. Moo foi reconhecido pelo Guinness World Records como o maior churrasco do mundo." },
  { nome: "Stock Car · VICAR", texto: "Em parceria com a VICAR, o Mr. Moo leva o churrasco premium para a Super Final da Stock Car." },
];

// ---------------------------------------------------------------------------
// ONDE FICAR. O festival não divulgou hotéis parceiros (conferido em 17/12/2026).
// Os hotéis abaixo foram conferidos nos sites oficiais das redes em 17/12/2026. Nenhum é parceiro
// confirmado: os selos de preferencial (Accor e Golden Tulip) e o cupom são exemplos até existir acordo. Sem preços.
// Fonte da ocupação: informa.life, 16/05/2026 (edição 2026).
export const ONDE_FICAR = {
  intro: "Na edição de 2026, os hotéis de São José dos Campos e de Jacareí tiveram alta ocupação no fim de semana do festival. Vem de fora? Reserve cedo.",
  cidades: [
    { nome: "São José dos Campos", texto: "A cidade do festival. É a opção mais perto para chegar e voltar." },
    { nome: "Jacareí", texto: "Cidade vizinha, também procurada por quem vem ao festival." },
  ],
  dicas: [
    "Combine antes como volta para o hotel: não é permitido sair e entrar novamente no festival.",
    "Leve documento oficial com foto, obrigatório na entrada.",
  ],
  parceiros: "Hotéis parceiros do festival aparecem aqui se o Mr. Moo anunciar.",
};

export type Hotel = {
  nome: string;
  rede: string;
  cidade: "São José dos Campos" | "Jacareí";
  endereco: string;
  site: string;
  /** Hotel da rede Accor: ganha o selo de preferencial e o espaço do cupom (ambos de exemplo). */
  accor: boolean;
  /** Fora da Accor, mas marcado como preferencial por decisão do Homero (17/12/2026), também de exemplo. Sem cupom. */
  preferencial?: boolean;
};

export const HOTEIS_AVISO =
  "Exemplo de como fica: os selos de hotel preferencial e o cupom ainda não valem. Não há acordo fechado com a Accor nem com o Golden Tulip, e nenhum cupom está ativo.";

export const CUPOM_ACCOR = { codigo: "CUPOM A CONFIRMAR", texto: "Desconto para quem vem ao festival, a confirmar com a Accor." };

export const HOTEIS_FONTE = "Nomes e endereços conferidos nos sites oficiais das redes em 17/12/2026. Confirme no site antes de reservar.";

export const HOTEIS: Hotel[] = [
  { nome: "Novotel São José dos Campos", rede: "Novotel · Accor", cidade: "São José dos Campos", accor: true,
    endereco: "Av. Dr. Nelson D'Ávila, 2200, Vila das Acácias", site: "https://all.accor.com/hotel/0472/index.pt.shtml" },
  { nome: "Mercure São José dos Campos", rede: "Mercure · Accor", cidade: "São José dos Campos", accor: true,
    endereco: "Av. Dr. Jorge Zarur, 81, Torre II, Jardim Apolo", site: "https://all.accor.com/hotel/5168/index.pt.shtml" },
  { nome: "ibis São José dos Campos Colinas", rede: "ibis · Accor", cidade: "São José dos Campos", accor: true,
    endereco: "Av. Dr. Jorge Zarur, 81, Torre I, Jardim Apolo", site: "https://all.accor.com/hotel/6035/index.pt.shtml" },
  { nome: "ibis São José dos Campos Dutra", rede: "ibis · Accor", cidade: "São José dos Campos", accor: true,
    endereco: "Av. Cidade Jardim, 101, Jardim Satélite (em frente ao Vale Sul Shopping)", site: "https://all.accor.com/hotel/3118/index.pt.shtml" },
  { nome: "ibis Jacareí", rede: "ibis · Accor", cidade: "Jacareí", accor: true,
    endereco: "R. Tiradentes, 299, Centro", site: "https://all.accor.com/hotel/8637/index.pt.shtml" },
  { nome: "Golden Tulip São José dos Campos", rede: "Golden Tulip", cidade: "São José dos Campos", accor: false, preferencial: true,
    endereco: "Av. São João, 2200, dentro do Shopping Colinas", site: "https://www.louvrehotels.com/en-us/hotels/golden-tulip-sao-jose-dos-campos" },
];
