/* ============ 3.214.0 Quran list of 200, group C: bookmarks, tags, links, sections, highlighter (41–60, prefix q8c) ============
   41 bookmarks sorted newest / mushaf / colour (localStorage thabat.q8b.bs)  42 «move here» moves a bookmark to the page you are on
   43 a search field over bookmark names and notes  44 a note on a bookmark (b.note)  45 the date in Hijri, then Gregorian
   46 «next / previous bookmark» in the tools sheet (mushaf order, any riwaya)  47 counts on the colour filter chips
   48 rename a tag everywhere, 49 merge a tag into another, 50 a colour per tag (q8.tagc), 51 tags by use or A–Z
   52 the ayah bar gets the last tag you used (q8.lastTag) as one tap  53 a search over links and their notes  54 delete from the links list
   55 all sections of every surah in one list, 56 copy a surah's sections as text, 57 «next / previous section» in the tools sheet
   58 highlighter: undo the last stroke (button and Ctrl+Z), 59 clear this page's highlights  60 bookmarks, tags, links, sections:
   one tab strip with counts on top of each of those windows. */
const Q8C={hl:[],q:''};
function q8Date(at){try{const d=new Date(at);return hStr(d)+' · '+gShort(d)}catch(e){return''}}
function q8cTabs(cur){const box=$('#infoBox');if(!box||box.querySelector('.q8ctabs'))return;const T=TOP(),nT=Object.keys(T).filter(g=>(T[g]||[]).length).length,
  nS=Object.values(qb2Secs()).reduce((a,x)=>a+(x||[]).length,0),
  L=[['bm','bookmark','q8c.tBm',qbmList().length,()=>qbmOpen()],['tg','tag','q8c.tTg',nT,()=>qb2TagsOpen()],['ln','link','q8c.tLn',qb2Links().length,()=>qb2LinksAll()],['sc','text','q8c.tSc',nS,()=>q8cSecsAll()]];
  const bar=document.createElement('div');bar.className='q8ctabs';bar.setAttribute('role','tablist');
  bar.innerHTML=L.map(([k,ic,lb,n])=>`<button type="button" role="tab" aria-selected="${k===cur}" class="${k===cur?'on':''}" data-q8ct="${k}">${uicSvg(ic,'')}<span>${esc(t(lb))}</span><em>${n}</em></button>`).join('');
  const ib=box.querySelector('.infob');(ib||box).prepend(bar);
  bar.onclick=e=>{const b=e.target.closest('[data-q8ct]');if(!b||b.classList.contains('on'))return;const x=L.find(y=>y[0]===b.dataset.q8ct);if(x)x[4]()}}

/* ---- 41–45, 47 bookmarks ---- */
function q8cBmPost(){const box=$('#infoBox.qbmbox');if(!box)return;q8cTabs('bm');const list=box.querySelector('.qbml');if(!list)return;const L=qbmList(),cur=q8aCur();
  const rows=[...list.querySelectorAll('.qbmr')];
  rows.forEach(r=>{const b=L.find(x=>x.id===r.dataset.qbm);if(!b)return;const sm=r.querySelector('.qbmgo small');if(sm){const s=qSurahAt(b.p).name;sm.textContent=`${s} · ${t('q.pageS')}${b.p}${b.r!==S.quran.riwaya?' · '+riwName(b.r):''} · ${q8Date(b.at)}`}
    if(b.note&&!r.querySelector('.q8cnote'))r.querySelector('.qbmgo').insertAdjacentHTML('beforeend',`<span class="q8cnote" dir="auto">${esc(b.note)}</span>`);
    const del=r.querySelector('[data-qa="del"]');if(del&&!r.querySelector('[data-q8c]')){del.insertAdjacentHTML('beforebegin',`<button class="btn sm ghost" data-q8c="note" title="${esc(t('q8c.note'))}" aria-label="${esc(t('q8c.note'))}">${uicSvg('note','')}</button>${b.p!==cur||b.r!==S.quran.riwaya?`<button class="btn sm ghost" data-q8c="here" title="${esc(t('q8c.here',cur))}" aria-label="${esc(t('q8c.here',cur))}">${uicSvg('pin','')}</button>`:''}`)}
    r.dataset.q8t=AR_NORM((b.n||'')+' '+(b.note||'')+' '+qSurahAt(b.p).ar)});
  /* 47 counts on the colour chips */
  box.querySelectorAll('.qc2bf [data-qc2f]').forEach(c=>{const k=c.dataset.qc2f,n=k?L.filter(x=>x.c===k).length:L.length;if(!c.querySelector('em'))c.insertAdjacentHTML('beforeend',` <em class="q8ccn">${n}</em>`)});
  /* 41 sort + 43 search */
  if(L.length>1&&!box.querySelector('.q8cbar')){const so=q8bLs().bs||'new';const bar=document.createElement('div');bar.className='q8cbar';
    bar.innerHTML=`<input class="in" id="q8cQ" type="search" placeholder="${esc(t('q8c.find'))}" aria-label="${esc(t('q8c.find'))}" value="${esc(Q8C.q)}"><select class="in" id="q8cSo" aria-label="${esc(t('q8b.sort'))}">${[['new','q8c.sNew'],['mus','q8b.sM'],['col','q8c.sCol']].map(([v,k])=>`<option value="${v}"${so===v?' selected':''}>${esc(t(k))}</option>`).join('')}</select>`;
    list.before(bar);
    const apply=()=>{const s=q8bLs().bs||'new',q=AR_NORM(Q8C.q||'').trim(),ord={r:0,g:1,b:2},key=r=>{const b=L.find(x=>x.id===r.dataset.qbm)||{};return s==='mus'?b.p*10+(b.r===S.quran.riwaya?0:1):s==='col'?(ord[b.c]??3)*1e13-(b.at||0)/1e3:-(b.at||0)};
      rows.slice().sort((a,b)=>key(a)-key(b)).forEach(r=>{list.append(r);r.classList.toggle('q8cno',!!q&&!r.dataset.q8t.includes(q))})};
    apply();bar.querySelector('#q8cSo').onchange=e=>{q8bLsSet({bs:e.target.value});apply()};bar.querySelector('#q8cQ').oninput=e=>{Q8C.q=e.target.value;apply()}}
  list.addEventListener('click',e=>{const b=e.target.closest('[data-q8c]'),row=e.target.closest('[data-qbm]');if(!b||!row)return;e.stopPropagation();const bm=qbmList().find(x=>x.id===row.dataset.qbm);if(!bm)return;
    if(b.dataset.q8c==='note'){const v=prompt(t('q8c.note'),bm.note||'');if(v==null)return;if(v.trim())bm.note=v.trim().slice(0,200);else delete bm.note;save();qbmOpen()}
    else if(b.dataset.q8c==='here'){const old=bm.p;bm.p=q8aCur();bm.r=S.quran.riwaya;bm.at=Date.now();save();qbmOpen();toastAct(t('q8c.moved',bm.p),t('undo'),()=>{bm.p=old;save();if($('#infoBox.qbmbox'))qbmOpen()})}},true)}
try{hookFn('qbmOpen',()=>qbmOpen,f=>{qbmOpen=f},'post',function(){try{q8cBmPost()}catch(e){console.error(e)}})}catch(e){}

/* ---- 46 next / previous bookmark, 57 next / previous section ---- */
function q8cBmStep(d){const L=qbmList().filter(b=>b.r===S.quran.riwaya||!RIWAYAT[b.r]||true).slice().sort((a,b)=>a.p-b.p);if(!L.length){toast(t('qbm.none'));return}
  const cur=q8aCur(),vis=qVisPages();let x=d>0?L.find(b=>b.p>Math.max(...vis)):L.slice().reverse().find(b=>b.p<cur);if(!x)x=d>0?L[0]:L[L.length-1];q8aGo(x.p);toast(t('q8c.bmAt',x.n||qbmDef(x.p),x.p))}
function q8cSecStep(d){const M=qb2Secs(),all=[];Object.keys(M).forEach(s=>(M[s]||[]).forEach(x=>all.push({s:+s,a:x.a,t:x.t})));if(!all.length){toast(t('qb2.secsNone'));return}
  all.forEach(x=>x.p=qPageOf(x.s,x.a));all.sort((a,b)=>a.p-b.p||a.s-b.s||a.a-b.a);const cur=q8aCur(),vis=qVisPages();
  let x=d>0?all.find(y=>y.p>Math.max(...vis)):all.slice().reverse().find(y=>y.p<cur);if(!x)x=d>0?all[0]:all[all.length-1];qGoAyah(x.s,x.a);toast(x.t)}
hookFn('qbLayout',()=>qbLayout,f=>{qbLayout=f},'post',function(){try{const tb=$('#qbTools .qbshb');if(!tb||$('#q8cBmN'))return;
  const b=(id,ic,lb)=>`<button class="btn sm ghost qbtool" id="${id}" data-qbl="1">${uicSvg(ic,'')}<small>${esc(t(lb))}</small></button>`;
  tb.insertAdjacentHTML('beforeend',b('q8cBmN','bookmark','q8c.bmN')+b('q8cBmP','bookmark','q8c.bmP')+b('q8cScN','text','q8c.scN')+b('q8cScP','text','q8c.scP')+b('q8cSaved','folder','q8c.saved'));
  $('#q8cBmN').onclick=()=>setTimeout(()=>q8cBmStep(1),20);$('#q8cBmP').onclick=()=>setTimeout(()=>q8cBmStep(-1),20);
  $('#q8cScN').onclick=()=>setTimeout(()=>q8cSecStep(1),20);$('#q8cScP').onclick=()=>setTimeout(()=>q8cSecStep(-1),20);$('#q8cSaved').onclick=()=>setTimeout(qbmOpen,20);
  const pin=$('#qaPinBtn');if(pin)tb.append(pin)}catch(e){console.error(e)}});
{const _cc=cmdCommands;cmdCommands=function(...a){const L_=_cc(...a);try{L_.push({icon:'🔖',label:t('q8c.bmN'),run:()=>{showView('quran');q8cBmStep(1)},kw:'next bookmark العلامة التالية'},{icon:'🔖',label:t('q8c.saved'),run:()=>{showView('quran');qbmOpen()},kw:'saved bookmarks tags links محفوظاتي'})}catch(e){}return L_}}

/* ---- 48–51 tags ---- */
function q8cTagC(g){const C=q8O().tagc||{};return C[g]||''}
const Q8C_TC=['#e0a800','#3d8bff','#22a35a','#e0457b','#8a5cf6','#f97316'];
function q8cTagPost(){const box=$('#infoBox');if(!box||!box.querySelector('.qb2tc [data-tg]'))return;q8cTabs('tg');const T=TOP(),row=box.querySelector('.qb2tc'),sel=(row.querySelector('[data-tg].on')||{}).dataset;
  const g=sel&&sel.tg;const so=q8bLs().ts||'n';const chips=[...row.querySelectorAll('[data-tg]')];
  chips.forEach(c=>{const col=q8cTagC(c.dataset.tg);if(col)c.style.setProperty('--q8tc',col),c.classList.add('q8ctc')});
  if(so==='a')chips.slice().sort((a,b)=>a.dataset.tg.localeCompare(b.dataset.tg,LANG)).forEach(c=>row.append(c));
  if(!g||box.querySelector('.q8ctg'))return;const others=Object.keys(T).filter(x=>x!==g&&(T[x]||[]).length);
  const tools=document.createElement('div');tools.className='q8ctg';
  tools.innerHTML=`<button type="button" class="btn sm ghost" data-q8tg="ren">${uicSvg('pencil','')} ${esc(t('q8c.tRen'))}</button>
    ${others.length?`<label class="q8cmg"><span>${esc(t('q8c.tMerge'))}</span><select class="in" data-q8tg="mrg"><option value="">—</option>${others.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label>`:''}
    <span class="q8ccol" role="radiogroup" aria-label="${esc(t('q8c.tCol'))}"><button type="button" class="q8cc0${q8cTagC(g)?'':' on'}" data-q8tc="" aria-label="${esc(t('qbv.cDef'))}"></button>${Q8C_TC.map(c=>`<button type="button" class="${q8cTagC(g)===c?'on':''}" data-q8tc="${c}" style="--c:${c}" aria-label="${esc(uxqCol(c))}" title="${esc(uxqCol(c))}"></button>`).join('')}</span>
    <select class="in" data-q8tg="so" aria-label="${esc(t('q8b.sort'))}"><option value="n"${so==='n'?' selected':''}>${esc(t('q8c.tsN'))}</option><option value="a"${so==='a'?' selected':''}>${esc(t('q8c.tsA'))}</option></select>`;
  row.after(tools);
  tools.querySelector('[data-q8tg="ren"]').onclick=()=>{const v=(prompt(t('q8c.tRenQ',g),g)||'').trim();if(!v||v===g)return;const L=T[g]||[];T[v]=[...new Set([...(T[v]||[]),...L])];delete T[g];
    const C=q8O().tagc;if(C&&C[g]){C[v]=C[g];delete C[g]}if(q8O().lastTag===g)q8O().lastTag=v;save();toast(t('q8c.tRenOk',v));qb2TagsOpen(v)};
  const m=tools.querySelector('[data-q8tg="mrg"]');if(m)m.onchange=()=>{const to=m.value;if(!to)return;if(!confirm(t('q8c.tMergeQ',g,to))){m.value='';return}T[to]=[...new Set([...(T[to]||[]),...(T[g]||[])])];delete T[g];save();toast(t('q8c.tMergeOk',to));qb2TagsOpen(to)};
  tools.querySelectorAll('[data-q8tc]').forEach(b=>b.onclick=()=>{const O=q8O(),C=O.tagc||(O.tagc={});if(b.dataset.q8tc)C[g]=b.dataset.q8tc;else delete C[g];if(!Object.keys(C).length)delete O.tagc;save();qb2TagsOpen(g)});
  tools.querySelector('[data-q8tg="so"]').onchange=e=>{q8bLsSet({ts:e.target.value});qb2TagsOpen(g)}}
/* the empty tags window still gets the tabs */
{const _o=qb2TagsOpen;qb2TagsOpen=async function(){const r=await _o.apply(this,arguments);try{q8cTagPost();q8cTabs('tg')}catch(e){console.error(e)}return r}}
/* 52 the last tag: remembered when an ayah gets a tag, offered in the ayah bar */
{const _m=qTopicMenu;qTopicMenu=function(s,a,x,y){const before=JSON.stringify(TOP());const r=_m.apply(this,arguments);
  const watch=()=>{try{const T=TOP(),k=s+':'+a,B=JSON.parse(before);const g=Object.keys(T).find(g=>(T[g]||[]).includes(k)&&!(B[g]||[]).includes(k));if(g){q8O().lastTag=g;save()}}catch(e){}};
  const p=$('#ppPop');if(p)p.addEventListener('click',()=>setTimeout(watch,0),true);return r}}
hookFn('qAyBar',()=>qAyBar,f=>{qAyBar=f},'post',function(s,a){try{const g=q8O().lastTag,bar=$('#qtjBar');if(!g||!bar||bar.querySelector('.q8clt'))return;const T=TOP(),k=s+':'+a,has=(T[g]||[]).includes(k);
  const b=document.createElement('button');b.type='button';b.className='q8clt'+(has?' on':'');b.title=b.ariaLabel=t(has?'q8c.ltOff':'q8c.ltOn',g);b.innerHTML=uicSvg('tag','')+`<small>${esc(g.slice(0,10))}</small>`;
  b.addEventListener('click',e=>{e.stopPropagation();const L=T[g]=T[g]||[];const i=L.indexOf(k);if(i>=0)L.splice(i,1);else L.push(k);if(!L.length)delete T[g];save();toast(t(i>=0?'q8c.ltDone0':'q8c.ltDone1',g));qtjClear()});
  const more=bar.querySelector('[data-x="more"]');if(more)more.before(b);else bar.append(b)}catch(e){}});

/* ---- 53, 54 links ---- */
function q8cLnPost(){const box=$('#infoBox');if(!box)return;const ll=box.querySelector('.qb2ll');const all=!!(box.querySelector('h2')&&box.querySelector('h2').textContent.includes(t('qb2.lnkAll')));if(!all)return;q8cTabs('ln');if(!ll)return;
  const L=qb2Links().slice().sort((x,y)=>(y.at||0)-(x.at||0));const rows=[...ll.querySelectorAll('.qb2lr')];
  rows.forEach((r,i)=>{const x=L[i];if(!x)return;r.dataset.q8t=AR_NORM(qb2AyL(x.a)+' '+qb2AyL(x.b)+' '+(x.n||''));r.insertAdjacentHTML('beforeend',`<button type="button" class="btn sm ghost" data-q8ld="${x.id}" aria-label="${esc(t('qb2.del'))}" title="${esc(t('qb2.del'))}">${uicSvg('xClose','')}</button>`)});
  if(L.length>2){const i=document.createElement('input');i.className='in q8cq';i.type='search';i.placeholder=t('q8c.lFind');i.setAttribute('aria-label',t('q8c.lFind'));ll.before(i);
    i.oninput=()=>{const q=AR_NORM(i.value).trim();rows.forEach(r=>r.classList.toggle('q8cno',!!q&&!(r.dataset.q8t||'').includes(q)))}}
  ll.querySelectorAll('[data-q8ld]').forEach(b=>b.onclick=e=>{e.stopPropagation();const A=qb2Links(),j=A.findIndex(x=>x.id===b.dataset.q8ld);if(j<0)return;const it=A.splice(j,1)[0];save();uxqFlip(qb2LinksAll);
    toastAct(t('q8c.lDel'),t('undo'),()=>{qb2Links().splice(j,0,it);save();qb2LinksAll()})})}
try{hookFn('qb2LinksAll',()=>qb2LinksAll,f=>{qb2LinksAll=f},'post',function(){try{q8cLnPost()}catch(e){console.error(e)}})}catch(e){}

/* ---- 55, 56 sections ---- */
function q8cSecsAll(){const M=qb2Secs(),ss=Object.keys(M).map(Number).filter(s=>(M[s]||[]).length).sort((a,b)=>a-b);
  openInfo(uicSvg('text','')+' '+esc(t('q8c.scAll')),ss.length?ss.map(s=>`<h4 class="q8csh">${esc(qSurahName(s))} <button type="button" class="btn sm ghost" data-q8cp="${s}">${uicSvg('clipboard','')} ${esc(t('q8c.scCopy'))}</button></h4>${qb2SecsHTML(s)}`).join(''):`<div class="empty">${esc(t('qb2.secsNone'))}</div>`);
  q8cTabs('sc');
  $$('#infoBox [data-go]').forEach(b=>b.onclick=()=>{qb2CloseInfo();const[x,y]=b.dataset.go.split(':').map(Number);qGoAyah(x,y)});
  $$('#infoBox [data-ed]').forEach(b=>{const h=b.closest('.qb2ll'),s=h&&h.previousElementSibling&&+h.previousElementSibling.querySelector('[data-q8cp]').dataset.q8cp;b.onclick=()=>qb2SecEdit(s,+b.dataset.ed)});
  $$('#infoBox [data-q8cp]').forEach(b=>b.onclick=()=>q8cSecCopy(+b.dataset.q8cp))}
function q8cSecCopy(s){const L=qb2Secs()[s]||[],n=SURMETA.ay[s-1];if(!L.length)return;copyTxt(t('qb2.secsOf',qSurahName(s))+'\n'+L.map((x,i)=>`- ${x.t} (${x.a}–${i<L.length-1?L[i+1].a-1:n})`).join('\n'))}
try{hookFn('qb2SecsOpen',()=>qb2SecsOpen,f=>{qb2SecsOpen=f},'post',function(s){try{if(!s){const p=S.quran.pv||S.quran.view||1;s=qSurahIdx(p)+1}q8cTabs('sc');const ib=$('#infoBox .infob');
  if(ib&&(qb2Secs()[s]||[]).length&&!ib.querySelector('.q8csa'))ib.insertAdjacentHTML('beforeend',`<div class="q8csa"><button type="button" class="btn sm ghost" id="q8cScC">${uicSvg('clipboard','')} ${esc(t('q8c.scCopy'))}</button><button type="button" class="btn sm ghost" id="q8cScA">${esc(t('q8c.scAll'))}</button></div>`);
  const c=$('#q8cScC');if(c)c.onclick=()=>q8cSecCopy(s);const a=$('#q8cScA');if(a)a.onclick=()=>q8cSecsAll()}catch(e){}})}catch(e){}

/* ---- 58, 59 highlighter ---- */
function q8cHlKeys(){const rw=S.quran.riwaya;return qVisPages().map(p=>rw+':'+p)}
document.addEventListener('pointerdown',e=>{if(!QHL.on||!e.target.closest||!e.target.closest('#spread'))return;const M=QLMK();Q8C.hl.push(q8cHlKeys().map(k=>[k,JSON.stringify(M[k]||null)]));if(Q8C.hl.length>30)Q8C.hl.shift();setTimeout(q8cHlBar,300)},true);
function q8cHlUndo(){const snap=Q8C.hl.pop();if(!snap){toast(t('q8c.hlNo'));return}const M=QLMK();snap.forEach(([k,v])=>{const x=JSON.parse(v);if(x&&x.length)M[k]=x;else delete M[k]});save();try{qMarksDraw()}catch(e){}q8cHlBar()}
function q8cHlClear(){const M=QLMK(),ks=q8cHlKeys().filter(k=>(M[k]||[]).length);if(!ks.length){toast(t('q8c.hlNone'));return}if(!confirm(t('q8c.hlClrQ')))return;
  Q8C.hl.push(ks.map(k=>[k,JSON.stringify(M[k])]));ks.forEach(k=>delete M[k]);save();try{qMarksDraw()}catch(e){}q8cHlBar()}
function q8cHlBar(){let b=$('#q8cHl');const on=QHL.on&&curView()==='quran'&&qhlIsImg();if(!on){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='q8cHl';b.className='q8chl';b.innerHTML=`<button type="button" class="btn sm" data-h="u">${uicSvg('undo','')} ${esc(t('q8c.hlUndo'))}</button><button type="button" class="btn sm ghost" data-h="c">${uicSvg('broom','')} ${esc(t('q8c.hlClr'))}</button>`;
    document.body.append(b);b.querySelector('[data-h="u"]').onclick=q8cHlUndo;b.querySelector('[data-h="c"]').onclick=q8cHlClear}
  b.querySelector('[data-h="u"]').disabled=!Q8C.hl.length}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#qHlBtn,#qbTools'))setTimeout(q8cHlBar,80)},true);
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{q8cHlBar()}catch(e){}})}catch(e){}
try{hookFn('showView',()=>showView,f=>{showView=f},'post',function(){try{q8cHlBar()}catch(e){}})}catch(e){}
window.addEventListener('keydown',e=>{if(!QHL.on||!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='z'||e.shiftKey)return;if(/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return;e.preventDefault();e.stopImmediatePropagation();q8cHlUndo()},true);
