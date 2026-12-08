/* ============ v3.216.0 Quran list of 200, group D (61–80): search, tafsir, tadabbur (prefix q8d) ============
   61 ↑/↓ and Enter move through the search results  62 «copy the results» with their references  63 "a phrase" in quotes is found as written
   64 -word leaves out ayat that have it  65 (the count was already live) Ctrl+F on the mushaf opens the Quran search
   66 after a jump, a small bar steps to the next / previous result  67 the last search waits in the field, selected
   68 (prev/next existed) «show in the mushaf» in the tafsir head  69 (copy existed) the copy now carries the ayah text too
   70 (font size existed) Ctrl+= / Ctrl+- / Ctrl+0 size the tafsir text  71 the last source is kept per riwaya (q8O().tfr)
   72 the searched word is marked inside the tafsir while the result bar is up  73 hide the sources you never use (q8O().tfh)
   74 a word count under a Quran note  75 its last edit, Hijri then Gregorian  76 (page marker existed) «tadabbur of this surah» tool
   77 (the dot existed) hovering a noted ayah shows the note's title  78 (the draft existed) «draft kept» shows while you write
   79 (word occurrences existed) recent searches as chips when the field is empty  80 a root's derived forms, most frequent first, as filters */
const Q8D={res:[],i:-1,sel:-1,q:'',hq:'',ph:null};
function q8dLs(){try{const o=JSON.parse(localStorage.getItem('thabat.q8d')||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}}
function q8dLsSet(o){try{localStorage.setItem('thabat.q8d',JSON.stringify(o))}catch(e){}}
function q8dHist(v){v=String(v||'').trim();if(v.length<2)return;const o=q8dLs();o.h=[v,...(o.h||[]).filter(x=>x!==v)].slice(0,8);q8dLsSet(o)}

/* ---- 63 64 phrases and exclusions ---- */
function q8dParse(v){const ph=[],ex=[];let r=String(v||'').replace(/["«“”»]([^"«“”»]{2,})["«“”»]/g,(m,x)=>{ph.push(x.trim());return' '+x+' '});
  r=r.replace(/(^|\s)[-–]([^\s\-–]{2,})/g,(m,a,x)=>{ex.push(x);return' '});return{rest:r.replace(/\s+/g,' ').trim(),ph,ex}}
function q8dNw(o){return o.w.map(w=>qNorm(w)[0]).join(' ')}
function q8dFilter(P){const box=$('#qSres');if(!box||!QIX)return;const phs=P.ph.map(x=>qNorm(x)[0]).filter(Boolean),exs=P.ex.map(x=>qNorm(x)[0]).filter(Boolean);let n=0;
  box.querySelectorAll('.qb2g .qsr[data-k]').forEach(b=>{const o=QIX.map[b.dataset.k];if(!o)return;const j=' '+q8dNw(o)+' ';
    const ok=phs.every(p=>j.includes(' '+p+' ')||j.includes(p))&&!exs.some(x=>j.split(' ').some(w=>w&&w.includes(x)));if(ok)n++;else b.remove()});
  box.querySelectorAll('.qb2g').forEach(g=>{const c=g.querySelectorAll('.qsr[data-k]').length;if(!c){g.remove();return}const s=g.querySelector('.qb2gh span');if(s)s.textContent=c;const mo=g.querySelector('.qb2mo');if(mo)mo.remove()});
  const qc=box.querySelector('.qscount');if(qc&&qc.firstChild&&qc.firstChild.nodeType===3)qc.firstChild.textContent=t('q.searchN',n);
  const d=box.querySelector('.qb2d');if(d)d.remove();
  if(qc)qc.insertAdjacentHTML('beforeend',` <span class="q8dpx">${[...P.ph.map(x=>'«'+esc(x)+'»'),...P.ex.map(x=>'−'+esc(x))].join(' ')}</span>`)}
{const _r=qSearchRun;qSearchRun=async function(v){if(typeof QRS!=='undefined'&&QRS.on)return _r.apply(this,arguments);const P=q8dParse(v);Q8D.q=v||'';Q8D.ph=P;
  if(!P.ph.length&&!P.ex.length){const r=await _r.call(this,v);try{q8dAfter(v)}catch(e){console.error(e)}return r}
  const r=await _r.call(this,P.rest||P.ph.join(' '));try{const inp=$('#qSrch');if(!inp||inp.value===v){q8dFilter(P);q8dAfter(v)}}catch(e){console.error(e)}return r}}

/* ---- 61 62 66 67 79 after each run ---- */
function q8dRows(){const box=$('#qSres');return box?[...box.querySelectorAll('.qsr[data-k],.qb2m')].filter(b=>b.offsetParent!==null||!b.closest('.shut')):[]}
function q8dAfter(v){const box=$('#qSres');if(!box)return;Q8D.sel=-1;const o=q8dLs();if(String(v||'').trim().length>=2){o.last=v;q8dLsSet(o)}
  if(String(v||'').trim().length<2){const h=(o.h||[]);if(h.length&&!box.querySelector('.q8dhist'))box.insertAdjacentHTML('afterbegin',`<div class="q8dhist"><span>${uicSvg('clock','')} ${esc(t('q8d.recent'))}</span>${h.map(x=>`<button type="button" class="chip" data-q8h="${esc(x)}">${esc(x)}</button>`).join('')}<button type="button" class="link" id="q8dHx">${esc(t('q8d.clear'))}</button></div>`);
    box.querySelectorAll('[data-q8h]').forEach(b=>b.onclick=()=>{const i=$('#qSrch');if(!i)return;i.value=b.dataset.q8h;i.focus();qSearchRun(i.value)});
    const hx=$('#q8dHx');if(hx)hx.onclick=()=>{const o2=q8dLs();delete o2.h;q8dLsSet(o2);const w=box.querySelector('.q8dhist');if(w)w.remove()};return}
  const qc=box.querySelector('.qscount'),rows=box.querySelectorAll('.qsr[data-k]');
  if(qc&&rows.length&&!qc.querySelector('.q8dcp')){qc.insertAdjacentHTML('beforeend',` <button type="button" class="link q8dcp">${uicSvg('clipboard','')} ${esc(t('q8d.copy'))}</button>`);qc.querySelector('.q8dcp').onclick=q8dCopy}
  if(!box._q8d){box._q8d=1;box.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.qsr[data-k]');if(!b)return;
    const ks=[...box.querySelectorAll('.qsr[data-k]')].map(x=>x.dataset.k);Q8D.res=ks;Q8D.i=ks.indexOf(b.dataset.k);Q8D.hq=Q8D.q;q8dHist(Q8D.q);setTimeout(q8dBar,60)},true)}}
function q8dCopy(){const box=$('#qSres');if(!box)return;const L=[...box.querySelectorAll('.qsr[data-k]')].map(b=>{const[s,a]=b.dataset.k.split(':').map(Number),o=QIX&&QIX.map[b.dataset.k];
    return`${qSurahName(s)} ${a} (${t('q.page')} ${o?o.p:qPageOf(s,a)})\n${qAyahText(s,a,'hafs')||(o?o.w.join(' '):'')}`});
  if(!L.length)return;qCopyText(L.join('\n\n')).then(ok=>toast(ok?t('q8d.copied',L.length):t('toast.saveFail')))}
/* 61 keys in the field */
function q8dKey(e){const inp=e.currentTarget;if(e.key!=='ArrowDown'&&e.key!=='ArrowUp'&&e.key!=='Enter')return;const L=q8dRows();if(!L.length)return;
  if(e.key==='Enter'){if(e.isComposing)return;const b=L[Q8D.sel>=0?Q8D.sel:0];if(b){e.preventDefault();q8dHist(inp.value);b.click()}return}
  e.preventDefault();Q8D.sel=Math.max(0,Math.min(L.length-1,Q8D.sel+(e.key==='ArrowDown'?1:-1)));L.forEach((b,i)=>b.classList.toggle('q8dsel',i===Q8D.sel));const b=L[Q8D.sel];b.scrollIntoView({block:'nearest'});inp.setAttribute('aria-activedescendant','')}
{const _so=qSearchOpen;qSearchOpen=async function(...a){const r=await _so.apply(this,a);try{const inp=$('#qSrch');if(inp&&!inp._q8d){inp._q8d=1;inp.addEventListener('keydown',q8dKey)}
  if(inp&&!inp.value&&!(typeof QRS!=='undefined'&&QRS.on)){const last=q8dLs().last;if(last){inp.value=last;inp.select();qSearchRun(last)}else q8dAfter('')}}catch(e){console.error(e)}return r}}

/* ---- 66 the result bar ---- */
function q8dBar(){let b=$('#q8dStep');if(!Q8D.res.length||Q8D.i<0||curView()!=='quran'){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='q8dStep';b.className='q8dstep';b.setAttribute('role','toolbar');document.body.append(b)}
  const n=Q8D.res.length,i=Q8D.i;b.innerHTML=`<button type="button" class="btn sm ghost" data-d="-1"${i<=0?' disabled':''}>${esc(t('q8d.prev'))}</button><span class="q8dsn" title="${esc(Q8D.hq)}">${uicSvg('search','')} ${i+1} / ${n}</span><button type="button" class="btn sm ghost" data-d="1"${i>=n-1?' disabled':''}>${esc(t('q8d.next'))}</button><button type="button" class="btn sm ghost q8dsx" aria-label="${esc(t('d.close'))}" title="${esc(t('d.close'))}">${uicSvg('xClose','')}</button>`;
  b.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>q8dStep(+x.dataset.d));b.querySelector('.q8dsx').onclick=q8dBarX}
function q8dStep(d){const j=Q8D.i+d;if(j<0||j>=Q8D.res.length)return;Q8D.i=j;const[s,a]=Q8D.res[j].split(':').map(Number);qGoAyah(s,a);q8dBar()}
function q8dBarX(){Q8D.res=[];Q8D.i=-1;Q8D.hq='';const b=$('#q8dStep');if(b)b.remove()}
hookFn('showView',()=>showView,f=>{showView=f},'post',function(v){try{if(v!=='quran'){const b=$('#q8dStep');if(b)b.remove()}else if(Q8D.res.length)q8dBar()}catch(e){}});

/* ---- 65 Ctrl+F on the mushaf ---- */
window.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||e.key.toLowerCase()!=='f')return;try{if(curView()!=='quran')return;
  if($('#ltModal.on')||$('#noteModal.on')||$('#infoModal.on')||$('#tfsSheet.on')||$('#bkReader.on'))return;e.preventDefault();e.stopPropagation();qSearchOpen()}catch(er){}},true);

/* ---- tafsir 68–73 ---- */
function q8dTfCopy(){const s=TF.s,arr=(TFS[TF.src]||{})[s];if(!arr)return;const G=tfsRes(arr,TF.a),ats=[];for(let i=G.from;i<=G.to;i++){const x=qAyahText(s,i,'hafs');if(x)ats.push(x)}
  const tx=`${qSurahName(s)} ${G.from}${G.to>G.from?'–'+G.to:''}\n${ats.length?'﴿'+ats.join(' ')+'﴾\n\n':''}${tfsName(TF.src)}:\n`+String(G.text).replace(/\[\[[\s\S]*?\]\]/g,'').replace(/[ \t]+/g,' ');qCopyText(tx).then(ok=>toast(t(ok?'q.copied':'toast.saveFail')))}
{const c=$('#tfsCopy');if(c)c.onclick=q8dTfCopy}
function q8dTfh(){const o=q8O();return Array.isArray(o.tfh)?o.tfh:[]}
function q8dRx(word){const n=qNorm(word)[0].replace(/\s+/g,'');if(n.length<2)return null;const mark='[\\u064B-\\u065F\\u0670\\u0640\\u06D6-\\u06ED]*';
  const cls={'ا':'[اأإآٱءى]','ي':'[يىئ]','ه':'[هة]','و':'[وؤ]'};return[...n].map(c=>(cls[c]||c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))+mark).join('')}
function q8dMarkIn(root,q){const P=q8dParse(q),ws=(P.rest+' '+P.ph.join(' ')).split(/\s+/).map(q8dRx).filter(Boolean);if(!ws.length||!root)return 0;
  const rx=new RegExp('('+ws.join('|')+')','g');let n=0;const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];while(tw.nextNode())L.push(tw.currentNode);
  L.forEach(tn=>{const s=tn.nodeValue;if(!s||tn.parentElement.closest('mark,.tfn'))return;rx.lastIndex=0;if(!rx.test(s))return;rx.lastIndex=0;const f=document.createDocumentFragment();let k=0,m;
    while((m=rx.exec(s))){if(!m[0]){rx.lastIndex++;continue}f.append(s.slice(k,m.index));const mk=document.createElement('mark');mk.className='q8dmk';mk.textContent=m[0];f.append(mk);k=m.index+m[0].length;n++}
    f.append(s.slice(k));tn.replaceWith(f)});return n}
{const _o=openTafsir;openTafsir=async function(s,a){try{const r=S.quran.riwaya,m=q8O().tfr;if(Q8D.tfR!==r&&TF.src!=='gharib'&&m&&m[r]&&TFS_SRC.some(x=>x[0]===m[r]))TF.src=m[r];Q8D.tfR=r}catch(e){}return _o.apply(this,arguments)}}
{const _rt=renderTafsir;renderTafsir=async function(...a){const r=await _rt.apply(this,a);try{q8dTfAfter()}catch(e){console.error(e)}return r}}
function q8dTfAfter(){const sh=$('#tfsSheet');if(!sh)return;const head=sh.querySelector('.sheet-head');
  if(head&&!$('#q8dTfGo')){const x=head.querySelector('#tfsClose');const h=`<button class="btn sm ghost tfxb" id="q8dTfGo" title="${esc(t('q8d.tfGo'))}" aria-label="${esc(t('q8d.tfGo'))}">${uicSvg('book','')}</button>`;if(x)x.insertAdjacentHTML('beforebegin',h);else head.insertAdjacentHTML('beforeend',h);
    $('#q8dTfGo').onclick=()=>{const s=TF.s,a=TF.from||TF.a;if(!document.documentElement.classList.contains('tfsdock'))sh.classList.remove('on');qGoAyah(s,a)}}
  if(TF.src&&TF.src!=='gharib'){const o=q8O();if(!o.tfr||typeof o.tfr!=='object')o.tfr={};const r=S.quran.riwaya;if(o.tfr[r]!==TF.src){o.tfr[r]=TF.src;save()}}
  const seg=$('#tfsSeg');if(seg){const H=q8dTfh();seg.querySelectorAll('button[data-s]').forEach(b=>{b.hidden=H.includes(b.dataset.s)&&b.dataset.s!==TF.src});
    if(!seg.querySelector('.q8dtfm')){seg.insertAdjacentHTML('beforeend',`<button type="button" class="q8dtfm" title="${esc(t('q8d.tfSrcs'))}" aria-label="${esc(t('q8d.tfSrcs'))}" aria-expanded="false">${uicSvg('eyeOff','')}</button>`);seg.querySelector('.q8dtfm').onclick=q8dTfhPanel}}
  if(Q8D.hq&&Q8D.res.length){const tx=$('#tfsBody .tfstx');if(tx)q8dMarkIn(tx,Q8D.hq)}}
function q8dTfhPanel(){const seg=$('#tfsSeg');if(!seg)return;let p=$('#q8dTfh');const btn=seg.querySelector('.q8dtfm');if(p){p.remove();if(btn)btn.setAttribute('aria-expanded','false');return}
  seg.insertAdjacentHTML('afterend',`<div class="q8dtfh" id="q8dTfh"><small>${esc(t('q8d.tfSrcsH'))}</small><div>${TFS_SRC.map(([k])=>`<button type="button" class="chip${q8dTfh().includes(k)?'':' on'}" data-q8s="${k}" aria-pressed="${!q8dTfh().includes(k)}">${esc(tfsName(k))}</button>`).join('')}</div></div>`);if(btn)btn.setAttribute('aria-expanded','true');
  $$('#q8dTfh [data-q8s]').forEach(b=>b.onclick=()=>{const k=b.dataset.q8s,o=q8O(),H=q8dTfh().slice(),i=H.indexOf(k);if(i>=0)H.splice(i,1);else{if(TFS_SRC.filter(x=>!H.includes(x[0])).length<=1)return;H.push(k)}
    if(H.length)o.tfh=H;else delete o.tfh;save();b.classList.toggle('on',!H.includes(k));b.setAttribute('aria-pressed',!H.includes(k));
    seg.querySelectorAll('button[data-s]').forEach(x=>{x.hidden=H.includes(x.dataset.s)&&x.dataset.s!==TF.src})})}
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||!$('#tfsSheet.on'))return;const k=e.key;let d=null;if(k==='='||k==='+')d=1;else if(k==='-'||k==='_')d=-1;else if(k==='0')d=0;if(d===null)return;
  e.preventDefault();e.stopPropagation();if(d===0){S.tfsFs=17;save();$('#tfsBody').style.fontSize='17px'}else tfsFont(d);toast(t('q8d.tfFs',S.tfsFs||17))},true);

/* ---- notes 74 75 78 ---- */
function q8dIsQ(n){return!!(n&&(n.ay||(Array.isArray(n.qp)&&n.qp.length)))}
function q8dStPaint(draft){const el=$('#q8dSt'),ta=$('#neBody');if(!el||!ta||!NE)return;const w=ta.value.trim()?ta.value.trim().split(/\s+/).length:0;
  const parts=[t('q8d.words',w)];if(!NE._new&&NE.updated)parts.push(t('q8d.edited',q8Date(NE.updated)));if(draft)parts.push(t('q8d.draft'));el.innerHTML=parts.map(x=>`<span>${esc(x)}</span>`).join('')}
hookFn('renderNoteEd',()=>renderNoteEd,f=>{renderNoteEd=f},'post',function(){try{if(!q8dIsQ(NE))return;const ta=$('#neBody');if(!ta)return;
  if(!$('#q8dSt'))ta.insertAdjacentHTML('afterend','<div class="q8dst" id="q8dSt" aria-live="polite"></div>');q8dStPaint(false);
  if(!ta._q8d){ta._q8d=1;let tm=0;ta.addEventListener('input',()=>{q8dStPaint(false);clearTimeout(tm);tm=setTimeout(()=>q8dStPaint(true),900)})}}catch(e){console.error(e)}});

/* ---- 76 this surah's tadabbur ---- */
function q8dTdS(){const p=q8aCur(),s=qSurahAt(p).i+1,row=QS[s-1],a=row[2],b=row[3];
  const L=NOTES().filter(n=>!n.del&&!n.arc&&((n.ay&&+String(n.ay).split(':')[0]===s)||(Array.isArray(n.qp)&&n.qp.some(x=>x>=a&&x<=b)))).sort((x,y)=>(y.updated||0)-(x.updated||0));
  openInfo(esc(t('q8d.tdT',qSurahName(s))),L.length?`<div class="q8dtd">${L.map(n=>`<button type="button" class="suitem" data-nid="${esc(n.id)}"><b dir="auto">${esc(n.title||t('notes.untitled'))}</b><small>${esc(n.ay?t('q8d.tdAy',n.ay.split(':')[1]):t('q8d.tdPg',n.qp.filter(x=>x>=a&&x<=b).join('، ')))} · ${esc(q8Date(n.updated||n.created||Date.now()))}</small></button>`).join('')}</div>`:`<div class="empty">${esc(t('q8d.tdNone'))}</div>`);
  $$('#infoBox [data-nid]').forEach(b=>b.onclick=()=>{tfxClose();openNote(b.dataset.nid)})}
hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{const tb=$('#qbTools .qbshb');if(!tb||$('#q8dTdS'))return;
  tb.insertAdjacentHTML('beforeend',`<button class="btn sm ghost qbtool" id="q8dTdS" data-qbl="1">${uicSvg('note','')}<small>${esc(t('q8d.td'))}</small></button>`);$('#q8dTdS').onclick=()=>setTimeout(q8dTdS,20)}catch(e){console.error(e)}});

/* ---- 77 a noted ayah names its note on hover ---- */
{const m=$('#mushaf');if(m)m.addEventListener('mouseover',e=>{if(MOB.matches)return;const sp=e.target.closest&&e.target.closest('span.hn[data-k]');if(!sp||sp.dataset.q8dn)return;
  const n=NOTES().find(x=>x.ay===sp.dataset.k&&!x.del);if(!n)return;sp.dataset.q8dn='1';sp.title=(sp.title?sp.title+'\n':'')+t('q8d.hasNote',n.title||t('notes.untitled'))})}

/* ---- 80 a root's forms ---- */
{const _rs=qRootShow;qRootShow=async function(...a){const r=await _rs.apply(this,a);try{q8dForms()}catch(e){console.error(e)}return r}}
function q8dForms(){const box=$('#qSres');if(!box||box.querySelector('.q8dfm'))return;const C=new Map();
  box.querySelectorAll('.qsr mark').forEach(m=>{const k=qNorm(m.textContent)[0];if(!k)return;const c=C.get(k);if(c)c.n++;else C.set(k,{w:m.textContent.replace(/[0-9٠-٩۰-۹۝]/g,'').trim(),n:1})});if(C.size<2)return;
  const L=[...C.entries()].sort((x,y)=>y[1].n-x[1].n);const qc=box.querySelector('.qscount');
  const h=`<div class="q8dfm"><small>${esc(t('q8d.forms',C.size))}</small><div>${L.slice(0,40).map(([k,o])=>`<button type="button" class="chip" data-q8f="${esc(k)}" aria-pressed="false"><span dir="rtl">${esc(o.w)}</span> <em>${o.n}</em></button>`).join('')}</div></div>`;
  if(qc)qc.insertAdjacentHTML('afterend',h);else box.insertAdjacentHTML('afterbegin',h);
  box.querySelectorAll('[data-q8f]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';box.querySelectorAll('[data-q8f]').forEach(x=>{x.classList.toggle('on',on&&x===b);x.setAttribute('aria-pressed',on&&x===b)});
    const k=b.dataset.q8f;box.querySelectorAll('.qsr[data-k]').forEach(r=>{r.hidden=on&&![...r.querySelectorAll('mark')].some(m=>qNorm(m.textContent)[0]===k)})})}
