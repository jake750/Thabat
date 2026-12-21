/* ============ 3.206.0 Quran settings list G (dev/lists/2026-11-30-quran-settings-list.md 82–89): Quran reminders ============ */
/* 82 every Quran reminder in the settings window: reading, hifz, Surat al-Mulk (new, optional), al-Kahf on Friday (new, optional) and the
     recitation appointment (minutes before; it is the calendar event's own reminder),
   83 each one at a time after a prayer, at a fixed time, or (reading) «learns from you» (the 3.195 habit),
   84 the weekdays of each reminder, 85 no reminder when that part is done today or the mushaf is open,
   86 one second reminder (reading, hifz) when you have not started N minutes later, 87 short or detailed text,
   88 quiet hours for Quran notifications, 89 where today's portion shows: Android notification, Windows tray, Linux top bar.
   State: S.quran.rem.read / .hifz gain mode ''|'tm', tm 'HH:MM', days [weekday], sec minutes (learn stays the 3.195 flag);
   S.quran.rmx {mulk:{on,mode,prayer,after,tm,days}, kahf:{on,mode,prayer,after,tm}, tsm minutes, skipDone, skipOpen, txt 's', qh:{on,from,to}, tray, bar}.
   The PC check replaces the base of checkQuran (its hooks stay); on Android a pre-hook on extraSched drops the old ids 20/21 (+40, +80)
   and adds these as 9700 + day×10 + k, so the pause-all filter that runs after still applies. */
const QRM={ctx:'',kinds:['read','hifz','mulk','kahf']};
const QRM_DEF={read:{prayer:'fajr',after:20},hifz:{prayer:'asr',after:30},mulk:{prayer:'isha',after:30,tm:'21:30'},kahf:{prayer:'dhuhr',after:60,tm:'10:00'}};
function qrmX(){const Q=S.quran;return Q.rmx||(Q.rmx={})}
function qrmR(k){const Q=S.quran;if(k==='read'||k==='hifz'){Q.rem=Q.rem||{};return Q.rem[k]||(Q.rem[k]={on:true,prayer:QRM_DEF[k].prayer,after:QRM_DEF[k].after})}
  const X=qrmX();return X[k]||(X[k]={on:false,prayer:QRM_DEF[k].prayer,after:QRM_DEF[k].after,tm:QRM_DEF[k].tm})}
function qrmOn(k){const R=qrmR(k);return k==='read'||k==='hifz'?!!R.on:!!R.on}
function qrmDays(k){if(k==='kahf')return[5];const d=qrmR(k).days;return Array.isArray(d)&&d.length?d:null}
function qrmAt(k,date){const R=qrmR(k);if(R.mode==='tm'&&/^\d\d:\d\d$/.test(R.tm||''))return atTime(date,R.tm);const pt=prayerTimes(date),p=pt[R.prayer||QRM_DEF[k].prayer];return p?p+(+R.after||0)*6e4:null}
function qrmMin(s){const m=/^(\d\d):(\d\d)$/.exec(s||'');return m?+m[1]*60+ +m[2]:null}
function qrmQuiet(ts){const Q=qrmX().qh;if(!Q||!Q.on)return false;const a=qrmMin(Q.from),b=qrmMin(Q.to);if(a==null||b==null||a===b)return false;const d=new Date(ts),m=d.getHours()*60+d.getMinutes();return a<b?(m>=a&&m<b):(m>=a||m<b)}
function qrmSkipDone(){return qrmX().skipDone!==false}
function qrmSkipOpen(){return qrmX().skipOpen!==false}
function qrmShort(){return qrmX().txt==='s'}
/* today's state */
function qrmDone(k){const q=qDay(todayKey()),dd=S.days[todayKey()]||{},tk=(dd.tasks||[]);
  if(k==='read')return qWirdDone(q);
  if(k==='hifz'){const left=[];if(!q.hifz)left.push(1);if(qMem().length&&!q.review)left.push(1);return!left.length}
  if(k==='mulk'){const x=tk.find(z=>z.id==='mulk-'+todayKey());return!!(x&&x.done)}
  if(k==='kahf'){const x=tk.find(z=>z.id==='kahf-'+todayKey());return!!(x&&x.done)}return false}
function qrmStarted(k){const q=qDay(todayKey());if(k==='read')return(+q.read||0)>0||(q.pgs||[]).length>0;if(k==='hifz')return!!(q.hifz||q.review);return false}
/* 87 the words */
function qrmText(k,today,second){const Q=S.quran,q=qDay(todayKey());const title=t(second?'qrm.sec.'+k:'qrm.t.'+k);
  if(qrmShort())return{title,body:t('qrm.shortB')};
  let body='';
  if(k==='read'){const left=today?Math.max(0,(+Q.wird||0)-(+q.read||0)):(+Q.wird||0);body=t('q.remReadB',left);try{const p=Math.min(604,(Q.page||0)+1),x=QS[qSurahIdx(p)];if(x)body+=' · '+t('qrm.from',LANG==='ar'?x[0]:x[1],p)}catch(e){}}
  else if(k==='hifz'){const left=[];if(!today||!q.hifz)left.push(t('q.hifz'));if(qMem().length&&(!today||!q.review))left.push(t('q.review'));body=left.length?t('q.remHifzB',left.join(t('q.and'))):t('q.hifz');
    try{const h=fdvHifzToday();if(h&&today)body+=' · '+h.txt}catch(e){}}
  else body=t('qrm.b.'+k);
  return{title,body}}
/* the reminders of one day: [{k, id, at, second}] */
function qrmList(date,d){const out=[],wd=date.getDay();
  QRM.kinds.forEach((k,i)=>{if(!qrmOn(k))return;const D=qrmDays(k);if(D&&!D.includes(wd))return;const at=qrmAt(k,date);if(!at)return;
    out.push({k,id:9700+d*10+i,at});const R=qrmR(k);if((k==='read'||k==='hifz')&&+R.sec>0)out.push({k,id:9700+d*10+4+i,at:at+(+R.sec)*6e4,second:true})});
  return out}
function qrmMushafOpen(){try{return curView()==='quran'&&!document.hidden}catch(e){return false}}
/* PC (and the app while open): fire at the time, once a day each */
function qrmCheck(){const Q=S.quran,now=Date.now(),dk=dKey(new Date());
  qrmList(new Date(),0).forEach(x=>{if(now<x.at||now>=x.at+36e5)return;const key=dk+'q-'+x.k+(x.second?'2':'');if(S.notified[key])return;S.notified[key]=1;saveQuiet();
    if(qrmQuiet(x.at))return;if(qrmSkipDone()&&qrmDone(x.k))return;if(x.second&&qrmStarted(x.k))return;if(qrmSkipOpen()&&qrmMushafOpen())return;
    if(ANDROID)return;const T=qrmText(x.k,true,x.second);alertUser(T.title,T.body,ICON_BOOK)})}
{const H=hookFn.R&&hookFn.R.checkQuran;if(H&&checkQuran===H.disp)H.base=qrmCheck;else checkQuran=qrmCheck}
/* Android: scheduled three days ahead */
try{hookFn('extraSched',()=>extraSched,f=>{extraSched=f},'pre',function(out,now){try{if(!Array.isArray(out))return;now=now||Date.now();
  for(let i=out.length-1;i>=0;i--){const id=out[i]&&out[i].id;if(id===20||id===21||id===60||id===61||id===100||id===101)out.splice(i,1)}
  for(let d=0;d<3;d++){const date=new Date();date.setDate(date.getDate()+d);
    qrmList(date,d).forEach(x=>{if(x.at<=now+5000||qrmQuiet(x.at))return;
      if(d===0){if(qrmSkipDone()&&qrmDone(x.k))return;if(x.second&&qrmStarted(x.k))return;if(qrmSkipOpen()&&qrmMushafOpen()&&x.at-now<15*6e4)return}
      const T=qrmText(x.k,d===0,x.second);out.push({id:x.id,t:x.at,title:T.title,body:T.body,open:'quran'})})}}catch(e){console.error(e)}})}catch(e){}
function qrmResched(){try{if(typeof andSchedLast!=='undefined')andSchedLast='';androidSchedule()}catch(e){}}
try{hookFn('qSetPage',()=>qSetPage,f=>{qSetPage=f},'post',function(){if(ANDROID){clearTimeout(QRM.rt);QRM.rt=setTimeout(qrmResched,2500)}})}catch(e){}
/* 82 the recitation appointment: minutes before = the event's reminder */
function qrmTsm(){const v=qrmX().tsm;return v==null?60:Math.max(0,+v||0)}
function qrmTsmApply(){try{const Q=S.quran,N=Q.tsNx;if(!N||!N.ev)return;const e=EVS().find(x=>x.id===N.ev);if(!e)return;const m=qrmTsm();e.rem=e.time&&m>0?m:null;save();try{evRefresh()}catch(er){}}catch(er){}}
try{hookFn('hzdTsSave',()=>hzdTsSave,f=>{hzdTsSave=f},'post',function(d){if(d)qrmTsmApply()})}catch(e){}
/* 89 where today's portion shows */
function qrmWhere(k){return qrmX()[k]!==false}
{const _fl=fdvLines;fdvLines=function(){const o=_fl.apply(this,arguments);if((QRM.ctx==='tray'&&!qrmWhere('tray'))||(QRM.ctx==='bar'&&!qrmWhere('bar'))){o.w='';o.h='';o.p=''}return o}}
{const _tp=fdvTrayPush;fdvTrayPush=function(){QRM.ctx='tray';try{return _tp.apply(this,arguments)}finally{QRM.ctx=''}}}
{const _bp=barPush;barPush=function(){QRM.ctx='bar';try{return _bp.apply(this,arguments)}finally{QRM.ctx=''}}}
function qrmPushAll(){try{fdvTrayPush(true)}catch(e){}try{fdvBarSoon()}catch(e){}try{FDV.hn='';fdvHnPush(true)}catch(e){}qrmResched()}

/* ---- the summary on the Settings page ---- */
function qrmSum(){const out=[];QRM.kinds.forEach(k=>{if(!qrmOn(k))return;const R=qrmR(k);let w;
    if(k==='read'&&R.learn)w=t('qrm.sLearn');else if(R.mode==='tm')w=R.tm||'';else w=t('qrm.sAfter',t('pr.'+(R.prayer||QRM_DEF[k].prayer)));out.push(t('qrm.n.'+k)+' '+w)});
  return out.slice(0,2).join(' · ')+(out.length>2?' +'+(out.length-2):'')}

/* ---- the window: the reminders section ---- */
function qrmCardHTML(k){const R=qrmR(k),on=qrmOn(k),mode=k==='read'&&R.learn?'learn':(R.mode==='tm'?'tm':'pr'),sd=L().sdays,D=qrmDays(k)||[];
  const seg=[['pr','qrm.mPr'],['tm','qrm.mTm']].concat(k==='read'?[['learn','qrm.mLearn']]:[]).map(([v,l])=>`<button type="button" class="qrmseg${mode===v?' on':''}" data-qrmm="${v}" aria-pressed="${mode===v}">${esc(t(l))}</button>`).join('');
  let when='';
  if(mode==='pr')when=`<label class="qrmln"><span>${esc(t('qrm.after'))}</span><input class="in num" type="number" min="0" max="240" data-qrma value="${+R.after||0}"><span>${esc(t('qrm.minOf'))}</span><select class="in" data-qrmp>${PRAYERS.filter(p=>p!=='sunrise').map(p=>`<option value="${p}" ${(R.prayer||QRM_DEF[k].prayer)===p?'selected':''}>${esc(t('pr.'+p))}</option>`).join('')}</select></label>`;
  else if(mode==='tm')when=`<label class="qrmln"><span>${esc(t('qrm.atTm'))}</span><input class="in" type="time" data-qrmt value="${esc(R.tm||QRM_DEF[k].tm||'20:00')}"></label>`;
  else{let h=null;try{h=kheHabit()}catch(e){}when=`<p class="qrmln muted">${esc(h?t('qrm.learnNow',t('pr.'+h.p),h.after):t('qrm.learnWait'))}</p>`}
  const days=k==='kahf'?`<p class="qrmln muted">${esc(t('qrm.kahfDay'))}</p>`:`<div class="qrmdays" role="group" aria-label="${esc(t('qrm.days'))}">${sd.map((n,i)=>{const o=!D.length||D.includes(i);return`<button type="button" class="qrmday${o?' on':''}" data-qrmd="${i}" aria-pressed="${o}">${esc(n)}</button>`}).join('')}</div>`;
  const sec=(k==='read'||k==='hifz')?`<label class="qrmln qrmsec"><button type="button" class="sw-toggle${+R.sec>0?' on':''}" data-qrms aria-label="${esc(t('qrm.secL'))}"></button><span>${esc(t('qrm.secL'))}</span>${+R.sec>0?`<input class="in num" type="number" min="10" max="480" data-qrmsm value="${+R.sec}"><span>${esc(t('qrm.min'))}</span>`:''}</label>`:'';
  return`<div class="field qrmc${on?' on':''}" data-qrm="${k}"><div class="qrmh"><label>${uicSvg(k==='hifz'?'brain':k==='read'?'book':'bookmark','')} ${esc(t('qrm.n.'+k))}</label><button type="button" class="sw-toggle${on?' on':''}" data-qrmo aria-label="${esc(t('qrm.n.'+k))}"></button></div>
    ${on?`<div class="qrmb"><div class="qrmsegs" role="group">${seg}</div>${when}${days}${sec}</div>`:''}</div>`}
function qrmSecHTML(){const X=qrmX(),N=S.quran.tsNx&&S.quran.tsNx.d>=todayKey()?S.quran.tsNx:null,qh=X.qh||{},m=qrmTsm(),an=ANDROID;
  const ex=qrmText('read',true,false);
  const tsm=`<div class="field qrmc on" data-qrm="tsm"><div class="qrmh"><label>${uicSvg('users','')} ${esc(t('qrm.n.tsm'))}</label></div><div class="qrmb">
    <label class="qrmln"><span>${esc(t('qrm.tsmB'))}</span><input class="in num" type="number" min="0" max="1440" data-qrmts value="${m}"><span>${esc(t('qrm.minB'))}</span></label>
    <p class="qrmln muted">${N?esc(t('qrm.tsmNext',N.d+(N.tm?' '+N.tm:'')))+(N.tm?'':' · '+esc(t('qrm.tsmNoTm'))):esc(t('qrm.tsmNone'))} <button type="button" class="btn sm ghost" data-qrmtso>${esc(t(N?'qrm.tsmEdit':'qrm.tsmSet'))}</button></p></div></div>`;
  const how=`<div class="field qrmc on" data-qrm="how"><div class="qrmh"><label>${uicSvg('bell','')} ${esc(t('qrm.how'))}</label></div><div class="qrmb">
    <div class="qaopts"><button type="button" class="qaopt${qrmSkipDone()?' on':''}" data-qrmx="skipDone" aria-pressed="${qrmSkipDone()}">${uicSvg('checkCirc','')}<span>${esc(t('qrm.skipDone'))}</span><i></i></button><button type="button" class="qaopt${qrmSkipOpen()?' on':''}" data-qrmx="skipOpen" aria-pressed="${qrmSkipOpen()}">${uicSvg('book','')}<span>${esc(t('qrm.skipOpen'))}</span><i></i></button></div>
    <label class="qpdrow" data-qrmx="txt"><span>${esc(t('qrm.txt'))}</span><select class="in" data-qrmtx><option value="d" ${!qrmShort()?'selected':''}>${esc(t('qrm.txtD'))}</option><option value="s" ${qrmShort()?'selected':''}>${esc(t('qrm.txtS'))}</option></select></label>
    <div class="qrmex" aria-hidden="true">${uicSvg('bell','')}<div><b>${esc(ex.title)}</b><small>${esc(ex.body)}</small></div></div>
    <label class="qrmln" data-qrmx="qh"><button type="button" class="sw-toggle${qh.on?' on':''}" data-qrmq aria-label="${esc(t('qrm.qh'))}"></button><span>${esc(t('qrm.qh'))}</span>${qh.on?`<input class="in" type="time" data-qrmqf value="${esc(qh.from||'23:00')}"><span>${esc(t('qrm.to'))}</span><input class="in" type="time" data-qrmqt value="${esc(qh.to||'05:00')}">`:''}</label></div></div>`;
  const tray=`<button type="button" class="qaopt${qrmWhere('tray')?' on':''}" data-qrmx="tray" aria-pressed="${qrmWhere('tray')}">${uicSvg('monitor','')}<span>${esc(t('qrm.wTray'))}</span><i></i></button>`;
  const bar=`<button type="button" class="qaopt${qrmWhere('bar')?' on':''}" data-qrmx="bar" aria-pressed="${qrmWhere('bar')}">${uicSvg('laptop','')}<span>${esc(t('qrm.wBar'))}</span><i></i></button>`;
  const where=`<div class="field qrmc on" data-qrm="where"><div class="qrmh"><label>${uicSvg('pin','')} ${esc(t('qrm.where'))}</label></div><div class="qrmb"><p class="qrmln muted">${esc(t('qrm.whereSub'))}</p><div class="qaopts qrmwh">${tray}${bar}</div></div></div>`;
  return QRM.kinds.map(qrmCardHTML).join('')+tsm+how+where}
function qrmBuild(){const set=$('#infoBox .qpdset'),rm=set&&set.querySelector('section[data-qsec="rem"]');if(!rm||rm.querySelector('.qrmc'))return;
  const h=rm.querySelector(':scope>h4');(h||rm.firstChild).insertAdjacentHTML('afterend',qrmSecHTML());
  /* the Android notification switch moves next to the tray and top bar ones */
  const wh=rm.querySelector('.qrmwh'),hn=set.querySelector('.qaopt[data-qps="hzNtf"]');if(wh&&hn){const sp=hn.querySelector('span'),old=sp.textContent.trim(),row=hn.closest('.qaopts'),why=row&&[...row.parentNode.querySelectorAll(':scope>.qsawhy')].find(x=>x.textContent.includes(old));
    wh.prepend(hn);sp.textContent=t('qrm.wAnd');if(why){why.remove();const w=hn.getAttribute('title');if(w)wh.insertAdjacentHTML('afterend',`<p class="qsax qsawhy">${uicSvg('ban','')} ${esc(t('qrm.wAnd'))}: ${esc(w)}</p>`)}}
  if(ANDROID||MAC)qsaOff(rm.querySelector('[data-qrmx="tray"]'),t('qrm.onlyWin'));if(!LINUX)qsaOff(rm.querySelector('[data-qrmx="bar"]'),t('qrm.onlyLin'));
  qrmWire(rm)}
function qrmWire(rm){const re=()=>{save();qrmPushAll();qpdSetOpen()};
  rm.querySelectorAll('.qrmc[data-qrm]').forEach(c=>{const k=c.dataset.qrm;if(!QRM.kinds.includes(k))return;const R=qrmR(k);
    const o=c.querySelector('[data-qrmo]');if(o)o.onclick=()=>{R.on=!qrmOn(k);re()};
    c.querySelectorAll('[data-qrmm]').forEach(b=>b.onclick=()=>{const v=b.dataset.qrmm;if(k==='read')R.learn=v==='learn';if(v==='tm'){R.mode='tm';if(!R.tm)R.tm=QRM_DEF[k].tm||'20:00'}else delete R.mode;if(R.learn)try{kheLearnApply()}catch(e){}re()});
    const a=c.querySelector('[data-qrma]');if(a)a.onchange=()=>{R.after=Math.max(0,Math.min(240,Math.round(+a.value)||0));re()};
    const p=c.querySelector('[data-qrmp]');if(p)p.onchange=()=>{R.prayer=p.value;re()};
    const tm=c.querySelector('[data-qrmt]');if(tm)tm.onchange=()=>{if(/^\d\d:\d\d$/.test(tm.value)){R.tm=tm.value;re()}};
    c.querySelectorAll('[data-qrmd]').forEach(b=>b.onclick=()=>{const i=+b.dataset.qrmd;let D=(qrmDays(k)||[0,1,2,3,4,5,6]).slice();if(D.includes(i)){if(D.length<=1){toast(t('qrm.oneDay'));return}D=D.filter(x=>x!==i)}else D.push(i);D.sort();if(D.length>=7)delete R.days;else R.days=D;re()});
    const s=c.querySelector('[data-qrms]');if(s)s.onclick=()=>{R.sec=+R.sec>0?0:60;if(!R.sec)delete R.sec;re()};
    const sm=c.querySelector('[data-qrmsm]');if(sm)sm.onchange=()=>{R.sec=Math.max(10,Math.min(480,Math.round(+sm.value)||60));re()}});
  const X=qrmX();
  const ts=rm.querySelector('[data-qrmts]');if(ts)ts.onchange=()=>{X.tsm=Math.max(0,Math.min(1440,Math.round(+ts.value)||0));qrmTsmApply();re()};
  const tso=rm.querySelector('[data-qrmtso]');if(tso)tso.onclick=()=>{try{qc1TsOpen()}catch(e){console.error(e)}};
  rm.querySelectorAll('.qaopt[data-qrmx]').forEach(b=>b.onclick=()=>{const k=b.dataset.qrmx;if(k==='skipDone'||k==='skipOpen'||k==='tray'||k==='bar'){if(X[k]===false)delete X[k];else X[k]=false}re()});
  const tx=rm.querySelector('[data-qrmtx]');if(tx)tx.onchange=()=>{if(tx.value==='s')X.txt='s';else delete X.txt;re()};
  const q=rm.querySelector('[data-qrmq]');if(q)q.onclick=()=>{const Q=X.qh||(X.qh={from:'23:00',to:'05:00'});Q.on=!Q.on;if(!Q.on)delete X.qh;re()};
  const qf=rm.querySelector('[data-qrmqf]'),qt=rm.querySelector('[data-qrmqt]');[qf,qt].forEach(el=>{if(el)el.onchange=()=>{const Q=X.qh||(X.qh={on:true});if(/^\d\d:\d\d$/.test(el.value))Q[el===qf?'from':'to']=el.value;re()}})}
/* built while the window is put together, before the «changed» marks and the layout */
try{hookFn('qsaMoveIn',()=>qsaMoveIn,f=>{qsaMoveIn=f},'post',function(){try{qrmBuild()}catch(e){console.error(e)}})}catch(e){}
/* 9 defaults of the new settings */
{const _d=qsaDefs;qsaDefs=function(){const X=qrmX(),L_=_d.apply(this,arguments).filter(x=>x[0]!=='#qRemRA'&&x[0]!=='#qRemHA');
  const rd=(k,on)=>{const R=qrmR(k),D=QRM_DEF[k];return[`.qrmc[data-qrm="${k}"]`,()=>!!R.on!==on||R.mode==='tm'||(k==='read'&&!!R.learn)||!!R.days||+R.sec>0||(R.prayer||D.prayer)!==D.prayer||(+R.after||0)!==D.after,
    ()=>{Object.assign(R,{on,prayer:D.prayer,after:D.after});['mode','days','sec','learn'].forEach(x=>delete R[x]);if(D.tm)R.tm=D.tm}]};
  return L_.concat([rd('read',true),rd('hifz',true),rd('mulk',false),rd('kahf',false),
    ['.qrmc[data-qrm="tsm"]',()=>qrmTsm()!==60,()=>{delete X.tsm;qrmTsmApply()}],
    ['[data-qrmx="skipDone"]',()=>X.skipDone===false,()=>{delete X.skipDone}],['[data-qrmx="skipOpen"]',()=>X.skipOpen===false,()=>{delete X.skipOpen}],
    ['[data-qrmx="txt"]',()=>X.txt==='s',()=>{delete X.txt}],['[data-qrmx="qh"]',()=>!!(X.qh&&X.qh.on),()=>{delete X.qh}],
    ['[data-qrmx="tray"]',()=>X.tray===false,()=>{delete X.tray;qrmPushAll()}],['[data-qrmx="bar"]',()=>X.bar===false,()=>{delete X.bar;qrmPushAll()}]])}}
/* 2 the Settings search knows them */
{const _i=qsaIndex;qsaIndex=function(){return _i.apply(this,arguments).filter(x=>x[2]!=='#qRemRA'&&x[2]!=='#qRemHA').map(x=>x[2]==='[data-qps="hzNtf"]'?['rem',x[1],x[2]]:x).concat([
  ['rem','qrm.n.read','.qrmc[data-qrm="read"]'],['rem','qrm.n.hifz','.qrmc[data-qrm="hifz"]'],['rem','qrm.n.mulk','.qrmc[data-qrm="mulk"]'],['rem','qrm.n.kahf','.qrmc[data-qrm="kahf"]'],
  ['rem','qrm.n.tsm','.qrmc[data-qrm="tsm"]'],['rem','qrm.skipDone','[data-qrmx="skipDone"]'],['rem','qrm.secL','.qrmc[data-qrm="read"]'],['rem','qrm.txt','[data-qrmx="txt"]'],['rem','qrm.qh','[data-qrmx="qh"]'],['rem','qrm.where','.qrmc[data-qrm="where"]']])}}
{const _s=qsaSumRows;qsaSumRows=function(){const r=_s.apply(this,arguments);try{const x=r.find(z=>z[0]==='qsa.rem');if(x){x[1]=qrmSum()||t('qsa.vOff');x[3]='.qrmc[data-qrm="read"]'}}catch(e){}return r}}
QSA_NEW.push(['.qrmc[data-qrm="mulk"]','qrmMulk','3.206.0'],['.qrmc[data-qrm="kahf"]','qrmKahf','3.206.0'],['.qrmc[data-qrm="how"]','qrmHow','3.206.0'],['.qrmc[data-qrm="where"]','qrmWhere','3.206.0']);
