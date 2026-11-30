/* ============ 3.197.0 Quran list G: speed, data and quality (88–100) ============ */
/* 88 the side cards and the map are drawn just after the Quran page appears, 89 a lighter hifz map (rows off screen are not laid out),
   90/91 scanned pages kept at the screen's size in a small cache that drops the farthest page first, 92 check downloaded scans and fix
   only the broken pages, 93 Quran sync merges lists entry by entry, 94 a log of Quran changes with undo per line, 95 all Quran settings
   in one window, 96 surah names in Turkish, 98 text-mushaf pages reused when you turn back, 99 «ready offline» check, 100 map filters.
   Prefix qpd. */
const QPD={defer:false,due:false,lru:new Map(),slides:new Map(),flt:null};

/* ---- 88 defer the side (khatma card, today, study, map) by one frame when the Quran page opens ---- */
function qpdRun(){if(!QPD.due)return;QPD.due=false;try{renderQSide()}catch(e){console.error(e)}}
{const _rs=renderQSide;renderQSide=function(){if(QPD.defer){if(!QPD.due){QPD.due=true;requestAnimationFrame(()=>setTimeout(qpdRun,0));setTimeout(qpdRun,160)}return}return _rs.apply(this,arguments)}}
try{hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){try{QPD.defer=v==='quran'&&curView()!=='quran'}catch(e){}})}catch(e){}
try{hookFn('showView',()=>showView,f=>{showView=f},'post',function(){QPD.defer=false})}catch(e){}

/* ---- 90 + 91 scanned pages: a copy at the size the screen needs, in a cache that drops the page farthest from where you read ---- */
const qpdCap=()=>{let lite=false;try{lite=perfTier()!=='full'}catch(e){}return(ANDROID||MOB.matches)?(lite?6:10):(lite?14:24)};
function qpdNeedW(im){const box=im.closest('.qimg')||im.parentElement||im;let w=box.clientWidth||im.clientWidth||0;if(!w)return 0;let z=1;try{z=uiZoom()||1}catch(e){}
  return Math.ceil(w*z*(window.devicePixelRatio||1)/160)*160}
function qpdEvict(){const cap=qpdCap();if(QPD.lru.size<=cap)return;const here=S.quran.pv||S.quran.view||1,shown=new Set($$('#spread img').map(x=>x.src));
  const ks=[...QPD.lru.keys()].filter(k=>!shown.has(QPD.lru.get(k))).sort((a,b)=>Math.abs(+b.split(':')[1]-here)-Math.abs(+a.split(':')[1]-here));
  while(QPD.lru.size>cap&&ks.length){const k=ks.shift();try{URL.revokeObjectURL(QPD.lru.get(k))}catch(e){}QPD.lru.delete(k)}}
function qpdShrink(im,key,W){if(!im.isConnected||!im.naturalWidth||im.naturalWidth<=W*1.25||im.classList.contains('pre'))return;
  try{const sc=W/im.naturalWidth,c=document.createElement('canvas');c.width=W;c.height=Math.round(im.naturalHeight*sc);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);
    c.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),old=im.src;QPD.lru.set(key,u);qpdEvict();
      if(im.isConnected&&!im.classList.contains('pre')){im.src=u;im.dataset.qpd=key;if(old.startsWith('blob:')&&![...QPRE.values()].includes(old)&&![...QPD.lru.values()].includes(old))setTimeout(()=>{try{URL.revokeObjectURL(old)}catch(e){}},1500)}},
      R_PNG(im)?'image/png':'image/webp',0.9)}catch(e){/* a page from another site without permission to read it back: keep it as it is */}}
const R_PNG=im=>{try{return!!(RIWAYAT[S.quran.riwaya]||{}).transparent}catch(e){return false}};
{const _ql=qLoadImg;qLoadImg=function(im,p,r){let f='';try{f=qFilterOf(im)}catch(e){}if(f)return _ql.apply(this,arguments);/* night filter: the 1200-px pre-filtered copy already handles it */
  const W=qpdNeedW(im),key=r+':'+p+':'+W;if(W&&QPD.lru.has(key)){const u=QPD.lru.get(key);QPD.lru.delete(key);QPD.lru.set(key,u);im.decoding='async';im.dataset.qpd=key;im.src=u;return}
  const r_=_ql.apply(this,arguments);if(W){const h=()=>{im.removeEventListener('load',h);(window.requestIdleCallback||(g=>setTimeout(g,80)))(()=>qpdShrink(im,key,W),{timeout:1200})};im.addEventListener('load',h)}return r_}}

/* ---- 92 check the downloaded scans: each page must be a picture that opens; fetch again only the broken ones ---- */
async function qpdCheck(){const r=S.quran.riwaya,R=RIWAYAT[r];if(!R||R.kind!=='img'||!R.cache||QPD.chk)return;QPD.chk={n:0,bad:[],miss:0,stop:false};qpdChkPaint();
  for(let p=1;p<=604&&!QPD.chk.stop;p++){let ok=false,b=null;try{b=await idbGet(qImgKey(r,p))}catch(e){}
    if(!b)QPD.chk.miss++;else{try{const bl=typeof b==='string'?await (await fetch(b)).blob():b;if(bl.size>800){const bm=await createImageBitmap(bl);ok=bm.width>50&&bm.height>50;try{bm.close()}catch(e){}}}catch(e){ok=false}if(!ok)QPD.chk.bad.push(p)}
    QPD.chk.n=p;if(p%8===0)qpdChkPaint()}
  const C=QPD.chk;let fixed=0;if(!C.stop){for(const p of C.bad){try{await idbDel(qImgKey(r,p));if(await qCacheImg(r,p))fixed++}catch(e){}}}
  QPD.chk=null;qpdChkPaint();toast(C.stop?t('qpd.chkStop'):!C.bad.length?(C.miss?t('qpd.chkMiss',C.miss):t('qpd.chkOk')):t('qpd.chkFix',C.bad.length,fixed));
  if(!C.stop&&fixed)try{renderQuran()}catch(e){}}
function qpdChkPaint(){const el=$('#qpdChk');if(!el)return;const C=QPD.chk;el.innerHTML=C?`<small>${esc(t('qpd.chkRun',C.n,C.bad.length))}</small><button class="btn sm ghost" data-qpd="stop">${esc(t('lt.cancel'))}</button>`:`<button class="btn sm ghost" data-qpd="chk">${uicSvg('checkCirc','')} ${esc(t('qpd.chkBtn'))}</button>`;
  el.querySelectorAll('[data-qpd]').forEach(b=>b.onclick=()=>{if(b.dataset.qpd==='stop'){if(QPD.chk)QPD.chk.stop=true}else qpdCheck()})}
{const _db=qDlBlock;qDlBlock=function(){const h=_db.apply(this,arguments);try{const r=S.quran.riwaya;if(!h||!(S.quran.dl&&S.quran.dl[r])||qDl)return h;return h.replace(/<\/div>$/,`<span class="qpdchk" id="qpdChk"></span></div>`)}catch(e){return h}}}
try{hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){try{qpdChkPaint()}catch(e){}})}catch(e){}

/* ---- 93 sync: inside the Quran record, lists of entries without an id (khatmas, logs) are merged entry by entry ---- */
{const _m3=merge3;let inQ=0;const isQ=v=>isObjV(v)&&Array.isArray(v.memorized)&&'riwaya' in v;
  merge3=function(b,l,r,pr){const top=!inQ&&(isQ(l)||isQ(r));if(top)inQ++;try{
      if(inQ&&Array.isArray(l)&&Array.isArray(r)&&l.length&&r.length&&l.every(isObjV)&&r.every(isObjV)&&!l.every(x=>x.id!=null)&&JS_(l)!==JS_(r)){
        const ba=Array.isArray(b)?b:[],key=x=>JS_(x),bk=new Set(ba.map(key)),lk=new Set(l.map(key)),rk=new Set(r.map(key)),out=[],seen=new Set();
        for(const x of [...l,...r]){const k=key(x);if(seen.has(k))continue;seen.add(k);if(bk.has(k)&&(!lk.has(k)||!rk.has(k)))continue;out.push(x)}
        const tk=x=>x.at||x.d||x.date||x.ts||x.k||'';if(out.some(x=>tk(x)))out.sort((a,c)=>String(tk(a))<String(tk(c))?-1:String(tk(a))>String(tk(c))?1:0);return out}
      return _m3.apply(this,arguments)}finally{if(top)inQ--}}}

/* ---- 94 a log of Quran changes: memorised / unmarked pages, khatmas, reviews, hifz plan days; undo one line on its own ---- */
function qpdLog(){const Q=S.quran;if(!Array.isArray(Q.qlog))Q.qlog=[];return Q.qlog}
function qpdAdd(k,o){if(QPD.mute)return;const L_=qpdLog();L_.push(Object.assign({id:uid(),at:Date.now(),k},o));if(L_.length>200)L_.splice(0,L_.length-200)}
{const _sm=qSetMem;qSetMem=function(pages,on){const Q=S.quran,M=new Set(Q.memorized||[]),ch=(pages||[]).filter(p=>on?!M.has(p):M.has(p)),mlv={},ma={};
  if(!on)ch.forEach(p=>{if((Q.mlv||{})[p])mlv[p]=Q.mlv[p];if((Q.memAt||{})[p])ma[p]=Q.memAt[p]});const r=_sm.apply(this,arguments);
  try{if(ch.length)qpdAdd(on?'mem':'unmem',{p:ch,mlv,ma})}catch(e){}return r}}
{const _sp=qSetPage;qSetPage=function(){const n0=(S.quran.khatmas||[]).length;const r=_sp.apply(this,arguments);try{const K=S.quran.khatmas||[];if(K.length>n0)qpdAdd('kh',{e:JSON.parse(JSON.stringify(K[K.length-1]))})}catch(e){}return r}}
{const _ra=rvmApply;rvmApply=function(pages,lv){const q=qDay(todayKey()),Q=S.quran,P=[...new Set(pages||[])],snap={rv:q.rv?q.rv.slice():null,review:!!q.review,rvMan:!!q.rvMan,last:{},lv:{}};
  P.forEach(p=>{snap.last[p]=(Q.rvLast||{})[p]||null;if(lv)snap.lv[p]=(Q.mlv||{})[p]||null});const r=_ra.apply(this,arguments);try{if(P.length)qpdAdd('rv',{p:P.sort((a,b)=>a-b),d:todayKey(),snap})}catch(e){}return r}}
{const _hd=hplDone;hplDone=function(){const H=S.quran.hplan,tk=todayKey();if(!H||(H.log||{})[tk])return _hd.apply(this,arguments);const snap={pos:H.pos?{...H.pos}:null,mem:(S.quran.memorized||[]).slice()};
  const r=_hd.apply(this,arguments);try{if((H.log||{})[tk])qpdAdd('hpl',{d:tk,snap,p:(S.quran.memorized||[]).filter(p=>!snap.mem.includes(p))})}catch(e){}return r}}
function qpdUndo(id){const L_=qpdLog(),e=L_.find(x=>x.id===id);if(!e||e.u)return;const Q=S.quran;QPD.mute=true;
  try{if(e.k==='mem')qSetMem(e.p,false);
    else if(e.k==='unmem'){qSetMem(e.p,true);Q.mlv=Q.mlv||{};Object.assign(Q.mlv,e.mlv||{});Q.memAt=Q.memAt||{};Object.assign(Q.memAt,e.ma||{})}
    else if(e.k==='kh'){const K=Q.khatmas||[],i=K.map(x=>JS_(x)).lastIndexOf(JS_(e.e));if(i>=0)K.splice(i,1)}
    else if(e.k==='rv'){const q=qDay(e.d),s=e.snap;if(s.rv)q.rv=s.rv;else delete q.rv;q.review=s.review;if(s.rvMan)q.rvMan=true;else delete q.rvMan;Q.rvLast=Q.rvLast||{};
      for(const p in s.last){if(s.last[p])Q.rvLast[p]=s.last[p];else delete Q.rvLast[p]}for(const p in s.lv){Q.mlv=Q.mlv||{};if(s.lv[p])Q.mlv[p]=s.lv[p];else delete Q.mlv[p]}}
    else if(e.k==='hpl'){const H=Q.hplan;if(H){if(e.snap.pos)H.pos=e.snap.pos;else delete H.pos;if(H.log)delete H.log[e.d]}Q.memorized=e.snap.mem;const q=S.days[e.d]&&S.days[e.d].quran;if(q&&q.hifz){delete q.hifz;delete q.hifzPages}}
    e.u=Date.now();save();try{renderQAll()}catch(er){}toast(t('qpd.undone'))}catch(er){console.error(er);toast(t('toast.saveFail'))}finally{QPD.mute=false}
  if($('#infoBox .qpdlog'))qpdLogOpen()}
function qpdLogTxt(e){const r=x=>{try{return rangesStr(x)}catch(er){return x.join('، ')}};
  if(e.k==='mem')return t('qpd.lMem',r(e.p));if(e.k==='unmem')return t('qpd.lUnmem',r(e.p));if(e.k==='kh')return t('qpd.lKh');if(e.k==='rv')return t('qpd.lRv',r(e.p));if(e.k==='hpl')return e.p&&e.p.length?t('qpd.lHplP',r(e.p)):t('qpd.lHpl');return e.k}
const QPD_IC={mem:'checkCirc',unmem:'undo',kh:'medal',rv:'repeat',hpl:'calendar'};
function qpdLogOpen(){const L_=qpdLog().slice().reverse();
  openInfo(t('qpd.logT'),`<div class="qpdlog">${L_.length?`<p class="muted">${esc(t('qpd.logSub'))}</p>`+L_.map(e=>`<div class="qpdlr${e.u?' u':''}" data-id="${e.id}">${uicSvg(QPD_IC[e.k]||'note','')}<div><b dir="auto">${esc(qpdLogTxt(e))}</b><small>${esc(gShort(new Date(e.at)))} · ${esc(new Date(e.at).toLocaleTimeString(lngLoc(),{hour:'2-digit',minute:'2-digit'}))}${e.u?' · '+esc(t('qpd.wasUndone')):''}</small></div>${e.u?'':`<button class="btn sm ghost" data-qpu="${e.id}">${esc(t('undo'))}</button>`}</div>`).join(''):`<p class="muted">${esc(t('qpd.logNone'))}</p>`}</div>`);
  $$('#infoBox [data-qpu]').forEach(b=>b.onclick=()=>qpdUndo(b.dataset.qpu))}

/* ---- 95 every Quran setting in one window, in groups ---- */
function qpdSetOpen(){const Q=S.quran,an=ANDROID,F=(typeof fdvCpF==='function')?fdvCpF():{tk:true,ref:true};
  const tg=(id,on,lb,ic)=>`<button class="qaopt${on?' on':''}" data-qps="${id}" aria-pressed="${!!on}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><i></i></button>`;
  const v=+Q[qc2NbKey()]||1;
  openInfo(t('qpd.setT'),`<div class="qpdset">
    <section><h4>${uicSvg('book','')} ${esc(t('qpd.sMushaf'))}</h4>
      <label class="qpdrow"><span>${esc(t('set.riwaya'))}</span><select class="in" id="qpsRiw">${Object.keys(RIWAYAT).map(r=>`<option value="${r}" ${r===Q.riwaya?'selected':''}>${esc(riwName(r))}</option>`).join('')}</select></label>
      <label class="qpdrow"><span>${esc(t('set.div'))}</span><select class="in" id="qpsDiv"><option value="juz" ${Q.div!=='hizb'?'selected':''}>${esc(t('q.divJuz'))}</option><option value="hizb" ${Q.div==='hizb'?'selected':''}>${esc(t('q.divHizb'))}</option></select></label>
      <label class="qpdrow"><span>${esc(t(Q.dark?'qc2.nb':'qc2.nbD'))}</span><span class="qpdrng"><input type="range" id="qpsBr" min="0.5" max="1.4" step="0.05" value="${v}"><em>${Math.round(v*100)}%</em></span></label>
      <div class="qaopts">${tg('dark',!!Q.dark,'qpd.night','moon')}${tg('tk',F.tk,'fdv.cpTk','text')}${tg('ref',F.ref,'fdv.cpRef','bookmark')}</div></section>
    <section><h4>${uicSvg('target','')} ${esc(t('qpd.sWird'))}</h4>
      <label class="qpdrow"><span>${esc(t('qpd.wirdN'))}</span><input class="in num" type="number" min="1" max="604" id="qpsWird" value="${+Q.wird||5}"></label>
      <div class="qaopts">${tg('wStop',Q.wStop!==false,'qpd.wStop','flag')}</div>
      <div class="row qpdbtns"><button class="btn sm" data-qpo="khe">${uicSvg('gear','')} ${esc(t('khe.btn'))}</button><button class="btn sm ghost" data-qpo="kh">${uicSvg('calendar','')} ${esc(t('fdv.kKh'))}</button></div></section>
    <section><h4>${uicSvg('brain','')} ${esc(t('qpd.sHifz'))}</h4>
      <label class="qpdrow"><span>${esc(t('qpd.revN'))}</span><input class="in num" type="number" min="1" max="60" id="qpsRev" value="${+Q.review||5}"></label>
      <label class="qpdrow"><span>${esc(t('qpd.rpGoal'))}</span><input class="in num" type="number" min="0" max="100" id="qpsRp" value="${qrpGoal()}"></label>
      <div class="qaopts">${tg('dcy',Q.dcy!==false,'hzd.dcyLg','hourglass')}${tg('cb',!!S.settings.cb,'hzd.cb','palette')}${tg('memPer',!!Q.memPer,'hzd.riw','books')}${an&&typeof fdvHnOk==='function'&&fdvHnOk()?tg('hzNtf',Q.hzNtf!==false,'fdv.hnSw','bell'):''}</div>
      <div class="row qpdbtns"><button class="btn sm" data-qpo="hub">${uicSvg('brain','')} ${esc(t('hzd.t'))}</button><button class="btn sm ghost" data-qpo="plan">${uicSvg('calendar','')} ${esc(t('hpl.t'))}</button></div></section>
    <section><h4>${uicSvg('bell','')} ${esc(t('qpd.sRem'))}</h4><p class="muted">${esc(t('qpd.remSub'))}</p><div class="row qpdbtns"><button class="btn sm" data-qpo="rem">${uicSvg('alarm','')} ${esc(t('qpd.remGo'))}</button></div>
      ${an&&typeof fdvDndOk==='function'&&fdvDndOk()?`<div class="qaopts">${tg('fsDnd',!!Q.fsDnd,'fdv.dndSw','bellOff')}</div>`:''}</section>
    <section><h4>${uicSvg('save','')} ${esc(t('qpd.sData'))}</h4><div class="row qpdbtns"><button class="btn sm" data-qpo="off">${uicSvg('download','')} ${esc(t('qpd.offT'))}</button><button class="btn sm ghost" data-qpo="log">${uicSvg('undo','')} ${esc(t('qpd.logT'))}</button></div></section></div>`);
  const b=$('#infoBox');b.classList.add('qpdbox');
  $('#qpsRiw').onchange=e=>{qSetRiwaya(e.target.value);qpdSetOpen()};$('#qpsDiv').onchange=e=>{qSetDiv(e.target.value);qpdSetOpen()};
  const br=$('#qpsBr');br.oninput=()=>{S.quran[qc2NbKey()]=+br.value;document.documentElement.style.setProperty('--qnb',br.value);br.nextElementSibling.textContent=Math.round(br.value*100)+'%';try{qc2NbApply()}catch(e){}};br.onchange=()=>save();
  const num=(id,f)=>{const el=$('#'+id);el.onchange=()=>{const n=Math.round(+el.value);if(!isFinite(n))return;f(n);save();try{renderQAll()}catch(e){}}};
  num('qpsWird',n=>{S.quran.wird=Math.max(1,Math.min(604,n))});num('qpsRev',n=>{S.quran.review=Math.max(1,Math.min(60,n))});num('qpsRp',n=>{S.quran.rpGoal=Math.max(0,Math.min(100,n))});
  b.querySelectorAll('[data-qps]').forEach(x=>x.onclick=()=>{const k=x.dataset.qps,Q2=S.quran;
    if(k==='dark'){const d=$('#qDark');if(d)d.click();else Q2.dark=!Q2.dark}else if(k==='tk'||k==='ref'){const o=Q2.cpF=Object.assign({},F);o[k]=!o[k]}
    else if(k==='wStop'){if(Q2.wStop===false)delete Q2.wStop;else Q2.wStop=false}else if(k==='dcy'){Q2.dcy=Q2.dcy===false;try{renderQMap()}catch(e){}}
    else if(k==='cb'){S.settings.cb=!S.settings.cb;try{applyLook2()}catch(e){}}else if(k==='memPer'){try{hzdPerSet(!Q2.memPer)}catch(e){}}
    else if(k==='hzNtf'){Q2.hzNtf=Q2.hzNtf===false?undefined:false;if(Q2.hzNtf===undefined)delete Q2.hzNtf;try{FDV.hn='';fdvHnPush(true)}catch(e){}}
    else if(k==='fsDnd'){Q2.fsDnd=!Q2.fsDnd;try{if(Q2.fsDnd&&!fdvDndGranted())window.ThabatAndroid.dndOpen()}catch(e){}}
    save();try{renderQAll()}catch(e){}qpdSetOpen()});
  b.querySelectorAll('[data-qpo]').forEach(x=>x.onclick=()=>{const k=x.dataset.qpo;if(k==='khe')kheOpen();else if(k==='kh')qc1KhOpen();else if(k==='hub')hzdOpen();else if(k==='plan')hplOpen();else if(k==='off')qpdOffOpen();else if(k==='log')qpdLogOpen();
    else if(k==='rem'){closeInfo2();showView('set');setTimeout(()=>{const f=$('#qRemHA');const fl=f&&f.closest('.field');if(fl){const det=fl.closest('details');if(det)det.open=true;fl.scrollIntoView({block:'center',behavior:'smooth'});fl.classList.add('qpdflash');setTimeout(()=>fl.classList.remove('qpdflash'),1800)}},350)}})}
{hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(){try{const b=$('#infoBox');if(b)b.classList.remove('qpdbox')}catch(e){}})}
/* where to find it: the hifz hub, the wird tools and the Settings page (beside the riwaya) */
try{hookFn('hzdOpen',()=>hzdOpen,f=>{hzdOpen=f},'post',function(){try{const gr=$('#infoBox .hzdgrid');if(!gr||gr.querySelector('[data-qpd]'))return;
  gr.insertAdjacentHTML('beforeend',`<button class="hzdtile" data-qpd="log">${uicSvg('undo','')}<b>${esc(t('qpd.logT'))}</b><small>${esc(t('qpd.logTile'))}</small></button><button class="hzdtile" data-qpd="set">${uicSvg('gear','')}<b>${esc(t('qpd.setT'))}</b><small>${esc(t('qpd.setTile'))}</small></button>`);
  gr.querySelector('[data-qpd=log]').onclick=qpdLogOpen;gr.querySelector('[data-qpd=set]').onclick=qpdSetOpen}catch(e){console.error(e)}})}catch(e){}
try{hookFn('kheOpen',()=>kheOpen,f=>{kheOpen=f},'post',function(){try{const b=$('#infoBox');if(!b||b.querySelector('.qpdkhe'))return;
  const host=b.querySelector('.infob')||b;host.insertAdjacentHTML('beforeend',`<div class="row qpdkhe"><button class="btn sm ghost" data-qpd="set">${uicSvg('gear','')} ${esc(t('qpd.setT'))}</button></div>`);host.querySelector('.qpdkhe [data-qpd=set]').onclick=qpdSetOpen}catch(e){}})}catch(e){}
try{hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'post',function(){try{const r=$('#qRiwSet');const fl=r&&r.closest('.field');if(!fl||$('#qpdSetRow'))return;
  fl.insertAdjacentHTML('beforebegin',`<div class="field" id="qpdSetRow"><div><label>${esc(t('qpd.setT'))}</label><small>${esc(t('qpd.setTile'))}</small></div><button class="btn sm" id="qpdSetB">${uicSvg('gear','')} ${esc(t('qpd.open'))}</button></div>`);$('#qpdSetB').onclick=qpdSetOpen}catch(e){}})}catch(e){}

/* ---- 96 surah names in the reader's language (Turkish; English and Arabic were already there) ---- */
const QPD_TR=['Fâtiha','Bakara','Âl-i İmrân','Nisâ','Mâide','En\'âm','A\'râf','Enfâl','Tevbe','Yûnus','Hûd','Yûsuf','Ra\'d','İbrâhîm','Hicr','Nahl','İsrâ','Kehf','Meryem','Tâhâ','Enbiyâ','Hac','Mü\'minûn','Nûr','Furkân','Şuarâ','Neml','Kasas','Ankebût','Rûm','Lokmân','Secde','Ahzâb','Sebe\'','Fâtır','Yâsîn','Sâffât','Sâd','Zümer','Mü\'min','Fussilet','Şûrâ','Zuhruf','Duhân','Câsiye','Ahkâf','Muhammed','Fetih','Hucurât','Kâf','Zâriyât','Tûr','Necm','Kamer','Rahmân','Vâkıa','Hadîd','Mücâdele','Haşr','Mümtehine','Saf','Cuma','Münâfikûn','Teğâbün','Talâk','Tahrîm','Mülk','Kalem','Hâkka','Meâric','Nûh','Cin','Müzzemmil','Müddessir','Kıyâme','İnsân','Mürselât','Nebe\'','Nâziât','Abese','Tekvîr','İnfitâr','Mutaffifîn','İnşikâk','Bürûc','Târık','A\'lâ','Gâşiye','Fecr','Beled','Şems','Leyl','Duhâ','İnşirâh','Tîn','Alak','Kadr','Beyyine','Zilzâl','Âdiyât','Kâria','Tekâsür','Asr','Hümeze','Fîl','Kureyş','Mâûn','Kevser','Kâfirûn','Nasr','Tebbet','İhlâs','Felak','Nâs'];
const QPD_EN=QS.map(x=>x[1]);
function qpdNames(){const L_=LANG==='tr'&&QPD_TR.length===114?QPD_TR:QPD_EN;QS.forEach((x,i)=>{x[1]=L_[i]})}
qpdNames();setTimeout(qpdNames,0);

/* ---- 98 text mushaf: a page you just turned away from is kept and put back when you turn back (no new layout) ---- */
function qpdSlideKey(sl){const mp=sl&&sl.querySelector('.mp[data-p]');if(!mp||!mp.firstElementChild)return'';const box=mp.parentElement;return mp.dataset.r+':'+mp.dataset.p+':'+box.clientWidth+'x'+box.clientHeight}
{const _sc=qSlideCommit;qSlideCommit=function(d){try{const tr=$('#spread .strack'),R=RIWAYAT[S.quran.riwaya]||{};if(tr&&R.kind==='text'){const gone=d>0?tr.lastElementChild:tr.firstElementChild,k=qpdSlideKey(gone);
    if(k){QPD.slides.set(k,gone);if(QPD.slides.size>4)QPD.slides.delete(QPD.slides.keys().next().value)}}}catch(e){}return _sc.apply(this,arguments)}}
{const _hy=qHydrate;qHydrate=function(root){try{if(root&&root.classList&&root.classList.contains('sslide')&&!(typeof HZD!=='undefined'&&(HZD.fl||HZD.fd))){const mp=root.querySelector('.mp[data-p]');
    if(mp){const box=mp.parentElement,k=mp.dataset.r+':'+mp.dataset.p+':'+box.clientWidth+'x'+box.clientHeight,old=QPD.slides.get(k);
      if(old&&old!==root){const om=old.querySelector('.mp[data-p]');if(om&&om.firstElementChild){mp.style.cssText=om.style.cssText;mp.replaceChildren(...om.childNodes);mp.dataset.qpdk=k;QPD.slides.delete(k);mp.querySelectorAll('.ahl').forEach(x=>x.classList.remove('ahl'))}}}}}catch(e){}
  return _hy.apply(this,arguments)}}
{const _rm=qRenderMP;qRenderMP=function(el){if(el&&el.dataset&&el.dataset.qpdk){const k0=el.dataset.qpdk,box=el.parentElement;delete el.dataset.qpdk;
    if(box&&el.firstElementChild&&k0===el.dataset.r+':'+el.dataset.p+':'+box.clientWidth+'x'+box.clientHeight){try{qb2SecPaint()}catch(e){}return}}return _rm.apply(this,arguments)}}
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'pre',function(){QPD.slides.clear()})}catch(e){}

/* ---- 99 «ready offline»: what the Quran still needs from the internet, and one button for it ---- */
async function qpdOffState(){const Q=S.quran,r=Q.riwaya,R=RIWAYAT[r]||{},out={r,kind:R.kind};
  if(R.kind==='text'){let have=!!QURAN_PACKS[r];if(!have){try{have=!!(await idbGet('qpack-'+r))}catch(e){}}out.text=have}
  if(R.kind==='img'&&R.cache){let n=0;try{const ks=await idbKeys();const pre='qimg:'+r+':';n=ks.filter(k=>String(k).startsWith(pre)).length}catch(e){}out.img=n}
  try{const c=await tfxOffCounts(),k=S.quran.tfsSrc&&S.quran.tfsSrc!=='gharib'?S.quran.tfsSrc:(tfxMain()[0]||'baghawi');out.tfs={k,n:c[k]||0}}catch(e){out.tfs=null}
  return out}
async function qpdOffOpen(){openInfo(t('qpd.offT'),`<div class="qpdoff"><p class="muted">${esc(t('qpd.offSub'))}</p><div id="qpdOffL"><small class="muted">${esc(t('qpd.offWait'))}</small></div></div>`);
  const st=await qpdOffState(),L_=$('#qpdOffL');if(!L_)return;const row=(ok,lb,sub)=>`<div class="qpdor${ok?' ok':''}">${uicSvg(ok?'checkCirc':'download','')}<div><b>${esc(lb)}</b><small>${esc(sub)}</small></div></div>`;let need=0,h='';
  if(st.kind==='text'){h+=row(st.text,t('qpd.oText',riwName(st.r)),st.text?t('qpd.oHave'):t('qpd.oNeed'));if(!st.text)need++}
  if(st.img!=null){const ok=st.img>=604;h+=row(ok,t('qpd.oImg',riwName(st.r)),t('qpd.oPages',st.img));if(!ok)need++}
  if(st.tfs){const ok=st.tfs.n>=114;h+=row(ok,t('qpd.oTfs',tfsName(st.tfs.k)),t('qpd.oSur',st.tfs.n));if(!ok)need++}
  h+=row(true,t('qpd.oApp'),t('qpd.oAppSub'));
  L_.innerHTML=h+(need?`<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" id="qpdOffGo">${uicSvg('download','')} ${esc(t('qpd.offGo'))}</button></div>`:`<p class="qpdok">${esc(t('qpd.offAll'))}</p>`);
  const go=$('#qpdOffGo');if(go)go.onclick=async()=>{go.disabled=true;closeInfo2();toast(t('qpd.offStart'));
    try{if(st.kind==='text'&&!st.text)await qLoadPack(st.r)}catch(e){toast(t('qpd.offFail'))}
    try{if(st.img!=null&&st.img<604)await qDownloadAll()}catch(e){}
    try{if(st.tfs&&st.tfs.n<114)await tfxDl(st.tfs.k)}catch(e){}
    toast(t('qpd.offDone'))}}
/* ---- 100 hifz map filters: not reviewed for N days, never recited to a teacher, weak ---- */
function qpdFltMatch(p,f){const Q=S.quran;if(f==='old'){const l=(Q.rvLast||{})[p]||(Q.memAt||{})[p];if(!l)return true;return(keyToDate(todayKey())-keyToDate(l))/864e5>=(+Q.fltN||14)}
  if(f==='ts'){return!qc1TsLast()[p]}if(f==='weak'){const l=mlvOf(p);return l==='weak'||l==='lost'||(qhsGet(p)>0&&qhsGet(p)<=2)}return false}
function qpdFltPaint(){const hm=$('#hmap');if(!hm)return;const f=QPD.flt,M=new Set(S.quran.memorized||[]);let n=0;const ts=f==='ts'?qc1TsLast():null;
  hm.classList.toggle('qpdf',!!f);hm.querySelectorAll('.hc[data-p]').forEach(el=>{const p=+el.dataset.p;const hit=!!f&&M.has(p)&&(f==='ts'?!ts[p]:qpdFltMatch(p,f));el.classList.toggle('qpdhit',hit);if(hit)n++});
  const c=$('#qpdFltN');if(c)c.textContent=f?t('qpd.fN',n):''}
function qpdFltBar(){const hm=$('#hmap');if(!hm||!(S.quran.memorized||[]).length){$('#qpdFlt')?.remove();return}let bar=$('#qpdFlt');
  const anc=hm.parentElement.classList.contains('qmdw')?hm.parentElement:hm;   /* 3.198: above the map and its side panel, never beside them */
  if(!bar){anc.insertAdjacentHTML('beforebegin','<div class="qpdflt" id="qpdFlt" role="group"></div>');bar=$('#qpdFlt')}else if(bar.nextElementSibling!==anc)anc.before(bar);const f=QPD.flt,N=+S.quran.fltN||14;
  bar.setAttribute('aria-label',t('qpd.fT'));
  bar.innerHTML=`<small>${uicSvg('search','')}</small><button class="fdvch${f==='old'?' on':''}" data-qf="old">${esc(t('qpd.fOld',N))}</button>${f==='old'?`<select class="in" id="qpdFltNs" aria-label="${esc(t('qpd.fDays'))}">${[7,14,30,60].map(x=>`<option value="${x}" ${x===N?'selected':''}>${x}</option>`).join('')}</select>`:''}<button class="fdvch${f==='ts'?' on':''}" data-qf="ts">${esc(t('qpd.fTs'))}</button><button class="fdvch${f==='weak'?' on':''}" data-qf="weak">${esc(t('qpd.fWeak'))}</button><b id="qpdFltN"></b>`;
  bar.querySelectorAll('[data-qf]').forEach(b=>b.onclick=()=>{QPD.flt=QPD.flt===b.dataset.qf?null:b.dataset.qf;qpdFltBar();qpdFltPaint()});
  const s=$('#qpdFltNs');if(s)s.onchange=()=>{S.quran.fltN=+s.value;save();qpdFltBar();qpdFltPaint()}}
try{hookFn('renderQMap',()=>renderQMap,f=>{renderQMap=f},'post',function(){try{qpdFltBar();qpdFltPaint()}catch(e){console.error(e)}})}catch(e){}
