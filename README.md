# Acimar Marins

Site institucional da Acimar Marins: refrigeração, elétrica, hidráulica e obras para indústrias, comércios e residências.

> **Prévia.** Esta versão traz a página inicial com dados institucionais em confirmação. Os itens marcados como "A confirmar" no site, e listados abaixo, dependem da empresa.

## Tecnologia

- [Astro](https://astro.build) 7.5.2, saída estática: o build gera HTML, CSS e JS prontos em `dist/`, sem servidor próprio.
- Fontes no próprio site: Archivo (variável) e IBM Plex Mono, licença OFL (`src/fontes/`).
- Desenhos técnicos da abertura em SVG, gerados por `ferramentas/desenhos.py`.
- Política de segurança de conteúdo (CSP) sem estilos nem scripts embutidos. O único script do `<head>` é autorizado por hash, calculado depois do build por `ferramentas/hash-csp.mjs`.

## Comandos

Requer Node 22 ou superior.

```sh
npm install
npm run dev       # servidor de desenvolvimento
npm run build     # gera dist/ e grava o hash da CSP em dist/_headers
npm run preview   # serve dist/ localmente
```

O arquivo `dist/_headers` segue o formato da Cloudflare Pages e da Netlify. Em outra hospedagem, os mesmos cabeçalhos precisam ser configurados no servidor.

## Estrutura

```
src/
  components/   uma seção da página por arquivo
  data/         dados da empresa e das áreas de atuação
  desenhos/     SVGs da abertura (gerados)
  layouts/      estrutura comum: cabeçalho, rodapé e metadados
  scripts/      menu, abertura em 3D, módulo Raio-X, curva P-F, corte do Diagnóstico e formulário
  styles/       tokens de cor, tipografia e classes compartilhadas
ferramentas/    geração dos desenhos e hash da CSP
public/         favicon, robots.txt e _headers
```

Os dados da empresa ficam em `src/data/empresa.js`. Um campo `null` aparece no site como "A confirmar".

## Pendências

- Horário e área de atendimento e ano de início da atividade (`src/data/empresa.js`). O CNPJ já está no arquivo.
- Número oficial do WhatsApp. Na prévia, o número de teste `5500000000000` não chega a ninguém.
- Fotografias e descrições dos trabalhos executados (seção Trabalhos).
- Técnicas e instrumentos de inspeção usados na manutenção preditiva.
- Etapas do processo de atendimento e condições por tipo de cliente.
- Domínio: preencher `site` em `astro.config.mjs` para gerar o endereço canônico.
- Ao publicar o site real: `previa: false` em `src/data/empresa.js` (remove a faixa e o `noindex`), liberar `public/robots.txt` e acrescentar os dados estruturados (JSON-LD) com as informações confirmadas.

## Observação sobre dependências

`npm audit` aponta 4 alertas moderados em `css-what`, usada pelo `svgo` dentro do Astro durante o build. O código não vai para o site publicado.
