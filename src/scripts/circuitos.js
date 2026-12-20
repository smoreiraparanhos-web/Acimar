// Circuitos escondidos: ao passar o mouse pelas seções, uma trilha de placa eletrônica
// aparece no fundo, só dentro de um círculo em volta do cursor, e some ao sair.
// A trama é gerada uma vez (azulejo que se repete) e fica fixa na página: ao rolar,
// o mesmo desenho passa por baixo do círculo. Fora do herói e do corte, que já têm desenho próprio.
const PASSO = 28;      // tamanho da malha, em px
const BLOCO = 28 * 24; // lado do azulejo
const RAIO = 250;
const RAIO_TOQUE = 150;

// gerador pseudoaleatório com semente fixa: o desenho é sempre o mesmo
function semente(n) {
  return () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
}

function gerarTrilhas() {
  const r = semente(20261220);
  const n = BLOCO / PASSO;
  const trilhas = [];
  const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let k = 0; k < 38; k++) {
    let x = Math.floor(r() * n), y = Math.floor(r() * n), d = Math.floor(r() * 4);
    const pts = [[x, y]];
    const passos = 5 + Math.floor(r() * 9);
    for (let i = 0; i < passos; i++) {
      const len = 1 + Math.floor(r() * 4);
      x += dirs[d][0] * len; y += dirs[d][1] * len;
      pts.push([x, y]);
      // curva de 45° ocasional, como nas placas reais
      if (r() < 0.18) { const m = 1 + Math.floor(r() * 2); x += dirs[d][0] * m + dirs[(d + 1) % 4][0] * m; y += dirs[d][1] * m + dirs[(d + 1) % 4][1] * m; pts.push([x, y]); }
      d = (d + (r() < 0.5 ? 1 : 3)) % 4;
    }
    trilhas.push({ pts, pad: r() < 0.8, fim: r() < 0.6 });
  }
  // componentes: pequenos circuitos integrados com pinos
  const chips = [];
  for (let k = 0; k < 7; k++) chips.push({ x: Math.floor(r() * n), y: Math.floor(r() * n), w: 3 + Math.floor(r() * 3), h: 2 + Math.floor(r() * 3) });
  return { trilhas, chips };
}

function azulejo(cor, escala, dados) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.round(BLOCO * escala);
  const g = c.getContext('2d');
  g.scale(escala, escala);
  g.strokeStyle = cor; g.fillStyle = cor; g.lineWidth = 1.4; g.lineJoin = 'round'; g.lineCap = 'round';
  for (const ox of [-BLOCO, 0, BLOCO]) for (const oy of [-BLOCO, 0, BLOCO]) {
    g.save(); g.translate(ox, oy);
    for (const t of dados.trilhas) {
      g.beginPath();
      t.pts.forEach(([x, y], i) => (i ? g.lineTo(x * PASSO, y * PASSO) : g.moveTo(x * PASSO, y * PASSO)));
      g.stroke();
      if (t.pad) { const [x, y] = t.pts[0]; g.beginPath(); g.arc(x * PASSO, y * PASSO, 4, 0, 6.2832); g.stroke(); }
      if (t.fim) { const [x, y] = t.pts[t.pts.length - 1]; g.beginPath(); g.arc(x * PASSO, y * PASSO, 2.4, 0, 6.2832); g.fill(); }
    }
    for (const ch of dados.chips) {
      const x = ch.x * PASSO, y = ch.y * PASSO, w = ch.w * PASSO, h = ch.h * PASSO;
      g.strokeRect(x, y, w, h);
      for (let i = 1; i < ch.w * 2; i++) { const px = x + (i * w) / (ch.w * 2); g.beginPath(); g.moveTo(px, y); g.lineTo(px, y - 8); g.moveTo(px, y + h); g.lineTo(px, y + h + 8); g.stroke(); }
      for (let i = 1; i < ch.h * 2; i++) { const py = y + (i * h) / (ch.h * 2); g.beginPath(); g.moveTo(x, py); g.lineTo(x - 8, py); g.moveTo(x + w, py); g.lineTo(x + w + 8, py); g.stroke(); }
    }
    g.restore();
  }
  return c;
}

export function iniciarCircuitos() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const toque = matchMedia('(hover: none)').matches;

  const tela = document.createElement('canvas');
  tela.className = 'circuitos-cam';
  tela.setAttribute('aria-hidden', 'true');
  document.body.append(tela);
  const g = tela.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 1.5);

  const dados = gerarTrilhas();
  const claro = azulejo('#9DB4FF', dpr, dados);   // sobre fundo escuro
  const escuro = azulejo('#1F3FD0', dpr, dados);  // sobre fundo claro
  const padClaro = g.createPattern(claro, 'repeat');
  const padEscuro = g.createPattern(escuro, 'repeat');

  let w = 0, h = 0;
  const ajustar = () => {
    w = innerWidth; h = innerHeight;
    tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
  };
  ajustar();
  addEventListener('resize', ajustar);

  const alvo = { x: -999, y: -999, r: 0, ativo: false, fundoEscuro: true };
  let raio = 0, quadro = 0;
  let fundoAnterior = null;

  const desenhar = () => {
    quadro = 0;
    raio += (alvo.r - raio) * 0.14;
    if (Math.abs(alvo.r - raio) < 0.6) raio = alvo.r;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, tela.width, tela.height);
    if (raio > 1) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.save();
      const desloc = -(scrollY % BLOCO);
      g.translate(0, desloc);
      g.scale(1 / dpr, 1 / dpr);
      g.fillStyle = alvo.fundoEscuro ? padClaro : padEscuro;
      g.fillRect(0, -desloc * dpr, w * dpr, (h + BLOCO) * dpr);
      g.restore();
      g.globalCompositeOperation = 'destination-in';
      const gr = g.createRadialGradient(alvo.x, alvo.y, 0, alvo.x, alvo.y, raio);
      gr.addColorStop(0, 'rgba(0,0,0,0.95)');
      gr.addColorStop(0.55, 'rgba(0,0,0,0.55)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    if (raio !== alvo.r) quadro = requestAnimationFrame(desenhar);
  };
  const pedir = () => { if (!quadro) quadro = requestAnimationFrame(desenhar); };

  const SEM = '#inicio, #instalacao, .cabecalho, .menu';
  const mover = (e) => {
    const el = e.target instanceof Element ? e.target : null;
    alvo.x = e.clientX; alvo.y = e.clientY;
    const secao = el?.closest('section, footer');
    const proibido = !secao || el.closest(SEM);
    const sobreControle = el?.closest('a, button, input, textarea, select, [data-cursor]');
    const base = e.pointerType === 'mouse' ? RAIO : RAIO_TOQUE;
    alvo.r = proibido ? 0 : sobreControle ? base * 0.45 : base;
    if (!proibido) {
      const escura = secao.matches('.secao-escura, .rodape, footer, .raio, .corte');
      alvo.fundoEscuro = escura;
      if (escura !== fundoAnterior) { fundoAnterior = escura; tela.dataset.fundo = escura ? 'escuro' : 'claro'; }
    }
    pedir();
  };
  addEventListener('pointermove', mover, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { alvo.r = 0; pedir(); });
  if (toque) {
    // no celular não há ponteiro parado: o toque faz os circuitos aparecerem sob o dedo e esmaecerem depois
    let fim = 0;
    addEventListener('pointerdown', (e) => { clearTimeout(fim); mover(e); }, { passive: true });
    const soltar = () => { clearTimeout(fim); fim = setTimeout(() => { alvo.r = 0; pedir(); }, 700); };
    addEventListener('pointerup', soltar, { passive: true });
    addEventListener('pointercancel', soltar, { passive: true });
  }
  addEventListener('scroll', () => { if (raio > 1) pedir(); }, { passive: true });
}
