/* ============ v3.225.1: edge lines as tall as the page (header → buttons), not the screen ============ */
/* a ResizeObserver on each page's parts: its callback runs after layout, so the offset reads cost nothing; fires once on insert and on every size change */
var qedgeRO=null;const qedgeSeen=new WeakSet();
function qedgeFit(pg){const e=pg&&pg.querySelector(':scope>.qedge');if(!e)return;
  const kids=[...pg.children].filter(c=>c!==e&&!c.classList.contains('qrdbar')&&c.offsetParent&&getComputedStyle(c).position!=='absolute');/* 3.227.2: the ribbon (absolute, at the top of the current page) made the line start at the top of the screen */if(!kids.length)return;
  const a=kids[0],z=kids[kids.length-1],top=a.offsetTop-6,bot=pg.clientHeight-(z.offsetTop+z.offsetHeight)-6;
  e.style.setProperty('--qe-t',Math.max(0,top)+'px');e.style.setProperty('--qe-b',Math.max(0,bot)+'px')}
function qedgeWatch(){try{if(!qedgeRO&&typeof ResizeObserver==='function')qedgeRO=new ResizeObserver(es=>es.forEach(x=>qedgeFit(x.target.closest('.qpage'))));
  document.querySelectorAll('#spread .qpage>.qedge').forEach(e=>{const pg=e.parentNode;if(qedgeSeen.has(pg)){qedgeFit(pg);return}qedgeSeen.add(pg);
    if(qedgeRO){[...pg.children].forEach(c=>{if(c!==e)qedgeRO.observe(c)});qedgeRO.observe(pg)}qedgeFit(pg)})}catch(err){console.error(err)}}
{const _qpe=qPageEl;qPageEl=function(p,side){const h=_qpe.apply(this,arguments);if(/\bone\b/.test(side||''))readSoon('qedgeWatch',qedgeWatch);return h}}
