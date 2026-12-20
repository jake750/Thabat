/* ============ v3.228.0 his recording 2026-12-20: the phone's bottom bar shrinks into a pill of the current page ============ */
/* Measured frame by frame in the recording (60 fps): one spring drives the WIDTH (stiffness 198, damping 17.4, so ζ .62: about 8 % overshoot,
   settled after about .55 s); everything else is a function of that width, never a second animation:
   - the buttons sit at rest·p from the centre (p = 0 pill, 1 whole bar), so the current one walks to the middle and the others gather behind it;
   - the others fade with the width, gone at p ≤ .25 and full at p ≥ .8; the same in both directions;
   - the height gives way to the speed (volume is kept): taller while it closes fast, flatter while it opens fast; the bottom edge stays put.
   Scrolling down closes it, scrolling up opens it, a tap on the pill opens it. The page runs behind the bar (CSS part).
   The highlight of the current page stretches: the edge in front moves with a quick spring, the edge behind with a slower one.
   The whole way is worked out when it starts and handed to the browser as one animation per part; turning round half way reads the place and the
   speed from the path and works out a new one, so it never jumps. What moves is kept cheap (measured at CPU 4x): the buttons stay in their places
   in the bar and only get a transform, and the glass that shrinks is a piece of its own with nothing inside (.nvcbg). Moving the bar itself cost
   13 ms of style a frame: its glass (::after) inherits from it, and that makes the browser work out everything inside it again.
   «Edge to edge» and «clear» bars (look settings) keep the old slide-away: there is no pill to shrink. «أقل حركة» changes state with no motion. */
var NVC={on:false,m:false,x:1,v:0,an:null,path:null,g:null,K:198,C:17.4,SQ:.0038};
var NVI={an:null,path:null,a:0,b:0,va:0,vb:0,ta:0,tb:0,la:30,lb:20,ok:false};
function nvcOk(){const c=document.documentElement.classList;return!!NVC&&MOB.matches&&!c.contains('nvs-edge')&&!c.contains('nvs-clear')}
function nvcEls(){const nav=$('nav.side.flt');return nav&&{nav,pill:nav.querySelector('.navpill'),set:nav.querySelector('.navset')}}
/* the bar at rest, read once before it starts to move */
function nvcMeasure(){const E=nvcEls();if(!E||!E.pill||!E.pill.offsetWidth)return null;const{nav,pill,set}=E,nw=nav.offsetWidth,nh=nav.offsetHeight;
  const box=e=>({w:e.offsetWidth,h:e.offsetHeight,cx:e.offsetLeft+e.offsetWidth/2,b:nh-e.offsetTop-e.offsetHeight});
  const P=box(pill),it=[...pill.querySelectorAll('.navbtn')].filter(b=>b.offsetWidth).map(b=>({el:b,w:b.offsetWidth,x:b.offsetLeft,y:b.offsetTop,dx:b.offsetLeft+pill.clientLeft+b.offsetWidth/2-P.w/2}));
  if(!it.length)return null;const iw=Math.max(...it.map(i=>i.w));let bg=nav.querySelector('.nvcbg');
  if(!bg){bg=document.createElement('i');bg.className='card nvcbg';bg.setAttribute('aria-hidden','true');nav.prepend(bg)}
  return{nav,pill,set,bg,ind:$('#l15Nav'),nc:nw/2,P,S:set&&set.offsetWidth?box(set):null,it,wc:Math.min(P.w,Math.max(76,iw+22)),hc:Math.min(P.h,56)}}
function nvcEnter(){const g=NVC.g=nvcMeasure();if(!g)return false;nviStop();NVC.m=true;g.nav.classList.add('nvcm');g.bg.style.bottom=g.P.b+'px';return true}
function nvcLeave(){const g=NVC.g;nvcStop();NVC.x=1;NVC.v=0;NVC.on=false;if(!NVC.m)return;NVC.m=false;
  if(g){[g.set,...g.it.map(i=>i.el)].forEach(e=>{if(e)['outline-offset','transform','opacity','visibility'].forEach(k=>e.style.removeProperty(k))});g.nav.classList.remove('nvcm','nvcp')}
  NVC.g=null;NVI.ok=false;try{l15NavPaint()}catch(e){}}
/* every part's styles at one point of the way */
function nvcFrame(p,v){const g=NVC.g,q=Math.max(0,p),c01=x=>x<0?0:x>1?1:x,mix=(a,b,k)=>a+(b-a)*k,r=x=>Math.round(x*100)/100,F=[];
  const dW=g.P.w-g.wc,W=g.wc+dW*p,sq=Math.max(-9,Math.min(9,-v*dW*NVC.SQ)),H=mix(g.hc,g.P.h,c01(p))+sq,cx=mix(g.nc,g.P.cx,q),op=c01((p-.25)/.55),setOn=!!(g.S&&g.set.classList.contains('on'));
  F.push([g.bg,{width:r(W)+'px',height:r(H)+'px',transform:`translateX(${r(cx-W/2)}px)`,opacity:setOn?r(op):1}]);
  const k=Math.max(.78,Math.min(1,W/g.wc)),mv=cx-g.P.cx,up=r((g.P.h-H)/2);let a=null;   /* below the pill's own width the icon gives way with it; up: the middle of a bar that stands on its bottom edge */
  for(const i of g.it){const on=!setOn&&i.el.classList.contains('on'),x=mv+i.dx*(q-1),o=on?1:op;if(on)a={i,x};
    F.push([i.el,{outlineOffset:'0px',transform:`translate(${r(x)}px,${up}px) scale(${on?r(k):1})`,opacity:r(o),visibility:o<=0?'hidden':'visible'}])}
  if(g.ind)F.push([g.ind,a?{width:a.i.w+'px',opacity:r(op),transform:`translate(${r(a.i.x+a.x)}px,${r(a.i.y+up)}px)`}:{opacity:0}]);
  if(g.S){const side=g.S.cx<g.P.cx?-1:1,gap=Math.abs(g.S.cx-g.P.cx)-g.P.w/2,sx=setOn?mix(g.nc,g.S.cx,q):cx+side*(W/2+gap);
    F.push([g.set,{outlineOffset:'0px',transform:`translateX(${r(sx-g.S.cx)}px) scale(${setOn?1:r(mix(.6,1,op))})`,opacity:setOn?1:r(op),visibility:setOn||op>0?'visible':'hidden'}])}
  return F}
function nvcPaint(){if(NVC.g)nvcFrame(NVC.x,NVC.v).forEach(([e,o])=>{for(const k in o)e.style[k]=o[k]})}
/* the spring from (x, v) to its rest, sixty points a second */
function nvcSim(x,v,to){const o=[[x,v]],h=1/240;for(let i=0;i<120;i++){for(let n=4;n--;){v+=(-NVC.K*(x-to)-NVC.C*v)*h;x+=v*h}if(Math.abs(x-to)<.0025&&Math.abs(v)<.05)break;o.push([x,v])}o.push([to,0]);return o}
/* a list of frames [[element, styles]…] played as one animation per element, all on the same clock. Each carries a width, or an outline-offset that changes nothing, so none of
   them goes to the compositor alone: the buttons would run ahead of the pill's width when the page is busy.
   (Not a width on the buttons: 52 for 51.5 made the bar, and with it the whole page, 3 px wider) */
function nvcPlay(F,end){const A=F[0].map(([e],i)=>APM.na.call(e,F.map(f=>f[i][1]),{duration:(F.length-1)*1000/60,easing:'linear',fill:'both'}));A[0].onfinish=end;return A}
function nvcAt(A,P){const t=Math.max(0,Math.min(P.length-1,(+A[0].currentTime||0)*.06)),i=Math.floor(t),a=P[i],b=P[Math.min(i+1,P.length-1)];return a.map((x,n)=>x+(b[n]-x)*(t-i))}
function nvcStop(){const A=NVC.an;NVC.an=NVC.path=null;if(A)A.forEach(a=>{a.onfinish=null;a.cancel()})}
function nvcEnd(){NVC.x=NVC.on?0:1;NVC.v=0;if(NVC.on){nvcPaint();nvcStop()}else nvcLeave()}
/* on: true = the pill, false = the whole bar */
function nvcSet(on){on=!!on;if(on===NVC.on)return;if(on&&!nvcOk())return;if(on&&!NVC.m&&!nvcEnter())return;if(!NVC.m){NVC.on=false;return}
  if(NVC.an)[NVC.x,NVC.v]=nvcAt(NVC.an,NVC.path);NVC.on=on;NVC.g.nav.classList.toggle('nvcp',on);
  if(apmRM()||document.hidden){nvcEnd();return}
  const P=nvcSim(NVC.x,NVC.v,on?0:1),A=nvcPlay(P.map(p=>nvcFrame(p[0],p[1])),nvcEnd);nvcStop();NVC.path=P;NVC.an=A}
/* the pill only opens the bar; it does not press the page's button under the finger */
{const E=nvcEls();if(E){E.nav.addEventListener('click',e=>{if(!NVC.on)return;e.preventDefault();e.stopPropagation();nvcSet(false);try{vib(6)}catch(x){}},true);
  E.nav.addEventListener('focusin',e=>{if(NVC.on&&e.target.matches&&e.target.matches(':focus-visible'))nvcSet(false)});
  /* the page ends above the bar: its height, also with the phone's own navigation bar under it (no forced layout: read in the observer) */
  try{let was=0;new ResizeObserver(es=>{if(NVC.m)return;const h=Math.round(es[0].borderBoxSize?es[0].borderBoxSize[0].blockSize:es[0].contentRect.height);if(h&&h!==was&&MOB.matches){was=h;$('main').style.setProperty('--nvh',h+'px')}}).observe(E.nav)}catch(e){}}}
{let w=innerWidth,h=innerHeight;addEventListener('resize',()=>{if(innerWidth===w&&innerHeight===h)return;w=innerWidth;h=innerHeight;nvcLeave()})}
hookFn('navApply',()=>navApply,f=>{navApply=f},'pre',function(){nvcLeave()});
/* another language may turn the bar round (Arabic ↔ English): its size stays the same, so nothing told the highlight to move */
hookFn('applyI18n',()=>applyI18n,f=>{applyI18n=f},'post',function(){nvcLeave();NVI.ok=false;l15Soon()});

/* ---- the stretching highlight (phones) ---- */
function nviFrame(a,b,ind){a=Math.min(a,b-8);return[[ind,{transform:`translate(${a.toFixed(2)}px,${NVI.y}px)`,width:(b-a).toFixed(2)+'px'}]]}
function nviStop(){const A=NVI.an;NVI.an=NVI.path=null;if(A)A.forEach(a=>{a.onfinish=null;a.cancel()})}
function nviEnd(){const ind=$('#l15Nav');NVI.a=NVI.ta;NVI.b=NVI.tb;NVI.va=NVI.vb=0;if(ind&&!NVC.m)Object.assign(ind.style,nviFrame(NVI.a,NVI.b,ind)[0][1]);nviStop()}
function nviSim(){let{a,b,va,vb,ta,tb,la,lb}=NVI;const o=[[a,b,va,vb]],h=1/240;for(let i=0;i<90;i++){for(let n=4;n--;){va+=(-la*la*(a-ta)-2*la*va)*h;a+=va*h;vb+=(-lb*lb*(b-tb)-2*lb*vb)*h;b+=vb*h}
    if(Math.abs(a-ta)+Math.abs(b-tb)<.3)break;o.push([a,b,va,vb])}o.push([ta,tb,0,0]);return o}
function nviGo(on,ind){const a=on.offsetLeft,b=a+on.offsetWidth;ind.style.height=on.offsetHeight+'px';NVI.y=on.offsetTop;
  if(!NVI.ok||apmRM()||document.hidden){NVI.ok=true;NVI.ta=a;NVI.tb=b;nviEnd();return}
  if(a===NVI.ta&&b===NVI.tb){if(!NVI.an)nviEnd();return}
  if(NVI.an)[NVI.a,NVI.b,NVI.va,NVI.vb]=nvcAt(NVI.an,NVI.path);
  const left=a<NVI.a;NVI.la=left?30:20;NVI.lb=left?20:30;NVI.ta=a;NVI.tb=b;
  const P=nviSim(),A=nvcPlay(P.map(p=>nviFrame(p[0],p[1],ind)),nviEnd);nviStop();NVI.path=P;NVI.an=A}
