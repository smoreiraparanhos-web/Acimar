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
    if (cena) {
      cena.definirEstado(i);
      if (reduzido) cena.desenhar();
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

  // as chaves rolam a página até o meio do trecho da camada
  chaves.forEach((botao, k) => botao.addEventListener('click', () => {
    const alcance = Math.max(1, trilho.offsetHeight - palco.offsetHeight);
    const topo = trilho.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: topo + ((k + 0.5) / total) * alcance, behavior: reduzido ? 'auto' : 'smooth' });
  }));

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
    let dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2);
    const medir = () => {
      const r = palco.getBoundingClientRect();
      cena.redimensionar(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)), dpr);
    };
    medir();
    new ResizeObserver(() => { medir(); if (reduzido) cena.desenhar(); }).observe(palco);
    cena.definirEstado(estado);
    secao.classList.add('pronto');

    // o brilho do nome acompanha o ponteiro, na escala própria do nome
    const nome = secao.querySelector('.nome');
    const brilho = (e) => {
      const n = nome.getBoundingClientRect();
      const escala = n.width / nome.offsetWidth || 1;
      nome.style.setProperty('--mx', `${(e.clientX - n.left) / escala}px`);
      nome.style.setProperty('--my', `${(e.clientY - n.top) / escala}px`);
    };
    if (nome && !reduzido) {
      palco.addEventListener('pointerleave', () => { nome.style.removeProperty('--mx'); nome.style.removeProperty('--my'); });
    }

    palco.addEventListener('pointermove', (e) => {
      if (nome && !reduzido) brilho(e);
      const r = palco.getBoundingClientRect();
      cena.definirPonteiro(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      if (reduzido) cena.desenhar();
    }, { passive: true });

    if (reduzido) { cena.desenhar(); return; }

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
      // se a máquina não acompanha, baixa a resolução uma vez
      media += (dt - media) * 0.05;
      lentos = media > 0.034 ? lentos + 1 : 0;
      if (lentos > 90 && dpr > 1) { dpr = 1; medir(); lentos = 0; }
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
