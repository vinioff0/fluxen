# Fluxen — site institucional

Site da Fluxen feito com [Vite](https://vite.dev) (HTML, CSS e JavaScript puros).

## Requisitos

- [Node.js](https://nodejs.org) 20.19 ou mais recente (recomendado: versão LTS)

## Instalar e testar no computador

```bash
npm install        # instala as dependências (só na primeira vez)
npm run dev        # abre o site em http://localhost:5173
```

Para testar a versão final, igual à que vai para o ar:

```bash
npm run build      # gera a pasta dist/
npm run preview    # abre o resultado em http://localhost:4173
```

## Publicar na Vercel

1. Envie **o conteúdo desta pasta** para um repositório no GitHub.
   O arquivo `package.json` precisa ficar na **raiz** do repositório, e não dentro de uma subpasta.
2. Na Vercel, clique em **Add New → Project** e importe o repositório.
3. Confira as configurações. Elas já vêm do `vercel.json`:

   | Campo            | Valor           |
   | ---------------- | --------------- |
   | Framework Preset | Vite            |
   | Root Directory   | `./`            |
   | Install Command  | `npm ci`        |
   | Build Command    | `npm run build` |
   | Output Directory | `dist`          |

4. Clique em **Deploy**.

Não é preciso cadastrar nenhuma variável de ambiente: os valores padrão ficam em `vite.config.js`.

## Trocar domínio, WhatsApp ou outros dados (opcional)

Na Vercel, abra **Settings → Environment Variables**, cadastre as variáveis que quiser trocar e faça um novo deploy:

| Variável               | Para que serve                                | Padrão                       |
| ---------------------- | --------------------------------------------- | ---------------------------- |
| `VITE_SITE_URL`        | Domínio usado no SEO, no sitemap e no robots  | `https://fluxen.com.br`      |
| `VITE_WHATSAPP_NUMBER` | Número dos botões de WhatsApp (só dígitos)    | `5548991622913`              |
| `VITE_CONTACT_EMAIL`   | E-mail da seção de contato e do rodapé        | `contato.fluxenbr@gmail.com` |
| `VITE_INSTAGRAM`       | Usuário do Instagram (opcional)               | vazio                        |
| `VITE_CITY`            | Cidade exibida no rodapé (opcional)           | vazio                        |

Para testar localmente, copie `.env.example` para `.env.local` e edite os valores.
Esses dados aparecem no próprio site, então **não** coloque senhas nem chaves aqui.

## Estrutura

```
index.html          página principal
404.html            página de erro
src/                JavaScript e CSS
public/             imagens, ícones, vídeo do hero e manifest (copiados como estão)
vite.config.js      configuração do build
vercel.json         configuração da Vercel (build e cabeçalhos de segurança)
```
