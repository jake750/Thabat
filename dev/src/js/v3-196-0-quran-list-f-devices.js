/* ============ 3.196.0 Quran list F: devices and links (76–85, 87; 86 waits for his choice of source) ============ */
/* 76 keys for the mushaf tools on the PC (+ arrows in the hifz map), 77 hifz notification with buttons (Android shell 47, bridge 15),
   78 «open in Thabat» for selected text on Android, 79 Do Not Disturb while the mushaf is full screen, 80 today's wird and hifz in the
   Windows tray and the Linux top bar with «+1 page», 81 Quran and your day in the Summary, 82 review picker with chips and drag ranges,
   83 drag a page to another day in the review schedule, 84 bookmark ribbons, 85 copy formats, 87 a surah study plan. Prefix fdv. */
const FDV={hn:'',tq:'',tqAt:0,tqOff:0,dnd:false,drag:null};
const fdvVp=()=>{try{return qVisPages()[0]||S.quran.pv||S.quran.view||1}catch(e){return S.quran.view||1}};
const fdvAndV=()=>{try{return ANDROID?andV():0}catch(e){return 0}};

/* ---- 76 keys ---- */
const FDV_KEYS=[['KeyF','F','fdv.kFs',()=>qFs(!document.documentElement.classList.contains('qfs'))],['KeyH','H','fdv.kHide',()=>qHideSet(!S.quran.hide)],
  ['KeyR','R','fdv.kRep',()=>qrpSet(!qrpOn())],['KeyL','L','fdv.kLock',()=>hzdLockSet(!HZD.lock)],['KeyG','G','fdv.kGs',()=>{if(HZD.gs)hzdGsEnd(false);else hzdGsStart(fdvVp())}],
  ['KeyM','M','fdv.kMem',()=>{const p=fdvVp(),on=!S.quran.memorized.includes(p);qToggleMem(p);toast(t(on?'fdv.memOn':'fdv.memOff',p))}],
  ['KeyK','K','fdv.kKh',()=>qc1KhOpen()],['KeyS','S','fdv.kSrch',()=>qSearchOpen()],['KeyE','E','fdv.kTfs',()=>qTfsForPage(fdvVp())],
  ['KeyW','W','fdv.kFl',()=>hzdFl(!HZD.fl)],['KeyV','V','fdv.kFd',()=>hzdFd(!HZD.fd)],['KeyP','P','fdv.kHub',()=>hzdOpen()],['KeyX','X','fdv.kWird',()=>kheOpen()]];
function fdvKeyFree(l){try{return!KEYS.some(([k])=>String(k).toUpperCase()===l)}catch(e){return true}}
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.repeat)return;if(typeof curView!=='function'||curView()!=='quran')return;
  const tg=e.target;if(tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)||tg.isContentEditable))return;if($('.modal.on')||$('#cmdk.on')||(typeof LOCKED!=='undefined'&&LOCKED))return;
  const k=FDV_KEYS.find(x=>x[0]===e.code);if(!k||!fdvKeyFree(k[1]))return;e.preventDefault();try{k[3]()}catch(er){console.error(er)}});
/* hints: the letter in each tool button's title, and a small badge on hover (CSS, from data-fdvk) */
const FDV_BTN={qFsBtn:'F',qHideBtn:'H',qrpBtn:'R',qSearchBtn:'S',qTfsBtn:'E',hzdBtn:'P',hzdLockB:'L'};
function fdvHints(){if(ANDROID)return;for(const id in FDV_BTN){const b=document.getElementById(id),l=FDV_BTN[id];if(!b||!fdvKeyFree(l))continue;if(b.dataset.fdvk===l)continue;
  b.dataset.fdvk=l;b.setAttribute('aria-keyshortcuts',l);const ti=(b.getAttribute('title')||b.getAttribute('aria-label')||b.textContent||'').replace(/\s*\([A-Z]\)$/,'').trim();if(ti)b.title=ti+' ('+l+')'}}
try{hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{fdvHints()}catch(e){}})}catch(e){}
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{fdvHints()}catch(e){}})}catch(e){}
/* the key list (?) gets a mushaf section */
try{hookFn('openKeys',()=>openKeys,f=>{openKeys=f},'post',function(){try{const L_=$('#ckReset')||$('#infoBox .kslist');if(!L_||ANDROID||$('#infoBox .fdvks'))return;
  L_.insertAdjacentHTML('afterend',`<h4 class="fdvkh">${uicSvg('book','')} ${esc(t('fdv.kT'))}</h4><div class="kslist fdvks">${FDV_KEYS.filter(k=>fdvKeyFree(k[1])).map(k=>`<div><kbd>${k[1]}</kbd><span>${esc(t(k[2]))}</span></div>`).join('')}
    <div><kbd>← →</kbd><span>${esc(t('fdv.kPage'))}</span></div><div><kbd>Space</kbd><span>${esc(t('fdv.kSpace'))}</span></div><div><kbd>Alt+← →</kbd><span>${esc(t('fdv.kBack'))}</span></div><div><kbd>↑↓←→</kbd><span>${esc(t('fdv.kMap'))}</span></div></div>`)}catch(e){console.error(e)}})}catch(e){}
/* arrows in the hifz map: the nearest cell in that direction (works for any layout), Enter opens the page */
function fdvMapKeys(){const hm=$('#hmap');if(!hm||hm.dataset.fdvk)return;hm.dataset.fdvk='1';hm.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight Enter');
  hm.addEventListener('keydown',e=>{const c=e.target.closest&&e.target.closest('.hc[data-p]');if(!c)return;
    if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();qShow(+c.dataset.p);return}
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!dir)return;e.preventDefault();e.stopPropagation();
    const r0=c.getBoundingClientRect(),x0=r0.left+r0.width/2,y0=r0.top+r0.height/2;let best=null,bd=1e9;
    hm.querySelectorAll('.hc[data-p]').forEach(el=>{if(el===c)return;const r=el.getBoundingClientRect(),dx=r.left+r.width/2-x0,dy=r.top+r.height/2-y0,pr=dx*dir[0]+dy*dir[1];if(pr<=1)return;
      const se=Math.abs(dir[0]?dy:dx),d=pr+se*3;if(d<bd){bd=d;best=el}});
    if(best){c.tabIndex=-1;best.tabIndex=0;best.focus({preventScroll:false})}});
  hm.addEventListener('focusin',e=>{const c=e.target.closest&&e.target.closest('.hc[data-p]');if(c)c.setAttribute('aria-label',t('q.pageS')+c.dataset.p)})}
function fdvMapTab(){const hm=$('#hmap');if(!hm)return;fdvMapKeys();const cur=String(S.quran.view||S.quran.page||1);let any=false;
  hm.querySelectorAll('.hc[data-p]').forEach(el=>{const on=el.dataset.p===cur;el.tabIndex=on?0:-1;if(on)any=true});if(!any){const f=hm.querySelector('.hc[data-p]');if(f)f.tabIndex=0}}
try{hookFn('renderQMap',()=>renderQMap,f=>{renderQMap=f},'post',function(){try{fdvMapTab()}catch(e){}})}catch(e){}

/* ---- today's wird and hifz portion as short lines (tray, top bar, notification) ---- */
function fdvHifzToday(){const H=S.quran.hplan;if(!H||H.from==null)return null;if((H.log||{})[todayKey()])return null;let parts=[];try{parts=hplToday()}catch(e){}if(!parts.length)return null;
  return{p:parts[0].p,parts,txt:parts.map(x=>t('fdv.hPart',x.p,x.a,x.b)).join(' · ')}}
function fdvLines(){const Q=S.quran,q=qDay(todayKey()),w=Math.max(1,+Q.wird||5),r=Math.max(+q.read||0,(q.pgs||[]).length),hz=fdvHifzToday();
  return{d:todayKey(),w:qWirdDone(q)?t('fdv.trWDone',r,w):t('fdv.trW',r,w),h:hz?t('fdv.trH',hz.txt):'',p:qCovered(Q.page)<604?t('fdv.trPlus'):'',ok:t('fdv.trOk'),later:t('fdv.trLater')}}
const fdvB64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/* 80 Windows: the helper shows the lines in the tray menu; «+1» comes back through the auto queue */
async function fdvTrayPush(force){if(ANDROID||MAC||S._demo||S._slim)return;if(FDV.tqOff&&Date.now()-FDV.tqOff<30*6e4)return;const js=JSON.stringify(fdvLines());
  if(!force&&js===FDV.tq&&Date.now()-FDV.tqAt<5*6e4)return;try{const r=await fetch(HELPER+'/tray/quran?d='+fdvB64(js),{cache:'no-store'});if(r.ok){FDV.tq=js;FDV.tqAt=Date.now();FDV.tqOff=0}else if(r.status===404)FDV.tqOff=Date.now()}catch(e){FDV.tqOff=Date.now()}}
function fdvPlus(n){n=Math.max(0,Math.min(50,+n||0));if(!n)return;const Q=S.quran;if(qCovered(Q.page)>=604)return;qSetPage(Math.min(604,(Q.page||0)+n));save();try{renderQAll()}catch(e){}
  try{if(curView()==='today')renderToday()}catch(e){}const q=qDay(todayKey());toast(t('fdv.trAdded',Math.max(+q.read||0,(q.pgs||[]).length),Math.max(1,+Q.wird||5)));fdvTrayPush(true);fdvBarSoon()}
{const _aa=autoApply;autoApply=function(L_){const rest=[];let n=0;for(const x of (L_||[])){if(x&&x.t==='quran'){if(x.a==='wird')n++}else rest.push(x)}
  if(n)try{fdvPlus(n)}catch(e){console.error(e)}return rest.length?_aa.call(this,rest):undefined}}
setInterval(()=>fdvTrayPush(),6e4);setTimeout(()=>fdvTrayPush(true),9000);
/* Linux top bar: the same lines go into bar.json; «+1» taps come back through the helper's /bar/take */
{const _bp=barPush;barPush=async function(){if(!LINUX||!PYH||S._demo)return _bp.apply(this,arguments);
  try{const out=[];for(let d=0;d<2;d++){const pt=prayerTimes(addDays(new Date(),d));PRAYERS.forEach(k=>{if(k!=='sunrise'&&pt[k])out.push([t('pr.'+k),Math.round(pt[k]),fmtP(pt[k])])})}
    const js=JSON.stringify({v:1,lang:LANG,open:t('dsk.barOpen'),next:t('dsk.barNext'),p:out,q:fdvLines()});if(js===BAR_LAST)return;
    const r=await fetch(HELPER+'/bar?d='+fdvB64(js),{cache:'no-store'});if(r.ok)BAR_LAST=js}catch(e){}}}
let fdvBarTm=null;function fdvBarSoon(){if(!LINUX)return;clearTimeout(fdvBarTm);fdvBarTm=setTimeout(()=>{try{barPush()}catch(e){}},1500)}
async function fdvBarTake(){if(!LINUX||!PYH||S._demo)return;try{const r=await fetch(HELPER+'/bar/take',{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(j&&j.wird>0)fdvPlus(j.wird)}catch(e){}}
if(MAC)setInterval(fdvBarTake,15000);
{let tm=null;const soon=()=>{clearTimeout(tm);tm=setTimeout(()=>{fdvTrayPush();fdvBarSoon();fdvHnPush()},1500)};
  try{hookFn('renderToday',()=>renderToday,f=>{renderToday=f},'post',soon)}catch(e){}
  {const _sp=qSetPage;qSetPage=function(){const r=_sp.apply(this,arguments);soon();return r}}
  try{hookFn('hplDone',()=>hplDone,f=>{hplDone=f},'post',function(){FDV.hn='';fdvHnPush(true)})}catch(e){}}

/* ---- 77 Android: today's hifz portion as a notification (open the page, +1 repetition, memorised) ---- */
const fdvHnOk=()=>fdvAndV()>=15&&!!(window.ThabatAndroid&&window.ThabatAndroid.hifzNotif);
/* shown on its own once a day; after that only updated while it is alive (a tap came back) or when forced (done, switched) */
function fdvHnPush(force){if(!fdvHnOk())return;const Q=S.quran,tk=todayKey(),hz=Q.hzNtf===false?null:fdvHifzToday();
  if(!hz){if(FDV.hnLive||force){FDV.hnLive=false;FDV.hn='';try{window.ThabatAndroid.hifzNotif('{"on":false}')}catch(e){}}return}
  if(!force&&!FDV.hnLive){if(Q.hzNd===tk)return;Q.hzNd=tk;save()}
  const rep=(qrpDayO().p||{})[hz.p]||0,js=JSON.stringify({on:true,p:hz.p,rep,title:t('fdv.hnT'),sub:hz.txt,repLbl:t('fdv.hnRep'),openLbl:t('fdv.hnOpen'),repBtn:t('fdv.hnRepB'),memBtn:t('fdv.hnMem'),chName:t('fdv.hnCh')});
  if(js===FDV.hn&&!force)return;FDV.hn=js;FDV.hnLive=true;try{window.ThabatAndroid.hifzNotif(js)}catch(e){}}
function fdvHnTake(){if(!fdvHnOk()||!window.ThabatAndroid.takeHifz)return;let o=null;try{o=JSON.parse(window.ThabatAndroid.takeHifz()||'{}')}catch(e){}if(!o)return;
  const hz=fdvHifzToday();if(o.rep>0){const p=hz?hz.p:fdvVp(),T=qrpTot(),D=qrpDayO();T.p[p]=(T.p[p]||0)+o.rep;D.p[p]=(D.p[p]||0)+o.rep;save();toast(t('fdv.hnRepT',o.rep,p))}
  if(o.mem>0){if(hz&&hz.parts.some(x=>x.p===o.mem))hplDone();else{qSetMem([o.mem],true);toast(t('fdv.memOn',o.mem))}try{renderQAll()}catch(e){}}
  if(o.rep>0||o.mem>0){FDV.hnLive=true;fdvHnPush(true)}}
{const _r=window.thabatResume;window.thabatResume=function(...a){let r;try{r=_r&&_r.apply(this,a)}catch(e){}setTimeout(()=>{fdvHnTake();fdvHnPush()},400);return r}}
if(ANDROID)setTimeout(()=>{fdvHnTake();fdvHnPush()},2500);

/* ---- 78 Android «open in Thabat» from any app's text selection: find the ayah and open it ---- */
shrCheck=function(){if(!andShare())return;let s='';try{s=window.ThabatAndroid.takeShare()||''}catch(e){}if(!s)return;let o;try{o=JSON.parse(s)}catch(e){return}if(!o)return;
  if(o.qtext){fdvFind(String(o.qtext));return}
  const P=o.pdfs||[];if(P.length)an8PdfQueue(P,!!o.open);
  if(o.text||o.subject||(o.imgs||[]).length)shrOpen(o)};
async function fdvFindHits(raw){const ref=String(raw).match(/[\[(]\s*([^\]\):]+?)\s*[:：]\s*(\d{1,3})\s*[\])]/);
  if(ref){const nm=qNorm(ref[1])[0].replace(/^سوره\s+/,''),i=QS.findIndex(x=>qNorm(x[0])[0]===nm||String(x[1]).toLowerCase()===ref[1].trim().toLowerCase()),a=+ref[2];if(i>=0&&a>=1&&a<=QAC[i])return[{s:i+1,a}]}
  const txt=String(raw).replace(/\[[^\]]*\]|\([^)]*\)/g,' ');const[q1,q2]=qNorm(txt);if(q1.replace(/\s/g,'').length<4)return[];await qIndex();const L_=QIX.list;
  let hits=L_.filter(o=>o.n1.includes(q1)||o.n2.includes(q2));
  if(!hits.length){/* the text runs over several ayat: look for its first words in the whole text */
    if(!FDV.all){let pos=0;const st=[];const parts=L_.map(o=>{st.push(pos);pos+=o.n1.length+1;return o.n1});FDV.all={s:parts.join(' '),st}}
    const w=q1.split(' ').slice(0,8).join(' ');let i=FDV.all.s.indexOf(w);const seen=new Set();
    while(i>=0&&hits.length<12){let lo=0,hi=FDV.all.st.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(FDV.all.st[m]<=i)lo=m;else hi=m-1}if(!seen.has(lo)){seen.add(lo);hits.push(L_[lo])}i=FDV.all.s.indexOf(w,i+1)}}
  return hits.slice(0,12).map(o=>({s:o.s,a:o.a}))}
async function fdvFind(raw){let hits=[];try{hits=await fdvFindHits(raw)}catch(e){console.error(e)}
  if(!hits.length){toast(t('fdv.ptNone'));return}if(hits.length===1){qGoAyah(hits[0].s,hits[0].a);toast(t('fdv.ptGo',qSurahName(hits[0].s),hits[0].a));return}
  openInfo(t('fdv.ptT'),`<p class="muted">${esc(t('fdv.ptMany',hits.length))}</p><div class="fdvpt">${hits.map(h=>`<button class="btn" data-fs="${h.s}" data-fa="${h.a}"><b>${esc(qSurahName(h.s))}</b> ${h.a}</button>`).join('')}</div>`);
  $$('#infoBox [data-fs]').forEach(b=>b.onclick=()=>{closeInfo2();qGoAyah(+b.dataset.fs,+b.dataset.fa)})}

/* ---- 79 Android: Do Not Disturb while the mushaf is full screen (only when switched on; asks once) ---- */
const fdvDndOk=()=>fdvAndV()>=15&&!!(window.ThabatAndroid&&window.ThabatAndroid.dndQuran);
const fdvDndGranted=()=>{try{return!!window.ThabatAndroid.dndGranted()}catch(e){return false}};
function fdvDnd(on){if(!fdvDndOk())return;const Q=S.quran;
  if(on){if(Q.fsDnd==null){if(!Q.fsDndAsk){Q.fsDndAsk=1;save();setTimeout(()=>toastAct(t('fdv.dndAsk'),t('fdv.dndYes'),()=>{Q.fsDnd=true;save();fdvDnd(document.documentElement.classList.contains('qfs'))},9000),700)}return}
    if(!Q.fsDnd)return;if(!fdvDndGranted()){toast(t('dnd.need'));try{window.ThabatAndroid.dndOpen()}catch(e){}return}try{window.ThabatAndroid.dndQuran(true);FDV.dnd=true}catch(e){}}
  else if(FDV.dnd){FDV.dnd=false;try{window.ThabatAndroid.dndQuran(false)}catch(e){}}}
{const _f=qFs;qFs=function(on){const was=document.documentElement.classList.contains('qfs');const r=_f.apply(this,arguments);try{const now=document.documentElement.classList.contains('qfs');if(now!==was)fdvDnd(now)}catch(e){}return r}}

/* the hifz hub: Android switches, the key list on the PC, and the surah study plan tile */
try{hookFn('hzdOpen',()=>hzdOpen,f=>{hzdOpen=f},'post',function(){try{const b=$('#infoBox .hzdw');if(!b)return;const Q=S.quran,gr=b.querySelector('.hzdgrid');
  if(gr&&!gr.querySelector('[data-fdv=ssp]')){gr.insertAdjacentHTML('beforeend',`<button class="hzdtile" data-fdv="ssp">${uicSvg('book','')}<b>${esc(t('fdv.sspT'))}</b><small>${esc(Q.ssp?t('fdv.sspOn',qSurahName(Q.ssp.s)):t('fdv.sspTile'))}</small></button>`);gr.querySelector('[data-fdv=ssp]').onclick=()=>fdvSspOpen()}
  let h='';if(fdvHnOk())h+=`<button class="qaopt${Q.hzNtf!==false?' on':''}" data-fdvt="hn" aria-pressed="${Q.hzNtf!==false}">${uicSvg('bell','')}<span>${esc(t('fdv.hnSw'))}</span><i></i></button>`;
  if(fdvDndOk())h+=`<button class="qaopt${Q.fsDnd?' on':''}" data-fdvt="dnd" aria-pressed="${!!Q.fsDnd}">${uicSvg('bellOff','')}<span>${esc(t('fdv.dndSw'))}</span><i></i></button>`;
  if(h)b.insertAdjacentHTML('beforeend',`<section><h4>${uicSvg('phone','')} ${esc(t('fdv.phT'))}</h4><div class="qaopts">${h}</div></section>`);
  if(!ANDROID)b.insertAdjacentHTML('beforeend',`<section class="fdvksec"><button class="btn sm ghost" data-fdv="keys">${uicSvg('keyboard','')} ${esc(t('fdv.kT'))}</button></section>`);
  b.querySelectorAll('[data-fdvt]').forEach(x=>x.onclick=()=>{if(x.dataset.fdvt==='hn'){Q.hzNtf=Q.hzNtf===false?undefined:false;if(Q.hzNtf===undefined)delete Q.hzNtf;save();FDV.hn='';fdvHnPush(true)}
    else{Q.fsDnd=!Q.fsDnd;save();if(Q.fsDnd&&!fdvDndGranted()){toast(t('dnd.need'));try{window.ThabatAndroid.dndOpen()}catch(e){}}}hzdOpen()});
  const kb=b.querySelector('[data-fdv=keys]');if(kb)kb.onclick=()=>openKeys()}catch(e){console.error(e)}})}catch(e){}

/* ---- 81 Summary: the Quran and your day (days with a complete wird vs other days, last 8 weeks) ---- */
function fdvRelStats(){const tk=todayKey(),A={n:0,ms:0,pr:0},B={n:0,ms:0,pr:0},PR=PRAYERS.filter(k=>k!=='sunrise');
  for(let i=1;i<=56;i++){const k=dKey(addDays(keyToDate(tk),-i)),d=S.days[k];if(!d)continue;let ms=0;try{ms=totals(k).tot}catch(e){}let ok=0;
    PR.forEach(p=>{try{const s=plStatus(k,p);if(s==='on'||s==='auto')ok++}catch(e){}});const q=d.quran,rd=q&&((+q.read||0)||(q.pgs||[]).length);if(!ms&&!ok&&!rd)continue;
    const G=q&&qWirdDone(q)?A:B;G.n++;G.ms+=ms;G.pr+=ok}
  return{A,B,np:PR.length}}
function fdvRelCard(){let c=$('#fdvRel');const host=$('#bWd')||$('#bQh')||$('#bLearn');if(!host){c&&c.remove();return}
  if(!c){host.insertAdjacentHTML('beforebegin','<div class="card fdvrel" id="fdvRel"></div>');c=$('#fdvRel')}
  const{A,B,np}=fdvRelStats(),av=(G,k)=>G.n?G[k]/G.n:0,enough=A.n>=3&&B.n>=3;
  const row=(lb,a,b,fmt,mx)=>{mx=Math.max(mx||0,a,b,1e-9);return`<div class="fdvrr"><span>${esc(lb)}</span><div class="fdvrb"><i class="a" style="width:${a/mx*100}%"></i></div><b>${esc(fmt(a))}</b><div class="fdvrb"><i class="b" style="width:${b/mx*100}%"></i></div><b>${esc(fmt(b))}</b></div>`};
  c.innerHTML=`<h3 class="crh">${uicSvg('book','')} ${esc(t('fdv.relT'))}</h3><p class="crsub">${esc(t('fdv.relSub'))}</p>`+(enough?
    `<div class="fdvrl"><div class="fdvrh"><span></span><small><i class="a"></i>${esc(t('fdv.relA',A.n))}</small><small><i class="b"></i>${esc(t('fdv.relB',B.n))}</small></div>
      ${row(t('fdv.relFocus'),av(A,'ms'),av(B,'ms'),v=>fmtHM(v))}${row(t('fdv.relPr'),av(A,'pr'),av(B,'pr'),v=>t('fdv.relPrV',(Math.round(v*10)/10).toLocaleString(LANG==='ar'?'ar':LANG),np),np)}</div><p class="crsub fdvrn">${esc(t('fdv.relNote'))}</p>`
    :`<p class="crsub">${esc(t('fdv.relFew'))}</p>`)}
try{hookFn('renderBrief',()=>renderBrief,f=>{renderBrief=f},'post',function(){try{fdvRelCard()}catch(e){console.error(e)}})}catch(e){}

/* ---- 82 «what did you review?»: juz and surah chips; tap one, or drag across several for a range ---- */
function fdvRvState(r){const P=RVM.pages;let n=0;for(let p=r[0];p<=r[1];p++)if(P.has(p))n++;return n===0?'':n===r[1]-r[0]+1?'on':'part'}
function fdvRvChips(){const R=RVM;if(!R)return;const box=$('#rvmBox'),lst=box&&box.querySelector('.rvmlist');if(!lst||box.querySelector('.fdvrv'))return;
  const M=new Set(qMem()),J=qUnitList('juz'),Su=qUnitList('surah'),hasM=s=>{for(let p=s.r[0];p<=s.r[1];p++)if(M.has(p))return true;return false};
  const sur=Su.map((x,i)=>({x,i})).filter(o=>!M.size||hasM(o.x));
  lst.insertAdjacentHTML('beforebegin',`<div class="fdvrv"><small>${esc(t('fdv.rvJ'))}</small><div class="fdvrvc fdvrvj" data-u="j">${J.map((x,i)=>`<button type="button" class="fdvch ${fdvRvState(x.r)}" data-i="${i}" title="${esc(x.label)}">${i+1}</button>`).join('')}</div>
    <small>${esc(M.size?t('fdv.rvSM'):t('fdv.rvS'))}</small><div class="fdvrvc fdvrvs" data-u="s">${sur.map(o=>`<button type="button" class="fdvch ${fdvRvState(o.x.r)}" data-i="${o.i}">${esc(qSurahName(o.i+1))}</button>`).join('')}</div>
    <small class="muted">${esc(t('fdv.rvHint'))}</small></div>`);
  box.querySelectorAll('.fdvrvc').forEach(c=>{const U=c.dataset.u==='j'?J:Su;let dg=null;const chips=[...c.querySelectorAll('.fdvch')];
    const idxAt=(x,y)=>{const el=document.elementFromPoint(x,y),ch=el&&el.closest&&el.closest('.fdvch');return ch&&c.contains(ch)?chips.indexOf(ch):-1};
    const paint=()=>{chips.forEach((ch,k)=>ch.classList.toggle('pv',!!dg&&k>=Math.min(dg.a,dg.b)&&k<=Math.max(dg.a,dg.b)))};
    c.addEventListener('pointerdown',e=>{const k=idxAt(e.clientX,e.clientY);if(k<0)return;e.preventDefault();dg={a:k,b:k,add:!chips[k].classList.contains('on'),x:e.clientX,y:e.clientY};try{c.setPointerCapture(e.pointerId)}catch(er){}paint()});
    c.addEventListener('pointermove',e=>{if(!dg)return;const k=idxAt(e.clientX,e.clientY);if(k>=0&&k!==dg.b){dg.b=k;paint()}});
    const end=e=>{if(!dg)return;const a=Math.min(dg.a,dg.b),b=Math.max(dg.a,dg.b),add=dg.add;dg=null;
      for(let k=a;k<=b;k++){const r=U[+chips[k].dataset.i].r;for(let p=r[0];p<=r[1];p++){if(add)R.pages.add(p);else R.pages.delete(p)}}renderRvm()};
    c.addEventListener('pointerup',end);c.addEventListener('pointercancel',()=>{dg=null;paint()});
    c.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const ch=e.target.closest('.fdvch');if(!ch)return;e.preventDefault();const r=U[+ch.dataset.i].r,add=!ch.classList.contains('on');for(let p=r[0];p<=r[1];p++){if(add)R.pages.add(p);else R.pages.delete(p)}renderRvm();setTimeout(()=>{const n=$(`#rvmBox .fdvrvc[data-u="${c.dataset.u}"] .fdvch[data-i="${ch.dataset.i}"]`);if(n)n.focus()},0)})})}
try{hookFn('renderRvm',()=>renderRvm,f=>{renderRvm=f},'post',function(){try{fdvRvChips()}catch(e){console.error(e)}})}catch(e){}

/* ---- 83 review schedule: drag a page to another day (S.quran.rvMv = {page: {k: day, at: day it was moved}}) ---- */
function fdvRvMv(p){const M=S.quran.rvMv;if(!M||!M[p])return null;const o=M[p],l=(S.quran.rvLast||{})[p];if((l&&l>o.at)||o.k<dKey(addDays(keyToDate(todayKey()),-30))){delete M[p];return null}return o}
qc1RvPlan=function(){const Q=S.quran,M=(Q.memorized||[]).slice(),L_=Q.rvLast||{},t0=keyToDate(todayKey()),cap=Math.max(1,+Q.review||5),out=[];
  const st=M.map(p=>{const iv=qc1Iv(p),l=L_[p],mv=fdvRvMv(p);return{p,iv,due:mv?+keyToDate(mv.k):+(l?addDays(keyToDate(l),iv):t0),mv:!!mv}});
  for(let i=0;i<7;i++){const d=addDays(t0,i),dd=+d,cand=st.filter(x=>x.due<=dd).sort((a,b)=>(b.mv&&b.due===dd)-(a.mv&&a.due===dd)||a.due-b.due||a.iv-b.iv||a.p-b.p),pick=cand.slice(0,cap);
    pick.forEach(x=>{x.due=+addDays(d,x.iv);x.mv=false});out.push({k:dKey(d),ps:pick.map(x=>x.p).sort((a,b)=>a-b),more:cand.length-pick.length})}
  return{out,cap}};
{const _rs=qReviewSuggest;qReviewSuggest=function(){const r=_rs.apply(this,arguments);try{const tk=todayKey(),M=S.quran.rvMv;if(!M||!Object.keys(M).length)return r;
  const keep=r.filter(p=>{const o=fdvRvMv(p);return!o||o.k<=tk}),inn=qMem().filter(p=>{const o=fdvRvMv(p);return o&&o.k<=tk&&!keep.includes(p)});
  const n=Math.max(r.length,inn.length);return[...new Set([...inn,...keep])].slice(0,n).sort((a,b)=>a-b)}catch(e){return r}}}
try{hookFn('qc1RvOpen',()=>qc1RvOpen,f=>{qc1RvOpen=f},'post',function(){try{const box=$('#infoBox');if(!box||!box.classList.contains('qc1box'))return;const rows=[...box.querySelectorAll('.qc1rv')];if(!rows.length)return;
  const{out}=qc1RvPlan();rows.forEach((r,i)=>{if(out[i])r.dataset.k=out[i].k});const sub=box.querySelector('.qc1s');if(sub&&!box.querySelector('.fdvrvh'))sub.insertAdjacentHTML('afterend',`<p class="qc1s fdvrvh">${uicSvg('arrowsV','')} ${esc(t('fdv.mvHint'))}</p>`);
  const ib=box.querySelector('.infob');if(!ib||ib.dataset.fdvdg)return;ib.dataset.fdvdg='1';
  ib.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-qc1go]');if(!b||e.button>0)return;const row=b.closest('.qc1rv');FDV.drag={b,p:+b.dataset.qc1go,from:row&&row.dataset.k,x:e.clientX,y:e.clientY,on:false,g:null,id:e.pointerId}});
  ib.addEventListener('pointermove',e=>{const D=FDV.drag;if(!D)return;if(!D.on){if(Math.hypot(e.clientX-D.x,e.clientY-D.y)<7)return;D.on=true;try{ib.setPointerCapture(D.id)}catch(er){}
      const g=D.g=document.createElement('div');g.className='fdvghost';g.textContent=D.p;document.body.append(g);D.b.classList.add('fdvsrc')}
    e.preventDefault();const zu=uiZoom()||1;D.g.style.transform=`translate(${e.clientX/zu-20}px,${e.clientY/zu-18}px)`;
    const el=document.elementFromPoint(e.clientX,e.clientY),row=el&&el.closest&&el.closest('.qc1rv');ib.querySelectorAll('.qc1rv').forEach(r=>r.classList.toggle('fdvover',r===row&&r.dataset.k!==D.from))});
  const end=e=>{const D=FDV.drag;FDV.drag=null;if(!D||!D.on)return;try{D.g.remove()}catch(er){}D.b.classList.remove('fdvsrc');ib.querySelectorAll('.fdvover').forEach(r=>r.classList.remove('fdvover'));
    const el=e&&e.type==='pointerup'?document.elementFromPoint(e.clientX,e.clientY):null,row=el&&el.closest&&el.closest('.qc1rv');
    const stop=ev=>{ev.stopPropagation();ev.preventDefault()};ib.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>ib.removeEventListener('click',stop,{capture:true}),50);
    if(!row||!row.dataset.k||row.dataset.k===D.from)return;const Q=S.quran;(Q.rvMv=Q.rvMv||{})[D.p]={k:row.dataset.k,at:todayKey()};save();
    try{renderQAll()}catch(er){}qc1RvOpen();toastAct(t('fdv.mvDone',D.p,row.dataset.k===todayKey()?t('qc1.today'):qc1Day(row.dataset.k)),t('undo'),()=>{delete S.quran.rvMv[D.p];save();try{renderQAll()}catch(er){}if($('#infoBox.qc1box'))qc1RvOpen()})};
  ib.addEventListener('pointerup',end);ib.addEventListener('pointercancel',end)}catch(e){console.error(e)}})}catch(e){}

/* ---- 84 bookmarks hang from the top of their page as ribbons in their colour ---- */
function fdvRibCol(b){if(b.mk&&b.s){const m=qMarks()[b.s+':'+b.a];if(m&&QMK[m])return QMK[m]}return b.c||'#c9a227'}
function fdvRib(){const sp=$('#spread');if(!sp)return;const L_=qbmList();sp.querySelectorAll('.qpage').forEach(pg=>{const mp=pg.querySelector('.mp[data-p]');if(!mp)return;const p=+mp.dataset.p,r=mp.dataset.r||S.quran.riwaya;
  const bs=L_.filter(b=>b.p===p&&(b.r||'hafs')===r).slice(0,3),sig=bs.map(b=>b.id+fdvRibCol(b)).join(',');if((pg.dataset.fdvrib||'')===sig)return;pg.dataset.fdvrib=sig;
  pg.querySelectorAll('.fdvrib').forEach(x=>x.remove());bs.forEach((b,i)=>{const x=document.createElement('button');x.type='button';x.className='fdvrib';x.style.setProperty('--c',fdvRibCol(b));x.style.setProperty('--i',i);x.style.setProperty('--n',bs.length);
    x.title=b.n;x.setAttribute('aria-label',t('fdv.ribA',b.n));x.onclick=e=>{e.stopPropagation();qbmOpen()};pg.append(x)})})}
{let tm=null,mo=null;const run=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{fdvRib()}catch(e){}},60)};
  const watch=()=>{const sp=$('#spread');if(!sp||mo)return;mo=new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&!n.classList.contains('fdvrib'))))run()});mo.observe(sp,{childList:true,subtree:true});run()};
  setTimeout(watch,1200);try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',()=>{watch();run()})}catch(e){}
  {const _sm=qSetMark;qSetMark=function(){const r=_sm.apply(this,arguments);run();return r}}
  {const _ba=qbmAdd;qbmAdd=function(){const r=_ba.apply(this,arguments);run();return r}}
  try{hookFn('qbmOpen',()=>qbmOpen,f=>{qbmOpen=f},'post',run)}catch(e){}}

/* ---- 85 copy an ayah with or without tashkeel, with or without the reference ---- */
function fdvCpF(){const o=S.quran.cpF||{};return{tk:o.tk!==false,ref:o.ref!==false}}
function fdvPlain(s){return String(s).replace(/ٱ/g,'ا').replace(/[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿ]/g,'').replace(/[ \t]+/g,' ').trim()}
function fdvFmt(tx){if(!tx)return tx;const F=fdvCpF(),m=String(tx).match(/^([\s\S]*?)\n(\[[^\]\n]*\])\s*$/);let body=m?m[1]:String(tx);const ref=m?m[2]:'';if(!F.tk)body=fdvPlain(body);return ref&&F.ref?body+'\n'+ref:body}
async function fdvCopy(get){let tx='';try{tx=fdvFmt(await get())}catch(e){}if(tx&&await qCopyText(tx)){FDV.last=get;toastAct(t('q.copied'),t('fdv.cpFmt'),fdvCpOpen,5000)}else toast(t('toast.saveFail'))}
function fdvCpOpen(){const F=fdvCpF(),ex='بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\n['+qSurahName(1)+': 1]';
  const tg=(id,on,lb,ic)=>`<button class="qaopt${on?' on':''}" data-fdvc="${id}" aria-pressed="${on}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><i></i></button>`;
  openInfo(t('fdv.cpT'),`<div class="qaopts">${tg('tk',F.tk,'fdv.cpTk','text')}${tg('ref',F.ref,'fdv.cpRef','bookmark')}</div><div class="fdvcpx" dir="rtl" lang="ar">${esc(fdvFmt(ex))}</div>${FDV.last?`<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" data-fdvc="again">${uicSvg('clipboard','')} ${esc(t('fdv.cpAgain'))}</button></div>`:''}`);
  $$('#infoBox [data-fdvc]').forEach(b=>b.onclick=()=>{const k=b.dataset.fdvc;if(k==='again'){closeInfo2();fdvCopy(FDV.last);return}const o=S.quran.cpF=Object.assign({},fdvCpF());o[k]=!o[k];save();fdvCpOpen()})}
{const _ab=qAyBar;qAyBar=function(s,a,o){if(o&&o.txt){const f=o.txt;o=Object.assign({},o,{txt:async()=>fdvFmt(await f())});o._raw=f}const r=_ab.call(this,s,a,o);
  try{const b=$('#qtjBar [data-x=copy]');if(b&&o&&o._raw){const raw=o._raw;b.addEventListener('click',e=>{e.stopPropagation();try{qtjClear()}catch(er){}fdvCopy(raw)});
    b.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();try{qtjClear()}catch(er){}FDV.last=raw;fdvCpOpen()})}}catch(e){}return r}}
try{hookFn('qAyahMenu',()=>qAyahMenu,f=>{qAyahMenu=f},'post',function(s,a){try{const b=$('#ppPop [data-x=copy]');if(!b)return;const r=S.quran.riwaya,R=RIWAYAT[r]||RIWAYAT.hafs;
  const raw=async()=>{const tx=qAyahText(s,a,R.kind==='text'?r:'hafs');return tx?`${tx}\n[${qSurahName(s)}: ${a}]`:''};b.onclick=()=>{closePP();fdvCopy(raw)}}catch(e){}})}catch(e){}

/* ---- 87 a surah study plan: each day one passage to memorise, its tafsir and a line of reflection, in one card ---- */
async function fdvSspSplit(s,n){const A=QAC[s-1];n=Math.max(1,Math.min(A,n));let len=null;try{await qIndex();len=[];for(let a=1;a<=A;a++){const o=QIX.map[s+':'+a];len.push(o?o.n1.length:40)}}catch(e){len=null}
  if(!len)len=Array(A).fill(1);const tot=len.reduce((x,y)=>x+y,0),seg=[];let a=1;
  for(let i=0;i<n;i++){const left=n-i;if(left===1){seg.push([a,A]);break}let acc=0,b=a;const goal=(tot-len.slice(0,a-1).reduce((x,y)=>x+y,0))/left;
    while(b<A-(left-1)&&acc+len[b-1]<goal){acc+=len[b-1];b++}if(b>a&&acc+len[b-1]-goal>goal-acc)b--;b=Math.max(a,Math.min(b,A-(left-1)));seg.push([a,b]);a=b+1}return seg}
function fdvSspI(){const P=S.quran.ssp;if(!P)return-1;const i=P.seg.findIndex((x,k)=>!(P.dn||{})[k]);return i}
function fdvSspOpen(){const P=S.quran.ssp,cur=P?P.s:qSurahIdx(fdvVp())+1;
  openInfo(t('fdv.sspT'),`<p class="muted">${esc(t('fdv.sspSub'))}</p><div class="khecfg fdvsspf"><label>${esc(t('fdv.sspS'))}<select class="in" id="fdvSs">${QS.map((x,i)=>`<option value="${i+1}" ${i+1===cur?'selected':''}>${i+1}. ${esc(qSurahName(i+1))} (${QAC[i]})</option>`).join('')}</select></label>
    <label>${esc(t('fdv.sspN'))}<input class="in num" id="fdvSn" type="number" min="1" max="286"></label></div><p class="muted" id="fdvSh"></p>
    <div class="row" style="justify-content:flex-end;gap:8px">${P?`<button class="btn sm ghost dng" id="fdvSx">${esc(t('fdv.sspDel'))}</button>`:''}<button class="btn pri" id="fdvSgo">${esc(P?t('fdv.sspRe'):t('fdv.sspGo'))}</button></div>`);
  const sel=$('#fdvSs'),num=$('#fdvSn'),hint=()=>{const s=+sel.value,n=Math.max(1,Math.min(QAC[s-1],+num.value||1));$('#fdvSh').textContent=t('fdv.sspHint',n,Math.max(1,Math.round(QAC[s-1]/n)))};
  const def=()=>{const s=+sel.value;num.max=QAC[s-1];num.value=P&&P.s===s?P.seg.length:Math.max(1,Math.min(30,Math.ceil(QAC[s-1]/6)));hint()};def();sel.onchange=def;num.oninput=hint;
  $('#fdvSgo').onclick=async()=>{const s=+sel.value,n=Math.max(1,Math.min(QAC[s-1],+num.value||1)),seg=await fdvSspSplit(s,n);S.quran.ssp={s,seg,at:todayKey(),dn:{},tdb:{}};save();closeInfo2();try{renderQSide()}catch(e){}toast(t('fdv.sspMade',qSurahName(s),seg.length))};
  const x=$('#fdvSx');if(x)x.onclick=()=>{const old=S.quran.ssp;delete S.quran.ssp;save();closeInfo2();try{renderQSide()}catch(e){}toastAct(t('fdv.sspGone'),t('undo'),()=>{S.quran.ssp=old;save();try{renderQSide()}catch(e){}})}}
function fdvSspCard(){const P=S.quran.ssp;let c=$('#fdvSsp');if(!P){c&&c.remove();return}const host=$('#qToday')||$('#qKhatma');if(!host)return;
  if(!c){host.insertAdjacentHTML('afterend','<div class="card fdvssp" id="fdvSsp"></div>');c=$('#fdvSsp')}
  const tk=todayKey(),i=fdvSspI(),n=P.seg.length,dn=Object.keys(P.dn||{}).length,todayDone=Object.values(P.dn||{}).includes(tk);
  const head=`<h3><span>${uicSvg('book','')} ${esc(t('fdv.sspCard',qSurahName(P.s)))}</span><button class="btn sm ghost" data-fsp="cfg" aria-label="${esc(t('fdv.sspEdit'))}" title="${esc(t('fdv.sspEdit'))}">${uicSvg('gear','')}</button></h3>
    <div class="kheses fdvsspb" style="--c:var(--accent)">${P.seg.map((x,k)=>`<i style="flex:${x[1]-x[0]+1}"><b style="width:${(P.dn||{})[k]?100:0}%"></b></i>`).join('')}</div>`;
  if(i<0){c.innerHTML=head+`<p class="fdvsspd">${esc(t('fdv.sspAll',qSurahName(P.s)))}</p><div class="row fdvsspa">${Object.values(P.tdb||{}).some(Boolean)?`<button class="btn sm" data-fsp="note">${uicSvg('note','')} ${esc(t('fdv.sspNote'))}</button>`:''}<button class="btn sm ghost" data-fsp="cfg">${esc(t('fdv.sspNew'))}</button></div>`}
  else{const[a,b]=P.seg[i];c.innerHTML=head+`<div class="fdvssph"><b>${esc(t('fdv.sspDay',i+1,n))}</b><span>${esc(t('fdv.sspAy',a,b))}</span>${todayDone?`<small class="muted">${esc(t('fdv.sspTomorrow'))}</small>`:''}</div>
    <div class="row fdvsspa"><button class="btn sm" data-fsp="go">${uicSvg('book','')} ${esc(t('fdv.sspRead'))}</button><button class="btn sm" data-fsp="tfs">${uicSvg('books','')} ${esc(t('q.tafsir'))}</button><button class="btn sm" data-fsp="gs">${uicSvg('brain','')} ${esc(t('fdv.sspGs'))}</button></div>
    <label class="fdvsspl"><small>${esc(t('fdv.sspTdb'))}</small><input class="in" id="fdvTdb" dir="auto" maxlength="300" placeholder="${esc(t('fdv.sspTdbPh'))}" value="${esc((P.tdb||{})[i]||'')}"></label>
    <div class="row" style="justify-content:space-between;align-items:center"><small class="muted">${esc(t('fdv.sspN2',dn,n))}</small><button class="btn sm pri" data-fsp="done">${uicSvg('checkCirc','')} ${esc(t('fdv.sspDone'))}</button></div>`}
  c.querySelectorAll('[data-fsp]').forEach(x=>x.onclick=()=>{const k=x.dataset.fsp,Pn=S.quran.ssp;if(!Pn)return;const j=fdvSspI(),sg=Pn.seg[j]||[1,1];
    if(k==='cfg')fdvSspOpen();else if(k==='go')qGoAyah(Pn.s,sg[0]);else if(k==='tfs'){if(TF.src==='gharib')TF.src=S.quran.tfsSrc&&S.quran.tfsSrc!=='gharib'?S.quran.tfsSrc:'baghawi';openTafsir(Pn.s,sg[0])}
    else if(k==='gs'){showView('quran');hzdGsStart(qPageOf(Pn.s,sg[0]),Pn.s,sg[0])}
    else if(k==='done'){const v=($('#fdvTdb')||{}).value;if(v!=null)(Pn.tdb=Pn.tdb||{})[j]=String(v).trim().slice(0,300);(Pn.dn=Pn.dn||{})[j]=todayKey();save();fdvSspCard();if(fdvSspI()<0)toast(t('fdv.sspAll',qSurahName(Pn.s)));else toast(t('fdv.sspOk'))}
    else if(k==='note'){const L_=Pn.seg.map((g,m)=>(Pn.tdb||{})[m]?`- ${qSurahName(Pn.s)} ${g[0]}–${g[1]}: ${Pn.tdb[m]}`:'').filter(Boolean),now=Date.now();
      const n2={id:uid(),title:t('fdv.sspNoteT',qSurahName(Pn.s)),body:L_.join('\n'),imgs:[],created:now,updated:now,day:todayKey()};NOTES().push(n2);save();try{notesChanged()}catch(e){}toastAct(t('fdv.sspNoted'),t('obs2.open'),()=>openNote(n2.id),8000)}});
  const inp=$('#fdvTdb');if(inp)inp.onchange=()=>{const Pn=S.quran.ssp,j=fdvSspI();if(!Pn||j<0)return;(Pn.tdb=Pn.tdb||{})[j]=inp.value.trim().slice(0,300);save()}}
try{hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){try{fdvSspCard()}catch(e){console.error(e)}})}catch(e){}
