/* ============ v3.217.0 Quran list of 200, group E (81–100): the hifz session, repetition and recitation (prefix q8e) ============
   81 a ring fills round the counter's number up to the goal  82 (option q8O().rpAdv) at the goal the ayah counter moves to the next ayah
   83 (−1 existed) Backspace takes one back on the PC  84 (vibration existed) the counter flashes when it reaches the goal
   85 a summary when the counter is turned off (units, repetitions, minutes)  86 (word reveal existed) a recite bar: next word, next ayah
   87 «N of M words shown» on the recite bar  88 «hide from here» in the ayah menu: the ayat before it stay shown
   89 (drag reveal existed) «hide the page again» on the recite bar  90 Space shows the next word, Shift+Space the next ayah (when no counter runs)
   91 a timer for each stage of the guided session  92 a quiet flash when a new stage starts  93 an unfinished guided session can be resumed
   94 the page lock shows in the page header, a tap opens it  95 (first letters with their marks existed) a tap shows the whole word in first-letters mode
   96 «bring the words back» in the gradual fade bar  97 Shift+click on «memorised» marks every page since the last memorised one
   98 a quiet congratulation when a whole surah becomes memorised  99 the counter shows how long the session has run  100 Ctrl+Z undoes the last memorised mark */
const Q8E={tk:0,lastMem:null,noRec:0};
Q8OPT.push({sec:'hifz',h:'q8e.h',k:'rpAdv',ic:'repeat',lb:'q8e.rpAdv',def:false,get:()=>!!q8O().rpAdv,set:on=>{if(on)q8O().rpAdv=1;else delete q8O().rpAdv}});
function q8eMs(ms){const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')}
function q8eFlash(el){if(!el)return;el.classList.remove('q8efl');void el.offsetWidth;el.classList.add('q8efl')}

/* ---- 81 84 99 the counter box ---- */
function q8eRing(b,n,g){if(!b||!g)return;b.classList.add('q8ering');b.style.setProperty('--q8p',Math.min(100,n/g*100).toFixed(1));b.classList.toggle('ok',n>=g)}
hookFn('qrpPaint',()=>qrpPaint,f=>{qrpPaint=f},'post',function(){try{const el=$('#qrpBox');if(!el)return;const u=qrpUnit(),R=S.quran.rpS||{},n=((R[u.k]||{})[u.id])||0;q8eRing(el.querySelector('.qrpl1>b'),n,qrpGoal());
  const l2=el.querySelector('.qrpl2');if(l2&&R.at&&!l2.querySelector('.q8etm'))l2.insertAdjacentHTML('beforeend',` · <span class="q8etm" data-t0="${R.at}" title="${esc(t('q8e.sessT'))}">${uicSvg('clock','')} <b>${q8eMs(Date.now()-R.at)}</b></span>`);q8eTick()}catch(e){console.error(e)}});
hookFn('qrpPlus',()=>qrpPlus,f=>{qrpPlus=f},'post',function(d){try{if(!(d>0)||!qrpOn())return;const u=qrpUnit(),n=((S.quran.rpS[u.k]||{})[u.id])||0,g=qrpGoal();if(!g||n!==g)return;
  q8eFlash($('#qrpBox'));if(u.k==='r'&&q8O().rpAdv)setTimeout(q8eAdv,450)}catch(e){console.error(e)}});
function q8eAdv(){const Q=S.quran,g=qrpSeg(),len=g.b-g.a;let s=g.s,a=g.b+1;if(a>QAC[s]){if(s>=113){toast(t('q8e.advEnd'));return}s++;a=1}
  Q.rpSeg={s,a,b:Math.min(QAC[s],a+len)};save();qrpPaint();toast(t('q8e.advTo',qrpSegName(Q.rpSeg)));try{const p=qPageOf(s+1,a);if(!qVisPages().includes(p))qShow(p);setTimeout(()=>qHl(s+1,a),300)}catch(e){}}
/* 85 a summary when the counter stops */
{const _set=qrpSet;qrpSet=function(on){let R=null;try{const r=S.quran.rpS;if(!on&&r&&r.on)R=JSON.parse(JSON.stringify(r))}catch(e){}const res=_set.apply(this,arguments);
  try{if(R){const vals=[...Object.values(R.p||{}),...Object.values(R.r||{})],reps=vals.reduce((a,b)=>a+b,0),units=vals.filter(x=>x>0).length,min=Math.max(1,Math.round((Date.now()-(R.at||Date.now()))/6e4)),su=Object.values(R.s||{}).reduce((a,b)=>a+b,0);
    if(reps>0||su>0)openInfo(esc(t('q8e.sumT')),`<div class="q8esum">${uicSvg('checkCirc','')}<div><b>${reps}</b><small>${esc(t('q8e.sumR'))}</small></div><div><b>${units}</b><small>${esc(t('q8e.sumU'))}</small></div><div><b>${min}</b><small>${esc(t('q8e.sumM'))}</small></div>${su?`<div><b>${su}</b><small>${esc(t('q8e.sumS'))}</small></div>`:''}</div>`)}}catch(e){console.error(e)}return res}}

/* ---- 91 92 93 the guided session ---- */
hookFn('hzdGsPaint',()=>hzdGsPaint,f=>{hzdGsPaint=f},'post',function(){try{const g=HZD.gs,el=$('#hzdGs');
  if(!g){try{localStorage.removeItem('thabat.q8e')}catch(e){}return}
  if(g.q8i!==g.i){const first=g.q8i==null;g.q8i=g.i;g.q8t=Date.now();if(!first)q8eFlash(el)}
  const b=el&&el.querySelector('.hzdg1>b');if(b&&!el.querySelector('.q8etm'))b.insertAdjacentHTML('afterend',`<span class="q8etm" data-t0="${g.q8t}" title="${esc(t('q8e.stT'))}">${uicSvg('clock','')} <b>${q8eMs(Date.now()-g.q8t)}</b></span>`);
  try{localStorage.setItem('thabat.q8e',JSON.stringify({t:Date.now(),gs:{p:g.p,s:g.s,a:g.a,i:g.i,st:g.st,n:g.n,c:g.c,at:g.at,hid:g.hid}}))}catch(e){}q8eTick()}catch(e){console.error(e)}});
function q8eTick(){if(Q8E.tk)return;Q8E.tk=setInterval(()=>{const els=$$('.q8etm[data-t0]');if(!els.length){clearInterval(Q8E.tk);Q8E.tk=0;return}if(document.visibilityState!=='visible')return;
  els.forEach(x=>{const b=x.querySelector('b');if(b)b.textContent=q8eMs(Date.now()-(+x.dataset.t0))})},1000)}
setTimeout(()=>{try{const o=JSON.parse(localStorage.getItem('thabat.q8e')||'null');localStorage.removeItem('thabat.q8e');if(!o||!o.gs||HZD.gs||Date.now()-o.t>12*36e5)return;const G=o.gs;
  toastAct(t('q8e.resume',G.p,t('hzd.st.'+G.st[G.i])),t('q8e.resumeB'),()=>{HZD.gs=Object.assign({pv:false},G,{at:G.at||Date.now()});if(curView()!=='quran')showView('quran');qShow(G.p);hzdGsStage()},20000)}catch(e){}},3200);

/* ---- 83 Backspace −1, 90 Space / Shift+Space in recite mode, 100 Ctrl+Z ---- */
function q8eTyping(e){const tg=e.target;return!!(tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)||tg.isContentEditable))}
window.addEventListener('keydown',e=>{try{if(curView()!=='quran'||q8eTyping(e)||$('.modal.on'))return;
  if(e.key==='Backspace'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(HZD.gs){const g=HZD.gs,k=g.st[g.i];if(g.n[k]>0){g.n[k]--;hzdGsPaint()}e.preventDefault();return}if(qrpOn()){e.preventDefault();qrpPlus(-1)}return}
  if(e.key===' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&S.quran.hide&&!HZD.gs&&!qrpOn()&&hzdHasText()){e.preventDefault();e.stopPropagation();if(e.shiftKey)q8eNextAyah();else q8eNextWord();return}
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&!(typeof QHL==='object'&&QHL.on)&&Q8E.lastMem&&Date.now()-Q8E.lastMem.at<10*6e4){e.preventDefault();q8eMemUndo()}}catch(er){}},true);

/* ---- 86 87 89 the recite bar ---- */
function q8eWords(){const L=[];[...$$('#spread [data-p]')].sort((a,b)=>(+a.dataset.p)-(+b.dataset.p)).forEach(pg=>pg.querySelectorAll('.ml span[data-k]').forEach(sp=>{const tx=sp.textContent.trim();if(tx&&!/^[\d٠-٩۰-۹۝﴾﴿()\s]+$/.test(tx))L.push(sp)}));return L}
function q8eShown(sp){return sp.classList.contains('wrev')||qRev.has(sp.dataset.k)}
function q8eNextWord(){const sp=q8eWords().find(x=>!q8eShown(x));if(!sp){toast(t('q8e.allShown'));return}QWR.add(qwrId(sp));qApplyMarks();vib(8);try{sp.scrollIntoView({block:'nearest'})}catch(e){}}
function q8eNextAyah(){const sp=q8eWords().find(x=>!q8eShown(x));if(!sp){toast(t('q8e.allShown'));return}const k=sp.dataset.k;qRev.add(k);qwrDropAyah(k);qApplyMarks();vib(10)}
function q8eRehide(){const ps=$$('#spread [data-p]').map(x=>x.dataset.p);q8eWords().forEach(sp=>qRev.delete(sp.dataset.k));[...QWR].forEach(id=>{if(ps.includes(id.split(':')[0]))QWR.delete(id)});qApplyMarks()}
function q8eRcBar(){let el=$('#q8eRc');const on=!!S.quran.hide&&curView()==='quran'&&hzdHasText();if(!on){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='q8eRc';el.className='q8erc';el.setAttribute('role','toolbar');const at=$('#hzdFdBar')||$('#qjBar')||$('.qbar');if(!at)return;at.after(el);
    el.onclick=e=>{const b=e.target.closest('[data-q8e]');if(!b)return;const a=b.dataset.q8e;if(a==='w')q8eNextWord();else if(a==='a')q8eNextAyah();else if(a==='h')q8eRehide()}}
  const W=q8eWords(),n=W.filter(q8eShown).length;
  el.innerHTML=`<span class="q8ern" title="${esc(t('q8e.hintT'))}">${uicSvg('eye','')} ${esc(t('q8e.shown',n,W.length))}</span><span class="q8ersp"></span><button type="button" class="btn sm ghost" data-q8e="w"${MOB.matches?'':` title="Space"`}>${esc(t('q8e.nw'))}</button><button type="button" class="btn sm ghost" data-q8e="a"${MOB.matches?'':` title="Shift+Space"`}>${esc(t('q8e.na'))}</button><button type="button" class="btn sm ghost" data-q8e="h"${n?'':' disabled'}>${uicSvg('eyeOff','')} ${esc(t('q8e.rh'))}</button>`}
hookFn('qApplyMarks',()=>qApplyMarks,f=>{qApplyMarks=f},'post',function(){try{q8eRcBar()}catch(e){}});
hookFn('qHideSet',()=>qHideSet,f=>{qHideSet=f},'post',function(){try{q8eRcBar()}catch(e){}});
hookFn('showView',()=>showView,f=>{showView=f},'post',function(){try{q8eRcBar()}catch(e){}});
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{q8eRcBar();q8eLockPaint()}catch(e){}});
window.addEventListener('pointerup',()=>{if(S.quran&&S.quran.hide)setTimeout(()=>{try{q8eRcBar()}catch(e){}},30)});

/* ---- 88 hide from here ---- */
function q8eHideFrom(s,a){const k0=s+':'+a,W=q8eWords();const i=W.findIndex(sp=>sp.dataset.k===k0);if(i<0){toast(t('hzd.textOnly'));return}
  if(!S.quran.hide)qHideSet(true);const before=new Set(W.slice(0,i).map(sp=>sp.dataset.k));before.delete(k0);before.forEach(k=>qRev.add(k));qRev.delete(k0);qwrDropAyah(k0);qApplyMarks();toast(t('q8e.hfOk',a))}
hookFn('qAyahMenu',()=>qAyahMenu,f=>{qAyahMenu=f},'post',function(s,a){try{const p=$('#ppPop');if(!p||p.querySelector('[data-q8hf]')||!hzdHasText())return;
  p.insertAdjacentHTML('beforeend',`<button data-q8hf="1">${uicSvg('eyeOff','')} ${esc(t('q8e.hf'))}</button>`);p.querySelector('[data-q8hf]').onclick=()=>{closePP();q8eHideFrom(s,a)}}catch(e){console.error(e)}});

/* ---- 94 the lock in the page header ---- */
function q8eLockPaint(){$$('#spread .qpage').forEach(pg=>{const h=pg.querySelector('.qh');if(!h)return;let b=h.querySelector('.q8elk');
  if(!HZD.lock){if(b)b.remove();return}if(!b){h.insertAdjacentHTML('beforeend',`<button type="button" class="q8elk" title="${esc(t('hzd.unlock'))}" aria-label="${esc(t('hzd.unlock'))}">${uicSvg('lock','')}</button>`);h.querySelector('.q8elk').onclick=e=>{e.stopPropagation();hzdLockSet(false)}}})}
hookFn('hzdLockSet',()=>hzdLockSet,f=>{hzdLockSet=f},'post',function(){try{q8eLockPaint()}catch(e){}});
hookFn('qShow',()=>qShow,f=>{qShow=f},'post',function(){try{if(HZD.lock)setTimeout(q8eLockPaint,80)}catch(e){}});

/* ---- 95 first letters: a tap shows the whole word ---- */
window.addEventListener('click',e=>{const m=$('#mushaf');if(!m||!m.classList.contains('hzdfl')||S.quran.hide)return;const sp=e.target.closest&&e.target.closest('#spread .ml span[data-k]');if(!sp||sp.classList.contains('hzdnum')||e.target.closest('.aen'))return;
  e.stopPropagation();e.preventDefault();sp.classList.toggle('q8efw');vib(8)},true);
hookFn('hzdFl',()=>hzdFl,f=>{hzdFl=f},'post',function(on){try{if(!on)$$('#spread .q8efw').forEach(x=>x.classList.remove('q8efw'))}catch(e){}});

/* ---- 96 the fade bar brings the words back ---- */
hookFn('hzdFdBar',()=>hzdFdBar,f=>{hzdFdBar=f},'post',function(){try{const el=$('#hzdFdBar');if(!el||el.querySelector('.q8efb'))return;const x=el.querySelector('[data-f="x"]');
  const h=`<button class="btn sm ghost q8efb" title="${esc(t('q8e.fdBack'))}"${HZD.lv?'':' disabled'}>${uicSvg('undo','')} ${esc(t('q8e.fdBack'))}</button>`;if(x)x.insertAdjacentHTML('beforebegin',h);else el.insertAdjacentHTML('beforeend',h);
  el.querySelector('.q8efb').onclick=e=>{e.stopPropagation();hzdFdStep(-HZD.lv)}}catch(e){}});

/* ---- 97 98 100 memorised marks ---- */
hookFn('qSetMem',()=>qSetMem,f=>{qSetMem=f},'pre',function(pages,on){try{const M=new Set(S.quran.memorized||[]);Q8E.before=M;if(!Q8E.noRec)Q8E.lastMem={at:Date.now(),on:!!on,pages:pages.slice(),was:pages.filter(p=>M.has(p))}}catch(e){}});
hookFn('qSetMem',()=>qSetMem,f=>{qSetMem=f},'post',function(pages,on){try{if(!on||Q8E.noRec)return;const B=Q8E.before||new Set(),M=new Set(S.quran.memorized||[]),done=[];
  for(let i=0;i<114;i++){const a=QS[i][2],b=QS[i][3];if(!pages.some(p=>p>=a&&p<=b))continue;let all=true,was=true;for(let p=a;p<=b;p++){if(!M.has(p))all=false;if(!B.has(p))was=false}if(all&&!was)done.push(i)}
  if(done.length)setTimeout(()=>toast(t('q8e.surDone',done.slice(0,4).map(i=>LANG==='ar'?QS[i][0]:QS[i][1]).join('، '))),400)}catch(e){console.error(e)}});
function q8eMemUndo(){const L=Q8E.lastMem;if(!L)return;Q8E.lastMem=null;Q8E.noRec=1;try{const was=new Set(L.was),on=L.pages.filter(p=>was.has(p)),off=L.pages.filter(p=>!was.has(p));if(on.length)qSetMem(on,true);if(off.length)qSetMem(off,false)}finally{Q8E.noRec=0}toast(t('q8e.memUndo'))}
window.addEventListener('click',e=>{if(!e.shiftKey)return;const b=e.target.closest&&e.target.closest('#spread [data-mem]');if(!b)return;const p=+b.dataset.mem,M=S.quran.memorized||[];if(M.includes(p))return;
  const last=Math.max(0,...M.filter(x=>x<p));if(!last||p-last<2)return;e.stopPropagation();e.preventDefault();const L=[];for(let x=last+1;x<=p;x++)L.push(x);qSetMem(L,true);toast(t('q8e.memRange',last+1,p))},true);
