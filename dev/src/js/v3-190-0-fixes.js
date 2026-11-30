/* ============ 3.190.0 his fixes (2026-11-30): mushaf buttons that miss a tap on the phone, the adhkar of a past day from the calendar ============ */
/* «وصلت هنا» and «محفوظة» under a page: a finger that moves 7 px on the tap made the swipe take the touch (the page moved a little and
   came back) and the browser dropped the click. Touches that start on a button under the page now ignore moves under 16 px, and a
   short tap that stayed put presses the button itself (the browser's own click is cancelled so it does not run twice). */
{const m=$('#mushaf');let tb=null;
  m.addEventListener('touchstart',e=>{const b=e.touches.length===1&&e.target.closest&&e.target.closest('#spread .qf button');tb=b?{b,x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now(),far:false}:null},{passive:true,capture:true});
  m.addEventListener('touchmove',e=>{if(!tb)return;const t0=e.touches[0];if(Math.hypot(t0.clientX-tb.x,t0.clientY-tb.y)<16){e.stopImmediatePropagation();return}tb.far=true},{passive:true,capture:true});
  m.addEventListener('touchend',e=>{const g=tb;tb=null;if(!g||g.far||Date.now()-g.t>700)return;const c=e.changedTouches[0],el=document.elementFromPoint(c.clientX,c.clientY);if(!el||!g.b.contains(el)||!g.b.isConnected)return;
    e.preventDefault();e.stopImmediatePropagation();g.b.click()},{passive:false,capture:true})}
/* the page that is already your place: say so instead of doing nothing */
{hookFn('qSetPage',()=>qSetPage,f=>{qSetPage=f},'pre',function(np){try{if(Math.max(0,Math.min(604,np))===S.quran.page)toast(t('fx190.here'))}catch(e){}})}

/* the adhkar of a past day: a section in the calendar day panel (he forgot to log yesterday's). Today keeps its own card,
   whose counters decide; a past day stores only done / not done in day(k).adh, which the Summary, the streaks and the year map read. */
function dadhKinds(k){const a=(S.days[k]&&S.days[k].adh)||{};const ks=['m','e'];if(a.d!=null||(S.adhCustom||[]).some(c=>c.when==='d'))ks.push('d');return ks}
function dadhHTML(k){const a=(S.days[k]&&S.days[k].adh)||{};
  return`<div class="sec dadh" data-k="${k}"><b>📿 ${esc(t('adh.title'))}</b><div class="dadhr">${dadhKinds(k).map(x=>`<button class="btn sm ${a[x]?'':'ghost'}" data-dadh="${x}" aria-pressed="${a[x]?'true':'false'}">${a[x]?'✓ ':''}${esc(t('adh.'+x))}</button>`).join('')}</div></div>`}
function dadhPaint(k){const det=$('#detail');if(!det||!k||k>=todayKey())return;const old=det.querySelector('.dadh');const html=dadhHTML(k);
  if(old)old.outerHTML=html;else{const n=det.querySelector('.dnfl')||det.querySelector('.dq43');if(n)n.insertAdjacentHTML('afterend',html);else det.insertAdjacentHTML('beforeend',html)}
  const s=det.querySelector('.dadh');uicPass(s);s.onclick=e=>{const b=e.target.closest('[data-dadh]');if(!b)return;e.stopPropagation();const x=b.dataset.dadh,d=day(k);
    d.adh=d.adh||{m:null,e:null,d:null};d.adhT=d.adhT||{};const on=!d.adh[x];d.adh[x]=on;if(on)d.adhT[x]=new Date(k+'T'+(x==='e'?'18:00':'07:00')).getTime();else delete d.adhT[x];
    save();dadhPaint(k);try{renderCal()}catch(_){}}}
{hookFn('renderDetail',()=>renderDetail,f=>{renderDetail=f},'post',function(k){try{dadhPaint(k)}catch(e){console.error(e)}})}
