/* ============ 3.194.0 Quran list D: hifz and review (items 36–63) ============
   36 guided session (look / from memory / link, a counter per stage) · 37 first letters · 38 progressive fade · 39 your own mutashabihat
   40 pages fade on the map without review · 41 a quiet notice · 42 a plan with a deadline · 43 the plan adapts · 44 plan templates · 45 warm-up
   46 auto-balance (pause the new) · 47 «how was it?» after review · 48 partial pages on the map · 49 short surahs as a unit · 50 re-memorise lost pages
   51 your best time · 52 a finished juz · 53 what you read in prayer · 54 what to read next in prayer · 55 next tasmi' appointment · 56 grades curve
   57 the map as an image · 58 a map per riwaya · 59 ayah menu buttons · 60 page lock · 61 Space / margin tap = +1 · 62 colour-blind patterns · 63 pinch zoom
   State: S.quran.gsCfg, gsLog, hzT, mts, dcy, dcyD, memS, rvS, rlp, hzJ, hzAch, prLast, tsNx, memPer, memR; plan fields hplan.dl, ro, pause, wu, adAt */
const HZD={gs:null,fl:false,fd:false,lv:0,lvp:0,lock:false,z:1,snap:null};
function hzdDays(k){if(!k)return null;return Math.round((keyToDate(todayKey())-keyToDate(k))/864e5)}
function hzdClose(){const m=$('#infoModal');if(m)m.classList.remove('on')}
function hzdRiwN(r){const R=RIWAYAT[r]||{};return(LANG==='ar'?R.ar:R.en)||R.ar||r}
function hzdMig(){try{if(typeof hplan==='function')hplan()}catch(e){}}
try{hookFn('hplOpen',()=>hplOpen,f=>{hplOpen=f},'pre',hzdMig);hookFn('hplForm',()=>hplForm,f=>{hplForm=f},'pre',hzdMig);hookFn('renderTodayEv',()=>renderTodayEv,f=>{renderTodayEv=f},'pre',hzdMig)}catch(e){}

/* ---------- 60 page lock ---------- */
{const _st=qStep;qStep=function(d){if(HZD.lock){hzdLockMsg();return}return _st.apply(this,arguments)}}
{const _sg=qSlideGo;qSlideGo=function(d){if(HZD.lock){const tr=$('#spread .strack');if(tr){tr.style.transition='transform .25s cubic-bezier(.2,.8,.2,1)';tr.style.transform='translate3d(-33.3333%,0,0)'}hzdLockMsg();return}return _sg.apply(this,arguments)}}
function hzdLockMsg(){const b=$('#hzdLockB');if(b){b.classList.remove('hzdshk');void b.offsetWidth;b.classList.add('hzdshk')}toast(t('hzd.locked'))}
function hzdLockSet(on){HZD.lock=!!on;document.documentElement.classList.toggle('hzdlock',HZD.lock);hzdBtnPaint();toast(t(on?'hzd.lockOn':'hzd.lockOff'))}

/* ---------- toolbar: «تدريب» and the lock chip ---------- */
function hzdBtnPaint(){const b=$('#hzdBtn');if(b){const on=!!(HZD.gs||HZD.fl||HZD.fd);b.classList.toggle('on',on);b.innerHTML=uicSvg('brain','')+'<small>'+esc(t('hzd.btn'))+'</small>'}
  const l=$('#hzdLockB');if(l){l.hidden=!HZD.lock;l.innerHTML=uicSvg('lock','')+'<small>'+esc(t('hzd.unlock'))+'</small>'}}
function hzdEnsureBtn(){if($('#hzdBtn'))return;const after=$('#qrpBtn')||$('#qHideBtn');if(!after)return;
  after.insertAdjacentHTML('afterend','<button class="btn sm ghost qbtool" id="hzdBtn" data-qbl="1"></button><button class="btn sm ghost qbtool on" id="hzdLockB" data-qbl="1" hidden></button>');
  $('#hzdBtn').onclick=()=>setTimeout(hzdOpen,20);$('#hzdLockB').onclick=()=>hzdLockSet(false);hzdBtnPaint()}
try{hookFn('qrpEnsureBtn',()=>qrpEnsureBtn,f=>{qrpEnsureBtn=f},'post',function(){try{hzdEnsureBtn()}catch(e){}})}catch(e){}
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{hzdEnsureBtn();hzdApply();hzdGsPaint()}catch(e){console.error(e)}})}catch(e){}

/* ---------- 37 first letters, 38 progressive fade ---------- */
function hzdPrep(){$$('#spread .mp span[data-k]').forEach(sp=>{if(sp.dataset.fl!=null)return;const tx=sp.textContent.trim();
  if(!tx||/^[\d٠-٩۰-۹۝﴾﴿()\s]+$/.test(tx)){sp.dataset.fl='';sp.classList.add('hzdnum');return}const m=tx.match(/^\P{M}\p{M}*/u);sp.dataset.fl=m?m[0]:''})}
function hzdFadePaint(){const lv=HZD.fd?HZD.lv:0;$$('#spread .mp').forEach(mp=>{let i=0;mp.querySelectorAll('span[data-k]').forEach(s=>{if(s.classList.contains('hzdnum'))return;const h=Math.imul(i++ +7,2654435761)>>>0;s.classList.toggle('hzdh',((h>>>9)%10)<lv)})})}
function hzdApply(){const m=$('#mushaf');if(!m)return;m.classList.toggle('hzdfl',HZD.fl);m.classList.toggle('hzdfd',HZD.fd);if(HZD.fl||HZD.fd)hzdPrep();hzdFadePaint();hzdBtnPaint();hzdFdBar()}
function hzdHasText(){return!!$('#spread .mp span[data-k]')}
function hzdFl(on){HZD.fl=!!on;if(on){HZD.fd=false}hzdApply();if(on&&!hzdHasText())toast(t('hzd.textOnly'))}
function hzdFd(on){HZD.fd=!!on;if(on){HZD.fl=false;HZD.lv=0;HZD.lvp=S.quran.view||1}hzdApply();if(on&&!hzdHasText())toast(t('hzd.textOnly'))}
function hzdFdStep(d){HZD.lv=Math.max(0,Math.min(10,HZD.lv+d));hzdFadePaint();hzdFdBar()}
function hzdFdBar(){let el=$('#hzdFdBar');if(!HZD.fd||curView()!=='quran'){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='hzdFdBar';el.className='hzdfdbar';const at=$('#qjBar')||$('.qbar');if(!at)return;at.after(el);
    el.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const f=b.dataset.f;if(f==='x')hzdFd(false);else hzdFdStep(+f)}}
  el.innerHTML=`<span>${uicSvg('eyeOff','')} ${esc(t('hzd.fdLv',HZD.lv*10))}</span><button class="btn sm ghost" data-f="-1" aria-label="${esc(t('hzd.fdLess'))}" title="${esc(t('hzd.fdLess'))}">−</button><i class="hzdfdm"><b style="width:${HZD.lv*10}%"></b></i><button class="btn sm ghost" data-f="1" aria-label="${esc(t('hzd.fdMore'))}" title="${esc(t('hzd.fdMore'))}">+</button><button class="btn sm ghost" data-f="x" aria-label="${esc(t('hzd.off'))}" title="${esc(t('hzd.off'))}">${uicSvg('stop','')}</button>`}
try{hookFn('qRenderMP',()=>qRenderMP,f=>{qRenderMP=f},'post',function(){try{if(HZD.fl||HZD.fd){hzdPrep();hzdFadePaint()}}catch(e){}})}catch(e){}
try{hookFn('qShow',()=>qShow,f=>{qShow=f},'post',function(){try{if(HZD.fd&&(S.quran.view||1)!==HZD.lvp&&!HZD.gs){HZD.lv=0;HZD.lvp=S.quran.view||1;hzdFdBar()}if(HZD.fl||HZD.fd)setTimeout(()=>{hzdPrep();hzdFadePaint()},60)}catch(e){}})}catch(e){}
try{hookFn('qrpPlus',()=>qrpPlus,f=>{qrpPlus=f},'post',function(d){try{if(HZD.fd&&d>0&&!HZD.gs)hzdFdStep(1)}catch(e){}})}catch(e){}

/* ---------- 36 guided session ---------- */
const HZD_ST=['look','mem','link'];
function hzdGsCfg(){return Object.assign({look:5,mem:3,link:2,mm:'hide'},S.quran.gsCfg||{})}
function hzdHide(on){on=!!on;if(!!S.quran.hide===on)return;S.quran.hide=on;try{qRev.clear()}catch(e){}save();const m=$('#mushaf');if(m)m.classList.toggle('hidetest',on);try{qApplyMarks();qToolbarState()}catch(e){}}
function hzdGsStart(p,s,a){const c=hzdGsCfg(),st=HZD_ST.filter(k=>c[k]>0);if(!st.length)return;hzdClose();
  HZD.gs={p,s,a,i:0,st,n:{},c,at:Date.now(),hid:!S.quran.hide,pv:false};if(curView()!=='quran')showView('quran');qShow(p);hzdGsStage()}
function hzdGsMode(m){if(m==='hide'){hzdHide(true);HZD.fl=false;HZD.fd=false}else{if(HZD.gs&&HZD.gs.hid)hzdHide(false);HZD.fl=m==='fl';HZD.fd=m==='fade';if(HZD.fd){HZD.lv=0;HZD.lvp=S.quran.view||1}}hzdApply()}
function hzdGsStage(){const g=HZD.gs;if(!g)return;const k=g.st[g.i];if(k==='look'){if(g.hid)hzdHide(false);HZD.fl=false;HZD.fd=false;hzdApply()}else hzdGsMode(g.c.mm);hzdGsPaint()}
function hzdGsUnit(g){return g.s&&g.a?`${qSurahName(g.s)} ${g.a}`:`${t('q.pageS')} ${g.p}`}
function hzdGsPaint(){let el=$('#hzdGs');const g=HZD.gs;if(!g||curView()!=='quran'){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='hzdGs';el.className='hzdgs card';el.setAttribute('role','region');document.body.append(el);el.addEventListener('click',hzdGsClick)}
  el.setAttribute('aria-label',t('hzd.gsT'));
  const k=g.st[g.i],n=g.n[k]||0,N=g.c[k],last=g.i===g.st.length-1;
  el.innerHTML=`<div class="hzdg1"><span class="hzdgst">${g.st.map((x,i)=>`<i class="${i<g.i?'ok':i===g.i?'on':''}" title="${esc(t('hzd.st.'+x))}">${i+1}</i>`).join('')}</span><b>${esc(t('hzd.st.'+k))}</b><small>${esc(hzdGsUnit(g))}</small><span class="hzdgsp"></span><button class="btn sm ghost" data-g="x" aria-label="${esc(t('hzd.gsEnd'))}" title="${esc(t('hzd.gsEnd'))}">${uicSvg('stop','')}</button></div>
    <p class="hzdgh">${esc(t('hzd.sth.'+k,N))}</p>
    <div class="hzdg2"><button class="btn pri hzdgplus" data-g="plus" aria-label="+1" dir="ltr">+1</button><div class="hzdgn"><b>${n}</b><span> / ${N}</span><div class="qrpbar${n>=N?' ok':''}"><i style="width:${Math.min(100,n/N*100).toFixed(1)}%"></i></div></div>
    ${k==='link'&&g.p>1?`<button class="btn sm ghost" data-g="prev">${esc(t(g.pv?'hzd.backP':'hzd.prevP'))}</button>`:''}<button class="btn sm${n>=N?' pri':' ghost'}" data-g="next">${esc(t(last?'hzd.gsFin':'hzd.gsNext'))}</button></div>
    <div class="hzdgk muted">${esc(t(MOB.matches?'hzd.keyM':'hzd.keyD'))}</div>`;hzdGsPos(el)}
/* keep the box above the phone's bottom bar */
function hzdGsPos(el){el=el||$('#hzdGs');if(!el)return;let b=14;const n=$('.side.flt');if(n&&n.offsetHeight&&!document.documentElement.classList.contains('qfs')){const r=n.getBoundingClientRect();if(r.top>innerHeight*.6&&r.top<innerHeight)b=Math.max(14,(innerHeight-r.top)/(uiZoom()||1)+10)}el.style.bottom=`calc(${Math.round(b)}px + env(safe-area-inset-bottom,0px))`}
addEventListener('resize',()=>hzdGsPos())
function hzdGsClick(e){const b=e.target.closest('[data-g]');if(!b)return;const g=HZD.gs;if(!g)return;const G=b.dataset.g;
  if(G==='plus')hzdGsPlus();else if(G==='x')hzdGsEnd(false);else if(G==='prev'){g.pv=!g.pv;qShow(g.pv?g.p-1:g.p);hzdGsPaint()}
  else if(G==='next'){if(g.i<g.st.length-1){g.i++;if(g.pv){g.pv=false;qShow(g.p)}hzdGsStage();vib(20)}else hzdGsEnd(true)}}
function hzdGsPlus(){const g=HZD.gs;if(!g)return;const k=g.st[g.i];g.n[k]=(g.n[k]||0)+1;vib(15);try{if(qrpOn())qrpAdd('p',String(g.p),1)}catch(e){}
  if(HZD.fd)hzdFdStep(Math.max(1,Math.round(10/Math.max(1,g.c[k]))));if(g.n[k]===g.c[k]){vib([30,60,30]);toast(t('hzd.stDone',t('hzd.st.'+k)))}hzdGsPaint()}
function hzdLogT(rec){const L=S.quran.hzT||(S.quran.hzT=[]);L.push(rec);if(L.length>300)L.splice(0,L.length-300)}
function hzdGsEnd(fin){const g=HZD.gs;if(!g)return;HZD.gs=null;if(g.hid)hzdHide(false);HZD.fl=false;HZD.fd=false;hzdApply();hzdGsPaint();
  const tot=Object.values(g.n).reduce((a,b)=>a+b,0),min=Math.max(1,Math.round((Date.now()-g.at)/6e4));
  if(tot>0){(S.quran.gsLog||(S.quran.gsLog=[])).push({at:g.at,end:Date.now(),p:g.p,n:tot});if(S.quran.gsLog.length>200)S.quran.gsLog.splice(0,S.quran.gsLog.length-200);hzdLogT({at:g.at,end:Date.now(),ps:1,k:'gs'});save()}
  if(!fin)return;const mem=(S.quran.memorized||[]).includes(g.p);
  openInfo(t('hzd.gsDoneT'),`<div class="hzdfin">${uicSvg('checkCirc','')}<p>${esc(t('hzd.gsDone',hzdGsUnit(g),min,tot))}</p>${mem?'':`<p class="muted">${esc(t('hzd.gsMemQ',g.p))}</p><div class="row" style="justify-content:center;gap:8px"><button class="btn pri" id="hzdGsM">${esc(t('hzd.gsMemY'))}</button><button class="btn ghost" id="hzdGsN">${esc(t('hzd.gsMemN'))}</button></div>`}</div>`);
  const y=$('#hzdGsM');if(y)y.onclick=()=>{hzdClose();qSetMem([g.p],true)};const n=$('#hzdGsN');if(n)n.onclick=hzdClose}
function hzdGsCfgHTML(){const c=hzdGsCfg();return`<div class="hzdcfg">${HZD_ST.map(k=>`<label>${esc(t('hzd.st.'+k))}<input class="in num" type="number" min="0" max="50" value="${c[k]}" data-gc="${k}"></label>`).join('')}
  <label>${esc(t('hzd.mm'))}<select class="in" data-gc="mm">${['hide','fl','fade'].map(m=>`<option value="${m}"${c.mm===m?' selected':''}>${esc(t('hzd.mm.'+m))}</option>`).join('')}</select></label></div>`}
function hzdGsCfgBind(root){root.querySelectorAll('[data-gc]').forEach(i=>i.onchange=()=>{const c=hzdGsCfg(),k=i.dataset.gc;c[k]=k==='mm'?i.value:Math.max(0,Math.min(50,+i.value||0));S.quran.gsCfg=c;save()})}
/* 61: Space on the PC, a tap on the page margin on the phone */
function hzdPlus(){if(HZD.gs)hzdGsPlus();else if(qrpOn())qrpPlus(1)}
document.addEventListener('keydown',e=>{if(e.key!==' '||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;if(typeof curView!=='function'||curView()!=='quran')return;
  const tg=e.target;if(tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)||tg.isContentEditable))return;if($('.modal.on'))return;if(!HZD.gs&&!qrpOn())return;e.preventDefault();e.stopPropagation();hzdPlus()},true);
{const m=$('#mushaf');if(m)m.addEventListener('click',e=>{if(!HZD.gs&&!qrpOn())return;const f=e.target.closest('.qf,.qh');if(!f||e.target.closest('button,a,select,input,.qb2sec,.qh>span:first-child'))return;
  e.stopPropagation();e.preventDefault();hzdPlus();f.classList.remove('hzdtap');void f.offsetWidth;f.classList.add('hzdtap')},true)}
try{hookFn('showView',()=>showView,f=>{showView=f},'post',function(){try{hzdGsPaint();hzdFdBar()}catch(e){}})}catch(e){}
/* 51: the counter's sessions feed «your best time» */
{const _rs=qrpSet;qrpSet=function(on){try{const R=S.quran.rpS;if(!on&&R&&R.on&&R.at){const ps=Object.keys(R.p||{}).length+Object.keys(R.r||{}).length;if(ps)hzdLogT({at:R.at,end:Date.now(),ps,k:'rp'})}}catch(e){}return _rs.apply(this,arguments)}}

/* ---------- 40, 41, 48, 49 on the map ---------- */
function hzdDecay(p){const Q=S.quran,k=(Q.rvLast||{})[p]||(Q.memAt||{})[p];if(!k)return 0;const d=hzdDays(k);return d>0?d/Math.max(1,qc1Iv(p)):0}
function hzdFaded(){return qMem().map(p=>[p,hzdDecay(p)]).filter(x=>x[1]>1.5).sort((a,b)=>b[1]-a[1])}
function hzdShort(){const out=[];for(let i=0;i<114;i++)if(QS[i][3]-QS[i][2]<=1)out.push(i);return out}
function hzdSurPages(i){const o=[];for(let p=QS[i][2];p<=QS[i][3];p++)o.push(p);return o}
function hzdSurMem(i,M){M=M||new Set(S.quran.memorized||[]);return!!(S.quran.memS||{})[i]||hzdSurPages(i).every(p=>M.has(p))}
function hzdMapPaint(){const hm=$('#hmap'),box=$('#qMap');if(!hm||!box)return;const Q=S.quran,dc=Q.dcy!==false;
  hm.querySelectorAll('.hc[data-p]').forEach(c=>{const p=+c.dataset.p;let k=0;if(dc&&(c.classList.contains('m')||c.classList.contains('rv'))){const r=hzdDecay(p);k=r>6?3:r>3?2:r>1.5?1:0}
    c.classList.toggle('dk1',k===1);c.classList.toggle('dk2',k===2);c.classList.toggle('dk3',k===3)});
  /* 48 the plan's half-done page, 49 pages with some short surahs memorised */
  const part={},H=Q.hplan;if(H&&H.from!=null&&H.pos&&H.pos.l>0)part[H.pos.p]=H.pos.l/HPL_LINES;
  const MS=Q.memS||{},M=new Set(Q.memorized||[]);Object.keys(MS).forEach(i=>{hzdSurPages(+i).forEach(p=>{if(M.has(p)||part[p])return;const ss=qrpSurahsOn(p),n=ss.filter(j=>hzdSurMem(j,M)).length;if(n&&n<ss.length)part[p]=n/ss.length})});
  hm.querySelectorAll('.hc.hzdpart').forEach(c=>{c.classList.remove('hzdpart');c.style.removeProperty('--pf')});
  for(const p in part){const c=hm.querySelector(`.hc[data-p="${p}"]`);if(c&&!c.classList.contains('m')&&!c.classList.contains('rv')){c.classList.add('hzdpart');c.style.setProperty('--pf',Math.round(part[p]*100)+'%')}}
  /* surah names for the zoom (63) */
  if(!hm.dataset.hzsn){hm.dataset.hzsn=1;for(let i=0;i<114;i++){const c=hm.querySelector(`.hc[data-p="${QS[i][2]}"]`);if(c&&!c.dataset.sn)c.dataset.sn=LANG==='ar'?QS[i][0]:QS[i][1]}}
  /* legend */
  const lg=box.querySelector('.hlegend');if(lg&&!lg.querySelector('.hzdlg')){lg.insertAdjacentHTML('beforeend',`<span class="hzdlg${dc?' on':''}" role="button" tabindex="0" title="${esc(t('hzd.dcyTip'))}"><i class="dk2"></i>${esc(t('hzd.dcyLg'))}</span>${Object.keys(part).length?`<span><i class="hzdpart" style="--pf:50%"></i>${esc(t('hzd.partLg'))}</span>`:''}`);
    const x=lg.querySelector('.hzdlg');x.onclick=x.onkeydown=e=>{if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();S.quran.dcy=!dc;save();renderQMap()}}
  /* header: share as an image (57), the riwaya when each has its map (58) */
  const h3=box.querySelector('h3 span');if(h3&&!$('#hzdShB')){h3.insertAdjacentHTML('beforeend',` <button class="btn sm ghost qmrb" id="hzdShB" title="${esc(t('hzd.shT'))}" aria-label="${esc(t('hzd.shT'))}">${uicSvg('share','')}</button>`);$('#hzdShB').onclick=hzdMapImg}
  if(Q.memPer&&h3&&!box.querySelector('.hzdriw'))h3.insertAdjacentHTML('beforeend',` <small class="hzdriw">${esc(hzdRiwN(Q.riwaya))}</small>`);
  /* 41 the quiet notice and 50 the suggestion, once a day */
  const tk=todayKey();if(Q.dcyD!==tk&&!box.querySelector('.hzddc')){const F=dc?hzdFaded():[],lost=qMem().filter(p=>mlvOf(p)==='lost');let html='';
    if(F.length)html+=`<div class="hzddc" data-k="f">${uicSvg('hourglass','')}<span>${esc(t('hzd.dcN',F.length))}</span><button class="btn sm" data-dc="go">${esc(t('hzd.dcGo'))}</button><button class="btn sm ghost" data-dc="x" aria-label="${esc(t('hzd.dcX'))}" title="${esc(t('hzd.dcX'))}">×</button></div>`;
    else if(lost.length&&!Q.rlp)html+=`<div class="hzddc" data-k="l">${uicSvg('sprout','')}<span>${esc(t('hzd.rlpSug',lost.length))}</span><button class="btn sm" data-dc="rl">${esc(t('hzd.rlpSee'))}</button><button class="btn sm ghost" data-dc="x" aria-label="${esc(t('hzd.dcX'))}" title="${esc(t('hzd.dcX'))}">×</button></div>`;
    if(html){box.querySelector('h3').insertAdjacentHTML('afterend',html);box.querySelectorAll('[data-dc]').forEach(b=>b.onclick=()=>{const D=b.dataset.dc;if(D==='x'){S.quran.dcyD=tk;save();b.closest('.hzddc').remove()}else if(D==='go'){const p=F[0][0];qShow(p);hzdRv1(p)}else if(D==='rl')hzdRlpOpen()})}}
  hzdZoomBind(hm)}
try{hookFn('renderQMap',()=>renderQMap,f=>{renderQMap=f},'post',function(){try{hzdMapPaint()}catch(e){console.error(e)}})}catch(e){}
/* open one page to recite it from memory */
function hzdRv1(p){hzdClose();if(curView()!=='quran')showView('quran');qShow(p);hzdHide(true);toast(t('hzd.rv1',p))}

/* ---------- 63 pinch zoom on the map ---------- */
function hzdZoomApply(hm){hm.style.setProperty('--hz',HZD.z.toFixed(2));hm.classList.toggle('hzdzz',HZD.z>1.02);hm.classList.toggle('hzdzm',HZD.z>=1.8)}
function hzdZoomBind(hm){hzdZoomApply(hm);if(hm.dataset.hzdz)return;hm.dataset.hzdz=1;let P=null,pts=0;const dist=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)||1;
  hm.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;if(pts>0){e.stopPropagation();pts++;return}pts++;HZD.snap=new Set(qSel)},true);
  const up=e=>{if(e.pointerType==='touch')pts=Math.max(0,pts-1)};hm.addEventListener('pointerup',up,true);hm.addEventListener('pointercancel',up,true);
  hm.addEventListener('touchstart',e=>{if(e.touches.length!==2)return;P={d:dist(e),z:HZD.z};qDrag=null;if(HZD.snap){qSel.clear();HZD.snap.forEach(x=>qSel.add(x));hm.querySelectorAll('.hc.sel').forEach(c=>{if(!qSel.has(+c.dataset.p))c.classList.remove('sel')});const sb=$('#qSelBar');if(sb){sb.classList.toggle('on',qSel.size>0);const n=$('#qSelN');if(n)n.textContent=t('q.selN',qSel.size)}}e.preventDefault()},{passive:false});
  hm.addEventListener('touchmove',e=>{if(!P||e.touches.length!==2)return;e.preventDefault();qDrag=null;HZD.z=Math.max(1,Math.min(3.2,P.z*dist(e)/P.d));hzdZoomApply(hm)},{passive:false});
  hm.addEventListener('touchend',e=>{if(!P||e.touches.length>=2)return;P=null;if(HZD.z<1.1){HZD.z=1;hzdZoomApply(hm)}},{passive:true});
  /* ctrl + wheel on the PC */
  hm.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();HZD.z=Math.max(1,Math.min(3.2,HZD.z*(e.deltaY<0?1.12:1/1.12)));if(HZD.z<1.06)HZD.z=1;hzdZoomApply(hm)},{passive:false})}

/* ---------- 47 «how was it?» after a review ---------- */
function hzdRate(ps){ps=[...new Set(ps||[])].filter(Boolean);if(!ps.length)return;setTimeout(()=>{
  openInfo(t('hzd.rateT'),`<p class="muted">${esc(t('hzd.rateSub',ps.length))}</p><div class="hzdrate">${[3,2,1].map(v=>`<button class="btn" data-rt="${v}"><i class="qhsk" data-hs="${v}"></i><b>${esc(t('hzd.rate'+v))}</b><small>${esc(t('hzd.rateN',v===3?14:v===2?5:2))}</small></button>`).join('')}</div><div class="row" style="justify-content:flex-end"><button class="btn sm ghost" data-rt="0">${esc(t('hzd.rateSkip'))}</button></div>`);
  $$('#infoBox [data-rt]').forEach(b=>b.onclick=()=>{const v=+b.dataset.rt;hzdClose();if(!v)return;try{qhsSet(ps,v)}catch(e){}try{mlvSet(ps,v===3?'solid':v===2?'mid':'weak',false)}catch(e){}save();try{renderQAll()}catch(e){}toast(t('hzd.rateOk',v===3?14:v===2?5:2))})},350)}
{const _qt=qToggle;qToggle=function(kind){const q=qDay(todayKey()),was=!!q.review;const r=_qt.apply(this,arguments);try{if(kind==='review'&&!was&&q.review&&!q.rvMan)hzdRate(q.rv&&q.rv.length?q.rv:qReviewSuggest())}catch(e){}return r}}
{const _ra=rvmApply;rvmApply=function(pages,lv){const r=_ra.apply(this,arguments);try{if(!lv)hzdRate(pages)}catch(e){}return r}}

/* ---------- 52 a finished juz ---------- */
function hzdJuzDone(){const M=new Set(qMem()),out=[];for(let j=0;j<30;j++){const a=QJ[j],b=j<29?QJ[j+1]-1:604;let ok=true;for(let p=a;p<=b;p++)if(!M.has(p)){ok=false;break}if(ok)out.push(j+1)}return out}
function hzdAchCheck(){const Q=S.quran,J=hzdJuzDone();if(!Q.hzJ){Q.hzJ=J;save();return}const old=new Set(Q.hzJ),nw=J.filter(j=>!old.has(j));Q.hzJ=J;if(!nw.length){save();return}
  const A=Q.memAt||{},tk=todayKey();nw.forEach(j=>{const a=QJ[j-1],b=j<30?QJ[j]-1:604;let first=null;for(let p=a;p<=b;p++){const k=A[p];if(k&&(!first||k<first))first=k}(Q.hzAch||(Q.hzAch=[])).push({j,at:tk,from:first})});save();
  const j=nw[nw.length-1],e=Q.hzAch[Q.hzAch.length-1],d=e.from?hzdDays(e.from):null;
  setTimeout(()=>{openInfo(t('hzd.juzT'),`<div class="hzdjuz"><div class="hzdjn">${j}</div><p><b>${esc(t('hzd.juzDone',j))}</b></p>${d!=null&&d>0?`<p class="muted">${esc(t('hzd.juzDur',d,gStr(keyToDate(e.from))))}</p>`:''}<p class="muted">${esc(t('hzd.juzDua'))}</p></div>`);const b=$('#infoBox');if(b)b.classList.add('hzdjbox')},400)}
try{hookFn('qSetMem',()=>qSetMem,f=>{qSetMem=f},'post',function(){try{hzdAchCheck()}catch(e){}})}catch(e){}
try{hookFn('hplDone',()=>hplDone,f=>{hplDone=f},'post',function(){try{hzdAchCheck()}catch(e){}})}catch(e){}
try{hookFn('mlvSet',()=>mlvSet,f=>{mlvSet=f},'post',function(ps,lv,add){try{if(add)hzdAchCheck()}catch(e){}})}catch(e){}
try{hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(){try{const b=$('#infoBox');if(b)b.classList.remove('hzdjbox')}catch(e){}})}catch(e){}

/* ---------- 42 deadline, 44 templates, review only (plan form) ---------- */
function hzdStudyDays(dl,days){const t0=keyToDate(todayKey()),t1=keyToDate(dl);let n=0;for(let d=new Date(t0);d<=t1;d.setDate(d.getDate()+1))if(days.includes(d.getDay()))n++;return n}
function hzdFormCalc(){const dlI=$('#hzdDl'),h=$('#hzdDlH');if(!dlI||!h)return;const dl=dlI.value,ro=$('#hzdRo')&&$('#hzdRo').checked;h.textContent='';if(!dl||ro)return;
  const from=+$('#hplFrom').value||1,dir=+$('#hplDir').value,to=+$('#hplTo').value||1,days=$$('#infoBox [data-hd]').filter(c=>c.checked).map(c=>+c.dataset.hd),D=days.length?days:[0,1,2,3,4,5,6];
  const old=S.quran.hplan,keep=old&&old.from===from&&old.dir===dir&&old.pos;let lines=(Math.abs(to-from)+1)*HPL_LINES;if(keep){const p=old.pos;lines=(Math.max(0,(to-p.p)*dir)+1)*HPL_LINES-p.l}
  const n=hzdStudyDays(dl,D);if(n<1||lines<1){h.textContent=t('hzd.dlBad');return}const per=Math.max(1,Math.ceil(lines/n)),sel=$('#hplLines');
  if(!sel.querySelector(`option[value="${per}"]`)){sel.insertAdjacentHTML('beforeend',`<option value="${per}">${esc(t('hpl.ln',per))}</option>`);[...sel.options].sort((a,b)=>+a.value-+b.value).forEach(o=>sel.append(o))}sel.value=String(per);
  h.textContent=t(per>40?'hzd.dlMuch':'hzd.dlH',per,n)}
try{hookFn('hplForm',()=>hplForm,f=>{hplForm=f},'post',function(){try{const box=$('#infoBox .hplf');if(!box||box.querySelector('.hzdtpl'))return;const H=S.quran.hplan||{};
  box.querySelector('p.muted').insertAdjacentHTML('afterend',`<div class="hzdtpl"><span class="muted">${esc(t('hzd.tpl'))}</span><div class="row">${['amma','all3','rv'].map(k=>`<button class="btn sm ghost" data-tpl="${k}">${esc(t('hzd.tpl.'+k))}</button>`).join('')}</div></div>`);
  const lnL=$('#hplLines').closest('label');lnL.insertAdjacentHTML('afterend',`<label>${esc(t('hzd.dl'))}<input class="in" type="date" id="hzdDl" value="${H.dl||''}"></label><p class="muted hzddlh" id="hzdDlH"></p><label class="chk"><input type="checkbox" id="hzdRo"${H.ro?' checked':''}><span>${esc(t('hzd.ro'))}</span></label>`);
  ['hplFrom','hplTo','hplDir','hzdDl','hzdRo'].forEach(id=>{const el=$('#'+id);if(el)el.addEventListener('change',hzdFormCalc)});$$('#infoBox [data-hd]').forEach(c=>c.addEventListener('change',hzdFormCalc));
  box.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{const k=b.dataset.tpl,tk=todayKey(),set=(id,v)=>{const el=$('#'+id);if(el)el.value=String(v)};$('#hzdRo').checked=k==='rv';
    if(k==='amma'){set('hplDir',-1);set('hplFrom',604);set('hplTo',QJ[29]);set('hzdDl',dKey(addDays(keyToDate(tk),60)))}
    else if(k==='all3'){set('hplDir',1);set('hplFrom',1);set('hplTo',604);set('hzdDl',dKey(addDays(keyToDate(tk),365*3)))}
    else set('hzdDl','');$$('#infoBox [data-hd]').forEach(c=>c.checked=true);hzdFormCalc()});
  hzdFormCalc();const sv=$('#hplSave'),o=sv.onclick;sv.onclick=()=>{const dl=$('#hzdDl').value,ro=$('#hzdRo').checked;o();const N=S.quran.hplan;if(N&&N.from!=null){if(dl)N.dl=dl;else delete N.dl;if(ro)N.ro=1;else delete N.ro;save();if($('#infoModal.on')&&$('#infoBox .hplw'))hplOpen()}}}catch(e){console.error(e)}})}catch(e){}
{const _ht=hplToday;hplToday=function(){const H=S.quran.hplan;if(H&&(H.ro||(H.pause&&H.pause>=todayKey())))return[];return _ht.apply(this,arguments)}}

/* ---------- 43 adapt, 45 warm-up, 46 balance, 50 re-memorise (plan window) ---------- */
function hzdOverdue(){return qMem().filter(p=>hzdDecay(p)>2).length}
function hzdAdapt(H){const tk=todayKey(),t0=keyToDate(tk);if(!H.at||Date.now()-H.at<14*864e5||H.ro)return null;if(H.adAt&&hzdDays(H.adAt)<14)return null;
  let plan=0,done=0;const D=H.days||[0,1,2,3,4,5,6];for(let i=1;i<=14;i++){const d=addDays(t0,-i),k=dKey(d);if(D.includes(d.getDay()))plan+=H.lines;done+=+((H.log||{})[k]||0)}
  if(!plan||done>=plan*.75)return null;const rate=done/14,L_=Math.max(3,Math.round(rate*7/D.length));if(L_>=H.lines)return null;
  const left=hplLeft(),fin=rate>0?dKey(addDays(t0,Math.ceil(left/(L_*D.length/7)))):null;return{L:L_,done,plan,fin}}
try{hookFn('hplOpen',()=>hplOpen,f=>{hplOpen=f},'post',function(){try{const w=$('#infoBox .hplw'),H=S.quran.hplan;if(!w||!H||w.querySelector('.hzdpl'))return;const tk=todayKey(),add=(html,before)=>{const d=document.createElement('div');d.className='hplt hzdpl';d.innerHTML=html;if(before)w.insertBefore(d,before);else w.querySelector('.hpla').before(d);return d};
  /* review only / paused */
  w.querySelectorAll(':scope>p').forEach(p=>{if(p.textContent===t('hpl.fin')&&(H.ro||(H.pause&&H.pause>=tk)))p.textContent=H.ro?t('hzd.roT'):t('hzd.pauseT',gStr(keyToDate(H.pause)))});
  if(H.dl){const fin=hplFinish();add(`<b>${esc(t('hzd.dlT',gStr(keyToDate(H.dl))))}</b><p class="muted">${esc(t(fin<=H.dl?'hzd.dlOk':'hzd.dlLate',gStr(keyToDate(fin))))}</p>`,w.children[2]||null)}
  if(H.pause&&H.pause>=tk){const d=add(`<b>${esc(t('hzd.pauseT',gStr(keyToDate(H.pause))))}</b><div><button class="btn sm" data-hz="res">${esc(t('hzd.resume'))}</button></div>`,w.children[1]||null);d.querySelector('[data-hz=res]').onclick=()=>{delete H.pause;save();hplOpen()}}
  const parts=hplToday(),done=!!(H.log||{})[tk];
  /* 46 */
  const od=hzdOverdue(),cap=(typeof qhfBalCap==='function'?qhfBalCap():Math.max(8,2*(+S.quran.review||5)));if(parts.length&&!done&&od>=cap){const d=add(`<b>${uicSvg('warn','')} ${esc(t('hzd.balT',od))}</b><p class="muted">${esc(t('hzd.balSub'))}</p><div><button class="btn sm" data-hz="p1">${esc(t('hzd.bal1'))}</button><button class="btn sm" data-hz="p2">${esc(t('hzd.bal2'))}</button></div>`,w.querySelector('.hplt:not(.hzdpl)'));
    d.querySelectorAll('[data-hz]').forEach(b=>b.onclick=()=>{H.pause=dKey(addDays(keyToDate(tk),b.dataset.hz==='p1'?0:1));save();hplOpen();toast(t('hzd.paused'))})}
  /* 45 */
  const near=hplNear().slice(-2);if(parts.length&&!done&&near.length){const wu=H.wu===tk;const d=add(`<b>${wu?uicSvg('checkCirc',''):uicSvg('sunrise','')} ${esc(t(wu?'hzd.wuDone':'hzd.wuT'))}</b><p class="muted">${esc(t('hzd.wuSub'))}</p><div>${near.map(p=>`<button class="btn sm ghost" data-wu="${p}">${esc(t('hzd.wuP',p))}</button>`).join('')}</div>`,w.querySelector('.hplt:not(.hzdpl)'));
    d.querySelectorAll('[data-wu]').forEach(b=>b.onclick=()=>{H.wu=tk;save();hzdRv1(+b.dataset.wu)})}
  /* 43 */
  const ad=hzdAdapt(H);if(ad){const d=add(`<b>${uicSvg('trend','')} ${esc(t('hzd.adT'))}</b><p class="muted">${esc(t('hzd.adSub',ad.done,ad.plan,ad.L))}${ad.fin?' '+esc(t('hzd.adFin',gStr(keyToDate(ad.fin)))):''}</p><div><button class="btn sm pri" data-hz="ad">${esc(t('hzd.adOk',ad.L))}</button><button class="btn sm ghost" data-hz="adx">${esc(t('hzd.adNo'))}</button></div>`);
    d.querySelector('[data-hz=ad]').onclick=()=>{H.lines=ad.L;H.adAt=tk;if(H.dl)delete H.dl;save();hplOpen()};d.querySelector('[data-hz=adx]').onclick=()=>{H.adAt=tk;save();d.remove()}}
  /* 50 */
  const R=S.quran.rlp;if(R&&R.ps&&R.i<R.ps.length){const p=R.ps[R.i];const d=add(`<b>${uicSvg('sprout','')} ${esc(t('hzd.rlpT'))}</b><p class="muted">${esc(t('hzd.rlpToday',p,R.i+1,R.ps.length))}</p><div><button class="btn sm ghost" data-hz="rgo">${esc(t('hpl.page',p))}</button><button class="btn sm" data-hz="rok">${esc(t('hzd.rlpDo'))}</button></div>`);
    d.querySelector('[data-hz=rgo]').onclick=()=>{hzdClose();showView('quran');qShow(p)};d.querySelector('[data-hz=rok]').onclick=()=>{hzdRlpDone();hplOpen()}}}catch(e){console.error(e)}})}catch(e){}

/* ---------- 50 re-memorise lost pages ---------- */
function hzdRlpDone(){const R=S.quran.rlp;if(!R)return;const p=R.ps[R.i];try{mlvSet([p],'weak',false);qhsSet([p],1)}catch(e){}(S.quran.rvLast||(S.quran.rvLast={}))[p]=todayKey();R.i++;if(R.i>=R.ps.length){delete S.quran.rlp;toast(t('hzd.rlpFin'))}else toast(t('hzd.rlpOk',p));save();try{renderQAll()}catch(e){}}
function hzdRlpOpen(){const lost=qMem().filter(p=>mlvOf(p)==='lost'),R=S.quran.rlp,tk=todayKey();
  if(R&&R.i<R.ps.length){const p=R.ps[R.i];openInfo(t('hzd.rlpT'),`<p>${esc(t('hzd.rlpToday',p,R.i+1,R.ps.length))}</p><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="hzdRg">${esc(t('hpl.page',p))}</button><button class="btn pri" id="hzdRk">${esc(t('hzd.rlpDo'))}</button><button class="btn ghost dng" id="hzdRx">${esc(t('hzd.rlpStop'))}</button></div>`);
    $('#hzdRg').onclick=()=>{hzdClose();showView('quran');qShow(p)};$('#hzdRk').onclick=()=>{hzdRlpDone();hzdRlpOpen()};$('#hzdRx').onclick=()=>{delete S.quran.rlp;save();hzdClose()};return}
  if(!lost.length){openInfo(t('hzd.rlpT'),`<p class="muted">${esc(t('hzd.rlpNone'))}</p>`);return}
  const per=lost.length>10?2:1,fin=dKey(addDays(keyToDate(tk),Math.ceil(lost.length/per)-1));
  openInfo(t('hzd.rlpT'),`<p>${esc(t('hzd.rlpPlan',lost.length,per,gStr(keyToDate(fin))))}</p><div class="hzdchips">${lost.slice(0,40).map(p=>`<span>${p}</span>`).join('')}</div><p class="muted">${esc(t('hzd.rlpHow'))}</p><div class="row" style="justify-content:flex-end"><button class="btn pri" id="hzdRs">${esc(t('hzd.rlpStart'))}</button></div>`);
  $('#hzdRs').onclick=()=>{S.quran.rlp={ps:lost,i:0,per,at:tk};save();hzdRlpOpen()}}

/* ---------- 49 short surahs ---------- */
function hzdSurSet(i,on){const Q=S.quran,MS=Q.memS||(Q.memS={}),tk=todayKey(),M=new Set(Q.memorized||[]);
  if(on){MS[i]=tk;const add=hzdSurPages(i).filter(p=>!M.has(p)&&qrpSurahsOn(p).every(j=>j===i||hzdSurMem(j,M)));save();if(add.length)qSetMem(add,true);else try{renderQAll()}catch(e){}}
  else{const ps=hzdSurPages(i);ps.forEach(p=>qrpSurahsOn(p).forEach(j=>{if(j!==i&&hzdSurMem(j,M))MS[j]=MS[j]||tk}));delete MS[i];save();const rm=ps.filter(p=>M.has(p));if(rm.length)qSetMem(rm,false);else try{renderQAll()}catch(e){}}}
function hzdSurRv(i){const Q=S.quran,RS=Q.rvS||(Q.rvS={}),tk=todayKey(),M=new Set(Q.memorized||[]);RS[i]=tk;Q.rvLast=Q.rvLast||{};
  hzdSurPages(i).forEach(p=>{if(!M.has(p))return;if(qrpSurahsOn(p).every(j=>!hzdSurMem(j,M)||RS[j]===tk))Q.rvLast[p]=tk});save();toast(t('hzd.surRv',qrpSName(i)))}
function hzdSurOpen(){const Q=S.quran,M=new Set(Q.memorized||[]),RS=Q.rvS||{},L_=hzdShort().reverse();
  openInfo(t('hzd.surT'),`<p class="muted">${esc(t('hzd.surSub'))}</p><div class="hzdsur">${L_.map(i=>{const m=hzdSurMem(i,M),d=hzdDays(RS[i]);return`<div class="hzdsr${m?' on':''}"><label class="chk"><input type="checkbox" data-sm="${i}"${m?' checked':''}><span>${i+1}. ${esc(qrpSName(i))}</span></label><small class="muted">${m?(d==null?esc(t('hzd.surNo')):d===0?esc(t('hzd.surTd')):esc(t('hzd.surAgo',d))):''}</small>${m?`<button class="btn sm ghost" data-sr="${i}">${esc(t('hzd.surDo'))}</button>`:'<span></span>'}<button class="btn sm ghost" data-sg="${i}" aria-label="${esc(t('hzd.open'))}" title="${esc(t('hzd.open'))}">${uicSvg('book','')}</button></div>`}).join('')}</div>`);
  $$('#infoBox [data-sm]').forEach(c=>c.onchange=()=>{hzdSurSet(+c.dataset.sm,c.checked);setTimeout(hzdSurOpen,30)});
  $$('#infoBox [data-sr]').forEach(b=>b.onclick=()=>{hzdSurRv(+b.dataset.sr);hzdSurOpen()});
  $$('#infoBox [data-sg]').forEach(b=>b.onclick=()=>{hzdClose();showView('quran');qShow(QS[+b.dataset.sg][2])})}

/* ---------- 39 your own mutashabihat ---------- */
function hzdMts(){return S.quran.mts||(S.quran.mts=[])}
function hzdRef(k){const [s,a]=k.split(':').map(Number);return`${qSurahName(s)} ${a}`}
function hzdNorm(w){if(/^[﴿﴾()\d٠-٩۰-۹۝]+$/.test(w))return'#';return w.replace(/[\p{M}ـۥۦ]/gu,'').replace(/[ٱأإآ]/g,'ا').replace(/[ىی]/g,'ي')}
function hzdDiff(A,B){const a=A.map(hzdNorm),b=B.map(hzdNorm),n=a.length,m=b.length,D=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=a[i]===b[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
  const ka=new Set(),kb=new Set();let i=0,j=0;while(i<n&&j<m){if(a[i]===b[j]){ka.add(i);kb.add(j);i++;j++}else if(D[i+1][j]>=D[i][j+1])i++;else j++}return[ka,kb]}
async function hzdAyTx(k){const [s,a]=k.split(':').map(Number);try{if(!QB.hafs)await qLoadPack('hafs')}catch(e){}try{return qAyahText(s,a,'hafs')||''}catch(e){return''}}
function hzdMtsAdd(s,a){const k=s+':'+a;openInfo(t('hzd.mtsAddT',hzdRef(k)),`<p class="muted">${esc(t('hzd.mtsSub'))}</p><div class="hzdcfg"><label>${esc(t('qrp.surah'))}<select class="in" id="hzdMs">${QS.map((x,i)=>`<option value="${i+1}"${i+1===s?' selected':''}>${i+1}. ${esc(qrpSName(i))}</option>`).join('')}</select></label><label>${esc(t('q.ayahN',''))}<input class="in num" type="number" min="1" id="hzdMa" value="1"></label></div><label class="hzdnt">${esc(t('hzd.mtsNt'))}<input class="in" id="hzdMn" maxlength="200"></label><div class="row" style="justify-content:flex-end"><button class="btn pri" id="hzdMsv">${esc(t('hzd.mtsSave'))}</button></div>`);
  const fix=()=>{const ss=+$('#hzdMs').value;$('#hzdMa').max=QAC[ss-1]};fix();$('#hzdMs').onchange=fix;
  $('#hzdMsv').onclick=()=>{const ss=+$('#hzdMs').value,aa=Math.max(1,Math.min(QAC[ss-1],+$('#hzdMa').value||1)),k2=ss+':'+aa;if(k2===k){toast(t('hzd.mtsSame'));return}
    const L_=hzdMts();if(L_.some(x=>(x.a===k&&x.b===k2)||(x.a===k2&&x.b===k))){toast(t('hzd.mtsHave'));return}const rec={id:uid(),a:k,b:k2,nt:$('#hzdMn').value.trim(),at:Date.now()};L_.push(rec);save();hzdMtsView(rec.id)}}
async function hzdMtsView(id){const x=hzdMts().find(z=>z.id===id);if(!x)return;openInfo(t('hzd.mtsT'),`<div class="hzdmv"><p class="muted">${esc(t('hzd.loading'))}</p></div>`);
  const [ta,tb]=await Promise.all([hzdAyTx(x.a),hzdAyTx(x.b)]);const box=$('#infoBox .hzdmv');if(!box)return;const A=ta.split(/\s+/).filter(Boolean),B=tb.split(/\s+/).filter(Boolean),[ka,kb]=hzdDiff(A,B);
  const col=(k,W,K)=>`<div class="hzdmc"><button class="btn sm ghost" data-mo="${k}">${uicSvg('book','')} ${esc(hzdRef(k))}</button><p class="hzdmt" dir="rtl">${W.length?W.map((w,i)=>K.has(i)?esc(w):`<mark>${esc(w)}</mark>`).join(' '):esc(t('hzd.noTx'))}</p></div>`;
  const d=hzdDays(x.rv);box.innerHTML=`<div class="hzdm2">${col(x.a,A,ka)}${col(x.b,B,kb)}</div>${x.nt?`<p class="hzdmnt">${esc(x.nt)}</p>`:''}<p class="muted">${esc(t('hzd.mtsHint'))} · ${esc(d==null?t('hzd.surNo'):d===0?t('hzd.surTd'):t('hzd.surAgo',d))}</p>
    <div class="row hzdma"><button class="btn pri" data-mv="rv">${esc(t('hzd.mtsRv'))}</button><button class="btn sm ghost" data-mv="all">${esc(t('hzd.mtsAll'))}</button><button class="btn sm ghost dng" data-mv="del">${esc(t('hzd.del'))}</button></div>`;
  box.querySelectorAll('[data-mo]').forEach(b=>b.onclick=()=>{hzdClose();const [s,a]=b.dataset.mo.split(':').map(Number);qGoAyah(s,a)});
  box.querySelector('[data-mv=rv]').onclick=()=>{const tk=todayKey();x.rv=tk;const Q=S.quran;Q.rvLast=Q.rvLast||{};const M=new Set(Q.memorized||[]);[x.a,x.b].forEach(k=>{const [s,a]=k.split(':').map(Number),p=qPageOf(s,a);if(M.has(p))Q.rvLast[p]=tk});save();toast(t('hzd.mtsRvOk'));hzdMtsList()};
  box.querySelector('[data-mv=all]').onclick=hzdMtsList;box.querySelector('[data-mv=del]').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent=t('tfk.sure');return}S.quran.mts=hzdMts().filter(z=>z.id!==id);save();hzdMtsList()}}
function hzdMtsList(){const L_=hzdMts().slice().sort((a,b)=>(a.rv||'').localeCompare(b.rv||''));
  openInfo(t('hzd.mtsAllT'),L_.length?`<p class="muted">${esc(t('hzd.mtsOrd'))}</p><div class="hzdml">${L_.map(x=>{const d=hzdDays(x.rv);return`<button class="hzdmr" data-mi="${x.id}"><b>${esc(hzdRef(x.a))}</b><span>${uicSvg('link','')}</span><b>${esc(hzdRef(x.b))}</b><small class="muted">${esc(d==null?t('hzd.surNo'):d===0?t('hzd.surTd'):t('hzd.surAgo',d))}</small></button>`}).join('')}</div>`:`<p class="muted">${esc(t('hzd.mtsNone'))}</p>`);
  $$('#infoBox [data-mi]').forEach(b=>b.onclick=()=>hzdMtsView(b.dataset.mi))}

/* ---------- 53 what you read in prayer, 54 what to read next ---------- */
const HZD_PR=['qiyam','tarawih','witr','sunnah','fard'];
function hzdPrSug(){const Q=S.quran,PL=Q.prLast||{},M=qMem().filter(p=>{const h=qhsGet(p);return h===3||(!h&&mlvOf(p)==='solid')});if(!M.length)return[];
  return M.slice().sort((a,b)=>(PL[a]||'').localeCompare(PL[b]||'')||a-b).slice(0,2).sort((a,b)=>a-b)}
function hzdPrOpen(){const ps=qVisPages(),a=Math.min(...ps),b=Math.max(...ps),tk=todayKey(),q=qDay(tk),T=q.pry||[],sug=hzdPrSug();
  openInfo(t('hzd.prT'),`${sug.length?`<div class="hzdsug">${uicSvg('target','')}<div><b>${esc(t('hzd.prSugT'))}</b><p>${sug.map((p,i)=>`<button class="btn sm ghost" data-pg="${p}">${esc(t(i?'hzd.prR2':'hzd.prR1',p,qSurahAt(p).name))}</button>`).join(' ')}</p><small class="muted">${esc(t('hzd.prSugSub'))}</small></div></div>`:`<p class="muted">${esc(t('hzd.prSugNone'))}</p>`}
    <div class="hzdcfg"><label>${esc(t('hzd.prW'))}<select class="in" id="hzdPw">${HZD_PR.map(k=>`<option value="${k}">${esc(t('hzd.pr.'+k))}</option>`).join('')}</select></label><label>${esc(t('hzd.prA'))}<input class="in num" type="number" min="1" max="604" id="hzdPa" value="${a}"></label><label>${esc(t('hzd.prB'))}<input class="in num" type="number" min="1" max="604" id="hzdPb" value="${b}"></label></div>
    <div class="row" style="justify-content:flex-end"><button class="btn pri" id="hzdPs">${esc(t('hzd.prLog'))}</button></div>
    ${T.length?`<div class="hzdprl"><b>${esc(t('hzd.prToday'))}</b>${T.map(x=>`<span>${esc(t('hzd.pr.'+x.w))} · ${x.a===x.b?esc(t('hpl.page',x.a)):esc(t('hzd.pgs',x.a,x.b))}</span>`).join('')}</div>`:''}`);
  $$('#infoBox [data-pg]').forEach(b=>b.onclick=()=>{hzdClose();showView('quran');qShow(+b.dataset.pg)});
  $('#hzdPs').onclick=()=>{let x=Math.max(1,Math.min(604,+$('#hzdPa').value||1)),y=Math.max(1,Math.min(604,+$('#hzdPb').value||x));if(y<x)[x,y]=[y,x];if(y-x>40){toast(t('hzd.prMany'));return}
    const Q=S.quran,M=new Set(Q.memorized||[]),PL=Q.prLast||(Q.prLast={});Q.rvLast=Q.rvLast||{};let n=0;for(let p=x;p<=y;p++){PL[p]=tk;if(M.has(p)){Q.rvLast[p]=tk;n++}}
    (q.pry||(q.pry=[])).push({w:$('#hzdPw').value,a:x,b:y,at:Date.now()});save();try{renderQAll()}catch(e){}toast(n?t('hzd.prOk',n):t('hzd.prOk0'));hzdPrOpen()}}

/* ---------- 51 your best time ---------- */
const HZD_PER=['night','fajr','duha','dhuhr','asr','maghrib','isha'];
function hzdPer(ts){const d=new Date(ts);let T;try{T=prayerTimes(new Date(d.getFullYear(),d.getMonth(),d.getDate()))}catch(e){return null}if(!T||!T.fajr)return null;
  if(ts<T.fajr)return'night';let per='fajr';[['sunrise','duha'],['dhuhr','dhuhr'],['asr','asr'],['maghrib','maghrib'],['isha','isha']].forEach(([k,v])=>{if(T[k]&&ts>=T[k])per=v});return per}
function hzdBest(){const L_=(S.quran.hzT||[]).filter(x=>x.end-x.at>=6e4&&x.end-x.at<=3*36e5&&x.ps>0),G={};
  L_.forEach(x=>{const p=hzdPer(x.at);if(!p)return;const g=G[p]||(G[p]={m:0,ps:0,n:0});g.m+=(x.end-x.at)/6e4;g.ps+=x.ps;g.n++});
  const rows=HZD_PER.filter(p=>G[p]&&G[p].n>=1).map(p=>({p,avg:G[p].m/G[p].ps,n:G[p].n}));return{rows,total:L_.length}}
function hzdBestHTML(){const B=hzdBest();if(B.total<3)return`<p class="muted">${esc(t('hzd.bestWait',3-B.total))}</p>`;const best=B.rows.filter(r=>r.n>=2).sort((a,b)=>a.avg-b.avg)[0],mx=Math.max(...B.rows.map(r=>r.avg));
  return`${best?`<p><b>${esc(t('hzd.bestIs',t('hzd.per.'+best.p),Math.round(best.avg)))}</b></p>`:''}<div class="hzdbest">${B.rows.map(r=>`<div class="${best&&r.p===best.p?'on':''}"><span>${esc(t('hzd.per.'+r.p))}</span><i><b style="width:${(r.avg/mx*100).toFixed(0)}%"></b></i><small>${esc(t('hzd.bestMin',Math.round(r.avg)))} · ${r.n}</small></div>`).join('')}</div><p class="muted">${esc(t('hzd.bestSub'))}</p>`}

/* ---------- 55 next tasmi', 56 grades curve (in the sheikh window) ---------- */
const HZD_GR={ex:4,vg:3,g:2,rp:1};
function hzdTsLastD(){const L_=S.quran.tsm||[];let d='';L_.forEach(e=>{if(e.d>d)d=e.d});return d}
function hzdTsPrep(){const A=S.quran.memAt||{},last=hzdTsLastD(),M=qMem();return M.filter(p=>A[p]&&(!last||A[p]>last))}
function hzdCurve(){const L_=(S.quran.tsm||[]).filter(e=>HZD_GR[e.gr]&&e.d),G={};L_.forEach(e=>{const m=e.d.slice(0,7);(G[m]||(G[m]=[])).push(HZD_GR[e.gr])});const ms=Object.keys(G).sort().slice(-12);if(!ms.length)return'';
  const W=300,Hh=96,px=i=>ms.length===1?W/2:14+i*(W-28)/(ms.length-1),py=v=>Hh-14-(v-1)/3*(Hh-30),pts=ms.map((m,i)=>{const a=G[m].reduce((x,y)=>x+y,0)/G[m].length;return[px(i),py(a),a,m]});
  const lb=m=>{const d=keyToDate(m+'-01');try{return d.toLocaleDateString(LANG==='ar'?'ar':LANG,{month:'short'})}catch(e){return m.slice(5)}};
  return`<div class="hzdcv"><b>${esc(t('hzd.cvT'))}</b><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(t('hzd.cvT'))}">${[1,2,3,4].map(v=>`<line x1="8" x2="${W-8}" y1="${py(v)}" y2="${py(v)}" class="hzdcvg"/>`).join('')}
    <polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" class="hzdcvl"/>${pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" class="hzdcvd"><title>${esc(p[3])} · ${p[2].toFixed(1)}</title></circle><text x="${p[0].toFixed(1)}" y="${Hh-2}" class="hzdcvt">${esc(lb(p[3]))}</text>`).join('')}</svg>
    <small class="muted">${esc(t('hzd.cvSub'))}</small></div>`}
function hzdTsSave(d,tm){const Q=S.quran,prep=hzdTsPrep(),old=Q.tsNx&&Q.tsNx.ev?EVS().find(e=>e.id===Q.tsNx.ev):null;
  if(!d){if(old)S.events=EVS().filter(e=>e!==old);delete Q.tsNx;save();try{evRefresh()}catch(e){}return}
  const notes=prep.length?t('hzd.tsNotes',prep.length,prep.slice(0,40).join('، ')):'';const rec=old||{id:uid(),rep:'none',big:false,color:'#14b8a6'};
  Object.assign(rec,{title:t('hzd.tsEv'),date:d,time:tm||'',end:'',rem:tm?60:null,notes});if(!old)EVS().push(rec);Q.tsNx={d,tm:tm||'',ev:rec.id};save();try{evRefresh()}catch(e){}}
try{hookFn('qc1TsOpen',()=>qc1TsOpen,f=>{qc1TsOpen=f},'post',function(){try{const b=$('#infoBox');if(!b||b.querySelector('.hzdts'))return;const Q=S.quran,N=Q.tsNx&&Q.tsNx.d>=todayKey()?Q.tsNx:null,prep=hzdTsPrep();
  const d=document.createElement('div');d.className='hzdts';d.innerHTML=`<b>${uicSvg('calendar','')} ${esc(t('hzd.tsNx'))}</b><div class="hzdcfg"><label>${esc(t('hzd.tsD'))}<input class="in" type="date" id="hzdTd" value="${N?N.d:''}"></label><label>${esc(t('hzd.tsTm'))}<input class="in" type="time" id="hzdTt" value="${N?N.tm:''}"></label></div>
    <p class="muted">${prep.length?esc(t('hzd.tsPrep',prep.length)):esc(t('hzd.tsPrep0'))}</p>${prep.length?`<div class="hzdchips">${prep.slice(0,30).map(p=>`<button data-tp="${p}">${p}</button>`).join('')}</div>`:''}
    <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn sm pri" id="hzdTs">${esc(t(N?'hzd.tsUpd':'hzd.tsAdd'))}</button>${N?`<button class="btn sm ghost dng" id="hzdTx">${esc(t('hzd.tsDel'))}</button>`:''}</div>${hzdCurve()}`;
  b.append(d);d.querySelectorAll('[data-tp]').forEach(x=>x.onclick=()=>{hzdClose();showView('quran');qShow(+x.dataset.tp)});
  $('#hzdTs').onclick=()=>{const dv=$('#hzdTd').value;if(!dv){toast(t('hzd.tsNeedD'));return}hzdTsSave(dv,$('#hzdTt').value);toast(t('hzd.tsOk',gStr(keyToDate(dv))));d.remove();qc1TsOpen()};
  const x=$('#hzdTx');if(x)x.onclick=()=>{hzdTsSave('');d.remove();qc1TsOpen()}}catch(e){console.error(e)}})}catch(e){}

/* ---------- 57 the map as one image ---------- */
async function hzdMapImg(){const Q=S.quran,M=new Set(qMem()),rows=qMapRows(),cs=getComputedStyle(document.documentElement),acc=(cs.getPropertyValue('--accent')||'#0d9488').trim()||'#0d9488';
  const TS=new Set();(Q.tsm||[]).forEach(e=>(e.ps||[]).forEach(p=>TS.add(+p)));const rtl=document.documentElement.dir==='rtl',sc=2,cw=14,ch=12,gp=3,lbw=30,maxN=Math.max(...rows.map(r=>r[2]-r[1]+1));
  const W=Math.max(420,lbw+maxN*(cw+gp)+40),top=118,H=top+rows.length*(ch+gp)+96,c=document.createElement('canvas');c.width=W*sc;c.height=H*sc;const x=c.getContext('2d');x.scale(sc,sc);
  x.fillStyle='#fbfaf7';x.fillRect(0,0,W,H);x.direction=rtl?'rtl':'ltr';x.textAlign=rtl?'right':'left';const X0=rtl?W-20:20,font=f=>`${f} ${getComputedStyle(document.body).fontFamily}`;
  x.fillStyle='#1f2937';x.font=font('600 20px');x.fillText(t('hzd.imgT'),X0,38);x.font=font('400 13px');x.fillStyle='#4b5563';
  const last=hzdTsLastD();x.fillText(t('hzd.imgSub',M.size,Math.round(M.size/604*1000)/10),X0,62);x.fillText(gStr(keyToDate(todayKey()))+(last?' · '+t('hzd.imgTs',gStr(keyToDate(last))):''),X0,82);
  if(Q.memPer)x.fillText(hzdRiwN(Q.riwaya),X0,102);
  const col=p=>{if(!M.has(p))return'#e7e5e0';const h=qhsGet(p),l=mlvOf(p);if(h===1||l==='weak')return'#f59e0b';if(l==='lost')return'#ef4444';if(h===2||l==='mid')return'#7dd3c0';return acc};
  rows.forEach(([n,a,b],r)=>{const y=top+r*(ch+gp);x.fillStyle='#6b7280';x.font=font('400 10px');x.textAlign='center';x.fillText(String(n),rtl?W-20-lbw/2:20+lbw/2,y+ch-2);
    for(let p=a;p<=b;p++){const i=p-a,cx=rtl?W-20-lbw-(i+1)*(cw+gp)+gp:20+lbw+i*(cw+gp);x.fillStyle=col(p);x.beginPath();if(x.roundRect)x.roundRect(cx,y,cw,ch,2.5);else x.rect(cx,y,cw,ch);x.fill();
      if(TS.has(p)){x.fillStyle='#ffffff';x.beginPath();x.arc(cx+cw/2,y+ch/2,2.2,0,7);x.fill()}}});
  x.textAlign=rtl?'right':'left';const ly=top+rows.length*(ch+gp)+26;let lx=X0;x.font=font('400 12px');
  [[acc,'hzd.imgS'],['#7dd3c0','hzd.imgM'],['#f59e0b','hzd.imgW'],['#ef4444','hzd.imgL'],['#e7e5e0','hzd.imgN']].forEach(([cl,k])=>{const tx=t(k),w=x.measureText(tx).width;x.fillStyle=cl;x.fillRect(rtl?lx-12:lx,ly-10,12,12);x.fillStyle='#374151';x.fillText(tx,rtl?lx-18:lx+18,ly);lx+=(rtl?-1:1)*(w+40)});
  x.fillStyle='#374151';x.fillText('● '+t('hzd.imgTsK'),X0,ly+24);x.fillStyle='#9ca3af';x.font=font('400 11px');x.textAlign=rtl?'left':'right';x.fillText(t('hzd.imgBy'),rtl?20:W-20,H-14);
  let b=null;try{b=await new Promise(ok=>c.toBlob(ok,'image/png'))}catch(e){}if(!b){toast(t('toast.saveFail'));return}const name=`thabat-hifz-${todayKey()}.png`;
  if(!ANDROID&&navigator.canShare&&navigator.share){const f=new File([b],name,{type:'image/png'});if(navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>saveBytes(name,'image/png',b));return}}saveBytes(name,'image/png',b)}

/* ---------- 58 a map per riwaya ---------- */
const HZD_RK=['memorized','mlv','hstr','rvLast','memAt','memS','rvS','hzJ','rlp'];
function hzdProfOut(){const Q=S.quran,o={};HZD_RK.forEach(k=>{if(Q[k]!=null)o[k]=JSON.parse(JSON.stringify(Q[k]))});return o}
function hzdProfIn(o){const Q=S.quran;HZD_RK.forEach(k=>{if(o&&o[k]!=null)Q[k]=o[k];else delete Q[k]});if(!Q.memorized)Q.memorized=[]}
{const _sr=qSetRiwaya;qSetRiwaya=function(r){try{const Q=S.quran;if(Q.memPer&&RIWAYAT[r]&&r!==Q.riwaya){const R=Q.memR||(Q.memR={});R[Q.riwaya]=hzdProfOut();hzdProfIn(R[r]);delete R[r];setTimeout(()=>toast(t('hzd.riwSw',hzdRiwN(r))),300)}}catch(e){console.error(e)}return _sr.apply(this,arguments)}}
function hzdPerSet(on){const Q=S.quran;if(on){Q.memPer=1;Q.memR=Q.memR||{}}else{if(Q.memR&&Object.keys(Q.memR).length&&!confirm(t('hzd.riwOffQ',hzdRiwN(Q.riwaya))))return;delete Q.memPer;delete Q.memR}save();try{renderQAll()}catch(e){}}

/* ---------- 59 the ayah menu: a group «الحفظ» ---------- */
function hzdRepAyah(s,a){const Q=S.quran;Q.rpU='r';Q.rpSeg={s:s-1,a,b:a};save();if(!qrpOn())qrpSet(true);else qrpPaint();toast(t('hzd.repOn',qSurahName(s),a))}
{const _m=qAyahMenu;qAyahMenu=function(s,a,x,y,w){const r=_m.apply(this,arguments);try{const p=$('#ppPop');if(p&&p.classList.contains('aymenu')&&!p.querySelector('.hzdorg')){const k=s+':'+a,n=hzdMts().filter(z=>z.a===k||z.b===k);
  const hd=document.createElement('div');hd.className='aygh hzdorg';hd.textContent=t('hzd.org');const gr=document.createElement('div');gr.className='aygrid';
  gr.innerHTML=`<button data-x="hzgs">${uicSvg('brain','')} ${esc(t('hzd.here'))}</button><button data-x="hzrp">${uicSvg('repeat','')} ${esc(t('hzd.rep'))}</button><button data-x="hzmt">${uicSvg('link','')} ${esc(n.length?t('hzd.mtsN',n.length):t('hzd.mtsAdd'))}</button>`;
  (p.querySelector('.aygwrap')||p).append(hd,gr);
  gr.querySelector('[data-x=hzgs]').onclick=()=>{closePP();hzdGsStart(qPageOf(s,a),s,a)};gr.querySelector('[data-x=hzrp]').onclick=()=>{closePP();hzdRepAyah(s,a)};
  gr.querySelector('[data-x=hzmt]').onclick=()=>{closePP();if(n.length===1)hzdMtsView(n[0].id);else if(n.length)hzdMtsList();else hzdMtsAdd(s,a)};
  const R=p.getBoundingClientRect();if(R.bottom>innerHeight-8)p.style.top=Math.max(8,innerHeight-8-R.height)+'px'}}catch(e){console.error(e)}return r}}
{const _qb=qtjBar;qtjBar=function(s,a,p){const r=_qb.apply(this,arguments);try{const b=$('#qtjBar');if(b&&!b.querySelector('.hzdqb')&&typeof qdbDecorate!=='function'){const mo=b.querySelector('[data-x="more"]');
  const h=`<button class="hzdqb" data-hz="gs" title="${esc(t('hzd.here'))}" aria-label="${esc(t('hzd.here'))}">${uicSvg('brain','')}</button><button class="hzdqb" data-hz="rp" title="${esc(t('hzd.rep'))}" aria-label="${esc(t('hzd.rep'))}">${uicSvg('repeat','')}</button>`;
  if(mo)mo.insertAdjacentHTML('beforebegin',h);else b.insertAdjacentHTML('beforeend',h);
  b.querySelectorAll('.hzdqb').forEach(x=>x.addEventListener('click',e=>{e.stopPropagation();try{qtjClear()}catch(er){}b.remove();if(x.dataset.hz==='gs')hzdGsStart(p||qPageOf(s,a),s,a);else hzdRepAyah(s,a)}))}}catch(e){console.error(e)}return r}}

/* ---------- the training window ---------- */
function hzdOpen(){const Q=S.quran,tk=todayKey(),mts=hzdMts().length,lost=qMem().filter(p=>mlvOf(p)==='lost').length,A=Q.hzAch||[],cb=!!S.settings.cb,vp=qVisPages()[0]||Q.view||1;
  const tg=(id,on,lb,ic)=>`<button class="qaopt${on?' on':''}" data-hzt="${id}" aria-pressed="${on}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><i></i></button>`;
  openInfo(t('hzd.t'),`<div class="hzdw">
    <section><h4>${uicSvg('route','')} ${esc(t('hzd.gsT'))}</h4><p class="muted">${esc(t('hzd.gsSub'))}</p>${hzdGsCfgHTML()}<div class="row" style="justify-content:flex-end;gap:8px">${HZD.gs?`<button class="btn sm ghost dng" data-hz="gsx">${esc(t('hzd.gsEnd'))}</button>`:''}<button class="btn pri" data-hz="gs">${esc(t('hzd.gsGo',vp))}</button></div></section>
    <section><h4>${uicSvg('eye','')} ${esc(t('hzd.modes'))}</h4><div class="qaopts">${tg('fl',HZD.fl,'hzd.fl','text')}${tg('fd',HZD.fd,'hzd.fd','eyeOff')}${tg('lk',HZD.lock,'hzd.lock','lock')}${tg('cb',cb,'hzd.cb','palette')}${tg('dc',Q.dcy!==false,'hzd.dcyLg','hourglass')}${tg('rw',!!Q.memPer,'hzd.riw','books')}</div><p class="muted">${esc(t('hzd.modesSub'))}</p></section>
    <section class="hzdgrid"><button class="hzdtile" data-hz="mts">${uicSvg('link','')}<b>${esc(t('hzd.mtsAllT'))}</b><small>${esc(mts?t('hzd.mtsCnt',mts):t('hzd.mtsFrom'))}</small></button>
      <button class="hzdtile" data-hz="pr">${uicSvg('mosque','')}<b>${esc(t('hzd.prT'))}</b><small>${esc(t('hzd.prTile'))}</small></button>
      <button class="hzdtile" data-hz="sur">${uicSvg('sprout','')}<b>${esc(t('hzd.surT'))}</b><small>${esc(t('hzd.surTile'))}</small></button>
      <button class="hzdtile" data-hz="rlp">${uicSvg('repeat','')}<b>${esc(t('hzd.rlpT'))}</b><small>${esc(Q.rlp?t('hzd.rlpOn',Q.rlp.i+1,Q.rlp.ps.length):lost?t('hzd.lostN',lost):t('hzd.rlpNone'))}</small></button>
      <button class="hzdtile" data-hz="img">${uicSvg('share','')}<b>${esc(t('hzd.shT'))}</b><small>${esc(t('hzd.shSub'))}</small></button>
      <button class="hzdtile" data-hz="plan">${uicSvg('calendar','')}<b>${esc(t('hpl.t'))}</b><small>${esc(Q.hplan&&Q.hplan.from!=null?t('hzd.planOn'):t('hzd.planNo'))}</small></button></section>
    <section><h4>${uicSvg('clock','')} ${esc(t('hzd.bestT'))}</h4>${hzdBestHTML()}</section>
    <section><h4>${uicSvg('medal','')} ${esc(t('hzd.achT'))}</h4>${A.length?`<div class="hzdach">${A.slice().reverse().map(e=>`<div><b>${esc(t('hzd.juzN',e.j))}</b><small class="muted">${esc(gStr(keyToDate(e.at)))}${e.from&&hzdDays(e.from)>0?' · '+esc(t('hzd.inDays',hzdDays(e.from)-hzdDays(e.at))):''}</small></div>`).join('')}</div>`:`<p class="muted">${esc(t('hzd.achNone'))}</p>`}</section></div>`);
  const b=$('#infoBox');hzdGsCfgBind(b);
  b.querySelectorAll('[data-hzt]').forEach(x=>x.onclick=()=>{const k=x.dataset.hzt;if(k==='fl')hzdFl(!HZD.fl);else if(k==='fd')hzdFd(!HZD.fd);else if(k==='lk')hzdLockSet(!HZD.lock);
    else if(k==='cb'){S.settings.cb=!S.settings.cb;save();try{applyLook2()}catch(e){}}else if(k==='dc'){S.quran.dcy=S.quran.dcy===false;save();try{renderQMap()}catch(e){}}else if(k==='rw')hzdPerSet(!S.quran.memPer);hzdOpen()});
  b.querySelectorAll('[data-hz]').forEach(x=>x.onclick=()=>{const k=x.dataset.hz;if(k==='gs')hzdGsStart(vp);else if(k==='gsx'){hzdGsEnd(false);hzdOpen()}else if(k==='mts')hzdMtsList();else if(k==='pr')hzdPrOpen();else if(k==='sur')hzdSurOpen();else if(k==='rlp')hzdRlpOpen();else if(k==='img'){hzdClose();hzdMapImg()}else if(k==='plan')hplOpen()})}
/* the tools sheet */
try{hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{hzdEnsureBtn()}catch(e){}})}catch(e){}
