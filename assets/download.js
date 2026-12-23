(() => {
  const root=document.querySelector('[data-download-page]');
  if(!root) return;
  const ua=navigator.userAgent || '';
  const platform=navigator.platform || '';
  // iPadOS may request a desktop-class Mac Safari user-agent. Touch count is
  // inspected locally only, never saved/transmitted; desktops never redirect.
  const ipadDesktop=(/Macintosh/i.test(ua)||platform==='MacIntel') && Number(navigator.maxTouchPoints)>1;
  const device=/Android/i.test(ua)?'android':(/\b(?:iPhone|iPad|iPod)\b/i.test(ua)||ipadDesktop)?'ios':null;
  if(!device || (root.dataset.autoRedirect!=='all' && !ipadDesktop)) return;
  const anchor=root.querySelector('a[data-download-platform="'+device+'"]');
  if(!anchor) return;
  const destination=new URL(anchor.href);
  if(destination.protocol!=='https:' || destination.username || destination.password || destination.port || destination.hash) return;
  const beta=root.dataset.channel==='beta';
  const trusted=device==='android'
    ? destination.hostname==='play.google.com' && (beta
      ? /^\/apps\/testing\/[a-zA-Z0-9_.]+$/.test(destination.pathname) && !destination.search
      : destination.pathname==='/store/apps/details' && /^[a-zA-Z0-9_.]+$/.test(destination.searchParams.get('id')||'') && [...destination.searchParams.keys()].every(k=>k==='id'))
    : beta ? destination.hostname==='testflight.apple.com' && /^\/join\/[A-Za-z0-9]+$/.test(destination.pathname) && !destination.search
    : destination.hostname==='apps.apple.com' && /^\/br\/app\/id\d+$/.test(destination.pathname) && !destination.search;
  if(trusted) window.location.replace(destination.href);
})();
