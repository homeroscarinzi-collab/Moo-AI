// Base de perguntas e respostas do MOO Concierge. Fica dentro do app (nada sai do celular).
// Tudo aqui vem do site oficial mrmoofestival.com (FAQ, conferido em 17/12/2026) ou dos dados
// do app. Quando o festival ainda não informou algo, a resposta DIZ ISSO e indica o WhatsApp
// oficial: nunca inventar.
//
// Como acrescentar: copie um bloco, mude as `chaves` (palavras sem acento, minúsculas, que a
// pessoa pode usar) e a `resposta`. `link` é opcional.

export type Entrada = {
  chaves: string[];
  resposta: string;
  link?: "whatsapp" | "ingresse" | "instagram" | "spotify";
};

const SEM_INFO = (tema: string) =>
  `O festival ainda não divulgou informações sobre ${tema} para 2027. Para essa dúvida, fale com a organização pelo WhatsApp oficial.`;

export const BASE: Entrada[] = [
  // ---------- FESTIVAL ----------
  {
    chaves: ["taxa", "consumo", "pagar la dentro", "pagar dentro", "cobra alguma coisa", "gasto extra"],
    resposta: "Não há taxa de consumo. O festival é all inclusive: comida, bebida, shows, experiências e ativações estão incluídos no ingresso.",
  },
  {
    chaves: ["incluso", "incluido", "o que tem direito", "o ingresso inclui", "o que vem no ingresso", "o que esta incluso"],
    resposta: "O ingresso inclui:\n• Open food: centenas de estações com cortes Black Angus, peixes, burger e acompanhamentos.\n• Open bar premium: Chivas, Absolut, Beefeater, Beefeater Pink, Campari, Heineken, Heineken Ultimate, Heineken 0.0, Red Bull, refri, suco e água.\n• Shows: Jorge & Mateus, Leonardo, Rock in Moo, tenda eletrônica Red Bull, country e moda de viola.\n• Diversão: roda-gigante, tirolesa, balões e ativações de marcas.",
  },
  {
    chaves: ["a vontade", "limite", "quanto posso comer", "quanto posso beber", "a noite toda", "o tempo todo"],
    resposta: "Open food e open bar premium valem durante toda a experiência, das 13h às 19h.",
  },
  {
    chaves: ["portao", "portoes", "abertura", "que horas abre", "chegar cedo"],
    resposta: "O festival acontece das 13h às 19h. O horário de abertura dos portões ainda não foi divulgado. Lembre que não é permitido sair e entrar novamente.",
  },
  {
    chaves: ["depois das 19", "after", "termina que horas", "que horas acaba", "ate que horas"],
    resposta: "O festival termina às 19h. São 6 horas de música, experiências, open bar premium e open food.",
  },
  {
    chaves: ["endereco", "local exato", "onde vai ser", "onde e o festival", "onde fica o festival", "onde sera o festival", "localizacao"],
    resposta: "O festival é em São José dos Campos (SP), a cidade do churrasco. O endereço exato da edição 2027 ainda não está no site oficial. Assim que o festival divulgar, ele aparece aqui.",
  },
  {
    chaves: ["guinness", "recorde", "maior churrasco do mundo"],
    resposta: "O Mr. Moo foi reconhecido pelo Guinness World Records como o maior churrasco do mundo.",
  },
  {
    chaves: ["quem e voce", "o que voce faz", "concierge", "voce e uma ia", "robo"],
    resposta: "Sou o MOO Concierge. Respondo dúvidas sobre o festival usando só as informações oficiais. Funciono dentro do seu celular: o que você pergunta não é enviado para lugar nenhum.",
  },

  // ---------- SHOWS ----------
  {
    chaves: ["estilo", "estilos", "tipo de musica", "genero", "ritmo", "que musica"],
    resposta: "Os estilos do Mr. Moo são sertanejo, moda de viola, rock e eletrônico. Tem também country. São quatro palcos tocando ao mesmo tempo.",
  },
  {
    chaves: ["quem ja tocou", "edicoes anteriores", "ja passaram", "ano passado"],
    resposta: "Já passaram pelo Mr. Moo nomes como Michel Teló, Matheus & Kauan, Zezé, Leonardo, Gusttavo Lima e Edson & Hudson. Para 2027, estão confirmados Jorge & Mateus e Leonardo.",
  },

  // ---------- COMIDA ----------
  {
    chaves: ["chef", "chefs", "quem cozinha", "quem faz a comida", "churrasqueiro", "assador"],
    resposta: "A comida é feita pelos melhores chefs do Brasil, segundo o festival. Os nomes da edição 2027 ainda não foram divulgados.",
  },
  {
    chaves: ["quantas estacoes", "quantas barracas", "estacoes de comida", "quantos lugares para comer"],
    resposta: "São centenas de estações de comida, com cortes Black Angus, peixes, burger, massas, acompanhamentos e opções vegetarianas e veganas.",
  },
  {
    chaves: ["sem gluten", "celiac", "lactose", "alergia", "restricao alimentar", "diabet"],
    resposta: SEM_INFO("cardápio para restrições alimentares (glúten, lactose, alergias)") + " O que já se sabe é que há opções vegetarianas e veganas.",
    link: "whatsapp",
  },

  // ---------- INGRESSOS ----------
  {
    chaves: ["cpf", "mais de um ingresso", "varios ingressos", "comprar para outra pessoa", "comprar pra outra pessoa"],
    resposta: "Pode comprar mais de um ingresso no mesmo CPF. Depois, transfira cada ingresso para o convidado pela Ingresse, até 72h antes do festival.",
    link: "ingresse",
  },
  {
    chaves: ["bilheteria", "na porta", "venda fisica", "comprar no local", "comprar no dia", "cambista", "revenda", "terceiros"],
    resposta: "Não existe venda física nem bilheteria. Os ingressos são vendidos 100% online, só pela Ingresse. Não compre de terceiros.",
    link: "ingresse",
  },

  {
    chaves: ["reservar mesa", "reserva de mesa", "mesas moo", "comprar mesa", "mesa para"],
    resposta: "As Mesas Moo são vendidas pela Ingresse, como os outros setores. Cada mesa é para até 10 pessoas, no melhor lugar do festival, com garçom dedicado, limpeza, segurança e banheiros de luxo, além de acesso ao Extraordinário e ao VIP.",
    link: "ingresse",
  },

  // ---------- TRANSPORTE ----------
  {
    chaves: ["transporte", "como chegar", "uber", "99", "taxi", "onibus", "van", "excursao", "carro", "estacionamento", "estacionar", "estaciono", "carona", "ir embora", "voltar pra casa", "voltar para casa", "volto pra casa", "volto para casa", "como volto", "voltar do festival", "voltar ao hotel", "volto pro hotel"],
    resposta: "O festival ainda não divulgou o plano de transporte e estacionamento de 2027. O que já se sabe: o setor Moo VIP tem entrada e estacionamento separados.\n\nDuas dicas: o open bar é liberado, então se for beber não dirija e combine antes a volta (táxi, aplicativo ou alguém que não vai beber). E como não dá para sair e voltar, chegue com tudo de que precisa.",
    link: "whatsapp",
  },
  {
    chaves: ["aeroporto", "de aviao", "voo"],
    resposta: SEM_INFO("como chegar de avião ou traslados"),
    link: "whatsapp",
  },

  // ---------- HOSPEDAGEM ----------
  {
    chaves: ["hotel", "hoteis", "hosped", "pousada", "dormir", "onde ficar", "airbnb", "jacarei", "accor", "ibis", "novotel", "mercure", "golden", "tulip"],
    resposta: "Na edição de 2026, os hotéis de São José dos Campos e de Jacareí tiveram alta ocupação no fim de semana do festival. Vem de fora? Reserve cedo. O festival ainda não anunciou hotéis parceiros. Na aba Festival, em Onde ficar, tem a lista dos principais hotéis de São José e de Jacareí, com o site e o mapa de cada um.",
  },

  // ---------- O QUE O FESTIVAL AINDA NÃO INFORMOU ----------
  { chaves: ["acessib", "cadeirante", "cadeira de rodas", "pcd", "deficien"], resposta: SEM_INFO("acessibilidade"), link: "whatsapp" },
  { chaves: ["roupa", "traje", "dress code", "vestir", "chapeu", "bota"], resposta: SEM_INFO("traje"), link: "whatsapp" },
  { chaves: ["pode levar", "posso levar", "o que levar", "proibido levar", "objetos", "bolsa", "mochila", "garrafa"], resposta: "Leve documento oficial com foto: é obrigatório na entrada. A lista de objetos permitidos e proibidos de 2027 ainda não foi divulgada.", link: "whatsapp" },
  { chaves: ["chuva", "chover", "coberto", "tempo vai", "previsao"], resposta: SEM_INFO("o que acontece em caso de chuva"), link: "whatsapp" },
  { chaves: ["guarda volume", "guarda-volume", "armario", "lockers"], resposta: SEM_INFO("guarda-volumes"), link: "whatsapp" },
  { chaves: ["fumar", "cigarro", "vape", "narguile", "tabaco"], resposta: SEM_INFO("áreas para fumantes"), link: "whatsapp" },
  { chaves: ["wifi", "wi fi", "internet", "sinal", "carregar celular", "bateria"], resposta: SEM_INFO("internet e pontos para carregar o celular"), link: "whatsapp" },
  { chaves: ["cancelamento", "cancelar", "reembolso", "devolucao", "devolver ingresso", "desistir"], resposta: "Cancelamento e reembolso seguem as regras da Ingresse, onde o ingresso foi comprado. Para casos específicos, fale com a organização.", link: "whatsapp" },
];
