/* ============ helpers ============ */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
/* 3.171: the start-up picture of Today (3.170, #tdSnap) copies its classes (.grid, .stack…) without ids, so layout code that looks for «#v-today .grid>.stack» found the copy first: on a wide PC the three-column pass moved the timer and task cards into it and they went away with it. It goes as soon as the app runs; nothing is painted before the real Today is drawn. */
try{const sn=document.getElementById('tdSnap');if(sn){sn.remove();const v=document.getElementById('v-today');if(v)v.classList.remove('m16snap')}}catch(e){}
/* 3.215 (his speed list 2026-12-08, items 1 and 4-8): code that reads sizes (getBoundingClientRect, clientWidth, computed style)
   in the middle of drawing makes the browser lay the whole page out again, ~40 times while the app starts. While the app script
   runs, such reads wait in BOOTM.q and run together at its end (bootFlush in loop.js); later they wait for the next frame
   (readSoon: one batch per frame, before it is painted, so nothing is seen in between). The same key keeps only its last call. */
const BOOTM={on:true,q:new Map()};
function bootLater(k,fn){if(!BOOTM.on)return false;BOOTM.q.delete(k);BOOTM.q.set(k,fn);return true}
function bootFlush(){if(!BOOTM.on)return;BOOTM.on=false;const l=[...BOOTM.q.values()];BOOTM.q.clear();for(const f of l){try{f()}catch(e){console.error(e)}}}
setTimeout(bootFlush,0);   /* in case a part stops the script before loop.js */
function readSoon(k,fn){if(bootLater(k,fn))return;const R=readSoon,Q=R.q||(R.q=new Map());Q.delete(k);Q.set(k,fn);if(R.s)return;R.s=1;
  const run=()=>{if(!R.s)return;R.s=0;const l=[...Q.values()];Q.clear();for(const f of l){try{f()}catch(e){console.error(e)}}};
  try{requestAnimationFrame(run)}catch(e){}setTimeout(run,120)}   /* a hidden window has no frames */
/* 3.230: the window's size, kept: asking the window itself in the middle of drawing lays the whole page out first */
const WIN={w:innerWidth,h:innerHeight};addEventListener('resize',()=>{WIN.w=innerWidth;WIN.h=innerHeight},true);
/* 3.231: pages kept laid out while another one is open (v3-231-0-pages.js) */
const VKP={tap:false,kept:false,n:0,at:-1e9,t:0,prep:false};
/*   a save of housekeeping that no page shows (when updates were last looked for): the kept pages stay good */
function saveQuiet(){SEC.sv++;try{save()}finally{SEC.sv--}}
/*   true when el is on a page that is not open: measuring it would lay that whole page out. fn (one per key) runs when its page opens */
function vkpAway(el,k,fn){const v=el&&el.closest('.view:not(.on)');if(!v)return false;if(fn)(v._late||(v._late=new Map())).set(k,fn);return true}
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
/* hooks: code that runs before/after a function, kept in flat lists instead of wrappers stacked one inside another.
   hookFn('name',()=>name,f=>{name=f},'pre'|'post',fn). Order is the order of registration (later 'pre' hooks run first,
   later 'post' hooks run last, exactly like nested wrappers). If something else replaced the function since, a new layer starts.
   hookFn.R[name] lists them for debugging; .prev holds an older layer. */
function hookFn(name,get,set,when,fn){const R=hookFn.R||(hookFn.R={});let H=R[name];
  if(!H||get()!==H.disp){const L={name,base:get(),pre:[],post:[],prev:H||null};
    L.disp=function(...a){for(const f of L.pre)f.apply(this,a);const r=L.base.apply(this,a);for(const f of L.post)f.apply(this,a);return r};
    R[name]=H=L;set(L.disp)}
  if(when==='pre')H.pre.unshift(fn);else H.post.push(fn)}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ICON_TRASH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="ih-tl1" d="M4 7l16 0"/><path d="M10 11l0 6"/><path d="M14 11l0 6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12"/><path class="ih-tl2" d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"/></svg>';
const ICON_MISBAHA=(()=>{let b='';for(let i=0;i<11;i++){const a=(120+i*30)*Math.PI/180;b+=`<circle cx="${(12+7*Math.cos(a)).toFixed(2)}" cy="${(10+7*Math.sin(a)).toFixed(2)}" r="1.55"/>`}return`<svg viewBox="0 0 24 24" fill="currentColor">${b}<circle cx="12" cy="19" r="1.9"/><path d="M12 20.5v2.6M12 21.6l-1.4 1.9M12 21.6l1.4 1.9" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" fill="none"/><path d="M15.5 16.1 12.9 18.3M8.5 16.1 11.1 18.3" stroke="currentColor" stroke-width=".9" fill="none"/></svg>`})();
const ICON_CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
const ICON_MOON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="ih-mn" d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z"/></svg>';
const ICON_SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const ICON_WALL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19"/></svg>';const ICON_CUP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3"/></svg>';
const MICON={
  watch:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg>',
  listen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/></svg>',
  read:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z"/></svg>'
};
/* 3.178: one page watcher for the passes that look over the whole page again after it changes (button labels, form fields,
   «new» badges, PC resizers, icon labels): one observer instead of six, one timer instead of six (they ran at six different moments).
   A change that only swaps the text of something whose text changed a moment ago (a ticking clock, the timer) wakes nobody:
   before this, the timer's every second made all six scan the whole page. Waits for 250 ms of quiet, never more than 1.2 s. */
const DOMI={fns:[],t:0,first:0,mo:null,tick:new WeakMap()};
function domIdle(fn){DOMI.fns.push(fn);if(!DOMI.mo&&document.body){DOMI.mo=new MutationObserver(domIdleMut);DOMI.mo.observe(document.body,{childList:true,subtree:true})}}
function domIdleMut(ms){const now=performance.now();let real=false;
  for(const m of ms){let el=false;for(const n of m.addedNodes)if(n.nodeType===1){el=true;break}
    if(!el)for(const n of m.removedNodes)if(n.nodeType===1){el=true;break}
    if(el){real=true;continue}
    const last=DOMI.tick.get(m.target);DOMI.tick.set(m.target,now);if(!last||now-last>3000)real=true}
  if(!real)return;clearTimeout(DOMI.t);if(!DOMI.first)DOMI.first=now;
  DOMI.t=setTimeout(domIdleRun,now-DOMI.first>950?0:250)}
function domIdleRun(){DOMI.t=0;DOMI.first=0;for(const f of DOMI.fns){try{f()}catch(e){console.error(e)}}}

