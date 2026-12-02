/* ============ 3.207.0 Quran settings list H (dev/lists/2026-11-30-quran-settings-list.md 90–97): sync, transfer, restore ============ */
/* A Quran setting = a key of QKP_G (groups view, bar, ayb, rem, wird, hifz). Never in it: progress, bookmarks, memorised pages, plans, the riwaya
   (it keeps its own place) and memPer (switching it moves the memorising map).
   90 localStorage thabat.qkp.dev = the groups that stay on this device (view and bar were the 3.201 switch thabat.qdev); QBV_DEVQ / QBV_DEVS are
      refilled from it, so the 3.201 masks of syRecs / sySetRec do the work.
   91 export / import a file (checked by qkpClean: known keys, right types, no markup), 92 thabat://qset/<b64> (shown first, never applied by itself; the
      teacher is left out), 93 ready-made sets, 94 S.quran.qkpP [{id,nm,at,s}] your own, 95 reset on three levels, 96 changes in the 3.197 log
      (k 'set', c [[path,before,after]]) while the window is open and for every bulk change, 97 localStorage thabat.qkp.last → thabat.qkp.pre at an update. */
const QKP_G={view:{q:['dark','dBr','nBr','frame','turn','disp','vw','qlyOff','ayFocus','div','cpF','tjw'],s:['qKeepOn','qKoMin','qEdgeTap']},
  bar:{q:['bar','pins']},ayb:{q:['ayb']},rem:{q:['rem','rmx','hzNtf','fsDnd']},
  wird:{q:['wird','wirdU','wirdM','wStop','weUnit','weDow','weRam','weCnt','weDef','weOff','weBh','weCap','weTask','trvOff','trvF','wSes'],s:['kahf','mulk','tarChip']},
  hifz:{q:['review','revMin','dcy','smart','rpGoal','hfU','hfDef','hfRvD','hfBal','hfSp','hfLv','hfCnt','hfRc','gsTpl','hmF','mapTs','hfT','hfRo','hfLock','topicsOn','mapStr','mapRep','gsCfg'],s:['cb','qListenTime','qfsTime']}};
const QKP_IC={view:'book',bar:'toolbox',ayb:'text',rem:'bell',wird:'target',hifz:'brain'};
const QKP_T={n:['dBr','nBr','qKoMin','wird','wirdM','weRam','weCap','trvF','review','revMin','rpGoal','hfBal'],a:['pins','weOff','wSes','hfRvD','gsTpl'],
  o:['disp','vw','cpF','bar','ayb','rem','rmx','weDow','weUnit','weDef','weTask','hfDef','hfLv','hfCnt','hfRc','hfT','gsCfg'],b:['dark','qlyOff','ayFocus','tjw','qKeepOn','qEdgeTap','hzNtf','fsDnd','wStop','trvOff','kahf','mulk','tarChip','dcy','smart','mapTs','mapStr','mapRep','hfRo','hfLock','topicsOn','cb','qListenTime','qfsTime']};
const QKP_RG={dBr:[.3,2],nBr:[.3,2],qKoMin:[0,240],wird:[1,604],wirdM:[1,600],weRam:[0,604],weCap:[0,604],trvF:[.1,1],review:[1,60],revMin:[0,600],rpGoal:[0,100]};
/* what must never be missing */
const QKP_D={'q:dark':true,'q:div':'juz','q:wird':20,'q:review':5,'q:rem.read.on':true,'q:rem.read.prayer':'fajr','q:rem.read.after':20,'q:rem.hifz.on':true,'q:rem.hifz.prayer':'asr','q:rem.hifz.after':30,
  'q:rmx.mulk.on':false,'q:rmx.mulk.prayer':'isha','q:rmx.mulk.after':30,'q:rmx.mulk.tm':'21:30','q:rmx.kahf.on':false,'q:rmx.kahf.prayer':'dhuhr','q:rmx.kahf.after':60,'q:rmx.kahf.tm':'10:00'};
/* objects compared value by value */
const QKP_DEEP={vw:1,bar:1,ayb:1,cpF:1,hfT:1,hfLv:1,hfCnt:1,hfRc:1,rem:2,rmx:2};
/* made by him, not a preference: a reset leaves them */
const QKP_MINE=['q:gsTpl','q:wSes'];
const QKP={on:false,base:null,tm:0,ob:null,mute:false};
const qkpCl=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const QKP_BAD=k=>k==='__proto__'||k==='constructor'||k==='prototype';

/* ---- reading and writing settings by path: 'q:vw.light', 's:kahf' ---- */
function qkpGroupOf(p){const k=p.slice(2).split('.')[0],f=p[0];return Object.keys(QKP_G).find(g=>(QKP_G[g][f]||[]).includes(k))||''}
function qkpSnap(){const o={};for(const g in QKP_G)for(const f of ['q','s'])(QKP_G[g][f]||[]).forEach(k=>{const src=f==='q'?S.quran:S.settings;let v=src[k];
  if(f==='q'&&k==='wird')v=qweBase();
  if(f==='q'&&k==='rem'&&v){v=qkpCl(v);/* a time it learnt by itself is not a choice */if(v.read&&v.read.learn){delete v.read.prayer;delete v.read.after}}
  if(v!==undefined)o[f+':'+k]=qkpCl(v)});return qkpFlat(o)}
function qkpFlat(o){const F={},go=(p,v,d)=>{if(d>0&&isObjV(v)){for(const k in v)if(!QKP_BAD(k))go(p+'.'+k,v[k],d-1)}else if(v!==undefined)F[p]=v};
  for(const p in o)go(p,o[p],QKP_DEEP[p.slice(2)]||0);return F}
function qkpEmpty(v){return v===undefined||v===null||(isObjV(v)&&!Object.keys(v).length)||(Array.isArray(v)&&!v.length)}
/* a missing value counts as its default; an empty list counts as nothing */
function qkpVal(F,p){const v=F[p];if(qkpEmpty(v))return QKP_D[p];if(!(p in QKP_D)&&typeof v==='boolean'&&v===QKP_ONDEF.has(p))return undefined;return v}
function qkpDiff(A,B,groups){const out=[];for(const p of new Set([...Object.keys(A),...Object.keys(B)])){const g=qkpGroupOf(p);if(!g||(groups&&!groups.includes(g)))continue;
  if((p==='q:rem.read.prayer'||p==='q:rem.read.after')&&(A['q:rem.read.learn']||B['q:rem.read.learn']))continue;
  const a=qkpVal(A,p),b=qkpVal(B,p);if(JS_(a)!==JS_(b))out.push([p,a===undefined?null:qkpCl(a),b===undefined?null:qkpCl(b)])}return out}
function qkpSet(p,v){const f=p[0],ks=p.slice(2).split('.');if(ks.some(QKP_BAD)||!qkpGroupOf(p))return;if(v===null||v===undefined)v=QKP_D[p];
  if(p==='q:wird'){qweSetBase(v);return}
  let o=f==='q'?S.quran:S.settings;const chain=[];for(let i=0;i<ks.length-1;i++){if(!isObjV(o[ks[i]])){if(v===undefined)return;o[ks[i]]={}}chain.push([o,ks[i]]);o=o[ks[i]]}
  const k=ks[ks.length-1];if(v===undefined)delete o[k];else o[k]=qkpCl(v);
  for(let i=chain.length-1;i>=0;i--){const[h,n]=chain[i];if(!Object.keys(h[n]).length&&h!==S.quran.rem)delete h[n];else break}}
function qkpRefresh(){const R=f=>{try{f()}catch(e){console.error(e)}};
  R(()=>qkoApply());R(()=>qweSync(true));R(()=>qhfLvApply());R(()=>qhfRcApply());R(()=>qhfRoApply());R(()=>qhfTClean());R(()=>qhfSyncPpw());R(()=>qdbColours());R(()=>qaFrameApply());R(()=>qlyApply());R(()=>applyLook2());
  save();R(()=>renderQAll());R(()=>{document.documentElement.style.setProperty('--qnb',String(+S.quran[qc2NbKey()]||1));qc2NbApply()});R(()=>qbvApply());R(()=>qcbApply());R(()=>qaPinsPaint());R(()=>qaOptsState());R(()=>qApplyMarks());R(()=>qdbLnPaint());R(()=>renderQMap());
  R(()=>qrmTsmApply());R(()=>qrmPushAll());R(()=>{if(curView()==='set')renderSettings()})}
/* apply a list of changes as one step, in the log, with undo */
function qkpDo(C,kind,nm){if(!C.length)return'';qkpCommit();const tj=qv4Want();QKP.mute=true;let id='';
  try{C.forEach(([p,,b])=>qkpSet(p,b));const now=qv4Want();if(tj!==now)try{qv4Set(now)}catch(e){}
    qkpRefresh();const L_=qpdLog();qpdAdd('set',{kind,nm:nm||'',c:C});const e=L_[L_.length-1];id=e&&e.k==='set'?e.id:'';qkpCap();save()}
  finally{QKP.mute=false;if(QKP.on)QKP.base=qkpSnap()}
  return id}
function qkpDone(id,msg){const back=()=>{if(id)qpdUndo(id);if($('#infoModal.on #infoBox .qpdset'))qpdSetOpen()};qpdSetOpen('data');toastAct(msg,t('undo'),back,9000)}

/* ---- names for people ---- */
const QKP_LB={'q:dark':'qpd.night','q:dBr':'qc2.nbD','q:nBr':'qc2.nb','q:frame':'qa.frame','q:turn':'qbv.turn','q:ayFocus':'qa.focus','q:div':'set.div','q:qlyOff':'qkp.lLay','q:tjw':'qkp.lTj','q:disp':'qkp.lDisp','q:cpF.tk':'fdv.cpTk','q:cpF.ref':'fdv.cpRef','s:qKeepOn':'qbv.ko','s:qKoMin':'qbv.ko','s:qEdgeTap':'qbv.edge',
  'q:bar.prof':'qcb.profSw','q:bar.profOn':'qcb.profSw','q:bar.pins':'qkp.lPins','q:pins':'qkp.lPins','q:bar.tabs':'qcb.tabsH','q:bar.hide':'qcb.hideH','q:bar.keys':'qcb.keysH','q:bar.most':'qcb.mostSw',
  'q:ayb.mc':'qdb.mks','q:ayb.mn':'qdb.mks','q:ayb.mkN':'qdb.mkCount','q:ayb.noBm':'qdb.bmSw','q:ayb.noLn':'qdb.lnSw','q:ayb.hz':'qdb.hzRow',
  'q:hzNtf':'fdv.hnSw','q:fsDnd':'fdv.dndSw','q:rmx.mulk':'qrm.n.mulk','q:rmx.kahf':'qrm.n.kahf','q:rmx.tsm':'qrm.n.tsm','q:rmx.skipDone':'qrm.skipDone','q:rmx.skipOpen':'qrm.skipOpen','q:rmx.txt':'qrm.txt','q:rmx.qh':'qrm.qh','q:rmx.tray':'qrm.wTray','q:rmx.bar':'qrm.wBar','q:rem.read':'qrm.n.read','q:rem.hifz':'qrm.n.hifz',
  'q:wird':'qpd.wirdN','q:wirdU':'qkp.lWirdU','q:wirdM':'qkp.lWirdU','q:wStop':'qpd.wStop','q:trvOff':'khe.trv','q:trvF':'khe.trv','q:wSes':'khe.sesT','q:weUnit':'qwe.unit','q:weDow':'qwe.dow','q:weRam':'qwe.ram','q:weCnt':'qwe.cnt','q:weDef':'qwe.def','q:weOff':'qwe.off','q:weBh':'qwe.bh','q:weCap':'qwe.cap','q:weTask':'qwe.task','s:kahf':'qwe.kahf','s:mulk':'qkp.lMulk','s:tarChip':'qkp.lTar',
  'q:review':'qpd.revN','q:revMin':'qhf.rvm','q:dcy':'hzd.dcyLg','q:smart':'set.qSmart','q:rpGoal':'qpd.rpGoal','q:hfU':'qhf.por','q:hfDef':'qhf.por','q:hfRvD':'qhf.rvd','q:hfBal':'qhf.bal','q:hfSp':'qhf.sp','q:hfLv':'qhf.lv','q:hfCnt':'qhf.cnt','q:hfRc':'qhf.rc','q:gsTpl':'qhf.tpl','q:hmF':'qhf.map','q:mapTs':'qhf.map','q:hfT.nm':'qhf.tn','q:hfT.dow':'qhf.ta','q:hfT.tm':'qhf.ta','q:hfT.sys':'qhf.tg','q:hfRo':'qhf.ro','q:hfLock':'qhf.lk','q:topicsOn':'qkp.lTopics','q:mapStr':'qhf.map','q:mapRep':'qhf.map','q:gsCfg':'qhf.rc','s:cb':'hzd.cb','s:qListenTime':'qkp.lLis','s:qfsTime':'qkp.lFsT'};
function qkpLabel(p){const rs=p.match(/^q:(?:rem|rmx)\.(read|hifz|mulk|kahf)\.(sec|days|learn|mode|tm|prayer|after)$/);if(rs)return t('qrm.n.'+rs[1])+' · '+t({sec:'qrm.secL',days:'qrm.days',learn:'qrm.mLearn'}[rs[2]]||'qkp.lWhen');let x=p;while(x){if(QKP_LB[x])return t(QKP_LB[x]);const m=x.match(/^q:(vw|bar|ayb)\.([a-zA-Z]+)$/);if(m){const k={vw:'qbv',bar:'qcb',ayb:'qdb'}[m[1]]+'.'+m[2];if(t(k)!==k)return t(k)}const i=x.lastIndexOf('.');if(i<0)break;x=x.slice(0,i)}
  const g=qkpGroupOf(p);return g?t('qkp.g.'+g):p}
/* numbers and switches say their value; a switch that is off by being absent reads «off», one that is on by default reads «on» */
const QKP_ONDEF=new Set(['q:ayFocus','q:wStop','q:dcy','q:smart','q:hzNtf','s:qKeepOn','s:qEdgeTap','s:kahf','s:mulk','s:tarChip','s:qListenTime','s:qfsTime','q:cpF.tk','q:cpF.ref','q:rmx.skipDone','q:rmx.skipOpen','q:rmx.tray','q:rmx.bar','q:vw.hd','q:vw.ft','q:vw.marg']);
function qkpTxt(c){const[p,a,b]=c,nm=qkpLabel(p),bo=v=>v===null||typeof v==='boolean',s=v=>v===null?(QKP_ONDEF.has(p)?t('qkp.on'):t('qkp.off')):t(v?'qkp.on':'qkp.off');
  if(typeof a==='boolean'&&bo(b)||typeof b==='boolean'&&bo(a))return{nm,v:[s(a),s(b)]};
  const num=v=>typeof v==='number';if((num(a)||a===null)&&(num(b)||b===null)&&(num(a)||num(b)))return{nm,v:[a===null?t('qkp.def'):String(a),b===null?t('qkp.def'):String(b)]};
  return{nm,v:b===null?[null,t('qkp.def')]:null}}
function qkpListHTML(C){const seen=new Map();C.forEach(c=>{const x=qkpTxt(c),g=qkpGroupOf(c[0]),k=g+'|'+x.nm;if(seen.has(k)){if(!x.v||!seen.get(k).v)seen.get(k).v=null;else seen.get(k).v=null}else seen.set(k,{g,...x})});
  const by={};seen.forEach(x=>{(by[x.g]=by[x.g]||[]).push(x)});
  return`<div class="qkpdl">${Object.keys(QKP_G).filter(g=>by[g]).map(g=>`<section><h5>${uicSvg(QKP_IC[g],'')} ${esc(t('qkp.g.'+g))}</h5><ul>${by[g].map(x=>`<li><span>${esc(x.nm)}</span>${x.v?`<em>${x.v[0]!==null?`<s>${esc(x.v[0])}</s> <i class="qkpar" aria-hidden="true"></i> `:''}<b>${esc(x.v[1])}</b></em>`:`<em>${esc(t('qkp.chg'))}</em>`}</li>`).join('')}</ul></section>`).join('')}</div>`}
/* one window that says what will change, then does it */
function qkpAsk(title,sub,mk,btn,done,opt){opt=opt||{};let groups=opt.groups?opt.groups.slice():null;
  const C0=mk(null);if(!C0.length){toast(t('qkp.same'));return}
  const gs=Object.keys(QKP_G).filter(g=>C0.some(c=>qkpGroupOf(c[0])===g));groups=gs.slice();
  openInfo(title,`<div class="qkpask"><p class="muted">${esc(sub)}</p>${opt.pick?`<div class="qaopts">${gs.map(g=>`<button type="button" class="qaopt on" data-qkpg="${g}" aria-pressed="true">${uicSvg(QKP_IC[g],'')}<span>${esc(t('qkp.g.'+g))}</span><i></i></button>`).join('')}</div>`:''}<div id="qkpDl"></div><p class="muted">${esc(t('qkp.safe'))}</p>
    <div class="row qkpact"><button type="button" class="btn ghost" id="qkpNo">${esc(t('lt.cancel'))}</button><button type="button" class="btn ${opt.dng?'danger':'pri'}" id="qkpYes">${esc(btn)}</button></div></div>`);
  const paint=()=>{const C=mk(groups);$('#qkpDl').innerHTML=qkpListHTML(C);$('#qkpYes').disabled=!C.length};paint();
  $$('#infoBox [data-qkpg]').forEach(b=>b.onclick=()=>{const g=b.dataset.qkpg,on=!groups.includes(g);groups=on?[...groups,g]:groups.filter(x=>x!==g);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));paint()});
  $('#qkpNo').onclick=()=>qpdSetOpen('data');$('#qkpYes').onclick=()=>{const C=mk(groups);if(C.length)done(C)}}

/* ---- 90 what is synced ---- */
const QKP_SY=['view','bar','ayb','rem'];
function qkpDevs(){try{const v=localStorage.getItem('thabat.qkp.dev');if(v===null)return localStorage.getItem('thabat.qdev')==='1'?['view','bar']:[];const a=JSON.parse(v);return Array.isArray(a)?a.filter(x=>QKP_SY.includes(x)):[]}catch(e){return[]}}
function qkpDevFill(){const D=qkpDevs();QBV_DEVQ.length=0;QBV_DEVS.length=0;D.forEach(g=>{QBV_DEVQ.push(...(QKP_G[g].q||[]));QBV_DEVS.push(...(QKP_G[g].s||[]))})}
qbvDev=function(){return qkpDevs().length>0};qkpDevFill();
function qkpDevSet(g,sync){const D=qkpDevs().filter(x=>x!==g);if(!sync)D.push(g);try{localStorage.setItem('thabat.qkp.dev',JSON.stringify(D))}catch(e){}qkpDevFill();save()}

/* ---- 91, 92 out and in ---- */
function qkpOut(link){const F=qkpSnap(),o={};for(const p in F){if(link&&p.startsWith('q:hfT'))continue;o[p]=F[p]}return{app:'thabat',t:'qset',v:1,ver:APP_VER,d:o}}
function qkpStr(s){return String(s).replace(/[<>"`\\;{}()&]/g,'').replace(/'/g,'’').replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,80)}
function qkpSafe(v,d){if(v===null||typeof v==='boolean')return v;if(typeof v==='number')return isFinite(v)?v:undefined;if(typeof v==='string')return qkpStr(v);if(d>5)return undefined;
  if(Array.isArray(v))return v.slice(0,60).map(x=>qkpSafe(x,d+1)).filter(x=>x!==undefined);
  if(isObjV(v)){const o={};Object.keys(v).slice(0,60).forEach(k=>{if(QKP_BAD(k)||!/^[\w:.-]{1,40}$/.test(k))return;const x=qkpSafe(v[k],d+1);if(x!==undefined)o[k]=x});return o}return undefined}
/* only known settings, of the right kind */
const QKP_OK={'q:rem.read.prayer':v=>KHE_PR.includes(v),'q:rem.hifz.prayer':v=>KHE_PR.includes(v),'q:rmx.mulk.prayer':v=>KHE_PR.includes(v),'q:rmx.kahf.prayer':v=>KHE_PR.includes(v),'q:div':v=>v==='juz'||v==='hizb','q:wirdU':v=>v==='min','q:frame':v=>v==='orn'||v==='none','q:turn':v=>v==='paper'||v==='none',
  'q:ayb.btns':v=>Array.isArray(v)&&v.every(x=>QDB_BTN.some(b=>b[0]===x)),'q:bar.prof':v=>['r','h','s'].includes(v),'q:pins':v=>v.every(x=>typeof x==='string'&&/^[\w-]{1,30}$/.test(x))};
const QKP_KIND={prayer:'string',tm:'string',mode:'string',on:'boolean',after:'number',sec:'number',days:'array',learn:'boolean',mc:'object',mn:'object',btns:'array',hide:'array',tabs:'array',keys:'object',fs:'array',qh:'object',c:'object',n:'object',d:'object'};
function qkpType(v){return Array.isArray(v)?'array':v===null?'null':typeof v}
function qkpHex(v){return isObjV(v)&&Object.values(v).every(x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x))}
function qkpClean(o){if(!isObjV(o)||o.t!=='qset'||!isObjV(o.d))return null;const F={};
  Object.keys(o.d).slice(0,400).forEach(p=>{if(!/^[qs]:[\w]+(\.[\w]+){0,2}$/.test(p)||!qkpGroupOf(p))return;const ks=p.slice(2).split('.'),k=ks[0];if(ks.some(QKP_BAD))return;
    let v=qkpSafe(o.d[p],0);if(v===undefined||v===null)return;const ty=qkpType(v);
    if(ks.length===1){if(QKP_T.n.includes(k)&&ty!=='number'||QKP_T.a.includes(k)&&ty!=='array'||QKP_T.o.includes(k)&&ty!=='object'||QKP_T.b.includes(k)&&ty!=='boolean')return;
      if(QKP_T.n.concat(QKP_T.a,QKP_T.o,QKP_T.b).indexOf(k)<0&&ty!=='string'&&ty!=='number')return;
      if(QKP_DEEP[k]&&ty==='object'&&Object.keys(v).length)return;if(QKP_RG[k])v=Math.max(QKP_RG[k][0],Math.min(QKP_RG[k][1],v));
      if((k==='weOff'||k==='hfRvD')&&!v.every(x=>Number.isInteger(x)&&x>=0&&x<7))return}
    else{if(!QKP_DEEP[k])return;const l=ks[ks.length-1];if(QKP_KIND[l]&&QKP_KIND[l]!==ty&&!(l==='d'&&k!=='hfLv'))return;
      if(l==='mc'&&!qkpHex(v)||k==='hfLv'&&l==='c'&&!qkpHex(v))return;if(l==='tm'&&!/^\d\d:\d\d$/.test(v))return;if(l==='qh'&&!(/^\d\d:\d\d$/.test(v.from||'')&&/^\d\d:\d\d$/.test(v.to||'')))return;
      if(l==='days'&&!v.every(x=>Number.isInteger(x)&&x>=0&&x<7))return;if(l==='after')v=Math.max(0,Math.min(240,v));if(l==='sec')v=Math.max(0,Math.min(480,v))}
    if(QKP_OK[p]){let ok=false;try{ok=QKP_OK[p](v)}catch(e){}if(!ok)return}F[p]=v});
  return Object.keys(F).length?F:null}
/* a file or link only changes what it holds: a setting it leaves out goes back to its default */
function qkpImport(F,via){if(curView()!=='quran'&&via==='link')showView('quran');
  const run=()=>qkpAsk(t('qkp.impT'),t('qkp.impSub'),g=>{let C=qkpDiff(qkpSnap(),F,g);if(via==='link')C=C.filter(c=>!c[0].startsWith('q:hfT'));return C},t('qkp.apply'),C=>{const id=qkpDo(C,'imp');qkpDone(id,t('qkp.impOk'))},{pick:true});
  if(via==='link')setTimeout(run,200);else run()}
function qkpParse(txt,via){let o=null;try{const s=String(txt).trim(),m=s.match(/thabat:\/\/qset\/([A-Za-z0-9_-]{1,20000})/i);o=m?kheUnB64(m[1]):JSON.parse(s)}catch(e){}
  const F=o?qkpClean(o):null;if(!F){toast(t('qkp.bad'));return}qkpImport(F,via)}
async function qkpExport(){try{await saveBytes('thabat-quran-settings-'+todayKey()+'.json','application/json',JSON.stringify(qkpOut(false),null,1))}catch(e){toast(t('toast.saveFail'))}}
function qkpFile(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.hidden=true;document.body.append(i);
  i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;if(f.size>400000){toast(t('qkp.bad'));return}qkpParse(await f.text(),'file')};i.click()}
function qkpShare(){const u='thabat://qset/'+kheB64(qkpOut(true)),tx=t('qkp.shTxt')+'\n'+u;
  if(ANDROID){try{window.ThabatAndroid.share(t('qkp.shT'),tx);return}catch(e){}}if(navigator.share&&!PC_LIKE()){navigator.share({text:tx}).catch(()=>qCopyText(u).then(ok=>toast(ok?t('qkp.copied'):u)));return}qCopyText(u).then(ok=>toast(ok?t('qkp.copied'):u))}
function qkpPaste(){openInfo(t('qkp.pasteT'),`<p class="muted">${esc(t('qkp.pasteSub'))}</p><input class="in" id="qkpIn" dir="ltr" placeholder="thabat://qset/…" style="width:100%"><div class="row qkpact"><button type="button" class="btn ghost" id="qkpNo">${esc(t('lt.cancel'))}</button><button type="button" class="btn pri" id="qkpGo">${esc(t('qkp.next'))}</button></div>`);
  $('#qkpNo').onclick=()=>qpdSetOpen('data');$('#qkpGo').onclick=()=>{const v=$('#qkpIn').value.trim();if(v)qkpParse(v,'paste')}}
if(typeof thLink==='function'){const _tl=thLink;thLink=function(u){if(/^thabat:\/\/qset\//i.test(String(u))){qkpParse(u,'link');return}return _tl.apply(this,arguments)}}

/* ---- 93 ready-made sets: only these values change ---- */
const QKP_PRE={reader:{ic:'book',d:{'q:hfRo':true,'q:hfLock':null,'q:vw.open':'wird','q:vw.sc':'auto','q:vw.fs':['pg','wird'],'q:bar.auto':true,'q:rem.read.on':true,'q:rem.hifz.on':false}},
  hafiz:{ic:'brain',d:{'q:hfRo':null,'q:hfLock':true,'q:vw.open':'hifz','q:vw.sc':null,'q:bar.auto':null,'q:ayb.btns':['copy','hz','rep','tfs','share'],'q:ayb.hdPg':true,'q:dcy':null,'q:rem.hifz.on':true,'q:rem.hifz.sec':60}},
  student:{ic:'books',d:{'q:hfRo':null,'q:hfLock':null,'q:vw.open':null,'q:vw.sc':null,'q:bar.auto':null,'q:ayb.btns':['tfs','note','tag','link','copy','share'],'q:ayb.hdPg':true,'q:topicsOn':true}}};
function qkpPreset(k){const P=QKP_PRE[k];if(!P)return;qkpAsk(t('qkp.p.'+k),t('qkp.pS.'+k),g=>{const A=qkpSnap(),C=[];for(const p in P.d){if(g&&!g.includes(qkpGroupOf(p)))continue;const a=qkpVal(A,p),b=P.d[p]===null?QKP_D[p]:P.d[p];if(JS_(a)!==JS_(b))C.push([p,a===undefined?null:qkpCl(a),b===undefined?null:qkpCl(b)])}return C},t('qkp.apply'),C=>{const id=qkpDo(C,'pre',k);qkpDone(id,t('qkp.preOk',t('qkp.p.'+k)))})}

/* ---- 94 your own sets ---- */
function qkpL(){const Q=S.quran;return Array.isArray(Q.qkpP)?Q.qkpP:[]}
function qkpAddP(){if(qkpL().length>=8){toast(t('qkp.max'));return}const nm=prompt(t('qkp.nmQ'),'');if(!nm||!nm.trim())return;S.quran.qkpP=qkpL().concat([{id:uid(),nm:nm.trim().slice(0,40),at:Date.now(),s:qkpSnap()}]);save();toast(t('qkp.saved'));qpdSetOpen('data')}
function qkpUse(id){const P=qkpL().find(x=>x.id===id);if(!P)return;const C=qkpDiff(qkpSnap(),P.s||{});if(!C.length){toast(t('qkp.same'));return}const lid=qkpDo(C,'own',P.nm);qkpDone(lid,t('qkp.preOk',P.nm))}
function qkpIs(P,now){return!qkpDiff(now,P.s||{}).length}

/* ---- 95 reset ---- */
function qkpReset(k){const G=k==='view'?['view']:k==='bar'?['bar','ayb']:Object.keys(QKP_G);
  qkpAsk(t('qkp.r.'+k),t('qkp.rS.'+k),g=>qkpDiff(qkpSnap(),{},(g||G).filter(x=>G.includes(x))).filter(c=>!QKP_MINE.includes(c[0])),t('qkp.rDo'),C=>{const id=qkpDo(C,'rst',k);qkpDone(id,t('qkp.rOk'))},{dng:true})}

/* ---- 96 the log ---- */
function qkpCap(){const L_=qpdLog(),s=L_.filter(x=>x.k==='set');for(let i=0;i<s.length-60;i++){const n=L_.indexOf(s[i]);if(n>=0)L_.splice(n,1)}}
function qkpCommit(){if(!QKP.on||!QKP.base||QKP.mute)return;const now=qkpSnap(),C=qkpDiff(QKP.base,now);QKP.base=now;if(!C.length)return;
  const L_=qpdLog();C.forEach(c=>{const e=[...L_].reverse().find(x=>x.k==='set'&&!x.kind&&!x.u&&x.c&&x.c.length===1&&x.c[0][0]===c[0]);
    if(e&&Date.now()-e.at<12e4&&JS_(e.c[0][2])===JS_(c[1])){e.c[0][2]=c[2];e.at=Date.now();if(JS_(e.c[0][1])===JS_(e.c[0][2]))L_.splice(L_.indexOf(e),1)}
    else qpdAdd('set',{c:[c]})});qkpCap();save()}
try{hookFn('qpdSetOpen',()=>qpdSetOpen,f=>{qpdSetOpen=f},'pre',function(){try{if(QKP.on)qkpCommit();else{QKP.on=true;QKP.base=qkpSnap()}
  if(!QKP.ob){const m=$('#infoModal');if(m){QKP.ob=new MutationObserver(()=>{if(QKP.on&&!m.classList.contains('on')){qkpCommit();QKP.on=false;QKP.base=null;qkpLast()}});QKP.ob.observe(m,{attributes:true,attributeFilter:['class']})}}}catch(e){console.error(e)}})}catch(e){}
/* settings that arrive from another device are not changes made here */
{const _s=sySetRec;sySetRec=function(k){const r=_s.apply(this,arguments);try{if(QKP.on&&(k==='quran'||k==='settings'))QKP.base=qkpSnap()}catch(e){}return r}}
{const _u=qpdUndo;qpdUndo=function(id){const e=qpdLog().find(x=>x.id===id);if(!e||e.k!=='set')return _u.apply(this,arguments);if(e.u)return;QKP.mute=true;
  try{const tj=qv4Want();(e.c||[]).forEach(([p,a])=>qkpSet(p,a));if(tj!==qv4Want())try{qv4Set(qv4Want())}catch(er){}e.u=Date.now();qkpRefresh();toast(t('qpd.undone'))}finally{QKP.mute=false;if(QKP.on)QKP.base=qkpSnap()}
  if($('#infoBox .qpdlog'))qpdLogOpen()}}
{const _t=qpdLogTxt;qpdLogTxt=function(e){if(!e||e.k!=='set')return _t.apply(this,arguments);const n=(e.c||[]).length;
  if(e.kind==='pre')return t('qkp.lgPre',t('qkp.p.'+e.nm),n);if(e.kind==='own')return t('qkp.lgPre',e.nm,n);if(e.kind==='rst')return t('qkp.lgRst',t('qkp.r.'+e.nm),n);if(e.kind==='imp')return t('qkp.lgImp',n);if(e.kind==='upd')return t('qkp.lgUpd',n);
  const x=qkpTxt((e.c||[])[0]||['',null,null]);return x.v&&x.v[0]!==null?t('qkp.lgV',x.nm,x.v[0],x.v[1]):t('qkp.lg1',x.nm)}}
QPD_IC.set='gear';

/* ---- 97 the settings before an update ---- */
function qkpLs(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function qkpLast(){if(S._demo||S._slim)return;try{localStorage.setItem('thabat.qkp.last',JSON.stringify({ver:APP_VER,at:Date.now(),s:qkpSnap()}))}catch(e){}}
function qkpPre(){const a=qkpLs('thabat.qkp.pre');return Array.isArray(a)?a:[]}
(function(){try{const l=qkpLs('thabat.qkp.last');if(l&&l.ver&&l.ver!==APP_VER&&l.s){const P=qkpPre();if(!P.some(x=>x.to===APP_VER)){P.unshift({ver:l.ver,to:APP_VER,at:l.at,s:l.s});localStorage.setItem('thabat.qkp.pre',JSON.stringify(P.slice(0,2)))}}}catch(e){}})();
setTimeout(qkpLast,20000);document.addEventListener('visibilitychange',()=>{if(document.hidden)qkpLast()});
function qkpBack(i){const P=qkpPre()[i];if(!P)return;qkpAsk(t('qkp.backT',P.ver),t('qkp.backSub',gShort(new Date(P.at))),g=>qkpDiff(qkpSnap(),P.s,g),t('qkp.backDo'),C=>{const id=qkpDo(C,'upd',P.ver);qkpDone(id,t('qkp.backOk'))})}

/* ---- the window: the data section ---- */
function qkpHTML(){const D=qkpDevs(),now=qkpSnap(),L_=qkpL(),pre=qkpPre(),on=!!SY.token;
  const b=(k,ic,lb,cls)=>`<button type="button" class="btn sm${cls||''}" data-qkp="${k}">${uicSvg(ic,'')} ${esc(t(lb))}</button>`;
  return`<div class="qax qkpb">
    <h5 class="qbvh">${esc(t('qkp.syH'))}</h5><p class="muted qkps">${esc(t(on?'qkp.sySub':'qkp.syOff'))}</p>
    <div class="qaopts" data-qkpx="sync">${QKP_SY.map(g=>`<button type="button" class="qaopt${D.includes(g)?'':' on'}" data-qkpsy="${g}" aria-pressed="${!D.includes(g)}">${uicSvg(QKP_IC[g],'')}<span>${esc(t('qkp.g.'+g))}</span><i></i></button>`).join('')}</div>
    <h5 class="qbvh">${esc(t('qkp.ioH'))}</h5><p class="muted qkps">${esc(t('qkp.ioSub'))}</p>
    <div class="row qkprow" data-qkpx="io">${b('exp','download','qkp.exp')}${b('imp','upload','qkp.imp',' ghost')}${b('sh','share','qkp.sh',' ghost')}${b('pst','clipboard','qkp.paste',' ghost')}</div>
    <h5 class="qbvh">${esc(t('qkp.preH'))}</h5>
    <div class="qkpcards" data-qkpx="pre">${Object.keys(QKP_PRE).map(k=>`<button type="button" class="qkpcard" data-qkppre="${k}">${uicSvg(QKP_PRE[k].ic,'')}<b>${esc(t('qkp.p.'+k))}</b><small>${esc(t('qkp.pS.'+k))}</small></button>`).join('')}</div>
    <h5 class="qbvh">${esc(t('qkp.ownH'))}</h5>
    <div data-qkpx="own">${L_.length?`<div class="qkpown">${L_.map(p=>{const cur=qkpIs(p,now);return`<div class="qkpo${cur?' cur':''}" data-id="${esc(p.id)}"><div><b><bdi>${esc(p.nm)}</bdi></b><small>${esc(cur?t('qkp.cur'):gShort(new Date(p.at)))}</small></div><span class="qkpoa">${cur?'':`<button type="button" class="btn sm pri" data-o="use">${esc(t('qkp.use'))}</button><button type="button" class="btn sm ghost" data-o="upd" title="${esc(t('qkp.updP'))}" aria-label="${esc(t('qkp.updP'))}">${uicSvg('save','')}</button>`}<button type="button" class="btn sm ghost" data-o="nm" title="${esc(t('qkp.ren'))}" aria-label="${esc(t('qkp.ren'))}">${uicSvg('pencil','')}</button><button type="button" class="btn sm ghost danger" data-o="del" title="${esc(t('qkp.del'))}" aria-label="${esc(t('qkp.del'))}">${uicSvg('trash','')}</button></span></div>`}).join('')}</div>`:`<p class="muted qkps">${esc(t('qkp.ownNone'))}</p>`}<div class="row qkprow">${b('add','save','qkp.add')}</div></div>
    <h5 class="qbvh">${esc(t('qkp.rH'))}</h5><div class="row qkprow" data-qkpx="rst">${['view','bar','all'].map(k=>`<button type="button" class="btn sm ghost${k==='all'?' danger':''}" data-qkprs="${k}">${uicSvg('undo','')} ${esc(t('qkp.r.'+k))}</button>`).join('')}</div>
    <h5 class="qbvh">${esc(t('qkp.bkH'))}</h5><div data-qkpx="bk">${pre.length?`<div class="row qkprow">${pre.map((p,i)=>`<button type="button" class="btn sm ghost" data-qkpbk="${i}">${uicSvg('clock','')} ${esc(t('qkp.backT',p.ver))}</button>`).join('')}</div>`:`<p class="muted qkps">${esc(t('qkp.bkNone'))}</p>`}</div></div>`}
function qkpBuild(){const set=$('#infoBox .qpdset'),sc=set&&set.querySelector('section[data-qsec="data"]');if(!sc||sc.querySelector('.qkpb'))return;sc.insertAdjacentHTML('beforeend',qkpHTML());const w=sc.querySelector('.qkpb');
  /* the 3.201 switch is the first two of these now */
  const od=set.querySelector('.qaopt[data-qbv="dev"]');if(od){const row=od.closest('.qaopts'),h=row&&row.previousElementSibling,s=row&&row.nextElementSibling;[row,h,s].forEach(x=>{if(x&&(x===row||x.matches('.qbvh,.qbvsub')))x.hidden=true})}
  w.querySelectorAll('[data-qkpsy]').forEach(x=>x.onclick=()=>{qkpDevSet(x.dataset.qkpsy,qkpDevs().includes(x.dataset.qkpsy));qpdSetOpen()});
  w.querySelectorAll('[data-qkp]').forEach(x=>x.onclick=()=>({exp:qkpExport,imp:qkpFile,sh:qkpShare,pst:qkpPaste,add:qkpAddP})[x.dataset.qkp]());
  w.querySelectorAll('[data-qkppre]').forEach(x=>x.onclick=()=>qkpPreset(x.dataset.qkppre));
  w.querySelectorAll('[data-qkprs]').forEach(x=>x.onclick=()=>qkpReset(x.dataset.qkprs));
  w.querySelectorAll('[data-qkpbk]').forEach(x=>x.onclick=()=>qkpBack(+x.dataset.qkpbk));
  w.querySelectorAll('.qkpo').forEach(r=>{const id=r.dataset.id,P=qkpL().find(x=>x.id===id);r.querySelectorAll('[data-o]').forEach(x=>x.onclick=()=>{const k=x.dataset.o;if(!P)return;
    if(k==='use')qkpUse(id);
    else if(k==='upd'){const old=qkpCl(P.s);P.s=qkpSnap();P.at=Date.now();save();qpdSetOpen();toastAct(t('qkp.updOk'),t('undo'),()=>{P.s=old;save();if($('#infoModal.on #infoBox .qpdset'))qpdSetOpen()})}
    else if(k==='nm'){const n=prompt(t('qkp.nmQ'),P.nm);if(n&&n.trim()){P.nm=n.trim().slice(0,40);save();qpdSetOpen()}}
    else if(k==='del'){const i=qkpL().indexOf(P);S.quran.qkpP.splice(i,1);save();qpdSetOpen();toastAct(t('qkp.delOk'),t('undo'),()=>{S.quran.qkpP=qkpL();S.quran.qkpP.splice(i,0,P);save();if($('#infoModal.on #infoBox .qpdset'))qpdSetOpen()})}})})}
try{hookFn('qsaMoveIn',()=>qsaMoveIn,f=>{qsaMoveIn=f},'post',function(){try{qkpBuild()}catch(e){console.error(e)}})}catch(e){}
{const _d=qsaDefs;qsaDefs=function(){return _d.apply(this,arguments).filter(x=>x[0]!=='[data-qbv="dev"]')}}
{const _i=qsaIndex;qsaIndex=function(){return _i.apply(this,arguments).filter(x=>x[2]!=='[data-qbv="dev"]').concat([['data','qkp.syH','[data-qkpx="sync"]'],['data','qkp.ioH','[data-qkpx="io"]'],['data','qkp.preH','[data-qkpx="pre"]'],['data','qkp.ownH','[data-qkpx="own"]'],['data','qkp.rH','[data-qkpx="rst"]'],['data','qkp.bkH','[data-qkpx="bk"]']])}}
QSA_NEW.push(['[data-qkpx="sync"]','qkpSync','3.207.0'],['[data-qkpx="pre"]','qkpPre','3.207.0'],['[data-qkpx="own"]','qkpOwn','3.207.0']);
