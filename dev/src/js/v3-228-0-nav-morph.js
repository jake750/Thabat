/* ============ v3.228.0 his recording 2026-12-20: the phone's bottom bar shrinks into a pill of the current page ============ */
/* One spring drives the WIDTH (stiffness 198, damping 21.9 since 3.229.3, so ζ about .78: 2 % overshoot; 3.228 had the recording's ζ .62 and 8 %);
   everything else is a function of that width, never a second animation (p = 0 pill, 1 whole bar):
   - the current button walks to the middle; the others keep their spacing and slide with it, cut off by the glass's edge as it passes them;
   - the height goes between the bar's and the pill's, the bottom edge stays put (3.228's squash with the speed was dropped in 3.229.3).
   Scrolling down closes it, scrolling up opens it, a tap on the pill opens it. The page runs behind the bar (CSS part).
   The highlight of the current page stretches: the edge in front moves with a quick spring, the edge behind with a slower one.
   The whole way is worked out when it starts and handed to the browser as one animation per part; turning round half way reads the place and the
   speed from the path and works out a new one, so it never jumps. What moves is kept cheap (measured at CPU 4x): the buttons stay in their places
   in the bar and only get a transform, and the glass that shrinks is a piece of its own with nothing inside (.nvcbg). Moving the bar itself cost
   13 ms of style a frame: its glass (::after) inherits from it, and that makes the browser work out everything inside it again.
   «Edge to edge» and «clear» bars (look settings) keep the old slide-away: there is no pill to shrink. «أقل حركة» changes state with no motion.
   3.229.3 (his report: the buttons came out a mess): the names of the gathered buttons piled on each other half way, the pill squashed taller and narrower
   than its own icon (which then shrank), and the bounce on opening pushed the bar past the screen's edge, where it was cut off with the gear.
   Now: the others keep their spacing and slide with the current one, and each fades as the edge of the shrinking glass passes over it, so no two
   names ever sit on each other; the height only goes between the bar's and the pill's (no squash) and the icon keeps its size; the spring is
   calmer (ζ about .78: 2 % overshoot) and the bounce past either end is soft and capped (opening: never past the screen's edge minus 4 px). */
var NVC={on:false,m:false,x:1,v:0,an:null,path:null,g:null,K:198,C:21.9};
var NVI={an:null,path:null,a:0,b:0,va:0,vb:0,ta:0,tb:0,la:30,lb:20,ok:false};
function nvcOk(){const c=document.documentElement.classList;return!!NVC&&MOB.matches&&!c.contains('nvs-edge')&&!c.contains('nvs-clear')}
function nvcEls(){const nav=$('nav.side.flt');return nav&&{nav,pill:nav.querySelector('.navpill'),set:nav.querySelector('.navset')}}
/* the bar at rest, read once before it starts to move */
function nvcMeasure(){const E=nvcEls();if(!E||!E.pill||!E.pill.offsetWidth)return null;const{nav,pill,set}=E,nw=nav.offsetWidth,nh=nav.offsetHeight;
  const box=e=>({w:e.offsetWidth,h:e.offsetHeight,cx:e.offsetLeft+e.offsetWidth/2,b:nh-e.offsetTop-e.offsetHeight});
  const P=box(pill),it=[...pill.querySelectorAll('.navbtn')].filter(b=>b.offsetWidth).map(b=>({el:b,w:b.offsetWidth,x:b.offsetLeft,y:b.offsetTop,dx:b.offsetLeft+pill.clientLeft+b.offsetWidth/2-P.w/2}));
  if(!it.length)return null;const iw=Math.max(...it.map(i=>i.w));let bg=nav.querySelector('.nvcbg');
  if(!bg){bg=document.createElement('i');bg.className='card nvcbg';bg.setAttribute('aria-hidden','true');nav.prepend(bg)}
  const S=set&&set.offsetWidth?box(set):null,gl=Math.min(P.cx-P.w/2,S?S.cx-S.w/2:1e9),gr=Math.max(P.cx+P.w/2,S?S.cx+S.w/2:-1e9);
  /* ex: how much wider than at rest the bar may bounce: both ends of bar + gear move out by half of it, and neither may come closer than 4 px to the screen's edge */
  return{nav,pill,set,bg,ind:$('#l15Nav'),nc:nw/2,P,S,it,wc:Math.min(P.w,Math.max(76,iw+22)),hc:Math.min(P.h,56),ex:Math.max(0,2*(Math.min(gl,nw-gr)-4))}}
function nvcEnter(){const g=nvcMeasure();if(!g||!(g.it.some(i=>i.el.classList.contains('on'))||g.S&&g.set.classList.contains('on')))return false;NVC.g=g;   /* no current page on the bar: an empty pill, so it stays whole */
  nviStop();NVC.m=true;g.nav.classList.add('nvcm');g.bg.style.bottom=g.P.b+'px';return true}
function nvcLeave(){const g=NVC.g;nvcStop();NVC.x=1;NVC.v=0;NVC.on=false;if(!NVC.m)return;NVC.m=false;
  if(g){[g.set,...g.it.map(i=>i.el)].forEach(e=>{if(e)['outline-offset','transform','opacity','visibility','clip-path'].forEach(k=>e.style.removeProperty(k))});g.nav.classList.remove('nvcm','nvcp')}
  NVC.g=null;NVI.ok=false;try{l15NavPaint()}catch(e){}}
/* every part's styles at one point of the way (p: 0 pill, 1 whole bar; past either end while the spring bounces) */
function nvcFrame(p){const g=NVC.g,c01=x=>x<0?0:x>1?1:x,mix=(a,b,k)=>a+(b-a)*k,r=x=>Math.round(x*100)/100,F=[];
  const dW=g.P.w-g.wc,pc=c01(p),U=g.wc*.05,E=g.ex;let W=g.wc+dW*pc;
  if(p>1)W+=E>0?E*Math.tanh(dW*(p-1)*.6/E):0;else if(p<0)W+=U*Math.tanh(dW*p*.4/U);   /* soft and capped: a few px, never past the screen */
  const setOn=!!(g.S&&g.set.classList.contains('on')),side=g.S?(g.S.cx<g.P.cx?-1:1):1,gap=g.S?Math.abs(g.S.cx-g.P.cx)-g.P.w/2:0,sx=setOn?mix(g.nc,g.S.cx,pc):0;
  /* settings is the page: the gear walks to the middle and the bar, fading, keeps its near edge beside the gear, so they never cover each other */
  if(setOn)W=g.wc+dW*pc;
  const H=mix(g.hc,g.P.h,pc),cx=setOn?sx-side*(gap+W/2):mix(g.nc,g.P.cx,pc),op=c01((p-.25)/.55);
  F.push([g.bg,{width:r(W)+'px',height:r(H)+'px',transform:`translateX(${r(cx-W/2)}px)`,opacity:setOn?r(op):1}]);
  const cur=setOn?null:g.it.find(i=>i.el.classList.contains('on')),d0=cur?cur.dx:0,sp=mix(.92,1,pc),up=r((g.P.h-H)/2),half=W/2,fo=c01((p-.08)/.5);let a=null;
  /* the current one walks to the middle; the others keep their spacing (a little closer near the pill) and slide with it, and the edge of
     the glass cuts them off (clip-path, 6 px inside it for the round ends) while they fade: nothing shows outside the glass, names never pile up */
  const gL=cx-half+6,gR=cx+half-6;
  for(const i of g.it){const on=i===cur,c=cx+d0*pc+(i.dx-d0)*sp,x=c-(g.P.cx+i.dx);if(on){a={i,x};F.push([i.el,{outlineOffset:'0px',transform:`translate(${r(x)}px,${up}px) scale(1)`,opacity:1,visibility:'visible',clipPath:'inset(0px 0px 0px 0px)'}]);continue}
    const vis=c01((Math.min(gR,c+i.w/2)-Math.max(gL,c-i.w/2))/i.w),o=Math.min(setOn?op:fo,c01((vis-.15)/.6)),k=mix(.9,1,o),hw=i.w*k/2,
      cl=o>0?Math.max(0,(gL-(c-hw))/k):0,cr=o>0?Math.max(0,((c+hw)-gR)/k):0;
    F.push([i.el,{outlineOffset:'0px',transform:`translate(${r(x)}px,${up}px) scale(${r(k)})`,opacity:r(o),visibility:o<=0?'hidden':'visible',clipPath:`inset(0px ${r(Math.min(cr,i.w))}px 0px ${r(Math.min(cl,i.w))}px)`}])}
  if(g.ind)F.push([g.ind,a?{width:a.i.w+'px',opacity:r(op),transform:`translate(${r(a.i.x+a.x)}px,${r(a.i.y+up)}px)`}:{opacity:0}]);
  if(g.S){const gx=setOn?sx:cx+side*(half+gap);
    F.push([g.set,{outlineOffset:'0px',transform:`translateX(${r(gx-g.S.cx)}px) scale(${setOn?1:r(mix(.8,1,op))})`,opacity:setOn?1:r(op),visibility:setOn||op>0?'visible':'hidden'}])}
  return F}
function nvcPaint(){if(NVC.g)nvcFrame(NVC.x).forEach(([e,o])=>{for(const k in o)e.style[k]=o[k]})}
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
  const P=nvcSim(NVC.x,NVC.v,on?0:1),A=nvcPlay(P.map(p=>nvcFrame(p[0])),nvcEnd);nvcStop();NVC.path=P;NVC.an=A}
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
