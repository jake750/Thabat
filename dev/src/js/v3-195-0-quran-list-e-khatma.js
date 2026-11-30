/* ============ 3.195.0 Quran list E: khatma and wird (items 64–75, plus the khatma half of 43) ============
   64 spread what is behind over the days left · 65 the wird stops at a natural stop · 66 plan and actual, day by day (khatma and hifz)
   67 the wird reminder learns your usual time · 68 fixed surah wirds · 69 wird sessions in the Today strip · 70 a Hijri-year goal · 71 travel lightens the wird
   72 quick log for a paper mushaf (+rub, +thumn, +hizb) · 73 a summary when you leave the mushaf · 74 a new khatma with the same plan · 75 share a plan as a thabat:// link
   State: S.quran.kRe, wStop, rem.read.learn, rdT, fsw, wSes, hyg, trvF, trvOff, trv; day.quran.rdl, fsw */
const KHE={vis:null};
const KHE_C=['#14b8a6','#f59e0b','#6366f1','#ec4899','#0ea5e9','#84cc16'];
const KHE_PR=['fajr','dhuhr','asr','maghrib','isha'];
function kheClose(){const m=$('#infoModal');if(m)m.classList.remove('on')}
function kheDays(a,b){return Math.round((keyToDate(b)-keyToDate(a))/864e5)}
function khePg(c){return((qStart()-1+c-1)%604)+1}   /* covered count → page */

/* ---------- reading log with times (feeds 67, 69, 73) ---------- */
function kheLog(n){if(!(n>0))return;const tk=todayKey(),q=qDay(tk),now=Date.now();const L_=q.rdl||(q.rdl=[]);L_.push({ts:now,n});if(L_.length>80)L_.splice(0,L_.length-80);
  const T=S.quran.rdT||(S.quran.rdT=[]);if(!T.some(x=>x.k===tk)){T.push({k:tk,ts:now});if(T.length>60)T.splice(0,T.length-60)}}
{const _sp=qSetPage;qSetPage=function(np){const q=qDay(todayKey()),r0=+q.read||0,kh0=(S.quran.khatmas||[]).length;const r=_sp.apply(this,arguments);
  try{const d=(+qDay(todayKey()).read||0)-r0;if(d>0){kheLog(d);save()}if((S.quran.khatmas||[]).length>kh0)setTimeout(kheDoneOpen,900)}catch(e){console.error(e)}return r}}
if(typeof qReadMark==='function'){const _rm=qReadMark;qReadMark=function(){const q=qDay(todayKey()),a=Math.max(+q.read||0,(q.pgs||[]).length);const r=_rm.apply(this,arguments);try{const q2=qDay(todayKey()),b=Math.max(+q2.read||0,(q2.pgs||[]).length);if(b>a){kheLog(b-a);save()}}catch(e){}return r}}

/* ---------- 65 natural stops ---------- */
function kheStops(){if(KHE.st&&KHE.stR===S.quran.riwaya+S.quran.div)return KHE.st;const s=new Set();for(let i=0;i<114;i++)if(QS[i][2]>1)s.add(QS[i][2]-1);
  if(S.quran.div==='hizb'){const A=qAthman();for(let k=1;k<480;k++){const a=A[k][0];s.add(A[k][1]<=1?a-1:a)}}else for(let r=1;r<240;r++)s.add(QR[r]-1);s.add(604);
  KHE.st=s;KHE.stR=S.quran.riwaya+S.quran.div;return s}
function kheStopLabel(p){for(let i=0;i<114;i++)if(QS[i][2]===p+1)return t('khe.stS',LANG==='ar'?QS[i-1<0?0:i-1][0]:QS[i-1<0?0:i-1][1]);return S.quran.div==='hizb'?t('khe.stT'):t('khe.stR')}
function kheNatural(target){if(S.quran.wStop===false)return target;const S_=kheStops(),w=Math.max(2,Math.round((+S.quran.wird||5)*.3));let best=null;
  for(let d=0;d<=w;d++){for(const p of [target+d,target-d]){if(p<1||p>604)continue;if(S_.has(p)){best=p;break}}if(best)break}return best||target}
/* today's portion: from the next page to a natural stop */
function kheToday(){const Q=S.quran,q=qDay(todayKey());if(qCovered(Q.page)>=604)return null;const left=Math.max(0,(+Q.wird||5)-(+q.read||0));if(!left)return null;
  const c0=qCovered(Q.page),from=qNextPage(Q.page),raw=khePg(Math.min(604,c0+left)),to=kheNatural(raw);return{from,to,raw,stop:to!==raw||kheStops().has(to)}}

/* ---------- 71 travel (calendar travel marks) ---------- */
function kheTrvMark(){if(S.quran.trvOff)return null;const tk=todayKey();return(S.calMarks||[]).find(m=>m.k==='travel'&&m.from<=tk&&(m.to||m.from)>=tk)||null}
function kheTrvSync(){const Q=S.quran,m=kheTrvMark(),f=Math.max(.2,Math.min(1,+Q.trvF||.5));
  if(m&&!Q.trv){const H=Q.hplan&&Q.hplan.from!=null?Q.hplan:null;Q.trv={id:m.id,to:m.to||m.from,w0:+Q.wird||5,l0:H?H.lines:null};Q.wird=Math.max(1,Math.ceil(Q.trv.w0*f));Q.trv.w1=Q.wird;if(H){H.lines=Math.max(1,Math.ceil(H.lines*f));Q.trv.l1=H.lines}save();setTimeout(()=>toast(t('khe.trvOn',Q.wird)),400)}
  else if(!m&&Q.trv){const T=Q.trv;if(Q.wird===T.w1)Q.wird=T.w0;const H=Q.hplan;if(H&&T.l0!=null&&H.lines===T.l1)H.lines=T.l0;delete Q.trv;save();setTimeout(()=>toast(t('khe.trvOff',Q.wird)),400)}}
try{hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'pre',function(){try{kheTrvSync()}catch(e){}})}catch(e){}
try{hookFn('renderQCard',()=>renderQCard,f=>{renderQCard=f},'pre',function(){try{kheTrvSync()}catch(e){}})}catch(e){}

/* ---------- the khatma card: today's portion, quick log (72), sessions bar (69), travel, the tools button ---------- */
function kheJump(kind){const Q=S.quran,p=Q.page||qStart()-1||0;let end=null;
  if(kind==='rub'){for(let r=0;r<240;r++){const b=rubRange(r)[1];if(b>p){end=b;break}}}
  else if(kind==='thumn'){const A=qAthman();for(let k=0;k<480;k++){const b=Math.max(A[k][0],endOf(A[k+1]));if(b>p){end=b;break}}}
  else if(kind==='hizb'){for(let h=0;h<60;h++){const b=h<59?(S.quran.div==='hizb'?Math.max(qAthman()[h*8][0],endOf(qAthman()[h*8+8])):QR[h*4+4]-1):604;if(b>p){end=b;break}}}
  if(end==null)end=604;qSetPage(Math.max(1,Math.min(604,end)))}
try{hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){try{const k=$('#qKhatma');if(!k||k.querySelector('.khecard'))return;const Q=S.quran,c=qCovered(Q.page);
  const td=kheToday(),ses=kheSesState(),T=Q.trv;let h='';
  if(td)h+=`<div class="khetd">${uicSvg('book','')}<span>${esc(t('khe.today',td.from,td.to))}${td.stop?` <small>· ${esc(kheStopLabel(td.to))}</small>`:''}</span></div>`;
  if(ses.length)h+=`<div class="kheses" role="list">${ses.map(s=>`<i role="listitem" class="${s.done?'ok':''}" style="--c:${s.c};flex:${s.n}" title="${esc(t('khe.sesChip',t('khe.per.'+s.p),s.r,s.n))}"><b style="width:${Math.min(100,s.r/s.n*100).toFixed(0)}%"></b></i>`).join('')}</div>`;
  if(T)h+=`<div class="khetrv">${uicSvg('route','')}<span>${esc(t('khe.trvLine',Q.wird,T.w0,gStr(keyToDate(T.to))))}</span></div>`;
  const hg=kheHygLine();if(hg)h+=`<div class="khehyg">${uicSvg('target','')}<span>${esc(hg)}</span></div>`;
  if(c<604)h+=`<div class="kheq"><span class="muted">${esc(t('khe.paper'))}</span>${(Q.div==='hizb'?['thumn','hizb']:['rub','thumn','hizb']).map(x=>`<button class="btn sm ghost" data-kj="${x}">+${esc(t('khe.u.'+x))}</button>`).join('')}</div>`;
  h+=`<div class="row khebr"><button class="btn sm ghost" id="kheBtn">${uicSvg('gear','')} ${esc(t('khe.btn'))}</button></div>`;
  const d=document.createElement('div');d.className='khecard';d.innerHTML=h;const rows=k.querySelectorAll(':scope>.row');const last=rows[rows.length-1];if(last)last.after(d);else k.append(d);
  d.querySelectorAll('[data-kj]').forEach(b=>b.onclick=()=>kheJump(b.dataset.kj));$('#kheBtn').onclick=kheOpen;
  /* 65: «+ورد» stops at the natural stop */
  const kw=$('#qKW');if(kw&&td){kw.onclick=()=>qSetPage(td.to);kw.title=t('khe.today',td.from,td.to)}}catch(e){console.error(e)}})}catch(e){}

/* ---------- 69 wird sessions ---------- */
function kheSes(){return Array.isArray(S.quran.wSes)?S.quran.wSes:[]}
function kheWin(p,k){let T,T2;try{const d=keyToDate(k);T=prayerTimes(d);T2=prayerTimes(addDays(d,1))}catch(e){return null}const i=KHE_PR.indexOf(p);if(i<0||!T)return null;const a=T[p],b=i<4?T[KHE_PR[i+1]]:T2.fajr;return[a,b]}
function kheSesState(k){k=k||todayKey();const L_=kheSes();if(!L_.length)return[];const q=(S.days[k]||{}).quran||{},R=q.rdl||[];
  return L_.map((s,i)=>{const w=kheWin(s.p,k);let r=0;if(w)R.forEach(x=>{if(x.ts>=w[0]&&x.ts<w[1])r+=x.n});return{p:s.p,n:Math.max(1,+s.n||1),r,done:r>=(+s.n||1),c:KHE_C[i%KHE_C.length]}})}
try{hookFn('renderTodayEv',()=>renderTodayEv,f=>{renderTodayEv=f},'post',function(){try{const box=$('#todayEv');if(!box||box.querySelector('[data-khs]'))return;const st=kheSesState();if(!st.length)return;
  box.insertAdjacentHTML('beforeend',st.map((s,i)=>`<span class="evchip khechip${s.done?' ok':''}" data-khs="${i}" style="--c:${s.c}"><i></i>${s.done?uicSvg('checkCirc',''):''}<span>${esc(t('khe.sesChip',t('khe.per.'+s.p),Math.min(s.r,s.n),s.n))}</span></span>`).join(''));
  box.querySelectorAll('[data-khs]').forEach(b=>b.onclick=()=>{showView('quran');qShow(qNextPage(S.quran.page))})}catch(e){console.error(e)}})}catch(e){}

/* ---------- 68 fixed surah wirds ---------- */
function kheFsw(){return Array.isArray(S.quran.fsw)?S.quran.fsw:(S.quran.fsw=[])}
function kheFswToday(k){k=k||todayKey();const wd=keyToDate(k).getDay();return kheFsw().filter(x=>!x.d||!x.d.length||x.d.includes(wd))}
function kheFswName(x){return t('khe.fswName',qrpSName(x.s-1),x.n>1?t('khe.times',x.n):'')}
{const _qc=qChecklist;qChecklist=function(){let h=_qc.apply(this,arguments);try{const L_=kheFswToday();if(L_.length){const q=qDay(todayKey()),D=q.fsw||{};
  h+=L_.map(x=>`<div class="qchk khefsw ${(D[x.id]||0)>=(x.n||1)?'done':''}" data-khf="${x.id}"><button class="qck" aria-label="${esc(kheFswName(x))}">${ICON_CHECK}</button><div class="lb"><b>${esc(kheFswName(x))}</b><small>${esc(x.n>1?t('khe.fswN',D[x.id]||0,x.n):x.nt||t('khe.fswSub'))}</small></div><button class="btn sm ghost" data-khfo="${x.s}" aria-label="${esc(t('khe.open'))}" title="${esc(t('khe.open'))}">${uicSvg('book','')}</button></div>`).join('')}}catch(e){}return h}}
document.addEventListener('click',e=>{const o=e.target.closest('[data-khfo]');if(o){e.stopPropagation();e.preventDefault();showView('quran');qShow(QS[+o.dataset.khfo-1][2]);return}
  const b=e.target.closest('.khefsw .qck');if(!b)return;e.stopPropagation();e.preventDefault();const id=b.closest('[data-khf]').dataset.khf,x=kheFsw().find(z=>z.id===id);if(!x)return;
  const q=qDay(todayKey()),D=q.fsw||(q.fsw={}),n=x.n||1,c=D[id]||0;D[id]=c>=n?0:c+1;if(!D[id])delete D[id];if((D[id]||0)>=n)chimeSoft(1175);save();try{renderQAll()}catch(er){}try{renderToday()}catch(er){}},true);
function kheFswOpen(){const L_=kheFsw(),dn=L().days;
  openInfo(t('khe.fswT'),`<p class="muted">${esc(t('khe.fswHelp'))}</p><div class="khefl">${L_.map(x=>`<div class="khefr"><b>${esc(kheFswName(x))}</b><small class="muted">${esc(x.d&&x.d.length&&x.d.length<7?x.d.map(i=>dn[i]).join('، '):t('khe.daily'))}</small><button class="btn sm ghost dng" data-fd="${x.id}" aria-label="${esc(t('khe.del'))}" title="${esc(t('khe.del'))}">${uicSvg('trash','')}</button></div>`).join('')||`<p class="muted">${esc(t('khe.fswNone'))}</p>`}</div>
    <h4 class="kheh4">${esc(t('khe.fswAdd'))}</h4><div class="khecfg"><label>${esc(t('qrp.surah'))}<select class="in" id="kheFs">${QS.map((s,i)=>`<option value="${i+1}"${i===66?' selected':''}>${i+1}. ${esc(qrpSName(i))}</option>`).join('')}</select></label><label>${esc(t('khe.fswTimes'))}<input class="in num" type="number" min="1" max="100" id="kheFn" value="1"></label></div>
    <div class="row hpld">${dn.map((d,i)=>`<label class="chk"><input type="checkbox" data-fdy="${i}" checked><span>${esc(d)}</span></label>`).join('')}</div>
    <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm ghost" data-fq="all">${esc(t('khe.daily'))}</button><button class="btn sm ghost" data-fq="5">${esc(t('khe.fri'))}</button><button class="btn sm ghost" data-fq="14">${esc(t('khe.monThu'))}</button></div>
    <div class="row" style="justify-content:flex-end"><button class="btn pri" id="kheFa">${esc(t('khe.add'))}</button></div>`);
  $$('#infoBox [data-fd]').forEach(b=>b.onclick=()=>{S.quran.fsw=kheFsw().filter(z=>z.id!==b.dataset.fd);save();kheFswOpen();try{renderQAll()}catch(e){}});
  $$('#infoBox [data-fq]').forEach(b=>b.onclick=()=>{const q=b.dataset.fq,on=q==='all'?[0,1,2,3,4,5,6]:q==='5'?[5]:[1,4];$$('#infoBox [data-fdy]').forEach(c=>c.checked=on.includes(+c.dataset.fdy))});
  $('#kheFa').onclick=()=>{const d=$$('#infoBox [data-fdy]').filter(c=>c.checked).map(c=>+c.dataset.fdy);if(!d.length){toast(t('khe.pickDay'));return}const s=+$('#kheFs').value,n=Math.max(1,Math.min(100,+$('#kheFn').value||1));
    kheFsw().push({id:uid(),s,n,d:d.length===7?null:d});save();toast(t('khe.fswOk',qrpSName(s-1)));kheFswOpen();try{renderQAll()}catch(e){}}}

/* ---------- 67 the reminder learns your time ---------- */
function kheHabit(){const T=(S.quran.rdT||[]).filter(x=>kheDays(x.k,todayKey())<=28);if(T.length<5)return null;const by={};
  T.forEach(x=>{let pt;try{pt=prayerTimes(keyToDate(x.k))}catch(e){return}let best=null;KHE_PR.forEach(p=>{if(pt[p]&&pt[p]<=x.ts)best=p});if(!best)best='isha';const m=Math.round((x.ts-(pt[best]||x.ts))/6e4);if(m<0||m>360)return;(by[best]||(by[best]=[])).push(m)});
  let p=null;for(const k in by)if(!p||by[k].length>by[p].length)p=k;if(!p||by[p].length<3)return null;const a=by[p].sort((x,y)=>x-y),med=a[Math.floor(a.length/2)];return{p,after:Math.max(0,Math.round((med-10)/5)*5),med,n:T.length}}
function kheLearnApply(){const R=S.quran.rem&&S.quran.rem.read;if(!R||!R.learn||!R.on)return;const h=kheHabit();if(!h)return;if(R.prayer!==h.p||R.after!==h.after){R.prayer=h.p;R.after=h.after;save()}}
try{hookFn('checkQuran',()=>checkQuran,f=>{checkQuran=f},'pre',function(){try{kheLearnApply()}catch(e){}})}catch(e){}
try{hookFn('androidSchedule',()=>androidSchedule,f=>{androidSchedule=f},'pre',function(){try{kheLearnApply()}catch(e){}})}catch(e){}

/* ---------- 70 a goal for the Hijri year ---------- */
function kheHij(date){try{const d=new Date(date);d.setDate(d.getDate()+(S.settings.hijriAdj||0));d.setHours(12);const f=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d),g=x=>+((f.find(p=>p.type===x)||{}).value||'0').replace(/\D/g,'');return{y:g('year'),m:g('month'),d:g('day')}}catch(e){return null}}
function kheHygState(){const G=S.quran.hyg;if(!G)return null;const now=kheHij(new Date());if(!now||now.y!==G.y)return{G,stale:true,now};
  const kh=(S.quran.khatmas||[]).filter(k=>{const h=k.end&&kheHij(keyToDate(k.end));return h&&h.y===G.y}).length,A=S.quran.memAt||{},M=new Set(S.quran.memorized||[]);let pg=0;for(const p in A){const h=kheHij(keyToDate(A[p]));if(h&&h.y===G.y&&M.has(+p))pg++}
  const jz=Math.round(pg/20*10)/10,ml=13-now.m;return{G,now,kh,jz,ml,needKh:G.kh?Math.max(0,G.kh-kh)/ml:0,needJz:G.jz?Math.max(0,G.jz-jz)/ml:0,
    pgDay:G.kh?Math.ceil(Math.max(0,G.kh-kh-(qCovered(S.quran.page)/604))*604/Math.max(1,ml*29.5)):0}}
function kheHygLine(){const s=kheHygState();if(!s||s.stale)return'';const a=[];if(s.G.kh)a.push(t('khe.hygKh',s.kh,s.G.kh));if(s.G.jz)a.push(t('khe.hygJz',s.jz,s.G.jz));return a.length?t('khe.hygLine',s.G.y,a.join(' · ')):''}
function kheHygHTML(){const s=kheHygState(),G=S.quran.hyg||{},now=kheHij(new Date());let h=`<div class="khecfg"><label>${esc(t('khe.hygKhL'))}<input class="in num" type="number" min="0" max="60" id="kheGk" value="${G.kh||0}"></label><label>${esc(t('khe.hygJzL'))}<input class="in num" type="number" min="0" max="30" id="kheGj" value="${G.jz||0}"></label></div>`;
  if(s&&!s.stale){h+=`<div class="khehygs">${s.G.kh?`<div><b>${esc(t('khe.hygKh',s.kh,s.G.kh))}</b><i><b style="width:${Math.min(100,s.kh/s.G.kh*100).toFixed(0)}%"></b></i><small class="muted">${esc(s.kh>=s.G.kh?t('khe.hygDone'):t('khe.hygNeedKh',s.pgDay,s.ml))}</small></div>`:''}
    ${s.G.jz?`<div><b>${esc(t('khe.hygJz',s.jz,s.G.jz))}</b><i><b style="width:${Math.min(100,s.jz/s.G.jz*100).toFixed(0)}%"></b></i><small class="muted">${esc(s.jz>=s.G.jz?t('khe.hygDone'):t('khe.hygNeedJz',Math.round(s.needJz*20),s.ml))}</small></div>`:''}</div>`}
  return h+`<p class="muted">${esc(t('khe.hygSub',now?now.y:''))}</p>`}

/* ---------- 64 + 43 + 66 in the khatma plan window ---------- */
{const _kp=qc1KhPlan;qc1KhPlan=function(){const P=_kp.apply(this,arguments);try{const R=S.quran.kRe;if(R&&R.k&&R.k>P.st){const i0=P.rows.findIndex(r=>r.k>=R.k);if(i0>0){const n=P.rows.length-i0;let prev=R.cov;for(let i=i0;i<P.rows.length;i++){const j=i-i0+1,pc=Math.round(R.cov+(604-R.cov)*j/n);P.rows[i].from=prev+1;P.rows[i].to=pc;prev=pc}}}}catch(e){}return P}}
function kheSvg(pl,ac,max,lb){const W=320,H=120,n=Math.max(pl.length,2),px=i=>10+i*(W-20)/(n-1),py=v=>H-14-v/Math.max(1,max)*(H-26),line=a=>a.map((v,i)=>v==null?null:px(i).toFixed(1)+','+py(v).toFixed(1)).filter(Boolean).join(' ');
  return`<svg class="khech" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(lb)}"><line x1="10" x2="${W-10}" y1="${H-14}" y2="${H-14}" class="khegx"/><polyline points="${line(pl)}" class="khepl"/><polyline points="${line(ac)}" class="kheac"/></svg>
    <div class="khelg"><span><i class="khepl"></i>${esc(t('khe.plan'))}</span><span><i class="kheac"></i>${esc(t('khe.real'))}</span></div>`}
try{hookFn('qc1KhOpen',()=>qc1KhOpen,f=>{qc1KhOpen=f},'post',function(){try{const box=$('#infoBox');if(!box||box.querySelector('.khekh'))return;const Q=S.quran,tk=todayKey(),P=qc1KhPlan(),cov=qCovered(Q.page),d=document.createElement('div');d.className='khekh';let h='';
  /* 66 */
  const rows=P.rows,lim=rows.length>120?Math.ceil(rows.length/120):1,pl=[],ac=[];let base=0;const st=rows[0]&&rows[0].k;
  rows.forEach((r,i)=>{if(i%lim&&i!==rows.length-1)return;pl.push(r.to);ac.push(r.past?Math.min(604,r.cum):null)});
  if(rows.length>1)h+=`<div class="khecw"><b>${esc(t('khe.chT'))}</b>${kheSvg(pl,ac,604,t('khe.chT'))}</div>`;
  /* 64 */
  const td=rows.find(r=>r.today),diff=td?cov-td.to:0,end=rows.length?rows[rows.length-1].k:tk,dl=end>=tk?kheDays(tk,end)+1:0;
  if(td&&diff<0&&dl>1){const nw=Math.ceil((604-cov)/dl);h+=`<div class="khebx">${uicSvg('repeat','')}<div><b>${esc(t('khe.reT',-diff))}</b><p class="muted">${esc(t('khe.reSub',nw,gStr(keyToDate(end))))}</p><button class="btn sm pri" data-kh="re">${esc(t('khe.reDo',nw))}</button></div></div>`}
  /* 43 for the khatma */
  if(Q.kStart&&kheDays(Q.kStart,tk)>=14&&!(Q.kAd&&kheDays(Q.kAd,tk)<14)){let n=0;for(let i=1;i<=14;i++)n+=qygN(dKey(addDays(keyToDate(tk),-i)));const w=+Q.wird||5,rate=n/14;
    if(rate<w*.75&&rate>0){const nw=Math.max(1,Math.round(rate)),fin=dKey(addDays(keyToDate(tk),Math.ceil((604-cov)/nw)));h+=`<div class="khebx">${uicSvg('trend','')}<div><b>${esc(t('khe.adT'))}</b><p class="muted">${esc(t('khe.adLow',n,nw,gStr(keyToDate(fin))))}</p><button class="btn sm" data-kh="ad" data-n="${nw}">${esc(t('khe.adDo',nw))}</button> <button class="btn sm ghost" data-kh="adx">${esc(t('khe.adNo'))}</button></div></div>`}
    else if(rate>w*1.25){const nw=Math.round(rate),fin=dKey(addDays(keyToDate(tk),Math.ceil((604-cov)/nw)));h+=`<div class="khebx">${uicSvg('trend','')}<div><b>${esc(t('khe.adT'))}</b><p class="muted">${esc(t('khe.adHigh',n,nw,gStr(keyToDate(fin))))}</p><button class="btn sm" data-kh="ad" data-n="${nw}">${esc(t('khe.adDo',nw))}</button> <button class="btn sm ghost" data-kh="adx">${esc(t('khe.adNo'))}</button></div></div>`}}
  h+=`<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm ghost" data-kh="sh">${uicSvg('share','')} ${esc(t('khe.shKh'))}</button><button class="btn sm ghost" data-kh="tools">${uicSvg('gear','')} ${esc(t('khe.btn'))}</button></div>`;
  d.innerHTML=h;const s1=box.querySelector('.qc1s');if(s1&&s1.nextSibling)s1.parentNode.insertBefore(d,box.querySelector('.qc1kl'));else box.prepend(d);
  d.querySelectorAll('[data-kh]').forEach(b=>b.onclick=()=>{const k=b.dataset.kh;
    if(k==='re'){const nw=Math.ceil((604-cov)/dl);Q.kRe={k:tk,cov};Q.wird=nw;save();try{renderQAll()}catch(e){}toast(t('khe.reOk',nw));qc1KhOpen()}
    else if(k==='ad'){Q.wird=+b.dataset.n;Q.kAd=tk;if(Q.target)delete Q.target;save();try{renderQAll()}catch(e){}qc1KhOpen()}else if(k==='adx'){Q.kAd=tk;save();b.closest('.khebx').remove()}
    else if(k==='sh')kheShare('kh');else if(k==='tools')kheOpen()})}catch(e){console.error(e)}})}catch(e){}
/* 66 for the hifz plan */
try{hookFn('hplOpen',()=>hplOpen,f=>{hplOpen=f},'post',function(){try{const w=$('#infoBox .hplw'),H=S.quran.hplan;if(!w||!H||H.from==null||w.querySelector('.khecw'))return;const tk=todayKey(),st=dKey(new Date(H.at||Date.now()));const n=kheDays(st,tk)+1;if(n<2)return;
  const D=H.days||[0,1,2,3,4,5,6],tot=(Math.abs(H.to-H.from)+1)*HPL_LINES,pl=[],ac=[];let p=0,a=0;const lim=n>120?Math.ceil(n/120):1;
  for(let i=0;i<n;i++){const d=addDays(keyToDate(st),i),k=dKey(d);if(D.includes(d.getDay()))p+=H.lines;a+=+((H.log||{})[k]||0);if(i%lim===0||i===n-1){pl.push(Math.min(tot,p));ac.push(Math.min(tot,a))}}
  const d=document.createElement('div');d.className='hplt khecw';d.innerHTML=`<b>${esc(t('khe.chH'))}</b>${kheSvg(pl,ac,Math.max(...pl,...ac,1),t('khe.chH'))}<div class="row" style="gap:6px"><button class="btn sm ghost" data-kh="shh">${uicSvg('share','')} ${esc(t('khe.shH'))}</button></div>`;
  const a1=w.querySelector('.hpla');if(a1)a1.before(d);else w.append(d);d.querySelector('[data-kh=shh]').onclick=()=>kheShare('hf')}catch(e){console.error(e)}})}catch(e){}

/* ---------- 74 a new khatma with the same plan ---------- */
function kheDoneOpen(){const Q=S.quran,K=(Q.khatmas||[])[Q.khatmas.length-1];if(!K)return;const days=K.start?kheDays(K.start,K.end)+1:null,per=days?Math.round(604/days*10)/10:null,span=Q.target&&K.start?kheDays(K.start,Q.target):null;
  openInfo(t('khe.doneT'),`<div class="khedone"><div class="khedn">${Q.khatmas.length}</div><p><b>${esc(t('khe.doneN',Q.khatmas.length))}</b></p>${days?`<p class="muted">${esc(t('khe.doneD',days,per))}</p>`:''}<p class="muted">${esc(t('khe.doneDua'))}</p>
    <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn pri" id="kheNw">${esc(span?t('khe.newSameT',span+1):t('khe.newSameW',+Q.wird||5))}</button><button class="btn ghost" id="kheNl">${esc(t('khe.later'))}</button></div></div>`);
  $('#kheNw').onclick=()=>{const tk=todayKey();Q.page=0;Q.kStart=tk;Q.view=qStart()%2?qStart():qStart()-1;delete Q.kRe;if(span)Q.target=dKey(addDays(keyToDate(tk),span));save();kheClose();try{renderQAll()}catch(e){}toast(t('khe.newOk'))};$('#kheNl').onclick=kheClose}

/* ---------- 73 a summary when you leave the mushaf ---------- */
function kheVisStart(){const q=qDay(todayKey());KHE.vis={ts:Date.now(),r:+q.read||0,k:todayKey()}}
function kheVisEnd(){const V=KHE.vis;KHE.vis=null;if(!V||V.k!==todayKey())return;const q=qDay(todayKey()),n=(+q.read||0)-V.r,m=Math.max(1,Math.round((Date.now()-V.ts)/6e4));if(n<1)return;
  const left=S.quran.wirdU==='min'?0:Math.max(0,(+S.quran.wird||5)-(+q.read||0));setTimeout(()=>toast(left?t('khe.sumL',n,m,left):t('khe.sumD',n,m)),250)}
try{hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){try{const cur=curView();if(cur==='quran'&&v!=='quran')kheVisEnd();if(v==='quran'&&cur!=='quran')kheVisStart()}catch(e){}})}catch(e){}
try{if(curView()==='quran')kheVisStart()}catch(e){}

/* ---------- 75 share a plan as a thabat:// link ---------- */
function kheB64(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function kheUnB64(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return JSON.parse(decodeURIComponent(escape(atob(s))))}
function kheShare(kind){const Q=S.quran;let o;if(kind==='kh'){o={v:1,t:'kh',w:+Q.wird||5,s:qStart()};if(Q.target&&Q.kStart)o.d=kheDays(Q.kStart,Q.target)+1;if(kheSes().length)o.ses=kheSes();if(kheFsw().length)o.fsw=kheFsw().map(x=>({s:x.s,n:x.n,d:x.d}))}
  else{const H=Q.hplan;if(!H||H.from==null)return;o={v:1,t:'hf',from:H.from,dir:H.dir,to:H.to,lines:H.lines,days:H.days};if(H.ro)o.ro=1}
  const u='thabat://plan/'+kheB64(o),tx=t(kind==='kh'?'khe.shTxtK':'khe.shTxtH')+'\n'+u;
  if(ANDROID){try{window.ThabatAndroid.share(t('khe.shTitle'),tx);return}catch(e){}}if(navigator.share&&!PC_LIKE()){navigator.share({text:tx}).catch(()=>qCopyText(u).then(ok=>toast(ok?t('khe.copied'):u)));return}qCopyText(u).then(ok=>toast(ok?t('khe.copied'):u))}
function PC_LIKE(){return!MOB.matches}
function kheImport(code){let o;try{o=kheUnB64(String(code).replace(/^thabat:\/\/plan\//,'').trim())}catch(e){toast(t('khe.impBad'));return}if(!o||(o.t!=='kh'&&o.t!=='hf')){toast(t('khe.impBad'));return}
  const desc=o.t==='kh'?(o.d?t('khe.impKhD',o.d,Math.ceil(604/o.d)):t('khe.impKhW',o.w))+(o.ses?' · '+t('khe.impSes',o.ses.length):'')+(o.fsw?' · '+t('khe.impFsw',o.fsw.length):''):t('khe.impHf',o.from,o.to,o.lines);
  if(curView()!=='quran')showView('quran');
  setTimeout(()=>{openInfo(t('khe.impT'),`<p>${esc(desc)}</p><p class="muted">${esc(t(o.t==='kh'?'khe.impKhSub':'khe.impHfSub'))}</p><div class="row" style="justify-content:flex-end;gap:8px"><button class="btn ghost" id="kheIn">${esc(t('khe.later'))}</button><button class="btn pri" id="kheIy">${esc(t('khe.impDo'))}</button></div>`);
    $('#kheIn').onclick=kheClose;$('#kheIy').onclick=()=>{const Q=S.quran,tk=todayKey();
      if(o.t==='kh'){Q.wird=Math.max(1,Math.min(604,+o.w||5));if(o.d){Q.kStart=Q.kStart||tk;Q.target=dKey(addDays(keyToDate(tk),Math.max(1,+o.d)-1));Q.kRe={k:tk,cov:qCovered(Q.page)};Q.wird=Math.ceil((604-qCovered(Q.page))/Math.max(1,+o.d))}
        if(Array.isArray(o.ses))Q.wSes=o.ses.filter(s=>KHE_PR.includes(s.p)).map(s=>({p:s.p,n:Math.max(1,+s.n||1)}));if(Array.isArray(o.fsw))o.fsw.forEach(x=>{if(x.s>=1&&x.s<=114&&!kheFsw().some(z=>z.s===x.s))kheFsw().push({id:uid(),s:x.s,n:Math.max(1,+x.n||1),d:Array.isArray(x.d)?x.d:null})})}
      else{const f=Math.max(1,Math.min(604,+o.from||1)),to=Math.max(1,Math.min(604,+o.to||604)),dir=o.dir===-1?-1:1;Q.hplan={from:f,dir,to,lines:Math.max(1,+o.lines||7),days:Array.isArray(o.days)&&o.days.length?o.days:[0,1,2,3,4,5,6],pos:{p:f,l:0},log:{},at:Date.now()};if(o.ro)Q.hplan.ro=1}
      save();kheClose();try{renderQAll()}catch(e){}toast(t('khe.impOk'));if(o.t==='hf')setTimeout(hplOpen,300);else setTimeout(qc1KhOpen,300)}},150)}
if(typeof thLink==='function'){const _tl=thLink;thLink=function(u){try{const m=String(u).match(/^thabat:\/\/plan\/([A-Za-z0-9_-]+)/i);if(m){kheImport(m[1]);return}}catch(e){}return _tl.apply(this,arguments)}}

/* ---------- the wird tools window ---------- */
function kheOpen(){const Q=S.quran,R=Q.rem&&Q.rem.read,hb=kheHabit(),ses=kheSes(),dn=L().days;
  const tg=(id,on,lb,ic)=>`<button class="qaopt${on?' on':''}" data-kt="${id}" aria-pressed="${on}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><i></i></button>`;
  openInfo(t('khe.t'),`<div class="hzdw khew">
    <section><h4>${uicSvg('book','')} ${esc(t('khe.wird'))}</h4><div class="qaopts">${tg('st',Q.wStop!==false,'khe.stop','flag')}${R?tg('lr',!!R.learn,'khe.learn','bell'):''}${tg('tr',!Q.trvOff,'khe.trv','route')}</div>
      <p class="muted">${esc(R&&R.learn?(hb?t('khe.learnIs',t('khe.per.'+hb.p),hb.med):t('khe.learnWait')):t('khe.learnSub'))}</p><p class="muted">${esc(t('khe.trvSub',Math.round((+Q.trvF||.5)*100)))}</p></section>
    <section><h4>${uicSvg('clock','')} ${esc(t('khe.sesT'))}</h4><p class="muted">${esc(t('khe.sesSub'))}</p><div class="khesl">${ses.map((s,i)=>`<div class="khesr"><i style="background:${KHE_C[i%KHE_C.length]}"></i><select class="in" data-sp="${i}">${KHE_PR.map(p=>`<option value="${p}"${s.p===p?' selected':''}>${esc(t('khe.per.'+p))}</option>`).join('')}</select><input class="in num" type="number" min="1" max="100" value="${s.n}" data-sn="${i}" aria-label="${esc(t('khe.pages'))}"><span class="muted">${esc(t('khe.pagesU'))}</span><button class="btn sm ghost dng" data-sx="${i}" aria-label="${esc(t('khe.del'))}" title="${esc(t('khe.del'))}">${uicSvg('trash','')}</button></div>`).join('')}</div>
      <div class="row" style="gap:6px;justify-content:space-between;flex-wrap:wrap"><small class="muted">${esc(ses.length?t('khe.sesSum',ses.reduce((a,s)=>a+(+s.n||0),0),+Q.wird||5):'')}</small><button class="btn sm" data-k="sa">${esc(t('khe.sesAdd'))}</button></div></section>
    <section class="hzdgrid"><button class="hzdtile" data-k="fsw">${uicSvg('star','')}<b>${esc(t('khe.fswT'))}</b><small>${esc(kheFsw().length?t('khe.fswCnt',kheFsw().length):t('khe.fswTile'))}</small></button>
      <button class="hzdtile" data-k="plan">${uicSvg('calendar','')}<b>${esc(t('qc1.khT'))}</b><small>${esc(t('khe.planTile'))}</small></button>
      <button class="hzdtile" data-k="shk">${uicSvg('share','')}<b>${esc(t('khe.shKh'))}</b><small>${esc(t('khe.shTile'))}</small></button>
      <button class="hzdtile" data-k="imp">${uicSvg('download','')}<b>${esc(t('khe.impT'))}</b><small>${esc(t('khe.impTile'))}</small></button></section>
    <section><h4>${uicSvg('target','')} ${esc(t('khe.hygT'))}</h4>${kheHygHTML()}</section></div>`);
  const b=$('#infoBox');
  b.querySelectorAll('[data-kt]').forEach(x=>x.onclick=()=>{const k=x.dataset.kt;if(k==='st')Q.wStop=Q.wStop===false;else if(k==='lr'){R.learn=!R.learn;if(R.learn&&!R.on)R.on=true;kheLearnApply()}else if(k==='tr'){Q.trvOff=!Q.trvOff;kheTrvSync()}save();try{renderQAll()}catch(e){}kheOpen()});
  const sesSave=()=>{save();try{renderQAll()}catch(e){}try{renderTodayEv()}catch(e){}};
  b.querySelectorAll('[data-sp]').forEach(s=>s.onchange=()=>{ses[+s.dataset.sp].p=s.value;Q.wSes=ses;sesSave()});
  b.querySelectorAll('[data-sn]').forEach(s=>s.onchange=()=>{ses[+s.dataset.sn].n=Math.max(1,Math.min(100,+s.value||1));Q.wSes=ses;sesSave();kheOpen()});
  b.querySelectorAll('[data-sx]').forEach(s=>s.onclick=()=>{ses.splice(+s.dataset.sx,1);Q.wSes=ses;sesSave();kheOpen()});
  b.querySelector('[data-k=sa]').onclick=()=>{const used=new Set(ses.map(s=>s.p)),p=KHE_PR.find(x=>!used.has(x))||'fajr',left=Math.max(1,(+Q.wird||5)-ses.reduce((a,s)=>a+(+s.n||0),0));ses.push({p,n:left});Q.wSes=ses;sesSave();kheOpen()};
  b.querySelector('[data-k=fsw]').onclick=kheFswOpen;b.querySelector('[data-k=plan]').onclick=qc1KhOpen;b.querySelector('[data-k=shk]').onclick=()=>kheShare('kh');
  b.querySelector('[data-k=imp]').onclick=()=>{openInfo(t('khe.impT'),`<p class="muted">${esc(t('khe.impPaste'))}</p><input class="in" id="kheIp" dir="ltr" placeholder="thabat://plan/…" style="width:100%"><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn pri" id="kheIg">${esc(t('khe.impGo'))}</button></div>`);$('#kheIg').onclick=()=>{const v=$('#kheIp').value.trim();if(v)kheImport(v)}};
  ['kheGk','kheGj'].forEach(id=>{const el=$('#'+id);if(el)el.onchange=()=>{const now=kheHij(new Date()),kh=Math.max(0,+$('#kheGk').value||0),jz=Math.max(0,+$('#kheGj').value||0);if(!kh&&!jz)delete Q.hyg;else Q.hyg={y:now?now.y:0,kh,jz};save();try{renderQAll()}catch(e){}kheOpen()}})}
