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
  renderDetail(k);if(det){det.scrollTop=0;if(MOB.matches&&!apmRM())apmAnim(det,[{transform:'translateY(10px)'},{transform:'none'}],{duration:320})}}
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
function uxcHold(){const d=$('#detail'),i=$('#dTaskIn');UXC.f=uxcFocus();UXC.sp=VKP.prep?null:uxcSpots();UXC.d=i&&i.value&&d?{k:d.dataset.k,v:i.value}:null}
function uxcBack(){const d=$('#detail'),i=$('#dTaskIn');if(UXC.d&&i&&!i.value&&d&&d.dataset.k===UXC.d.k)i.value=UXC.d.v;UXC.d=null;uxcRefocus(UXC.f);UXC.f=null;const o=UXC.sp;UXC.sp=null;uxcGlide(o)}
/* the first and last things a drawing does: the hooks below run outside all the others */
hookFn('renderCal',()=>renderCal,f=>{renderCal=f},'pre',function(){UXC.ln=null;if(UXC.n++)return;setTimeout(()=>{UXC.n=0},0);UXC.go=0;uxcSumGo();uxcHold();
  if(VKP.prep||curView()!=='cal'){UXC.at=null;return}
  const o=UXC.at,v=UXC.at=uxcView();if(!o)return;if(o.v!==v.v)UXC.sw=1;else if(o.a!==v.a)APM.cal={d:v.a>o.a?1:-1,t:performance.now()}});
hookFn('renderCal',()=>renderCal,f=>{renderCal=f},'post',function(){if(--UXC.n>0)return;UXC.n=0;uxcRove();uxcBack();uxcNameSoon();
  if(UXC.sw){UXC.sw=0;const w=$('#calSkyWrap');if(w&&!apmRM())apmAnim(w,[{opacity:0,transform:'scale(.975)'},{opacity:1,transform:'none'}],{duration:420})}});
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
function uxcTl(){const b=$('#detail .dtlcal .bar');if(!b)return;const B=b.getBoundingClientRect(),z=uiZoom()||1,W=[];document.querySelectorAll('#detail .dtlcal .pts span').forEach(s=>{const r=s.getBoundingClientRect(),d=r.right>B.right?B.right-r.right:r.left<B.left?B.left-r.left:0;if(d)W.push([s,d/z])});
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
