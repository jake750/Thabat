/* ============ 3.207.2: prayer times in 24 or 12 hours (fmtP in dates.js) ============ */
hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'post',function(){try{const g=$('#clkSeg');if(!g)return;const v=S.settings.clk12||'',cur=v==='ar'&&LANG!=='ar'?'ap':v;
  g.innerHTML=[['','24'],['ap','ap'],...(LANG==='ar'?[['ar','ar']]:[])].map(([k,l])=>`<button data-k="${k}" class="${cur===k?'on':''}">${esc(t('clk.'+l))}</button>`).join('');
  g.querySelectorAll('button').forEach(b=>b.onclick=()=>{S.settings.clk12=b.dataset.k;save();g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));clkApply()})}catch(e){}});
/* redraws what shows prayer times and sends the new form to the widget, the notification, the tray and the top bar */
function clkApply(){for(const f of [renderPrayers,renderToday,()=>{if(ANDROID)androidSchedule()},()=>{if(ANDROID)pnPush()},()=>barPush(),()=>pcnPush(true)])try{const r=f();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
