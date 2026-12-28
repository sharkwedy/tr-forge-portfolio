(() => {
  const root = document.querySelector('[data-download-page]');
  if (!root) return;
  const beta = root.dataset.channel === 'beta';
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  // iPadOS may request a desktop-class Mac Safari user-agent.
  const ipadDesktop = (/Macintosh/i.test(ua) || platform === 'MacIntel') && Number(navigator.maxTouchPoints) > 1;
  const device = /Android/i.test(ua) ? 'android' : (/\b(?:iPhone|iPad|iPod)\b/i.test(ua) || ipadDesktop) ? 'ios' : null;
  function officialDestination(kind, fromBeta = beta, scope = root) {
    const anchor = scope.querySelector('a[data-download-platform="' + kind + '"]');
    if (!anchor) return null;
    let url;
    try { url = new URL(anchor.href); } catch (_) { return null; }
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash) return null;
    const trusted = kind === 'android'
      ? url.hostname === 'play.google.com' && (fromBeta
        ? /^\/apps\/testing\/[a-zA-Z0-9_.]+$/.test(url.pathname) && !url.search
        : url.pathname === '/store/apps/details' && /^[a-zA-Z0-9_.]+$/.test(url.searchParams.get('id') || '') && [...url.searchParams.keys()].every(k => k === 'id'))
      : fromBeta ? url.hostname === 'testflight.apple.com' && /^\/join\/[A-Za-z0-9]+$/.test(url.pathname) && !url.search
      : url.hostname === 'apps.apple.com' && /^\/br\/app\/id\d+$/.test(url.pathname) && !url.search;
    return trusted ? url : null;
  }

  // Public Android downloads without a confirmed Play Store listing offer
  // an opt-in interest form. The form never sends or saves the email on our site.
  if (!beta && !officialDestination('android')) {
    const card = [...root.querySelectorAll('.platform-card')].find(c => c.querySelector('.platform-head small')?.textContent.trim() === 'Android');
    const product = root.querySelector('.download-title h1')?.textContent.trim();
    if (card && product) {
      const desktopOnly = card.querySelector('.status')?.textContent.includes('Somente computador');
      const title = root.querySelector('.download-title p');
      const note = root.querySelector('.download-note');
      const status = card.querySelector('.status');
      const copy = card.querySelector('p');
      const unavailable = card.querySelector('.button.unavailable');
      if (title) title.textContent = 'Escolha sua plataforma. No Android, você pode solicitar acesso aos testes antes do lançamento público.';
      if (note) note.textContent = desktopOnly ? 'Este projeto é destinado a computadores. Você pode demonstrar interesse em uma futura versão Android.' : 'A versão pública para Android ainda não está disponível. Solicite acesso ao beta pelo WhatsApp; se o teste ainda não estiver aberto, registre seu interesse.';
      if (status) status.textContent = desktopOnly ? 'Interesse em versão Android' : 'Acesso antecipado · Beta';
      if (copy) copy.textContent = 'Informe o e-mail da conta Google que você usa na Play Store. A equipe TR Forge poderá incluir você no teste quando disponível.';
      if (unavailable) unavailable.remove();
      const form = document.createElement('form');
      form.className = 'beta-interest-form';
      const label = document.createElement('label');
      label.htmlFor = 'beta-google-email';
      label.textContent = 'Seu e-mail da Play Store';
      const email = document.createElement('input');
      email.id = 'beta-google-email';
      email.type = 'email';
      email.autocomplete = 'email';
      email.inputMode = 'email';
      email.placeholder = 'voce@gmail.com';
      email.maxLength = 254;
      email.required = true;
      email.pattern = '[^@ ]+@[^@ ]+[.][^@ ]+';
      email.title = 'Informe um e-mail completo, como nome@gmail.com.';
      email.setAttribute('aria-describedby', 'beta-interest-privacy');
      const privacy = document.createElement('p');
      privacy.id = 'beta-interest-privacy';
      privacy.className = 'beta-interest-privacy';
      privacy.textContent = 'Seu e-mail não é armazenado neste site. Ao continuar, o WhatsApp abrirá uma mensagem pronta para você conferir e enviar para a TR Forge. A solicitação não garante inclusão imediata.';
      const button = document.createElement('button');
      button.className = 'button primary beta-interest-submit';
      button.type = 'submit';
      button.textContent = 'Solicitar acesso pelo WhatsApp ↗';
      form.append(label, email, button, privacy);
      form.addEventListener('submit', event => {
        event.preventDefault();
        email.value = email.value.trim();
        if (!email.reportValidity()) return;
        const message = 'Oi! Tenho interesse em entrar no beta do ' + product + ' no Android. Meu e-mail da Play Store é: ' + email.value + '.';
        window.location.assign('https://wa.me/5551997776576?text=' + encodeURIComponent(message));
      });
      card.append(form);
      // The beta sibling page remains the single source of official links.
      // Never send the email in this fetch; it loads only public static markup.
      const betaPage = new URL('../beta/baixar/', window.location.href);
      fetch(betaPage.href, { credentials: 'omit' })
        .then(response => response.ok ? response.text() : '')
        .then(markup => {
          if (!markup) return;
          const betaDocument = new DOMParser().parseFromString(markup, 'text/html');
          const betaRoot = betaDocument.querySelector('[data-download-page][data-channel="beta"]');
          if (!betaRoot) return;
          const betaUrl = officialDestination('android', true, betaRoot);
          if (!betaUrl) return;
          const existing = document.createElement('a');
          existing.className = 'button ghost beta-existing-download';
          existing.href = betaUrl.href;
          existing.textContent = 'Já está no beta? Baixe aqui! ↗';
          card.append(existing);
        })
        .catch(() => { /* Keep the original beta navigation available. */ });
      if (device === 'android') root.classList.add('android-beta-view');
    }
  }
  // Keep official Android/iOS downloads and previously eligible testers on
  // the original verified destinations. Desktop users choose manually.
  if (!device || (root.dataset.autoRedirect !== 'all' && !ipadDesktop)) return;
  const destination = officialDestination(device);
  if (destination) window.location.replace(destination.href);
})();
