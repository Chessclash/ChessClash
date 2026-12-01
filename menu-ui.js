/* Chess Clash 24 – small UI enhancements, preserves the existing game engine. */
(()=>{
 'use strict';
 const buttons=[...document.querySelectorAll('.cc-organized-menu .cc-switch-btn')];
 const groups=[...document.querySelectorAll('.cc-organized-menu [data-cc-group]')];
 function syncAria(){
  const active=buttons.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.ccSection||'play';
  for(const g of groups){const shown=g.dataset.ccGroup===active&&!document.body.classList.contains('cc-in-subpage');g.setAttribute('aria-hidden',String(!shown));}
 }
 buttons.forEach((b,index)=>{
  b.addEventListener('keydown',event=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
   event.preventDefault();
   const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
   buttons[next].focus();buttons[next].click();
  });
  b.addEventListener('click',()=>queueMicrotask(syncAria));
 });
 // The existing menu links handle navigation. This only preselects the correct opponent.
 document.querySelectorAll('[data-cc-opponent]').forEach(b=>b.addEventListener('click',()=>{
  const mode=b.dataset.ccOpponent;
  if((mode==='online'||mode==='bot')&&typeof selectOpponent==='function'){
   try{selectOpponent(mode);if(typeof selectPlayVariant==='function')selectPlayVariant('classic');}catch(e){console.warn('Chess Clash: Spielauswahl nicht geändert',e);}
  }
 }));
 const trail=document.getElementById('ccNavigationTrail');
 if(trail){new MutationObserver(syncAria).observe(document.body,{attributes:true,attributeFilter:['class']});}
 syncAria();
})();
