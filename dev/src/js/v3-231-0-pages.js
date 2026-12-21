/* ============ v3.231.0 pages open whole sooner (phone) ============ */
/* 1. The page you leave keeps its styles and layout (class vkeep, css/v3-231-0-pages.css). A change of look or of the whole data drops
      them, so that a page never opens with the colours moving from the old look to the new one. */
function vkpOn(){return MOB.matches&&!!(window.CSS&&CSS.supports('content-visibility','hidden'))}
function vkpDrop(){$$('.view.vkeep').forEach(v=>v.classList.remove('vkeep'))}
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){const n=$('#v-'+v),o=$('.view.on');
  VKP.kept=!!(n&&n.classList.contains('vkeep'));if(o&&o!==n&&vkpOn())o.classList.add('vkeep')});
/*    what had to be measured on a page while it was away is measured when it opens, in the frame's shared lay-out */
hookFn('showView',()=>showView,f=>{showView=f},'post',function(v){const n=$('#v-'+v),L=n&&n._late;if(!L||!L.size)return;n._late=null;for(const [k,f] of L)readSoon(k,f)});
hookFn('applyTheme',()=>applyTheme,f=>{applyTheme=f},'pre',vkpDrop);
hookFn('applyI18n',()=>applyI18n,f=>{applyI18n=f},'pre',vkpDrop);
addEventListener('resize',vkpDrop);
/* 2. The summary, the notes, the library and the settings are not drawn again when a tap on the bar opens them and nothing was saved since (3.183 did this for
      the Quran and the calendar). Stricter than there: every save counts, a running timer counts by the minute, and so does coming back to the
      app (permissions can change outside). Anything else that opens a page (a search result, a button) still draws it. */
hookFn('save',()=>save,f=>{save=f},'post',function(){if(!SEC.sv)VKP.n++});
hookFn('renderAll',()=>renderAll,f=>{renderAll=f},'pre',function(){VKP.n++});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)VKP.n++});
/*    The calendar counts every save too (3.231: a task ticked from a notification could stay unticked there for five minutes) */
{const _s=secSig;secSig=function(v){if(v==='quran')return _s(v);if(v==='cal')return _s(v)+'|'+VKP.n;
  return[_s('cal'),v==='set'?setSig():VKP.n,v==='brief'?bMode+(+bAnchor)+(S.timer.mode==='work'?Math.floor(Date.now()/6e4):''):v==='boards'?nbMode:v==='lib'?[LIB.open,LIBX.q,LIB.busy,LIB.err,LIB.base,LORD.on,LSEL.on,(LIB.tree||[]).length]:''].join('|')};
 const _f=secFresh;secFresh=function(v){if(v==='quran'||v==='cal')return _f(v);
  if(!VKP.tap||!vkpOn()||(v==='boards'&&nbMode!=='notes'))return false;return _f(v)}}
/*    The Quran: turning a page saves the place after it was drawn, so coming back always drew all of it again. What is on the screen when you leave is
      up to date; only the side (today's reading, the map) is drawn again when something about the reading changed meanwhile, after the first picture
      or before you are back. Its first drawing also adds two empty lists to the state: marked after that. */
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qb2Secs();secMark('quran');VKP.side=false}catch(e){}});
hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){if(QPD.due)return;VKP.side=false;VKP.qn=VKP.n;try{qb11Paint()}catch(e){}try{VKP.qs=qsSig()}catch(e){}});   /* the map's «surahs» and «time per page» went away whenever the side was drawn on its own (since 3.197) */
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){if(v==='quran'||!SEC.quran||!vkpOn()||curView()!=='quran')return;
  if(SEC.quran.sig!==secSig('quran')){const sp=$('#spread');if(sp&&sp.firstElementChild&&!sp.querySelector('.fail,.qload')){secMark('quran');VKP.side=true}}});
hookFn('showView',()=>showView,f=>{showView=f},'post',function(v){if(v==='quran'&&vkpOn()&&vkpSideOld()&&!QPD.due){QPD.defer=true;try{renderQSide()}finally{QPD.defer=false}}});
hookFn('renderBrief',()=>renderBrief,f=>{renderBrief=f},'post',function(){secMark('brief')});
hookFn('renderBoardsView',()=>renderBoardsView,f=>{renderBoardsView=f},'post',function(){secMark('boards')});
hookFn('renderLib',()=>renderLib,f=>{renderLib=f},'post',function(){secMark('lib')});
hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'post',function(){secMark('set')});
/* 3. The first opening, and the one after a change, drew the page while you waited. Now pages are drawn and laid out while nobody touches the app.
      3.232: right after the start every page is prepared (the used ones first), not three after several seconds; a page is drawn in steps (its
      function, then its additions one by one), each in an idle moment, and a touch comes in between. Later on, after a change, the pages used in the
      last three days (three at most) are prepared again after 2.5 s without a touch. A finger put down on the bar starts its page at once, and a
      page opened half way is only finished. Not on the light tier, not for the notes board, never while the app is hidden. */
const VKP_V=['quran','brief','cal','boards','lib','set'],VKP_R={cal:['renderCal',()=>renderCal],brief:['renderBrief',()=>renderBrief],boards:['renderBoardsView',()=>renderBoardsView],lib:['renderLib',()=>renderLib],set:['renderSettings',()=>renderSettings]};
const VKJ={v:null,q:[],sig:'',run:false,press:0,todo:new Set(VKP_V)};
function vkpUsed(){let U={};try{U=JSON.parse(localStorage.getItem('thabat.use')||'{}')}catch(e){}const from=Date.now()-3*864e5,by=(a,b)=>(U['v:'+b]||0)-(U['v:'+a]||0),on=VKP_V.filter(v=>!areaOff(v==='brief'?'':v)).sort(by);
  return[...new Set([...on.filter(v=>U['v:'+v]>from).slice(0,3),...on.filter(v=>vkpEarly()||VKJ.todo.has(v))])]}
function vkpQ(){const Q=S.quran||{},R=RIWAYAT[Q.riwaya];return !!(R&&R.kind==='text'&&typeof QB==='object'&&QB[Q.riwaya]&&(QRDY.ok||performance.now()-(window.__thSplT||0)>9000))}   /* only a text mushaf that is already here: a scan could download; its words are measured first (v3-230) */
function vkpStale(v){const m=SEC[v];return !m||Date.now()-m.at>(v==='quran'?2159e4:29e4)||m.sig!==secSig(v)}
function vkpEarly(){return performance.now()-(window.__thSplT||0)<25000}   /* the start: every page is prepared, and again after a save, with a shorter wait */
function vkpQuiet(){return !document.hidden&&performance.now()-VKP.at>(vkpEarly()?700:2500)}
function vkpSoon(ms){clearTimeout(VKP.t);if(vkpOn())VKP.t=setTimeout(vkpWarm,Math.min(ms||3000,vkpEarly()?500:1e9))}
/*    the parts of a drawing: what runs before it, the function itself, each addition */
function hookSteps(name,cur){const H=hookFn.R&&hookFn.R[name];return H&&H.disp===cur?[...H.pre,()=>H.base(),...H.post]:[()=>cur()]}
function vkjDrop(){VKJ.v=null;VKJ.q=[]}
function vkjStart(v){const q=v==='quran',R=VKP_R[v];VKJ.v=v;VKJ.q=[];
  if(q&&vkpStale(v)){SEC.quran=null;const s=hookSteps('renderQuran',renderQuran);
    /* the side is drawn after it, in its own steps (as when the page opens: v3-197) */
    VKJ.q=s.map(f=>()=>{const o=[QPD.defer,QPD.due];QPD.defer=QPD.due=true;try{f()}finally{[QPD.defer,QPD.due]=o}});VKJ.q.push(()=>{VKP.side=true})}
  else if(!q&&vkpStale(v)){SEC[v]=null;VKJ.q=hookSteps(R[0],R[1]())}
  VKJ.main=VKJ.q.length;if(q&&(VKJ.main||VKP.side||vkpSideOld()))VKJ.q.push(...hookSteps('renderQSide',renderQSide));
  VKJ.sig=secSig(v);$('#v-'+v).classList.add('vkeep')}
function vkjStep(){const f=VKJ.q.shift();VKJ.main--;SEC.sv++;VKP.prep=true;try{f()}catch(e){console.error(e)}finally{VKP.prep=false;SEC.sv=Math.max(0,SEC.sv-1);if(VKJ.v)VKJ.sig=secSig(VKJ.v)}}
function vkjOk(){return VKJ.v&&VKJ.sig===secSig(VKJ.v)}
function vkjGo(d){VKJ.run=false;const v=VKJ.v;if(!v)return vkpSoon(300);const press=performance.now()<VKJ.press;
  if(curView()===v)return vkjDrop();if(!press&&!vkpQuiet())return vkpSoon();if(!vkjOk())vkjStart(v);
  const wait=()=>{try{return navigator.scheduling.isInputPending()}catch(e){return press}},t0=performance.now();
  while(VKJ.q.length){vkjStep();if(wait()||(press?performance.now()-t0>40:!d||(d.didTimeout?performance.now()-t0>12:d.timeRemaining()<4)))break}
  if(VKJ.q.length)return vkjNext(press);
  VKJ.todo.delete(v);const el=$('#v-'+v);vkjDrop();if(press)return vkpSoon();
  setTimeout(()=>qrdyIdle(()=>{if(vkpQuiet()&&curView()!==v&&el.classList.contains('vkeep'))try{const c=el.lastElementChild;if(c)c.getBoundingClientRect()}catch(e){}vkpSoon(vkpEarly()?60:300)},vkpEarly()?300:0),60)}
function vkjNext(press){if(VKJ.run)return;VKJ.run=true;if(press)setTimeout(vkjGo,0);else qrdyIdle(vkjGo,vkpEarly()?200:0)}   /* a screen that moves all the time (glass, a busy phone) leaves no idle moment: 12 ms of steps every 0.2 s then */
function vkpCan(){return !document.hidden&&!BOOTM.on&&perfTier()!=='lite'&&vkpOn()&&!!S.setupDone}
function vkpMay(v){return v!==curView()&&!(v==='boards'&&nbMode!=='notes')&&(v!=='quran'||vkpQ())}
function vkpWarm(){if(!vkpCan()||VKJ.run)return;
  if(!vkpQuiet()||!vkpEarly()&&$('.modal.on')){vkpSoon(1500);return}
  vkpPack();
  if(!VKJ.v||!vkpMay(VKJ.v)){const v=vkpUsed().find(v=>vkpMay(v)&&(vkpStale(v)||v==='quran'&&vkpSideOld()||!$('#v-'+v).classList.contains('vkeep')));vkjDrop();if(!v){if(VKJ.todo.has('quran')&&vkpEarly()&&!areaOff('quran')){
      /* the mushaf's text comes last: reading it holds the page up for a moment (up to 0.8 s on a slow phone), and that must not meet a tap in the first two seconds */
      if(!QRDY.done&&!VKJ.asked){VKJ.asked=true;clearTimeout(QRDY.t);qrdyIdle(qrdyRun)}vkpSoon()}return}vkjStart(v)}
  vkjNext(false)}
/*    a page opened half way: what is left of it now (the Quran's side comes after the first picture, as always); anything else that draws it starts over */
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){VKJ.todo.delete(v);if(VKJ.v!==v)return;if(vkjOk())while(VKJ.q.length&&(v!=='quran'||VKJ.main>0))vkjStep();vkjDrop()});
for(const [n,g,s,v] of [['renderQuran',()=>renderQuran,f=>{renderQuran=f},'quran'],['renderCal',()=>renderCal,f=>{renderCal=f},'cal'],['renderBrief',()=>renderBrief,f=>{renderBrief=f},'brief'],['renderBoardsView',()=>renderBoardsView,f=>{renderBoardsView=f},'boards'],['renderLib',()=>renderLib,f=>{renderLib=f},'lib'],['renderSettings',()=>renderSettings,f=>{renderSettings=f},'set']])
  hookFn(n,g,s,'pre',function(){if(!VKP.prep&&VKJ.v===v)vkjDrop()});
/*    a finger on the bar: its page starts now, not when the finger leaves (~80 ms later) */
addEventListener('pointerdown',e=>{VKP.at=performance.now();const b=e.target&&e.target.closest&&e.target.closest('.navbtn[data-v]'),v=b&&b.dataset.v;
  if(!v||!VKP_V.includes(v)||!vkpCan()||!vkpMay(v)||!vkpStale(v))return;VKJ.press=VKP.at+700;if(VKJ.v!==v||!vkjOk())vkjStart(v);VKJ.run=false;requestAnimationFrame(()=>{if(VKJ.v===v)vkjNext(true)})},{capture:true,passive:true});
['touchmove','wheel','keydown'].forEach(ev=>addEventListener(ev,()=>{VKP.at=performance.now()},{capture:true,passive:true}));
{const m=$('main');if(m)m.addEventListener('scroll',()=>{if(performance.now()-VKP.at<1500)VKP.at=performance.now()},{passive:true})}   /* a page still gliding after the finger left */
hookFn('save',()=>save,f=>{save=f},'post',function(){if(!SEC.sv)vkpSoon()});
hookFn('showView',()=>showView,f=>{showView=f},'post',function(){vkpSoon()});
/*    buttons added after the tools menu had been filled (the Hijri year, «my year») stood in the bar on the first drawing only and moved into the menu on the next one */
hookFn('renderBrief',()=>renderBrief,f=>{renderBrief=f},'post',function(){if($('#v-brief .bctl>button:not(#btTools)'))btSort();secMark('brief')});
/*    the mushaf's text can arrive after that (its file, the copy kept on this device, or the ayah of the day asking for it) */
hookFn('qBuild',()=>qBuild,f=>{qBuild=f},'post',function(){vkpSoon(1500)});
vkpSoon(3500);document.addEventListener('thsplashclosed',()=>vkpSoon(300));
/*    what a tap on the bar shows comes in with its page: no second motion for each part that appeared with it (measuring them laid the page out early) */
hookFn('showView',()=>showView,f=>{showView=f},'post',function(v){BRV.n=4;if(v==='lib'&&BK2.covQ.length)bkCovPump()});   /* covers wait until the library is open */
