# Serviço de dados para filas ao vivo (Supabase)

Opcional. Sem ele, o painel publica pelo GitHub (ver `PAINEL.md`), e o site aceita cerca de 10 atualizações por hora.
Com ele, o painel grava num banco de dados e o app de cada pessoa confere a cada minuto, sem limite de publicações.
O código já está pronto: o app só usa o serviço quando o endereço e a chave pública estiverem configurados.

## O que fica no serviço

- Uma linha com os dados que o painel muda (avisos, filas, agenda, estações, palcos, links) e o histórico de cada publicação.
- Os e-mails de quem opera o painel (equipe da organização).
- **Nenhum dado de participante.** Nome, favoritos, setor e conversa continuam só no celular.
- Como em qualquer acesso à internet, o serviço recebe o endereço de rede do aparelho quando o app consulta os dados. O aviso de privacidade do app já diz isso quando o serviço está ligado.

## Passos (feitos pela organização, com a conta dela)

1. Criar uma conta em supabase.com e um projeto novo. Região: **South America (São Paulo)**. Guarde a senha do banco num gerenciador de senhas.
2. No projeto, abrir **SQL Editor**, colar todo o arquivo `supabase/esquema.sql` e rodar.
3. Em **Authentication**, desligar o cadastro aberto de novos usuários e criar, em **Users**, um login (e-mail e senha) para cada operador do painel.
4. No **SQL Editor**, incluir cada operador na lista (e-mail em minúsculas):
   `insert into public.operadores (email) values ('operador@exemplo.com');`
5. Em **Project Settings > API Keys**, copiar o endereço do projeto (`https://xxxx.supabase.co`) e a **chave publicável** (`sb_publishable_...`). Nunca usar a chave secreta (`sb_secret_...`) no app.
6. Criar o arquivo `.env.production` na raiz do projeto, a partir de `.env.production.exemplo`, com esses dois valores. A chave publicável foi feita para ficar no app; o que ela alcança é limitado pelas regras do `esquema.sql` (só ler os dados do festival).
7. Gerar o app de novo e publicar. No painel, entrar com e-mail e senha de operador e fazer a primeira publicação (ela copia os dados atuais para o serviço).

## Custos e limites (página de preços do Supabase, consultada em dezembro de 2026; confira antes de decidir)

- **Plano gratuito:** US$ 0, até 2 projetos, 5 GB de tráfego por mês, 500 MB de banco. Projeto gratuito é pausado depois de cerca de uma semana com pouca atividade; os dados ficam guardados e ele pode ser reativado.
- **Plano Pro:** a partir de US$ 25 por mês, 250 GB de tráfego, nunca pausa por inatividade.
- **Conta aproximada de tráfego:** cada celular com o app aberto faz uma consulta pequena por minuto (perto de 1 KB) e baixa os dados (perto de 8 KB) só quando algo muda. Isso dá algo como 0,1 MB por hora por celular aberto, então os 5 GB gratuitos cobrem dezenas de milhares de horas de app aberto. Número aproximado: vale acompanhar o uso no painel do Supabase no dia.
- Sugestão: plano gratuito para testar; Pro no mês do festival, para não correr risco de pausa nem de passar do tráfego.

## Se o serviço cair

O app continua com a última cópia que tem no aparelho e tenta o arquivo do site (`dados/festival.json`). Nada do participante se perde.
