'use strict';
(() => {
const languageCodes={English:'en',Japanese:'ja','Simplified Chinese':'zh-cn','Traditional Chinese':'zh-tw',Korean:'ko',French:'fr',German:'de',Spanish:'es',Italian:'it',Portuguese:'pt',Indonesian:'id',Thai:'th','Latin American Spanish':'es-mx','European Portuguese':'pt-pt'};
Object.assign(codes,languageCodes);
for(const name of ['Latin American Spanish','European Portuguese'])if(!langs.includes(name)){langs.push(name);for(const id of ['language','editLang'])$('#'+id).insertAdjacentHTML('beforeend',opts([name]))}
const localNames={English:['Meowth','Persian','Perrserker'],Japanese:['ニャース','ペルシアン','ニャイキング'],'Simplified Chinese':['喵喵','猫老大','喵头目'],'Traditional Chinese':['喵喵','貓老大','喵頭目'],Korean:['나옹','페르시온','나이킹'],French:['Miaouss','Persian','Berserkatt'],German:['Mauzi','Snobilikat','Mauzinger']};
const norm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const number=x=>norm(String(x??'').split('/')[0]).replace(/^0+(?=\d)/,'');
const setKey=x=>({expedition:'expeditionbaseset'})[norm(x)]||norm(x);
const cache=new Map();
async function get(url){if(!cache.has(url)){cache.set(url,fetchJSON(url).catch(e=>{cache.delete(url);throw e}))}return cache.get(url)}
function list(lang,q){return get(API+lang+'/cards?name='+encodeURIComponent(q))}
function detail(lang,id){return get(API+lang+'/cards/'+encodeURIComponent(id))}
function samePrint(r,d){return norm(r.name)===norm(d.name)&&number(r.no)===number(d.localId)&&setKey(r.set)===setKey(d.set?.name)}
function artwork(d){const url=safeImg(d.image);return url?url+'/high.webp':''}
function priceVariant(r,d){const v=d.variants||{};switch(r.finish){case 'Standard':return v.normal===true?'normal':null;case 'Reverse holo':return v.reverse===true?'reverse-holofoil':null;case 'Holo':return v.holo===true?'holofoil':null;default:return null}}
function currentDate(p){return /^\d{4}-\d{2}-\d{2}/.test(String(p?.updated||''))?String(p.updated).slice(0,10):null}
function priceEligible(r){return r.price==null&&(!r.source||r.source.startsWith('TCGplayer via TCGdex'))&&['Unknown','Near mint'].includes(r.condition)}
function metrics(){const relevant=rows.filter(r=>!['Art gallery','Other','Vintage'].includes(r.cat)),owned=relevant.filter(r=>r.qty>0),english=rows.filter(r=>r.goal==='Target'&&r.lang==='English'),foreign=rows.filter(r=>r.goal==='Target'&&r.lang!=='English');
$('#archive-metrics').innerHTML=[[english.filter(r=>r.qty>0).length+'/'+english.length,'English target slots'],[foreign.filter(r=>r.qty>0).length+'/'+foreign.length,'Foreign-exclusive slots'],[relevant.filter(r=>r.image||r.photo).length+'/'+relevant.length,'TCG artwork coverage'],[owned.filter(r=>r.price!=null).length+'/'+owned.length,'Owned TCG prices']].map(([v,l])=>'<div><strong>'+esc(v)+'</strong><small>'+esc(l)+'</small></div>').join('')}
const originalRender=render;render=function(){originalRender();metrics();document.querySelectorAll('#cards img').forEach(img=>{img.addEventListener('error',()=>{img.hidden=true;img.parentElement.classList.add('unavailable-art')},{once:true})})};
['search','category','language','sort'].forEach(id=>$('#'+id).addEventListener(id==='search'?'input':'change',metrics));render();
let scanning=false,stop=false;
$('#stop-scan').onclick=()=>{stop=true;$('#scan-status').textContent='Stopping after current request…'};
$('#scan').onclick=async()=>{
 if(scanning)return;scanning=true;stop=false;cache.clear();$('#scan').disabled=true;$('#archive-search').disabled=true;$('#refresh').disabled=true;$('#stop-scan').hidden=false;
 const targets=rows.filter(r=>r.lang==='English'&&!['Art gallery','Other','Vintage'].includes(r.cat)&&r.no&&r.no!=='unknown'&&(!r.image||priceEligible(r))).map(r=>({...r}));let matched=0,images=0,prices=0,errors=0,skipped=0,done=0;
 const status=()=>$('#scan-status').textContent=done+'/'+targets.length+' checked · '+matched+' exact matches · '+images+' artworks · '+prices+' prices · '+skipped+' unverified · '+errors+' unavailable';
 status();
 try{for(const record of targets){if(stop)break;try{
  const result=await list('en',record.name);if(!Array.isArray(result))throw Error('Invalid catalog response');
  const candidates=result.filter(x=>norm(x.name)===norm(record.name)&&number(x.localId)===number(record.no));const matches=[];
  for(const candidate of candidates){if(stop)break;const d=await detail('en',candidate.id);if(samePrint(record,d))matches.push(d)}
  if(stop)break;if(matches.length!==1){skipped++;continue}
  const d=matches[0],r=rows.find(x=>x.id===record.id);
  if(!r||editing===r.id||!samePrint(r,d)||r.lang!=='English'||(r.apiId&&r.apiId!==d.id)){skipped++;continue}
  matched++;r.apiId=d.id;r.rarity=d.rarity||r.rarity||'';
  if(!r.image&&artwork(d)){r.image=artwork(d);images++}
  const variant=priceVariant(r,d),p=d.pricing?.tcgplayer,date=currentDate(p),v=p?.[variant]?.marketPrice;
  if(priceEligible(r)&&variant&&date&&Number.isFinite(v)&&v>=0&&(!p.unit||p.unit==='USD')&&!/verify|obscured/i.test(r.notes||'')){r.price=v;r.date=date;r.apiLang='en';r.apiVariant=variant;r.source='TCGplayer via TCGdex · '+d.id+' · '+variant;r.history||=[];r.history.push({price:v,date,source:r.source});prices++}
 }catch{errors++}finally{done++;status()}}
 }finally{scanning=false;$('#scan').disabled=false;$('#archive-search').disabled=false;$('#refresh').disabled=false;$('#stop-scan').hidden=true;save();render();status();$('#scan-status').textContent+=(stop?' · Stopped.':' · Completed.')}
};
const langSelect=$('#archive-lang'),family=$('#archive-family'),query=$('#archive-query'),results=$('#archive-results'),status=$('#archive-status');
langSelect.innerHTML=opts(langs);function autofill(){const idx=['Meowth','Persian','Perrserker'].indexOf(family.value);query.value=localNames[langSelect.value]?.[idx]||'';query.placeholder=idx<0?'Enter the exact cameo or trainer name':'Enter localized card name'}
langSelect.onchange=family.onchange=autofill;$('#discover').onclick=()=>{autofill();$('#archive-dialog').showModal()};
let searchGeneration=0;
function variants(d){const v=d.variants||{},out=[];if(v.normal)out.push('Standard');if(v.reverse)out.push('Reverse holo');if(v.holo)out.push('Holo');if(v.firstEdition)out.push('1st Edition');return out.length?out:['Verify exact finish']}
function existing(r,d,lang,finish){return r.lang===lang&&((r.apiId===d.id)||(setKey(r.set)===setKey(d.set?.name)&&number(r.no)===number(d.localId)))&&norm(r.finish)===norm(finish)}
async function inspectResult(lang,name,category,id,el,generation){
 const panel=el.querySelector('.archive-detail');panel.textContent='Loading print details…';
 try{const d=await detail(lang,id);if(generation!==searchGeneration)return;
 const p=d.pricing?.tcgplayer;panel.innerHTML='<p>'+esc(d.set?.name||'Unknown set')+' · '+esc(d.localId)+' · '+esc(d.rarity||'Unlisted rarity')+'</p><p>'+esc(p?.unit==='USD'?'USD market data available — verify exact finish in editor.':'No confirmed USD market data.')+'</p><label>Candidate finish<select class="candidate-finish"></select></label> <button class="import-candidate">Add to Verify</button>';
 panel.querySelector('select').innerHTML=opts(variants(d));
 if(Array.isArray(d.variants_detailed)&&d.variants_detailed.length)panel.insertAdjacentHTML('beforeend','<p>'+d.variants_detailed.length+' detailed variants reported; stamps and editions require manual review.</p>');
 panel.querySelector('button').onclick=()=>{const finish=panel.querySelector('select').value;if(rows.some(r=>existing(r,d,name,finish))){toast('Matching print already exists. Edit it in the archive.');return}
 const near=rows.filter(r=>r.lang===name&&setKey(r.set)===setKey(d.set?.name)&&number(r.no)===number(d.localId));
 if(near.length&&!confirm('A record for this set and number already exists with another finish. Add a distinct candidate only if appropriate?'))return;
 rows.push({id:crypto.randomUUID(),name:d.name,set:d.set?.name||'Unknown set',no:String(d.localId),lang:name,finish,cat:category,qty:0,goal:'Review',condition:'Unknown',price:null,source:'',date:'',notes:'Catalog discovery: confirm exact edition, finish and English equivalent before assigning goal.',image:artwork(d),apiId:d.id,rarity:d.rarity||'',history:[],priority:false});save();render();toast('Candidate added to Verify');panel.querySelector('button').disabled=true
 };
 }catch(e){panel.textContent='Details unavailable: '+e.message}
}
$('#archive-search').onclick=async()=>{const seq=++searchGeneration,language=langSelect.value,lang=languageCodes[language],q=query.value.trim(),category=family.value==='Meowth'?'Meowth':family.value==='Cameos'?'Cameos':'Evolutions';results.replaceChildren();if(!lang){status.textContent='No configured catalog for this language. Add manually.';return}if(!q){status.textContent='Enter a localized card name.';return}status.textContent='Searching…';try{const found=await list(lang,q);if(seq!==searchGeneration)return;if(!Array.isArray(found))throw Error('Invalid response');status.textContent=found.length+' matches'+(found.length>150?' (first 150 shown)':'')+'. Inspect each candidate before adding.';for(const m of found.slice(0,150)){const el=document.createElement('div');el.className='archive-hit';el.innerHTML=(safeImg(m.image)?'<img loading="lazy" src="'+esc(m.image)+'/low.webp" alt="">':'')+'<div><b>'+esc(m.name)+'</b><p>'+esc(m.id)+'</p><button class="inspect-result">Inspect print</button><div class="archive-detail"></div></div>';el.querySelector('button').onclick=()=>inspectResult(lang,language,category,m.id,el,seq);results.append(el)}}catch(e){if(seq===searchGeneration)status.textContent='Catalog unavailable: '+e.message+'. Try another language or add manually.'}};
})();
