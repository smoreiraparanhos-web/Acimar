// Fio de progresso: uma linha fina na lateral que se preenche conforme a página rola
// e mostra a seção atual. É só orientação visual (aria-hidden); a navegação segue no menu.
const NOMES = {
  inicio: 'Início', especialidades: 'Especialidades', identificacao: 'Empresa', clientes: 'Clientes',
  instalacao: 'Instalação', manutencao: 'Manutenção', diagnostico: 'Diagnóstico',
  trabalhos: 'Trabalhos', campo: 'Em campo', processo: 'Processo', contato: 'Contato',
};

export function iniciarFio() {
  const raiz = document.querySelector('[data-fio]');
  if (!raiz) return;
  const nome = raiz.querySelector('[data-fio-nome]');
  const secoes = Object.keys(NOMES).map((id) => document.getElementById(id)).filter(Boolean);
  let atual = '';
  let quadro = 0;

  const medir = () => {
    quadro = 0;
    const total = document.documentElement.scrollHeight - innerHeight;
    const p = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
    raiz.style.setProperty('--fio', p.toFixed(4));
    let id = secoes[0]?.id ?? '';
    for (const s of secoes) if (s.getBoundingClientRect().top <= innerHeight * 0.4) id = s.id;
    if (id !== atual) { atual = id; nome.textContent = NOMES[id] ?? ''; }
  };
  const pedir = () => { if (!quadro) quadro = requestAnimationFrame(medir); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  medir();
}
