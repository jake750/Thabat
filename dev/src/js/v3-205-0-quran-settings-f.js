/* ============ 3.205.0 Quran settings list F: hifz (items 69–81) ============
   69 the daily portion and its unit · 70 strength levels: names, colours, days before a page fades a level · 71 fade speed
   72 daily review in pages or minutes, the auto-balance threshold · 73 recitation defaults (what hides, how it shows) · 74 guided-session templates
   75 what counts as review · 76 the map remembers its view and filter · 77 the teacher: name, fixed appointment, grades out of 10
   78 review-only weekdays · 79 weekly goal and plan lines in step · 80 read-only (no hifz tools) · 81 the page lock starts with a session
   State: S.quran.hfU, hfDef {lines}, hfRvD [], revMin, hfBal, hfSp, hfLv {n,c,d}, hfCnt {w,pr}, hfRc {mm,rv}, gsTpl [], hmF, mapTs, hfT {nm,dow,tm,sys}, hfRo, hfLock */
const QHF={lk:false,orig:{},sup:0,t0k:'',t0:0},QHF_MPP=3;
const QHF_LVC0=Object.assign({},MLV_C);
function qhfDays(k){const tk=todayKey();if(QHF.t0k!==tk){QHF.t0k=tk;QHF.t0=+keyToDate(tk)}return Math.round((QHF.t0-keyToDate(k))/864e5)}

/* ---- 69, 78, 79 the plan in numbers ---- */
function qhfPlan(){const H=S.quran.hplan;return H&&H.from!=null?H:null}
function qhfLines(){const H=qhfPlan();return H?(+H.lines||7):(+((S.quran.hfDef||{}).lines)||7)}
function qhfStudyDays(){const R=S.quran.hfRvD||[],H=qhfPlan(),D=(H&&Array.isArray(H.days)&&H.days.length)?H.days:[0,1,2,3,4,5,6];return D.filter(d=>!R.includes(d))}
function qhfPpw(){return Math.round(qhfLines()*qhfStudyDays().length/HPL_LINES*2)/2}
function qhfSyncPpw(){const P=S.quran.hpw;if(P)P.ppw=Math.max(.5,qhfPpw())}
function qhfSetLines(n){n=Math.max(1,Math.min(150,Math.round(n)));const H=qhfPlan();if(H)H.lines=n;else S.quran.hfDef=Object.assign(S.quran.hfDef||{},{lines:n});qhfSyncPpw()}
function qhfSetPpw(v){v=Math.max(.5,Math.min(100,+v||0));const n=Math.max(1,qhfStudyDays().length);qhfSetLines(v*HPL_LINES/n);S.quran.hpw=Object.assign({target:604},S.quran.hpw||{},{ppw:v})}
function qhfRvDay(){return(S.quran.hfRvD||[]).includes(keyToDate(todayKey()).getDay())}
{const _ht=hplToday;hplToday=function(){try{if(qhfRvDay())return[]}catch(e){}return _ht.apply(this,arguments)}}
try{hookFn('hplOpen',()=>hplOpen,f=>{hplOpen=f},'post',function(){try{qhfSyncPpw();if(!qhfRvDay())return;const w=$('#infoBox .hplw');if(!w)return;
  w.querySelectorAll(':scope>p').forEach(p=>{if(p.textContent===t('hpl.fin'))p.textContent=t('qhf.rvDayT')})}catch(e){}})}catch(e){}
try{hookFn('hplForm',()=>hplForm,f=>{hplForm=f},'post',function(){try{if(S.quran.hplan)return;const sel=$('#hplLines'),n=qhfLines(),R=S.quran.hfRvD||[];
  if(sel){if(!sel.querySelector(`option[value="${n}"]`))sel.insertAdjacentHTML('beforeend',`<option value="${n}">${esc(t('hpl.ln',n))}</option>`);sel.value=String(n)}
  $$('#infoBox [data-hd]').forEach(c=>{if(R.includes(+c.dataset.hd))c.checked=false})}catch(e){}})}catch(e){}
try{hookFn('openHplan',()=>openHplan,f=>{openHplan=f},'post',function(){try{const ok=$('#hpOk');if(!ok||ok.dataset.qhf)return;ok.dataset.qhf='1';const o=ok.onclick;
  ok.onclick=function(){const r=o.apply(this,arguments);try{const P=S.quran.hpw;if(P&&P.ppw){const n=Math.max(1,qhfStudyDays().length);qhfSetLines(P.ppw*HPL_LINES/n);save()}}catch(e){}return r}}catch(e){}})}catch(e){}

/* ---- 70 levels, 71 fade speed ---- */
function qhfLv(){return S.quran.hfLv||{}}
function qhfLvApply(){const V=qhfLv(),N=V.n||{},C=V.c||{},D=I18N[LANG];MLV.forEach(l=>{MLV_C[l]=C[l]||QHF_LVC0[l];if(!D)return;const k='lv.'+l,ck=LANG+'|'+k;if(!(ck in QHF.orig))QHF.orig[ck]=D[k];if(N[l])D[k]=N[l];else if(QHF.orig[ck]!==undefined)D[k]=QHF.orig[ck]});
  let st=$('#qhfLvCss');const css=MLV.filter(l=>C[l]).map(l=>`#hmap .hc.m.lv-${l},#hmap .hc.rv.lv-${l}{background:${C[l]}}`).join('');
  if(!css){if(st)st.remove();return}if(!st){st=document.createElement('style');st.id='qhfLvCss';document.head.append(st)}st.textContent=css}
{const _mo=mlvOf;mlvOf=function(p){const l=_mo(p),D=(S.quran.hfLv||{}).d;if(!D)return l;const Q=S.quran,k=(Q.rvLast||{})[p]||(Q.memAt||{})[p];if(!k)return l;
  let d=qhfDays(k),i=MLV.indexOf(l);if(i<0)return l;while(i<3){const n=+D[MLV[i]];if(!(n>0)||d<n)break;d-=n;i++}return MLV[i]}}
const QHF_SPF={slow:.6,fast:1.6};
{const _dc=hzdDecay;hzdDecay=function(p){const r=_dc.apply(this,arguments);return r*(QHF_SPF[S.quran.hfSp]||1)}}
function qhfHex(l){const C=qhfLv().c||{};if(C[l])return C[l];const d=document.createElement('i');d.style.cssText='position:absolute;width:1px;height:1px;background:'+QHF_LVC0[l];document.body.append(d);const c=getComputedStyle(d).backgroundColor;d.remove();
  const m=(c.match(/[\d.]+/g)||[0,0,0]).map(Number),f=/^color\(/.test(c)?255:1;return'#'+m.slice(0,3).map(x=>Math.max(0,Math.min(255,Math.round(x*f))).toString(16).padStart(2,'0')).join('')}

/* ---- 72 review in minutes, the balance threshold ---- */
function qhfRevFromMin(){const m=+S.quran.revMin;if(m>0)S.quran.review=Math.max(1,Math.min(60,Math.round(m/QHF_MPP)))}
function qhfBalCap(){const b=+S.quran.hfBal;return b>0?b:Math.max(8,2*(+S.quran.review||5))}

/* ---- 73 recitation defaults: the hide button hides the way you chose; reveal by dragging over the words ---- */
function qhfRc(){return S.quran.hfRc||{}}
function qhfAlt(){const m=qhfRc().mm;return m==='fl'||m==='fade'?m:''}
function qhfHidePaint(){const b=$('#qHideBtn');if(!b||!qhfAlt())return;const on=!!(HZD.fl||HZD.fd)&&!HZD.gs;if(S.quran.hide)return;b.classList.toggle('on',on);b.textContent=on?t('q.hideOff'):t('q.hideBtn')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#qHideBtn');if(!b)return;const m=qhfAlt();if(!m||HZD.gs)return;e.stopImmediatePropagation();e.preventDefault();
  if(S.quran.hide){qHideSet(false);return}if(HZD.fl||HZD.fd){HZD.fl=false;HZD.fd=false;hzdApply()}else if(m==='fl')hzdFl(true);else hzdFd(true);qhfHidePaint()},true);
try{hookFn('hzdApply',()=>hzdApply,f=>{hzdApply=f},'post',function(){try{qhfHidePaint()}catch(e){}})}catch(e){}
try{hookFn('qToolbarState',()=>qToolbarState,f=>{qToolbarState=f},'post',function(){try{qhfHidePaint()}catch(e){}})}catch(e){}
try{if(typeof QCB_TOG==='object'&&QCB_TOG.qHideBtn){const _o=QCB_TOG.qHideBtn;QCB_TOG.qHideBtn=()=>_o()||(!!qhfAlt()&&!!(HZD.fl||HZD.fd)&&!HZD.gs)}}catch(e){}
function qhfDragOn(){return!!S.quran.hide&&qhfRc().rv==='drag'&&curView()==='quran'}
function qhfRcApply(){document.documentElement.classList.toggle('qhfdrag',qhfRc().rv==='drag')}
{let on=false,n=0,last=null;const W='#spread .ml span[data-k]';
  const rev=w=>{if(!w||w===last)return;last=w;if(qRev.has(w.dataset.k))return;const id=qwrId(w);if(QWR.has(id))return;QWR.add(id);w.classList.add('wrev');n++;if(n===2||n%4===0)vib(6)};
  window.addEventListener('pointerdown',e=>{if(e.button>0||!qhfDragOn())return;const w=e.target.closest&&e.target.closest(W);if(!w)return;on=true;n=0;last=null;QHF.st=w},true);
  window.addEventListener('pointermove',e=>{if(!on)return;const el=document.elementFromPoint(e.clientX,e.clientY),w=el&&el.closest&&el.closest(W);if(!w)return;if(n===0&&w!==QHF.st)rev(QHF.st);rev(w)},true);
  const end=()=>{if(!on)return;on=false;if(n>0)QHF.sup=Date.now()+450};
  window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);
  window.addEventListener('click',e=>{if(QHF.sup&&Date.now()<QHF.sup){QHF.sup=0;e.stopImmediatePropagation();e.preventDefault()}},true);
  /* the page swipe and long press do not start on a hidden word while dragging reveals */
  const stop=e=>{if(qhfDragOn()&&e.target.closest&&e.target.closest(W))e.stopPropagation()};
  window.addEventListener('touchstart',stop,{capture:true,passive:true});window.addEventListener('touchmove',stop,{capture:true,passive:true})}

/* ---- 74 guided-session templates ---- */
function qhfTpl(){return Array.isArray(S.quran.gsTpl)?S.quran.gsTpl:[]}
{const _h=hzdGsCfgHTML;hzdGsCfgHTML=function(){const h=_h.apply(this,arguments),T=qhfTpl();if(!T.length)return h;
  return`<div class="qhftpc" role="group" aria-label="${esc(t('qhf.tpl'))}">${T.map((x,i)=>`<button type="button" class="btn sm ghost" data-qhfta="${i}">${esc(x.n)} <small>${x.look}·${x.mem}·${x.link}</small></button>`).join('')}</div>`+h}}
{const _b=hzdGsCfgBind;hzdGsCfgBind=function(root){const r=_b.apply(this,arguments);try{root.querySelectorAll('[data-qhfta]').forEach(b=>b.onclick=()=>{const x=qhfTpl()[+b.dataset.qhfta];if(!x)return;
  const c=Object.assign(hzdGsCfg(),{look:x.look,mem:x.mem,link:x.link},x.mm?{mm:x.mm}:{});S.quran.gsCfg=c;save();
  root.querySelectorAll('[data-gc]').forEach(i=>{const k=i.dataset.gc;if(c[k]!=null)i.value=String(c[k])});root.querySelectorAll('[data-qhfta]').forEach(y=>y.classList.toggle('on',y===b));toast(t('qhf.tplOn',x.n))})}catch(e){}return r}}

/* ---- 75 what counts as review ---- */
{const _sp=qSetPage;qSetPage=function(np){const old=S.quran.page;const r=_sp.apply(this,arguments);try{const C=S.quran.hfCnt;if(C&&C.w&&old>0&&np>old&&np-old<=2){const M=new Set(S.quran.memorized||[]),tk=todayKey(),RL=S.quran.rvLast||(S.quran.rvLast={});let ch=0;
  for(let p=old+1;p<=np;p++)if(M.has(p)&&RL[p]!==tk){RL[p]=tk;ch=1}if(ch)save()}}catch(e){}return r}}
try{hookFn('hzdPrOpen',()=>hzdPrOpen,f=>{hzdPrOpen=f},'post',function(){try{const b=$('#hzdPs');if(!b||b.dataset.qhf)return;b.dataset.qhf='1';const o=b.onclick;
  b.onclick=function(){const C=S.quran.hfCnt;if(!C||C.pr!==false)return o.apply(this,arguments);const snap=Object.assign({},S.quran.rvLast||{}),n0=JSON.stringify(snap);const r=o.apply(this,arguments);
    if(JSON.stringify(S.quran.rvLast||{})!==n0){S.quran.rvLast=snap;save();try{renderQAll()}catch(e){}toast(t('qhf.prNo'))}return r}}catch(e){}})}catch(e){}

/* ---- 76 the map: a tasmi' view and a filter, both remembered ---- */
/* the filter row (3.197 QPD.flt) is remembered in S.quran.hmF */
function qhfMfOpts(){return[['','qhf.mfAll'],['old',t('qpd.fOld',+S.quran.fltN||14)],['ts','qpd.fTs'],['weak','qpd.fWeak']]}
try{if(S.quran.hmF&&typeof QPD==='object')QPD.flt=S.quran.hmF}catch(e){}
try{hookFn('qpdFltPaint',()=>qpdFltPaint,f=>{qpdFltPaint=f},'post',function(){try{const f=QPD.flt||'';if(f!==(S.quran.hmF||'')){if(f)S.quran.hmF=f;else delete S.quran.hmF;save()}}catch(e){}})}catch(e){}
function qhfMv(){const Q=S.quran;return Q.mapTs?'ts':Q.mapStr?'str':Q.mapRep?'rep':''}
function qhfSetMv(v){const Q=S.quran;Q.mapStr=v==='str';Q.mapRep=v==='rep';if(v==='ts')Q.mapTs=true;else delete Q.mapTs;if(!Q.mapStr)delete Q.mapStr;if(!Q.mapRep)delete Q.mapRep}
function qhfGrOf(e){return e?(e.gr||'n'):''}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#qhsBtn,#qmrBtn'))delete S.quran.mapTs},true);
function qhfMapPaint(){const hm=$('#hmap'),box=$('#qMap');if(!hm||!box)return;const Q=S.quran,D=(Q.hfLv||{}).d,ts=!!Q.mapTs,lvl=!!(D&&Object.keys(D).length)||!!(Q.hfLv&&Q.hfLv.c);
  const TL=ts&&typeof qc1TsLast==='function'?qc1TsLast():{};
  hm.classList.toggle('qhfmts',ts);
  hm.querySelectorAll('.hc[data-p]').forEach(c=>{const p=+c.dataset.p,mem=c.classList.contains('m')||c.classList.contains('rv');
    if(lvl&&mem){const l=mlvOf(p);MLV.forEach(x=>c.classList.toggle('lv-'+x,x===l))}
    if(ts){const g=mem?qhfGrOf(TL[p]):'';if(g)c.dataset.qhg=g;else delete c.dataset.qhg}else if(c.dataset.qhg)delete c.dataset.qhg});
  const h3=box.querySelector('h3 span');if(h3&&!$('#qhfTsBtn')){h3.insertAdjacentHTML('beforeend',` <button class="btn sm ghost qmrb${ts?' on':''}" id="qhfTsBtn" aria-pressed="${ts}" title="${esc(t('qhf.mTsTip'))}">${uicSvg('cap','')} ${esc(t('qhf.mTs'))}</button>`);
    $('#qhfTsBtn').onclick=()=>{qhfSetMv(Q.mapTs?'':'ts');save();renderQMap()}}
  const lg=box.querySelector('.hlegend');if(lg&&ts&&!box.querySelector('.qhftslg'))lg.insertAdjacentHTML('afterend',`<div class="qhftslg">${['ex','vg','g','rp'].map(g=>`<span><i data-qhg="${g}"></i>${esc(t('qc1.gr.'+g))}</span>`).join('')}<span><i data-qhg="n"></i>${esc(t('qhf.tsNoGr'))}</span></div>`);
  try{qhfTsAuto()}catch(e){}}
try{hookFn('renderQMap',()=>renderQMap,f=>{renderQMap=f},'post',function(){try{qhfMapPaint()}catch(e){console.error(e)}})}catch(e){}

/* ---- 77 the teacher: name, fixed appointment, grades out of 10 ---- */
function qhfT(){return S.quran.hfT||{}}
function qhfScGr(n){return n>=9?'ex':n>=8?'vg':n>=6?'g':'rp'}
function qhfNextAppt(){const T=qhfT();if(T.dow==null||T.dow==='')return null;const t0=keyToDate(todayKey());for(let i=0;i<8;i++){const d=addDays(t0,i);if(d.getDay()!==+T.dow)continue;
  if(i===0&&T.tm){const[h,m]=T.tm.split(':').map(Number),n=new Date();if(n.getHours()*60+n.getMinutes()>=h*60+(m||0))continue}return dKey(d)}return null}
function qhfTsAuto(force){const T=qhfT();if(T.dow==null||T.dow==='')return;const Q=S.quran,N=Q.tsNx;if(!force&&N&&N.d>=todayKey())return;const d=qhfNextAppt();if(d&&typeof hzdTsSave==='function')hzdTsSave(d,T.tm||'')}
function qhfTsList(){const b=$('#infoBox');if(!b)return;const by={};qc1Ts().forEach(e=>{by[e.id]=e});b.querySelectorAll('[data-qc1del]').forEach(x=>{const e=by[x.dataset.qc1del];if(!e||!e.sc)return;const row=x.previousElementSibling;if(!row)return;
  let g=row.querySelector('.qc1gr');if(!g){row.querySelector('b').insertAdjacentHTML('afterend',' <span class="qc1gr"></span>');g=row.querySelector('.qc1gr')}g.className='qc1gr g-'+qhfScGr(e.sc);g.textContent=t('qhf.sc',e.sc)})}
try{hookFn('qc1TsOpen',()=>qc1TsOpen,f=>{qc1TsOpen=f},'post',function(){try{const b=$('#infoBox'),T=qhfT(),w=$('#qc1W');if(!b||!w)return;if(T.nm)w.value=T.nm;qhfTsList();
  if(T.sys!=='10')return;const g=b.querySelector('.qc1grs');if(!g||g.querySelector('.qhfsc'))return;g.classList.add('qhf10');
  g.insertAdjacentHTML('beforeend',`<div class="qhfsc">${Array.from({length:10},(_,i)=>`<button type="button" class="btn sm" data-qhfsc="${i+1}" aria-pressed="false">${i+1}</button>`).join('')}</div>`);let sc=0;
  g.querySelectorAll('[data-qhfsc]').forEach(x=>x.onclick=()=>{const v=+x.dataset.qhfsc;sc=sc===v?0:v;g.querySelectorAll('[data-qhfsc]').forEach(y=>{const on=+y.dataset.qhfsc===sc;y.classList.toggle('on',on);y.setAttribute('aria-pressed',on)});
    const want=sc?qhfScGr(sc):'',cur=g.querySelector('[data-qc1g].on'),cg=cur?cur.dataset.qc1g:'';if(cg!==want){const tg=g.querySelector(`[data-qc1g="${want||cg}"]`);if(tg)tg.click()}});
  const add=$('#qc1Add');if(add&&!add.dataset.qhf){add.dataset.qhf='1';const o=add.onclick;add.onclick=function(){const n0=qc1Ts().length,v=sc;const r=o.apply(this,arguments);const L_=qc1Ts();if(v&&L_.length>n0){L_[L_.length-1].sc=v;save();qhfTsList()}return r}}}catch(e){console.error(e)}})}catch(e){}

/* ---- 80 read-only, 81 the lock starts with a session ---- */
function qhfRoApply(){document.documentElement.classList.toggle('qhfro',!!S.quran.hfRo)}
{const _c=qtbCur;qtbCur=function(){const c=_c.apply(this,arguments);return S.quran&&S.quran.hfRo&&c==='h'?'r':c}}
{const _q=qlyCur;qlyCur=function(){const c=_q.apply(this,arguments);return S.quran&&S.quran.hfRo&&c==='hz'?'kh':c}}
{const _gs=hzdGsStart;hzdGsStart=function(){if(S.quran.hfRo)return;const r=_gs.apply(this,arguments);try{if(S.quran.hfLock&&HZD.gs&&!HZD.lock){hzdLockSet(true);QHF.lk=true}}catch(e){}return r}}
{const _ge=hzdGsEnd;hzdGsEnd=function(){const r=_ge.apply(this,arguments);try{if(QHF.lk){QHF.lk=false;if(HZD.lock){HZD.lock=false;document.documentElement.classList.remove('hzdlock');hzdBtnPaint()}}}catch(e){}return r}}

/* ---- the rows in the Quran settings window (hifz section) ---- */
function qhfTg(attr,on,ic,k){return`<button type="button" class="qaopt${on?' on':''}" ${attr} aria-pressed="${!!on}">${uicSvg(ic,'')}<span>${esc(t(k))}</span><i></i></button>`}
function qhfOpt(arr,cur){return arr.map(([v,k])=>`<option value="${v}" ${String(cur??'')===String(v)?'selected':''}>${esc(t(k))}</option>`).join('')}
function qhfRowsHTML(){const Q=S.quran,V=qhfLv(),N=V.n||{},D=V.d||{},sd=L().sdays,dn=L().days,R=Q.hfRvD||[],T=qhfTpl(),Cn=Q.hfCnt||{},Rc=qhfRc(),pu=Q.hfU==='p',ln=qhfLines(),c=hzdGsCfg();
  return`<div class="qbvblk qhfblk"><h5 class="qbvh">${esc(t('qhf.h'))}</h5>
    <div class="qpdrow" data-qhf="por"><span>${esc(t('qhf.por'))}</span><span class="row qwerow"><input class="in num" type="number" min="${pu?0.5:1}" max="${pu?10:150}" step="${pu?0.5:1}" data-qhfi="por" value="${pu?Math.max(.5,Math.round(ln/HPL_LINES*2)/2):ln}" aria-label="${esc(t('qhf.por'))}"><select class="in" data-qhfs="pu">${qhfOpt([['','qhf.uLn'],['p','qhf.uPg']],Q.hfU||'')}</select></span></div>
    <div class="qpdrow qwecol" data-qhf="rvd"><span>${esc(t('qhf.rvd'))}</span><div class="qwedays">${[6,0,1,2,3,4,5].map(i=>`<button type="button" class="qwed${R.includes(i)?' on':''}" data-qhfd7="${i}" aria-pressed="${R.includes(i)}" title="${esc(dn[i])}">${esc(sd[i])}</button>`).join('')}</div></div>
    <label class="qpdrow" data-qhf="ppw"><span>${esc(t('qhf.ppw'))}<small class="qhfh">${esc(t('qhf.ppwH',ln,qhfStudyDays().length))}</small></span><input class="in num" type="number" min="0.5" max="100" step="0.5" data-qhfi="ppw" value="${qhfPpw()}"></label>
    <div class="qpdrow" data-qhf="rvm"><span>${esc(t('qhf.rvm'))}</span><span class="row qwerow">${Q.revMin?`<input class="in num" type="number" min="5" max="180" step="5" data-qhfi="rm" value="${+Q.revMin}" aria-label="${esc(t('qhf.uMin'))}">`:''}<select class="in" data-qhfs="ru">${qhfOpt([['','qhf.uPg'],['m','qhf.uMin']],Q.revMin?'m':'')}</select></span></div>
    <label class="qpdrow" data-qhf="bal"><span>${esc(t('qhf.bal'))}</span><input class="in num" type="number" min="1" max="604" data-qhfi="bal" value="${+Q.hfBal>0?+Q.hfBal:''}" placeholder="${Math.max(8,2*(+Q.review||5))}"></label>
    <label class="qpdrow" data-qhf="sp"><span>${esc(t('qhf.sp'))}</span><select class="in" data-qhfs="sp" ${Q.dcy===false?'disabled':''}>${qhfOpt([['slow','qhf.spS'],['','qhf.spM'],['fast','qhf.spF']],Q.hfSp||'')}</select></label>
    <div class="qpdrow qwecol" data-qhf="lv"><span>${esc(t('qhf.lv'))}</span><div class="qhflv"><small></small><small>${esc(t('qhf.lvN'))}</small><small>${esc(t('qhf.lvD'))}</small>${MLV.map((l,i)=>`<input type="color" class="qhfc" data-qhfc="${l}" value="${qhfHex(l)}" aria-label="${esc(t('qdb.mkC'))}: ${esc(t('lv.'+l))}"><input class="in" maxlength="20" data-qhfn="${l}" value="${esc(N[l]||'')}" placeholder="${esc(QHF.orig[LANG+'|lv.'+l]||t('lv.'+l))}" aria-label="${esc(t('qhf.lvN'))}"><input class="in" type="text" inputmode="numeric" maxlength="3" data-qhfdd="${l}" value="${i<3&&+D[l]>0?+D[l]:''}" placeholder="${i<3?'—':''}" ${i===3?'disabled':''} aria-label="${esc(t('qhf.lvD'))}">`).join('')}</div><small class="muted qhfsub">${esc(t('qhf.lvSub'))}</small></div>
    <div class="qpdrow qwecol" data-qhf="cnt"><span>${esc(t('qhf.cnt'))}</span><div class="qaopts">${qhfTg('data-qhft="w"',!!Cn.w,'book','qhf.cntW')}${qhfTg('data-qhft="pr"',Cn.pr!==false,'mosque','qhf.cntPr')}</div><small class="muted qhfsub">${esc(t('qhf.cntMan'))}</small></div>
    <div class="qpdrow qwecol" data-qhf="rc"><span>${esc(t('qhf.rc'))}</span><div class="qhf2"><label><small>${esc(t('qhf.rcH'))}</small><select class="in" data-qhfs="mm">${qhfOpt([['','hzd.mm.hide'],['fl','hzd.mm.fl'],['fade','hzd.mm.fade']],Rc.mm||'')}</select></label><label><small>${esc(t('qhf.rcR'))}</small><select class="in" data-qhfs="rv">${qhfOpt([['','qhf.rvTap'],['drag','qhf.rvDrag']],Rc.rv||'')}</select></label></div></div>
    <div class="qpdrow qwecol" data-qhf="tpl"><span>${esc(t('qhf.tpl'))}</span><div class="qhftpl">${T.map((x,i)=>`<span class="qhftp"><b>${esc(x.n)}</b><small>${x.look}·${x.mem}·${x.link}</small><button type="button" class="btn sm ghost" data-qhftd="${i}" aria-label="${esc(t('del'))}: ${esc(x.n)}">${uicSvg('x','')}</button></span>`).join('')}
      <span class="qhftpn"><input class="in" maxlength="24" data-qhfi="tpn" placeholder="${esc(t('qhf.tplPh'))}" aria-label="${esc(t('qhf.tplPh'))}"><button type="button" class="btn sm" data-qhft="tps">${uicSvg('save','')} ${esc(t('qhf.tplSave'))}</button></span><small class="muted qhfsub">${esc(t('qhf.tplSub',c.look,c.mem,c.link))}</small></div></div>
    <div class="qpdrow qwecol" data-qhf="map"><span>${esc(t('qhf.map'))}</span><div class="qhf2"><label><small>${esc(t('qhf.mv'))}</small><select class="in" data-qhfs="mv">${qhfOpt([['','qhf.mvN'],['str','qhs.btn'],['rep','qmr.btn'],['ts','qhf.mTs']],qhfMv())}</select></label><label><small>${esc(t('qhf.mf'))}</small><select class="in" data-qhfs="mf">${qhfMfOpts().map(([v,k])=>`<option value="${v}" ${(Q.hmF||'')===v?'selected':''}>${esc(v==='old'?k:t(k))}</option>`).join('')}</select></label></div></div>
    <div class="qaopts">${qhfTg('data-qhft="ro"',!!Q.hfRo,'eyeOff','qhf.ro')}${qhfTg('data-qhft="lk"',!!Q.hfLock,'lock','qhf.lk')}</div></div>`}
function qhfTsHTML(){const Q=S.quran,T=qhfT(),dn=L().days,N=Q.tsNx&&Q.tsNx.d>=todayKey()?Q.tsNx:null,has=T.dow!=null&&T.dow!=='';
  return`<div class="qbvblk qhfts"><h5 class="qbvh">${esc(t('qhf.tsH'))}</h5>
    <label class="qpdrow" data-qhf="tn"><span>${esc(t('qhf.tn'))}</span><input class="in" maxlength="60" data-qhfi="tn" value="${esc(T.nm||'')}" placeholder="${esc(t('qc1.whoPh'))}"></label>
    <div class="qpdrow qwecol" data-qhf="ta"><span>${esc(t('qhf.ta'))}</span><div class="qhf2"><select class="in" data-qhfs="tdow" aria-label="${esc(t('qhf.ta'))}"><option value="">${esc(t('qhf.taNone'))}</option>${[6,0,1,2,3,4,5].map(i=>`<option value="${i}" ${has&&+T.dow===i?'selected':''}>${esc(dn[i])}</option>`).join('')}</select><input class="in" type="time" data-qhfi="ttm" value="${esc(T.tm||'')}" ${has?'':'disabled'} aria-label="${esc(t('qhf.taTm'))}"></div>
      ${N?`<small class="muted qhfsub">${esc(t('qhf.taNext',hStr(keyToDate(N.d))+' · '+gStr(keyToDate(N.d))+(N.tm?' · '+N.tm:'')))}</small>`:''}</div>
    <label class="qpdrow" data-qhf="tg"><span>${esc(t('qhf.tg'))}</span><select class="in" data-qhfs="tsys">${qhfOpt([['','qhf.tgW'],['10','qhf.tg10']],T.sys||'')}</select></label></div>`}
{const _qa=qsaAfter;qsaAfter=function(){try{const set=$('#infoBox .qpdset');if(set&&!set.dataset.qsa&&!set.querySelector('.qhfblk')){
  const hz=[...set.querySelectorAll(':scope>section')].find(s=>{const h=s.querySelector('h4');return h&&h.textContent.includes(t('qpd.sHifz'))});
  if(hz){const btns=hz.querySelector(':scope>.qpdbtns');(btns||hz.lastElementChild).insertAdjacentHTML('beforebegin',qhfRowsHTML());hz.insertAdjacentHTML('beforeend',qhfTsHTML());qhfWire(hz)}}}catch(e){console.error(e)}
  const r=_qa.apply(this,arguments);
  try{const w=$('#qpsRev');if(w&&S.quran.revMin){w.disabled=true;w.value=S.quran.review;const row=w.closest('.qpdrow');if(row&&!row.classList.contains('qsaoff'))qsaOff(row,t('qhf.fromMin'))}}catch(e){}
  return r}}
function qhfWire(root){const Q=S.quran,re=()=>{save();try{renderQAll()}catch(e){}qpdSetOpen()},soft=()=>{save();try{renderQAll()}catch(e){}};
  const ppwPaint=()=>{const i=root.querySelector('[data-qhfi="ppw"]'),h=root.querySelector('.qhfh');if(i&&document.activeElement!==i)i.value=qhfPpw();if(h)h.textContent=t('qhf.ppwH',qhfLines(),qhfStudyDays().length)};
  root.querySelectorAll('[data-qhfs]').forEach(s=>s.onchange=()=>{const k=s.dataset.qhfs,v=s.value;
    if(k==='pu'){if(v)Q.hfU=v;else delete Q.hfU;save();qpdSetOpen();return}
    if(k==='ru'){if(v==='m')Q.revMin=Math.max(5,Math.round((+Q.review||5)*QHF_MPP/5)*5);else delete Q.revMin;qhfRevFromMin();re();return}
    if(k==='sp'){if(v)Q.hfSp=v;else delete Q.hfSp;soft();return}
    if(k==='mm'||k==='rv'){const R=Object.assign({},qhfRc());if(v)R[k]=v;else delete R[k];if(Object.keys(R).length)Q.hfRc=R;else delete Q.hfRc;
      if(k==='mm'){Q.gsCfg=Object.assign(hzdGsCfg(),{mm:v||'hide'})}qhfRcApply();save();return}
    if(k==='mv'){qhfSetMv(v);soft();return}
    if(k==='mf'){if(v)Q.hmF=v;else delete Q.hmF;try{QPD.flt=v||null}catch(e){}soft();return}
    const T=Object.assign({},qhfT());
    if(k==='tdow'){if(v==='')delete T.dow;else T.dow=+v;Q.hfT=T;if(v==='')qhfTClean();save();if(v!=='')qhfTsAuto(true);qpdSetOpen();return}
    if(k==='tsys'){if(v)T.sys=v;else delete T.sys;Q.hfT=T;qhfTClean();save();return}});
  root.querySelectorAll('[data-qhfi]').forEach(s=>{const k=s.dataset.qhfi;
    s.oninput=()=>{const n=+s.value;if(k==='por'){if(!(n>0))return;qhfSetLines(Q.hfU==='p'?n*HPL_LINES:n);soft();ppwPaint()}
      else if(k==='ppw'){if(!(n>0))return;qhfSetPpw(n);soft();const h=root.querySelector('.qhfh');if(h)h.textContent=t('qhf.ppwH',qhfLines(),qhfStudyDays().length);const p=root.querySelector('[data-qhfi="por"]');if(p)p.value=Q.hfU==='p'?Math.round(qhfLines()/HPL_LINES*2)/2:qhfLines()}
      else if(k==='rm'){if(!(n>0))return;Q.revMin=Math.max(5,Math.min(180,Math.round(n)));qhfRevFromMin();soft();const w=$('#qpsRev');if(w)w.value=Q.review}
      else if(k==='bal'){if(n>0)Q.hfBal=Math.min(604,Math.round(n));else delete Q.hfBal;save()}};
    s.onchange=()=>{if(k==='tn'){const v=s.value.trim().slice(0,60),T=Object.assign({},qhfT());if(v)T.nm=v;else delete T.nm;Q.hfT=T;qhfTClean();save()}
      else if(k==='ttm'){const T=Object.assign({},qhfT());if(s.value)T.tm=s.value;else delete T.tm;Q.hfT=T;save();qhfTsAuto(true);qpdSetOpen()}
      else if(k==='por'||k==='ppw'||k==='rm')qpdSetOpen()}});
  root.querySelectorAll('[data-qhfd7]').forEach(b=>b.onclick=()=>{const i=+b.dataset.qhfd7;let R=(Q.hfRvD||[]).slice();if(R.includes(i))R=R.filter(x=>x!==i);else{if(R.length>=6){toast(t('qwe.offMax'));return}R.push(i)}
    if(R.length)Q.hfRvD=R.sort();else delete Q.hfRvD;qhfSyncPpw();b.classList.toggle('on',R.includes(i));b.setAttribute('aria-pressed',R.includes(i));soft();ppwPaint()});
  root.querySelectorAll('[data-qhfc]').forEach(c=>c.onchange=()=>{const l=c.dataset.qhfc,V=Object.assign({},qhfLv()),C=Object.assign({},V.c||{});C[l]=c.value;V.c=C;Q.hfLv=V;qhfLvClean();
    const d0=(()=>{const x=Object.assign({},C);delete x[l];Q.hfLv.c=x;const h=qhfHex(l);Q.hfLv.c=C;return h})();if(c.value.toLowerCase()===d0.toLowerCase()){delete C[l];qhfLvClean()}save();qhfLvApply();try{renderQMap()}catch(e){}});
  root.querySelectorAll('[data-qhfn]').forEach(c=>c.onchange=()=>{const l=c.dataset.qhfn,v=c.value.trim().slice(0,20),V=Object.assign({},qhfLv()),N=Object.assign({},V.n||{});if(v)N[l]=v;else delete N[l];V.n=N;Q.hfLv=V;qhfLvClean();save();qhfLvApply();try{renderQAll()}catch(e){}});
  root.querySelectorAll('[data-qhfdd]').forEach(c=>c.oninput=()=>{const l=c.dataset.qhfdd,n=Math.max(0,Math.min(999,Math.round(+c.value||0))),V=Object.assign({},qhfLv()),D=Object.assign({},V.d||{});if(n>0)D[l]=n;else delete D[l];V.d=D;Q.hfLv=V;qhfLvClean();soft()});
  root.querySelectorAll('[data-qhft]').forEach(b=>b.onclick=()=>{const k=b.dataset.qhft;
    if(k==='w'||k==='pr'){const C=Object.assign({},Q.hfCnt||{});if(k==='w'){if(C.w)delete C.w;else C.w=1}else{if(C.pr===false)delete C.pr;else C.pr=false}if(Object.keys(C).length)Q.hfCnt=C;else delete Q.hfCnt;save();qpdSetOpen();return}
    if(k==='ro'){if(Q.hfRo)delete Q.hfRo;else{Q.hfRo=1;try{if(HZD.gs)hzdGsEnd();if(HZD.fl||HZD.fd){HZD.fl=false;HZD.fd=false;hzdApply()}}catch(e){}}qhfRoApply();save();try{qtbApply();qlyApply()}catch(e){}qpdSetOpen();return}
    if(k==='lk'){if(Q.hfLock)delete Q.hfLock;else Q.hfLock=1;save();qpdSetOpen();return}
    if(k==='tps'){const i=root.querySelector('[data-qhfi="tpn"]'),n=(i&&i.value.trim().slice(0,24))||'';if(!n){toast(t('qhf.tplName'));if(i)i.focus();return}const c=hzdGsCfg(),L_=qhfTpl().filter(x=>x.n!==n);
      L_.push({n,look:c.look,mem:c.mem,link:c.link,mm:c.mm});Q.gsTpl=L_.slice(-8);save();toast(t('qhf.tplSaved',n));qpdSetOpen()}});
  root.querySelectorAll('[data-qhftd]').forEach(b=>b.onclick=()=>{const L_=qhfTpl().slice();L_.splice(+b.dataset.qhftd,1);if(L_.length)Q.gsTpl=L_;else delete Q.gsTpl;save();qpdSetOpen()})}
function qhfLvClean(){const V=S.quran.hfLv;if(!V)return;['n','c','d'].forEach(k=>{if(V[k]&&!Object.keys(V[k]).length)delete V[k]});if(!Object.keys(V).length)delete S.quran.hfLv}
function qhfTClean(){const T=S.quran.hfT;if(T&&!Object.keys(T).length)delete S.quran.hfT}
{const _d=qsaDefs;qsaDefs=function(){const L_=_d.apply(this,arguments),Q=S.quran,T=()=>Q.hfT||{},dT=(...k)=>()=>{const x=Object.assign({},T());k.forEach(y=>delete x[y]);Q.hfT=x;qhfTClean()};
  return L_.concat([['[data-qhf="por"]',()=>!!(Q.hfU||Q.hfDef),()=>{delete Q.hfU;delete Q.hfDef}],['[data-qhf="rvd"]',()=>!!Q.hfRvD,()=>{delete Q.hfRvD;qhfSyncPpw()}],['[data-qhf="rvm"]',()=>!!Q.revMin,()=>{delete Q.revMin}],
    ['[data-qhf="bal"]',()=>!!Q.hfBal,()=>{delete Q.hfBal}],['[data-qhf="sp"]',()=>!!Q.hfSp,()=>{delete Q.hfSp}],['[data-qhf="lv"]',()=>!!Q.hfLv,()=>{delete Q.hfLv;qhfLvApply()}],['[data-qhf="cnt"]',()=>!!Q.hfCnt,()=>{delete Q.hfCnt}],
    ['[data-qhf="rc"]',()=>!!Q.hfRc,()=>{delete Q.hfRc;if(Q.gsCfg)delete Q.gsCfg.mm;qhfRcApply()}],['[data-qhf="map"]',()=>!!(Q.hmF||qhfMv()),()=>{delete Q.hmF;qhfSetMv('');try{QPD.flt=null}catch(e){}}],['[data-qhft="ro"]',()=>!!Q.hfRo,()=>{delete Q.hfRo;qhfRoApply()}],['[data-qhft="lk"]',()=>!!Q.hfLock,()=>{delete Q.hfLock}],
    ['[data-qhf="tn"]',()=>!!T().nm,dT('nm')],['[data-qhf="ta"]',()=>T().dow!=null,dT('dow','tm')],['[data-qhf="tg"]',()=>!!T().sys,dT('sys')]])}}
{const _i=qsaIndex;qsaIndex=function(){return _i.apply(this,arguments).concat([['hifz','qhf.por','[data-qhfi="por"]'],['hifz','qhf.rvd','[data-qhf="rvd"]'],['hifz','qhf.ppw','[data-qhfi="ppw"]'],['hifz','qhf.rvm','[data-qhfs="ru"]'],['hifz','qhf.bal','[data-qhfi="bal"]'],
  ['hifz','qhf.sp','[data-qhfs="sp"]'],['hifz','qhf.lv','[data-qhf="lv"]'],['hifz','qhf.cnt','[data-qhf="cnt"]'],['hifz','qhf.rc','[data-qhf="rc"]'],['hifz','qhf.tpl','[data-qhf="tpl"]'],['hifz','qhf.map','[data-qhf="map"]'],
  ['hifz','qhf.ro','[data-qhft="ro"]'],['hifz','qhf.lk','[data-qhft="lk"]'],['hifz','qhf.tn','[data-qhfi="tn"]'],['hifz','qhf.ta','[data-qhf="ta"]'],['hifz','qhf.tg','[data-qhfs="tsys"]']])}}
QSA_NEW.push(['[data-qhf="lv"]','qhfLv','3.205.0'],['[data-qhf="tpl"]','qhfTpl','3.205.0'],['[data-qhft="ro"]','qhfRo','3.205.0']);

/* ---- start ---- */
try{qhfLvApply();qhfRcApply();qhfRoApply()}catch(e){}
{hookFn('applyI18n',()=>applyI18n,f=>{applyI18n=f},'post',function(){try{qhfLvApply()}catch(e){}})}
setTimeout(()=>{try{qhfTsAuto()}catch(e){}},5000);
