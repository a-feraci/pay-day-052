'use strict';
(() => {
 const scrollToCollection=()=>document.querySelector('#collection-start').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
 const navigate=name=>{const el=document.querySelector('#nav [data-tab="'+name+'"]');if(el){el.click();el.focus({preventScroll:true})}};
 document.querySelector('#nav').addEventListener('click',e=>{if(e.target.closest('button[data-tab]'))scrollToCollection()});
 document.querySelector('#hero-binder').addEventListener('click',()=>navigate('vault'));
 document.querySelector('#hero-hunt').addEventListener('click',()=>navigate('missing'));
 const previous=render;
 render=function(){previous();document.querySelectorAll('#nav button').forEach(el=>{if(el.classList.contains('active'))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});const lookup=new Map(rows.map(r=>[r.id,r]));document.querySelectorAll('#cards .record').forEach(el=>{const button=el.querySelector('[data-edit]');const r=lookup.get(button?.dataset.edit);if(!r)return;el.classList.toggle('not-owned',!r.qty);const treatment=printTreatment(r);if(treatment)el.classList.add(treatment);el.classList.toggle('personal-art',r.cat==='Art gallery');const p=el.querySelector('.placeholder');if(p&&!p.querySelector('.art-unavailable'))p.insertAdjacentHTML('beforeend','<span class="art-unavailable">ARTWORK NOT LINKED</span>');});};
 render();
})();
