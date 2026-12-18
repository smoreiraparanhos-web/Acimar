// Menu de tela cheia em telas estreitas.
export function iniciarMenu() {
  const cabecalho = document.querySelector('[data-cabecalho]');
  const botao = cabecalho?.querySelector('[data-menu-botao]');
  const painel = cabecalho?.querySelector('[data-menu-painel]');
  if (!botao || !painel) return;

  const texto = botao.querySelector('.abrir-texto');
  const estreito = matchMedia('(max-width: 900px)');
  const main = document.querySelector('main');
  const rodape = document.querySelector('footer');

  const definir = (aberto) => {
    cabecalho.classList.toggle('aberto', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    texto.textContent = aberto ? 'Fechar' : 'Menu';
    document.body.style.overflow = aberto ? 'hidden' : '';
    // Com o menu aberto, o restante da página sai da ordem de foco.
    [main, rodape].forEach((el) => el && (el.inert = aberto));
    if (aberto) {
      cabecalho.style.setProperty('--cab-real', `${Math.round(cabecalho.getBoundingClientRect().bottom)}px`);
    }
  };

  botao.addEventListener('click', () => definir(botao.getAttribute('aria-expanded') !== 'true'));
  painel.addEventListener('click', (e) => {
    if (e.target.closest('a')) definir(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') {
      definir(false);
      botao.focus();
    }
  });
  estreito.addEventListener('change', () => definir(false));
}
