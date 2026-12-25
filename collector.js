'use strict';
(() => {
 const navigate=name=>{const el=document.querySelector('#nav [data-tab="'+name+'"]');if(el){el.click();document.querySelector('#nav').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});el.focus({preventScroll:true})}};
 document.querySelector('#hero-binder').addEventListener('click',()=>navigate('vault'));
 document.querySelector('#hero-hunt').addEventListener('click',()=>navigate('missing'));
 // Preserve the exact inventory and all original render behavior. Only decorate displayed records.
 const previous=render;
 render=function(){previous();document.querySelectorAll('#cards .record').forEach(el=>{const button=el.querySelector('[data-edit]');const r=rows.find(x=>x.id===button?.dataset.edit);if(!r)return;el.classList.toggle('not-owned',!r.qty);el.classList.toggle('holo-print',/holo|rare|full art|alternate art|rainbow|gold/i.test(r.finish||'')&&!/non.?holo/i.test(r.finish||''));el.classList.toggle('personal-art',r.cat==='Art gallery');const p=el.querySelector('.placeholder');if(p&&!p.querySelector('.art-unavailable'))p.insertAdjacentHTML('beforeend','<span class="art-unavailable">ARTWORK NOT LINKED</span>');});};
 render();
})();
