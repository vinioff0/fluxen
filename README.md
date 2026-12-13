# Fluxen — site institucional

Site de uma página da Fluxen (“Tecnologia que movimenta negócios”), construído a partir da proposta de design aprovada.
HTML, CSS e JavaScript puros, empacotados com [Vite](https://vite.dev). Sem framework e sem dependências em tempo de execução.

## Começando

Requisitos: **Node.js 20+**.

```bash
npm install      # instala as dependências (só na primeira vez)
npm run dev      # servidor local com recarregamento automático → http://localhost:5173
npm run build    # gera a versão final otimizada na pasta dist/
npm run preview  # serve a pasta dist/ localmente para conferir antes de publicar
npm run format   # formata CSS/JS/JSON com Prettier
```

## Configuração (`.env`)

Todos os dados que mudam de um ambiente para outro ficam no arquivo `.env`:

| Variável               | Para que serve                                                             |
| ---------------------- | -------------------------------------------------------------------------- |
| `VITE_SITE_URL`        | Domínio final, sem barra no fim. Usado em canonical, Open Graph e sitemap. |
| `VITE_WHATSAPP_NUMBER` | Número do WhatsApp (DDI + DDD + número, só dígitos).                       |
| `VITE_CONTACT_EMAIL`   | Opcional. Aparece no rodapé se preenchido.                                 |
| `VITE_INSTAGRAM`       | Opcional. Usuário do Instagram (com ou sem @).                             |
| `VITE_CITY`            | Opcional. Cidade exibida no rodapé.                                        |

Depois de alterar o `.env`, rode `npm run build` novamente. Para testes locais sem mexer no arquivo versionado, crie um `.env.local`.

As mensagens pré-preenchidas de cada botão do WhatsApp estão em [`src/js/config.js`](src/js/config.js).

## Estrutura

```
├── index.html                 Página principal (conteúdo e marcação semântica)
├── 404.html                   Página de erro "não encontrada"
├── public/                    Arquivos copiados como estão para o site final
│   ├── images/                Logo e imagem de compartilhamento (og-image)
│   ├── videos/                Vídeo de fundo do topo (otimizado) e imagem estática de reserva
│   ├── icons/                 Favicons e ícones do app (PWA / iOS / Android)
│   ├── favicon.ico
│   ├── site.webmanifest
│   └── .htaccess              Regras para hospedagem Apache (HTTPS, cache, segurança)
├── src/
│   ├── main.js                Ponto de entrada: fontes, estilos e scripts
│   ├── not-found.js           Ponto de entrada da página 404
│   ├── js/
│   │   ├── config.js          Lê o .env e guarda as mensagens do WhatsApp
│   │   ├── contact.js         Links de WhatsApp e dados do rodapé
│   │   ├── reveal.js          Animação de entrada dos elementos ao rolar
│   │   ├── hero.js            Vídeo de fundo e animação do topo (improviso → conexão → processo)
│   │   ├── scroll-effects.js  Comparador antes/depois e linha do "Como funciona"
│   │   ├── portfolio.js       Prévias ao vivo (iframe) dos projetos reais
│   │   └── demos.js           Abas e demonstrações interativas (site real, agenda e pedidos)
│   └── styles/
│       ├── main.css           Importa todos os arquivos abaixo, em ordem
│       ├── tokens.css         Cores, fontes, espaçamentos — a identidade visual
│       ├── base.css           Reset e estilos globais
│       ├── layout.css         Contêiner, seções, títulos
│       ├── components.css     Botões, selos, pílulas de status, listas
│       ├── animations.css     Keyframes e movimento reduzido
│       ├── sections/          Um arquivo por seção da página
│       └── pages/             Estilos de páginas extras (404)
├── vite.config.js             Build + geração de robots.txt e sitemap.xml
├── vercel.json                Configuração de deploy na Vercel (cache e cabeçalhos)
└── _referencia/               Originais (proposta, logo em alta, vídeo original) — fora do Git
```

**Onde mexer:**

- **Textos** → `index.html` (cada seção está marcada com um comentário `<!-- ===== -->`).
- **Cores e fontes** → `src/styles/tokens.css`.
- **Visual de uma seção** → `src/styles/sections/<seção>.css`.
- **Contato** → `.env`.

## Publicação

O site é **estático**: `npm run build` gera a pasta `dist/` com tudo pronto (HTML, CSS, JS, imagens, vídeo).
Não há servidor, banco de dados nem chaves secretas.

### O que vai para o GitHub

Tudo, exceto o que está no `.gitignore`:

| Fica fora do Git               | Motivo                                              |
| ------------------------------ | --------------------------------------------------- |
| `node_modules/`                | Recriada com `npm install`                          |
| `dist/`                        | Gerada pela hospedagem a cada publicação            |
| `.env.local`, `*.pem`, `*.key` | Lugar para qualquer valor privado — nunca é enviado |
| `_referencia/`                 | Originais de trabalho, não fazem parte do site      |

O `.env` **é** versionado de propósito: contém só dados públicos (domínio e WhatsApp, que já aparecem no site)
e o build precisa deles. Nunca coloque segredos nele.

### 1. Enviar para o GitHub (primeira vez)

Requer o Git instalado (`winget install Git.Git`) e um repositório **vazio** criado em github.com.

```bash
git init
git add .
git commit -m "Site Fluxen"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/fluxen-site.git
git push -u origin main
```

Depois disso, para publicar alterações: `git add .` → `git commit -m "descrição"` → `git push`.

### 2. Conectar à hospedagem

**Vercel (recomendado — já configurado pelo `vercel.json`)**

1. Entre em vercel.com com a conta do GitHub → **Add New… → Project**.
2. Escolha o repositório `fluxen-site` → **Import**. A Vercel detecta Vite sozinha
   (build `npm run build`, saída `dist`).
3. **Deploy**. Cada `git push` na `main` publica automaticamente; outros branches geram prévias.
4. Domínio próprio: **Settings → Domains** → adicione o domínio e siga as instruções de DNS.
   Atualize `VITE_SITE_URL` no `.env` se o domínio for diferente de `https://fluxen.com.br`.

**Netlify / Cloudflare Pages**: conecte o repositório e use build `npm run build`, pasta `dist`.

**GitHub Pages (sem build na nuvem)**: rode `npm run build` e envie **o conteúdo** de `dist/` para a raiz de
um repositório (incluindo `.nojekyll`). Em **Settings → Pages**, escolha _Deploy from a branch_ → `main` → `/ (root)`.
Os caminhos são relativos, então funciona tanto em `seu-usuario.github.io` quanto em
`seu-usuario.github.io/nome-do-repositorio/`. Ajuste `VITE_SITE_URL` para o endereço final antes do build.
**HostGator / cPanel (sem integração com GitHub)**: rode `npm run build` no seu computador e envie
**o conteúdo** de `dist/` (incluindo o arquivo oculto `.htaccess`) para a pasta `public_html`.

## O que já está incluído

- SEO: título, descrição, canonical, Open Graph/redes sociais, dados estruturados (schema.org), `robots.txt` e `sitemap.xml`.
- Ícones para navegador, iPhone, Android e instalação como app.
- Fontes Geist hospedadas no próprio site (sem Google Fonts → mais rápido e sem rastreamento de terceiros).
- Acessibilidade: link “pular para o conteúdo”, navegação por teclado nas abas, foco visível, textos alternativos,
  e respeito à preferência do sistema por **movimento reduzido**.
- Animações pausadas quando fora da tela e responsividade do celular ao desktop.
- Cabeçalhos de segurança e cache (Vercel e Apache).
