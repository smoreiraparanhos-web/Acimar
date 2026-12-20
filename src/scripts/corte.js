// Corte da instalação: transforma a rolagem em progresso (0 a 1) e o grava na
// variável --p da seção, que o CSS usa para desenhar cada sistema em sequência.
// A rolagem só fica "presa" em tela larga e com movimento permitido; nos
// demais casos o desenho aparece completo (o estado padrão do CSS).
export function iniciarCorte() {
  const secao = document.querySelector('[data-corte]');
  if (!secao) return;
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
}
