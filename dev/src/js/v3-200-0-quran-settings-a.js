/* ============ 3.200.0 Quran settings list A (dev/lists/2026-11-30-quran-settings-list.md 1–6, 8–15; 7 not picked): the Quran settings window ============ */
/* 1 a search field inside the window (synonyms from sqAlts), 2 the Settings page search lists the window's settings and opens the window on one,
   3 sections: side tabs when the screen is wide (≥ 760 px), folding sections on phones, 4 a gear in the mushaf bar,
   5 the Quran card on the Settings page shows four summary rows and «all Quran settings»; its other rows move into the window while it is
     open and go back when it closes (a hidden placeholder keeps their place, so their own code keeps working), 6 riwaya/division/wird/review
     live only in the window (the page rows stay hidden), 8 a small sketch of the page (light, brightness, frame) that follows the controls,
   9 «changed» and a reset button on every setting that differs from its default, 10 «new» on settings of the last releases until seen once,
   11 an «advanced» section (copy formats, map per riwaya, time counting and any row added later), 12 the window opens on the section of the
     place it came from (hifz hub, wird tools, mushaf, layout tab), 13 settings that do not work here are greyed with the reason,
   14 key O on the PC, 15 the last section and scroll stay on this device (localStorage thabat.qsa). */
const QSA={sec:'',q:'',foc:null,re:false,yRe:0,moved:[],newShown:new Set(),wide:false,ob:null};
const QSA_SECS=[['mushaf','book','qpd.sMushaf'],['wird','target','qpd.sWird'],['hifz','brain','qpd.sHifz'],['rem','bell','qpd.sRem'],['data','save','qpd.sData'],['adv','toolbox','qsa.adv']];
/* Settings page rows that move into the window (control id → section); any other row added to the card later goes to «advanced» */
const QSA_MOVE=[['#qEdgeT','mushaf'],['#qkoT','mushaf'],['#topicsT','mushaf'],['#cmBtn','mushaf'],['#wmU','wird'],['#tarOpenBtn','wird'],['#mulkT','wird'],['#qSmartT','hifz'],['#qlT','adv'],['#qftT','adv']];
const QSA_KEEP=['#qRiwSet','#qDivSet','#qWirdIn','#qRevIn','#qRemRA','#qRemHA'];
/* settings that are new in the window: [selector, key, version] */
const QSA_NEW=[['#qv4Sw','tjw','3.199.0'],['#qlySw','qly','3.198.0'],['[data-qsx="frame"]','frame','3.200.0'],['[data-qsx="turn"]','turn','3.200.0'],['[data-qsx="focus"]','focus','3.200.0']];
function qsaLs(){try{return JSON.parse(localStorage.getItem('thabat.qsa')||'{}')||{}}catch(e){return{}}}
function qsaLsSet(o){try{localStorage.setItem('thabat.qsa',JSON.stringify(Object.assign(qsaLs(),o)))}catch(e){}}
function qsaCard(){const h=$('#v-set h3[data-i18n="set.quran"]');return h&&h.closest('.card')}
function qsaSecName(k){const s=QSA_SECS.find(x=>x[0]===k);return s?t(s[2]):''}
function qsaScroller(){const b=$('#infoBox');if(!b)return null;const ib=b.querySelector('.infob');for(const el of [b,ib])if(el&&el.scrollHeight>el.clientHeight+2&&/auto|scroll/.test(getComputedStyle(el).overflowY))return el;return b}
/* the words a search looks for: the synonyms of the Settings search, and each one without the article («السطوع» finds «سطوع الصفحة») */
function qsaAlts(raw){let A=[AR_NORM(raw)];try{if(typeof sqAlts==='function')A=sqAlts(raw)}catch(e){}
  const out=new Set(A);A.forEach(a=>{const w=String(a).trim();if(/^ال/.test(w)&&w.length>4)out.add(w.slice(2))});return[...out].filter(Boolean)}

/* ---- 2 index of the window's settings (section, label key, selector inside the window) ---- */
function qsaIndex(){const Q=S.quran||{};return[
  ['mushaf','set.riwaya','#qpsRiw'],['mushaf','set.div','#qpsDiv'],['mushaf',Q.dark?'qc2.nb':'qc2.nbD','#qpsBr'],['mushaf','qpd.night','[data-qps="dark"]'],['mushaf','qv4.sw','#qv4Sw'],['mushaf','qly.sw','#qlySw'],
  ['mushaf','qa.frame','[data-qsx="frame"]'],['mushaf','qa.turn','[data-qsx="turn"]'],['mushaf','qa.focus','[data-qsx="focus"]'],['mushaf','et.s','#qEdgeT'],['mushaf','qko.set','#qkoT'],['mushaf','set.topics','#topicsT'],['mushaf','cm.t','#cmBtn'],
  ['wird','qpd.wirdN','#qpsWird'],['wird','wm.l','#wmU'],['wird','qpd.wStop','[data-qps="wStop"]'],['wird','khe.btn','[data-qpo="khe"]'],['wird','fdv.kKh','[data-qpo="kh"]'],['wird','tr.t','#tarOpenBtn'],['wird','mlk.l','#mulkT'],
  ['hifz','qpd.revN','#qpsRev'],['hifz','qpd.rpGoal','#qpsRp'],['hifz','hzd.dcyLg','[data-qps="dcy"]'],['hifz','hzd.cb','[data-qps="cb"]'],['hifz','fdv.hnSw','[data-qps="hzNtf"]'],['hifz','hzd.t','[data-qpo="hub"]'],['hifz','hpl.t','[data-qpo="plan"]'],['hifz','set.qSmart','#qSmartT'],
  ['rem','set.remRead','#qRemRA'],['rem','set.remHifz','#qRemHA'],['rem','fdv.dndSw','[data-qps="fsDnd"]'],
  ['data','qpd.offT','[data-qpo="off"]'],['data','qpd.logT','[data-qpo="log"]'],
  ['adv','fdv.cpTk','[data-qps="tk"]'],['adv','fdv.cpRef','[data-qps="ref"]'],['adv','hzd.riw','[data-qps="memPer"]'],['adv','ql.s','#qlT'],['adv','qft.s','#qftT']]}
function qsaHits(){const card=qsaCard();if(!card)return;let box=$('#qsaHits');const raw=(($('#setQ')||{}).value||'').trim();
  if(!raw){if(box)box.remove();return}
  const A=qsaAlts(raw),has=x=>A.some(a=>a&&x.includes(a)),I=qsaIndex();
  const lab=I.filter(([,k])=>has(AR_NORM(t(k)))),sec=I.filter(x=>!lab.includes(x)&&has(AR_NORM(qsaSecName(x[0]))));
  const hits=lab.concat(sec).slice(0,10);
  if(!hits.length){if(box)box.remove();return}
  if(!box){box=document.createElement('div');box.id='qsaHits';box.className='qsahits';const h=card.querySelector('h3');(h||card.firstChild).after(box)}
  box.innerHTML=`<small>${uicSvg('gear','')} ${esc(t('qsa.hitsT'))}</small><div>${hits.map(([s,k,f])=>`<button type="button" class="qsahit" data-sec="${s}" data-foc="${esc(f)}"><span>${esc(t(k))}</span><em>${esc(qsaSecName(s))}</em></button>`).join('')}</div>`;
  box.onclick=e=>{const b=e.target.closest('[data-foc]');if(b)qpdSetOpen(b.dataset.sec,b.dataset.foc)};
  card.hidden=false;card.classList.remove('fold')}
try{hookFn('setSearch',()=>setSearch,f=>{setSearch=f},'post',function(){try{qsaHits()}catch(e){console.error(e)}})}catch(e){}

/* ---- 5, 6 the Quran card on the Settings page: four summary rows + «all Quran settings» ---- */
function qsaSumRows(){const Q=S.quran,R=(Q.rem&&Q.rem.read)||{},H=(Q.rem&&Q.rem.hifz)||{},rem=[];
  if(R.on)rem.push(t('qsa.vRemR',t('pr.'+R.prayer)));if(H.on)rem.push(t('qsa.vRemH',t('pr.'+H.prayer)));
  return[['set.riwaya',riwName(Q.riwaya),'mushaf','#qpsRiw'],['set.wird',Q.wirdU==='min'?t('qsa.vMin',+Q.wirdM||20):t('qsa.vPages',+Q.wird||20),'wird','#qpsWird'],
    ['set.review',t('qsa.vPages',+Q.review||5),'hifz','#qpsRev'],['qsa.rem',rem.join(' · ')||t('qsa.vOff'),'rem','#qRemRA']]}
function qsaSumPaint(){const card=qsaCard();if(!card)return;card.classList.add('qsacard');card.querySelectorAll('.qsasum').forEach(x=>x.remove());
  const row=$('#qpdSetRow');
  const h=qsaSumRows().map(([k,v,s,f])=>`<div class="field qsasum"><div><label>${esc(t(k))}</label></div><button type="button" class="btn sm ghost qsasv" data-sec="${s}" data-foc="${esc(f)}"><span>${esc(v)}</span><i class="qsachev" aria-hidden="true"></i></button></div>`).join('');
  const hd=card.querySelector('h3');(hd||card.firstChild).insertAdjacentHTML('afterend',h);
  const hits=$('#qsaHits');if(hits&&hd)hd.after(hits);
  if(row){card.append(row);const lb=row.querySelector('label'),sm=row.querySelector('small');if(lb)lb.textContent=t('qsa.all');if(sm)sm.textContent=t('qsa.allSub')}
  card.querySelectorAll('.qsasv').forEach(b=>b.onclick=()=>qpdSetOpen(b.dataset.sec,b.dataset.foc))}
try{hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'post',function(){try{qsaSumPaint()}catch(e){console.error(e)}})}catch(e){}

/* ---- moving the page rows in and out ---- */
function qsaMoveIn(){const card=qsaCard(),set=$('#infoBox .qpdset');if(!card||!set)return;const known=new Set();
  const put=(fl,sec)=>{if(!fl||fl.closest('#infoBox'))return;const ph=document.createElement('i');ph.hidden=true;ph.className='qsaph';fl.before(ph);QSA.moved.push([fl,ph]);fl.classList.add('qsamv');
    const s=set.querySelector(`section[data-qsec="${sec}"]`)||set.querySelector('section[data-qsec="adv"]');if(s)s.append(fl)};
  QSA_MOVE.forEach(([sel,sec])=>{const el=$(sel),fl=el&&el.closest('.field');if(fl){known.add(fl);put(fl,sec)}});
  QSA_KEEP.forEach(sel=>{const el=$(sel),fl=el&&el.closest('.field');if(fl)known.add(fl)});
  [...card.querySelectorAll(':scope>.field')].forEach(fl=>{if(known.has(fl)||fl.id==='qpdSetRow'||fl.classList.contains('qsasum'))return;put(fl,'adv')})}
function qsaMoveOut(){const L=QSA.moved;QSA.moved=[];L.forEach(([fl,ph])=>{try{fl.querySelectorAll('.qsax').forEach(x=>x.remove());fl.classList.remove('qsamv','qsaoff','qsamatch','qsano','qsamodr');
    if(ph.isConnected)ph.replaceWith(fl);else{const c=qsaCard();if(c)c.append(fl)}}catch(e){}})}
function qsaClose(){try{const sc=qsaScroller();if(sc&&QSA.sec)qsaLsSet({sec:QSA.sec,y:sc.scrollTop})}catch(e){}qsaMoveOut();try{qsaSumPaint()}catch(e){}}
function qsaObs(){if(QSA.ob)return;const m=$('#infoModal');if(!m)return;QSA.ob=new MutationObserver(()=>{if(!m.classList.contains('on')&&QSA.moved.length)qsaClose()});QSA.ob.observe(m,{attributes:true,attributeFilter:['class']})}
{hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(){try{if(QSA.moved.length)qsaClose();const b=$('#infoBox');if(b)b.classList.remove('qsaw')}catch(e){}})}

/* ---- 9 defaults: [selector, changed?, reset] ---- */
function qsaDefs(){const Q=S.quran,st=S.settings,F=(typeof fdvCpF==='function')?fdvCpF():{tk:true,ref:true},cp=k=>{Q.cpF=Object.assign({},F,{[k]:true})};
  const rem=(k,p,a)=>{const R=Q.rem&&Q.rem[k];return[()=>!!R&&!(R.on&&R.prayer===p&&+R.after===a),()=>{Object.assign(Q.rem[k],{on:true,prayer:p,after:a})}]};
  return[
  ['#qpsDiv',()=>Q.div==='hizb',()=>qSetDiv('juz')],
  ['#qpsBr',()=>{const v=+Q[qc2NbKey()];return!!v&&Math.abs(v-1)>.001},()=>{delete Q[qc2NbKey()];document.documentElement.style.setProperty('--qnb','1');try{qc2NbApply()}catch(e){}}],
  ['[data-qps="dark"]',()=>!Q.dark,()=>{const d=$('#qDark');if(d)d.click();else Q.dark=true}],
  ['[data-qps="tk"]',()=>F.tk===false,()=>cp('tk')],['[data-qps="ref"]',()=>F.ref===false,()=>cp('ref')],
  ['#qv4Sw',()=>typeof qv4Want==='function'&&qv4Want(),()=>qv4Set(false)],
  ['#qlySw',()=>!!Q.qlyOff,()=>{delete Q.qlyOff;try{qlyApply();qmapPlace()}catch(e){}}],
  ['[data-qsx="frame"]',()=>!!Q.frame,()=>{delete Q.frame;try{qaFrameApply();qaOptsState()}catch(e){}}],
  ['[data-qsx="turn"]',()=>Q.turn==='paper',()=>{delete Q.turn;try{qaOptsState()}catch(e){}}],
  ['[data-qsx="focus"]',()=>Q.ayFocus===false,()=>{delete Q.ayFocus;try{qaOptsState()}catch(e){}}],
  ['#qpsWird',()=>(+Q.wird||20)!==20,()=>{Q.wird=20}],
  ['[data-qps="wStop"]',()=>Q.wStop===false,()=>{delete Q.wStop}],
  ['#qpsRev',()=>(+Q.review||5)!==5,()=>{Q.review=5}],
  ['#qpsRp',()=>Q.rpGoal!=null&&qrpGoal()!==10,()=>{delete Q.rpGoal}],
  ['[data-qps="dcy"]',()=>Q.dcy===false,()=>{delete Q.dcy;try{renderQMap()}catch(e){}}],
  ['[data-qps="cb"]',()=>!!st.cb,()=>{st.cb=false;try{applyLook2()}catch(e){}}],
  ['[data-qps="memPer"]',()=>!!Q.memPer,()=>{try{hzdPerSet(false)}catch(e){}}],
  ['[data-qps="hzNtf"]',()=>Q.hzNtf===false,()=>{delete Q.hzNtf;try{FDV.hn='';fdvHnPush(true)}catch(e){}}],
  ['[data-qps="fsDnd"]',()=>!!Q.fsDnd,()=>{Q.fsDnd=false}],
  ['#qEdgeT',()=>st.qEdgeTap===false,()=>{delete st.qEdgeTap}],
  ['#qkoT',()=>st.qKeepOn===false,()=>{delete st.qKeepOn;try{qkoApply()}catch(e){}}],
  ['#topicsT',()=>!!Q.topicsOn,()=>{Q.topicsOn=false}],
  ['#wmU',()=>Q.wirdU==='min',()=>{delete Q.wirdU}],
  ['#tarChipT',()=>st.tarChip===false,()=>{delete st.tarChip}],
  ['#mulkT',()=>st.mulk===false,()=>{delete st.mulk}],
  ['#qSmartT',()=>Q.smart===false,()=>{delete Q.smart}],
  ['#qRemRA',...rem('read','fajr',20)],['#qRemHA',...rem('hifz','asr',30)],
  ['#qlT',()=>st.qListenTime===false,()=>{delete st.qListenTime}],
  ['#qftT',()=>st.qfsTime===false,()=>{delete st.qfsTime}]]}
function qsaUnit(el){return el&&(el.closest('.qaopt')||el.closest('.qpdrow')||el.closest('.field'))}
function qsaMods(){const set=$('#infoBox .qpdset');if(!set)return;
  qsaDefs().forEach(([sel,mod,rs],i)=>{let on=false;try{on=mod()}catch(e){}if(!on)return;const el=set.querySelector(sel),u=qsaUnit(el);if(!u||u.classList.contains('qsaoff'))return;
    const btn=`<button type="button" class="qsax qsarst" data-qsr="${i}" title="${esc(t('qsa.reset'))}" aria-label="${esc(t('qsa.reset'))}">${uicSvg('undo','')}</button>`;
    if(u.classList.contains('qaopt')){u.classList.add('qsamodc');u.insertAdjacentHTML('afterend',btn)}
    else{u.classList.add('qsamodr');const lb=u.querySelector(':scope>span:first-child')||u.querySelector(':scope>div:first-child label')||u.querySelector(':scope>div:first-child')||u;
      lb.insertAdjacentHTML(lb.tagName==='LABEL'?'afterend':'beforeend',`<span class="qsax qsamod">${esc(t('qsa.mod'))}</span>${btn}`)}});
  set.querySelectorAll('[data-qsr]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();const d=qsaDefs()[+b.dataset.qsr];if(!d)return;try{d[2]()}catch(er){console.error(er)}
    save();try{renderQAll()}catch(er){}try{if(typeof renderSettings==='function')renderSettings()}catch(er){}toast(t('qsa.resetDone'));qpdSetOpen()})}

/* ---- 10 new settings: a badge until seen once on this device ---- */
function qsaNew(){const set=$('#infoBox .qpdset');if(!set)return;const seen=qsaLs().seen||{};
  QSA_NEW.forEach(([sel,k])=>{const el=set.querySelector(sel);if(!el||(seen[k]&&!QSA.newShown.has(k)))return;QSA.newShown.add(k);
    const u=qsaUnit(el)||el;(u.querySelector(':scope>span')||u).insertAdjacentHTML('beforeend',`<span class="qsax qsanew">${esc(t('qsa.new'))}</span>`);
    const s=u.closest('section[data-qsec]');if(s&&!seen[k]){const d=set.querySelector(`[data-qsn="${s.dataset.qsec}"] .qsand`);if(d)d.hidden=false}})}
function qsaSeen(){const set=$('#infoBox .qpdset');if(!set)return;const L=qsaLs(),seen=L.seen||{};let ch=false;
  QSA_NEW.forEach(([sel,k])=>{if(seen[k])return;const el=set.querySelector(sel),s=el&&el.closest('section[data-qsec]');if(s&&(QSA.q||s.dataset.qsec===QSA.sec)){seen[k]=1;ch=true}});
  if(ch)qsaLsSet({seen})}

/* ---- 13 greyed with the reason ---- */
function qsaOff(u,why){if(!u)return;u.classList.add('qsaoff');u.setAttribute('aria-disabled','true');u.title=why;
  (u.matches('button,input,select')?[u]:u.querySelectorAll('button,input,select')).forEach(x=>{x.disabled=true});
  if(u.classList.contains('qaopt')){const row=u.closest('.qaopts');if(row)row.insertAdjacentHTML('afterend',`<p class="qsax qsawhy">${uicSvg('ban','')} ${esc((u.querySelector('span')||u).textContent.trim())}: ${esc(why)}</p>`)}
  else{const lb=u.querySelector(':scope>span:first-child,:scope>div:first-child')||u;lb.insertAdjacentHTML('beforeend',`<small class="qsax qsawhy">${uicSvg('ban','')} ${esc(why)}</small>`)}}
function qsaChip(k,ic,lb,on){return`<button type="button" class="qaopt qsax${on?' on':''}" data-qps="${k}" aria-pressed="${!!on}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><i></i></button>`}

/* ---- 8 a sketch of the page (no text: lines only) ---- */
function qsaPvHTML(){const Q=S.quran,R=RIWAYAT[Q.riwaya]||{},br=+Q[qc2NbKey()]||1,fr=R.kind==='text'?(Q.frame||'plain'):'img';
  return`<div class="qsax qsapvw"><div class="qsapv${Q.dark?' dk':''} fr-${fr}" style="--qsabr:${br}" aria-hidden="true"><b class="qsash"></b>${'<i></i>'.repeat(9)}<em></em></div>
    <div class="qsapvt"><b>${esc(t('qsa.pv'))}</b><small>${esc(t(Q.dark?'qpd.night':'qsa.paper'))} · ${Math.round(br*100)}%${R.kind==='text'?' · '+esc(t('qa.fr.'+(Q.frame||'plain'))):''}</small></div></div>`}

/* ---- the window itself ---- */
try{hookFn('qpdSetOpen',()=>qpdSetOpen,f=>{qpdSetOpen=f},'pre',function(sec,foc){try{
  const re=!!$('#infoModal.on #infoBox .qpdset');QSA.re=re;
  if(re){const sc=qsaScroller();QSA.yRe=sc?sc.scrollTop:0}
  let s=typeof sec==='string'?sec:'';
  if(!s){const box=$('#infoModal.on #infoBox');
    if(re)s=QSA.sec;else if(box&&box.querySelector('.qpdkhe'))s='wird';else if(box&&box.querySelector('.hzdgrid'))s='hifz';
    else if(typeof curView==='function'&&curView()==='quran'){const c=(typeof qlyOn==='function'&&qlyOn()&&typeof qlyCur==='function')?qlyCur():'';s=c==='hz'?'hifz':c==='kh'?'wird':'mushaf'}
    else s=qsaLs().sec||'mushaf'}
  QSA.sec=s;QSA.foc=typeof foc==='string'?foc:null;if(!re){QSA.newShown=new Set();QSA.q=''}}catch(e){console.error(e)}})}catch(e){}
try{hookFn('qpdSetOpen',()=>qpdSetOpen,f=>{qpdSetOpen=f},'post',function(){try{qsaAfter()}catch(e){console.error(e)}})}catch(e){}
function qsaAfter(){const set=$('#infoBox .qpdset'),box=$('#infoBox');if(!set||set.dataset.qsa)return;set.dataset.qsa='1';qsaObs();
  const Q=S.quran,R=RIWAYAT[Q.riwaya]||{},an=ANDROID;
  /* sections by their title */
  const secs=[...set.querySelectorAll(':scope>section')];
  secs.forEach((s,i)=>{const h=s.querySelector('h4'),tx=h?h.textContent.trim():'',m=QSA_SECS.find(([,,k])=>tx.includes(t(k)));s.dataset.qsec=m?m[0]:(['mushaf','wird','hifz','rem','data'][i]||'x'+i)});
  const S_=k=>set.querySelector(`section[data-qsec="${k}"]`);
  /* 11 advanced */
  if(!S_('adv'))set.insertAdjacentHTML('beforeend',`<section data-qsec="adv"><h4>${uicSvg('toolbox','')} ${esc(t('qsa.adv'))}</h4><p class="muted qsasub">${esc(t('qsa.advSub'))}</p><div class="qaopts qsaadv"></div></section>`);
  const adv=set.querySelector('.qsaadv');['tk','ref','memPer'].forEach(k=>{const b=set.querySelector(`.qaopt[data-qps="${k}"]`);if(b&&adv)adv.append(b)});
  /* display options of the mushaf (the same ones as in the mushaf tools) */
  const mu=S_('mushaf');
  if(mu){const o=mu.querySelector('.qaopts');
    const fr=`<label class="qpdrow qsax" data-qsx="frame"><span>${esc(t('qa.frame'))}</span><select class="in" id="qsaFrame">${['','orn','none'].map(v=>`<option value="${v}" ${(Q.frame||'')===v?'selected':''}>${esc(t('qa.fr.'+(v||'plain')))}</option>`).join('')}</select></label>`;
    const tg=`<button type="button" class="qaopt qsax${Q.turn==='paper'?' on':''}" data-qsx="turn" aria-pressed="${Q.turn==='paper'}">${uicSvg('turn','')}<span>${esc(t('qa.turn'))}</span><i></i></button><button type="button" class="qaopt qsax${Q.ayFocus!==false?' on':''}" data-qsx="focus" aria-pressed="${Q.ayFocus!==false}">${uicSvg('focus','')}<span>${esc(t('qa.focus'))}</span><i></i></button>`;
    if(o){o.insertAdjacentHTML('beforebegin',fr);o.insertAdjacentHTML('beforeend',tg)}
    const h=mu.querySelector('h4');if(h)h.insertAdjacentHTML('afterend',qsaPvHTML());
    const fs=$('#qsaFrame');if(fs)fs.onchange=()=>{Q.frame=fs.value||'';if(!Q.frame)delete Q.frame;save();try{qaFrameApply();qaOptsState()}catch(e){}qpdSetOpen()};
    mu.querySelectorAll('[data-qsx="turn"],[data-qsx="focus"]').forEach(b=>b.onclick=()=>{if(b.dataset.qsx==='turn'){if(Q.turn==='paper')delete Q.turn;else Q.turn='paper'}else{if(Q.ayFocus===false)delete Q.ayFocus;else Q.ayFocus=false}save();try{qaOptsState()}catch(e){}qpdSetOpen()});
    const br=$('#qpsBr'),pv=mu.querySelector('.qsapv');if(br&&pv)br.addEventListener('input',()=>{pv.style.setProperty('--qsabr',br.value);const sm=mu.querySelector('.qsapvt small');if(sm)sm.textContent=sm.textContent.replace(/\d+%/,Math.round(br.value*100)+'%')})}
  /* reminders: the rows themselves come in (no more «go to the Settings page») */
  const rm=S_('rem');if(rm){const p=rm.querySelector(':scope>p.muted'),b=rm.querySelector('[data-qpo="rem"]');if(p)p.hidden=true;if(b){const r=b.closest('.qpdbtns');(r||b).hidden=true}}
  /* 13 Android-only switches on other devices, greyed with the reason */
  const hz=S_('hifz'),hzo=hz&&hz.querySelector('.qaopts');
  if(hzo&&!hzo.querySelector('[data-qps="hzNtf"]')){hzo.insertAdjacentHTML('beforeend',qsaChip('hzNtf','bell','fdv.hnSw',false));qsaOff(hzo.lastElementChild,t(an?'qsa.updAnd':'qsa.onlyAnd'))}
  if(rm&&!rm.querySelector('[data-qps="fsDnd"]')){rm.insertAdjacentHTML('beforeend',`<div class="qaopts">${qsaChip('fsDnd','bellOff','fdv.dndSw',false)}</div>`);const c=rm.querySelector('.qaopts:last-child .qaopt');qsaOff(c,t(an?'qsa.updAnd':'qsa.onlyAnd'))}
  qsaMoveIn();
  const v4=$('#qv4Sw');if(v4&&Q.riwaya!=='hafs')qsaOff(v4,t('qsa.onlyHafs'));
  if(R.kind!=='text')qsaOff(set.querySelector('[data-qsx="frame"]'),t('qsa.onlyText'));
  const et=$('#qEdgeT');if(et&&!(matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0))qsaOff(et.closest('.field'),t('qsa.onlyTouch'));
  qsaMods();
  /* 3 layout: search on top, side tabs on wide screens, folding sections on phones */
  QSA.wide=(innerWidth/(uiZoom()||1))>=760;box.classList.toggle('qsaw',QSA.wide);set.classList.toggle('qsawide',QSA.wide);set.classList.toggle('qsanar',!QSA.wide);
  if(QSA.wide&&!QSA.sec)QSA.sec='mushaf';
  const body=document.createElement('div');body.className='qsabody';set.querySelectorAll(':scope>section').forEach(s=>body.append(s));
  set.insertAdjacentHTML('afterbegin',`<div class="qsax qsaq">${uicSvg('search','')}<input type="search" class="in" id="qsaQ" autocomplete="off" placeholder="${esc(t('qsa.ph'))}" aria-label="${esc(t('qsa.ph'))}"></div>`+
    (QSA.wide?`<nav class="qsax qsanav" role="tablist" aria-label="${esc(t('qpd.setT'))}">${QSA_SECS.map(([k,ic,lb])=>`<button type="button" role="tab" data-qsn="${k}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><i class="qsand" hidden></i></button>`).join('')}</nav>`:''));
  set.append(body);body.insertAdjacentHTML('beforeend',`<p class="qsax qsaem" hidden>${esc(t('qsa.none'))}</p>`);
  set.querySelectorAll('[data-qsn]').forEach(b=>b.onclick=()=>qsaGo(b.dataset.qsn));
  if(!QSA.wide)body.querySelectorAll('section[data-qsec]>h4').forEach(h=>{h.setAttribute('role','button');h.tabIndex=0;const go=()=>{const k=h.parentElement.dataset.qsec;qsaGo(QSA.sec===k?'':k)};h.onclick=go;h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  qsaNew();
  const q=$('#qsaQ');q.value=QSA.q;q.oninput=()=>{QSA.q=q.value;qsaFilter();qsaSeen()};
  qsaGo(QSA.sec,true);qsaFilter();
  const sc=qsaScroller();if(sc){sc.onscroll=null;sc.addEventListener('scroll',()=>{QSA.yNow=sc.scrollTop},{passive:true})}
  /* 15 / 12 where to look */
  if(QSA.re){if(sc)sc.scrollTop=QSA.yRe}
  else if(QSA.foc){const el=set.querySelector(QSA.foc),u=qsaUnit(el)||el;if(u){const s=u.closest('section[data-qsec]');if(s&&s.dataset.qsec!==QSA.sec)qsaGo(s.dataset.qsec,true);setTimeout(()=>{u.scrollIntoView({block:'center'});u.classList.add('qpdflash');setTimeout(()=>u.classList.remove('qpdflash'),1800);if(el&&el.focus&&el.matches('input,select'))try{el.focus({preventScroll:true})}catch(e){}},60)}}
  else{const L=qsaLs();if(sc&&L.sec===QSA.sec&&L.y)sc.scrollTop=L.y}}
function qsaGo(k,init){const set=$('#infoBox .qpdset');if(!set)return;if(QSA.wide&&!k)k='mushaf';const uh=!init&&!QSA.wide&&set.querySelector(`section[data-qsec="${k||QSA.sec}"]>h4`),uy=uh?uh.getBoundingClientRect().top:0;QSA.sec=k;
  set.querySelectorAll('section[data-qsec]').forEach(s=>{const on=s.dataset.qsec===k;s.classList.toggle('qsaon',on);const h=s.querySelector(':scope>h4');if(h&&!QSA.wide)h.setAttribute('aria-expanded',String(on))});
  set.querySelectorAll('[data-qsn]').forEach(b=>{const on=b.dataset.qsn===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on))});
  if(uh){const sc=qsaScroller();if(sc)sc.scrollTop+=(uh.getBoundingClientRect().top-uy)/(uiZoom()||1)}
  if(k)qsaLsSet({sec:k});qsaSeen();
  if(!init){const sc=qsaScroller();if(QSA.wide){if(sc)sc.scrollTop=0}else if(k){const s=set.querySelector(`section[data-qsec="${k}"]`);if(s)setTimeout(()=>s.scrollIntoView({block:'nearest',behavior:'smooth'}),30)}}}
/* 1 filter: rows, switches and buttons whose text (or a synonym) matches; whole sections when their title matches */
function qsaFilter(){const set=$('#infoBox .qpdset');if(!set)return;const raw=(QSA.q||'').trim(),A=raw?qsaAlts(raw):[],has=x=>A.some(a=>a&&x.includes(a));let total=0;
  set.classList.toggle('qsasrch',!!raw);
  set.querySelectorAll('section[data-qsec]').forEach(s=>{const h=s.querySelector(':scope>h4'),hit0=!!raw&&h&&has(AR_NORM(h.textContent));let any=false;
    s.querySelectorAll('.qpdrow,.qaopt,.field,.qpdbtns>button').forEach(u=>{if(u.parentElement.closest('.qpdrow,.field'))return;const m=!raw||hit0||has(AR_NORM(u.textContent+' '+(u.title||'')));
      u.classList.toggle('qsano',!m);u.classList.toggle('qsamatch',!!raw&&m&&!hit0);if(m)any=true});
    s.querySelectorAll('.qaopts,.qpdbtns').forEach(c=>{c.classList.toggle('qsano',!!raw&&![...c.children].some(x=>!x.classList.contains('qsano')&&!x.classList.contains('qsarst')))});
    s.querySelectorAll('.qsarst').forEach(r=>{const p=r.previousElementSibling;if(p&&p.classList.contains('qaopt'))r.classList.toggle('qsano',p.classList.contains('qsano'))});
    const vis=!raw||any||hit0;s.classList.toggle('qsahid',!vis);if(raw&&vis)total++});
  const em=set.querySelector('.qsaem');if(em)em.hidden=!raw||total>0}

/* ---- 4 the gear in the mushaf bar, 14 key O ---- */
function qsaGear(){const more=$('#qbMore');if(!more||$('#qsaGear'))return;more.insertAdjacentHTML('beforebegin',`<button type="button" class="btn sm qbmore qsagear" id="qsaGear" title="${esc(t('qpd.setT'))}" aria-label="${esc(t('qpd.setT'))}">${uicSvg('gear','')}</button>`);
  $('#qsaGear').onclick=()=>qpdSetOpen('mushaf')}
try{hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{qsaGear()}catch(e){}})}catch(e){}
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qsaGear()}catch(e){}})}catch(e){}
try{FDV_KEYS.push(['KeyO','O','qsa.key',()=>qpdSetOpen('mushaf')]);FDV_BTN.qsaGear='O'}catch(e){}
