'use strict';
(() => {
  const root=document.documentElement, themeButton=document.getElementById('theme-toggle'), soundButton=document.getElementById('sound-toggle');
  const pref=(key,fallback)=>{try{return localStorage.getItem(key)||fallback}catch{return fallback}};
  const setPref=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
  let theme=pref('payday-theme','day')==='rocket'?'rocket':'day', enabled=pref('payday-sfx','on')==='on';
  const cues=Object.fromEntries(Object.entries(PAYDAY_CUES).map(([name,src])=>{const a=new Audio(src);a.preload='auto';a.volume=name==='click'?.32:.55;return [name,a]}));
  function play(name){if(!enabled)return;try{const a=cues[name];if(name!=='click'){cues.click.pause();cues.click.currentTime=0;}if(name==='click'&&(!cues.complete.paused||!cues.add.paused))return;a.currentTime=0;a.play().catch(()=>{});}catch{}}
  function updateTheme(){root.dataset.theme=theme;themeButton.setAttribute('aria-pressed',theme==='rocket');themeButton.textContent=theme==='rocket'?'☀ Day mode':'☾ Rocket mode';document.querySelector('meta[name="theme-color"]').content=theme==='rocket'?'#171219':'#f3e4c8';const art=document.querySelector('.hero-art');art?.setAttribute('aria-label',theme==='rocket'?'Retro handheld command station with red and green console lighting':'Illustrated lucky cats with golden coins');const title=document.querySelector('.hero-copy .eyebrow');if(title)title.innerHTML='<span class="signal"></span> '+(theme==='rocket'?'ROCKET COLLECTION TERMINAL':'MEOWTH COLLECTION');}
  function updateSound(){soundButton.setAttribute('aria-pressed',enabled);soundButton.textContent=enabled?'♪ Sound on':'♪ Sound off';}
  themeButton.addEventListener('click',()=>{theme=theme==='rocket'?'day':'rocket';setPref('payday-theme',theme);updateTheme();});
  soundButton.addEventListener('click',()=>{enabled=!enabled;setPref('payday-sfx',enabled?'on':'off');updateSound();if(enabled)play('click');else Object.values(cues).forEach(a=>a.pause());});
  document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!e.isTrusted||!b||b.disabled||b===soundButton||b.type==='submit'&&b.closest('form'))return;play('click');},true);
  function snapshot(list){const counts=new Map(), groups=new Map();function add(key,r){if(!groups.has(key))groups.set(key,new Map());groups.get(key).set(r.id,Number(r.qty)||0);}
    for(const r of list){counts.set(r.id,Number(r.qty)||0);if(r.goal!=='Target')continue;add('Master checklist',r);if(r.cat)add(r.cat+' checklist',r);if(r.set&&r.set!=='Unknown')add(r.set+' set',r);}
    return {counts,groups};}
  function completed(before,after){return [...after.groups].filter(([name,now])=>{const old=before.groups.get(name);return old&&now.size===old.size&&now.size>0&&[...now.keys()].every(id=>old.has(id))&&[...old.values()].some(q=>q<=0)&&[...now.values()].every(q=>q>0);}).map(([name])=>name);}
  let previous=snapshot(rows), timer;
  function celebrate(names){const el=document.getElementById('milestone-alert');el.textContent='★ KNOWN CHECKLIST COMPLETE! '+names.join(' · ');el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,6500);}
  const originalSave=save;
  save=function(options){const success=originalSave();if(!success)return success;const after=snapshot(rows),added=[...after.counts].some(([id,q])=>q>(previous.counts.get(id)||0)),done=completed(previous,after);previous=after;if(!options?.silent&&added){if(done.length){celebrate(done);play('complete');}else play('add');}return success;};
  updateTheme();updateSound();
})();
