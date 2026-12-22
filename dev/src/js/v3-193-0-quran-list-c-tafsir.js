/* ============ v3.193.0 Quran list C: tafsir and study (items 26–30, 32–35; 31 not picked) ============ */
/* 26 PC: the tafsir docks beside the mushaf (html.tfsdock), follows the page and lights the ayah it explains
   27 a second source beside the first (S.quran.tfs2)  28 a whole tafsir saved for offline use, listed with its size in «مصاحفي»
   29 search inside a whole tafsir (the surahs on this device)  30 tafsir khatma per source (S.quran.tfk[src] = {pos, days, at, done})
   32 al-Tabari, al-Qurtubi, al-Wasit from the same spa5k/tafsir_api (QUL data)  33 time with the tafsir open → sessions in «تدارس وتفسير» (q-tfs, under Quran)
   34 {{ayah:s:a}} / {{ayah:s:a-b}} lines in notes: the verified Hafs text with its reference, a tap opens the mushaf; board ayat without a tafsir excerpt open the mushaf
   35 a library lesson linked to surahs (S.lib.meta[id].sur) shows above the mushaf on those surahs */
const TFX={dl:null,sq:0,t0:0,last:0,iv:[],open:false};
/* ---- 32 more sources (al-Tabari moved to the first list in 3.235, in al-Jalalayn's place) ---- */
{const gi=TFS_SRC.findIndex(x=>x[0]==='gharib');TFS_SRC.splice(gi<0?TFS_SRC.length:gi,0,['qurtubi','ar-tafseer-al-qurtubi'],['wasit','ar-tafsir-al-wasit'])}
function tfxMain(){return TFS_SRC.filter(x=>x[0]!=='gharib').map(x=>x[0])}
function tfxCum(s,a){let n=0;for(let i=0;i<s-1;i++)n+=SURMETA.ay[i];return n+a}
function tfxAt(n){let s=1;n=Math.max(1,Math.min(6236,n));while(s<114&&n>SURMETA.ay[s-1]){n-=SURMETA.ay[s-1];s++}return[s,n]}
function tfxMB(b){return b?(b/1048576).toFixed(b<1048576*10?1:0)+' MB':'—'}
function tfxClose(){const m=$('#infoModal');if(m)m.classList.remove('on')}

/* ---- head buttons ---- */
function tfxHead(){const h=$('#tfsSheet .sheet-head');if(!h||$('#tfxSB'))return;const x=h.querySelector('#tfsClose');
  const mk=(id,ic,l)=>`<button class="btn sm ghost tfxb" id="${id}" title="${esc(l)}" aria-label="${esc(l)}">${uicSvg(ic,'')}</button>`;
  const html=mk('tfxSB','search',t('tfx.sB'))+mk('tfx2B','books',t('tfx.cmpB'))+mk('tfkB','flag',t('tfk.t'))+mk('tfxDockB','window',t('tfx.dockB'));
  if(x)x.insertAdjacentHTML('beforebegin',html);else h.insertAdjacentHTML('beforeend',html);
  $('#tfxSB').onclick=()=>tfxSearchOpen();$('#tfkB').onclick=()=>tfkOpen();
  $('#tfx2B').onclick=e=>tfxCmpMenu(e.currentTarget);
  $('#tfxDockB').onclick=()=>{S.quran.tfsDock=!S.quran.tfsDock;save();tfxDockApply();if(S.quran.tfsDock)tfxFollow(true)};tfxDockApply()}

/* ---- 26 dock beside the mushaf ---- */
function tfxDockable(){return!MOB.matches&&innerWidth>=1100}
function tfxDockOn(){return!!S.quran.tfsDock&&tfxDockable()}
function tfxDockApply(){const sh=$('#tfsSheet'),on=tfxDockOn()&&sh&&sh.classList.contains('on')&&curView()==='quran';document.documentElement.classList.toggle('tfsdock',!!on);
  const b=$('#tfxDockB');if(b){b.hidden=!tfxDockable();b.classList.toggle('on',!!S.quran.tfsDock);b.setAttribute('aria-pressed',String(!!S.quran.tfsDock))}}
function tfxPageKeys(){const r=S.quran.riwaya,R=RIWAYAT[r]||{},B=R.kind==='text'&&QB[r]&&QB[r].pages?QB[r]:(r==='hafs'?QB.hafs:null);if(!B)return[];
  const out=[];qVisPages().slice().sort((a,b)=>a-b).forEach(p=>{const g=B.pages[p];if(g)g.ay.forEach(x=>{if(!out.some(o=>o[0]===x.s&&o[1]===x.a))out.push([x.s,x.a])})});return out}
function tfxFollow(force){if(!tfxDockOn()||!$('#tfsSheet.on')||curView()!=='quran'||TF.src==='gharib')return;const ks=tfxPageKeys();if(!ks.length)return;
  if(!force&&ks.some(([s,a])=>s===TF.s&&a>=TF.from&&a<=TF.to))return;if(ks.some(([s,a])=>s===TF.s&&a>=TF.from&&a<=TF.to)){qHl(TF.s,TF.from);return}
  TF.s=ks[0][0];TF.a=ks[0][1];renderTafsir()}
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){setTimeout(()=>{try{tfxDockApply();tfxFollow(false)}catch(e){}},30)});
hookFn('showView',()=>showView,f=>{showView=f},'post',function(){try{tfxDockApply()}catch(e){}});
hookFn('qRenderMP',()=>qRenderMP,f=>{qRenderMP=f},'post',function(el){try{if(tfxDockOn()&&TFX.open&&TF.src!=='gharib'&&el&&el.querySelector(`span[data-k="${TF.s}:${TF.from}"]`))qHl(TF.s,TF.from)}catch(e){}});
addEventListener('resize',()=>{try{tfxDockApply()}catch(e){}});

/* ---- 27 two sources side by side ---- */
function tfxCmpMenu(btn){const R=btn.getBoundingClientRect(),cur=S.quran.tfs2||'',zu=uiZoom()||1;
  const p=qPopAt(`<div class="aymh">${esc(t('tfx.cmpT'))}</div>${tfxMain().filter(k=>k!==TF.src).map(k=>`<button data-k="${k}" class="${k===cur?'on':''}">${k===cur?'✓ ':''}${esc(tfsName(k))}</button>`).join('')}${cur?`<button data-k="">✕ ${esc(t('tfx.cmpOff'))}</button>`:''}`,R.left/zu,R.bottom/zu+4,'aymenu tfxcmp');
  p.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S.quran.tfs2=b.dataset.k;save();closePP();renderTafsir()})}
async function tfxCmpPaint(){const body=$('#tfsBody'),tx=body&&body.querySelector(':scope>.tfstx');const s2=S.quran.tfs2,{s,a,src}=TF;const b2=$('#tfx2B');if(b2)b2.classList.toggle('on',!!s2);
  if(!tx||!s2||s2===src||src==='gharib'||!TFS_SRC.some(x=>x[0]===s2))return;
  const w=document.createElement('div');w.className='tfx2w';tx.before(w);const c1=document.createElement('div');c1.className='tfx2c';c1.innerHTML=`<div class="tfx2h">${esc(tfsName(src))}</div>`;c1.append(tx);
  const c2=document.createElement('div');c2.className='tfx2c';c2.innerHTML=`<div class="tfx2h">${esc(tfsName(s2))} <small id="tfx2R"></small></div><div class="qload"><div class="spin"></div>${esc(t('q.tfsLoading'))}</div>`;w.append(c1,c2);
  let arr;try{arr=await tfsGet(s,s2)}catch(e){const l=c2.querySelector('.qload');if(l)l.outerHTML=`<div class="empty">${esc(t('q.tfsFail'))}</div>`;return}
  if(TF.s!==s||TF.a!==a||TF.src!==src||!c2.isConnected)return;const G=tfsRes(arr,TF.from);
  c2.querySelector('.qload').outerHTML=`<div class="tfstx ${s2}" dir="rtl">${tfsFmt(G.text,s2)||`<div class="empty">${esc(t('q.tfsNone'))}</div>`}</div>`;
  if(G.from!==TF.from||G.to!==TF.to)$('#tfx2R').textContent=t('q.ayahsN',G.from,G.to);
  c2.querySelectorAll('.tfn').forEach(n=>n.onclick=()=>n.classList.toggle('open'));const ft=body.querySelector('.tfsfoot');if(ft)ft.insertAdjacentHTML('beforeend','<br>'+esc(t('tfs.src.'+s2)))}

/* ---- 30 tafsir khatma ---- */
function tfkAll(){const Q=S.quran;if(!Q.tfk||typeof Q.tfk!=='object')Q.tfk={};return Q.tfk}
function tfkToday(src){const d=S.days[todayKey()];return(d&&d.tfk&&d.tfk[src])||0}
function tfkDaily(K){return Math.ceil(6236/(K.days||60))}
function tfkPct(K){return Math.floor((K.pos||0)/6236*1000)/10}
function tfkTick(){const K=tfkAll()[TF.src];if(!K)return;const p=K.pos||0,from=tfxCum(TF.s,TF.from),to=tfxCum(TF.s,TF.to);
  if(from<=p+1&&to>p){const d=day(todayKey()),m=d.tfk||(d.tfk={});m[TF.src]=(m[TF.src]||0)+(to-p);K.pos=to;K.last=Date.now();
    if(to>=6236){K.done=(K.done||0)+1;K.fin=Date.now();K.pos=0;K.at=Date.now();toast(t('tfk.done',tfsName(TF.src)),7000)}save()}}
function tfkLine(){const sg=$('#tfsSeg');if(!sg)return;let l=$('#tfkLine');const K=tfkAll()[TF.src];
  if(!K||TF.src==='gharib'){if(l)l.remove();return}
  if(!l){sg.insertAdjacentHTML('afterend','<button type="button" class="tfkline" id="tfkLine"></button>');l=$('#tfkLine');l.onclick=()=>tfkOpen(TF.src)}
  const td=tfkToday(TF.src),dl=tfkDaily(K);l.classList.toggle('ok',td>=dl);
  l.innerHTML=`${uicSvg('flag','')}<span>${esc(t('tfk.line',tfsName(TF.src),tfkPct(K)))}</span><i><b style="width:${tfkPct(K)}%"></b></i><small>${esc(t('tfk.today',td,dl))}</small>`}
function tfkOpen(src){src=src||(TF.src&&TF.src!=='gharib'?TF.src:S.quran.tfsSrc)||'baghawi';const A=tfkAll(),K=A[src];
  const others=tfxMain().filter(k=>k!==src&&A[k]).map(k=>`<button type="button" class="suitem tfko" data-src="${k}"><b>${esc(tfsName(k))}</b><small>${esc(t('tfk.pct',tfkPct(A[k])))}</small></button>`).join('');
  const sw=`<button type="button" class="qaopt${S.quran.tfsTime!==false?' on':''}" id="tfxTm">${esc(t('tfx.tm'))}<i></i></button>`;
  let h;if(K){const[ns,na]=tfxAt((K.pos||0)+1),td=tfkToday(src),dl=tfkDaily(K);
    h=`<div class="tfkc"><div class="tfkbar"><i style="width:${tfkPct(K)}%"></i></div><div class="tfkst"><span>${esc(t('tfk.pct',tfkPct(K)))}</span><span>${esc(t('tfk.today',td,dl))}</span></div>
      <p>${esc(t('tfk.next',qSurahName(ns),na))}</p>${K.done?`<p class="muted">${esc(t('tfk.nDone',K.done))}</p>`:''}
      <div class="qb2sa"><button type="button" class="btn pri sm" id="tfkGoOn">${esc(t('tfk.cont'))}</button><button type="button" class="btn sm ghost" id="tfkStop">${esc(t('tfk.stop'))}</button></div></div>`}
  else h=`<p>${esc(t('tfk.sub'))}</p><div class="tfkd">${[30,60,90,180,365].map(d=>`<button type="button" class="chip sm${d===60?' on':''}" data-d="${d}">${esc(t('tfk.days',d))}</button>`).join('')}</div>
    <p class="muted" id="tfkHint">${esc(t('tfk.hint',Math.ceil(6236/60)))}</p><button type="button" class="btn pri sm" id="tfkStart">${esc(t('tfk.start',tfsName(src)))}</button>`;
  openInfo(uicSvg('flag','')+' '+esc(t('tfk.ttl',tfsName(src))),h+(others?`<div class="qb2scd"><b>${esc(t('tfk.others'))}</b><div class="qb2ll">${others}</div></div>`:'')+`<div class="qb2scd">${sw}</div>`);
  let days=60;$$('#infoBox .tfkd [data-d]').forEach(b=>b.onclick=()=>{days=+b.dataset.d;$$('#infoBox .tfkd [data-d]').forEach(x=>x.classList.toggle('on',x===b));$('#tfkHint').textContent=t('tfk.hint',Math.ceil(6236/days))});
  const st=$('#tfkStart');if(st)st.onclick=()=>{A[src]={pos:0,days,at:Date.now()};save();tfxClose();TF.src=src;openTafsir(1,1)};
  const go=$('#tfkGoOn');if(go)go.onclick=()=>{const[ns,na]=tfxAt((A[src].pos||0)+1);tfxClose();TF.src=src;openTafsir(ns,na)};
  const sp=$('#tfkStop');if(sp)sp.onclick=()=>{if(!sp.dataset.sure){sp.dataset.sure=1;sp.textContent=t('tfk.sure');return}delete A[src];save();tfxClose();tfkLine()};
  $$('#infoBox .tfko').forEach(b=>b.onclick=()=>tfkOpen(b.dataset.src));
  $('#tfxTm').onclick=e=>{S.quran.tfsTime=S.quran.tfsTime===false;save();e.currentTarget.classList.toggle('on',S.quran.tfsTime!==false)}}

/* ---- after every tafsir render ---- */
{const _r=renderTafsir;renderTafsir=async function(...a){const r=await _r(...a);try{tfxHead();if($('#tfsBody .tfstx')){if(TF.src!=='gharib'){tfkTick();if(tfxDockOn())qHl(TF.s,TF.from)}tfkLine();await tfxCmpPaint()}tfxAct()}catch(e){console.error(e)}return r}}

/* ---- 28 a whole tafsir on this device ---- */
async function tfxOffCounts(){let ks=[];try{ks=await idbKeys()}catch(e){}const c={};ks.forEach(k=>{const m=/^tfs:([a-z]+):(\d+)$/.exec(String(k));if(m)c[m[1]]=(c[m[1]]||0)+1});return c}
function tfxOffRow(k,n){const O=S.quran.tfsOff||{},o=O[k],dl=TFX.dl&&TFX.dl.src===k,pk=TFJ.pk[k]===true;if(pk)n=TFJ.own[k]||0;
  const st=pk&&!dl?`<span class="tsmok">${esc(t('tfx.offPk'))}</span>`:dl?esc(t('tfx.offRun',TFX.dl.n,114)):n>=114?`<span class="tsmok">${esc(t('tfx.offOk',tfxMB(o&&o.b)))}</span>`:n?esc(t('tfx.offPart',n)):`<span class="muted">${esc(t('tfx.offNo'))}</span>`;
  const b=dl?`<button class="btn sm ghost" data-tfxo="stop">${esc(t('tsm.stop'))}</button>`:(n<114&&!TFX.dl&&!pk?`<button class="btn sm" data-tfxo="get" data-k="${k}">${esc(t('tfx.offGet'))}</button>`:'')+(n&&!dl?`<button class="btn sm ghost dng" data-tfxo="del" data-k="${k}">${esc(t('tfx.offDel'))}</button>`:'');
  return`<div class="tsmr" data-tfxr="${k}"><b>${esc(tfsName(k))}</b><div class="tsmst">${st}</div><div class="tsmb">${b}</div></div>`}
async function tfxOffPaint(){const box=$('#tsmList');if(!box)return;const c=await tfxOffCounts();let w=$('#tfxOff');
  const h=`<h4>${uicSvg('download','')} ${esc(t('tfx.offT'))}</h4><p class="muted">${esc(t('tfx.offSub'))}</p>${tfxMain().map(k=>tfxOffRow(k,c[k]||0)).join('')}`;
  if(!w){box.insertAdjacentHTML('beforeend',`<div class="tfxoff" id="tfxOff"></div>`);w=$('#tfxOff')}w.innerHTML=h;
  w.querySelectorAll('[data-tfxo]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,x=b.dataset.tfxo;if(x==='get')tfxDl(k);else if(x==='stop'){if(TFX.dl)TFX.dl.stop=true}else if(x==='del'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=t('tfk.sure');return}tfxDel(k)}})}
async function tfxDl(k){if(TFX.dl)return;TFX.dl={src:k,n:0,stop:false};tfxOffPaint();let b=0,ok=true;
  for(let s=1;s<=114;s++){if(TFX.dl.stop){ok=false;break}let arr=null;try{arr=await idbGet('tfs:'+k+':'+s)}catch(e){}
    if(!arr){try{arr=await tfsGet(s,k);idbSet('tfs:'+k+':'+s,arr)}catch(e){ok=false;toast(t('tfx.offFail'));break}}
    try{b+=new Blob([JSON.stringify(arr)]).size}catch(e){}TFX.dl.n=s;const r=document.querySelector(`#tfxOff [data-tfxr="${k}"] .tsmst`);if(r)r.textContent=t('tfx.offRun',s,114)}
  TFX.dl=null;if(ok){const O=S.quran.tfsOff||(S.quran.tfsOff={});O[k]={b,at:Date.now()};save();toast(t('tfx.offDone',tfsName(k)))}tfxOffPaint()}
async function tfxDel(k){for(let s=1;s<=114;s++){try{await idbDel('tfs:'+k+':'+s)}catch(e){}}delete TFS[k];const O=S.quran.tfsOff;if(O)delete O[k];save();toast(t('tfx.offGone',tfsName(k)));tfxOffPaint()}
{const _p=tsMinePaint;tsMinePaint=async function(...a){const r=await _p(...a);try{await tfxOffPaint()}catch(e){console.error(e)}return r}}

/* ---- 29 search inside a tafsir ---- */
async function tfxSearchOpen(){const src=TF.src&&TF.src!=='gharib'?TF.src:(S.quran.tfsSrc||'baghawi'),c=(await tfxOffCounts())[src]||0;
  openInfo(uicSvg('search','')+' '+esc(t('tfx.sT',tfsName(src))),`<input class="in" id="tfxSI" placeholder="${esc(t('tfx.sPh'))}" style="width:100%"><div class="tfxsn muted">${esc(c>=114?t('tfx.sAll'):t('tfx.sPart',c))}${c<114?` <button type="button" class="link" id="tfxSDl">${esc(t('tfx.offGet'))}</button>`:''}</div><div class="qb2ll" id="tfxSR"></div>`);
  const inp=$('#tfxSI');setTimeout(()=>inp.focus(),60);let tm;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>tfxSearchRun(src,inp.value),350)};
  const d=$('#tfxSDl');if(d)d.onclick=()=>{tfxClose();tsMineOpen()}}
function tfxSnip(n,j,len){const a=Math.max(0,j-70),b=Math.min(n.length,j+len+90);return(a?'… ':'')+esc(n.slice(a,j))+'<mark>'+esc(n.slice(j,j+len))+'</mark>'+esc(n.slice(j+len,b))+(b<n.length?' …':'')}
async function tfxSearchRun(src,v){const q=AR_NORM(v).replace(/\s+/g,' ').trim(),box=$('#tfxSR');if(!box)return;const seq=++TFX.sq;if(q.length<2){box.innerHTML='';return}
  box.innerHTML=`<div class="qscount" id="tfxSRn"></div><div id="tfxSRl"></div><div class="spin"></div>`;const hits=[],rx=tfsRx(q),pk=await tfsPacked(src),mine=new Set(),live=()=>seq===TFX.sq&&$('#tfxSRl');let shown=0,nx=null;
  const drop=s=>{if(mine.has(s)&&TFS[src]&&!(TF.src===src&&TF.s===s))delete TFS[src][s]};   /* a surah read only for the search does not stay in memory */
  const paint=()=>{const L_=$('#tfxSRl');if(!L_||shown>=hits.length)return;L_.insertAdjacentHTML('beforeend',hits.slice(shown).map(o=>`<button type="button" class="suitem" data-s="${o.s}" data-a="${o.a}"><b>${esc(qSurahName(o.s))} ${o.a}</b><span class="qtxs tfxs" dir="rtl">${o.h}</span></button>`).join(''));shown=hits.length;
    L_.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{tfxClose();TF.src=src;openTafsir(+b.dataset.s,+b.dataset.a)})};
  for(let s=1;s<=114&&hits.length<200;s++){let arr=(TFS[src]||{})[s];
    if(!arr&&pk){mine.add(s);arr=await(nx&&nx.s===s?nx.p:tfsPackRead(s,src))}
    if(!arr&&!pk){try{arr=await idbGet('tfs:'+src+':'+s)}catch(e){}}
    if(!live()){drop(s);return}
    if(pk&&s<114&&!(TFS[src]||{})[s+1]){const n=s+1;mine.add(n);nx={s:n,p:tfsPackRead(n,src)};nx.p.then(()=>{if(!live())drop(n)})}   /* the next surah is read while this one is searched */
    if(arr){let c=0;for(let i=0;i<arr.length&&hits.length<200;i++){const x=arr[i];if(typeof x!=='string'||!x)continue;c+=x.length;
      if(rx.test(x)){const n=AR_NORM(x).replace(/\[\[/g,' (').replace(/\]\]/g,') ').replace(/\s+/g,' '),j=n.indexOf(q);if(j>=0)hits.push({s,a:i+1,h:tfxSnip(n,j,q.length)})}
      if(c>1500000){c=0;await new Promise(r=>setTimeout(r,0));if(!live()){drop(s);return}}}}
    drop(s);if(s%4===0||(arr&&arr.length>100)){paint();$('#tfxSRn').textContent=t('tfx.sRun',s,hits.length);await new Promise(r=>setTimeout(r,0));if(!live())return}}
  paint();const sp=box.querySelector(':scope>.spin');if(sp)sp.remove();if(hits.length)$('#tfxSRn').textContent=t('q.searchN',hits.length);else box.innerHTML=`<div class="empty">${esc(t('q.tfsNone'))}</div>`}

/* ---- 33 study time ---- */
const TFX_IDLE=180000;
function tfxSeg(end){if(TFX.t0){const e=Math.min(end,TFX.last+60000);if(e-TFX.t0>=1000)TFX.iv.push([TFX.t0,e])}TFX.t0=0}
function tfxAct(){if(!TFX.open||document.visibilityState!=='visible')return;const now=Date.now();if(!TFX.t0){TFX.t0=now;TFX.last=now;return}if(now-TFX.last>TFX_IDLE){tfxSeg(now);TFX.t0=now}TFX.last=now}
function tfxCat(){const qc=qftCat();if(!catRaw('q-tfs'))S.settings.categories.push({id:'q-tfs',name:LANG==='ar'?'تدارس وتفسير':'Tafsir study',color:'#eb6834',parent:qc});return'q-tfs'}
function tfxCommit(){const L=TFX.iv;TFX.iv=[];const tot=L.reduce((a,[s,e])=>a+(e-s),0);if(tot<60000||S.quran.tfsTime===false)return;if(S.timer&&S.timer.mode==='work')return;
  const c=tfxCat();L.forEach(([s,e])=>addSession(c,s,e,{src:'tafsir'}));save();try{renderGlass();renderLog()}catch(e){}toast(t('tfx.tSaved',fmtHM(tot)))}
{const sh=$('#tfsSheet');if(sh)new MutationObserver(()=>{const on=sh.classList.contains('on');if(on===TFX.open)return;TFX.open=on;const now=Date.now();
  if(on){TFX.t0=0;tfxAct()}else{tfxSeg(now);tfxCommit()}try{tfxDockApply()}catch(e){}}).observe(sh,{attributes:true,attributeFilter:['class']})}
['pointerdown','keydown','wheel'].forEach(ev=>document.addEventListener(ev,e=>{if(TFX.open&&e.target.closest&&e.target.closest('#tfsSheet'))tfxAct()},{passive:true,capture:true}));
{const tb=$('#tfsBody');if(tb)tb.addEventListener('scroll',()=>tfxAct(),{passive:true})}
document.addEventListener('visibilitychange',()=>{if(!TFX.open)return;if(document.visibilityState!=='visible')tfxSeg(Date.now());else tfxAct()});
addEventListener('pagehide',()=>{if(TFX.open){tfxSeg(Date.now());tfxCommit()}});

/* ---- 34 the ayah as a block in notes ---- */
const TFX_AYRE=/^\s*\{\{ayah:(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?\}\}\s*$/;
function tfxAyHTML(s,a,b,i){s=Math.max(1,Math.min(114,s));const mx=SURMETA.ay[s-1];a=Math.max(1,Math.min(mx,a));b=b?Math.max(a,Math.min(mx,b)):a;
  let tx='';if(QB.hafs){const L=[];for(let n=a;n<=b;n++){const x=qAyahText(s,n,'hafs');if(x)L.push(esc(x)+(b>a?` <span class="nayn">﴿${n}﴾</span>`:''))}tx=L.join(' ')}
  return`<div class="nayah" data-l="${i}" data-nk="${s}:${a}:${b}"><div class="nayt" dir="rtl"${tx?'':' data-fill="1"'}>${tx||'…'}</div><button type="button" class="nayr" data-nay="${s}:${a}">${uicSvg('book','')}<span>${esc(qSurahName(s))} ${a}${b>a?'–'+b:''}</span></button></div>`}
function tfxAyFill(){$$('.nayt[data-fill]').forEach(el=>{const blk=el.closest('.nayah');if(!blk)return;const[s,a,b]=blk.dataset.nk.split(':').map(Number),h=tfxAyHTML(s,a,b,blk.dataset.l);const d=document.createElement('div');d.innerHTML=h;blk.replaceWith(d.firstChild)})}
{const _m=mdLite;mdLite=function(src,...a){const L_=String(src||'').split('\n');if(!L_.some(l=>TFX_AYRE.test(l)))return _m(src,...a);const B=[];let need=false;
  L_.forEach((l,i)=>{const m=l.match(TFX_AYRE);if(m){B.push(tfxAyHTML(+m[1],+m[2],m[3]?+m[3]:0,i));L_[i]='⟦NAY'+(B.length-1)+'⟧';if(!QB.hafs)need=true}});
  if(need)qLoadPack('hafs').then(()=>setTimeout(tfxAyFill,0)).catch(()=>{});
  return _m(L_.join('\n'),...a).replace(/<div[^>]*>⟦NAY(\d+)⟧<\/div>/g,(q,n)=>B[+n])}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.nayr[data-nay]');if(!b)return;e.preventDefault();e.stopPropagation();const[s,a]=b.dataset.nay.split(':').map(Number);
  try{if($('#noteModal.on'))closeNote(true)}catch(x){}qGoAyah(s,a)},true);
function tfxToNote(s,a){const L=NOTES().filter(n=>!n.lock&&!n.del&&!n.arc).sort((x,y)=>(y.updated||0)-(x.updated||0)).slice(0,8);
  openInfo(uicSvg('note','')+' '+esc(t('tfx.nT',qSurahName(s)+' '+a)),`<div class="qb2ll"><button type="button" class="suitem" data-n="+"><b>${esc(t('tfx.nNew'))}</b></button>${L.map(n=>`<button type="button" class="suitem" data-n="${n.id}"><b dir="auto">${esc(n.title||t('notes.untitled'))}</b><small>${esc(gShort(new Date(n.updated||n.created||Date.now())))}</small></button>`).join('')}</div>`);
  $$('#infoBox [data-n]').forEach(b=>b.onclick=()=>{tfxClose();const line=`{{ayah:${s}:${a}}}`;
    if(b.dataset.n==='+'){openNote(null,todayKey());NE.title=t('q.tdbTitle',qSurahName(s),a);NE.body=line+'\n\n';NE.ay=NE.ay||undefined;renderNoteEd();return}
    const n=NOTES().find(x=>x.id===b.dataset.n);if(!n)return;n.body=String(n.body||'').replace(/\s*$/,'')+'\n\n'+line+'\n';n.updated=Date.now();save();toast(t('tfx.nDone',n.title||t('notes.untitled')));openNote(n.id)})}
/* board: an ayah without a tafsir excerpt opens the mushaf */
{const _w=wbEdit;wbEdit=function(id,...r){try{const e=wbFind(id);if(e&&e.type==='ayah'&&!e.tfs){qGoAyah(e.s,e.a);return}}catch(x){}return _w(id,...r)}}

/* ---- 35 library lessons linked to surahs ---- */
function c35Lessons(s){const M=LIBS().meta||{},out=[];Object.keys(M).forEach(id=>{const m=M[id];if(m&&Array.isArray(m.sur)&&m.sur.includes(s))out.push({id,n:m.n||m.surN||id})});return out}
function c35Bar(){let b=$('#c35Bar');const ms=$('#mushaf');if(!ms||curView()!=='quran'){if(b)b.remove();return}const p=(qVisPages()[0])||1,s=qSurahIdx(p)+1,L=c35Lessons(s);
  if(!L.length){if(b)b.remove();return}
  if(!b){ms.insertAdjacentHTML('beforebegin','<div class="c35bar" id="c35Bar"></div>');b=$('#c35Bar')}
  b.innerHTML=`${uicSvg('film','')}<span>${esc(t('c35.bar',qSurahName(s)))}</span>${L.slice(0,3).map(x=>`<button type="button" class="chip sm" data-c35="${esc(x.id)}" dir="auto">${esc(x.n)}</button>`).join('')}${L.length>3?`<small>+${L.length-3}</small>`:''}`;
  b.querySelectorAll('[data-c35]').forEach(x=>x.onclick=()=>{showView('lib');setTimeout(()=>{try{libPlay(x.dataset.c35)}catch(e){toast(t('lb.gone'))}},120)})}
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{c35Bar()}catch(e){}});
function c35Link(){const it=LIB.cur;if(!it)return;const M=LIBS().meta,m=M[it.id]||(M[it.id]={}),cur=Array.isArray(m.sur)?m.sur:[];
  openInfo(uicSvg('book','')+' '+esc(t('c35.t')),`<p class="muted">${esc(t('c35.sub'))}</p><div class="qb2tc" id="c35Cur">${cur.map(s=>`<button type="button" class="chip sm on" data-rm="${s}">${esc(qSurahName(s))} ✕</button>`).join('')||`<span class="muted">${esc(t('c35.none'))}</span>`}</div>
    <div class="qb2lf"><select id="c35S" aria-label="${esc(t('qb2.sur'))}">${QS.map((x,i)=>`<option value="${i+1}">${i+1}. ${esc(LANG==='ar'?x[0]:x[1])}</option>`).join('')}</select><button type="button" class="btn pri sm" id="c35Add">${esc(t('c35.add'))}</button></div>`);
  $('#c35Add').onclick=()=>{const s=+$('#c35S').value;m.sur=[...new Set([...(m.sur||[]),s])].sort((a,b)=>a-b);m.surN=m.n||libTitle(it.n);save();c35Link()};
  $$('#c35Cur [data-rm]').forEach(b=>b.onclick=()=>{m.sur=(m.sur||[]).filter(x=>x!==+b.dataset.rm);if(!m.sur.length)delete m.sur;save();c35Link()})}
hookFn('lxbMenu',()=>lxbMenu,f=>{lxbMenu=f},'post',function(){try{const p=$('#ppPop.lxbpop');if(!p||p.querySelector('[data-c35l]'))return;const it=LIB.cur,m=it&&lshMeta(it.id),n=m&&Array.isArray(m.sur)?m.sur.length:0;
  p.insertAdjacentHTML('beforeend',`<button data-c35l="1">${uicSvg('book','')} ${esc(n?t('c35.btnN',n):t('c35.btn'))}</button>`);p.querySelector('[data-c35l]').onclick=()=>{closePP();c35Link()}}catch(e){}});

/* ---- the ayah menu gets «في ملاحظة»; the tools tab gets the tafsir khatma ---- */
{const _m=qAyahMenu;qAyahMenu=function(s,a,x,y,w){const r=_m(s,a,x,y,w);try{const g=$('#ppPop.aymenu .qb2org');if(g&&!$('#ppPop [data-x="tfxn"]')){const gr=g.nextElementSibling;
  const b=document.createElement('button');b.dataset.x='tfxn';b.innerHTML=uicSvg('note','')+' '+esc(t('tfx.nB'));b.onclick=()=>{closePP();tfxToNote(s,a)};gr.append(b)}}catch(e){}return r}}
hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{const tb=$('#qbTools .qbshb');if(!tb||$('#tfkTool'))return;
  tb.insertAdjacentHTML('beforeend',`<button class="btn sm ghost qbtool" id="tfkTool" data-qbl="1">${uicSvg('flag','')}<small>${esc(t('tfk.tool'))}</small></button>`);$('#tfkTool').onclick=()=>setTimeout(()=>tfkOpen(),20);
  const pin=$('#qaPinBtn');if(pin)tb.append(pin)}catch(e){}});
{const _cc=cmdCommands;cmdCommands=function(...a){const L_=_cc(...a);try{L_.push({icon:'🏁',label:t('tfk.tool'),run:()=>{showView('quran');tfkOpen()},kw:'tafsir khatma ختمة تفسير'})}catch(e){}return L_}}
