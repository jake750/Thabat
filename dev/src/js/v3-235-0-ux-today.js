/* ============ 3.235 Today UX: undo, focus that survives a redraw, keys on every tappable thing, larger touch areas ============ */
/* one undo toast for everything in Today that changes or takes away something */
function uxtUndo(msg,fn,ms){toastAct(msg,t('undo'),fn,ms||6000)}
/* takes back the copies made by «postpone»: the copies on the other day and the marks on the originals */
function uxtUnpp(fromK,ids,toK,had){const a=S.days[fromK],b=S.days[toK];if(!a||!b)return;const S_=new Set(ids),gone=new Set();
  b.tasks=b.tasks.filter(q=>{if(q.from===fromK&&S_.has(q.fromId)&&!(had&&had.has(q.id))){gone.add(q.id);return false}return true});
  a.tasks.forEach(o=>{if(S_.has(o.id)&&o.pp)o.pp=o.pp.filter(q=>!gone.has(q.id))});save();renderTasks();if(curView()==='cal')renderCal()}
/* a field that cannot be accepted: it shakes, takes the focus and stays marked until something is typed */
function uxtBad(el){if(!el)return;el.setAttribute('aria-invalid','true');const off=()=>{el.removeAttribute('aria-invalid');el.removeEventListener('input',off);el.removeEventListener('blur',off)};el.focus();
  el.addEventListener('input',off);el.addEventListener('blur',off);if(!apmRM())el.animate([{translate:'0'},{translate:'-6px'},{translate:'5px'},{translate:'-3px'},{translate:'0'}],{duration:320,easing:'ease-out'})}
/* a thing that has just moved shows where it went */
function uxtFlash(sel){const e=$(sel);if(!e||apmRM())return;e.animate([{scale:.9},{scale:1.04},{scale:1}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'})}
/* rows slide to their new place when fn() redraws the list */
function uxtFlip(sel,key,fn){const m=new Map(),still=apmRM();if(!still)$$(sel).forEach(e=>m.set(e.getAttribute(key),e.getBoundingClientRect().top));fn();if(still)return;const z=uiZoom();
  $$(sel).map(e=>[e,m.has(e.getAttribute(key))?(m.get(e.getAttribute(key))-e.getBoundingClientRect().top)/z:0]).forEach(([e,d])=>{if(Math.abs(d)>1&&Math.abs(d)<900)apmAnim(e,[{translate:`0 ${d}px`},{translate:'0 0'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'})})}

/* ---- a redraw keeps the focus, the caret and what was being typed ---- */
const UXT_ROW=['data-id','data-sid','data-p','data-lt','data-pk','data-hb','data-key','data-ts','data-c'];
function uxtSnap(root){let r=$(root);const a=document.activeElement;if(!r||!a||a===document.body||!r.contains(a))return null;
  /* the same task can sit in two lists of the page: look for it in the list it was in */
  const c=a.parentElement&&a.parentElement.closest('[id]');if(c&&c!==r&&r.contains(c)){r=c;root='#'+CSS.escape(c.id)}
  const s={root};if(a.isContentEditable){const g=getSelection();s.ce=g&&g.rangeCount&&a.contains(g.anchorNode)?g.anchorOffset:null;if(a.onblur)a.onblur()}
  else if(a.matches('input:not([type=checkbox]):not([type=radio]),textarea')){s.v=a.value;try{s.a=a.selectionStart;s.b=a.selectionEnd}catch(e){}}
  if(a.id){s.id=a.id;return s}
  const at=UXT_ROW.find(k=>{const q=a.closest('['+k+']');return q&&r.contains(q)}),row=at&&a.closest('['+at+']');
  if(row){s.at=at;s.row=row.getAttribute(at);s.ri=[...r.querySelectorAll('['+at+']')].indexOf(row);if(row===a)s.self=1}
  s.sub=a.matches('.subt input.in');const ds=[...a.attributes].filter(x=>/^data-/.test(x.name)&&x.name!=='data-tip').map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join('');
  s.sel=a.localName+(a.classList[0]?'.'+CSS.escape(a.classList[0]):'')+(row===a?'':ds);s.i=[...(row&&!s.self?row:r).querySelectorAll(s.sel)].indexOf(a);return s}
function uxtBack(s){if(!s)return;const now=document.activeElement;if(now&&now!==document.body&&now.isConnected)return;const r=$(s.root);if(!r)return;let el=null;uxtKeys();
  if(s.id)el=document.getElementById(s.id);
  else{let row=r;if(s.at){row=r.querySelector(`[${s.at}="${CSS.escape(s.row)}"]`);if(!row){if(s.v!=null||s.ce!=null)return;const R_=r.querySelectorAll('['+s.at+']');row=R_[Math.min(s.ri,R_.length-1)];if(!row)return}}
    if(s.sub){if(!s.v)return;const b=row.querySelector('.sadd');if(b)b.click();el=row.querySelector('.subt input.in')}else el=s.self?row:row.querySelectorAll(s.sel)[Math.max(0,s.i)]}
  if(!el)return;el.focus({preventScroll:true});
  if(s.v!=null&&'value'in el&&el.value!==s.v){el.value=s.v;try{el.setSelectionRange(s.a,s.b)}catch(e){}}
  if(s.ce!=null&&el.firstChild)try{getSelection().collapse(el.firstChild,Math.min(s.ce,el.firstChild.length||0))}catch(e){}}
function uxtKeep(name,get,set,root){let s=null;hookFn(name,get,set,'pre',()=>{try{s=uxtSnap(root)}catch(e){s=null}});hookFn(name,get,set,'post',()=>{const q=s;s=null;try{uxtBack(q)}catch(e){}})}

/* ---- two quick taps on a tick must not reach the row that slid under the finger ---- */
const UXT_T={id:null,at:0,x:0,y:0};
const UXT_TWICE='.task .ck,.mxit .ck,.pdl-tk .ck,.pda-r .ck,.missed .del,.ibit [data-a],.tk13lr button,#wkTasks .wktl2 button,.subt button,.mitem .del,#tBtns .btn';
document.addEventListener('click',e=>{if(!e.isTrusted||!e.detail)return;const b=e.target.closest&&e.target.closest(UXT_TWICE);if(!b){UXT_T.id=null;return}
  const row=b.closest('[data-id],[data-lt],[data-k],li,.tk13lr'),id=b.dataset.a&&b.closest('#tBtns')?b.dataset.a:(row&&(row.dataset.id||row.dataset.lt||row.dataset.k))||(row?row.textContent.slice(0,40):''),n=performance.now();
  if(UXT_T.id!=null&&UXT_T.id!==id&&n-UXT_T.at<380&&Math.hypot(e.clientX-UXT_T.x,e.clientY-UXT_T.y)<26){e.stopPropagation();e.preventDefault();return}
  UXT_T.id=id;UXT_T.at=n;UXT_T.x=e.clientX;UXT_T.y=e.clientY},true);

/* ---- everything that answers a tap also answers Enter and Space, and says it is a button ---- */
const UXT_TAP='#v-today .evchip,#v-today .pr,#v-today .pdl-h[data-tog],#v-today .pdl-chip,#v-today .pdl-tk .tx,#v-today .pdlb,#v-today .pdl-ev,#v-today .pda-r .tx,#v-today .kcard,#v-today .mxit>span,#v-today .tk3.nt,#v-today .mxtag,#v-today .tpr,#aydBox,#adhList .dh,#tsTap';
function uxtKeys(){$$(UXT_TAP).forEach(e=>{if(e._uxt||!e.onclick)return;e._uxt=1;if(!e.hasAttribute('role')&&!e.querySelector('button,a[href],input'))e.setAttribute('role','button');if(e.tabIndex<0)e.tabIndex=0})}
document.addEventListener('keydown',e=>{if((e.key!=='Enter'&&e.key!==' ')||e.ctrlKey||e.metaKey||e.altKey)return;const el=e.target;if(!el||!el.matches||!el.onclick||el.isContentEditable||!el.matches(UXT_TAP))return;e.preventDefault();if(!e.repeat)el.click()});
domIdle(uxtKeys);

/* ---- tasks ---- */
uxtKeep('renderTasks',()=>renderTasks,f=>{renderTasks=f},'#v-today');
/* the three small tools beside the title: a name, and pressed when on */
function uxtTools(){const set=(id,l,on)=>{const b=$(id);if(!b)return;if(b.title!==l){b.title=l;b.setAttribute('aria-label',l)}if(on!=null)b.setAttribute('aria-pressed',String(!!on));if(on!=null)b.classList.toggle('on',!!on)};
  set('#nowBtn',t('wn3.t'));set('#kanBtn',t('uxt.kan'),S.settings.tkKanban);set('#lightTg',t('lt3.s'),(S.days[todayKey()]||{}).light);
  const v=$('#vacBtn');if(v)v.setAttribute('aria-pressed',String(isVac(todayKey())));
  const d=$('#dlBtn'),o=$('#ltOpts');if(d&&o)d.setAttribute('aria-expanded',String(!o.hidden));
  const c=$('#taskCount');if(c&&c.textContent){const [a,b]=c.textContent.split('/').map(x=>x.trim());c.title=t('uxt.cnt',a,b);c.setAttribute('aria-label',c.title)}}
hookFn('renderTasks',()=>renderTasks,f=>{renderTasks=f},'post',()=>{try{uxtTools()}catch(e){}});
hookFn('renderLt',()=>renderLt,f=>{renderLt=f},'post',()=>{try{uxtTools()}catch(e){}});
/* pasting into a task's title brings the words only, on one line */
document.addEventListener('paste',e=>{const x=e.target&&e.target.closest&&e.target.closest('#tasks .tx[contenteditable]');if(!x||!e.clipboardData)return;const s=e.clipboardData.getData('text/plain');if(!s)return;e.preventDefault();document.execCommand('insertText',false,s.replace(/\s*\n\s*/g,' '))});
/* Escape: leaves the selection of tasks, then closes the deadline form */
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented||curView()!=='today'||$('.modal.on')||$('#ppPop'))return;
  if(UXT.selMode){UXT.sel.clear();UXT.selMode=false;renderTasks();return}
  const o=$('#ltOpts');if(o&&!o.hidden&&o.contains(document.activeElement)){$('#dlBtn').click();$('#dlBtn').focus()}});
/* a part that opens fades in from above; one that closes leaves before the redraw */
function uxtOpen(sel,open,draw){if(apmRM()){draw();return}if(open){draw();$$(sel).forEach((e,i)=>apmAnim(e,[{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:240,delay:Math.min(i,6)*22,fill:'backwards'}));return}
  const L_=$$(sel);if(!L_.length){draw();return}L_.forEach(e=>apmAnim(e,[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -6px'}],{duration:110,fill:'forwards'}));setTimeout(draw,105)}
/* a short explanation under the thing that was tapped (on a phone there is no pointer to rest on it) */
function uxtNote(el,s){const r=el.getBoundingClientRect(),p=qPopAt(`<div class="uxtnote">${esc(s).replace(/\n/g,'<br>')}</div>`,r.left+r.width/2,r.bottom+2,'aymenu');if(p)p.setAttribute('role','status')}

/* ---- the day line ---- */
uxtKeep('pdlRender',()=>pdlRender,f=>{pdlRender=f},'#pdlCard');
/* never redrawn while a finger or a dragged task is on it: the redraw waits for the release */
const UXTH={down:false,drag:false,due:false,tm:0};
{const _p=pdlRender;pdlRender=function(){if(UXTH.down||UXTH.drag){UXTH.due=true;return}UXTH.due=false;return _p.apply(this,arguments)}}
function uxtFree(){clearTimeout(UXTH.tm);UXTH.down=false;if(!UXTH.drag&&UXTH.due)pdlRender()}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#pdlCard')){clearTimeout(UXTH.tm);UXTH.down=true}},true);
document.addEventListener('pointerup',()=>{if(UXTH.down){clearTimeout(UXTH.tm);UXTH.tm=setTimeout(uxtFree,90)}},true);
document.addEventListener('pointercancel',()=>{if(UXTH.down)uxtFree()},true);
/* the tap itself draws at once */
document.addEventListener('click',()=>{if(UXTH.down){clearTimeout(UXTH.tm);UXTH.down=false;if(UXTH.due)setTimeout(()=>{if(UXTH.due)pdlRender()},0)}},true);
document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('#pdlCard'))UXTH.drag=true},true);
['drop','dragend'].forEach(n=>document.addEventListener(n,()=>{if(UXTH.drag){UXTH.drag=false;setTimeout(uxtFree,0)}},n==='dragend'));
/* a coloured piece of the day, or a brick of the wall, says what it is when tapped */
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('#v-today .dtl .bar i,#v-today .pdl-bar i,#v-today .wall .brick');if(!x||x.onclick)return;const s=x.title||x.dataset.tip||'';if(s)uxtNote(x,s)});

/* ---- prayers ---- */
uxtKeep('renderPrayers',()=>renderPrayers,f=>{renderPrayers=f},'#prayers');
/* names for the prayers, and an answer for one whose time has not come */
hookFn('renderPrayers',()=>renderPrayers,f=>{renderPrayers=f},'post',()=>{const K_=['fajr','sunrise','dhuhr','asr','maghrib','isha'],dk=todayKey();$$('#prayers .pr').forEach((e,i)=>{const k=K_[i];if(!k||k==='sunrise')return;const tm=(e.querySelector('span:last-child')||{}).textContent||'';
  if(e.dataset.pk){const st=prxStatus(dk,k);e.setAttribute('aria-label',t('uxt.prPast',t('pr.'+k),tm,st==='on'||st==='auto'?t('pl.on'):st==='late'||st==='miss'?t('pl.'+st):t('uxt.prNo')))}
  else e.onclick=()=>toast(t('uxt.prSoon',t('pr.'+k),tm))})});

/* «all to tomorrow» and «to another day» sit on one line */
hookFn('uxTmBtn',()=>uxTmBtn,f=>{uxTmBtn=f},'post',()=>{const b=$('#uxTmAll'),c=$('#dmvBtn');if(!b||!c)return;let r=$('#uxtKRow');if(!r){r=document.createElement('div');r.id='uxtKRow';r.className='uxtkrow';b.before(r)}if(b.parentNode!==r)r.append(b);if(c.parentNode!==r)r.append(c)});

/* ---- timer ---- */
/* the state before a switch or a stop, to go back to: the day's sessions and the running session */
function uxtTimerSnap(){const T=S.timer,ks=[...new Set([todayKey(),keyOf(T.start||Date.now())])],D=ks.map(k=>[k,((S.days[k]||{}).sessions||[]).map(x=>({...x}))]),old={mode:T.mode,start:T.start,cat:T.cat,proj:T.proj,task:T.task};
  return()=>{D.forEach(([k,L_])=>{day(k).sessions=L_});Object.assign(S.timer,old,{brkStart:null});save();renderCatChips();renderTimerBtns();renderTimer();renderGlass();renderLog()}}
/* a stop pressed by mistake: «undo» joins the toast that already says the session ended */
var UXT_ST={back:null,ms:0};
function uxtStopped(shown){const f=UXT_ST.back;UXT_ST.back=null;if(!f)return;const e=shown&&$('#toasts').lastElementChild;if(!e||!e.classList.contains('act')){uxtUndo(t('uxt.stopped',fmtHM(UXT_ST.ms)),f,7000);return}
  const b=document.createElement('button');b.className='btn sm ghost';b.textContent=t('undo');b.onclick=()=>{e.remove();f()};e.append(b)}
/* the two parts under the timer (break length, activity by hand) open and close with a movement; Escape closes them */
function uxtPop(sel,on,btn){const p=$(sel),b=$(btn);if(!p)return;if(b)b.setAttribute('aria-expanded',String(!!on));if(p._uxa){try{p._uxa.cancel()}catch(e){}p._uxa=null}
  if(on){p.classList.add('on');if(!apmRM())apmAnim(p,[{opacity:0,translate:'0 -10px',scale:.97},{opacity:1,translate:'0 0',scale:1}],{duration:260});return}
  if(!p.classList.contains('on'))return;if(apmRM()){p.classList.remove('on');return}
  const a=p._uxa=apmAnim(p,[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -8px'}],{duration:130,fill:'forwards'});if(!a){p.classList.remove('on');return}/* a timer, not onfinish: a page that is not painted never finishes an animation */setTimeout(()=>{if(p._uxa!==a)return;p.classList.remove('on');p._uxa=null;a.cancel()},130)}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented||curView()!=='today'||$('#ppPop'))return;
  [['#manPop','#manualBtn'],['#brkPop','#tBtns [data-a=brk]'],['#mediaPop','#mediaAddBtn']].forEach(([s,b])=>{const p=$(s);if(p&&p.classList.contains('on')&&!p.closest('.modal')){uxtPop(s,false,b);const x=$(b);if(x)x.focus({preventScroll:true})}})});
uxtKeep('renderLog',()=>renderLog,f=>{renderLog=f},'#sessLog');
uxtKeep('renderCatChips',()=>renderCatChips,f=>{renderCatChips=f},'#catChips');
uxtKeep('renderTTools',()=>renderTTools,f=>{renderTTools=f},'#tTools');
uxtKeep('renderTProj',()=>renderTProj,f=>{renderTProj=f},'#tProj');
/* the timer's buttons change with its state: the focus goes to the first of the new ones */
{let had=false;hookFn('renderTimerBtns',()=>renderTimerBtns,f=>{renderTimerBtns=f},'pre',()=>{const b=$('#tBtns');had=!!b&&b.contains(document.activeElement)});
 hookFn('renderTimerBtns',()=>renderTimerBtns,f=>{renderTimerBtns=f},'post',()=>{const b=$('#tBtns [data-a=brk]');if(b)b.setAttribute('aria-expanded','false');if(had&&(!document.activeElement||document.activeElement===document.body)){const x=$('#tBtns .btn');if(x)x.focus({preventScroll:true})}had=false})}
{const s=$('#tState');if(s)s.setAttribute('role','status');const m=$('#manualBtn');if(m)m.setAttribute('aria-expanded','false')}
/* the focus screen is a dialog: the focus goes in when it opens and comes back when it closes */
{const o=$('#deepOv');if(o){o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',t('dw.t'))}
 hookFn('deepStart',()=>deepStart,f=>{deepStart=f},'post',()=>{const x=$('#dpExit');if(x&&S.timer.deep)setTimeout(()=>x.focus({preventScroll:true}),30)});
 hookFn('deepEnd',()=>deepEnd,f=>{deepEnd=f},'post',()=>{const a=document.activeElement,x=$('#ttDeep');if(x&&(!a||a===document.body||a.closest('#deepOv')))x.focus({preventScroll:true})})}

/* ---- adhkar and tasbih ---- */
/* the dhikr just finished (a tap too many must not count on the next one), and the count before a «done» for its undo */
var ADHT={key:null,at:0,prev:{},nx:0};
uxtKeep('renderAdhkar',()=>renderAdhkar,f=>{renderAdhkar=f},'#adhList');
hookFn('renderAdhkar',()=>renderAdhkar,f=>{renderAdhkar=f},'post',()=>{$$('#adhSeg button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('on'))));const f=$('#adhFocusBtn');if(f)f.setAttribute('aria-pressed',String(!!S.adhFocus));uxtKeys()});
uxtKeep('renderTasbih',()=>renderTasbih,f=>{renderTasbih=f},'#tsBox');
{const p=$('#adhProg');if(p)p.setAttribute('role','status');const x=$('#adhClose');if(x){x.setAttribute('aria-label',t('uxt.close'));x.title=t('uxt.close')}}

/* ---- the inbox ---- */
uxtKeep('renderInbox',()=>renderInbox,f=>{renderInbox=f},'#ibBox');
uxtKeep('renderGoals',()=>renderGoals,f=>{renderGoals=f},'#glBox');
uxtKeep('renderMedia',()=>renderMedia,f=>{renderMedia=f},'#mediaList');
uxtKeep('renderTodayEv',()=>renderTodayEv,f=>{renderTodayEv=f},'#todayEv');

/* ---- the windows of Today are dialogs: the focus goes in when one opens and returns to where it was ---- */
function uxtDlg(id,key){const m=$(id),b=m&&m.firstElementChild;if(!b)return;b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');if(!b.hasAttribute('tabindex'))b.tabIndex=-1;b.style.outline='none';let was=false,from=null;
  new MutationObserver(()=>{const on=m.classList.contains('on');if(on===was)return;was=on;
    if(on){b.setAttribute('aria-label',t(key));const a=document.activeElement;from=a&&a!==document.body&&!m.contains(a)?a:null;if(!m.contains(a))b.focus({preventScroll:true})}
    else{const a=document.activeElement,f=from;from=null;if(f&&f.isConnected&&(!a||a===document.body||m.contains(a))&&!$('.modal.on'))f.focus({preventScroll:true})}}).observe(m,{attributes:true,attributeFilter:['class']})}
[['#adhSheet','uxt.adhW'],['#tsModal','set.tsb'],['#ibModal','ib.t'],['#planModal','plan.t'],['#glModal','gl.t'],['#wrModal','wr.t'],['#pjModal','pj.title'],['#mlogSheet','mlog.title']].forEach(a=>uxtDlg(...a));

/* ---- windows drawn again after each change (tomorrow, habits, what is left of the week) ---- */
/* the place in the list, what was typed and the field in use all stay */
function uxtRe(fn){const sc=()=>[$('#infoBox'),$('#infoBox .infob')].filter(Boolean),top=sc().map(e=>e.scrollTop),val={};
  $$('#infoBox .infob input[id],#infoBox .infob select[id]').forEach(e=>{if(e.type!=='checkbox')val[e.id]=e.value});
  const a=document.activeElement,id=a&&a.closest('#infoBox')?a.id:'';fn();
  Object.entries(val).forEach(([k,v])=>{const e=document.getElementById(k);if(e&&v&&e.value!==v){e.value=v;if(e.tagName==='SELECT'&&e.onchange)e.onchange()}});
  sc().forEach((e,i)=>{e.scrollTop=top[i]||0});if(id){const e=document.getElementById(id);if(e)e.focus({preventScroll:true})}}
function uxtLeftAgain(){if($('#infoModal').classList.contains('on')&&$('#infoBox .tk13lf,#infoBox .empty'))uxtRe(tk13LeftOpen)}
/* «moved» already shows a toast of its own: «undo» joins it instead of a second one */
function uxtMvUndo(fn){const e=$('#toasts').lastElementChild,f=()=>{fn();uxtLeftAgain()};if(!e||e.querySelector('button')){uxtUndo(t('uxt.moved'),f);return}
  const b=document.createElement('button');b.className='btn sm ghost';b.textContent=t('undo');b.onclick=()=>{e.remove();f()};e.classList.add('act');e.append(b)}
/* the inbox had a second row of buttons under its last one */
hookFn('renderInbox',()=>renderInbox,f=>{renderInbox=f},'post',()=>{const b=$('#ibSdy'),e=$('#ibBox .evact');if(b&&e&&b.parentElement!==e){const w=b.parentElement;e.prepend(b);if(w&&!w.children.length)w.hidden=true}});
uxtKeep('tdaTomorrow',()=>tdaTomorrow,f=>{tdaTomorrow=f},'#tmrPeek');
{const x=$('#mlogClose');if(x){x.setAttribute('aria-label',t('uxt.close'));x.title=t('uxt.close')}}
