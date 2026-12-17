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
export const PALCOS: Record<PalcoId, { nome: string; curto: string; cor: string }> = {
  sertanejo: { nome: "Palco Sertanejo", curto: "Sertanejo", cor: "#C0863A" },
  viola: { nome: "Palco Moda de Viola", curto: "Viola", cor: "#7A9A52" },
  rock: { nome: "Rock in Moo", curto: "Rock", cor: "#C2501C" },
  eletronico: { nome: "Tenda Eletrônica Red Bull", curto: "Eletrônica", cor: "#487C94" },
};

export type Show = { id: string; palco: PalcoId; nome: string; ini: number; fim: number; confirmado?: boolean };

// Horários em minutos desde a meia-noite (780 = 13h00).
// Jorge & Mateus e Leonardo: citados no site oficial (FAQ) como shows incluídos no ingresso.
// Os HORÁRIOS deles e todas as outras atrações são FICTÍCIOS até o Mr. Moo divulgar o line-up.
// Nomes dos palcos também são provisórios.
export const SHOWS: Show[] = [
  { id: "s1", palco: "sertanejo", nome: "Rodeio & Rosas", ini: 780, fim: 840 },
  { id: "s2", palco: "sertanejo", nome: "Zenaide & Juliano", ini: 855, fim: 915 },
  { id: "s3", palco: "sertanejo", nome: "Leonardo", ini: 930, fim: 1005, confirmado: true },
  { id: "s4", palco: "sertanejo", nome: "Jorge & Mateus", ini: 1020, fim: 1140, confirmado: true },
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

export type Estacao = { id: string; nome: string; prato: string; chef: string; cat: Categoria[]; cor: string };

export const ESTACOES: Estacao[] = [
  { id: "c1", nome: "Brasa Mestra", prato: "Picanha Black Angus", chef: "Chef Leandro Prado", cat: ["angus"], cor: "#C0863A" },
  { id: "c2", nome: "Tomahawk do Vale", prato: "Tomahawk na brasa", chef: "Chef Rita Camargo", cat: ["angus"], cor: "#C2501C" },
  { id: "c3", nome: "Chorizo Pampa", prato: "Chorizo argentino", chef: "Chef Gustavo Nunes", cat: ["angus"], cor: "#B8472A" },
  { id: "c4", nome: "Casa do T-Bone", prato: "T-Bone maturado", chef: "Chef Alan Ribeiro", cat: ["angus"], cor: "#C0863A" },
  { id: "c5", nome: "Fogo de Chão Moo", prato: "Costela de 12 horas", chef: "Chef Marcelo Tavares", cat: ["angus"], cor: "#8C5A2B" },
  { id: "c6", nome: "Defumados Moo", prato: "Brisket defumado", chef: "Chef Hugo Peixoto", cat: ["angus"], cor: "#8C5A2B" },
  { id: "c15", nome: "Peixe na Telha", prato: "Pirarucu e salmão na brasa", chef: "Chef Lia Moreira", cat: ["peixes"], cor: "#487C94" },
  { id: "c16", nome: "Moo Burger", prato: "Burger Black Angus artesanal", chef: "Chef Tomás Reis", cat: ["burger"], cor: "#C2501C" },
  { id: "c9", nome: "Suínos da Serra", prato: "Pancetta e linguiça", chef: "Chef Edu Martins", cat: ["suinos"], cor: "#C0863A" },
  { id: "c10", nome: "Leitão Crocante", prato: "Leitão à pururuca", chef: "Chef Bia Fontes", cat: ["suinos"], cor: "#C2501C" },
  { id: "c11", nome: "Massas da Nonna", prato: "Rondelli e nhoque", chef: "Chef Teresa Grilo", cat: ["massas", "veget"], cor: "#7A9A52" },
  { id: "c12", nome: "Mesa do Assador", prato: "Farofa, pão de alho, vinagrete", chef: "Equipe Moo", cat: ["acomp", "veget"], cor: "#C0863A" },
  { id: "c13", nome: "Horta na Brasa", prato: "Palmito pupunha e legumes", chef: "Chef Ivan Lousada", cat: ["veget", "vegan"], cor: "#7A9A52" },
  { id: "c14", nome: "Verde Vivo", prato: "Espetos de cogumelo", chef: "Chef Nara Bastos", cat: ["vegan", "veget"], cor: "#6E8F4E" },
];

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

export const LINKS = [
  { nome: "WhatsApp oficial", sub: "Tire dúvidas com o festival", url: "https://wa.me/5511910888227" },
  { nome: "Instagram", sub: "@mrmoofestival", url: "https://www.instagram.com/mrmoofestival/" },
  { nome: "Playlist no Spotify", sub: "Entre no clima", url: "https://open.spotify.com/playlist/1whV3w5g0Y4UeuNtOlLMXV" },
  { nome: "Comprar ingresso", sub: "Somente pela Ingresse", url: "https://www.ingresse.com/" },
];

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
