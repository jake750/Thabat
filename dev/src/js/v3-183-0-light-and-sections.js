/* ============ v3.183.0 lighter app, sections that open at once (2026-11-25, Qalun mushaf plan, phases 0–1) ============ */
/* 0. one clock for the glass light: every rim's orbitA/orbitB starts at time 0 of the page, so all rims show the same light.
      New cards (a redraw) and rims that were paused off screen are put back on the clock a moment later. */
/*    3.189: running as CSS animations, even in steps, the browser restyled every rim on every frame (phone idle: 1.6 s of every 4 s),
      and setting a CSS animation's time forces a full restyle each time. Now each rim on screen gets two paused script animations
      (Web Animations, same keyframes) and orbTick sets them all to the same time 10 times a second (each rim costs a restyle per step; the glow moves about 6 px a step
      on a phone card, too soft to see); rims off screen are not moved. */
const ORB={m:new Map(),vis:new Set(),io:null,t:0,on:false},ORB_SEL='.card,.tile,nav.side,.pr,.cell,.mtile,.adhkar-btn,.sheet-box,.qnav,.swt,.th',
  ORB_K=(x,y)=>[[0,0],[100,0],[100,100],[0,100],[0,0]].map(([a,b])=>({[x]:a+'%',[y]:b+'%'}));
function orbOn(){const c=document.documentElement.classList;return c.contains('st-glass')&&!c.contains('lite')&&!c.contains('pmid')&&!c.contains('rmotion')&&!!Element.prototype.animate}
function orbTimes(){const tm=performance.now()%26000;return[tm,(tm+13000)%26000]}
function orbMake(el){if(ORB.m.has(el))return;const [ta,tb]=orbTimes(),L=[];
  try{for(const [k,tm] of [[ORB_K('--lx','--ly'),ta],[ORB_K('--mx','--my'),tb]]){const a=el.animate(k,{duration:26000,iterations:Infinity,pseudoElement:'::after'});a.pause();a.currentTime=tm;L.push(a)}}catch(e){}
  ORB.m.set(el,L)}
function orbDrop(el){const L=ORB.m.get(el);if(L)L.forEach(a=>{try{a.cancel()}catch(e){}});ORB.m.delete(el);ORB.vis.delete(el);try{ORB.io&&ORB.io.unobserve(el)}catch(e){}}
function orbSync(root){const on=orbOn();
  if(!on){if(ORB.on){for(const el of [...ORB.m.keys()])orbDrop(el);try{ORB.io&&ORB.io.disconnect()}catch(e){}ORB.io=null;ORB.vis.clear();clearInterval(ORB.t);ORB.t=0}ORB.on=false;return}
  ORB.on=true;if(!ORB.io)ORB.io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){ORB.vis.add(e.target);orbMake(e.target)}else ORB.vis.delete(e.target)}});
  const els=root?[...(root.matches&&root.matches(ORB_SEL)?[root]:[]),...root.querySelectorAll(ORB_SEL)]:document.querySelectorAll(ORB_SEL);
  for(const el of els)if(!el.__orb){el.__orb=1;ORB.io.observe(el)}
  if(!ORB.t)ORB.t=setInterval(orbTick,100)}
function orbTick(){if(document.hidden||!ORB.vis.size)return;const [ta,tb]=orbTimes();
  for(const el of ORB.vis){if(!el.isConnected){orbDrop(el);continue}const L=ORB.m.get(el);if(L){if(L[0])L[0].currentTime=ta;if(L[1])L[1].currentTime=tb}}
  if(ORB.m.size>ORB.vis.size+80)for(const el of [...ORB.m.keys()])if(!el.isConnected)orbDrop(el)}
new MutationObserver(()=>{if(orbOn()!==ORB.on)orbSync()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
/*    only the cards a redraw adds are looked at (a full scan every 2 s cost 270 ms of script per 3 s on the PC); a full pass runs
      when the app comes back to the screen and after scrolling, where the browser may have restarted rims it had paused */
{const add=new Set();let t=0,full=false;const run=()=>{t=0;const f=full,ns=[...add];full=false;add.clear();
    (window.requestIdleCallback||(f=>f()))(()=>{try{if(f)orbSync();else ns.forEach(n=>n.isConnected&&orbSync(n))}catch(e){}},{timeout:800})};
  const later=all=>{if(all)full=true;if(!t)t=setTimeout(run,250)};
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)add.add(n);if(add.size>200)full=true;later()}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)later(true)});addEventListener('scrollend',()=>later(true),{capture:true,passive:true});setTimeout(()=>later(true),600)}

/* 1. opening «القرآن» or «التقويم» redrew the whole section every time (the mushaf: 185–310 ms on the PC, 0.7–0.9 s on a phone).
      Now the redraw is skipped when nothing it shows has changed since it was last drawn: no save since then, same day, language,
      window size, theme classes, riwaya (and its text pack loaded) or calendar month, and less than five minutes ago.
      Only the opening goes through here; every other redraw (a page turn, a setting) still draws as before. */
/*    A save counts when it comes within 3 s of something you did (a tap, a key, a change; taps on the section buttons themselves
      do not count, nor saves made while switching): timed background saves (weather, calendar feed, update check) do not touch
      what these sections show. Anything that redraws everything (renderAll: language, sync) counts too. When in doubt it redraws. */
const SEC={n:0,rz:0,sv:0,inp:-1e9,quran:null,cal:null};
['pointerdown','keydown','input','change'].forEach(ev=>addEventListener(ev,e=>{if(!(e.target&&e.target.closest&&e.target.closest('.navbtn')))SEC.inp=performance.now()},{capture:true,passive:true}));
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(){APM.sv=++SEC.sv});
hookFn('showView',()=>showView,f=>{showView=f},'post',function(){APM.sv=SEC.sv=Math.max(0,SEC.sv-1)});
hookFn('save',()=>save,f=>{save=f},'post',function(){if(!SEC.sv&&performance.now()-SEC.inp<3000)SEC.n++});
hookFn('renderAll',()=>renderAll,f=>{renderAll=f},'pre',function(){SEC.n++});
addEventListener('resize',()=>{SEC.rz++});   /* reading the window size right after a view switch forced a layout (37 ms on a phone) */
function secSig(v){const h=document.documentElement,Q=S.quran||{};
  return[SEC.n,SEC.rz,LANG,todayKey(),MOB.matches,h.className.replace(/\b(pghid|ux8sh|lkscr|apm\S*|bub\S*)\b/g,'').replace(/\s+/g,' ').trim(),
    v==='quran'?JSON.stringify(Q)+JSON.stringify(qDay(todayKey()))+':'+!!(typeof QB==='object'&&QB[Q.riwaya]):+calM].join('|')}
function secMark(v){SEC[v]={sig:secSig(v),at:Date.now()}}
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){secMark('quran')});
hookFn('renderCal',()=>renderCal,f=>{renderCal=f},'post',function(){secMark('cal')});
function secFresh(v){const m=SEC[v];if(!m||Date.now()-m.at>(v==='quran'?216e5:3e5)||m.sig!==secSig(v))return false;
  if(v==='quran'){const sp=$('#spread');if(!sp||!sp.firstElementChild||sp.querySelector('.fail,.qload'))return false}
  if(v==='cal'&&!($('#cal')&&$('#cal').firstElementChild))return false;return true}
secRender=function(v){if(secFresh(v))return;if(v==='quran')renderQuran();else if(v==='cal')renderCal();else if(v==='brief')renderBrief();else if(v==='boards')renderBoardsView();else if(v==='set')renderSettings()};

/* 1b. a page that came from the saved copy on this device kept a new blob address for every redraw, so the browser decoded it again
       each time (and never freed the old address): the address of the last 12 pages is kept and reused. */
const QURL=new Map();
function qurlKeep(k,u){if(QURL.get(k)===u)return;QURL.delete(k);QURL.set(k,u);while(QURL.size>12){const [k0,u0]=QURL.entries().next().value;QURL.delete(k0);try{URL.revokeObjectURL(u0)}catch(e){}}}
{const _ql=qLoadImg;qLoadImg=function(im,p,r){const k=r+':'+p,u=QURL.get(k);
  if(u&&!qFilterOf(im)){im.decoding='async';im.onerror=()=>{im.onerror=null;QURL.delete(k);_ql(im,p,r)};im.src=u;return}
  _ql(im,p,r);im.addEventListener('load',function h(){if(im.src.startsWith('blob:')&&!im.classList.contains('pre')){im.removeEventListener('load',h);qurlKeep(k,im.src)}})}}
