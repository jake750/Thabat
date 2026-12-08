/* 3.222.0 Quran list of 200, group J: data, performance, quality (181–200, prefix q8j) */
const Q8J={snap:null,trash:null,t:0,busy:false};
/* every personal Quran item as one flat map: marks, highlights, bookmarks, links, sections, topics */
function q8jFlat(Q){const m=new Map();Q=Q||{};
  const M=Q.marks||{};for(const k in M)m.set('m|'+k,{t:'m',k,v:M[k]});
  const LM=Q.lmarks||{};for(const k in LM)(Array.isArray(LM[k])?LM[k]:[]).forEach(x=>{if(x)m.set('l|'+k+'|'+x.a+'|'+x.b,{t:'l',k,v:x})});
  (Array.isArray(Q.bms)?Q.bms:[]).forEach(x=>{if(x)m.set('b|'+(x.id||x.p+'|'+x.n),{t:'b',v:x})});
  (Array.isArray(Q.links)?Q.links:[]).forEach(x=>{if(x)m.set('k|'+(x.id||x.a+'|'+x.b),{t:'k',v:x})});
  const SE=Q.secs||{};for(const s in SE)(Array.isArray(SE[s])?SE[s]:[]).forEach(x=>{if(x)m.set('s|'+s+'|'+x.a,{t:'s',k:s,v:x})});
  const TP=Q.topics||{};for(const n in TP)(Array.isArray(TP[n])?TP[n]:[]).forEach(a=>m.set('t|'+n+'|'+a,{t:'t',k:n,v:a}));
  return m}
function q8jCount(Q){Q=Q||S.quran||{};let n=Object.keys(Q.marks||{}).length+(Q.bms||[]).length+(Q.links||[]).length;
  for(const k in Q.lmarks||{})n+=(Q.lmarks[k]||[]).length;for(const k in Q.secs||{})n+=(Q.secs[k]||[]).length;for(const k in Q.topics||{})n+=(Q.topics[k]||[]).length;return n}
function q8jPut(it){const Q=S.quran;switch(it.t){
  case 'm':qMarks()[it.k]=it.v;break;
  case 'l':{const L=Q.lmarks||(Q.lmarks={});(L[it.k]||(L[it.k]=[])).push(it.v);break}
  case 'b':(Array.isArray(Q.bms)?Q.bms:(Q.bms=[])).push(it.v);break;
  case 'k':qb2Links().push(it.v);break;
  case 's':{const X=qb2Secs();(X[it.k]||(X[it.k]=[])).push(it.v);X[it.k].sort((a,b)=>a.a-b.a);break}
  case 't':{const T=Q.topics||(Q.topics={}),L=T[it.k]||(T[it.k]=[]);if(!L.includes(it.v))L.push(it.v);break}}}
function q8jAy(k){const[s,a]=String(k).split(':').map(Number);return s?qSurahName(s)+' '+(a||''):String(k)}
function q8jLabel(it){const v=it.v;switch(it.t){
  case 'm':return t('q8j.kM')+' · '+q8jAy(it.k);
  case 'l':return t('q8j.kL')+' · '+t('q.page')+' '+String(it.k).split(':').pop();
  case 'b':return t('q8j.kB')+' · '+(v.n?v.n+' · ':'')+t('q.page')+' '+v.p;
  case 'k':return t('q8j.kK')+' · '+q8jAy(v.a)+' ↔ '+q8jAy(v.b);
  case 's':return t('q8j.kS')+' · '+(v.t||'')+' ('+q8jAy(it.k+':'+v.a)+')';
  case 't':return t('q8j.kT')+' · '+it.k+' · '+q8jAy(v)}return ''}
/* 184, 195: a Quran trash: anything removed (here, by an undo, or by a sync from the other device) stays 30 days */
async function q8jTrashLoad(){if(Q8J.trash)return Q8J.trash;let a=null;try{a=await idbGet('q8jTrash')}catch(e){}
  const lim=Date.now()-30*864e5;Q8J.trash=(Array.isArray(a)?a:[]).filter(x=>x&&x.at>lim&&x.it);return Q8J.trash}
function q8jTrashSave(){try{idbSet('q8jTrash',Q8J.trash.slice(-300))}catch(e){}}
function q8jDiff(){if(!S.quran||Q8J.busy)return;const now=q8jFlat(S.quran);if(!Q8J.snap){Q8J.snap=now;return}
  const gone=[];Q8J.snap.forEach((it,id)=>{if(!now.has(id))gone.push({id,it,at:Date.now()})});Q8J.snap=now;
  if(gone.length)q8jTrashLoad().then(T=>{T.push(...gone);if(T.length>300)T.splice(0,T.length-300);q8jTrashSave()})}
try{hookFn('save',()=>save,f=>{save=f},'post',function(){clearTimeout(Q8J.t);Q8J.t=setTimeout(()=>{try{q8jDiff()}catch(e){}},700)})}catch(e){}
function q8jRestore(ids){const T=Q8J.trash||[],cur=q8jFlat(S.quran);let n=0;Q8J.busy=true;
  try{ids.forEach(id=>{const i=T.findIndex(x=>x.id===id);if(i<0)return;const x=T[i];if(!cur.has(x.id)){q8jPut(x.it);n++}T.splice(i,1)})}finally{Q8J.busy=false}
  Q8J.snap=q8jFlat(S.quran);q8jTrashSave();save();q8jRedraw();toast(t('q8j.restored',n))}
function q8jRedraw(){try{if(curView()==='quran')renderQuran();else renderQCard()}catch(e){}try{qApplyMarks()}catch(e){}}
/* 183: a quiet check of the Quran data at start: pages outside 1–604 and ayahs that do not exist are dropped (they go to the trash) */
function q8jOkP(p){p=+p;return Number.isInteger(p)&&p>=1&&p<=604}
function q8jOkA(k){const m=/^(\d+):(\d+)$/.exec(String(k));if(!m)return false;const s=+m[1],a=+m[2];return s>=1&&s<=114&&a>=1&&a<=((SURMETA.ay||[])[s-1]||286)}
function q8jValid(it){const v=it.v;switch(it.t){case 'm':return q8jOkA(it.k);case 'l':return q8jOkP(String(it.k).split(':').pop())&&v&&typeof v==='object';case 'b':return v&&q8jOkP(v.p);case 'k':return v&&q8jOkA(v.a)&&q8jOkA(v.b);case 's':return v&&q8jOkA(it.k+':'+v.a);case 't':return q8jOkA(v)}return false}
function q8jCheck(){const Q=S.quran;if(!Q||typeof Q!=='object')return 0;let n=0;const fx=(c)=>{if(c)n+=c};
  if(Array.isArray(Q.memorized)){const f=[...new Set(Q.memorized.map(Number).filter(q8jOkP))];if(f.length!==Q.memorized.length||Q.memorized.some(x=>typeof x!=='number')){fx(Math.max(1,Q.memorized.length-f.length));Q.memorized=f}}
  if(!(+Q.page>=0&&+Q.page<=604)){Q.page=0;fx(1)}['view','pv'].forEach(k=>{if(Q[k]!=null&&!q8jOkP(Q[k])){Q[k]=1;fx(1)}});
  if(Q.marks&&typeof Q.marks==='object')for(const k in Q.marks)if(!q8jOkA(k)){delete Q.marks[k];fx(1)}
  if(Array.isArray(Q.bms)){const f=Q.bms.filter(x=>x&&q8jOkP(x.p));fx(Q.bms.length-f.length);if(f.length!==Q.bms.length)Q.bms=f}
  if(Array.isArray(Q.links)){const f=Q.links.filter(x=>x&&q8jOkA(x.a)&&q8jOkA(x.b));fx(Q.links.length-f.length);if(f.length!==Q.links.length)Q.links=f}
  if(Q.topics&&typeof Q.topics==='object')for(const k in Q.topics){const L=Q.topics[k];if(!Array.isArray(L)){delete Q.topics[k];fx(1);continue}const f=L.filter(q8jOkA);if(f.length!==L.length){fx(L.length-f.length);Q.topics[k]=f}}
  if(Q.secs&&typeof Q.secs==='object')for(const s in Q.secs){const L=Q.secs[s],ok=+s>=1&&+s<=114;if(!ok||!Array.isArray(L)){delete Q.secs[s];fx(1);continue}const f=L.filter(x=>x&&q8jOkA(s+':'+x.a));if(f.length!==L.length){fx(L.length-f.length);Q.secs[s]=f}}
  if(Q.lmarks&&typeof Q.lmarks==='object')for(const k in Q.lmarks){if(!q8jOkP(String(k).split(':').pop())||!Array.isArray(Q.lmarks[k])){delete Q.lmarks[k];fx(1)}}
  return n}
setTimeout(()=>{try{Q8J.snap=q8jFlat(S.quran);const n=q8jCheck();if(n){console.info('Quran data check: fixed',n);save()}}catch(e){console.warn('q8jCheck',e)}},2200);
/* 181, 188: export your Quran items to a file and import them back (a preview first; nothing is overwritten) */
function q8jExport(){const Q=S.quran,data={};['marks','lmarks','bms','links','secs','topics'].forEach(k=>{if(Q[k]!=null)data[k]=JSON.parse(JSON.stringify(Q[k]))});
  const doc={type:'thabat-quran',v:1,app:APP_VER,at:Date.now(),data};saveBytes('thabat-quran-'+todayKey()+'.json','application/json',JSON.stringify(doc,null,1));
  try{localStorage.setItem('q8jExpAt',String(Date.now()))}catch(e){}setTimeout(()=>{if($('#q8jBox'))q8jOpen()},400)}
function q8jImport(){const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;let d=null;try{d=JSON.parse(await f.text())}catch(e){}
    q8jImportDoc(d,f.name)};
  inp.click()}
function q8jImportDoc(d,name){if(!d||d.type!=='thabat-quran'||!d.data||typeof d.data!=='object'){toast(t('q8j.bad'));return}
    const cur=q8jFlat(S.quran),add=[];q8jFlat(d.data).forEach((it,id)=>{if(!cur.has(id)&&q8jValid(it))add.push(it)});
    const by={};add.forEach(it=>{by[it.t]=(by[it.t]||0)+1});
    openInfo(uicSvg('download','')+' '+esc(t('q8j.impT')),add.length?`<p class="muted">${esc(t('q8j.impSub',name))}</p><div class="q8jcnt">${Object.keys(by).map(k=>`<span class="chip">${esc(t('q8j.n.'+k,by[k]))}</span>`).join('')}</div><div class="q8jrow"><button class="btn pri" id="q8jImpGo">${esc(t('q8j.impGo',add.length))}</button></div>`:`<div class="empty">${esc(t('q8j.impNone'))}</div>`);
    const go=$('#q8jImpGo');if(go)go.onclick=()=>{Q8J.busy=true;try{add.forEach(q8jPut)}finally{Q8J.busy=false}const n=q8jCheck();Q8J.snap=q8jFlat(S.quran);save();q8jRedraw();$('#infoModal').classList.remove('on');toast(t('q8j.impDone',add.length))}}
/* 182: the reading log as a CSV file */
function q8jCsv(){const rows=[['date','hijri','pages','minutes','memorised_pages','wird_done']];
  Object.keys(S.days||{}).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)).sort().forEach(k=>{const q=S.days[k]&&S.days[k].quran;if(!q)return;
    const pg=q8hRd(q);let mn=0;try{mn=qWirdMinOf(q)||0}catch(e){}const mem=(q.hifzPages||[]).length;let wd='';try{wd=qWirdDone(q)?1:0}catch(e){}
    if(!pg&&!mn&&!mem&&!wd)return;let hj='';try{const h=kheHij(keyToDate(k));hj=h.y+'-'+String(h.m).padStart(2,'0')+'-'+String(h.d).padStart(2,'0')}catch(e){}
    rows.push([k,hj,pg,mn,mem,wd])});
  if(rows.length<2){toast(t('q8j.csvNone'));return}
  saveBytes('thabat-quran-log-'+todayKey()+'.csv','text/csv','﻿'+rows.map(r=>r.join(',')).join('\n'))}
/* 186, 192, 196: what is saved on this device, and clearing picture pages of riwayat not opened for 60 days */
function q8jUse(){let U={};try{U=JSON.parse(localStorage.getItem('q8jRiwUse')||'{}')||{}}catch(e){}return U}
function q8jMarkUse(){const r=S.quran&&S.quran.riwaya;if(!r)return;const U=q8jUse(),n=Date.now();if(n-(U[r]||0)<36e5)return;U[r]=n;try{localStorage.setItem('q8jRiwUse',JSON.stringify(U))}catch(e){}}
async function q8jSaved(){let ks=[];try{ks=await idbKeys()}catch(e){}const by={};
  ks.forEach(k=>{k=String(k);let m=/^qimg:([^:]+):(\d+)$/.exec(k);if(m){(by[m[1]]||(by[m[1]]={p:0,pk:0,keys:[]})).p++;by[m[1]].keys.push(k);return}
    m=/^qpack-(.+)$/.exec(k);if(m){(by[m[1]]||(by[m[1]]={p:0,pk:0,keys:[]})).pk=1;by[m[1]].keys.push(k)}});return by}
async function q8jDrop(r){const by=await q8jSaved(),x=by[r];if(!x)return;for(const k of x.keys){try{await idbDel(k)}catch(e){}}try{delete QURAN_PACKS[r]}catch(e){}}
function q8jMB(b){return (b/1048576).toFixed(b>1e8?0:1)}
/* 184, 189, 193: the data window */
async function q8jOpen(){const Q=S.quran,T=await q8jTrashLoad(),by=await q8jSaved(),U=q8jUse(),cur=Q.riwaya;let est=null;try{est=await navigator.storage.estimate()}catch(e){}
  const F=q8jFlat(Q),cnt={};F.forEach(it=>{cnt[it.t]=(cnt[it.t]||0)+1});const exp=+localStorage.getItem('q8jExpAt')||0,dExp=exp?Math.floor((Date.now()-exp)/864e5):null;
  const old=r=>r!==cur&&Date.now()-(U[r]||0)>60*864e5&&U[r];
  const riw=Object.keys(by).sort((a,b)=>(U[b]||0)-(U[a]||0)).map(r=>`<div class="q8jr"><span><b>${esc(riwName(r))}</b><small>${by[r].p?esc(t('q8j.pages',by[r].p)):''}${by[r].pk?(by[r].p?' · ':'')+esc(t('q8j.pack')):''} · ${U[r]?esc(t('q8j.used',q8Date(U[r]))):esc(t('q8j.unused'))}</small></span>${r===cur?`<i class="muted">${esc(t('q8j.cur'))}</i>`:`<button class="btn sm ghost" data-q8jd="${esc(r)}">${esc(t('q8j.drop'))}</button>`}</div>`).join('');
  const nOld=Object.keys(by).filter(old).length,R=RIWAYAT[cur]||{};
  const tr=T.slice().reverse().slice(0,60).map(x=>`<div class="q8jr"><span>${esc(q8jLabel(x.it))}<small>${esc(q8Date(x.at))}</small></span><button class="btn sm ghost" data-q8jr="${esc(x.id)}">${esc(t('q8j.back'))}</button></div>`).join('');
  openInfo(uicSvg('folder','')+' '+esc(t('q8j.t')),`<div id="q8jBox" class="q8j">
    <div class="q8jcnt">${['m','l','b','k','s','t'].map(k=>`<span class="chip">${esc(t('q8j.n.'+k,cnt[k]||0))}</span>`).join('')}<span class="chip">${esc(t('q8j.n.z',(Q.memorized||[]).length))}</span></div>
    <div class="q8jrow"><button class="btn sm" id="q8jExp">${uicSvg('download','')} ${esc(t('q8j.exp'))}</button><button class="btn sm" id="q8jImp">${uicSvg('folderOpen','')} ${esc(t('q8j.imp'))}</button><button class="btn sm" id="q8jCsvB">${uicSvg('chart','')} ${esc(t('q8j.csv'))}</button></div>
    <p class="muted q8jsm">${esc(dExp==null?t('q8j.never'):dExp<1?t('q8j.expToday'):t('q8j.expAgo',dExp))}</p>
    <h4>${esc(t('q8j.devT'))}</h4>
    ${est&&est.usage?`<p class="q8jsm">${esc(t('q8j.used2',q8jMB(est.usage)))}</p>`:''}
    ${R.kind==='img'?`<p class="q8jsm">${esc(t('q8j.here',riwName(cur),(by[cur]||{}).p||0))}</p>`:''}
    ${riw?`<div class="q8jlist">${riw}</div>`:`<p class="muted q8jsm">${esc(t('q8j.noSaved'))}</p>`}
    ${nOld?`<div class="q8jrow"><button class="btn sm" id="q8jOld">${esc(t('q8j.oldGo',nOld))}</button></div>`:''}
    <h4>${esc(t('q8j.trT'))}</h4><p class="muted q8jsm">${esc(t('q8j.trSub'))}</p>
    ${tr?`<div class="q8jlist">${tr}</div><div class="q8jrow"><button class="btn sm" id="q8jAll">${esc(t('q8j.backAll',T.length))}</button><button class="btn sm ghost" id="q8jEmpty">${esc(t('q8j.empty'))}</button></div>`:`<p class="muted q8jsm">${esc(t('q8j.trNone'))}</p>`}</div>`);
  const b=$('#q8jBox');if(!b)return;
  b.querySelector('#q8jExp').onclick=q8jExport;b.querySelector('#q8jImp').onclick=q8jImport;b.querySelector('#q8jCsvB').onclick=q8jCsv;
  b.querySelectorAll('[data-q8jr]').forEach(x=>x.onclick=()=>{q8jRestore([x.dataset.q8jr]);q8jOpen()});
  const all=b.querySelector('#q8jAll');if(all)all.onclick=()=>{q8jRestore(T.map(x=>x.id));q8jOpen()};
  const em=b.querySelector('#q8jEmpty');if(em)em.onclick=()=>{if(!confirm(t('q8j.emptyQ',T.length)))return;Q8J.trash=[];q8jTrashSave();q8jOpen()};
  b.querySelectorAll('[data-q8jd]').forEach(x=>x.onclick=async()=>{const r=x.dataset.q8jd;if(!confirm(t('q8j.dropQ',riwName(r))))return;await q8jDrop(r);toast(t('q8j.dropped'));q8jOpen()});
  const ol=b.querySelector('#q8jOld');if(ol)ol.onclick=async()=>{const L_=Object.keys(by).filter(old);if(!confirm(t('q8j.oldQ',L_.map(riwName).join('، '))))return;for(const r of L_)await q8jDrop(r);toast(t('q8j.dropped'));q8jOpen()}}
try{hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{const tb=$('#qbTools .qbshb');if(!tb||$('#q8jBtn'))return;
  tb.insertAdjacentHTML('beforeend',`<button class="btn sm ghost qbtool" id="q8jBtn" data-qbl="1" title="${esc(t('q8j.t'))}">${uicSvg('folder','')}<small>${esc(t('q8j.tS'))}</small></button>`);$('#q8jBtn').onclick=()=>{qbClose();q8jOpen()}}catch(e){}})}catch(e){}
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{q8jMarkUse()}catch(e){}})}catch(e){}
/* 185: the text pack starts loading as soon as the pointer or a finger reaches the Quran button */
document.addEventListener('pointerover',e=>{if(Q8J.pre||!e.target.closest||!e.target.closest('[data-v="quran"]'))return;const r=S.quran&&S.quran.riwaya,R=RIWAYAT[r];if(!R||R.kind!=='text'||QB[r])return;Q8J.pre=1;try{qLoadPack(r).catch(()=>{Q8J.pre=0})}catch(er){}},{passive:true});
document.addEventListener('touchstart',e=>{if(Q8J.pre||!e.target.closest||!e.target.closest('[data-v="quran"]'))return;const r=S.quran&&S.quran.riwaya,R=RIWAYAT[r];if(!R||R.kind!=='text'||QB[r])return;Q8J.pre=1;try{qLoadPack(r).catch(()=>{Q8J.pre=0})}catch(er){}},{passive:true});
/* 191: when a riwaya cannot load (no connection), offer the riwayat saved on this device */
async function q8jFailUI(r){const els=$$('#spread .qload');if(!els.length)return;const by=await q8jSaved();
  const ok=Object.keys(RIWAYAT).filter(x=>x!==r&&RIWAYAT[x].kind==='text'&&(QB[x]||(by[x]&&by[x].pk)||(typeof QURAN_PACKS!=='undefined'&&QURAN_PACKS[x])));
  els.forEach(el=>{if(el.querySelector('.q8jalt'))return;el.insertAdjacentHTML('beforeend',`<div class="q8jalt"><small>${esc(t(ok.length?'q8j.altT':'q8j.altNone'))}</small>${ok.map(x=>`<button class="qbtn" data-q8jr2="${esc(x)}">${esc(riwName(x))}</button>`).join('')}</div>`);
    el.querySelectorAll('[data-q8jr2]').forEach(b=>b.onclick=()=>qSetRiwaya(b.dataset.q8jr2))})}
{const _lp=qLoadPack;qLoadPack=async function(r){try{return await _lp.apply(this,arguments)}catch(e){setTimeout(()=>{try{if(S.quran.riwaya===r)q8jFailUI(r)}catch(er){}},0);throw e}}}
/* 194: the undo history also tells Quran changes (memorised pages, Quran items) */
{const _uc=undoCnt;undoCnt=function(){const r=_uc.apply(this,arguments);try{r.qz=(S.quran.memorized||[]).length;r.qd=q8jCount()}catch(e){}return r}}
{const _ud=undoDiff;undoDiff=function(e){let r=_ud.apply(this,arguments);try{const a=(e&&e.c)||{},b=undoCnt(),L_=[];[['qz','q8j.uMem'],['qd','q8j.uData']].forEach(([k,lab])=>{if(a[k]==null)return;const d=b[k]-a[k];if(d)L_.push(t(lab,(d>0?'+':'')+d))});
  if(L_.length)r=(r===t('uh.small')||!r?'':r+' · ')+L_.join(' · ')}catch(x){}return r}}
