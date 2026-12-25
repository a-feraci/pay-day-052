'use strict';
(() => {
  const root=document.documentElement, themeButton=document.getElementById('theme-toggle'), soundButton=document.getElementById('sound-toggle');
  const pref=(key,fallback)=>{try{return localStorage.getItem(key)||fallback}catch{return fallback}};
  const setPref=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
  let theme=pref('payday-theme','day')==='rocket'?'rocket':'day', enabled=pref('payday-sfx','off')==='on';
  const cues=Object.fromEntries(Object.entries(PAYDAY_CUES).map(([name,src])=>{const a=new Audio(src);a.preload='auto';a.volume=name==='click'?.32:.55;return [name,a]}));
  function play(name){if(!enabled)return;try{const a=cues[name];if(name!=='click'){cues.click.pause();cues.click.currentTime=0;}if(name==='click'&&(!cues.complete.paused||!cues.add.paused))return;a.currentTime=0;a.play().catch(()=>{});}catch{}}
  function updateTheme(){root.dataset.theme=theme;themeButton.setAttribute('aria-pressed',theme==='rocket');themeButton.textContent=theme==='rocket'?'☀ Day mode':'☾ Rocket mode';document.querySelector('meta[name="theme-color"]').content=theme==='rocket'?'#171219':'#a83b32';drawHero();}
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
  // Original pixel illustration, drawn on a 160×100 integer grid; no game sprite assets.
  function drawHero(){
    const c=document.getElementById('pixel-hero'),g=c.getContext('2d');if(!g)return;
    g.imageSmoothingEnabled=false;
    const night=theme==='rocket', pal={sky:night?'#211523':'#a93b34',stripe:night?'#38202d':'#be5140',floor:night?'#140f19':'#71332d',grid:night?'#462831':'#975147',ink:'#29212a',gold:'#eab448',shine:'#fff0a4',cream:'#fff1cc',shadow:'#d8b794',red:'#c84542',dark:'#8f292f',white:'#fffaf0'};
    const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
    const polygon=(pts,col)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<pts.length;i++)i?g.lineTo(...pts[i]):g.moveTo(...pts[i]);g.closePath();g.fill();};
    rect(0,0,160,100,pal.sky);for(let y=0;y<72;y+=8)rect(0,y,160,1,pal.stripe);
    for(let x=0;x<160;x+=16)rect(x,0,1,72,pal.stripe);
    rect(0,73,160,27,pal.floor);for(let y=79;y<100;y+=7)rect(0,y,160,1,pal.grid);for(let x=-20;x<190;x+=17)polygon([[x,73],[x+1,73],[x+28,100],[x+26,100]],pal.grid);
    const coin=(x,y,s=1)=>{rect(x+2*s,y,7*s,11*s,pal.ink);rect(x,y+2*s,11*s,7*s,pal.ink);rect(x+2*s,y+s,7*s,9*s,pal.gold);rect(x+s,y+3*s,9*s,5*s,pal.gold);rect(x+3*s,y+2*s,s,5*s,pal.shine);rect(x+6*s,y+3*s,s,5*s,'#a56d32');};
    const star=(x,y)=>{rect(x,y-3,1,7,pal.shine);rect(x-3,y,7,1,pal.shine);};
    [ [14,17],[134,16],[118,27],[17,49],[145,56],[40,9] ].forEach(([x,y])=>star(x,y));
    // Arcade-vault stacks and collectible silhouettes.
    for(let i=0;i<4;i++){rect(9+i*2,69-i*3,25,21,pal.ink);rect(10+i*2,70-i*3,23,19,i%2?pal.gold:pal.shadow);rect(13+i*2,73-i*3,17,12,pal.dark);}
    for(let i=0;i<3;i++){rect(119+i*3,61+i*7,27,8,pal.ink);rect(120+i*3,62+i*7,25,6,pal.gold);rect(122+i*3,63+i*7,21,1,pal.shine);}
    // Sitting maneki-neko: stepped silhouette, ear interiors, raised paw and coin.
    const cat=[[55,32],[55,15],[60,15],[60,19],[65,19],[65,23],[85,23],[85,19],[90,19],[90,15],[95,15],[95,32],[100,32],[100,48],[97,48],[97,53],[92,53],[92,56],[99,56],[99,62],[103,62],[103,81],[98,81],[98,86],[57,86],[57,81],[52,81],[52,64],[55,64],[55,55],[61,55],[61,51],[53,51],[53,33]];
    polygon(cat,pal.ink);polygon([[57,33],[57,19],[60,19],[65,26],[85,26],[91,19],[93,19],[93,34],[97,34],[97,47],[94,51],[86,55],[86,58],[97,59],[100,65],[100,80],[96,83],[59,83],[55,79],[55,65],[58,58],[65,54],[57,50],[55,46],[55,36]],pal.cream);
    rect(59,23,3,7,pal.red);rect(89,23,3,7,pal.red);rect(57,48,5,3,pal.shadow);rect(91,48,5,3,pal.shadow);
    rect(62,38,5,2,pal.ink);rect(66,40,2,2,pal.ink);rect(83,38,5,2,pal.ink);rect(82,40,2,2,pal.ink);rect(74,43,3,2,pal.red);rect(74,45,1,3,pal.ink);rect(70,48,5,1,pal.ink);rect(75,48,5,1,pal.ink);rect(58,44,7,1,pal.shadow);rect(87,44,7,1,pal.shadow);
    rect(64,54,23,5,pal.red);rect(73,57,6,5,pal.gold);rect(75,60,2,2,pal.ink);
    rect(58,73,12,8,pal.shadow);rect(84,73,12,8,pal.shadow);rect(61,77,3,4,pal.cream);rect(91,77,3,4,pal.cream);
    // Left paw reaches up in a beckoning pose.
    polygon([[54,60],[47,60],[47,55],[43,55],[43,47],[40,47],[40,34],[43,34],[43,30],[52,30],[52,34],[56,34],[56,45],[52,45],[52,54],[57,54]],pal.ink);
    polygon([[52,57],[48,53],[46,48],[43,44],[43,35],[46,33],[50,33],[53,36],[53,43],[49,48],[50,53],[55,55]],pal.cream);rect(45,36,2,4,pal.shadow);rect(49,36,2,4,pal.shadow);
    coin(74,65,1.5);coin(35,78);coin(106,84);coin(126,40);coin(23,33);star(105,18);star(111,67);
    if(night){rect(137,4,15,19,pal.ink);rect(139,6,11,15,pal.red);rect(141,8,5,2,pal.ink);rect(141,8,2,10,pal.ink);rect(145,10,2,3,pal.ink);rect(143,12,3,2,pal.ink);rect(145,15,2,3,pal.ink);}
  }
  updateTheme();updateSound();
})();
