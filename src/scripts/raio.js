// Abertura em 3D. Este módulo cuida do que a página precisa em qualquer caso
// (estado, chaves, rolagem) e só depois tenta carregar a cena, que é pesada.
// Se o WebGL não existir, o painel e as chaves continuam funcionando sem o 3D.

const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function temWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function iniciarRaio() {
  const secao = document.querySelector('[data-raio]');
  if (!secao) return;
  const trilho = secao.querySelector('[data-trilho]');
  const palco = secao.querySelector('[data-palco]');
  const canvas = secao.querySelector('[data-canvas]');
  const estagios = [...secao.querySelectorAll('[data-estagio]')];
  const chaves = [...secao.querySelectorAll('[data-chave]')];
  const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = estagios.length;
  let estado = -1;
  let cena = null;

  const aplicar = (i) => {
    if (i === estado) return;
    estado = i;
    secao.dataset.estado = String(i);
    estagios.forEach((e, k) => e.classList.toggle('ativo', k === i));
    chaves.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
    // na faixa rolável do celular, mantém a chave ativa inteira à vista
    const faixa = chaves[i]?.parentElement;
    if (faixa && faixa.scrollWidth > faixa.clientWidth) {
      faixa.scrollTo({ left: chaves[i].offsetLeft - (faixa.clientWidth - chaves[i].offsetWidth) / 2, behavior: reduzido ? 'auto' : 'smooth' });
    }
    fichaMedida = null;
    if (cena) {
      cena.definirEstado(i);
      if (reduzido) { cena.desenhar(); notas?.(); }
    }
  };

  // a rolagem pelo trilho decide o estado
  const lerRolagem = () => {
    const r = trilho.getBoundingClientRect();
    const alcance = Math.max(1, trilho.offsetHeight - palco.offsetHeight);
    const p = limitar(-r.top / alcance);
    aplicar(Math.min(total - 1, Math.floor(p * total)));
  };
  let pendente = false;
  window.addEventListener('scroll', () => {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(() => { pendente = false; lerRolagem(); });
  }, { passive: true });
  window.addEventListener('resize', lerRolagem);

  // as chaves (e os pontos da maquete) rolam a página até o meio do trecho da camada
  const irPara = (k) => {
    const alcance = Math.max(1, trilho.offsetHeight - palco.offsetHeight);
    const topo = trilho.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: topo + ((k + 0.5) / total) * alcance, behavior: reduzido ? 'auto' : 'smooth' });
  };
  chaves.forEach((botao, k) => botao.addEventListener('click', () => irPara(k)));

  // Rótulos ancorados na maquete (preenchido quando a cena carrega).
  let notas = null;
  let fichaMedida = null;

  lerRolagem();
  if (estado < 0) aplicar(0);

  if (!temWebGL()) { secao.classList.add('sem-3d'); return; }

  const carregar = async () => {
    let modulo;
    try {
      modulo = await import('./cena.js');
      cena = modulo.criarCena(canvas, { estatico: reduzido });
    } catch (erro) {
      secao.classList.add('sem-3d');
      return;
    }
    let dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.5);
    const medir = () => {
      const r = palco.getBoundingClientRect();
      cena.redimensionar(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)), dpr);
    };
    medir();
    new ResizeObserver(() => { medir(); fichaMedida = null; if (reduzido) { cena.desenhar(); notas?.(); } }).observe(palco);
    cena.definirEstado(estado);
    secao.classList.add('pronto');

    // ---- Rótulos e ficha ancorados na maquete ----
    const guia = secao.querySelector('[data-guia]');
    const linhaGuia = guia?.querySelector('polyline');
    const pontoGuia = guia?.querySelector('circle');
    const recipiente = secao.querySelector('[data-partes]');
    const estreito = window.matchMedia('(max-width: 900px)');
    const mouse = { x: -999, y: -999 };
    const partes = recipiente ? cena.ancoras.map((a) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'parte';
      el.tabIndex = -1;
      el.setAttribute('aria-hidden', 'true');
      el.dataset.cursor = 'Ver';
      const ponto = document.createElement('span');
      ponto.className = 'parte-ponto';
      const rotulo = document.createElement('span');
      rotulo.className = 'parte-nome';
      rotulo.textContent = a.nome;
      el.append(ponto, rotulo);
      el.addEventListener('click', () => irPara(a.estado));
      recipiente.appendChild(el);
      return { a, el, cls: '' };
    }) : [];

    notas = () => {
      if (!partes.length) return;
      const compacto = estreito.matches;
      cena.projetar();
      // na visão geral, o ponto mais perto do ponteiro mostra o nome e acende a sua camada
      let perto = null;
      let dmin = 84;
      if (estado === 0 && !compacto) {
        for (const p of partes) {
          const d = Math.hypot(p.a.x - mouse.x, p.a.y - mouse.y);
          if (p.a.visivel && d < dmin) { dmin = d; perto = p; }
        }
      }
      cena.destacar(perto ? perto.a.camada : null);
      for (const p of partes) {
        let cls = '';
        if (p.a.visivel) {
          if (estado === 0) cls = p === perto ? 'mostra' : 'ponto';
          else if (p.a.estado === estado) cls = 'mostra';
        }
        // perto da borda direita, o nome passa para o lado esquerdo do ponto
        if (cls && p.a.x > palco.clientWidth - (compacto ? palco.clientWidth * 0.5 : 240)) cls += ' esq';
        if (cls !== p.cls) { p.el.className = cls ? `parte ${cls}` : 'parte'; p.cls = cls; }
        if (cls) {
          p.el.style.setProperty('--x', `${p.a.x.toFixed(1)}px`);
          p.el.style.setProperty('--y', `${p.a.y.toFixed(1)}px`);
        }
      }
      // a ficha da camada fica na altura do ponto principal, ligada a ele por uma guia
      const ficha = estagios[estado];
      // o ponto da camada mais próximo da ficha (o mais à esquerda) recebe a guia
      const daCamada = estado > 0 && !compacto ? partes.filter((p) => p.a.estado === estado && p.a.visivel) : [];
      const principal = daCamada.reduce((m, p) => (!m || p.a.x < m.a.x ? p : m), null);
      if (ficha && principal && principal.a.visivel) {
        if (!fichaMedida) fichaMedida = { h: ficha.offsetHeight, l: ficha.offsetLeft, w: ficha.offsetWidth };
        const altura = palco.clientHeight;
        const topo = Math.min(Math.max(principal.a.y - fichaMedida.h / 2, 128), Math.max(128, altura - fichaMedida.h - 96));
        ficha.style.setProperty('--fy', `${topo.toFixed(1)}px`);
        const fx = fichaMedida.l + fichaMedida.w;
        const fy = topo + 30;
        const longe = principal.a.x - fx > 70;
        guia?.classList.toggle('on', longe);
        if (longe && linhaGuia) {
          linhaGuia.setAttribute('points', `${fx},${fy} ${fx + 34},${fy} ${principal.a.x.toFixed(1)},${principal.a.y.toFixed(1)}`);
          pontoGuia?.setAttribute('cx', principal.a.x.toFixed(1));
          pontoGuia?.setAttribute('cy', principal.a.y.toFixed(1));
        }
      } else {
        guia?.classList.remove('on');
      }
    };
    estreito.addEventListener('change', () => { fichaMedida = null; });

    // o brilho do nome acompanha o ponteiro, na escala própria do nome
    const nome = secao.querySelector('.nome');
    const brilho = (e) => {
      const n = nome.getBoundingClientRect();
      const escala = n.width / nome.offsetWidth || 1;
      nome.style.setProperty('--mx', `${(e.clientX - n.left) / escala}px`);
      nome.style.setProperty('--my', `${(e.clientY - n.top) / escala}px`);
    };
    palco.addEventListener('pointerleave', () => {
      mouse.x = -999; mouse.y = -999;
      if (nome) { nome.style.removeProperty('--mx'); nome.style.removeProperty('--my'); }
      if (reduzido) notas?.();
    });

    palco.addEventListener('pointermove', (e) => {
      if (nome && !reduzido) brilho(e);
      const r = palco.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      cena.definirPonteiro((mouse.x / r.width) * 2 - 1, (mouse.y / r.height) * 2 - 1);
      if (reduzido) { cena.desenhar(); notas(); }
    }, { passive: true });

    if (reduzido) { cena.desenhar(); notas(); return; }

    // laço de animação: só roda com o palco à vista e a aba ativa
    let visivel = true;
    let rodando = false;
    let ultimo = performance.now();
    let media = 0.016;
    let lentos = 0;
    const quadro = (agora) => {
      if (!visivel || document.hidden) { rodando = false; return; }
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      cena.tick(agora / 1000, dt);
      notas();
      // se a máquina não acompanha, baixa a resolução uma vez
      media += (dt - media) * 0.05;
      lentos = media > 0.024 ? lentos + 1 : 0;
      if (lentos > 45 && dpr > 1) { dpr = 1; medir(); lentos = 0; }
      requestAnimationFrame(quadro);
    };
    const iniciar = () => { if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(quadro); } };
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) iniciar(); }).observe(palco);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) iniciar(); });
    iniciar();
  };

  // não disputa a primeira pintura com o 3D
  if ('requestIdleCallback' in window) requestIdleCallback(carregar, { timeout: 1200 });
  else setTimeout(carregar, 200);
}
