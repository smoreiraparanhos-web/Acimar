// Gera dist-offline/Acimar Marins site.html: o site inteiro em UM arquivo (CSS, script,
// fontes e ícone embutidos). Serve para abrir com duplo clique ou mandar por mensagem,
// mesmo sem a pasta ao lado. Roda depois de pacote-offline.mjs (npm run build:arquivo).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const pasta = 'dist-offline';
let html = readFileSync(join(pasta, 'index.html'), 'utf8');

const link = html.match(/<link rel="stylesheet" href="\.\/_astro\/([^"]+)">/);
if (!link) throw new Error('Folha de estilo não encontrada em dist-offline/index.html');
const css = readFileSync(join(pasta, '_astro', link[1]), 'utf8').replace(
  /url\(([^)]+\.woff2)\)/g,
  (_, arquivo) => `url(data:font/woff2;base64,${readFileSync(join(pasta, '_astro', arquivo)).toString('base64')})`,
);
html = html.replace(link[0], () => `<style>${css}</style>`);

const js = readFileSync(join(pasta, 'app.js'), 'utf8').replaceAll('</script', '<\\/script');
html = html.replace('<script defer src="./app.js"></script>', () => `<script>${js}</script>`);

const icone = readFileSync(join(pasta, 'favicon.svg')).toString('base64');
html = html.replace('href="./favicon.svg"', `href="data:image/svg+xml;base64,${icone}"`);

writeFileSync(join(pasta, 'Acimar Marins site.html'), html);
console.log('Arquivo único gerado em dist-offline/Acimar Marins site.html');
