window.createLxStream = ({resultsList,resultsTableBody,loadMoreBtn,buildResultFragment,updateEngineAwareGlyphs,updatePinButtonsInResults,bucketForName,jumpToLetter}) => {
  const rail = document.getElementById('az-rail');
  const mobile = document.getElementById('az-rail-mobile');
  const toolbar = document.querySelector('.results-toolbar');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = 'alphabet';
  trigger.setAttribute('aria-label','Jump to letter');
  trigger.setAttribute('aria-haspopup','dialog');
  toolbar.querySelector('.toolbar-controls').prepend(trigger);
  const sheet = document.createElement('dialog');
  sheet.id = 'letter-sheet';
  sheet.setAttribute('aria-labelledby','letter-title');
  sheet.innerHTML = '<header><h2 id="letter-title">Jump to letter</h2><button type="button" aria-label="Close">×</button></header><p></p>';
  sheet.append(mobile);
  const bubble = document.createElement('div');
  bubble.id = 'letter-preview';
  bubble.setAttribute('aria-hidden','true');
  bubble.innerHTML = '<b></b><span></span>';
  document.body.append(sheet,bubble);
  trigger.onclick = () => {
    sheet.showModal();
    sheet.querySelector('.is-current')?.focus({preventScroll:true});
  };
  sheet.querySelector('button').onclick = () => sheet.close();
  sheet.onclick = e => {
    const box=sheet.getBoundingClientRect();
    if(e.target===sheet && (e.clientY<box.top || e.clientY>box.bottom || e.clientX<box.left || e.clientX>box.right)) sheet.close();
  };
  mobile.addEventListener('click',e=>{if(e.target.closest('button:enabled')) sheet.close()});
  let pages=[], live=new Set(), list, rows, table, sorted, frame=0, current, buttons, active, drag;
  const rect = el => el.getBoundingClientRect();
  const top = page => rect(page.first).top;
  function hide(){
    active?.classList.remove('previewing');
    active=null;
    bubble.classList.remove('show');
  }
  function preview(button){
    if(!button || button.disabled) return hide();
    if(active===button) return;
    const box=rect(button);
    active?.classList.remove('previewing');
    active=button;
    button.classList.add('previewing');
    bubble.firstChild.textContent=button.dataset.letter;
    bubble.lastChild.textContent=button.dataset.total+(button.dataset.total==='1'?' result':' results');
    bubble.style.transform=`translate3d(${Math.round(box.left-26)}px,${Math.round(box.top+box.height/2)}px,0) translate(-100%,-50%)`;
    bubble.classList.add('show');
  }
  rail.addEventListener('pointerover',e=>{if(!drag && e.pointerType==='mouse') preview(e.target.closest('button'))});
  rail.onpointerleave=()=>{if(!drag) hide()};
  rail.onfocusin=e=>preview(e.target.closest('button'));
  rail.onfocusout=hide;
  function scrub(e){
    const box=rect(rail);
    const y=e.clientY-box.top-8;
    const index=Math.min(rail.children.length-1,Math.max(0,Math.floor(y/(box.height-16)*rail.children.length)));
    preview(rail.children[index]);
  }
  rail.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    drag=e.pointerId;
    rail.setPointerCapture(drag);
    scrub(e);
  };
  rail.onpointermove=e=>{if(drag===e.pointerId) scrub(e)};
  rail.onpointerup=e=>{
    if(drag!==e.pointerId) return;
    const letter=active?.dataset.letter;
    drag=null;
    hide();
    if(letter) jumpToLetter(letter);
  };
  rail.onlostpointercapture=()=>{drag=null;hide()};
  rail.addEventListener('click',e=>{if(e.detail) e.stopPropagation()});
  function mark(letter){
    if(current===letter) return;
    current=letter;
    trigger.textContent=letter || 'A–Z';
    for(const b of buttons){
      const selected=b.dataset.letter===letter;
      b.classList.toggle('is-current',selected);
      if(selected) b.setAttribute('aria-current','location');
      else b.removeAttribute('aria-current');
    }
  }
  function spacer(height){
    const el=document.createElement(table?'tr':'li');
    el.className='stream-space';
    el.setAttribute('aria-hidden','true');
    el.style.height=height+'px';
    if(table) el.insertCell().colSpan=6;
    return el;
  }
  function mount(page){
    if(!page || live.has(page)) return;
    const fragment=buildResultFragment(page.start,page.end,table,sorted,false);
    updatePinButtonsInResults(fragment);
    updateEngineAwareGlyphs(fragment);
    const slot=page.first;
    page.first=fragment.firstElementChild;
    page.items=Array.from(fragment.children).filter(el=>el.hasAttribute('data-item-id'));
    page.items.forEach((el,i)=>{
      el.dataset.position=page.start+i;
      if(!table){
        el.setAttribute('aria-posinset',page.start+i+1);
        el.setAttribute('aria-setsize',rows.length);
      }
    });
    slot.replaceWith(fragment);
    live.add(page);
  }
  function release(page,height){
    const next=pages[page.index+1]?.first;
    const range=document.createRange();
    range.setStartBefore(page.first);
    if(next) range.setEndBefore(next);
    else range.setEndAfter(list.lastElementChild);
    if(range.intersectsNode(document.activeElement) && list.contains(document.activeElement)) return;
    range.deleteContents();
    page.first=spacer(height);
    list.insertBefore(page.first,next||null);
    page.items=null;
    live.delete(page);
  }
  function schedule(){if(pages.length && !frame) frame=requestAnimationFrame(draw)}
  function draw(){
    frame=0;
    const h=innerHeight;
    const line=toolbar.offsetHeight+54;
    let lo=0,hi=pages.length;
    while(lo+1<hi){
      const mid=(lo+hi)>>1;
      if(top(pages[mid])<=line) lo=mid;
      else hi=mid;
    }
    const center=pages[lo];
    if(rows!==allMatchingResults) return;
    if(!live.has(center)){mount(center);schedule();return}
    if(sorted && !rail.hidden && rows===allMatchingResults){
      let item=center.items[0];
      for(const row of center.items){if(rect(row).top<=line) item=row;else break}
      if(item) mark(bucketForName(rows[+item.dataset.position].item.name));
    }
    const overscan=Math.max(1050,h*1.65);
    for(let i=lo+1;i<pages.length && top(pages[i])<h+overscan;i++){
      if(!live.has(pages[i])){mount(pages[i]);schedule();return}
    }
    for(let i=lo-1;i>=0 && top(pages[i+1])>-overscan;i--){
      if(live.has(pages[i])) continue;
      const before=top(center);
      mount(pages[i]);
      const shift=top(center)-before;
      if(Math.abs(shift)>.5) window.scrollBy({top:shift,behavior:'instant'});
      schedule();return;
    }
    for(const page of live){
      if(Math.abs(page.index-lo)<=2) continue;
      const start=top(page);
      const end=pages[page.index+1]?top(pages[page.index+1]):rect(list).bottom;
      if(end < -overscan*2 || start>h+overscan*2) release(page,end-start);
    }
  }
  function jump(index){
    const page=pages.find(p=>index>=p.start && index<p.end);
    if(!page) return;
    mount(page);
    const item=page.items[index-page.start];
    const delta=rect(item).top-toolbar.offsetHeight-46;
    const near=Math.abs(delta)<innerHeight*1.4;
    window.scrollBy({top:delta,behavior:near&&!reduced.matches?'smooth':'instant'});
    item.focus({preventScroll:true});
    if(!reduced.matches) item.animate?.([{backgroundColor:'var(--soft)'},{backgroundColor:'var(--surface)'}],{duration:470});
    mark(bucketForName(rows[index].item.name));
    schedule();
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=0;
    hide();
    if(sheet.open) sheet.close();
    trigger.hidden=true;
    pages=[];
    live.clear();
    list?.replaceChildren();
    rows=null;
  }
  function start(data,compact,mode){
    rows=data;
    table=compact;
    sorted=mode.startsWith('name-');
    list=table?resultsTableBody:resultsList;
    loadMoreBtn.style.display='none';
    trigger.hidden=rail.hidden;
    sheet.querySelector('p').textContent=sorted?`${rows.length.toLocaleString()} results · ${mode==='name-desc'?'Z to A':'A to Z'}`:'Choosing a letter sorts results A to Z.';
    buttons=[...rail.children,...mobile.children];
    current=undefined;
    mark(null);
    const size=table?16:7;
    const fragment=document.createDocumentFragment();
    for(let start=0;start<rows.length;start+=size){
      const end=Math.min(rows.length,start+size);
      const first=spacer((end-start)*(table?(innerWidth<720?74:55):innerWidth<769?180:245));
      fragment.append(first);
      pages.push({start,end,first,index:pages.length});
    }
    list.replaceChildren(fragment);
    mount(pages[0]);
    schedule();
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  if(window.ResizeObserver) {
    const observer=new ResizeObserver(schedule);
    observer.observe(resultsList);
    observer.observe(resultsTableBody);
  }
  return {start,stop,jump};
};
