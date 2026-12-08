/* ============ v3.219.0 Quran list of 200, group G (121–140): the khatma and the wird (prefix q8g) ============
   121 name the current khatma (S.quran.kName)  122 a note on it (S.quran.kNote), both kept in its record  123 pages a day since it began
   124 the best day and its pages  125 the share of its days with reading  126 pause the khatma (S.quran.kPause): the target date moves by the pause
   127 the history compares each khatma's days with the one before  128 delete a khatma logged by mistake  129 (a tap already marks the wird done) today's reading time on the wird line
   130 tomorrow's wird once today's is done  131 pages left to the end of the current juz  132 (a per-day ±1 fights the wird engine) the surahs today's wird runs through
   133 wird days in a row  134 the time the wird was completed (day.quran.wdAt) and its prayer period  135 yesterday's wird, if it was short, with «open it»
   136 this week's pages against the week's wird  137 a quiet note at half the khatma and at its last juz  138 the days to the target, page by page
   139 the current khatma as a chip on Today  140 khatma dates in Hijri first in the history */
const Q8G={};
function q8gDk(k){try{const d=keyToDate(k);return hStr(d)}catch(e){return k}}
function q8gDays(a,b){return Math.round((keyToDate(b)-keyToDate(a))/864e5)}
function q8gDone(k){const d=S.days[k];return!!(d&&d.quran&&qWirdDone(d.quran))}

/* ---- 123 124 125 126 121 122 138 the khatma card ---- */
function q8gStats(){const Q=S.quran,st=Q.kStart;if(!st||!Q.page)return null;const tk=todayKey(),n=Math.max(1,q8gDays(st,tk)+1),c=qCovered(Q.page);let best=null,on=0;
  for(const k in S.days){if(k<st||k>tk)continue;const r=+((S.days[k].quran||{}).read||0);if(r>0){on++;if(!best||r>best[1])best=[k,r]}}return{avg:Math.round(c/n*10)/10,best,on,n}}
function q8gCard(){const box=$('#qKhatma');if(!box||box.querySelector('.q8gk'))return;const Q=S.quran,h=box.querySelector('h3>span:first-child');
  if(h&&Q.kName)h.insertAdjacentHTML('beforeend',` <small class="q8gnm">· ${esc(Q.kName)}</small>`);
  const S_=q8gStats(),P=Q.kPause,tk=todayKey();
  const html=`<div class="q8gk">${P?`<p class="q8gps">${uicSvg('clock','')} ${esc(t('q8g.paused',q8gDk(P)))}</p>`:''}${S_?`<div class="q8gst"><span><b>${S_.avg}</b><small>${esc(t('q8g.avg'))}</small></span><span><b>${S_.best?S_.best[1]:'—'}</b><small>${esc(S_.best?t('q8g.best',q8gDk(S_.best[0])):t('q8g.bestNo'))}</small></span><span><b>${Math.round(S_.on/S_.n*100)}%</b><small>${esc(t('q8g.daysOn',S_.on,S_.n))}</small></span></div>`:''}
    ${Q.kNote?`<p class="q8gnt" dir="auto">${esc(Q.kNote)}</p>`:''}<div class="q8gbt"><button type="button" class="btn sm ghost" data-q8g="nm">${uicSvg('pencil','')} ${esc(t('q8g.name'))}</button><button type="button" class="btn sm ghost" data-q8g="nt">${uicSvg('note','')} ${esc(t('q8g.note'))}</button>${Q.page&&qCovered(Q.page)<604?`<button type="button" class="btn sm ghost" data-q8g="ps">${uicSvg(P?'repeat':'clock','')} ${esc(t(P?'q8g.resume':'q8g.pause'))}</button>`:''}${Q.target&&Q.target>tk&&!P?`<button type="button" class="btn sm ghost" data-q8g="pl">${uicSvg('calendar','')} ${esc(t('q8g.plan'))}</button>`:''}</div></div>`;
  const row=box.querySelector(':scope>.row');if(row)row.insertAdjacentHTML('afterend',html);else box.insertAdjacentHTML('beforeend',html);
  box.querySelectorAll('[data-q8g]').forEach(b=>b.onclick=()=>{const a=b.dataset.q8g;
    if(a==='nm'){const v=prompt(t('q8g.nameQ'),Q.kName||'');if(v===null)return;const s=v.trim().slice(0,60);if(s)Q.kName=s;else delete Q.kName;save();renderQSide()}
    else if(a==='nt'){const v=prompt(t('q8g.noteQ'),Q.kNote||'');if(v===null)return;const s=v.trim().slice(0,400);if(s)Q.kNote=s;else delete Q.kNote;save();renderQSide()}
    else if(a==='ps'){if(Q.kPause){const n=Math.max(0,q8gDays(Q.kPause,todayKey()));if(Q.target&&n)Q.target=dKey(addDays(keyToDate(Q.target),n));delete Q.kPause;save();renderQAll();toast(n&&Q.target?t('q8g.resumedT',n,q8gDk(Q.target)):t('q8g.resumed'))}
      else{Q.kPause=todayKey();save();renderQAll();toast(t('q8g.pausedT'))}}
    else if(a==='pl')q8gPlan()})}
function q8gPlan(){const Q=S.quran,tk=todayKey(),left=604-qCovered(Q.page),days=Math.max(1,q8gDays(tk,Q.target)+1),per=Math.ceil(left/days),dn=L().days;let c=qCovered(Q.page),rows='';const q=qDay(tk);
  for(let i=0;i<Math.min(days,14)&&c<604;i++){const d=addDays(keyToDate(tk),i),need=i===0?Math.max(0,per-(+q.read||0)):per,a=c+1,b=Math.min(604,c+need);if(need>0){rows+=`<div><span>${esc(dn[d.getDay()])} · ${esc(hStr(d))}</span><b>${esc(t('q8g.pgs',khePg(a),khePg(b)))}</b></div>`;c=b}}
  openInfo(esc(t('q8g.planT')),`<p class="muted">${esc(t('q8g.planSub',left,days,per))}</p><div class="q8gpl">${rows||`<p>${esc(t('q8g.planNone'))}</p>`}</div>`)}
hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){try{q8gCard();q8gWird();const kb=$('#khhBtn');if(kb)kb.onclick=()=>khhOpen()}catch(e){console.error(e)}});

/* ---- 129–136 the wird line ---- */
function q8gWStreak(){let n=0,d=keyToDate(todayKey());if(!q8gDone(todayKey()))d=addDays(d,-1);for(let i=0;i<800;i++){if(!q8gDone(dKey(d)))break;n++;d=addDays(d,-1)}return n}
function q8gWird(){const row=$('#qToday .qchk[data-qk="wird"]');if(!row||row.querySelector('.q8gw'))return;const lb=row.querySelector('.lb');if(!lb)return;const Q=S.quran,tk=todayKey(),q=qDay(tk),done=qWirdDone(q),p=Q.page||0,cov=qCovered(p),bits=[];
  const sk=q8gWStreak();if(sk>1)bits.push(`${uicSvg('flag','')} ${esc(t('q8g.wStreak',sk))}`);
  if(q.wdAt){let per='';try{const k=hzdPer(q.wdAt);if(k)per=t('hzd.per.'+k)}catch(e){}bits.push(`${uicSvg('checkCirc','')} ${esc(per?t('q8g.doneAtP',per):t('q8g.doneAt',new Date(q.wdAt).toLocaleTimeString(LANG==='ar'?'ar':'en',{hour:'2-digit',minute:'2-digit'})))}`)}
  const rl=(q.rdl||[]).map(x=>x.ts).sort((a,b)=>a-b);if(rl.length>=2){const m=Math.round((rl[rl.length-1]-rl[0])/6e4);if(m>=2&&m<300)bits.push(`${uicSvg('clock','')} ${esc(t('q8g.took',m))}`)}
  if(cov<604&&cov>0){const np=khePg(cov+1),j=qJuzAt(np),end=QJE[j-1];const lft=((end-np+604)%604)+1;bits.push(`${uicSvg('target','')} ${esc(t('q8g.juzLeft',lft,j))}`)}
  const W=(()=>{const ks=periodKeys('week',keyToDate(tk));let r=0;ks.forEach(k=>{if(k<=tk)r+=+((S.days[k]||{}).quran||{}).read||0});return[r,(+Q.wird||5)*ks.length]})();if(S.quran.wirdU!=='min')bits.push(`${uicSvg('calendar','')} ${esc(t('q8g.week',W[0],W[1]))}`);
  let extra='';
  if(cov<604&&S.quran.wirdU!=='min'){const w=+Q.wird||5;if(done){const a=khePg(cov+1),b=khePg(Math.min(604,cov+w));extra+=`<div class="q8gt">${esc(t('q8g.tmr',a,b))}</div>`}
    else{const left=Math.max(0,w-(+q.read||0));if(left){const a=khePg(cov+1),b=khePg(Math.min(604,cov+left)),ss=[...new Set([qSurahAt(a).name,qSurahAt(b).name])];extra+=`<div class="q8gt">${esc(t('q8g.through',ss.join(' ← ')))}</div>`}}}
  const yk=dKey(addDays(keyToDate(tk),-1)),yd=(S.days[yk]||{}).quran;if(yd&&!qWirdDone(yd)&&S.quran.wirdU!=='min'){const r=+yd.read||0,w=+Q.wird||5;if(r<w&&cov<604)extra+=`<div class="q8gy">${esc(t('q8g.yest',r,w))} <button type="button" class="link" data-q8y="1">${esc(t('q8g.open'))}</button></div>`}
  lb.insertAdjacentHTML('beforeend',`<div class="q8gw">${bits.map(x=>`<span>${x}</span>`).join('')}</div>${extra}`);
  const y=lb.querySelector('[data-q8y]');if(y)y.onclick=e=>{e.stopPropagation();showView('quran');qShow(khePg(cov+1))}}

/* ---- 134 137 on each reading step ---- */
{const _sp=qSetPage;qSetPage=function(np){const Q=S.quran,c0=qCovered(Q.page),q=qDay(todayKey()),d0=qWirdDone(q);const r=_sp.apply(this,arguments);
  try{const q2=qDay(todayKey());if(!d0&&qWirdDone(q2)&&!q2.wdAt){q2.wdAt=Date.now();save()}const c1=qCovered(S.quran.page),half=302,last=604-(QJE[29]-QJ[29]+1);
    if(c0<half&&c1>=half&&c1<604)setTimeout(()=>toast(t('q8g.half')),700);else if(c0<last&&c1>=last&&c1<604)setTimeout(()=>toast(t('q8g.lastJ')),700)}catch(e){}return r}}
{const _tg=qToggle;qToggle=function(kind){const q=qDay(todayKey()),d0=qWirdDone(q);const r=_tg.apply(this,arguments);try{if(kind==='wird'){const q2=qDay(todayKey());if(!d0&&qWirdDone(q2)){q2.wdAt=Date.now();save()}else if(d0&&!qWirdDone(q2)){delete q2.wdAt;save()}}}catch(e){}return r}}

/* ---- 121 122 kept in the record; 127 128 140 the history ---- */
{const _sp=qSetPage;qSetPage=function(){const Q=S.quran,n0=(Q.khatmas||[]).length;const r=_sp.apply(this,arguments);try{const K=Q.khatmas||[];if(K.length>n0){const k=K[K.length-1];if(Q.kName){k.nm=Q.kName;delete Q.kName}if(Q.kNote){k.nt=Q.kNote;delete Q.kNote}delete Q.kPause;save()}}catch(e){}return r}}
khhOpen=function(){const K=S.quran.khatmas||[],len=x=>Math.max(1,Math.round((keyToDate(x.end)-keyToDate(x.start||x.end))/864e5)+1);
  const rows=K.map((x,i)=>({x,i,n:x.start?len(x):null})).reverse();
  openInfo(t('khh.t'),rows.length?`<div class="khh">${rows.map(({x,i,n})=>{const pv=i>0&&K[i-1].start?len(K[i-1]):null,df=n&&pv?n-pv:null;
    return`<div class="khhr q8gkr"><div class="q8gkh"><b>${esc(t('q.khatmaN',i+1))}${x.nm?` · ${esc(x.nm)}`:''}</b><button type="button" class="q8gdel" data-q8d="${i}" title="${esc(t('q8g.del'))}" aria-label="${esc(t('q8g.del'))}">${uicSvg('trash','')}</button></div>
    <span>${esc(x.start?q8gDk(x.start)+' ← '+q8gDk(x.end):q8gDk(x.end))}</span><small>${esc(x.start?gShort(keyToDate(x.start))+' → ':'')}${esc(gShort(keyToDate(x.end)))}</small>
    <small>${n?esc(t('khh.days',n)):''}${df?` · <i class="${df<0?'up':'dn'}">${esc(t(df<0?'q8g.faster':'q8g.slower',Math.abs(df)))}</i>`:''}${x.riwaya&&RIWAYAT[x.riwaya]?' · '+esc(hzdRiwN(x.riwaya)):''}</small>${x.nt?`<p class="q8gnt" dir="auto">${esc(x.nt)}</p>`:''}</div>`}).join('')}</div>`:`<p class="muted">${esc(t('khh.none'))}</p>`);
  $$('#infoBox [data-q8d]').forEach(b=>b.onclick=()=>{const i=+b.dataset.q8d,x=K[i];if(!x)return;if(!confirm(t('q8g.delQ',i+1,q8gDk(x.end))))return;K.splice(i,1);save();try{renderQAll()}catch(e){}khhOpen();toast(t('q8g.deleted'))})};

/* ---- 139 a chip on Today ---- */
hookFn('renderTodayEv',()=>renderTodayEv,f=>{renderTodayEv=f},'post',function(){try{const box=$('#todayEv'),Q=S.quran;if(!box||box.querySelector('[data-q8kc]')||!Q.page)return;const c=qCovered(Q.page);if(c>=604||c<1)return;
  const pct=Math.floor(c/604*100);box.insertAdjacentHTML('beforeend',`<span class="evchip" data-q8kc style="--c:#0ea5e9"><i></i>${uicSvg('book','')} ${esc(Q.target?t('q8g.chipT',pct,q8gDk(Q.target)):t('q8g.chip',pct))}</span>`);
  box.querySelector('[data-q8kc]').onclick=()=>showView('quran')}catch(e){}});
