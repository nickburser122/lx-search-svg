(() => {
  const field = document.getElementById('search-input');
  const examples = document.querySelector('.examples');
  examples.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    field.value = button.textContent;
    if (!matchMedia('(pointer: coarse)').matches) field.focus({preventScroll:true});
    field.dispatchEvent(new Event('input',{bubbles:true}));
  });
  const placeholder = field.placeholder;
  function fitHint(){
    const width = field.clientWidth;
    field.placeholder = width < 202 ? 'Search meds…' : width < 290 ? 'Search medications…' : width < 450 ? 'Search name or ingredient…' : placeholder;
  }
  fitHint();
  if ('ResizeObserver' in window) new ResizeObserver(fitHint).observe(field);
  const title = document.querySelector('.title');
  const home = document.createElement('a');
  home.href = location.pathname;
  home.setAttribute('aria-label','Lx Search home — reset search and filters');
  home.title = 'Reset search and filters';
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'back-search';
  back.hidden = true;
  back.title = 'Return to search';
  back.setAttribute('aria-label',back.title);
  back.innerHTML = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l7-7 7 7M12 5v15"/></svg>';
  document.body.append(back);
  back.addEventListener('click', () => {
    window.scrollTo({top:0,behavior:'instant'});
    field.focus({preventScroll:true});
    field.select();
  });
  function updateMode(){
    if(document.body.classList.contains('browsing')){
      if (!home.isConnected) { home.append(...title.childNodes); title.append(home); }
    } else if (home.isConnected) home.replaceWith(...home.childNodes);
  }
  updateMode();
  new MutationObserver(updateMode).observe(document.body,{attributes:true,attributeFilter:['class']});
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    back.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
  },{rootMargin:'160px 0px 0px'}).observe(field);
  const toolbar = document.querySelector('.results-toolbar');
  if (toolbar && 'IntersectionObserver' in window) {
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden','true');
    sentinel.style.cssText = 'height:1px;margin-bottom:-1px;pointer-events:none';
    toolbar.parentNode.insertBefore(sentinel, toolbar);
    new IntersectionObserver(entries => {
      const entry = entries[0];
      toolbar.classList.toggle('stuck', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    }).observe(sentinel);
  }
})();
