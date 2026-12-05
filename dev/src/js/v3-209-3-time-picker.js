/* ============ 3.209.3: the time picker — scrolling the minutes past 55 or below 00 moves the hours with them; a thin line marks where an hour ends; the hours scroll without end ============ */
/* Each lap of the minute column is one hour (3.207.1). While the minutes scroll, the lap under the middle of the column says how many hours away
   from the chosen one you are: the hour column follows to that hour and outlines it (.tpkpv). Nothing is set until you tap, as before. */
function tpkMidLap(c){const mid=c.scrollTop+c.clientHeight/2+c.offsetTop;let best=null,bd=1e9;c.querySelectorAll('.tpki').forEach(x=>{const d=Math.abs(x.offsetTop+x.offsetHeight/2-mid);if(d<bd){bd=d;best=x}});return best?+best.dataset.c:0}
function tpkHourFollow(lap,smooth){const el=TPK.el,i=TPK.inp;if(!el||!i)return;const hc=el.querySelector('.tpkc[data-k="h"]');if(!hc)return;
  const v=i.value||'',base=/^\d\d:\d\d/.test(v)?+v.slice(0,2):new Date().getHours(),raw=base+lap,h=((raw%24)+24)%24,hl=raw<0?-1:raw>23?1:0;
  hc.querySelectorAll('.tpki.tpkpv').forEach(x=>x.classList.remove('tpkpv'));const b=hc.querySelector(`.tpki[data-c="${hl}"][data-v="${h}"]`)||hc.querySelector(`.tpki[data-c="0"][data-v="${h}"]`);if(!b)return;
  if(lap)b.classList.add('tpkpv');hc.scrollTo({top:b.offsetTop-hc.offsetTop-hc.clientHeight/2+b.offsetHeight/2,behavior:smooth?'smooth':'auto'})}
{hookFn('tpkTime',()=>tpkTime,f=>{tpkTime=f},'post',function(){try{const el=TPK.el,mc=el&&el.querySelector('.tpkc[data-k="m"]');if(!mc)return;let last=0,raf=0;
  mc.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(!TPK.el)return;const lap=tpkMidLap(mc);if(lap!==last){last=lap;tpkHourFollow(lap,true)}})},{passive:true});
  /* the hours are endless too: once a scroll settles away from the middle lap, it jumps back whole days invisibly (an hour has no lap of its own) */
  const hc=el.querySelector('.tpkc[data-k="h"]');let ht=0;if(hc)hc.addEventListener('scroll',()=>{clearTimeout(ht);ht=setTimeout(()=>{if(!TPK.el)return;const l=tpkMidLap(hc);if(!l)return;const pv=hc.querySelector('.tpki.tpkpv');tpkLap(hc,l);if(pv){pv.classList.remove('tpkpv');const z=hc.querySelector(`.tpki[data-c="${+pv.dataset.c-l}"][data-v="${pv.dataset.v}"]`);if(z)z.classList.add('tpkpv')}},140)},{passive:true});
  /* a tap resets the laps (tpkLap): the hour column is already where the tap puts it */
  mc.addEventListener('click',()=>setTimeout(()=>{last=0;const hc=TPK.el&&TPK.el.querySelector('.tpkc[data-k="h"]');if(hc)hc.querySelectorAll('.tpki.tpkpv').forEach(x=>x.classList.remove('tpkpv'))},0))}catch(e){console.error(e)}})}
