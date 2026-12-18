// Abas das estratégias de manutenção, ligadas à curva P-F.
export function iniciarPilares() {
  const raiz = document.querySelector('[data-pilares]');
  if (!raiz) return;
  const lista = raiz.querySelector('[data-abas]');
  const abas = [...lista.querySelectorAll('[role="tab"]')];
  const paineis = [...raiz.querySelectorAll('[role="tabpanel"]')];
  const curva = raiz.querySelector('[data-curva]');

  const ativar = (aba, foco = false) => {
    abas.forEach((a) => {
      const sel = a === aba;
      a.setAttribute('aria-selected', String(sel));
      a.tabIndex = sel ? 0 : -1;
    });
    paineis.forEach((p) => (p.hidden = p.id !== aba.getAttribute('aria-controls')));
    curva.dataset.ativa = aba.dataset.zona;
    if (foco) aba.focus();
  };

  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => ativar(aba));
    aba.addEventListener('keydown', (e) => {
      const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      let alvo = null;
      if (passo) alvo = abas[(i + passo + abas.length) % abas.length];
      if (e.key === 'Home') alvo = abas[0];
      if (e.key === 'End') alvo = abas[abas.length - 1];
      if (alvo) {
        e.preventDefault();
        ativar(alvo, true);
      }
    });
  });

  lista.hidden = false;
  raiz.classList.add('com-abas');
  ativar(abas.find((a) => a.getAttribute('aria-selected') === 'true') ?? abas[0]);
}
