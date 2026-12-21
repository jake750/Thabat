/* ============ 3.209.0: fixes from his list of 2026-12-04 (screenshots on the phone) ============ */
/* 1. the riwaya box in the Quran bar shows the short name (قالون, حفص, ورش…); the open list keeps the full names */
function qRiwShort(s){s=String(s||'').replace(/^(قراءة|Reading of|The reading of)\s+/i,'');return(s.split(/\s+(?:عن|من طريق|بقصر|from|via)\s+|\s*[—–·(]\s*/)[0]||s).trim()}
function qRiwFit(full){const el=$('#qRiw');if(!el)return;el._qrf=1;
  el.querySelectorAll('option').forEach(o=>{if(o.dataset.full==null)o.dataset.full=o.textContent;const v=full||!o.selected?o.dataset.full:qRiwShort(o.dataset.full);if(o.textContent!==v)o.textContent=v});el._qrf=0;
  const o=el.selectedOptions&&el.selectedOptions[0];el.title=o?o.dataset.full||'':''}
function qRiwWire(){const el=$('#qRiw');if(!el||el._qrw)return;el._qrw=1;
  ['pointerdown','mousedown','touchstart','focus','keydown'].forEach(ev=>el.addEventListener(ev,()=>qRiwFit(true),{passive:true}));
  ['change','blur'].forEach(ev=>el.addEventListener(ev,()=>setTimeout(()=>qRiwFit(false),0)));
  new MutationObserver(()=>{if(!el._qrf&&document.activeElement!==el)qRiwFit(false)}).observe(el,{childList:true})}
{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qRiwWire();if(document.activeElement!==$('#qRiw'))qRiwFit(false)}catch(e){}})}
try{qRiwWire();qRiwFit(false)}catch(e){}

/* 2. the position button in the phone bar: the surah name alone (page and juz are under the bar and in its tooltip), so it is never cut */
{hookFn('qbSummary',()=>qbSummary,f=>{qbSummary=f},'post',function(){try{const b=$('#qbPos');if(!b||!MOB.matches)return;const sp=b.querySelector('span'),Q=S.quran,p=Math.max(1,Math.min(604,Q.pv||Q.view||1));
  if(!sp)return;b.title=sp.textContent;sp.textContent=qSurahAt(p).name}catch(e){}})}

/* 3. several ayat with a finger: a long press on an ayah, then slide over the others (text pages and the tajweed Qalun pictures) */
const QDR={on:false,arm:false,from:'',to:'',x:0,y:0,t:0,id:-1};
function qdrKeyAt(x,y){const el=document.elementFromPoint(x,y);if(!el)return'';const w=el.closest&&el.closest('#spread .ml span[data-k]');if(w)return w.dataset.k;
  const im=el.closest&&el.closest('#spread img[data-p]');if(!im||!im.naturalWidth||typeof qtjOn!=='function'||!qtjOn()||!QTJ)return'';
  const g=im.getBoundingClientRect(),z=g.width/(im.clientWidth||g.width)||1,bx=qtjBox(im),fx=((x-g.left)/z-(bx.x-im.offsetLeft))/bx.w*1000,fy=((y-g.top)/z-(bx.y-im.offsetTop))/bx.h*1000,A=qtjAt(+im.dataset.p,fx,fy);
  return A?A[0]+':'+A[1]:''}
/* the boxes of several ayat on the tajweed pictures */
function qtjDrawMany(keys){$$('.qtjsel').forEach(x=>x.remove());if(!QTJ)return;const K=new Set(keys);
  $$('#spread img[data-p]').forEach(im=>{const L=QTJ.p[+im.dataset.p];if(!L||!im.naturalWidth)return;let rs='';
    L.forEach(A=>{if(!K.has(A[0]+':'+A[1]))return;const r=A[2];for(let i=0;i<r.length;i+=4)rs+=`<rect x="${r[i]}" y="${r[i+1]+3}" width="${r[i+2]-r[i]}" height="${r[i+3]-r[i+1]-6}" rx="6" ry="4"/>`});
    if(!rs)return;const bx=qtjBox(im),sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','qtjsel');sv.setAttribute('viewBox','0 0 1000 1000');sv.setAttribute('preserveAspectRatio','none');sv.setAttribute('aria-hidden','true');
    sv.style.cssText=`left:${bx.x}px;top:${bx.y}px;width:${bx.w}px;height:${bx.h}px`;sv.innerHTML=rs;im.after(sv)})}
function qdrPaint(keys){$$('#spread span.ahl.qdrs').forEach(x=>x.classList.remove('ahl','qdrs'));
  keys.forEach(k=>$$(`#spread span[data-k="${k}"]`).forEach(z=>z.classList.add('ahl','qdrs')));if(typeof qtjOn==='function'&&qtjOn())qtjDrawMany(keys)}
{const sp=$('#spread');if(sp){
  sp.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!e.isPrimary)return;QDR.on=false;QDR.arm=false;QDR.id=e.pointerId;QDR.x=e.clientX;QDR.y=e.clientY;clearTimeout(QDR.t);
    if(typeof qtjOn==='function'&&qtjOn()&&!QTJ)qtjLoad().catch(()=>{});
    QDR.t=setTimeout(()=>{const k=qdrKeyAt(QDR.x,QDR.y);if(k){QDR.arm=true;QDR.from=QDR.to=k}},470)});
  sp.addEventListener('pointermove',e=>{if(e.pointerId!==QDR.id)return;if(!QDR.arm&&!QDR.on){if(Math.hypot(e.clientX-QDR.x,e.clientY-QDR.y)>10)clearTimeout(QDR.t);return}
    if(!QDR.on){if(Math.hypot(e.clientX-QDR.x,e.clientY-QDR.y)<14)return;QDR.on=true;try{qtjClear()}catch(er){}try{closePP()}catch(er){}window._ppGuard=Infinity}
    const k=qdrKeyAt(e.clientX,e.clientY);if(k&&k!==QDR.to){QDR.to=k;vib(6);qdrPaint(qdbRangeKeys(QDR.from,k))}});
  /* while sliding, the page neither scrolls nor turns */
  sp.addEventListener('touchmove',e=>{if(QDR.arm||QDR.on){if(e.cancelable)e.preventDefault();e.stopPropagation()}},{passive:false,capture:true});
  window.addEventListener('touchmove',e=>{if(QDR.on&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
  const end=e=>{if(e.pointerId!==QDR.id)return;clearTimeout(QDR.t);const was=QDR.on;QDR.arm=false;QDR.on=false;QDR.id=-1;if(!was)return;
    window._ppGuard=Date.now()+600;$$('#spread span.qdrs').forEach(x=>x.classList.remove('qdrs'));const keys=qdbRangeKeys(QDR.from,QDR.to);
    if(keys.length<2){try{qHl()}catch(er){}const[s,a]=QDR.from.split(':').map(Number);qAyahMenu(s,a,e.clientX,e.clientY,' ');return}
    qdbRangeBar(keys,e.clientX,e.clientY);if(typeof qtjOn==='function'&&qtjOn())qtjDrawMany(keys)};
  sp.addEventListener('pointerup',end);sp.addEventListener('pointercancel',e=>{if(QDR.on)end(e);else{clearTimeout(QDR.t);QDR.arm=false;QDR.id=-1}});
  sp.addEventListener('click',e=>{if(Date.now()<(window._ppGuard||0)&&$('#qtjBar.qdbrng'))e.stopPropagation()},true)}}
/* the copied text of several ayat on the tajweed Qalun pages is the Qalun text, not Hafs */
{const _rt=qdbRangeTxt;qdbRangeTxt=function(keys){if(!(typeof qtjOn==='function'&&qtjOn()))return _rt.apply(this,arguments);
  return(async()=>{const parts=[];for(const k of keys){const[s,a]=k.split(':').map(Number);try{const x=await qtjText(s,a);if(x)parts.push(x)}catch(e){}}
    const[s1,a1]=keys[0].split(':').map(Number),[s2,a2]=keys[keys.length-1].split(':').map(Number);const ref=s1===s2?`${qSurahName(s1)}: ${a1}–${a2}`:`${qSurahName(s1)} ${a1} – ${qSurahName(s2)} ${a2}`;
    return parts.length?`${parts.join(' ')}\n[${ref} · ${t('qtj.qalun')}]`:''})()}}
/* colouring several ayat at once also paints them on the tajweed pictures */
{hookFn('qApplyMarks',()=>qApplyMarks,f=>{qApplyMarks=f},'post',function(){try{if(typeof qtjOn==='function'&&qtjOn()&&typeof qtjPaintMarks==='function')qtjPaintMarks()}catch(e){}})}

/* 4. a text box that grows with what you write, without jumping: the scroll of the window around it is kept while it is measured */
function taGrow(ta){if(!ta)return;const keep=[];for(let p=ta.parentElement;p;p=p.parentElement)if(p.scrollTop)keep.push([p,p.scrollTop]);const ws=scrollY;
  ta.style.height='auto';ta.style.height=(ta.scrollHeight+2)+'px';keep.forEach(([p,s])=>{if(p.scrollTop!==s)p.scrollTop=s});if(scrollY!==ws)scrollTo(scrollX,ws)}
{const w=()=>{const ds=$('#dSum');if(ds&&!ds._tg){ds._tg=1;ds.addEventListener('input',()=>taGrow(ds));readSoon('taGrow',()=>taGrow(ds))}};
  hookFn('renderCal',()=>renderCal,f=>{renderCal=f},'post',function(){try{w()}catch(e){}});document.addEventListener('focusin',e=>{if(e.target&&e.target.id==='dSum')w()})}
