# MOO.AI — instruções para o Claude Code

App do participante do Mr. Moo Festival 2027. O dono do projeto (Homero) não é programador:
responda sempre em português simples, sem jargão, e explique o que mudou em termos do que a
pessoa vê na tela.

## Regras do festival (nunca violar)
- Um único dia: 22 de maio de 2027, das 13h às 19h, em São José dos Campos (SP).
- All inclusive: **nunca mostrar preço** em nenhuma tela.
- Proibida a entrada de menores de 18 anos.
- Não é permitido sair e entrar novamente.
- Participante de teste: **Bruno Moo**. Nunca usar nomes de pessoas reais como dado de teste. A entrada de teste só aparece com `npm run dev` ou com `?teste` no fim do endereço.
- Line-up: só Jorge & Mateus e Leonardo são confirmados (site oficial). Os horários deles,
  as demais atrações e os nomes dos palcos são fictícios/provisórios. Não inventar nomes de
  artistas reais.
- Fonte oficial dos dados: mrmoofestival.com. Ingresso só pela Ingresse; nunca mostrar preço
  de setor (Extraordinário, VIP, Mesas).
- "Amag.AI" não existe e nunca deve aparecer.

## Como o projeto é feito
- PWA (abre por link e vira ícone no celular), não app de loja.
- Sem WhatsApp Business por enquanto (decisão de 17/12/2026): avisos e Concierge ficam dentro
  do app. O botão do WhatsApp oficial do festival é só um atalho de contato.
- No iPhone, notificações só funcionam com o app na Tela de Início: o aviso de instalação
  fica em `src/componentes/Instalar.tsx`.
- React + TypeScript + Vite. `npm run dev` para ver, `npm run build` para gerar a pasta `dist/`.
- Dados do festival ficam em `src/dados/festival.ts`. Palcos, shows, estações (com fila), links de contato e avisos ficam em `src/dados/vivos.json`, que a organização muda pelo painel de operação (`painel.html`, ver `PAINEL.md`). O site publica esse arquivo como `dados/festival.json` e o app o busca ao abrir e a cada 2 minutos. Ao editar `vivos.json` à mão, atualize `atualizadoEm`.
- O painel nunca fica aberto ao público: só entra quem tem a chave do GitHub com permissão de gravar no repositório. O modo ensaio (sem publicar) só existe no computador de quem desenvolve.
- Serviço de dados opcional (Supabase, `SERVICO-DE-DADOS.md`): liga quando `.env.production` tem `VITE_SUPABASE_URL` e `VITE_SUPABASE_CHAVE_PUBLICA`. Nunca colocar a chave secreta no app nem guardar dado de participante no serviço.
- Telas em `src/telas/`: BoasVindas, MeuMoo, Agenda, Comida, Festival. Visual em `src/styles.css`, alinhado ao site oficial: marrom #351E19, creme #FCDFC0, caramelo #BB7130, vermelho #AC1B1B nos botões, títulos em Bebas Neue (no lugar da Mounth, fonte exclusiva do site) e texto em Space Grotesk. Logo oficial em `public/logo-mrmoo.png`. Fotos em `public/fotos/`, tiradas do site oficial (com crédito): pedir autorização e originais ao Mr. Moo antes da versão final; nunca usar banco de imagens como se fosse do festival.
- Ainda sem servidor: nome (pedido no primeiro acesso, `src/lib/participante.ts`), favoritos, setor e conversa ficam guardados no próprio celular, com chaves `mooai.*`. Atualizações do app não apagam esses dados: nunca renomear essas chaves sem migrar o valor antigo.
- MOO Concierge (botão "Pergunte" em todas as telas): `src/componentes/Concierge.tsx` (tela) e
  `src/lib/concierge.ts` (respostas) e `src/dados/perguntas.ts` (base de perguntas e respostas, fácil de ampliar). Versão 1 sem IA externa: responde só com os dados de
  `festival.ts`, nunca inventa preço nem informação. Para ligar uma IA de verdade depois, troque
  a função `responder` por uma chamada a um servidor (a chave da IA nunca fica no app).

## Jeito de trabalhar
- Uma tela ou mudança por vez. Rode `npm run build` antes de dizer que terminou.
- Não reescrever o que já funciona sem pedir.
