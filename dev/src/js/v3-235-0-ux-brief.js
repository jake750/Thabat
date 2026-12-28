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
 {b:'.pmap',m:'i:not(.e)',h:'g',pan:1,l:'pm.t',say(i,el){const s=uxrTxt(el).split(' · '),on=$('#infoBox [data-pm].on');return{t:s[0],f:[on?on.textContent:'',s[1]],k:dKey(addDays(keyToDate(todayKey()),i-364))}}}];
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
  const one=uxrOneOf(tg);if(one){if(UXR.pin&&UXR.pin.m===one)uxrHide();else uxrOne(one);return}
  if(UXR.pin)uxrHide()});
/* a tile with ▲▼ answers wherever it is touched, except on a number that switches between rounded and exact */
function uxrOneOf(tg){if(!tg.closest)return null;const o=tg.closest('#v-brief .skytile');if(o)return o;const c=tg.closest('#bTiles .tile');return c&&!tg.closest('.ux4rd')?c.querySelector('.cmpd'):null}
function uxrOne(el,hov){return uxrShow({b:el,say:UXR_ONE.find(o=>el.matches(o[0]))[1]},el,!hov)}
/* a finger moved sideways over a chart walks through its marks; up and down it scrolls the page as always (touch-action:pan-y) */
document.addEventListener('pointerdown',e=>{UXR.sc=null;if(e.pointerType==='mouse')return;const o=uxrOf(e.target);if(o&&o.c.h!=='e'&&o.c.h!=='y'&&!o.c.pan)UXR.sc={o,x:e.clientX,y:e.clientY,id:e.pointerId,on:false}},{passive:true});
document.addEventListener('pointermove',e=>{const s=UXR.sc;if(s&&e.pointerId===s.id){if(!s.on){const dx=Math.abs(e.clientX-s.x);if(dx<8||dx<Math.abs(e.clientY-s.y))return;s.on=true}
    const m=uxrAt(s.o,e.clientX,s.o.c.h==='x'?s.y:e.clientY);if(m&&(!UXR.pin||UXR.pin.m!==m)&&uxrShow(s.o,m,true))vib(4);return}
  if(e.pointerType!=='mouse'||UXR.pin)return;const o=uxrOf(e.target);if(o){if(!uxrMouse())return;const m=uxrAt(o,e.clientX,e.clientY,e.target);if(m){if(!UXR.hov||UXR.hov.m!==m)uxrShow(o,m)}else if(UXR.hov)uxrHide();return}
  const one=uxrOneOf(e.target);if(one){if(!UXR.hov||UXR.hov.m!==one)uxrOne(one,true)}else if(UXR.hov)uxrHide()},{passive:true});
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

/* ---- 6. going from period to period: the title answers in the same moment, the cards follow, quick taps draw only the last one ---- */
const UXRN={t:0,at:0,mv:false,memo:false,M:{}};
function uxrHas(){return periodKeys(bMode,bAnchor).includes(todayKey())}
function uxrHead(){brHead();if(brHij()){const ks=periodKeys(bMode,bAnchor),h=hijri(keyToDate(ks[Math.floor(ks.length/2)]));$('#bTtl').textContent=`${h.month} ${h.year}`}const b=$('#bHijB');if(b)b.hidden=bMode!=='month';uxrBtns()}
function uxrBtns(){const cur=uxrHas(),fut=!cur&&periodKeys(bMode,bAnchor)[0]>todayKey(),n=$('#bNext'),w=$('#bNow');if(n)n.setAttribute('aria-disabled',cur||fut);if(w)w.setAttribute('aria-disabled',cur);$$('#bSeg button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('on')))}
function uxrPaint(dir){uxrHide();uxrHead();clearTimeout(UXRN.t);cancelAnimationFrame(UXRN.r);const now=Date.now(),quick=now-UXRN.at<350;UXRN.at=now;
  const run=()=>{clearTimeout(UXRN.t);cancelAnimationFrame(UXRN.r);UXRN.t=0;UXRN.memo=true;try{renderBrief()}finally{UXRN.memo=false}uxrGrow()};
  if(document.hidden){run();return}
  if(quick)UXRN.t=setTimeout(run,170);else{UXRN.r=requestAnimationFrame(()=>{clearTimeout(UXRN.t);UXRN.t=setTimeout(run,0)});UXRN.t=setTimeout(run,120)}}
function uxrShift(d){if(d>0&&$('#bNext').getAttribute('aria-disabled')==='true'){uxrNo($('#bNext'));return}shiftAnchor(d);if(bMode==='month')UXRN.mv=true;uxrPaint(d)}
function uxrNow(){if(uxrHas()){uxrNo($('#bNow'));return}bAnchor=logicalDate(Date.now());uxrPaint(0)}
function uxrMode(m){if(m===bMode)return;if(m==='week'&&UXRN.mv&&uxrHas())bAnchor=logicalDate(Date.now());UXRN.mv=false;bMode=m;uxrPaint(0)}
/* nothing further that way: the button says so with a small shake */
function uxrNo(b){if(b&&!uxrStill())b.animate([{transform:'none'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:220,easing:'ease-out'})}
function uxrGrow(){if(uxrStill()||document.hidden||curView()!=='brief')return;$$('#bPlot .cols>.col').forEach((c,i)=>c.animate([{transform:'scaleY(0)'},{transform:'none'}],{duration:360,delay:Math.min(i,14)*14,easing:'cubic-bezier(.22,1.2,.36,1)',fill:'backwards'}))}
/* the records, the weekday table and the consistency score read the whole history and do not depend on the period: kept while the data stays the same */
function uxrMemo(k,f){if(!UXRN.memo||S.timer.mode!=='idle')return f();const key=VKP.n+todayKey(),m=UXRN.M[k];if(m&&m.key===key)return m.v;const v=f();UXRN.M[k]={key,v};return v}
{const _r=crRecords;crRecords=function(){return uxrMemo('rec',_r)}}
{const _w=wdStats;wdStats=function(){return uxrMemo('wd',_w)}}
{const _c=consScore;consScore=function(k){return uxrMemo('cons'+k,()=>_c(k))}}

/* the cards slide to their new places when the order changes */
function uxrSlide(fn){const v=$('#v-brief'),H=innerHeight;if(!v||uxrStill()){fn();return}const vis=r=>r.bottom>-80&&r.top<H+80,A=new Map([...v.children].map(c=>[c,c.getBoundingClientRect()]));fn();
  [...v.children].forEach(c=>{const a=A.get(c),b=c.getBoundingClientRect();if(!b.height||!vis(b)&&!(a&&vis(a)))return;const d=a?a.top-b.top:60;if(Math.abs(d)<2)return;c.animate([{transform:`translateY(${Math.max(-H,Math.min(H,d))/uxrZ()}px)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.22,1.12,.36,1)'})})}

/* ---- 7. the control that had the focus keeps it when the page is drawn again ---- */
const UXR_F='button,a[href],input,select,textarea,[tabindex="0"]';
function uxrFoc(root){const a=document.activeElement;if(!a||a===document.body||!root||!root.contains(a)||a===root)return null;const host=a.closest('[id]')||root,id=host.id;return{a,id,n:host===a?-1:[...host.querySelectorAll(UXR_F)].indexOf(a)}}
function uxrFocBack(f){if(!f||f.a.isConnected||document.activeElement&&document.activeElement!==document.body)return;const h=document.getElementById(f.id),e=h&&(f.n<0?h:h.querySelectorAll(UXR_F)[f.n]);if(e)e.focus({preventScroll:true})}
hookFn('renderBrief',()=>renderBrief,f=>{renderBrief=f},'pre',function(){UXR.foc=uxrFoc($('#v-brief'))});

/* ---- 8. rows of choices: which one is on is announced, the arrows move between them ---- */
function uxrSeg(box,label){if(!box)return;const bs=[...box.querySelectorAll('button')];if(!box.dataset.uxrs){box.dataset.uxrs=1;box.setAttribute('role','group');if(label)box.setAttribute('aria-label',label);
    box.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const L_=[...box.querySelectorAll('button')],i=L_.indexOf(e.target.closest('button'));if(i<0)return;e.preventDefault();e.stopPropagation();const n=L_[i+(getComputedStyle(box).direction==='rtl'?-d:d)];if(n){const id=n.id||null,ix=L_.indexOf(n);n.focus();n.click();setTimeout(()=>{if(!n.isConnected){const b2=box.isConnected?box:document.getElementById(box.id),q=b2&&(id?document.getElementById(id):b2.querySelectorAll('button')[ix]);if(q)q.focus({preventScroll:true})}},0)}})}
  bs.forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('on')))}
hookFn('brChartPaint',()=>brChartPaint,f=>{brChartPaint=f},'post',function(){try{const k=$('#brKind');if(k){k.querySelectorAll('button').forEach(b=>{if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',t('bk3.'+b.dataset.k))});uxrSeg(k,t('brief.daily'))}}catch(e){}});
hookFn('renderBrief',()=>renderBrief,f=>{renderBrief=f},'post',function(){try{
  const h=$('#bTtl');if(h&&!h.hasAttribute('aria-live')){h.setAttribute('aria-live','polite');h.setAttribute('aria-atomic','true')}
  uxrBtns();uxrSeg($('#bSeg'),t('brief.wTitle')+' / '+t('brief.mTitle'));uxrFocBack(UXR.foc)}catch(e){console.error(e)}});

/* ---- 9. the tools menu ---- */
{const add=(g,after,ids)=>{const L_=BT_GROUPS.find(x=>x[0]===g)[1],i=after?L_.indexOf(after)+1:L_.length;L_.splice(i,0,...ids)};add('review','crWkBtn',['crrBtn']);add('review','hmBtn',['hm2Btn','hyrB','gyrB']);BT_GROUPS.push(['uxr',['bHijB']])}
Object.assign(BT_INFO,{crrBtn:'uxr.i.crr',hm2Btn:'uxr.i.hm2',hyrB:'uxr.i.hyr',gyrB:'uxr.i.gyr',bHijB:'uxr.i.hij'});
const UXR_IC={crrBtn:'⇆',hm2Btn:'⇆',hyrB:'🌙',gyrB:'📆',bHijB:'🌙'};
hookFn('btSort',()=>btSort,f=>{btSort=f},'post',function(){const P=$('#btPanel');if(!P)return;P.setAttribute('role','menu');P.setAttribute('aria-label',t('bt.t'));const tb=$('#btTools');if(tb){tb.setAttribute('aria-haspopup','menu');tb.setAttribute('aria-controls','btPanel')}
  P.querySelectorAll('.btitem').forEach(b=>{b.setAttribute('role',b.id==='bHijB'?'menuitemcheckbox':'menuitem');b.tabIndex=-1;b.removeAttribute('title');if(b.id==='bHijB')b.setAttribute('aria-checked',!!S.settings.brHijri);if(UXR_IC[b.id]&&!b.dataset.uxri){b.dataset.uxri=1;if(!b.querySelector('svg')&&!/^\s*[⇆🌙📆]/u.test(b.textContent))b.insertAdjacentHTML('afterbegin',UXR_IC[b.id]+' ')}});
  P.querySelectorAll('.btgrp').forEach(g=>g.hidden=![...g.querySelectorAll('.btlist>button')].some(b=>!b.hidden));
  if(!P.querySelector('.uxrfade'))P.insertAdjacentHTML('beforeend','<i class="uxrfade" aria-hidden="true"></i>')});
const uxrItems=()=>[...$$('#btPanel .btitem')].filter(b=>!b.hidden&&b.offsetParent!==null);
function uxrFade(P){const f=P.querySelector('.uxrfade');if(f)f.classList.toggle('on',P.scrollTop+P.clientHeight<P.scrollHeight-12)}
function uxrHi(P,tb){if(!P.dataset.uxrw){P.dataset.uxrw=1;P.addEventListener('scroll',()=>uxrFade(P),{passive:true})}P.scrollTop=0;uxrFade(P);
  const r=tb.getBoundingClientRect(),q=P.getBoundingClientRect();P.style.transformOrigin=((r.left+r.width/2-q.left)/uxrZ()).toFixed(0)+'px 0';
  if(!uxrStill()&&!document.hidden)P.animate([{transform:'scale(.9) translateY(-8px)',opacity:0},{transform:'none',opacity:1}],{duration:280,easing:'cubic-bezier(.34,1.35,.5,1)'});
  if(UXR.key){const i=uxrItems()[0];if(i)i.focus({preventScroll:true})}}
function uxrBye(P,tb){const foc=P.contains(document.activeElement);const end=()=>{if(!P.classList.contains('uxrbye'))return;P.classList.remove('uxrbye');P.hidden=true};P.classList.add('uxrbye');if(foc)tb.focus({preventScroll:true});
  if(uxrStill()||document.hidden){end();return}const a=P.animate([{transform:'none',opacity:1},{transform:'scale(.94) translateY(-6px)',opacity:0}],{duration:130,easing:'ease-in',fill:'forwards'});a.onfinish=()=>{end();a.cancel()};setTimeout(end,260)}
document.addEventListener('keydown',e=>{UXR.key=e.key==='Enter'||e.key===' '||e.key==='ArrowDown';if(e.key==='ArrowDown'&&e.target.id==='btTools'&&!btOpen()){e.preventDefault();btToggle(true);return}
  if(!btOpen())return;const L_=uxrItems(),i=L_.indexOf(document.activeElement);let n=null;if(e.key==='ArrowDown')n=(i+1)%L_.length;else if(e.key==='ArrowUp')n=i<=0?L_.length-1:i-1;else if(e.key==='Home')n=0;else if(e.key==='End')n=L_.length-1;else if(e.key==='Tab'){btToggle(false);return}
  if(n==null||!L_[n])return;e.preventDefault();e.stopPropagation();L_[n].focus();L_[n].scrollIntoView({block:'nearest'})},true);
document.addEventListener('pointerdown',()=>{UXR.key=false},{capture:true,passive:true});
/* the touch that closes the menu does nothing else */
document.addEventListener('click',e=>{if(!UXR.eatAll)return;const on=UXR.eatAll>Date.now();UXR.eatAll=0;if(on&&!e.target.closest('#btPanel')){e.preventDefault();e.stopPropagation()}},true);
{const _tb=window.thabatBack;window.thabatBack=function(){if(btOpen()){btToggle(false);return true}return _tb?_tb():false}}

/* ---- 10. the cards ---- */
/* ▲ 17% never breaks over two lines, and «no change» is written instead of ▲ 0% */
function uxrPct(pc){return pc?`<span class="${pc>0?'up':'dn'}">${pc>0?'▲':'▼'}\u00a0${Math.abs(pc)}%</span>`:`<span class="uxreq">${esc(t('uxr.eq'))}</span>`}
function uxrCid(c){return c&&(S.settings.categories||[]).some(x=>x.id===c.id)?` data-uxrc="${esc(c.id)}"`:''}
const uxrBtnLike=(e,lab)=>{if(!e.hasAttribute('role'))e.setAttribute('role','button');e.tabIndex=0;if(lab)e.setAttribute('aria-label',lab)};
document.addEventListener('click',e=>{const tg=e.target;if(!tg.closest||!tg.closest('#v-brief,#infoBox'))return;if(tg.closest('.ux4rd'))return;const c=tg.closest('[data-uxrc]');if(c){catSessOpen(c.dataset.uxrc);return}
  const k=tg.closest('[data-uxrk],[data-uxrw],[data-uxrm]');if(k){const m=$('#infoModal'),d=k.dataset;if(m)m.classList.remove('on');if(d.uxrk)crNav(d.uxrk);else if(d.uxrw)uxrToWeek(d.uxrw);else uxrToMonth(d.uxrm)}});
/* things made into buttons here answer Enter and Space like any button */
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const b=e.target;if(!b.matches||!b.matches('#v-brief [role=button]:not(button),#infoBox [role=button]:not(button)'))return;e.preventDefault();b.click()});
function uxrCards(){
  $$('#v-brief [data-uxrc]').forEach(r=>{const n=r.matches('.brow')?r.querySelector('.nm'):r;uxrBtnLike(n,(n.textContent||'').trim()+' — '+t('uxr.sessOf'))});
  $$('#bLegend .legb').forEach(b=>{uxrBtnLike(b);b.setAttribute('aria-label',b.textContent.trim()+' — '+t('uxr.sessOf'))});
  const R=UX4.rec,T=$$('#bRec .crt');T.forEach((b,i)=>{const to=(f,l)=>{b.disabled=false;b.onclick=f;b.dataset.uxrto=l};
    if(R&&i===1&&R.week&&R.week.v)to(()=>uxrToWeek(R.week.k),'uxr.wk');if(R&&i===2&&R.month&&R.month.v&&!S.settings.brHijri)to(()=>uxrToMonth(R.month.k),'uxr.mo');
    if(!b.disabled){const x=q=>(b.querySelector(q)||{}).textContent||'';b.setAttribute('aria-label',[x('small')+': '+x('b'),x('em'),t(b.dataset.uxrto||'uxr.open')].filter(Boolean).join('، '))}});
  $$('#bMom .sm13m').forEach(b=>b.setAttribute('aria-label',[...b.querySelectorAll('span:not(.sm13qi),b,small')].map(x=>x.textContent).join(' ')+'، '+t('uxr.open')));
  const an=$('#hb7SpB');if(an)an.onclick=uxrSport;uxrGoals($('#bPlan'));$$('#bNg [data-ngx]').forEach(b=>{const n=b.closest('.ngr').querySelector('.ngh b');b.setAttribute('aria-label',t('ng.del')+': '+(n?n.textContent:''))})}
hookFn('renderBrief',()=>renderBrief,f=>{renderBrief=f},'post',function(){try{uxrCards();uxrFocBack(UXR.foc)}catch(e){console.error(e)}});
hookFn('brChartPaint',()=>brChartPaint,f=>{brChartPaint=f},'post',function(){try{$$('.brpl [data-uxrc]').forEach(b=>uxrBtnLike(b))}catch(e){}});

/* ---- 11. goals and health ---- */
function uxrSport(){uiAsk(t('hb7.spAsk'),String(S.settings.spWk||150),v=>{const n=parseInt(String(v).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[^\d]/g,''),10);if(!n)return;S.settings.spWk=Math.max(10,Math.min(3000,n));save();renderBrief();toast(t('hb7.spG',S.settings.spWk))},{max:4,num:1})}
/* a field that is missing something: it turns red, shakes once, takes the focus, and the reason is read out */
function uxrBad(i,msg){if(!i)return;i.classList.add('uxrbad');i.setAttribute('aria-invalid','true');if(!uxrStill())i.animate([{transform:'none'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'none'}],{duration:280});i.focus();if(msg)toast(msg);
  const ok=()=>{i.classList.remove('uxrbad');i.removeAttribute('aria-invalid');i.removeEventListener('input',ok)};i.addEventListener('input',ok)}
const UXRG={};
function uxrGoals(root){if(!root)return;root.querySelectorAll('.glit').forEach(r=>{const g=GOALS().find(x=>x.id===r.dataset.id);if(!g)return;const ck=r.querySelector('[data-gck]'),m=r.querySelector('[data-gm]'),p=r.querySelector('[data-gp]'),d=r.querySelector('[data-gdel]'),nm=g.text||'';
  if(ck){ck.setAttribute('aria-label',nm);r.classList.add('uxrck');r.addEventListener('click',e=>{if(!e.target.closest('button,input'))ck.click()})}
  if(m){m.setAttribute('aria-label',t('uxr.minus')+': '+nm);m.disabled=!g.prog}if(p)p.setAttribute('aria-label',t('uxr.plus')+': '+nm);if(d){d.setAttribute('aria-label',t('del')+': '+nm);d.classList.add('uxrdel')}
  const b=r.querySelector('.glbar i');if(b){const v=parseFloat(b.style.width)||0,o=UXRG[g.id];UXRG[g.id]=v;if(o!=null&&o!==v&&v>0&&!uxrStill()&&!document.hidden){b.style.transformOrigin=uxrRtl()?'100% 50%':'0 50%';b.animate([{transform:`scaleX(${(o/v).toFixed(3)})`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.22,1.2,.36,1)'})}}})}
/* the goals window: what was typed, the place in the list and the focus stay when it is drawn again */
hookFn('renderGoals',()=>renderGoals,f=>{renderGoals=f},'pre',function(){const b=$('#glBox'),l=b.querySelector('.gllist');UXRG.$={n:GOALS().length,v:($('#glIn')||{}).value,ty:($('#glType')||{}).value,tg:($('#glTg')||{}).value,wy:($('#glWhy')||{}).value,top:l?l.scrollTop:0,foc:uxrFoc(b),open:$('#glModal').classList.contains('on')}});
hookFn('renderGoals',()=>renderGoals,f=>{renderGoals=f},'post',function(){const o=UXRG.$||{},b=$('#glBox'),added=GOALS().length>o.n;uxrGoals(b);
  if(o.open){if(!added&&o.v)$('#glIn').value=o.v;if(o.ty&&o.ty!==$('#glType').value){$('#glType').value=o.ty;$('#glType').onchange()}if(!added&&o.tg)$('#glTg').value=o.tg;if(!added&&o.wy&&$('#glWhy'))$('#glWhy').value=o.wy;const l=b.querySelector('.gllist');l.scrollTop=added?l.scrollHeight:o.top;if(added)$('#glIn').focus({preventScroll:true});else uxrFocBack(o.foc)}
  $('#glP').setAttribute('aria-label',t('prev'));$('#glN').setAttribute('aria-label',t('next'));uxrSeg($('#glSeg'),t('gl.t'));$('#glIn').setAttribute('aria-label',t('gl.ph'));$('#glTg').setAttribute('aria-label',t('gl.target'));
  /* adding without a name or a number says what is missing */
  const chk=e=>{if(e.type==='keydown'&&e.key!=='Enter')return;const i=$('#glIn'),n=$('#glTg');let bad=null;if(!i.value.trim())bad=[i,'uxr.gName'];else if(!n.hidden&&!(+n.value>0))bad=[n,'uxr.gNum'];if(bad){e.preventDefault();e.stopImmediatePropagation();uxrBad(bad[0],t(bad[1]))}else if(e.type==='keydown'){e.preventDefault();e.stopImmediatePropagation();$('#glGo').click()}};
  $('#glGo').addEventListener('click',chk,true);$('#glIn').addEventListener('keydown',chk,true);$('#glTg').addEventListener('keydown',chk,true);if($('#glWhy'))$('#glWhy').addEventListener('keydown',chk,true)});
/* a goal in hours: saving is the main button, Enter saves, and the field at fault is shown */
hookFn('ngNew',()=>ngNew,f=>{ngNew=f},'post',function(){const go=$('#ngGo'),E=$('#ngE'),x=$('#infoX');if(!go)return;const _f=go.onclick;E.setAttribute('role','alert');E.classList.add('uxrerr');if(x){x.textContent=t('lt.cancel');x.classList.remove('pri');x.classList.add('ghost')}
  go.onclick=()=>{E.textContent='';_f();if(E.textContent&&$('#infoModal').classList.contains('on')){const h=$('#ngH'),f=$('#ngF').value,to=$('#ngT').value;uxrBad(!$('#ngN').value.trim()?$('#ngN'):!(+h.value>0)?h:!f?$('#ngF'):$('#ngT'))}else if(!$('#infoModal').classList.contains('on'))setTimeout(()=>{const c=$('#ngAdd');if(c)c.focus({preventScroll:true})},0)};
  $('#infoBox .ngf').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();go.click()}});if(!MOB.matches)setTimeout(()=>$('#ngN').focus(),60)});

/* ---- 12. the windows: the place and the focus stay when a window draws itself again after a choice ---- */
const UXRW={};
function uxrKeep(name,get,set,after){
  hookFn(name,get,set,'pre',function(){const b=$('#infoBox'),on=$('#infoModal').classList.contains('on')&&b.dataset.uxrbx===name;UXRW.s=on?{f:uxrFoc(b),t:b.scrollTop,i:(b.querySelector('.infob')||{}).scrollTop||0,v:(document.activeElement||{}).id}:null});
  hookFn(name,get,set,'post',function(){const b=$('#infoBox'),s=UXRW.s;b.dataset.uxrbx=name;if(s){b.scrollTop=s.t;const q=b.querySelector('.infob');if(q)q.scrollTop=s.i;uxrFocBack(s.f)}if(after)try{after(b,!!s)}catch(e){console.error(e)}})}
hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(){const b=$('#infoBox');if(b){delete b.dataset.uxrbx;UXRW.o=$('#infoModal').classList.contains('on')}});
/* a window opened from the summary starts at its top, not where the one before was left */
hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'post',function(){if(!UXRW.o&&curView()==='brief'){const b=$('#infoBox'),q=b.querySelector('.infob');b.scrollTop=0;if(q)q.scrollTop=0}});
uxrKeep('crWeeks',()=>crWeeks,f=>{crWeeks=f});
uxrKeep('crMonths',()=>crMonths,f=>{crMonths=f});
uxrKeep('crRange',()=>crRange,f=>{crRange=f},b=>{['crr1','crr2','crr3','crr4'].forEach((id,i)=>{const e=$('#'+id);if(e)e.setAttribute('aria-label',t(i<2?'uxr.perA':'uxr.perB')+': '+t(i%2?'ng.to':'ng.from'))})});
uxrKeep('hm2Open',()=>hm2Open,f=>{hm2Open=f},b=>{['hmA','hmB'].forEach((id,i)=>['m','y'].forEach(x=>{const e=$('#'+id+x);if(e)e.setAttribute('aria-label',t(i?'uxr.monB':'uxr.monA')+': '+t(x==='m'?'uxr.month':'uxr.year'))}))});
uxrKeep('crcOpen',()=>crcOpen,f=>{crcOpen=f});
uxrKeep('qtrOpen',()=>qtrOpen,f=>{qtrOpen=f});
uxrKeep('hyrOpen',()=>hyrOpen,f=>{hyrOpen=f});
uxrKeep('gyrOpen',()=>gyrOpen,f=>{gyrOpen=f});
uxrKeep('openPrayMap',()=>openPrayMap,f=>{openPrayMap=f},b=>{uxrSeg(b.querySelector('.pmseg'),t('pm.t'));const m=b.querySelector('.pmap');if(m)readSoon('uxrPm',()=>{m.scrollLeft=m.scrollWidth})});
hookFn('openMonthReview',()=>openMonthReview,f=>{openMonthReview=f},'post',function(){$$('#infoBox [data-mr]').forEach(a=>{const l=a.parentElement.querySelector('label');if(l)a.setAttribute('aria-label',l.textContent.trim())})});
hookFn('hmReview',()=>hmReview,f=>{hmReview=f},'post',function(){const h=$('#infoBox .hmcmp');if(h){uxrSeg(h,t('crx.cmp'));h.addEventListener('click',()=>uxrSeg(h))}});
hookFn('sm13RecLog',()=>sm13RecLog,f=>{sm13RecLog=f},'post',function(){$$('#infoBox .sm13rl li').forEach(l=>{if(l.dataset.uxrm&&S.settings.brHijri){delete l.dataset.uxrm;return}uxrBtnLike(l)})});
hookFn('catSessOpen',()=>catSessOpen,f=>{catSessOpen=f},'post',function(){const c=$('#infoBox .cses');if(!c)return;c.querySelectorAll('.csesr').forEach(r=>uxrBtnLike(r));const h=c.querySelectorAll('.csesr[hidden]');if(h.length){c.insertAdjacentHTML('beforeend',`<button type="button" class="btn sm" id="uxrRest">${esc(t('uxr.rest',h.length))}</button>`);$('#uxrRest').onclick=()=>{h.forEach(x=>x.hidden=false);$('#uxrRest').remove();h[0].focus({preventScroll:true})}}});

/* the image of the month: a waiting shape at once instead of an empty window; the last choice wins */
function uxrWait(){const b=$('#rvBox'),im=$('#rvImg');UXR.rv=(UXR.rv||0)+1;b.setAttribute('aria-busy','true');if(im)im.classList.add('uxrdim');else b.innerHTML=`<h2 style="font-size:18px">📜 ${esc(t('rv.btn'))}</h2><div class="uxrskel" role="status" aria-label="${esc(t('uxr.wait'))}"></div>`;
  $$('#rvSeg button').forEach(x=>{const on=x.dataset.k===RV.mode;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});return UXR.rv}
{const _o=openReview;openReview=async function(...a){const had=document.activeElement&&document.activeElement.closest('#rvSeg')?RV.mode:null;await _o(...a);const b=$('#rvBox');if(b.querySelector('#rvImg')){b.removeAttribute('aria-busy');$('#rvImg').alt=t('rv.btn')+' — '+t('rv.'+RV.mode);uxrSeg($('#rvSeg'),t('rv.btn'));if(had){const q=$('#rvSeg .on');if(q)q.focus({preventScroll:true})}}}}

/* ---- 13. what is written in a review says that it was saved ---- */
const UXR_NOTE='#hmNote,#infoBox [data-qr],#infoBox [data-mr],#p90Ci';
document.addEventListener('input',e=>{const a=e.target;if(!a.matches||!a.matches(UXR_NOTE))return;const h=a.closest('label,.field');if(!h)return;let s=h.querySelector('.uxrsaved');if(!s){s=uxrEl('<small class="uxrsaved" role="status"></small>');a.after(s)}s.classList.remove('on');clearTimeout(a._uxt);a._uxt=setTimeout(()=>{s.textContent='✓ '+t('uxr.saved');if(typeof uicPass==='function')try{uicPass(s)}catch(x){}s.classList.add('on');a._uxt=setTimeout(()=>s.classList.remove('on'),2200)},500)});

/* ---- 14. the weekly review: what was typed is kept until it is finished, the dots lead to their steps ---- */
const UXR_WK='thabat.uxrwr';
function uxrDraft(){try{return JSON.parse(localStorage.getItem(UXR_WK)||'null')}catch(e){return null}}
function uxrGrab(){if(!WR||!$('#wrModal').classList.contains('on'))return;const g=$('#wrGood');if(g){WR.good=g.value;WR.improve=$('#wrImp').value}$$('#wrBox .wrf').forEach(i=>WR.focus[+i.dataset.i]=i.value)}
function uxrDraftSave(){if(!WR)return;try{localStorage.setItem(UXR_WK,JSON.stringify({wk:WR.wk,good:WR.good,improve:WR.improve,focus:WR.focus,step:WR.step,at:Date.now()}))}catch(e){}}
document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('#wrBox')&&e.target.matches('textarea,.wrf')){uxrGrab();clearTimeout(UXR.wt);UXR.wt=setTimeout(uxrDraftSave,250)}});
hookFn('openWeekReview',()=>openWeekReview,f=>{openWeekReview=f},'pre',function(){UXR.ws=null});
hookFn('openWeekReview',()=>openWeekReview,f=>{openWeekReview=f},'post',function(){const d=uxrDraft();if(d&&WR&&d.wk===WR.wk&&d.at>((REV()[WR.wk]||{}).at||0)&&(d.good||d.improve||(d.focus||[]).some(Boolean))){WR.good=d.good||'';WR.improve=d.improve||'';WR.focus=(d.focus||[]).concat(['','','']).slice(0,3);WR.step=Math.min(4,d.step||0);renderWR();toast(t('uxr.draft'))}});
hookFn('renderWR',()=>renderWR,f=>{renderWR=f},'pre',function(){const b=$('#wrBox'),l=b.querySelector('.wrun');UXR.wf=$('#wrModal').classList.contains('on')?{f:uxrFoc(b),t:l?l.scrollTop:0}:null});
hookFn('renderWR',()=>renderWR,f=>{renderWR=f},'post',function(){const b=$('#wrBox'),W=WR,was=UXR.ws,st=W.step,moved=was!=null&&was!==st;UXR.ws=st;
  const top=b.querySelector('.wrtop small');if(top)top.insertAdjacentHTML('beforeend',` · <span class="uxrstep">${esc(t('uxr.of',st+1,5))}</span>`);
  b.querySelectorAll('.wrdots i').forEach((d,i)=>{uxrBtnLike(d,t('uxr.step',i+1));if(i===st)d.setAttribute('aria-current','step');d.onclick=()=>{if(i===W.step)return;uxrGrab();W.step=i;renderWR()};d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();d.click()}}});
  const nx=$('#wrNext'),lt=$('#wrLater');if(nx&&st===4){const f=nx.onclick;nx.onclick=()=>{f();clearTimeout(UXR.wt);try{localStorage.removeItem(UXR_WK)}catch(e){}}}else if(nx){const f=nx.onclick;nx.onclick=()=>{f();uxrDraftSave()}}
  if(lt){const f=lt.onclick;lt.onclick=()=>{f();clearTimeout(UXR.wt);if(W.good||W.improve||W.focus.some(Boolean)){uxrDraftSave();toast(t('uxr.kept'))}}}
  if(moved){const y=b.querySelector('.wrbody');if(!uxrStill()&&!document.hidden)y.animate([{transform:`translateX(${(st>was?1:-1)*(uxrRtl()?-26:26)}px)`,opacity:0},{transform:'none',opacity:1}],{duration:280,easing:'cubic-bezier(.22,1.12,.36,1)'});b.scrollTop=0;
    const q=!MOB.matches&&y.querySelector('textarea,input.wrf')||$('#wrNext');if(q)q.focus({preventScroll:true})}
  else if(UXR.wf){const l=b.querySelector('.wrun');if(l)l.scrollTop=UXR.wf.t;uxrFocBack(UXR.wf.f)}
  uxrGoals(b)});

/* ---- 15. the week as a story ---- */
let UXRS=null;
function uxrStory(SL,keys){if(UXRS)UXRS.close(true);const n=SL.length,back=document.activeElement,still=uxrStill(),rtl=uxrRtl();let i=0,an=null,held=0,hold=false,down=null,paused=false,ht=0;
  const ov=uxrEl(`<div class="story uxrst" role="dialog" aria-modal="true" aria-label="${esc(t('sty.btn'))}"><div class="stybars">${SL.map(()=>'<i><b></b></i>').join('')}</div><div class="uxrsh"><span>${esc(gShort(keyToDate(keys[0]))+' – '+gShort(keyToDate(keys[keys.length-1])))}</span><span class="uxrsn"></span></div><button type="button" class="styx" aria-label="${esc(t('d.close'))}">✕</button><div class="styc" aria-live="polite"></div><button type="button" class="styhit uxrb" aria-label="${esc(t('prev'))}"></button><button type="button" class="styhit uxrf" aria-label="${esc(t('next'))}"></button></div>`);document.body.append(ov);
  const q=s=>ov.querySelector(s),C=q('.styc');
  const show=d=>{const s=SL[i];C.innerHTML=`<div class="styi">${s[0]}</div><div class="styk">${s[1]}</div><div class="styv">${s[2]}</div><div class="stys">${s[3]||''}</div>`;q('.uxrsn').textContent=t('uxr.of',i+1,n);const B=ov.querySelectorAll('.stybars i');B.forEach((b,j)=>{b.classList.toggle('done',j<i);b.classList.toggle('now',j===i)});
    if(an){an.onfinish=null;an.cancel();an=null}if(!still){if(d)C.animate([{transform:`translateX(${d*(rtl?-34:34)}px) scale(.97)`,opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.22,1.12,.36,1)'});
      an=B[i].firstChild.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:5000});an.onfinish=()=>step(1);if(paused||hold||document.hidden)an.pause()}};
  const play=()=>{if(an&&!paused&&!hold&&!document.hidden)an.play()},stop=()=>{if(an)an.pause()};
  const close=fast=>{if(UXRS!==me)return;UXRS=null;if(an){an.onfinish=null;an.cancel()}removeEventListener('keydown',kd,true);document.removeEventListener('visibilitychange',vis);const end=()=>ov.remove();
    const b=back&&back.isConnected&&back!==document.body?back:$('#styBtn');if(b)b.focus({preventScroll:true});if(fast||still||document.hidden){end();return}ov.style.pointerEvents='none';const a=ov.animate([{transform:ov.style.transform||'none',opacity:1},{transform:'translateY(60px) scale(.94)',opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});a.onfinish=end;setTimeout(end,360)};
  const step=d=>{i+=d;if(i>=n){close();return}if(i<0)i=0;show(d)};const me=UXRS={close};
  const toggle=()=>{paused=!paused;ov.classList.toggle('uxrpz',paused);paused?stop():play()},vis=()=>document.hidden?stop():play();document.addEventListener('visibilitychange',vis);
  const kd=e=>{const k=e.key;if(k==='Escape')close();else if(k==='ArrowLeft')step(rtl?1:-1);else if(k==='ArrowRight')step(rtl?-1:1);else if(k===' ')toggle();else if(k==='Tab'){const L_=[q('.styx'),q('.uxrb'),q('.uxrf')],j=L_.indexOf(document.activeElement);L_[(j+(e.shiftKey?-1:1)+3)%3].focus()}else return;e.preventDefault();e.stopPropagation()};addEventListener('keydown',kd,true);
  const go=d=>()=>{if(held){held=0;return}step(d)};q('.styx').onclick=()=>close();q('.uxrb').onclick=go(-1);q('.uxrf').onclick=go(1);
  /* a long press holds the slide, a pull down closes, a sideways swipe goes on */
  ov.addEventListener('pointerdown',e=>{if(e.target.closest('.styx'))return;down={x:e.clientX,y:e.clientY,t:Date.now()};held=0;clearTimeout(ht);ht=setTimeout(()=>{hold=true;stop()},220)});
  ov.addEventListener('pointermove',e=>{if(!down)return;const dy=e.clientY-down.y,dx=Math.abs(e.clientX-down.x);if(dy>12&&dy>dx){down.d=dy;ov.style.transform=`translateY(${(dy*.6).toFixed(0)}px) scale(${Math.max(.9,1-dy/2400).toFixed(3)})`}});
  const up=e=>{clearTimeout(ht);if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,lg=Date.now()-down.t>260;down=null;const wasHold=hold;hold=false;if(e.type==='pointerup'&&dy>90&&dy>Math.abs(dx)){held=1;close();return}
    if(ov.style.transform){ov.animate([{transform:ov.style.transform},{transform:'none'}],{duration:220,easing:'ease-out'});ov.style.transform=''}
    if(e.type==='pointerup'&&Math.abs(dx)>50){held=1;setTimeout(()=>held=0,60);step((dx<0)!==rtl?1:-1);return}if(wasHold&&lg||Math.abs(dx)>12||Math.abs(dy)>12){held=1;setTimeout(()=>held=0,60)}play()};
  ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);ov.addEventListener('contextmenu',e=>e.preventDefault());
  show(0);if(!still&&!document.hidden)ov.animate([{transform:'scale(.92) translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.22,1.2,.36,1)'});q('.styx').focus({preventScroll:true})}
{const _tb=window.thabatBack;window.thabatBack=function(){if(UXRS){UXRS.close();return true}return _tb?_tb():false}}
