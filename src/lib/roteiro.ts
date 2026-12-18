// MOO Concierge: perguntas de roteiro ("o que fazer depois do show", "qual show você recomenda",
// "dá tempo de comer entre os shows", "o que fazer antes ou depois do festival") e perguntas fora
// do contexto do festival.
//
// Tudo sai dos dados do app: agenda (festival.ts), Conhecer (conhecer.ts) e Onde ficar (festival.ts).
// Nada é inventado: o que o app não tem, a resposta diz que não tem. As recomendações se apoiam só
// em fatos do app (por exemplo, show confirmado pelo festival, horário que não se cruza).

import { LUGARES, RESTAURANTE_MR_MOO, linkMapa, type Lugar } from "../dados/conhecer";
import { BEBIDAS, DIVERSAO, ESTACOES, HOTEIS, PALCOS, SHOWS, type PalcoId, type Show } from "../dados/festival";
import { conflitos } from "./favoritos";
import { hora } from "./tempo";
import { agendaDeExemplo, avisoHorario } from "./dadosVivos";
import { lista, norm, tem } from "./texto";

type Resposta = { texto: string; link?: { nome: string; url: string } };

const FIM_FESTIVAL = 19 * 60;
const naNo = (palco: PalcoId) => (PALCOS[palco].nome.startsWith("Tenda") ? "na" : "no");
const ondeToca = (s: Show) => `${naNo(s.palco)} ${PALCOS[s.palco].nome}`;
const confirmado = (s: Show) => (s.confirmado ? ", confirmado pelo festival" : "");
const duracao = (min: number) => (min < 60 ? `${min} minutos` : min % 60 ? `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}` : `${min / 60} hora${min >= 120 ? "s" : ""}`);
const porHorario = (a: Show, b: Show) => a.ini - b.ini || Number(!!b.confirmado) - Number(!!a.confirmado);

/** O que o app diz sobre perguntas fora do festival. */
export const SO_O_FESTIVAL =
  "Eu só tenho informações do Mr. Moo Festival 2027 e do que está neste app: shows e horários, comida e bebida, regras, ingressos e setores, diversão, onde ficar e o que conhecer em São José dos Campos.";

// ---------- Fora do contexto do festival ----------

const FORA_SINAIS = [
  "capital d", "presidente", "eleic", "politic", "governo", "futebol", "jogo d", "campeonato", "brasileirao",
  "copa do mundo", "receita", "piada", "dolar", "bitcoin", "cotacao", "bolsa de valores", "noticia",
  "rock in rio", "lollapalooza", "outro festival", "outros festivais", "horoscopo", "traduz", "traducao",
  "que horas sao", "que dia e hoje", "escreva", "redacao", "poema", "quem descobriu", "quem inventou",
];
const OUTRAS_CIDADES = ["sao paulo", "rio de janeiro", "campinas", "taubate", "campos do jordao", "ubatuba", "belo horizonte", "curitiba", "santos "];

/** Pergunta claramente fora do festival: responde que só tem informações do evento. */
export function foraDoEvento(t: string): Resposta | undefined {
  if (tem(t, "previsao do tempo", "previsao para", "previsao pra", "vai chover", "temperatura"))
    return { texto: `Não tenho previsão do tempo. ${SO_O_FESTIVAL} Sobre chuva no dia do festival, a organização ainda não divulgou o que acontece.` };
  if (tem(t, ...FORA_SINAIS)) return { texto: `${SO_O_FESTIVAL} Sobre isso, não tenho informação.` };
  if (tem(t, ...OUTRAS_CIDADES) && tem(t, "restaurante", "hotel", "hoteis", " bar ", "bares", "balada", "passeio", "o que fazer", "onde comer", "onde ficar", "onde dormir"))
    return { texto: `${SO_O_FESTIVAL} No app só há lugares de São José dos Campos e de Jacareí, então não tenho indicações para outras cidades.` };
  return undefined;
}

/** "Onde fica X?" quando X não aparece em nenhum dado do festival nem do app.
 *  Montado na hora, porque shows e estações podem mudar pelo painel. */
const palavrasDoApp = () => new Set(
  [
    ...SHOWS.map((s) => s.nome), ...Object.values(PALCOS).map((p) => p.nome), ...ESTACOES.flatMap((e) => [e.nome, e.prato]),
    ...BEBIDAS, ...DIVERSAO.map((d) => d.nome), ...LUGARES.map((l) => l.nome), ...HOTEIS.map((h) => h.nome),
    RESTAURANTE_MR_MOO.nome,
    "festival evento show palco tenda comida comer bebida bebidas bar bares estacao estacoes banheiro banheiros entrada portao",
    "estacionamento estacionar posto medico achados perdidos caixa mesa mesas setor setores area espaco ativacao ativacoes",
    "hotel hoteis restaurante parque museu igreja mercado cidade sao jose campos jacarei ingresso ingresse open food",
    "vegano vegetariano carne churrasco mr moo",
  ].flatMap((s) => norm(s).split(/\s+/)).filter((p) => p.length >= 3).map((p) => p.slice(0, 5)),
);
const IGNORAR = new Set(["onde", "fica", "ficam", "esta", "estao", "como", "acho", "encontro", "localiza", "tem", "que", "qual", "para", "pra", "uma", "dos", "das", "ele", "ela"]);
export function ondeForaDoApp(t: string): boolean {
  const palavras = t.trim().split(/\s+/).filter((p) => p.length >= 3 && !IGNORAR.has(p));
  const conhecidas = palavrasDoApp();
  return palavras.length > 0 && !palavras.some((p) => conhecidas.has(p.slice(0, 5)));
}

// ---------- Horários dos lugares da aba Conhecer ----------

type Dia = "sex" | "sab" | "dom";
/** Abre e fecha (em horas) de um lugar no dia, lendo o texto de horário da Prefeitura. */
function horarioNoDia(h: string, dia: Dia): [number, number] | undefined {
  const todo = h.match(/Todos os dias, (\d+)h às (\d+)h/);
  if (todo) return [Number(todo[1]), Number(todo[2])];
  const re = dia === "sab" ? /Sáb\.?(?: e dom\.?)?, (\d+)h às (\d+)h/
    : dia === "dom" ? /(?:Sáb\. e dom|Dom)\.?, (\d+)h às (\d+)h/
    : /a sex\.?, (\d+)h às (\d+)h/;
  const m = h.match(re);
  return m ? [Number(m[1]), Number(m[2])] : undefined;
}
const lugaresNoDia = (dia: Dia, filtro: (abre: number, fecha: number) => boolean) =>
  LUGARES.map((l) => ({ l, h: horarioNoDia(l.horario, dia) }))
    .filter((x): x is { l: Lugar; h: [number, number] } => !!x.h && filtro(x.h[0], x.h[1]));
const nomeCurto = (l: Lugar) => l.nome.replace(/ \(.*\)$/, "").replace(" Roberto Burle Marx", "");

// ---------- Respostas ----------

const STEAKHOUSE = `${RESTAURANTE_MR_MOO.nome}, o restaurante do Mr. Moo: endereço na aba Conhecer, a confirmar no Instagram. O horário de funcionamento não está no app.`;

function depoisDoFestival(intro = "Depois que o festival termina, às 19h, o app tem estas opções em São José dos Campos:"): Resposta {
  const abertos = lugaresNoDia("sab", (_, fecha) => fecha > 19).map(({ l, h }) => `${nomeCurto(l)}, aberto até ${h[1]}h`);
  const itens = [
    `• ${STEAKHOUSE}`,
    abertos.length ? `• ${lista(abertos)}, segundo a Prefeitura.` : "",
    "• Para dormir: hotéis em São José dos Campos e em Jacareí na aba Festival, em Onde ficar.",
  ].filter(Boolean);
  return {
    texto: `${intro}\n${itens.join("\n")}\n\nO endereço do festival ainda não foi divulgado, então ainda não sei o que fica mais perto. Lembre: não dá para sair e voltar ao festival, e quem bebe não dirige.`,
    link: RESTAURANTE_MR_MOO.instagram,
  };
}

function depoisDoShow(s: Show): Resposta {
  if (s.fim >= FIM_FESTIVAL)
    return depoisDoFestival(`${s.nome} ${s.nome.includes("&") ? "tocam" : "toca"} até as 19h, quando o festival termina. Depois disso, o app tem estas opções em São José dos Campos:`);
  const comecam = SHOWS.filter((x) => x.id !== s.id && x.ini >= s.fim && x.ini <= s.fim + 45).sort(porHorario);
  const tocando = SHOWS.filter((x) => x.ini < s.fim && x.fim > s.fim).sort(porHorario);
  const proximos = comecam.length ? comecam : tocando;
  const titulo = comecam.length ? "Logo depois começam:" : "Nenhum show começa logo depois, mas continuam tocando:";
  const sugestao = proximos.find((x) => x.confirmado);
  const jaTocando = !sugestao && tocando.find((x) => x.confirmado && x.id !== s.id);
  const quando = (x: Show) => (comecam.length ? `às ${hora(x.ini)}` : `até ${hora(x.fim)}`);
  const dica = sugestao ? `Minha sugestão é ${sugestao.nome}, porque é um dos shows confirmados pelo festival. `
    : jaTocando ? `${jaTocando.nome} já ${jaTocando.nome.includes("&") ? "estão" : "está"} tocando ${ondeToca(jaTocando)} até as ${hora(jaTocando.fim)}, um dos shows confirmados pelo festival. ` : "";
  return {
    texto: `${s.nome} termina às ${hora(s.fim)} ${ondeToca(s)}. ${titulo}\n${proximos.map((x) => `• ${x.nome}, ${quando(x)} ${ondeToca(x)}${confirmado(x)}`).join("\n")}\n\n${dica}Entre um show e outro, comida, bar, balão, roda-gigante e tirolesa estão liberados, tudo incluído.${agendaDeExemplo() ? " " + avisoHorario() : ""}`,
  };
}

/** Dois shows confirmados em sequência, para dar um exemplo concreto. */
function exemploConfirmados(): string {
  const c = SHOWS.filter((s) => s.confirmado).sort(porHorario);
  if (c.length < 2) return "";
  const [a, b] = c;
  const mesmo = a.palco === b.palco ? " no mesmo palco" : ` ${ondeToca(b)}`;
  return `Por exemplo: ${a.nome} termina às ${hora(a.fim)} e ${b.nome} ${b.nome.includes("&") ? "começam" : "começa"} às ${hora(b.ini)}${mesmo}, os dois confirmados pelo festival.`;
}

function recomendar(favs: string[]): Resposta {
  const c = SHOWS.filter((s) => s.confirmado).sort(porHorario);
  const emSequencia = c.length >= 2 && !conflitos(c.map((s) => s.id)).length;
  const mesmoPalco = c.length >= 2 && c.every((s) => s.palco === c[0].palco);
  const destaques = c.map((s) => `${s.nome}, às ${hora(s.ini)}`);
  let texto = `Os destaques confirmados pelo festival são ${lista(destaques)}${mesmoPalco ? `, ${c.length === 2 ? "os dois" : "todos"} ${ondeToca(c[0])}` : ""}.${emSequencia ? " Dá para ver um depois do outro." : ""}`;
  texto += `\n\nAntes disso, escolha pelo estilo de que você gosta: ${lista(Object.values(PALCOS).map((p) => p.curto.toLowerCase()))}. Me diga o estilo que eu mostro o que toca.`;
  const meus = SHOWS.filter((s) => favs.includes(s.id)).sort(porHorario);
  if (meus.length) {
    const cruz = conflitos(favs);
    texto += `\n\nNo seu dia você marcou ${lista(meus.map((s) => `${s.nome} às ${hora(s.ini)}`))}.${cruz.length ? ` Atenção: ${cruz[0][0].nome} e ${cruz[0][1].nome} tocam ao mesmo tempo.` : " Nenhum deles se cruza."}`;
  } else texto += "\n\nNa aba Agenda, toque no coração dos shows que quer ver e eu aviso se dois se cruzarem.";
  return { texto: `${texto}${agendaDeExemplo() ? " " + avisoHorario() + " Os nomes não confirmados também são exemplos." : ""}` };
}

function entreShows(favs: string[]): Resposta {
  const meus = SHOWS.filter((s) => favs.includes(s.id)).sort(porHorario);
  const base = meus.length >= 2 ? meus : SHOWS.filter((s) => s.confirmado).sort(porHorario);
  const pausas: string[] = [];
  let ultimo = base[0];
  for (const b of base.slice(1)) {
    if (b.ini > ultimo.fim) pausas.push(`entre ${ultimo.nome} (até ${hora(ultimo.fim)}) e ${b.nome} (${hora(b.ini)}) são ${duracao(b.ini - ultimo.fim)}`);
    if (b.fim > ultimo.fim) ultimo = b;
  }
  const deQuem = meus.length >= 2 ? "No seu dia" : "Nos shows confirmados";
  const cruz = meus.length >= 2 ? conflitos(favs) : [];
  const detalhe = pausas.length ? ` ${deQuem}, ${lista(pausas)}.` : base.length >= 2 ? ` ${deQuem}, os shows emendam um no outro, sem intervalo.` : "";
  const aviso = cruz.length ? ` Atenção: ${cruz[0][0].nome} e ${cruz[0][1].nome} tocam ao mesmo tempo.` : "";
  return {
    texto: `Sim. Comida e bebida ficam liberadas o tempo todo, das 13h às 19h, então dá para comer entre os shows.${detalhe}${aviso}${agendaDeExemplo() ? " " + avisoHorario() : ""}`,
  };
}

function primeiroOuUltimo(ultimo: boolean): Resposta {
  const alvo = ultimo ? Math.max(...SHOWS.map((s) => s.fim)) : Math.min(...SHOWS.map((s) => s.ini));
  const shows = SHOWS.filter((s) => (ultimo ? s.fim === alvo : s.ini === alvo)).sort(porHorario);
  const itens = shows.map((s) => `${s.nome} ${ondeToca(s)}${confirmado(s)}`);
  const inicio = ultimo ? `O festival termina às ${hora(alvo)}` : `O festival começa às ${hora(alvo)}`;
  const qtd = shows.length === 1 ? "com" : `com ${shows.length === 2 ? "dois" : shows.length === 3 ? "três" : shows.length} shows ao mesmo tempo:`;
  return { texto: `${inicio} ${qtd} ${lista(itens)}.${agendaDeExemplo() ? " " + avisoHorario() + " Os nomes não confirmados também são exemplos." : ""}` };
}

function antesDoFestival(): Resposta {
  const abertos = lugaresNoDia("sab", (abre) => abre < 12).map(({ l, h }) => `${nomeCurto(l)} (${h[0]}h às ${h[1]}h)`);
  return {
    texto: `O festival começa às 13h do sábado e não tem reentrada, então os passeios ficam para antes de entrar. Abertos no sábado de manhã, segundo a Prefeitura: ${lista(abertos)}. Detalhes e endereços na aba Conhecer. O horário de abertura dos portões ainda não foi divulgado.`,
  };
}

function outroDia(dia: "sex" | "dom"): Resposta {
  const abertos = lugaresNoDia(dia, () => true).map(({ l, h }) => `${nomeCurto(l)} (${h[0]}h às ${h[1]}h)`);
  const quando = dia === "dom" ? "No domingo, 23 de maio, dia seguinte ao festival" : "Na sexta, 21 de maio, véspera do festival";
  return {
    texto: `${quando}, estão abertos segundo a Prefeitura: ${lista(abertos)}. Tem também o ${STEAKHOUSE} Detalhes e endereços na aba Conhecer. Horários mudam em feriados: confira antes de ir.`,
  };
}

/** Lugar da aba Conhecer citado pelo nome. */
const CHAVES_LUGAR: [string[], string][] = [
  [["parque da cidade", "burle marx", "tecelagem"], "Parque da Cidade Roberto Burle Marx"],
  [["folclore"], "Museu do Folclore"],
  [["vicentina"], "Parque Vicentina Aranha"],
  [["santos dumont"], "Parque Santos Dumont"],
  [["aeroespacial", " mab "], "Memorial Aeroespacial Brasileiro (MAB)"],
  [["alberto simoes"], "Parque Alberto Simões"],
  [["matriz"], "Igreja Matriz"],
  [["sao benedito"], "Igreja São Benedito"],
  [["mercado municipal", "mercadao"], "Mercado Municipal"],
];
function lugarCitado(t: string): Resposta | undefined {
  const achado = CHAVES_LUGAR.find(([chaves]) => tem(t, ...chaves));
  const l = achado && LUGARES.find((x) => x.nome === achado[1]);
  if (!l) return undefined;
  return {
    texto: `${l.nome}: ${l.endereco}. Horário: ${l.horario}. ${l.texto} Fonte: site da Prefeitura de São José dos Campos. Confira antes de ir.`,
    link: { nome: "Ver no mapa", url: linkMapa(l.nome, l.endereco) },
  };
}

/** Hotel da lista Onde ficar citado pelo nome. */
function hotelCitado(t: string): Resposta | undefined {
  const achados = HOTEIS.filter((h) => {
    const n = norm(h.nome);
    if (tem(t, "golden tulip")) return n.includes("golden tulip");
    if (tem(t, "novotel")) return n.includes("novotel");
    if (tem(t, "mercure")) return n.includes("mercure");
    if (tem(t, "ibis")) return n.includes("ibis") && (!tem(t, "colinas", "dutra", "jacarei") || ["colinas", "dutra", "jacarei"].some((k) => tem(t, k) && n.includes(k)));
    return false;
  });
  if (!achados.length) return undefined;
  const linhas = achados.map((h) => `• ${h.nome}: ${h.endereco}, ${h.cidade}.`).join("\n");
  return {
    texto: `${linhas}\n\n${achados.length === 1 ? "Ele não é" : "Nenhum deles é"} parceiro confirmado do festival. Site e mapa de cada um na aba Festival, em Onde ficar. Confirme no site do hotel antes de reservar.`,
    link: achados.length === 1 ? { nome: "Site do hotel", url: achados[0].site } : undefined,
  };
}

// ---------- Ponto de entrada ----------

/** Perguntas de roteiro, lugares e hotéis pelo nome. Retorna undefined se não for o caso. */
export function roteiro(t: string, favs: string[], acharShows: (t: string) => Show[]): Resposta | undefined {
  const depois = tem(t, "depois", "apos", "pos show", "pos festival", "quando acabar", "quando terminar", "quando sair", "na saida", "saindo do festival", "ao sair", "fim do festival", "final do festival");
  const noite = tem(t, "a noite", "de noite", "night", "balada", "barzinho", "esticar", "after");
  const festival = tem(t, "festival", "evento", "moo", "19h", "19 h");

  const lugar = lugarCitado(t) ?? hotelCitado(t);
  if (lugar) return lugar;

  // Depois de um show ou do festival
  // "posso sair e voltar depois?" e "como volto pra casa depois?" ficam com as regras e o transporte
  const transporte = tem(t, "voltar", "volto", "reentr", "entrar de novo", "ir embora", "transporte", "uber", "taxi", "onibus", "estacion", "carona");
  if ((depois || noite) && !(transporte && !acharShows(t).length && !tem(t, "o que fazer", "onde ir", "recomend"))) {
    const shows = acharShows(t);
    if (shows.length) return depoisDoShow(shows.sort((a, b) => b.fim - a.fim)[0]);
    if (tem(t, "bar ", "bares", "balada", "barzinho", "night", "beber"))
      return depoisDoFestival("O open bar do festival vai até as 19h. O app não tem bares nem baladas da cidade. Depois do festival, o que o app tem em São José dos Campos:");
    if (tem(t, "jantar", "restaurante", "comer"))
      return depoisDoFestival("Dentro do festival a comida é toda incluída, até as 19h. Depois, o app tem estas opções em São José dos Campos:");
    if (tem(t, "show", "apresentac", "palco") && !festival) {
      const r = depoisDoFestival("Se for depois que o festival termina, às 19h:");
      return { ...r, texto: `Depende do show: me diga qual e eu digo o que começa logo depois. ${exemploConfirmados()} Entre os shows, comida, bar, balão, roda-gigante e tirolesa estão liberados, tudo incluído.\n\n${r.texto}` };
    }
    const atividade = tem(t, "o que fazer", "fazer o que", "para onde", "pra onde", "onde ir", "ir para", "ir pra", "recomend", "sugest", "indica", "passeio", "programa", "conhecer", "visitar", "aproveitar");
    if ((noite || atividade) && !transporte) return depoisDoFestival();
  }

  // Antes do festival, sexta e domingo
  if (tem(t, "antes do festival", "antes do evento", "antes de entrar", "de manha", "pela manha", "chegar cedo e", "manha do festival", "manha de sabado")) return antesDoFestival();
  if (tem(t, "domingo", "dia seguinte", "dia 23")) return outroDia("dom");
  if (tem(t, "sexta", "vespera", "dia anterior", "dia 21")) return outroDia("sex");

  // Perto do festival
  if (tem(t, "perto", "proximo", "proxima", "arredores", "redondeza", "vizinhanca") && tem(t, "festival", "evento", "local do", "lugar do"))
    return { texto: "O endereço do festival de 2027 ainda não foi divulgado, então ainda não sei o que fica perto. O que o app já tem: hotéis em São José dos Campos e em Jacareí (aba Festival, em Onde ficar), passeios na cidade e o Mr. Moo Steakhouse (aba Conhecer)." };

  // Restaurante fora do festival
  if (tem(t, "jantar", "almocar", "restaurante", "comer fora", "onde comer") && !tem(t, "steakhouse", "mr moo", "do moo"))
    return { texto: `Dentro do festival a comida é toda incluída, das 13h às 19h. Fora dele, o restaurante que o app tem é o ${STEAKHOUSE} Não tenho outros restaurantes da cidade.`, link: RESTAURANTE_MR_MOO.instagram };

  // Entre os shows
  if (tem(t, "entre os shows", "entre um show", "entre shows", "intervalo", "da tempo", "pausa"))
    return entreShows(favs);

  // Primeiro e último show
  if (tem(t, "ultimo show", "ultima atracao", "ultimos shows", "fecha o festival", "encerra", "quem fecha", "show de encerramento")) return primeiroOuUltimo(true);
  if (tem(t, "primeiro show", "primeira atracao", "primeiros shows", "abre o festival", "quem abre", "show de abertura")) return primeiroOuUltimo(false);

  // Recomendação de shows e de como montar o dia
  const pedeSugestao = tem(t, "recomend", "sugest", "sugere", "indica", "imperdi", "nao posso perder", "nao perder", "melhor show", "melhores shows", "o que ver", "qual show", "quais shows", "roteiro", "monta", "montar meu dia", "me ajuda a escolher", "vale a pena ver");
  const temaDeShow = !tem(t, "vip", "setor", "mesa", "extraordinario", "comida", "comer", "prato", "bebida", "drink", "hotel", "passeio", "rock", "eletronic", "viola", "sertanej", "tenda");
  if (pedeSugestao && temaDeShow && !acharShows(t).length) return recomendar(favs);

  return undefined;
}

