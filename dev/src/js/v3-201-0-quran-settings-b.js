/* ============ 3.201.0 Quran settings list B (dev/lists/2026-11-30-quran-settings-list.md 16–29): display and the mushaf ============ */
/* All new values live in S.quran.vw (one object, so «this device only» can keep it apart), except the page turn (S.quran.turn, now
   '' slide | 'paper' | 'none') and the screen-on time (S.settings.qKoMin, minutes after the last touch; 0 = while the mushaf is open).
   16 localStorage thabat.qdev = '1': the display values (QBV_DEVQ of S.quran, QBV_DEVS of S.settings) stay on this device; the sync sees
      the last synced values for them, and a merge never overwrites the device's own.
   17 vw.light '' manual | 'app' follows the app's light/dark look | 'night' night from Maghrib to Fajr (a manual switch ends it)
   18 vw.open '' last place | 'wird' your «here» page | 'hifz' today's hifz portion — when the mushaf is opened from elsewhere
   19 turn 'none': no animation at all  20 vw.swRev: a swipe the other way turns to the next page
   21 vw.edge '' 18 % | 'n' 10 % | 'w' 30 % of the page width for the edge taps  22 vw.hd / vw.ft = false hide the page header / footer
   23 vw.num '' as now | 'ar' ٣٤ | 'lat' 34 for the page numbers, headers and the full-screen line (never the Quran text)
   24 vw.selC colour, vw.selM '' fill and outline | 'shade' fill only | 'line' outline or underline only, vw.selW 1–3 px
   25 vw.dim '' medium | 'l' light | 's' strong   26 vw.fs = ['pg','clk','wird'] shown all the time in full screen
   27 the screen stays on N minutes after the last touch   28 vw.sc 'auto': a small surah card when a surah starts on the page
   29 vw.marg = false hides the page-edge marks and the juz / hizb label of the header. */
Object.assign(UIC_P,{xClose:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'});
const QBV={flip:false,act:Date.now(),koOff:false,leftPv:null,scSeen:new Set(),scT:0,x0:0,y0:0,t0:0,mv:false};
const QBV_DEVQ=['dark','dBr','nBr','frame','turn','disp','vw'],QBV_DEVS=['qKeepOn','qKoMin','qEdgeTap'];
const QBV_COL={gold:'#e0a800',blue:'#3d8bff',green:'#22a35a',rose:'#e0457b',violet:'#8a5cf6'};
function qbvV(){const Q=S.quran;if(!Q.vw||typeof Q.vw!=='object')Q.vw={};return Q.vw}
function qbvDev(){try{return localStorage.getItem('thabat.qdev')==='1'}catch(e){return false}}

/* ---- 16 this device only ---- */
{const _r=syRecs;syRecs=function(){const R=_r.apply(this,arguments);try{if(!qbvDev())return R;const B=syBase()||{};
  const mask=(rec,keys)=>{if(!R[rec])return;const b=B[rec]||{};keys.forEach(k=>{if(k in b)R[rec][k]=JSON.parse(JSON.stringify(b[k]));else delete R[rec][k]})};
  mask('quran',QBV_DEVQ);mask('settings',QBV_DEVS)}catch(e){}return R}}
{const _s=sySetRec;sySetRec=function(k,v){if(!qbvDev()||(k!=='quran'&&k!=='settings'))return _s.apply(this,arguments);
  const keys=k==='quran'?QBV_DEVQ:QBV_DEVS,src=k==='quran'?S.quran:S.settings,keep={};keys.forEach(x=>{if(src&&x in src)keep[x]=src[x]});
  const r=_s.apply(this,arguments);const dst=k==='quran'?S.quran:S.settings;if(dst)keys.forEach(x=>{if(x in keep)dst[x]=keep[x];else delete dst[x]});return r}}

/* ---- 17 automatic light ---- */
function qbvNightNow(){try{const T=prayerTimes(keyToDate(todayKey())),n=Date.now();return n>=T.maghrib||n<T.fajr}catch(e){return false}}
function qbvLight(){const V=qbvV(),Q=S.quran;if(!V.light)return false;const want=V.light==='app'?!document.documentElement.classList.contains('mode-light'):qbvNightNow();
  if(!!Q.dark===want)return false;Q.dark=want;save();return true}
{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'pre',function(){try{qbvLight()}catch(e){}})}
{hookFn('applyTheme',()=>applyTheme,f=>{applyTheme=f},'post',function(){try{if(qbvLight()&&curView()==='quran')renderQuran()}catch(e){}})}
setInterval(()=>{try{if(qbvLight()&&curView()==='quran')renderQuran()}catch(e){}},60000);
/* a manual switch of the light ends the automatic one */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#qDark,#qFsDark,[data-qps="dark"]');if(!b)return;const V=qbvV();if(!V.light)return;delete V.light;save();toast(t('qbv.lightMan'))},true);

/* ---- 18 where the mushaf opens ---- */
function qbvOpenAt(){const Q=S.quran,V=qbvV();
  if(V.open==='wird')return Q.page||qStart();
  if(V.open==='hifz'){try{if(Q.hplan){const L=hplToday();if(L&&L[0]&&L[0].p)return L[0].p}}catch(e){}return 0}
  return 0}
{hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){try{const cur=curView(),Q=S.quran;
  if(cur==='quran'&&v!=='quran'){QBV.leftPv=Q.pv||Q.view||1;return}
  if(v!=='quran'||cur==='quran'||!qbvV().open)return;
  /* only when nothing else chose a page on the way in (a search result, a link, «open» on a card keep theirs) */
  if(QBV.leftPv!=null&&(Q.pv||Q.view||1)!==QBV.leftPv)return;
  const p=qbvOpenAt();if(p>=1&&p<=604)qShowSilent(p)}catch(e){}})}

/* ---- 19 no animation, 20 the swipe the other way ---- */
{const m=$('#mushaf');
  m.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;QBV.x0=e.touches[0].clientX;QBV.y0=e.touches[0].clientY;QBV.t0=Date.now();QBV.mv=false},{passive:true,capture:true});
  m.addEventListener('touchmove',e=>{const c=e.touches[0];if(c&&(Math.abs(c.clientX-QBV.x0)>10||Math.abs(c.clientY-QBV.y0)>10))QBV.mv=true},{passive:true,capture:true});
  m.addEventListener('touchend',e=>{const c=e.changedTouches[0];if(!c)return;const dx=c.clientX-QBV.x0,dy=c.clientY-QBV.y0;
    QBV.flip=!!qbvV().swRev&&Math.abs(dx)>25&&Math.abs(dx)>Math.abs(dy);if(QBV.flip)setTimeout(()=>{QBV.flip=false},0);
    qbvEdge(e,c)},{passive:false,capture:true})}
{const _go=qSlideGo;qSlideGo=function(dir){if(QBV.flip){QBV.flip=false;dir=-dir}const Q=S.quran,tr=$('#spread .strack'),cur=Q.pv||Q.view||1;
  if(Q.turn==='none'&&tr&&!((dir>0&&cur>=604)||(dir<0&&cur<=1))){clearTimeout(qSlideGo._t);qSlideCommit(dir);return}
  const r=_go.call(this,dir);
  /* reversed track (row-reverse): the next page sits on the other side, so the slide goes to the other end */
  if(tr&&qbvV().swRev){const s=tr.style.transform;if(/translate3d\(0%/.test(s))tr.style.transform='translate3d(-66.6667%,0,0)';else if(/-66\.6667%/.test(s))tr.style.transform='translate3d(0%,0,0)'}
  return r}}
{const _st=qStep;qStep=function(d){if(QBV.flip){QBV.flip=false;d=-d}const r=_st.call(this,d);
  if(S.quran.turn==='none'){const sp=$('#spread');try{if(sp&&sp.getAnimations)sp.getAnimations({subtree:true}).forEach(a=>a.cancel())}catch(e){}}return r}}

/* ---- 21 width of the edge taps (the default 18 % stays with the old handler) ---- */
function qbvEdge(e,c){const V=qbvV();if(!V.edge||S.settings.qEdgeTap===false)return;if(QBV.mv||Date.now()-QBV.t0>350||(typeof QZ!=='undefined'&&QZ.s>1.01))return;
  const sp=$('#spread');if(!sp||!sp.classList.contains('one'))return;if(e.target.closest('button,a,.qbtn,.qmark,input,select'))return;
  const r=sp.getBoundingClientRect(),x=c.clientX,y=c.clientY;if(y<r.top||y>r.bottom)return;const w=r.width*(V.edge==='n'?.1:.3),w0=r.width*.18;
  if(x<r.left+w){e.preventDefault();e.stopImmediatePropagation();qStep(1)}
  else if(x>r.right-w){e.preventDefault();e.stopImmediatePropagation();qStep(-1)}
  else if(x<r.left+w0||x>r.right-w0)e.stopImmediatePropagation()}

/* ---- 22–25, 29 classes and colours on the mushaf; 23 numerals ---- */
function qbvApply(){const m=$('#mushaf');if(!m)return;const V=qbvV(),sp=$('#spread');
  m.classList.toggle('qbv-nohd',V.hd===false);m.classList.toggle('qbv-noft',V.ft===false);m.classList.toggle('qbv-nomarg',V.marg===false);
  m.classList.toggle('qbv-sc',!!QBV_COL[V.selC]);if(QBV_COL[V.selC])m.style.setProperty('--qbsc',QBV_COL[V.selC]);else m.style.removeProperty('--qbsc');
  m.classList.toggle('qbv-shade',V.selM==='shade');m.classList.toggle('qbv-line',V.selM==='line');m.style.setProperty('--qbsw',(+V.selW||2)+'px');
  m.classList.toggle('qbv-dl',V.dim==='l');m.classList.toggle('qbv-ds',V.dim==='s');
  if(sp)sp.classList.toggle('qbvrev',!!V.swRev);
  qbvNumAll(m);qbvFsPaint()}
function qbvNum(s){const V=qbvV();s=String(s);if(V.num==='ar')return s.replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);if(V.num==='lat')return s.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));return s}
function qbvNumAll(root){if(!qbvV().num||!root)return;root.querySelectorAll('.qpage .qn,.qpage .qh>span:last-child,#qFsPg').forEach(el=>{
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const v=qbvNum(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}})}
{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qbvApply();qbvScCheck()}catch(e){console.error(e)}})}
{hookFn('qHydrate',()=>qHydrate,f=>{qHydrate=f},'post',function(root){try{qbvNumAll(root);const sp=$('#spread');if(sp)sp.classList.toggle('qbvrev',!!qbvV().swRev)}catch(e){}})}
{hookFn('qBarUpdate',()=>qBarUpdate,f=>{qBarUpdate=f},'post',function(){try{const p=$('#qFsPg');if(p&&qbvV().num)p.textContent=qbvNum(p.textContent);qbvFsPaint();qbvScCheck()}catch(e){}})}

/* ---- 26 what stays visible in full screen ---- */
function qbvFsPaint(){const V=qbvV(),L=Array.isArray(V.fs)?V.fs:[],on=document.documentElement.classList.contains('qfs')&&curView()==='quran'&&L.length;let el=$('#qbvFs');
  if(!on){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='qbvFs';el.className='qbvfs';el.setAttribute('aria-hidden','true');document.body.append(el)}
  const Q=S.quran,one=MOB.matches||document.documentElement.classList.contains('qfs-one'),cur=one?(Q.pv||Q.view||1):(Q.view||1),parts=[];
  if(L.includes('pg'))parts.push(`<span>${uicSvg('book','')}${esc(qbvNum(cur))}</span>`);
  if(L.includes('clk'))parts.push(`<span>${uicSvg('clock','')}${esc(qbvNum(fmtT(Date.now())))}</span>`);
  if(L.includes('wird')){let s='';try{const q=qDay(todayKey());s=Q.wirdU==='min'?`${qWirdMinOf(q)}/${+Q.wirdM||20}`:`${q.read||0}/${+Q.wird||20}`}catch(e){}if(s)parts.push(`<span>${uicSvg('target','')}${esc(qbvNum(s))}</span>`)}
  el.innerHTML=parts.join('')}
{hookFn('qFs',()=>qFs,f=>{qFs=f},'post',function(){try{qbvFsPaint()}catch(e){}})}
{hookFn('showView',()=>showView,f=>{showView=f},'post',function(){try{qbvFsPaint()}catch(e){}})}
setInterval(()=>{try{if($('#qbvFs'))qbvFsPaint()}catch(e){}},20000);

/* ---- 27 the screen stays on N minutes after the last touch ---- */
/* a plain wrapper: when the time is up the old code must not run first (it would ask for the wake lock again while we release it) */
{const _ko=qkoApply;qkoApply=function(){try{const st=S.settings,min=+st.qKoMin||0;
  if(min&&curView()==='quran'&&st.qKeepOn!==false&&!document.hidden&&Date.now()-QBV.act>min*60000){QBV.koOff=true;
    if(ANDROID){if(andV()>=12)window.ThabatAndroid.keepOn(false)}else if(typeof qWake==='function')qWake(false);return}}catch(e){}
  QBV.koOff=false;return _ko.apply(this,arguments)}}
document.addEventListener('visibilitychange',()=>setTimeout(()=>{try{qkoApply()}catch(e){}},0));
{const act=()=>{QBV.act=Date.now();if(QBV.koOff)try{qkoApply()}catch(e){}};['touchstart','pointerdown','keydown','wheel'].forEach(ev=>document.addEventListener(ev,act,{passive:true,capture:true}))}
setInterval(()=>{try{const min=+S.settings.qKoMin||0;if(min&&!QBV.koOff&&curView()==='quran'&&Date.now()-QBV.act>min*60000)qkoApply()}catch(e){}},20000);

/* ---- 28 a small surah card when a surah starts on the page ---- */
function qbvScCheck(){if(qbvV().sc!=='auto'||curView()!=='quran'||document.querySelector('.modal.on'))return;const Q=S.quran,one=!!$('#spread .strack'),ps=one?[Q.pv||Q.view||1]:[Q.view||1,(Q.view||1)+1];
  for(const p of ps){const i=QS.findIndex((x,k)=>x[2]===p&&!QBV.scSeen.has(k+1));if(i>=0){QBV.scSeen.add(i+1);qbvScShow(i+1);return}}}
function qbvScShow(s){const i=s-1,q=QS[i];if(!q)return;let el=$('#qbvSc');if(el)el.remove();clearTimeout(QBV.scT);
  const mk=typeof SURMETA!=='undefined'&&SURMETA.ty[i]==='k',ay=typeof SURMETA!=='undefined'?SURMETA.ay[i]:'';
  el=document.createElement('div');el.id='qbvSc';el.className='qbvsc';el.setAttribute('role','status');
  el.innerHTML=`<b>${esc(LANG==='ar'?'سورة '+q[0]:q[1])}</b><small>${esc(t(mk?'qa.makki':'qa.madani'))}${ay?' · '+esc(t('qbv.scAy',qbvNum(ay))):''}</small><button type="button" class="btn sm ghost" data-m>${esc(t('qbv.scMore'))}</button><button type="button" class="btn sm ghost qbvx" data-x aria-label="${esc(t('lt.cancel'))}">${uicSvg('xClose','')}</button>`;
  /* at the top edge of the page: the bottom has the Quran bar, the «back to page» pill and the tab bar */
  try{const sp=$('#spread'),zu=uiZoom()||1,top=sp?sp.getBoundingClientRect().top/zu:80;el.style.top=Math.max(10,Math.round(top+10))+'px'}catch(e){}
  document.body.append(el);
  const close=()=>{clearTimeout(QBV.scT);el.classList.add('out');setTimeout(()=>el.remove(),260)};
  el.querySelector('[data-m]').onclick=()=>{close();try{qaSurCard(s)}catch(e){}};el.querySelector('[data-x]').onclick=close;
  QBV.scT=setTimeout(close,7000)}
{hookFn('showView',()=>showView,f=>{showView=f},'post',function(v){if(v!=='quran'){const el=$('#qbvSc');if(el)el.remove()}})}

/* ---- the rows in the Quran settings window (mushaf section) ---- */
function qbvRowsHTML(){const Q=S.quran,V=qbvV(),st=S.settings;
  const opt=(arr,cur)=>arr.map(([v,k])=>`<option value="${v}" ${String(cur??'')===String(v)?'selected':''}>${esc(t(k))}</option>`).join('');
  const sel=(k,lb,arr,cur)=>`<label class="qpdrow" data-qbv="${k}"><span>${esc(t(lb))}</span><select class="in" data-qbvs="${k}">${opt(arr,cur)}</select></label>`;
  const chip=(k,ic,lb,on)=>`<button type="button" class="qaopt${on?' on':''}" data-qbv="${k}" aria-pressed="${!!on}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><i></i></button>`;
  const fs=Array.isArray(V.fs)?V.fs:[],ko=st.qKeepOn===false?'sys':String(+st.qKoMin||0);
  return`<div class="qbvblk">
    <h5 class="qbvh">${esc(t('qbv.hPage'))}</h5>
    ${sel('light','qbv.light',[['','qbv.lMan'],['app','qbv.lApp'],['night','qbv.lNight']],V.light||'')}
    ${sel('num','qbv.num',[['','qbv.nDef'],['ar','qbv.nAr'],['lat','qbv.nLat']],V.num||'')}
    <div class="qaopts">${chip('hd','text','qbv.hd',V.hd!==false)}${chip('ft','hash','qbv.ft',V.ft!==false)}${chip('marg','bookmark','qbv.marg',V.marg!==false)}</div>
    ${sel('sc','qbv.sc',[['','qbv.scTap'],['auto','qbv.scAuto']],V.sc||'')}
    <h5 class="qbvh">${esc(t('qbv.hMove'))}</h5>
    ${sel('open','qbv.open',[['','qbv.oLast'],['wird','qbv.oWird'],['hifz','qbv.oHifz']],V.open||'')}
    ${sel('turn','qbv.turn',[['','qbv.tSlide'],['paper','qbv.tPaper'],['none','qbv.tNone']],Q.turn||'')}
    ${sel('edge','qbv.edge',[['n','qbv.eN'],['','qbv.eM'],['w','qbv.eW']],V.edge||'')}
    <div class="qaopts">${chip('swRev','arrowsH','qbv.swRev',!!V.swRev)}</div>
    <h5 class="qbvh">${esc(t('qbv.hSel'))}</h5>
    <div class="qpdrow" data-qbv="selC"><span>${esc(t('qbv.selC'))}</span><span class="qbvsw" role="radiogroup" aria-label="${esc(t('qbv.selC'))}"><button type="button" class="qbvc qbvc0${QBV_COL[V.selC]?'':' on'}" data-qbvc="" role="radio" aria-checked="${!QBV_COL[V.selC]}" title="${esc(t('qbv.cDef'))}" aria-label="${esc(t('qbv.cDef'))}"></button>${Object.keys(QBV_COL).map(c=>`<button type="button" class="qbvc${V.selC===c?' on':''}" data-qbvc="${c}" role="radio" aria-checked="${V.selC===c}" style="--c:${QBV_COL[c]}" title="${esc(t('qbv.c.'+c))}" aria-label="${esc(t('qbv.c.'+c))}"></button>`).join('')}</span></div>
    ${sel('selM','qbv.selM',[['','qbv.mBoth'],['shade','qbv.mShade'],['line','qbv.mLine']],V.selM||'')}
    ${sel('selW','qbv.selW',[['1','qbv.w1'],['2','qbv.w2'],['3','qbv.w3']],String(+V.selW||2))}
    ${sel('dim','qbv.dim',[['l','qbv.dL'],['','qbv.dM'],['s','qbv.dS']],V.dim||'')}
    <h5 class="qbvh">${esc(t('qbv.hScreen'))}</h5>
    <div class="qpdrow qbvfsrow" data-qbv="fs"><span>${esc(t('qbv.fs'))}</span></div>
    <div class="qaopts">${chip('fs:pg','book','qbv.fsPg',fs.includes('pg'))}${chip('fs:clk','clock','qbv.fsClk',fs.includes('clk'))}${chip('fs:wird','target','qbv.fsWird',fs.includes('wird'))}</div>
    ${sel('ko','qbv.ko',[['0','qbv.koAlw'],['2','qbv.ko2'],['5','qbv.ko5'],['10','qbv.ko10'],['20','qbv.ko20'],['sys','qbv.koSys']],ko)}
    <h5 class="qbvh">${esc(t('qbv.hDev'))}</h5>
    <div class="qaopts">${chip('dev','phone','qbv.dev',qbvDev())}</div>
    <p class="muted qbvsub">${esc(t('qbv.devSub'))}</p></div>`}
function qbvSet(k,v){const Q=S.quran,V=qbvV(),st=S.settings,rer=['hd','ft','num','marg','swRev'];
  if(k==='turn'){if(v)Q.turn=v;else delete Q.turn;try{qaOptsState()}catch(e){}}
  else if(k==='ko'){if(v==='sys')st.qKeepOn=false;else{delete st.qKeepOn;if(+v)st.qKoMin=+v;else delete st.qKoMin}QBV.act=Date.now();try{qkoApply()}catch(e){}}
  else if(k==='dev'){try{localStorage.setItem('thabat.qdev',v?'1':'0')}catch(e){}}
  else if(k.startsWith('fs:')){const x=k.slice(3),L=(Array.isArray(V.fs)?V.fs:[]).filter(y=>y!==x);if(v)L.push(x);if(L.length)V.fs=L;else delete V.fs}
  else if(k==='selW'){if(+v===2)delete V.selW;else V.selW=+v}
  else if(['hd','ft','marg'].includes(k)){if(v)delete V[k];else V[k]=false}
  else{if(v)V[k]=v;else delete V[k]}
  if(!Object.keys(V).length)delete Q.vw;
  save();
  if(k==='light'){qbvLight();if(curView()==='quran')renderQuran()}
  else if(rer.includes(k)&&curView()==='quran')renderQuran();else qbvApply()}
function qbvBind(blk){
  blk.querySelectorAll('[data-qbvs]').forEach(s=>s.onchange=()=>{qbvSet(s.dataset.qbvs,s.value);qpdSetOpen()});
  blk.querySelectorAll('.qaopt[data-qbv]').forEach(b=>b.onclick=()=>{const k=b.dataset.qbv,on=b.getAttribute('aria-pressed')!=='true';qbvSet(k,on);qpdSetOpen()});
  blk.querySelectorAll('[data-qbvc]').forEach(b=>b.onclick=()=>{qbvSet('selC',b.dataset.qbvc);qpdSetOpen()})}
{const _qa=qsaAfter;qsaAfter=function(){try{const set=$('#infoBox .qpdset');if(set&&!set.dataset.qsa&&!set.querySelector('.qbvblk')){
  const mu=[...set.querySelectorAll(':scope>section')].find(s=>{const h=s.querySelector('h4');return h&&h.textContent.includes(t('qpd.sMushaf'))})||set.querySelector(':scope>section');
  if(mu){mu.insertAdjacentHTML('beforeend',qbvRowsHTML());qbvBind(mu.querySelector('.qbvblk'))}}}catch(e){console.error(e)}
  const r=_qa.apply(this,arguments);
  /* the 3.200 paper-turn chip is the «turn» select now */
  try{const c=$('#infoBox .qpdset [data-qsx="turn"]');if(c&&c.classList.contains('qaopt'))c.hidden=true}catch(e){}
  return r}}
{const _d=qsaDefs;qsaDefs=function(){const L=_d.apply(this,arguments),V=qbvV(),st=S.settings,Q=S.quran,clr=k=>()=>{delete V[k];if(!Object.keys(V).length)delete Q.vw;try{qbvApply()}catch(e){}};
  return L.filter(x=>x[0]!=='[data-qsx="turn"]').concat([
  ['[data-qbv="light"]',()=>!!V.light,clr('light')],['[data-qbv="num"]',()=>!!V.num,clr('num')],
  ['[data-qbv="hd"]',()=>V.hd===false,clr('hd')],['[data-qbv="ft"]',()=>V.ft===false,clr('ft')],['[data-qbv="marg"]',()=>V.marg===false,clr('marg')],
  ['[data-qbv="sc"]',()=>!!V.sc,clr('sc')],['[data-qbv="open"]',()=>!!V.open,clr('open')],
  ['[data-qbv="turn"]',()=>!!Q.turn,()=>{delete Q.turn;try{qaOptsState()}catch(e){}}],
  ['[data-qbv="edge"]',()=>!!V.edge,clr('edge')],['[data-qbv="swRev"]',()=>!!V.swRev,clr('swRev')],
  ['[data-qbv="selC"]',()=>!!V.selC,clr('selC')],['[data-qbv="selM"]',()=>!!V.selM,clr('selM')],['[data-qbv="selW"]',()=>V.selW!=null,clr('selW')],
  ['[data-qbv="dim"]',()=>!!V.dim,clr('dim')],['[data-qbv="fs"]',()=>Array.isArray(V.fs)&&V.fs.length>0,clr('fs')],
  ['[data-qbv="ko"]',()=>!!+st.qKoMin,()=>{delete st.qKoMin;try{qkoApply()}catch(e){}}],
  ['[data-qbv="dev"]',()=>qbvDev(),()=>{try{localStorage.setItem('thabat.qdev','0')}catch(e){}}]])}}
{const _i=qsaIndex;qsaIndex=function(){return _i.apply(this,arguments).filter(x=>x[2]!=='[data-qsx="turn"]').concat([
  ['mushaf','qbv.light','[data-qbvs="light"]'],['mushaf','qbv.num','[data-qbvs="num"]'],['mushaf','qbv.hd','[data-qbv="hd"]'],['mushaf','qbv.ft','[data-qbv="ft"]'],
  ['mushaf','qbv.marg','[data-qbv="marg"]'],['mushaf','qbv.sc','[data-qbvs="sc"]'],['mushaf','qbv.open','[data-qbvs="open"]'],['mushaf','qbv.turn','[data-qbvs="turn"]'],
  ['mushaf','qbv.edge','[data-qbvs="edge"]'],['mushaf','qbv.swRev','[data-qbv="swRev"]'],['mushaf','qbv.selC','[data-qbv="selC"]'],['mushaf','qbv.selM','[data-qbvs="selM"]'],
  ['mushaf','qbv.dim','[data-qbvs="dim"]'],['mushaf','qbv.fs','[data-qbv="fs"]'],['mushaf','qbv.ko','[data-qbvs="ko"]'],['mushaf','qbv.dev','[data-qbv="dev"]']])}}
QSA_NEW.push(['[data-qbv="light"]','qbvLight','3.201.0'],['[data-qbv="open"]','qbvOpen','3.201.0'],['[data-qbv="dev"]','qbvDev','3.201.0'],['[data-qbv="fs"]','qbvFs','3.201.0'],['[data-qbv="sc"]','qbvSc','3.201.0']);
