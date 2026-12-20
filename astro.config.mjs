// Configuração do Astro: site estático, sem servidor.
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Raiz do site. Na Cloudflare ou em domínio próprio fica '/'. O GitHub Pages
  // publica numa subpasta e informa BASE_PATH=/Acimar na hora do build.
  base: process.env.BASE_PATH || '/',
  // PREENCHER quando houver domínio: ativa a URL canônica e o sitemap.
  // site: 'https://www.exemplo.com.br',
  build: {
    // CSS sempre em arquivo próprio: a CSP não permite estilos embutidos.
    inlineStylesheets: 'never',
  },
  vite: {
    // Nenhum recurso vira data: URI dentro do CSS ou do JS.
    build: { assetsInlineLimit: 0 },
  },
  devToolbar: { enabled: false },
});
