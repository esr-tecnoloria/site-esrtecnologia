// Wizard de orçamento: 3 passos, sem dependências.
// Envio: se data-endpoint estiver preenchido no .wizard, faz POST JSON para ele
// (Web3Forms, Formspree ou endpoint próprio). Sem endpoint, abre o e-mail do
// visitante com a mensagem já montada para data-email.
(function () {
  const raiz = document.querySelector('.wizard');
  if (!raiz) return;

  const form = raiz.querySelector('form');
  const etapas = [...form.querySelectorAll('.wizard__etapa')];
  const rotuloPasso = form.querySelector('.wizard__passo');
  const barra = form.querySelector('.wizard__barra span');
  const erro = form.querySelector('.wizard__erro');
  const bVoltar = form.querySelector('[data-acao="voltar"]');
  const bAvancar = form.querySelector('[data-acao="avancar"]');
  const bEnviar = form.querySelector('[data-acao="enviar"]');
  const fim = raiz.querySelector('.wizard__fim');
  const total = etapas.length;
  let atual = 0;

  function mostrar(i, focar) {
    atual = i;
    etapas.forEach((e, n) => { e.hidden = n !== i; });
    rotuloPasso.textContent = `Passo ${i + 1} de ${total}`;
    barra.style.width = `${((i + 1) / total) * 100}%`;
    bVoltar.hidden = i === 0;
    bAvancar.hidden = i === total - 1;
    bEnviar.hidden = i !== total - 1;
    erro.textContent = '';
    if (focar) {
      const alvo = etapas[i].querySelector('textarea, input:not([type=checkbox]):not([type=radio])') || etapas[i].querySelector('legend');
      alvo.focus({ preventScroll: true });
      raiz.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function validar(i) {
    const e = etapas[i];
    if (i === 0 && !e.querySelector('input[name="tipo"]:checked')) {
      return falhar('Escolha pelo menos uma opção.', e.querySelector('input[name="tipo"]'));
    }
    if (i === 1) {
      const d = form.descricao;
      if (d.value.trim().length < 20) return falhar('Conte um pouco mais sobre o projeto (pelo menos uma ou duas frases).', d);
    }
    if (i === 2) {
      if (!form.nome.value.trim()) return falhar('Informe o seu nome.', form.nome);
      if (!form.email.checkValidity() || !form.email.value.trim()) return falhar('Informe um e-mail válido. É para ele que mandamos o orçamento.', form.email);
      const dig = form.whatsapp.value.replace(/\D/g, '');
      if (dig && (dig.length < 10 || dig.length > 13)) return falhar('Confira o número de WhatsApp, com DDD.', form.whatsapp);
    }
    return true;
  }

  function falhar(msg, campo) {
    erro.textContent = msg;
    if (campo) campo.focus();
    return false;
  }

  bAvancar.addEventListener('click', () => { if (validar(atual)) mostrar(atual + 1, true); });
  bVoltar.addEventListener('click', () => mostrar(atual - 1, true));

  // Enter num campo de linha única avança em vez de enviar o formulário inteiro.
  form.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && ev.target.tagName === 'INPUT' && atual < total - 1) {
      ev.preventDefault();
      bAvancar.click();
    }
  });

  // Máscara leve para celular brasileiro.
  form.whatsapp.addEventListener('input', (ev) => {
    const d = ev.target.value.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) ev.target.value = d.length ? `(${d}` : '';
    else if (d.length <= 6) ev.target.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    else if (d.length <= 10) ev.target.value = `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    else ev.target.value = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  });

  function dados() {
    return {
      nome: form.nome.value.trim(),
      email: form.email.value.trim(),
      whatsapp: form.whatsapp.value.trim(),
      tipo: [...form.querySelectorAll('input[name="tipo"]:checked')].map((c) => c.value).join(', '),
      fase: (form.querySelector('input[name="fase"]:checked') || {}).value || '',
      prazo: form.prazo.value,
      descricao: form.descricao.value.trim(),
    };
  }

  function texto(d) {
    return [
      `Nome: ${d.nome}`,
      `E-mail: ${d.email}`,
      `WhatsApp: ${d.whatsapp || '-'}`,
      `Tipo: ${d.tipo}`,
      `Fase: ${d.fase || '-'}`,
      `Prazo: ${d.prazo || '-'}`,
      '',
      d.descricao,
    ].join('\n');
  }

  function concluir(d) {
    form.hidden = true;
    fim.querySelector('[data-campo="email"]').textContent = d.email;
    fim.hidden = false;
    fim.focus();
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!validar(atual)) return;
    if (form.site.value) return; // isca anti-robô preenchida

    const d = dados();
    const endpoint = raiz.dataset.endpoint;

    if (!endpoint) {
      const assunto = encodeURIComponent(`Orçamento: ${d.tipo}`);
      window.location.href = `mailto:${raiz.dataset.email}?subject=${assunto}&body=${encodeURIComponent(texto(d))}`;
      concluir(d);
      return;
    }

    bEnviar.disabled = true;
    bEnviar.textContent = 'Enviando…';
    try {
      const corpo = {
        ...d,
        subject: `Orçamento pelo site: ${d.tipo}`,
        from_name: 'Site ESR Tecnologia',
        replyto: d.email,
        mensagem: texto(d),
      };
      if (raiz.dataset.accessKey) corpo.access_key = raiz.dataset.accessKey;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(corpo),
      });
      if (!res.ok) throw new Error(String(res.status));
      concluir(d);
    } catch (_) {
      erro.innerHTML = '';
      erro.append('Não conseguimos enviar agora. Tente de novo ou ');
      const a = document.createElement('a');
      a.href = `mailto:${raiz.dataset.email}?subject=${encodeURIComponent('Orçamento pelo site')}&body=${encodeURIComponent(texto(d))}`;
      a.textContent = 'mande por e-mail';
      erro.append(a, '.');
    } finally {
      bEnviar.disabled = false;
      bEnviar.textContent = 'Receber meu orçamento';
    }
  });

  mostrar(0, false);
})();
