// Abertura "Peça por peça". O avanço da rolagem pelo palco é dividido em três
// atos; em cada ato, t vai de 0 (peças afastadas) a 1 (conjunto montado).
// O HTML já traz o estado montado, que é o que aparece sem este script.

const limitar = (v) => Math.min(1, Math.max(0, v));
const suave = (k) => k * k * (3 - 2 * k);
const etapa = (t, a, b) => suave(limitar((t - a) / (b - a)));
const intervalo = (el) => [Number(el.dataset.a), Number(el.dataset.b)];

// O cabo é desenhado decapado; a capa e a isolação partem da ponta (x = 616)
// e recuam até a posição final lida do próprio desenho.
function prepararCabo(raiz) {
  const cabo = raiz.querySelector('.cabo');
  if (!cabo) return null;
  return {
    elemento: cabo,
    inicio: 616,
    fim: Number(cabo.querySelector('.capa-corte').getAttribute('cx')),
    retangulos: [...cabo.querySelectorAll('.capa')],
    bordas: [...cabo.querySelectorAll('.capa-borda')],
    corte: cabo.querySelector('.capa-corte'),
    condutores: [0, 1, 2].map((i) => ({
      fim: Number(cabo.querySelector(`.iso-corte[data-i="${i}"]`).getAttribute('cx')),
      linhas: [...cabo.querySelectorAll(`.iso[data-i="${i}"]`)],
      pontas: [...cabo.querySelectorAll(`.iso-corte[data-i="${i}"], .iso-ponta[data-i="${i}"]`)],
    })),
  };
}

function montar(ato, t, cabo) {
  ato.style.setProperty('--r', etapa(t, 0.88, 1).toFixed(3));
  ato.querySelectorAll('.pc').forEach((el) => {
    const r = 1 - etapa(t, ...intervalo(el));
    el.style.transform = `translate(${(el.dataset.dx * r).toFixed(1)}px, ${(el.dataset.dy * r).toFixed(1)}px)`;
  });
  ato.querySelectorAll('.gira').forEach((el) => el.setAttribute('transform', `rotate(${(t * 540).toFixed(1)})`));
  ato.querySelectorAll('.trc').forEach((el) => el.style.setProperty('--t', etapa(t, ...intervalo(el)).toFixed(3)));
  ato.querySelectorAll('.agua-g').forEach((el) => {
    el.style.opacity = etapa(t, ...intervalo(el)).toFixed(3);
    el.firstElementChild.style.strokeDashoffset = (-t * 700).toFixed(1);
  });
  if (cabo && ato.contains(cabo.elemento)) {
    const xCapa = cabo.inicio - (cabo.inicio - cabo.fim) * etapa(t, 0.05, 0.45);
    cabo.retangulos.forEach((el) => el.setAttribute('width', (xCapa + 10).toFixed(1)));
    cabo.bordas.forEach((el) => el.setAttribute('x2', xCapa.toFixed(1)));
    cabo.corte.setAttribute('cx', xCapa.toFixed(1));
    cabo.condutores.forEach((c, i) => {
      const x = (cabo.inicio - 10 - (cabo.inicio - 10 - c.fim) * etapa(t, 0.45 + i * 0.06, 0.75 + i * 0.06)).toFixed(1);
      c.linhas.forEach((el) => el.setAttribute('x2', x));
      c.pontas.forEach((el) => el.setAttribute('cx', x));
    });
  }
}

// Em telas estreitas, os rótulos somem e cada desenho usa um enquadramento
// mais justo (data-vb-estreito) para ocupar mais área.
function enquadrar(raiz) {
  const desenhos = [...raiz.querySelectorAll('svg[data-vb-estreito]')].map((el) => [el, el.getAttribute('viewBox')]);
  const estreito = matchMedia('(max-width: 600px)');
  const aplicar = () => desenhos.forEach(([el, largo]) => el.setAttribute('viewBox', estreito.matches ? el.dataset.vbEstreito : largo));
  estreito.addEventListener('change', aplicar);
  aplicar();
}

export function iniciarMontagem() {
  const raiz = document.querySelector('[data-montagem]');
  if (!raiz) return;
  enquadrar(raiz);

  const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
  const palco = raiz.querySelector('.palco');
  const fixo = raiz.querySelector('.fixo');
  const atos = [...raiz.querySelectorAll('.ato')];
  const itens = [...raiz.querySelectorAll('.legenda li')];
  const barra = raiz.querySelector('.progresso');
  const cabo = prepararCabo(raiz);
  let pedido = false;

  function atualizar() {
    pedido = false;
    if (reduzido.matches) {
      atos.forEach((ato) => montar(ato, 1, cabo));
      return;
    }
    const total = palco.offsetHeight - fixo.offsetHeight;
    if (total <= 0) return;
    const pos = limitar(-palco.getBoundingClientRect().top / total) * atos.length;
    const ativo = Math.min(atos.length - 1, Math.floor(pos));
    atos.forEach((ato, j) => {
      ato.classList.toggle('ativo', j === ativo);
      ato.setAttribute('aria-hidden', String(j !== ativo));
      montar(ato, limitar((pos - j) / 0.8), cabo);
    });
    itens.forEach((li, j) => li.classList.toggle('ativa', j === ativo));
    barra.style.setProperty('--p', (pos / atos.length).toFixed(3));
  }

  const pedir = () => {
    if (!pedido) {
      pedido = true;
      requestAnimationFrame(atualizar);
    }
  };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  reduzido.addEventListener('change', () => {
    atos.forEach((ato) => ato.removeAttribute('aria-hidden'));
    atualizar();
  });
  atualizar();
}
