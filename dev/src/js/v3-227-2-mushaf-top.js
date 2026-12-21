/* ============ v3.227.2: mushaf — ribbons on the header row, smooth wird bar and page buttons ============ */
/* his screenshot 2026-12-13 (phone, full screen): the ribbon of the current page (and the bookmark ribbons, item 84) hung from the very top of
   the page, under the phone's camera. They now hang from the page's header row (surah · juz), in its middle: each page gets --qh-t / --qh-h
   (the header's place) from a ResizeObserver (its callback runs after layout: no forced layout). */
var qrbRO=null;const qrbSeen=new WeakSet();
function qrbFit(pg){qrbFitAll([pg])}
function qrbFitAll(l){[...new Set(l)].map(pg=>{const h=pg&&pg.querySelector(':scope>.qh');return h&&[pg,h.offsetTop+'px',h.offsetHeight+'px']}).forEach(r=>{if(r){cssSet(r[0],'--qh-t',r[1]);cssSet(r[0],'--qh-h',r[2])}})}   /* 3.230: read all, then write all */
function qrbWatch(){try{if(!qrbRO&&typeof ResizeObserver==='function')qrbRO=new ResizeObserver(es=>qrbFitAll(es.map(x=>x.target.closest('.qpage'))));
  document.querySelectorAll('#spread .qpage>.qh').forEach(h=>{const pg=h.parentNode;if(qrbSeen.has(h))return;qrbSeen.add(h);if(qrbRO){qrbRO.observe(h);qrbRO.observe(pg)}else readSoon('qrbFit',()=>qrbFit(pg))})}catch(e){console.error(e)}}
/* «وصلت هنا» / «محفوظة»: pressing one draws the page again, so the new state used to appear at once. The buttons that changed get a short
   fill that grows in (or shrinks away), transform/opacity only. */
const QRB={here:null,mem:null};
function qrbMemSet(){return new Set((S.quran&&S.quran.memorized)||[])}
function qrbMark(){try{const Q=S.quran,m=qrbMemSet(),was=QRB.mem;
  if(QRB.here!=null&&QRB.here!==Q.page){document.querySelectorAll('#spread [data-bm]').forEach(b=>{const p=+b.dataset.bm;if(p===Q.page)qrbAnim(b,'qjust');else if(p===QRB.here)qrbAnim(b,'qjoff')})}
  if(was)document.querySelectorAll('#spread [data-mem]').forEach(b=>{const p=+b.dataset.mem;if(m.has(p)&&!was.has(p))qrbAnim(b,'qjust');else if(!m.has(p)&&was.has(p))qrbAnim(b,'qjoff')});
  QRB.here=Q.page;QRB.mem=m}catch(e){console.error(e)}}
function qrbAnim(b,c){b.classList.remove('qjust','qjoff');b.classList.add(c);b.addEventListener('animationend',function f(e){if(e.target!==b&&e.pseudoElement!=='::before')return;b.classList.remove(c);b.removeEventListener('animationend',f)});setTimeout(()=>b.classList.remove(c),900)}
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){qrbWatch();qrbMark()})}catch(e){}
try{hookFn('qSlideCommit',()=>qSlideCommit,f=>{qSlideCommit=f},'post',function(){qrbWatch();qrbMark()})}catch(e){}
setTimeout(()=>{qrbWatch();if(S.quran){QRB.here=S.quran.page;QRB.mem=qrbMemSet()}},1500);
