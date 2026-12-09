/* ============ v3.224.0: the reading timer counts as a repetition ============ */
/* when the timer marks a page read: +1 to that page's repetitions; a memorised page gets one strength level
   for every 3 timer reads (lost → weak → mid → solid); once every page of a surah has been read this way, +1 to the surah */
function rdxOn(){return q8O().rdxOff!==1}
function rdxRep(kind,id){const T=qrpTot(),D=qrpDayO();[T[kind],D[kind]].forEach(o=>{o[id]=(o[id]||0)+1});return T[kind][id]}
function rdxPages(nw){const Q=S.quran,M=new Set(qMem()),st=Q.rdStr||(Q.rdStr={}),sp=Q.rdSp||(Q.rdSp={}),up=[],surs=[];
  nw.forEach(p=>{rdxRep('p',String(p));
    if(M.has(p)){st[p]=(st[p]||0)+1;if(st[p]>=3){st[p]=0;const l=mlvOf(p),i=MLV.indexOf(l);if(i>0){mlvSet([p],MLV[i-1]);up.push([p,MLV[i-1]])}}}else delete st[p];
    qrpSurahsOn(p).forEach(s=>{const a=QS[s][2],b=Math.max(a,QS[s][3]),k=String(s),have=new Set(sp[k]||[]);have.add(p);
      let all=true;for(let x=a;x<=b;x++)if(!have.has(x)){all=false;break}
      if(all){delete sp[k];surs.push([s,rdxRep('s',k)])}else sp[k]=[...have].sort((x,y)=>x-y)})});
  save();
  const msg=[...up.map(([p,l])=>t('rdx.up',p,t('lv.'+l))),...surs.map(([s,n])=>t('rdx.sur',qrpSName(s),n))];
  if(msg.length)toast(msg.join(' · '));try{if(qrpOn())qrpPaint(true)}catch(e){}}
{const _rm=qReadMark;qReadMark=function(pages){const k=todayKey(),before=new Set(qPgsOf(k));const r=_rm.apply(this,arguments);
  try{if(rdxOn()){const nw=qPgsOf(k).filter(p=>!before.has(p));if(nw.length)rdxPages(nw)}}catch(e){console.error(e)}return r}}
try{Q8OPT.push({sec:'hifz',h:'q8e.h',k:'rdx',ic:'repeat',lb:'rdx.opt',def:true,get:()=>rdxOn(),set:on=>{if(on)delete q8O().rdxOff;else q8O().rdxOff=1}})}catch(e){}
