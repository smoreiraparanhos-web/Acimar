// Camada de movimento da página, toda opcional:
//  - títulos de seção entram palavra por palavra, saindo de uma máscara;
//  - botões seguem o ponteiro por alguns pixels (efeito magnético);
//  - um anel acompanha o ponteiro e cresce sobre links e botões.
// Com movimento reduzido ou sem ponteiro fino, nada disso é ativado.

export function iniciarMovimento() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  titulos();
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    magnetico();
    anel();
  }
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
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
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
  document.body.appendChild(el);

  let x = -100, y = -100, ax = x, ay = y, ativo = false, rodando = false;
  const SELETOR = 'a, button, input, select, textarea, summary, [role="tab"], label';

  const quadro = () => {
    ax += (x - ax) * 0.18;
    ay += (y - ay) * 0.18;
    el.style.setProperty('--x', `${ax.toFixed(1)}px`);
    el.style.setProperty('--y', `${ay.toFixed(1)}px`);
    if (Math.abs(x - ax) + Math.abs(y - ay) > 0.2) requestAnimationFrame(quadro);
    else rodando = false;
  };
  window.addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!ativo) { ativo = true; ax = x; ay = y; el.classList.add('on'); }
    el.classList.toggle('sobre', Boolean(e.target.closest && e.target.closest(SELETOR)));
    if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ativo = false; el.classList.remove('on'); });
  window.addEventListener('pointerdown', () => el.classList.add('press'));
  window.addEventListener('pointerup', () => el.classList.remove('press'));
}
