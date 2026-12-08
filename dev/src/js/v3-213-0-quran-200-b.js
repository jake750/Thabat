/* ============ 3.213.0 Quran list of 200, group B: indexes and «go to» (21–40, prefix q8b) ============
   21 recent surahs (q8.rs, last 5) and 22 favourite surahs (q8.fav) as chips in «go to»; a star on each surah of the index
   23 the surah index sorted by mushaf / revelation / length (SURMETA.ord, pages), 24 filtered Makki / Madani (SURMETA.ty)
   25 juz names from their first words (the loaded mushaf text), 26 a rub' tab: every ۞ of the text with its first words
   27–29 one field in «go to»: a surah name, «255» (an ayah of this surah or a page), «+5» / «-3», «2:255», «ص 300» — suggestions with ↑ ↓ Enter
   30, 31 start of the surah / juz, previous and next surah by name  32 pages per surah in the index  33 juz done in this khatma
   34 surahs fully memorised get a mark  35–37 «recent places»: grouped by day, delete one, clear all, pin (q8.qhp)
   38 Ctrl+K takes a surah name alone  39 Ctrl+K: «جزء عم», «جزء تبارك» (juz names)  40 Ctrl+K «البقرة 1-5» lights the whole range. */
const Q8B={sel:0,sug:[],jn:null,jnR:'',rb:null,rbR:''};
function q8bLs(){try{return JSON.parse(localStorage.getItem('thabat.q8b')||'{}')||{}}catch(e){return{}}}
function q8bLsSet(o){try{localStorage.setItem('thabat.q8b',JSON.stringify(Object.assign(q8bLs(),o)))}catch(e){}}
const q8bFav=()=>Array.isArray(q8O().fav)?q8O().fav:[];
function q8bFavToggle(s){const O=q8O(),L=q8bFav().filter(x=>x!==s);if(L.length===q8bFav().length)L.push(s);if(L.length)O.fav=L;else delete O.fav;save();toast(t(L.includes(s)?'q8b.favOn':'q8b.favOff',qSurahName(s)))}
const q8bClean=w=>String(w||'').replace(/[۞۩]/g,'').replace(/[\s ]*[٠-٩۰-۹]+/g,'').replace(/\s+/g,' ').trim();
function q8bTextR(){const r=S.quran.riwaya;if(RIWAYAT[r]&&RIWAYAT[r].kind==='text'&&QB[r])return r;return Object.keys(QB).find(k=>QB[k]&&QB[k].pages&&RIWAYAT[k]&&RIWAYAT[k].kind==='text')||''}
/* 25 juz names */
function q8bJuzNames(){const r=q8bTextR();if(!r)return null;if(Q8B.jn&&Q8B.jnR===r)return Q8B.jn;
  Q8B.jn=QJ.map((p,i)=>{if(i===0)return QS[0][0];try{const lay=qLayout(r,p);for(let l=1;l<=15;l++){const L=lay.lines[l];if(L&&L.w&&L.w.length){const w=q8bClean(L.w.slice(0,3).join(' ')).split(' ');return w.slice(0,w[0].length<=3?3:2).join(' ')}}}catch(e){}return''});
  Q8B.jnR=r;return Q8B.jn}
/* 26 rub' marks */
function q8bRub(){const r=q8bTextR();if(!r)return null;if(Q8B.rb&&Q8B.rbR===r)return Q8B.rb;const out=[];
  for(let p=1;p<=604;p++){let lay;try{lay=qLayout(r,p)}catch(e){continue}for(let l=1;l<=15;l++){const L=lay.lines[l];if(!L||!L.w)continue;
    L.w.forEach((w,i)=>{if(w.includes('۞'))out.push({p,k:(L.k||[])[i]||'',w:q8bClean(L.w.slice(i,i+4).join(' '))})})}}
  Q8B.rb=out;Q8B.rbR=r;return out}

/* ---- 21 recent surahs ---- */
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{const s=qSurahIdx(q8aCur())+1,O=q8O(),L=(O.rs||[]).filter(x=>x!==s);L.unshift(s);O.rs=L.slice(0,5)}catch(e){}})}catch(e){}

/* ---- 27–31 the «go to» block ---- */
function q8bSugOf(raw){const s=String(raw||'').trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776);if(!s)return[];
  const out=[],seen=new Set(),add=(k,label,run)=>{if(seen.has(k))return;seen.add(k);out.push({label,run})},cur=q8aCur(),si=qSurahIdx(cur)+1;let m;
  if(m=s.match(/^([+\-−])\s*(\d{1,3})$/)){const n=+m[2]*(m[1]==='+'?1:-1),p=Math.max(1,Math.min(604,cur+n));add('r'+p,t('q8b.rel',(n>0?'+':'')+n,p),()=>q8aGo(p))}
  if(m=s.match(/^(\d{1,3})$/)){const n=+m[1];if(n<=SURMETA.ay[si-1])add('a'+n,t('qb2.goAy',qSurahName(si),n),()=>qGoAyah(si,n));if(n>=1&&n<=604)add('p'+n,t('qb2.goPg',n),()=>q8aGo(n));if(n>=1&&n<=114)add('s'+n,t('q8b.sur',n,qSurahName(n)),()=>q8aGo(QS[n-1][2]))}
  try{qb2Cmd(s).forEach((x,i)=>add('c'+x.label,x.label,x.run))}catch(e){}
  if(!/\d/.test(s)){try{qb2SurFind(s).slice(0,5).forEach(n=>add('s'+n,t('q8b.sur',n,qSurahName(n)),()=>q8aGo(QS[n-1][2])))}catch(e){}
    q8bJuzHits(s).forEach(j=>add('j'+j,t('q8b.juzN',j+1,q8bJuzNames()[j]),()=>q8aGo(QJ[j])))}
  return out.slice(0,7)}
function q8bJuzHits(s){const J=q8bJuzNames();if(!J)return[];const nz=x=>AR_NORM(x).replace(/[اىيٰٱ]/g,'');const k=nz(AR_NORM(s).replace(/^(جزء|الجزء|juz)\s*/,'').trim());if(k.length<2)return[];
  const N=J.map(x=>nz(x));return N.map((x,i)=>x.startsWith(k)||x.split(' ').some(w=>w.length>2&&w.startsWith(k))?i:-1).filter(i=>i>=0).slice(0,3)}
function q8bSugPaint(){const box=$('#q8bSug');if(!box)return;const L=Q8B.sug;
  box.innerHTML=L.map((x,i)=>`<button type="button" role="option" class="q8bs${i===Q8B.sel?' on':''}" aria-selected="${i===Q8B.sel}" data-i="${i}">${esc(x.label)}</button>`).join('');box.hidden=!L.length}
function q8bRun(x){if(!x)return;try{qbClose()}catch(e){}setTimeout(()=>{try{x.run()}catch(e){console.error(e)}},30)}
function q8bNavBlock(){const nb=$('#qbNav .qbshb');if(!nb)return;let blk=$('#q8bBlk');if(blk)blk.remove();
  const cur=q8aCur(),si=qSurahIdx(cur),ju=qJuzAt(cur)-1,rs=(q8O().rs||[]).filter(s=>s!==si+1).slice(0,5),fv=q8bFav();
  const chip=(s,st)=>`<button type="button" class="chip sm q8bc" data-q8go="${QS[s-1][2]}">${st?uicSvg('star',''):''}${esc(qSurahName(s))}</button>`;
  blk=document.createElement('div');blk.id='q8bBlk';blk.className='q8bblk';
  blk.innerHTML=`<div class="q8bin"><input class="in" id="q8bIn" type="text" autocomplete="off" enterkeyhint="go" placeholder="${esc(t('q8b.ph'))}" aria-label="${esc(t('q8b.ph'))}" role="combobox" aria-controls="q8bSug" aria-expanded="false"><div id="q8bSug" class="q8bsug" role="listbox" hidden></div></div>
    ${fv.length?`<div class="q8brow"><small>${esc(t('q8b.fav'))}</small><div>${fv.map(s=>chip(s,1)).join('')}</div></div>`:''}
    ${rs.length?`<div class="q8brow"><small>${esc(t('q8b.recent'))}</small><div>${rs.map(s=>chip(s,0)).join('')}</div></div>`:''}
    <div class="q8bgo"><button type="button" class="btn sm ghost" data-q8go="${QS[si][2]}">${esc(t('q8b.sStart'))}</button><button type="button" class="btn sm ghost" data-q8go="${QJ[ju]}">${esc(t('q8b.jStart'))}</button>
      ${si>0?`<button type="button" class="btn sm ghost" data-q8go="${QS[si-1][2]}">${esc(t('q8b.prevS',qSurahName(si)))}</button>`:''}${si<113?`<button type="button" class="btn sm ghost" data-q8go="${QS[si+1][2]}">${esc(t('q8b.nextS',qSurahName(si+2)))}</button>`:''}
      <button type="button" class="btn sm ghost q8bfv" data-q8fav="${si+1}" aria-pressed="${fv.includes(si+1)}">${uicSvg('star','')}${esc(t(fv.includes(si+1)?'q8b.unfav':'q8b.mkfav',qSurahName(si+1)))}</button></div>`;
  nb.prepend(blk);
  blk.querySelectorAll('[data-q8go]').forEach(b=>b.onclick=()=>{const p=+b.dataset.q8go;q8bRun({run:()=>q8aGo(p)})});
  blk.querySelector('[data-q8fav]').onclick=()=>{q8bFavToggle(+blk.querySelector('[data-q8fav]').dataset.q8fav);q8bNavBlock()};
  const i=blk.querySelector('#q8bIn');
  i.oninput=()=>{Q8B.sug=q8bSugOf(i.value);Q8B.sel=0;q8bSugPaint();i.setAttribute('aria-expanded',String(!!Q8B.sug.length))};
  i.onkeydown=e=>{const n=Q8B.sug.length;if(e.key==='ArrowDown'&&n){e.preventDefault();Q8B.sel=(Q8B.sel+1)%n;q8bSugPaint()}else if(e.key==='ArrowUp'&&n){e.preventDefault();Q8B.sel=(Q8B.sel-1+n)%n;q8bSugPaint()}
    else if(e.key==='Enter'){e.preventDefault();q8bRun(Q8B.sug[Q8B.sel])}else if(e.key==='Escape'){e.stopPropagation()}};
  blk.querySelector('#q8bSug').onclick=e=>{const b=e.target.closest('[data-i]');if(b)q8bRun(Q8B.sug[+b.dataset.i])};
  if(!MOB.matches)setTimeout(()=>{try{i.focus()}catch(e){}},60)}
try{hookFn('qbOpen',()=>qbOpen,f=>{qbOpen=f},'post',function(id){if(id==='qbNav')try{Q8B.sug=[];q8bNavBlock()}catch(e){console.error(e)}})}catch(e){}

/* ---- 22–26, 32–34 the index ---- */
function q8bIxPost(){const box=$('#infoBox.qc2box');if(!box)return;const tabs=box.querySelector('.qc2tabs'),list=box.querySelector('.qc2l');if(!tabs||!list)return;
  if(!tabs.querySelector('[data-q8r]')){tabs.insertAdjacentHTML('beforeend',`<button class="btn sm" role="tab" aria-selected="false" data-q8r="1">${esc(t('q8b.tabR'))}</button>`);
    tabs.querySelector('[data-q8r]').onclick=e=>{e.stopPropagation();q8bRubPaint()}}
  const Q=S.quran,cov=Q.page?qCovered(Q.page):0,M=new Set(Q.memorized||[]),rows=[...list.querySelectorAll('.qc2r')];
  if(QC2.tab==='s'){const fv=q8bFav(),L=q8bLs(),sort=L.sort||'m',filt=L.filt||'';
    rows.forEach((r,i)=>{const s=i+1,a=QS[i][2],b=Math.max(a,QS[i][3]),n=b-a+1;r.dataset.q8s=s;const sm=r.querySelector('.qc2t small');if(sm&&!sm.dataset.q8)sm.dataset.q8='1',sm.textContent+=' · '+t('q8b.np',n);
      let all=true;for(let p=a;p<=b;p++)if(!M.has(p)){all=false;break}if(all)r.querySelector('.qc2t b').insertAdjacentHTML('beforeend',`<i class="q8bmm" title="${esc(t('q8b.allMem'))}">${uicSvg('brain','')}</i>`);
      r.querySelector('.qc2n').insertAdjacentHTML('afterend',`<span class="q8bst${fv.includes(s)?' on':''}" role="button" tabindex="0" data-q8st="${s}" aria-pressed="${fv.includes(s)}" aria-label="${esc(t('q8b.mkfav',qSurahName(s)))}">${uicSvg('star','')}</span>`)});
    list.classList.add('q8bstar');
    const bar=document.createElement('div');bar.className='q8bix';
    bar.innerHTML=`<label><span>${esc(t('q8b.sort'))}</span><select class="in" id="q8bSort">${[['m','q8b.sM'],['o','q8b.sO'],['l','q8b.sL'],['f','q8b.sF']].map(([v,k])=>`<option value="${v}"${sort===v?' selected':''}>${esc(t(k))}</option>`).join('')}</select></label>
      <div class="q8bfl" role="radiogroup">${[['','q8b.fA'],['k','qa.makki'],['d','qa.madani']].map(([v,k])=>`<button type="button" class="chip sm${filt===v?' on':''}" role="radio" aria-checked="${filt===v}" data-q8f="${v}">${esc(t(k))}</button>`).join('')}</div>`;
    list.before(bar);
    const apply=()=>{const L2=q8bLs(),so=L2.sort||'m',fi=L2.filt||'',fav=q8bFav(),key=r=>{const s=+r.dataset.q8s;return so==='o'?SURMETA.ord[s-1]:so==='l'?-(QS[s-1][3]-QS[s-1][2]+1)*1000-SURMETA.ay[s-1]:so==='f'?(fav.includes(s)?0:1000)+s:s};
      const hd=list.querySelector('.qc2hd');rows.slice().sort((a,b)=>key(a)-key(b)).forEach(r=>{list.append(r);r.hidden=!!fi&&SURMETA.ty[+r.dataset.q8s-1]!==fi});if(hd)list.prepend(hd)};
    apply();
    bar.querySelector('#q8bSort').onchange=e=>{q8bLsSet({sort:e.target.value});apply()};
    bar.querySelectorAll('[data-q8f]').forEach(b=>b.onclick=()=>{q8bLsSet({filt:b.dataset.q8f});bar.querySelectorAll('[data-q8f]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});apply()});
    list.addEventListener('click',e=>{const st=e.target.closest('[data-q8st]');if(!st)return;e.stopPropagation();e.preventDefault();const s=+st.dataset.q8st;q8bFavToggle(s);const on=q8bFav().includes(s);st.classList.toggle('on',on);st.setAttribute('aria-pressed',on)},true);
    list.addEventListener('keydown',e=>{const st=e.target.closest('[data-q8st]');if(st&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();st.click()}},true)}
  else if(QC2.tab==='j'){const J=q8bJuzNames();rows.forEach((r,i)=>{const b=r.querySelector('.qc2t b'),sm=r.querySelector('.qc2t small');
    if(J&&J[i]&&b){if(sm)sm.textContent=b.textContent+' · '+sm.textContent;b.textContent=J[i];b.classList.add('q8bjn')}
    if(cov&&qCovered(QJE[i])<=cov&&b)b.insertAdjacentHTML('beforeend',`<i class="q8bok" title="${esc(t('q8b.jDone'))}">${uicSvg('checkCirc','')}</i>`)})}}
try{hookFn('qc2IxOpen',()=>qc2IxOpen,f=>{qc2IxOpen=f},'post',function(){try{q8bIxPost()}catch(e){console.error(e)}})}catch(e){}
function q8bRubPaint(){const box=$('#infoBox.qc2box');if(!box)return;const list=box.querySelector('.qc2l'),tabs=box.querySelector('.qc2tabs');if(!list)return;
  tabs.querySelectorAll('[role=tab]').forEach(b=>{const on=!!b.dataset.q8r;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  const bar=box.querySelector('.q8bix');if(bar)bar.remove();const R=q8bRub(),r=q8bTextR(),cur=S.quran.pv||S.quran.view||1;
  if(!R||!R.length){list.innerHTML=`<p class="muted q8bemp">${esc(t('q8b.rNone'))}</p>`;return}
  list.className='qc2l j q8brl';
  list.innerHTML=`<p class="muted q8bemp">${esc(t('q8b.rSub',riwName(r)))}</p>`+R.map((x,i)=>{const nx=R[i+1],on=cur>=x.p&&(!nx||cur<nx.p);
    return`<button class="qc2r${on?' cur':''}" data-q8rp="${x.p}" data-q8rk="${esc(x.k)}"><span class="qc2n">${i+1}</span><span class="qc2t"><b class="q8brw" style="font-family:'Q_${r}'">${esc(x.w)}</b><small>${esc(t('q8a.where',x.p,qSurahAt(x.p).name,qJuzAt(x.p)))}</small></span></button>`}).join('');
  list.onclick=e=>{const b=e.target.closest('[data-q8rp]');if(!b)return;closeInfo2();if(curView()!=='quran')showView('quran');const k=b.dataset.q8rk.split(':').map(Number);if(k[0]&&k[1])qGoAyah(k[0],k[1]);else qShow(+b.dataset.q8rp)};
  const c=list.querySelector('.qc2r.cur');if(c)setTimeout(()=>c.scrollIntoView({block:'center'}),60)}

/* ---- 35–37 recent places ---- */
qhOpen=function(btn){const Q=S.quran,H=Q.qhist||[],P=Array.isArray(q8O().qhp)?q8O().qhp:[];if(!H.length&&!P.length){toast(t('qh.none'));return}
  const nm=p=>{try{return qSurahAt(p).name}catch(e){return''}},day=at=>{const k=todayKey(),d=new Date(at),dk=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),n=daysBetween(dk,k);return n<=0?t('q8b.dT'):n===1?t('q8b.dY'):t('q8b.dO')};
  const row=(x,i,pin)=>`<div class="q8bqr"><button class="q8bqg" data-qh="${pin?'p':'h'}${i}">${esc(t('q.pageS'))} ${x.p} · ${esc(nm(x.p))}${x.r!==Q.riwaya&&RIWAYAT[x.r]?` <small>${esc(riwName(x.r))}</small>`:''}</button>
    <button class="q8bqx" data-qhpin="${pin?'p':'h'}${i}" title="${esc(t(pin?'q8b.unpin':'q8b.pin'))}" aria-label="${esc(t(pin?'q8b.unpin':'q8b.pin'))}" aria-pressed="${!!pin}">${uicSvg('pin','')}</button>
    <button class="q8bqx" data-qhdel="${pin?'p':'h'}${i}" title="${esc(t('q8b.del'))}" aria-label="${esc(t('q8b.del'))}">${uicSvg('xClose','')}</button></div>`;
  let html='',last='';if(P.length)html+=`<small class="q8bqh">${esc(t('q8b.pinned'))}</small>`+P.map((x,i)=>row(x,i,1)).join('');
  H.forEach((x,i)=>{const d=day(x.at||0);if(d!==last){html+=`<small class="q8bqh">${esc(d)}</small>`;last=d}html+=row(x,i,0)});
  html+=H.length?`<button class="q8bqc" data-qhclr="1">${uicSvg('trash','')} ${esc(t('q8b.clr'))}</button>`:'';
  const r=(btn||$('#qbTop')).getBoundingClientRect(),p=qPopAt(html,r.left+r.width/2,r.bottom-6,'aymenu qhpop q8bqp');
  const get=s=>s[0]==='p'?P[+s.slice(1)]:H[+s.slice(1)];
  p.querySelectorAll('[data-qh]').forEach(b=>b.onclick=()=>{closePP();const x=get(b.dataset.qh);if(!x)return;try{if(x.r&&x.r!==Q.riwaya&&RIWAYAT[x.r])qSetRiwaya(x.r)}catch(e){}setTimeout(()=>qShow(x.p),x.r!==Q.riwaya?400:0)});
  p.querySelectorAll('[data-qhdel]').forEach(b=>b.onclick=e=>{e.stopPropagation();const s=b.dataset.qhdel,i=+s.slice(1);if(s[0]==='p'){P.splice(i,1);if(P.length)q8O().qhp=P;else delete q8O().qhp}else H.splice(i,1);save();closePP();qhOpen(btn)});
  p.querySelectorAll('[data-qhpin]').forEach(b=>b.onclick=e=>{e.stopPropagation();const s=b.dataset.qhpin,i=+s.slice(1);if(s[0]==='p'){P.splice(i,1)}else{const x=H[i];if(x&&!P.some(y=>y.p===x.p&&y.r===x.r))P.unshift({p:x.p,r:x.r,at:x.at});P.length=Math.min(P.length,10)}if(P.length)q8O().qhp=P;else delete q8O().qhp;save();closePP();qhOpen(btn)});
  const c=p.querySelector('[data-qhclr]');if(c)c.onclick=e=>{e.stopPropagation();Q.qhist=[];save();closePP();toast(t('q8b.clrDone'))}};

/* ---- 38–40 Ctrl+K ---- */
{const _cs=cmdSearch;cmdSearch=function(q){const out=_cs(q);try{const s=String(q||'').trim(),add=[];if(!s)return out;let m;
  const has=l=>out.some(x=>x.label===l)||add.some(x=>x.label===l);
  if(!/\d/.test(s)&&s.length>=2){qb2SurFind(s).slice(0,3).forEach(n=>{const l=t('q8b.sur',n,qSurahName(n));if(!has(l))add.push({g:'cmd',sc:9,icon:'📖',label:l,run:()=>{showView('quran');q8aGo(QS[n-1][2])}})});
    if(/^(جزء|الجزء|juz)\s*\S/i.test(AR_NORM(s)))q8bJuzHits(s).forEach(j=>{const l=t('q8b.juzN',j+1,q8bJuzNames()[j]);if(!has(l))add.push({g:'cmd',sc:9,icon:'📖',label:l,run:()=>{showView('quran');q8aGo(QJ[j])}})})}
  if(m=s.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).match(/^(.*?[^\d\s:])\s*[:\s]\s*(\d{1,3})\s*[-–—]\s*(\d{1,3})$/)){const a=+m[2],b=+m[3];qb2SurFind(m[1]).slice(0,2).forEach(su=>{if(a>=1&&b>a&&b<=SURMETA.ay[su-1])add.push({g:'cmd',sc:9,icon:'📖',label:t('q8b.range',qSurahName(su),a,b),run:()=>q8bRange(su,a,b)})})}
  if(add.length)return add.concat(out)}catch(e){console.error(e)}return out}}
function q8bRange(s,a,b){qGoAyah(s,a);const lit=()=>{for(let k=a;k<=b;k++)$$(`#spread span[data-k="${s}:${k}"]`).forEach(x=>x.classList.add('ahl'))};setTimeout(lit,420);setTimeout(lit,980)}
