/* ============ 3.201.1 fixes ============ */
/* After an update (or any start straight to the screen) the phone showed every window and sheet invisible: html.pghid (3.178: all
   animations paused while the app is in the background) was kept in thabat.boot by bootSave on pagehide, put back by head.html at the
   next start, and never removed because no visibilitychange came. The fade-in of each window stayed paused at opacity 0 while the
   window still caught the taps. Now pghid is never kept, head.html drops it, and it follows document.hidden on start and on return. */
try{M16_TR.push('pghid')}catch(e){}
function pghSync(){document.documentElement.classList.toggle('pghid',!!document.hidden)}
pghSync();addEventListener('pageshow',pghSync);addEventListener('focus',pghSync);document.addEventListener('resume',pghSync);
try{bootSave()}catch(e){}
