// Lugares para conhecer em São José dos Campos, antes ou depois do festival.
// Endereços e horários: páginas oficiais da Prefeitura de São José dos Campos
// (sjc.sp.gov.br: Parques, Turismo > Museus e prédios históricos e City Tour), conferidas em 17/12/2026.
// O que a página oficial não informa aparece como "a confirmar". Não inventar horário nem endereço.

export type Lugar = {
  nome: string;
  tipo: string;
  endereco: string;
  horario: string;
  texto: string;
};

export const CONHECER_FONTE = "Endereços e horários: site da Prefeitura de São José dos Campos, conferidos em 17/12/2026. Horários mudam em feriados; confira antes de ir.";

// Restaurante do Mr. Moo. O site oficial do festival convida a visitar o Mr. Moo Steakhouse
// e aponta para o Instagram @mrmoosteakhouse. O endereço vem de guias (Tripadvisor e coluna
// OsPaparazzi, 2022), não do site oficial: está marcado como a confirmar.
export const RESTAURANTE_MR_MOO = {
  nome: "Mr. Moo Steakhouse",
  texto: "O restaurante do Mr. Moo, a mesma casa que organiza o festival. O site oficial do festival convida a conhecer.",
  endereco: "Av. Alfredo Ignácio Nogueira Penido, 255, Edifício Le Classique, Jardim Aquarius (a confirmar no Instagram)",
  instagram: { nome: "Instagram", sub: "@mrmoosteakhouse", url: "https://www.instagram.com/mrmoosteakhouse/" },
};

export const LUGARES: Lugar[] = [
  {
    nome: "Parque da Cidade Roberto Burle Marx",
    tipo: "Parque",
    endereco: "Av. Olivo Gomes, 100, Santana",
    horario: "Todos os dias, 6h às 18h",
    texto: "Quase 1 milhão de m² na antiga Tecelagem Parahyba, com lagos e paisagismo de Burle Marx. Lá dentro fica o Museu do Folclore.",
  },
  {
    nome: "Museu do Folclore",
    tipo: "Museu",
    endereco: "Av. Olivo Gomes, 100, Santana (dentro do Parque da Cidade)",
    horario: "Ter. a sex., 9h às 17h. Sáb. e dom., 14h às 17h",
    texto: "Cultura popular do Vale do Paraíba.",
  },
  {
    nome: "Parque Vicentina Aranha",
    tipo: "Parque e patrimônio histórico",
    endereco: "Rua Prudente Meirelles de Moraes, 302, Vila Adyana",
    horario: "Todos os dias, 6h às 21h",
    texto: "Antigo sanatório de 1924, hoje parque com pista de corrida e programação cultural.",
  },
  {
    nome: "Parque Santos Dumont",
    tipo: "Parque",
    endereco: "Rua Prudente Meirelles de Moraes, 1000, Vila Adyana",
    horario: "Todos os dias, 5h às 22h",
    texto: "Réplicas de aviões, aparelhos de ginástica, pista de skate e playground.",
  },
  {
    nome: "Memorial Aeroespacial Brasileiro (MAB)",
    tipo: "Museu",
    endereco: "Av. Brig. Faria Lima, s/nº, Parque Martim Cererê",
    horario: "A confirmar. Telefone da página oficial: (12) 3947-7844",
    texto: "Aviões e foguetes em exposição, ao ar livre e em hangar, e a história do ITA.",
  },
  {
    nome: "Parque Alberto Simões",
    tipo: "Parque e aventura",
    endereco: "Av. Pico das Agulhas Negras, 112, Altos de Santana",
    horario: "Ter. a dom. (fecha às segundas). Hora de abrir a confirmar: a página oficial cita 6h e 7h",
    texto: "Tirolesa, escalada e arborismo aos sábados, domingos e feriados.",
  },
  {
    nome: "Igreja Matriz",
    tipo: "Patrimônio histórico",
    endereco: "Praça Cônego João M. Guimarães, 69, Centro",
    horario: "A confirmar",
    texto: "No lugar da primeira capela da cidade, de por volta de 1643.",
  },
  {
    nome: "Igreja São Benedito",
    tipo: "Patrimônio histórico",
    endereco: "Praça Afonso Pena, 267, Centro",
    horario: "A confirmar",
    texto: "Uma das igrejas mais antigas da cidade, começada em 1869 em taipa. Tombada pelo Condephaat.",
  },
  {
    nome: "Mercado Municipal",
    tipo: "Mercado",
    endereco: "Centro, entre a Rua Siqueira Campos, a Rua 7 de Setembro, a Rua Sebastião Humel e a Travessa Chico Luiz",
    horario: "Seg. a sex., 7h às 17h. Sáb., 7h às 14h. Dom., 7h às 12h",
    texto: "O mercado tradicional do centro.",
  },
];

// Link de busca no Google Maps (formato documentado: google.com/maps/search/?api=1&query=).
// Só abre quando a pessoa toca; o app não envia nada sozinho.
export function linkMapa(nome: string, endereco: string): string {
  const consulta = `${nome}, ${endereco.replace(/\s*\(.*\)\s*$/, "")}, São José dos Campos, SP`;
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(consulta);
}
