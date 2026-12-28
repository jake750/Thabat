/* ============ v3.230.0 speed: a tap on the bar answers at once; the mushaf is made ready while the app is idle ============ */
/* 1. The highlight used to move only after the whole new page was drawn (0.3–1 s on a phone with nothing on the screen changing). Now the tapped
      button lights up and its highlight sets off first (graphics chip, so drawing the page cannot hold it), and the page is drawn right after that
      frame. A second tap before that wins. */
var NBT={v:null,n:0};
function nbtGo(v){const n=++NBT.n;if(v===curView()&&!document.hidden){NBT.v=null;uxhTopTap(v);return}if(!MOB.matches||document.hidden||v===curView()){NBT.v=null;showView(v);return}
  NBT.v=v;$$('.navbtn').forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(NVC.m)nvcLeave();else try{l15NavPaint()}catch(e){}
  const go=()=>{if(NBT.n!==n||NBT.v!==v)return;NBT.v=null;VKP.tap=true;try{showView(v)}finally{VKP.tap=false}};requestAnimationFrame(()=>setTimeout(go,0));setTimeout(go,90)}
/* anything else that opens a page in between takes over */
hookFn('showView',()=>showView,f=>{showView=f},'pre',function(){NBT.v=null});
$$('.navbtn').forEach(b=>{b.onclick=()=>nbtGo(b.dataset.v)});
/* 2. The first opening of the Quran read the text pack, its font and the width of every word of the page: up to a second on a phone. Whoever reads
      in the app gets that done in small pieces once the app has been open and quiet for a few seconds. Text riwayat only, and only from this
      device (never a download nobody asked for). */
var QRDY={t:0,done:'',ok:false};
function qrdyIdle(f,ms){if(window.requestIdleCallback)requestIdleCallback(f,{timeout:ms||4000});else setTimeout(()=>f({timeRemaining:()=>8}),60)}
async function qrdyRun(){try{const Q=S.quran||{},r=Q.riwaya,p=+Q.page||1,k=r+':'+p;
    if(QRDY.done===k||curView()==='quran'||document.hidden||perfTier()==='lite'||(!Q.kStart&&p<2)||!RIWAYAT[r]||RIWAYAT[r].kind!=='text'||areaOff('quran'))return;
    if(performance.now()-SEC.inp<1200){QRDY.t=setTimeout(qrdyRun,1500);return}
    QRDY.done=k;
    if(!QB[r]&&!QURAN_PACKS[r]){if(!ANDROID&&location.protocol!=='file:')return;try{await loadScript('mushaf/'+r+'.js')}catch(e){}
      if(!QURAN_PACKS[r]){let kept=null;try{kept=await idbGet('qpack-'+r)}catch(e){}if(!kept)return;QURAN_PACKS[r]=kept}}   /* 3.234: kept, not read a second time by qLoadPack */
    await qLoadPack(r);const B=QB[r],W=[],pv=+Q.view||p;if(!B)return;   /* 3.234: the pages on the screen (view), not the khatma's page */
    for(const q of [pv,pv+1,pv-1]){const g=B.pages[q];if(g)g.ay.forEach(x=>W.push(...x.w))}
    const step=d=>{let i=0;while(W.length&&i<400&&(i<6||d.timeRemaining()>2)){qMeasure(r,W.pop());i++}
      if(curView()==='quran')return;if(W.length)qrdyIdle(step);else{const L=[pv,pv+1,pv-1].filter(q=>B.pages[q]),lay=d=>{while(L.length&&(d.didTimeout||d.timeRemaining()>3)){try{qLayout(r,L.shift())}catch(e){}if(d.didTimeout)break}if(L.length&&curView()!=='quran')qrdyIdle(lay,500);else{QRDY.ok=true;vkpSoon(100)}};qrdyIdle(lay,500)}};
    qrdyIdle(step)}catch(e){}}
QRDY.t=setTimeout(()=>qrdyIdle(qrdyRun),4500);   /* 3.232: or as soon as the other pages are ready (vkpWarm) */
