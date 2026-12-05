import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'node:path';

/**
 * Gera robots.txt e sitemap.xml no build a partir de VITE_SITE_URL,
 * para que o domínio fique configurado em um único lugar (.env).
 */
function seoFiles(siteUrl) {
  const url = siteUrl.replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);
  return {
    name: 'fluxen-seo-files',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          `  <url>\n    <loc>${url}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n  </url>\n` +
          `</urlset>\n`,
      });
    },
  };
}

/**
 * Valores públicos padrão do site (aparecem no próprio site; não são segredos).
 * Para trocar sem editar este arquivo, defina a variável na Vercel
 * (Settings → Environment Variables) ou num .env.local para testes locais.
 */
const DEFAULTS = {
  VITE_SITE_URL: 'https://fluxen.com.br',
  VITE_WHATSAPP_NUMBER: '5548991622913',
  VITE_CONTACT_EMAIL: 'contato.fluxenbr@gmail.com',
  VITE_INSTAGRAM: '',
  VITE_CITY: '',
};
for (const [key, value] of Object.entries(DEFAULTS)) process.env[key] ??= value;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    // Caminhos relativos: o mesmo build funciona na raiz de um domínio (Vercel, HostGator)
    // e em subpastas como seu-usuario.github.io/nome-do-repositorio/ (GitHub Pages)
    base: './',
    plugins: [seoFiles(env.VITE_SITE_URL)],
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      cssMinify: true,
      rollupOptions: {
        input: {
          main: resolve(import.meta.dirname, 'index.html'),
          notFound: resolve(import.meta.dirname, '404.html'),
        },
      },
    },
    server: { port: 5173, open: true },
    preview: { port: 4173 },
  };
});
