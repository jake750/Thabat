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
