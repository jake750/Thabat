/* ============ 3.202.0 Quran settings list C (dev/lists/2026-11-30-quran-settings-list.md 30–41): the mushaf bar and its tools ============ */
/* Values in S.quran.bar (kept on the device with «this device only», QBV_DEVQ): pos 'bot' (phone, upright) | side 'l'|'r' (phone on its side)
   | auto (hide while reading) | size 's'|'l' | lbl (names under the icons) | most (a «most used» row) | tabs ['r','h','t'] order | hide [tool ids]
   | profOn + prof 'r'|'h'|'s' + pins {r,h,s} (the pins of each profile; S.quran.pins stays the pins of the current one, as 3.191 reads it)
   | keys {label key: letter} for the mushaf keys on the PC. Counts of tool use per device in localStorage thabat.qcb.use.
   30 position, 31 auto-hide (html.qread on each page turn + a handle at the top), 32 size, 33 up to 6 pins on the PC and tablets, 34 tab order
   and hidden tools, 35 most used row, 36 profiles, 37 keys, 38 names under icons, 39 long press (right click on the PC) explains a button
   with pin / unpin, 40 «go to» opens on the way you used last, 41 tools that switch on and off say so in their row. */
const QCB={lp:null,lpFired:false,goLast:''};
try{QBV_DEVQ.push('bar')}catch(e){}
function qcbV(){const Q=S.quran;if(!Q.bar||typeof Q.bar!=='object')Q.bar={};return Q.bar}
function qcbClean(){const Q=S.quran;if(Q.bar&&!Object.keys(Q.bar).length)delete Q.bar}
function qcbLs(){try{return JSON.parse(localStorage.getItem('thabat.qcb')||'{}')||{}}catch(e){return{}}}
function qcbLsSet(o){try{localStorage.setItem('thabat.qcb',JSON.stringify(Object.assign(qcbLs(),o)))}catch(e){}}
function qcbPinMax(){return(innerWidth/(uiZoom()||1))>=760?6:4}
const QCB_PROF=[['r','book','qcb.pR'],['h','brain','qcb.pH'],['s','books','qcb.pS']];
const QCB_TOG={qHideBtn:()=>!!S.quran.hide,qrpBtn:()=>{try{return qrpOn()}catch(e){return false}},qHlBtn:()=>{const b=$('#qHlBtn');return!!b&&b.classList.contains('on')},hzdLockB:()=>{try{return!!HZD.lock}catch(e){return false}},hzdBtn:()=>{try{return!!(HZD.gs||HZD.fl||HZD.fd)}catch(e){return false}}};
/* one line on what each button does (39); a tool without one shows its tab */
const QCB_DESC=['qbGoTo','qbmBtn','qhBtn','qlnkBtn','tdbBtn','tsmBtn','qGoMine','qTfsBtn','qHideBtn','qrpBtn','hzdBtn','hzdLockB','qSearchBtn','qHlBtn','qDark','hplTool','qhsTool','qc2Nb','qb2TagT','qb2LnkT','qb2SecT','tfkTool','qaPinBtn','qFsBtn','qsaGear','qbMore','qbPos','qHideAll','qpsTool'];

/* ---- 30 position, 32 size, 38 names: classes on the page ---- */
function qcbApply(){const V=qcbV(),h=document.documentElement,rtl=document.documentElement.dir==='rtl';
  h.classList.toggle('qcb-bot',V.pos==='bot');
  /* on its side the bar sits at the end column (left in Arabic, right in English); «the other side» swaps the columns */
  const def=rtl?'l':'r';h.classList.toggle('qcb-swap',!!V.side&&V.side!==def);
  h.classList.toggle('qcb-s',V.size==='s');h.classList.toggle('qcb-l',V.size==='l');h.classList.toggle('qcb-lbl',!!V.lbl);
  qcbLabels();qcbProfChip();qcbHandle();qcbMeasure()}
/* 30 under the page: the page gives up the bar's height, so the bar stays above the tab bar */
let qcbRO=null;
function qcbMeasure(){const b=$('#v-quran .qbar');if(!b)return;const set=()=>{const h=Math.round(b.getBoundingClientRect().height/(typeof uiZoom==='function'?uiZoom()||1:1));if(h)document.documentElement.style.setProperty('--qcbh',h+'px')};
  if(qcbV().pos!=='bot'){if(qcbRO){qcbRO.disconnect();qcbRO=null}return}
  if(!qcbRO&&window.ResizeObserver){qcbRO=new ResizeObserver(set);qcbRO.observe(b)}set()}
function qcbLabels(){const set=(id,k)=>{const b=$('#'+id);if(b)b.dataset.qcbl=t(k)};set('qFsBtn','q.fs');set('qsaGear','qcb.lGear');set('qbMore','qcb.lMore');
  $$('#qaPins .qapin').forEach(b=>{const src=$('#'+b.dataset.pin);if(src)b.dataset.qcbl=qaPinLabel(src).slice(0,14)})}

/* ---- 31 the bar steps aside on each page turn; a handle at the top brings it back ---- */
let qcbPg=0;
{hookFn('qBarUpdate',()=>qBarUpdate,f=>{qBarUpdate=f},'post',function(){try{const Q=S.quran,p=Q.pv||Q.view||1;if(p!==qcbPg){const was=qcbPg;qcbPg=p;
  if(was&&qcbV().auto&&curView()==='quran'&&!document.documentElement.classList.contains('qfs')&&!document.querySelector('.qbsh:not([hidden])'))document.documentElement.classList.add('qread')}qcbHandle()}catch(e){}})}
function qcbHandle(){const on=!!qcbV().auto&&curView()==='quran'&&document.documentElement.classList.contains('qread')&&!document.documentElement.classList.contains('qfs');let el=$('#qcbHnd');
  if(!on){if(el)el.remove();return}
  if(!el){el=document.createElement('button');el.type='button';el.id='qcbHnd';el.className='qcbhnd';el.setAttribute('aria-label',t('qcb.show'));el.title=t('qcb.show');el.innerHTML='<i></i>';
    el.onclick=()=>{document.documentElement.classList.remove('qread');qcbHandle()};document.body.append(el)}
  try{const bar=$('.qbar'),zu=uiZoom()||1,r=bar&&bar.getBoundingClientRect();el.style.top=Math.max(4,Math.round((r?r.top/zu:50)+2))+'px'}catch(e){}}
new MutationObserver(()=>{try{qcbHandle()}catch(e){}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
{hookFn('showView',()=>showView,f=>{showView=f},'post',function(){try{qcbHandle()}catch(e){}})}

/* ---- 36 profiles: a chip in the bar cycles them ---- */
function qcbProfSet(k){const V=qcbV(),Q=S.quran,cur=V.prof||'r';if(k===cur)return;V.pins=V.pins||{};V.pins[cur]=(Q.pins||[]).slice();
  V.prof=k;Q.pins=(V.pins[k]||[]).slice();save();try{qaPinsPaint()}catch(e){}qcbApply();toast(t('qcb.profNow',t(QCB_PROF.find(x=>x[0]===k)[2])))}
function qcbProfChip(){const V=qcbV(),more=$('#qbMore');let b=$('#qcbProf');
  if(!V.profOn||!more){if(b)b.remove();return}
  const p=QCB_PROF.find(x=>x[0]===(V.prof||'r'))||QCB_PROF[0],lb=t(p[2]);
  if(!b){more.insertAdjacentHTML('beforebegin',`<button type="button" class="btn sm qbmore qcbprof" id="qcbProf"></button>`);b=$('#qcbProf');
    b.onclick=()=>{if(QCB.lpFired)return;const i=QCB_PROF.findIndex(x=>x[0]===(qcbV().prof||'r'));qcbProfSet(QCB_PROF[(i+1)%QCB_PROF.length][0])}}
  const pins=$('#qaPins');if(pins&&b.nextElementSibling!==pins&&pins.parentElement===b.parentElement)pins.before(b);
  b.innerHTML=uicSvg(p[1],'');b.title=t('qcb.profT',lb);b.setAttribute('aria-label',t('qcb.profT',lb));b.dataset.qcbl=lb}

/* ---- 34 tab order and hidden tools, 35 most used, 41 on/off state ---- */
function qcbTabs(){const bar=$('#qtbBar');if(!bar)return;const ord=qcbV().tabs;if(Array.isArray(ord)&&ord.length===3)ord.forEach(k=>{const b=bar.querySelector(`[data-qtb="${k}"]`);if(b)bar.append(b)})}
function qcbHideTools(){const H=new Set(qcbV().hide||[]),g=$('#qbTools .qbshb');if(!g)return;[...g.children].forEach(b=>{if(b.id)b.classList.toggle('qcbgone',H.has(b.id))})}
function qcbStates(){for(const id in QCB_TOG){const b=document.getElementById(id);if(!b||!b.closest('#qbTools'))continue;let on=false;try{on=QCB_TOG[id]()}catch(e){}
  let s=b.querySelector('.qcbst');if(!s){s=document.createElement('em');s.className='qcbst';b.append(s)}s.textContent=t(on?'qcb.on':'qcb.off');s.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}}
function qcbUse(){try{return JSON.parse(localStorage.getItem('thabat.qcb.use')||'{}')||{}}catch(e){return{}}}
document.addEventListener('click',e=>{if(QCB.lpFired)return;const b=e.target.closest&&e.target.closest('#qbTools .qbshb>button[id],#qaPins .qapin');if(!b)return;const id=b.dataset.pin||b.id;if(!id||id==='qaPinBtn')return;
  const U=qcbUse();U[id]=(U[id]||0)+1;try{localStorage.setItem('thabat.qcb.use',JSON.stringify(U))}catch(er){}
  setTimeout(()=>{try{qcbStates()}catch(er){}},60)},true);
function qcbMost(){const box=$('#qbTools .qbshbox'),bar=box&&box.querySelector('#qtbBar');let row=$('#qcbMost');
  if(!qcbV().most||!bar){if(row)row.remove();return}
  const U=qcbUse(),H=new Set(qcbV().hide||[]),ids=Object.keys(U).filter(id=>U[id]>=2&&!H.has(id)&&(()=>{const b=document.getElementById(id);return b&&!b.hidden&&b.closest('#qbTools')})()).sort((a,b)=>U[b]-U[a]).slice(0,4);
  if(!row){row=document.createElement('div');row.id='qcbMost';row.className='qcbmost';bar.before(row)}
  if(!ids.length){row.innerHTML=`<small>${uicSvg('star','')} ${esc(t('qcb.mostE'))}</small>`;return}
  row.innerHTML=`<small>${uicSvg('star','')} ${esc(t('qcb.most'))}</small><div>${ids.map(id=>{const b=document.getElementById(id),sv=b.querySelector('svg.uic');return`<button type="button" class="btn sm ghost qbtool qcbmb" data-qcbm="${id}">${sv?sv.outerHTML:''}<small>${esc(qaPinLabel(b))}</small></button>`}).join('')}</div>`;
  row.querySelectorAll('[data-qcbm]').forEach(x=>x.onclick=()=>{const b=document.getElementById(x.dataset.qcbm);if(b)setTimeout(()=>b.click(),10)})}
{hookFn('qbOpen',()=>qbOpen,f=>{qbOpen=f},'post',function(id){try{if(id==='qbTools'){qcbTabs();qcbHideTools();qcbStates();qcbMost()}if(id==='qbNav')qcbGoFocus()}catch(e){console.error(e)}})}
{hookFn('qtbApply',()=>qtbApply,f=>{qtbApply=f},'post',function(){try{qcbTabs();qcbHideTools()}catch(e){}})}

/* ---- 40 «go to» remembers the way you used ---- */
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('#qbNav select,#qbNav input');if(!el||!el.id)return;qcbLsSet({go:el.id})},true);
function qcbGoFocus(){const id=qcbLs().go,nb=$('#qbNav .qbshb');if(!id||!nb)return;const el=document.getElementById(id);if(!el||!nb.contains(el))return;
  const u=el.closest('label')&&nb.contains(el.closest('label'))?el.closest('label'):el;nb.querySelectorAll('.qcbgo').forEach(x=>x.classList.remove('qcbgo'));
  if(u.parentElement===nb&&nb.firstElementChild!==u)nb.prepend(u);u.classList.add('qcbgo');
  setTimeout(()=>{try{el.focus({preventScroll:true})}catch(er){}},60)}

/* ---- 37 your own letters for the mushaf keys (PC) ---- */
const QCB_KEY0={},QCB_BTN0={};try{FDV_KEYS.forEach(k=>{QCB_KEY0[k[2]]=k[1]});Object.assign(QCB_BTN0,FDV_BTN)}catch(e){}
function qcbKeysApply(){try{const M=qcbV().keys||{},map={};
  FDV_KEYS.forEach(k=>{const L=String(M[k[2]]||QCB_KEY0[k[2]]||k[1]).toUpperCase();map[QCB_KEY0[k[2]]||k[1]]=L;k[1]=L;k[0]='Key'+L});
  for(const id in QCB_BTN0){const L=map[QCB_BTN0[id]]||QCB_BTN0[id];if(FDV_BTN[id]!==L){FDV_BTN[id]=L;const b=document.getElementById(id);if(b)delete b.dataset.fdvk}}
  fdvHints()}catch(e){console.error(e)}}
function qcbKeyTaken(L,self){try{if(FDV_KEYS.some(k=>k[2]!==self&&k[1]===L))return true;return!fdvKeyFree(L)}catch(e){return false}}

/* ---- 33, 34, 36, 37 one window: «customise the bar» (replaces the 3.191 pin window) ---- */
function qcbTools(){const g=$('#qbTools .qbshb');if(!g)return[];return[...g.querySelectorAll(':scope>button[id]')].filter(b=>b.id!=='qaPinBtn'&&!(b.hidden&&!b.classList.contains('qcbgone')))}
qaPinsOpen=function(){qcbOpen()};
function qcbOpen(focus){const V=qcbV(),Q=S.quran,max=qcbPinMax();if(!$('#qbTools .qbshb'))try{qbLayout()}catch(e){}
  const L=qcbTools(),H=new Set(V.hide||[]);let pins=(Q.pins||[]).filter(id=>L.some(b=>b.id===id));
  const prof=V.profOn?`<div class="qcbsec"><h5>${esc(t('qcb.profH'))}</h5><div class="qcbseg" role="tablist">${QCB_PROF.map(([k,ic,lb])=>`<button type="button" role="tab" data-qcbp="${k}" class="${(V.prof||'r')===k?'on':''}" aria-selected="${(V.prof||'r')===k}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span></button>`).join('')}</div></div>`:'';
  const tabs=(Array.isArray(V.tabs)&&V.tabs.length===3?V.tabs:['r','h','t']);
  const keys=ANDROID?'':`<div class="qcbsec" data-qcbs="keys"><h5>${uicSvg('keyboard','')} ${esc(t('qcb.keysH'))}</h5><p class="muted">${esc(t('qcb.keysSub'))}</p><div class="qcbkeys">${FDV_KEYS.map(k=>`<label class="qcbkey"><span>${esc(t(k[2]))}</span><input class="in" maxlength="1" data-qcbk="${esc(k[2])}" value="${esc(k[1])}" aria-label="${esc(t(k[2]))}" autocomplete="off" spellcheck="false"></label>`).join('')}</div><button type="button" class="btn sm ghost" id="qcbKeyRs">${uicSvg('undo','')} ${esc(t('qcb.keysRs'))}</button></div>`;
  openInfo(`${uicSvg('pinBar','')} ${esc(t('qcb.t'))}`,`<div class="qcbwin">${prof}
    <div class="qcbsec"><h5>${esc(t('qa.pinT'))} <b id="qaPinN"></b></h5><p class="muted">${esc(t('qcb.pinSub',max))}</p><div class="qapl" id="qaPinL"></div></div>
    <div class="qcbsec"><h5>${esc(t('qcb.tabsH'))}</h5><div class="qcbtabs" id="qcbTabs">${tabs.map((k,i)=>`<div class="qcbtab" data-k="${k}"><span>${esc(t('qtb.'+k))}</span><button type="button" class="btn sm ghost" data-up="${k}" ${i?'':'disabled'} aria-label="${esc(t('qcb.up'))}">${uicSvg('arrowU','')}</button></div>`).join('')}</div></div>
    <div class="qcbsec"><h5>${esc(t('qcb.hideH'))}</h5><p class="muted">${esc(t('qcb.hideSub'))}</p><div class="qcbhide" id="qcbHide">${L.map(b=>{const off=H.has(b.id),sv=b.querySelector('svg.uic');return`<button type="button" class="qaopt${off?'':' on'}" data-qcbh="${b.id}" aria-pressed="${!off}">${sv?sv.outerHTML:''}<span>${esc(qaPinLabel(b))}</span><i></i></button>`}).join('')}</div></div>
    ${keys}</div>`);
  const draw=()=>{const box=$('#qaPinL');if(!box)return;const ord=[...pins,...L.map(b=>b.id).filter(id=>!pins.includes(id)&&!H.has(id))];
    box.innerHTML=ord.map(id=>{const b=document.getElementById(id),on=pins.includes(id),sv=b.querySelector('svg.uic');return`<div class="qapr${on?' on':''}" data-id="${id}" draggable="${on}">${on?`<span class="qadrag" aria-hidden="true">⋮⋮</span>`:''}<span class="qapic">${sv?sv.outerHTML:''}</span><span class="qapn">${esc(qaPinLabel(b))}</span><button type="button" class="btn sm ${on?'':'ghost'}" data-tg="${id}">${esc(t(on?'qa.pinOff':'qa.pinOn'))}</button></div>`}).join('');
    $('#qaPinN').textContent=t('qa.pinN',pins.length,max)};
  const store=()=>{Q.pins=pins.slice();if(V.profOn){V.pins=V.pins||{};V.pins[V.prof||'r']=pins.slice()}save();try{qaPinsPaint()}catch(e){}qcbApply()};
  draw();const box=$('#qaPinL');let dragId=null;
  box.onclick=e=>{const d=e.target.closest('.qadrag');if(d){const id=d.closest('.qapr').dataset.id,i=pins.indexOf(id);if(i>0){pins.splice(i,1);pins.splice(i-1,0,id);store();draw()}return}
    const b=e.target.closest('[data-tg]');if(!b)return;const id=b.dataset.tg;if(pins.includes(id))pins=pins.filter(x=>x!==id);else{if(pins.length>=max){toast(t('qa.pinMax',max));return}pins.push(id)}store();draw()};
  box.addEventListener('dragstart',e=>{const r=e.target.closest('.qapr.on');if(!r)return;dragId=r.dataset.id;e.dataTransfer.effectAllowed='move'});
  box.addEventListener('dragover',e=>{if(dragId)e.preventDefault()});
  box.addEventListener('drop',e=>{const r=e.target.closest('.qapr.on');if(!dragId||!r||r.dataset.id===dragId)return;e.preventDefault();const to=pins.indexOf(r.dataset.id);pins=pins.filter(x=>x!==dragId);pins.splice(to,0,dragId);dragId=null;store();draw()});
  $$('#infoBox [data-qcbp]').forEach(b=>b.onclick=()=>{qcbProfSet(b.dataset.qcbp);qcbOpen()});
  $$('#infoBox [data-up]').forEach(b=>b.onclick=()=>{const T=tabs.slice(),i=T.indexOf(b.dataset.up);if(i>0){T.splice(i,1);T.splice(i-1,0,b.dataset.up)}if(T.join()==='r,h,t')delete V.tabs;else V.tabs=T;save();try{qtbApply()}catch(e){}qcbOpen()});
  $$('#infoBox [data-qcbh]').forEach(b=>b.onclick=()=>{const id=b.dataset.qcbh,S_=new Set(V.hide||[]);if(S_.has(id))S_.delete(id);else{S_.add(id);pins=pins.filter(x=>x!==id);store()}
    if(S_.size)V.hide=[...S_];else delete V.hide;qcbClean();save();qcbHideTools();qcbOpen()});
  $$('#infoBox [data-qcbk]').forEach(inp=>{inp.onfocus=()=>inp.select();inp.oninput=()=>{const L_=(inp.value||'').toUpperCase().replace(/[^A-Z]/g,'');const k=inp.dataset.qcbk;
    if(!L_){inp.value='';return}if(qcbKeyTaken(L_,k)){toast(t('qcb.keyTaken',L_));inp.value=FDV_KEYS.find(x=>x[2]===k)[1];inp.classList.add('qcbbad');setTimeout(()=>inp.classList.remove('qcbbad'),900);return}
    const M=Object.assign({},qcbV().keys||{});if(L_===QCB_KEY0[k])delete M[k];else M[k]=L_;if(Object.keys(M).length)qcbV().keys=M;else delete qcbV().keys;save();qcbKeysApply();inp.value=L_;toast(t('qcb.keySet',L_,t(k)))}});
  const rs=$('#qcbKeyRs');if(rs)rs.onclick=()=>{delete qcbV().keys;qcbClean();save();qcbKeysApply();qcbOpen()};
  if(focus){const s=$(`#infoBox [data-qcbs="${focus}"]`);if(s)setTimeout(()=>s.scrollIntoView({block:'start'}),60)}}

/* ---- 39 long press (right click on the PC): what the button does, with pin / unpin ---- */
function qcbDesc(b){const id=b.dataset.pin||b.id,name=(id==='qbPos')?t('qx.nav'):(document.getElementById(id)?qaPinLabel(document.getElementById(id)):'')||b.getAttribute('aria-label')||b.title||'';
  const k='qcb.d.'+id,d=t(k);return{id,name:name.replace(/\s*\([A-Z]\)$/,''),line:d&&d!==k?d:t('qcb.dTab',t('qtb.'+(typeof qtbOf==='function'?qtbOf(id):'t')))}}
function qcbTip(b){qcbTipX();const{id,name,line}=qcbDesc(b),src=document.getElementById(id),pinable=!!src&&!!src.closest('#qbTools')&&id!=='qaPinBtn';const Q=S.quran,on=(Q.pins||[]).includes(id);
  const el=document.createElement('div');el.id='qcbTip';el.className='qcbtip';el.setAttribute('role','dialog');el.setAttribute('aria-label',name);
  el.innerHTML=`<b>${esc(name)}</b><p>${esc(line)}</p>${FDV_BTN[id]&&!ANDROID?`<small>${esc(t('qcb.keyIs'))} <kbd>${esc(FDV_BTN[id])}</kbd></small>`:''}<div class="row">${pinable?`<button type="button" class="btn sm" data-pinx>${uicSvg('pin','')} ${esc(t(on?'qcb.unpin':'qcb.pin'))}</button>`:''}<button type="button" class="btn sm ghost" data-x>${esc(t('qcb.ok'))}</button></div>`;
  document.body.append(el);
  try{const zu=uiZoom()||1,r=b.getBoundingClientRect(),W=innerWidth/zu,H=innerHeight/zu,w=el.offsetWidth,h=el.offsetHeight;let x=(r.left+r.width/2)/zu-w/2,y=r.bottom/zu+8;if(y+h>H-8)y=r.top/zu-h-8;
    el.style.left=Math.max(8,Math.min(W-w-8,x))+'px';el.style.top=Math.max(8,y)+'px'}catch(e){}
  const pb=el.querySelector('[data-pinx]');if(pb)pb.onclick=()=>{let P=(Q.pins||[]).slice();if(P.includes(id))P=P.filter(x=>x!==id);else{if(P.length>=qcbPinMax()){toast(t('qa.pinMax',qcbPinMax()));return}P.push(id)}
    Q.pins=P;const V=qcbV();if(V.profOn){V.pins=V.pins||{};V.pins[V.prof||'r']=P.slice()}save();try{qaPinsPaint()}catch(e){}qcbApply();qcbTipX();toast(t(P.includes(id)?'qcb.pinned':'qcb.unpinned',name))};
  el.querySelector('[data-x]').onclick=qcbTipX;setTimeout(()=>document.addEventListener('pointerdown',qcbTipOut,true),0)}
function qcbTipOut(e){if(!e.target.closest('#qcbTip'))qcbTipX()}
function qcbTipX(){const el=$('#qcbTip');if(el)el.remove();document.removeEventListener('pointerdown',qcbTipOut,true)}
{const SEL='#qbTop button,#qbTools .qbshb>button[id],#qcbMost [data-qcbm]';
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const b=e.target.closest&&e.target.closest(SEL);if(!b)return;QCB.lpFired=false;clearTimeout(QCB.lp);const x0=e.clientX,y0=e.clientY;
    const mv=ev=>{if(Math.abs(ev.clientX-x0)>8||Math.abs(ev.clientY-y0)>8)cancel()},cancel=()=>{clearTimeout(QCB.lp);document.removeEventListener('pointermove',mv,true)};
    document.addEventListener('pointermove',mv,true);document.addEventListener('pointerup',cancel,{once:true,capture:true});
    QCB.lp=setTimeout(()=>{cancel();QCB.lpFired=true;try{navigator.vibrate&&navigator.vibrate(12)}catch(er){}qcbTip(b.dataset.qcbm?document.getElementById(b.dataset.qcbm)||b:b);setTimeout(()=>{QCB.lpFired=false},700)},520)},true);
  document.addEventListener('click',e=>{if(!QCB.lpFired)return;const b=e.target.closest&&e.target.closest(SEL);if(!b)return;e.preventDefault();e.stopImmediatePropagation();QCB.lpFired=false},true);
  document.addEventListener('contextmenu',e=>{const b=e.target.closest&&e.target.closest(SEL);if(!b)return;e.preventDefault();qcbTip(b.dataset.qcbm?document.getElementById(b.dataset.qcbm)||b:b)},true)}

/* ---- hooks that keep it all in place ---- */
{hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{qcbApply()}catch(e){console.error(e)}})}
{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qcbApply()}catch(e){}})}
{hookFn('qaPinsPaint',()=>qaPinsPaint,f=>{qaPinsPaint=f},'post',function(){try{qcbLabels();qcbProfChip()}catch(e){}})}
try{qcbKeysApply()}catch(e){}

/* ---- the rows in the Quran settings window (mushaf section) ---- */
function qcbRowsHTML(){const V=qcbV(),rtl=document.documentElement.dir==='rtl';
  const opt=(arr,cur)=>arr.map(([v,k])=>`<option value="${v}" ${String(cur??'')===String(v)?'selected':''}>${esc(t(k))}</option>`).join('');
  const sel=(k,lb,arr,cur)=>`<label class="qpdrow" data-qcb="${k}"><span>${esc(t(lb))}</span><select class="in" data-qcbs="${k}">${opt(arr,cur)}</select></label>`;
  const chip=(k,ic,lb,on)=>`<button type="button" class="qaopt${on?' on':''}" data-qcb="${k}" aria-pressed="${!!on}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><i></i></button>`;
  return`<div class="qbvblk qcbblk"><h5 class="qbvh">${esc(t('qcb.h'))}</h5>
    ${sel('pos','qcb.pos',[['','qcb.pTop'],['bot','qcb.pBot']],V.pos||'')}
    ${sel('side','qcb.side',rtl?[['','qcb.sLeft'],['r','qcb.sRight']]:[['','qcb.sRight'],['l','qcb.sLeft']],V.side||'')}
    ${sel('size','qcb.size',[['s','qcb.zS'],['','qcb.zM'],['l','qcb.zL']],V.size||'')}
    <div class="qaopts">${chip('auto','eyeOff','qcb.auto',!!V.auto)}${chip('lbl','text','qcb.lbl',!!V.lbl)}${chip('most','star','qcb.mostSw',!!V.most)}${chip('profOn','users','qcb.profSw',!!V.profOn)}</div>
    <div class="row qpdbtns"><button type="button" class="btn sm" data-qcbo="win">${uicSvg('pinBar','')} ${esc(t('qcb.t'))}</button>${ANDROID?'':`<button type="button" class="btn sm ghost" data-qcbo="keys">${uicSvg('keyboard','')} ${esc(t('qcb.keysH'))}</button>`}</div></div>`}
function qcbSet(k,v){const V=qcbV();if(k==='profOn'){if(v){V.profOn=true;V.prof=V.prof||'r';V.pins=V.pins||{};V.pins[V.prof]=(S.quran.pins||[]).slice()}else{delete V.profOn}}
  else if(v)V[k]=v===true?true:v;else delete V[k];qcbClean();save();qcbApply();if(k==='auto'&&!v)document.documentElement.classList.remove('qread');if(k==='most')qcbMost()}
{const _qa=qsaAfter;qsaAfter=function(){try{const set=$('#infoBox .qpdset');if(set&&!set.dataset.qsa&&!set.querySelector('.qcbblk')){
  const mu=[...set.querySelectorAll(':scope>section')].find(s=>{const h=s.querySelector('h4');return h&&h.textContent.includes(t('qpd.sMushaf'))})||set.querySelector(':scope>section');
  if(mu){const vb=mu.querySelector('.qbvblk');(vb||mu).insertAdjacentHTML(vb?'afterend':'beforeend',qcbRowsHTML());const blk=mu.querySelector('.qcbblk');
    blk.querySelectorAll('[data-qcbs]').forEach(s=>s.onchange=()=>{qcbSet(s.dataset.qcbs,s.value);qpdSetOpen()});
    blk.querySelectorAll('.qaopt[data-qcb]').forEach(b=>b.onclick=()=>{qcbSet(b.dataset.qcb,b.getAttribute('aria-pressed')!=='true');qpdSetOpen()});
    blk.querySelectorAll('[data-qcbo]').forEach(b=>b.onclick=()=>qcbOpen(b.dataset.qcbo==='keys'?'keys':''))}}}catch(e){console.error(e)}
  const r=_qa.apply(this,arguments);
  /* 13: what does not apply on this screen is greyed with the reason */
  try{const set=$('#infoBox .qpdset'),narrow=(innerWidth/(uiZoom()||1))<760;
    if(!narrow){const u=set.querySelector('[data-qcb="pos"]');if(u&&!u.classList.contains('qsaoff'))qsaOff(u,t('qcb.onlyPhone'))}
    if(!(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0)){const u=set.querySelector('[data-qcb="side"]');if(u&&!u.classList.contains('qsaoff'))qsaOff(u,t('qcb.onlySide'))}}catch(e){}
  return r}}
{const _d=qsaDefs;qsaDefs=function(){const L=_d.apply(this,arguments),V=qcbV(),clr=k=>()=>{delete V[k];qcbClean();try{qcbApply()}catch(e){}};
  return L.concat([['[data-qcb="pos"]',()=>!!V.pos,clr('pos')],['[data-qcb="side"]',()=>!!V.side,clr('side')],['[data-qcb="size"]',()=>!!V.size,clr('size')],
    ['[data-qcb="auto"]',()=>!!V.auto,()=>{clr('auto')();document.documentElement.classList.remove('qread')}],['[data-qcb="lbl"]',()=>!!V.lbl,clr('lbl')],['[data-qcb="most"]',()=>!!V.most,clr('most')],['[data-qcb="profOn"]',()=>!!V.profOn,clr('profOn')]])}}
{const _i=qsaIndex;qsaIndex=function(){return _i.apply(this,arguments).concat([['mushaf','qcb.pos','[data-qcbs="pos"]'],['mushaf','qcb.side','[data-qcbs="side"]'],['mushaf','qcb.size','[data-qcbs="size"]'],
  ['mushaf','qcb.auto','[data-qcb="auto"]'],['mushaf','qcb.lbl','[data-qcb="lbl"]'],['mushaf','qcb.mostSw','[data-qcb="most"]'],['mushaf','qcb.profSw','[data-qcb="profOn"]'],['mushaf','qcb.t','[data-qcbo="win"]'],['mushaf','qcb.keysH','[data-qcbo="keys"]']])}}
QSA_NEW.push(['[data-qcb="pos"]','qcbPos','3.202.0'],['[data-qcb="profOn"]','qcbProf','3.202.0'],['[data-qcb="auto"]','qcbAuto','3.202.0']);
