/* ============ 3.204.0 Quran settings list E (dev/lists/2026-11-30-quran-settings-list.md 58–68): the wird and the khatma ============ */
/* S.quran values: weUnit {u:'rub'|'thumn'|'hizb'|'juz', n} (58: the wird in parts; the pages follow from it) | weDow {weekday: pages} (59) | weRam pages (60)
   | weCnt 'here' (61: only «وصلت هنا» counts; minutes stay in wirdU) | weDef {r, u, off} (62: each new khatma starts with these) | weOff [weekdays] (63: rest days)
   | weBh 'acc'|'spread' (65: what is behind) | weCap pages (66) | weTask {on, pj, nm} (67) | S.settings.kahf false (68: no Friday al-Kahf task).
   The wird of the day: S.quran.wird stays the number every older part reads; when today differs from the base (a weekday, Ramadan, a rest day, what is
   behind, the cap) it is set for the day and S.quran.weDo {k, b, w} keeps the base (b) and what was set (w). A change made by hand while weDo is on
   (wird ≠ w) becomes the new base. Travel (3.195, S.quran.trv) goes first: nothing here runs while it is on. */
const QWE={sig:'',defSeen:null};
const QWE_U={rub:240,thumn:480,hizb:60,juz:30};
function qweBase(){const Q=S.quran,D=Q.weDo;if(D&&(+Q.wird)!==D.w){delete Q.weDo;return Math.max(1,+Q.wird||5)}return Math.max(1,D?+D.b:(+Q.wird||5))}
function qweSetBase(v){const Q=S.quran;v=Math.max(1,Math.min(604,Math.round(+v)||1));if(Q.weDo){Q.weDo.b=v}else Q.wird=v;qweSync(true)}
function qweUnitPages(U){U=U||S.quran.weUnit;if(!U||!QWE_U[U.u])return 0;return Math.max(1,Math.min(604,Math.round((+U.n||1)*604/QWE_U[U.u])))}
/* the amount for a day, from the base (no catching up) */
function qweDayAmt(k,base){const Q=S.quran,d=keyToDate(k),wd=d.getDay();if((Q.weOff||[]).includes(wd))return 0;
  if(+Q.weRam>0&&typeof isRamadan==='function'&&isRamadan(d))return+Q.weRam;const D=Q.weDow||{};if(+D[wd]>0)return+D[wd];return base}
function qweTarget(k){const Q=S.quran,base=qweBase();let w=qweDayAmt(k,base);if(!w)return 0;
  if(Q.wirdU!=='min'&&qCovered(Q.page)<604){
    if(Q.weBh==='acc'){const y=dKey(addDays(keyToDate(k),-1)),dy=S.days[y],qy=dy&&dy.quran,want=qweDayAmt(y,base);if(want&&!(Q.kStart&&y<Q.kStart)){const got=qy?(+qy.read||0):0;w+=Math.max(0,want-got)}}
    else if(Q.weBh==='spread'&&Q.target&&Q.target>=k){const left=604-qCovered(Q.page)+(+qDay(k).read||0);let n=0;for(let d=keyToDate(k),i=0;i<1500;i++,d=addDays(d,1)){const kk=dKey(d);if(kk>Q.target)break;if(qweDayAmt(kk,1))n++}
      if(n)w=Math.max(w,Math.ceil(left/n))}}
  if(+Q.weCap>0)w=Math.min(w,Math.max(1,+Q.weCap));return Math.max(0,Math.min(604,w))}
/* set today's wird; force = the settings just changed */
function qweSync(force){const Q=S.quran;if(!Q||Q.trv)return;const tk=todayKey();
  if(Q.weUnit&&QWE_U[Q.weUnit.u]){const p=qweUnitPages();if(qweBase()!==p){if(Q.weDo)Q.weDo.b=p;else Q.wird=p}}
  const sig=tk+'|'+JSON.stringify([Q.weUnit,Q.weDow,Q.weRam,Q.weOff,Q.weBh,Q.weCap,Q.target,Q.wird,Q.weDo&&Q.weDo.b]);if(!force&&sig===QWE.sig)return;QWE.sig=sig;
  const base=qweBase(),want=qweTarget(tk);let ch=false;
  if(want===base){if(Q.weDo){Q.wird=base;delete Q.weDo;ch=true}}
  else if(!Q.weDo||Q.weDo.k!==tk||Q.weDo.w!==want||+Q.wird!==want){Q.weDo={k:tk,b:base,w:want};Q.wird=want;ch=true}
  if(ch){QWE.sig='';save()}}
/* every older place that shows the wird number reads S.quran.wird; a rest day (0) would break their divisions, so they see at least 1 on screen */
try{hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'pre',function(){try{qweSync()}catch(e){console.error(e)}})}catch(e){}
try{hookFn('renderQCard',()=>renderQCard,f=>{renderQCard=f},'pre',function(){try{qweSync()}catch(e){}})}catch(e){}
try{qweSync()}catch(e){}
/* 63 a rest day: today's khatma portion is nothing, and the card says so */
{const _kt=kheToday;kheToday=function(){const D=S.quran.weDo;if(D&&D.k===todayKey()&&!D.w)return null;return _kt.apply(this,arguments)}}
try{hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){try{const Q=S.quran,k=$('#qKhatma');if(!k||k.querySelector('.qwerest'))return;
  const D=Q.weDo,tk=todayKey();if(!D||D.k!==tk)return;const why=qweWhy(tk);if(!why)return;const c=k.querySelector('.khecard');const h=`<div class="khetd qwerest">${uicSvg(D.w?'calendar':'moon','')}<span>${esc(why)}</span></div>`;
  if(c)c.insertAdjacentHTML('afterbegin',h);else k.insertAdjacentHTML('beforeend',h)}catch(e){console.error(e)}})}catch(e){}
function qweWhy(k){const Q=S.quran,d=keyToDate(k),wd=d.getDay(),D=Q.weDo;if(!D)return'';if(!D.w)return t('qwe.restToday');
  if(+Q.weRam>0&&typeof isRamadan==='function'&&isRamadan(d)&&D.w>=+Q.weRam)return t('qwe.ramToday',D.w);
  if(+(Q.weDow||{})[wd]>0&&D.w===+(Q.weDow||{})[wd])return t('qwe.dowToday',L().days[wd],D.w);
  if(+Q.weCap>0&&D.w===+Q.weCap)return t('qwe.capToday',D.w);return t('qwe.bhToday',D.w,D.b)}

/* ---- 61 what counts: pages that pass (reading, «+ورد», «وصلت هنا») or «وصلت هنا» only ---- */
{const _rm=qReadMark;qReadMark=function(pages){if(S.quran.weCnt!=='here')return _rm.apply(this,arguments);
  /* the pages are still remembered as read today; they only stop moving the wird */
  const q=qDay(todayKey());q.pgs=q.pgs||[];const nw=(pages||[]).filter(p=>!q.pgs.includes(p));if(!nw.length)return;q.pgs=[...q.pgs,...nw].sort((a,b)=>a-b);save();try{renderQAll()}catch(e){}try{qrdUi()}catch(e){}}}

/* ---- 64 when the khatma ends at this pace ---- */
function qweEta(base){const Q=S.quran;let left=604-qCovered(Q.page);if(left<=0)return null;base=base||qweBase();const tk=todayKey(),rd=+qDay(tk).read||0;
  for(let i=0,d=keyToDate(tk);i<3000;i++,d=addDays(d,1)){const k=dKey(d);let a=qweDayAmt(k,base);if(+Q.weCap>0&&a)a=Math.min(a,+Q.weCap);if(i===0)a=Math.max(0,a-rd);left-=a;if(left<=0)return d}return null}
function qweEtaHTML(base){const d=qweEta(base);if(!d)return`<span class="muted">${esc(t('qwe.etaNone'))}</span>`;return`<b>${esc(hStr(d))}</b><small>${esc(gStr(d))}</small>`}

/* ---- 62 each new khatma starts with its defaults ---- */
function qweDefApply(){const Q=S.quran,F=Q.weDef;if(!F)return;let ch=false;
  if(F.r&&F.r!==Q.riwaya&&RIWAYAT[F.r]){try{qSetRiwaya(F.r)}catch(e){}ch=true}
  if(F.u!==undefined){if(F.u&&QWE_U[F.u.u])Q.weUnit=Object.assign({},F.u);else delete Q.weUnit;ch=true}
  if(Array.isArray(F.off)){if(F.off.length)Q.weOff=F.off.slice();else delete Q.weOff;ch=true}
  if(ch){save();qweSync(true);toast(t('qwe.defOn'))}}
try{hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'pre',function(){try{const Q=S.quran,ks=Q.kStart||'',seen=localStorage.getItem('thabat.qwe.ks');
  if(seen==null){localStorage.setItem('thabat.qwe.ks',ks);return}
  if(ks!==seen){localStorage.setItem('thabat.qwe.ks',ks);if(ks&&(Q.khatmas||[]).length&&(+qCovered(Q.page)||0)<20)qweDefApply()}}catch(e){}})}catch(e){}

/* ---- 67 a task for the wird ---- */
function qweTaskName(){const W=S.quran.weTask||{},Q=S.quran;return(W.nm&&W.nm.trim())||(Q.wirdU==='min'?t('qwe.taskMin',+Q.wirdM||20):t('qwe.taskPg',+Q.wird||5))}
function qweEnsureTask(){const Q=S.quran,W=Q.weTask;if(!W||!W.on)return;const k=todayKey(),d=day(k);if(Q.weDo&&Q.weDo.k===k&&!Q.weDo.w)return;
  const id='wird-'+k;let x=d.tasks.find(z=>z.id===id);
  if(!x&&!d.qwet){d.qwet=1;x={id,text:qweTaskName(),done:false,created:Date.now(),auto:'wird'};if(W.pj&&PJ().some(p=>p.id===W.pj))x.proj=W.pj;d.tasks.push(x);save()}
  if(x&&!x.done&&qWirdDone(qDay(k))){x.done=true;x.doneAt=Date.now();save()}}
{hookFn('renderToday',()=>renderToday,f=>{renderToday=f},'pre',function(){try{qweEnsureTask()}catch(e){console.error(e)}})}
/* the wird done in the mushaf ticks the task */
{const _sp=qSetPage;qSetPage=function(){const r=_sp.apply(this,arguments);try{const W=S.quran.weTask;if(W&&W.on){const k=todayKey(),x=(S.days[k]&&S.days[k].tasks||[]).find(z=>z.id==='wird-'+k);if(x&&!x.done&&qWirdDone(qDay(k))){x.done=true;x.doneAt=Date.now();save()}}}catch(e){}return r}}

/* ---- 68 al-Kahf on Friday can be switched off ---- */
{const _ek=ensureKahf;ensureKahf=function(){if(S.settings.kahf===false)return;return _ek.apply(this,arguments)}}

/* ---- 63 the khatma schedule (3.156) skips rest days ---- */
{const _kp=qc1KhPlan;qc1KhPlan=function(){const P=_kp.apply(this,arguments);try{const off=S.quran.weOff||[];if(!off.length)return P;const R=S.quran.kRe;
  let i0=0,c0=0;if(R&&R.k&&R.k>P.st){const j=P.rows.findIndex(r=>r.k>=R.k);if(j>0){i0=j;c0=R.cov}}
  const work=[];for(let i=i0;i<P.rows.length;i++)if(!off.includes(keyToDate(P.rows[i].k).getDay()))work.push(i);if(!work.length)return P;
  let prev=c0,w=0;for(let i=i0;i<P.rows.length;i++){const r=P.rows[i];if(work.includes(i)){w++;const pc=Math.round(c0+(604-c0)*w/work.length);r.from=prev+1;r.to=pc;prev=pc}else{r.from=prev+1;r.to=prev;r.rest=1}}}catch(e){console.error(e)}return P}}

/* ---- the rows in the Quran settings window (wird section) ---- */
function qweRowsHTML(){const Q=S.quran,U=Q.weUnit||{},base=qweBase(),dn=L().days,sd=L().sdays,off=Q.weOff||[],D=Q.weDow||{},T=Q.weTask||{},F=Q.weDef||null;
  const opt=(arr,cur)=>arr.map(([v,k])=>`<option value="${v}" ${String(cur??'')===String(v)?'selected':''}>${esc(t(k))}</option>`).join('');
  const days=(attr,sel)=>`<div class="qwedays">${[6,0,1,2,3,4,5].map(i=>`<button type="button" class="qwed${sel.includes(i)?' on':''}" ${attr}="${i}" aria-pressed="${sel.includes(i)}" title="${esc(dn[i])}">${esc(sd[i])}</button>`).join('')}</div>`;
  const units=[['','qwe.uPg'],['rub','qwe.uRub'],['thumn','qwe.uThumn'],['hizb','qwe.uHizb'],['juz','qwe.uJuz']];
  return`<div class="qbvblk qweblk"><h5 class="qbvh">${esc(t('qwe.h'))}</h5>
    <div class="qpdrow" data-qwe="unit"><span>${esc(t('qwe.unit'))}</span><span class="row qwerow"><select class="in" data-qwes="u">${opt(units,U.u||'')}</select>${U.u?`<input class="in num" type="number" min="1" max="${QWE_U[U.u]}" data-qwei="un" value="${+U.n||1}" aria-label="${esc(t('qwe.unitN'))}">`:''}</span></div>
    <div class="qweeta" data-qwe="eta" aria-live="polite"><span>${esc(t('qwe.eta'))}</span><span class="qweetav">${qweEtaHTML(base)}</span></div>
    <div class="qpdrow qwecol" data-qwe="dow"><span>${esc(t('qwe.dow'))}</span><div class="qwedow">${[6,0,1,2,3,4,5].map(i=>`<label><small>${esc(sd[i])}</small><input class="in" type="text" inputmode="numeric" maxlength="3" data-qwedw="${i}" value="${+D[i]>0?+D[i]:''}" placeholder="${base}" aria-label="${esc(dn[i])}"></label>`).join('')}</div></div>
    <label class="qpdrow" data-qwe="ram"><span>${esc(t('qwe.ram'))}</span><input class="in num" type="number" min="0" max="604" data-qwei="ram" value="${+Q.weRam>0?+Q.weRam:''}" placeholder="${base}"></label>
    <div class="qpdrow qwecol" data-qwe="off"><span>${esc(t('qwe.off'))}</span>${days('data-qweo',off)}</div>
    <label class="qpdrow" data-qwe="cnt"><span>${esc(t('qwe.cnt'))}</span><select class="in" data-qwes="cnt" ${Q.wirdU==='min'?'disabled':''}>${opt([['','qwe.cntPg'],['here','qwe.cntHere']],Q.weCnt||'')}</select></label>
    <label class="qpdrow" data-qwe="bh"><span>${esc(t('qwe.bh'))}</span><select class="in" data-qwes="bh">${opt([['','qwe.bhLeave'],['acc','qwe.bhAcc'],['spread','qwe.bhSpread']],Q.weBh||'')}</select></label>
    <label class="qpdrow" data-qwe="cap"><span>${esc(t('qwe.cap'))}</span><input class="in num" type="number" min="0" max="604" data-qwei="cap" value="${+Q.weCap>0?+Q.weCap:''}" placeholder="—"></label>
    <div class="qpdrow qwecol" data-qwe="task"><span>${esc(t('qwe.task'))}</span><div class="qwetask">
      <button type="button" class="qaopt${T.on?' on':''}" data-qwet="on" aria-pressed="${!!T.on}">${uicSvg('checkSq','')}<span>${esc(t('qwe.taskOn'))}</span><i></i></button>
      ${T.on?`<label><small>${esc(t('qwe.taskPj'))}</small><select class="in" data-qwes="pj"><option value="">${esc(t('qwe.taskToday'))}</option>${PJ().filter(p=>!p.archived).map(p=>`<option value="${esc(p.id)}" ${T.pj===p.id?'selected':''}>${esc(p.name||'')}</option>`).join('')}</select></label>
      <label><small>${esc(t('qwe.taskNm'))}</small><input class="in" maxlength="60" data-qwei="nm" value="${esc(T.nm||'')}" placeholder="${esc(qweTaskName())}"></label>`:''}</div></div>
    <div class="qpdrow qwecol" data-qwe="def"><span>${esc(t('qwe.def'))}</span><div class="qwedef">
      <button type="button" class="qaopt${F?' on':''}" data-qwef="on" aria-pressed="${!!F}">${uicSvg('flag','')}<span>${esc(t('qwe.defOnSw'))}</span><i></i></button>
      ${F?`<label><small>${esc(t('set.riwaya'))}</small><select class="in" data-qwes="dr"><option value="">${esc(t('qwe.defSame'))}</option>${Object.keys(RIWAYAT).filter(k=>!RIWAYAT[k].hidden).map(k=>`<option value="${k}" ${F.r===k?'selected':''}>${esc(riwName(k))}</option>`).join('')}</select></label>
      <label><small>${esc(t('qwe.unit'))}</small><select class="in" data-qwes="du"><option value="-">${esc(t('qwe.defSame'))}</option>${units.map(([v,k])=>`<option value="${v}" ${F.u!==undefined&&((F.u&&F.u.u)||'')===v?'selected':''}>${esc(t(k))}${v&&F.u&&F.u.u===v?' × '+(+F.u.n||1):''}</option>`).join('')}</select></label>
      <div><small>${esc(t('qwe.off'))}</small>${days('data-qwefo',Array.isArray(F.off)?F.off:off)}</div>`:''}</div></div>
    </div>`}
function qweFixedHTML(){const st=S.settings;return`<div class="qbvblk qwefix"><h5 class="qbvh">${esc(t('qwe.fixH'))}</h5><p class="muted qbvsub">${esc(t('qwe.fixSub'))}</p>
    <div class="qaopts"><button type="button" class="qaopt${st.kahf!==false?' on':''}" data-qwek="kahf" aria-pressed="${st.kahf!==false}">${uicSvg('book','')}<span>${esc(t('qwe.kahf'))}</span><i></i></button></div>
    <div class="row qpdbtns"><button type="button" class="btn sm" data-qwek="fsw">${uicSvg('books','')} ${esc(t('qwe.fsw',kheFsw().length))}</button></div></div>`}
function qweEtaPaint(){const v=$('#infoBox .qweetav');if(v)v.innerHTML=qweEtaHTML()}
{const _qa=qsaAfter;qsaAfter=function(){try{const set=$('#infoBox .qpdset');if(set&&!set.dataset.qsa&&!set.querySelector('.qweblk')){
  const wd=[...set.querySelectorAll(':scope>section')].find(s=>{const h=s.querySelector('h4');return h&&h.textContent.includes(t('qpd.sWird'))});
  if(wd){const btns=wd.querySelector(':scope>.qpdbtns');(btns||wd.lastElementChild).insertAdjacentHTML('beforebegin',qweRowsHTML());wd.insertAdjacentHTML('beforeend',qweFixedHTML());qweWire(wd)}}}catch(e){console.error(e)}
  const r=_qa.apply(this,arguments);
  /* 68 the Mulk row (moved in from the Settings page) joins the fixed wirds */
  try{const fx=$('#infoBox .qwefix'),m=$('#mulkT'),fl=m&&m.closest('.field');if(fx&&fl&&fl.closest('#infoBox'))fx.querySelector('.qaopts').before(fl)}catch(e){}
  /* 58 with a unit the pages row only shows the result */
  try{const Q=S.quran,w=$('#qpsWird');if(w&&Q.weUnit){w.disabled=true;w.value=qweBase();const row=w.closest('.qpdrow');if(row&&!row.classList.contains('qsaoff'))qsaOff(row,t('qwe.fromUnit'))}
    else if(w&&Q.weDo)w.value=qweBase()}catch(e){}
  return r}}
function qweWire(root){const Q=S.quran,re=()=>{save();qweSync(true);try{renderQAll()}catch(e){}qpdSetOpen()},soft=()=>{save();qweSync(true);qweEtaPaint();try{renderQAll()}catch(e){}};
  root.querySelectorAll('[data-qwes]').forEach(s=>s.onchange=()=>{const k=s.dataset.qwes,v=s.value;
    if(k==='u'){if(v)Q.weUnit={u:v,n:Q.weUnit&&Q.weUnit.u===v?Q.weUnit.n:1};else{delete Q.weUnit}re();return}
    if(k==='cnt'){if(v)Q.weCnt=v;else delete Q.weCnt;soft();return}
    if(k==='bh'){if(v)Q.weBh=v;else delete Q.weBh;soft();return}
    if(k==='pj'){Q.weTask.pj=v||undefined;if(!v)delete Q.weTask.pj;save();return}
    if(k==='dr'){Q.weDef.r=v||undefined;if(!v)delete Q.weDef.r;save();return}
    if(k==='du'){if(v==='-')delete Q.weDef.u;else Q.weDef.u=v?{u:v,n:(Q.weUnit&&Q.weUnit.u===v?Q.weUnit.n:1)}:null;save();return}});
  root.querySelectorAll('[data-qwei]').forEach(s=>{const k=s.dataset.qwei;s.oninput=()=>{if(k==='un'||k==='ram'||k==='cap'){const n=Math.max(0,Math.round(+s.value||0));
      if(k==='un'){if(n>0&&Q.weUnit){Q.weUnit.n=Math.min(QWE_U[Q.weUnit.u],n);soft()}}else if(k==='ram'){if(n>0)Q.weRam=Math.min(604,n);else delete Q.weRam;soft()}else{if(n>0)Q.weCap=Math.min(604,n);else delete Q.weCap;soft()}}};
    s.onchange=()=>{if(k==='nm'){const v=s.value.trim().slice(0,60);if(v)Q.weTask.nm=v;else delete Q.weTask.nm;save()}else qpdSetOpen()}});
  root.querySelectorAll('[data-qwedw]').forEach(s=>{s.oninput=()=>{const i=+s.dataset.qwedw,n=Math.max(0,Math.round(+s.value||0)),D=Q.weDow||{};if(n>0)D[i]=Math.min(604,n);else delete D[i];if(Object.keys(D).length)Q.weDow=D;else delete Q.weDow;soft()}});
  root.querySelectorAll('[data-qweo]').forEach(b=>b.onclick=()=>{const i=+b.dataset.qweo;let L_=(Q.weOff||[]).slice();if(L_.includes(i))L_=L_.filter(x=>x!==i);else{if(L_.length>=6){toast(t('qwe.offMax'));return}L_.push(i)}if(L_.length)Q.weOff=L_.sort();else delete Q.weOff;re()});
  root.querySelectorAll('[data-qwefo]').forEach(b=>b.onclick=()=>{const i=+b.dataset.qwefo;let L_=(Array.isArray(Q.weDef.off)?Q.weDef.off:(Q.weOff||[])).slice();if(L_.includes(i))L_=L_.filter(x=>x!==i);else if(L_.length<6)L_.push(i);Q.weDef.off=L_.sort();save();qpdSetOpen()});
  const tk=root.querySelector('[data-qwet="on"]');if(tk)tk.onclick=()=>{const W=Q.weTask||{};if(W.on){delete Q.weTask}else{Q.weTask={on:true};const k=todayKey(),d=day(k);delete d.qwet}save();try{qweEnsureTask();renderTasks()}catch(e){}qpdSetOpen()};
  const df=root.querySelector('[data-qwef="on"]');if(df)df.onclick=()=>{if(Q.weDef)delete Q.weDef;else Q.weDef={};save();qpdSetOpen()};
  root.querySelectorAll('[data-qwek]').forEach(b=>b.onclick=()=>{const k=b.dataset.qwek;if(k==='kahf'){const on=S.settings.kahf!==false;if(on)S.settings.kahf=false;else delete S.settings.kahf;save();if(!on)try{ensureKahf();renderTasks()}catch(e){}qpdSetOpen()}else if(k==='fsw'){try{kheFswOpen()}catch(e){console.error(e)}}})}
{const _d=qsaDefs;qsaDefs=function(){const L_=_d.apply(this,arguments),Q=S.quran,clr=(...k)=>()=>{k.forEach(x=>delete Q[x]);try{qweSync(true)}catch(e){}};
  return L_.concat([['[data-qwe="unit"]',()=>!!Q.weUnit,clr('weUnit')],['[data-qwe="dow"]',()=>!!Q.weDow,clr('weDow')],['[data-qwe="ram"]',()=>!!Q.weRam,clr('weRam')],['[data-qwe="off"]',()=>!!Q.weOff,clr('weOff')],
    ['[data-qwe="cnt"]',()=>!!Q.weCnt,clr('weCnt')],['[data-qwe="bh"]',()=>!!Q.weBh,clr('weBh')],['[data-qwe="cap"]',()=>!!Q.weCap,clr('weCap')],['[data-qwe="task"]',()=>!!Q.weTask,clr('weTask')],['[data-qwe="def"]',()=>!!Q.weDef,clr('weDef')],
    ['[data-qwek="kahf"]',()=>S.settings.kahf===false,()=>{delete S.settings.kahf}]])}}
{const _i=qsaIndex;qsaIndex=function(){return _i.apply(this,arguments).concat([['wird','qwe.unit','[data-qwes="u"]'],['wird','qwe.eta','[data-qwe="eta"]'],['wird','qwe.dow','[data-qwe="dow"]'],['wird','qwe.ram','[data-qwei="ram"]'],['wird','qwe.off','[data-qwe="off"]'],
  ['wird','qwe.cnt','[data-qwes="cnt"]'],['wird','qwe.bh','[data-qwes="bh"]'],['wird','qwe.cap','[data-qwei="cap"]'],['wird','qwe.task','[data-qwe="task"]'],['wird','qwe.def','[data-qwe="def"]'],['wird','qwe.kahf','[data-qwek="kahf"]'],['wird','qwe.fixH','[data-qwek="fsw"]']])}}
QSA_NEW.push(['[data-qwe="unit"]','qweUnit','3.204.0'],['[data-qwe="off"]','qweOff','3.204.0'],['[data-qwe="task"]','qweTask','3.204.0']);
