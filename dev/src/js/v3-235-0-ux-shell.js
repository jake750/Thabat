/* ============ 3.235 the shared shell: windows, sheets, menus, pickers, notices, palette, questions, bar ============ */
/* One place knows which layer is on top: Escape, the phone's back button, the focus and Tab all ask it.
   kb = the last input was a key; mv = the finger moved since it touched the screen; dn = what the pointer went down on. */
const UXH={kb:false,mv:false,dn:null,from:new WeakMap(),key:new WeakMap(),q:[],tap:null,win:0,tog:null,eat:null};
const uxhOn=s=>{const e=$(s);return!!e&&e.classList.contains('on')};
const uxhZ=e=>+getComputedStyle(e).zIndex||0;
function uxhTop(not){let b=null,z=-1;$$('.modal.on,.sheet.on').forEach(m=>{if(m===not)return;const q=uxhZ(m);if(q>=z){z=q;b=m}});return b}
/* a layer with its own keys and its own back step lies over the windows (picture viewer, reader, player, lock, own lists, bar shortcuts) */
function uxhOwn(top){if(LOCKED||RPK.el||TPK.el||NLP.el||uxhOn('#prayModal')||uxhOn('#lbox')||$('#fpk')||$('.ckk.rec'))return true;const z=top?uxhZ(top):-1;return['#bkReader','#libPlayer','#deepOv'].some(s=>uxhOn(s)&&uxhZ($(s))>z)}
const UXH_KEEP=new Set(['setupModal','noteModal','wcModal','pinModal','tourModal']);   /* close by their own rules (first run, unsaved note, code) */
const UXH_CLOSE={cmdk:()=>cmdClose(),ltModal:()=>closeLt(),rvmModal:()=>rvmClose(),dayModal:()=>{$('#dayModal').classList.remove('on');try{dayModalDone()}catch(e){}},modal:()=>$('#mOk').click()};
function uxhClose(m){if(!m)return;const f=UXH_CLOSE[m.id];if(f)f();else if(m.classList.contains('sheet'))m.classList.remove('on');else uxSheetClose(m)}
function uxhMine(e){e.preventDefault();e.stopImmediatePropagation()}

/* ---- Escape: one layer for each press ---- */
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.isComposing||e.defaultPrevented)return;const m=uxhTop();
  if(typeof CPK!=='undefined'&&CPK){uxhMine(e);uxhCpkBack();return}
  if(TPK.el&&!RPK.el){uxhMine(e);uxhTpkBack();return}
  if(uxhOwn(m))return;
  if($('#ppPop')){uxhMine(e);closePP();return}
  if(!m||UXH_KEEP.has(m.id)||e.target.closest&&e.target.closest('#nfdIn,#wbsQ,#lpvNoteIn'))return;
  uxhMine(e);uxhClose(m)},true);
/* ---- the phone's back button: the same order; false = leave it to the older steps (folders, pages, leaving the app) ---- */
function uxhBack(){if(LOCKED||NLP.el)return false;
  if(RPK.el){rpkClose();return true}if(TPK.el){uxhTpkBack();return true}if(typeof CPK!=='undefined'&&CPK){uxhCpkBack();return true}
  const m=uxhTop();if(uxhOwn(m))return false;if($('#ppPop')){closePP();return true}
  if(!m||UXH_KEEP.has(m.id))return false;uxhClose(m);return true}
{const _tb=window.thabatBack;window.thabatBack=function(){try{if(uxhBack())return true}catch(e){console.error(e)}return _tb?_tb():false}}

/* ---- a window that opens lies above the open one, takes the focus, says what it is, and gives the focus back ---- */
function uxhKeyOf(el){if(!el||!el.closest)return null;if(el.id)return'#'+CSS.escape(el.id);const r=el.closest('[id]'),a=[...el.attributes].filter(x=>/^data-/.test(x.name)&&x.value&&x.value.length<60).map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join('');return r&&a?'#'+CSS.escape(r.id)+' '+el.tagName.toLowerCase()+a:null}
function uxhOpener(not){const a=document.activeElement;if(a&&a!==document.body&&!not.contains(a))return a;const p=APM.pt;if(!p||!p.el||performance.now()-p.t>1500||!p.el.closest)return null;const b=p.el.closest('button,a,input,select,[role=button],[tabindex],.btn,.link');return b&&!not.contains(b)?b:null}
function uxhBack2(el,key){const f=el&&el.isConnected&&el.getClientRects().length?el:key&&document.querySelector(key);if(!f||!f.getClientRects().length||f.disabled)return false;if(!UXH.kb&&MOB.matches&&/^(INPUT|TEXTAREA)$/.test(f.tagName))return false;try{f.focus({preventScroll:true})}catch(e){}return document.activeElement===f}
let uxhN=0;
function uxhName(m){const b=m.firstElementChild;if(!b)return;if(!b.hasAttribute('role'))b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');if(!b.hasAttribute('tabindex'))b.tabIndex=-1;
  if(b.hasAttribute('aria-label'))return;const h=b.querySelector('h1,h2,h3');if(h&&h.textContent.trim()){if(!h.id)h.id='uxhT'+(++uxhN);b.setAttribute('aria-labelledby',h.id)}else b.removeAttribute('aria-labelledby')}
function uxhOpened(m){const b=m.firstElementChild;if(!b)return;UXH.win=performance.now();const o=uxhOpener(m);UXH.from.set(m,o);UXH.key.set(m,uxhKeyOf(o));
  const u=uxhTop(m);if(u&&!UXH_KEEP.has(m.id)){const z=uxhZ(u);if(uxhZ(m)<=z)m.style.zIndex=z+1}
  uxhTstPlace();setTimeout(()=>{if(!m.classList.contains('on'))return;uxhName(m);const a=document.activeElement;if(m.contains(a)&&a!==b)return;
    if(m.id==='modal'){if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&!a.closest('.modal,.sheet'))return;$('#mOk').focus({preventScroll:true});return}   /* a notice does not take the keys from someone who is typing */
    if(uxhTop()===m)b.focus({preventScroll:true})},0)}
function uxhClosed(m){const o=UXH.from.get(m),k=UXH.key.get(m);UXH.from.delete(m);UXH.key.delete(m);UXH.win=performance.now();uxhTstPlace();
  setTimeout(()=>{if(!m.classList.contains('on'))m.style.zIndex=''},mdxMs()+20);
  setTimeout(()=>{if(m.classList.contains('on'))return;const a=document.activeElement;if(a&&a!==document.body&&a.isConnected&&!m.contains(a))return;const u=uxhTop();
    if(uxhBack2(o,k)&&(!u||u.contains(document.activeElement)))return;if(u&&u.firstElementChild){u.firstElementChild.focus({preventScroll:true});return}if(m.contains(a))a.blur()},0);
  if(m.id==='modal'&&UXH.q.length)setTimeout(uxhNext,360)}
{const mo=new MutationObserver(rs=>{const done=new Set();for(const r of rs){const m=r.target;if(done.has(m))continue;done.add(m);const was=/(^|\s)on(\s|$)/.test(r.oldValue||''),now=m.classList.contains('on');if(was!==now)try{now?uxhOpened(m):uxhClosed(m)}catch(e){console.error(e)}}});
 const watch=m=>{if(!m||m.nodeType!==1||m._uxh||!m.matches('.modal,.sheet'))return;m._uxh=1;mo.observe(m,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
   /* keys pressed inside a window stay there: 1–5, letters and arrows no longer reach the page behind (Escape, Tab and Ctrl keys go on) */
   if(m.matches('.modal')&&!UXH_KEEP.has(m.id)&&m.id!=='fcModal')m.addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(Escape|Tab|F\d+)$/.test(e.key))e.stopPropagation()})};
 $$('.modal,.sheet').forEach(watch);new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(n=>{watch(n);uxhMenuIn(n)}))).observe(document.body,{childList:true})}
/* new contents start at their top */
hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(){if(!uxhOn('#infoModal')){const b=$('#infoBox');if(b){b.style.scrollBehavior='auto';$('#infoModal').style.display='grid';b.scrollTop=0;$('#infoModal').style.display=''}}});

/* ---- Tab goes round inside the top layer ---- */
const UXH_FOC='button,a[href],input,select,textarea,summary,[tabindex],[contenteditable=""],[contenteditable=true]';
function uxhFoc(c){return[...c.querySelectorAll(UXH_FOC)].filter(e=>!e.disabled&&e.tabIndex>=0&&e.type!=='hidden'&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden')}
addEventListener('keydown',e=>{if(e.key!=='Tab'||e.ctrlKey||e.altKey||e.defaultPrevented)return;const m=uxhTop();if(uxhOwn(m)&&!TPK.el)return;const c=TPK.el||$('#ppPop')||m;if(!c||c.id==='noteModal')return;
  const L_=uxhFoc(c),a=document.activeElement;if(!L_.length){e.preventDefault();return}const i=L_.indexOf(a),out=!c.contains(a);
  if(out||e.shiftKey&&i<=0||!e.shiftKey&&i===L_.length-1){e.preventDefault();(e.shiftKey?L_[L_.length-1]:L_[0]).focus()}},true);

/* ---- what the pointer did: kb/mv/dn, a text selection that ends outside, a second tap that falls through ---- */
{let x=0,y=0;
 addEventListener('pointerdown',e=>{UXH.kb=false;UXH.dn=e.target;UXH.eat=null;uxhMenuDown(e)},true);
 addEventListener('keydown',e=>{if(!/^(Control|Shift|Alt|Meta)$/.test(e.key))UXH.kb=true},true);
 addEventListener('touchstart',e=>{const p=e.touches[0];x=p.clientX;y=p.clientY;UXH.mv=e.touches.length>1},{capture:true,passive:true});
 addEventListener('touchmove',e=>{if(UXH.mv)return;const p=e.touches[0];if(Math.hypot(p.clientX-x,p.clientY-y)>10)UXH.mv=true},{capture:true,passive:true})}
addEventListener('click',e=>{if(!e.isTrusted)return;const g=e.target;if(!g||!g.closest)return;
  if(e.detail){   /* a real pointer */
    if(g.matches('.modal,.sheet')&&UXH.dn!==g){uxhMine(e);return}   /* the press began inside the window (selecting text): the window stays */
    const p=UXH.tap,now=performance.now();UXH.tap={x:e.clientX,y:e.clientY,t:now};
    if(p&&now-p.t<340&&now-UXH.win<340&&UXH.win>=p.t-20&&Math.hypot(p.x-e.clientX,p.y-e.clientY)<24){uxhMine(e);return}}   /* the second tap of a double tap, after a window opened or closed under the finger */
  uxhMenuClick(e)},true);

/* ---- a second notice waits for the first ---- */
{const _au=alertUser;alertUser=function(a,b,c){if(uxhOn('#modal')){if($('#mT').textContent===a&&$('#mP').textContent===b||UXH.q.some(x=>x[0]===a&&x[1]===b))return;UXH.q.push([a,b,c]);return}return _au(a,b,c)}}
function uxhNext(){if(uxhOn('#modal')||!UXH.q.length)return;alertUser(...UXH.q.shift())}

/* ---- sheets on the phone: one drag for all of them ----
   The box follows the finger with «translate» (its own animations use «transform», so letting go never jumps); the page behind clears with it.
   A tall sheet opens at about half the screen: pulling its handle up opens it under the finger; a short quick flick closes. */
const UXD={b:null,m:null,y:0,x:0,d:0,base:0,lock:0,t:0,v:0,bg:null,tall:false};
const UXD_NO=new Set(['cmdk','noteModal','setupModal','pinModal']);
const uxdTr=(b,d)=>{b.style.translate=d?`0 ${d}px`:''};
function uxdBg(m,p){if(!UXD.bg)return;m.style.backgroundColor=p==null?'':`rgba(${UXD.bg[0]},${UXD.bg[1]},${UXD.bg[2]},${(UXD.bg[3]*(1-p)).toFixed(3)})`}
function uxdFull(b,on){b.style.transition='none';b.classList.toggle('uxfull',on);b.classList.toggle('uxhalf',!on)}
function uxdSwitch(b,on){const h0=b.offsetHeight;uxdFull(b,on);const h1=b.offsetHeight;if(on)apmAnim(b,[{translate:`0 ${h1-h0}px`},{translate:'0 0'}],{duration:380,easing:apmCurve('sheet')});
  else{uxdFull(b,true);const a=apmAnim(b,[{translate:'0 0'},{translate:`0 ${h0-h1}px`}],{duration:240,easing:apmCurve('out')});const end=()=>{uxdFull(b,false)};if(a)a.finished.then(end,end);else end()}}
function uxdStart(e){UXD.b=null;if(!MOB.matches||e.touches.length!==1)return;const b=e.currentTarget,m=b.parentElement,g=e.target;if(!m.classList.contains('on')||!g.closest)return;const grab=!!g.closest('.uxgrab');
  if(!grab){if(g.closest('input,textarea,select,[contenteditable],canvas,video,.hrs,.chips,.scrollx'))return;let s=g;while(s&&s!==b.parentElement){if(s.scrollTop>0)return;s=s.parentElement}}
  const p=e.touches[0];Object.assign(UXD,{b,m,y:p.clientY,x:p.clientX,d:0,base:0,lock:0,t:e.timeStamp,v:0,bg:null,grab,z:uiZoom()||1,h:0,half:b.classList.contains('uxhalf')})}
function uxdMove(e){if(!UXD.b)return;const p=e.touches[0],dy=(p.clientY-UXD.y)/UXD.z,dx=(p.clientX-UXD.x)/UXD.z,b=UXD.b;
  if(!UXD.lock){if(Math.abs(dy)<6&&Math.abs(dx)<6)return;if(Math.abs(dx)>Math.abs(dy)||dy<0&&!(UXD.grab&&UXD.half)){UXD.b=null;return}
    UXD.lock=1;UXD.y0=dy;const h0=b.offsetHeight;b.style.transition='none';if(UXD.grab&&UXD.half){uxdFull(b,true);UXD.base=b.offsetHeight-h0}UXD.h=h0;
    const c=getComputedStyle(UXD.m).backgroundColor.match(/[\d.]+/g);if(c&&perfTier()!=='lite')UXD.bg=[...c.map(Number),1].slice(0,4)}
  if(e.cancelable)e.preventDefault();const now=e.timeStamp,d=UXD.base+dy-UXD.y0,k=now-UXD.t;if(k>0)UXD.v=UXD.v*.4+(d-UXD.d)/k*.6;UXD.t=now;UXD.d=d;
  const s=d<0?-Math.sqrt(-d)*1.6:d;uxdTr(b,s);uxdBg(UXD.m,Math.max(0,Math.min(1,(d-UXD.base)/UXD.h)))}
function uxdEnd(e){const b=UXD.b,m=UXD.m;UXD.b=null;if(!b)return;
  if(!UXD.lock){if(UXD.grab&&e.type==='touchend'&&(b.classList.contains('uxhalf')||b.classList.contains('uxfull')))uxdSwitch(b,b.classList.contains('uxhalf'));return}
  const d=UXD.d,out=d-UXD.base,v=e.timeStamp-UXD.t>90?0:UXD.v,z0=d<0?-Math.sqrt(-d)*1.6:d;
  const rest=(to,after)=>{uxdBg(m);const a=apmAnim(b,[{translate:`0 ${z0}px`},{translate:`0 ${to}px`}],{duration:420,easing:apmCurve('snappy')});uxdTr(b,to);const end=()=>{uxdTr(b,0);if(after)after();setTimeout(()=>{b.style.transition=''},30)};if(a)a.finished.then(end,end);else end()};
  if(e.type==='touchend'&&(out>Math.min(110,UXD.h*.4)||v>.55&&out>18)){m.classList.add('uxhdrop');uxSheetClose(m);if(!m.classList.contains('on')){setTimeout(()=>{if(!m.classList.contains('on')||!m.classList.contains('mdxout')){uxdTr(b,0);uxdBg(m);b.style.transition='';m.classList.remove('uxhdrop')}},mdxMs()+30);return}m.classList.remove('uxhdrop')}
  if(UXD.base&&(v<-.35||d<UXD.base*.6&&v<.35))rest(0);else if(UXD.base)rest(UXD.base,()=>uxdFull(b,false));else rest(0)}
function uxdOn(m){const b=m.querySelector(':scope>.box');if(!b||UXD_NO.has(m.id)||b._uxd)return;b._uxd=1;b.addEventListener('touchstart',uxdStart,{passive:true});b.addEventListener('touchmove',uxdMove,{passive:false});b.addEventListener('touchend',uxdEnd,{passive:true});b.addEventListener('touchcancel',uxdEnd,{passive:true})}
$$('.modal.uxsheet').forEach(uxdOn);

/* ---- small menus: a second press on their button closes them; a touch outside only closes them ---- */
function uxhMenuIn(n){if(!n||n.id!=='ppPop')return;UXH.mb=uxhOpener(n)}
function uxhMenuDown(e){const p=$('#ppPop');UXH.tog=null;if(!p||p.contains(e.target))return;
  if(UXH.mb&&UXH.mb.contains(e.target))UXH.tog=UXH.mb;else if(e.pointerType==='touch'&&!(e.target.closest&&e.target.closest('nav.side,.navpill')))UXH.eat=e.target}
function uxhMenuClick(e){if(UXH.tog&&UXH.tog.contains(e.target)||UXH.eat){UXH.tog=UXH.eat=null;uxhMine(e);closePP()}}
/* Escape and back leave a picker with the value it had when it opened */
function uxhTpkBack(){const i=TPK.inp,v=TPK.v0;if(i&&i.value!==v){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}tpkClose()}
function uxhCpkBack(){const c=CPK;if(!c)return;if(c.hex!==c.start){cpkSet(c.start);clearTimeout(c.tm);c.tm=0;cpkSend('input')}closePP()}
/* notices: over the windows, and at the top of the phone while one is open (its buttons are at the bottom) */
function uxhTstPlace(){const b=$('#toasts');if(b)b.classList.toggle('uxhtop',MOB.matches&&!!uxhTop())}
