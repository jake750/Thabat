/* ============ 3.209.2: an activity done away from the PC starts, by default, where the day's last activity ended ============ */
/* Filled when the form opens and when its day changes; a time typed by hand is never replaced (the field remembers what it filled itself). */
function manLastEnd(k){const ss=((S.days[k]||{}).sessions||[]).filter(s=>s&&s.end&&s.end>s.start);if(!ss.length)return'';const e=new Date(Math.max(...ss.map(s=>s.end)));
  return String(e.getHours()).padStart(2,'0')+':'+String(e.getMinutes()).padStart(2,'0')}
function manAutoTime(){const tm=$('#manTime'),dt=$('#manDate');if(!tm||!dt)return;if(tm.value&&tm.value!==tm.dataset.auto)return;
  const v=manLastEnd(dt.value||todayKey());tm.value=v;tm.dataset.auto=v;try{tm.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){}}
{const p=$('#manPop'),dt=$('#manDate');
  if(p)new MutationObserver(()=>{if(p.classList.contains('on'))setTimeout(manAutoTime,0)}).observe(p,{attributes:true,attributeFilter:['class']});
  if(dt)dt.addEventListener('change',()=>manAutoTime())}
