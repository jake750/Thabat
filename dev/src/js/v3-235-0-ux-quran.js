/* ============ v3.235 uxq: the Quran section, taps and smoothness (dev/lists/2026-12-21-ux-quran.md) ============ */
var UXQ={pend:0,sw:null};UIC_P.uxqplus='<path d="M12 5v14M5 12h14"/>';
/* the finger's speed over its last 90 ms (px per ms, + = towards the next page); a finger that rested has none */
function uxqLast(P,now){P=P||[];const L=P.filter(x=>now-x[0]<=90);return L.length===1&&P.length>1?P.slice(-2):L}
function uxqVel(P,now){const L=uxqLast(P,now);if(L.length<2)return 0;const a=L[0],b=L[L.length-1];return(b[1]-a[1])/Math.max(8,b[0]-a[0])}
/* a turn still sliding is finished at once, so a quick second tap or swipe counts too */
function uxqFlush(){const d=UXQ.pend;if(!d)return;UXQ.pend=0;clearTimeout(qSlideGo._t);qSlideCommit(d)}
{const _sc=qSlideCommit;qSlideCommit=function(){UXQ.pend=0;return _sc.apply(this,arguments)}}
{const _go=qSlideGo;qSlideGo=function(dir){const sw=UXQ.sw;uxqFlush();const Q=S.quran,cur=Q.pv||Q.view||1,r=_go.apply(this,arguments),tr=$('#spread .strack');if(!tr)return r;
  if((dir>0&&cur>=604)||(dir<0&&cur<=1)){if(!sw)uxqEnd(tr,dir);return r}
  const x=tr.style.transform||'',d=/3d\(0/.test(x)?1:/-66/.test(x)?-1:0;if(!d)return r;UXQ.pend=d;
  /* the time follows what is left of the way and the finger's speed */
  if(sw){const ms=Math.round(Math.max(130,Math.min(300,sw.v>.35?sw.left/sw.v*1.6:300*Math.sqrt(sw.left/sw.w))));tr.style.transitionDuration=ms+'ms';clearTimeout(qSlideGo._t);qSlideGo._t=setTimeout(()=>qSlideCommit(d),ms)}
  return r}}
/* the first and the last page: a small nudge and a word instead of nothing */
function uxqEnd(tr,dir){if(HZD.lock)return;toast(t(dir>0?'uxq.last':'uxq.first'));if(apmRM()||!tr.animate)return;const k=dir>0?14:-14;tr.animate([{translate:'0 0'},{translate:k+'px 0'},{translate:'0 0'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})}

/* ---- the edges of a drag, two pages side by side, the zoomed page, a held arrow key ---- */
/* the further past the end, the harder it pulls back */
function uxqRub(d,w){const m=w*.22,a=Math.abs(d);return Math.sign(d)*m*(1-1/(a*.55/m+1))}
/* two pages have no strip to slide: the pair follows the finger a little and comes back */
function uxqSpread(d){const sp=$('#spread');if(!sp)return;if(d){sp.style.transition='none';sp.style.transform=`translate3d(${uxqRub(d,sp.clientWidth||1).toFixed(1)}px,0,0)`;return}
  if(!sp.style.transform)return;sp.style.transition='transform .25s cubic-bezier(.2,.8,.2,1)';sp.style.transform='';setTimeout(()=>{if(!sp.style.transform)sp.style.transition=''},270)}
/* a zoomed page glides on after a flick; the next touch takes it where it is */
function uxqGlide(el,pan,now){const L=uxqLast(pan.pts,now);if(L.length<2||apmRM()||!el.animate)return;const a=L[0],b=L[L.length-1],dt=Math.max(8,b[0]-a[0]),z=pan.B.z,vx=(b[1]-a[1])/dt/z,vy=(b[2]-a[2])/dt/z;if(Math.hypot(vx,vy)<.25)return;
  const from=el.style.transform;QZ.x+=vx*170;QZ.y+=vy*170;qzClamp(pan.B);qzApply();if(el.style.transform===from)return;
  const an=UXQ.gl=el.animate([{transform:from},{transform:el.style.transform}],{duration:460,easing:'cubic-bezier(.16,.84,.3,1)'});an.onfinish=()=>{if(UXQ.gl===an)UXQ.gl=null}}
document.addEventListener('touchstart',()=>{const an=UXQ.gl;if(!an)return;UXQ.gl=null;try{const el=qzEl(),m=new DOMMatrix(getComputedStyle(el).transform);an.cancel();if(QZ.s>1.01){QZ.x=m.e;QZ.y=m.f;qzApply()}}catch(e){}},{passive:true,capture:true});
/* a held arrow key turns at a steady pace instead of piling pages up */
function uxqRepeat(e){if(!e.repeat||!/^Arrow(Left|Right)$/.test(e.key))return false;const n=performance.now();if(n-(UXQ.kr||0)<150)return true;UXQ.kr=n;return false}
/* a tap on the page's edge: a soft light on that side; a tap that only closes a menu does not turn the page */
{let x=0,y=0,mv=false,dis=false;const D=document,o={passive:true,capture:true};
  D.addEventListener('touchstart',e=>{UXQ.tap=null;if(e.touches.length!==1){mv=true;return}x=e.touches[0].clientX;y=e.touches[0].clientY;mv=false},o);
  /* (pointerdown comes first and closes the bar, so it is asked there) */
  addEventListener('pointerdown',e=>{const p=$('#ppPop:not(.ppout)')||$('#qtjBar');dis=!!p&&!p.contains(e.target)},o);
  D.addEventListener('touchmove',e=>{const c=e.touches[0];if(c&&Math.hypot(c.clientX-x,c.clientY-y)>10)mv=true},o);
  D.addEventListener('touchend',e=>{if(mv||e.touches.length)return;const k=UXQ.tap={x,dis};setTimeout(()=>{if(UXQ.tap===k)UXQ.tap=null},0)},o)}
{const _st=qStep;qStep=function(d){const k=UXQ.tap;UXQ.tap=null;if(k&&k.dis)return;if(k)uxqFlash(d);return _st.apply(this,arguments)}}
function uxqFlash(d){const m=$('#mushaf');if(!m||apmRM()||!m.animate)return;const i=document.createElement('i');i.className='uxqfl '+(d>0?'l':'r');m.append(i);const a=i.animate([{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:320,easing:'ease-out'});a.onfinish=a.oncancel=()=>i.remove()}

/* ---- the page's header and footer: names and places a finger and a key can reach ---- */
function uxqPage(){$$('#spread .qpage').forEach(pg=>{const s=pg.querySelector('.qh>span:first-child'),n=pg.querySelector('.qn');
  if(s&&!s.dataset.uxq&&s.textContent.trim()){s.dataset.uxq='1';s.setAttribute('role','button');s.tabIndex=0}
  if(n&&!n.dataset.uxq){n.dataset.uxq='1';n.setAttribute('role','button');n.tabIndex=0;n.setAttribute('aria-label',t('uxq.page',n.textContent.trim()));
    n.addEventListener('click',e=>{e.stopPropagation();const b=$('#qbGoTo');if(b)b.click();else qbOpen('qbNav')})}})}
$('#mushaf').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.qh>span[data-uxq],.qn[data-uxq]')){e.preventDefault();e.stopPropagation();e.target.click()}});
hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{uxqPage()}catch(e){console.error(e)}});
hookFn('qSlideCommit',()=>qSlideCommit,f=>{qSlideCommit=f},'post',function(){try{uxqPage()}catch(e){}});

/* ---- the tools sheet and «go to»: they leave with a motion, keep the focus, and each tab keeps its place ---- */
{const _c=qbClose;qbClose=function(){const L=UXQ.swap?[]:[...$$('.qbsh')].filter(s=>!s.hidden),f=L.length&&L.some(s=>s.contains(document.activeElement)),r=_c.apply(this,arguments);
  L.forEach(s=>{if(!s.hidden)return;s.classList.add('uxqout');s.setAttribute('aria-hidden','true');clearTimeout(s._uxq);s._uxq=setTimeout(()=>{s.classList.remove('uxqout');s.style.removeProperty('--uxqy')},apmRM()?90:230)});
  if(L.length){const b=UXQ.back;UXQ.back=null;if(b&&b.isConnected&&f)try{b.focus({preventScroll:true})}catch(e){}}return r}}
{const _o=qbOpen;qbOpen=function(id){const a=document.activeElement;if(a&&a!==document.body&&!a.closest('.qbsh'))UXQ.back=a;$$('.qbsh.uxqout').forEach(s=>{clearTimeout(s._uxq);s.classList.remove('uxqout')});UXQ.swap=true;let r;try{r=_o.apply(this,arguments)}finally{UXQ.swap=false}
  const s=$('#'+id),b=s&&s.querySelector('.qbshbox');if(b){s.removeAttribute('aria-hidden');s.style.removeProperty('--uxqy');b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');const h=s.querySelector('.qbshh b');if(h)b.setAttribute('aria-label',h.textContent);b.tabIndex=-1;
    const x=s.querySelector('[data-x]');if(x&&!x.dataset.uxq){x.dataset.uxq='1';x.innerHTML=uicSvg('xClose','');x.setAttribute('aria-label',t('d.close'));x.title=t('d.close')}
    if(!s.contains(document.activeElement))try{b.focus({preventScroll:true})}catch(e){}}return r}}
/* Tab stays inside the open sheet; the arrows go along its tabs */
document.addEventListener('keydown',e=>{const s=[...$$('.qbsh')].find(x=>!x.hidden);if(!s||$('.modal.on')||$('#ppPop'))return;
  const tb=e.target.closest&&e.target.closest('#qtbBar button');
  if(tb&&/^(Arrow(Left|Right)|Home|End)$/.test(e.key)){const L=[...$$('#qtbBar button')],i=uxqNext(L,tb,e.key);e.preventDefault();e.stopPropagation();L[i].click();L[i].focus();return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))e.stopPropagation();return}
  if(e.key!=='Tab')return;const F=[...s.querySelectorAll('button,input,select,a[href],[tabindex="0"]')].filter(x=>!x.disabled&&x.getClientRects().length);if(!F.length)return;
  const a=document.activeElement,i=F.indexOf(a);if(e.shiftKey?i<=0:i===F.length-1||i<0){e.preventDefault();F[e.shiftKey?F.length-1:0].focus()}},true);
/* the next item of a row for an arrow key, in the page's reading direction */
function uxqNext(L,cur,k){const i=L.indexOf(cur),n=L.length,rtl=document.documentElement.dir==='rtl';if(k==='Home')return 0;if(k==='End')return n-1;const d=k==='ArrowDown'?1:k==='ArrowUp'?-1:(k==='ArrowLeft')===rtl?1:-1;return(i+d+n)%n}
{const P={};let was='';const _a=qtbApply;qtbApply=function(){const b=$('#qbTools .qbshbox'),c=qtbCur();if(b&&was&&was!==c)P[was]=b.scrollTop;const r=_a.apply(this,arguments);if(b&&was&&was!==c)b.scrollTop=P[c]||0;was=c;return r}}

/* ---- the ayah bar and its menus ---- */
{const _c=qtjClear;qtjClear=function(){const b=$('#qtjBar'),r=_c.apply(this,arguments);if(b&&!b.isConnected&&!UXQ.noBye){b.removeAttribute('id');b.setAttribute('aria-hidden','true');b.inert=true;b.classList.add('uxqbye');document.body.append(b);setTimeout(()=>b.remove(),170)}return r}}
/* the bar never sits under the phone's own bar */
function uxqAbove(b){if(!b||!MOB.matches||b.classList.contains('qdbbot'))return;const n=$('nav.side .navpill'),z=uiZoom()||1,r=n&&n.getBoundingClientRect(),g=b.getBoundingClientRect();if(!r||!r.height||r.top<innerHeight/2||g.bottom<=r.top-6)return;b.style.top=Math.max(8,(r.top-8-g.height)/z)+'px'}
{const _b=qAyBar;qAyBar=function(){const r=_b.apply(this,arguments);try{uxqAbove($('#qtjBar'))}catch(e){}return r}}
/* the older parts of the menu put the same heading twice: one heading, one group */
function uxqHeads(p){const H={};p.querySelectorAll('.aygh').forEach(h=>{const k=h.textContent.trim(),g=h.nextElementSibling;if(H[k]&&g&&g.classList.contains('aygrid')){[...g.children].forEach(b=>H[k].append(b));g.remove();h.remove()}else if(g&&g.classList.contains('aygrid'))H[k]=g})}
{const _m=qAyahMenu;qAyahMenu=function(){const r=_m.apply(this,arguments);try{const p=$('#ppPop');if(p){uxqHeads(p);setTimeout(()=>{if(p.isConnected)uxqHeads(p)},0)}}catch(e){}return r}}
/* the menus: arrows, Home, End; the focus goes back where it was */
{const _p=qPopAt;qPopAt=function(){const a=document.activeElement,p=_p.apply(this,arguments);try{p.classList.add('uxqpop');p.setAttribute('role','dialog');const h=p.querySelector('.aymh');if(h)p.setAttribute('aria-label',h.textContent.trim());if(a&&a!==document.body&&!p.contains(a))p._uxqB=a}catch(e){}return p}}
{const _c=closePP;closePP=function(){const p=$('#ppPop'),b=p&&p._uxqB,f=b&&p.contains(document.activeElement),r=_c.apply(this,arguments);if(f&&b.isConnected&&b.getClientRects().length)try{b.focus({preventScroll:true})}catch(e){}return r}}
document.addEventListener('keydown',e=>{const p=$('#ppPop.uxqpop')||$('#qtjBar');if(!p||e.ctrlKey||e.altKey||e.metaKey||!/^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(e.key))return;
  const inn=p.contains(e.target),ty=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);if(ty&&!/^Arrow(Up|Down)$/.test(e.key)||e.target.tagName==='SELECT')return;if(!inn&&(ty||p.id==='qtjBar'&&e.key!=='ArrowDown'))return;
  const L=[...p.querySelectorAll('button,[role=button]')].filter(b=>!b.disabled&&b.getClientRects().length);if(!L.length)return;e.preventDefault();e.stopImmediatePropagation();
  L[inn&&L.includes(e.target)?uxqNext(L,e.target,e.key):0].focus()},true);
{const _t=qTopicMenu;qTopicMenu=function(){const r=_t.apply(this,arguments);try{const i=$('#tpNew'),b=$('#tpAdd');if(b){b.innerHTML=uicSvg('uxqplus','');b.setAttribute('aria-label',t('uxq.tagAdd'));b.title=t('uxq.tagAdd')}if(i){i.setAttribute('enterkeyhint','done');i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();b.click()}})}}catch(e){}return r}}

/* ============ windows: undo, places kept, lists ============ */
function uxqUndo(msg,fn){toastAct(msg,t('undo'),fn,7000)}
function uxqIn(sel){const m=$('#infoModal');return!!(m&&m.classList.contains('on')&&$('#infoBox')&&$('#infoBox').querySelector(sel))}
function uxqCol(c){const i=['#e0a800','#3d8bff','#22a35a','#e0457b','#8a5cf6','#f97316'].indexOf(c);return i<0?c:t('uxq.c'+i)}
/* a list drawn again in the same window keeps its place; the rows that stay slide to where they go */
const UXQ_ROW='.qbmr[data-qbm],.qb2lr,.kheWr,[data-uxqr]';
function uxqKey(r){return r.dataset.qbm||r.dataset.uxqr||[...r.querySelectorAll('[data-go],[data-del],[data-q8ld]')].map(x=>x.dataset.go||x.dataset.del||x.dataset.q8ld).join('|')}
function uxqFlip(fn){const b=$('#infoBox'),P=new Map();if(b)b.querySelectorAll(UXQ_ROW).forEach(r=>P.set(uxqKey(r),r.getBoundingClientRect().top));const st=b?b.scrollTop:0,r=fn();
  const go=()=>{const x=$('#infoBox');if(!x)return;x.scrollTop=st;if(apmRM())return;const L=[...x.querySelectorAll(UXQ_ROW)].slice(0,60),D=L.map(e=>{const a=P.get(uxqKey(e));return a==null?0:a-e.getBoundingClientRect().top});
    L.forEach((e,i)=>{if(Math.abs(D[i])>1&&e.animate)e.animate([{transform:`translateY(${D[i]/(uiZoom()||1)}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})})};
  if(r&&r.then)r.then(go);else go();return r}
/* the same window opened over itself (a colour, a filter, a sort): the place stays */
{let P=null;hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(title){const m=$('#infoModal'),b=$('#infoBox'),h=b&&b.querySelector('h2');P=null;
    if(curView()==='quran'&&m&&m.classList.contains('on')&&h){const a=document.createElement('i');a.innerHTML=title;if(a.textContent.trim()===h.textContent.trim())P=b.scrollTop}});
  hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'post',function(){const y=P;P=null;const b=$('#infoBox');if(!b||curView()!=='quran')return;if(y==null){b.scrollTop=0;return}if(y){b.scrollTop=y;setTimeout(()=>{if(b.scrollTop<y&&!UXQ.ix)b.scrollTop=y},0)}})}
/* where a row sits in its scroller, whatever the opening motion does to it on the screen */
function uxqTop(e,box){let y=0;for(let x=e;x&&x!==box;x=x.offsetParent){if(!box.contains(x)){y-=box.offsetTop;break}y+=x.offsetTop}return y}
/* the index: each tab keeps its place, the current surah comes under the tabs once the window stands still */
function uxqIxCur(box){const P=UXQ.ixP||(UXQ.ixP={}),k=QC2.tab,c=box.querySelector('.qc2r.cur');UXQ.ix=true;clearTimeout(UXQ.ixT);
  const f=()=>{if(!box.contains(c)&&c)return;if(P[k]!=null&&UXQ.ixSame)box.scrollTop=P[k];else if(c){const tb=box.querySelector('.qc2tabs');box.scrollTop=Math.max(0,uxqTop(c,box)-(tb?tb.offsetHeight:0)-70)}};
  setTimeout(f,0);UXQ.ixT=setTimeout(()=>{if(!UXQ.ixMv)f();UXQ.ix=false},420);UXQ.ixMv=false;UXQ.ixK=k;
  if(!box._uxqS){box._uxqS=1;box.addEventListener('scroll',()=>{if(box.classList.contains('qc2box')&&UXQ.ixK&&UXQ.ixK===QC2.tab)(UXQ.ixP||(UXQ.ixP={}))[UXQ.ixK]=box.scrollTop},{passive:true});['wheel','touchmove'].forEach(e=>box.addEventListener(e,()=>{UXQ.ixMv=true},{passive:true}))}}
{const _o=qc2IxOpen;qc2IxOpen=function(){UXQ.ixSame=uxqIn('.qc2tabs');if(!UXQ.ixSame)UXQ.ixP={};return _o.apply(this,arguments)}}
/* arrow keys along any row of tabs or chips in the Quran's windows, up and down along its lists */
const UXQ_TABS='.qc2tabs,.q8ctabs,#qsMode,.qc2bf,.qb2tc,.q8bfl,.qrmtabs,.hzdtabs',UXQ_LIST='.qc2l,.qbml,.qb2ll,.qb2gl';
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||!e.target.closest||!e.target.closest('#infoBox,#ltBox'))return;const b=e.target.closest('button');if(!b)return;
  const row=b.closest(UXQ_TABS);if(row&&/^(Arrow(Left|Right)|Home|End)$/.test(e.key)){const L=[...row.querySelectorAll('button')],j=uxqNext(L,b,e.key),q=row.className.split(' ')[0]||row.id;e.preventDefault();e.stopPropagation();L[j].click();
    const f=()=>{const r=$('#infoBox .'+q)||$('#ltBox #'+row.id),x=r&&r.querySelectorAll('button')[j];if(x)x.focus({preventScroll:true})};f();setTimeout(f,60);return}
  if((e.key==='ArrowDown'||e.key==='ArrowUp')&&b.closest(UXQ_LIST)){const L=[...b.closest('#infoBox,#ltBox').querySelectorAll('.qc2r,.qbmgo,.qb2lr .suitem,.qsr')].filter(x=>x.getClientRects().length),i=L.indexOf(b);if(i<0)return;const x=L[i+(e.key==='ArrowDown'?1:-1)];e.preventDefault();if(x){x.focus({preventScroll:true});x.scrollIntoView({block:'nearest'})}}},true);

/* ---- search ---- */
/* folding a surah's results keeps its header under the finger, and the results fade in */
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('#qSres .qb2gh');if(!h)return;const s0=$('#qSres'),g=h.parentElement,y=uxqTop(g,s0),v=s0.scrollTop,stuck=v>y;setTimeout(()=>{if(stuck)s0.scrollTop=y;
    const l=h.nextElementSibling;if(l&&!h.parentElement.classList.contains('shut')&&!apmRM()&&l.animate)l.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})},0)},true);
/* «copy the results» answers on the button itself */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.q8dcp');if(!b)return;const h=b.innerHTML;b.innerHTML=uicSvg('check','')+' '+esc(t('uxq.copied'));clearTimeout(b._uxq);b._uxq=setTimeout(()=>{if(b.isConnected)b.innerHTML=h},1600)});
/* the juz strip under a finger: the bubble names the juz and its count; lifting picks it */
{let st=null;const bub=(b,x)=>{let u=$('#uxqBub');if(!u){u=document.createElement('div');u.id='uxqBub';u.setAttribute('aria-hidden','true');document.body.append(u)}const z=uiZoom()||1,r=b.parentElement.getBoundingClientRect();u.textContent=b.title;u.style.top=(r.top/z-38)+'px';const w=u.offsetWidth;u.style.left=Math.max(8,Math.min(innerWidth/z-w-8,x/z-w/2))+'px'},
    near=(s,x)=>{let B=null,d=1e9;s.querySelectorAll('button:not(.z)').forEach(b=>{const r=b.getBoundingClientRect(),k=Math.abs((r.left+r.right)/2-x);if(k<d){d=k;B=b}});return d<34?B:null},off=()=>{const u=$('#uxqBub');if(u)u.remove();if(st)st.s.querySelectorAll('.uxqh').forEach(b=>b.classList.remove('uxqh'))};
  document.addEventListener('pointerdown',e=>{const s=e.pointerType!=='mouse'&&e.target.closest&&e.target.closest('.qb2d');if(!s)return;st={s,id:e.pointerId,b:null};try{s.setPointerCapture(e.pointerId)}catch(x){}mv(e)},true);
  const mv=e=>{if(!st||e.pointerId!==st.id)return;const b=near(st.s,e.clientX);if(b!==st.b){off();st.b=b;if(b){b.classList.add('uxqh');vib(6)}}if(b)bub(b,e.clientX)};
  document.addEventListener('pointermove',mv,true);
  const up=e=>{if(!st||e.pointerId!==st.id)return;const b=st.b;off();st=null;if(b&&e.type==='pointerup'){UXQ.jz=Date.now();b.onclick&&b.onclick()}};document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.qb2d')&&Date.now()-(UXQ.jz||0)<500){e.stopPropagation();e.preventDefault()}},true)}
{const K={};const _so=qSearchOpen;qSearchOpen=async function(){const r=await _so.apply(this,arguments);try{const i=$('#qSrch'),b=$('#qSres');if(i&&!i._uxq){i._uxq=1;i.setAttribute('enterkeyhint','search');
    /* the keyboard leaves when the results are scrolled */
    b.addEventListener('touchmove',()=>{if(document.activeElement===i)i.blur()},{passive:true});
    const y=K.v===i.value?K.y:0;b.addEventListener('scroll',()=>{K.v=i.value;K.y=b.scrollTop},{passive:true});if(y)[0,120,300].forEach(ms=>setTimeout(()=>{if(b.isConnected&&!b.scrollTop&&i.value===K.v)b.scrollTop=y},ms))}}catch(e){}return r}}

/* ---- tafsir: the notes inside the text open with the keys too ---- */
function uxqNotes(){$$('#tfsBody .tfn:not([role])').forEach((n,i)=>{n.setAttribute('role','button');n.tabIndex=0;n.setAttribute('aria-label',t('uxq.note',i+1));n.setAttribute('aria-expanded',String(n.classList.contains('open')));n.addEventListener('click',()=>setTimeout(()=>n.setAttribute('aria-expanded',String(n.classList.contains('open'))),0));n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();n.click()}})})}
{const b=$('#tfsBody');if(b)new MutationObserver(()=>{clearTimeout(UXQ.nt);UXQ.nt=setTimeout(uxqNotes,60)}).observe(b,{childList:true,subtree:true})}
