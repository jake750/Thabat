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
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.isComposing||e.defaultPrevented||NLP.el)return;const w=$('#wntOv');if(w){uxhMine(e);w.remove();return}const m=uxhTop();
  if(typeof CPK!=='undefined'&&CPK){uxhMine(e);uxhCpkBack();return}
  if(TPK.el&&!RPK.el&&!(e.target.matches&&e.target.matches('.tpkin'))){uxhMine(e);uxhTpkBack();return}
  if(uxhOwn(m))return;
  if($('#ppPop')){uxhMine(e);closePP();return}
  if(!m||UXH_KEEP.has(m.id)||e.target.closest&&e.target.closest('#nfdIn,#wbsQ,#lpvNoteIn'))return;
  uxhMine(e);uxhClose(m)},true);
/* ---- the phone's back button: the same order; false = leave it to the older steps (folders, pages, leaving the app) ---- */
function uxhBack(){if(LOCKED||NLP.el)return false;const w=$('#wntOv');if(w){w.remove();return true}
  if(RPK.el){rpkClose();return true}if(TPK.el){uxhTpkBack();return true}if(typeof CPK!=='undefined'&&CPK){uxhCpkBack();return true}
  const m=uxhTop();if(uxhOwn(m))return false;if($('#ppPop')){closePP();return true}
  if(!m||UXH_KEEP.has(m.id))return false;uxhClose(m);return true}
{const _tb=window.thabatBack;window.thabatBack=function(){try{if(uxhBack())return true}catch(e){console.error(e)}return _tb?_tb():false}}

/* ---- a window that opens lies above the open one, takes the focus, says what it is, and gives the focus back ---- */
function uxhKeyOf(el){if(!el||!el.closest)return null;if(el.id)return'#'+CSS.escape(el.id);const r=el.closest('[id]'),a=[...el.attributes].filter(x=>/^data-/.test(x.name)&&x.value&&x.value.length<60).map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join('');return r&&a?'#'+CSS.escape(r.id)+' '+el.tagName.toLowerCase()+a:null}
function uxhOpener(not){const a=document.activeElement;if(a&&a!==document.body&&!not.contains(a))return a;const p=APM.pt;if(!p||!p.el||performance.now()-p.t>1500||!p.el.closest)return null;const b=p.el.closest('button,a,input,select,[role=button],[tabindex],.btn,.link');return b&&!not.contains(b)?!b.isConnected||b.closest('.pppop')?UXH.last&&performance.now()-UXH.last.t<1500?UXH.last.b:null:b:null}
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
 $$('.modal,.sheet').forEach(watch);new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(n=>{const made=n.nodeType===1&&!n._uxh;watch(n);if(made&&n._uxh&&n.classList.contains('on'))try{uxhOpened(n)}catch(e){console.error(e)}   /* made and opened in one go */
   uxhMenuIn(n)}))).observe(document.body,{childList:true})}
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
const uxhSay=(()=>{let el=null,n=0;return x=>{if(!el){el=document.createElement('div');el.className='uxhsay';el.setAttribute('aria-live','polite');document.body.append(el)}el.textContent=x+(n++%2?'\u00a0':'')}})();
const uxhItems=p=>uxhFoc(p).filter(e=>!/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName));
const uxhTyping=e=>!!(e&&e.matches&&e.matches('input,textarea,select,[contenteditable]'));
function uxhMenuIn(n){if(!n||n.id!=='ppPop')return;const o=uxhOpener(n);UXH.mb=o;UXH.mk=uxhKeyOf(o);UXH.my=o?o.getBoundingClientRect().top:null;UXH.ty='';
  const form=!!n.querySelector('input,textarea,select');if(o){o.setAttribute('aria-haspopup',form?'dialog':'menu');o.setAttribute('aria-expanded','true')}
  if(!n.hasAttribute('role')){n.setAttribute('role',form?'dialog':'menu');if(!form)n.querySelectorAll('button:not([role])').forEach(b=>b.setAttribute('role','menuitem'))}
  if(UXH.kb)setTimeout(()=>{if(!n.isConnected||n.contains(document.activeElement))return;const f=n.querySelector('.on:not([disabled])')||uxhFoc(n)[0];if(f&&f.focus)f.focus({preventScroll:true})},0)}
hookFn('closePP',()=>closePP,f=>{closePP=f},'pre',function(){const p=$('#ppPop');if(!p)return;const o=UXH.mb,k=UXH.mk,inn=p.contains(document.activeElement);UXH.mb=null;if(!o)return;o.setAttribute('aria-expanded','false');UXH.last={b:o,t:performance.now()};
  if(inn)setTimeout(()=>{const a=document.activeElement;if((!a||a===document.body)&&!$('#ppPop'))uxhBack2(o,k)},0)});
function uxhMenuDown(e){const p=$('#ppPop');UXH.tog=null;if(!p||p.contains(e.target))return;
  if(UXH.mb&&UXH.mb.contains(e.target))UXH.tog=UXH.mb;else if(e.pointerType==='touch'&&!(e.target.closest&&e.target.closest('nav.side,.navpill')))UXH.eat=e.target}
function uxhMenuClick(e){if(UXH.tog&&UXH.tog.contains(e.target)||UXH.eat){UXH.tog=UXH.eat=null;uxhMine(e);closePP()}}
addEventListener('touchend',e=>{if(UXH.eat&&e.target.closest&&e.target.closest('select,input')){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();UXH.eat=null}},{capture:true,passive:false});
/* a menu goes when the button it belongs to moves away under it, and when the page changes */
document.addEventListener('scroll',e=>{const p=$('#ppPop');if(!p||p.contains(e.target)||UXH.my==null||!UXH.mb||uxhTyping(document.activeElement)&&p.contains(document.activeElement))return;if(e.target.contains&&!e.target.contains(UXH.mb))return;if(!UXH.mb.isConnected||Math.abs(UXH.mb.getBoundingClientRect().top-UXH.my)>24)closePP()},{capture:true,passive:true});
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){if($('#ppPop')&&v!==curView())closePP()});
/* arrows (rows and columns), Home, End, first letters */
function uxhStep(L_,a,k){const i=L_.indexOf(a);if(k==='Home')return L_[0];if(k==='End')return L_[L_.length-1];if(i<0)return k==='ArrowUp'?L_[L_.length-1]:L_[0];const c=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},[x,y]=c(a),v=/Up|Down/.test(k),g=/Down|Right/.test(k)?1:-1;
  let b=null,q=1e9;L_.forEach(e=>{if(e===a)return;const [p,o]=c(e),m=(v?o-y:p-x)*g,s=Math.abs(v?p-x:o-y);if(m<5||!v&&s>12)return;const w=m+s*.6;if(w<q){q=w;b=e}});return b||(v?g>0?L_[0]:L_[L_.length-1]:null)}
function uxhLetter(list,txt,key){const now=performance.now();UXH.ty=now-(UXH.tt||0)<700?UXH.ty+key:key;UXH.tt=now;const w=AR_NORM(UXH.ty),same=/^(.)\1+$/.test(w)?w[0]:null,f=e=>AR_NORM(txt(e)).replace(/^[^\p{L}\p{N}]+/u,'');const m=list.filter(e=>f(e).startsWith(same||w));if(!m.length)return null;if(w.length===1||same){const a=list.indexOf(UXH.tl);const n=m.find(e=>list.indexOf(e)>a);UXH.tl=n||m[0];return UXH.tl}return UXH.tl=m[0]}
addEventListener('keydown',e=>{const p=$('#ppPop');if(!p||RPK.el||TPK.el||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.defaultPrevented)return;const a=document.activeElement,k=e.key;if(uxhTyping(a)&&(p.contains(a)||!a.closest('main,nav')))return;
  if(a&&a.getAttribute&&a.getAttribute('role')==='slider')return;const L_=uxhItems(p);let n=null;
  if(/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End)$/.test(k)){n=L_.length?uxhStep(L_,a,k):null}else if(k.length===1&&k!==' '){UXH.tl=a;n=uxhLetter(L_,x=>x.textContent,k)}else return;
  uxhMine(e);if(n){n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})}},true);
$('#fab').setAttribute('aria-haspopup','menu');

/* ---- own lists: Home, End, page keys, first letters; the field shows that it is open ---- */
hookFn('rpkOpen',()=>rpkOpen,f=>{rpkOpen=f},'post',function(s){if(RPK.el){s.classList.add('uxhopen');s.setAttribute('aria-expanded','true')}});
hookFn('rpkClose',()=>rpkClose,f=>{rpkClose=f},'pre',function(){const s=RPK.sel;if(s){s.classList.remove('uxhopen');s.setAttribute('aria-expanded','false')}});
function uxhRpkSay(){const b=RPK.el&&RPK.el.querySelector('.rpki.act .rpkt');if(b)uxhSay(b.textContent)}
addEventListener('keydown',e=>{if(!RPK.el||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,inQ=e.target.matches&&e.target.matches('.rpks');
  if(/^Arrow(Up|Down)$/.test(k)){setTimeout(uxhRpkSay,0);return}
  if(k==='PageDown'||k==='PageUp'||!inQ&&(k==='Home'||k==='End')){uxhMine(e);rpkMove({PageDown:8,PageUp:-8,Home:-1e6,End:1e6}[k]);uxhRpkSay();return}
  if(!inQ&&k.length===1&&k!==' '){uxhMine(e);const L_=[...RPK.el.querySelectorAll('.rpki:not([disabled])')];UXH.tl=L_.find(b=>+b.dataset.i===RPK.act);const b=uxhLetter(L_,x=>x.textContent,k);if(b){RPK.act=+b.dataset.i;rpkAct(true);uxhRpkSay()}}},true);

/* ---- time and date pickers ---- */
hookFn('tpkOpen',()=>tpkOpen,f=>{tpkOpen=f},'post',function(i){const el=TPK.el;if(!el)return;TPK.k='h';if(UXH.kb&&i.type==='time')uxhTimeCol('h');i.classList.add('uxhopen');el.querySelector('.rpkbox').setAttribute('role','dialog');const n=i.getAttribute('aria-label')||i.title;if(n)el.querySelector('.rpkbox').setAttribute('aria-label',n);
  el.querySelectorAll('.tpkc').forEach(c=>{c.setAttribute('role','group');c.setAttribute('aria-label',t(c.dataset.k==='h'?'tpk.hh':'tpk.mm'));c.querySelectorAll('.tpki:not([data-c="0"])').forEach(b=>b.setAttribute('aria-hidden','true'))});
  if(el.querySelector('.dpkg'))uxhDate(el);if(UXH.kb&&el.querySelector('.dpkg'))uxhDayFocus(TPK.day)});
hookFn('tpkClose',()=>tpkClose,f=>{tpkClose=f},'pre',function(){const i=TPK.inp,el=TPK.el;if(!i||!el)return;i.classList.remove('uxhopen');if(el.contains(document.activeElement)&&!MOB.matches)setTimeout(()=>{const a=document.activeElement;if((!a||a===document.body)&&i.isConnected)i.focus({preventScroll:true})},0)});
/* time by keys: up and down change the marked column (minutes by five, with Shift by one), left and right change the column, digits are typed, Enter ends */
function uxhTimeCol(k){if(!TPK.el)return;TPK.k=k;TPK.el.querySelectorAll('.tpkc').forEach(c=>c.classList.toggle('uxhcol',c.dataset.k===k))}
addEventListener('keydown',e=>{const el=TPK.el,i=TPK.inp;if(!el||!i||e.ctrlKey||e.metaKey||e.altKey)return;const g=e.target,k=e.key;if(g===i||g.matches&&g.matches('.tpkin'))return;
  if(i.type!=='time'){if(k.length===1&&k!==' ')uxhMine(e);return}
  const c=TPK.k||'h';if(k==='ArrowUp'||k==='ArrowDown'){uxhMine(e);uxhTimeCol(c);const v=/^\d\d:\d\d/.test(i.value)?i.value:tpkPad(new Date().getHours())+':00';let h=+v.slice(0,2),m=+v.slice(3,5),d=k==='ArrowDown'?1:-1;if(c==='h')h=(h+d+24)%24;else m=e.shiftKey?(m+d+60)%60:((d>0?Math.floor(m/5)+1:Math.ceil(m/5)-1)*5+60)%60;
    const n=tpkPad(h)+':'+tpkPad(m);tpkSet(n);el.querySelectorAll('.tpkd b').forEach((b,j)=>{b.textContent=n.split(':')[j]});tpkMark();tpkScroll(true);uxhSay(n)}
  else if(k==='ArrowLeft'||k==='ArrowRight'){uxhMine(e);uxhTimeCol(c==='h'?'m':'h');uxhSay(t(TPK.k==='h'?'tpk.hh':'tpk.mm'))}
  else if(k==='Enter'&&!(g.closest&&g.closest('button,[role=button]'))){uxhMine(e);tpkClose()}
  else if(/^\d$/.test(k)&&el.querySelectorAll('.tpkd b').length===2){e.stopImmediatePropagation();tpkTypeOpen(c==='h'?0:1)}   /* the digit itself lands in the box that has just opened */
  else if(k.length===1&&k!==' ')uxhMine(e)},true);
/* the arrows in the field itself move the open picker too */
document.addEventListener('input',e=>{const i=e.target,el=TPK.el;if(!el||i!==TPK.inp||!e.isTrusted)return;if(i.type==='time'){const v=/^\d\d:\d\d/.test(i.value)?i.value.split(':'):['--','--'];el.querySelectorAll('.tpkd b').forEach((b,k)=>{b.textContent=v[k]});tpkMark();tpkScroll(true)}else if(/^\d{4}-/.test(i.value)){TPK.ym=i.value.slice(0,7);tpkDPaint()}});
const uxhYm=(ym,n)=>{const [y,m]=ym.split('-').map(Number),d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+tpkPad(d.getMonth()+1)};
hookFn('tpkDPaint',()=>tpkDPaint,f=>{tpkDPaint=f},'post',function(){const el=TPK.el,i=TPK.inp;if(!el)return;const ym=TPK.ym,was=el._ym;el._ym=ym;const [y,m]=ym.split('-').map(Number),tk=todayKey(),mn=i.min||'',mx=i.max||'';
  const a=hijri(new Date(y,m-1,1,12)),b=hijri(new Date(y,m,0,12)),h=a.month===b.month?a.month+' '+a.year:a.year===b.year?a.month+' – '+b.month+' '+b.year:a.month+' '+a.year+' – '+b.month+' '+b.year,T=el.querySelector('.dpkt');T.innerHTML=`${esc(h)}<small>${esc(L().months[m-1]+' '+y)}</small>`;T.setAttribute('aria-live','polite');
  const p=el.querySelector('[data-a=prev]'),n=el.querySelector('[data-a=next]'),d=el.querySelector('[data-a=today]');if(p)p.disabled=!!mn&&ym<=mn.slice(0,7);if(n)n.disabled=!!mx&&ym>=mx.slice(0,7);if(d)d.disabled=!!mn&&tk<mn||!!mx&&tk>mx;
  el.querySelectorAll('.dpkd').forEach(c=>{const x=keyToDate(c.dataset.k);c.setAttribute('aria-label',hStr(x)+' — '+gStr(x));c.setAttribute('aria-pressed',c.classList.contains('on'));if(c.dataset.k===tk)c.setAttribute('aria-current','date');c.tabIndex=-1});
  const f=el.querySelector('.dpkd.on:not([disabled])')||el.querySelector('.dpkd.td:not([disabled])')||el.querySelector('.dpkd:not([disabled])');if(f){f.tabIndex=0;TPK.day=f.dataset.k}
  if(was&&was!==ym&&!apmRM()){const g=(ym>was)!==(document.documentElement.dir==='rtl')?1:-1;apmAnim(el.querySelector('.dpkg'),[{translate:g*26+'px 0',opacity:.15},{translate:'0 0',opacity:1}],{duration:260,easing:apmCurve('out')})}});
function uxhDayFocus(k){const el=TPK.el;if(!el||!k)return;if(k.slice(0,7)!==TPK.ym){TPK.ym=k.slice(0,7);tpkDPaint()}const b=el.querySelector(`.dpkd[data-k="${k}"]:not([disabled])`);if(!b)return;el.querySelectorAll('.dpkd[tabindex="0"]').forEach(x=>{x.tabIndex=-1});b.tabIndex=0;TPK.day=k;b.focus({preventScroll:true})}
function uxhDate(el){const g=el.querySelector('.dpkg');let hold=0,rep=false,x=0,y=0,mv=false;
  el.querySelectorAll('.dpkn').forEach(b=>{const stop=()=>{clearTimeout(hold);hold=0};b.addEventListener('pointerdown',e=>{if(e.button)return;rep=false;const go=()=>{if(!b.isConnected||b.disabled)return stop();rep=true;TPK.ym=uxhYm(TPK.ym,b.dataset.a==='next'?1:-1);tpkDPaint();hold=setTimeout(go,130)};hold=setTimeout(go,420)});
    ['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,stop));b.addEventListener('contextmenu',e=>e.preventDefault())});
  el.addEventListener('click',e=>{if(rep&&e.target.closest('.dpkn')){rep=false;uxhMine(e)}},true);   /* the click that ends a long press is not one more month */
  g.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;mv=true},{passive:true});
  g.addEventListener('touchend',e=>{if(!mv)return;mv=false;const p=e.changedTouches[0],dx=p.clientX-x;if(Math.abs(dx)<40||Math.abs(p.clientY-y)>Math.abs(dx)*.8)return;const b=el.querySelector(`[data-a=${(dx<0)!==(document.documentElement.dir==='rtl')?'next':'prev'}]`);if(b&&!b.disabled)b.click()},{passive:true});
  el.addEventListener('keydown',e=>{const c=e.target.closest('.dpkd');if(!c||e.ctrlKey||e.altKey||e.metaKey)return;const d=keyToDate(c.dataset.k),rtl=document.documentElement.dir==='rtl',w=(d.getDay()+6)%7,mon=n=>{const q=new Date(d.getFullYear(),d.getMonth()+n,1,12),z=new Date(q.getFullYear(),q.getMonth()+1,0).getDate();q.setDate(Math.min(d.getDate(),z));return q};
    const to={ArrowLeft:()=>addDays(d,rtl?1:-1),ArrowRight:()=>addDays(d,rtl?-1:1),ArrowUp:()=>addDays(d,-7),ArrowDown:()=>addDays(d,7),Home:()=>addDays(d,-w),End:()=>addDays(d,6-w),PageUp:()=>mon(e.shiftKey?-12:-1),PageDown:()=>mon(e.shiftKey?12:1)}[e.key];if(!to)return;e.preventDefault();e.stopPropagation();uxhDayFocus(dKey(to()))})}

/* ---- colour picker: arrows on the square and the strip, pasted codes, a wrong code is marked ---- */
hookFn('cpkOpen',()=>cpkOpen,f=>{cpkOpen=f},'post',function(){const c=CPK;if(!c)return;const p=c.p,sv=p.querySelector('.cpksv'),hu=p.querySelector('.cpkhue'),hx=p.querySelector('.cpkhex');
  [[sv,'uxh.sv'],[hu,'uxh.hue']].forEach(([e,k])=>{e.tabIndex=0;e.setAttribute('role','slider');e.setAttribute('aria-label',t(k));e.setAttribute('aria-valuemin','0');e.setAttribute('aria-valuemax',e===hu?'360':'100')});
  const val=()=>{if(!CPK)return;hu.setAttribute('aria-valuenow',Math.round(CPK.hsv.h));sv.setAttribute('aria-valuenow',Math.round(CPK.hsv.v*100));sv.setAttribute('aria-valuetext',CPK.hex)};val();
  const set=h=>{CPK.hsv=h;CPK.hex=cpkFromHsv(h.h,h.s,h.v);cpkPaint();val()},cl=v=>Math.max(0,Math.min(1,v));
  hu.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d||!CPK)return;e.preventDefault();e.stopPropagation();const h=CPK.hsv;set({...h,h:Math.max(0,Math.min(359.9,h.h+d*(e.shiftKey?20:4)))})});
  sv.addEventListener('keydown',e=>{const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d||!CPK)return;e.preventDefault();e.stopPropagation();const h=CPK.hsv,n=e.shiftKey?.15:.03;set({h:h.h,s:cl(h.s+d[0]*n),v:cl(h.v+d[1]*n)})});
  p.addEventListener('pointerup',val);hx.maxLength=20;hx.addEventListener('input',()=>{const v=hx.value.replace(/[^0-9a-f]/gi,'').slice(0,6);if(v!==hx.value)hx.value=v;const h=cpkHex(v);if(h&&CPK&&h!==CPK.hex)cpkSet(h,'hex');hx.toggleAttribute('data-bad',false)});
  hx.addEventListener('change',()=>{const ok=!!cpkHex(hx.value);hx.toggleAttribute('data-bad',!ok);hx.setAttribute('aria-invalid',!ok)})});

/* Escape and back leave a picker with the value it had when it opened */
function uxhTpkBack(){const i=TPK.inp,v=TPK.v0;if(i&&i.value!==v){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}tpkClose()}
function uxhCpkBack(){const c=CPK;if(!c)return;if(c.hex!==c.start){cpkSet(c.start);clearTimeout(c.tm);c.tm=0;cpkSend('input')}closePP()}
/* notices: over the windows, and at the top of the phone while one is open (its buttons are at the bottom) */
function uxhTstPlace(){const b=$('#toasts');if(b)b.classList.toggle('uxhtop',MOB.matches&&!!uxhTop())}

/* ---- short messages: they leave with a movement, the others slide to their new place, a finger can push one away ---- */
function uxhTstOut(el,dx){if(!el||el._gone)return;el._gone=true;const end=()=>{if(!el.isConnected)return;const L_=[...el.parentElement.children].filter(e=>e!==el&&!e._gone),a=L_.map(e=>e.getBoundingClientRect().top);el.remove();if(apmRM())return;const z=uiZoom()||1;L_.forEach((e,i)=>{const d=(a[i]-e.getBoundingClientRect().top)/z;if(Math.abs(d)>1)apmAnim(e,[{translate:`0 ${d}px`},{translate:'0 0'}],{duration:300,easing:apmCurve('snappy')})})};
  if(dx&&!apmRM()){el.style.pointerEvents='none';const a=apmAnim(el,[{translate:el.style.translate||'0 0',opacity:el.style.opacity||1},{translate:(dx>0?1:-1)*innerWidth+'px 0',opacity:0}],{duration:220,easing:'ease-out',fill:'forwards'});if(!a)return end();setTimeout(end,210);return}
  el.classList.add('ux8out');setTimeout(end,220)}
{const box=$('#toasts');box.setAttribute('role','status');box.setAttribute('aria-live','polite');let el=null,x=0,y=0,d=0,lx=0,lt=0,v=0,go=0;
 box.addEventListener('touchstart',e=>{el=e.touches.length===1?e.target.closest('.toast'):null;if(!el)return;x=lx=e.touches[0].clientX;y=e.touches[0].clientY;d=v=go=0;lt=e.timeStamp},{passive:true});
 box.addEventListener('touchmove',e=>{if(!el)return;const p=e.touches[0];d=p.clientX-x;if(!go){if(Math.abs(p.clientY-y)>10&&Math.abs(p.clientY-y)>Math.abs(d)){el=null;return}if(Math.abs(d)<8)return;go=1}v=(p.clientX-lx)/Math.max(1,e.timeStamp-lt);lx=p.clientX;lt=e.timeStamp;el.style.translate=d/(uiZoom()||1)+'px 0';el.style.opacity=Math.max(.2,1-Math.abs(d)/300)},{passive:true});
 const up=e=>{const n=el;el=null;if(!n||!go)return;if(e.timeStamp-lt>90)v=0;UXH.sw=performance.now();if(e.type==='touchend'&&(Math.abs(d)>84||Math.abs(v)>.5&&Math.abs(d)>24&&v*d>0)){uxhTstOut(n,d);return}const f=n.style.translate,o=n.style.opacity;n.style.translate=n.style.opacity='';apmAnim(n,[{translate:f,opacity:o},{translate:'0 0',opacity:1}],{duration:320,easing:apmCurve('snappy')})};
 box.addEventListener('touchend',up,{passive:true});box.addEventListener('touchcancel',up,{passive:true});
 box.addEventListener('click',e=>{if(e.isTrusted&&performance.now()-(UXH.sw||-1e4)<250)uxhMine(e)},true)}

/* ---- search everywhere: a close button on the phone, lines as a list, above the keyboard ---- */
{const i=$('#cmdIn');i.setAttribute('role','combobox');i.setAttribute('aria-controls','cmdRes');i.setAttribute('aria-expanded','true');i.setAttribute('aria-autocomplete','list');i.setAttribute('enterkeyhint','go');i.setAttribute('autocapitalize','off');i.spellcheck=false;$('#cmdRes').setAttribute('role','listbox');
 const x=document.createElement('button');x.type='button';x.id='uxhCmdX';x.textContent='✕';x.onclick=()=>cmdClose();i.after(x);
 const fit=()=>{const r=$('#cmdRes'),vv=window.visualViewport;if(!vv||!uxhOn('#cmdk'))return;const kb=MOB.matches&&vv.height<innerHeight-120;r.style.maxHeight=kb?Math.max(120,(vv.height+vv.offsetTop-r.getBoundingClientRect().top-14)/(uiZoom()||1))+'px':''};
 if(window.visualViewport)visualViewport.addEventListener('resize',()=>readSoon('uxhCmd',fit));
 hookFn('cmdOpen',()=>cmdOpen,f=>{cmdOpen=f},'post',function(){x.setAttribute('aria-label',t('uxh.close'));i.setAttribute('aria-label',t('cmd.ph'));i.setAttribute('enterkeyhint','go');$('#cmdRes').setAttribute('aria-label',t('cmd.ph'));readSoon('uxhCmd',fit)})}

/* ---- questions in the app's own window instead of the browser's ----
   Code all over the app asks with confirm() and prompt() and goes on with the answer in the same line, which only the browser can do.
   So the first run is told «no answer» (every caller stops there), the app's window asks, and the same press is made again with the answer ready.
   UXH_ASKN: callers that have already changed something before asking; they keep the browser's window, and so does everything that asks after waiting. */
const UXH_ASKN=['q2.ask','lxc.name'];
const UXH_DEL=['tr.emptyQ','rc.delQ','adh.delQ','bk2.delQ','evt.delQ','tsd.delQ','q8g.delQ','q8j.emptyQ','q8j.dropQ','q8j.oldQ','dk.dropAllQ','dkq.dropQ','tsm.dropDevQ','tsm.dropPcQ','pin.resetQ','lk.resetQ','sync.unlinkQ','hpl.stopQ','q8c.hlClrQ'];
function uxhRun(f){const was=UXH.re;UXH.re=()=>uxhRun(f);try{return f()}finally{UXH.re=was}}   /* something started from a list, not from a press */
function uxhAgain(){if(UXH.re)return UXH.re;const e=window.event;if(!e||!e.target||!/^(click|dblclick|contextmenu|keydown)$/.test(e.type))return null;const g=e.target,out=e.currentTarget===window||e.currentTarget===document;if(out&&(g===document||!g.isConnected))return null;
  const o={bubbles:true,cancelable:true,composed:true,view:window,ctrlKey:e.ctrlKey,shiftKey:e.shiftKey,altKey:e.altKey,metaKey:e.metaKey};return e.type==='keydown'?()=>g.dispatchEvent(new KeyboardEvent('keydown',{...o,key:e.key,code:e.code})):()=>g.dispatchEvent(new MouseEvent(e.type,{...o,clientX:e.clientX,clientY:e.clientY,button:e.button,detail:1}))}
function uxhAskWin(kind,msg,val,done){let m=$('#uxhAsk');if(!m){m=document.createElement('div');m.className='modal';m.id='uxhAsk';m.innerHTML='<div class="box infobox uiabox"></div>';document.body.append(m);m.addEventListener('click',e=>{if(e.target===m&&!(m._i&&m._i.value!==m._v))m.classList.remove('on')})}
  const b=m.firstElementChild,pr=kind==='prompt',del=!pr&&UDO_KEYS.concat(UXH_DEL).some(k=>udoRe(k).test(msg)),num=pr&&/^\d+([.,]\d+)?$/.test(val);b.removeAttribute('aria-label');
  b.innerHTML=`<h2 class="uxhq">${esc(msg)}</h2>${pr?`<input class="in uia-in" id="uxhIn" dir="auto" autocomplete="off" enterkeyhint="done"${num?' inputmode="decimal"':''} value="${esc(val)}">`:''}<div class="uxhr"><button class="btn sm ghost" id="uxhNo">${esc(t('lt.cancel'))}</button><button class="btn pri${del?' uxhdel':''}" id="uxhYes">${esc(t(pr?'pdl.save':del?'uxh.del':'uxh.yes'))}</button></div>`;
  const i=$('#uxhIn'),yes=$('#uxhYes');if(i)i.setAttribute('aria-label',msg);m._i=i;m._v=val;m.classList.add('on');
  yes.onclick=()=>{const v=pr?i.value:true;m.classList.remove('on');setTimeout(()=>done(v),0)};$('#uxhNo').onclick=()=>m.classList.remove('on');
  if(i){i.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();yes.click()}};i.focus({preventScroll:true});i.select()}else(del?$('#uxhNo'):yes).focus({preventScroll:true})}
{const nat={confirm:window.confirm,prompt:window.prompt},no={confirm:false,prompt:null};let ans=null,busy=false;const skip=new Set();
 const ask=kind=>function(msg,val){msg=String(msg==null?'':msg);val=val==null?'':String(val);const old=()=>nat[kind].call(window,msg,val);
  if(ans&&ans.i<ans.L.length&&ans.L[ans.i].m===msg)return ans.L[ans.i++].v;
  try{if(skip.has(msg)||document.readyState!=='complete'||uxhOn('#lockOv')||UXH_ASKN.some(k=>udoRe(k).test(msg)))return old();
   if(kind==='confirm'){if(!S.settings.askDel&&UDO_KEYS.some(k=>udoRe(k).test(msg)))return old();const A=S.settings.askSkip||{};if(ASK_SOFT.some(k=>A[k]&&udoRe(k).test(msg)))return old()}
   if(busy)return no[kind];const again=uxhAgain();if(!again)return old();const L_=ans?ans.L.slice():[];busy=true;setTimeout(()=>{busy=false},0);
   uxhAskWin(kind,msg,val,v=>{const run=l=>{ans={L:l,i:0};try{again()}finally{const n=ans.i;ans=null;return n}};L_.push({m:msg,v});const sk=kind==='confirm'&&ASK_SOFT.find(k=>udoRe(k).test(msg));if(sk){const C=ASK.cnt;C[sk]=(C[sk]||0)+1;if(C[sk]>=2)setTimeout(()=>toastAct(t('ask.never'),t('ask.ok'),()=>{(S.settings.askSkip||(S.settings.askSkip={}))[sk]=1;save();toast(t('ask.done'))},7000),60)}
     const n=run(L_);if(n<L_.length&&!uxhOn('#uxhAsk')){skip.add(msg);again();skip.delete(msg)}});
   return no[kind]}catch(e){console.error(e);return old()}};
 window.confirm=ask('confirm');window.prompt=ask('prompt')}

/* ---- the bar and the side rail ---- */
/* a press on the page that is open goes up smoothly instead of jumping; from far down it starts close enough to arrive soon */
function uxhTopTap(v){const m=$('main'),y=m.scrollTop;showView(v);if(y<40||apmRM()||m.scrollTop||curView()!==v)return;m.scrollTop=Math.min(y,innerHeight*2);if(m.scrollTop)m.scrollTo({top:0,behavior:'smooth'})}
function uxhNav(){const n=$('nav.side');if(n)n.setAttribute('aria-label',t('uxh.nav'));const f=$('#fab');if(f)f.setAttribute('aria-label',t('uxh.add'));
  const c=curView();$$('.navbtn[data-v]').forEach(b=>{if(b.dataset.v===c)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');if(MOB.matches)return;const l=b.dataset.v==='boards'?'nav.notes':'nav.'+b.dataset.v,k=KEYS.find(x=>x[1]===l),s=b.querySelector('span'),w=s?s.textContent.trim():'';if(!w)return;const x=k?w+'  ('+k[0]+')':w;if(b.dataset.tt)b.dataset.tt=x;else b.title=x;if(k)b.dataset.kh=k[0]})}
hookFn('showView',()=>showView,f=>{showView=f},'post',function(v){$$('.navbtn[data-v]').forEach(b=>{if(b.dataset.v===v)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})});
hookFn('applyI18n',()=>applyI18n,f=>{applyI18n=f},'post',function(){try{uxhNav()}catch(e){}});
hookFn('altHints',()=>altHints,f=>{altHints=f},'post',function(on){if(on)uxhNav()});
domIdle(()=>uxhNav());
/* arrows walk along the pages */
addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('nav.side .navbtn');if(!b||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;if(!/^(Arrow|Home$|End$)/.test(e.key))return;const L_=$$('nav.side .navbtn').filter(x=>x.getClientRects().length),n=uxhStep(L_,b,e.key);uxhMine(e);if(n)n.focus({preventScroll:true})},true);
/* one-letter shortcuts with an Arabic keyboard (the key itself is ا, ب…): by the place of the key; numbers on keyboards that need Shift for them */
function uxhKey(e){const c=e.code||'';if(/^Digit\d$/.test(c)&&!e.shiftKey)return c[5];if(e.key.length!==1||e.key.charCodeAt(0)<128)return null;if(/^Key[A-Z]$/.test(c))return c[3].toLowerCase();if(c==='Slash')return e.shiftKey?'?':'/';return null}

/* ---- pressing ---- */
/* Enter and Space press a button the way a finger does */
addEventListener('keydown',e=>{if(e.repeat||e.key!=='Enter'&&e.key!==' '||apmRM())return;const b=e.target;if(!b.matches||!b.matches('button,a.btn,[role=button]')||b.closest(BUB_SKIP))return;b._bubS=bubSq(b);bubRelease(b,true,1)},true);
/* −/+ beside a number: words beside them do not press «−»; holding goes on (the settings have their own) */
addEventListener('click',e=>{const l=e.target.closest&&e.target.closest('label');if(!l||e.target.closest('button,input,select,textarea,a'))return;const i=l.querySelector('.nsb')&&l.querySelector('input');if(!i)return;e.preventDefault();if(!MOB.matches)i.focus()},true);
{let hold=0,run=false;const mine=e=>{const b=e.target.closest&&e.target.closest('.nsb');return b&&!b.closest('#v-set,.uxsw,#tsBox')?b:null},stop=()=>{clearTimeout(hold);hold=0};
 addEventListener('pointerdown',e=>{run=false;const b=mine(e);if(!b||e.button)return;const go=()=>{if(!b.isConnected||b.disabled)return stop();run=true;b.click();hold=setTimeout(go,90)};stop();hold=setTimeout(go,430)},true);
 addEventListener('click',e=>{if(e.isTrusted&&run&&mine(e)){run=false;uxhMine(e)}},true);
 ['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,stop,true));
 addEventListener('pointermove',e=>{if(hold&&!mine(e))stop()},{capture:true,passive:true});addEventListener('contextmenu',e=>{if(mine(e))e.preventDefault()},true)}

/* the pointers of a first visit belong to their page: they go when it is left */
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){const w=$('#wntOv');if(w&&v!==curView())w.remove()});
