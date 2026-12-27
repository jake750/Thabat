/* ============ the calendar's smoothness pass (2026-12-21, list: dev/lists/2026-12-21-ux-cal.md; prefix uxc) ============ */
/* ---- 1. the month ---- */
const UXC={n:0,at:null,f:null,ln:null,sum:null,go:0};
/* a day chosen in the grid: only the ring and the day panel change. The whole month (42 cells and what ~30 hooks add to them; in the Hijri view and
   with two months, three months) was drawn again for every tap. A day that is not on the screen still draws its own month or week. */
function uxcAt(sel,k){return[...document.querySelectorAll(sel)].filter(c=>c.dataset.k===k)}
function uxcPick(k){if(!k)return;const again=selKey===k,cs=uxcAt('#cal .cell[data-k],#cal .wkc[data-k],#cal2Box .cell[data-k]',k);selKey=k;if(!cs.length){renderCal();return}
  document.querySelectorAll('#cal .sel,#cal2Box .sel').forEach(c=>{c.classList.remove('sel');if(c.matches('.cell'))c.setAttribute('aria-pressed','false')});
  cs.forEach(c=>{c.classList.add('sel');if(c.matches('.cell'))c.setAttribute('aria-pressed','true')});uxcRove();
  const det=$('#detail');if(again){if(MOB.matches&&det)det.scrollIntoView({behavior:apmRM()?'auto':'smooth',block:'start'});return}
  renderDetail(k);if(det){readSoon('uxcTop',()=>{if(det.scrollTop)det.scrollTop=0});if(MOB.matches&&!apmRM())apmAnim(det,[{transform:'translateY(10px)'},{transform:'none'}],{duration:320})}}
{const grid=e=>{const c=e.target.closest('.cell[data-k],.wkc[data-k]');if(!c)return;
    if(e.target.closest('.ux4log')){uxcPick(c.dataset.k);const a=$('#detail [data-add="act"]');if(a)a.click();return}
    uxcPick(c.dataset.k)};
  $('#cal').addEventListener('click',grid)}

/* the arrows: the title answers in the next frame, the month is drawn after it, and several quick taps draw one month */
function uxcMonth(n){calM.setMonth(calM.getMonth()+n);if(document.hidden){renderCal();return}
  const s=$('#calTtl').firstChild;if(s&&s.nodeType===3)s.data=L().months[calM.getMonth()]+' '+calM.getFullYear();
  if(UXC.go)return;UXC.go=1;requestAnimationFrame(()=>setTimeout(()=>{if(UXC.go)renderCal()},0))}

/* where the calendar stands, so a change of month, week or view can move the right way */
function uxcView(){const w=calWkOn(),h=cd13HOn(),k=(h?CD13.anc:null)||selKey||todayKey();if(w)return{v:S.settings.calWkH?'wh':'w',a:cwkStart(k).getTime()};
  if(h){const x=hNum(keyToDate(k));return{v:'h',a:x.y*12+x.m}}return{v:S.settings.cal2?'m2':'m',a:calM.getFullYear()*12+calM.getMonth()}}

/* keyboard focus and a half-written line stay through a redraw (ticking a task, adding one, changing the month) */
function uxcFocus(){const e=document.activeElement,R=e&&e.closest&&e.closest('#cal,#cal2Box,#detail,#calTools3');if(!R)return null;const root='#'+R.id;
  if(e.id)return{q:'#'+CSS.escape(e.id),r:root,a:e.selectionStart,b:e.selectionEnd};
  const a=[...e.attributes].find(x=>x.name.startsWith('data-')&&x.name!=='data-i18n');if(!a)return{r:root};
  const all=[...R.querySelectorAll('['+a.name+']')];return{q:`${root} [${a.name}="${CSS.escape(a.value)}"]`,n:`${root} [${a.name}]`,i:all.indexOf(e),r:root}}
function uxcRefocus(f){const n=document.activeElement;if(!f||n&&n!==document.body&&n.isConnected)return;
  let e=f.q&&document.querySelector(f.q);if(!e&&f.n){const L_=document.querySelectorAll(f.n);e=L_[Math.min(f.i,L_.length-1)]}
  if(!e||e.disabled)return;e.focus({preventScroll:true});if(f.a!=null&&e.setSelectionRange)try{e.setSelectionRange(f.a,f.b)}catch(x){}}
function uxcHold(){const d=$('#detail'),i=$('#dTaskIn');UXC.f=uxcFocus();{const o=UXC.at,v=uxcView();UXC.sp=VKP.prep||!d||d.dataset.k!==selKey||!o||o.v!==v.v||o.a!==v.a?null:uxcSpots()}   /* another day, month or view has nothing to glide: measuring for it laid the whole page out twice */
  UXC.d=i&&i.value&&d?{k:d.dataset.k,v:i.value}:null}
function uxcBack(){const d=$('#detail'),i=$('#dTaskIn');if(UXC.d&&i&&!i.value&&d&&d.dataset.k===UXC.d.k)i.value=UXC.d.v;UXC.d=null;uxcRefocus(UXC.f);UXC.f=null;const o=UXC.sp;UXC.sp=null;if(o)requestAnimationFrame(()=>uxcGlide(o))}
/* the first and last things a drawing does: the hooks below run outside all the others */
hookFn('renderCal',()=>renderCal,f=>{renderCal=f},'pre',function(){UXC.ln=null;if(UXC.n++)return;setTimeout(()=>{UXC.n=0},0);UXC.go=0;uxcSumGo();uxcHold();{const c=$('#cal');UXC.wx=c&&c.classList.contains('calwk')&&MOB.matches?{w:c.dataset.uxw,x:c.scrollLeft}:null}
  if(VKP.prep||curView()!=='cal'){UXC.at=null;return}
  const o=UXC.at,v=UXC.at=uxcView();if(!o)return;if(o.v!==v.v)UXC.sw=1;else if(o.a!==v.a)APM.cal={d:v.a>o.a?1:-1,t:performance.now()}});
hookFn('renderCal',()=>renderCal,f=>{renderCal=f},'post',function(){if(--UXC.n>0)return;UXC.n=0;uxcRove();uxcBack();uxcNameSoon();
  if(UXC.sw){UXC.sw=0;if(calWkOn()&&S.settings.calWkH)readSoon('uxcNow',uxcToNow);const w=$('#calSkyWrap');if(w&&!apmRM())apmAnim(w,[{opacity:0,transform:'scale(.975)'},{opacity:1,transform:'none'}],{duration:420})}});
hookFn('renderDetail',()=>renderDetail,f=>{renderDetail=f},'pre',function(){if(!UXC.n){uxcSumGo();uxcHold()}});
hookFn('renderDetail',()=>renderDetail,f=>{renderDetail=f},'post',function(){if(!UXC.n)uxcBack()});

/* «Today» with today already on the screen: its cell answers (nothing at all moved before) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#calToday');if(!b)return;const a=JSON.stringify(uxcView());setTimeout(()=>{if(JSON.stringify(uxcView())!==a||apmRM())return;
  const c=uxcAt('#cal .cell[data-k],#cal .wkh[data-wk]',todayKey())[0]||document.querySelector('#cal .wkc.today .wkh');if(c)apmAnim(c,[{transform:'none'},{transform:'scale(1.09)',offset:.35},{transform:'none'}],{duration:460})},30)},true);

/* keyboard: one Tab stop for the grid; arrows by day and week (mirrored in Arabic), Home and End for the week, Page Up and Down for the month */
function uxcDays(){return[...document.querySelectorAll('#cal .cell[data-k],#cal .wkh[data-wk]')]}
function uxcRove(k){const L_=uxcDays();if(!L_.length)return;const of=c=>c.dataset.k||c.dataset.wk,tk=todayKey(),m=L_.find(c=>of(c)===(k||selKey))||L_.find(c=>of(c)===tk&&!c.classList.contains('out'))||L_.find(c=>!c.classList.contains('out'))||L_[0];
  L_.forEach(c=>{c.tabIndex=c===m?0:-1});return m}
$('#cal').addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.target.closest('.cell[data-k],.wkh[data-wk]');if(!c||e.target!==c)return;const k=c.dataset.k||c.dataset.wk,wk=!!c.dataset.wk,rtl=document.documentElement.dir==='rtl',d=keyToDate(k),dow=(d.getDay()+6)%7;
  let to=null;if(e.key==='ArrowLeft'||e.key==='ArrowRight')to=addDays(d,(e.key==='ArrowRight')!==rtl?1:-1);else if(e.key==='ArrowUp'||e.key==='ArrowDown'){if(wk)return;to=addDays(d,e.key==='ArrowDown'?7:-7)}
  else if(e.key==='Home')to=addDays(d,-dow);else if(e.key==='End')to=addDays(d,6-dow);
  else if(e.key==='PageUp'||e.key==='PageDown'){const s=e.key==='PageDown'?1:-1;if(wk)to=addDays(d,7*s);else{const n=new Date(d.getFullYear(),d.getMonth()+s,1);to=new Date(n.getFullYear(),n.getMonth(),Math.min(d.getDate(),new Date(n.getFullYear(),n.getMonth()+1,0).getDate()))}}
  if(!to)return;e.preventDefault();e.stopPropagation();const nk=dKey(to),at=()=>uxcDays().find(x=>(x.dataset.k||x.dataset.wk)===nk&&!x.classList.contains('out'));
  if(!at()){if(wk)selKey=nk;else if(cd13HOn())CD13.anc=nk;else calM=new Date(to.getFullYear(),to.getMonth(),1);renderCal()}
  uxcRove(nk);const t1=at();if(t1)t1.focus()});

/* what a screen reader says for a day: the date (Hijri first), then what the cell shows by colour alone */
function uxcNameSoon(){clearTimeout(UXC.nm);UXC.nm=setTimeout(()=>{const go=()=>{try{uxcNames()}catch(e){console.error(e)}};window.requestIdleCallback?requestIdleCallback(go,{timeout:1500}):go()},350)}
function uxcNames(){const tk=todayKey();document.querySelectorAll('#cal .cell[data-k],#cal2Box .cell[data-k]').forEach(c=>{const k=c.dataset.k,d=keyToDate(k),p=[`${L().days[d.getDay()]}، ${hStr(d)}، ${gStr(d)}`];
    if(k===tk)p.push(t('ev.today'));const tot=k>tk?0:totals(k).tot,g=goalMs(k);if(tot>0&&g)p.push(t('uxc.pc',Math.floor(tot/g*100)));
    const ev=evsOn(k).map(e=>e.title);if(ev.length)p.push(ev.slice(0,4).join('، '));if(c.querySelector('.cfast'))p.push(c.querySelector('.cfast').title);if(isVac(k))p.push(t('vac.tag'));
    const oc=c.querySelector('.ux4occ');if(oc)p.push(oc.title);const mk=c.querySelector('.cmk');if(mk)p.push(mk.title);c.setAttribute('aria-label',p.filter(Boolean).join('، '))})}

/* events over several days: each keeps its own row in the grid (one moved up when the one above it ended), and is not written a second time as a chip */
function uxcLanes(){if(UXC.ln)return UXC.ln;const off=S.settings.evtOff||{},m=new Map(),end=[];
  EVS().filter(e=>e.d2&&(!e.rep||e.rep==='none')&&e.d2>e.date&&!(e.typ&&off[e.typ])).sort((a,b)=>a.date.localeCompare(b.date)||b.d2.localeCompare(a.d2)).forEach(e=>{let l=end.findIndex(x=>x<e.date);if(l<0)l=end.length;if(l>1)return;end[l]=e.d2;m.set(e.id,l)});return UXC.ln=m}

/* the finger carries the month: it follows a sideways drag, goes on when let go past a sixth of the width or with a flick, and springs back otherwise */
{const c=$('#cal'),G={};const w=()=>$('#calSkyWrap')||c;
  c.addEventListener('touchstart',e=>{G.on=MOB.matches&&e.touches.length===1&&!calWkOn();if(!G.on)return;G.x=e.touches[0].clientX;G.y=e.touches[0].clientY;G.t=performance.now();G.ax=0;G.dx=0},{passive:true});
  c.addEventListener('touchmove',e=>{if(!G.on)return;const p=e.touches[0],dx=p.clientX-G.x,dy=p.clientY-G.y;if(!G.ax){if(Math.hypot(dx,dy)<9)return;G.ax=Math.abs(dx)>Math.abs(dy)*1.2?1:2;if(G.ax===2){G.on=false;return}}
    e.stopPropagation();G.dx=dx;if(!apmRM())w().style.transform=`translate3d(${(dx*.85/(uiZoom()||1)).toFixed(1)}px,0,0)`},{passive:true});
  const end=(e,cancel)=>{if(!G.on||G.ax!==1){G.on=false;return}G.on=false;e.stopPropagation();const el=w(),dx=G.dx,v=Math.abs(dx)/Math.max(1,performance.now()-G.t),W=c.clientWidth*(uiZoom()||1),x=dx*.85/(uiZoom()||1);
    const go=!cancel&&(Math.abs(dx)>W/6||Math.abs(dx)>28&&v>.45);el.style.transform='';
    if(!go){if(!apmRM())apmAnim(el,[{transform:`translate3d(${x}px,0,0)`},{transform:'none'}],{duration:420});return}
    const b=$((dx<0)!==(document.documentElement.dir==='rtl')?'#calNext':'#calPrev');vib(8);if(apmRM()){b.click();return}
    const a=apmAnim(el,[{transform:`translate3d(${x}px,0,0)`,opacity:1},{transform:`translate3d(${x+Math.sign(dx)*70}px,0,0)`,opacity:0}],{duration:130,easing:'ease-out',fill:'forwards'}),done=()=>{if(!b)return;b.click();if(a)a.cancel()};
    a&&a.finished?a.finished.then(done,done):done()};
  c.addEventListener('touchend',e=>end(e),{passive:true});c.addEventListener('touchcancel',e=>end(e,true),{passive:true})}

/* a task or an event dropped on a day: one listener for the grid, so the Hijri month and the second month take drops too (their cells are copies and took none) */
{const at=e=>e.target.closest&&e.target.closest('#cal .cell[data-k],#cal2Box .cell[data-k]'),off=()=>document.querySelectorAll('.cell.dropon').forEach(c=>c.classList.remove('dropon'));
  document.addEventListener('dragover',e=>{const c=at(e);if(!c){off();return}e.preventDefault();if(!c.classList.contains('dropon')){off();c.classList.add('dropon')}});
  document.addEventListener('dragend',off);
  document.addEventListener('drop',e=>{const c=at(e);off();if(!c)return;const v=e.dataTransfer.getData('text/plain'),to=c.dataset.k;if(!v)return;e.preventDefault();if(v.startsWith('ev:')){const[,id,from]=v.split(':');uxcEvMove(id,from,to);return}
    try{const o=JSON.parse(v);if(o&&o.k&&o.id)moveTask(o.k,o.id,to)}catch(x){}})}
function uxcEvMove(id,from,to){const e=EVS().find(x=>x.id===id);if(!e||from===to)return;const old=e.date,o2=e.d2,n=Math.round((keyToDate(to)-keyToDate(from))/864e5);e.date=dKey(addDays(keyToDate(old),n));if(o2)e.d2=dKey(addDays(keyToDate(o2),n));
  save();selKey=to;evRefresh();toastAct(t('evd.moved',dayLabel(to)),t('undo'),()=>{e.date=old;if(o2)e.d2=o2;else delete e.d2;save();selKey=from;evRefresh()})}

/* ---- 2. the day panel ---- */
/* the day's summary is saved when you pause, not on every letter */
function uxcSum(k,v){day(k).summary=v;const m=$('#summary');if(k===todayKey()&&m)m.value=v;clearTimeout(UXC.sum);UXC.sum=setTimeout(uxcSumGo,600)}
function uxcSumGo(){if(!UXC.sum)return;clearTimeout(UXC.sum);UXC.sum=null;save()}
addEventListener('pagehide',uxcSumGo);document.addEventListener('visibilitychange',()=>{if(document.hidden)uxcSumGo()});document.addEventListener('focusout',e=>{if(e.target&&e.target.id==='dSum')uxcSumGo()});
function uxcDelMedia(k,id){const d=day(k),m=(d.media||[]).find(x=>x.id===id);if(!m)return;const i=d.media.indexOf(m),ss=d.sessions.filter(x=>x.mediaId===id),go=()=>{save();renderCal();if(k===todayKey()){renderGlass();renderLog();renderMedia()}};
  d.media=d.media.filter(x=>x!==m);d.sessions=d.sessions.filter(x=>x.mediaId!==id);go();
  toastAct(t('uxc.mDel',m.title||''),t('undo'),()=>{const q=day(k);(q.media=q.media||[]).splice(Math.min(i,q.media.length),0,m);q.sessions.push(...ss);q.sessions.sort((a,b)=>a.start-b.start);go()},10000)}
function uxcVac(ks,on,k){const was=ks.filter(isVac);setVacRange(ks,on);toastAct(t(on?'uxc.vOn':'uxc.vOff',ks.length),t('undo'),()=>{setVacRange(ks,false);if(was.length)setVacRange(was,true)})}
/* the chosen events move together; an event over several days keeps its length, and the note says «moved», not «deleted» */
function uxcSelMove(to){if(!to)return;const bak=[];let skip=0;EVS().forEach(e=>{if(!ESEL.ids.has(e.id))return;if(e.rep&&e.rep!=='none'){skip++;return}if(e.date===to)return;
    const n=Math.round((keyToDate(to)-keyToDate(e.date))/864e5);bak.push([e,e.date,e.d2]);e.date=to;if(e.d2)e.d2=dKey(addDays(keyToDate(e.d2),n))});
  ESEL.on=false;ESEL.d=null;ESEL.ids.clear();if(skip)toast(t('sel.rep',skip));if(!bak.length){eselPaint();return}save();evRefresh();
  toastAct(t('uxc.mv',bak.length,dayLabel(to)),t('undo'),()=>{bak.forEach(([e,d,d2])=>{e.date=d;if(d2)e.d2=d2});save();evRefresh()})}
hookFn('eselPaint',()=>eselPaint,f=>{eselPaint=f},'post',function(){document.querySelectorAll('#detail .evli[data-ev]').forEach(li=>{if(ESEL.on&&!/^ics:/.test(li.dataset.ev))li.setAttribute('aria-pressed',ESEL.ids.has(li.dataset.ev));else li.removeAttribute('aria-pressed')})});

/* rows that open something are reached by Tab and pressed with Enter or Space; the hint about dragging belongs to a mouse */
const UXC_ROW='#detail .evli[data-ev],#detail .evbig[data-ev]';
function uxcRow(e,label){e.tabIndex=0;e.setAttribute('role','button');if(label)e.setAttribute('aria-label',label)}
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' '||e.ctrlKey||e.metaKey||e.altKey)return;const c=e.target;if(!c||!c.matches||c.matches('button,a,input,select,textarea')||c.getAttribute('role')!=='button'||!c.closest('#v-cal,#infoBox,#evBox,#ppPop'))return;
  e.preventDefault();e.stopPropagation();c.click()},true);
hookFn('renderDetail',()=>renderDetail,f=>{renderDetail=f},'post',function(k){const evs=evsOn(k);document.querySelectorAll(UXC_ROW).forEach(el=>{const e=evs.find(x=>x.id===el.dataset.ev);uxcRow(el,e&&[e.title,e.time||e.end?evWhen(e):'',e.rep&&e.rep!=='none'?t('ev.rep.'+e.rep):''].filter(Boolean).join('، '));if(MOB.matches)el.removeAttribute('title')});
  document.querySelectorAll('#detail .x[title]:not([aria-label])').forEach(b=>b.setAttribute('aria-label',b.title));
  if(MOB.matches)document.querySelectorAll('#detail li.dtask[title]').forEach(b=>b.removeAttribute('title'));
  const tick=UXC.tick;UXC.tick=null;if(tick&&!apmRM()){const b=[...document.querySelectorAll('#detail [data-tck]')].find(x=>x.dataset.tck===tick);if(b)apmAnim(b,[{transform:'scale(.6)'},{transform:'scale(1.18)',offset:.45},{transform:'none'}],{duration:420})}
  readSoon('uxcTl',uxcTl)});
/* the names under «your day between prayers» stay inside the panel (Fajr stood half outside it); the small line keeps pointing at the right minute */
function uxcTl(){const b=$('#detail .dtlcal .bar');if(!b)return;const B=b.getBoundingClientRect(),z=uiZoom()||1,W=[];document.querySelectorAll('#detail .dtlcal .pts span').forEach(s=>{const r=s.getBoundingClientRect(),d=r.right>B.right?B.right-r.right:r.left<B.left?B.left-r.left:0;if(Math.abs(d)>.5)W.push([s,(parseFloat(s.style.getPropertyValue('--uxd'))||0)+d/z])});
  W.forEach(([s,d])=>s.style.setProperty('--uxd',d.toFixed(1)+'px'))}

/* the panel's rows glide to their new places when something in the same day changes (a tick, an undo, a deletion) */
function uxcKeyOf(el){for(const a of ['ev','dcat'])if(el.dataset[a])return a+el.dataset[a];const b=el.querySelector('[data-tck],[data-dels],[data-delm],[data-tdl]');return b?'r'+(b.dataset.tck||b.dataset.dels||b.dataset.delm||b.dataset.tdl):null}
function uxcSpots(){const d=$('#detail');if(!d||!d.offsetParent||apmRM()||document.hidden||curView()!=='cal')return null;const y=d.getBoundingClientRect().top,M=new Map(),S_=[...d.children].filter(x=>x.classList.contains('sec')||x.classList.contains('evsec'));
  S_.forEach(s=>{const b=s.querySelector(':scope>b');M.set('S'+(b?b.textContent:s.className),[s.getBoundingClientRect().top-y,s])});
  d.querySelectorAll('li,.evli,.evbig').forEach(l=>{const k=uxcKeyOf(l);if(k&&!M.has(k))M.set(k,[l.getBoundingClientRect().top-y,l])});return{k:d.dataset.k,M}}
function uxcGlide(o){if(!o)return;const n=uxcSpots();if(!n||n.k!==o.k)return;const z=uiZoom()||1,D=new Map();let c=0;
  n.M.forEach(([y,el],k)=>{const p=o.M.get(k);if(k[0]==='S'){const d=p?p[0]-y:0;D.set(el,d);if(Math.abs(d)>1&&Math.abs(d)<900)apmAnim(el,[{transform:`translateY(${d/z}px)`},{transform:'none'}],{duration:380})}});
  n.M.forEach(([y,el],k)=>{if(k[0]==='S'||c>14)return;const p=o.M.get(k),s=el.closest('.sec,.evsec');if(!p){c++;apmAnim(el,[{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:320});return}
    const d=p[0]-y-(D.get(s)||0);if(Math.abs(d)>1&&Math.abs(d)<900){c++;apmAnim(el,[{transform:`translateY(${d/z}px)`},{transform:'none'}],{duration:420})}})}

/* ---- 3. the event editor ---- */
function uxcCol(c){return t('uxc.cols').split('|')[EVCOLS.indexOf(c)]||c}
function uxcSlide(el,d){if(el&&!apmRM())apmAnim(el,[{opacity:.2,transform:`translateX(${(document.documentElement.dir==='rtl'?-1:1)*d*24}px)`},{opacity:1,transform:'none'}],{duration:300})}
/* the day of a Hijri date: reckoned, then looked for close by; the 30th of a month of 29 days gives its last day */
function uxcHKey(Y,M,D){const h=hNum(keyToDate(todayKey())),n=Math.round((Y-h.y)*354.367+(M-h.m)*29.53+(D-h.d)),b=addDays(keyToDate(todayKey()),n);let last=null;
  for(let i=-6;i<=6;i++){const d=addDays(b,i),x=hNum(d);if(x.y===Y&&x.m===M){if(x.d===D)return dKey(d);if(D===30&&x.d===29)last=dKey(d)}}return last}
function uxcNoTitle(){const i=$('#evT');i.setAttribute('aria-invalid','true');i.scrollIntoView({block:'nearest'});i.focus();toast(t('ev.needTitle'));if(!apmRM())apmAnim(i,[{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'translateX(-3px)'},{transform:'none'}],{duration:320})}
function uxcTplDel(b,u){const i=S.evTpl.indexOf(u);if(i<0)return;const n=b.nextElementSibling||b.previousElementSibling;S.evTpl.splice(i,1);save();b.hidden=true;if(n&&n.matches('button'))n.focus();
  toastAct(t('uxc.tplD',u.n),t('undo'),()=>{S.evTpl.splice(Math.min(i,S.evTpl.length),0,u);save();b.hidden=false})}
/* what the form holds now */
function uxcEvVals(){const v=i=>{const e=$('#'+i);return e?e.type==='checkbox'?e.checked:e.value:''},pk=v('cd13PrK');return{title:v('evT'),date:v('evD'),d2:v('evD2'),time:v('evTm'),end:v('evEnd'),rep:v('evRep'),every:v('evEvery'),rem:v('evRem')===''?null:+v('evRem'),notes:v('evN'),big:v('evBig'),color:EVE.color,typ:EVE.typ,pr:pk?{k:pk,off:+v('cd13Off')||0}:undefined}}
function uxcEvSnap(){UXC.ev0=EVE?JSON.stringify(uxcEvVals()):null;UXC.evOk=0}
/* the line under the times: how long it lasts, and when a repeated event comes next */
function uxcEvLine(){const s=$('#uxcDur');if(!s)return;const a=hm2m($('#evTm').value),b=hm2m($('#evEnd').value),d=$('#evD').value,d2=($('#evD2')||{}).value;
  const T=[];if(d2&&d&&d2>d)T.push(t('uxc.days',Math.round((keyToDate(d2)-keyToDate(d))/864e5)+1));else if(a!=null&&b!=null&&a!==b)T.push(t(b<a?'uxc.durN':'uxc.dur',fmtHM(((b-a+1440)%1440)*6e4)));
  const r=$('#evRep').value;if(r!=='none'&&d){const e={date:d,rep:r,every:+($('#evEvery')||{}).value||3,until:EVE.until};let k=d>todayKey()?d:todayKey();for(let i=0;i<400;i++){if(evOccurs(e,k)){T.push(t('uxc.next',dayLabel(k)));break}k=dKey(addDays(keyToDate(k),1))}}
  s.textContent=T.join(' · ')}
hookFn('renderEvEd',()=>renderEvEd,f=>{renderEvEd=f},'post',function(){try{const box=$('#evBox'),ti=$('#evT'),tm=$('#evTm'),en=$('#evEnd'),d=$('#evD'),d2=$('#evD2'),rep=$('#evRep');if(!EVE||!ti||!tm)return;
  ti.setAttribute('aria-label',t('ev.titlePh'));ti.enterKeyHint='done';$('#evN').setAttribute('aria-label',t('ev.notesPh'));const pk=$('#cd13PrK');if(pk){pk.setAttribute('aria-label',t('cd13.prL'));$('#cd13Off').setAttribute('aria-label',t('cd13.min'))}
  ti.addEventListener('input',()=>ti.removeAttribute('aria-invalid'));
  /* the dates stand on one row and the times on the next; the Hijri date is itself the button that changes it */
  const row=tm.closest('.evrow'),hb=$('#hpkB');row.classList.add('uxctm');row.insertAdjacentHTML('afterend','<small class="uxcdur" id="uxcDur" aria-live="polite"></small>');
  const hj=()=>{if(hb&&d.value)hb.innerHTML=`<span>${esc(hStr(keyToDate(d.value)))}</span>`};if(hb){hb.classList.add('uxchb');hj();row.after(hb);row.after($('#uxcDur'));if(d2)d2.closest('label').after(hb)}
  /* moving the start moves the end with it, so the length stays; an end without a start gets a start an hour before */
  let a0=hm2m(tm.value),k0=d.value,k2='';
  tm.addEventListener('change',()=>{const a=hm2m(tm.value),b=hm2m(en.value);if(a!=null&&a0!=null&&b!=null)en.value=m2hm((b+a-a0+1440)%1440);if(a!=null)a0=a;uxcEvLine()});
  tm.addEventListener('input',e=>{if(!e.isTrusted)a0=hm2m(tm.value);uxcEvLine()});
  en.addEventListener('change',()=>{const b=hm2m(en.value);if(b!=null&&!tm.value&&!tm.disabled){a0=Math.max(0,b-60);tm.value=m2hm(a0)}uxcEvLine()});en.addEventListener('input',uxcEvLine);
  d.addEventListener('change',()=>{if(d.value&&k0&&d2&&d2.value)d2.value=dKey(addDays(keyToDate(d2.value),Math.round((keyToDate(d.value)-keyToDate(k0))/864e5)));if(d.value)k0=d.value;hj();uxcEvLine()});
  if(d2)d2.addEventListener('change',()=>{if(d2.value&&d.value&&d2.value<d.value)d2.value=d.value;uxcEvLine()});
  /* the last day comes back when the event stops repeating */
  if(d2){k2=d2.value;d2.addEventListener('change',()=>{k2=d2.value});rep.addEventListener('change',()=>{if(rep.value==='none'&&!d2.value&&k2&&k2>d.value)d2.value=k2;uxcEvLine()})}else rep.addEventListener('change',uxcEvLine);
  const ev=$('#evEvery');if(ev)ev.addEventListener('input',uxcEvLine);if(pk){pk.addEventListener('change',uxcEvLine);$('#cd13Off').addEventListener('input',uxcEvLine)}
  /* colours and types say which one is chosen */
  const pr=()=>box.querySelectorAll('.evc,.evtc').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('on')));pr();box.querySelectorAll('.evcols,.evtyrow,.evtrow').forEach(x=>x.addEventListener('click',()=>{pr();uxcEvLine()}));
  uxcEvLine();uxcEvSnap();
  /* one save and one drawing (six parts of the app each saved the event and drew the page again), then the calendar goes to the event's day */
  const sv=$('#evSave'),o=sv.onclick;sv.onclick=()=>{if(UXC.evOk)return;const id=EVE.id,old=EVS().find(x=>x.id===id),was=old&&JSON.stringify(old),_s=save;let e;UXC.ev1=1;save=()=>{};
    try{o()}finally{save=_s;const did=UXC.ev1===2;UXC.ev1=0;e=EVS().find(x=>x.id===id);if(!did)return}
    UXC.evOk=1;save();if(e&&curView()==='cal'&&!evOccurs(e,selKey||todayKey())){selKey=e.date;const q=keyToDate(e.date);calM=new Date(q.getFullYear(),q.getMonth(),1)}evRefresh();if(e)uxcShow(id);
    const msg=t('uxc.savedD',e?dayLabel(evOccurs(e,selKey||'')?selKey:e.date):'');if(!was||was===JSON.stringify(e))toast(msg);
    else toastAct(msg,t('undo'),()=>{const i=EVS().findIndex(x=>x.id===id);if(i>=0)S.events[i]=JSON.parse(was);else EVS().push(JSON.parse(was));save();evRefresh()},7000)}
  }catch(e){console.error(e)}});
hookFn('openEv',()=>openEv,f=>{openEv=f},'post',function(){if(EVE&&$('#uxcDur')){uxcEvLine();uxcEvSnap()}});
/* the saved event answers in the panel */
function uxcShow(id){if(curView()!=='cal'||apmRM())return;const l=[...document.querySelectorAll('#detail [data-ev]')].find(x=>x.dataset.ev===id);if(l)apmAnim(l,[{transform:'scale(.94)'},{transform:'scale(1.03)',offset:.5},{transform:'none'}],{duration:460})}
/* Enter in the title, or Ctrl+Enter anywhere, saves; on the phone Enter puts the keyboard away */
$('#evModal').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const T=e.target,c=e.ctrlKey||e.metaKey;if(!c&&T.id!=='evT')return;e.preventDefault();if(MOB.matches&&!c){T.blur();return}$('#evSave').click()});
/* closed by a tap outside, Esc or «back» with changes in it: the way back is offered (only new events were kept, and only in secret) */
$('#evModal').addEventListener('click',e=>{if(e.target.closest('#evCancel,#evDel,#evCopyB,#cdnEvB'))UXC.evOk=1},true);
new MutationObserver(()=>{const m=$('#evModal');if(m.classList.contains('on')){UXC.evOn=1;return}if(!UXC.evOn)return;UXC.evOn=0;if(UXC.evOk||!UXC.ev0||!EVE||!$('#evT'))return;const v=uxcEvVals();if(JSON.stringify(v)===UXC.ev0||EVE._new&&!v.title.trim()&&!v.notes.trim())return;
  const e=Object.assign({},EVE,v),was=UXC.ev0;UXC.evOk=1;toastAct(t('uxc.uns'),t('uxc.back'),()=>{try{localStorage.removeItem('thabat.drf.ev')}catch(x){}EVE=e;renderEvEd();UXC.ev0=was;m.classList.add('on')},8000)}).observe($('#evModal'),{attributes:true,attributeFilter:['class']});
/* Esc closes the window on top, one at a time (the event editor and the calendar's own windows did not answer it); an open list or picker goes first */
document.addEventListener('keydown',e=>{if(e.key==='Escape')UXC.pp=!!$('#ppPop')},true);
document.addEventListener('keydown',e=>{const m=$('#evModal');if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.defaultPrevented&&e.target===document.body&&m.classList.contains('on')){$('#evSave').click();return}
  if(e.key!=='Escape'||e.defaultPrevented||UXC.pp)return;const i=$('#infoModal'),on=i&&i.classList.contains('on');if(on&&(curView()==='cal'||m.classList.contains('on'))){e.preventDefault();i.classList.remove('on')}else if(m.classList.contains('on')){e.preventDefault();m.classList.remove('on')}});
/* a question asked from inside the editor stands over it */
function uxcAsk(...a){uiAsk(...a);$('#infoModal').classList.add('uxcup')}
hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(){$('#infoModal').classList.remove('uxcup')});

/* ---- 4. the week, its hours, the agenda and dragging ---- */
/* things at the same time share the width; the rest of the day keeps all of it (one overlap made every event of the day narrow) */
function uxcLay(its){let g=[],end=-1,la=[];const close=()=>{g.forEach(x=>{x.n=la.length});g=[];la=[]};
  its.forEach(x=>{const b=Math.max(x.b,x.a+30);if(x.a>=end)close();let l=la.findIndex(e=>e<=x.a);if(l<0){l=la.length;la.push(0)}la[l]=b;x.l=l;g.push(x);end=Math.max(end,b)});close()}
/* phone: the week stays where it was scrolled when something in it changes; another week starts at the chosen day */
function uxcWkAt(box,cur,wk){const o=UXC.wx;UXC.wx=null;box.dataset.uxw=wk;requestAnimationFrame(()=>{if(!cur.isConnected)return;if(o&&o.w===wk){box.scrollLeft=o.x;return}
    const b=box.getBoundingClientRect(),c=cur.getBoundingClientRect();box.scrollLeft+=(c.left+c.width/2-b.left-b.width/2)/(uiZoom()||1)})}
/* the hours open at the time it is now (or at the day's first event), not at five in the morning */
function uxcToNow(){const n=document.querySelector('#cal .wkgn')||document.querySelector('#cal .wkc.sel .wkgi')||document.querySelector('#cal .wkgi');if(!n)return;const y=n.getBoundingClientRect().top;if(y>innerHeight*.8)n.scrollIntoView({block:'center',behavior:apmRM()?'auto':'smooth'})}
hookFn('ux4Week',()=>ux4Week,f=>{ux4Week=f},'post',function(){const n=document.querySelector('#cal .wkgn');if(!n)return;const d=new Date(),lo=+n.parentElement.dataset.lo||0;n.style.top=(d.getHours()*60+d.getMinutes()-lo)/60*44+'px'});
/* a tap on an event in the week's list opens it, as it does in the hours (it only chose the day) */
$('#cal').addEventListener('click',e=>{const i=e.target.closest('.wki.ev[data-ev]');if(!i)return;e.stopImmediatePropagation();openEv(i.dataset.ev,i.closest('.wkc').dataset.k)},true);
hookFn('renderCal',()=>renderCal,f=>{renderCal=f},'post',function(){if(!calWkOn())return;document.querySelectorAll('#cal .wki.ev[data-ev],#cal .wkgi[data-ev]').forEach(el=>uxcRow(el,((el.querySelector('time')||{}).textContent+' '+(el.querySelector('span')||{}).textContent).trim()));
  if(MOB.matches)return;
  /* PC: an event in the hours moves to another day like the one in the list */
  document.querySelectorAll('#cal .wkgi[data-ev]').forEach(el=>{const e=EVS().find(x=>x.id===el.dataset.ev);if(!e||String(e.id).startsWith('ics:')||e.rep&&e.rep!=='none')return;el.draggable=true;el.classList.add('wkdrag');
    el.ondragstart=ev=>{ev.dataTransfer.setData('text/thabat-ev',e.id+'|'+el.closest('.wkc').dataset.k);ev.dataTransfer.effectAllowed='move';el.classList.add('wkdragging')};el.ondragend=()=>el.classList.remove('wkdragging')})});
/* PC: holding what you drag over ‹ or › turns to the next month or week, so it can be dropped there */
{let tm=null,on=null;const stop=()=>{clearTimeout(tm);tm=null;if(on)on.classList.remove('uxcdrg');on=null};
  document.addEventListener('dragover',e=>{const b=e.target.closest&&e.target.closest('#calPrev,#calNext');if(!b){if(on)stop();return}e.preventDefault();if(on===b)return;stop();on=b;b.classList.add('uxcdrg');let n=0;const go=()=>{if(++n>24){stop();return}b.click();tm=setTimeout(go,750)};tm=setTimeout(go,750)});
  ['dragend','drop'].forEach(k=>document.addEventListener(k,()=>{stop();document.documentElement.classList.remove('uxcdragging')},true));
  document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('#v-cal'))document.documentElement.classList.add('uxcdragging')})}
/* the agenda: a day or a task goes to its day; closing an event opened from it comes back to the list, at the same place */
hookFn('openAgenda',()=>openAgenda,f=>{openAgenda=f},'post',function(){const b=$('#infoBox');b.querySelectorAll('.agi.ev').forEach(el=>{uxcRow(el);const o=el.onclick;el.onclick=e=>{UXC.ag={y:(b.querySelector('.infob')||b).scrollTop,b:b.scrollTop};o.call(el,e)}});
  b.querySelectorAll('[data-agk]').forEach(el=>{const k=el.dataset.agk;uxcRow(el);el.title=t('uxc.goDay',dayLabel(k));el.onclick=()=>{closeInfo2();if(curView()!=='cal')showView('cal');const q=keyToDate(k);calM=new Date(q.getFullYear(),q.getMonth(),1);selKey=k;renderCal()}});
  const a=UXC.agAt;UXC.agAt=null;if(a){const i=b.querySelector('.infob');if(i)i.scrollTop=a.y;b.scrollTop=a.b}});
new MutationObserver(()=>{if($('#evModal').classList.contains('on')||!UXC.ag)return;const a=UXC.ag;UXC.ag=null;if(document.querySelector('.modal.on'))return;UXC.agAt=a;openAgenda()}).observe($('#evModal'),{attributes:true,attributeFilter:['class']});

/* ---- 5. the calendar's windows, menus and the import ---- */
/* every way to a day (a feast, an eclipse, a period, the year, a Hijri date, the small month) ends the same: that day chosen, its month shown, its cell answering */
function uxcJump(k){if(!k)return;const d=keyToDate(k);selKey=k;calM=new Date(d.getFullYear(),d.getMonth(),1);if(typeof CD13!=='undefined')CD13.anc=k;if(curView()!=='cal')showView('cal');renderCal();
  setTimeout(()=>{const c=uxcAt('#cal .cell[data-k]',k)[0]||document.querySelector('#cal .wkc.sel .wkh');if(!c||apmRM())return;if(MOB.matches)c.scrollIntoView({block:'nearest',behavior:'smooth'});apmAnim(c,[{transform:'none'},{transform:'scale(1.12)',offset:.35},{transform:'none'}],{duration:520})},380)}
function uxcGoRows(){document.querySelectorAll('#infoBox [data-uxgo]').forEach(el=>{uxcRow(el);el.title=t('uxc.goDay',dayLabel(el.dataset.uxgo));el.onclick=e=>{if(e.target.closest('button'))return;closeInfo2();uxcJump(el.dataset.uxgo)}})}
/* marked periods: the end follows the start, Enter adds, deleting can be undone */
function uxcMarks(){uxcGoRows();const f=$('#cmkF'),to=$('#cmkT');if(!f)return;let k0=f.value;f.addEventListener('change',()=>{if(f.value&&k0&&to.value)to.value=dKey(addDays(keyToDate(to.value),Math.round((keyToDate(f.value)-keyToDate(k0))/864e5)));k0=f.value||k0;to.dispatchEvent(new Event('input',{bubbles:true}))});
  to.addEventListener('change',()=>{if(to.value&&f.value&&to.value<f.value){to.value=f.value;to.dispatchEvent(new Event('input',{bubbles:true}))}});$('#cmkN').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#cmkGo').click()}})}
function uxcMarkDel(id){const i=(S.calMarks||[]).findIndex(m=>m.id===id);if(i<0)return;const m=S.calMarks[i],go=()=>{save();renderCal();if($('#infoModal').classList.contains('on')&&$('#cmkGo'))cmkOpen()};S.calMarks.splice(i,1);go();
  toastAct(t('uxc.mkDel',cmkName(m)),t('undo'),()=>{S.calMarks.splice(Math.min(i,S.calMarks.length),0,m);go()})}
/* the year: today and the chosen day are marked, arrows walk the days, another year slides in */
function uxcYear(y){const L_=[...document.querySelectorAll('#infoBox .cd13yg i[data-k]')],tk=todayKey();if(!L_.length)return;const s=L_.find(i=>i.dataset.k===selKey),n=L_.find(i=>i.dataset.k===tk);if(n)n.classList.add('uxctd');if(s)s.classList.add('uxcsl');(s||n||L_[0]).tabIndex=0;
  if(UXC.yr&&UXC.yr!==y&&UXC.yrT&&performance.now()-UXC.yrT<600)uxcSlide(document.querySelector('#infoBox .cd13yr'),y>UXC.yr?1:-1);UXC.yr=y;
  document.querySelectorAll('#infoBox [data-cy]').forEach(b=>b.addEventListener('click',()=>{UXC.yrT=performance.now();const w=+b.dataset.cy<y?0:1;setTimeout(()=>{const q=document.querySelectorAll('#infoBox [data-cy]')[w];if(q)q.focus()},0)},true));
  document.querySelector('#infoBox .cd13yr').addEventListener('keydown',e=>{const i=L_.indexOf(e.target);if(i<0)return;const r=document.documentElement.dir==='rtl',st={ArrowLeft:r?1:-1,ArrowRight:r?-1:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!st)return;e.preventDefault();const q=L_[Math.max(0,Math.min(L_.length-1,i+st))];e.target.tabIndex=-1;q.tabIndex=0;q.focus()})}
/* go to a Hijri date: the Gregorian day is shown while you choose, Enter goes, one row of buttons */
function uxcHijri(){const D=$('#cd13Hd'),M=$('#cd13Hm'),Y=$('#cd13Hy'),o=$('#uxcHg'),go=$('#cd13HgGo');$('#infoBox').classList.add('uxcone');
  const up=()=>{const k=uxcHKey(+Y.value,+M.value,+D.value);o.textContent=k?t('uxc.eq',L().days[keyToDate(k).getDay()]+' '+gStr(keyToDate(k))):'';go.disabled=!k};[D,M,Y].forEach(i=>{i.addEventListener('input',up);i.addEventListener('change',up);i.addEventListener('keydown',e=>{if(e.key==='Enter'&&i!==M){e.preventDefault();go.click()}})});up()}
hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(){$('#infoBox').classList.remove('uxcone')});
/* the small month of the week view: names, arrows, and it slides */
function uxcMini(s){const p=$('#ppPop');if(!p)return;const L_=[...p.querySelectorAll('[data-mk]')],cur=L_.find(b=>b.dataset.mk===selKey)||L_.find(b=>b.classList.contains('td'))||L_[0];L_.forEach(b=>{const d=keyToDate(b.dataset.mk);b.setAttribute('aria-label',L().days[d.getDay()]+' '+hStr(d)+'، '+gStr(d));b.tabIndex=b===cur?0:-1});
  if(s){uxcSlide(p.querySelector('.cd13mmg'),s);const b=p.querySelector(`[data-mm="${s}"]`);if(b)b.focus()}
  p.querySelector('.cd13mmg').addEventListener('keydown',e=>{const i=L_.indexOf(e.target);if(i<0)return;const r=document.documentElement.dir==='rtl',st={ArrowLeft:r?1:-1,ArrowRight:r?-1:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!st)return;e.preventDefault();const q=L_[i+st];if(!q)return;e.target.tabIndex=-1;q.tabIndex=0;q.focus()})}
/* a type switched on or off: the menu stays where it is and only the mark changes (it closed and opened again) */
function uxcTick(b,on){b.setAttribute('aria-checked',on);const c=b.querySelector('.uxcck');if(!c)return;c.textContent=on?'☑':'☐';try{uicPass(b)}catch(e){}if(!apmRM())apmAnim(c,[{transform:'scale(.6)'},{transform:'scale(1.2)',offset:.5},{transform:'none'}],{duration:360})}
function uxcCdCol(c){return t('uxc.cdc').split('|')[CDN_COLS.indexOf(c)]||c}
function uxcBad(i){if(!i)return;i.setAttribute('aria-invalid','true');i.focus();i.addEventListener('input',()=>i.removeAttribute('aria-invalid'),{once:true});if(!apmRM())apmAnim(i,[{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:300})}
/* two days side by side: only the day you changed is drawn, and its date keeps the focus */
function uxcTwo(L_,i){const n=+i.dataset.cr2,c=i.closest('.cr2c');L_[n]=i.value;c.insertAdjacentHTML('afterend',crDayCol(L_[n],n));const q=c.nextElementSibling;c.remove();try{uicPass(q)}catch(e){}const x=q.querySelector('[data-cr2]');x.onchange=()=>{if(x.value)uxcTwo(L_,x)};x.focus({preventScroll:true});if(!apmRM())apmAnim(q,[{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:300})}
/* the calendar file: how long an event lasts, and repeats the app can keep (every day, every N days, working days, several days a week, an end) */
function uxcIcs(b,rr,date,time,rep){const o={rep:rep||''},m=b.match(/^DTEND(?:;[^:\n]*)?:(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?\d*(Z)?/m);
  if(m){let k=`${m[1]}-${m[2]}-${m[3]}`,h=m[4]?`${m[4]}:${m[5]}`:'';if(m[6]){const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]));k=dKey(d);h=d.toTimeString().slice(0,5)}if(!m[4])k=dKey(addDays(keyToDate(k),-1));if(time&&h)o.end=h;if(!rep&&k>date&&!(time&&h&&h<=time&&k===dKey(addDays(keyToDate(date),1))))o.d2=k}
  if(!rep)return o;const g=x=>{const q=rr.match(new RegExp('(?:^|;)'+x+'=([^;]+)'));return q?q[1]:''},iv=+g('INTERVAL')||1,by=g('BYDAY').split(',').filter(Boolean),cnt=+g('COUNT')||0,un=g('UNTIL').match(/^(\d{4})(\d{2})(\d{2})/);let step=0;
  if(rep==='daily'){step=iv;if(iv>1){o.rep='nday';o.every=iv}}
  else if(rep==='weekly'){step=7*iv;if(iv>1){o.rep='nday';o.every=7*iv}else if(by.length===5&&!/SA|SU/.test(by.join()))o.rep='wkdays';
    if(by.length>1&&o.rep!=='wkdays'){const D=['MO','TU','WE','TH','FR','SA','SU'],s0=(keyToDate(date).getDay()+6)%7;o._by=by.map(x=>D.indexOf(x.slice(-2))).filter(i=>i>=0).map(i=>i>=s0?i-s0:7*iv-s0+i).sort((x,y)=>x-y)}}
  if(un)o.until=`${un[1]}-${un[2]}-${un[3]}`;else if(cnt){const d=keyToDate(date);if(o._by&&o._by.length){const n=o._by.length;o.until=dKey(addDays(d,o._by[(cnt-1)%n]+7*iv*Math.floor((cnt-1)/n)))}else if(o.rep==='wkdays'){let x=d,n=0;for(let i=0;i<4000;i++){const w=x.getDay();if(w>0&&w<6&&++n>=cnt)break;x=addDays(x,1)}o.until=dKey(x)}
    else o.until=dKey(step?addDays(d,step*(cnt-1)):rep==='monthly'?new Date(d.getFullYear(),d.getMonth()+iv*(cnt-1),d.getDate()):new Date(d.getFullYear()+iv*(cnt-1),d.getMonth(),d.getDate()))}return o}
hookFn('eclOpen',()=>eclOpen,f=>{eclOpen=f},'post',uxcGoRows);
/* a weekly event on several days becomes one weekly event for each of its days */
{const _p=icsParse3;icsParse3=function(x){return _p(x).flatMap(e=>{const b=e._by;delete e._by;return b&&b.length?b.map(i=>({...e,date:dKey(addDays(keyToDate(e.date),i))})).filter(q=>!q.until||q.date<=q.until):[e]})}}
