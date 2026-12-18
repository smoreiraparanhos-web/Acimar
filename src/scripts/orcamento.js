// Ficha de orçamento: monta a mensagem com os campos preenchidos, mostra o
// resultado na própria ficha e abre a conversa no WhatsApp. Quem está no
// computador sem WhatsApp pode copiar a mensagem.
export function iniciarOrcamento() {
  const ficha = document.querySelector('[data-orcamento]');
  if (!ficha) return;
  const resumo = ficha.querySelector('[data-resumo]');
  const botaoCopiar = ficha.querySelector('[data-copiar]');
  const status = ficha.querySelector('[data-copia-status]');
  const grupoServicos = ficha.querySelector('#f-servicos');
  const caixas = [...ficha.querySelectorAll('input[name="servicos"]')];
  const dataVisita = ficha.elements.data;
  const { numero, saudacao } = ficha.dataset;
  const obrigatorios = [...ficha.querySelectorAll('[required]')];

  // A visita não pode ser sugerida para uma data passada.
  const hoje = new Date();
  hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
  dataVisita.min = hoje.toISOString().slice(0, 10);

  // Links de área (cartões das especialidades) já chegam com os serviços da área marcados.
  document.addEventListener('click', (evento) => {
    const link = evento.target.closest?.('a[data-area]');
    if (!link) return;
    caixas.forEach((c) => { c.checked = c.dataset.area === link.dataset.area; });
    marcarServicos(false);
    atualizar();
  });

  const valor = (nome) => {
    const campo = ficha.elements[nome];
    return (campo?.value ?? '').trim().replace(/\s+\n/g, '\n');
  };
  const servicos = () => caixas.filter((c) => c.checked).map((c) => c.value);

  const visita = () => {
    const partes = [];
    if (valor('data')) partes.push(valor('data').split('-').reverse().join('/'));
    if (valor('periodo') && valor('periodo') !== 'Qualquer horário') partes.push(valor('periodo').toLowerCase());
    return partes.join(', ');
  };

  const mensagem = () => {
    const linhas = [
      saudacao,
      '',
      `Nome: ${valor('nome') || '—'}`,
      `Cliente: ${valor('cliente')}`,
      `Serviços: ${servicos().join('; ') || '—'}`,
      `Situação: ${valor('situacao')}`,
    ];
    if (visita()) linhas.push(`Visita técnica sugerida: ${visita()}`);
    if (valor('cidade')) linhas.push(`Cidade: ${valor('cidade')}`);
    linhas.push(`Descrição: ${valor('descricao') || '—'}`);
    return linhas.join('\n');
  };

  const marcarErro = (campo, comErro) => {
    campo.setAttribute('aria-invalid', String(comErro));
    const erro = document.getElementById(`${campo.id}-erro`);
    if (erro) erro.hidden = !comErro;
  };
  const marcarServicos = (comErro) => marcarErro(grupoServicos, comErro);

  const atualizar = () => {
    resumo.value = mensagem();
    status.textContent = '';
  };

  ficha.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) marcarErro(e.target, false);
    if (e.target.name === 'servicos' && servicos().length) marcarServicos(false);
    atualizar();
  });
  ficha.addEventListener('change', atualizar);

  // Confere os campos obrigatórios e leva o foco ao primeiro com problema.
  const valida = () => {
    const vazios = obrigatorios.filter((c) => !c.value.trim());
    obrigatorios.forEach((c) => marcarErro(c, vazios.includes(c)));
    const semServico = !servicos().length;
    marcarServicos(semServico);
    const invalidos = [...vazios, ...(semServico ? [caixas[0]] : [])].sort((a, b) =>
      (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    invalidos[0]?.focus();
    return !invalidos.length;
  };

  ficha.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!valida()) return;
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem())}`;
    window.open(url, '_blank', 'noopener');
  });

  if (navigator.clipboard && window.isSecureContext) {
    botaoCopiar.hidden = false;
    botaoCopiar.addEventListener('click', async () => {
      if (!valida()) return;
      try {
        await navigator.clipboard.writeText(mensagem());
        status.textContent = 'Mensagem copiada. Cole no canal de sua preferência.';
      } catch {
        status.textContent = 'Não foi possível copiar. Selecione o texto da mensagem acima.';
      }
    });
  }

  ficha.hidden = false;
  atualizar();
}
