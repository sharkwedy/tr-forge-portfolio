(() => {
  const root = document.querySelector('[data-islands-review]');
  if (!root) return;
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const ipadDesktop = (/Macintosh/i.test(ua) || platform === 'MacIntel') && Number(navigator.maxTouchPoints) > 1;
  const device = /Android/i.test(ua) ? 'android' : (/\b(?:iPhone|iPad|iPod)\b/i.test(ua) || ipadDesktop) ? 'ios' : null;
  if (!device) return;
  const official = {
    android: 'https://play.google.com/store/apps/details?id=br.com.thalesmelo.isisislands&hl=pt-BR&gl=BR',
    ios: 'https://apps.apple.com/br/app/id6844061278?action=write-review'
  };
  const link = root.querySelector('a[data-review-platform="' + device + '"]');
  if (link && link.href === official[device]) window.location.replace(official[device]);
})();
