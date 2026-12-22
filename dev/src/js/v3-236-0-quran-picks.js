/* ============ v3.236.0 his picks from the Quran review list (dev/lists/2026-12-22-quran-review-list.md): 1 «ب», 3, 4, 6, 9, 15 (prefix r36) ============ */
/* 1  the tafsir sheet on the phone: the source is a list beside the title, the buttons stand at the bottom of the screen, the rest is in «…»
   3  the juz strip follows the page on the screen: qjPg() in v3-73-0
   4  the turn arrows leave the page after the first turn by a swipe and come back for a moment when its edge is touched
   6  al-Mukhtasar comes with the app: TFS_SRC, tfsGet (QuranEnc.com, the publisher's text, V1.0.0), dev/mktafsir.py
   9  ayat that start or end with a word: qb2Match, #qb2Pos in v3-192-0
   15 look-alike ayat found in the Hafs text of the app itself: the ayat that share a long phrase with one ayah */
const R36={open:false,lg:null,ids:null,nvT:0};

/* ---- 1 the tafsir sheet ---- */
/* every button of the old head stays there (hidden on the phone): the bar and the menu press it, so what later code hangs on it keeps working */
const R36_MORE=[['q8dTfGo','book','q8d.tfGo'],['tfx2B','books','tfx.cmpT'],['tfsCopy','clipboard','r36.copy'],['tfsBoard','pushpin','q.toBoard'],['tfsPlay','play','r36.play'],['tfkB','flag','tfk.t']];
const R36_CH='<svg class="uic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg>';
function r36Tx(k){return t(k).replace(/^[\p{Extended_Pictographic}▶⏸️‍+\s]+/u,'')}
function r36Sheet(){const sh=$('#tfsSheet'),head=sh&&sh.querySelector('.sheet-head'),body=$('#tfsBody');if(!head||!body)return;
  if(!$('#r36Src')){$('#tfsClose').insertAdjacentHTML('beforebegin','<button type="button" class="r36src" id="r36Src" aria-haspopup="menu"><span></span><i class="r36ch">'+R36_CH+'</i></button>');$('#r36Src').onclick=e=>r36Pop(e.currentTarget,r36SrcMenu);
    body.insertAdjacentHTML('afterend','<div class="r36bar" id="r36Bar" role="toolbar"></div>')}
  const src=$('#r36Src');src.firstChild.textContent=tfsName(TF.src);src.title=t('r36.src');src.setAttribute('aria-label',t('r36.src')+': '+tfsName(TF.src));
  const bar=$('#r36Bar');if(bar.dataset.l!==LANG){bar.dataset.l=LANG;bar.setAttribute('aria-label',t('r36.bar'));
    const ib=(id,ic,l)=>`<button type="button" class="r36i" id="${id}" title="${esc(l)}" aria-label="${esc(l)}">${ic}</button>`;
    bar.innerHTML=`<button type="button" class="r36s" id="r36P"><i class="r36p">${R36_CH}</i><span>${esc(t('r36.prev'))}</span></button>${ib('r36N',uicSvg('pencil',''),r36Tx('q.tdb'))}${ib('r36F',uicSvg('search',''),t('tfx.sB'))}${ib('r36M','<svg class="uic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>',t('r36.more'))}<button type="button" class="r36s" id="r36X"><span>${esc(t('r36.next'))}</span><i class="r36n">${R36_CH}</i></button>`;
    $('#r36P').onclick=()=>$('#tfsPrev').click();$('#r36X').onclick=()=>$('#tfsNext').click();$('#r36N').onclick=()=>$('#tfsNote').click();
    $('#r36F').onclick=()=>{const b=$('#tfxSB');if(b)b.click()};$('#r36M').setAttribute('aria-haspopup','menu');$('#r36M').onclick=e=>r36Pop(e.currentTarget,r36MoreMenu)}
  $('#r36P').disabled=$('#tfsPrev').disabled;$('#r36X').disabled=$('#tfsNext').disabled}
/* a second press on the button closes its menu (the touch had closed it already, and the click opened it again) */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#r36Src,#r36M');if(b)R36.open=!!$('#ppPop.r36pop')&&R36.by===b.id},true);
function r36Pop(b,f){if(R36.open){R36.open=false;closePP();return}R36.by=b.id;const r=b.getBoundingClientRect(),z=uiZoom()||1;f(r.left/z+r.width/z/2,(b.id==='r36M'?r.top/z:r.bottom/z-10))}
function r36SrcMenu(x,y){const H=q8dTfh(),L_=TFS_SRC.map(q=>q[0]).filter(k=>k===TF.src||!H.includes(k));
  const p=qPopAt(`<div class="aymh">${esc(t('r36.src'))}</div>${L_.map(k=>`<button type="button" role="menuitemradio" aria-checked="${k===TF.src}" data-k="${k}" class="${k===TF.src?'on':''}"><span>${esc(tfsName(k))}</span>${k===TF.src?uicSvg('checkCirc',''):''}</button>`).join('')}<button type="button" class="r36hr" data-h="1">${uicSvg('eyeOff','')}<span>${esc(t('q8d.tfSrcs'))}</span></button>`,x,y,'aymenu r36pop');
  p.setAttribute('role','menu');p.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const o=$(`#tfsSeg button[data-s="${b.dataset.k}"]`);closePP();if(o)o.click()});
  p.querySelector('[data-h]').onclick=()=>{closePP();if(!$('#q8dTfh'))q8dTfhPanel()}}
function r36MoreMenu(x,y){const sh=$('#tfsSheet'),known=new Set(R36_MORE.map(m=>m[0])),skip=new Set(['tfsPrev','tfsNext','tfsNote','tfsAm','tfsAp','tfsClose','tfxSB','tfxDockB','r36Src']);
  /* a button that later code adds to the head shows here by its own title */
  const rows=R36_MORE.filter(m=>{const b=document.getElementById(m[0]);return b&&!b.hidden}).map(m=>[m[0],uicSvg(m[1],''),r36Tx(m[2])]);
  sh.querySelectorAll('.sheet-head>button[id]').forEach(b=>{if(!known.has(b.id)&&!skip.has(b.id)&&!b.hidden)rows.push([b.id,'',b.title||b.textContent.trim()])});
  const p=qPopAt(`<div class="r36fs" role="group" aria-label="${esc(t('r36.fs'))}"><button type="button" data-f="-1" aria-label="${esc(t('r36.fsD'))}">A−</button><b>${S.tfsFs||17}</b><button type="button" data-f="1" aria-label="${esc(t('r36.fsU'))}">A+</button></div>${rows.map(([id,ic,l])=>`<button type="button" role="menuitem" data-b="${esc(id)}">${ic}<span>${esc(l)}</span></button>`).join('')}`,x,y,'aymenu r36pop');
  p.setAttribute('role','menu');p.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{tfsFont(+b.dataset.f);p.querySelector('.r36fs b').textContent=S.tfsFs});
  p.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const id=b.dataset.b;closePP();
    if(id==='tfx2B'){tfxCmpMenu($('#r36M'));return}   /* its own button has no place on the screen to open beside */
    const o=document.getElementById(id);if(o)o.click()})}
{const _rt=renderTafsir;renderTafsir=async function(...a){try{r36Sheet()}catch(e){console.error(e)}const r=await _rt.apply(this,a);try{r36Sheet()}catch(e){console.error(e)}return r}}

/* ---- 4 the turn arrows ---- */
/* the first turn by a swipe says that the reader knows the way: kept on this device (localStorage), nothing to sync */
function r36NvOn(){try{return localStorage.getItem('thabat.r36nv')==='1'}catch(e){return false}}
function r36Nv(show){const m=$('#mushaf');if(!m)return;clearTimeout(R36.nvT);m.classList.toggle('r36off',r36NvOn()&&!show);if(show&&r36NvOn())R36.nvT=setTimeout(()=>r36Nv(false),2600)}
{const m=$('#mushaf');if(m){let x0=0,sw=false;
  m.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;x0=e.touches[0].clientX;sw=true;if(!r36NvOn())return;const r=m.getBoundingClientRect(),w=r.width*.12;if(x0<r.left+w||x0>r.right-w)r36Nv(true)},{passive:true,capture:true});
  m.addEventListener('touchmove',e=>{if(e.touches.length!==1)sw=false},{passive:true});
  m.addEventListener('touchend',e=>{const c=e.changedTouches[0];if(!sw||!c||Math.abs(c.clientX-x0)<40)return;const p0=S.quran.pv||S.quran.view||1;
    setTimeout(()=>{const p1=S.quran.pv||S.quran.view||1;if(p1===p0)return;if(!r36NvOn())try{localStorage.setItem('thabat.r36nv','1')}catch(e){}r36Nv(false)},420)},{passive:true});
  m.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('.qnav:focus-visible'))r36Nv(true)})}}
{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){const m=$('#mushaf');if(m&&r36NvOn()&&!m.classList.contains('r36off')&&!R36.nvT)r36Nv(false)})}

/* ---- 15 look-alike ayat ---- */
/* the words of every ayah as numbers (same word, same number); the comparison is on the letters: the marks, the hamza's seat, ta marbuta and
   alif maqsura are folded and the dagger alef counts as an alef (qNorm's second form), so «كتب» with a dagger alef meets «كتاب» */
async function r36Idx(){if(R36.ids)return R36.ids;await qIndex();const M=new Map();
  R36.ids=QIX.list.map(o=>o.n2.split(' ').filter(Boolean).map(w=>{let n=M.get(w);if(n===undefined){n=M.size;M.set(w,n)}return n}));return R36.ids}
/* the longest run of words two ayat share, and all the words they share in the same order: [run, its start in b, shared] */
function r36Run(a,b){const m=b.length;let best=0,eb=0,prev=new Uint8Array(m+1),lp=new Uint8Array(m+1);
  for(let i=0;i<a.length;i++){const cur=new Uint8Array(m+1),lc=new Uint8Array(m+1);
    for(let j=0;j<m;j++)if(a[i]===b[j]){const v=cur[j+1]=prev[j]+1;lc[j+1]=lp[j]+1;if(v>best){best=v;eb=j+1}}else lc[j+1]=Math.max(lp[j+1],lc[j]);
    prev=cur;lp=lc}
  return[best,eb-best,lp[m]]}
/* the ayat that share at least four words in a row with it; for a shorter ayah, the ayat equal to it. First the ones that share the most of
   their words (5:69 for 2:62), a longer run in front when they are level */
async function r36Like(s,a){const L=await r36Idx(),me=QIX.list.findIndex(o=>o.s===s&&o.a===a);if(me<0)return[];const A=L[me],out=[],set=new Set(A);if(!A.length)return out;
  for(let i=0;i<L.length;i++){if(i===me)continue;const B=L[i],same=B.length===A.length&&B.every((x,j)=>x===A[j]);
    if(same){out.push({i,n:A.length,q:0,same,r:1});continue}
    if(A.length<4||B.length<4)continue;let c=0;for(const x of B)if(set.has(x))c++;if(c<4)continue;
    const r=r36Run(A,B);if(r[0]>=4)out.push({i,n:r[0],q:r[1],same:false,r:2*r[2]/(A.length+B.length)})}
  return out.sort((x,y)=>(y.same-x.same)||(y.r+y.n/100)-(x.r+x.n/100)||x.i-y.i)}
/* the written words of an ayah with the shared run marked (the number at the end of an ayah is a word there, not in the comparison) */
function r36Mark(o,q,n){let k=-1;const w=o.w.map(x=>{if(qNorm(x)[1])k++;else return[x,-1];return[x,k]}),from=w.findIndex(x=>x[1]===q),to=q+n-1;
  const all=w.map(([x,j])=>j>=q&&j<=to?`<mark>${esc(x)}</mark>`:esc(x));if(all.length<=34)return all.join(' ');
  const st=Math.max(0,from-8),en=Math.min(all.length,Math.max(st+30,from+n+6));return(st?'… ':'')+all.slice(st,en).join(' ')+(en<all.length?' …':'')}
async function r36LikeOpen(s,a){const ttl=t('r36.lkT',hzdRef(s+':'+a));openInfo(uicSvg('books','')+' '+esc(ttl),`<div class="r36lk"><p class="muted">${esc(t('hzd.loading'))}</p></div>`);
  let L;try{L=await r36Like(s,a)}catch(e){const b=$('#infoBox .r36lk');if(b)b.innerHTML=`<div class="empty">${esc(t('q.loadFail',''))}</div>`;return}
  const box=$('#infoBox .r36lk');if(!box)return;const me=QIX.map[s+':'+a],k=s+':'+a;let n=30;
  const row=x=>{const o=QIX.list[x.i],ok=o.s+':'+o.a;return`<div class="r36r"><button type="button" class="suitem" data-go="${ok}"><b>${esc(hzdRef(ok))} <small>· ${esc(t('q.page'))} ${o.p} · ${esc(x.same?t('r36.lkSame'):t(x.n>10?'r36.lkNb':'r36.lkN',x.n))}</small></b><span class="qtxs" dir="rtl">${r36Mark(o,x.q,x.n)}</span></button><button type="button" class="btn sm ghost" data-cmp="${ok}" title="${esc(t('r36.cmp'))}" aria-label="${esc(t('r36.cmp'))}: ${esc(hzdRef(ok))}">${uicSvg('scale','')}</button></div>`};
  const paint=()=>{box.innerHTML=`<div class="r36me qtxs" dir="rtl">${esc(me?me.w.join(' '):'')}</div>${L.length?`<p class="muted">${esc(t(L.length===1?'r36.lkC1':'r36.lkC',L.length))}</p><div class="r36ll">${L.slice(0,n).map(row).join('')}</div>${L.length>n?`<button type="button" class="btn sm ghost" id="r36Mo">${esc(t('r36.lkMore',L.length-n))}</button>`:''}`:`<div class="empty">${esc(t('r36.lkNone'))}</div>`}<p class="muted r36src2">${esc(t('r36.lkSrc'))}</p>`;
    box.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{qb2CloseInfo();const[x,y]=b.dataset.go.split(':').map(Number);qGoAyah(x,y)});
    box.querySelectorAll('[data-cmp]').forEach(b=>b.onclick=()=>r36Cmp(k,b.dataset.cmp));const mo=$('#r36Mo');if(mo)mo.onclick=()=>{n+=60;paint()}};paint()}
/* the two side by side with what differs marked, and a way into his own list «متشابهاتي» */
async function r36Cmp(k1,k2){const back=k1.split(':').map(Number),A=(await hzdAyTx(k1)).split(/\s+/).filter(Boolean),B=(await hzdAyTx(k2)).split(/\s+/).filter(Boolean),[ka,kb]=hzdDiff(A,B);
  const col=(k,W,K)=>`<div class="hzdmc"><button type="button" class="btn sm ghost" data-mo="${k}">${uicSvg('book','')} ${esc(hzdRef(k))}</button><p class="hzdmt" dir="rtl">${W.map((w,i)=>K.has(i)?esc(w):`<mark>${esc(w)}</mark>`).join(' ')}</p></div>`;
  const has=hzdMts().find(x=>(x.a===k1&&x.b===k2)||(x.a===k2&&x.b===k1));
  openInfo(uicSvg('scale','')+' '+esc(t('hzd.mtsT')),`<div class="hzdmv"><div class="hzdm2">${col(k1,A,ka)}${col(k2,B,kb)}</div><p class="muted">${esc(t('hzd.mtsHint'))}</p><div class="row hzdma"><button type="button" class="btn pri" data-v="add">${esc(t(has?'r36.inMine':'r36.toMine'))}</button><button type="button" class="btn sm ghost" data-v="back">${esc(t('r36.back'))}</button></div></div>`);
  const b=$('#infoBox .hzdmv');if(!b)return;b.querySelectorAll('[data-mo]').forEach(x=>x.onclick=()=>{hzdClose();const[s,a]=x.dataset.mo.split(':').map(Number);qGoAyah(s,a)});
  b.querySelector('[data-v=add]').onclick=()=>{if(has){hzdMtsView(has.id);return}const rec={id:uid(),a:k1,b:k2,nt:'',at:Date.now()};hzdMts().push(rec);save();toast(t('r36.added'));hzdMtsView(rec.id)};
  b.querySelector('[data-v=back]').onclick=()=>r36LikeOpen(back[0],back[1])}
/* in the ayah's menu, beside his own links */
{const _m=qAyahMenu;qAyahMenu=function(s,a){const r=_m.apply(this,arguments);try{const p=$('#ppPop'),b=p&&p.querySelector('[data-x="qb2l"]');if(b&&!p.querySelector('[data-x="r36"]')){
  b.insertAdjacentHTML('afterend',`<button data-x="r36">${uicSvg('books','')} ${esc(t('r36.lk'))}</button>`);p.querySelector('[data-x="r36"]').onclick=()=>{closePP();r36LikeOpen(s,a)}}}catch(e){console.error(e)}return r}}

