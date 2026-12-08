/* ============ v3.218.0 Quran list of 200, group F (101–120): the hifz map, the plan and review (prefix q8f) ============
   101 a map cell tells its last review and repetitions  102 (juz numbers existed) a tap on a row's number selects its pages
   103 the colour key folds and stays folded (q8O().lgc)  104 «go to the weakest page»  105 memorised pages per row at its end
   106 whole juz memorised in the map header  107 pause the plan for 1–14 days  108 «skip today» always at hand
   109 the plan's end date in Hijri, then Gregorian  110 tomorrow's lines in the plan  111 the plan's past days in a list
   112 (one-tap review existed) today's review pages as chips that open them  113 review days in a row on the review line
   114 (option q8O().rvWeak) suggest the weakest pages first  115 overdue pages as a badge on the hifz button  116 put a page off to tomorrow (q8O().rvPost)
   117 an estimated review time  118 the last recitation and its grade at the top of the hifz panel  119 days left to the next appointment  120 «this week» against last week */
const Q8F={};
Q8OPT.push({sec:'hifz',h:'q8e.h',k:'rvWeak',ic:'gauge',lb:'q8f.rvWeak',def:false,get:()=>!!q8O().rvWeak,set:on=>{if(on)q8O().rvWeak=1;else delete q8O().rvWeak}});
function q8fDk(k){try{const d=keyToDate(k);return hStr(d)+' · '+gShort(d)}catch(e){return k}}

/* ---- 114 116 which pages are suggested ---- */
function q8fPost(){const o=q8O(),P=o.rvPost||{},tk=todayKey();let ch=false;for(const p in P)if(P[p]<tk){delete P[p];ch=true}if(ch){if(Object.keys(P).length)o.rvPost=P;else delete o.rvPost}return o.rvPost||{}}
{const _rs=qReviewSuggest;qReviewSuggest=function(){const L=_rs.apply(this,arguments);try{const P=q8fPost(),weak=!!q8O().rvWeak;if(!weak&&!Object.keys(P).length)return L;
  const M=qMem().filter(p=>!P[p]);if(!M.length)return L;const n=Math.min(L.length||Math.min(S.quran.review,M.length),M.length);
  if(weak)return M.map(p=>[p,typeof hzdDecay==='function'?hzdDecay(p):0]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,n).map(x=>x[0]).sort((a,b)=>a-b);
  const all=qMem(),ptr=S.quran.reviewPtr%all.length,out=[];for(let i=0;i<all.length&&out.length<n;i++){const p=all[(ptr+i)%all.length];if(!P[p])out.push(p)}return out.sort((a,b)=>a-b)}catch(e){return L}}}

/* ---- 112 113 116 117 the review line ---- */
function q8fStreak(){let n=0,d=keyToDate(todayKey());if(!qDay(todayKey()).review)d=addDays(d,-1);for(let i=0;i<400;i++){const k=dKey(d),q=(S.days[k]||{}).quran;if(!(q&&q.review))break;n++;d=addDays(d,-1)}return n}
function q8fMpp(){try{const L=(S.quran.hzT||[]).filter(r=>r.ps>0&&r.end>r.at).slice(-30);const m=L.reduce((a,r)=>a+(r.end-r.at)/6e4,0),ps=L.reduce((a,r)=>a+r.ps,0);if(ps>=5){const v=m/ps;if(v>0.5&&v<30)return v}}catch(e){}return 3}
function q8fRvLine(root){const row=root&&root.querySelector('.qchk[data-qk="review"]');if(!row||row.querySelector('.q8frv')||!qMem().length)return;const q=qDay(todayKey()),sug=q.review&&q.rv?q.rv:qReviewSuggest();
  const st=q8fStreak(),min=Math.max(1,Math.round(sug.length*q8fMpp())),lb=row.querySelector('.lb');if(!lb)return;
  lb.insertAdjacentHTML('beforeend',`<div class="q8frv"><span class="q8fmeta">${st>1?`${uicSvg('flag','')} ${esc(t('q8f.streak',st))} · `:''}${uicSvg('clock','')} ${esc(t('q8f.est',min))}</span><span class="q8fpg">${sug.slice(0,12).map(p=>`<span class="q8fpc"><button type="button" class="chip" data-q8go="${p}" title="${esc(qSurahAt(p).name)}">${p}</button>${q.review?'':`<button type="button" class="q8fpo" data-q8po="${p}" title="${esc(t('q8f.postT',p))}" aria-label="${esc(t('q8f.postT',p))}">${uicSvg('clock','')}</button>`}</span>`).join('')}</span></div>`);
  lb.querySelectorAll('[data-q8go]').forEach(b=>b.onclick=e=>{e.stopPropagation();showView('quran');qShow(+b.dataset.q8go)});
  lb.querySelectorAll('[data-q8po]').forEach(b=>b.onclick=e=>{e.stopPropagation();const p=+b.dataset.q8po,o=q8O();(o.rvPost||(o.rvPost={}))[p]=dKey(addDays(keyToDate(todayKey()),1));save();renderQAll();toast(t('q8f.posted',p))})}
hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){try{q8fRvLine($('#qToday'))}catch(e){console.error(e)}});

/* ---- 101–106 the map ---- */
function q8fMapPost(){const hm=$('#hmap'),box=$('#qMap');if(!hm||!box)return;const Q=S.quran,M=new Set(Q.memorized||[]),RL=Q.rvLast||{},MA=Q.memAt||{};let T={};try{T=qrpTot().p||{}}catch(e){}
  hm.querySelectorAll('.hc[data-p]').forEach(c=>{if(c.dataset.q8f)return;c.dataset.q8f='1';const p=+c.dataset.p;if(!M.has(p))return;const r=RL[p]||MA[p],n=T[p]||0;
    c.title=c.title+'\n'+(r?t('q8f.last',q8fDk(r)):t('q8f.lastNo'))+(n?' · '+t('q8f.reps',n):'')});
  let full=0;hm.querySelectorAll('.hrow').forEach(r=>{const cs=r.querySelectorAll('.hc[data-p]'),m=[...cs].filter(c=>M.has(+c.dataset.p)).length;if(cs.length&&m===cs.length)full++;
    if(!r.querySelector('.q8fcn'))r.insertAdjacentHTML('beforeend',`<em class="q8fcn${m===cs.length&&m?' ok':''}" title="${esc(t('q8f.rowN',m,cs.length))}">${m||''}</em>`);
    const jl=r.querySelector('.jl');if(jl&&!jl.dataset.q8f){jl.dataset.q8f='1';jl.setAttribute('role','button');jl.tabIndex=0;jl.title=t('q8f.selRow');const go=()=>{cs.forEach(c=>qSel.add(+c.dataset.p));renderQMap()};jl.onclick=go;jl.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}}});
  const h=box.querySelector('h3>span:last-child');if(h&&full&&!h.querySelector('.q8fjz')&&Q.div!=='hizb')h.insertAdjacentHTML('beforeend',` <small class="q8fjz">· ${esc(t('q8f.juzFull',full))}</small>`);
  const lg=box.querySelector('.hlegend');if(lg&&!box.querySelector('.q8flgb')){const fold=!!q8O().lgc;lg.classList.toggle('q8fshut',fold);
    lg.insertAdjacentHTML('beforebegin',`<div class="q8fmb"><button type="button" class="btn sm ghost q8flgb" aria-expanded="${!fold}">${uicSvg('palette','')} ${esc(t('q8f.key'))}</button>${M.size?`<button type="button" class="btn sm ghost q8fwk">${uicSvg('target','')} ${esc(t('q8f.weak'))}</button>`:''}</div>`);
    box.querySelector('.q8flgb').onclick=e=>{const o=q8O(),f=!o.lgc;if(f)o.lgc=1;else delete o.lgc;save();lg.classList.toggle('q8fshut',f);e.currentTarget.setAttribute('aria-expanded',!f)};
    const wk=box.querySelector('.q8fwk');if(wk)wk.onclick=()=>{const L=qMem().map(p=>[p,hzdDecay(p)]).sort((a,b)=>b[1]-a[1]);if(!L.length)return;const p=L[0][0];showView('quran');qShow(p);toast(t('q8f.weakGo',p,qSurahAt(p).name))}}}
hookFn('renderQMap',()=>renderQMap,f=>{renderQMap=f},'post',function(){try{q8fMapPost()}catch(e){console.error(e)}});

/* ---- 107–111 the plan window ---- */
function q8fNextParts(){const H=S.quran.hplan;if(!H||H.ro)return[];let p,l;const pos=hplPos(),tk=todayKey();p=pos.p;l=pos.l;
  if(!(H.log||{})[tk]){let left=H.lines;while(left>0&&(H.to-p)*H.dir>=0){const take=Math.min(left,HPL_LINES-l);left-=take;l+=take;if(l>=HPL_LINES){l=0;p+=H.dir}}}
  const parts=[];let left=H.lines;while(left>0&&(H.to-p)*H.dir>=0){const take=Math.min(left,HPL_LINES-l);parts.push({p,a:l+1,b:l+take});left-=take;l+=take;if(l>=HPL_LINES){l=0;p+=H.dir}}return parts}
function q8fNextDay(){const H=S.quran.hplan,D=H.days||[0,1,2,3,4,5,6];let d=addDays(keyToDate(todayKey()),1);for(let i=0;i<8;i++){if(D.includes(d.getDay()))return d;d=addDays(d,1)}return d}
hookFn('hplOpen',()=>hplOpen,f=>{hplOpen=f},'post',function(){try{const w=$('#infoBox .hplw'),H=S.quran.hplan;if(!w||!H||w.querySelector('.q8fpl'))return;const tk=todayKey();
  const total=(Math.abs(H.to-H.from)+1)*HPL_LINES,pct=Math.round((total-hplLeft())/total*100),fin=keyToDate(hplFinish()),p0=w.querySelector(':scope>p');
  if(p0&&p0.textContent===t('hpl.prog',pct,gStr(fin)))p0.innerHTML=`${esc(t('hpl.prog',pct,hStr(fin)))}<small class="q8fg">${esc(gStr(fin))}</small>`;
  const box=document.createElement('div');box.className='q8fpl';const nx=q8fNextParts(),nd=q8fNextDay(),paused=H.pause&&H.pause>=tk;
  const part=x=>x.a===1&&x.b===HPL_LINES?t('hpl.page',x.p):t('hpl.part',x.p,x.a,x.b);
  const log=Object.entries(H.log||{}).sort((a,b)=>a[0]<b[0]?1:-1).slice(0,30);
  box.innerHTML=(nx.length?`<div class="hplt"><b>${esc(t('q8f.next',hStr(nd)))}</b><div>${nx.map(x=>`<button class="btn sm ghost" data-hgo="${x.p}">${esc(part(x))}</button>`).join('')}</div></div>`:'')+
    `<div class="hplt"><b>${uicSvg('clock','')} ${esc(t('q8f.pauseT'))}</b><div class="q8fpz">${paused?'':`<button class="btn sm" data-q8pz="0"${(H.log||{})[tk]?' disabled':''}>${esc(t('q8f.skip'))}</button>`}${[3,7,14].map(n=>`<button class="btn sm ghost" data-q8pz="${n}">${esc(t('q8f.pauseN',n))}</button>`).join('')}</div><p class="muted">${esc(t('q8f.pauseSub'))}</p></div>`+
    (log.length?`<details class="q8flog"><summary>${esc(t('q8f.log',log.length))}</summary><div>${log.map(([k,n])=>`<div><span>${esc(q8fDk(k))}</span><b>${esc(t('hpl.ln',n))}</b></div>`).join('')}</div></details>`:'');
  const a=w.querySelector('.hpla');if(a)a.before(box);else w.append(box);
  box.querySelectorAll('[data-hgo]').forEach(x=>x.onclick=()=>{$$('.modal.on').forEach(m=>m.classList.remove('on'));showView('quran');qShow(+x.dataset.hgo)});
  box.querySelectorAll('[data-q8pz]').forEach(b=>b.onclick=()=>{const n=+b.dataset.q8pz;H.pause=dKey(addDays(keyToDate(tk),Math.max(0,n-1)));save();hplOpen();toast(n?t('q8f.paused',n):t('q8f.skipped'))})}catch(e){console.error(e)}});

/* ---- 115 the hifz button's badge ---- */
hookFn('hzdBtnPaint',()=>hzdBtnPaint,f=>{hzdBtnPaint=f},'post',function(){try{const b=$('#hzdBtn');if(!b)return;const n=hzdOverdue();let e=b.querySelector('.q8fbd');if(!n){if(e)e.remove();return}
  if(!e){b.insertAdjacentHTML('beforeend','<em class="q8fbd"></em>');e=b.querySelector('.q8fbd')}e.textContent=n>99?'99+':n;b.title=t('q8f.overdue',n)}catch(e){}});

/* ---- 118 119 120 the top of the hifz panel ---- */
function q8fWeek(off){const ks=new Set(periodKeys('week',addDays(keyToDate(todayKey()),-7*off))),st=keyToDate([...ks].sort()[0]);
  const Q=S.quran,nw=Object.values(Q.memAt||{}).filter(k=>ks.has(k)).length;let rv=0;ks.forEach(k=>{const q=(S.days[k]||{}).quran;if(q&&q.review)rv+=(q.rv||[]).length||1});
  const a=+st,b=a+7*864e5,min=Math.round((Q.hzT||[]).filter(r=>r.at>=a&&r.at<b&&r.end>r.at).reduce((s,r)=>s+(r.end-r.at)/6e4,0));return{nw,rv,min}}
function q8fTop(){const Q=S.quran,L=(Q.tsm||[]).slice().sort((a,b)=>a.d<b.d?1:-1),last=L[0],N=Q.tsNx&&Q.tsNx.d&&Q.tsNx.d>=todayKey()?Q.tsNx.d:(typeof qhfNextAppt==='function'?qhfNextAppt():null);
  const gr=x=>x==null||x===''?'':typeof x==='number'?t('qhf.sc',x):t('qc1.gr.'+x);
  const W=q8fWeek(0),P=q8fWeek(1),cmp=(a,b)=>a===b?'':`<i class="${a>b?'up':'dn'}">${a>b?'+':'−'}${Math.abs(a-b)}</i>`;
  const dd=N?Math.round((keyToDate(N)-keyToDate(todayKey()))/864e5):null;
  return`<section class="q8ftop"><div class="q8fts"><div><small>${esc(t('q8f.tsLast'))}</small><b>${last?esc(q8fDk(last.d)):esc(t('q8f.tsNone'))}</b>${last&&last.gr!=null?`<span class="q8fgr">${esc(gr(last.gr))}</span>`:''}</div>
    <div><small>${esc(t('q8f.tsNext'))}</small><b>${N?esc(dd===0?t('q8f.today'):dd===1?t('q8f.tomorrow'):t('q8f.inDays',dd)):esc(t('q8f.tsNoNext'))}</b>${N?`<span class="muted">${esc(q8fDk(N))}</span>`:''}</div></div>
    <div class="q8fwk2"><h5>${esc(t('q8f.week'))}</h5><div><span><b>${W.nw}</b>${cmp(W.nw,P.nw)}<small>${esc(t('q8f.wNew'))}</small></span><span><b>${W.rv}</b>${cmp(W.rv,P.rv)}<small>${esc(t('q8f.wRv'))}</small></span><span><b>${W.min}</b>${cmp(W.min,P.min)}<small>${esc(t('q8f.wMin'))}</small></span></div><p class="muted">${esc(t('q8f.wPrev',P.nw,P.rv,P.min))}</p></div></section>`}
hookFn('hzdOpen',()=>hzdOpen,f=>{hzdOpen=f},'post',function(){try{const w=$('#infoBox .hzdw');if(!w||w.querySelector('.q8ftop'))return;w.insertAdjacentHTML('afterbegin',q8fTop())}catch(e){console.error(e)}});
/* 107 a pause moves the end date with it */
{const _f=hplFinish;hplFinish=function(){const k=_f.apply(this,arguments);try{const H=S.quran.hplan,tk=todayKey();if(H&&H.pause&&H.pause>=tk){const n=Math.round((keyToDate(H.pause)-keyToDate(tk))/864e5)+1;return dKey(addDays(keyToDate(k),n))}}catch(e){}return k}}
