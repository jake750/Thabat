/* ============ v3.235.0 the summary: every mark, card and window answers a touch, a mouse and the keyboard (prefix uxr) ============ */
const UXR={pin:null,hov:null,sc:null,eat:0};
const uxrZ=()=>uiZoom()||1;
const uxrStill=()=>document.documentElement.classList.contains('rmotion');
const uxrRtl=()=>document.documentElement.dir==='rtl';
const uxrMouse=()=>matchMedia('(hover:hover) and (pointer:fine)').matches;
const uxrEl=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const uxrPast=()=>periodKeys(bMode,bAnchor).filter(k=>k<=todayKey());
const uxrDate=k=>L().days[keyToDate(k).getDay()]+' '+gShort(keyToDate(k));
const uxrWeek=k=>gShort(keyToDate(k))+' – '+gShort(addDays(keyToDate(k),6));
const uxrPc=(a,b)=>b?Math.round(a/b*100)+'%':'';
/* what a mark says was only in its browser tooltip: read once, then kept away from the browser */
function uxrTxt(el){if(el._uxr==null){el._uxr=el.getAttribute('title')||el.dataset.tt||'';el.removeAttribute('title');delete el.dataset.tt}return el._uxr}

/* ---- 1. the charts: which box, which marks, what each one says ----
   hit 'x': the mark nearest to the finger sideways, 'y': up and down, 'g': the nearest in a grid, 'e': only the mark itself.
   say(i,el) gives {t: title, c: colour, r: [[label,value,colour,sub]], f: foot, k: a day to open, w: a week to show, n: a remark} */
const UXR_CH=[
 {b:'#bPlot',m:'.col[data-i]',h:'x',l:'brief.daily',say(i){const k=periodKeys(bMode,bAnchor)[i];if(!k)return null;if(k>todayKey())return{t:uxrDate(k),n:t('uxr.fut')};
   const {tot,by}=totals(k),top=rollBy(by),g=goalMs(k),r=[];topCats().filter(c=>(top[c.id]||0)>0).sort((a,b)=>top[b.id]-top[a.id]).forEach(c=>{r.push([kidName(c),fmtHM(top[c.id]),c.color]);kidsOf(c.id).filter(x=>(by[x.id]||0)>0).forEach(x=>r.push([kidName(x),fmtHM(by[x.id]),'',1]))});
   return{t:uxrDate(k),r,f:tot>0?[t('brief.total2'),fmtHM(tot)+(g?' · '+Math.floor(tot/g*100)+'%':'')]:null,n:tot>0?'':t('uxr.none'),k}}},
 {b:'.brpie svg',m:'path',h:'e',l:'bk3.pie',say(i,el){const s=el.closest('.brpie').querySelectorAll('.brpl>span')[i];if(!s)return null;return{t:s.childNodes[1].textContent,c:s.querySelector('i').style.background,f:[s.querySelector('b').textContent,s.querySelector('small').textContent]}}},
 {b:'#bHours .hrs',m:'i',h:'x',l:'bh.title',say(i){const H=hoursHist(periodKeys(bMode,bAnchor)),a=H.reduce((x,y)=>x+y,0);return{t:pad(i)+':00 – '+pad((i+1)%24)+':00',f:[fmtHM(H[i]),uxrPc(H[i],a)]}}},
 {b:'#bTk2 .btk',m:'span',h:'x',l:'btk.t',say(i,el,n){const k=dKey(addDays(keyToDate(periodKeys('week',bAnchor)[0]),-7*(n-1-i))),s0=keyToDate(k).getTime(),s1=addDays(keyToDate(k),7).getTime();let a=0,d=0;
   Object.values(S.days).forEach(x=>(x.tasks||[]).forEach(q=>{if(q.fromId)return;if(q.created>=s0&&q.created<s1)a++;if(q.done&&q.doneAt>=s0&&q.doneAt<s1)d++}));return{t:uxrWeek(k),r:[[t('btk.done'),String(d),'var(--accF)'],[t('btk.add'),String(a),'color-mix(in srgb,var(--muted) 45%,transparent)']],w:k}}},
 {b:'#bStart .bstl',m:'span',h:'x',l:'bst.t',say(i){const k=uxrPast()[i];if(!k)return null;const v=stHour(k);return{t:uxrDate(k),f:v==null?null:[t('uxr.start'),m2hm(v)],n:v==null?t('uxr.noSess'):'',k}}},
 {b:'#bSessL .crbars',m:'.crb',h:'x',l:'crx.sessT',say(i){const w=crWeeksSess(12)[i];return w&&{t:uxrWeek(w.k),r:w.c?[[t('uxr.avg'),fmtHM(w.avg)],[t('uxr.sess'),String(w.c)]]:null,n:w.c?'':t('uxr.noSess'),w:w.k}}},
 {b:'#bQh .crbars',m:'.crb',h:'x',l:'crx.qhT',say(i,el){return{t:pad(i)+':00 – '+pad((i+1)%24)+':00',f:[t('uxr.quran'),uxrTxt(el).split(' · ')[1]||'']}}},
 {b:'#bWd .wdct',m:'.wdcr:not(.wdch)>em',h:'g',l:'wdc.t',say(i,el){const r=el.parentElement,j=[...r.children].indexOf(el)-1,d=[6,0,1,2,3,4,5][j];return{t:r.firstElementChild.textContent,c:r.querySelector('span i').style.background,f:[t('uxr.avgOn',L().days[d]),uxrTxt(el)]}}},
 {b:'#bSlw .slwg',m:'.slwc',h:'x',l:'slw.t',say(i){const k=periodKeys('week',bAnchor)[i];if(!k)return null;if(k>todayKey())return{t:uxrDate(k),n:t('uxr.fut')};const s=+hbVal('sleep',k)||((S.days[k]||{}).sleep3||{}).h||0;return{t:uxrDate(k),r:[[t('slw.sl'),s?fmtHM(s*36e5):'—','#6366f1'],[t('slw.wk'),fmtHM(totals(k).tot),'var(--accF)']],k}}},
 {b:'#bAdh .ahmap',m:'.hm:not(.l-1)',h:'g',l:'brief.adh',say(i,el){const n=el.parentElement.children.length/7,e=keyToDate(todayKey()),k=dKey(addDays(e,-((e.getDay()+6)%7)-(n-1)*7+[...el.parentElement.children].indexOf(el))),a=(S.days[k]||{}).adh||{};
   return{t:uxrDate(k),r:['m','e','d'].map(p=>[t('adh.'+p),t(a[p]?'uxr.yes':'uxr.no'),a[p]?'var(--ok)':'var(--line)']),k}}},
 {b:'#bPray .bpr',m:'.bprow',h:'y',l:'bp.title',say(i){const p=PRAYERS[i],c={on:0,auto:0,late:0,miss:0};let n=0;uxrPast().filter(k=>k>=plSince()).forEach(k=>{const s=plStatus(k,p);if(s){n++;if(c[s]!=null)c[s]++}});
   return{t:t('pr.'+p),r:[['on','--pOn'],['auto','--pOn'],['late','--pLate'],['miss','--pMiss']].filter(([s])=>c[s]).map(([s,v])=>[t('pl.'+s),c[s]+' · '+uxrPc(c[s],n),s==='auto'?`color-mix(in srgb,var(${v}) 55%,transparent)`:`var(${v})`]),f:[t('uxr.all'),String(n)]}}},
 {b:'#bAvg8 .a8l',m:'.a8r',h:'y',l:'a8.t',say(i,el){const {cur,avg,cats}=uxrA8(),x=cats[i];if(!x)return null;const a=cur[x.id]||0,b=avg[x.id]||0,d=a-b;return{t:kidName(x),c:x.color,r:[[t('uxr.thisW'),fmtHM(a)],[t('uxr.avg8'),fmtHM(b)]],f:Math.abs(d)>=6e4?[t(d>0?'uxr.more':'uxr.less'),fmtHM(Math.abs(d))]:[t('uxr.same'),'']}}},
 {b:'#bBal .balbar',m:'i',h:'e',l:'bal2.t',say(i){const B=balWeek(periodKeys(bMode,bAnchor)),k=['w','k','r'][i];return{t:t('bal2.'+k),f:[fmtHM(B[k]),uxrPc(B[k],B.w+B.k+B.r)]}}},
 {b:'.p90ws',m:'.p90w',h:'g',l:'p90.t',say(i,el){const P=p90(),k=dKey(addDays(keyToDate(P.start),i*7)),fut=k>todayKey();return{t:t('p90.wk',i+1)+' · '+uxrWeek(k),f:P.cat&&!fut?[fmtHM(p90WeekMs(P,i+1)),P.hrs?t('uxr.ofH',P.hrs):'']:null,n:fut?t('uxr.futW'):((P.ci||{})[i+1]||(P.cat?'':t('uxr.noCi')))}}},
 {b:'.crcbars',m:'i',h:'x',l:'crc.weeks',say(i,el){const e=addDays(keyToDate(todayKey()),-(11-i)*7);return{t:gShort(addDays(e,-6))+' – '+gShort(e),f:[uxrTxt(el),'']}}},
 {b:'.pmap',m:'i:not(.e)',h:'g',l:'pm.t',say(i,el){const s=uxrTxt(el).split(' · '),on=$('#infoBox [data-pm].on');return{t:s[0],f:[on?on.textContent:'',s[1]],k:dKey(addDays(keyToDate(todayKey()),i-364))}}}];
/* single things that kept their explanation for the mouse only */
const UXR_ONE=[['.skytile',el=>({t:t('sky.title'),n:t('sky.sub')})],['#bTiles .cmpd',el=>({t:el.closest('.tile').querySelector('.k').textContent,n:uxrTxt(el)})]];
function uxrA8(){const ks=periodKeys('week',bAnchor),cur={},avg={},tk=todayKey();ks.forEach(k=>{if(k>tk)return;const r=rollBy(totals(k).by);for(const id in r)cur[id]=(cur[id]||0)+r[id]});
  for(let w=1;w<=8;w++)periodKeys('week',addDays(keyToDate(ks[0]),-7*w)).forEach(k=>{const r=rollBy(totals(k).by);for(const id in r)avg[id]=(avg[id]||0)+r[id]/8});return{cur,avg,cats:topCats().filter(x=>cur[x.id]||avg[x.id]).slice(0,8)}}

/* ---- 2. finding the mark under (or nearest to) a point ---- */
const UXR_BOX=UXR_CH.map(c=>c.b).join(','),UXR_1=UXR_ONE.map(o=>o[0]).join(',');
const uxrMarks=(c,b)=>[...b.querySelectorAll(c.m)];
function uxrOf(tg){if(!tg||!tg.closest)return null;const lab=tg.closest('#bX');const b=lab?$('#bPlot'):tg.closest(UXR_BOX);if(!b||!b.closest('#v-brief,#infoBox'))return null;const c=UXR_CH.find(x=>b.matches(x.b));return c?{c,b}:null}
function uxrAt(o,x,y,tg){const L_=uxrMarks(o.c,o.b);if(o.c.h==='e'){const m=tg&&tg.closest&&tg.closest(o.c.m);return m&&o.b.contains(m)?m:null}
  let best=null,bd=1e9;for(const m of L_){const r=m.getBoundingClientRect();const dx=x<r.left?r.left-x:x>r.right?x-r.right:0,dy=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0,d=o.c.h==='x'?dx:o.c.h==='y'?dy:dx+dy;if(d<bd){bd=d;best=m}}
  return o.c.h==='g'&&bd>14?null:best}

/* ---- 3. the bubble ---- */
function uxrHTML(d,pin){return`<b class="uxrtt">${d.c?`<i style="background:${d.c}"></i>`:''}<span dir="auto">${esc(d.t)}</span></b>${(d.r||[]).length?`<div class="uxrtr">${d.r.map(([l,v,c,s])=>`<span class="${s?'sub':''}">${c?`<i style="background:${c}"></i>`:''}<em dir="auto">${esc(l)}</em></span><b>${esc(v)}</b>`).join('')}</div>`:''}${d.f?`<div class="uxrtf"><span>${esc(d.f[0])}</span><b>${esc(d.f[1])}</b></div>`:''}${d.n?`<p dir="auto">${esc(d.n)}</p>`:''}${pin&&(d.k||d.w)?`<button type="button" class="btn sm" data-uxrgo>${esc(t(d.k?'uxr.open':'uxr.wk'))}</button>`:''}`}
function uxrSay(d){let e=$('#uxrLive');if(!e){e=uxrEl('<div id="uxrLive" class="uxrsr" aria-live="polite"></div>');document.body.append(e)}e.textContent=[d.t,...(d.r||[]).map(r=>r[0]+' '+r[1]),d.f?d.f.join(' '):'',d.n||''].filter(Boolean).join('، ')}
function uxrShow(o,m,pin){const L_=o.c?uxrMarks(o.c,o.b):[m],i=L_.indexOf(m);let d=null;try{d=o.c?o.c.say(i,m,L_.length):o.say(m)}catch(e){console.error(e)}if(!d){uxrHide();return false}
  let e=$('#uxrTip');const nw=!e||e.classList.contains('uxrout');if(e&&nw){e.remove();e=null}
  if(!e){e=uxrEl('<div id="uxrTip" class="uxrtip"><div class="uxrtb"></div><u></u></div>');document.body.append(e)}
  e.classList.toggle('uxrpin',!!pin);const bd=e.firstChild;bd.innerHTML=uxrHTML(d,pin);const go=bd.querySelector('[data-uxrgo]');if(go)go.onclick=ev=>{ev.stopPropagation();uxrHide();const ib=$('#infoModal');if(ib)ib.classList.remove('on');if(d.k)crNav(d.k);else uxrToWeek(d.w)};
  uxrMark(o.b,m);
  /* a chart keeps the bubble above itself (the finger never covers it); a row or a square has it right beside it */
  const z=uxrZ(),r=m.getBoundingClientRect(),q=o.c&&o.c.h==='x'?o.b.getBoundingClientRect():r,W=innerWidth/z,H=innerHeight/z,w=e.offsetWidth,h=e.offsetHeight,cx=(r.left+r.width/2)/z,x=Math.max(8,Math.min(W-w-8,cx-w/2));
  let up=q.top/z-h-10>=8,y=up?q.top/z-h-10:q.bottom/z+10;if(!up&&y+h>H-8)y=Math.max(8,H-h-8);
  e.classList.toggle('uxrdn',!up);e.style.setProperty('--ax',Math.max(14,Math.min(w-14,cx-x))+'px');e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  if(nw&&!uxrStill()){bd.animate([{transform:'scale(.86)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.34,1.45,.5,1)'})}else if(!nw)e.classList.add('uxrmv');
  const st={o,m,i,d};if(pin){UXR.pin=st;uxrSay(d);UXR.top=($('main')||{}).scrollTop||0}else UXR.hov=st;return true}
function uxrMark(b,m){$$('.uxron').forEach(x=>x.classList.remove('uxron'));$$('.uxrsel').forEach(x=>{if(x!==b)x.classList.remove('uxrsel')});if(b&&m){b.classList.add('uxrsel');m.classList.add('uxron')}}
function uxrHide(){UXR.pin=UXR.hov=null;uxrMark();const e=$('#uxrTip');if(!e||e.classList.contains('uxrout'))return false;e.classList.add('uxrout');const f=()=>e.remove();if(uxrStill()||document.hidden)f();else{const a=e.firstChild.animate([{transform:'none',opacity:1},{transform:'scale(.92)',opacity:0}],{duration:120,easing:'ease-in',fill:'forwards'});a.onfinish=f;setTimeout(f,240)}return true}
function uxrToWeek(k){bMode='week';bAnchor=keyToDate(k);if(curView()!=='brief')showView('brief');else renderBrief();const m=$('main');if(m)m.scrollTo({top:0,behavior:uxrStill()?'auto':'smooth'})}
function uxrToMonth(ym){bMode='month';bAnchor=new Date(+ym.slice(0,4),+ym.slice(5,7)-1,1);renderBrief();const m=$('main');if(m)m.scrollTo({top:0,behavior:uxrStill()?'auto':'smooth'})}

/* ---- 4. touch, mouse and keys on the charts ---- */
document.addEventListener('click',e=>{const tg=e.target;if(!tg.closest||tg.closest('#uxrTip'))return;if(UXR.eat>Date.now()){UXR.eat=0;if(uxrOf(tg)){e.stopPropagation();return}}
  const o=uxrOf(tg);if(o){const m=uxrAt(o,e.clientX,e.clientY,tg);if(!m){if(UXR.pin)uxrHide();return}if(UXR.pin&&UXR.pin.m===m){uxrHide();return}if(uxrShow(o,m,true))vib(6);return}
  const one=tg.closest(UXR_1);if(one&&one.closest('#v-brief')){if(UXR.pin&&UXR.pin.m===one)uxrHide();else uxrOne(one);return}
  if(UXR.pin)uxrHide()});
function uxrOne(el,hov){return uxrShow({b:el,say:UXR_ONE.find(o=>el.matches(o[0]))[1]},el,!hov)}
/* a finger moved sideways over a chart walks through its marks; up and down it scrolls the page as always (touch-action:pan-y) */
document.addEventListener('pointerdown',e=>{UXR.sc=null;if(e.pointerType==='mouse')return;const o=uxrOf(e.target);if(o&&o.c.h!=='e'&&o.c.h!=='y')UXR.sc={o,x:e.clientX,y:e.clientY,id:e.pointerId,on:false}},{passive:true});
document.addEventListener('pointermove',e=>{const s=UXR.sc;if(s&&e.pointerId===s.id){if(!s.on){const dx=Math.abs(e.clientX-s.x);if(dx<8||dx<Math.abs(e.clientY-s.y))return;s.on=true}
    const m=uxrAt(s.o,e.clientX,s.o.c.h==='x'?s.y:e.clientY);if(m&&(!UXR.pin||UXR.pin.m!==m)&&uxrShow(s.o,m,true))vib(4);return}
  if(e.pointerType!=='mouse'||UXR.pin)return;const o=uxrOf(e.target);if(o){if(!uxrMouse())return;const m=uxrAt(o,e.clientX,e.clientY,e.target);if(m){if(!UXR.hov||UXR.hov.m!==m)uxrShow(o,m)}else if(UXR.hov)uxrHide();return}
  const one=e.target.closest&&e.target.closest(UXR_1);if(one&&one.closest('#v-brief')){if(!UXR.hov||UXR.hov.m!==one)uxrOne(one,true)}else if(UXR.hov)uxrHide()},{passive:true});
{const end=e=>{const s=UXR.sc;if(s&&s.on)UXR.eat=Date.now()+350;UXR.sc=null};document.addEventListener('pointerup',end,{passive:true});document.addEventListener('pointercancel',end,{passive:true})}
/* the browser's own tooltip never comes on top of the bubble */
document.addEventListener('pointerover',e=>{const o=uxrOf(e.target);if(o){const m=e.target.closest(o.c.m);if(m)uxrTxt(m)}else{const x=e.target.closest&&e.target.closest(UXR_1);if(x)uxrTxt(x)}},{capture:true,passive:true});
document.addEventListener('focusin',e=>{const o=uxrOf(e.target);if(o&&e.target===o.b&&e.target.matches(':focus-visible')&&!UXR.pin){const L_=uxrMarks(o.c,o.b),n=o.b.querySelector('.today,.on,.top')||L_[L_.length-1];if(n)uxrShow(o,L_.includes(n)?n:L_[L_.length-1],true)}});
document.addEventListener('focusout',e=>{if(UXR.pin&&e.target===UXR.pin.o.b&&!(e.relatedTarget&&e.relatedTarget.closest('#uxrTip')))setTimeout(()=>{if(UXR.pin&&document.activeElement!==UXR.pin.o.b&&!document.activeElement.closest('#uxrTip')&&document.activeElement!==document.body)uxrHide()},0)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&($('#uxrTip')&&UXR.pin)){e.preventDefault();e.stopPropagation();uxrHide();return}
  const b=e.target;if(!b.matches||!b.matches('[data-uxrb]'))return;const o=uxrOf(b);if(!o)return;const L_=uxrMarks(o.c,o.b);if(!L_.length)return;let i=UXR.pin&&UXR.pin.o.b===b?UXR.pin.i:-1;const rtl=getComputedStyle(b).direction==='rtl',col=o.b.matches('.ahmap,.pmap')?7:o.b.matches('.wdct')?1:0,row=o.b.matches('.wdct')?7:1;
  const mv={ArrowRight:(rtl?-1:1)*(col||1),ArrowLeft:(rtl?1:-1)*(col||1),ArrowDown:row,ArrowUp:-row}[e.key];let n=null;if(mv!=null)n=i<0?(mv>0?0:L_.length-1):Math.max(0,Math.min(L_.length-1,i+mv));else if(e.key==='Home')n=0;else if(e.key==='End')n=L_.length-1;
  else if((e.key==='Enter'||e.key===' ')&&i>=0){e.preventDefault();const g=$('#uxrTip [data-uxrgo]');if(g)g.click();return}if(n==null)return;e.preventDefault();e.stopPropagation();uxrShow(o,L_[n],true)},true);
document.addEventListener('scroll',e=>{if(!UXR.pin&&!UXR.hov)return;const m=$('main');if(e.target===m&&UXR.pin&&Math.abs(m.scrollTop-UXR.top)<24)return;if(e.target===m||(e.target.contains&&UXR.pin&&e.target.contains(UXR.pin.m)))uxrHide()},{capture:true,passive:true});
addEventListener('resize',()=>{if(UXR.pin||UXR.hov)uxrHide()});
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(){if(UXR.pin||UXR.hov)uxrHide()});

/* ---- 5. after each drawing: names, stops for the keyboard ---- */
function uxrCharts(root){UXR_CH.forEach(c=>root.querySelectorAll(c.b).forEach(b=>{if(b.dataset.uxrb)return;b.dataset.uxrb=1;b.tabIndex=0;b.setAttribute('role','group');b.setAttribute('aria-label',t(c.l)+' — '+t('uxr.keys'));b.classList.add('scrollx')}))}
hookFn('renderBrief',()=>renderBrief,f=>{renderBrief=f},'pre',function(){if(UXR.pin||UXR.hov)uxrHide()});
hookFn('renderBrief',()=>renderBrief,f=>{renderBrief=f},'post',function(){try{uxrCharts($('#v-brief'))}catch(e){console.error(e)}});
hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(){if(UXR.pin||UXR.hov)uxrHide()});
hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'post',function(){try{uxrCharts($('#infoBox'))}catch(e){}});
hookFn('brChartPaint',()=>brChartPaint,f=>{brChartPaint=f},'post',function(){try{const p=$('.brpie');if(p)uxrCharts(p.parentElement)}catch(e){}});
{const _tb=window.thabatBack;window.thabatBack=function(){if($('#uxrTip')&&uxrHide())return true;return _tb?_tb():false}}
