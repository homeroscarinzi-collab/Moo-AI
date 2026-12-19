// MOO Concierge, versão 1: responde SÓ com o que está em src/dados/festival.ts.
// Não usa IA externa ainda (sem servidor, sem chave, sem custo). Quando houver servidor,
// a função `responder` pode ser trocada por uma chamada a um modelo de IA, mantendo a tela.

import { RESTAURANTE_MR_MOO } from "../dados/conhecer";
import {
  BEBIDAS, CATEGORIAS, DIVERSAO, ESTACOES, FESTIVAL, LINKS, PALCOS, PARCEIROS,
  REGRAS, REGRAS_INGRESSO, SETORES, SHOWS, type Categoria, type LinkOficial, type PalcoId, type Show,
} from "../dados/festival";
import { BASE } from "../dados/perguntas";
import { conflitos } from "./favoritos";
import { faltaParaFestival, hora, minutoDoFestival } from "./tempo";
import { gravar, ler } from "./guardar";
import { foraDoEvento, ondeForaDoApp, roteiro, SO_O_FESTIVAL } from "./roteiro";
import { lista, norm, tem } from "./texto";
import { agendaDeExemplo, avisoHorario, comidaDeExemplo, todosOsAvisos } from "./dadosVivos";
import { avisosAtivos, NOME_FILA } from "../dados/vivosTipos";

/** naoSei: o Concierge não achou a resposta; a tela oferece perguntas parecidas que ele sabe responder. */
export type Resposta = { texto: string; link?: { nome: string; url: string }; naoSei?: true };

/** Perguntas que fazem sentido em cada tela: aparecem primeiro quando o Concierge é aberto ali. */
export const SUGESTOES_DA_TELA: Record<string, string[]> = {
  inicio: ["O que fazer depois do show?", "Qual show você recomenda?", "O que está incluso no ingresso?"],
  agenda: ["Que horas é o Leonardo?", "Qual show você recomenda?", "O que fazer depois do show?"],
  comida: ["Tem opção vegana?", "O que tem no open bar?", "Tem fila?"],
  festival: ["Qual a diferença do VIP?", "Posso sair e voltar?", "Tem hotel perto?"],
  conhecer: ["Como chegar e estacionar?", "Tem hotel perto?", "O que fazer depois do show?"],
};

export const SUGESTOES = [
  "Que horas é o Leonardo?",
  "O que fazer depois do show?",
  "Qual show você recomenda?",
  "Tem opção vegana?",
  "O que tem no open bar?",
  "Posso sair e voltar?",
  "Qual a diferença do VIP?",
  "O que tem pra fazer além dos shows?",
  "Como chegar e estacionar?",
  "Tem hotel perto?",
  "O que está incluso no ingresso?",
];

const naNo = (palco: PalcoId, maiuscula = false) => (PALCOS[palco].nome.startsWith("Tenda") ? (maiuscula ? "Na" : "na") : maiuscula ? "No" : "no");

function descreverShow(s: Show) {
  return `${s.nome} ${s.nome.includes("&") ? "tocam" : "toca"} ${naNo(s.palco)} ${PALCOS[s.palco].nome}, das ${hora(s.ini)} às ${hora(s.fim)}.`;
}

function acharShows(t: string): Show[] {
  return SHOWS.filter((s) => {
    const n = norm(s.nome).replace(/&/g, " ").replace(/\s+/g, " ").trim();
    if (t.includes(" " + n + " ")) return true;
    // "jorge e mateus", "jorge mateus", só "leonardo"; confirmados também só por um dos nomes ("jorge")
    const partes = n.split(" ").filter((p) => p.length > 3 && !["palco", "do", "da", "de"].includes(p));
    return partes.length > 0 && (partes.every((p) => t.includes(" " + p + " ")) || (!!s.confirmado && partes.some((p) => t.includes(" " + p + " "))));
  });
}

function acharPalco(t: string): PalcoId | undefined {
  if (tem(t, "rock")) return "rock";
  if (tem(t, "eletronic", "tenda") || (tem(t, "red bull", "redbull") && tem(t, "palco", "show", "toca", "programa", "quem"))) return "eletronico";
  if (tem(t, "viola")) return "viola";
  if (tem(t, "sertanej")) return "sertanejo";
  return undefined;
}

const PALAVRAS_COMIDA: [Categoria, string[]][] = [
  ["vegan", ["vegan"]],
  ["veget", ["vegetarian", "sem carne"]],
  ["peixes", ["peixe", "salmao", "pirarucu", "frutos do mar"]],
  ["burger", ["burger", "hamburg", "lanche"]],
  ["massas", ["massa", "macarrao", "nhoque", "rondelli"]],
  ["suinos", ["porco", "suin", "leitao", "pancetta", "linguica"]],
  ["acomp", ["acompanhamento", "farofa", "pao de alho", "vinagrete"]],
  ["angus", ["angus", "picanha", "tomahawk", "chorizo", "t bone", "tbone", "costela", "brisket", "carne", "corte"]],
];

const link = (id: LinkOficial["id"]) => LINKS.find((l) => l.id === id);
const LINK_POR_NOME = {
  whatsapp: () => link("whatsapp"),
  ingresse: () => link("ingresse"),
  instagram: () => link("instagram"),
  spotify: () => link("spotify"),
};

// ---------- Setores e benefícios (cartão oficial de setores, 12/11) ----------
export const CHAVE_SETOR = "mooai.setor";
export const NOME_SETOR: Record<number, string> = { 1: "MOO Extraordinário", 2: "MOO VIP", 3: "Mesas MOO" };
// [palavras, benefício, setor mínimo (2 = VIP, 3 = Mesas), tipo]
const BENEFICIOS: [string[], string, number, "est" | "ban" | "ent" | ""][] = [
  [["estacionamento", "estacionar", "estaciono", "parar o carro"], "o estacionamento VIP", 2, "est"],
  [["banheiro"], "os banheiros de luxo", 2, "ban"],
  [["entrada vip", "entrada separada", "entrada exclusiva"], "a entrada VIP", 2, "ent"],
  [["espaco exclusivo", "area vip", "area exclusiva", "espaco vip"], "o espaço exclusivo", 2, ""],
  [["bar exclusivo", "bares exclusivos", "estacao exclusiva", "estacoes exclusivas", "bar vip", "bares vip"], "os bares e estações exclusivos", 2, ""],
  [["ativacao premium", "ativacoes premium"], "as ativações premium", 2, ""],
  [["mesa privativa", "mesa reservada"], "a mesa privativa para até 10 pessoas", 3, ""],
  [["garcom", "atendimento dedicado"], "o atendimento dedicado", 3, ""],
];
// Bebidas que não estão na lista do open bar divulgada pelo festival. A cerveja é Heineken.
const FORA_DO_BAR: [string, string, boolean?][] = [
  ["vinho", "Vinho"], ["caipirinha", "Caipirinha"], ["caipiroska", "Caipiroska"], ["espumante", "Espumante"],
  ["tequila", "Tequila"], [" rum ", "Rum"], ["cachaca", "Cachaça"],
  ["brahma", "Brahma", true], ["skol", "Skol", true], ["budweiser", "Budweiser", true], ["stella", "Stella", true],
  ["corona", "Corona", true], ["amstel", "Amstel", true], ["itaipava", "Itaipava", true], ["spaten", "Spaten", true],
  ["eisenbahn", "Eisenbahn", true],
];
const MINUSCULAS = ["Refrigerante", "Suco", "Água"];
const bebidaNaFrase = (b: string) => (MINUSCULAS.includes(b) ? b.toLowerCase() : b);

const deSetor = (min: number) => (min === 3 ? "das Mesas MOO" : "do MOO VIP e das Mesas MOO");
const maiuscula = (n: string) => n.charAt(0).toUpperCase() + n.slice(1);
const verboSer = (n: string) => (/^(os|as) /.test(n) ? "são" : "é");

/** Setor que a pessoa disse ter ("sou VIP", "meu ingresso é Mesa"), ou 0. */
function setorDito(t: string): number {
  const s = t.replace(/ (estacionamento|entrada|area|espaco|bar|bares|banheiro|banheiros|fila|camarote) vip/g, " ");
  if (!tem(s, "sou", "meu", "minha", "tenho", "comprei", "ingresso", "setor", "estou")) return 0;
  const achados = ([
    [s.indexOf(" extraordinario"), 1],
    [s.indexOf(" vip"), 2],
    [Math.max(s.indexOf(" mesas moo"), s.indexOf(" mesa moo"), s.indexOf(" setor mesa"), s.indexOf(" ingresso de mesa"), s.indexOf(" comprei mesa"), s.indexOf(" comprei uma mesa"), s.indexOf(" sou mesa")), 3],
  ] as [number, number][]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
  return achados.length ? achados[0][1] : 0;
}

function sobreBeneficio(t: string): Resposta | undefined {
  const b = BENEFICIOS.find(([chaves]) => tem(t, ...chaves));
  if (!b) return undefined;
  // "Como chegar e estacionar?" é pergunta de transporte, não de setor: deixa a base local responder.
  if (b[3] === "est" && !tem(t, " vip", "setor", "extraordinario", "mesa") && tem(t, "chegar", "transporte", "uber", "taxi", "onibus", " van ", "carro", "excurs", "ir ao", "ir para")) return undefined;
  const [, nome, min, tipo] = b;
  const setor = setorDito(t) || Number(ler(CHAVE_SETOR)) || 0;
  const onde = tipo === "ban" ? " A localização dos banheiros entra no app com a planta oficial."
    : tipo === "est" || tipo === "ent" ? " O local exato entra no app com a planta oficial." : "";
  // "Onde fica o banheiro?" é para todo mundo: responde o local antes de falar dos banheiros de luxo.
  if (tipo === "ban" && !tem(t, "luxo", " vip", "setor", "mesa", "exclusiv"))
    return { texto: `O local dos banheiros entra no app com a planta oficial do festival.${setor >= 2 ? ` Seu ingresso ${NOME_SETOR[setor]} também dá acesso aos banheiros de luxo.` : " Os banheiros de luxo são do MOO VIP e das Mesas MOO."}` };
  if (!setor) {
    const extra = tipo === "est" ? " Para o MOO Extraordinário, o festival ainda não divulgou o estacionamento." : "";
    return { texto: `${maiuscula(nome)} ${verboSer(nome)} ${deSetor(min)}.${extra} Para responder pelo seu ingresso, me diga o setor dele: MOO Extraordinário, MOO VIP ou Mesas MOO.${onde}` };
  }
  if (setor >= min) return { texto: `Sim. Seu ingresso ${NOME_SETOR[setor]} inclui ${nome}.${onde}` };
  return {
    texto: `Seu ingresso ${NOME_SETOR[setor]} não inclui ${nome}, que ${verboSer(nome)} ${deSetor(min)}.${tipo === "est" ? " O festival ainda não divulgou o estacionamento para o MOO Extraordinário." : onde} Para trocar de setor, consulte o canal de vendas. Eu não confirmo disponibilidade nem preço.`,
    link: link("ingresse"),
  };
}

/** Resposta para quem perdeu um show: o que aconteceu com ele e o que toca agora. */
function showPerdido(s: Show | undefined, agora: Date): Resposta {
  const m = minutoDoFestival(agora);
  const exemplo = avisoHorario();
  const juntar = (...p: string[]) => p.filter(Boolean).join(" ");
  if (m === null) {
    const f = faltaParaFestival(agora);
    if (!f.comecou) return { texto: juntar(s ? `${s.nome} ${s.nome.includes("&") ? "tocam" : "toca"} no dia 22, ${naNo(s.palco)} ${PALCOS[s.palco].nome}, das ${hora(s.ini)} às ${hora(s.fim)}.` : "O festival ainda não começou.", "Favorite o show na Agenda para não perder.", exemplo) };
    return { texto: "O festival deste ano já terminou." };
  }
  const pl = !!s && s.nome.includes("&"); // "Jorge & Mateus" pede o verbo no plural
  const tocando = SHOWS.filter((x) => x.ini <= m && x.fim > m && x.id !== s?.id);
  const agoraTxt = tocando.length ? `Agora tem ${lista(tocando.map((x) => `${x.nome} (${PALCOS[x.palco].nome})`))}.` : "Neste momento nenhum outro palco está com show.";
  if (s && s.ini <= m && s.fim > m) return { texto: juntar(`${s.nome} ${pl ? "ainda estão tocando" : "ainda está tocando"} ${naNo(s.palco)} ${PALCOS[s.palco].nome}, até ${hora(s.fim)}. Dá tempo de pegar o final.`, exemplo) };
  if (s && s.ini > m) return { texto: juntar(`${s.nome} ${pl ? "ainda não começaram: tocam" : "ainda não começou: toca"} ${naNo(s.palco)} ${PALCOS[s.palco].nome} às ${hora(s.ini)}.`, exemplo) };
  return { texto: juntar(s ? `${s.nome} ${pl ? "já terminaram" : "já terminou"}: foi das ${hora(s.ini)} às ${hora(s.fim)}. Que pena.` : "Que pena.", agoraTxt, exemplo) };
}

/** Respostas que vêm antes de tudo: privacidade, saudação curta, emergência, setor e o que o festival não divulgou. */
function regrasPrimeiro(t: string, favs: string[], agora = new Date()): Resposta | undefined {
  const whats = link("whatsapp");
  const ingresse = link("ingresse");
  if (tem(t, "privacidade", "meus dados", "lgpd", "apagar dados", "apagar meus", "apagar a conversa", "apagar conversa"))
    return { texto: "Nesta versão de teste, seu nome, seus favoritos, seu setor e esta conversa ficam só no seu aparelho e não são enviados a ninguém. Para apagar tudo, use o botão Apagar meus dados deste aparelho, no fim da tela Meu MOO." };
  if (tem(t, " oi ", " ola ", "bom dia", "boa tarde", "boa noite", " e ai ") && t.trim().split(/\s+/).length <= 3)
    return { texto: "Oi! Eu sou o MOO Concierge. Pergunte sobre shows, comida, bebida, regras ou setores do festival." };
  if (tem(t, "medico", "ambulancia", "socorro", "emergencia", "passando mal", "machuc", "desmai"))
    return { texto: "Em emergência, peça ajuda à equipe do festival mais próxima ou ligue 192 (SAMU). O local do posto médico entra no app quando o Mr. Moo divulgar a planta oficial." };
  if (tem(t, "upgrade", "subir de setor", "trocar de setor", "mudar de setor", "virar vip"))
    return { texto: "Não consigo confirmar disponibilidade, preço nem condições de upgrade. Quem trata disso é o canal de vendas do festival.", link: ingresse };
  // "Perdi o show do Leonardo": é sobre o show, não sobre um objeto perdido.
  const showCitado = acharShows(t)[0];
  if (tem(t, "perdi", "perdeu", "perdemos", "nao vi", "nao consegui ver", "nao deu pra ver", "nao deu para ver") && (showCitado || tem(t, "show", "apresentacao")))
    return showPerdido(showCitado, agora);
  // Chuva vem antes de "agora" ("choveu, e agora?").
  if (tem(t, "chuva", "chov", "temporal", "tempestade", "raio"))
    return { texto: "O festival ainda não divulgou o que acontece em caso de chuva em 2027. Se a organização publicar um aviso, ele aparece no topo do app. Para dúvidas, fale com o WhatsApp oficial.", link: whats };
  // Quem ficou do lado de fora ou vai chegar depois (sem sair e voltar, que é a regra de reentrada).
  if (tem(t, "lado de fora", "ficou fora", "ficou de fora", "entrar depois", "entrar mais tarde", "chegar depois", "chegar mais tarde", "chegar atrasad", "vou atrasar", "atrasado") && !tem(t, "sair", "saiu", "voltar", "reentrada"))
    return { texto: "Cada pessoa entra com o próprio ingresso e um documento oficial com foto. O festival ainda não divulgou até que horas dá para entrar. Quem já saiu não pode voltar. Para confirmar o horário de entrada, fale com o WhatsApp oficial.", link: whats };
  if (tem(t, "perdi", "perdid", "achados", "esqueci", "roubad", "furtad"))
    return { texto: "Para objetos perdidos, procure a equipe do festival ou fale com o WhatsApp oficial. O ponto de achados e perdidos entra no app com a planta oficial.", link: whats };
  if (tem(t, "sobremesa", "doce", "sorvete", "brigadeiro", "chocolate", "acai"))
    return { texto: "A lista de estações do app ainda não tem sobremesas, e a lista oficial do festival ainda não saiu." };
  if (tem(t, "aviso", "avisos", "novidade", "mudou algo", "alguma mudanca", "comunicado")) {
    const av = avisosAtivos(todosOsAvisos());
    return { texto: av.length ? `Avisos do festival agora:\n${av.map((a) => `• ${a.texto}`).join("\n")}` : "Não há aviso do festival agora. Quando a organização publicar um, ele aparece no topo do app." };
  }
  if (tem(t, "fila")) {
    const comFila = ESTACOES.filter((e) => e.fila);
    if (!comFila.length) return { texto: "O app ainda não mostra filas. As filas ao vivo aparecem na aba Comida quando a organização começar a informar, no dia do festival." };
    const menores = comFila.filter((e) => e.fila === "sem");
    const citada = comFila.filter((e) => tem(t, ...norm(`${e.nome} ${e.prato}`).split(/\s+/).filter((p) => p.length >= 5)));
    const alvo = citada.length ? citada : menores;
    return { texto: alvo.length
      ? `Pelo último informe da organização: ${lista(alvo.map((e) => `${e.prato} (${e.nome}): ${NOME_FILA[e.fila!].toLowerCase()}`))}. Veja todas as filas na aba Comida.`
      : "Pelo último informe da organização, todas as estações informadas têm fila. Veja na aba Comida qual está mais tranquila." };
  }
  const beneficio = sobreBeneficio(t);
  if (beneficio) return beneficio;
  const setor = setorDito(t);
  if (setor) {
    gravar(CHAVE_SETOR, String(setor));
    if (t.trim().split(/\s+/).length <= 7) {
      const s = SETORES[setor - 1];
      return { texto: `Anotado: seu ingresso é ${NOME_SETOR[setor]}. Ele inclui ${lista(s.itens.map((i) => (/^(Rock|MOO)/.test(i) ? i : i.charAt(0).toLowerCase() + i.slice(1))))}.` };
    }
  }
  // Roteiro: depois do show ou do festival, recomendação, entre shows, antes, sexta e domingo, lugares e hotéis pelo nome
  const doRoteiro = roteiro(t, favs, acharShows);
  if (doRoteiro) return doRoteiro;
  if (tem(t, "steakhouse", "restaurante do mr", "restaurante mr", "restaurante do moo", "turis", "passeio na cidade", "passeios na cidade", "passear na cidade", "passear em sao jose", "conhecer a cidade", "conhecer sao jose", "visitar sao jose", "o que fazer em sao jose", "o que fazer na cidade", "o que visitar"))
    return { texto: "Na aba Conhecer tem o Mr. Moo Steakhouse, o restaurante do Mr. Moo, e passeios em São José dos Campos com endereço e horário: Parque da Cidade, Vicentina Aranha, Santos Dumont, Memorial Aeroespacial e outros. O festival não tem reentrada, então os passeios ficam para antes ou depois.", link: RESTAURANTE_MR_MOO.instagram };
  if (tem(t, "onde fica ", "onde e ", "onde esta", "onde tem", "localiza", "como acho", "como encontro") && !tem(t, "festival", "evento") && ondeForaDoApp(t))
    return { texto: `${SO_O_FESTIVAL} Sobre isso, não tenho informação.` };
  if (tem(t, "onde fica ", "onde e ", "onde esta", "onde tem", "localiza", "como acho", "como encontro") && !tem(t, "festival", "evento", "hotel", "hoteis", "hosped", "sao jose", "jacarei", "cidade"))
    return { texto: "O mapa do festival entra no app quando o Mr. Moo divulgar a planta oficial. Por enquanto não sei onde ficam palcos, estações e serviços." };
  return undefined;
}

/** Procura na base local a entrada com mais palavras-chave presentes (chave mais longa vale mais). */
function buscarNaBase(t: string): Resposta | undefined {
  let melhor: { pontos: number; i: number } | undefined;
  BASE.forEach((e, i) => {
    const pontos = e.chaves.filter((c) => t.includes(c.length <= 3 ? ` ${c} ` : ` ${c}`)).reduce((s, c) => s + c.length, 0);
    if (pontos > 0 && (!melhor || pontos > melhor.pontos)) melhor = { pontos, i };
  });
  if (!melhor) return undefined;
  const e = BASE[melhor.i];
  return { texto: e.resposta, link: e.link ? LINK_POR_NOME[e.link]() : undefined };
}

export function responder(pergunta: string, favs: string[], agora = new Date()): Resposta {
  const t = " " + norm(pergunta).replace(/\s+/g, " ").trim() + " ";

  // 0. Pergunta claramente fora do festival (outros assuntos, outras cidades)
  const fora = foraDoEvento(t);
  if (fora) return fora;

  // 0b. Privacidade, emergência, setor, roteiro e o que o festival ainda não divulgou
  const primeiro = regrasPrimeiro(t, favs, agora);
  if (primeiro) return primeiro;

  // 1. Preço: o festival é all inclusive e o app nunca mostra valores.
  if (tem(t, "preco", "quanto custa", "quanto e", "valor", "pagar", "pago", "cobrad", "gratis", "de graca")) {
    return {
      texto: "Dentro do festival você não paga nada: é all inclusive, com comida, open bar premium e shows incluídos no ingresso. O app não mostra valores de ingresso nem de setores. Para ver isso, consulte a Ingresse, que é o único canal oficial de venda.",
      link: link("ingresse"),
    };
  }

  // 1b. Idade (antes de tudo, porque "posso levar meu filho" não pode cair em outra resposta)
  if (tem(t, " idade", "menor", "maior de idade", "filho", "filha", "crianca", "adolescente", " 18", "anos")) {
    return { texto: REGRAS[0].titulo + ". " + REGRAS[0].texto };
  }

  // 2. Show específico
  const shows = acharShows(t);
  if (shows.length) {
    const conf = shows.filter((s) => s.confirmado);
    const naoConf = shows.length - conf.length;
    const confirmados = !conf.length ? ""
      : shows.length === 1 ? "Presença confirmada pelo festival. "
      : `${lista(conf.map((s) => s.nome))} ${conf.length > 1 || conf[0].nome.includes("&") ? "estão confirmados" : "está confirmado"} pelo festival. `;
    const cruzam = shows.length > 1
      ? (conflitos(shows.map((s) => s.id)).length ? " Esses shows se cruzam no horário." : " Esses shows não se cruzam.")
      : "";
    return { texto: `${confirmados}${shows.map(descreverShow).join(" ")}${cruzam}${agendaDeExemplo() ? " " + avisoHorario() + (naoConf ? " Os nomes não confirmados também são exemplos." : "") : ""}` };
  }

  // 3. Meus favoritos e conflitos
  if (tem(t, "meus shows", "minha agenda", "favorit", "conflit", "meu dia")) {
    const meus = SHOWS.filter((s) => favs.includes(s.id)).sort((a, b) => a.ini - b.ini);
    if (!meus.length) return { texto: "Você ainda não favoritou nenhum show. Na aba Agenda, toque no coração dos shows que quer ver e eu aviso se dois se cruzarem." };
    const c = conflitos(favs);
    const base = `Você marcou ${meus.length} show${meus.length > 1 ? "s" : ""}: ${lista(meus.map((s) => `${s.nome} às ${hora(s.ini)}`))}.`;
    return { texto: c.length ? `${base} Atenção: ${c[0][0].nome} e ${c[0][1].nome} tocam ao mesmo tempo.` : `${base} Nenhum deles se cruza.` };
  }

  // 4. O que está tocando agora / próximo
  if (tem(t, "agora", "tocando", "proximo show", "o que tem pra ver")) {
    const m = minutoDoFestival(agora);
    if (m === null) {
      const f = faltaParaFestival(agora);
      return { texto: f.comecou ? "O festival já terminou. Obrigado por ter vindo!" : `O festival ainda não começou: faltam ${f.dias} dias. No dia 22 de maio, entre 13h e 19h, eu te digo o que está tocando em cada palco.` };
    }
    const tocando = SHOWS.filter((s) => s.ini <= m && s.fim > m);
    return { texto: tocando.length ? `Agora: ${lista(tocando.map((s) => `${s.nome} (${PALCOS[s.palco].nome})`))}.` : "Neste momento nenhum palco está com show. Aproveite para comer!" };
  }

  // 5. Palco
  const palco = acharPalco(t);
  if (palco && !tem(t, "bebida", "drink")) {
    const shows = SHOWS.filter((s) => s.palco === palco).sort((a, b) => a.ini - b.ini);
    return { texto: `${naNo(palco, true)} ${PALCOS[palco].nome}: ${lista(shows.map((s) => `${s.nome} às ${hora(s.ini)}`))}. A programação ainda é provisória, exceto os nomes confirmados.` };
  }

  // 5b. Base local de perguntas e respostas (src/dados/perguntas.ts)
  const daBase = buscarNaBase(t);
  if (daBase) return daBase;

  // 6. Shows em geral / line-up
  if (!tem(t, "alem", "fazer") && tem(t, "show", "atrac", "tocar", "quem vai", "quem canta", "line up", "lineup", "artista", "cantor", "banda", "palco")) {
    const conf = SHOWS.filter((s) => s.confirmado).map((s) => s.nome);
    return { texto: `Confirmados pelo festival: ${lista(conf)}. São quatro palcos tocando ao mesmo tempo: ${lista(Object.values(PALCOS).map((p) => p.nome))}. A programação completa de 2027 ainda não foi divulgada. Veja tudo na aba Agenda.` };
  }

  // 7. Bebidas
  if (tem(t, ...FORA_DO_BAR.map(([k]) => k)) || tem(t, "bebida", "beber", "drink", "open bar", "bar ", "bares", "cerveja", "chopp", "heineken", " gin ", "beefeater", "vodka", "absolut", "whisky", "uisque", "chivas", "campari", "red bull", "refri", "suco", " agua ", "alcool")) {
    let intro = "";
    if (tem(t, "sem alcool", "zero", "0 0")) intro = "Sim, tem Heineken 0.0, além de refrigerante, suco e água. ";
    else if (tem(t, " gin ")) intro = "Sim, tem gin: Beefeater e Beefeater Pink. ";
    else if (tem(t, "whisky", "uisque")) intro = "Sim, tem whisky: Chivas. ";
    else if (tem(t, "vodka")) intro = "Sim, tem vodka: Absolut. ";
    else {
      const fora = FORA_DO_BAR.find(([k]) => tem(t, k));
      if (fora) {
        return { texto: `${fora[1]} não ${fora[2] ? "aparece" : "está"} na lista do open bar divulgada pelo festival.${fora[2] ? " A cerveja do open bar é Heineken." : ""} A lista tem ${lista(BEBIDAS.map(bebidaNaFrase))}.` };
      }
      const marca = BEBIDAS.find((b) => t.includes(" " + norm(b).trim()));
      if (marca) intro = `Sim, tem ${bebidaNaFrase(marca)}. `;
    }
    if (intro) return { texto: `${intro}Está tudo incluído no open bar premium, com mais de 200 metros de bares.` };
    return { texto: `O open bar premium está incluído e tem ${lista(BEBIDAS.map(bebidaNaFrase))}. São mais de 200 metros de bares.` };
  }

  // 8. Comida: prato específico primeiro, depois categoria
  const PRATOS = ["picanha", "tomahawk", "chorizo", "t bone", "costela", "brisket", "leitao", "pancetta", "nhoque", "rondelli", "farofa", "palmito", "cogumelo", "salmao", "pirarucu"];
  const prato = PRATOS.find((p) => t.includes(p));
  if (prato) {
    const est = ESTACOES.filter((e) => norm(e.prato).includes(prato));
    if (est.length) return { texto: `Sim: ${lista(est.map((e) => `${e.prato} na estação ${e.nome}`))}. Tudo incluído no ingresso.${comidaDeExemplo() ? " O nome da estação ainda é um exemplo até o festival divulgar a lista oficial." : ""}` };
  }
  for (const [cat, palavras] of PALAVRAS_COMIDA) {
    if (tem(t, ...palavras)) {
      const est = ESTACOES.filter((e) => e.cat.includes(cat));
      const rotulo = CATEGORIAS.find(([c]) => c === cat)![1];
      const nome = cat === "angus" ? rotulo : rotulo.toLowerCase();
      return { texto: `Sim, tem ${nome}: ${lista(est.map((e) => `${e.prato} (${e.nome})`))}.${comidaDeExemplo() ? " Os nomes das estações ainda são exemplos até o festival divulgar a lista oficial." : ""} Veja na aba Comida.` };
    }
  }
  if (tem(t, "comida", "comer", "fome", "churrasco", "cardapio", "prato", "food")) {
    return { texto: `É open food, tudo incluído: cortes Black Angus como picanha, tomahawk, chorizo e T-bone, além de peixes, burger, massas, acompanhamentos e opções vegetarianas e veganas. Veja na aba Comida.` };
  }

  // 9. Regras
  if (tem(t, "sair", "reentrada", "voltar", "entrar de novo", "entrar novamente")) {
    return { texto: "Não é permitido sair e entrar novamente. Depois que você sai, não volta mais naquele dia." };
  }
  if (tem(t, "documento", " rg ", "identidade", "cnh")) {
    return { texto: "É obrigatório apresentar documento oficial com foto na entrada." };
  }
  if (tem(t, "meia")) return { texto: REGRAS_INGRESSO[0].titulo + ". " + REGRAS_INGRESSO[0].texto };
  if (tem(t, "transfer", "convidado", "amigo", "nome no ingresso", "outra pessoa")) {
    return { texto: REGRAS_INGRESSO[2].texto + " A transferência é feita na própria Ingresse.", link: link("ingresse") };
  }
  if (tem(t, "ingresso", "comprar", "ingresse", "bilhete")) {
    return { texto: REGRAS_INGRESSO[1].texto, link: link("ingresse") };
  }

  // 10. Setores
  if (tem(t, "vip", "mesa", "setor", "extraordinario", "camarote", "diferenca")) {
    return { texto: SETORES.map((s) => `${s.nome}: ${lista(s.itens.map((i) => (/^(Rock|Moo|MOO)/.test(i) ? i : i.charAt(0).toLowerCase() + i.slice(1))))}.`).join("\n\n") };
  }

  // 11. Diversão
  if (tem(t, "balao", "roda", "tirolesa", "divers", "brinquedo", "atividade", "fazer", "ativac")) {
    return { texto: `Além dos shows e da comida, tem ${lista(DIVERSAO.map((d) => d.nome))}. Tudo incluído no ingresso.` };
  }

  // 12. Data, horário e local
  if (tem(t, "quando", "data", "dia ", "que horas", "horario", "comeca", "termina", "acaba", "abre", "fecha", "onde e", "local", "cidade", "endereco")) {
    const f = faltaParaFestival(agora);
    return { texto: `O festival é num único dia: sábado, 22 de maio de 2027, das 13h às 19h, em ${FESTIVAL.cidade.replace(" · ", ", ")}.${f.comecou ? "" : ` Faltam ${f.dias} dias.`}` };
  }

  // 13. Mapa e estrutura
  if (tem(t, "banheiro", "estaciona", "mapa", "onde fica", "posto medico", "ambulancia")) {
    return { texto: "O mapa do festival entra no app quando o Mr. Moo divulgar a planta oficial." };
  }

  // 14. Contato e redes
  if (tem(t, "whats", "contato", "falar com", "atendimento", "telefone", "duvida")) {
    return { texto: "Para falar com a organização, use o WhatsApp oficial do festival.", link: link("whatsapp") };
  }
  if (tem(t, "instagram", "insta", "rede social")) return { texto: "O Instagram oficial é @mrmoofestival.", link: link("instagram") };
  if (tem(t, "spotify", "playlist", "musica")) return { texto: "Tem a playlist oficial no Spotify para entrar no clima.", link: link("spotify") };

  // 15. Reconhecimento e parceiros
  if (tem(t, "guinness", "recorde", "maior churrasco")) return { texto: PARCEIROS[0].texto };
  if (tem(t, "stock car", "vicar", "parceir", "patrocin")) return { texto: PARCEIROS.map((p) => p.texto).join(" ") };

  // 16. Saudação
  if (tem(t, " oi ", " ola ", "bom dia", "boa tarde", "boa noite", " e ai ")) {
    return { texto: "Oi! Eu sou o MOO Concierge. Pergunte sobre shows, comida, bebida, regras ou setores do festival." };
  }

  return { texto: `Não encontrei isso nas informações do festival. ${SO_O_FESTIVAL} Se for uma dúvida sobre o festival, o WhatsApp oficial responde.`, link: link("whatsapp"), naoSei: true };
}
