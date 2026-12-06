/* ============ 3.210.2 a jump to an ayah marks it on the tajweed Qalun pictures ============ */
/* his ask 2026-12-06: a search result (or any jump: links, sections, Ctrl+K) opened the right Qalun picture page but marked nothing, since `qHl` only lights text spans.
   After the jump, once the page picture has loaded, the ayah's boxes from Thabat-QalunAyat.js are drawn (`qtjDraw`, the same mark as a long press), and scrolled into view
   if off screen. The pictures have no word positions, so the whole ayah is marked. A resize right after the jump (the phone keyboard closing) redraws it instead of losing it. */
let QTJG=null;
function qtjGoScroll(f){if(!f||(f.top>=0&&f.bottom<=innerHeight))return;let el=$('#spread');
  while(el&&el!==document.body){const cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+2)break;el=el.parentElement}
  const d=(f.top+f.bottom)/2-innerHeight/2;if(el&&el!==document.body)el.scrollBy({top:d});else scrollBy({top:d})}
function qtjGoMark(s,a){if(typeof qtjOn!=='function'||!qtjOn())return;const g=QTJG={s,a,t:Date.now()};let n=0;
  qtjLoad().then(function tick(){if(QTJG!==g||!qtjOn())return;const im=$(`#spread img[data-p="${qPageOf(s,a)}"]`);
    if(im&&im.complete&&im.naturalWidth){qtjGoScroll(qtjDraw(s,a));return}
    if(im&&!im.complete){if(!im._qtjg){im._qtjg=1;im.addEventListener('load',()=>{im._qtjg=0;tick()},{once:true})}return}
    if(++n<50)setTimeout(tick,150)}).catch(()=>{})}
{hookFn('qGoAyah',()=>qGoAyah,f=>{qGoAyah=f},'post',function(s,a){try{qtjGoMark(+s,+a)}catch(e){}})}
addEventListener('resize',()=>{const g=QTJG;if(g&&Date.now()-g.t<4000)setTimeout(()=>{if(QTJG===g&&qtjOn()&&QTJ)try{qtjDraw(g.s,g.a)}catch(e){}},200)});
