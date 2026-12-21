/* ============ v3.225.1: edge lines as tall as the page (header → buttons), not the screen ============ */
/* a ResizeObserver on each page's parts: its callback runs after layout, so the offset reads cost nothing; fires once on insert and on every size change */
var qedgeRO=null;const qedgeSeen=new WeakSet();
/* 3.230: every page is measured first, then every page is set (setting one and measuring the next laid the mushaf out again for each page) */
function qedgeFit(pg){qedgeFitAll([pg])}
function qedgeFitAll(l){const w=[...new Set(l)].map(qedgeRead);w.forEach(f=>f&&f())}
function cssSet(e,k,v){if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v)}
function qedgeRead(pg){const e=pg&&pg.querySelector(':scope>.qedge');if(!e)return;
  const kids=[...pg.children].filter(c=>c!==e&&!c.classList.contains('qrdbar')&&c.offsetParent&&getComputedStyle(c).position!=='absolute');/* 3.227.2: the ribbon (absolute, at the top of the current page) made the line start at the top of the screen */if(!kids.length)return;
  const a=kids[0],z=kids[kids.length-1],top=a.offsetTop-6,bot=pg.clientHeight-(z.offsetTop+z.offsetHeight)-6;
  return()=>{cssSet(e,'--qe-t',Math.max(0,top)+'px');cssSet(e,'--qe-b',Math.max(0,bot)+'px')}}
function qedgeWatch(){try{if(!qedgeRO&&typeof ResizeObserver==='function')qedgeRO=new ResizeObserver(es=>qedgeFitAll(es.map(x=>x.target.closest('.qpage'))));
  const all=[];document.querySelectorAll('#spread .qpage>.qedge').forEach(e=>{const pg=e.parentNode;all.push(pg);if(qedgeSeen.has(pg))return;qedgeSeen.add(pg);
    if(qedgeRO){[...pg.children].forEach(c=>{if(c!==e)qedgeRO.observe(c)});qedgeRO.observe(pg)}});if(all.length)qedgeFitAll(all)}catch(err){console.error(err)}}
{const _qpe=qPageEl;qPageEl=function(p,side){const h=_qpe.apply(this,arguments);if(/\bone\b/.test(side||''))readSoon('qedgeWatch',qedgeWatch);return h}}
