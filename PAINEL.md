# Painel de operação

Página separada do app (`painel.html`, no site em `/Moo-AI/painel.html`) onde a organização muda,
sem gerar versão nova do app:

- **Avisos ao público:** aparecem no topo de todas as telas. Comum, importante ou urgente (o urgente não dá para fechar). Podem sair do ar sozinhos num horário.
- **Filas:** sem fila, média, longa ou fechada, por estação. O app mostra na aba Comida e o concierge usa na resposta sobre fila.
- **Agenda de shows:** nome, palco, início e fim, confirmado ou não, e se a grade ainda é de exemplo.
- **Estações de comida:** nome, prato, chef e categorias.
- **Palcos e contato:** nomes dos quatro palcos e os links oficiais (só `https://`).

Regras, setores, hotéis e bebidas continuam no código (`src/dados/festival.ts`).

## Como funciona

1. O painel lê e grava `dados/festival.json` no ramo `gh-pages` (o que o site serve) e a mesma cópia em `src/dados/vivos.json` no ramo `main`, para a próxima versão do app já sair com os dados novos.
2. O app de cada pessoa baixa `dados/festival.json` ao abrir, a cada 2 minutos com o app aberto e ao voltar para o app. Só troca se o arquivo for válido e mais novo; guarda a última cópia boa no aparelho (`mooai.dados-festival`) para funcionar com sinal ruim.
3. Esse download não leva nenhum dado do participante. Não há servidor, conta nova nem custo.

## Quem entra

Só quem tem uma chave de acesso do GitHub (fine-grained token) com **Contents: Read and write** apenas no repositório Moo-AI.
A chave fica só na memória da aba e some ao fechar ou recarregar. O painel não entra no app instalado (fora do service worker) e pede aos buscadores para não indexar.

Para criar a chave: GitHub, Settings, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token.
Repository access: Only select repositories, Moo-AI. Permissions: Contents, Read and write. Validade curta.

## Limites a saber

- Depois de publicar, o GitHub Pages leva um tempo para atualizar o site (normalmente poucos minutos), e o app busca a cada 2 minutos.
- A documentação do GitHub Pages fala em limite brando de 10 atualizações do site por hora (docs.github.com, "GitHub Pages limits"). Cada publicação do painel conta uma. Para filas mudando o tempo todo no dia do festival, ligue o serviço de dados (ver `SERVICO-DE-DADOS.md`): o painel passa a pedir e-mail e senha de operador e o app confere a cada minuto.
- Duas pessoas publicando ao mesmo tempo: a segunda recebe aviso para recarregar, nada se perde em silêncio.

## Testar sem publicar

Na própria página do painel, toque em **Treinar no modo ensaio**. Ele não pede login, não grava em lugar nenhum e mostra um roteiro de treino com três exercícios. No fim, a aba Publicar mostra o arquivo que seria publicado. O plano de treino da equipe está em `TREINO-PAINEL.md`.
