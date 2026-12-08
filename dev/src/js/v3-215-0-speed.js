/* ============ v3.215.0 his speed list 2026-12-08 («عايزين نحسّن من سرعة التطبيق سواء في الفتح و الا في الإستعمال») ============ */
/* Items 1 and 4-8 are size reads moved out of the drawing (readSoon/bootLater in helpers.js, used in place); 2 is apmCurveCss (v3-173);
   7 (card headers in one batch) was tried and dropped: headers sharing a grid row change each other's width; 10 is in dev/perf.py. Item 9: html.pgblur while the PC window is not the one in front. A frame inside
   the app taking the focus (a YouTube lesson) is still the app, so that does not count. Phones never get it. */
function pgbSync(){const H=document.documentElement;if(ANDROID||MOB.matches){H.classList.remove('pgblur');return}
  const ae=document.activeElement,off=!document.hasFocus()&&!(ae&&ae.tagName==='IFRAME');H.classList.toggle('pgblur',off)}
addEventListener('blur',()=>setTimeout(pgbSync,0));addEventListener('focus',pgbSync);document.addEventListener('visibilitychange',pgbSync);
try{M16_TR.push('pgblur')}catch(e){}
setTimeout(pgbSync,0);
