/* ============ v3.192.0 Quran list B: search and navigation (items 16–25) ============ */
/* 16 filters (whole mushaf / this surah / this juz / surah range / juz range, whole word; qNorm already folds hamza, ta marbuta, alif maqsura)
   17 results grouped by surah with a 30-juz strip (a bar filters to its juz)  20 your notes, bookmarks, tags, links and sections match too
   22 the matching runs in a worker (blob URL); main thread fallback  19 a word → its occurrences, then its root
   18 Ctrl+K: «البقرة 255», «2:255», «ص 300», «ج 15»  21 «عُد» after any jump (more than two pages), the phone's back button does the same
   23 your own links between ayat  24 your tags (the older «موضوع» lists) are on by default and get a browser  25 surah sections with your titles */
const QB2={sc:'all',a:1,b:114,ja:1,jb:30,whole:false,pos:'',jz:0,w:null,wq:0,wcb:{},L:null,seq:0,root:null,rootFor:'',from:0,to:0,noJ:0};
function qb2AyL(k){const[s,a]=String(k).split(':').map(Number);return`${qSurahName(s)} ${a}`}
function qb2Snip(k,n){const[s,a]=String(k).split(':').map(Number);let tx='';try{tx=qAyahText(s,a,'hafs')||''}catch(e){}n=n||120;return tx.length>n?tx.slice(0,n)+'…':tx}
function qb2Links(){const Q=S.quran;if(!Array.isArray(Q.links))Q.links=[];return Q.links}
function qb2Secs(){const Q=S.quran;if(!Q.secs||typeof Q.secs!=='object')Q.secs={};return Q.secs}
function qb2SurOpts(){return QS.map((x,i)=>`<option value="${i+1}">${i+1}. ${esc(LANG==='ar'?x[0]:x[1])}</option>`).join('')}
function qb2CloseInfo(){const m=$('#infoModal');if(m)m.classList.remove('on')}

/* ---- 22 the matcher (also the worker's body) ---- */
function qb2Match(L,o){const q=o.q,out=[];if(!q)return out;const ws=o.whole?' '+q+' ':null;
  /* 3.236: pos 's' = the ayah starts with it, 'e' = it ends with it */
  const at=o.pos==='s'?y=>o.whole?(y+' ').startsWith(q+' '):y.startsWith(q):o.pos==='e'?y=>o.whole?(' '+y).endsWith(' '+q):y.endsWith(q):null;
  for(let i=0;i<L.length;i++){const x=L[i];if(x[2]<o.s0||x[2]>o.s1||x[3]<o.j0||x[3]>o.j1)continue;
    if(at?(at(x[0])||at(x[1])):ws?((' '+x[0]+' ').includes(ws)||(' '+x[1]+' ').includes(ws)):(x[0].includes(q)||x[1].includes(q)))out.push(i)}
  return out}
function qb2List(){if(!QB2.L)QB2.L=QIX.list.map(o=>[o.n1,o.n2,o.s,qJuzAt(o.p)]);return QB2.L}
function qb2Worker(){if(QB2.w!==null)return QB2.w;
  try{const src=`let L=null;${qb2Match.toString()};onmessage=e=>{const d=e.data;if(d.list){L=d.list;return}postMessage({id:d.id,r:qb2Match(L||[],d)})}`;
    const w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
    w.onmessage=e=>{const f=QB2.wcb[e.data.id];delete QB2.wcb[e.data.id];if(f)f(e.data.r)};
    w.onerror=()=>{QB2.w=false;const cb=QB2.wcb;QB2.wcb={};Object.values(cb).forEach(f=>f(null))};
    w.postMessage({list:qb2List()});QB2.w=w}catch(e){QB2.w=false}
  return QB2.w}
function qb2Find(o){return new Promise(res=>{const sync=()=>res(qb2Match(qb2List(),o));const w=qb2Worker();if(!w){sync();return}
  const id=++QB2.wq;let done=false;QB2.wcb[id]=r=>{if(done)return;done=true;if(r)res(r);else sync()};
  try{w.postMessage({id,q:o.q,whole:o.whole,pos:o.pos,s0:o.s0,s1:o.s1,j0:o.j0,j1:o.j1})}catch(e){delete QB2.wcb[id];done=true;sync();return}
  setTimeout(()=>{if(!done){done=true;delete QB2.wcb[id];sync()}},4000)})}

/* ---- 16 the range ---- */
function qb2Range(){const p=S.quran.pv||S.quran.view||1,s=qSurahIdx(p)+1,j=qJuzAt(p);
  switch(QB2.sc){case'sur':return{s0:s,s1:s,j0:1,j1:30};case'juz':return{s0:1,s1:114,j0:j,j1:j};
    case'sr':return{s0:Math.min(QB2.a,QB2.b),s1:Math.max(QB2.a,QB2.b),j0:1,j1:30};
    case'jr':return{s0:1,s1:114,j0:Math.min(QB2.ja,QB2.jb),j1:Math.max(QB2.ja,QB2.jb)};
    default:return{s0:1,s1:114,j0:1,j1:30}}}
function qb2FHTML(){const jo=Array.from({length:30},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join(''),so=qb2SurOpts();
  return`<div class="qb2f" id="qb2F"><select id="qb2Sc" aria-label="${esc(t('qb2.scope'))}">${['all','sur','juz','sr','jr'].map(k=>`<option value="${k}">${esc(t('qb2.sc.'+k))}</option>`).join('')}</select>
    <span class="qb2rg" data-r="sr"><select id="qb2A" aria-label="${esc(t('qb2.sc.sr'))}">${so}</select><i>–</i><select id="qb2B" aria-label="${esc(t('qb2.sc.sr'))}">${so}</select></span>
    <span class="qb2rg" data-r="jr"><select id="qb2JA" aria-label="${esc(t('qb2.sc.jr'))}">${jo}</select><i>–</i><select id="qb2JB" aria-label="${esc(t('qb2.sc.jr'))}">${jo}</select></span>
    <select id="qb2Pos" aria-label="${esc(t('r36.pos'))}">${['','s','e'].map(k=>`<option value="${k}">${esc(t('r36.pos.'+(k||'a')))}</option>`).join('')}</select>
    <button type="button" class="qaopt" id="qb2Wh">${esc(t('qb2.whole'))}<i></i></button></div>`}
function qb2FSync(){const f=$('#qb2F');if(!f)return;$('#qb2Sc').value=QB2.sc;$('#qb2Pos').value=QB2.pos;$('#qb2A').value=QB2.a;$('#qb2B').value=QB2.b;$('#qb2JA').value=QB2.ja;$('#qb2JB').value=QB2.jb;
  f.querySelectorAll('.qb2rg').forEach(r=>r.hidden=r.dataset.r!==QB2.sc);const w=$('#qb2Wh');w.classList.toggle('on',QB2.whole);w.setAttribute('aria-pressed',QB2.whole);
  f.hidden=typeof QRS!=='undefined'&&QRS.on}
function qb2Rerun(){QB2.jz=0;qb2FSync();const i=$('#qSrch');if(i)qSearchRun(i.value)}
function qb2FWire(){const f=$('#qb2F');if(!f||f._w)return;f._w=1;
  $('#qb2Sc').onchange=e=>{QB2.sc=e.target.value;qb2Rerun()};$('#qb2Pos').onchange=e=>{QB2.pos=e.target.value;qb2Rerun()};
  [['qb2A','a'],['qb2B','b'],['qb2JA','ja'],['qb2JB','jb']].forEach(([id,k])=>{$('#'+id).onchange=e=>{QB2[k]=+e.target.value;qb2Rerun()}});
  $('#qb2Wh').onclick=()=>{QB2.whole=!QB2.whole;qb2Rerun()};
  const m=$('#qsMode');if(m)m.addEventListener('click',()=>setTimeout(qb2FSync,0))}
{const _so=qSearchOpen;qSearchOpen=async function(...a){const r=await _so(...a);try{const inp=$('#qSrch');if(inp&&!$('#qb2F')){inp.insertAdjacentHTML('afterend',qb2FHTML());qb2FWire();qb2FSync()}}catch(e){console.error(e)}return r}}

/* ---- 20 your own things that match ---- */
function qb2Mine(v){const Q=AR_NORM(String(v||'').trim());if(Q.length<2)return'';const out=[],has=x=>AR_NORM(x).includes(Q);
  try{NOTES().forEach(n=>{if(!(n.ay||(n.qp&&n.qp.length)))return;if(n.lock&&!notesUnlocked())return;if(has((n.title||'')+' '+(n.body||'')))out.push({k:'n',id:n.id,ic:'note',l:n.title||t('notes.untitled'),sub:n.ay?qb2AyL(n.ay):t('q.page')+' '+n.qp[0]})})}catch(e){}
  try{qbmList().forEach(b=>{if(has(b.n||''))out.push({k:'b',id:b.id,ic:'bookmark',l:b.n,sub:t('q.page')+' '+b.p})})}catch(e){}
  try{const T=TOP();Object.keys(T).forEach(g=>{if(has(g))out.push({k:'t',id:g,ic:'tag',l:g,sub:t('qb2.nAy',(T[g]||[]).length)})})}catch(e){}
  qb2Links().forEach(L=>{if(L.n&&has(L.n))out.push({k:'a',id:L.a,ic:'link',l:L.n,sub:qb2AyL(L.a)+' ↔ '+qb2AyL(L.b)})});
  Object.entries(qb2Secs()).forEach(([s,arr])=>(arr||[]).forEach(x=>{if(has(x.t||''))out.push({k:'a',id:s+':'+x.a,ic:'text',l:x.t,sub:qb2AyL(s+':'+x.a)})}));
  if(!out.length)return'';
  return`<div class="qb2mine"><div class="qb2mh">${esc(t('qb2.mine'))}</div>${out.slice(0,10).map(o=>`<button type="button" class="suitem qb2m" data-mk="${o.k}" data-id="${esc(o.id)}">${uicSvg(o.ic,'')}<span><b dir="auto">${esc(o.l)}</b><small>${esc(o.sub)}</small></span></button>`).join('')}</div>`}
function qb2MineBind(box){box.querySelectorAll('.qb2m').forEach(b=>b.onclick=()=>{const k=b.dataset.mk,id=b.dataset.id;closeLt();
  if(k==='n')openNote(id);else if(k==='b'){showView('quran');qbmGo(id)}else if(k==='t')qb2TagsOpen(id);else{const[s,a]=id.split(':').map(Number);qGoAyah(s,a)}})}

/* ---- 16 17 the search itself ---- */
function qb2Marked(o,q,whole,pos){const qs=q.split(' ').filter(Boolean);let first=-1,ok=null;
  if(pos){const L=o.w.map((w,i)=>[i,qNorm(w)[0]]).filter(x=>x[1]).map(x=>x[0]);ok=new Set(pos==='s'?L.slice(0,qs.length):L.slice(-qs.length))}
  const ws=o.w.map((w,i)=>{const n=qNorm(w),hit=(!ok||ok.has(i))&&qs.some(x=>whole?(n[0]===x||n[1]===x):(n[0].includes(x)||n[1].includes(x)));if(hit&&first<0)first=i;return hit?`<mark>${esc(w)}</mark>`:esc(w)});
  if(ws.length<=30)return ws.join(' ');const st=Math.max(0,first-10),en=Math.min(ws.length,st+30);return(st?'… ':'')+ws.slice(st,en).join(' ')+(en<ws.length?' …':'')}
qSearchRun=async function(v){const box=$('#qSres');if(!box)return;if(typeof QRS!=='undefined'&&QRS.on)return;const q=qNorm(v||'')[0],mine=qb2Mine(v);
  if(q.length<2){box.innerHTML=mine+`<div class="empty">${t('q.searchHint')}</div>`;qb2MineBind(box);return}
  if(!QIX){try{await qIndex()}catch(e){return}}
  const seq=++QB2.seq,R=qb2Range(),idx=await qb2Find({q,whole:QB2.whole,pos:QB2.pos,...R});if(seq!==QB2.seq||!$('#qSres'))return;
  const all=idx.map(i=>QIX.list[i]),dist=new Array(30).fill(0);all.forEach(o=>dist[qJuzAt(o.p)-1]++);
  if(QB2.jz&&!dist[QB2.jz-1])QB2.jz=0;
  const hits=QB2.jz?all.filter(o=>qJuzAt(o.p)===QB2.jz):all,mx=Math.max(1,...dist);
  const strip=all.length>1?`<div class="qb2d" role="group" aria-label="${esc(t('qb2.dist'))}">${dist.map((n,i)=>`<button type="button" data-j="${i+1}" class="${QB2.jz===i+1?'on':''}${n?'':' z'}" title="${esc(t('qb2.juzN',i+1,n))}" aria-label="${esc(t('qb2.juzN',i+1,n))}" style="--h:${n?Math.max(.14,n/mx).toFixed(3):0}"${n?'':' disabled'}><i></i></button>`).join('')}</div>`:'';
  const G=new Map();hits.forEach(o=>{if(!G.has(o.s))G.set(o.s,[]);G.get(o.s).push(o)});
  let left=400,groups='';
  for(const[s,L]of G){if(left<=0)break;const show=L.slice(0,Math.min(30,left));left-=show.length;
    groups+=`<div class="qb2g"><button type="button" class="qb2gh" aria-expanded="true"><b>${esc(qSurahName(s))}</b><span>${L.length}</span></button><div class="qb2gl">${show.map(o=>`<button class="suitem qsr" data-k="${o.s}:${o.a}"><b>${esc(qSurahName(o.s))} ${o.a} <small>· ${t('q.page')} ${o.p}</small></b><span class="qtxs" dir="rtl">${qb2Marked(o,q,QB2.whole,QB2.pos)}</span></button>`).join('')}${L.length>show.length?`<div class="qb2mo">${esc(t('qb2.more',L.length-show.length))}</div>`:''}</div></div>`}
  const rootB=QB2.root&&QB2.rootFor===q?`<button type="button" class="btn sm ghost qb2rt" id="qb2Rt">${uicSvg('sprout','')} ${esc(t('qb2.byRoot',qRootSpaced(QB2.root.r)))}</button>`:'';
  box.innerHTML=mine+`<div class="qscount">${t('q.searchN',hits.length)}${QB2.jz?` · <button type="button" class="link" id="qb2JzX">${esc(t('qb2.jzOn',QB2.jz))}</button>`:''}</div>${rootB}${strip}${groups}`;
  qb2MineBind(box);
  box.querySelectorAll('.qb2d [data-j]').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;QB2.jz=QB2.jz===j?0:j;qSearchRun($('#qSrch').value)});
  const jx=$('#qb2JzX');if(jx)jx.onclick=()=>{QB2.jz=0;qSearchRun($('#qSrch').value)};
  box.querySelectorAll('.qb2gh').forEach(h=>h.onclick=()=>{const g=h.parentElement,c=g.classList.toggle('shut');h.setAttribute('aria-expanded',!c)});
  box.querySelectorAll('.qsr[data-k]').forEach(b=>b.onclick=()=>{closeLt();const[s,a]=b.dataset.k.split(':').map(Number);qGoAyah(s,a)});
  const rb=$('#qb2Rt');if(rb)rb.onclick=()=>qb2ToRoot()};

/* ---- 19 a word's occurrences, then its root ---- */
async function qb2RootOf(s,a,word){try{const I=await qRootIdx();await qIndex();const o=QIX.map[s+':'+a];if(!o)return null;const n=qNorm(word)[0];
  let wi=o.w.findIndex(w=>qNorm(w)[0]===n);if(wi<0)wi=o.w.findIndex(w=>qNorm(w)[0].includes(n)||n.includes(qNorm(w)[0]));if(wi<0)return null;
  let best=null,bd=9;for(const R of I.roots)for(const x of R.ay){if(x.s!==s||x.a!==a)continue;for(const w of x.w){const d=Math.abs(w-(wi+1));if(d<bd){bd=d;best=R}}}
  return bd<=2?best:null}catch(e){return null}}
async function qb2WordOcc(s,a,word){const w=String(word||'').replace(/[0-9٠-٩۰-۹۝﴾﴿()]/g,'').trim();if(!w)return;
  await qSearchOpen();if(typeof QRS!=='undefined'&&QRS.on){const b=$('#qsMode [data-m="w"]');if(b)b.click()}
  const inp=$('#qSrch');if(!inp)return;inp.value=w;QB2.whole=true;QB2.pos='';QB2.sc='all';QB2.jz=0;qb2FSync();QB2.rootFor=qNorm(w)[0];QB2.root=null;
  await qSearchRun(w);QB2.root=await qb2RootOf(s,a,w);if(QB2.root&&$('#qSrch')&&$('#qSrch').value===w)qSearchRun(w)}
function qb2ToRoot(){const o=QB2.root;if(!o)return;QRS.on=true;$$('#qsMode [data-m]').forEach(x=>x.classList.toggle('on',x.dataset.m==='r'));const inp=$('#qSrch');if(inp){inp.value=o.r;inp.placeholder=t('qr.ph')}qb2FSync();qRootShow(o)}

/* ---- 18 Ctrl+K understands the Quran ---- */
function qb2SurKey(x){return AR_NORM(x).trim().replace(/^سوره\s*/,'').replace(/^ال/,'').replace(/^a[a-z]{1,2}[\s\-‑’']+/,'').replace(/[^a-zء-ي]/g,'')}
function qb2SurFind(nm){const k=qb2SurKey(nm);if(!k)return[];const ex=[],pre=[];
  QS.forEach((x,i)=>{const a=qb2SurKey(x[0]),b=qb2SurKey(x[1]);if(a===k||b===k)ex.push(i+1);else if(k.length>=3&&(a.startsWith(k)||b.startsWith(k)))pre.push(i+1)});return ex.concat(pre)}
function qb2Cmd(q){const s=String(q||'').trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776);const out=[];let m;if(!s)return out;
  const seen=new Set(),go=(key,label,run)=>{if(seen.has(key))return;seen.add(key);out.push({g:'cmd',sc:9,icon:'📖',label,run})};
  const ay=(su,a)=>{if(su>=1&&su<=114&&a>=1&&a<=SURMETA.ay[su-1])go(su+':'+a,t('qb2.goAy',qSurahName(su),a),()=>qGoAyah(su,a))};
  if(m=s.match(/^(\d{1,3})\s*[:：.\/\-]\s*(\d{1,3})$/))ay(+m[1],+m[2]);
  if(m=s.match(/^(?:ص|صفحة|صفحه|صف|page|pg|p)\.?\s*(\d{1,3})$/i)){const p=+m[1];if(p>=1&&p<=604)go('p'+p,t('qb2.goPg',p),()=>{showView('quran');qShow(p)})}
  if(m=s.match(/^(?:ج|جزء|جزؤ|الجزء|juz|j)\.?\s*(\d{1,2})$/i)){const j=+m[1];if(j>=1&&j<=30)go('j'+j,t('qb2.goJz',j),()=>{showView('quran');qShow(QJ[j-1])})}
  if(m=s.match(/^(.*?[^\d\s:])\s*[:\s]\s*(\d{1,3})$/)){const a=+m[2];qb2SurFind(m[1]).slice(0,3).forEach(su=>ay(su,a))}
  return out}
{const _cs=cmdSearch;cmdSearch=function(q){const out=_cs(q);try{const a=qb2Cmd(q);if(a.length)return a.concat(out)}catch(e){console.error(e)}return out}}

/* ---- 21 back after a jump ---- */
hookFn('qShow',()=>qShow,f=>{qShow=f},'pre',function(p){if(QB2.noJ)return;const cur=S.quran.pv||S.quran.view||0;p=Math.max(1,Math.min(604,+p||1));
  if(cur&&Math.abs(p-cur)>2){QB2.from=cur;QB2.to=p;QB2.seq=(QB2.seq||0)+1}});
hookFn('qSetRiwaya',()=>qSetRiwaya,f=>{qSetRiwaya=f},'pre',function(){QB2.noJ++;QB2.from=0;setTimeout(()=>{QB2.noJ=Math.max(0,QB2.noJ-1)},900)});
function qb2GoBack(){const p=QB2.from;if(!p)return;QB2.from=0;QB2.noJ++;try{showView('quran');qShow(p)}finally{QB2.noJ--}qb2BackPaint()}
function qb2BackPaint(){let b=$('#qb2Back');const cur=S.quran.pv||S.quran.view||1;
  if(QB2.from&&Math.abs(cur-QB2.to)>6)QB2.from=0;
  const on=!!QB2.from&&curView()==='quran'&&cur!==QB2.from;
  if(!on){if(b)b.remove();return}
  if(!b){document.body.insertAdjacentHTML('beforeend',`<div class="qb2back" id="qb2Back" role="group"><button type="button" class="qb2bk"></button><button type="button" class="qb2bx" aria-label="${esc(t('qb2.backX'))}" title="${esc(t('qb2.backX'))}">✕</button></div>`);b=$('#qb2Back');
    b.querySelector('.qb2bk').onclick=qb2GoBack;b.querySelector('.qb2bx').onclick=()=>{QB2.from=0;qb2BackPaint()}}
  b.querySelector('.qb2bk').innerHTML=uicSvg('undo','')+' '+esc(t('qb2.back',QB2.from));
  if(QB2.armed!==QB2.seq){QB2.armed=QB2.seq;qb2BackArm(6000)}}
/* 3.208: it leaves by itself after 6 s; it waits while the mouse or the keyboard is on it */
function qb2BackArm(ms){clearTimeout(QB2.tm);QB2.tm=setTimeout(()=>{const b=$('#qb2Back');
  if(b&&(b.matches(':focus-within:has(:focus-visible)')||b.matches(':hover')&&matchMedia('(hover:hover)').matches)){qb2BackArm(2000);return}
  QB2.from=0;if(!b)return;b.id='';b.style.pointerEvents='none';try{b.animate([{opacity:1},{opacity:0,transform:'translateX(-50%) translateY(10px) scale(.96)'}],{duration:260,easing:'ease-in',fill:'forwards'})}catch(e){}setTimeout(()=>b.remove(),280)},ms)}
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qb2BackPaint()}catch(e){}});
hookFn('showView',()=>showView,f=>{showView=f},'post',function(){try{qb2BackPaint()}catch(e){}});
{const _tb=window.thabatBack;window.thabatBack=function(){try{const im=$('#infoModal');if(im&&im.classList.contains('on')&&!$('#ppPop')){im.classList.remove('on');return true}if(QB2.from&&$('#qb2Back')&&curView()==='quran'&&!document.querySelector('.modal.on,#ppPop,.pop.on,#qtjBar,.qbsh:not([hidden]),#bkReader.on,#lbox.on')){qb2GoBack();return true}}catch(e){}return _tb?_tb():false}}
document.addEventListener('keydown',e=>{if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&QB2.from&&$('#qb2Back')&&curView()==='quran'&&!$('.modal.on')){e.preventDefault();qb2GoBack()}});

/* ---- 23 links between ayat ---- */
async function qb2LinkOpen(s,a){try{await qLoadPack('hafs')}catch(e){}const k=s+':'+a,L=qb2Links().filter(x=>x.a===k||x.b===k);
  openInfo(uicSvg('link','')+' '+esc(t('qb2.lnkT',qb2AyL(k))),`<div class="qb2ll">${L.map(x=>{const o=x.a===k?x.b:x.a;return`<div class="qb2lr"><button type="button" class="suitem" data-go="${o}"><b>${esc(qb2AyL(o))}</b>${x.n?`<small dir="auto">${esc(x.n)}</small>`:''}<span class="qtxs" dir="rtl">${esc(qb2Snip(o))}</span></button><button type="button" class="btn sm ghost" data-del="${x.id}" aria-label="${esc(t('qb2.del'))}" title="${esc(t('qb2.del'))}">✕</button></div>`}).join('')||`<div class="empty">${esc(t('qb2.lnkNone'))}</div>`}</div>
    <div class="qb2la"><b>${esc(t('qb2.lnkAdd'))}</b><div class="qb2lf"><select id="qb2LS" aria-label="${esc(t('qb2.sur'))}">${qb2SurOpts()}</select><input class="in" id="qb2LA" type="number" min="1" value="1" inputmode="numeric" aria-label="${esc(t('qb2.ayah'))}"></div>
    <input class="in" id="qb2LN" maxlength="140" placeholder="${esc(t('qb2.lnkNote'))}"><div class="qb2lp qtxs" id="qb2LP" dir="rtl"></div><button type="button" class="btn pri sm" id="qb2LSave">${uicSvg('link','')} ${esc(t('qb2.lnkSave'))}</button></div>`);
  const S_=$('#qb2LS'),A_=$('#qb2LA'),prev=()=>{const su=+S_.value,mx=SURMETA.ay[su-1];A_.max=mx;let n=+A_.value||1;if(n>mx){n=mx;A_.value=mx}$('#qb2LP').textContent=qb2Snip(su+':'+n,160)};
  S_.value=s;A_.value=a;S_.onchange=()=>{A_.value=1;prev()};A_.oninput=prev;prev();
  $$('#infoBox [data-go]').forEach(b=>b.onclick=()=>{qb2CloseInfo();const[x,y]=b.dataset.go.split(':').map(Number);qGoAyah(x,y)});
  $$('#infoBox [data-del]').forEach(b=>b.onclick=()=>{const i=qb2Links().findIndex(x=>x.id===b.dataset.del);if(i<0)return;const it=qb2Links().splice(i,1)[0];save();uxqFlip(()=>qb2LinkOpen(s,a));uxqUndo(t('q8c.lDel'),()=>{qb2Links().splice(i,0,it);save();if(uxqIn('.qb2la'))qb2LinkOpen(s,a)})});
  $('#qb2LSave').onclick=()=>{const su=+S_.value,n=Math.max(1,Math.min(SURMETA.ay[su-1],+A_.value||1)),o=su+':'+n;
    if(o===k){toast(t('qb2.lnkSame'));return}if(qb2Links().some(x=>(x.a===k&&x.b===o)||(x.a===o&&x.b===k))){toast(t('qb2.lnkDup'));return}
    qb2Links().push({id:uid(),a:k,b:o,n:$('#qb2LN').value.trim(),at:Date.now()});save();toast(t('qb2.lnkOk'));qb2LinkOpen(s,a)}}
function qb2LinksAll(){const L=qb2Links();openInfo(uicSvg('link','')+' '+esc(t('qb2.lnkAll')),L.length?`<div class="qb2ll">${L.slice().sort((x,y)=>(y.at||0)-(x.at||0)).map(x=>`<div class="qb2lr"><button type="button" class="suitem" data-go="${x.a}"><b>${esc(qb2AyL(x.a))} ↔ ${esc(qb2AyL(x.b))}</b>${x.n?`<small dir="auto">${esc(x.n)}</small>`:''}</button><button type="button" class="btn sm ghost" data-go="${x.b}" aria-label="${esc(qb2AyL(x.b))}">${esc(qb2AyL(x.b))}</button></div>`).join('')}</div>`:`<div class="empty">${esc(t('qb2.lnkAllNone'))}</div>`);
  $$('#infoBox [data-go]').forEach(b=>b.onclick=()=>{qb2CloseInfo();const[x,y]=b.dataset.go.split(':').map(Number);qGoAyah(x,y)})}
/* the ayah bar shows a link button when the ayah has links */
hookFn('qAyBar',()=>qAyBar,f=>{qAyBar=f},'post',function(s,a){try{const k=s+':'+a,n=qb2Links().filter(x=>x.a===k||x.b===k).length,bar=$('#qtjBar');if(!n||!bar)return;const more=bar.querySelector('[data-x="more"]');
  const b=document.createElement('button');b.type='button';b.className='qb2lb';b.title=b.ariaLabel=t('qb2.lnkN',n);b.innerHTML=uicSvg('link','')+`<small>${n}</small>`;
  b.addEventListener('click',e=>{e.stopPropagation();qtjClear();qb2LinkOpen(s,a)});if(more)more.before(b);else bar.append(b)}catch(e){}});

/* ---- 24 your tags: on by default, and a browser ---- */
qTopicsOn=function(){return S.quran.topicsOn!==false};
async function qb2TagsOpen(sel){try{await qLoadPack('hafs')}catch(e){}const T=TOP(),tags=Object.keys(T).filter(g=>(T[g]||[]).length).sort((x,y)=>T[y].length-T[x].length);
  if(!tags.length){openInfo(uicSvg('tag','')+' '+esc(t('qb2.tags')),`<div class="empty">${esc(t('qb2.tagsNone',t('tp.btn')))}</div>`);return}
  if(!sel||!T[sel])sel=tags[0];const L=(T[sel]||[]).slice().sort((x,y)=>{const[a1,b1]=x.split(':').map(Number),[a2,b2]=y.split(':').map(Number);return a1-a2||b1-b2});
  openInfo(uicSvg('tag','')+' '+esc(t('qb2.tags')),`<div class="qb2tc">${tags.map(g=>`<button type="button" class="chip sm${g===sel?' on':''}" data-tg="${esc(g)}">${esc(g)} <small>${T[g].length}</small></button>`).join('')}</div>
    <div class="qb2ll">${L.map(k=>`<div class="qb2lr"><button type="button" class="suitem" data-go="${k}"><b>${esc(qb2AyL(k))}</b><span class="qtxs" dir="rtl">${esc(qb2Snip(k,150))}</span></button><button type="button" class="btn sm ghost" data-rm="${k}" aria-label="${esc(t('qb2.del'))}" title="${esc(t('qb2.del'))}">✕</button></div>`).join('')}</div>`);
  $$('#infoBox [data-tg]').forEach(b=>b.onclick=()=>qb2TagsOpen(b.dataset.tg));
  $$('#infoBox [data-go]').forEach(b=>b.onclick=()=>{qb2CloseInfo();const[x,y]=b.dataset.go.split(':').map(Number);qGoAyah(x,y)});
  $$('#infoBox [data-rm]').forEach(b=>b.onclick=()=>{const k0=b.dataset.rm,was=(T[sel]||[]).slice();T[sel]=was.filter(k=>k!==k0);if(!T[sel].length)delete T[sel];save();uxqFlip(()=>qb2TagsOpen(sel));
    uxqUndo(t('uxq.tagRm',qb2AyL(k0),sel),()=>{TOP()[sel]=was;save();if(uxqIn('.qb2tc,.q8ctabs'))qb2TagsOpen(sel)})})}

/* ---- 25 surah sections ---- */
function qb2SecOf(s,a){const L=qb2Secs()[s]||[];let r=null;for(const x of L){if(x.a<=a)r=x;else break}return r}
function qb2SecEdit(s,a){const L=qb2Secs()[s]||[],ex=L.find(x=>x.a===a);
  openInfo(uicSvg('text','')+' '+esc(t('qb2.secT',qb2AyL(s+':'+a))),`<input class="in" id="qb2SN" maxlength="80" placeholder="${esc(t('qb2.secPh'))}" value="${esc(ex?ex.t:'')}" style="width:100%"><div class="qb2lp qtxs" dir="rtl">${esc(qb2Snip(s+':'+a,160))}</div>
    <div class="qb2sa"><button type="button" class="btn pri sm" id="qb2SSave">${esc(t('qb2.secSave'))}</button>${ex?`<button type="button" class="btn sm ghost" id="qb2SDel">${esc(t('qb2.del'))}</button>`:''}<button type="button" class="btn sm ghost" id="qb2SAll">${esc(t('qb2.secsOf',qSurahName(s)))}</button></div>`);
  const inp=$('#qb2SN');setTimeout(()=>inp.focus(),60);
  const sv=()=>{const v=inp.value.trim();if(!v){inp.focus();return}const M=qb2Secs(),arr=M[s]||(M[s]=[]),i=arr.findIndex(x=>x.a===a);if(i>=0)arr[i].t=v;else arr.push({a,t:v});arr.sort((x,y)=>x.a-y.a);save();toast(t('qb2.secOk'));qb2CloseInfo();qb2SecPaint()};
  $('#qb2SSave').onclick=sv;inp.onkeydown=e=>{if(e.key==='Enter')sv()};
  const d=$('#qb2SDel');if(d)d.onclick=()=>{const M=qb2Secs(),was=(M[s]||[]).slice();M[s]=was.filter(x=>x.a!==a);if(!M[s].length)delete M[s];save();qb2CloseInfo();qb2SecPaint();uxqUndo(t('qb2.secDel'),()=>{qb2Secs()[s]=was;save();qb2SecPaint()})};
  $('#qb2SAll').onclick=()=>qb2SecsOpen(s)}
function qb2SecsHTML(s){const L=qb2Secs()[s]||[],n=SURMETA.ay[s-1];
  return L.length?`<div class="qb2ll">${L.map((x,i)=>`<div class="qb2lr"><button type="button" class="suitem" data-go="${s}:${x.a}"><b dir="auto">${esc(x.t)}</b><small>${esc(t('qb2.secR',x.a,i<L.length-1?L[i+1].a-1:n))}</small></button><button type="button" class="btn sm ghost" data-ed="${x.a}" aria-label="${esc(t('qb2.edit'))}" title="${esc(t('qb2.edit'))}">${uicSvg('pencil','')}</button></div>`).join('')}</div>`:`<div class="empty">${esc(t('qb2.secsNone'))}</div>`}
function qb2SecsBind(s){$$('#infoBox [data-go]').forEach(b=>b.onclick=()=>{qb2CloseInfo();const[x,y]=b.dataset.go.split(':').map(Number);qGoAyah(x,y)});$$('#infoBox [data-ed]').forEach(b=>b.onclick=()=>qb2SecEdit(s,+b.dataset.ed))}
function qb2SecsOpen(s){if(!s){const p=S.quran.pv||S.quran.view||1;s=qSurahIdx(p)+1}openInfo(uicSvg('text','')+' '+esc(t('qb2.secsOf',qSurahName(s))),qb2SecsHTML(s));qb2SecsBind(s)}
/* the section's title in the page header */
function qb2PageFirst(pg){const sp=pg.querySelector('.mp span[data-k]');if(sp)return sp.dataset.k.split(':').map(Number);
  const im=pg.querySelector('img[data-p]');if(im&&S.quran.riwaya==='hafs'){const L=qPageAyat(+im.dataset.p);if(L.length)return L[0]}return null}
function qb2SecPaint(){$$('#spread .qb2sec').forEach(x=>x.remove());if(!Object.keys(qb2Secs()).length)return;
  $$('#spread .qpage').forEach(pg=>{const f=qb2PageFirst(pg),h=pg.querySelector('.qh>span');if(!f||!h)return;const x=qb2SecOf(f[0],f[1]);if(!x)return;
    const e=document.createElement('em');e.className='qb2sec';e.textContent=x.t;e.title=t('qb2.secsOf',qSurahName(f[0]));e.onclick=ev=>{ev.stopPropagation();qb2SecsOpen(f[0])};h.append(e)})}
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){setTimeout(()=>{try{qb2SecPaint()}catch(e){}},0)});
hookFn('qRenderMP',()=>qRenderMP,f=>{qRenderMP=f},'post',function(){try{qb2SecPaint()}catch(e){}});
/* the surah card lists its sections too */
hookFn('qaSurCard',()=>qaSurCard,f=>{qaSurCard=f},'post',function(s){try{const b=$('#infoBox .infob');if(!b)return;s=Math.max(1,Math.min(114,s|0));
  b.insertAdjacentHTML('beforeend',`<div class="qb2scd"><b>${esc(t('qb2.secs'))}</b>${qb2SecsHTML(s)}</div>`);qb2SecsBind(s)}catch(e){}});

/* ---- the ayah menu: a group «ربط وتنظيم» ---- */
{const _m=qAyahMenu;qAyahMenu=function(s,a,x,y,w){const r=_m(s,a,x,y,w);try{const p=$('#ppPop');if(p&&p.classList.contains('aymenu')&&!p.querySelector('.qb2org')){
  const k=s+':'+a,n=qb2Links().filter(z=>z.a===k||z.b===k).length,sec=(qb2Secs()[s]||[]).some(z=>z.a===a),ww=typeof w==='string'?w.replace(/[0-9٠-٩۰-۹۝﴾﴿()]/g,'').trim():'';
  const hd=document.createElement('div');hd.className='aygh qb2org';hd.textContent=t('qb2.org');const gr=document.createElement('div');gr.className='aygrid';
  gr.innerHTML=(ww?`<button data-x="qb2w">${uicSvg('search','')} ${esc(t('qb2.wocc',ww))}</button>`:'')+`<button data-x="qb2l">${uicSvg('link','')} ${esc(n?t('qb2.lnkN',n):t('qb2.lnk'))}</button><button data-x="qb2s">${uicSvg('text','')} ${esc(sec?t('qb2.secEd'):t('qb2.sec'))}</button>`;
  const wrap=p.querySelector('.aygwrap')||p;const tp=p.querySelector('[data-x="topic"]');if(tp){tp.innerHTML=uicSvg('tag','')+' '+esc(t('tp.btn'));gr.append(tp)}wrap.append(hd,gr);
  gr.querySelector('[data-x="qb2l"]').onclick=()=>{closePP();qb2LinkOpen(s,a)};gr.querySelector('[data-x="qb2s"]').onclick=()=>{closePP();qb2SecEdit(s,a)};
  const wb=gr.querySelector('[data-x="qb2w"]');if(wb)wb.onclick=()=>{closePP();qb2WordOcc(s,a,ww)};
  const R=p.getBoundingClientRect();if(R.bottom>innerHeight-8)p.style.top=Math.max(8,innerHeight-8-R.height)+'px'}}catch(e){console.error(e)}return r}}

/* ---- the tools sheet and Ctrl+K ---- */
hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{const tb=$('#qbTools .qbshb');if(!tb||$('#qb2TagT'))return;
  tb.insertAdjacentHTML('beforeend',`<button class="btn sm ghost qbtool" id="qb2TagT" data-qbl="1">${uicSvg('tag','')}<small>${esc(t('qb2.tags'))}</small></button><button class="btn sm ghost qbtool" id="qb2LnkT" data-qbl="1">${uicSvg('link','')}<small>${esc(t('qb2.lnkAll'))}</small></button><button class="btn sm ghost qbtool" id="qb2SecT" data-qbl="1">${uicSvg('text','')}<small>${esc(t('qb2.secs'))}</small></button>`);
  $('#qb2TagT').onclick=()=>setTimeout(()=>qb2TagsOpen(),20);$('#qb2LnkT').onclick=()=>setTimeout(qb2LinksAll,20);$('#qb2SecT').onclick=()=>setTimeout(()=>qb2SecsOpen(),20);
  const pin=$('#qaPinBtn');if(pin)tb.append(pin)}catch(e){console.error(e)}});
{const _cc=cmdCommands;cmdCommands=function(...a){const L_=_cc(...a);try{L_.push({icon:'🏷',label:t('qb2.tags'),run:()=>{showView('quran');qb2TagsOpen()},kw:'tags quran ayat وسوم مواضيع الآيات'},{icon:'🔗',label:t('qb2.lnkAll'),run:()=>{showView('quran');qb2LinksAll()},kw:'links ayat روابط الآيات'})}catch(e){}return L_}}
