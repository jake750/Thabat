/* ============ 3.209.5 the prayer map opens at today ============ */
/* his report 2026-12-06: the map (dir=ltr, today in the last column) opened at its oldest, empty end and needed the bar dragged to see anything: every tab now opens with today's column in view */
function pmScrollEnd(){const m=$('#infoBox .pmap');if(m)m.scrollLeft=m.scrollWidth}
{hookFn('openPrayMap',()=>openPrayMap,f=>{openPrayMap=f},'post',function(){try{pmScrollEnd();setTimeout(pmScrollEnd,0);setTimeout(pmScrollEnd,350)}catch(e){}})}
