/* ============ v3.233.0 his message 2026-12-21: «سرّع فتح المصحف والإعدادات كمان» ============ */
/* 1. Every press, page entrance and window asked apmCurve for its curve, and each ask walked all ~8,000 style rules (3.215 read the :root rules'
      text to avoid a full restyle): 5–10 ms a time on a phone, three or four times per tap. The answer is kept until the look, the window size,
      the rules or the reduced-motion setting change. */
const APMC={m:new Map(),k:''};
function apmcDrop(){APMC.m.clear()}
{const _c=apmCurveCss;apmCurveCss=function(n){const k=document.styleSheets.length+':'+document.documentElement.className.includes('rmotion');if(APMC.k!==k){APMC.k=k;APMC.m.clear()}
  if(APMC.m.has(n))return APMC.m.get(n);const v=_c(n);APMC.m.set(n,v);return v}}
hookFn('applyTheme',()=>applyTheme,f=>{applyTheme=f},'pre',apmcDrop);
addEventListener('resize',apmcDrop);
try{matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',apmcDrop)}catch(e){}

/* 2. The mushaf stays as it is for six hours instead of five minutes: coming back to it after a while (or to the app from the background)
      drew all of it again, although nothing in it changes with the clock; the day, the language, the look and every Quran setting are in its
      signature (secSig). The side (today's reading, the khatma, the map) was drawn again after every save; now only when something it shows
      changed: the Quran settings and reading days, the settings, the travel marks and the notes that point to pages (tadabbur). */
function qsSig(){let d='';const D=S.days||{};for(const k in D){const q=D[k]&&D[k].quran;if(q)d+=k+JSON.stringify(q)}
  const n=(S.notes||[]).filter(x=>x&&!x.arc&&Array.isArray(x.qp)&&x.qp.length).map(x=>x.qp.join(',')).join(';');
  return[secSig('quran'),VKP.ra||0,JSON.stringify(S.settings),JSON.stringify(S.calMarks||0),n,d].join('|')}
function vkpSideOld(){if(VKP.side)return true;if(VKP.qn===VKP.n)return false;
  try{if(VKP.qs&&VKP.qs===qsSig()){VKP.qn=VKP.n;return false}}catch(e){}return true}
/* 3. The settings page counted every save as a change; now only a change of what it shows. The big lists (days, boards, notes, the library,
      the bin, the timer) are left out of its signature; coming back to the app still counts (permissions can change outside). */
function setSig(){const o={},skip=new Set(['days','boards','wbTpls','notes','nfold','lib','trash','timer','notified','events','recits','audio','habits','_savedAt']);
  for(const k in S)if(!skip.has(k))o[k]=S[k];return JSON.stringify(o)+'|'+Object.keys(S.days||{}).length+'|'+(VKP.ra||0)+'|'+(VKP.vis||0)}
hookFn('renderAll',()=>renderAll,f=>{renderAll=f},'pre',function(){VKP.ra=(VKP.ra||0)+1});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)VKP.vis=(VKP.vis||0)+1});

/* 4. A text mushaf measured every word of the pages it shows on each start (the canvas measures one word at a time: about 0.2 s for the
      three pages at the start on a phone, and again for every new page). The widths are kept with the pack (IndexedDB, next to «qpack-»),
      keyed by the font's size so another font starts over. The font is loaded before any word is measured (qLoadPack), so no wrong width is kept. */
const QWC={t:0,at:0,n:{}};
function qwcKey(r){const P=(typeof QURAN_PACKS==='object'&&QURAN_PACKS[r])||{},f=P.fontBuf?P.fontBuf.byteLength:(P.font||'').length;return f?'qpack-'+r+':w'+f:''}
async function qwcLoad(r){try{const B=QB[r],k=qwcKey(r);if(!B||B.qwc||!k)return;B.qwc=1;const raw=await idbGet(k);if(!raw)return;const o=JSON.parse(raw);
  B.wcache=Object.assign(o,B.wcache||{});QWC.n[r]=Object.keys(B.wcache).length}catch(e){}}
function qwcSave(r){QWC.t=0;try{const B=QB[r],k=qwcKey(r),c=B&&B.wcache;if(!c||!k)return;const n=Object.keys(c).length;if(n<=(QWC.n[r]||0)||n>60000)return;
  QWC.n[r]=n;QWC.at=Date.now();idbSet(k,JSON.stringify(c)).catch(()=>{})}catch(e){}}
{const _lp=qLoadPack;qLoadPack=async function(r){const B=await _lp.apply(this,arguments);if(B&&!B.qwc)await qwcLoad(r);return B}}
{const _m=qMeasure;qMeasure=function(r,w){const B=QB[r],c=B&&B.wcache;if(c&&c[w]!==undefined)return c[w];const x=_m.apply(this,arguments);
  if(!QWC.t&&B&&B.qwc)QWC.t=setTimeout(()=>qrdyIdle(()=>qwcSave(r),20000),Math.max(8000,3e4-(Date.now()-QWC.at)));return x}}
