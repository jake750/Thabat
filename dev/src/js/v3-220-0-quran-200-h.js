/* ============ v3.220.0 Quran list of 200, group H (141–160): statistics and the summary (prefix q8h) ============
   In the «الإحصاء» tab beside the mushaf (qlyStats), under what was there: 153 a remembered period (q8O().stp w|m|y) for 141 pages by weekday and 149 by time of day;
   142 pages by Hijri month  143 totals since the start (pages, minutes)  144 minutes a page, week by week  145 the longest wird and hifz streaks
   146 (khatmas pass every surah alike) the surahs you read most, from the pages logged  147 a year of reading, one cell a day  148 this month against the last
   150 new memorised pages each month  151 repetitions each week  152 juz not read in 30 days  154 every chart copies as a picture
   155 (the weekly review already has its Quran line) your best reading week  156 (option q8O().qcFold) the Quran card on Today folds to one line
   157 «Continue: surah, page» on that card  158 today's hifz portion in lines and surah on it  159 (the calendar glow counts tasks) a dot sized by pages read
   160 a past day in the calendar lists its pages and surahs, and the pages memorised */
const Q8H={charts:{}};
function q8hQ(k){const d=S.days[k];return d&&d.quran||null}
function q8hRd(q){return q?Math.max(+q.read||0,(q.pgs||[]).length):0}
function q8hKeys(){return Object.keys(S.days).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k<=todayKey()).sort()}
function q8hPer(){const v=q8O().stp;return v==='m'||v==='y'?v:'w'}
function q8hRange(){const n=q8hPer()==='w'?7:q8hPer()==='m'?30:365,t0=keyToDate(todayKey()),ks=[];for(let i=n-1;i>=0;i--)ks.push(dKey(addDays(t0,-i)));return ks}
function q8hBars(id,title,labels,vals,opt){opt=opt||{};Q8H.charts[id]={title,labels,vals};const mx=Math.max(1,...vals);
  return`<section class="q8hc" data-q8c="${id}"><div class="q8hch"><h5>${esc(title)}</h5><button type="button" class="q8hcp" data-q8cp="${id}" title="${esc(t('q8h.copyImg'))}" aria-label="${esc(t('q8h.copyImg'))}">${uicSvg('share','')}</button></div>
    <div class="q8hb${opt.many?' many':''}">${vals.map((v,i)=>`<div title="${esc(labels[i]+': '+v+(opt.u?' '+opt.u:''))}"><i style="--h:${v?Math.max(6,Math.round(v/mx*100)):0}%"></i><small>${esc(opt.short?opt.short(labels[i],i):labels[i])}</small>${opt.num===false?'':`<em>${v||''}</em>`}</div>`).join('')}</div></section>`}
async function q8hCopy(id){const C=Q8H.charts[id];if(!C)return;const W=720,H=360,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),cs=getComputedStyle(document.body);
  const bg=cs.getPropertyValue('--panel').trim()||'#111',fg=cs.getPropertyValue('--text').trim()||'#eee',ac=cs.getPropertyValue('--accent').trim()||'#e8b730',mu=cs.getPropertyValue('--muted').trim()||'#999';
  x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=fg;x.font='bold 20px system-ui, sans-serif';x.textAlign='center';x.fillText(C.title,W/2,34);
  const n=C.vals.length,mx=Math.max(1,...C.vals),bw=(W-60)/n,base=H-50;x.font='12px system-ui, sans-serif';
  C.vals.forEach((v,i)=>{const h=Math.round(v/mx*(base-70)),X=30+i*bw;x.fillStyle=ac;x.fillRect(X+bw*.15,base-h,bw*.7,h);if(n<=31){x.fillStyle=fg;if(v)x.fillText(String(v),X+bw/2,base-h-6);x.fillStyle=mu;x.fillText(String(C.labels[i]).slice(0,8),X+bw/2,base+18)}});
  x.fillStyle=mu;x.font='11px system-ui, sans-serif';x.fillText('Thabat',W/2,H-10);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)return;
  try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);toast(t('q8h.copied'))}catch(e){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`thabat-${id}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast(t('q8h.saved'))}}
function q8hStreak(ks,f){let best=0,cur=0,prev=null;ks.forEach(k=>{const ok=f(q8hQ(k));if(ok){cur=prev&&q8gDays(prev,k)===1?cur+1:1;prev=k;if(cur>best)best=cur}});return best}
function q8hHtml(){const ALL=q8hKeys(),Q=S.quran,tk=todayKey(),per=q8hPer(),R=q8hRange(),dn=L().days,lang=LANG==='ar'?'ar':LANG==='tr'?'tr':'en';
  let totP=0,totM=0;ALL.forEach(k=>{const q=q8hQ(k);if(q){totP+=q8hRd(q);try{totM+=qWirdMinOf(q)||0}catch(e){}}});
  /* 141 weekday, 149 time of day */
  const wd=new Array(7).fill(0);R.forEach(k=>{wd[keyToDate(k).getDay()]+=q8hRd(q8hQ(k))});const wOrd=[6,0,1,2,3,4,5].map(i=>(i+(S.settings.weekStart===1?1:0))%7);
  const PK=['fajr','duha','dhuhr','asr','maghrib','isha','night'],pd={};PK.forEach(k=>pd[k]=0);R.forEach(k=>{const q=q8hQ(k);(q&&q.rdl||[]).forEach(e=>{let p=null;try{p=hzdPer(e.ts)}catch(er){}if(p&&p in pd)pd[p]+=+e.n||0})});
  /* 142 Hijri months, 150 new memorised pages per month */
  const hm=new Map(),mm=new Map(),t0=keyToDate(tk);for(let i=0;i<360;i+=1){const d=addDays(t0,-i),h=kheHij(d);if(!h)continue;const key=h.y*100+h.m;if(!hm.has(key)){if(hm.size>=12)break;hm.set(key,{lb:hijri(d).month,v:0})}hm.get(key).v+=q8hRd(q8hQ(dKey(d)))}
  const hmL=[...hm.entries()].sort((a,b)=>a[0]-b[0]);
  const MA=Q.memAt||{},MS=new Set(Q.memorized||[]);for(const p in MA){if(!MS.has(+p))continue;const h=kheHij(keyToDate(MA[p]));if(!h)continue;const key=h.y*100+h.m;if(hm.has(key))mm.set(key,(mm.get(key)||0)+1)}
  /* 144 minutes a page, 151 repetitions, weekly for 8 weeks */
  const wk=[];for(let w=7;w>=0;w--){const ks=[];for(let i=6;i>=0;i--)ks.push(dKey(addDays(t0,-w*7-i)));let p=0,m=0,rp=0;ks.forEach(k=>{const q=q8hQ(k);if(!q)return;p+=q8hRd(q);try{m+=qWirdMinOf(q)||0}catch(e){}const T=q.rpt;if(T)['p','s','r'].forEach(x=>Object.values(T[x]||{}).forEach(v=>rp+=+v||0))});wk.push({lb:gShort(keyToDate(ks[0])),mpp:p&&m?Math.round(m/p*10)/10:0,rp,p})}
  /* 145 streaks */
  const sW=q8hStreak(ALL,q=>q&&qWirdDone(q)),sH=q8hStreak(ALL,q=>q&&q.hifz);
  /* 146 most read surahs, 152 juz untouched in 30 days */
  const sc=new Array(114).fill(0);ALL.forEach(k=>{const q=q8hQ(k);(q&&q.pgs||[]).forEach(p=>{const i=qSurahIdx(+p);if(i>=0)sc[i]++})});const top=sc.map((v,i)=>[i,v]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const jz=new Set();for(let i=0;i<30;i++){const q=q8hQ(dKey(addDays(t0,-i)));(q&&q.pgs||[]).forEach(p=>jz.add(qJuzAt(+p)))}const miss=[];for(let j=1;j<=30;j++)if(!jz.has(j))miss.push(j);
  /* 148 month against month */
  const mSum=off=>{const d=new Date(t0.getFullYear(),t0.getMonth()-off,1),e=off?new Date(t0.getFullYear(),t0.getMonth()-off+1,0):t0;let s=0;for(let x=new Date(d);x<=e;x=addDays(x,1))s+=q8hRd(q8hQ(dKey(x)));return s},m0=mSum(0),m1=mSum(1);
  /* 155 best week */
  let bw=null;{const S7=new Map();ALL.forEach(k=>{const d=keyToDate(k),st=dKey(addDays(d,-((d.getDay()+1)%7)));S7.set(st,(S7.get(st)||0)+q8hRd(q8hQ(k)))});for(const[k,v]of S7)if(v&&(!bw||v>bw[1]))bw=[k,v]}
  /* 147 a year */
  const cells=[];const yS=addDays(t0,-364);for(let i=0;i<365;i++){const d=addDays(yS,i),v=q8hRd(q8hQ(dKey(d)));cells.push(`<i class="l${v?v>=20?4:v>=10?3:v>=5?2:1:0}" title="${esc(hStr(d)+' · '+v)}"></i>`)}
  const lead=(yS.getDay()+1)%7;
  const tile=(lb,v)=>`<div class="qlymt"><small>${esc(lb)}</small><b>${v}</b></div>`;
  return`<div class="q8h"><div class="q8hseg" role="group" aria-label="${esc(t('q8h.per'))}">${[['w','q8h.pw'],['m','q8h.pm'],['y','q8h.py']].map(([k,l])=>`<button type="button" data-q8p="${k}" class="${per===k?'on':''}" aria-pressed="${per===k}">${esc(t(l))}</button>`).join('')}</div>
    <div class="qlym q8htl">${tile(t('q8h.totP'),totP)}${tile(t('q8h.totM'),totM>=120?t('q8h.hours',Math.round(totM/6)/10):t('q8h.mins',totM))}${tile(t('q8h.sW'),sW)}${tile(t('q8h.sH'),sH)}</div>
    <p class="q8hln">${esc(t('q8h.mvm',m0,m1))}${m1?` <i class="${m0>=m1?'up':'dn'}">${m0>=m1?'+':'−'}${Math.abs(Math.round((m0-m1)/m1*100))}%</i>`:''}${bw?` · ${esc(t('q8h.bestW',hStr(keyToDate(bw[0])),bw[1]))}`:''}</p>
    ${q8hBars('wd',t('q8h.wd'),wOrd.map(i=>dn[i]),wOrd.map(i=>wd[i]),{short:l=>l.slice(0,LANG==='ar'?6:3)})}
    ${q8hBars('pd',t('q8h.pd'),PK.map(k=>t('hzd.per.'+k)),PK.map(k=>pd[k]))}
    ${q8hBars('hm',t('q8h.hm'),hmL.map(x=>x[1].lb),hmL.map(x=>x[1].v))}
    ${q8hBars('mm',t('q8h.mm'),hmL.map(x=>x[1].lb),hmL.map(x=>mm.get(x[0])||0))}
    ${q8hBars('mpp',t('q8h.mpp'),wk.map(x=>x.lb),wk.map(x=>x.mpp),{u:t('q8h.minU')})}
    ${q8hBars('rp',t('q8h.rp'),wk.map(x=>x.lb),wk.map(x=>x.rp))}
    <section class="q8hc"><h5>${esc(t('q8h.year'))}</h5><div class="q8hy" style="--lead:${lead}">${'<i class="pad"></i>'.repeat(lead)}${cells.join('')}</div><div class="q8hyl"><span>${esc(t('q8h.less'))}</span>${[0,1,2,3,4].map(l=>`<i class="l${l}"></i>`).join('')}<span>${esc(t('q8h.more'))}</span></div></section>
    <section class="q8hc"><h5>${esc(t('q8h.top'))}</h5>${top.length?`<div class="q8hlist">${top.map(([i,v])=>`<div><span>${esc(LANG==='ar'?QS[i][0]:QS[i][1])}</span><b>${esc(t('q8h.pg',v))}</b></div>`).join('')}</div>`:`<p class="muted">${esc(t('q8h.noPg'))}</p>`}</section>
    <section class="q8hc"><h5>${esc(t('q8h.miss'))}</h5>${miss.length===30?`<p class="muted">${esc(t('q8h.noPg'))}</p>`:miss.length?`<div class="q8hjz">${miss.map(j=>`<button type="button" class="chip" data-q8j="${j}">${j}</button>`).join('')}</div>`:`<p class="muted">${esc(t('q8h.allJ'))}</p>`}</section></div>`}
function q8hBind(box){q8hYearEnd(box);box.querySelectorAll('[data-q8p]').forEach(b=>b.onclick=()=>{q8O().stp=b.dataset.q8p;save();qlyStats()});
  box.querySelectorAll('[data-q8cp]').forEach(b=>b.onclick=()=>q8hCopy(b.dataset.q8cp));
  box.querySelectorAll('[data-q8j]').forEach(b=>b.onclick=()=>{const j=+b.dataset.q8j;qShow(QJ[j-1])})}
hookFn('qlyStats',()=>qlyStats,f=>{qlyStats=f},'post',function(){try{const box=$('#qlySt');if(!box||box.querySelector('.q8h'))return;box.insertAdjacentHTML('beforeend',q8hHtml());q8hBind(box)}catch(e){console.error(e)}});

/* 3.224.1: the year map opens at the latest days (today is at its right end), not at the oldest */
function q8hYearEnd(box){box.querySelectorAll('.q8hy').forEach(g=>{if(g.dataset.end)return;g.dataset.end=1;const go=()=>{g.scrollLeft=g.scrollWidth};
  if(typeof IntersectionObserver==='function'){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){go();io.disconnect()}});io.observe(g)}else readSoon('q8hy',go)})}
/* ---- 156 157 158 the Quran card on Today ---- */
Q8OPT.push({sec:'mushaf',h:'q8h.hT',k:'qcFold',ic:'arrowsV',lb:'q8h.fold',def:false,get:()=>!!q8O().qcFold,set:on=>{if(on)q8O().qcFold=1;else delete q8O().qcFold;try{renderQCard()}catch(e){}}});
hookFn('renderQCard',()=>renderQCard,f=>{renderQCard=f},'post',function(){try{const c=$('#qCard');if(!c)return;const Q=S.quran,p=Q.page,fold=!!q8O().qcFold;c.classList.toggle('q8hfold',fold);
  const ob=$('#qOpenBtn');if(ob&&p){const nx=qCovered(p)<604?khePg(qCovered(p)+1):p;ob.textContent=t('q8h.cont',qSurahAt(nx).name,nx);ob.onclick=()=>{qShowSilent(nx);showView('quran')}}
  const h3=c.querySelector('h3');if(h3&&!h3.querySelector('.q8hfb')){h3.insertAdjacentHTML('beforeend',`<button type="button" class="btn sm ghost q8hfb" aria-expanded="${!fold}" title="${esc(t(fold?'q8h.unfold':'q8h.fold'))}" aria-label="${esc(t(fold?'q8h.unfold':'q8h.fold'))}">${uicSvg('arrowsV','')}</button>`);
    h3.querySelector('.q8hfb').onclick=()=>{const o=q8O();if(o.qcFold)delete o.qcFold;else o.qcFold=1;save();renderQCard()}}
  if(fold&&!c.querySelector('.q8hone')){const q=qDay(todayKey()),bits=[t('q8h.oneW',q8hRd(q),+Q.wird||5)];if(q.hifz)bits.push(t('q8h.oneH'));if(q.review)bits.push(t('q8h.oneR'));c.querySelector('h3').insertAdjacentHTML('afterend',`<p class="q8hone">${esc(bits.join(' · '))}</p>`)}
  const H=Q.hplan,hz=c.querySelector('.qchk[data-qk="hifz"] .lb');if(H&&hz&&!hz.querySelector('.q8hhz')){let parts=[];try{parts=hplToday()}catch(e){}if(parts.length){const x=parts[0];hz.insertAdjacentHTML('beforeend',`<small class="q8hhz">${esc(t('q8h.hz',x.p,x.a,parts[parts.length-1].b,qSurahAt(x.p).name))}</small>`)}}}catch(e){console.error(e)}});

/* ---- 159 160 the calendar ---- */
hookFn('renderCal',()=>renderCal,f=>{renderCal=f},'post',function(){try{$$('#cal .cell[data-k]').forEach(c=>{if(c.classList.contains('fut')||c.querySelector('.q8hdot'))return;const v=q8hRd(q8hQ(c.dataset.k));if(!v)return;
  c.insertAdjacentHTML('beforeend',`<i class="q8hdot" style="--s:${Math.min(1,.35+v/30).toFixed(2)}" title="${esc(t('q8h.calDot',v))}"></i>`)})}catch(e){}});
function q8hRanges(L_){const a=[...new Set(L_.map(Number))].sort((x,y)=>x-y),out=[];let s=null,p=null;a.forEach(x=>{if(s===null){s=p=x}else if(x===p+1)p=x;else{out.push(s===p?''+s:s+'–'+p);s=p=x}});if(s!==null)out.push(s===p?''+s:s+'–'+p);return out.join('، ')}
hookFn('renderDetail',()=>renderDetail,f=>{renderDetail=f},'post',function(k){try{const q=q8hQ(k),box=$('#detail')||document.querySelector('.detail');if(!q||!box||box.querySelector('.q8hdd'))return;const pg=q.pgs||[],hp=q.hifzPages||[];if(!pg.length&&!hp.length)return;
  const sn=L_=>[...new Set(L_.map(p=>qSurahAt(+p).name))].slice(0,6).join('، ');
  box.insertAdjacentHTML('beforeend',`<div class="q8hdd">${pg.length?`<p><b>${esc(t('q8h.dRead'))}</b> ${esc(q8hRanges(pg))} <small class="muted">(${esc(sn(pg))})</small></p>`:''}${hp.length?`<p><b>${esc(t('q8h.dMem'))}</b> ${esc(q8hRanges(hp))} <small class="muted">(${esc(sn(hp))})</small></p>`:''}</div>`)}catch(e){console.error(e)}});
