/* ============ settings ============ */
function toggle(el,val,fn){el.classList.toggle('on',!!val);el.onclick=()=>{fn(!el.classList.contains('on'));el.classList.toggle('on');save()}}
function renderSettings(){const st=S.settings,P=st.prayer;
  {const R=adhRemCfg();toggle($('#adhRemT'),R.on,v=>{st.adhRem=Object.assign(adhRemCfg(),{on:v});if(ANDROID)androidSchedule()});$('#adhRemM').value=R.m;$('#adhRemE').value=R.e;
   $('#adhRemM').onchange=e=>{st.adhRem=Object.assign(adhRemCfg(),{m:Math.max(0,+e.target.value||0)});save();if(ANDROID)androidSchedule()};$('#adhRemE').onchange=e=>{st.adhRem=Object.assign(adhRemCfg(),{e:Math.max(0,+e.target.value||0)});save();if(ANDROID)androidSchedule()};
   $('#tourAgain').onclick=openTour;$('#bkNow').onclick=e=>uxsBusyB(e.currentTarget,autoBackup(true)).then(()=>{const r=$('#bkList .bkrow');if(r)r.classList.add('uxs-new')});renderBkList()}
  $('#langIn').value=LANG;$('#langIn').onchange=e=>setLang(e.target.value);
  $('#styleSeg').innerHTML=Object.entries(STYLES).map(([k,v])=>`<button data-k="${k}" class="${st.style===k?'on':''}">${lx(v)}</button>`).join('');
  $('#perfSeg').innerHTML=[['auto','perf.auto'],['lite','perf.lite'],['mid','perf.mid'],['full','perf.full']].map(([k,l])=>`<button data-k="${k}" class="${perfGet()===k?'on':''}">${t(l)}</button>`).join('');$('#perfSub').textContent=t('perf.sub')+(perfTier()==='mid'?' — '+t('perf.nowMid'):isLite()?' — '+t('perf.nowLite')+(window.LOWP_===true&&perfGet()!=='lite'?' ('+t('perf.batt')+')':''):' — '+t('perf.nowFull'));
  $$('#perfSeg button').forEach(b=>b.onclick=()=>{perfSet(b.dataset.k);applyTheme();renderSettings()});toggle($('#perfBattT'),battAuto(),v=>{try{localStorage.setItem('thabat.perfBatt',v?'1':'0')}catch(e){}setTimeout(powerCheck,0)});
  $$('#styleSeg button').forEach(b=>b.onclick=()=>{st.style=b.dataset.k;save();applyTheme();renderSettings()});
  $('#modeSeg').innerHTML=Object.entries(MODES).map(([k,v])=>`<button data-k="${k}" class="${st.mode===k?'on':''}">${lx(v)}</button>`).join('');
  $$('#modeSeg button').forEach(b=>b.onclick=()=>{st.mode=b.dataset.k;save();applyTheme();renderSettings()});
  $('#swatches').innerHTML=Object.entries(COLORS).map(([k,c])=>`<button class="swt ${st.color===k?'on':''}" data-k="${k}" title="${lx(c.n)}"><i style="background:${st.mode==='light'?c.l:c.d}"></i><span>${lx(c.n)}</span></button>`).join('');
  $$('#swatches .swt').forEach(b=>b.onclick=()=>{st.color=b.dataset.k;st.accent=null;st.water=null;save();applyTheme();renderSettings()});
  $('#cAccent').value=st.accent||themeAccent();$('#cWater').value=(typeof st.water==='string'&&st.water)||themeAccent();
  $('#cAccent').oninput=e=>{st.accent=e.target.value;applyTheme();save()};$('#cWater').oninput=e=>{st.water=e.target.value;applyTheme();save()};
  $$('[data-reset]').forEach(b=>b.onclick=()=>{st[b.dataset.reset]=null;applyTheme();save();renderSettings()});
  $('#goalIn').value=st.goalHours;$('#goalIn').onchange=e=>{const v=+e.target.value;if(v>0){st.goalHours=v;day(todayKey()).goal=v;save();renderGlass()}};
  $('#dayStartIn').innerHTML=[0,1,2,3,4,5].map(h=>`<option value="${h}" ${st.dayStart===h?'selected':''}>${pad(h)}:00</option>`).join('');
  $('#dayStartIn').onchange=e=>{st.dayStart=+e.target.value;save();renderToday()};
  toggle($('#carryT'),st.carry,v=>st.carry=v);
  toggle($('#overBricksT'),!!st.overBricks,v=>{st.overBricks=v;setTimeout(()=>{renderGlass();if(curView()==='cal')renderCal()},0)});
  toggle($('#balT'),st.balance!==false,v=>st.balance=v);$('#balIn').value=st.balanceH||10;$('#balIn').onchange=e=>{st.balanceH=Math.max(1,+e.target.value||10);save()};
  const catChanged=()=>{save();renderCatChips();renderGlass();renderLog()};
  $('#catEdit').innerHTML=topCats().map(c=>`<div class="catgrp" data-id="${c.id}"><div class="r"><input type="color" value="${c.color}"><input class="in" value="${esc(kidName(c))}" style="flex:1"><button class="btn sm ghost" data-sub>${t('cat.addSub')}</button><button class="btn sm ghost danger" data-del>${t('del')}</button></div>${kidsOf(c.id).length?`<div class="kids">${kidsOf(c.id).map(k=>`<span class="kid" data-id="${k.id}" style="--c:${c.color}"><input class="in" value="${esc(kidName(k))}"><button data-kdel title="${t('del')}">✕</button></span>`).join('')}</div>`:''}</div>`).join('');
  $$('#catEdit .catgrp').forEach(g=>{const c=catRaw(g.dataset.id);const r=g.querySelector('.r'),[col,nm]=r.querySelectorAll('input');
    col.oninput=()=>{c.color=col.value;kidsOf(c.id).forEach(k=>k.color=col.value);g.querySelectorAll('.kid').forEach(k=>k.style.setProperty('--c',col.value));const ib=r.querySelector('.caticb');if(ib)ib.style.color=col.value;clearTimeout(UXS.ct);UXS.ct=setTimeout(catChanged,220)};col.onchange=()=>{clearTimeout(UXS.ct);catChanged()};   /* 3.235: the wall, the chips and the log are drawn once the colour rests */
    nm.onchange=()=>{c.name=nm.value.trim()||c.name;if(!nm.value.trim())nm.value=kidName(c);catChanged()};
    r.querySelector('[data-sub]').onclick=()=>{st.categories.push({id:uid(),name:t('cat.newSub'),color:c.color,parent:c.id});save();renderSettings();renderCatChips();setTimeout(()=>{const ins=$$(`#catEdit .catgrp[data-id="${c.id}"] .kid .in`);const l=ins[ins.length-1];if(l){l.focus();l.select()}},30)};
    r.querySelector('[data-del]').onclick=()=>{if(topCats().length<2)return;if(confirm(t('cat.delQ',kidName(c)))){const gone=new Set([c.id,...kidsOf(c.id).map(k=>k.id)]);st.categories=st.categories.filter(x=>!gone.has(x.id));if(gone.has(S.timer.cat))S.timer.cat=topCats()[0].id;save();renderSettings();catChanged()}};
    g.querySelectorAll('.kid').forEach(kd=>{const k=catRaw(kd.dataset.id),inp=kd.querySelector('input');
      inp.onchange=()=>{k.name=inp.value.trim()||k.name;if(!inp.value.trim())inp.value=kidName(k);catChanged()};
      kd.querySelector('[data-kdel]').onclick=()=>{if(!confirm(t('cat.delQ',kidName(k))))return;st.categories=st.categories.filter(x=>x!==k);if(S.timer.cat===k.id)S.timer.cat=c.id;save();renderSettings();catChanged()}})});
  $('#catAdd').onclick=()=>{st.categories.push({id:uid(),name:t('cat.newName'),color:'#7dcfff'});save();renderSettings();renderCatChips();const g=$$('#catEdit .catgrp'),l=g.length&&g[g.length-1].querySelector('.r .in');if(l){l.focus();l.select();l.scrollIntoView({block:'center',behavior:apmRM()?'instant':'smooth'})}};
  $('#remIn').value=P.remind;$('#remIn').onchange=e=>{P.remind=Math.max(1,+e.target.value||15);save()};
  toggle($('#remT'),P.enabled,v=>P.enabled=v);toggle($('#atT'),P.atTime,v=>P.atTime=v);toggle($('#prayPauseT'),P.pause!==false,v=>P.pause=v);toggle($('#adhanT'),P.adhan!==false,v=>{P.adhan=v;if(ANDROID)setTimeout(androidSchedule,0)});toggle($('#adhanVolT'),P.adhanVol!==false,v=>{P.adhanVol=v;if(ANDROID)setTimeout(androidSchedule,0)});
  $('#adhanTest').onclick=()=>{if(ADH&&!ADH.paused){adhanStop();return}if(ANDROID){if(window.ThabatAndroid.testAdhan){window.ThabatAndroid.testAdhan(adhanCfg().mode,adhanCfg().vol,false,t('set.adhan'),t('pray.stopAdhan'));toast(t('set.adhanTestAndStop'))}else toast(t('set.adhanTestAnd'));return}adhanPlay(null,true);toast(t('set.adhanTestStop'))};renderAdhanSet();$$('.andonly').forEach(e=>e.hidden=!ANDROID);
  $('#srcIn').innerHTML=`<option value="mosque">${t('src.mosque')}</option>${P.mq?`<option value="mawaqit">${esc(P.mq.name)} (Mawaqit)</option>`:''}<option value="calc">${t('src.calc')}</option>`;
  $('#locNow').textContent=locLabel();renderSync();$('#locChange').onclick=()=>openSetup(false);
  $('#methodIn').innerHTML=Object.entries(METHODS).map(([k,m])=>`<option value="${k}" ${P.method===k?'selected':''}>${lx(m)}</option>`).join('')+(P.method&&METHODS[P.method]?'':`<option value="" selected>—</option>`);$('#methodIn').onchange=e=>{if(!e.target.value)return;applyMethod(e.target.value);save();renderSettings();renderPrayers()};
  $('#srcIn').value=P.source;$('#srcIn').onchange=e=>{P.source=e.target.value;save();renderSettings();renderPrayers();renderAdhBtn()};
  $$('.calcOnly').forEach(el=>el.style.display=P.source==='calc'?'':'none');
  $('#cityIn').innerHTML=Object.entries(CITIES).map(([k,c])=>`<option value="${k}" ${P.city===k?'selected':''}>${lx(c)}</option>`).join('');
  $('#customLoc').style.display=(P.source==='calc'&&P.city==='custom')?'':'none';$('#latIn').value=P.lat;$('#lngIn').value=P.lng;
  $('#cityIn').onchange=e=>{P.city=e.target.value;const c=CITIES[P.city].c;if(c){P.lat=c[0];P.lng=c[1]}save();renderSettings();renderPrayers()};
  $('#latIn').onchange=e=>{P.lat=+e.target.value||P.lat;save();renderPrayers()};$('#lngIn').onchange=e=>{P.lng=+e.target.value||P.lng;save();renderPrayers()};
  $('#fajrA').value=P.fajr;$('#ishaA').value=P.isha;$('#fajrA').onchange=e=>{P.fajr=+e.target.value||18;save();renderPrayers()};$('#ishaA').onchange=e=>{P.isha=+e.target.value||18;save();renderPrayers()};
  $('#offs').innerHTML=PRAYERS.map(k=>`<div>${t('pr.'+k)}<input class="in" type="number" data-k="${k}" value="${P.offsets[k]||0}"></div>`).join('');
  $$('#offs input').forEach(i=>i.onchange=()=>{P.offsets[i.dataset.k]=+i.value||0;save();renderPrayers()});
  const Q=S.quran;$('#qRiwSet').innerHTML=qRiwOptions();$('#qRiwSet').value=Q.riwaya;$('#qRiwSet').onchange=e=>qSetRiwaya(e.target.value);
  $('#qDivSet').innerHTML=`<option value="juz">${t('q.divJuz')}</option><option value="hizb">${t('q.divHizb')}</option>`;$('#qDivSet').value=Q.div;$('#qDivSet').onchange=e=>qSetDiv(e.target.value);
  $('#qWirdIn').value=Q.wird;$('#qWirdIn').onchange=e=>{Q.wird=Math.max(1,Math.min(604,+e.target.value||20));save();renderQAll()};
  $('#qRevIn').value=Q.review;$('#qRevIn').onchange=e=>{Q.review=Math.max(1,Math.min(604,+e.target.value||5));save();renderQAll()};
  [['R','read'],['H','hifz']].forEach(([x,k])=>{const R=Q.rem[k];$('#qRem'+x+'A').value=R.after;$('#qRem'+x+'A').onchange=e=>{R.after=Math.max(0,+e.target.value||0);save()};
    $('#qRem'+x+'P').innerHTML=PRAYERS.map(p=>`<option value="${p}" ${R.prayer===p?'selected':''}>${t('pr.'+p)}</option>`).join('');$('#qRem'+x+'P').onchange=e=>{R.prayer=e.target.value;save()};
    toggle($('#qRem'+x+'T'),R.on,v=>R.on=v)});
  $('#hAdj').textContent=(st.hijriAdj>0?'+':'')+st.hijriAdj;
  toggle($('#soundT'),st.sound,v=>st.sound=v);
  $('#ytKeyIn').value=st.ytKey||'';$('#ytKeyIn').onchange=e=>{st.ytKey=e.target.value.trim();save();toast(st.ytKey?t('set.ytKeyOk'):t('set.ytKeyOff'))};
  $('#notifBtn').textContent=('Notification'in window&&Notification.permission==='granted')?t('set.enabled'):t('set.enable');
  $('#folderInfo').textContent=dirHandle?t('set.folderIn',dirHandle.name):t('set.folderSub');}
$('#hMinus').onclick=()=>{S.settings.hijriAdj--;save();renderSettings();renderHeader()};
$('#hPlus').onclick=()=>{S.settings.hijriAdj++;save();renderSettings();renderHeader()};
$('#testSound').onclick=()=>{const s=S.settings.sound;S.settings.sound=true;chime(1);S.settings.sound=s};
$('#notifBtn').onclick=async()=>{if(!('Notification'in window)){toast(t('toast.noNotif'));return}const r=await Notification.requestPermission();toast(r==='granted'?t('toast.notifOk'):t('toast.notifNo'));renderSettings()};

