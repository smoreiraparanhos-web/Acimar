// Configuração do Astro: site estático, sem servidor.
import { defineConfig } from 'astro/config';

export default defineConfig({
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
