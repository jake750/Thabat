/* 3.221.0 Quran list of 200, group I: appearance, accessibility, phone (161–180, prefix q8i) */
const Q8I={last:0,scr:{},np:0};
function q8iCur(){const Q=S.quran,v=Q.view||1,one=MOB.matches||document.documentElement.classList.contains('qfs-one');return one?Math.max(1,Math.min(604,Q.pv||v)):v}
/* 161: a polite live region tells screen readers the page, surah and juz */
function q8iLive(){let el=$('#q8iLive');if(!el){document.body.insertAdjacentHTML('beforeend','<div id="q8iLive" class="q8isr" role="status" aria-live="polite"></div>');el=$('#q8iLive')}return el}
function q8iSay(){if(curView()!=='quran')return;const p=q8iCur();if(!p||p===Q8I.last)return;Q8I.last=p;clearTimeout(Q8I.lt);
  Q8I.lt=setTimeout(()=>{try{const s=qSurahAt(p);q8iLive().textContent=`${t('q.page')} ${p} · ${s?qSurahName(s.i+1):''} · ${t('q.juz')} ${qJuzAt(p)}`}catch(e){}},450)}
try{hookFn('qBarUpdate',()=>qBarUpdate,f=>{qBarUpdate=f},'post',function(){try{q8iSay()}catch(e){}})}catch(e){}
/* 162, 175, 180: names for icon-only buttons, surah headers as headings, the Arabic surah name as a tooltip */
function q8iA11y(){const sel='#mushaf button,#qbTop button,.qbsh button,#qFsUi button';
  $$(sel).forEach(b=>{if(b.hasAttribute('aria-label'))return;const tx=(b.textContent||'').trim(),ti=b.getAttribute('title');if(ti&&tx.length<=2)b.setAttribute('aria-label',ti.replace(/\s*\([A-Z.\\]\)$/,''))});
  ['qPrevP','qNextP'].forEach(id=>{const b=document.getElementById(id);if(b&&b.title)b.setAttribute('aria-label',b.title)});
  $$('#spread .ml.sn').forEach(h=>{if(!h.getAttribute('role')){h.setAttribute('role','heading');h.setAttribute('aria-level','3')}});
  if(LANG!=='ar'){const se=$('#qSurah');if(se)[...se.options].forEach((o,i)=>{if(QS[i]&&!o.title){o.title=QS[i][0];o.lang='ar'}});
    const pos=$('#qbPos');if(pos){try{const s=qSurahAt(q8iCur());if(s)pos.title=QS[s.i][0]}catch(e){}}}}
/* 164, 174: high-contrast text pages and flat pages in the dark mushaf (this device) */
function q8iView(){const m=$('#mushaf');if(!m)return;const V=qbvV();m.classList.toggle('q8i-hc',!!V.hc);m.classList.toggle('q8i-nosh',!!V.nosh)}
try{hookFn('qbvApply',()=>qbvApply,f=>{qbvApply=f},'post',function(){try{q8iView()}catch(e){}})}catch(e){}
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{q8iView();q8iA11y();q8iSide();q8iNp()}catch(e){}})}catch(e){}
{const _mp=qRenderMP;qRenderMP=function(el){const r=_mp.apply(this,arguments);try{el.querySelectorAll('.ml.sn').forEach(h=>{h.setAttribute('role','heading');h.setAttribute('aria-level','3')})}catch(e){}return r}}
/* 176: the highlight can follow the app's accent colour */
try{QBV_COL.acc='var(--accent)'}catch(e){}
/* 165, 166: swipe a sheet down to close it; it keeps its scroll position (its tab was already kept) */
function q8iSheet(s){if(!s||s.dataset.q8i)return;s.dataset.q8i=1;const box=s.querySelector('.qbshbox'),hd=s.querySelector('.qbshh');if(!box||!hd)return;
  box.insertAdjacentHTML('afterbegin','<i class="q8igrab" aria-hidden="true"></i>');
  let y0=null,dy=0,pid=null;const zone=e=>e.target.closest('.q8igrab')||(e.target.closest('.qbshh')&&!e.target.closest('button'));
  box.addEventListener('pointerdown',e=>{if(!zone(e)||e.button)return;y0=e.clientY;dy=0;pid=e.pointerId;try{box.setPointerCapture(pid)}catch(er){}box.classList.add('q8idrag')});
  box.addEventListener('pointermove',e=>{if(y0==null||e.pointerId!==pid)return;dy=Math.max(0,(e.clientY-y0)/uiZoom());box.style.transform=dy?`translateY(${dy}px)`:''});
  const end=()=>{if(y0==null)return;y0=null;box.classList.remove('q8idrag');box.style.transform='';if(dy>70)qbClose();dy=0};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end)}
{const _qs=qbSheet;qbSheet=function(){const s=_qs.apply(this,arguments);try{q8iSheet(s)}catch(e){}return s}}
{const _c=qbClose;qbClose=function(){try{$$('.qbsh').forEach(s=>{if(!s.hidden){const b=s.querySelector('.qbshbox');Q8I.scr[s.id]=[b?b.scrollTop:0,(s.querySelector('.qbshb')||{}).scrollTop||0]}});}catch(e){}return _c.apply(this,arguments)}}
{const _o=qbOpen;qbOpen=function(id){const r=_o.apply(this,arguments);try{const s=$('#'+id),v=Q8I.scr[id];if(s&&v){const b=s.querySelector('.qbshbox'),c=s.querySelector('.qbshb');if(b)b.scrollTop=v[0];if(c)c.scrollTop=v[1]}}catch(e){}return r}}
/* 167, 179: Back and Esc close the picture-page ayah bar, then an open sheet */
function q8iBackStep(){if($('.modal.on')||$('.praymodal.on')||$('#ppPop'))return false;
  if($('#qtjBar')){qtjClear();return true}
  if([...$$('.qbsh')].some(s=>!s.hidden)){qbClose();return true}return false}
{const _b=thabatBack;thabatBack=function(){try{if(q8iBackStep())return true}catch(e){}return _b.apply(this,arguments)}}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;try{if(curView()==='quran'&&q8iBackStep()){e.preventDefault();e.stopPropagation()}}catch(er){}},true);
/* 171, 172: the PC side panel: drag its edge to resize, hide it with a button or the \ key */
function q8iSide(){const w=$('#v-quran .qwrap');if(!w)return;let W=+localStorage.getItem('q8iSideW')||0,H=localStorage.getItem('q8iSideH')==='1';
  w.classList.toggle('q8iwd',W>=280);if(W>=280)w.style.setProperty('--q8iw',W+'px');w.classList.toggle('q8ihide',H);
  let h=w.querySelector(':scope>.q8ih');if(!h){w.insertAdjacentHTML('beforeend',`<div class="q8ih"><button type="button" class="q8isb"></button></div>`);h=w.querySelector(':scope>.q8ih');
    h.querySelector('.q8isb').onclick=e=>{e.stopPropagation();q8iSideHide(localStorage.getItem('q8iSideH')!=='1')};
    let drag=null;h.addEventListener('pointerdown',e=>{if(e.target.closest('.q8isb')||e.button||w.classList.contains('q8ihide'))return;drag={id:e.pointerId};try{h.setPointerCapture(e.pointerId)}catch(er){}h.classList.add('on');e.preventDefault()});
    h.addEventListener('pointermove',e=>{if(!drag)return;const r=w.getBoundingClientRect(),z=uiZoom(),rtl=getComputedStyle(w).direction==='rtl';let px=(rtl?e.clientX-r.left:r.right-e.clientX)/z-9;px=Math.round(Math.max(280,Math.min(620,px)));drag.w=px;w.classList.add('q8iwd');w.style.setProperty('--q8iw',px+'px')});
    const end=()=>{if(!drag)return;const px=drag.w;drag=null;h.classList.remove('on');if(px){localStorage.setItem('q8iSideW',px);try{renderQuran()}catch(er){}}};
    h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
    h.addEventListener('dblclick',e=>{if(e.target.closest('.q8isb'))return;localStorage.removeItem('q8iSideW');w.classList.remove('q8iwd');w.style.removeProperty('--q8iw');try{renderQuran()}catch(er){}})}
  const b=h.querySelector('.q8isb'),lb=t(H?'q8i.sideShow':'q8i.sideHide');b.innerHTML=uicSvg(H?'prev':'next','');b.title=lb+' (\\)';b.setAttribute('aria-label',lb);b.setAttribute('aria-keyshortcuts','\\');b.setAttribute('aria-expanded',String(!H));h.title=H?'':t('q8i.drag')}
function q8iSideHide(on){if(on)localStorage.setItem('q8iSideH','1');else localStorage.removeItem('q8iSideH');q8iSide();try{renderQuran()}catch(e){}toast(t(on?'q8i.sideOff':'q8i.sideOn'))}
/* 170: the . key opens the tools sheet; \ hides the side panel */
try{FDV_KEYS.push(['Period','.','q8i.kTools',()=>{qbLayout();qbOpen('qbTools');setTimeout(()=>{const f=$('#qaTSearch');if(f&&!MOB.matches)f.focus()},60)}]);
  FDV_KEYS.push(['Backslash','\\','q8i.kSide',()=>{if(!MOB.matches)q8iSideHide(localStorage.getItem('q8iSideH')!=='1')}])}catch(e){}
/* 173: a middle click on a search result opens the ayah and keeps the search open */
document.addEventListener('mousedown',e=>{if(e.button===1&&e.target.closest('#qSres [data-k]'))e.preventDefault()},true);
document.addEventListener('auxclick',e=>{if(e.button!==1)return;const b=e.target.closest('#qSres [data-k]');if(!b)return;e.preventDefault();const [s,a]=b.dataset.k.split(':').map(Number);try{qGoAyah(s,a);b.classList.add('q8iseen');toast(t('q8i.opened',qSurahName(s)+' '+a))}catch(er){}});
/* 177: an optional light vibration on «I reached here» and on memorised marks */
{const _sp=qSetPage;qSetPage=function(np){const old=S.quran.page;const r=_sp.apply(this,arguments);try{if(q8O().vib&&S.quran.page!==old)vib(14)}catch(e){}return r}}
{const _sm=qSetMem;qSetMem=function(pages,on){const r=_sm.apply(this,arguments);try{if(q8O().vib)vib(on?[12,50,12]:10)}catch(e){}return r}}
/* 178: in full screen, the time left to the next prayer next to the page number */
function q8iNp(){let el=$('#q8iNp');const fu=$('#qFsUi');if(!fu)return;if(!el){const tm=$('#qFsTm')||$('#qFsPg');if(!tm)return;tm.insertAdjacentHTML('afterend','<span class="qfspg q8inp" id="q8iNp" hidden></span>');el=$('#q8iNp')}
  const on=document.documentElement.classList.contains('qfs')&&q8O().fsNp!==0;let nx=null;try{nx=on?nextPrayer():null}catch(e){}
  el.hidden=!nx;if(!nx){clearInterval(Q8I.np);Q8I.np=0;return}const m=Math.max(0,Math.ceil((nx.t-Date.now())/6e4));
  el.innerHTML=uicSvg('clock','')+esc(t('next.in',t('pr.'+nx.k),m>=60?t('dur.hm',Math.floor(m/60),m%60):minW(m)).replace(/<[^>]+>/g,''));
  if(!Q8I.np)Q8I.np=setInterval(()=>{try{q8iNp()}catch(e){}},30000)}
try{hookFn('qFs',()=>qFs,f=>{qFs=f},'post',function(){try{q8iNp()}catch(e){}})}catch(e){}
/* 168: Enter in the tools search opens the first tool it shows */
function q8iTsEnter(){const inp=$('#qaTSearch');if(!inp||inp.dataset.q8i)return;inp.dataset.q8i=1;inp.setAttribute('enterkeyhint','go');
  inp.addEventListener('keydown',e=>{if(e.key!=='Enter'||!inp.value.trim())return;const b=$('#qbTools .qbshb>button.qahit');if(b){e.preventDefault();b.click()}})}
/* tools sheet: hide the side panel (PC) */
try{hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{const tb=$('#qbTools .qbshb');if(!tb)return;let b=$('#q8iSideB');
  if(!b){tb.insertAdjacentHTML('beforeend',`<button class="btn sm ghost qbtool q8ipc" id="q8iSideB" data-qbl="1">${uicSvg('expand','')}<small>${esc(t('q8i.sideT'))}</small></button>`);b=$('#q8iSideB');b.onclick=()=>{qbClose();q8iSideHide(localStorage.getItem('q8iSideH')!=='1')}}
  b.title=t('q8i.sideT')+' (\\)';q8iA11y();q8iTsEnter()}catch(e){}})}catch(e){}
/* options in the settings window */
try{Q8OPT.push({sec:'mushaf',h:'q8i.h',k:'hc',ic:'eye',lb:'q8i.hc',def:false,get:()=>!!qbvV().hc,set:on=>{q8Vw('hc',on);q8iView()}},
  {sec:'mushaf',h:'q8i.h',k:'nosh',ic:'moon',lb:'q8i.nosh',def:false,get:()=>!!qbvV().nosh,set:on=>{q8Vw('nosh',on);q8iView()}},
  {sec:'mushaf',h:'q8i.h',k:'vib',ic:'phone',lb:'q8i.vib',def:false,get:()=>!!q8O().vib,set:on=>{if(on){q8O().vib=1;vib(14)}else delete q8O().vib}},
  {sec:'mushaf',h:'q8i.h',k:'fsNp',ic:'clock',lb:'q8i.fsNp',def:true,get:()=>q8O().fsNp!==0,set:on=>{if(on)delete q8O().fsNp;else q8O().fsNp=0;q8iNp()}})}catch(e){}
