/* ============ 3.191.0 Quran list A (2026-11-30, dev/lists/2026-11-30-quran-list.md 1–14): the mushaf and reading ============ */
/* 1 two facing pages: the PC and tablets (wider than 700 px) already show the right and left page like a printed mushaf, for text and
     scanned riwayat alike; phones turned sideways now get one page with the tools beside it (3) instead of two tiny pages.
   2 S.quran.turn='paper': a page turns like paper (a fold around the spine) instead of sliding; off by default.
   3 phone in landscape (html.qland): one page in the middle, the Quran bar as a column at the side.
   4 S.quran.ayFocus (default on): while an ayah is selected the rest of the page dims.
   5 the surah card (tap a surah header or the surah name above a page): ayat, Makki or Madani, order of revelation, pages.
     Data: Tanzil Quran metadata 1.0 (CC BY 3.0, tanzil.net), the Kufi count (Hafs).
   6 S.quran.frame = '' (plain) | 'orn' (ornate) | 'none' (no ornament) for the text pages.
   7 scanned pages: a double tap zooms a line to the screen width, and while zoomed a vertical swipe moves one line.
   8 S.quran.disp[riwaya] keeps the light (paper/night), the two brightness values and the frame of each riwaya.
   9 changing the riwaya fades the old page out over the new one.
   10 when the app is idle, the next wird pages and today's hifz portion are fetched ahead (text pack, or page images kept on the device).
   12 S.quran.pins: up to four tools chosen by you, as buttons in the Quran bar, in your order.
   13 a search field at the top of the mushaf tools.
   14 duplicates: every tool has its own icon (go to / hifz plan / review schedule / hifz calendar / monthly chart / test / daily
      amount / introduction / appendix), the weekly hifz target is named «هدف الحفظ الأسبوعي» (it was a second «خطة الحفظ»),
      the thumn index «فهرس الأثمان» (it was a second «الفهرس»). */

/* ---- new line icons (14) ---- */
Object.assign(UIC_P,{
  route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16"/>',
  calCheck:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  grid9:'<rect x="4" y="4" width="4.5" height="4.5" rx="1"/><rect x="9.75" y="4" width="4.5" height="4.5" rx="1"/><rect x="15.5" y="4" width="4.5" height="4.5" rx="1"/><rect x="4" y="9.75" width="4.5" height="4.5" rx="1"/><rect x="9.75" y="9.75" width="4.5" height="4.5" rx="1"/><rect x="15.5" y="9.75" width="4.5" height="4.5" rx="1"/><rect x="4" y="15.5" width="4.5" height="4.5" rx="1"/><rect x="9.75" y="15.5" width="4.5" height="4.5" rx="1"/><rect x="15.5" y="15.5" width="4.5" height="4.5" rx="1"/>',
  barsCmp:'<path d="M4 20h16"/><path d="M6 17v-5M9 17V8M14 17v-7M17 17V5"/>',
  gauge:'<path d="M4.5 17a8 8 0 1 1 15 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13" r="1.3"/>',
  docIntro:'<path d="M6 3.5h9l3 3V20.5H6z"/><path d="M15 3.5v3h3"/><path d="M9 11h6M9 14h6M9 17h3"/>',
  turn:'<path d="M5 4.5h7a7 7 0 0 1 7 7v8"/><path d="M5 4.5v15h14"/><path d="M12 4.5c0 4 2 7 7 7"/>',
  frame:'<rect x="4" y="3.5" width="16" height="17" rx="1.5"/><rect x="7" y="6.5" width="10" height="11" rx=".8"/>',
  focus:'<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M8 12h8"/>',
  pinBar:'<rect x="3.5" y="15" width="17" height="5" rx="1.5"/><path d="M12 3v8M8.5 7.5L12 11l3.5-3.5"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.4"/>'});
Object.assign(UIC_E,{'🛤':'route','📇':'calCheck','🔲':'grid9','📉':'barsCmp','🎚':'gauge','📰':'docIntro'});

const QRA={rm:()=>document.documentElement.classList.contains('rmotion')||matchMedia('(prefers-reduced-motion: reduce)').matches};

/* ---- 2 paper turn ---- */
function qaTurnIn(el,dir){if(!el||!el.animate||QRA.rm())return;const fw=dir>0;
  el.animate([{transform:`perspective(1600px) rotateY(${fw?-78:78}deg)`,filter:'brightness(.82)'},{transform:'perspective(1600px) rotateY(0deg)',filter:'brightness(1)'}],
    {duration:440,easing:'cubic-bezier(.22,.9,.28,1)',transformOrigin:fw?'right center':'left center'}).onfinish=()=>{el.style.transformOrigin=''};el.style.transformOrigin=fw?'right center':'left center'}
{const _go=qSlideGo;qSlideGo=function(dir){const Q=S.quran,tr=$('#spread .strack');if(Q.turn!=='paper'||!tr)return _go(dir);const cur=Q.pv||Q.view||1;
  if((dir>0&&cur>=604)||(dir<0&&cur<=1))return _go(dir);clearTimeout(qSlideGo._t);qSlideCommit(dir);qaTurnIn(tr.children[1]&&tr.children[1].querySelector('.qpage'),dir)}}
{const _st=qStep;qStep=function(d){_st(d);if(S.quran.turn!=='paper'||$('#spread .strack'))return;qaTurnIn($('#spread .qpage.'+(d>0?'l':'r')),d)}}

/* ---- 3 phone in landscape ---- */
const QA_LAND=matchMedia('(orientation: landscape) and (max-height: 520px) and (pointer: coarse)');
function qaLand(){const h=document.documentElement,on=QA_LAND.matches;const was=h.classList.contains('qland');h.classList.toggle('qland',on);
  if(on)h.classList.add('qfs-one');else if(was&&!h.classList.contains('qfs'))h.classList.remove('qfs-one');
  if(was!==on&&curView()==='quran')try{renderQuran()}catch(e){}}
try{QA_LAND.addEventListener('change',qaLand)}catch(e){QA_LAND.addListener&&QA_LAND.addListener(qaLand)}
qaLand();
{hookFn('qFs',()=>qFs,f=>{qFs=f},'post',function(){if(QA_LAND.matches)document.documentElement.classList.add('qfs-one')})}

/* ---- 4 focus on the selected ayah ---- */
function qaFocus(on){const sp=$('#spread');if(sp)sp.classList.toggle('ayfocus',!!on&&S.quran.ayFocus!==false)}
{hookFn('qAyBar',()=>qAyBar,f=>{qAyBar=f},'post',function(){qaFocus(true)})}
{hookFn('qtjClear',()=>qtjClear,f=>{qtjClear=f},'post',function(){if(!$('#qtjBar'))qaFocus(false)})}

/* ---- 5 the surah card ---- */
const SURMETA={ay:[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6],
  ord:[5,87,89,92,112,55,39,88,113,51,52,53,96,72,54,70,50,69,44,45,73,103,74,102,42,47,48,49,85,84,57,75,90,58,43,41,56,38,59,60,61,62,63,64,65,66,95,111,106,34,67,76,23,37,97,46,94,105,101,91,109,110,104,108,99,107,77,2,78,79,71,40,3,4,31,98,33,80,81,24,7,82,86,83,27,36,8,68,10,35,26,9,11,12,28,1,25,100,93,14,30,16,13,32,19,29,17,15,18,114,6,22,20,21],
  ty:'kddddkkdkkkkdkkkkkkkkdkdkkkkkkkkdkkkkkkkkkkkkkdddkkdkkdkkddddddddddkkkkkkkkdkkkkkkkkkkkkkkkkkkkkkkkkdkdkkkkdkkdkkdkkkkk'};
function qaSurCard(s){s=Math.max(1,Math.min(114,s|0));const i=s-1,q=QS[i],p1=q[2],p2=s<114?Math.max(p1,QS[s][2]):604,R=S.quran.riwaya;
  const mk=SURMETA.ty[i]==='k';const row=(ic,l,v)=>`<div class="qasr"><span>${uicSvg(ic,'')}${esc(l)}</span><b>${v}</b></div>`;
  openInfo(`${uicSvg('book','')} ${esc(LANG==='ar'?'سورة '+q[0]:q[1])}`,`<div class="qasc">
    ${row('text',t('qa.sAy'),SURMETA.ay[i]+(R!=='hafs'&&R!=='hafsimg'&&R!=='ts_hafs'&&R!=='ts_hafskasr'?` <small>${esc(t('qa.kufi'))}</small>`:''))}
    ${row('mosque',t('qa.sType'),esc(t(mk?'qa.makki':'qa.madani')))}
    ${row('clock',t('qa.sOrd'),t('qa.sOrdV',SURMETA.ord[i]))}
    ${row('file',t('qa.sPages'),p1===p2?String(p1):`${p1}–${p2}`)}
    ${row('compass',t('qa.sNum'),s)}
    <div class="qasb"><button class="btn sm" data-qago="${p1}">${esc(t('qa.sOpen'))}</button></div>
    <p class="muted qacr">${esc(t('qa.sCred'))}</p></div>`);
  const b=$('#infoBox [data-qago]');if(b)b.onclick=()=>{const x=$('#infoX');if(x)x.click();showView('quran');qShow(+b.dataset.qago)}}
{hookFn('qRenderMP',()=>qRenderMP,f=>{qRenderMP=f},'post',function(el){try{el.querySelectorAll('.snb').forEach(h=>{const n=h.textContent.replace(/^سورة\s*/,'').trim(),i=QS.findIndex(x=>x[0]===n);if(i>=0){h.dataset.s=i+1;h.tabIndex=0}})}catch(e){}})}
{const m=$('#mushaf');m.addEventListener('click',e=>{const h=e.target.closest('.snb[data-s]');if(h){e.stopPropagation();qaSurCard(+h.dataset.s);return}
  const q=e.target.closest('.qpage .qh > span:first-child');if(q&&!e.target.closest('button')){const pg=q.closest('.qpage'),b=pg&&pg.querySelector('[data-bm]');if(!b)return;e.stopPropagation();const ss=qPageSurahs(+b.dataset.bm);const n=ss[ss.length-1];const i=QS.findIndex(x=>x[0]===n||x[1]===n);qaSurCard(i>=0?i+1:qSurahIdx(+b.dataset.bm)+1)}},true);
  m.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('.snb[data-s]'))qaSurCard(+e.target.dataset.s)})}

/* ---- 6 the frame of text pages ---- */
function qaFrameApply(){const m=$('#mushaf');if(!m)return;const f=S.quran.frame||'';m.classList.toggle('qfr-orn',f==='orn');m.classList.toggle('qfr-none',f==='none')}
{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qaFrameApply()}catch(e){}})}

/* ---- 7 a line of a scanned page to the screen width ---- */
const QAL={on:false};
function qaIsScan(){const R=RIWAYAT[S.quran.riwaya];return R&&R.kind==='img'}
{const m=$('#mushaf');let y0=0,x0=0,qy=0,t0=0,lastTap=0;
  m.addEventListener('touchstart',e=>{if(!qaIsScan()||e.touches.length!==1||e.target.closest('button'))return;const n=Date.now();
    if(n-lastTap<300&&QZ.s<=1.01){const el=qzEl();if(!el)return;const r=el.getBoundingClientRect(),zu=uiZoom()||1;
      /* fit one line: about a 15th of the page height, scaled so the page width fills the screen with a little margin */
      const sc=Math.min(3.2,Math.max(1.6,(innerWidth/zu)/(r.width/zu)*1.6)),cy=(e.touches[0].clientY-r.top)/zu,line=Math.floor(cy/((r.height/zu)/15));
      QZ.s=sc;QZ.x=-(r.width/zu)*(sc-1)/2;QZ.y=-(line*((r.height/zu)/15))*sc+((r.height/zu)/2)-((r.height/zu)/15)*sc/2;QAL.on=true;QAL.line=line;QAL.h=(r.height/zu)/15;qzApply();
      lastTap=0;e.stopImmediatePropagation();e.preventDefault();return}
    lastTap=n;if(QAL.on&&QZ.s>1.01){y0=e.touches[0].clientY;x0=e.touches[0].clientX;qy=QZ.y;t0=n}},{passive:false,capture:true});
  m.addEventListener('touchend',e=>{if(!QAL.on||QZ.s<=1.01){QAL.on=false;return}const c=e.changedTouches[0],dy=c.clientY-y0,dx=c.clientX-x0;if(Date.now()-t0>600||Math.abs(dy)<28||Math.abs(dx)>Math.abs(dy))return;
    QAL.line=Math.max(0,Math.min(14,QAL.line+(dy<0?1:-1)));const el=qzEl();if(!el)return;const H=QAL.h;QZ.y=-(QAL.line*H)*QZ.s+(H*15/2)-H*QZ.s/2;
    el.style.transition='transform .28s cubic-bezier(.2,.8,.2,1)';qzApply();setTimeout(()=>{el.style.transition=''},300)},{passive:true,capture:true});
  m.addEventListener('dblclick',e=>{if(!qaIsScan()||e.target.closest('button'))return;const el=qzEl();if(!el)return;if(QZ.s>1.01){qzReset();QAL.on=false;return}
    const r=el.getBoundingClientRect(),zu=uiZoom()||1,H=(r.height/zu)/15,line=Math.floor(((e.clientY-r.top)/zu)/H);QZ.s=2;QZ.x=-(r.width/zu)/2;QZ.y=-(line*H)*2+(H*15/2)-H;QAL.on=true;QAL.line=line;QAL.h=H;qzApply()})}
{hookFn('qzReset',()=>qzReset,f=>{qzReset=f},'post',function(){QAL.on=false})}

/* ---- 8 the display of each riwaya, 9 a fade when the riwaya changes ---- */
const QA_DISP=['dark','dBr','nBr','frame'];
{hookFn('qSetRiwaya',()=>qSetRiwaya,f=>{qSetRiwaya=f},'pre',function(r){const Q=S.quran;if(!RIWAYAT[r]||r===Q.riwaya)return;
  Q.disp=Q.disp||{};const cur={};QA_DISP.forEach(k=>{if(Q[k]!=null)cur[k]=Q[k]});Q.disp[Q.riwaya]=cur;
  const nx=Q.disp[r];if(nx)QA_DISP.forEach(k=>{if(nx[k]!=null)Q[k]=nx[k];else delete Q[k]});
  try{const sp=$('#spread'),m=$('#mushaf');if(sp&&m&&!QRA.rm()&&curView()==='quran'){const old=$('#qaFade');if(old)old.remove();const c=sp.cloneNode(true);c.id='qaFade';c.className=sp.className+' qafade';c.setAttribute('aria-hidden','true');
    const rs=sp.getBoundingClientRect(),rm=m.getBoundingClientRect(),zu=uiZoom()||1;Object.assign(c.style,{position:'absolute',left:(rs.left-rm.left)/zu+'px',top:(rs.top-rm.top)/zu+'px',width:rs.width/zu+'px',height:rs.height/zu+'px',pointerEvents:'none',zIndex:3});m.append(c)}}catch(e){}})}
{hookFn('qSetRiwaya',()=>qSetRiwaya,f=>{qSetRiwaya=f},'post',function(){const c=$('#qaFade');if(!c)return;setTimeout(()=>c.isConnected&&c.remove(),700);setTimeout(()=>{try{const a=c.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-out',fill:'forwards'});a.onfinish=()=>c.remove()}catch(e){c.remove()}},16)})}

/* ---- 10 fetch ahead when idle ---- */
function qaPrefetch(){const Q=S.quran,R=RIWAYAT[Q.riwaya];if(!R||navigator.connection&&navigator.connection.saveData)return;
  if(R.kind==='text'){if(!QB[Q.riwaya])qLoadPack(Q.riwaya).catch(()=>{});return}
  const ps=new Set();let p=Q.page||0;for(let i=0;i<3;i++){p=qNextPage(p);if(p>=1&&p<=604)ps.add(p)}
  try{if(Q.hplan)hplToday().forEach(x=>ps.add(x.p))}catch(e){}
  [...ps].slice(0,6).forEach((pg,i)=>setTimeout(()=>{try{const im=new Image();qLoadImg(im,pg,Q.riwaya)}catch(e){}},i*700))}
setTimeout(()=>{(window.requestIdleCallback||setTimeout)(()=>{try{qaPrefetch()}catch(e){}},{timeout:8000})},6000);

/* ---- 12 your own buttons in the Quran bar ---- */
const QA_PINS_MAX=4;
function qaPinables(){const g=$('#qbTools .qbshb');if(!g)return[];return[...g.querySelectorAll(':scope>button[id]')].filter(b=>!b.hidden&&b.id!=='qaPinBtn')}
function qaPinLabel(b){const s=b.querySelector('small');return(s?s.textContent:b.textContent).replace(/\p{Extended_Pictographic}/gu,'').trim()}
function qaPinsPaint(){const bar=$('#qbMore')&&$('#qbMore').parentElement;if(!bar)return;let w=$('#qaPins');const ids=(S.quran.pins||[]).filter(id=>$('#'+id));
  if(!ids.length){if(w)w.remove();return}
  if(!w){w=document.createElement('span');w.id='qaPins';w.className='qapins';$('#qbMore').before(w)}
  w.innerHTML=ids.map(id=>{const b=$('#'+id),sv=b.querySelector('svg.uic');return`<button type="button" class="btn sm ghost qapin" data-pin="${id}" title="${esc(qaPinLabel(b))}" aria-label="${esc(qaPinLabel(b))}">${sv?sv.outerHTML:esc(qaPinLabel(b).slice(0,2))}</button>`}).join('');
  w.onclick=e=>{const k=e.target.closest('[data-pin]');if(!k)return;const b=$('#'+k.dataset.pin);if(b)b.click()}}
function qaPinsOpen(){const L=qaPinables();if(!L.length)return;let pins=(S.quran.pins||[]).filter(id=>L.some(b=>b.id===id));
  const draw=()=>{const box=$('#qaPinL');if(!box)return;const ord=[...pins,...L.map(b=>b.id).filter(id=>!pins.includes(id))];
    box.innerHTML=ord.map(id=>{const b=$('#'+id),on=pins.includes(id),sv=b.querySelector('svg.uic');return`<div class="qapr${on?' on':''}" data-id="${id}" draggable="${on}">${on?`<span class="qadrag" aria-hidden="true">⋮⋮</span>`:''}<span class="qapic">${sv?sv.outerHTML:''}</span><span class="qapn">${esc(qaPinLabel(b))}</span><button type="button" class="btn sm ${on?'':'ghost'}" data-tg="${id}" aria-pressed="${on}">${esc(t(on?'qa.pinOff':'qa.pinOn'))}</button></div>`}).join('');
    $('#qaPinN').textContent=t('qa.pinN',pins.length,QA_PINS_MAX)};
  openInfo(`${uicSvg('pinBar','')} ${esc(t('qa.pinT'))}`,`<p class="muted" style="margin:0 0 8px">${esc(t('qa.pinSub'))} <b id="qaPinN"></b></p><div class="qapl" id="qaPinL"></div>`);draw();
  const box=$('#qaPinL');let dragId=null;
  box.onclick=e=>{const b=e.target.closest('[data-tg]');if(!b)return;const id=b.dataset.tg;if(pins.includes(id))pins=pins.filter(x=>x!==id);else{if(pins.length>=QA_PINS_MAX){toast(t('qa.pinMax',QA_PINS_MAX));return}pins.push(id)}S.quran.pins=pins.slice();save();draw();qaPinsPaint()};
  box.addEventListener('dragstart',e=>{const r=e.target.closest('.qapr.on');if(!r)return;dragId=r.dataset.id;e.dataTransfer.effectAllowed='move'});
  box.addEventListener('dragover',e=>{if(dragId)e.preventDefault()});
  box.addEventListener('drop',e=>{const r=e.target.closest('.qapr.on');if(!dragId||!r||r.dataset.id===dragId)return;e.preventDefault();const to=pins.indexOf(r.dataset.id);pins=pins.filter(x=>x!==dragId);pins.splice(to,0,dragId);dragId=null;S.quran.pins=pins.slice();save();draw();qaPinsPaint()});
  /* touch: move with the arrows that a long press shows is too hidden; a tap on the dots moves the row one up instead */
  box.addEventListener('click',e=>{const d=e.target.closest('.qadrag');if(!d)return;const id=d.closest('.qapr').dataset.id,i=pins.indexOf(id);if(i>0){pins.splice(i,1);pins.splice(i-1,0,id);S.quran.pins=pins.slice();save();draw();qaPinsPaint()}})}

/* ---- 13 search in the tools, 2/4/6 options, 12 the pin button ---- */
function qaToolsExtras(){const box=$('#qbTools .qbshbox'),g=box&&box.querySelector('.qbshb');if(!g)return;
  if(!$('#qaTSearch')){const w=document.createElement('div');w.className='qats';w.innerHTML=`<input class="in" id="qaTSearch" type="search" autocomplete="off" placeholder="${esc(t('qa.tsPh'))}" aria-label="${esc(t('qa.tsPh'))}">`;
    const tb=box.querySelector('#qtbBar');(tb||g).before(w);const inp=w.querySelector('input');inp.oninput=()=>qaToolsFilter(inp.value)}
  if(!$('#qaOpts')){g.insertAdjacentHTML('beforeend',`<div class="qaopts" id="qaOpts" data-qtab="r">
      <button type="button" class="qaopt" data-qo="turn">${uicSvg('turn','')}<span>${esc(t('qa.turn'))}</span><i></i></button>
      <button type="button" class="qaopt" data-qo="focus">${uicSvg('focus','')}<span>${esc(t('qa.focus'))}</span><i></i></button>
      <label class="qaopt qaosel" data-qo="frame">${uicSvg('frame','')}<span>${esc(t('qa.frame'))}</span><select class="in" id="qaFrame"><option value="">${esc(t('qa.fr.plain'))}</option><option value="orn">${esc(t('qa.fr.orn'))}</option><option value="none">${esc(t('qa.fr.none'))}</option></select></label>
    </div><button type="button" class="btn sm ghost qbtool" id="qaPinBtn" data-qbl="1">${uicSvg('pinBar','')}<small>${esc(t('qa.pinT'))}</small></button>`);
    $('#qaOpts').onclick=e=>{const b=e.target.closest('button[data-qo]');if(!b)return;const Q=S.quran;if(b.dataset.qo==='turn')Q.turn=Q.turn==='paper'?'':'paper';else Q.ayFocus=Q.ayFocus===false;save();qaOptsState()};
    $('#qaFrame').onchange=e=>{S.quran.frame=e.target.value||'';if(!S.quran.frame)delete S.quran.frame;save();qaFrameApply();qaOptsState()};
    $('#qaPinBtn').onclick=()=>{try{qbClose&&qbClose('qbTools')}catch(e){}qaPinsOpen()}}
  qaOptsState()}
function qaOptsState(){const o=$('#qaOpts');if(!o)return;const Q=S.quran,R=RIWAYAT[Q.riwaya]||{};const set=(k,on)=>{const b=o.querySelector(`[data-qo="${k}"]`);if(b){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}};
  set('turn',Q.turn==='paper');set('focus',Q.ayFocus!==false);const f=$('#qaFrame');if(f)f.value=Q.frame||'';const fr=o.querySelector('[data-qo="frame"]');if(fr)fr.hidden=R.kind!=='text'}
function qaToolsFilter(q){const g=$('#qbTools .qbshb');if(!g)return;q=(q||'').trim().toLowerCase().replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
  const norm=s=>s.toLowerCase().replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
  g.classList.toggle('qasearching',!!q);const bar=$('#qtbBar');if(bar)bar.hidden=!!q;let n=0;
  [...g.children].forEach(b=>{if(b.classList.contains('qtbe'))return;if(!q){b.classList.remove('qahit','qamiss');return}const hit=norm(b.textContent||'').includes(q)||norm(b.title||b.getAttribute('aria-label')||'').includes(q);b.classList.toggle('qahit',hit);b.classList.toggle('qamiss',!hit);if(hit)n++});
  let em=$('#qaTsNone');if(q&&!n){if(!em){em=document.createElement('div');em.id='qaTsNone';em.className='qtbe';g.append(em)}em.textContent=t('qa.tsNone')}else if(em)em.remove();
  if(!q)try{qtbApply()}catch(e){}}
{hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{qaToolsExtras();qaPinsPaint()}catch(e){console.error(e)}})}
{hookFn('qtbApply',()=>qtbApply,f=>{qtbApply=f},'post',function(){const g=$('#qbTools .qbshb');if(!g)return;const cur=qtbCur();g.querySelectorAll('[data-qtab]').forEach(el=>el.classList.toggle('qtboff',el.dataset.qtab!==cur));const p=$('#qaPinBtn');if(p)p.classList.toggle('qtboff',cur!=='t');const s=$('#qaTSearch');if(s&&s.value)qaToolsFilter(s.value)})}
{hookFn('qbOpen',()=>qbOpen,f=>{qbOpen=f},'post',function(id){if(id!=='qbTools')return;const s=$('#qaTSearch');if(s&&s.value){s.value='';qaToolsFilter('')}})}
{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qaOptsState();qaPinsPaint()}catch(e){}})}
