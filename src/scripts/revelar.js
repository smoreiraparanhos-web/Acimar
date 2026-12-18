// Marca com .visivel os blocos [data-revelar] quando entram na tela.
// O CSS só esconde o estado inicial com JavaScript ativo e sem pedido de
// movimento reduzido; nos demais casos, tudo aparece pronto.
export function iniciarRevelar() {
  const alvos = document.querySelectorAll('[data-revelar]');
  if (!alvos.length) return;
  if (!('IntersectionObserver' in window)) {
    alvos.forEach((el) => el.classList.add('visivel'));
    return;
  }
  const observador = new IntersectionObserver((entradas) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      entrada.target.classList.add('visivel');
      observador.unobserve(entrada.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
  alvos.forEach((el) => observador.observe(el));
}
