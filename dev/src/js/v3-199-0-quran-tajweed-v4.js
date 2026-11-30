/* ============ v3.199.0: Quran list item 86, his pick: tajweed colours on the Hafs text mushaf from the KFGQPC V4 fonts (Quran Foundation) ============ */
/* Source (his choice, 2026-11-30): per-page COLRv1 fonts of the King Fahd Complex (V4) from verses.quran.foundation, and the words of each page with their
   glyph codes (code_v2) and line numbers from api.quran.com (mushaf=19, the V4 tajweed mushaf). Nothing is typed or made up here: every word on a tajweed page
   is the glyph the Complex drew for it. Both are loaded at run time and kept by the browser's own cache (API 8 days, fonts ~300 days); nothing is stored
   by the app, so their terms on local copies do not apply. The surah name lines and the basmala come from the Hafs text pack, as on the plain pages.
   Words carry data-k like the plain pages (marks, selection, the ayah bar, hide test work as before) and data-t with the plain Hafs text (copy, the word menu).
   First letters and the gradual fade need the letters, so they show the plain page. Dark mushaf: the font's own dark palette (base-palette 1). */
const QV4={pg:{},ld:{},fail:{},last:null},QV4_T=1615;
const QV4_API=p=>`https://api.quran.com/api/v4/verses/by_page/${p}?words=true&word_fields=code_v2,text_qpc_hafs,line_number,page_number&per_page=all&mushaf=19`;
const QV4_FONT=p=>`https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p${p}.woff2`;
function qv4Want(){return !!(S.quran&&S.quran.tjw)}
function qv4On(){return qv4Want()&&S.quran.riwaya==='hafs'&&!(typeof HZD!=='undefined'&&(HZD.fl||HZD.fd))}
function qv4Pal(p){let st=$('#qv4Pal');if(!st){st=document.createElement('style');st.id='qv4Pal';document.head.append(st)}
  st.textContent+=`@font-palette-values --qv4d${p}{font-family:"QV4${p}";base-palette:1}.mushaf.dark .mp.qv4[data-p="${p}"]{font-palette:--qv4d${p}}`}
async function qv4Load(p){if(QV4.pg[p])return QV4.pg[p];if(QV4.ld[p])return QV4.ld[p];
  QV4.ld[p]=(async()=>{const r=await fetch(QV4_API(p));if(!r.ok)throw new Error('api '+r.status);const d=await r.json();
    const lines={};let n=0;(d.verses||[]).forEach(v=>{const k=String(v.verse_key||'');if(!/^\d+:\d+$/.test(k))return;
      (v.words||[]).forEach(w=>{if(+w.page_number!==p||!w.code_v2||!(w.line_number>=1&&w.line_number<=15))return;
        (lines[w.line_number]=lines[w.line_number]||[]).push([String(w.code_v2),k,w.char_type_name==='end'?1:0,String(w.text_qpc_hafs||'')]);n++})});
    if(!n)throw new Error('empty page');
    const ff=new FontFace('QV4'+p,`url(${QV4_FONT(p)}) format("woff2")`,{display:'block'});await ff.load();document.fonts.add(ff);qv4Pal(p);
    delete QV4.fail[p];return QV4.pg[p]={lines}})();
  try{return await QV4.ld[p]}catch(e){delete QV4.ld[p];QV4.fail[p]=Date.now();throw e}}
/* draws one tajweed page into .mp (the box is the same as the plain page's: 15 lines of the same height) */
function qv4Render(el){const p=+el.dataset.p,B=QB.hafs,D=QV4.pg[p],g=B&&B.pages[p];const box=el.parentElement;if(!D||!g||!box)return false;
  const Wb=box.clientWidth,Hb=box.clientHeight;if(!Wb||!Hb)return false;const Lh=Hb/15,short=p<=2;
  if(!D.nat){if(!qCtx)qCtx=document.createElement('canvas').getContext('2d');qCtx.font=`100px "QV4${p}"`;D.nat={};for(const l in D.lines)D.nat[l]=D.lines[l].reduce((a,w)=>a+qCtx.measureText(w[0]).width,0)}
  /* one size on every page: QV4_T is the width of a usual line at 100px; the few wider lines are pressed to the line width (they were up to 7 % wider) */
  const mx=Math.max(1,...Object.values(D.nat));const fs=short?Math.min(Wb*.8/(mx/100),Lh*.62):Math.min(Wb*.985/(QV4_T/100),Lh*.62),lineW=short?Wb:Math.min(Wb,QV4_T*fs/100);
  let h='';for(let l=1;l<=15;l++){const W=D.lines[l];
    if(W){const px=D.nat[l]*fs/100,sq=!short&&px>lineW*1.003?` style="width:${px.toFixed(1)}px;align-self:center;transform:scaleX(${(lineW/px).toFixed(4)})"`:'';
      const cen=short||px<lineW*.7;   /* a line far shorter than the others (rare) is centred, not spread */
      h+=`<div class="ml qv4l${cen?' c':''}"${sq}>${W.map(w=>`<span data-k="${w[1]}" data-t="${esc(w[3])}">${w[2]?`<i class="aen">${esc(w[0])}</i>`:`<b>${esc(w[0])}</b>`}</span>`).join('')}</div>`}
    else{const t_=g.ln[l];
      if(t_&&t_.k==='n')h+=`<div class="ml sn"><span class="snb">سورة ${esc(QS[t_.s-1][0])}</span></div>`;
      else if(t_&&t_.k==='b')h+=`<div class="ml c qv4b">${esc(B.bas)}</div>`;
      else if(!short)h+=`<div class="ml"></div>`}}
  el.classList.add('qv4');el.dataset.qv4w=Wb+'x'+Hb;
  el.style.cssText=`font-family:'QV4${p}';font-size:${fs}px;--lh:${Lh}px;--qfs:${Math.min(Lh*.6,fs*1.15)}px;width:${lineW}px;${short?'justify-content:center':''}`;
  el.innerHTML=h;return true}
/* the outer wrapper of qRenderMP: a tajweed page when the switch is on and its data is in; else the plain page, and the tajweed one replaces it when it arrives */
{const _r=qRenderMP;qRenderMP=function(el){if(!el||!el.dataset||el.dataset.r!=='hafs'||!qv4On()){if(el&&el.classList)el.classList.remove('qv4');return _r.apply(this,arguments)}
  const p=+el.dataset.p,box=el.parentElement;delete el.dataset.qpdk;
  if(el.classList.contains('qv4')&&el.querySelector('.qv4l')&&box&&el.dataset.qv4w===box.clientWidth+'x'+box.clientHeight)return;
  if(QV4.pg[p]&&qv4Render(el)){qv4Ahead(p);return}
  el.classList.remove('qv4');_r.apply(this,arguments);
  if(QV4.fail[p]&&Date.now()-QV4.fail[p]<60e3)return;
  qv4Load(p).then(()=>{if(el.isConnected&&qv4On()&&qv4Render(el)){try{qApplyMarks()}catch(e){}try{qb2SecPaint()}catch(e){}}qv4Ahead(p)})
    .catch(()=>{if(!QV4.toasted){QV4.toasted=1;try{toast(t(navigator.onLine===false?'qv4.net':'qv4.fail'))}catch(e){}}})}}
/* the next pages in reading order are fetched while you read this one (not on «save data») */
function qv4Ahead(p){if(navigator.connection&&navigator.connection.saveData)return;[p+1,p+2,p-1].forEach((q,i)=>{if(q>=1&&q<=604&&!QV4.pg[q]&&!QV4.ld[q]&&!QV4.fail[q])setTimeout(()=>{if(qv4On())qv4Load(q).catch(()=>{})},400+i*500)})}
/* first letters / fade read the letters: switch those pages to plain first, and back when they end */
try{hookFn('hzdPrep',()=>hzdPrep,f=>{hzdPrep=f},'pre',function(){try{$$('#spread .mp.qv4').forEach(el=>{el.classList.remove('qv4');qRenderMP(el)});qApplyMarks()}catch(e){}})}catch(e){}
try{hookFn('hzdApply',()=>hzdApply,f=>{hzdApply=f},'post',function(){try{if(!qv4On())return;let n=0;$$('#spread .mp[data-r="hafs"]').forEach(el=>{if(!el.classList.contains('qv4')){qRenderMP(el);n++}});if(n)qApplyMarks()}catch(e){}})}catch(e){}
/* the word under the finger, for the word menu (its text is a glyph code on tajweed pages) */
document.addEventListener('pointerdown',e=>{const s=e.target&&e.target.closest&&e.target.closest('.qv4l span[data-k]');QV4.last=s||null},true);
{const _am=qAyahMenu;qAyahMenu=function(s,a,x,y,w,...r){const L_=QV4.last;if(L_&&L_.isConnected&&w!=null&&w===L_.textContent)w=L_.dataset.t||'';return _am.call(this,s,a,x,y,w,...r)}}
/* copy from a tajweed page: the plain Hafs words, ayah numbers as ﴿n﴾ (same as plain pages) */
window.addEventListener('copy',e=>{const sel=getSelection();if(!sel||!sel.rangeCount||sel.isCollapsed)return;const rg=sel.getRangeAt(0);
  const lines=[...document.querySelectorAll('#spread .ml')].filter(l=>rg.intersectsNode(l));if(!lines.some(l=>l.classList.contains('qv4l')))return;
  const out=[];let cur=[];const flush=()=>{if(cur.length){out.push(cur.join(' '));cur=[]}};
  lines.forEach(l=>{if(!l.classList.contains('qv4l')){const tx=l.textContent.trim();if(tx){flush();out.push(tx)}return}
    l.querySelectorAll(':scope>span[data-k]').forEach(sp=>{if(!rg.intersectsNode(sp))return;const tx=(sp.dataset.t||'').trim();if(!tx)return;
      if(sp.querySelector('.aen')){const d=tx.replace(/[^٠-٩۰-۹0-9]/g,'');if(d)cur.push('﴿'+d+'﴾')}else cur.push(tx)})});
  flush();const text=out.join('\n').replace(/[ \t]+/g,' ').trim();if(!text)return;e.clipboardData.setData('text/plain',text);e.preventDefault();e.stopPropagation()},true);
/* the switch */
function qv4Set(on){const Q=S.quran;if(on)Q.tjw=true;else delete Q.tjw;save();
  if(on&&Q.riwaya!=='hafs')toast(t('qv4.hafsOnly'));
  if(curView()==='quran')renderQuran();try{qv4SwPaint()}catch(e){}}
function qv4SwPaint(){const on=qv4Want();['#qv4Opt','#qv4Sw'].forEach(id=>{const b=$(id);if(b){b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}});
  const o=$('#qv4Opt');if(o)o.hidden=S.quran.riwaya!=='hafs'}
/* in the «…» tools of the mushaf, with the other display options */
try{hookFn('qaToolsExtras',()=>qaToolsExtras,f=>{qaToolsExtras=f},'post',function(){try{const o=$('#qaOpts');if(!o||$('#qv4Opt'))return;
  o.insertAdjacentHTML('afterbegin',`<button type="button" class="qaopt" id="qv4Opt" title="${esc(t('qv4.credit'))}">${uicSvg('palette','')}<span>${esc(t('qv4.sw'))}</span><i></i></button>`);
  $('#qv4Opt').onclick=e=>{e.stopPropagation();qv4Set(!qv4Want())};qv4SwPaint()}catch(e){console.error(e)}})}catch(e){}
try{hookFn('qaOptsState',()=>qaOptsState,f=>{qaOptsState=f},'post',function(){try{qv4SwPaint()}catch(e){}})}catch(e){}
/* in the Quran settings window, with the credit under it */
try{hookFn('qpdSetOpen',()=>qpdSetOpen,f=>{qpdSetOpen=f},'post',function(){try{const o=$('#infoBox .qpdset section .qaopts');if(!o||$('#qv4Sw'))return;
  o.insertAdjacentHTML('afterbegin',`<button class="qaopt" id="qv4Sw" aria-pressed="false">${uicSvg('palette','')}<span>${esc(t('qv4.sw'))}</span><i></i></button>`);
  o.insertAdjacentHTML('afterend',`<p class="qv4cr">${esc(t('qv4.credit'))} ${esc(t('qv4.netS'))}</p>`);
  $('#qv4Sw').onclick=()=>qv4Set(!qv4Want());qv4SwPaint()}catch(e){console.error(e)}})}catch(e){}
