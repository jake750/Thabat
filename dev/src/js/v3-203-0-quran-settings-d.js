/* ============ 3.203.0 Quran settings list D (dev/lists/2026-11-30-quran-settings-list.md 42–57): the ayah bar ============ */
/* Values in S.quran.ayb: btns [ids, in order] (42) | mc {mark: colour} + mn {mark: name} (43) | mkN 2..6 (44) | dbl mark (45, a double tap colours)
   | noBm (46, a colour is not a bookmark) | pos 'bot' (47) | size 's'|'l', lbl (48) | tap 'bar'|'menu'|'tfs'|'none' (49)
   | hdPg (52, page and juz in the header) | close 'auto' (54) | noLn (55, no line bar on the scanned pages) | hz 'gs'|'mem'|'rev' (56) | repN (57).
   50 several ayat: drag a selection over them on the PC (or shift+click), or «select up to…» in the bar and tap the last one; 51 a long press on copy shows
   the formats; 53 the «…» menu starts with what you used last (localStorage thabat.qdb.rec); line marks on the scanned pages in S.quran.lnmk {'r|p|line': mark}. */
UIC_P.qdbRange='<path d="M8 4H5v16h3M16 4h3v16h-3"/><path d="M9 9h6M9 12h6M9 15h4"/>';
const QDB={tapK:'',tapT:0,rangeFrom:null,autoT:0};
const QDB_BTN=[['copy','clipboard','q.copyAyah'],['share','share','q.share'],['tfs','book','q.tafsir'],['hz','brain','qdb.bHz'],['rep','repeat','qdb.bRep'],['note','note','qdb.bNote'],['tag','tag','tp.btn'],['link','link','qdb.bLink'],['rng','qdbRange','qdb.bRng']];
const QDB_MK0={hifz:'#35c07a',rev:'#f2a93b',fav:'#e0567a',tdb:'#4a90e2',c5:'#9b6bd6',c6:'#2bb3a6'};
function qdbV(){const Q=S.quran;if(!Q.ayb||typeof Q.ayb!=='object')Q.ayb={};return Q.ayb}
function qdbClean(){const Q=S.quran;if(Q.ayb){['mc','mn'].forEach(k=>{if(Q.ayb[k]&&!Object.keys(Q.ayb[k]).length)delete Q.ayb[k]});if(!Object.keys(Q.ayb).length)delete Q.ayb}}
function qdbTouch(){return matchMedia('(hover:none)').matches}

/* ---- 43 colours and names, 44 how many ---- */
Object.keys(QDB_MK0).forEach(m=>{if(!QMK[m])QMK[m]=QDB_MK0[m]});
function qdbMkN(){const n=+qdbV().mkN;return n>=2&&n<=6?n:4}
function qdbKeys(){return Object.keys(QDB_MK0).slice(0,qdbMkN())}
function qdbMkName(m){const n=(qdbV().mn||{})[m];return n||t('q.mk.'+m)}
function qdbColours(){const V=qdbV(),C=V.mc||{};Object.keys(QDB_MK0).forEach(m=>{QMK[m]=C[m]||QDB_MK0[m]});
  let st=$('#qdbMkCss');if(!st){st=document.createElement('style');st.id='qdbMkCss';document.head.append(st)}
  st.textContent=Object.keys(QMK).map(m=>`.mk-${m}{--mkc:${QMK[m]}}`).join('');
  /* custom names go into the strings, so every list that names a colour (bookmarks, marks list, study page) shows them */
  const N=V.mn||{},L=LANG,T=I18N[L]||(I18N[L]={});QDB.orig=QDB.orig||{};Object.keys(QDB_MK0).forEach(m=>{const k='q.mk.'+m,ok=L+'|'+k;if(!(ok in QDB.orig))QDB.orig[ok]=T[k];if(N[m])T[k]=N[m];else if(QDB.orig[ok]!=null)T[k]=QDB.orig[ok];else delete T[k]})}
/* the dots: only the first N colours (a colour already on this ayah stays visible even past N) */
qAyDots=function(s,a,lab){const cur=qMarks()[s+':'+a],ks=qdbKeys();if(cur&&QMK[cur]&&!ks.includes(cur))ks.push(cur);
  return`<span class="aydots" role="group" aria-label="${esc(t('q.markT'))}">${ks.map(m=>`<button data-m="${m}" class="aydot${cur===m?' on':''}" style="--c:${QMK[m]}" aria-pressed="${cur===m}" aria-label="${esc(t('q.markT')+': '+qdbMkName(m))}" title="${esc(qdbMkName(m))}">${lab?`<span>${esc(qdbMkName(m))}</span>`:''}</button>`).join('')}</span>`};
/* 46 a colour without a bookmark */
qSetMark=function(s,a,m,p){const k=s+':'+a,M=qMarks(),L=qbmList(),had=L.some(x=>x.s===s&&x.a===a),bm=!qdbV().noBm;
  if(m){M[k]=m;if(!had&&bm){const r=S.quran.riwaya;p=p||qPageOf(s,a);L.unshift({id:uid(),n:`${qSurahName(s)} · ${t('q.ayahN',a)}`,r,p,an:qanOf(r,p),s,a,at:Date.now(),mk:1})}}
  else{delete M[k];for(let i=L.length-1;i>=0;i--)if(L[i].s===s&&L[i].a===a&&L[i].mk)L.splice(i,1)}
  save();qApplyMarks();try{renderQStudy()}catch(e){}try{qtjPaintMarks()}catch(e){}
  if(m&&!had)toast(bm?t('ayg.saved'):t('qdb.coloured',qdbMkName(m)))};
/* the name of a colour on a long press of its dot */
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const d=e.target.closest&&e.target.closest('#qtjBar .aydot');if(!d)return;clearTimeout(QDB.dotT);
  const up=()=>clearTimeout(QDB.dotT);document.addEventListener('pointerup',up,{once:true,capture:true});QDB.dotT=setTimeout(()=>{vib(10);toast(qdbMkName(d.dataset.m))},520)},true);

/* ---- 42 the buttons, 47 position, 48 size, 52 header, 54 closing ---- */
function qdbDefOrder(){const L=['copy','share','tfs'];if(typeof qtjOn==='function'&&qtjOn())L.push('hz','rep');return L}
function qdbOrder(){const V=qdbV();return Array.isArray(V.btns)?V.btns.filter(x=>QDB_BTN.some(b=>b[0]===x)):qdbDefOrder()}
function qdbBtn(id){const d=QDB_BTN.find(b=>b[0]===id),lb=t(d[2]);return`<button type="button" data-q="${id}" aria-label="${esc(lb)}" title="${esc(lb)}" data-l="${esc(lb)}">${uicSvg(d[1],'')}</button>`}
function qdbDecorate(s,a,o){const b=$('#qtjBar');if(!b)return;const V=qdbV(),p=o&&o.p||qPageOf(s,a),more=b.querySelector('[data-x="more"]');QDB.lastK=s+':'+a;QDB.lastT=Date.now();
  b.classList.toggle('qdb-s',V.size==='s');b.classList.toggle('qdb-l',V.size==='l');b.classList.toggle('qdblbl',!!V.lbl);
  /* the buttons in the chosen order; copy / share / tafsir keep the bar's own handlers, the Qalun brain and repeat give way to these */
  const own={copy:b.querySelector('[data-x="copy"]'),share:b.querySelector('[data-x="share"]'),tfs:b.querySelector('[data-x="tfs"]'),link:b.querySelector('.qb2lb')};
  b.querySelectorAll('.hzdqb').forEach(x=>x.remove());
  const ord=qdbOrder().filter(id=>!(id==='share'&&!own.share)&&!(id==='tag'&&!(typeof qTopicsOn==='function'&&qTopicsOn()))&&!(id==='rng'&&!(o&&o.word)));
  Object.entries(own).forEach(([id,el])=>{if(el&&!ord.includes(id)&&id!=='link')el.remove()});
  ord.forEach(id=>{let el=own[id];if(!el){const w=document.createElement('span');w.innerHTML=qdbBtn(id);el=w.firstChild}else{el.dataset.l=el.dataset.l||(el.getAttribute('aria-label')||'')}if(more)more.before(el);else b.append(el)});
  if(own.link&&!ord.includes('link')&&more)more.before(own.link);
  b.querySelectorAll('[data-x="copy"],[data-x="share"],[data-x="tfs"],[data-x="more"]').forEach(x=>{if(!x.dataset.l)x.dataset.l=x.getAttribute('aria-label')||''});
  b.querySelectorAll('[data-q]').forEach(x=>x.addEventListener('click',e=>{e.stopPropagation();qdbAct(x.dataset.q,s,a,p,o,x)}));
  /* 51 a long press on copy shows the formats */
  const cp=b.querySelector('[data-x="copy"]');if(cp&&typeof fdvCpOpen==='function'&&o&&o._raw)qdbLong(cp,()=>{qtjClear();FDV.last=o._raw;fdvCpOpen()});
  const hz=b.querySelector('[data-q="hz"]');if(hz)qdbLong(hz,()=>{qtjClear();qdbHzAsk(s,a,p,true)});
  /* 52 the header: page and juz, a tap opens the surah card */
  const h=b.querySelector('.qtjh');if(h){if(V.hdPg){h.textContent=`${qSurahName(s)} · ${a} · ${t('qdb.pg',p)} · ${t('qdb.jz',qJuzAt(p))}`;b.classList.add('qdbhd')}
    h.setAttribute('role','button');h.tabIndex=0;h.title=t('qdb.hdT');h.onclick=e=>{e.stopPropagation();qtjClear();try{qaSurCard(s)}catch(er){}}}
  qdbPlace(b,o);
  /* 54 closing on its own after a few seconds (a touch inside the bar starts the count again) */
  clearTimeout(QDB.autoT);if(V.close==='auto'){const arm=()=>{clearTimeout(QDB.autoT);QDB.autoT=setTimeout(()=>{if($('#qtjBar')===b)qtjClear()},6000)};arm();b.addEventListener('pointerdown',arm)}}
function qdbLong(el,fn){let T=0;el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;clearTimeout(T);T=setTimeout(()=>{el._qdbLp=1;vib(12);fn()},520)});
  ['pointerup','pointercancel','pointerleave'].forEach(v=>el.addEventListener(v,()=>clearTimeout(T)));
  el.addEventListener('click',e=>{if(el._qdbLp){el._qdbLp=0;e.preventDefault();e.stopImmediatePropagation()}},true)}
function qdbPlace(b,o){const V=qdbV(),zu=uiZoom()||1,W=innerWidth/zu,H=innerHeight/zu;b.style.maxWidth=(W-16)+'px';
  if(V.pos==='bot'){b.classList.add('qdbbot');let nb=0;try{const n=$('#bnav')||$('nav.bnav')||$('.bnav')||$('nav'),r=n&&n.getBoundingClientRect();if(r&&r.height&&r.top/zu>H*.6)nb=H-r.top/zu}catch(e){}
    b.style.left='';b.style.top='';b.style.setProperty('--qdbB',Math.round(nb+10)+'px');return}
  const w=b.offsetWidth,l=parseFloat(b.style.left)||8;if(l+w>W-8)b.style.left=Math.max(8,W-w-8)+'px';
  const h=b.offsetHeight,tp=parseFloat(b.style.top)||8;if(tp+h>H-8)b.style.top=Math.max(8,H-h-8)+'px'}
/* 56 the brain button asks once what it does */
function qdbHz(how,s,a,p){if(how==='gs')hzdGsStart(p||qPageOf(s,a),s,a);
  else if(how==='mem'){S.quran.hifzAt=s+':'+a;save();toast(t('hz3.saved',qSurahName(s),a));try{renderQSide()}catch(e){}}
  else if(how==='rev')qSetMark(s,a,'rev',p)}
function qdbHzAsk(s,a,p,change){const V=qdbV(),opt=[['gs','route','qdb.hzGs'],['mem','check','qdb.hzMem'],['rev','repeat','qdb.hzRev']];
  openInfo(`${uicSvg('brain','')} ${esc(t('qdb.hzT'))}`,`<p class="muted">${esc(t('qdb.hzSub'))}</p><div class="qdbhz">${opt.map(([k,ic,lb])=>`<button type="button" class="btn${V.hz===k?' pri':''}" data-qdbh="${k}">${uicSvg(ic,'')} ${esc(t(lb))}</button>`).join('')}</div>`);
  $$('#infoBox [data-qdbh]').forEach(x=>x.onclick=()=>{V.hz=x.dataset.qdbh;save();closeInfo2();if(!change||s)qdbHz(V.hz,s,a,p);toast(t('qdb.hzSaved',t(opt.find(o=>o[0]===V.hz)[2])))})}
function qdbAct(id,s,a,p,o,el){const V=qdbV();
  if(id==='rng'){qdbRangeStart(s,a,p);return}
  qtjClear();
  if(id==='hz'){if(V.hz)qdbHz(V.hz,s,a,p);else qdbHzAsk(s,a,p)}
  else if(id==='rep'){hzdRepAyah(s,a);const n=+V.repN;if(n>0){S.quran.rpGoal=n;save();try{qrpPaint()}catch(e){}}}
  else if(id==='note')qAyahNote(s,a);
  else if(id==='tag'){const r=el.getBoundingClientRect();qTopicMenu(s,a,r.left,r.bottom)}
  else if(id==='link')qb2LinkOpen(s,a)}

/* the bar itself: one plain wrapper, last of all, so every older addition is already in it */
{const _ab=qAyBar;qAyBar=function(s,a,o){const r=_ab.apply(this,arguments);try{qdbDecorate(s,a,o||{})}catch(e){console.error(e)}return r}}
/* 54 Esc closes it on the PC */
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#qtjBar')&&!document.querySelector('.modal.on')){qtjClear();QDB.rangeFrom=null}});

/* ---- 49 what a tap does, 45 a double tap colours ---- */
{const sp=$('#spread');if(sp)sp.addEventListener('click',e=>{const w=e.target.closest&&e.target.closest('.ml span[data-k]');if(!w)return;if(Date.now()<(window._ppGuard||0))return;
  if(S.quran.hide&&!qRev.has(w.dataset.k))return;const V=qdbV(),k=w.dataset.k,[s,a]=k.split(':').map(Number),now=Date.now(),touch=qdbTouch();
  /* 50 the last ayah of a range */
  if(QDB.rangeFrom){e.stopPropagation();const f=QDB.rangeFrom;QDB.rangeFrom=null;$$('.qdbpick').forEach(x=>x.classList.remove('qdbpick'));qdbRangeBar(qdbRangeKeys(f,k),e.clientX,e.clientY);return}
  if(!touch&&e.shiftKey&&QDB.lastK&&QDB.lastK!==k&&now-QDB.lastT<60000){e.stopPropagation();const f=QDB.lastK;QDB.lastK='';qtjClear();qdbRangeBar(qdbRangeKeys(f,k),e.clientX,e.clientY);return}
  if(V.dbl&&QDB.tapK===k&&now-QDB.tapT<340){e.stopPropagation();QDB.tapK='';qtjClear();closePP();const on=qMarks()[k]===V.dbl;qSetMark(s,a,on?'':V.dbl);vib(14);return}
  QDB.tapK=k;QDB.tapT=now;
  const sel=getSelection();if(sel&&!sel.isCollapsed&&sel.toString().trim())return;
  const tap=V.tap||'';if(!tap)return;
  if(tap==='none'){e.stopPropagation();return}
  const go=()=>{if(tap==='bar')qAyahMenu(s,a,e.clientX,e.clientY,w.textContent);else if(tap==='menu'){qAyMore=true;try{qAyahMenu(s,a,e.clientX,e.clientY,w.textContent)}finally{qAyMore=false}}
    else if(tap==='tfs'){if(TF.src==='gharib')TF.src=S.quran.tfsSrc&&S.quran.tfsSrc!=='gharib'?S.quran.tfsSrc:'baghawi';openTafsir(s,a)}};
  if(tap==='bar'&&!touch)return;e.stopPropagation();
  /* with a double tap colour, wait to see whether a second tap comes */
  if(V.dbl){clearTimeout(QDB.oneT);QDB.oneT=setTimeout(()=>{if(QDB.tapK===k)go()},300)}else go()},true)}

/* ---- 50 several ayat ---- */
function qdbRangeKeys(f,l){/* in the order of the mushaf, whatever pages are on screen */let[s1,a1]=f.split(':').map(Number),[s2,a2]=l.split(':').map(Number);if(s2<s1||(s2===s1&&a2<a1))[s1,a1,s2,a2]=[s2,a2,s1,a1];
  const out=[];let s=s1,a=a1;while(out.length<400){out.push(s+':'+a);if(s===s2&&a===a2)break;if(a<QAC[s-1])a++;else{s++;a=1;if(s>114)break}}return out}
function qdbRangeStart(s,a,p){qtjClear();QDB.rangeFrom=s+':'+a;$$(`#spread span[data-k="${s}:${a}"]`).forEach(x=>x.classList.add('qdbpick','ahl'));toast(t('qdb.rngPick'))}
function qdbRangeTxt(keys){const r=S.quran.riwaya,R=RIWAYAT[r]||RIWAYAT.hafs,rv=R.kind==='text'?r:'hafs';const body=keys.map(k=>{const[s,a]=k.split(':').map(Number);return qAyahText(s,a,rv)||''}).filter(Boolean).join(' ');
  const[s1,a1]=keys[0].split(':').map(Number),[s2,a2]=keys[keys.length-1].split(':').map(Number);
  const ref=s1===s2?`${qSurahName(s1)}: ${a1}–${a2}`:`${qSurahName(s1)} ${a1} – ${qSurahName(s2)} ${a2}`;return body?`${body}\n[${ref}]`:''}
function qdbRangeBar(keys,x,y){if(!keys.length)return;if(keys.length===1){const[s,a]=keys[0].split(':').map(Number);qAyahMenu(s,a,x,y,' ');return}
  qtjClear();closePP();qHl();keys.forEach(k=>$$(`#spread span[data-k="${k}"]`).forEach(z=>z.classList.add('ahl')));
  const[s1,a1]=keys[0].split(':').map(Number),[s2,a2]=keys[keys.length-1].split(':').map(Number),M=qMarks();
  const b=document.createElement('div');b.id='qtjBar';b.className='qtjbar aybar qdbrng';b.setAttribute('role','toolbar');
  const ks=qdbKeys(),all=m=>keys.every(k=>M[k]===m);
  b.innerHTML=`<span class="qtjh">${esc(s1===s2?`${qSurahName(s1)} · ${a1}–${a2}`:`${qSurahName(s1)} ${a1} – ${qSurahName(s2)} ${a2}`)} <small>(${keys.length})</small></span><span class="aydots">${ks.map(m=>`<button data-m="${m}" class="aydot${all(m)?' on':''}" style="--c:${QMK[m]}" aria-pressed="${all(m)}" aria-label="${esc(qdbMkName(m))}" title="${esc(qdbMkName(m))}"></button>`).join('')}</span><i class="aysep" aria-hidden="true"></i>${qdbBtn('copy')}<button type="button" data-r="bm" aria-label="${esc(t('qdb.rngBm'))}" title="${esc(t('qdb.rngBm'))}">${uicSvg('bookmark','')}</button><button type="button" data-r="x" aria-label="${esc(t('lt.cancel'))}" title="${esc(t('lt.cancel'))}">${uicSvg('xClose','')}</button>`;
  document.body.append(b);
  const zu=uiZoom()||1,W=innerWidth/zu,H=innerHeight/zu,w=b.offsetWidth,h=b.offsetHeight;let top=y/zu-h-14;if(top<8)top=y/zu+14;b.style.left=Math.max(8,Math.min(W-w-8,x/zu-w/2))+'px';b.style.top=Math.min(H-h-8,top)+'px';qdbPlace(b,{});
  b.querySelectorAll('.aydot').forEach(d=>d.onclick=e=>{e.stopPropagation();const m=d.dataset.m,on=all(m);const L=qbmList(),bm=!qdbV().noBm;
    keys.forEach(k=>{if(on)delete M[k];else M[k]=m});if(on){for(let i=L.length-1;i>=0;i--)if(L[i].mk&&keys.includes(L[i].s+':'+L[i].a))L.splice(i,1)}
    else if(bm&&!L.some(z=>z.s===s1&&z.a===a1)){const r=S.quran.riwaya,p=qPageOf(s1,a1);L.unshift({id:uid(),n:b.querySelector('.qtjh').textContent.replace(/\s*\(\d+\)$/,''),r,p,an:qanOf(r,p),s:s1,a:a1,at:Date.now(),mk:1})}
    save();qApplyMarks();try{renderQStudy()}catch(er){}qtjClear();qHl();toast(on?t('qdb.rngUn',keys.length):t('qdb.rngCol',keys.length,qdbMkName(m)))});
  b.querySelector('[data-q="copy"]').onclick=async e=>{e.stopPropagation();qtjClear();qHl();const raw=async()=>qdbRangeTxt(keys);if(typeof fdvCopy==='function')fdvCopy(raw);else{const tx=await raw();if(tx&&await qCopyText(tx))toast(t('q.copied'))}};
  b.querySelector('[data-r="bm"]').onclick=e=>{e.stopPropagation();const L=qbmList(),r=S.quran.riwaya,p=qPageOf(s1,a1);L.unshift({id:uid(),n:b.querySelector('.qtjh').textContent.replace(/\s*\(\d+\)$/,''),r,p,an:qanOf(r,p),s:s1,a:a1,at:Date.now()});save();qtjClear();qHl();toast(t('ayg.saved'))};
  b.querySelector('[data-r="x"]').onclick=e=>{e.stopPropagation();qtjClear();qHl()};
  setTimeout(()=>document.addEventListener('pointerdown',qtjOut,true),0);requestAnimationFrame(()=>b.classList.add('on'))}
/* the PC: a selection dragged over two ayat or more offers the range bar */
document.addEventListener('mouseup',e=>{if(qdbTouch()||e.button!==0)return;setTimeout(()=>{const sel=getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount)return;const sp=$('#spread');if(!sp)return;const R=sel.getRangeAt(0);if(!sp.contains(R.commonAncestorContainer))return;
  const ks=[...new Set($$('#spread span[data-k]').filter(x=>sel.containsNode(x,true)).map(x=>x.dataset.k))];if(ks.length<2)return;const r=R.getBoundingClientRect();qdbRangeBar(qdbRangeKeys(ks[0],ks[ks.length-1]),r.left+r.width/2,r.top)},0)});

/* ---- 53 the «…» menu starts with what you used last ---- */
function qdbRec(){try{return JSON.parse(localStorage.getItem('thabat.qdb.rec')||'[]')}catch(e){return[]}}
{const _g=qAyGroup;qAyGroup=function(s,a,fromBar){const r=_g.apply(this,arguments);try{const p=$('#ppPop');if(!p||p._qdb)return r;p._qdb=1;const wrap=p.querySelector('.aygwrap');if(!wrap)return r;
  p.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x||!p.contains(x))return;const L=qdbRec().filter(z=>z!==x.dataset.x);L.unshift(x.dataset.x);try{localStorage.setItem('thabat.qdb.rec',JSON.stringify(L.slice(0,8)))}catch(er){}},true);
  const rec=qdbRec().map(x=>wrap.querySelector(`.aygrid [data-x="${x}"]`)).filter(Boolean).slice(0,4);if(rec.length<2)return r;
  const hd=document.createElement('div');hd.className='aygh';hd.textContent=t('qdb.recent');const gr=document.createElement('div');gr.className='aygrid qdbrec';rec.forEach(b=>gr.append(b));
  const dots=wrap.querySelector('.aydots');if(dots)dots.after(hd,gr);else wrap.prepend(hd,gr);
  wrap.querySelectorAll('.aygrid:empty').forEach(g=>{const h=g.previousElementSibling;if(h&&h.classList.contains('aygh'))h.remove();g.remove()})}catch(e){console.error(e)}return r}}

/* ---- 55 a short bar for a line of a scanned page ---- */
function qdbLnMk(){return S.quran.lnmk||(S.quran.lnmk={})}
function qdbLnOf(im,y){const bx=qtjBox(im),r=im.getBoundingClientRect(),zu=uiZoom()||1,yy=(y/zu-(r.top/zu+bx.y-im.offsetTop))/bx.h;/* the text block of a printed page: about 6 % to 95 % of its height, 15 lines */
  return Math.max(1,Math.min(15,Math.floor((yy-.06)/(.89/15))+1))}
function qdbLnPaint(){$$('.qdblnmk').forEach(x=>x.remove());const M=S.quran.lnmk;if(!M||!Object.keys(M).length)return;const r=S.quran.riwaya;
  $$('#spread img[data-p]').forEach(im=>{if(!im.naturalWidth)return;const p=+im.dataset.p;let rs='';for(let l=1;l<=15;l++){const m=M[r+'|'+p+'|'+l];if(!m||!QMK[m])continue;const y=60+(l-1)*(890/15);rs+=`<rect fill="${QMK[m]}" x="40" y="${y+4}" width="920" height="${890/15-8}" rx="10"/>`}
    if(!rs)return;const bx=qtjBox(im),sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','qdblnmk');sv.setAttribute('viewBox','0 0 1000 1000');sv.setAttribute('preserveAspectRatio','none');sv.setAttribute('aria-hidden','true');
    sv.style.cssText=`left:${bx.x}px;top:${bx.y}px;width:${bx.w}px;height:${bx.h}px`;sv.innerHTML=rs;im.after(sv)})}
{const _pm=qPageAyahMenu;qPageAyahMenu=function(pg,x,y){if(qdbV().noLn||(typeof qtjOn==='function'&&qtjOn()))return _pm.apply(this,arguments);
  const im=$(`#spread img[data-p="${pg}"]`);if(!im||!im.naturalWidth)return _pm.apply(this,arguments);
  const l=qdbLnOf(im,y),r=S.quran.riwaya,key=r+'|'+pg+'|'+l,M=qdbLnMk(),cur=M[key],ks=qdbKeys();qtjClear();closePP();
  const b=document.createElement('div');b.id='qtjBar';b.className='qtjbar aybar qdbln';b.setAttribute('role','toolbar');
  b.innerHTML=`<span class="qtjh">${esc(t('qdb.lnH',pg,l))}</span><span class="aydots">${ks.map(m=>`<button data-m="${m}" class="aydot${cur===m?' on':''}" style="--c:${QMK[m]}" aria-pressed="${cur===m}" aria-label="${esc(qdbMkName(m))}" title="${esc(qdbMkName(m))}"></button>`).join('')}</span><i class="aysep" aria-hidden="true"></i>
    <button type="button" data-lb="bm" aria-label="${esc(t('qdb.lnBm'))}" title="${esc(t('qdb.lnBm'))}">${uicSvg('bookmark','')}</button><button type="button" data-lb="note" aria-label="${esc(t('qdb.lnNote'))}" title="${esc(t('qdb.lnNote'))}">${uicSvg('note','')}</button><button type="button" data-lb="list" aria-label="${esc(t('q.pageAyahs',pg))}" title="${esc(t('q.pageAyahs',pg))}">${uicSvg('dots','')}</button>`;
  document.body.append(b);const zu=uiZoom()||1,W=innerWidth/zu,H=innerHeight/zu,w=b.offsetWidth,h=b.offsetHeight;let top=y/zu-h-16;if(top<8)top=y/zu+16;b.style.left=Math.max(8,Math.min(W-w-8,x/zu-w/2))+'px';b.style.top=Math.min(H-h-8,top)+'px';qdbPlace(b,{});
  const bm=(name)=>{const L=qbmList();L.unshift({id:uid(),n:name,r,p:pg,an:qanOf(r,pg),ln:l,at:Date.now()});save();try{renderQSide()}catch(e){}};
  b.querySelectorAll('.aydot').forEach(d=>d.onclick=e=>{e.stopPropagation();const m=d.dataset.m;if(M[key]===m)delete M[key];else M[key]=m;if(!Object.keys(M).length)delete S.quran.lnmk;save();qtjClear();qdbLnPaint()});
  b.querySelector('[data-lb="bm"]').onclick=e=>{e.stopPropagation();qtjClear();bm(t('qdb.lnName',pg,l));toast(t('ayg.saved'))};
  b.querySelector('[data-lb="note"]').onclick=e=>{e.stopPropagation();qtjClear();const tx=(prompt(t('qdb.lnNoteQ',pg,l))||'').trim();if(tx){bm(`${t('qdb.lnName',pg,l)} — ${tx}`);toast(t('ayg.saved'))}};
  b.querySelector('[data-lb="list"]').onclick=e=>{e.stopPropagation();qtjClear();_pm(pg,x,y)};
  setTimeout(()=>document.addEventListener('pointerdown',qtjOut,true),0);requestAnimationFrame(()=>b.classList.add('on'))}}
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){setTimeout(()=>{try{qdbLnPaint()}catch(e){}},0)});
{const _qsc=qSlideCommit;qSlideCommit=function(d){_qsc(d);setTimeout(()=>{try{qdbLnPaint()}catch(e){}},0)}}
document.addEventListener('load',e=>{const im=e.target;if(im&&im.tagName==='IMG'&&im.dataset&&im.dataset.p&&S.quran.lnmk)try{qdbLnPaint()}catch(er){}},true);
{let T_;addEventListener('resize',()=>{clearTimeout(T_);T_=setTimeout(()=>{try{qdbLnPaint()}catch(e){}},160)})}

/* ---- the rows in the Quran settings window (mushaf section) ---- */
function qdbRowsHTML(){const V=qdbV(),opt=(arr,cur)=>arr.map(([v,k])=>`<option value="${v}" ${String(cur??'')===String(v)?'selected':''}>${esc(t(k))}</option>`).join('');
  const sel=(k,lb,arr,cur)=>`<label class="qpdrow" data-qdb="${k}"><span>${esc(t(lb))}</span><select class="in" data-qdbs="${k}">${opt(arr,cur)}</select></label>`;
  const chip=(k,ic,lb,on)=>`<button type="button" class="qaopt${on?' on':''}" data-qdb="${k}" aria-pressed="${!!on}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><i></i></button>`;
  const ord=qdbOrder(),rest=QDB_BTN.map(b=>b[0]).filter(x=>!ord.includes(x));
  const row=(id,on,i)=>{const d=QDB_BTN.find(b=>b[0]===id);return`<div class="qcbtab qdbb${on?'':' off'}" data-k="${id}"><span>${uicSvg(d[1],'')} ${esc(t(d[2]))}</span><span class="row" style="gap:4px">${on?`<button type="button" class="btn sm ghost" data-qdbu="${id}" ${i?'':'disabled'} aria-label="${esc(t('qcb.up'))}">${uicSvg('arrowU','')}</button>`:''}<button type="button" class="btn sm ${on?'ghost':''}" data-qdbt="${id}" aria-pressed="${on}">${esc(t(on?'qdb.bOff':'qdb.bOn'))}</button></span></div>`};
  const mk=Object.keys(QDB_MK0).map((m,i)=>`<label class="qdbmk${i<qdbMkN()?'':' off'}"><input type="color" data-qdbc="${m}" value="${QMK[m]}" aria-label="${esc(t('qdb.mkC'))}"><input class="in" data-qdbn="${m}" maxlength="24" value="${esc((V.mn||{})[m]||'')}" placeholder="${esc(QDB.orig&&QDB.orig[LANG+'|q.mk.'+m]||t('q.mk.'+m))}" aria-label="${esc(t('qdb.mkN'))}"></label>`).join('');
  const mks=[['','qdb.dblOff'],...qdbKeys().map(m=>[m,'q.mk.'+m])];
  return`<div class="qbvblk qdbblk"><h5 class="qbvh">${esc(t('qdb.h'))}</h5>
    <div class="qpdrow qdbbtns" data-qdb="btns"><span>${esc(t('qdb.btns'))}</span><div class="qcbtabs">${ord.map((id,i)=>row(id,true,i)).join('')}${rest.map(id=>row(id,false,0)).join('')}</div></div>
    <div class="qpdrow qdbmks" data-qdb="mk"><span>${esc(t('qdb.mks'))}</span><div class="qdbmkg">${mk}</div></div>
    ${sel('mkN','qdb.mkCount',[2,3,4,5,6].map(n=>[n===4?'':String(n),'qdb.n'+n]),V.mkN?String(V.mkN):'')}
    ${sel('dbl','qdb.dbl',mks,V.dbl||'')}
    ${sel('tap','qdb.tap',[['','qdb.tapDef'],['bar','qdb.tapBar'],['menu','qdb.tapMenu'],['tfs','qdb.tapTfs'],['none','qdb.tapNone']],V.tap||'')}
    ${sel('pos','qdb.pos',[['','qdb.posAy'],['bot','qdb.posBot']],V.pos||'')}
    ${sel('size','qdb.size',[['s','qcb.zS'],['','qcb.zM'],['l','qcb.zL']],V.size||'')}
    ${sel('close','qdb.close',[['','qdb.clOut'],['auto','qdb.clAuto']],V.close||'')}
    ${sel('hz','qdb.hzRow',[['','qdb.hzAsk'],['gs','qdb.hzGs'],['mem','qdb.hzMem'],['rev','qdb.hzRev']],V.hz||'')}
    <label class="qpdrow" data-qdb="repN"><span>${esc(t('qdb.repN'))}</span><input class="in num" type="number" min="0" max="99" data-qdbi="repN" value="${V.repN||''}" placeholder="—"></label>
    <div class="qaopts">${chip('noBm','bookmark','qdb.bmSw',!V.noBm)}${chip('lbl','text','qdb.lbl',!!V.lbl)}${chip('hdPg','book','qdb.hdPg',!!V.hdPg)}${chip('noLn','marker','qdb.lnSw',!V.noLn)}</div>
    <p class="muted qbvsub">${esc(t('qdb.tips'))}</p></div>`}
function qdbSet(k,v){const V=qdbV();if(v===''||v==null||v===false)delete V[k];else V[k]=v;qdbClean();save();qdbColours()}
{const _qa=qsaAfter;qsaAfter=function(){try{const set=$('#infoBox .qpdset');if(set&&!set.dataset.qsa&&!set.querySelector('.qdbblk')){
  const mu=[...set.querySelectorAll(':scope>section')].find(s=>{const h=s.querySelector('h4');return h&&h.textContent.includes(t('qpd.sMushaf'))})||set.querySelector(':scope>section');
  if(mu){const after=mu.querySelector('.qcbblk')||mu.querySelector('.qbvblk');(after||mu).insertAdjacentHTML(after?'afterend':'beforeend',qdbRowsHTML());const blk=mu.querySelector('.qdbblk'),V=qdbV(),re=()=>qpdSetOpen();
    blk.querySelectorAll('[data-qdbs]').forEach(s=>s.onchange=()=>{const k=s.dataset.qdbs;qdbSet(k,k==='mkN'?(+s.value||''):s.value);if(k==='mkN'&&V.dbl&&!qdbKeys().includes(V.dbl)){delete V.dbl;save()}re()});
    blk.querySelectorAll('[data-qdbi]').forEach(s=>s.onchange=()=>{const n=Math.max(0,Math.min(99,Math.round(+s.value||0)));qdbSet('repN',n||'');re()});
    blk.querySelectorAll('.qaopt[data-qdb]').forEach(b=>b.onclick=()=>{const k=b.dataset.qdb,on=b.getAttribute('aria-pressed')!=='true';qdbSet(k,(k==='noBm'||k==='noLn')?!on:on);if(k==='noLn')qdbLnPaint();re()});
    const ord=()=>qdbOrder().slice();
    blk.querySelectorAll('[data-qdbu]').forEach(b=>b.onclick=()=>{const L=ord(),i=L.indexOf(b.dataset.qdbu);if(i>0){L.splice(i,1);L.splice(i-1,0,b.dataset.qdbu)}V.btns=L;save();re()});
    blk.querySelectorAll('[data-qdbt]').forEach(b=>b.onclick=()=>{let L=ord();const id=b.dataset.qdbt;if(L.includes(id))L=L.filter(x=>x!==id);else L.push(id);V.btns=L;if(L.join()===qdbDefOrder().join())delete V.btns;save();re()});
    blk.querySelectorAll('[data-qdbc]').forEach(c=>c.onchange=()=>{const m=c.dataset.qdbc;V.mc=V.mc||{};if(c.value.toLowerCase()===QDB_MK0[m])delete V.mc[m];else V.mc[m]=c.value;qdbClean();save();qdbColours();qApplyMarks();try{qtjPaintMarks()}catch(e){}qdbLnPaint()});
    blk.querySelectorAll('[data-qdbn]').forEach(c=>c.onchange=()=>{const m=c.dataset.qdbn,v=c.value.trim().slice(0,24);V.mn=V.mn||{};if(v)V.mn[m]=v;else delete V.mn[m];qdbClean();save();qdbColours()})}}}catch(e){console.error(e)}
  const r=_qa.apply(this,arguments);
  try{const set=$('#infoBox .qpdset');if(!qdbTouch()){const u=set.querySelector('[data-qdb="tap"] option[value="bar"]');if(u)u.disabled=true}}catch(e){}
  return r}}
{const _d=qsaDefs;qsaDefs=function(){const L=_d.apply(this,arguments),V=qdbV(),clr=(...k)=>()=>{k.forEach(x=>delete V[x]);qdbClean();try{qdbColours();qApplyMarks();qdbLnPaint()}catch(e){}};
  return L.concat([['[data-qdb="btns"]',()=>Array.isArray(V.btns),clr('btns')],['[data-qdb="mk"]',()=>!!(V.mc||V.mn),clr('mc','mn')],['[data-qdb="mkN"]',()=>!!V.mkN,clr('mkN')],['[data-qdb="dbl"]',()=>!!V.dbl,clr('dbl')],
    ['[data-qdb="tap"]',()=>!!V.tap,clr('tap')],['[data-qdb="pos"]',()=>!!V.pos,clr('pos')],['[data-qdb="size"]',()=>!!V.size,clr('size')],['[data-qdb="close"]',()=>!!V.close,clr('close')],['[data-qdb="hz"]',()=>!!V.hz,clr('hz')],
    ['[data-qdb="repN"]',()=>!!V.repN,clr('repN')],['[data-qdb="noBm"]',()=>!!V.noBm,clr('noBm')],['[data-qdb="lbl"]',()=>!!V.lbl,clr('lbl')],['[data-qdb="hdPg"]',()=>!!V.hdPg,clr('hdPg')],['[data-qdb="noLn"]',()=>!!V.noLn,clr('noLn')]])}}
{const _i=qsaIndex;qsaIndex=function(){return _i.apply(this,arguments).concat([['mushaf','qdb.btns','[data-qdb="btns"]'],['mushaf','qdb.mks','[data-qdb="mk"]'],['mushaf','qdb.mkCount','[data-qdbs="mkN"]'],['mushaf','qdb.dbl','[data-qdbs="dbl"]'],
  ['mushaf','qdb.tap','[data-qdbs="tap"]'],['mushaf','qdb.pos','[data-qdbs="pos"]'],['mushaf','qdb.size','[data-qdbs="size"]'],['mushaf','qdb.close','[data-qdbs="close"]'],['mushaf','qdb.hzRow','[data-qdbs="hz"]'],['mushaf','qdb.repN','[data-qdbi="repN"]'],
  ['mushaf','qdb.bmSw','[data-qdb="noBm"]'],['mushaf','qdb.lbl','[data-qdb="lbl"]'],['mushaf','qdb.hdPg','[data-qdb="hdPg"]'],['mushaf','qdb.lnSw','[data-qdb="noLn"]']])}}
QSA_NEW.push(['[data-qdb="btns"]','qdbBtns','3.203.0'],['[data-qdb="tap"]','qdbTap','3.203.0'],['[data-qdb="dbl"]','qdbDbl','3.203.0']);
try{qdbColours()}catch(e){}
{hookFn('applyI18n',()=>applyI18n,f=>{applyI18n=f},'post',function(){try{qdbColours()}catch(e){}})}
