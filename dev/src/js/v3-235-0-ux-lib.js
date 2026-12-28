/* ============ v3.235.0 (prefix uxl): the library section, quality and smoothness of everything you tap in it (dev/lists/2026-12-21-ux-lib.md) ============ */
const UXL={pos:{},from:{},dir:0,depth:1,at:null,kb:false,ret:null,load:0,q:0};
/* what opens something in the library but is not a button */
const UXL_IT='#libBox :is([data-card],[data-folder],.lbl[data-play],[data-book],[data-ao],[data-rid],.lpvlc)';
const uxlCss=v=>CSS.escape(String(v));
const uxlLite=()=>document.documentElement.classList.contains('lite');
const uxlRtl=()=>document.documentElement.dir==='rtl';
const uxlSelf=el=>!!el.closest('.lshhero');            /* the card at the top of its own page opens nothing */
function uxlItems(){return $$(UXL_IT).filter(e=>!uxlSelf(e)&&e.offsetParent)}
function uxlName(el){const b=el.querySelector('b');return(b?b.textContent:'').trim()}
/* one motion helper: a short fade when the system asks for less motion */
function uxlMove(el,kf,ms,o){if(!el||!el.animate)return null;o=o||{};if(apmRM()||uxlLite()){const a=kf[0].opacity,b=kf[kf.length-1].opacity;if(a==null&&b==null)return null;return apmAnim(el,[{opacity:a??1},{opacity:b??1}],{duration:Math.min(ms,120),fill:o.fill||'none'})}
  return apmAnim(el,kf,{duration:ms,easing:o.ease?apmCurve(o.ease):undefined,delay:o.delay||0,fill:o.fill||(o.delay?'backwards':'none')})}
function uxlShake(el){uxlMove(el,[{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'translateX(-3px)'},{transform:'none'}],320,{ease:'out'})}
/* things that change place slide there: read, change, read, play */
function uxlFlip(els,change,key){const k=key||(x=>x),a=new Map(els().map(e=>[k(e),e.getBoundingClientRect()]));change();const z=uiZoom(),H=innerHeight;let n=0;
  els().forEach(e=>{const r=a.get(k(e));if(!r||n>14)return;const s=e.getBoundingClientRect(),x=(r.left-s.left)/z,y=(r.top-s.top)/z;if(Math.abs(x)+Math.abs(y)<1||s.top>H+80&&r.top>H+80)return;n++;uxlMove(e,[{transform:`translate(${x}px,${y}px)`},{transform:'none'}],340,{ease:'smooth'})})}
addEventListener('keydown',()=>{UXL.kb=true},true);addEventListener('pointerdown',()=>{UXL.kb=false},true);

/* ---- press: a card answers the finger at once and lets go when you scroll ---- */
{let p=null;const off=()=>{if(!p)return;const{el,a,s}=p;p=null;removeEventListener('pointermove',mv,true);if(a)a.cancel();uxlMove(el,[{transform:`scale(${s})`},{transform:'none'}],320,{ease:'bouncy'})},
  mv=e=>{if(p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>9)off()};
  document.addEventListener('pointerdown',e=>{if(e.button>0||!e.target.closest||apmRM())return;const el=e.target.closest(UXL_IT);if(!el||uxlSelf(el)||LORD.on)return;const b=e.target.closest('button,input,select,a,[role=button]');if(b&&b!==el&&el.contains(b))return;
    off();const s=el.matches('.lbl,[data-rid]')?.985:.965;p={el,s,x:e.clientX,y:e.clientY,a:uxlMove(el,[{transform:'none'},{transform:`scale(${s})`}],110,{ease:'out',fill:'forwards'})};addEventListener('pointermove',mv,true)},true);
  ['pointerup','pointercancel','dragstart','blur'].forEach(k=>addEventListener(k,off,true))}

/* ---- keyboard: Enter/Space open, the arrows walk, the menu key opens the item's menu ---- */
function uxlStep(it,key){const L=uxlItems(),i=L.indexOf(it);if(i<0)return null;if(key==='Home')return L[0];if(key==='End')return L[L.length-1];
  if(key==='ArrowLeft'||key==='ArrowRight')return L[i+((key==='ArrowLeft')===uxlRtl()?1:-1)]||null;
  const c=it.getBoundingClientRect(),d=key==='ArrowDown'?1:-1;let best=null,bs=1e9;L.forEach(x=>{if(x===it)return;const r=x.getBoundingClientRect(),dy=d>0?r.top-c.top:c.top-r.top;if(dy<6)return;const s=dy*3+Math.abs(r.left+r.width/2-c.left-c.width/2);if(s<bs){bs=s;best=x}});return best}
function uxlMenu(it,at){UXL.at=at||null;UXL.ret=it;const b=it.querySelector(':is(.lshm[data-lm],.lshm[data-bkm],.lshm[data-am])');
  if(b)b.click();else if(it.dataset.folder||/^f:/.test(it.dataset.card||'')){const f=lshGet(it.dataset.folder||it.dataset.card.slice(2));if(f)lshFolderMenu(it,f)}
  else if(/^d:/.test(it.dataset.card||''))lshItemMenu(it,{t:'d',id:it.dataset.card.slice(2)});
  else if(/^[fp]:/.test(it.dataset.ao||'')){const k=it.dataset.ao;auGroupMenu(it,k[0],k[0]==='f'?auF(k.slice(2)):auP(k.slice(2)))}
  const ok=!!$('#ppPop');UXL.at=null;return ok}
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||curView()!=='lib'||LORD.on)return;const it=e.target;if(!it.matches||!it.matches(UXL_IT))return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();(it.matches('[data-rid]')?it.querySelector('.aut')||it:it).click();return}
  if(e.key==='ContextMenu'||e.key==='F10'&&e.shiftKey){if(uxlMenu(it))e.preventDefault();return}
  if(/^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(e.key)){const n=uxlStep(it,e.key);if(n){e.preventDefault();n.focus();n.scrollIntoView({block:'nearest'})}else if(e.key==='ArrowUp'){const q=$('#lshQ')||$('#auQ');if(q){e.preventDefault();q.focus()}}}});
document.addEventListener('contextmenu',e=>{if(e.defaultPrevented||e.pointerType==='touch'||curView()!=='lib'||LORD.on||!e.target.closest)return;const it=e.target.closest(UXL_IT);if(!it||e.target.closest('input,textarea'))return;if(uxlMenu(it,{x:e.clientX,y:e.clientY}))e.preventDefault()});
/* the menus of this section: at the pointer for a right click; arrows, Home, End and Esc; the focus goes back to where it was */
const uxlMine=()=>curView()==='lib'||!!$('#libPlayer.on')||!!$('#bkReader.on');
{const _q=qPopAt;qPopAt=function(h,x,y,c){if(!uxlMine())return _q(h,x,y,c);const at=UXL.at,kb=UXL.kb,a=document.activeElement;UXL.at=null;if(at){x=at.x;y=at.y-10}if(a&&a!==document.body&&!a.closest('#ppPop'))UXL.ret=a;
    const p=_q(h,x,y,c);p.setAttribute('role','menu');if(document.fullscreenElement&&!document.fullscreenElement.contains(p))document.fullscreenElement.append(p);
    p.addEventListener('keydown',e=>{const L=[...p.querySelectorAll('button:not([disabled]),input,textarea')],i=L.indexOf(document.activeElement);
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePP();uxlBack();return}if(/TEXTAREA|INPUT/.test(e.target.tagName))return;
      const n=e.key==='ArrowDown'?L[i+1]||L[0]:e.key==='ArrowUp'?L[i-1]||L[L.length-1]:e.key==='Home'?L[0]:e.key==='End'?L[L.length-1]:null;if(n){e.preventDefault();e.stopPropagation();n.focus()}});
    if(kb)setTimeout(()=>{const b=p.isConnected&&p.querySelector('button.on,button');if(b)b.focus()},0);return p}}
function uxlBack(){const r=UXL.ret;UXL.ret=null;if(r&&r.isConnected)r.focus({preventScroll:true});else if(r){const k=uxlKey(r);if(k)uxlFocus(k)}}
document.addEventListener('keydown',e=>{const p=$('#ppPop');if(!p||!uxlMine()||p.contains(document.activeElement))return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){const b=p.querySelector('button');if(b){e.preventDefault();e.stopPropagation();b.focus()}}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePP()}},true);

/* ---- the same element after a redraw ---- */
const UXL_K=['card','folder','play','book','ao','rid','done','lm','bkm','am','lrm','fcover','aplay','up','dn','lpath','open','reveal','dl','course','lct','sc'];
function uxlKey(a){if(!a||!a.dataset)return'';if(a.id)return'#'+uxlCss(a.id);for(const k of UXL_K)if(a.dataset[k]!=null)return`${a.tagName.toLowerCase()}[data-${k}="${uxlCss(a.dataset[k])}"]`;return''}
function uxlFocus(k,sel){const a=document.activeElement;if(a&&a!==document.body)return;let el=null;try{el=$('#v-lib '+k)}catch(e){}if(!el)return;el.focus({preventScroll:true});if(sel&&el.setSelectionRange)try{el.setSelectionRange(sel[0],sel[1])}catch(e){}}

/* ---- around every drawing of the page: what was on the screen stays (pictures, focus, place), and a new page comes in from its side ---- */
$('main').addEventListener('scroll',()=>{if(curView()==='lib'&&!LIBX.q&&LNAV.cur!=null)UXL.pos[LNAV.cur]=$('main').scrollTop},{passive:true});
{const _g=lnavGo;lnavGo=function(d){UXL.dir=d;try{return _g(d)}finally{UXL.dir=0}}}
function uxlPre(){const box=$('#libBox'),st={vis:curView()==='lib',o:LNAV.cur};if(!box||!st.vis)return st;const a=document.activeElement;
  if(a&&a!==document.body&&a.closest('#v-lib')){st.foc=uxlKey(a);if(a.matches('input,textarea'))try{st.sel=[a.selectionStart,a.selectionEnd]}catch(e){}}
  st.im=new Map();box.querySelectorAll('img[data-th]').forEach(i=>{if(i.complete&&i.naturalWidth)st.im.set(i.dataset.th,i)});return st}
function uxlThumbs(box,im){if(im&&im.size)box.querySelectorAll('img[data-th]').forEach(n=>{const o=im.get(n.dataset.th);if(o&&!o.isConnected&&o.src.split('&r=')[0]===n.src.split('&r=')[0]){n.onerror=null;n.replaceWith(o)}})}
function uxlPost(st){const o=String(LIB.open||''),box=$('#libBox'),m=$('main');if(!box)return;uxlThumbs(box,st.im);uxlDeco(box);if(!st.vis||curView()!=='lib')return;
  const dp=$$('#lpath .lpseg').length;
  if(st.o!==undefined&&st.o!==o){const back=UXL.dir?UXL.dir<0:!o||dp<UXL.depth,top=back||UXL.dir?UXL.pos[o]||0:0,k=back&&UXL.from[o];if(!back&&st.foc)UXL.from[st.o]=st.foc;
    queueMicrotask(()=>{m.scrollTop=top;uxlEnter(back?-1:1);if(k)uxlFocus(k);else if(st.foc&&UXL.kb)uxlFocus('#lpBack')})}
  else if(st.foc)uxlFocus(st.foc,st.sel);
  UXL.depth=dp}
function uxlEnter(d){if(uxlLite())return;const H=innerHeight,x=(d>0)===uxlRtl()?-26:26,L=[];for(const e of $$(UXL_IT)){const r=e.getBoundingClientRect();if(r.top>H)break;if(r.bottom>0&&r.width)L.push(e);if(L.length>11)break}
  L.forEach((e,i)=>uxlMove(e,[{transform:`translateX(${x}px)`,opacity:0},{transform:'none',opacity:1}],300,{delay:Math.min(i,8)*26,ease:'smooth'}))}
{const _rl=renderLib;renderLib=function(...x){let st={};try{st=uxlPre()}catch(e){}const r=_rl(...x);try{uxlPost(st)}catch(e){console.error(e)}return r}}

/* ---- names, states and handlers for what was drawn ---- */
function uxlDeco(box){
  box.querySelectorAll('[data-card],[data-folder],.lbl[data-play],[data-book],[data-ao],[data-rid],.lpvlc').forEach(e=>{if(uxlSelf(e))return;const n=uxlName(e),s=e.querySelector('small'),d=e.classList.contains('done');
    e.tabIndex=0;e.setAttribute('role','link');if(n){e.setAttribute('aria-label',n+(s&&s.textContent.trim()?', '+s.textContent.trim():'')+(d?', '+t('lb.watched'):''));if(!e.title)e.title=n}
    const c=e.querySelector('[data-fcover]');if(c)c.setAttribute('aria-label',t('uxl.cover',n));const x=e.querySelector('[data-lrm]');if(x){x.setAttribute('role','button');x.tabIndex=0;x.setAttribute('aria-label',t('uxl.rmLater',n));x.onclick=ev=>{ev.stopPropagation();uxlLaterDel(x.dataset.lrm)};x.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();x.click()}}}
    e.querySelectorAll('[data-lm],[data-bkm],[data-am]').forEach(b=>{b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-label',t('uxl.more',n))});
    const k=e.querySelector('[data-done]');if(k){k.setAttribute('aria-pressed',String(d));k.setAttribute('aria-label',t('uxl.doneL',n));k.onclick=uxlDone}});
  ['lshMore','lshPcM','auFM','auPM'].forEach(i=>{const b=$('#'+i);if(b){b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-label',t('uxl.more',uxlName(b.closest('.lbbar')||box)))}});
  uxlHead(box);uxlSearchDeco();uxlFolds()}
/* watched: the row and its button change in the same moment, the rest of the page a little later */
function uxlDone(e){e.stopPropagation();const b=e.currentTarget,id=b.dataset.done,P=LIBS().prog,p=P[id]||(P[id]={p:0,d:0,at:Date.now()}),row=b.closest('.lbl');p.done=!p.done;p.at=Date.now();save();
  b.classList.toggle('on',p.done);b.setAttribute('aria-pressed',String(p.done));b.innerHTML=b.classList.contains('lbdone')?(p.done?'✓':'○'):lshDoneIn(p.done);b.title=t(p.done?'lb.watched':'lsh.notYet');
  if(row){row.classList.toggle('done',p.done);const i=row.querySelector('.lbpb i');if(i)i.style.width=(p.done?100:p.d?Math.min(100,p.p/p.d*100):0)+'%'}
  if(p.done)uxlMove(b.querySelector('i,svg')||b,[{transform:'scale(.3)'},{transform:'scale(1.35)'},{transform:'none'}],380,{ease:'out'});
  clearTimeout(UXL.dt);UXL.dt=setTimeout(()=>{if(curView()==='lib'&&!$('#libPlayer.on'))renderLib()},420)}
function uxlLaterDel(id){const L=lpvLater(),i=L.findIndex(x=>x.id===id);if(i<0)return;const it=L[i],el=$(`#v-lib .lpvlc[data-play="${uxlCss(id)}"]`),go=()=>{const k=lpvLater().indexOf(it);if(k>=0)lpvLater().splice(k,1);save();uxlFlip(()=>$$('#libBox .lpvlc'),()=>renderLib(),e=>e.dataset.play);
    toastAct(t('uxl.laterGone'),t('undo'),()=>{lpvLater().splice(Math.min(i,lpvLater().length),0,it);save();renderLib()},8000)};
  const a=el&&uxlMove(el,[{transform:'none',opacity:1},{transform:'scale(.85)',opacity:0}],150,{ease:'out',fill:'forwards'});if(a)a.onfinish=go;else go()}
/* pictures come in softly when they arrive */
$('#v-lib').addEventListener('load',e=>{const i=e.target;if(i.tagName==='IMG'&&i.dataset.th&&!i.dataset.uxl){i.dataset.uxl=1;uxlMove(i,[{opacity:0},{opacity:1}],220)}},true);
{const v=$('#v-lib');v.addEventListener('error',e=>{if(e.target.dataset)e.target.dataset.uxl=1},true)}

/* ---- the head: refresh, connection, the first wait ---- */
function uxlHead(box){const re=$('#lbRe'),st=box.querySelector('.lbst');const busy=LIB.busy||UXL.load>0;
  if(re){re.classList.toggle('uxlspin',busy);re.disabled=busy;re.setAttribute('aria-busy',String(busy));re.setAttribute('aria-label',t('lb.refresh'))}
  if(st){st.setAttribute('role','status');if(st.classList.contains('bad')){st.classList.add('uxltap');st.tabIndex=0;st.title=t('uxl.retry');st.onclick=()=>libLoad(true);st.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();libLoad(true)}}}}
  const h=box.querySelector('.lbhead'),any=(LIB.tree||[]).length>0;
  if(h&&any&&!busy&&!LIB.base&&LIB.err&&LIB.err!=='setup'&&!String(LIB.open||'').startsWith('au:')&&!$('#uxlOff'))h.insertAdjacentHTML('afterend',`<div class="uxloff" id="uxlOff"><span>${esc(t(ANDROID?'uxl.offT':'uxl.offPc'))}</span><button class="btn sm" id="uxlRt">${esc(t('uxl.retry'))}</button></div>`);
  const rt=$('#uxlRt');if(rt)rt.onclick=()=>libLoad(true);
  const em=box.querySelector('.lbempty');if(em&&busy&&LIBS().token)em.outerHTML=`<div class="lshgrid uxlsk" aria-hidden="true">${'<div><i></i><b></b><b></b></div>'.repeat(4)}</div>`}
{const _l=libLoad;libLoad=async function(...a){if(LIB.busy)return;UXL.load++;try{return await _l(...a)}finally{UXL.load--;const b=$('#libBox');if(b)uxlHead(b)}}}

/* ---- chapters fold and unfold with a movement, and from the keyboard ---- */
function uxlFolds(){$$('#libBox .lbch.lchtg').forEach(h=>{if(h.dataset.uxl)return;h.dataset.uxl=1;h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-expanded',String(!h.classList.contains('lchshut')));const m=h.querySelector('.lchm');if(m)m.setAttribute('aria-label',m.title);
    h.addEventListener('click',e=>{if(e.target.closest('.lchm'))return;e.stopImmediatePropagation();const run=()=>{const f=h.onclick;f.call(h,e);h.setAttribute('aria-expanded',String(!h.classList.contains('lchshut')))},rows=lchRows(h),after=()=>[...h.parentElement.children].filter(x=>x!==h&&h.compareDocumentPosition(x)&4&&!rows.includes(x)&&x.offsetParent).slice(0,12);
      if(h.classList.contains('lchshut')){uxlFlip(after,run);rows.slice(0,10).forEach((r,i)=>uxlMove(r,[{transform:'translateY(-12px)',opacity:0},{transform:'none',opacity:1}],260,{delay:i*22,ease:'smooth'}))}else uxlFlip(after,run)},true);
    h.addEventListener('keydown',e=>{if(e.target===h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();h.click()}})})}

/* ---- search ---- */
const UXL_N=new Map();function uxlNorm(s){let n=UXL_N.get(s);if(n===undefined){if(UXL_N.size>6000)UXL_N.clear();UXL_N.set(s,n=lshNorm(s))}return n}
function uxlSearchDeco(){const q=$('#lshQ');if(!q||q.dataset.uxl)return;q.dataset.uxl=1;q.setAttribute('aria-label',t('lsh.search'));q.setAttribute('enterkeyhint','search');
  q.insertAdjacentHTML('afterend',`<button class="uxlqx" id="uxlQx" aria-label="${esc(t('uxl.clear'))}" title="${esc(t('uxl.clear'))}" ${q.value?'':'hidden'}>✕</button>`);q.parentElement.insertAdjacentHTML('afterend','<p class="uxlcnt" id="uxlCnt" role="status"></p>');
  const clr=()=>{clearTimeout(UXL.q);LIBX.q=q.value='';renderLib();const n=$('#lshQ');if(n)n.focus({preventScroll:true})};$('#uxlQx').onclick=clr;
  q.oninput=()=>{$('#uxlQx').hidden=!q.value;clearTimeout(UXL.q);UXL.q=setTimeout(uxlFind,q.value?120:0)};
  q.onkeydown=e=>{if(e.key==='Escape'&&q.value){e.preventDefault();e.stopPropagation();clr()}else if(e.key==='Enter'){e.preventDefault();if(LIBX.q!==q.value){clearTimeout(UXL.q);uxlFind()}const f=q.value.trim()&&uxlItems()[0];if(f)f.click()}else if(e.key==='ArrowDown'){const f=uxlItems()[0];if(f){e.preventDefault();f.focus()}}};
  if(LIBX.q.trim())uxlHits()}
function uxlFind(){const q=$('#lshQ'),b=$('#lshBody');if(!q||!b)return;const was=LIBX.q.trim();LIBX.q=q.value;const s=q.value.trim();if(!s){if(was)renderLib();return}if(s===was)return;
  const im=new Map();b.querySelectorAll('img[data-th]').forEach(i=>{if(i.complete&&i.naturalWidth)im.set(i.dataset.th,i)});b.innerHTML=lshSearch(s);lshBindBody(b);uxlThumbs(b,im);try{lrnPaint();ldDecorate();bkCovers()}catch(e){}uxlDeco($('#libBox'));uxlHits();if(!was)$('main').scrollTop=0}
function uxlHits(){const s=LIBX.q.trim(),c=$('#uxlCnt'),b=$('#lshBody');if(!c||!b)return;const n=s?b.querySelectorAll('[data-card],[data-folder],.lbl[data-play],[data-book],.lbf').length:0;c.textContent=s&&n?t('uxl.hits',n):'';
  const nn=lshNorm(s);if(nn)b.querySelectorAll('[data-card]>b,[data-folder] b,.lbl .lbt b,.lbf>span').forEach(e=>{const x=e.firstChild;if(!x||x.nodeType!==3)return;const mp=lshNormMap(x.data),i=mp.n.indexOf(nn);if(i<0)return;const a=mp.map[i],z=(mp.map[i+nn.length-1]??a)+1,w=document.createElement('mark');w.className='uxlhl';w.textContent=x.data.slice(a,z);const tail=document.createTextNode(x.data.slice(z));x.data=x.data.slice(0,a);x.after(w,tail)});
  const no=b.querySelector('.uxlno');if(no)no.querySelector('button').onclick=()=>$('#uxlQx').click()}
function uxlNoHits(q){return`<div class="uxlno"><p class="muted">${esc(t('uxl.none',q))}</p><button class="btn sm">${esc(t('uxl.clear'))}</button></div>`}

/* ---- files: open, show in the folder, download; each says how it went ---- */
function uxlFileBtns(f){return LIB.via==='pc'?`<button class="btn sm" data-open="${f.id}">${t('lb.open')}</button><button class="btn sm ghost" data-reveal="${f.id}">📂</button>`:LIB.base?`<button class="btn sm" data-dl="${f.id}" data-n="${esc(f.n)}" data-s="${f.s}">⤓ ${t('lbx.dl')}</button>`:''}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#v-lib .lbf :is([data-open],[data-reveal],[data-dl])');if(!b)return;e.stopImmediatePropagation();e.preventDefault();if(b.getAttribute('aria-busy')==='true')return;const d=b.dataset;
  const end=()=>{b.removeAttribute('aria-busy');b.classList.remove('uxlspin2')};b.setAttribute('aria-busy','true');b.classList.add('uxlspin2');
  if(d.dl){Promise.resolve(libDownload(d.dl,d.n,+d.s)).finally(end);return}
  libFetch(libU('/open?'+(d.reveal?'folder=1&':'')+'id='+(d.open||d.reveal)),8000).then(r=>{if(r&&r.ok===false)throw 0;toast(t(d.reveal?'uxl.shown':'uxl.opened'))}).catch(()=>toast(t('uxl.openFail'))).finally(end)},true);
