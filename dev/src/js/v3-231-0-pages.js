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
  return[_s('cal'),VKP.n,v==='brief'?bMode+(+bAnchor)+(S.timer.mode==='work'?Math.floor(Date.now()/6e4):''):v==='boards'?nbMode:v==='lib'?[LIB.open,LIBX.q,LIB.busy,LIB.err,LIB.base,LORD.on,LSEL.on,(LIB.tree||[]).length]:''].join('|')};
 const _f=secFresh;secFresh=function(v){if(v==='quran'||v==='cal')return _f(v);
  if(!VKP.tap||!vkpOn()||(v==='boards'&&nbMode!=='notes'))return false;return _f(v)}}
/*    The Quran: turning a page saves the place after it was drawn, so coming back always drew all of it again. What is on the screen when you leave is
      up to date; only the side (today's reading, the map) is drawn again when something about the reading changed meanwhile, after the first picture
      or before you are back. Its first drawing also adds two empty lists to the state: marked after that. */
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qb2Secs();secMark('quran');VKP.side=false}catch(e){}});
hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){if(QPD.due)return;VKP.side=false;VKP.qn=VKP.n;try{qb11Paint()}catch(e){}});   /* the map's «surahs» and «time per page» went away whenever the side was drawn on its own (since 3.197) */
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){if(v==='quran'||!SEC.quran||!vkpOn()||curView()!=='quran')return;
  if(SEC.quran.sig!==secSig('quran')){const sp=$('#spread');if(sp&&sp.firstElementChild&&!sp.querySelector('.fail,.qload')){secMark('quran');VKP.side=true}}});
hookFn('showView',()=>showView,f=>{showView=f},'post',function(v){if(v==='quran'&&vkpOn()&&(VKP.side||VKP.qn!==VKP.n)&&!QPD.due){QPD.defer=true;try{renderQSide()}finally{QPD.defer=false}}});
hookFn('renderBrief',()=>renderBrief,f=>{renderBrief=f},'post',function(){secMark('brief')});
hookFn('renderBoardsView',()=>renderBoardsView,f=>{renderBoardsView=f},'post',function(){secMark('boards')});
hookFn('renderLib',()=>renderLib,f=>{renderLib=f},'post',function(){secMark('lib')});
hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'post',function(){secMark('set')});
/* 3. The first opening, and the one after a change, drew the page while you waited. The pages opened in the last few days (three at most) are now
      drawn and laid out while the app is open and nobody touches it for 2.5 s: one page per idle moment, its lay-out in the next one. A touch or
      a scroll puts it off. Not on the light tier, not for the notes board, never while the app is hidden. */
const VKP_R={quran:()=>{if(vkpStale('quran'))renderQuran();else if(VKP.side||VKP.qn!==VKP.n)renderQSide()},cal:()=>renderCal(),brief:()=>renderBrief(),boards:()=>renderBoardsView(),lib:()=>renderLib(),set:()=>renderSettings()};
function vkpUsed(){let U={};try{U=JSON.parse(localStorage.getItem('thabat.use')||'{}')}catch(e){}const from=Date.now()-3*864e5;
  return Object.keys(VKP_R).filter(v=>U['v:'+v]>from&&!areaOff(v==='brief'?'':v)).sort((a,b)=>U['v:'+b]-U['v:'+a]).slice(0,3)}
function vkpQ(){const Q=S.quran||{},R=RIWAYAT[Q.riwaya];return !!(R&&R.kind==='text'&&typeof QB==='object'&&QB[Q.riwaya])}   /* only a text mushaf that is already here: a scan could download */
function vkpStale(v){const m=SEC[v];return !m||m.sig!==secSig(v)}
function vkpSoon(ms){clearTimeout(VKP.t);if(vkpOn())VKP.t=setTimeout(vkpWarm,ms||3000)}
function vkpWarm(){if(document.hidden||BOOTM.on||perfTier()==='lite'||!vkpOn()||!S.setupDone)return;
  if(performance.now()-VKP.at<2500||$('.modal.on')){vkpSoon(1500);return}
  const v=vkpUsed().find(v=>v!==curView()&&!(v==='boards'&&nbMode!=='notes')&&(v!=='quran'||vkpQ())&&(vkpStale(v)||v==='quran'&&(VKP.side||VKP.qn!==VKP.n)||!$('#v-'+v).classList.contains('vkeep')));if(!v)return;
  const quiet=()=>performance.now()-VKP.at>2500&&curView()!==v&&!document.hidden,el=$('#v-'+v);
  qrdyIdle(()=>{if(!quiet()){vkpSoon();return}
    try{SEC.sv++;el.classList.add('vkeep');if(v==='quran'||vkpStale(v))VKP_R[v]()}catch(e){console.error(e)}finally{SEC.sv=Math.max(0,SEC.sv-1)}
    setTimeout(()=>qrdyIdle(()=>{if(quiet()&&el.classList.contains('vkeep'))try{const c=el.lastElementChild;if(c)c.getBoundingClientRect()}catch(e){}vkpSoon(300)}),60)})}
['pointerdown','touchmove','wheel','keydown'].forEach(ev=>addEventListener(ev,()=>{VKP.at=performance.now()},{capture:true,passive:true}));
hookFn('save',()=>save,f=>{save=f},'post',function(){if(!SEC.sv)vkpSoon()});
hookFn('showView',()=>showView,f=>{showView=f},'post',function(){vkpSoon()});
/*    the mushaf's text can arrive after that (its file, the copy kept on this device, or the ayah of the day asking for it) */
hookFn('qBuild',()=>qBuild,f=>{qBuild=f},'post',function(){vkpSoon(1500)});
vkpSoon(3500);
