# Como colocar o MOO.AI no ar com endereço fixo

Hoje o app só aparece em links provisórios. Para valer, ele precisa de um lugar fixo
na internet (hospedagem) e de um endereço próprio (domínio).

## Recomendação: Cloudflare Pages (plano gratuito)

- **Custo:** zero. O plano gratuito inclui o endereço próprio com cadeado (HTTPS) e até
  500 atualizações por mês. É o suficiente para o festival.
- **Atualização automática:** cada mudança enviada ao GitHub vai para o ar sozinha, em
  1 ou 2 minutos. Ninguém precisa arrastar arquivo.
- **Aguenta o dia do festival:** os arquivos ficam espalhados pela rede da Cloudflare, perto
  de quem acessa.
- Alternativa equivalente: Netlify, que você já conhece do "Drop". O plano gratuito de lá
  tem limite mensal de uso que pode apertar no dia do festival.

## Passo 1 · Homero: criar a conta e ligar ao GitHub (uns 10 minutos)

1. Crie uma conta gratuita em https://dash.cloudflare.com/sign-up (não pede cartão).
2. No painel, vá em **Workers & Pages** → **Create** → aba **Pages** →
   **Connect to Git**.
3. Autorize o GitHub e escolha o repositório **Moo-AI**.
4. Preencha assim:
   - Production branch: `main`
   - Framework preset: `Vite` (ou "None")
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Clique em **Save and Deploy**. Em uns 2 minutos sai um endereço como
   `moo-ai.pages.dev`. Esse endereço já é fixo e já instala no celular.

## Passo 2 · Mr. Moo: liberar o endereço app.mrmoofestival.com

Quem cuida do domínio mrmoofestival.com no Mr. Moo (a agência do site, normalmente)
precisa criar **um único registro** no painel de domínio deles:

| Tipo  | Nome | Valor                 |
|-------|------|-----------------------|
| CNAME | app  | moo-ai.pages.dev      |

(O valor exato aparece no passo 3.) Isso não mexe no site atual deles.

## Passo 3 · Homero: ligar o endereço

No projeto do Cloudflare Pages: **Custom domains** → **Set up a custom domain** →
digite `app.mrmoofestival.com`. A tela mostra o registro CNAME para mandar ao Mr. Moo.
Quando eles criarem, o cadeado (HTTPS) é ativado sozinho.

## Já está pronto no código

- `public/_headers`: regras para o app atualizar na hora e ficar rápido.
- O app já é instalável (PWA) e funciona com qualquer endereço.
