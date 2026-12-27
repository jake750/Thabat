/* ============ 3.210.3 the theme switch: a circle grows from the press ============ */
/* his ask 2026-12-07 «smooth like Khama»: changing dark/light/black or the colour (applyTheme, wrapped since 3.74 item 186) no longer cross-fades.
   A still picture of the old theme stays fully opaque while the new one is revealed by a circle that grows from the point pressed (keyboard: the focused
   control's centre; nothing pressed: the screen centre) to the farthest corner in 0.7 s. While it runs, `html[data-theme-switch]` turns every CSS transition off,
   so no button fades on its own inside the circle, and folds elements with their own view-transition-name into the page picture.
   Less motion (the app's own setting `rmotion` or the system's), a hidden window or no View Transitions: an instant swap, transitions still off for a moment. */
const THS={n:0,p:null};
document.addEventListener('pointerdown',e=>{THS.p={x:e.clientX,y:e.clientY,t:Date.now()}},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=document.activeElement;if(!el||el===document.body)return;
  const r=el.getBoundingClientRect();THS.p={x:r.left+r.width/2,y:r.top+r.height/2,t:Date.now()}},true);
/* 3.235: a change that comes while a reveal is still running lets it run out at once (faster, not skipTransition: that crashes too) and is then
   applied without one, as are quick changes one after another. Two changes within 0.7 s crashed the page in every style but glass (Chromium 159, almost
   each time; none in 56 changes that waited for each other, none in 126 without a reveal) */
function themeSwap(fn){if(THS.run){(THS.q=THS.q||[]).push(fn);if(THS.q.length===1){const go=()=>setTimeout(()=>{const Q=THS.q||[];THS.q=null;Q.forEach(f=>{try{f()}catch(e){console.error(e)}})},0);THS.run.finished.then(go,go);if(THS.an)THS.an.playbackRate=8;else THS.fast=1}THS.last=Date.now();return}
  const de=document.documentElement,id=++THS.n;let r;
  const done=()=>{if(THS.n!==id)return;void document.body.offsetWidth;de.removeAttribute('data-theme-switch')};
  de.setAttribute('data-theme-switch','');
  /* 3.227.1: no View Transition with the glass style (before or after the change): Chrome 158 crashes the page («Aw, Snap!» STATUS_BREAKPOINT)
     after 2-3 colour changes while the glass cards are on screen (reproduced with his data over CDP; a plain swap never crashed, the minimal style
     with the circle never crashed). Glass switches instantly. */
  const glass=de.classList.contains('st-glass')||(S.settings&&S.settings.style==='glass');
  const quick=Date.now()-(THS.last||0)<1500;THS.last=Date.now();
  const calm=glass||quick||de.classList.contains('rmotion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!document.startViewTransition||calm||document.hidden){r=fn();setTimeout(done,60);return r}
  const p=THS.p&&Date.now()-THS.p.t<1500?THS.p:{x:innerWidth/2,y:innerHeight/2},R=Math.ceil(Math.hypot(Math.max(p.x,innerWidth-p.x),Math.max(p.y,innerHeight-p.y)));
  let tr;try{tr=document.startViewTransition(()=>{r=fn()})}catch(e){r=fn();setTimeout(done,60);return r}
  tr.ready.then(()=>{THS.an=de.animate({clipPath:[`circle(0px at ${p.x}px ${p.y}px)`,`circle(${R}px at ${p.x}px ${p.y}px)`]},{duration:700,easing:'cubic-bezier(.45,0,.15,1)',pseudoElement:'::view-transition-new(root)'});if(THS.fast)THS.an.playbackRate=8}).catch(()=>{});
  THS.run=tr;const end=()=>{if(THS.run===tr){THS.run=null;THS.an=null;THS.fast=0}done()};tr.finished.then(end,end);return r}
