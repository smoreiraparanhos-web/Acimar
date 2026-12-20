// Corte da instalação: transforma a rolagem em progresso (0 a 1) e o grava na
// variável --p da seção, que o CSS usa para desenhar cada sistema em sequência.
// A rolagem só fica "presa" em tela larga e com movimento permitido; nos
// demais casos o desenho aparece completo (o estado padrão do CSS).
// Painel de operação: o visitante energiza o quadro, liga a refrigeração e abre o registro.
// Regra do desenho: a refrigeração depende da energia do quadro; a água não.
// O estado vai para data-liga (lista separada por espaços) e o CSS anima cada sistema.
function iniciarOperacao(secao) {
  const raiz = secao.querySelector('[data-operacao]');
  if (!raiz) return { demonstrar() {} };
  const cena = secao.querySelector('.cena');
  const botoes = [...raiz.querySelectorAll('[data-op]')];
  const msg = raiz.querySelector('[data-op-msg]');
  const ligado = { eletrica: false, refrigeracao: false, hidraulica: false };
  let tocou = false;
  let demonstrou = false;
  const timers = [];

  const texto = (m) => { msg.textContent = m; };
  const aplicar = () => {
    secao.dataset.liga = Object.keys(ligado).filter((k) => ligado[k]).join(' ');
    for (const b of botoes) {
      const id = b.dataset.op;
      const sem = id === 'refrigeracao' && !ligado.eletrica;
      b.setAttribute('aria-pressed', String(ligado[id]));
      b.toggleAttribute('aria-disabled', sem);
      if (!sem) b.removeAttribute('aria-disabled'); else b.setAttribute('aria-disabled', 'true');
      b.querySelector('.op-sit').textContent = ligado[id] ? b.dataset.ligado : sem ? b.dataset.bloqueado : b.dataset.desligado;
    }
  };
  const negar = () => {
    cena.classList.remove('negado');
    void cena.getBoundingClientRect(); // reinicia a animação
    cena.classList.add('negado');
    setTimeout(() => cena.classList.remove('negado'), 700);
  };

  const mudar = (id) => {
    if (id === 'refrigeracao' && !ligado.eletrica) {
      negar();
      texto('Sem energia no quadro, a refrigeração não parte. Energize o quadro primeiro.');
      return;
    }
    ligado[id] = !ligado[id];
    if (id === 'eletrica' && !ligado.eletrica && ligado.refrigeracao) {
      ligado.refrigeracao = false;
      texto('Quadro desenergizado: a refrigeração parou junto. A água continua, porque não depende de energia.');
    } else if (id === 'eletrica') {
      texto(ligado.eletrica ? 'Quadro energizado: circuitos e iluminação ativos.' : 'Quadro desenergizado: circuitos e iluminação apagados.');
    } else if (id === 'refrigeracao') {
      texto(ligado.refrigeracao ? 'Refrigeração em operação: a câmara começa a baixar a temperatura.' : 'Refrigeração desligada: a câmara volta a aquecer aos poucos.');
    } else {
      texto(ligado.hidraulica ? 'Registro aberto: a água circula pela tubulação.' : 'Registro fechado: a água para.');
    }
    if (ligado.eletrica && ligado.refrigeracao && ligado.hidraulica) texto('Os três sistemas em operação. Desenergize o quadro e veja o que para primeiro.');
    aplicar();
  };

  botoes.forEach((b) => b.addEventListener('click', () => {
    tocou = true;
    timers.splice(0).forEach(clearTimeout);
    mudar(b.dataset.op);
  }));

  aplicar();
  return {
    // uma única demonstração, quando o desenho termina: mostra a ordem certa de ligar
    demonstrar() {
      if (demonstrou || tocou) return;
      demonstrou = true;
      [['eletrica', 500], ['refrigeracao', 1700], ['hidraulica', 2900]].forEach(([id, t]) => {
        timers.push(setTimeout(() => { if (!tocou) mudar(id); }, t));
      });
    },
  };
}

export function iniciarCorte() {
  const secao = document.querySelector('[data-corte]');
  if (!secao) return;
  const operacao = iniciarOperacao(secao);
  const trilho = secao.querySelector('.trilho');
  const palco = secao.querySelector('.palco');
  const consulta = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
  const FIM = 0.9; // o desenho termina aqui; o resto da rolagem mantém o quadro completo
  const FASES = [0.28, 0.52, 0.76];
  let quadro = 0;

  const atualizar = () => {
    quadro = 0;
    const topo = parseFloat(getComputedStyle(palco).top) || 0;
    const percurso = trilho.offsetHeight - palco.offsetHeight;
    const bruto = percurso > 0 ? (topo - trilho.getBoundingClientRect().top) / percurso : 1;
    const p = Math.min(1, Math.max(0, bruto / FIM));
    secao.style.setProperty('--p', p.toFixed(4));
    secao.dataset.fase = String(1 + FASES.filter((limite) => p >= limite).length);
    secao.toggleAttribute('data-completo', p >= 0.995);
    if (p >= 0.995) operacao.demonstrar();
  };
  const agendar = () => { if (!quadro) quadro = requestAnimationFrame(atualizar); };

  const ligar = () => {
    secao.setAttribute('data-pin', '');
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    atualizar();
  };
  const desligar = () => {
    window.removeEventListener('scroll', agendar);
    window.removeEventListener('resize', agendar);
    secao.removeAttribute('data-pin');
    secao.removeAttribute('data-fase');
    secao.removeAttribute('data-completo');
    secao.style.removeProperty('--p');
  };
  const decidir = () => (consulta.matches ? ligar() : desligar());
  consulta.addEventListener('change', decidir);
  decidir();
  // sem rolagem presa (celular, movimento reduzido): a demonstração começa quando o desenho aparece
  new IntersectionObserver((entradas) => {
    if (!consulta.matches && entradas.some((e) => e.isIntersecting)) operacao.demonstrar();
  }, { threshold: 0.5 }).observe(secao.querySelector('.cena'));
}
