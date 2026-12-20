// Diagnóstico: abas e corte esquemático. Sem este script, os quatro laudos
// ficam todos visíveis, empilhados, e o desenho não aparece (o CSS só o
// mostra com html.js).
export function iniciarDiagnostico() {
  const palco = document.querySelector('[data-diagnostico]');
  if (!palco) return;

  const abas = [...palco.querySelectorAll('[role="tab"]')];
  const casos = [...palco.querySelectorAll('.caso')];
  const zonas = [...palco.querySelectorAll('.zona')];
  const desenho = palco.querySelector('svg');
  const lista = palco.querySelector('.casos');
  if (!abas.length || !casos.length || !desenho) return;

  // a lista vira um conjunto de painéis; sem JavaScript continua sendo uma lista
  lista.setAttribute('role', 'presentation');
  casos.forEach((caso, i) => {
    caso.setAttribute('role', 'tabpanel');
    caso.setAttribute('aria-labelledby', abas[i].id);
  });

  function ativar(zona, moverFoco = false) {
    abas.forEach((aba) => {
      const ativa = aba.dataset.zona === zona;
      aba.setAttribute('aria-selected', String(ativa));
      aba.tabIndex = ativa ? 0 : -1;
      if (ativa && moverFoco) aba.focus();
    });
    casos.forEach((caso) => { caso.hidden = caso.dataset.zona !== zona; });
    zonas.forEach((z) => z.classList.toggle('ativa', z.dataset.zona === zona));
    desenho.dataset.ativa = zona;
  }

  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => ativar(aba.dataset.zona));
    aba.addEventListener('keydown', (ev) => {
      const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      let destino = null;
      if (passo) destino = abas[(i + passo + abas.length) % abas.length];
      else if (ev.key === 'Home') destino = abas[0];
      else if (ev.key === 'End') destino = abas[abas.length - 1];
      if (!destino) return;
      ev.preventDefault();
      ativar(destino.dataset.zona, true);
    });
  });
  // clicar na área do desenho faz o mesmo que clicar na aba
  zonas.forEach((z) => z.addEventListener('click', () => ativar(z.dataset.zona)));

  ativar(abas.find((a) => a.getAttribute('aria-selected') === 'true')?.dataset.zona ?? abas[0].dataset.zona);
}
