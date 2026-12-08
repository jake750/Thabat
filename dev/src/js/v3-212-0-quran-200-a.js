/* ============ 3.212.0 Quran list of 200 (dev/lists/2026-12-08-quran-200-list.md), group A: the page and reading (1–20, prefix q8a) ============
   Shared by every group of this list: Q8OPT (options shown as chips in the Quran settings window, by section), q8O() = S.quran.q8 (non-view
   options and data of this list; in QKP_G.hifz so it travels with the Quran settings), view options in S.quran.vw (device-only with the rest).
   1 vw.tq catchword (first word of the next page) under text pages  2 vw.whl the mouse wheel turns pages  3 digits + Enter go to a page
   4 the cursor hides after 2 s in full screen  5 Home / End: start / end of the surah  6 Shift+arrows surah, Ctrl+arrows juz
   7 the page arrows say where they go  8 «end of today's wird» on its page  9 «hifz portion» on today's hifz pages  10 ayah name on hover
   11 the page number tells when you last read that page  12 a page slider in full screen  13 a thin bar for today's wird  14 double click
   zooms a picture page on the PC  15 Esc: zoom → recite mode → full screen  16 holding a page arrow keeps turning  17 Ctrl+G «go to»
   18 right click / long press on the page number copies its reference  19 the juz label of the header opens «go to»
   20 with «reduce motion» the page turn is instant. */
const Q8OPT=[];   /* {sec:'mushaf'|'wird'|'hifz'|..., h:'heading key', k, ic, lb, get:()=>bool, set:(on)=>void} */
function q8O(){const Q=S.quran;if(!Q.q8||typeof Q.q8!=='object')Q.q8={};return Q.q8}
try{if(typeof QKP_G==='object'&&QKP_G.hifz&&!QKP_G.hifz.q.includes('q8'))QKP_G.hifz.q.push('q8')}catch(e){}
function q8Vw(k,on){const V=qbvV();if(on)V[k]=1;else delete V[k];if(!Object.keys(V).length)delete S.quran.vw}
function q8OptHTML(sec){const L=Q8OPT.filter(o=>o.sec===sec);if(!L.length)return'';const H=[...new Set(L.map(o=>o.h))];
  return`<div class="qbvblk q8blk" data-q8sec="${sec}">${H.map(h=>`<h5 class="qbvh">${esc(t(h))}</h5><div class="qaopts">${L.filter(o=>o.h===h).map(o=>{let on=false;try{on=!!o.get()}catch(e){}
    return`<button type="button" class="qaopt${on?' on':''}" data-q8o="${o.k}" aria-pressed="${on}">${uicSvg(o.ic,'')}<span>${esc(t(o.lb))}</span><i></i></button>`}).join('')}</div>`).join('')}</div>`}
{const _qa=qsaAfter;qsaAfter=function(){try{const set=$('#infoBox .qpdset');if(set&&!set.dataset.qsa&&!set.querySelector('.q8blk')){
  const secs=[...set.querySelectorAll(':scope>section')];
  QSA_SECS.forEach(([k,,lb])=>{const h=q8OptHTML(k);if(!h)return;const s=secs.find(x=>{const h4=x.querySelector('h4');return h4&&h4.textContent.includes(t(lb))})||secs[secs.length-1];if(s)s.insertAdjacentHTML('beforeend',h)});
  set.querySelectorAll('[data-q8o]').forEach(b=>b.onclick=()=>{const o=Q8OPT.find(x=>x.k===b.dataset.q8o);if(!o)return;const on=b.getAttribute('aria-pressed')!=='true';
    try{o.set(on)}catch(e){console.error(e)}save();try{if(curView()==='quran')renderQuran()}catch(e){}qpdSetOpen()})}}catch(e){console.error(e)}
  return _qa.apply(this,arguments)}}
{const _d=qsaDefs;qsaDefs=function(){const L=_d.apply(this,arguments);try{Q8OPT.forEach(o=>{if(o.def===undefined)return;L.push([`[data-q8o="${o.k}"]`,()=>!!o.get()!==!!o.def,()=>o.set(!!o.def)])})}catch(e){}return L}}
/* the settings index (search inside the window and on the Settings page) knows them too */
{const _i=qsaIndex;qsaIndex=function(){const L=_i.apply(this,arguments);try{Q8OPT.forEach(o=>L.push([o.sec,o.lb,`[data-q8o="${o.k}"]`]))}catch(e){}return L}}

const Q8A={num:'',numT:0,whl:0,curT:0,hold:null,holdFired:false,slT:0};
const q8aOne=()=>qVisPages().length===1;
const q8aCur=()=>qVisPages()[0]||S.quran.view||1;
function q8aPgOf(pg){const b=pg&&pg.querySelector('[data-bm]');return b?+b.dataset.bm:0}
function q8aWhere(p){const s=qSurahAt(p);return t('q8a.where',p,s.name,qJuzAt(p))}
function q8aGo(p){p=Math.max(1,Math.min(604,Math.round(p)));try{qzReset()}catch(e){}qShow(p)}

Q8OPT.push({sec:'mushaf',h:'q8a.h',k:'tq',ic:'text',lb:'q8a.tq',def:false,get:()=>!!qbvV().tq,set:on=>q8Vw('tq',on)},
  {sec:'mushaf',h:'q8a.h',k:'whl',ic:'arrowsH',lb:'q8a.whl',def:false,get:()=>!!qbvV().whl,set:on=>q8Vw('whl',on)},
  {sec:'mushaf',h:'q8a.h',k:'wbar',ic:'target',lb:'q8a.wbar',def:true,get:()=>!qbvV().nowb,set:on=>q8Vw('nowb',!on)},
  {sec:'mushaf',h:'q8a.h',k:'bdg',ic:'flag',lb:'q8a.bdg',def:true,get:()=>!qbvV().nobdg,set:on=>q8Vw('nobdg',!on)});

/* ---- 1 catchword ---- */
function q8aTq(el){const pg=el.closest('.qpage');if(!pg)return;const f=pg.querySelector('.qf');if(!f)return;let s=f.querySelector('.q8tq');
  const r=el.dataset.r,p=+el.dataset.p;if(!qbvV().tq||p>=604||!QB[r]){if(s)s.remove();return}
  let w='';try{const lay=qLayout(r,p+1);for(let l=1;l<=15&&!w;l++){const L=lay.lines[l];if(L&&L.w&&L.w.length)w=L.w[0].replace(/[\s ]*[٠-٩۰-۹]+$/,'').replace(/^[۞۩\s]+/,'')}}catch(e){}
  if(!w){if(s)s.remove();return}
  if(!s){s=document.createElement('span');s.className='q8tq';s.setAttribute('aria-hidden','true');f.append(s)}
  s.style.fontFamily=`'Q_${r}'`;s.textContent=w;s.title=t('q8a.tqT')}
try{hookFn('qRenderMP',()=>qRenderMP,f=>{qRenderMP=f},'post',function(el){try{q8aTq(el)}catch(e){}})}catch(e){}

/* ---- 2 wheel ---- */
{const m=$('#mushaf');if(m)m.addEventListener('wheel',e=>{if(e.ctrlKey||!qbvV().whl||MOB.matches||!e.target.closest('#spread'))return;if(QZ.s>1.01)return;
  e.preventDefault();const n=Date.now();if(n-Q8A.whl<450||Math.abs(e.deltaY)<8)return;Q8A.whl=n;qStep(e.deltaY>0?1:-1)},{passive:false})}

/* ---- 3, 5, 6, 15, 17 keys (capture, before the page's own arrows) ---- */
function q8aNumShow(){let b=$('#q8Num');if(!Q8A.num){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='q8Num';b.className='q8num';b.setAttribute('role','status');document.body.append(b)}
  const p=+Q8A.num,ok=p>=1&&p<=604;b.innerHTML=`<b>${esc(Q8A.num)}</b><span>${ok?esc(q8aWhere(p)):esc(t('q8a.numBad'))}</span><small>${esc(t('q8a.numEnter'))}</small>`;
  clearTimeout(Q8A.numT);Q8A.numT=setTimeout(()=>{Q8A.num='';q8aNumShow()},3500)}
function q8aKeyOk(e){if(typeof curView!=='function'||curView()!=='quran')return false;const tg=e.target;
  if(tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)||tg.isContentEditable))return false;if($('.modal.on')||$('#cmdk.on')||(typeof LOCKED!=='undefined'&&LOCKED))return false;return true}
window.addEventListener('keydown',e=>{if(!q8aKeyOk(e))return;const k=e.key,rtl=true;
  if(/^[0-9٠-٩]$/.test(k)&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!ANDROID){const d=String('٠١٢٣٤٥٦٧٨٩'.indexOf(k)>=0?'٠١٢٣٤٥٦٧٨٩'.indexOf(k):k);if((Q8A.num+d).length>3)return;Q8A.num+=d;q8aNumShow();e.preventDefault();e.stopImmediatePropagation();return}
  if(Q8A.num&&k==='Backspace'){Q8A.num=Q8A.num.slice(0,-1);q8aNumShow();e.preventDefault();return}
  if(Q8A.num&&k==='Enter'){const p=+Q8A.num;Q8A.num='';q8aNumShow();if(p>=1&&p<=604)q8aGo(p);e.preventDefault();e.stopImmediatePropagation();return}
  if(k==='Escape'){if(Q8A.num){Q8A.num='';q8aNumShow();e.preventDefault();return}if($('#qtjBar'))return;
    if(QZ.s>1.01){qzReset();e.preventDefault();e.stopImmediatePropagation();return}
    if(S.quran.hide){qHideSet(false);try{qToolbarState()}catch(er){}e.preventDefault();e.stopImmediatePropagation();return}
    if(document.documentElement.classList.contains('qfs')&&!ANDROID){qFs(false);e.preventDefault();e.stopImmediatePropagation()}return}
  if((k==='g'||k==='G'||e.code==='KeyG')&&(e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey){const b=$('#qbGoTo');if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}return}
  if(e.altKey||e.metaKey)return;
  const cur=q8aCur(),si=qSurahIdx(cur);
  if((k==='Home'||k==='End')&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();q8aGo(k==='Home'?QS[si][2]:QS[si][3]);return}
  if(k==='ArrowLeft'||k==='ArrowRight'){const fwd=(k==='ArrowLeft')===rtl?1:-1;
    if(e.shiftKey&&!e.ctrlKey){e.preventDefault();e.stopImmediatePropagation();
      let j=fwd>0?si+1:(QS[si][2]<cur?si:si-1);if(fwd>0)while(j<113&&QS[j][2]<=cur)j++;else while(j>0&&QS[j][2]>=cur)j--;j=Math.max(0,Math.min(113,j));q8aGo(QS[j][2]);toast(qSurahName(j+1));return}
    if(e.ctrlKey&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const ju=qJuzAt(cur)-1;let j=ju+fwd;if(fwd<0&&QJ[ju]<cur)j=ju;j=Math.max(0,Math.min(29,j));q8aGo(QJ[j]);toast(t('q.juz')+' '+(j+1));return}}},true);

/* ---- 4 cursor in full screen ---- */
document.addEventListener('mousemove',()=>{const h=document.documentElement;if(!h.classList.contains('qfs'))return;h.classList.remove('q8nocur');clearTimeout(Q8A.curT);
  Q8A.curT=setTimeout(()=>{if(h.classList.contains('qfs')&&!$('#q8Sl:active'))h.classList.add('q8nocur')},2000);q8aSlShow()},{passive:true});

/* ---- 12 the page slider in full screen ---- */
function q8aSl(){let w=$('#q8SlW');if(!document.documentElement.classList.contains('qfs')||curView()!=='quran'){if(w)w.remove();return}
  if(!w){w=document.createElement('div');w.id='q8SlW';w.className='q8slw';w.innerHTML=`<output id="q8SlO"></output><input type="range" id="q8Sl" min="1" max="604" step="1" aria-label="${esc(t('q8a.sl'))}">`;document.body.append(w);
    const i=w.querySelector('#q8Sl'),o=w.querySelector('#q8SlO');
    i.oninput=()=>{o.textContent=q8aWhere(+i.value);w.classList.add('drag');q8aSlShow()};
    i.onchange=()=>{w.classList.remove('drag');q8aGo(+i.value)};
    ['pointerdown','touchstart'].forEach(ev=>i.addEventListener(ev,()=>{o.textContent=q8aWhere(+i.value);w.classList.add('drag')},{passive:true}));
    ['pointerup','touchend'].forEach(ev=>i.addEventListener(ev,()=>w.classList.remove('drag'),{passive:true}))}
  const i=w.querySelector('#q8Sl');if(document.activeElement!==i)i.value=q8aCur()}
function q8aSlShow(){const w=$('#q8SlW');if(!w)return;w.classList.add('on');clearTimeout(Q8A.slT);Q8A.slT=setTimeout(()=>{if(!w.classList.contains('drag'))w.classList.remove('on')},2600)}
{const m=$('#mushaf');if(m)m.addEventListener('touchstart',()=>{if(document.documentElement.classList.contains('qfs'))q8aSlShow()},{passive:true})}
try{hookFn('qFs',()=>qFs,f=>{qFs=f},'post',function(on){try{q8aSl();if(!on)document.documentElement.classList.remove('q8nocur')}catch(e){}})}catch(e){}

/* ---- 7, 8, 9, 11, 13, 19 after each render ---- */
function q8aPaint(){if(curView()!=='quran')return;const V=qbvV(),Q=S.quran,one=q8aOne(),cur=q8aCur(),step=one?1:2;
  const nx=$('#qNextP'),pv=$('#qPrevP');if(nx){const p=cur+step;nx.title=p<=604?t('q8a.to',q8aWhere(Math.min(604,p))):t('q8a.end')}if(pv){const p=Math.max(1,cur-step);pv.title=cur>1?t('q8a.to',q8aWhere(p)):t('q8a.start')}
  /* 8, 9 badges */
  let wt=0;try{const k=kheToday();if(k)wt=k.to}catch(e){}
  let hz=new Set();try{const H=Q.hplan,tk=todayKey();if(H&&!(H.log||{})[tk]&&(!H.days||H.days.includes(new Date().getDay())))hplToday().forEach(x=>hz.add(x.p))}catch(e){}
  $$('#spread .qpage').forEach(pg=>{const p=q8aPgOf(pg),h=pg.querySelector('.qh');if(!p||!h)return;h.querySelectorAll('.q8bdg').forEach(x=>x.remove());
    if(!V.nobdg){if(p===wt)h.insertAdjacentHTML('beforeend',`<em class="q8bdg w">${uicSvg('flag','')}${esc(t('q8a.bW'))}</em>`);
      if(hz.has(p))h.insertAdjacentHTML('beforeend',`<em class="q8bdg h">${uicSvg('brain','')}${esc(t('q8a.bH'))}</em>`)}
    const js=h.querySelector(':scope>span:last-child');if(js&&!js.dataset.q8){js.dataset.q8='1';js.classList.add('q8jz');js.setAttribute('role','button');js.tabIndex=0;js.title=t('q8a.jzT');
      js.addEventListener('click',e=>{e.stopPropagation();const b=$('#qbGoTo');if(b)b.click()});js.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();js.click()}})}
    const n=pg.querySelector('.qn');if(n&&!n.dataset.q8){n.dataset.q8='1';n.addEventListener('mouseenter',()=>{n.title=q8aLast(p)});
      n.addEventListener('contextmenu',e=>{e.preventDefault();const s=qSurahAt(p);copyTxt(t('q8a.ref',s.name,p,qJuzAt(p)))})}});
  /* 13 wird bar */
  const m=$('#mushaf');let b=$('#q8Wp');const q=qDay(todayKey());let fr=0,lab='';
  try{if(Q.wirdU==='min'){const w=+Q.wirdM||20;fr=Math.min(1,(qWirdMinOf(q)||0)/w)}else fr=Math.min(1,(+q.read||0)/Math.max(1,+Q.wird||5));lab=qWirdSub(q)}catch(e){}
  if(V.nowb||!m||qCovered(Q.page)>=604){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='q8Wp';b.className='q8wp';b.setAttribute('role','progressbar');b.setAttribute('aria-valuemin','0');b.setAttribute('aria-valuemax','100');b.innerHTML='<i></i>';m.prepend(b)}
  b.classList.toggle('full',fr>=1);b.querySelector('i').style.width=(fr*100).toFixed(1)+'%';b.title=lab;b.setAttribute('aria-valuenow',Math.round(fr*100));b.setAttribute('aria-label',t('q8a.wbar')+': '+lab)}
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{q8aPaint();q8aSl()}catch(e){console.error(e)}})}catch(e){}
try{hookFn('qSlideCommit',()=>qSlideCommit,f=>{qSlideCommit=f},'post',function(){try{q8aPaint();q8aSl()}catch(e){}})}catch(e){}

/* ---- 11 last read ---- */
function q8aLast(p){const ks=Object.keys(S.days||{}).sort().reverse(),tk=todayKey();
  for(const k of ks){const d=S.days[k];const g=d&&d.quran&&d.quran.pgs;if(g&&g.includes(p)){const n=daysBetween(k,tk);return n<=0?t('q8a.lastT'):n===1?t('q8a.lastY'):t('q8a.lastN',n)}}return t('q8a.lastNo')}

/* ---- 10 ayah name on hover (PC) ---- */
{const m=$('#mushaf');if(m)m.addEventListener('mouseover',e=>{if(MOB.matches)return;const sp=e.target.closest&&e.target.closest('.mp span[data-k]');if(!sp||sp.title)return;
  const [s,a]=sp.dataset.k.split(':').map(Number);if(s&&a)sp.title=t('q8a.ayT',qSurahName(s),a)},{passive:true})}

/* ---- 14 double click zoom on picture pages ---- */
{const m=$('#mushaf');if(m)m.addEventListener('dblclick',e=>{const R=RIWAYAT[S.quran.riwaya]||{};if(R.kind!=='img'||MOB.matches)return;const el=e.target.closest&&e.target.closest('.qimg');if(!el)return;
  e.preventDefault();if(QZ.s>1.01){qzReset();return}const z=qzEl();if(!z)return;const r=z.parentElement.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top;QZ.s=2;QZ.x=-cx;QZ.y=-cy;qzApply()})}

/* ---- 16 hold an arrow ---- */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#qPrevP,#qNextP');if(!b||e.button)return;Q8A.holdFired=false;clearTimeout(Q8A.hold);clearInterval(Q8A.holdI);
  Q8A.hold=setTimeout(()=>{Q8A.holdFired=true;Q8A.holdI=setInterval(()=>{if(!b.isConnected){clearInterval(Q8A.holdI);return}b.click()},320);b.click()},480)},true);
['pointerup','pointercancel','pointerleave'].forEach(ev=>document.addEventListener(ev,e=>{if(!Q8A.hold&&!Q8A.holdI)return;if(ev==='pointerleave'&&e.target!==document)return;clearTimeout(Q8A.hold);clearInterval(Q8A.holdI);Q8A.hold=null;Q8A.holdI=null},true));
document.addEventListener('click',e=>{if(!Q8A.holdFired||!e.isTrusted)return;const b=e.target.closest&&e.target.closest('#qPrevP,#qNextP');if(!b)return;Q8A.holdFired=false;e.preventDefault();e.stopImmediatePropagation()},true);

/* ---- 20 reduce motion: the turn is instant ---- */
{const _g=qSlideGo;qSlideGo=function(d){if(QRA.rm()&&!S.quran.turn){S.quran.turn='none';try{return _g.apply(this,arguments)}finally{delete S.quran.turn}}return _g.apply(this,arguments)}}

/* ---- the key list ---- */
try{hookFn('openKeys',()=>openKeys,f=>{openKeys=f},'post',function(){try{const L=$('#infoBox .fdvks');if(!L||L.querySelector('.q8k'))return;
  L.insertAdjacentHTML('beforeend',[['0–9 ⏎','q8a.kNum'],['Home End','q8a.kHome'],['Shift+← →','q8a.kSur'],['Ctrl+← →','q8a.kJuz'],['Ctrl+G','q8a.kGo'],['Esc','q8a.kEsc']].map(([k,l])=>`<div class="q8k"><kbd>${esc(k)}</kbd><span>${esc(t(l))}</span></div>`).join(''))}catch(e){}})}catch(e){}
