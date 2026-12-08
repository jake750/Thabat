/* ============ v3.223.0 his start-up list 2026-12-08 (dev/lists/2026-12-08-start-list.md, he picked 1, 2, 3, 4, 6, 7, 8) ============ */
/* 1 the font inside the page (head.html + build.py); 3 card headers (v3-182); 4 the start-up screen (body.html); 6 build.py; 8 dev/perf.py.
   Here: work that nobody sees under the start-up screen waits until it has closed (the «thsplashclosed» event from body.html),
   then runs at the first quiet moment, so the screen closes sooner and the first second after it stays smooth. */
function splashUp(){return !window.__thSplT&&!!document.getElementById('thSplash')}
function afterSplash(k,fn){if(!splashUp())return false;const Q=afterSplash.q||(afterSplash.q=new Map());Q.delete(k);Q.set(k,fn);return true}
document.addEventListener('thsplashclosed',()=>{const Q=afterSplash.q;if(!Q||!Q.size)return;const l=[...Q.values()];Q.clear();
  const run=()=>{for(const f of l){try{f()}catch(e){console.error(e)}}};try{(window.requestIdleCallback||(f=>setTimeout(f,60)))(run,{timeout:1500})}catch(e){setTimeout(run,60)}});
/* 2: the ayah of the day loads the whole Hafs mushaf (mushaf/hafs.js, 1.6 MB with its font, then 604 pages are built) to show one ayah */
{const _ra=renderAyd;renderAyd=function(...a){if(afterSplash('ayd',()=>renderAyd()))return Promise.resolve();return _ra.apply(this,a)}}
/* 7: the glass light on the cards is not seen under the start-up screen */
{const _os=orbSync;orbSync=function(root){if(afterSplash('orb',()=>orbSync()))return;return _os.apply(this,arguments)}}
