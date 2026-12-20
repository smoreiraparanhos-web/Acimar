// Camada de movimento da página, toda opcional:
//  - títulos de seção entram palavra por palavra, saindo de uma máscara;
//  - botões seguem o ponteiro por alguns pixels (efeito magnético);
//  - um círculo substitui o ponteiro e cresce sobre links e botões (e mostra uma
//    palavra onde houver data-cursor);
//  - blocos com data-luz recebem um brilho que segue o mouse (e, com data-inclinar,
//    inclinam levemente);
//  - linhas de especialidade mostram um desenho que acompanha o mouse.
// Com movimento reduzido ou sem ponteiro fino, nada disso é ativado.

export function iniciarMovimento() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  titulos();
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    magnetico();
    anel();
    luz();
    previa();
  }
  luzNosTitulos();
}

// Só títulos feitos de texto puro são divididos; os demais ficam como estão.
function titulos() {
  const alvos = [...document.querySelectorAll('main .titulo-forte')]
    .filter((h) => h.children.length === 0 && h.textContent.trim());
  if (!alvos.length) return;

  for (const h of alvos) {
    const palavras = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    palavras.forEach((texto, i) => {
      const caixa = document.createElement('span');
      caixa.className = 'pt';
      const miolo = document.createElement('span');
      miolo.className = 'pt-i';
      miolo.textContent = texto;
      miolo.style.setProperty('--i', String(i));
      caixa.appendChild(miolo);
      h.appendChild(caixa);
      if (i < palavras.length - 1) h.appendChild(document.createTextNode(' '));
    });
    h.classList.add('dividido');
  }

  const observador = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('entrou');
      observador.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px 6% 0px', threshold: 0 });
  alvos.forEach((h) => observador.observe(h));
}

function magnetico() {
  const FORCA = 0.28;
  document.querySelectorAll('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * FORCA;
      const dy = (e.clientY - (r.top + r.height / 2)) * FORCA;
      b.style.setProperty('--tx', `${dx.toFixed(1)}px`);
      b.style.setProperty('--ty', `${dy.toFixed(1)}px`);
    }, { passive: true });
    b.addEventListener('pointerleave', () => {
      b.style.setProperty('--tx', '0px');
      b.style.setProperty('--ty', '0px');
    });
  });
}

function anel() {
  const el = document.createElement('div');
  el.className = 'anel';
  el.setAttribute('aria-hidden', 'true');
  const texto = document.createElement('span');
  texto.className = 'anel-texto';
  el.appendChild(texto);
  document.body.appendChild(el);
  // o círculo passa a ser o único cursor; campos de texto mantêm o cursor de texto
  document.documentElement.classList.add('cursor-proprio');

  let x = -100, y = -100, ax = x, ay = y, ativo = false, rodando = false, rotulo = '';
  const SELETOR = 'a, button, input, select, textarea, summary, [role="tab"], label';
  const CAMPO = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]), textarea';

  const quadro = () => {
    ax += (x - ax) * 0.3;
    ay += (y - ay) * 0.3;
    el.style.setProperty('--x', `${ax.toFixed(1)}px`);
    el.style.setProperty('--y', `${ay.toFixed(1)}px`);
    if (Math.abs(x - ax) + Math.abs(y - ay) > 0.2) requestAnimationFrame(quadro);
    else rodando = false;
  };
  window.addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!ativo) { ativo = true; ax = x; ay = y; el.classList.add('on'); }
    const alvo = e.target instanceof Element ? e.target : null;
    const nomeado = alvo?.closest('[data-cursor]');
    const novo = nomeado ? nomeado.dataset.cursor : '';
    if (novo !== rotulo) { rotulo = novo; texto.textContent = novo; el.classList.toggle('rotulo', Boolean(novo)); }
    el.classList.toggle('sobre', !novo && Boolean(alvo?.closest(SELETOR)));
    el.classList.toggle('sobre-campo', Boolean(alvo?.closest(CAMPO)));
    if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ativo = false; el.classList.remove('on'); });
  window.addEventListener('pointerdown', () => el.classList.add('press'));
  window.addEventListener('pointerup', () => el.classList.remove('press'));
}

// Brilho que segue o mouse dentro de um bloco. Grava --lx/--ly (posição em px) e
// --nx/--ny (de -0,5 a 0,5) no bloco; o CSS decide o que mover com eles.
function luz() {
  document.querySelectorAll('[data-luz]').forEach((bloco) => {
    const brilho = document.createElement('span');
    brilho.className = 'luz';
    brilho.setAttribute('aria-hidden', 'true');
    bloco.appendChild(brilho);
    bloco.addEventListener('pointermove', (e) => {
      const r = bloco.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      bloco.style.setProperty('--lx', `${px.toFixed(0)}px`);
      bloco.style.setProperty('--ly', `${py.toFixed(0)}px`);
      bloco.style.setProperty('--nx', (px / r.width - 0.5).toFixed(3));
      bloco.style.setProperty('--ny', (py / r.height - 0.5).toFixed(3));
      bloco.classList.add('tocando');
    }, { passive: true });
    bloco.addEventListener('pointerleave', () => {
      bloco.classList.remove('tocando');
      bloco.style.setProperty('--nx', '0');
      bloco.style.setProperty('--ny', '0');
    });
  });
}

// Desenho que acompanha o mouse sobre a linha de uma especialidade.
function previa() {
  document.querySelectorAll('[data-previa]').forEach((linha) => {
    linha.addEventListener('pointermove', (e) => {
      const r = linha.getBoundingClientRect();
      linha.style.setProperty('--px', `${(e.clientX - r.left).toFixed(0)}px`);
      linha.style.setProperty('--py', `${(e.clientY - r.top).toFixed(0)}px`);
    }, { passive: true });
  });
}

// Luz nos títulos: perto do cursor, as letras ganham um brilho azul que acompanha o mouse.
// Cada palavra recebe a posição do cursor relativa a ela (--tx, --ty) e a cor do título (--tc);
// o gradiente fica só no texto (background-clip) e não muda o tamanho de nada.
function luzNosTitulos() {
  const titulos = [...document.querySelectorAll('main .titulo-forte.dividido')];
  if (!titulos.length) return;
  let quadro = 0, x = -9999, y = -9999;
  const ALCANCE = 260;
  const pintar = () => {
    quadro = 0;
    for (const h of titulos) {
      const r = h.getBoundingClientRect();
      const perto = y > r.top - ALCANCE && y < r.bottom + ALCANCE && x > r.left - ALCANCE && x < r.right + ALCANCE;
      if (!perto && !h.hasAttribute('data-brilho')) continue;
      h.toggleAttribute('data-brilho', perto);
      if (!h.style.getPropertyValue('--tc')) h.style.setProperty('--tc', getComputedStyle(h).color);
      for (const w of h.querySelectorAll('.pt-i')) {
        const b = w.getBoundingClientRect();
        w.style.setProperty('--tx', perto ? `${(x - b.left).toFixed(0)}px` : '-9999px');
        w.style.setProperty('--ty', perto ? `${(y - b.top).toFixed(0)}px` : '-9999px');
      }
    }
  };
  const apontar = (e) => {
    x = e.clientX; y = e.clientY;
    if (!quadro) quadro = requestAnimationFrame(pintar);
  };
  addEventListener('pointermove', apontar, { passive: true });
  // no celular o brilho aparece sob o dedo ao tocar e some logo depois
  let fim = 0;
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { clearTimeout(fim); apontar(e); } }, { passive: true });
  const soltar = (e) => { if (e.pointerType !== 'touch') return; clearTimeout(fim); fim = setTimeout(() => { x = y = -9999; if (!quadro) quadro = requestAnimationFrame(pintar); }, 900); };
  addEventListener('pointerup', soltar, { passive: true });
  addEventListener('pointercancel', soltar, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { x = y = -9999; if (!quadro) quadro = requestAnimationFrame(pintar); });
}
