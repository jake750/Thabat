/* ============ v3.228.0, rebuilt in 3.230.0: the phone's bottom bar gathers into one round button of the current page ============ */
/* 3.230 (his report: closing is heavy, drops frames, and the gathered shape and its place are ugly). Two things changed:
   LOOK: the bar draws in to the corner where it starts (right in Arabic) and ends as a circle with the current page's icon; the gear fades and so does the «+»
   (2026-12-28, his choice: it no longer takes the gear's place), so one round button is all that stays over the page. Both come back with the bar.
   SPEED: only `transform` and `opacity` move, so the graphics chip does the whole motion by itself and a busy page cannot make it stutter. The old one
   changed width, height and clip-path each frame: layout, paint and a new blur of the glass, on the thread that was busy scrolling the page.
   How a round-ended glass changes its length with no layout: two windows, one inside the other. The bar itself (.navpill, overflow:clip) is the outer one and
   cuts the start end; .nvw inside it slides towards the start and cuts the other end; .nvs slides back by the same amount, so the glass in it stands
   still. .nvcap is the rim of the moving end. Nothing with width/height/clip-path/visibility may go into nvcFrame: one such property puts it back on the page's thread.
   One spring drives p (0 gathered, 1 whole bar); every part is a function of it. The way is worked out when it starts; turning round half way reads the place
   and speed from the path. «Edge to edge» and «clear» bars keep the slide-away; «أقل حركة» changes state with no motion. */
var NVC={on:false,m:false,x:1,v:0,an:null,path:null,g:null,K:330,C:33};
var NVI={an:null,path:null,a:0,b:0,va:0,vb:0,ta:0,tb:0,la:30,lb:20,ok:false};
function nvcOk(){const c=document.documentElement.classList;return!!NVC&&MOB.matches&&!c.contains('nvs-edge')&&!c.contains('nvs-clear')}
function nvcEls(){const nav=$('nav.side.flt');return nav&&{nav,pill:nav.querySelector('.navpill'),set:nav.querySelector('.navset')}}
{const E=nvcEls();if(E&&E.pill){const g=document.createElement('i');g.className='nvw';g.setAttribute('aria-hidden','true');g.innerHTML='<i class="nvs"><i class="card nvcbg"></i></i><i class="card nvcap"></i>';E.pill.prepend(g)}}
/* the bar at rest, read once before it starts to move */
function nvcMeasure(){const E=nvcEls();if(!E||!E.pill||!E.pill.offsetWidth)return null;const{nav,pill,set}=E,w=pill.offsetWidth,h=pill.offsetHeight,rtl=getComputedStyle(pill).direction==='rtl',k=Math.min(1,52/h);
  const it=[...pill.querySelectorAll('.navbtn')].filter(b=>b.offsetWidth).map(b=>({el:b,w:b.offsetWidth,c:b.offsetLeft+pill.clientLeft+b.offsetWidth/2,ic:b.querySelector('svg'),lb:b.querySelector('span')}));if(!it.length)return null;
  const cur=it.find(i=>i.el.classList.contains('on'));if(cur&&cur.ic){const r=cur.ic.getBoundingClientRect(),q=pill.getBoundingClientRect();cur.up=((q.top+q.height/2)-(r.top+r.height/2))/(uiZoom()||1)}
  const fab=$('#fab'),S=set&&set.offsetWidth;
  /* the «+» leaves with the bar and comes back with it (his choice, 2026-12-28; before that it took the gear's place) */
  const F=fab&&fab.offsetWidth?{el:fab,o:+getComputedStyle(fab).opacity||1}:null;
  return{nav,pill,set:S?set:null,win:pill.querySelector('.nvw'),st:pill.querySelector('.nvs'),bg:pill.querySelector('.nvcbg'),cap:pill.querySelector('.nvcap'),ind:$('#l15Nav'),w,h,k,sg:rtl?1:-1,X:w-h,it,cur,fab:F}}
function nvcEnter(){const g=nvcMeasure();if(!g||!g.win||!(g.cur||g.set&&g.set.classList.contains('on')))return false;NVC.g=g;   /* no current page on the bar: it stays whole */
  nviStop();NVC.m=true;g.nav.classList.add('nvcm');g.pill.style.transformOrigin=(g.sg>0?'100%':'0')+' 100%';return true}
/* every part's styles at one point of the way (p: 0 gathered, 1 whole bar): transform and opacity only, see above */
function nvcFrame(p){const g=NVC.g,c01=x=>x<0?0:x>1?1:x,r=x=>Math.round(x*100)/100,q=1-c01(p),sg=g.sg,sh=g.X*q,F=[],T=(x,y=0)=>`translate(${r(x)}px,${r(y)}px)`;
  const cur=g.cur,op=c01((p-.4)/.5),go=cur?1:c01((p-.1)/.5);   /* settings is the page: the gear stays, the glass fades as it closes */
  F.push([g.pill,{transform:`scale(${r(1-(1-g.k)*q)})`}],[g.win,{transform:T(sg*sh)}],[g.st,{transform:T(-sg*sh)}],[g.bg,{opacity:r(go)}],[g.cap,{opacity:r(go*c01(q*12))}]);
  /* the row slides as one: the current button walks to the circle's middle and the rest keep their distance to it, so no two names ever meet;
     each is gone before the closing end reaches it, the start end cuts the ones that pass it */
  const end=sg>0?g.w:0,dx=cur?((end-sg*g.h/2)-cur.c)*q:0,len=g.w-sh;
  for(const i of g.it){if(i===cur){F.push([i.el,{transform:T(dx)}]);if(i.ic)F.push([i.ic,{transform:`translate(0px,${r((i.up||0)*q)}px) scale(${r(1.08+.2*q)})`}]);if(i.lb)F.push([i.lb,{opacity:r(c01((p-.35)/.4))}]);continue}
    const far=sg*(end-(i.c+dx))+i.w/2-4,room=Math.max(4,Math.min(i.w*.5,g.w-(sg*(end-i.c)+i.w/2-4)));
    F.push([i.el,{transform:T(dx),opacity:r(Math.min(op,c01((len-far)/room)))}])}
  if(g.ind)F.push([g.ind,{translate:r(dx)+'px 0px',opacity:cur?r(op):0}]);
  if(g.set)F.push([g.set,cur?{transform:`scale(${r(.6+.4*op)})`,opacity:r(op)}:{transform:'scale(1)',opacity:1}]);
  if(g.fab)F.push([g.fab.el,{transform:`translate(0px,${r(18*q)}px) scale(${r(1-.45*q)})`,opacity:r(g.fab.o*c01((p-.3)/.6))}]);
  return F}
function nvcLeave(){const g=NVC.g;nvcStop();NVC.x=1;NVC.v=0;NVC.on=false;if(!NVC.m)return;NVC.m=false;
  if(g){nvcFrame(1).forEach(([e,o])=>{for(const k in o)e.style.removeProperty(k)});g.pill.style.removeProperty('transform-origin');g.nav.classList.remove('nvcp');if(g.fab)g.fab.el.classList.remove('nvcoff');setTimeout(()=>{if(!NVC.m)g.nav.classList.remove('nvcm')},90)}   /* the transitions come back after the styles have gone, or the icon would still be on its way when the bar is measured again */
  NVC.g=null;NVI.ok=false;try{l15NavPaint()}catch(e){}}
function nvcPaint(){if(NVC.g)nvcFrame(NVC.x).forEach(([e,o])=>{for(const k in o)e.style[k]=o[k]})}
/* the spring from (x, v) to its rest, sixty points a second (ζ about .91: no bounce to see) */
function nvcSim(x,v,to){const o=[[x,v]],h=1/240;for(let i=0;i<60;i++){for(let n=4;n--;){v+=(-NVC.K*(x-to)-NVC.C*v)*h;x+=v*h}if(Math.abs(x-to)<.004&&Math.abs(v)<.08)break;o.push([x,v])}o.push([to,0]);return o}
/* a list of frames [[element, styles]…] played as one animation per element, all on the same clock. A part that does not change on this way is only set:
   one animation without a visible change stays on the page's thread and keeps it drawing every frame, even when all the others are on the graphics chip */
function nvcPlay(F,end){const n=F.length-1,o={duration:n*1000/60,easing:'linear',fill:'both'},A=[],still=[];
  F[0].forEach(([e,f],i)=>{const k=Object.keys(f);if(k.every(x=>F.every(g=>g[i][1][x]===f[x])))still.push([e,f]);else A.push(APM.na.call(e,F.map(g=>g[i][1]),o))});
  still.forEach(([e,f])=>Object.assign(e.style,f));if(!A.length){setTimeout(end);return A}A[0].onfinish=end;return A}
function nvcAt(A,P){const t=Math.max(0,Math.min(P.length-1,(+A[0].currentTime||0)*.06)),i=Math.floor(t),a=P[i],b=P[Math.min(i+1,P.length-1)];return a.map((x,n)=>x+(b[n]-x)*(t-i))}
function nvcStop(){const A=NVC.an;NVC.an=NVC.path=null;if(A)A.forEach(a=>{a.onfinish=null;a.cancel()})}
function nvcEnd(){NVC.x=NVC.on?0:1;NVC.v=0;if(NVC.on){nvcPaint();nvcStop()}else nvcLeave()}
/* on: true = gathered, false = the whole bar */
function nvcSet(on){on=!!on;if(on===NVC.on)return;if(on&&!nvcOk())return;if(on&&!NVC.m&&!nvcEnter())return;if(!NVC.m){NVC.on=false;return}
  if(NVC.an)[NVC.x,NVC.v]=nvcAt(NVC.an,NVC.path);NVC.on=on;NVC.g.nav.classList.toggle('nvcp',on);if(NVC.g.fab)NVC.g.fab.el.classList.toggle('nvcoff',on);
  if(apmRM()||document.hidden){nvcEnd();return}
  const P=nvcSim(NVC.x,NVC.v,on?0:1),A=nvcPlay(P.map(p=>nvcFrame(p[0])),nvcEnd);nvcStop();NVC.path=P;NVC.an=A;
  /* the end is written under the running animations, so taking them away changes nothing */
  nvcFrame(on?0:1).forEach(([e,o])=>Object.assign(e.style,o))}
/* the pill only opens the bar; it does not press the page's button under the finger */
{const E=nvcEls();if(E){E.nav.addEventListener('click',e=>{if(!NVC.on)return;e.preventDefault();e.stopPropagation();nvcSet(false);try{vib(6)}catch(x){}},true);
  [E.nav,$('#fab')].forEach(x=>x&&x.addEventListener('focusin',e=>{if(NVC.on&&e.target.matches&&e.target.matches(':focus-visible'))nvcSet(false)}));
  /* the page ends above the bar: its height, also with the phone's own navigation bar under it (no forced layout: read in the observer) */
  try{new ResizeObserver(()=>{if(!NVC.m)nvcFit()}).observe(E.pill)}catch(e){}
  try{let was=0;new ResizeObserver(es=>{if(NVC.m)return;const h=Math.round(es[0].borderBoxSize?es[0].borderBoxSize[0].blockSize:es[0].contentRect.height);if(h&&h!==was&&MOB.matches){was=h;$('main').style.setProperty('--nvh',h+'px')}}).observe(E.nav)}catch(e){}}}
{let w=innerWidth,h=innerHeight;addEventListener('resize',()=>{if(innerWidth===w&&innerHeight===h)return;w=innerWidth;h=innerHeight;nvcLeave()})}
hookFn('navApply',()=>navApply,f=>{navApply=f},'pre',function(){nvcLeave()});
/* another language may turn the bar round (Arabic ↔ English): its size stays the same, so nothing told the highlight to move */
hookFn('applyI18n',()=>applyI18n,f=>{applyI18n=f},'post',function(){nvcLeave();NVI.ok=false;readSoon('nvcFit',nvcFit);l15Soon()});
/* 3.229.4 (his «تلاصق الأسماء عند تكبير 120٪»): the buttons share the bar equally; when a name is wider than its share (interface zoom, long names)
   the names ran into each other. nvfit: each button takes its name's width plus an equal part of what is left; nvfit2: even that does not fit, names
   at 10 px. Decided from the names' own widths (they do not change with the class), so turning it on cannot turn it off again. Read in the
   ResizeObserver (layout already done) and after a language change. */
function nvcFit(){const E=nvcEls();if(!E||!E.pill)return;const {nav,pill}=E,bs=[...pill.querySelectorAll('.navbtn')].filter(b=>b.offsetWidth);if(!bs.length)return;
  const on=MOB.matches,c=getComputedStyle(pill),gap=parseFloat(c.columnGap)||0,inner=pill.clientWidth-(parseFloat(c.paddingLeft)||0)-(parseFloat(c.paddingRight)||0)-gap*(bs.length-1),
    lw=bs.map(b=>{const s=b.querySelector('span');return s?s.scrollWidth:0}),pad=6,fit=on&&Math.max(...lw)+pad>inner/bs.length,
    fit2=fit&&lw.reduce((a,x)=>a+x+pad,0)*(nav.classList.contains('nvfit2')?1.1:1)>inner;   /* at 10 px the names are ~10 % narrower: measured with that size on, compare as at 11 */
  const was=nav.classList.contains('nvfit')*2+nav.classList.contains('nvfit2');nav.classList.toggle('nvfit',fit);nav.classList.toggle('nvfit2',fit2);
  if(was!==fit*2+fit2){NVI.ok=false;l15Soon()}}   /* the buttons have new widths: the highlight goes to its button at once */

/* ---- the stretching highlight (phones) ---- */
/* 3.230: stretched with a scale, not a width (which laid the page out again on every frame while the new page was being built) */
function nviFrame(a,b,ind){a=Math.min(a,b-8);return[[ind,{transform:`translate(${a.toFixed(2)}px,${NVI.y}px) scaleX(${((b-a)/NVI.w).toFixed(4)})`}]]}
function nviStop(){const A=NVI.an;NVI.an=NVI.path=null;if(A)A.forEach(a=>{a.onfinish=null;a.cancel()})}
function nviEnd(){const ind=$('#l15Nav');NVI.a=NVI.ta;NVI.b=NVI.tb;NVI.va=NVI.vb=0;if(ind&&!NVC.m)Object.assign(ind.style,nviFrame(NVI.a,NVI.b,ind)[0][1]);nviStop()}
function nviSim(){let{a,b,va,vb,ta,tb,la,lb}=NVI;const o=[[a,b,va,vb]],h=1/240;for(let i=0;i<90;i++){for(let n=4;n--;){va+=(-la*la*(a-ta)-2*la*va)*h;a+=va*h;vb+=(-lb*lb*(b-tb)-2*lb*vb)*h;b+=vb*h}
    if(Math.abs(a-ta)+Math.abs(b-tb)<.3)break;o.push([a,b,va,vb])}o.push([ta,tb,0,0]);return o}
function nviGo(on,ind){const a=on.offsetLeft,b=a+on.offsetWidth;NVI.w=on.offsetWidth||1;ind.style.width=NVI.w+'px';ind.style.height=on.offsetHeight+'px';NVI.y=on.offsetTop;
  if(!NVI.ok||apmRM()||document.hidden){NVI.ok=true;NVI.ta=a;NVI.tb=b;nviEnd();return}
  if(a===NVI.ta&&b===NVI.tb){if(!NVI.an)nviEnd();return}
  if(NVI.an)[NVI.a,NVI.b,NVI.va,NVI.vb]=nvcAt(NVI.an,NVI.path);
  const left=a<NVI.a;NVI.la=left?30:20;NVI.lb=left?20:30;NVI.ta=a;NVI.tb=b;
  const P=nviSim(),A=nvcPlay(P.map(p=>nviFrame(p[0],p[1],ind)),nviEnd);nviStop();NVI.path=P;NVI.an=A}
