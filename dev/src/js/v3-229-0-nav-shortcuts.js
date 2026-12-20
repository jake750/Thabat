/* ============ v3.229.0 his pick «أ · اختصارات» 2026-12-20: a long press on a button of the phone's bar opens that page's shortcuts ============ */
/* Like the shortcuts of an app icon on the phone's home screen: three or four things to do on that page, never a list of recent items, so it is
   never empty. Hold a button (380 ms): the panel grows out of it with the bar's own spring (stiffness 198, damping 17.4, measured in his recording),
   and its rows come in one after another. Without lifting the finger, slide onto a row and let go to run it; let go anywhere else and the panel stays
   open for a tap. A tap outside, scrolling, Back, Escape or another page closes it. The button's own tap (open the page) is not run after a hold.
   Keyboard: the menu key or Shift+F10 on a bar button, arrows inside, Escape back to the button. Phones only (the PC rail keeps its right click).
   Rows follow the «sections» switches the same way the command palette does (AREAS.cmd against each row's keywords). */
var NLP={el:null,btn:null,tm:0,hold:false,eat:false,x:0,y:0,id:null,hi:null,it:[],an:null};
function nlpOk(){return MOB.matches&&!!$('nav.side.flt')&&!(typeof NVC!=='undefined'&&NVC.on)}
/* the prayer whose time has come today and that he has not logged yet (the latest one) */
function nlpPrayer(){try{const pt=prayerTimes(new Date()),now=Date.now(),dk=todayKey();let k=null;for(const p of PRAYERS)if(pt[p]&&pt[p]<=now)k=p;return k&&!ux3Hand(dk,k)?k:null}catch(e){return null}}
/* morning adhkar until al-'asr, evening adhkar after it */
function nlpAdh(){try{const pt=prayerTimes(new Date());return pt.asr&&Date.now()>=pt.asr?'e':'m'}catch(e){return new Date().getHours()<15?'m':'e'}}
/* the library lesson he was last in, if the library is reachable */
function nlpLesson(){try{if(!LIB.base)return null;const P=LIBS().prog;let id=null,at=0;for(const k in P){const p=P[k];if(p&&!p.done&&(p.at||0)>at){at=p.at;id=k}}const it=id&&libItem(id);return it||null}catch(e){return null}}
function nlpItems(v){const I=(ic,l,run,kw,sub)=>({ic,l,run,kw:kw||'',sub:sub||''}),later=(view,f)=>()=>{showView(view);if(f)setTimeout(f,90)},L=[];
  if(v==='today'){const work=S.timer&&S.timer.mode==='work';
    L.push(I(work?'stop':'play',t(work?'nlp.tmEnd':'nlp.tmGo'),later('today',()=>timerAct(work?'stop':'start')),'timer'),
      I('checkSq',t('nlp.task'),later('today',()=>{const i=$('#taskIn');if(i){i.scrollIntoView({block:'center'});i.focus()}}),'task'));
    const k=nlpPrayer();if(k)L.push(I('mosque',t('nlp.pray',t('pr.'+k)),later('today',()=>{const c=[...document.querySelectorAll(`[data-pk="${k}"]`)].find(e=>e.offsetParent);if(!c)return;c.scrollIntoView({block:'center'});setTimeout(()=>ux3Tap(c),60)}),'prayer'));
    const a=nlpAdh();L.push(I(a==='m'?'sun':'moon',t(a==='m'?'adh.m':'adh.e'),later('today',()=>openAdhkar(a)),'adhkar'))}
  else if(v==='quran'){const pg=S.quran&&S.quran.page;
    L.push(I('book',t('nlp.qCont'),later('quran'),'quran',pg?t('nlp.page',pg):''),I('search',t('nlp.qFind'),later('quran',()=>qSearchOpen()),'quran'),
      I('bookmark',t('nlp.qMarks'),later('quran',()=>qbmOpen()),'quran'),I('brain',t('nlp.hifz'),later('quran',()=>openHz()),'hifz'))}
  else if(v==='cal'){L.push(I('calendar',t('nlp.ev'),()=>openEv(null,todayKey()),'event'),I('clipboard',t('nlp.agenda'),later('cal',()=>openAgenda()),'agenda'),
      I('target',t('nlp.calNow'),later('cal',()=>{const b=$('#calToday');b&&b.click()}),'calendar'))}
  else if(v==='brief'){L.push(I('chart',t('nlp.rvM'),()=>openReview('month'),'review'),I('trend',t('nlp.rvQ'),()=>qtrOpen(),'quarter review'),I('photo',t('nlp.wall'),()=>wallImage(),'wall image'))}
  else if(v==='boards'){L.push(I('pencil',t('nlp.note'),()=>thabatOpen('note'),'note'),I('inbox',t('nlp.inbox'),()=>openInbox(),'inbox'),
      I('palette',t('nlp.studio'),()=>{nbMode='studio';showView('boards')},'studio'))}
  else if(v==='lib'){const it=nlpLesson();if(it)L.push(I('play',t('nlp.lCont'),later('lib',()=>libPlay(it.id)),'library',(typeof libTitle==='function'?libTitle(it.n):it.n)));
    L.push(I('search',t('nlp.lFind'),later('lib',()=>{const q=$('#lshQ');if(q){q.scrollIntoView({block:'center'});q.focus()}}),'library'))}
  else if(v==='set'){L.push(I(S.settings.mode==='light'?'moon':'sun',t('nlp.theme'),()=>{S.settings.mode=S.settings.mode==='light'?'dark':'light';applyTheme();save()},'theme'),
      I('puzzle',t('nlp.areas'),()=>openAreas(),'sections'));
    if(typeof SY!=='undefined'&&SY.token)L.push(I('repeat',t('nlp.sync'),()=>syncNow({force:true}),'sync'))}
  /* sections he switched off take their rows with them, as in the command palette */
  try{const off=AREAS.filter(x=>x.cmd&&areaOff(x.k));if(off.length)return L.filter(c=>!off.some(x=>x.cmd.test(c.kw)))}catch(e){}
  return L}
function nlpHTML(b,L){const nm=b.querySelector('[data-i18n]');
  return`<div class="nlphd">${esc(nm?nm.textContent:'')}</div>`+L.map((x,i)=>`<button type="button" class="nlpit" role="menuitem" data-i="${i}">${uicSvg(x.ic,'')}<span>${esc(x.l)}</span>${x.sub?`<small>${esc(x.sub)}</small>`:''}</button>`).join('')}
/* the spring of the bar, 0 → 1, sixty points a second (same constants as the pill) */
function nlpPath(){const o=[0],h=1/240;let x=0,v=0;for(let i=0;i<90;i++){for(let n=4;n--;){v+=(-198*(x-1)-17.4*v)*h;x+=v*h}o.push(x);if(Math.abs(x-1)<.002&&Math.abs(v)<.05)break}o.push(1);return o}
function nlpOpen(b,keys){nlpClose(true);const L=nlpItems(b.dataset.v);if(!L.length)return;
  const p=document.createElement('div');p.className='card nlp';p.setAttribute('role','menu');p.setAttribute('aria-label',t('nlp.aria'));p.innerHTML=nlpHTML(b,L);document.body.append(p);
  NLP.el=p;NLP.btn=b;NLP.it=L;NLP.hi=null;b.setAttribute('aria-expanded','true');
  const z=uiZoom(),r=b.getBoundingClientRect(),bar=(b.closest('.navpill')||b).getBoundingClientRect(),W=innerWidth/z,H=innerHeight/z,w=p.offsetWidth,h=p.offsetHeight,
    cx=(r.left+r.width/2)/z,left=Math.max(10,Math.min(W-w-10,cx-w/2)),bottom=Math.max(10,H-Math.min(bar.top,r.top)/z+10);
  p.style.left=left+'px';p.style.bottom=bottom+'px';
  /* it grows out of the button: starts as the button's size at its place, the spring takes it to its own */
  /* origin o such that the shrunk box sits centred on the button: o·(1−sx) + sx·w/2 = the button's centre */
  const sx=Math.min(1,r.width/z/w),sy=Math.min(1,r.height/z/h),c=cx-left,ox=sx>.98?c:(c-sx*w/2)/(1-sx),dy=r.bottom/z-(H-bottom);p.style.transformOrigin=`${ox.toFixed(1)}px 100%`;
  if(!apmRM()&&!document.hidden){const P=nlpPath(),f=x=>{const q=Math.max(0,x);return{transform:`translateY(${(dy*(1-x)).toFixed(2)}px) scale(${(sx+(1-sx)*x).toFixed(4)},${(sy+(1-sy)*x).toFixed(4)})`,opacity:Math.min(1,q*2.5).toFixed(3)}};
    NLP.an=APM.na.call(p,P.map(f),{duration:(P.length-1)*1000/60,easing:'linear',fill:'none'});
    p.querySelectorAll('.nlphd,.nlpit').forEach((e,i)=>APM.na.call(e,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:260,delay:50+i*35,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))}
  p.addEventListener('click',e=>{const x=e.target.closest('.nlpit');if(x&&p.contains(x)){e.stopPropagation();nlpRun(+x.dataset.i)}});
  p.addEventListener('keydown',nlpKey);
  if(keys){const f=p.querySelector('.nlpit');f&&f.focus()}}
/* closes it; quick: without the motion (another one opens, or a page changes) */
function nlpClose(quick){const p=NLP.el,b=NLP.btn;if(!p)return;NLP.el=NLP.btn=NLP.hi=null;NLP.it=[];if(b)b.removeAttribute('aria-expanded');
  if(NLP.an){try{NLP.an.cancel()}catch(e){}NLP.an=null}
  if(quick||apmRM()||document.hidden){p.remove();return}
  p.style.pointerEvents='none';const a=APM.na.call(p,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(6px) scale(.92)'}],{duration:150,easing:'cubic-bezier(.36,0,.66,-.2)',fill:'forwards'});
  a.onfinish=()=>p.remove();setTimeout(()=>p.isConnected&&p.remove(),400)}
function nlpRun(i){const x=NLP.it[i];if(!x)return;nlpClose();try{vib(8)}catch(e){}try{x.run()}catch(e){console.warn('nlp',e)}}
function nlpHi(el){const x=el&&el.closest?el.closest('.nlpit'):null,p=NLP.el;if(!p||(x&&!p.contains(x)))return;if(x===NLP.hi)return;
  if(NLP.hi)NLP.hi.classList.remove('hi');NLP.hi=x;if(x){x.classList.add('hi');try{vib(4)}catch(e){}}}
function nlpKey(e){const p=NLP.el;if(!p)return;const L=[...p.querySelectorAll('.nlpit')],i=L.indexOf(document.activeElement);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();const b=NLP.btn;nlpClose();b&&b.focus();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=L.length,j=i<0?0:(i+(e.key==='ArrowDown'?1:-1)+n)%n;L[j].focus();return}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();L[e.key==='Home'?0:L.length-1].focus();return}
  if(e.key==='Tab'){nlpClose()}}
function nlpCancel(){if(NLP.tm){clearTimeout(NLP.tm);NLP.tm=0}NLP.hold=false}
{const nav=$('nav.side');if(nav){
  nav.addEventListener('pointerdown',e=>{NLP.eat=false;const b=e.target.closest('.navbtn[data-v]');if(!b||!nlpOk()||e.button>0)return;
    nlpCancel();NLP.x=e.clientX;NLP.y=e.clientY;NLP.id=e.pointerId;
    NLP.tm=setTimeout(()=>{NLP.tm=0;if(!nlpOk())return;NLP.hold=true;NLP.eat=true;nlpOpen(b);try{vib(12)}catch(x){}},380)},{passive:true});
  /* the hold must not also press the button, nor let the phone start a scroll or its own menu under the finger */
  nav.addEventListener('click',e=>{if(!NLP.eat)return;NLP.eat=false;e.preventDefault();e.stopPropagation()},true);
  nav.addEventListener('touchmove',e=>{if(NLP.hold&&e.cancelable)e.preventDefault()},{passive:false});
  nav.addEventListener('contextmenu',e=>{const b=e.target.closest('.navbtn[data-v]');if(!b||!MOB.matches)return;e.preventDefault();if(NLP.btn!==b&&nlpOk())nlpOpen(b)});
  nav.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.navbtn[data-v]');if(!b||!nlpOk())return;
    if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();nlpOpen(b,true)}})}}
addEventListener('pointermove',e=>{if(e.pointerId!==NLP.id)return;
  if(NLP.tm){if(Math.hypot(e.clientX-NLP.x,e.clientY-NLP.y)>10)nlpCancel();return}
  if(NLP.hold&&NLP.el)nlpHi(document.elementFromPoint(e.clientX,e.clientY))},{passive:true});
addEventListener('pointerup',e=>{if(e.pointerId!==NLP.id)return;const was=NLP.hold,hi=NLP.hi;nlpCancel();NLP.id=null;
  if(was&&hi&&NLP.el&&NLP.el.contains(hi))nlpRun(+hi.dataset.i);else if(hi){hi.classList.remove('hi');NLP.hi=null}},true);
addEventListener('pointercancel',e=>{if(e.pointerId!==NLP.id)return;nlpCancel();NLP.id=null},true);
/* a press anywhere else closes it (the press itself still does its work: another bar button opens its page) */
addEventListener('pointerdown',e=>{if(NLP.el&&!NLP.el.contains(e.target)&&!(NLP.btn&&NLP.btn.contains(e.target)))nlpClose()},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&NLP.el&&!NLP.el.contains(document.activeElement)){e.preventDefault();e.stopPropagation();nlpClose()}},true);
addEventListener('scroll',()=>{if(NLP.el&&!NLP.hold)nlpClose()},{capture:true,passive:true});
addEventListener('resize',()=>{if(NLP.el)nlpClose(true)});
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(){if(NLP.el)nlpClose(true)});
{const _tb=window.thabatBack;window.thabatBack=function(){if(NLP.el){nlpClose();return true}return _tb?_tb():false}}
