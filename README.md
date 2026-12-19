# MOO.AI

O app do participante do **Mr. Moo Festival 2027** (22 de maio de 2027, São José dos Campos).

## O que já existe
- **Boas-vindas**: contagem regressiva, o que o app faz em três linhas, o nome e as regras do festival. A entrada como participante de teste (Bruno Moo) aparece só com `?teste` no fim do endereço.
- **Meu MOO**: primeiro show favorito, aviso de conflito de horário e a lista dos seus shows.
- **Agenda**: os quatro palcos, com filtro por palco e botão de favoritar. Leonardo e Jorge & Mateus marcados como confirmados.
- **Comida e bebida**: estações por categoria (Black Angus, peixes, burger, massas, vegetariano, vegano) e o open bar premium.
- **Festival**: diversão, setores (Extraordinário, VIP, Mesas), regras e ingressos, links oficiais (WhatsApp, Instagram, Spotify, Ingresse) e parceiros.

- **MOO Concierge**: botão "Pergunte" em todas as telas; responde sobre shows, comida, bebida, regras, ingressos e setores usando só o que o festival já divulgou e os dados do app (parte deles ainda de exemplo). As sugestões mudam conforme a tela aberta.

## Próximas telas (Fase 1)
Mapa, Concierge com IA de verdade (precisa de servidor), filas ao vivo, Onboarding de preferências e entrada pelo ingresso (depende da Ingresse).

## Para ver no computador
```
npm install
npm run dev
```
Abra o endereço que aparecer (normalmente http://localhost:5173).

## Para publicar um link
```
npm run build
```
Arraste a pasta `dist` para https://app.netlify.com/drop.
