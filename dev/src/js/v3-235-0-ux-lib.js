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
  document.addEventListener('pointerdown',e=>{if(e.button>0||!e.target.closest||apmRM())return;const el=e.target.closest('#v-lib .lbf button')||e.target.closest(UXL_IT);if(!el||uxlSelf(el)||LORD.on)return;const b=e.target.closest('button,input,select,a,[role=button]');if(b&&b!==el&&el.contains(b))return;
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
const UXL_K=['card','folder','play','book','ao','rid','done','lm','bkm','am','lrm','fcover','aplay','up','dn','lpath','open','reveal','dl','course','lct','sc','ux6c','bkf','lh1lf','lh1g','ctx','d'];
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
    /* before the next paint, once every other pass is done: one layout, not two */
    (document.hidden?queueMicrotask:requestAnimationFrame)(()=>{if(String(LIB.open||'')!==o||curView()!=='lib')return;m.scrollTop=top;uxlEnter(back?-1:1);if(k)uxlFocus(k);else if(st.foc&&UXL.kb)uxlFocus('#lpBack')})}
  else if(st.foc)uxlFocus(st.foc,st.sel);
  UXL.depth=dp}
function uxlEnter(d){if(uxlLite())return;const H=innerHeight,x=(d>0)===uxlRtl()?-26:26,L=[];for(const e of $$(UXL_IT+',#libBox>:is(section,.lgban)')){const r=e.getBoundingClientRect();if(r.top>H)break;if(r.bottom>0&&r.width&&!L.some(p=>p.contains(e)))L.push(e);if(L.length>11)break}
  L.forEach((e,i)=>uxlMove(e,[{transform:`translateX(${x}px)`,opacity:0},{transform:'none',opacity:1}],300,{delay:Math.min(i,8)*26,ease:'smooth'}))}
{const _rl=renderLib;renderLib=function(...x){let st={};try{st=uxlPre()}catch(e){}const r=_rl(...x);try{uxlPost(st)}catch(e){console.error(e)}return r}}

/* ---- names, states and handlers for what was drawn ---- */
function uxlDeco(box){box.querySelectorAll('[data-reveal]:not([aria-label])').forEach(b=>{const n=b.parentElement.querySelector('span'),l=t('uxl.reveal',n&&n.firstChild?n.firstChild.textContent.trim():'');b.setAttribute('aria-label',l);b.title=l});
  box.querySelectorAll('[data-card],[data-folder],.lbl[data-play],[data-book],[data-ao],[data-rid],.lpvlc').forEach(e=>{if(uxlSelf(e))return;const n=uxlName(e),s=e.querySelector('small'),d=e.classList.contains('done');
    e.tabIndex=0;e.setAttribute('role','link');if(n){e.setAttribute('aria-label',n+(s&&s.textContent.trim()?', '+s.textContent.trim():'')+(d?', '+t('lb.watched'):''));if(!e.title)e.title=n}
    const c=e.querySelector('[data-fcover]');if(c)c.setAttribute('aria-label',t('uxl.cover',n));const x=e.querySelector('[data-lrm]');if(x){x.setAttribute('role','button');x.tabIndex=0;x.setAttribute('aria-label',t('uxl.rmLater',n));x.onclick=ev=>{ev.stopPropagation();uxlLaterDel(x.dataset.lrm)};x.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();x.click()}}}
    e.querySelectorAll('[data-lm],[data-bkm],[data-am]').forEach(b=>{b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-label',t('uxl.more',n))});
    const k=e.querySelector('[data-done]');if(k){k.setAttribute('aria-pressed',String(d));k.setAttribute('aria-label',t('uxl.doneL',n));k.onclick=uxlDone}});
  ['lshMore','lshPcM','auFM','auPM'].forEach(i=>{const b=$('#'+i);if(b){b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-label',t('uxl.more',uxlName(b.closest('.lbbar')||box)))}});
  uxlHead(box);uxlSearchDeco();uxlFolds();uxlAudio(box);
  const em=box.querySelector('#lshBody>.lshhint');if(em&&$('#lshAdd')&&!$('#uxlAd')&&/^f:/.test(LIB.open||'')){em.insertAdjacentHTML('afterend',`<button class="btn pri uxlad" id="uxlAd">＋ ${t('lsh.add')}</button>`);$('#uxlAd').onclick=()=>$('#lshAdd').click()}}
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
{const _l=libLoad;libLoad=async function(...a){if(LIB.busy)return;UXL.load++;const f=document.activeElement&&document.activeElement.id==='lbRe';try{return await _l(...a)}finally{UXL.load--;const b=$('#libBox');if(b)uxlHead(b);if(f&&curView()==='lib')uxlFocus('#lbRe')}}}
/* a filter, a chip or a button that draws its part of the page again stays the chosen one, so Tab goes on from it */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#libBox :is(button,[tabindex])');if(!b)return;const k=uxlKey(b),o=LIB.open;if(k)[0,250].forEach(ms=>setTimeout(()=>{if(curView()==='lib'&&LIB.open===o&&!$('.modal.on')&&!$('#uxlAk')&&!$('#ppPop'))uxlFocus(k)},ms))},true);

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

/* ---- asking inside the app: a name, a number, a longer note, or yes/no; works over the player in full screen ---- */
const uxlHost=()=>document.fullscreenElement&&document.fullscreenElement.tagName!=='VIDEO'?document.fullscreenElement:document.body;
function uxlOut(el,kf,ms,then){el.inert=true;const a=uxlMove(el,kf,ms,{ease:'out',fill:'forwards'}),end=()=>{el.remove();if(then)then()};if(a){a.onfinish=end;setTimeout(()=>{if(el.isConnected)end()},ms+250)}else end()}
function uxlDialog(html,run){const old=$('#uxlAk');if(old&&old._x)old._x(null);const back=document.activeElement&&document.activeElement!==document.body?document.activeElement:UXL.ret,el=document.createElement('div');el.id='uxlAk';el.className='uxlak';el.innerHTML=`<div class="uxlakb" role="dialog" aria-modal="true" aria-labelledby="uxlAkT">${html}</div>`;uxlHost().append(el);
  const box=el.firstElementChild,bk=uxlKey(back);uxlMove(el,[{opacity:0},{opacity:1}],160);uxlMove(box,[{transform:'scale(.86)',opacity:0},{transform:'none',opacity:1}],320,{ease:'bouncy'});
  return new Promise(ok=>{let done=false;const x=v=>{if(done)return;done=true;removeEventListener('keydown',key,true);el.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));el.removeAttribute('id');uxlOut(el,[{opacity:1},{opacity:0}],150);uxlMove(box,[{transform:'none'},{transform:'scale(.92)'}],150,{ease:'out',fill:'forwards'});
      if(back&&back.isConnected)back.focus({preventScroll:true});else if(bk)uxlFocus(bk);ok(v)};el._x=x;
    const key=e=>{if(!el.isConnected)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();x(null)}else if(e.key==='Tab'){uxlTrap(e,el)}else if(e.key==='Enter'&&el.contains(e.target)&&e.target.tagName!=='BUTTON'&&(e.target.tagName!=='TEXTAREA'||e.ctrlKey||e.metaKey)){e.preventDefault();e.stopImmediatePropagation();el.querySelector('#uxlAkY').click()}else if(el.contains(e.target))e.stopPropagation()};
    addEventListener('keydown',key,true);el.addEventListener('pointerdown',e=>{if(e.target===el)x(null)});el.querySelector('#uxlAkN').onclick=()=>x(null);run(el,x)})}
function uxlTrap(e,el){const L=[...el.querySelectorAll('button,input,textarea,select,a[href],[tabindex="0"]')].filter(b=>!b.disabled&&b.offsetParent);if(!L.length)return;const i=L.indexOf(document.activeElement);if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===L.length-1){e.preventDefault();e.stopPropagation();(e.shiftKey?L[L.length-1]:L[0]).focus()}}
/* o.multi a longer text, o.num digits, o.empty an empty answer is allowed, o.max */
function uxlAsk(title,val,o){o=o||{};val=val==null?'':String(val);const f=o.multi?`<textarea class="in" id="uxlAkI" rows="4" dir="auto" maxlength="${o.max||2000}">${esc(val)}</textarea>`:`<input class="in" id="uxlAkI" dir="auto" autocomplete="off" enterkeyhint="done" maxlength="${o.max||200}" ${o.num?'inputmode="numeric"':''} value="${esc(val)}">`;
  return uxlDialog(`<label id="uxlAkT" for="uxlAkI">${esc(title)}</label>${f}<p class="uxlake" id="uxlAkE" role="alert"></p><div class="uxlakr"><button class="btn sm ghost" id="uxlAkN">${t('cancel')}</button><button class="btn sm pri" id="uxlAkY">${t('pdl.save')}</button></div>`,(el,x)=>{const i=el.querySelector('#uxlAkI');i.focus();if(!o.multi)i.select();i.oninput=()=>{el.querySelector('#uxlAkE').textContent=''};
    el.querySelector('#uxlAkY').onclick=()=>{if(!o.empty&&!i.value.trim()){el.querySelector('#uxlAkE').textContent=t('uxl.need');uxlShake(i);i.focus();return}x(i.value)}})}
function uxlConfirm(q,yes){return uxlDialog(`<p id="uxlAkT">${esc(q)}</p><div class="uxlakr"><button class="btn sm ghost" id="uxlAkN">${t('cancel')}</button><button class="btn sm uxldng" id="uxlAkY">${esc(yes||t('lsh.delete'))}</button></div>`,(el,x)=>{el.querySelector('#uxlAkN').focus();el.querySelector('#uxlAkY').onclick=()=>x(true)}).then(v=>v===true)}

/* ---- the folder chooser and «add to the folder» ---- */
fpClose=function(){const e=$('#fpk');document.removeEventListener('keydown',fpKey,true);if(!e)return;e.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));e.removeAttribute('id');const b=e.firstElementChild;uxlMove(b,[{transform:'none'},{transform:MOB.matches?'translateY(60px)':'scale(.94)'}],170,{ease:'out',fill:'forwards'});uxlOut(e,[{opacity:1},{opacity:0}],170);const r=e._r;if(r&&r.isConnected)r.focus({preventScroll:true})};
{const _f=fpOpen;fpOpen=function(o){const a=document.activeElement,r=_f(o),e=$('#fpk');if(!e)return r;e._r=a&&a!==document.body?a:UXL.ret;$('#fpX').setAttribute('aria-label',t('cancel'));uxlMove(e.firstElementChild,[{transform:MOB.matches?'translateY(70px)':'scale(.9)'},{transform:'none'}],340,{ease:MOB.matches?'smooth':'bouncy'});
    e.addEventListener('keydown',ev=>{if(ev.key==='Tab')return uxlTrap(ev,e);if(ev.key!=='ArrowDown'&&ev.key!=='ArrowUp')return;const L=[...e.querySelectorAll('.fpi:not([disabled])')],i=L.indexOf(document.activeElement),n=ev.key==='ArrowDown'?L[i+1]||L[0]:i>0?L[i-1]:$('#fpQ')||L[L.length-1];if(n){ev.preventDefault();n.focus()}});
    if(!$('#fpQ')||MOB.matches){const b=e.querySelector('.fpi:not([disabled])');if(UXL.kb&&b)b.focus();else{e.firstElementChild.tabIndex=-1;e.firstElementChild.focus({preventScroll:true})}}return r}}
{const _p=lshPicker;lshPicker=function(f){const r=_p(f),box=$('#infoBox'),ok=$('#lshPOk'),q=$('#lshPQ');if(!ok||!q)return r;const had=box.querySelectorAll('[data-ref]:checked').length,n=()=>{const c=box.querySelectorAll('[data-ref]:checked').length;ok.textContent=t('pdl.save')+(c?' ('+c+')':'');ok.disabled=!c&&!had};n();
    const L=box.querySelector('.lshpick');L.addEventListener('change',n);L.insertAdjacentHTML('beforeend','<p class="muted uxlpn" role="status" hidden></p>');const no=L.querySelector('.uxlpn'),rows=[...L.querySelectorAll('.lshpc')].map(d=>({d,k:lshNorm(d.querySelector('summary b').textContent),v:[...d.querySelectorAll('.lshpv')].map(x=>({x,k:lshNorm(x.querySelector('span').textContent)}))}));
    q.oninput=()=>{const s=lshNorm(q.value.trim());let any=!s;rows.forEach(({d,k,v})=>{const own=k.includes(s);let hit=own;v.forEach(z=>{const m=own||z.k.includes(s);z.x.hidden=!m;if(m)hit=true});d.hidden=!hit;if(s)d.open=hit&&!own;if(hit)any=true});no.hidden=any;no.textContent=any?'':t('uxl.none',q.value.trim())};return r}}
{const _r=lshRate;lshRate=function(...a){const r=_r(...a),p=$('#ppPop');if(p){const L=[...p.querySelectorAll('[data-st]')],s=()=>L.forEach(b=>{b.setAttribute('aria-label',t('uxl.star',b.dataset.st));b.setAttribute('aria-pressed',String(b.classList.contains('on')))});s();L.forEach(b=>b.addEventListener('click',()=>{s();L.filter(x=>x.classList.contains('on')).forEach((x,i)=>uxlMove(x,[{transform:'scale(.6)'},{transform:'none'}],320,{ease:'bouncy',delay:i*30}))}))}return r}}

/* ---- selecting, dragging, arranging ---- */
{const _p=lselPaint;lselPaint=function(){const b=$('#lselBar'),n=b?LSEL.ids.size:-1,was=new Set($$('#v-lib .lselon')),r=_p(),c=$('#lselBar');
    if(b&&!b.isConnected){b.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));b.removeAttribute('id');document.body.append(b);uxlOut(b,[{transform:'translateX(-50%)',opacity:1},{transform:'translate(-50%,40px)',opacity:0}],180)}
    if(c&&!b){uxlMove(c,[{transform:'translate(-50%,46px)',opacity:0},{transform:'translateX(-50%)',opacity:1}],360,{ease:'bouncy'});$('#lselN').setAttribute('aria-live','polite')}
    if(LSEL.on)$$('#v-lib .ldable').forEach(e=>{const on=e.classList.contains('lselon');e.setAttribute('aria-selected',String(on));if(on&&!was.has(e)&&n>=0)uxlMove(e,[{transform:'scale(.95)'},{transform:'none'}],300,{ease:'bouncy'})});else $$('#v-lib [aria-selected]').forEach(e=>e.removeAttribute('aria-selected'));return r}}
{const _tb=window.thabatBack;window.thabatBack=function(){const a=$('#uxlAk');if(a&&a._x){a._x(null);return true}if($('#fpk')){fpClose();return true}if($('#ppPop')&&uxlMine()){closePP();return true}
    if($('#bkReader.on')&&$('#bkPanel')&&!$('#bkPanel').hidden){uxlPanX();return true}
    if(curView()==='lib'&&!$('.modal.on')&&!$('#bkReader.on')&&!$('#libPlayer.on')){if(LSEL.on){lselClear();return true}if(LORD.on){LORD.on=false;renderLib();return true}if(LIBX.q&&$('#uxlQx')){$('#uxlQx').click();return true}}return _tb?_tb():false}}
{const _h=ldHover;let last=null;ldHover=function(el){const g=_h(el),k=g&&g.el||null;if(k&&k!==last&&LDND.pt){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}last=k;return g}}
{const _l=ldLift;ldLift=function(...a){const r=_l(...a),g=$('#ldGhost');if(g)uxlMove(g,[{scale:'.6',opacity:0},{scale:'1',opacity:1}],280,{ease:'bouncy'});return r}}
{const _d=ldDo;ldDo=function(s,g){const r=_d(s,g);if(r&&g&&g.id&&!LSEL.batch)requestAnimationFrame(()=>{const k=uxlCss(g.id),e=$(`#libBox :is([data-folder="${k}"],[data-card="f:${k}"],[data-ao="f:${k}"],[data-ao="p:${k}"])`);if(e)uxlMove(e,[{transform:'none'},{transform:'scale(1.06)'},{transform:'none'}],420,{ease:'out'})});return r}}
{const _d=lordDecorate;lordDecorate=function(...a){const r=_d(...a);$$('#libBox .lordbtns [data-lmv]').forEach(b=>{const f=b.onclick,c=b.closest('.lorditem'),id=c&&lordId(c);if(!f||!id)return;b.onclick=e=>{const d=b.dataset.lmv;uxlFlip(()=>$$('#libBox .lorditem'),()=>f.call(b,e),lordId);const n=$$('#libBox .lorditem').find(x=>lordId(x)===id);if(!n)return;const q=n.querySelector(`[data-lmv="${d}"]`),z=q&&!q.disabled?q:n.querySelector('[data-lmv]:not([disabled])');if(z)z.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})}});return r}}

/* ---- the player ---- */
function uxlAfterClose(){clearTimeout(UXL.ct);UXL.ct=setTimeout(()=>{if(curView()==='lib'&&!$('#libPlayer.on')&&!$('#bkReader.on'))renderLib()},apmRM()?0:260)}
/* closing: the last picture shrinks away while the page behind it is made ready */
function uxlLeave(ov,shot){if(!ov||uxlLite()||apmRM())return null;const g=document.createElement('div');g.className=ov.className+' uxlgh';if(shot){const v=ov.querySelector('video'),w=v&&v.parentElement;if(w&&v.videoWidth)try{const c=document.createElement('canvas');c.width=Math.min(960,v.videoWidth);c.height=Math.round(c.width*v.videoHeight/v.videoWidth);c.getContext('2d').drawImage(v,0,0,c.width,c.height);c.className='uxlfr';w.append(c)}catch(e){}}
  const kids=[...ov.childNodes].filter(n=>n.id!=='toasts');return()=>{g.append(...kids);g.querySelectorAll('video').forEach(v=>v.remove());g.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));document.body.append(g);uxlOut(g,[{transform:'none',opacity:1},{transform:'scale(.92)',opacity:0}],220)}}
{const _p=libPlay;libPlay=function(id,...a){const o=$('#libPlayer'),was=!!(o&&o.classList.contains('on')),ae=document.activeElement;let f='';if(was&&o.contains(ae))f=ae.dataset.c?`[data-c="${ae.dataset.c}"]`:ae.id?'#'+uxlCss(ae.id):'';else if(!was)UXL.pr=ae&&ae.closest&&ae.closest('#v-lib')?uxlKey(ae):'';
    uxlFsToast(false);const r=_p(id,...a),ov=$('#libPlayer');uxlFsToast(!!ov&&document.fullscreenElement===ov);if(!ov||!ov.classList.contains('on')||!LIB.cur)return r;   /* the messages box is out while the player is drawn again */
    if(!was)uxlMove(ov,[{transform:'scale(.93)',opacity:0},{transform:'none',opacity:1}],300,{ease:'smooth'});try{uxlPlayer(ov,id)}catch(e){console.error(e)}
    const n=f&&ov.querySelector(f);if(n&&!n.disabled)n.focus({preventScroll:true});else if(!ov.contains(document.activeElement))(UXL.kb&&ov.querySelector('[data-c="pp"]')||ov).focus({preventScroll:true});return r}}
{const _c=libClose;libClose=function(){const ov=$('#libPlayer'),on=ov&&ov.classList.contains('on')&&!ov.classList.contains('lpvpip'),id=LIB.cur&&LIB.cur.id;uxlFsToast(false);let go=null;try{go=on?uxlLeave(ov,true):null}catch(e){}const r=_c();if(go)go();
    if(on&&curView()==='lib'){const s=id&&`.lbl[data-play="${uxlCss(id)}"]`,e=s&&$('#libBox '+s)||UXL.pr&&$('#v-lib '+UXL.pr);if(e)e.focus({preventScroll:!UXL.kb})}return r}}
function uxlPlayer(ov,id){const v=$('#lvV'),tl=$('#lpvTl'),vw=ov.querySelector('.lbvw');if(!v||!tl)return;ov.tabIndex=-1;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',libTitle(LIB.cur.n));
  const nm=(s,l)=>{const b=ov.querySelector(s);if(b){b.setAttribute('aria-label',l);b.title=l}};nm('#lvX',t('uxl.closeP'));nm('#lvFs',t('lpv.full'));
  ov.querySelectorAll('[data-lxr]').forEach(b=>b.setAttribute('aria-label',t('uxl.star',b.dataset.lxr)));
  /* waiting for the network, and what to do when it fails */
  vw.insertAdjacentHTML('beforeend','<div class="uxlbf" aria-hidden="true"><i></i></div>');let bt=0;const buf=on=>{clearTimeout(bt);if(on)bt=setTimeout(()=>{if(v.isConnected)ov.classList.add('uxlbuf')},250);else ov.classList.remove('uxlbuf')};ov.classList.remove('uxlbuf');buf(true);
  ['waiting','stalled','seeking'].forEach(k=>v.addEventListener(k,()=>{if(v.readyState<3)buf(true)}));['playing','canplay','seeked','loadeddata','error','emptied'].forEach(k=>v.addEventListener(k,()=>buf(false)));
  let last=0;v.addEventListener('timeupdate',()=>{if(v.currentTime)last=v.currentTime;const x=$('#uxlEr');if(x)x.remove()});
  v.addEventListener('error',()=>{if(!v.isConnected||!v.getAttribute('src'))return;const p=()=>last;if(!v.error||v.error.code<3)return uxlErr(vw,v,id,p);
    /* an unreachable PC also looks like an unknown format: ask it before offering to convert */
    libFetch(libU('/ping'),3000).catch(()=>{if(!v.isConnected||LIB.cur&&LIB.cur.id!==id)return;const c=$('#lcvBox');if(c)c.remove();uxlErr(vw,v,id,p)})});
  /* the timeline: the bar follows the finger, the file is asked for a new place at most eight times a second */
  tl.tabIndex=0;tl.setAttribute('role','slider');tl.setAttribute('aria-label',t('uxl.pos'));tl.setAttribute('aria-valuemin','0');
  const at=e=>{const r=tl.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))},say=()=>{const d=isFinite(v.duration)?v.duration:0;tl.setAttribute('aria-valuemax',Math.round(d));tl.setAttribute('aria-valuenow',Math.round(v.currentTime));tl.setAttribute('aria-valuetext',fmtTC(v.currentTime)+' / '+fmtTC(d))};say();tl.addEventListener('focus',say);v.addEventListener('seeked',say);v.addEventListener('loadedmetadata',say);
  const mvTip=tl.onpointermove;let sk=null,st=0;const put=()=>{st=0;if(sk!=null&&v.duration)v.currentTime=sk*v.duration};
  tl.onpointerdown=e=>{if(!v.duration||!isFinite(v.duration)||e.button>0)return;tl.setPointerCapture(e.pointerId);tl.classList.add('drag');const mv=ev=>{sk=at(ev);uxlTl(ov,sk);const c=$('#lpvTime');if(c)c.textContent=fmtTC(sk*v.duration)+' / '+fmtTC(v.duration);if(!st)st=setTimeout(put,120)};UXL.sk=true;mv(e);
    tl.onpointermove=ev=>{mv(ev);if(mvTip)mvTip(ev)};tl.onpointerup=tl.onpointercancel=()=>{clearTimeout(st);put();sk=null;UXL.sk=false;tl.classList.remove('drag');tl.onpointermove=mvTip;tl.onpointerup=tl.onpointercancel=null}};UXL.sk=false;
  /* speed: grows out of its button */
  const sp=ov.querySelector('[data-c="spd"]'),m=$('#lpvSpm');if(sp&&m){sp.setAttribute('aria-haspopup','menu');sp.setAttribute('aria-expanded','false');m.setAttribute('role','menu');const lb=()=>sp.setAttribute('aria-label',t('lpv.speed')+' '+(+v.playbackRate.toFixed(2))+'×');lb();v.addEventListener('ratechange',lb);
    new MutationObserver(()=>{const on=!m.hidden;sp.setAttribute('aria-expanded',String(on));if(on){uxlMove(m,[{transform:'scale(.7)',opacity:0},{transform:'none',opacity:1}],300,{ease:'bouncy'});if(UXL.kb)(m.querySelector('.on')||m.querySelector('button')).focus()}}).observe(m,{attributes:true,attributeFilter:['hidden']})}}
/* the played part and the knob: transform only, so they glide */
function uxlTl(ov,f,b){const p=ov.querySelector('.lpvplayed'),k=ov.querySelector('.lpvknob');if(p)p.style.transform=`scaleX(${f})`;if(k)k.style.transform=`translateX(${f*100}%)`;if(b!=null){const u=ov.querySelector('.lpvbuf');if(u)u.style.transform=`scaleX(${b})`}}
function uxlErr(vw,v,id,pos){if($('#uxlEr'))return;vw.insertAdjacentHTML('beforeend',`<div class="uxler" id="uxlEr" role="alert"><b>${esc(t('uxl.lost'))}</b><span>${esc(t('uxl.lostS'))}</span><button class="btn pri" id="uxlErR">${esc(t('uxl.retry'))}</button></div>`);
  const b=$('#uxlErR');b.onclick=async()=>{const p=pos();b.disabled=true;b.setAttribute('aria-busy','true');try{await libConnect()}catch(e){}if(!v.isConnected||!LIB.cur||LIB.cur.id!==id)return;const x=$('#uxlEr');if(!LIB.base){b.disabled=false;b.removeAttribute('aria-busy');uxlShake(x);return}
    if(x)x.remove();v.addEventListener('loadedmetadata',()=>{if(p)v.currentTime=p;v.play().catch(()=>{})},{once:true});v.src=libU('/f?id='+id);v.load()};b.focus({preventScroll:true})}
/* taps on the phone: one tap shows or hides the controls; a double tap on a side jumps ten seconds, and each further tap ten more */
const UXL_TP={at:0,side:0,n:0,t:0};
function uxlTap(x,vw,v,idle){const T=UXL_TP,now=Date.now(),side=x<.35?-1:x>.65?1:0,ov=$('#libPlayer');clearTimeout(T.t);
  if(side&&side===T.side&&now-T.at<(T.n?650:320)){T.n++;T.at=now;v.currentTime=Math.max(0,Math.min(v.duration||1e9,v.currentTime+side*10));lpvFlash((side<0?'−':'+')+T.n*10);const r=document.createElement('i');r.className='uxlrp '+(side<0?'l':'r');vw.append(r);uxlOut(r,[{opacity:.5,transform:'scale(.7)'},{opacity:0,transform:'scale(1.15)'}],420);return}
  T.at=now;T.side=side;T.n=0;if(idle||v.paused){lpvWake();return}if(side)T.t=setTimeout(()=>{if(!v.paused&&v.isConnected)ov.classList.add('lpvidle')},330);else ov.classList.add('lpvidle')}
/* keys of the player; true = handled here */
function uxlPlKey(e){const ov=$('#libPlayer'),v=$('#lvV'),a=e.target,k=e.key,m=$('#lpvSpm');if(!ov||!v||$('#uxlAk'))return!!$('#uxlAk');const eat=()=>{e.preventDefault();e.stopImmediatePropagation();return true};
  if(k==='Tab'){if(!$('#ppPop')&&!$('.modal.on')){lpvWake();uxlTrap(e,ov)}return true}
  if($('#ppPop'))return k!=='Escape'?/^(Arrow|Home|End|Enter| $)/.test(k):(closePP(),uxlBack(),eat());
  if(m&&!m.hidden){if(k==='Escape'){m.hidden=true;ov.querySelector('[data-c="spd"]').focus();return eat()}if(m.contains(a)&&/^Arrow/.test(k)){const L=[...m.querySelectorAll('button')],i=L.indexOf(a),n=L[i+({ArrowRight:1,ArrowLeft:-1,ArrowDown:4,ArrowUp:-4})[k]];if(n)n.focus();return eat()}}
  if((k===' '||k==='Enter')&&a.closest&&a.closest('button,a,[role=button]')&&ov.contains(a)){e.stopImmediatePropagation();lpvWake();return true}
  if(a.id==='lpvTl'&&isFinite(v.duration)){const d={ArrowLeft:-5,ArrowRight:5,ArrowDown:-5,ArrowUp:5,PageDown:-60,PageUp:60}[k],to=k==='Home'?0:k==='End'?v.duration-1:d!=null?v.currentTime+d:null;if(to!=null){v.currentTime=Math.max(0,Math.min(v.duration,to));lpvWake();return eat()}}
  const tb=a.closest&&a.closest('.lpvtabs [data-tab]');if(tb&&/^Arrow(Left|Right)$|^Home$|^End$/.test(k)){const L=[...ov.querySelectorAll('.lpvtabs [data-tab]')].filter(b=>b.offsetParent),i=L.indexOf(tb),n=k==='Home'?L[0]:k==='End'?L[L.length-1]:L[(i+((k==='ArrowLeft')===uxlRtl()?1:-1)+L.length)%L.length];n.click();const z=ov.querySelector(`.lpvtabs [data-tab="${n.dataset.tab}"]`);if(z)z.focus();return eat()}
  if(a.closest&&a.closest('#lpvBody')&&/^Arrow(Up|Down)$/.test(k)){const L=[...$('#lpvBody').querySelectorAll('button')].filter(b=>b.offsetParent&&!b.matches('.lpvnx,.lxchx')),i=L.indexOf(a),n=L[i+(k==='ArrowDown'?1:-1)];if(n){n.focus();n.scrollIntoView({block:'nearest'})}return eat()}
  return false}
/* the list beside the video keeps its place and its focus; a new tab slides in */
{const _s=lpvSide;UXL.tab={};lpvSide=function(...a){const b=$('#lpvBody'),id=LIB.cur&&LIB.cur.id,T=UXL.tab,ae=document.activeElement,k=b&&b.contains(ae)?uxlKey(ae):'';if(b&&T.k&&T.id===id)T[T.k]=b.scrollTop;const old=T.id===id?T.k:'',r=_s(...a),n=$('#lpvBody');if(!n)return r;if(T.id!==id)UXL.tab={};const N=UXL.tab;N.id=id;N.k=LPV.tab;
    if(old&&N[LPV.tab]!=null)n.scrollTop=N[LPV.tab];if(old&&old!==LPV.tab){const o=['les','notes','trx','later'],d=(o.indexOf(LPV.tab)-o.indexOf(old)>0)===uxlRtl()?-20:20;[...n.children].slice(0,2).forEach(c=>uxlMove(c,[{transform:`translateX(${d}px)`,opacity:0},{transform:'none',opacity:1}],240,{ease:'smooth'}))}
    $$('#libPlayer .lpvtabs [data-tab]').forEach(x=>x.tabIndex=x.classList.contains('on')?0:-1);const c=n.querySelector('.lpvli.cur,.lpvlr.cur .lpvlrp');if(c)c.setAttribute('aria-current','true');
    n.querySelectorAll('[data-del]').forEach(x=>{x.setAttribute('aria-label',t('uxl.rmNote',x.dataset.del));x.onclick=()=>{const w=lpvNoteOf(id),bd=w&&w.body;lpvDelMark(id,x.dataset.del,x.dataset.tx);lpvSide();lpvMarksPaint();if(w)toastAct(t('uxl.noteGone'),t('undo'),()=>{w.body=bd;w.updated=Date.now();save();try{renderNotes()}catch(e){}if(LIB.cur&&LIB.cur.id===id){lpvSide();lpvMarksPaint()}},8000)}});
    n.querySelectorAll('[data-lx]').forEach(x=>{const nm=uxlName(x.parentElement);x.setAttribute('aria-label',t('uxl.rmLater',nm));const f=x.onclick;x.onclick=e=>{const L=lpvLater(),i=L.findIndex(z=>z.id===x.dataset.lx),it=L[i];f.call(x,e);if(it)toastAct(t('uxl.laterGone'),t('undo'),()=>{lpvLater().splice(Math.min(i,lpvLater().length),0,it);save();if($('#lpvBody'))lpvSide()},8000)}});
    if(k&&!n.contains(document.activeElement)){let e=null;try{e=n.querySelector(k)}catch(_){}(e||$('#libPlayer .lpvtabs .on')||n).focus({preventScroll:true})}return r}}
/* messages stay visible while the player fills the screen */
function uxlFsToast(on){const T=$('#toasts'),h=$('#libPlayer');if(!T)return;if(on&&h&&h.classList.contains('on')&&!h.contains(T)){UXL.tp=T.parentElement;h.append(T)}else if(!on&&UXL.tp){UXL.tp.append(T);UXL.tp=null}}
document.addEventListener('fullscreenchange',()=>uxlFsToast(document.fullscreenElement===$('#libPlayer')&&!!document.fullscreenElement));

/* ---- recordings ---- */
function uxlAudio(box){box.querySelectorAll('[data-aplay]').forEach(b=>{const n=uxlName(b.closest('[data-rid]')||b),on=RCX.cur===b.dataset.aplay&&RCX.el&&!RCX.el.paused;b.dataset.uxln=n;b.setAttribute('aria-label',t(on?'uxl.pause':'uxl.play',n))});
  box.querySelectorAll('[data-aall]').forEach(b=>b.setAttribute('aria-label',t('uxl.play',uxlName(b.closest('[data-ao]')))));
  box.querySelectorAll('[data-up],[data-dn]').forEach(b=>{const f=b.onclick,row=b.closest('[data-rid]');if(!f||f.uxl||!row)return;const up=b.dataset.up!=null;b.setAttribute('aria-label',t(up?'lord.before':'lord.after')+': '+uxlName(row));const g=e=>{uxlFlip(()=>$$('#libBox .aurow'),()=>f.call(b,e),x=>x.dataset.rid);const n=$(`#libBox .aurow[data-rid="${uxlCss(row.dataset.rid)}"]`),z=n&&(n.querySelector(up?'[data-up]:not([disabled])':'[data-dn]:not([disabled])')||n.querySelector('[data-up]:not([disabled]),[data-dn]:not([disabled])'));if(z)z.focus({preventScroll:true})};g.uxl=1;b.onclick=g});
  const s=$('#auSt');if(s){s.setAttribute('role','status');s.setAttribute('aria-live','polite')}
  const g=$('#auGet'),u=$('#auUrl');if(g&&u&&!g.dataset.uxl){g.dataset.uxl=1;g.addEventListener('click',e=>{if(!u.value.trim()){e.stopImmediatePropagation();uxlShake(u);u.focus()}},true)}
  const q=$('#auQ');if(q&&!q.dataset.uxl){q.dataset.uxl=1;q.setAttribute('aria-label',t('au.search'));q.insertAdjacentHTML('afterend',`<button class="uxlqx" id="uxlAx" aria-label="${esc(t('uxl.clear'))}" ${q.value?'':'hidden'}>✕</button>`);const clr=()=>{q.value='';uxlAuFind();q.focus()};$('#uxlAx').onclick=clr;
    q.oninput=()=>{$('#uxlAx').hidden=!q.value;clearTimeout(UXL.aq);UXL.aq=setTimeout(uxlAuFind,120)};q.onkeydown=e=>{if(e.key==='Escape'&&q.value){e.preventDefault();e.stopPropagation();clr()}else if(e.key==='ArrowDown'){const f=$('#libBox [data-rid]');if(f){e.preventDefault();f.focus()}}}}}
/* only the list changes while you type */
function uxlAuFind(){const q=$('#auQ'),L=$('#libBox .aulist');if(!q||!L)return;AUX.q=q.value;$('#uxlAx').hidden=!q.value;const d=document.createElement('div');d.innerHTML=auView();const n=d.querySelector('.aulist');if(!n)return;if(q.value.trim()&&!n.querySelector('[data-rid]'))n.innerHTML=uxlNoHits(q.value.trim());L.replaceWith(n);const h=q.oninput;auBind($('#libBox'));q.oninput=h;ldDecorate();uxlDeco($('#libBox'));const x=n.querySelector('.uxlno button');if(x)x.onclick=()=>$('#uxlAx').click()}
{const _u=rcUI;rcUI=function(...a){const r=_u(...a);$$('#libBox [data-aplay]').forEach(b=>{if(b.dataset.uxln!=null)b.setAttribute('aria-label',t(RCX.cur===b.dataset.aplay&&RCX.el&&!RCX.el.paused?'uxl.pause':'uxl.play',b.dataset.uxln))});return r}}
{const _u=rcPillUI;rcPillUI=function(...a){const p=$('#rcPill'),h=!p||p.hidden,r=_u(...a);if(p&&!p.hidden){const b=p.querySelector('.rcppp'),x=p.querySelector('[data-p="x"]');if(b)b.setAttribute('aria-label',t(RCX.el&&RCX.el.paused?'lpv.play':'uxl.pauseB'));if(x)x.setAttribute('aria-label',t('uxl.stop'));if(h)uxlMove(p,[{scale:'.8',opacity:0},{scale:'1',opacity:1}],340,{ease:'bouncy'})}return r}}
/* deleting a recording: it leaves at once, its sound is erased only when «undo» is gone */
async function uxlRecDel(r){if(S.settings.askDel&&!await uxlConfirm(t('rc.delQ',r.title)))return;const A=AUD(),snap=JSON.stringify(A),i=RCL().indexOf(r);if(i<0)return;if(RCX.cur===r.id)rcStop();S.recits=RCL().filter(x=>x!==r);A.f.forEach(f=>f.items=(f.items||[]).filter(z=>z!==r.id));A.pl.forEach(x=>x.items=x.items.filter(z=>z!==r.id));save();uxlFlip(()=>$$('#libBox .aurow'),()=>renderLib(),e=>e.dataset.rid);
  toastAct(t('uxl.recGone',r.title),t('undo'),()=>{S.recits=RCL().slice();S.recits.splice(Math.min(i,S.recits.length),0,r);S.audio=JSON.parse(snap);save();renderLib()},8000);uxlDropL([...uxlDropL(),r.id]);setTimeout(()=>uxlDrop([r.id]),9500)}
/* sounds waiting to be erased; the list outlives the page, so closing the app within those seconds leaves nothing behind */
function uxlDropL(L){try{if(!L)return JSON.parse(localStorage.getItem('thabat.uxlDrop')||'[]');L.length?localStorage.setItem('thabat.uxlDrop',JSON.stringify(L)):localStorage.removeItem('thabat.uxlDrop')}catch(e){}return L||[]}
function uxlDrop(ids){ids.forEach(id=>{if(!RCL().some(x=>x.id===id))idbSet('aud:'+id,null).catch(()=>{})});uxlDropL(uxlDropL().filter(x=>!ids.includes(x)))}
{const L=uxlDropL();if(L.length)setTimeout(()=>{if(S.setupDone)uxlDrop(L)},15000)}

/* ---- the book reader ---- */
function uxlPanX(){const p=$('#bkPanel');if(!p||p.hidden||p.inert)return;p.inert=true;const a=uxlMove(p,[{transform:'none',opacity:1},{transform:'translateY(-8px) scale(.96)',opacity:0}],150,{ease:'out',fill:'forwards'}),end=()=>{if(!p.inert)return;p.hidden=true;p.inert=false;if(a)a.cancel()};if(a){a.onfinish=end;setTimeout(end,260)}else end();const b=$('#bkLs');if(b){b.setAttribute('aria-expanded','false');b.focus({preventScroll:true})}}
{const _p=bkPanel;bkPanel=function(...a){const p=$('#bkPanel');if(p&&!p.hidden){uxlPanX();return}const r=_p(...a);if(!p||p.hidden)return r;uxlMove(p,[{transform:'translateY(-10px) scale(.92)',opacity:0},{transform:'none',opacity:1}],300,{ease:'bouncy'});const b=$('#bkLs');if(b)b.setAttribute('aria-expanded','true');
    const x=$('#bkPx');if(x){x.setAttribute('aria-label',t('uxl.closeL'));x.onclick=uxlPanX;if(UXL.kb)x.focus()}
    const i=$('#bkGoIn'),N=BK.pages.length,go=()=>{const n=Math.round(+i.value);if(!i.value||!(n>=1&&n<=N)){toast(t('uxl.pgRange',N));uxlShake(i);i.focus();i.select();return}uxlPanX();bkGoPage(n)};if(i){i.setAttribute('inputmode','numeric');i.setAttribute('aria-label',t('bk.goto'));$('#bkGo').onclick=go;i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}return r}}
document.addEventListener('pointerdown',e=>{const p=$('#bkPanel');if(p&&!p.hidden&&e.target.closest&&e.target.closest('#bkReader')&&!e.target.closest('#bkPanel,#bkLs,#ppPop'))uxlPanX()},true);
addEventListener('keydown',e=>{if(e.key!=='Escape'||!$('#bkReader.on')||$('#uxlAk'))return;if($('#ppPop')){e.preventDefault();e.stopImmediatePropagation();closePP();uxlBack()}else if($('#bkPanel')&&!$('#bkPanel').hidden){e.preventDefault();e.stopImmediatePropagation();uxlPanX()}},true);
function uxlBkNames(){const n=(id,l,on)=>{const b=$('#'+id);if(!b)return;b.setAttribute('aria-label',l);b.title=l;if(on!=null)b.setAttribute('aria-pressed',String(on))};n('bkX',t('uxl.closeB'));n('bkZo',t('bk2.zoomOut'));n('bkZi',t('bk2.zoomIn'));n('bkHl',t('bk.hl'),!!BK.hl);const r=BKS()[BK.key];n('bkBm',t('bk.bm'),!!(r&&r.bm.includes(BK.cur)));n('bkNt',t('bk.note'),!!(r&&r.nt[BK.cur]));const b=$('#bkNi');if(b)b.setAttribute('aria-label',bkNiNext())}
{const _t=bkTrack;bkTrack=function(...a){const r=_t(...a);if(BK.doc)uxlBkNames();return r}}
{const _b=bkBuild;bkBuild=async function(ov,...a){const r=await _b(ov,...a);if(!ov.isConnected||!BK.doc)return r;uxlBkNames();const l=$('#bkLs');if(l){l.setAttribute('aria-label',t('bk.list'));l.setAttribute('aria-expanded','false')}const h=$('#bkHl');if(h)h.addEventListener('click',uxlBkNames);const q=$('#bkSr');if(q)q.addEventListener('click',()=>setTimeout(()=>{const x=$('#bkPx');if(x){x.setAttribute('aria-label',t('uxl.closeL'));x.onclick=uxlPanX}},0));ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',BK.title);return r}}
{const _o=bkOpen;bkOpen=function(b,...a){const o=$('#bkReader');UXL.bk=b&&b.key;const was=o&&o.classList.contains('on'),r=_o(b,...a),ov=$('#bkReader');if(ov&&!was)uxlMove(ov,[{transform:'scale(.94)',opacity:0},{transform:'none',opacity:1}],280,{ease:'smooth'});if(ov){ov.tabIndex=-1;if(!was)ov.focus({preventScroll:true})}return r}}
{const _c=bkClose;bkClose=function(...a){const ov=$('#bkReader'),on=ov&&ov.classList.contains('on');let go=null;if(on){try{bkTrack();go=uxlLeave(ov)}catch(e){}}const r=_c(...a);if(go)go();if(on&&UXL.bk&&curView()==='lib'){const e=$(`#libBox [data-book="${uxlCss(UXL.bk)}"]`);if(e)e.focus({preventScroll:true})}return r}}

/* ---- the setup window ---- */
{const _s=openLibSetup;openLibSetup=async function(...a){const r=await _s(...a),box=$('#infoBox');if(!box)return r;[['lbAuto','lb.autostart'],['lbApp','ws.l']].forEach(([i,k])=>{const b=$('#'+i);if(!b)return;const s=()=>b.setAttribute('aria-checked',String(b.classList.contains('on')));b.setAttribute('role','switch');b.setAttribute('aria-label',t(k));s();new MutationObserver(s).observe(b,{attributes:true,attributeFilter:['class']})});
    const ent=(i,b)=>{const x=$('#'+i),y=$('#'+b);if(x&&y)x.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();y.click()}})};ent('lbPath','lbAddP');ent('lbPaste','lbUse');
    const chk=(i,b)=>{const x=$('#'+i),y=$('#'+b);if(x&&y)y.addEventListener('click',()=>{if(x.isConnected&&(i==='lbPaste'?$('#infoModal').classList.contains('on'):!x.value.trim())){uxlShake(x);x.focus()}})};chk('lbPath','lbAddP');chk('lbPaste','lbUse');
    const roots=(LIBS().roots||[]).slice();box.querySelectorAll('.uxtrr [data-rm]').forEach(b=>{const p=roots[+b.dataset.rm];b.setAttribute('aria-label',t('uxl.rmRoot',p));const f=b.onclick;b.onclick=e=>{b.disabled=true;const q=f.call(b,e);toastAct(t('uxl.rootGone',p),t('undo'),()=>uxlRoots(roots),9000);return q}});return r}}
async function uxlRoots(list){const d=btoa(unescape(encodeURIComponent(JSON.stringify(list)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');const r=await libFetch(LIB_LOCAL+'/roots?d='+d,5000).catch(()=>null);if(!r||!r.ok){toast(t('lb.off'));return}await libLoad(true);if($('#lbPath'))openLibSetup()}
