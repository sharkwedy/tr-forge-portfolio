(() => {
  const input=document.querySelector('#catalog-search');
  if (!input) return;
  const entries=Array.from(document.querySelectorAll('[data-product]'));
  const count=document.querySelector('#search-result');
  const plain=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  input.addEventListener('input',()=>{
    const q=plain(input.value.trim());
    let visible=0;
    for (const entry of entries) {
      const match=plain(entry.dataset.search||'').includes(q);
      entry.hidden=!match;
      if (match) visible++;
    }
    if(count) count.textContent=q ? (visible===1?'1 projeto encontrado':visible+' projetos encontrados') : '';
  });
})();
