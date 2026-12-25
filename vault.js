'use strict';
/* Appearance treatments only: finish/rarity metadata, never a claim about condition. */
function printTreatment(r){
 if(r.cat==='Art gallery')return '';
 const finish=String(r.finish||'').toLowerCase(),rarity=String(r.rarity||'').toLowerCase();
 if(/gold|hyper rare/.test(finish+' '+rarity))return 'finish-gold';
 if(/rainbow|shiny|secret rare/.test(finish+' '+rarity))return 'finish-iridescent';
 if(/non[ -]?holo/.test(finish))return '';
 if(/holo|reverse|foil|stamped/.test(finish))return 'finish-foil';
 if(/illustration rare|art rare|full art|alternate art|double rare|ultra rare|special illustration|^gx$|^v(?:max|star)?$|^ex$/.test(finish+'')||/illustration rare|ultra rare|double rare|special illustration|secret rare/.test(rarity))return 'finish-rare';
 return '';
}
(() => {
const FAMILIES=['Meowth','Alolan Meowth','Galarian Meowth','Persian','Alolan Persian','Galarian Perrserker','Other / unknown'];
const sections=['All treasures',...FAMILIES.slice(0,6),'Cameos & trainers','Vintage & memorabilia','Custom art','Other / unknown'];
const VAULT_KEY='payday052-vault-v1';
function newSession(){return {id:crypto.randomUUID(),name:'Card show',budget:null}}
function validSession(s){return s&&typeof s.id==='string'&&typeof s.name==='string'&&(s.budget===null||Number.isFinite(s.budget)&&s.budget>=0)}
let session=newSession();try{const stored=JSON.parse(localStorage.getItem(VAULT_KEY));if(validSession(stored))session=stored}catch{}
function saveSession(){try{localStorage.setItem(VAULT_KEY,JSON.stringify(session));return true}catch{toast('Unable to save show settings. Export a backup.');return false}}
saveSession();
window.paydayVaultBackup=()=>({vault:{session}});
window.paydayVaultRestore=data=>{session=validSession(data.vault?.session)?data.vault.session:newSession();saveSession();selected.clear();page=0};
function family(r){
 if(r.cat==='Cameos')return 'Cameos & trainers';
 if(r.cat==='Vintage')return 'Vintage & memorabilia';
 if(r.cat==='Art gallery')return 'Custom art';
 if(r.cat==='Other')return 'Other / unknown';
 if(FAMILIES.includes(r.family))return r.family;
 const n=String(r.name||'').toLowerCase();
 if(/perrserker|ニャイキング|喵头目|喵頭目|나이킹|berserkatt|mauzinger/.test(n))return 'Galarian Perrserker';
 if(/alolan persian|アローラペルシアン|阿罗拉猫老大|阿羅拉貓老大/.test(n))return 'Alolan Persian';
 if(/alolan meowth|アローラニャース|阿罗拉喵喵|阿羅拉喵喵/.test(n))return 'Alolan Meowth';
 if(/galarian meowth|ガラルニャース|伽勒尔喵喵|伽勒爾喵喵/.test(n))return 'Galarian Meowth';
 if(/persian|ペルシアン|猫老大|貓老大|페르시온|snobilikat/.test(n))return 'Persian';
 if(/meowth|ニャース|喵喵|나옹|miaouss|mauzi/.test(n))return 'Meowth';
 return 'Other / unknown';
}
function tally(items){const target=items.filter(r=>r.goal==='Target');return {owned:items.filter(r=>r.qty>0).length,physical:items.reduce((n,r)=>n+r.qty,0),done:target.filter(r=>r.qty>0).length,total:target.length}}
const match=(r,q)=>[r.name,r.set,r.no,r.lang,r.finish,r.notes,r.creator,family(r)].join(' ').toLowerCase().includes(q.toLowerCase());
const attr=s=>esc(s);
const sectionItems=s=>rows.filter(r=>s==='All treasures'||family(r)===s);
let section='All treasures',mode='all',page=0,binderQuery='',showQuery='',showFilter='starred',compareQuery='',selected=new Set(),purchaseId=null;

function img(r){return safeImg(r.photo||r.image)}
function visual(r){const url=img(r);return url?'<img loading="lazy" src="'+attr(url)+'" alt="'+attr(r.name)+'">':'<div class="vault-placeholder"><span>¥</span><small>'+esc(r.no||'UNNUMBERED')+'</small><span>NO ARTWORK</span></div>'}
function status(r){return r.qty?'OWNED ×'+r.qty:r.goal==='Target'?'MISSING':r.goal.toUpperCase()}
function label(r){return [r.name,r.set,r.no,r.lang,r.finish].filter(Boolean).join(' · ')}
function link(r){let url=r.creatorUrl;if(!url&&r.cat==='Art gallery'&&r.set==='Paperlarva')url='https://paperlarva.com';return typeof url==='string'&&/^https?:\/\//i.test(url)?'<a class="creator-link" href="'+attr(url)+'" target="_blank" rel="noopener noreferrer">Creator / source ↗</a>':''}
function attachArtFallback(el){el.querySelectorAll('img').forEach(i=>i.addEventListener('error',()=>{i.hidden=true;i.parentElement.classList.add('vault-art-error')},{once:true}))}
function pills(values,chosen,action){return values.map(v=>'<button type="button" data-'+action+'="'+attr(v)+'" aria-pressed="'+(chosen===v)+'" class="'+(chosen===v?'picked':'')+'">'+esc(v)+'</button>').join('')}
function vaultMarkup(){
 const all=sectionItems(section),t=tally(all);
 let filtered=all.filter(r=>(mode==='owned'?r.qty>0:mode==='missing'?r.qty===0&&r.goal==='Target':true)&&match(r,binderQuery));
 filtered.sort((a,b)=>a.set.localeCompare(b.set)||String(a.no).localeCompare(String(b.no),undefined,{numeric:true})||a.lang.localeCompare(b.lang)||a.finish.localeCompare(b.finish));
 const items=filtered;
 const stats=section==='All treasures'?sections.slice(1,7).map(s=>({s,...tally(sectionItems(s))})):section==='Custom art'||section==='Other / unknown'?[]:[{s:section,...t}];
 const groupMap=new Map();for(const r of all.filter(r=>r.goal==='Target')){const key=r.set;if(!groupMap.has(key))groupMap.set(key,[]);groupMap.get(key).push(r)}
 const setMilestones=[...groupMap].map(([name,records])=>({name,...tally(records)})).sort((a,b)=>(b.done/b.total)-(a.done/a.total)||a.name.localeCompare(b.name));const evolution=tally(rows.filter(r=>FAMILIES.slice(0,6).includes(family(r))));
 const sets=setMilestones.length?'<details class="set-milestones"><summary>Set milestones ('+setMilestones.filter(x=>x.done===x.total).length+'/'+setMilestones.length+' known groups complete)</summary><div class="sets-list">'+setMilestones.map(x=>'<div><span>'+esc(x.name)+'</span><b>'+x.done+'/'+x.total+'</b><div class="track"><div style="width:'+100*x.done/x.total+'%"></div></div></div>').join('')+'</div></details>':'';
 const cards=items.map(r=>'<article class="pocket '+(!r.qty?'pocket-missing':'')+' '+printTreatment(r)+'"><div class="pocket-art">'+visual(r)+'<span class="pocket-status">'+esc(status(r))+'</span></div><div class="pocket-info"><h3>'+esc(r.name)+'</h3><small>'+esc(r.set)+' · '+esc(r.no)+'</small><small>'+esc(r.lang)+' · '+esc(r.finish)+'</small>'+(r.cat==='Art gallery'?'<small>Creator: '+esc(r.creator||r.set)+'</small>'+link(r):'')+'<div class="pocket-actions"><button data-v-edit="'+attr(r.id)+'">Details</button><button data-v-star="'+attr(r.id)+'" aria-label="'+(r.priority?'Remove':'Add')+' hunting priority">'+(r.priority?'★':'☆')+'</button><button data-v-compare="'+attr(r.id)+'" aria-label="Compare '+attr(r.name)+'">⇄</button></div></div></article>').join('');
 return '<div class="vault-head"><div><h2>Lucky Cat Vault</h2><p>Virtual binder · '+esc(section)+'</p></div><span class="vault-medallion">¥</span></div><div class="vault-shelves">'+pills(sections,section,'shelf')+'</div><div class="vault-overview"><div><strong>'+t.physical+'</strong><small>Physical items</small></div><div><strong>'+t.owned+'</strong><small>Owned prints</small></div><div><strong>'+(t.total?t.done+'/'+t.total:'—')+'</strong><small>Known target prints</small></div></div><div class="vault-tools"><div class="vault-pills">'+pills(['owned','all','missing'],mode,'mode')+'</div><input id="binder-search" aria-label="Search binder" placeholder="Search this shelf…" value="'+attr(binderQuery)+'"></div><div class="binder-frame"><div class="binder-top"><span>'+esc(section)+'</span><span>'+filtered.length+' PRINTS</span></div><div class="binder-grid">'+(cards||'<p class="empty-pocket">No records match this shelf and filter. Switch to all prints or add a record.</p>')+'</div></div>'+(stats.length?'<section class="vault-achievements"><h3>Known checklist milestones</h3><p>Milestones measure the current checklist, not a complete worldwide catalog.</p><div class="achievement-grid">'+stats.map(x=>'<button data-shelf="'+attr(x.s)+'" class="achievement"><b>'+esc(x.s)+'</b><strong>'+(x.total?x.done+'/'+x.total:'No targets')+'</strong><div class="track"><div style="width:'+(x.total?100*x.done/x.total:0)+'%"></div></div><small>'+(x.total&&x.done===x.total?'Known shelf complete':x.done?'Collecting':'Not started')+'</small></button>').join('')+'</div>'+(section==='All treasures'?'<p>Evolution family: '+evolution.done+'/'+evolution.total+' known target prints.</p>':'')+sets+'</section>':'');
}
function renderVault(focus){const el=$('#vault-panel'),pos=focus?$('#binder-search')?.selectionStart:null;el.innerHTML=vaultMarkup();attachArtFallback(el);if(focus){const f=$('#binder-search');f.focus();f.setSelectionRange(pos??f.value.length,pos??f.value.length)}}
function edit(id){const r=rows.find(r=>r.id===id);if(r)openEditor(r)}
function changeQty(id,delta){const r=rows.find(r=>r.id===id);if(!r||r.qty+delta<0)return;const before=r.qty;r.qty+=delta;if(!save()){r.qty=before;return}render();toast(delta>0?'Copy added to the collection':'Copy removed')}
function star(id){const r=rows.find(r=>r.id===id);if(!r)return;r.priority=!r.priority;if(!save()){r.priority=!r.priority;return}render();toast(r.priority?'Added to hunting priorities':'Priority removed')}
function go(name){const b=document.querySelector('#nav button[data-tab="'+name+'"]');if(b)b.click()}
function addCompare(id){if(selected.has(id)){selected.delete(id)}else if(selected.size<4){selected.add(id)}else{toast('Compare up to four records at once.');return}render();toast(selected.has(id)?'Added to comparison':'Removed from comparison')}
$('#vault-panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.shelf){section=d.shelf;page=0;renderVault()}else if(d.mode){mode=d.mode;page=0;renderVault()}else if(d.page){page+=Number(d.page);renderVault()}else if(d.vEdit)edit(d.vEdit);else if(d.vStar)star(d.vStar);else if(d.vCompare){addCompare(d.vCompare);if(selected.has(d.vCompare))go('compare')}});
$('#vault-panel').addEventListener('input',e=>{if(e.target.id==='binder-search'){binderQuery=e.target.value;page=0;renderVault(true)}});
function compareMarkup(){const chosen=[...selected].map(id=>rows.find(r=>r.id===id)).filter(Boolean);selected=new Set(chosen.map(r=>r.id));
 const available=rows.filter(r=>!selected.has(r.id)&&match(r,compareQuery)).slice(0,60);
 const cards=chosen.map(r=>'<article class="comparison-card '+printTreatment(r)+'"><div class="comparison-art">'+visual(r)+'</div><h3>'+esc(r.name)+'</h3><dl>'+[['Set',r.set],['Number',r.no],['Language',r.lang],['Finish',r.finish],['Condition',r.condition],['Quantity',r.qty],['Goal',r.goal],['Market price',r.price==null?'Unknown':money(r.price)],['Price source',r.source||'—'],['Price date',r.date||'—']].map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><div class="pocket-actions"><button data-v-edit="'+attr(r.id)+'">Details</button><button data-uncompare="'+attr(r.id)+'">Remove</button></div></article>').join('');
 return '<div class="vault-head"><div><h2>Compare prints</h2><p>Inspect language, edition, finish and ownership side by side.</p></div></div><div class="comparison-grid">'+(cards||'<p>Select up to four records below. Catalog images may not show an exact foil or stamp.</p>')+'</div><div class="compare-select"><label for="compare-search">Find another print ('+chosen.length+'/4)</label><input id="compare-search" value="'+attr(compareQuery)+'" placeholder="Name, set, number, language…"><div class="compare-list">'+available.map(r=>'<button data-addcompare="'+attr(r.id)+'" '+(chosen.length>=4?'disabled':'')+'><span>'+esc(label(r))+'</span><b>＋</b></button>').join('')+(available.length?'':'<p>No additional matches.</p>')+'</div></div>';
}
function renderCompare(focus){const el=$('#compare-panel'),pos=focus?$('#compare-search')?.selectionStart:null;el.innerHTML=compareMarkup();attachArtFallback(el);if(focus){const f=$('#compare-search');f.focus();f.setSelectionRange(pos??f.value.length,pos??f.value.length)}}
$('#compare-panel').addEventListener('input',e=>{if(e.target.id==='compare-search'){compareQuery=e.target.value;renderCompare(true)}});
$('#compare-panel').addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.addcompare)addCompare(d.addcompare);else if(d.uncompare)addCompare(d.uncompare);else if(d.vEdit)edit(d.vEdit)});
function purchases(){return rows.flatMap(r=>(Array.isArray(r.purchases)?r.purchases:[]).filter(p=>p&&p.session===session.id&&Number.isFinite(p.total)&&p.total>=0&&Number.isInteger(p.qty)&&p.qty>0).map(p=>({r,p}))).sort((a,b)=>String(b.p.date).localeCompare(String(a.p.date)))}
function showMarkup(){const spentCents=purchases().reduce((n,{p})=>n+Math.round(p.total*100),0),spent=spentCents/100,remaining=session.budget===null?null:session.budget-spent;
 let items=rows.filter(r=>match(r,showQuery)&&(showFilter==='starred'?r.priority:showFilter==='missing'?r.goal==='Target'&&!r.qty:true));items.sort((a,b)=>Number(b.priority)-Number(a.priority)||a.qty-b.qty||a.name.localeCompare(b.name));
 const history=purchases().map(({r,p})=>'<div class="receipt"><div><b>'+esc(r.name)+' ×'+p.qty+'</b><small>'+esc(r.set)+' · '+esc(p.note||'No dealer note')+'</small></div><strong>'+money(p.total)+'</strong><button data-undo-purchase="'+attr(p.id)+'">Undo</button></div>').join('');
 return '<div class="vault-head"><div><h2>Card show mode</h2><p>Hunting priorities, quick ownership updates and actual purchases.</p></div><span class="vault-medallion">¥</span></div><form id="show-settings"><label>Session name<input name="name" value="'+attr(session.name)+'" maxlength="80" required></label><label>Budget (USD)<input name="budget" type="number" min="0" max="999999" step=".01" value="'+attr(session.budget??'')+'" placeholder="Optional"></label><button type="submit">Save budget</button><button type="button" data-new-session="true">New session</button></form><div class="vault-overview"><div><strong>'+money(session.budget)+'</strong><small>Budget</small></div><div><strong>'+money(spent)+'</strong><small>Actual spend</small></div><div><strong class="'+(remaining!==null&&remaining<0?'over-budget':'')+'">'+money(remaining)+'</strong><small>Remaining</small></div></div><div class="vault-tools"><div class="vault-pills">'+pills(['starred','missing','all'],showFilter,'show-filter')+'</div><input id="show-search" aria-label="Search hunting list" value="'+attr(showQuery)+'" placeholder="Search card or set at the show…"></div><div class="hunt-results">'+items.map(r=>'<article class="hunt-row"><div><h3>'+esc(r.name)+'</h3><small>'+esc([r.set,r.no,r.lang,r.finish].join(' · '))+'</small><small>'+esc(status(r))+' · Market: '+money(r.price)+'</small></div><div class="hunt-actions"><button data-v-star="'+attr(r.id)+'" aria-label="Toggle hunting priority">'+(r.priority?'★':'☆')+'</button><button data-quick-add="'+attr(r.id)+'">+1 owned</button><button data-buy="'+attr(r.id)+'">Log buy</button><button data-v-edit="'+attr(r.id)+'">Details</button></div></article>').join('')+(items.length?'':'<p>Nothing here yet. Star cards in your vault or switch to missing targets.</p>')+'</div><section class="show-history"><h3>Session receipts</h3><p>Only actual purchases you log affect this budget. Quick ownership changes do not.</p>'+ (history||'<p>No purchases logged.</p>')+'</section>';
}
function renderShow(focus){const el=$('#show-panel'),pos=focus?$('#show-search')?.selectionStart:null;el.innerHTML=showMarkup();if(focus){const f=$('#show-search');f.focus();f.setSelectionRange(pos??f.value.length,pos??f.value.length)}}
$('#show-panel').addEventListener('input',e=>{if(e.target.id==='show-search'){showQuery=e.target.value;renderShow(true)}});
$('#show-panel').addEventListener('submit',e=>{if(e.target.id!=='show-settings')return;e.preventDefault();const f=new FormData(e.target),b=f.get('budget');if(b!==''&&(!Number.isFinite(Number(b))||Number(b)<0))return;session={...session,name:String(f.get('name')).trim()||'Card show',budget:b===''?null:Number(b)};saveSession();renderShow();toast('Show budget saved')});
$('#show-panel').addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.showFilter){showFilter=d.showFilter;renderShow()}else if(d.quickAdd)changeQty(d.quickAdd,1);else if(d.vStar)star(d.vStar);else if(d.vEdit)edit(d.vEdit);else if(d.buy){const r=rows.find(x=>x.id===d.buy);if(!r)return;purchaseId=r.id;$('#purchase-card').textContent=label(r);$('#purchase-form').reset();$('#purchase-dialog').showModal()}else if(d.newSession){if(confirm('Start a new show session? Earlier purchases and quantities remain on card records, but the current budget and receipts reset.')){session=newSession();saveSession();renderShow()}}else if(d.undoPurchase){const entry=purchases().find(({p})=>p.id===d.undoPurchase);if(!entry)return;const {r,p}=entry;if(r.qty<p.qty){toast('Quantity is now lower than this purchase. Correct the record before undoing.');return}if(!confirm('Undo purchase and remove '+p.qty+' copies from inventory?'))return;const before=r.purchases;r.purchases=before.filter(x=>x.id!==p.id);r.qty-=p.qty;if(!save()){r.qty+=p.qty;r.purchases=before;return}render();toast('Purchase undone')}});
$('#purchase-form').addEventListener('submit',e=>{e.preventDefault();const r=rows.find(x=>x.id===purchaseId),qty=Number($('#purchase-qty').value),raw=$('#purchase-total').value,total=Number(raw);if(!r||!Number.isInteger(qty)||qty<1||qty>999||raw===''||!Number.isFinite(total)||total<0||total>999999)return;if(!saveSession())return;const previous=r.purchases;const transaction={id:crypto.randomUUID(),session:session.id,qty,total:Math.round(total*100)/100,note:$('#purchase-note').value.trim(),date:new Date().toISOString()};r.purchases=[...(Array.isArray(previous)?previous:[]),transaction];r.qty+=qty;if(!save()){r.qty-=qty;r.purchases=previous;return}$('#purchase-dialog').close();render();toast('Purchase logged · '+qty+' copies added')});
// Keep the current view backed by the same inventory and render pipeline.
const previousRender=render;render=function(){const custom=['vault','compare','show'].includes(tab);previousRender();$('.toolbar').hidden=custom;$('.list-title').hidden=custom;$('#cards').hidden=custom;$('#vault-panel').hidden=tab!=='vault';$('#compare-panel').hidden=tab!=='compare';$('#show-panel').hidden=tab!=='show';if(tab==='vault')renderVault();if(tab==='compare')renderCompare();if(tab==='show')renderShow()};
render();
})();
