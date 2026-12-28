/* ============ v3.3 mushaf: edge taps, pinch zoom, line marks on scans, sepia, sajdah, athman index, real-speed ETA, wird report, listening time, hifz position ============ */
/* 18. tap the page edge to turn (phone, single page) */
{const m=$('#mushaf');let tx=0,ty=0,tt=0,moved=false;
  m.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;tx=e.touches[0].clientX;ty=e.touches[0].clientY;tt=Date.now();moved=false},{passive:true});
  m.addEventListener('touchmove',e=>{const t0=e.touches[0];if(Math.abs(t0.clientX-tx)>10||Math.abs(t0.clientY-ty)>10)moved=true},{passive:true});
  m.addEventListener('touchend',e=>{if(moved||Date.now()-tt>350||QZ.s>1.01)return;if(S.settings.qEdgeTap===false)return;const sp=$('#spread');if(!sp||!sp.classList.contains('one'))return;if(e.target.closest('button,a,[role=button],.qbtn,.mp span[data-a],.qmark'))return;
    const r=sp.getBoundingClientRect(),x=e.changedTouches[0].clientX,y=e.changedTouches[0].clientY;if(y<r.top||y>r.bottom)return;const w=r.width*.18;
    if(x<r.left+w){e.preventDefault();qStep(1)}else if(x>r.right-w){e.preventDefault();qStep(-1)}},{passive:false})}
/* 19. pinch / double-tap zoom on the current page */
const QZ={s:1,x:0,y:0,el:null,tt:0};
function qzEl(){return QZ.el&&QZ.el.isConnected?QZ.el:$('#spread .strack .sslide:nth-child(2) .qimg')||$('#spread .qimg')}
function qzApply(){const el=qzEl();if(!el)return;el.style.transformOrigin='0 0';el.style.transform=QZ.s>1.01?`translate(${QZ.x}px,${QZ.y}px) scale(${QZ.s})`:'';el.classList.toggle('qzoom',QZ.s>1.01);const tr=$('#spread .strack');if(tr)tr.style.touchAction=QZ.s>1.01?'none':''}
function qzReset(){QZ.s=1;QZ.x=0;QZ.y=0;QZ.el=null;$$('#spread .qimg').forEach(e=>{e.style.transform='';e.classList.remove('qzoom')})}
/* 3.230: the point under the finger (or the mouse) stays under it. The old sums took the screen's pixels as the page's own (wrong at any interface size but
   100 %) and measured from the page's box instead of the picture's (wrong whenever the header is above it): the page jumped away from the finger.
   qzBox: the page as it stands, in its own pixels; qzAt: which point of it is under (cx,cy); qzTo: scale s with that point under (cx,cy); the page
   can never be pushed off its own frame (or off the part of it that is on the screen, when the page is taller than the screen: vt, vb). */
function qzBox(el){const r=el.getBoundingClientRect(),z=uiZoom()||1,s=QZ.s>1.01?QZ.s:1,on=QZ.s>1.01;const t=r.top-(on?QZ.y:0)*z,h=r.height/z/s,n=MOB.matches&&$('nav.side .navpill'),nr=n&&n.getBoundingClientRect(),vb=nr&&nr.height&&nr.top>innerHeight/2?nr.top:innerHeight;
  /* two pages side by side: the zoomed one may use the width of both */
  const l=r.left-(on?QZ.x:0)*z,w=r.width/z/s,sp=!el.closest('.strack')&&el.closest('#spread'),q=sp&&sp.getBoundingClientRect();
  return{z,s,l,t,w,h,hl:q?Math.min(0,(q.left-l)/z):0,hr:q?Math.max(w,(q.right-l)/z):w,vt:Math.max(0,-t/z),vb:Math.max(h/2,Math.min(h,(vb-t)/z))}}
function qzAt(B,cx,cy){const on=QZ.s>1.01;return{x:((cx-B.l)/B.z-(on?QZ.x:0))/B.s,y:((cy-B.t)/B.z-(on?QZ.y:0))/B.s}}
/* two pages side by side: the one under the mouse, not always the first */
function qzPick(e){if(QZ.s>1.01)return;const q=e.target.closest&&e.target.closest('.qimg');QZ.el=q&&!q.closest('.strack')?q:null}
function qzClamp(B){const a=B.hl,b=B.hr-B.w*QZ.s;QZ.x=Math.min(Math.max(a,b),Math.max(Math.min(a,b),QZ.x));QZ.y=Math.min(B.vt,Math.max(B.vb-B.h*QZ.s,QZ.y))}
/* zooming by a double tap / double click slides there instead of jumping */
function qzSlide(el,f){const a=getComputedStyle(el).transform;f();if(apmRM()||!el.animate)return;el.style.transformOrigin='0 0';el.animate([{transform:a==='none'?'translate(0px,0px) scale(1)':a},{transform:el.style.transform||'translate(0px,0px) scale(1)'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'})}
function qzTo(B,p,cx,cy,s){QZ.s=s;QZ.x=(cx-B.l)/B.z-s*p.x;QZ.y=(cy-B.t)/B.z-s*p.y;qzClamp(B);qzApply()}
{const m=$('#mushaf');let P=null,pan=null,lastTap=0,lx=0,ly=0;
  const dist=t=>Math.max(1,Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)),mid=t=>[(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2];
  const grab=(el,t)=>{pan={x:t.clientX,y:t.clientY,ox:QZ.x,oy:QZ.y,B:qzBox(el),t:Date.now()}};
  m.addEventListener('touchstart',e=>{QZ.tt=Date.now();const el=qzEl();if(!el)return;
    if(e.touches.length===2){const B=qzBox(el),c=mid(e.touches);P={d:dist(e.touches),s:B.s,B,p:qzAt(B,c[0],c[1])};pan=null;lastTap=0;e.stopImmediatePropagation()}
    else if(e.touches.length===1){const n=Date.now(),t0=e.touches[0];if(n-lastTap<300&&Math.hypot(t0.clientX-lx,t0.clientY-ly)<40&&!e.target.closest('button,a')){const B=qzBox(el);qzSlide(el,()=>{if(QZ.s>1.01)qzReset();else if(qaIsScan())qaLineAt(el,B,t0.clientY);else qzTo(B,qzAt(B,t0.clientX,t0.clientY),t0.clientX,t0.clientY,2.2)});lastTap=0;pan=null;e.stopImmediatePropagation();return}lastTap=n;lx=t0.clientX;ly=t0.clientY;
      if(QZ.s>1.01){grab(el,t0);e.stopImmediatePropagation()}}},{passive:true,capture:true});
  m.addEventListener('touchmove',e=>{if(P&&e.touches.length===2){e.preventDefault();e.stopImmediatePropagation();const c=mid(e.touches);qzTo(P.B,P.p,c[0],c[1],Math.max(1,Math.min(4,P.s*dist(e.touches)/P.d)))}
    else if(pan&&e.touches.length===1){e.preventDefault();e.stopImmediatePropagation();const t0=e.touches[0],dx=t0.clientX-pan.x,dy=t0.clientY-pan.y;if(Math.hypot(dx,dy)>8)lastTap=0;(pan.pts||(pan.pts=[])).push([e.timeStamp,t0.clientX,t0.clientY]);QZ.x=pan.ox+dx/pan.B.z;QZ.y=pan.oy+dy/pan.B.z;qzClamp(pan.B);qzApply()}
    /* 3.235 uxq: a finger that moved is a swipe, not the first half of a double tap (two quick swipes zoomed the page) */
    else if(lastTap&&e.touches.length===1&&Math.hypot(e.touches[0].clientX-lx,e.touches[0].clientY-ly)>10)lastTap=0},{passive:false,capture:true});
  /* one of the two fingers lifted: the other goes on moving the page */
  const up=e=>{if(P&&e.touches.length<2){P=null;const el=qzEl();if(QZ.s<1.05)qzReset();else if(e.touches.length===1&&el)grab(el,e.touches[0]);e.stopImmediatePropagation()}if(pan&&!e.touches.length){const c=e.changedTouches[0],el=qzEl();if(QAL.on&&el&&c&&e.type==='touchend')qaFlick(el,c.clientX-pan.x,c.clientY-pan.y,Date.now()-pan.t,pan.B);else if(!QAL.on&&el&&e.type==='touchend')uxqGlide(el,pan,e.timeStamp);pan=null;e.stopImmediatePropagation()}};
  m.addEventListener('touchend',up,{passive:true,capture:true});m.addEventListener('touchcancel',up,{passive:true,capture:true});
  /* desktop: ctrl + wheel */
  m.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();qzPick(e);const el=qzEl();if(!el)return;const B=qzBox(el),s=Math.max(1,Math.min(4,B.s*(e.deltaY<0?1.15:1/1.15)));if(s<1.03)qzReset();else qzTo(B,qzAt(B,e.clientX,e.clientY),e.clientX,e.clientY,s)},{passive:false})}
{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'pre',function(){qzReset()})}
{const _qsc=qSlideCommit;qSlideCommit=function(d){qzReset();_qsc(d);qMarksDraw()}}
/* 16. mark a line on scanned pages (long-press) */
function QLMK(){return S.quran.lmarks||(S.quran.lmarks={})}
var qMarksDraw;
/* the existing long-press / click menu on a scanned page gets a "mark this line" action */
{const _qpam=qPageAyahMenu;qPageAyahMenu=async function(pg,x,y){const pr=_qpam(pg,x,y);const pop=$('#ppPop');if(pop){const im=[...$$('#spread img[data-p]')].find(i=>+i.dataset.p===pg&&i.getBoundingClientRect().width>0&&i.getBoundingClientRect().left<x&&i.getBoundingClientRect().right>x)||[...$$('#spread img[data-p]')].find(i=>+i.dataset.p===pg);
  if(im){const r=im.getBoundingClientRect(),fy=(y-r.top)/r.height;if(fy>=0&&fy<=1){const hd=pop.querySelector('.aymh');hd.insertAdjacentHTML('afterend',`<button class="lmbtn" data-lm>🖍 ${t('lm.mark')}</button>`);pop.querySelector('[data-lm]').onclick=()=>{closePP();const k=S.quran.riwaya+':'+pg,M=QLMK();(M[k]=M[k]||[]).push(Math.round(fy*1000)/1000);save();qMarksDraw();toast(t('lm.added'))}}}}return pr}}
{const _qh=qHydrate;qHydrate=function(root){_qh(root);setTimeout(qMarksDraw,50)}}
/* 30. sepia reading mode: light → sepia → dark */
{const b=$('#qDark');if(b){b.onclick=()=>{const Q=S.quran;if(!Q.dark&&!Q.sepia){Q.sepia=true}else if(Q.sepia){Q.sepia=false;Q.dark=true}else{Q.dark=false}save();renderQuran()}}}
{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){const Q=S.quran;$('#mushaf').classList.toggle('sepia',!!Q.sepia&&!Q.dark);const b=$('#qDark');if(b)b.textContent=Q.dark?'☀ '+t('sp.light'):Q.sepia?'☾ '+t('sp.dark'):'📜 '+t('sp.sepia');const fd=$('#qFsDark');if(fd)fd.textContent=Q.dark?'☀':Q.sepia?'☾':'📜'})}
/* 31. sajdah ayahs */
const SAJDA=[[7,206],[13,15],[16,50],[17,109],[19,58],[22,18],[22,77,1],[25,60],[27,26],[32,15],[38,24],[41,38],[53,62,1],[84,21,1],[96,19,1]];
function sajdaOnPage(p){const r=S.quran.riwaya,R=RIWAYAT[r]||{};const B=R.kind==='text'&&QB[r]?QB[r]:QB.hafs;if(!B||!B.pages[p])return null;return SAJDA.find(([s,a])=>B.pages[p].ay.some(x=>x.s===s&&x.a===a&&!x.cont))||null}
{const _qpe2=qPageEl;qPageEl=function(p,side){let h=_qpe2(p,side);try{const sj=sajdaOnPage(p);if(sj)h=h.replace('<div class="qh"><span>',`<div class="qh"><span><b class="sjd" title="${esc(t(sj[2]?'sj.khilaf':'sj.t'))}">۩ ${t('sj.t')}${sj[2]?'*':''}</b> `)}catch(e){}return h}}
/* 29. index of ahzab and athman */
function openQIndex(){const A=qAthman(),rows=[];for(let h=0;h<60;h++){rows.push(`<div class="qixr"><b>${t('q.hizb')} ${h+1}</b><span>${Array.from({length:8},(_,j)=>{const x=A[h*8+j];const p=x?x[0]:1;return`<button data-qp="${p}" title="${t('q.pageS')} ${p}">${j===0?'●':j===4?'◐':'·'}<small>${p}</small></button>`}).join('')}</span></div>`)}
  openInfo('🗂 '+t('qix.t'),`<p class="muted" style="margin:0 0 8px">${t('qix.sub')}</p><div class="qix">${rows.join('')}</div>`);$$('[data-qp]').forEach(b=>b.onclick=()=>{$$('.modal.on').forEach(m=>m.classList.remove('on'));showView('quran');qShow(+b.dataset.qp)})}
/* 25 + 23. real-speed ETA and monthly wird report */
function qSpeed(){const tk=todayKey();let n=0,sum=0;for(let i=1;i<=14;i++){const d=S.days[dKey(addDays(keyToDate(tk),-i))];const r=d&&d.quran?d.quran.read||0:0;sum+=r;n++}return sum/n}
function openWirdReport(){const now=new Date(),y=now.getFullYear(),mo=now.getMonth(),dn=new Date(y,mo+1,0).getDate(),vals=[];for(let i=1;i<=dn;i++){const k=dKey(new Date(y,mo,i)),d=S.days[k];vals.push(d&&d.quran?d.quran.read||0:0)}
  const mx=Math.max(1,...vals),tot=vals.reduce((a,b)=>a+b,0),days=vals.filter(v=>v>0).length,wd=vals.filter((v,i)=>{const d=S.days[dKey(new Date(y,mo,i+1))];return d&&qWirdDone(d.quran)}).length;
  const hrs=Array(24).fill(0);Object.keys(S.days).filter(k=>k.slice(0,7)===dKey(now).slice(0,7)).forEach(k=>(S.days[k].sessions||[]).forEach(s=>{const c=catRaw(s.cat);if(s.cat==='quran'||(c&&c.parent==='quran'))hrs[new Date(s.start).getHours()]+=s.end-s.start}));const bh=hrs.indexOf(Math.max(...hrs));
  openInfo('📖 '+t('wr3.t',L().months[mo]),`<div class="pmstat"><div><b>${tot}</b><small>${t('wr3.pages')}</small></div><div><b>${days}</b><small>${t('wr3.days')}</small></div><div><b>${wd}</b><small>${t('wr3.wird')}</small></div></div>
   <div class="pmbars wr3" dir="ltr">${vals.map((v,i)=>`<div title="${i+1}: ${v}"><b style="height:${Math.round(v/mx*60)+(v?3:1)}px;${v?'':'opacity:.25'}"></b><small>${(i+1)%5===0||i===0?i+1:''}</small></div>`).join('')}</div>
   ${hrs[bh]>0?`<p style="margin-top:12px">⏰ ${t('wr3.best',String(bh).padStart(2,'0')+':00')}</p>`:''}<p class="muted">${t('wr3.speed',Math.round(qSpeed()*10)/10)}</p>`)}
{const _rqs=renderQSide;renderQSide=function(){_rqs();try{const Q=S.quran,c=qCovered(Q.page),k=$('#qKhatma');if(!k)return;const sp=qSpeed(),rem=604-c;let h='<div class="qx3">';
  if(Q.page&&c<604&&sp>0.2){const days=Math.ceil(rem/sp);h+=`<small>⚡ ${t('eta3',Math.round(sp*10)/10,gShort(addDays(logicalDate(Date.now()),days)))}</small>`}
  if(Q.hifzAt){const [s,a]=Q.hifzAt.split(':').map(Number);h+=`<button class="btn sm ghost" id="hzAtBtn">📍 ${t('hz3.at',qSurahName(s),a)}</button>`}
  h+=`<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm ghost" id="qixBtn">🗂 ${t('qix.btn')}</button><button class="btn sm ghost" id="wr3Btn">📊 ${t('wr3.btn')}</button></div></div>`;
  k.insertAdjacentHTML('beforeend',h);$('#qixBtn').onclick=openQIndex;$('#wr3Btn').onclick=openWirdReport;const hb=$('#hzAtBtn');if(hb)hb.onclick=()=>{const [s,a]=Q.hifzAt.split(':').map(Number);qGoAyah(s,a)}}catch(e){console.error(e)}}}
/* 28. listening to the Quran counts as productivity */
const QLS={start:0,last:0};
setInterval(()=>{const on=QA.playing&&QA.el&&!QA.el.paused,n=Date.now();if(on){if(!QLS.start)QLS.start=n;QLS.last=n;return}
  if(QLS.start&&n-QLS.last>20000){const s=QLS.start,e=QLS.last;QLS.start=0;if(S.settings.qListenTime===false||e-s<6e4)return;if(S.timer&&S.timer.mode==='work')return;addSession(qftCat(),s,e,{src:'listen'});save();try{renderGlass();renderLog()}catch(x){}toast(t('ql.saved',fmtHM(e-s)))}},5000);
/* settings for this block */
function renderD2Set(){const st=S.settings;const a=$('#qEdgeT');if(a)toggle(a,st.qEdgeTap!==false,v=>{st.qEdgeTap=v});const b=$('#qlT');if(b)toggle(b,st.qListenTime!==false,v=>{st.qListenTime=v})}
{hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'post',function(){try{renderD2Set()}catch(e){console.error(e)}})}
/* a double-tap zoom must not also open the page menu */
{const sp=$('#spread');let guardUntil=0;$('#mushaf').addEventListener('touchstart',e=>{if(e.touches.length>1)guardUntil=Date.now()+600},{passive:true,capture:true});
  const _qz=qzApply;qzApply=function(){guardUntil=Date.now()+600;_qz()};const _qr=qzReset;qzReset=function(){guardUntil=Date.now()+600;_qr()};
  sp.addEventListener('click',e=>{if(Date.now()<guardUntil){e.stopImmediatePropagation();e.preventDefault()}},true)}

