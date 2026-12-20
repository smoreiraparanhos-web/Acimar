// Gera dist-offline/: o mesmo site, mas abrindo com duplo clique em index.html,
// sem servidor e em qualquer pasta (também serve no GitHub Pages).
//
// Por que é preciso: pelo disco (file://), o navegador bloqueia <script type="module">
// e caminhos que começam em "/". Aqui os scripts viram um único arquivo comum
// (app.js) e todos os caminhos passam a ser relativos.
//
// Uso: npm run build:pacote   (roda o build normal e depois este arquivo)
import { build } from 'rolldown';
import { cpSync, rmSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const raiz = new URL('../', import.meta.url).pathname;
const dist = join(raiz, 'dist');
const saida = join(raiz, 'dist-offline');

rmSync(saida, { recursive: true, force: true });
cpSync(dist, saida, { recursive: true });

// 1) Scripts: um arquivo só, formato comum, com a cena 3D dentro.
rmSync(join(saida, '_astro'), { recursive: true, force: true });
mkdirSync(join(saida, '_astro'));
for (const nome of readdirSync(join(dist, '_astro'))) {
  if (!nome.endsWith('.js')) cpSync(join(dist, '_astro', nome), join(saida, '_astro', nome));
}
await build({
  input: join(raiz, 'src/scripts/principal.js'),
  output: { file: join(saida, 'app.js'), format: 'iife', minify: true, codeSplitting: false },
  logLevel: 'warn',
});

// 2) CSS: fontes por caminho relativo à própria folha de estilo.
for (const nome of readdirSync(join(saida, '_astro')).filter((n) => n.endsWith('.css'))) {
  const arq = join(saida, '_astro', nome);
  writeFileSync(arq, readFileSync(arq, 'utf8').replaceAll('url(/_astro/', 'url('));
}

// 3) HTML: script comum e caminhos relativos.
const arqHtml = join(saida, 'index.html');
let html = readFileSync(arqHtml, 'utf8');
html = html
  .replace(/<script type="module"[^>]*><\/script>/, '<script defer src="./app.js"></script>')
  .replaceAll('"/_astro/', '"./_astro/')
  .replace(/<link rel="preload"[^>]*font[^>]*>/, '') // dica de pré-carga: o disco a bloqueia
  .replaceAll('"/favicon.svg', '"./favicon.svg');
writeFileSync(arqHtml, html);
writeFileSync(join(saida, '.nojekyll'), '');
console.log('Pacote offline gerado em dist-offline/');
