/* ============ notes and board: quality, smoothness and touch (his request 2026-12-21; list: dev/lists/2026-12-21-ux-boards.md) ============ */
/* ---- shared by this file ---- */
const UXN={pos:{},back:null,q:0};
function uxnRM(){return document.documentElement.classList.contains('rmotion')||matchMedia('(prefers-reduced-motion:reduce)').matches}
/* a short movement on the compositor only */
function uxnMove(el,kf,ms){if(!el||!el.animate||uxnRM())return null;return el.animate(kf,{duration:ms||260,easing:'cubic-bezier(.2,.9,.25,1)'})}
function uxnSc(){const m=$('#v-boards')&&$('#v-boards').closest('main');return m&&/(auto|scroll)/.test(getComputedStyle(m).overflowY)?m:document.scrollingElement}
/* Enter and Space work on things that are not buttons */
function uxnKey(el,name){if(!el||el._uxk)return;el._uxk=1;if(!el.hasAttribute('tabindex'))el.tabIndex=0;if(!el.getAttribute('role'))el.setAttribute('role','button');if(name&&!el.getAttribute('aria-label'))el.setAttribute('aria-label',name);
  el.addEventListener('keydown',e=>{if(e.target!==el||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();e.stopPropagation();el.click()})}
/* the name of a colour, for screen readers and tooltips */
function uxnCol(c){if(!c)return t('wb.none');if(c==='auto')return t('uxn.c.text');if(c==='accent')return t('uxn.c.accent');const m=/^#?([0-9a-f]{6})$/i.exec(String(c));if(!m)return String(c);
  const n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,L_=(mx+mn)/2;
  if(d<26)return t(L_>235?'uxn.c.white':L_<40?'uxn.c.black':'uxn.c.grey');let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360;
  const k=h<14||h>=345?'red':h<40?'orange':h<68?'yellow':h<158?'green':h<196?'teal':h<250?'blue':h<292?'purple':'pink';return t('uxn.c.'+k)+(L_>195?' '+t('uxn.c.light'):'')}
function uxnColNames(root){if(root)root.querySelectorAll('.nfsw [data-c],.nfsw [data-h],.nfsw [data-nbg]').forEach(b=>{const c=(b.style.getPropertyValue('--c')||'').trim(),n=c==='transparent'?t('nbg.none'):uxnCol(c);b.setAttribute('aria-label',n);b.title=n;b.setAttribute('aria-pressed',b.classList.contains('on'))})}

/* ============ A. the list of notes and the folders ============ */
/* 2: the three sections are tabs */
{const sg=$('#nbSeg');if(sg){sg.setAttribute('role','tablist');sg.querySelectorAll('button').forEach(b=>b.setAttribute('role','tab'));
  sg.addEventListener('keydown',e=>{const k=e.key;if(!/^(ArrowLeft|ArrowRight|Home|End)$/.test(k))return;const L_=[...sg.querySelectorAll('button')].filter(b=>b.offsetParent),i=L_.indexOf(document.activeElement);if(i<0)return;e.preventDefault();
    const d=(k==='ArrowRight')===(document.documentElement.dir==='rtl')?-1:1,j=k==='Home'?0:k==='End'?L_.length-1:(i+d+L_.length)%L_.length;L_[j].focus();L_[j].click()})}}
{hookFn('renderBoardsView',()=>renderBoardsView,f=>{renderBoardsView=f},'post',function(){$$('#nbSeg button').forEach(b=>{const on=b.classList.contains('on');b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});document.documentElement.classList.toggle('uxnwb',nbMode==='boards')})}
/* 12-14: the search field: drawn after a short pause, a clear button, Esc, the phone's «search» key */
{const q=$('#nSearch');if(q){const w=document.createElement('span');w.className='uxnsw';q.before(w);w.append(q);q.setAttribute('enterkeyhint','search');q.setAttribute('autocomplete','off');
  const x=document.createElement('button');x.type='button';x.className='uxnsx';x.id='uxnSx';x.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';w.append(x);
  const go=now=>{clearTimeout(UXN.q);x.hidden=!q.value;if(now)renderNotes();else UXN.q=setTimeout(renderNotes,q.value.trim()?120:40)};
  q.oninput=()=>go();x.hidden=true;x.onclick=()=>{q.value='';go(true);q.focus()};
  q.addEventListener('keydown',e=>{if(e.key==='Escape'&&q.value){e.preventDefault();e.stopPropagation();q.value='';go(true)}else if(e.key==='Enter'&&!e.isComposing){go(true);if(MOB.matches)q.blur()}})}}
/* 15-17: how many were found, the word marked, and the part of the text that holds it */
function uxnNorm(x){x=String(x||'');const map=[];let n='';for(let i=0;i<x.length;i++){const c=/\s/.test(x[i])?' ':nsNorm(x[i]);for(const ch of c){n+=ch;map.push(i)}}return{n,map}}
function uxnMark(el,q){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),L_=[];while(w.nextNode())L_.push(w.currentNode);let hit=0;
  for(let nd of L_){const m=uxnNorm(nd.data);let at=0,i,base=0;const src=nd.data,fr=document.createDocumentFragment();while((i=m.n.indexOf(q,at))>=0&&hit<12){const a=m.map[i],b=m.map[i+q.length-1]+1;fr.append(src.slice(base,a));const k=document.createElement('mark');k.className='uxnhit';k.textContent=src.slice(a,b);fr.append(k);base=b;at=i+q.length;hit++}
    if(base){fr.append(src.slice(base));nd.replaceWith(fr)}}return hit}
function uxnFound(){const g=$('#notesGrid');if(!g)return;let c=$('#uxnCnt');const raw=($('#nSearch').value||'').trim();const x=$('#uxnSx');if(x)x.hidden=!$('#nSearch').value;
  if(!raw){if(c)c.remove();return}
  if(!c){c=document.createElement('div');c.id='uxnCnt';c.className='uxncnt';c.setAttribute('role','status');g.before(c)}
  const cards=[...g.querySelectorAll('.ncard[data-note]')];const tx=cards.length?t('uxn.found',cards.length):'';if(c.textContent!==tx)c.textContent=tx;
  if(/(^|\s)#/.test(raw)&&/\s/.test(raw))return;const q=uxnNorm(raw).n;if(!q)return;const by=new Map(NOTES().map(n=>[n.id,n]));
  cards.slice(0,120).forEach(cd=>{const n=by.get(cd.dataset.note);if(!n||n.lock&&!notesUnlocked())return;const b=cd.querySelector('.nbody>b'),p=cd.querySelector('.nbody p'),h=cd.querySelector('.ux5hd');if(b)uxnMark(b,q);if(h)uxnMark(h,q);
    if(p){const pl=mdPlain(n.body),m=uxnNorm(pl),i=m.n.indexOf(q);if(i>=0){const a=m.map[i];if(a>70){let s=Math.max(0,a-28);const sp=pl.indexOf(' ',s);if(sp>0&&sp<a)s=sp+1;p.textContent='…'+pl.slice(s,s+180).replace(/\s*\n\s*/g,' ')}uxnMark(p,q)}}})}
/* 18: the rest of this week's notes */
function uxnWeekMore(){const bar=$('#n14Wk'),s=bar&&bar.lastElementChild;if(!s||s.tagName!=='SMALL'||s.textContent[0]!=='+')return;const b=document.createElement('button');b.type='button';b.className='nrcc uxnmore';b.textContent=s.textContent;b.setAttribute('aria-label',t('uxn.more',s.textContent.slice(1)));s.replaceWith(b);
  b.onclick=()=>{const rest=n14Week().slice(10);b.insertAdjacentHTML('beforebegin',rest.map(n=>`<button class="nrcc" data-n14wk="${n.id}">${nsbIco(n,13)}<span dir="auto">${esc(n14Title(n))}</span></button>`).join(''));const f=bar.querySelectorAll('[data-n14wk]')[10];b.remove();bar.querySelectorAll('[data-n14wk]').forEach(x=>x.onclick=()=>openNote(x.dataset.n14wk));if(f)f.focus({preventScroll:true})}}
{hookFn('renderNotes',()=>renderNotes,f=>{renderNotes=f},'post',function(){try{
  uxnFound();uxnWeekMore();const q=$('#nSearch');q.setAttribute('aria-label',t('notes.search'));$('#uxnSx').setAttribute('aria-label',t('uxn.clear'));$('#uxnSx').title=t('uxn.clear');
  const n1=$('#nxMore');if(n1&&!n1.getAttribute('aria-label'))n1.setAttribute('aria-label',t('nx.more'));
  $$('#nfBar .nfpath .nfseg.on').forEach(b=>b.setAttribute('aria-current','page'));
  $$('#notesGrid [data-pin]').forEach(p=>{const on=p.classList.contains('on');uxnKey(p,t('notes.pin'));p.setAttribute('aria-pressed',on)});$$('#notesGrid [data-zoom]').forEach(z=>uxnKey(z,t('lb.view')));
  /* 34: an empty list offers its first step */
  const em=$('#notesGrid>.empty');if(em&&!q.value.trim()&&!nTag&&!NF.arc&&!em.querySelector('button')){const b=document.createElement('button');b.type='button';b.className='btn pri uxnfirst';b.textContent=t('notes.new');b.onclick=()=>openNote(null,todayKey());em.append(b)}
}catch(e){console.error(e)}})}
/* 20, 21: a folder opens with a short movement; going back returns to the same place */
{const _g=nfGo;nfGo=function(id,arc){const key=()=>NF.arc?'arc':NF.cur||'root',from=key(),sc=uxnSc(),up=!arc&&(NF.arc||!id||nfPath(NF.cur).some(f=>f.id===id));UXN.pos[from]=sc?sc.scrollTop:0;const r=_g(id,arc),to=key();if(to===from)return r;
  if(sc&&up&&UXN.pos[to]!=null){const y=UXN.pos[to];let n=0;const f=()=>{sc.scrollTop=y;if(Math.abs(sc.scrollTop-y)>2&&++n<8)requestAnimationFrame(f)};f()}const d=(up?-1:1)*(document.documentElement.dir==='rtl'?-1:1)*18;[$('#nfGrid'),$('#notesGrid')].forEach(g=>uxnMove(g,[{transform:`translateX(${d}px)`},{transform:'none'}],280));return r}}
/* 22, 23: the focus goes back to the note's card, and a changed note shows itself */
function uxnSig(n){return n?JSON.stringify([n.title,n.body,n.imgs,n.fd,n.bg]):''}
{hookFn('openNote',()=>openNote,f=>{openNote=f},'pre',function(id){UXN.sig=id?uxnSig(NOTES().find(n=>n.id===id)):''})}
{hookFn('closeNote',()=>closeNote,f=>{closeNote=f},'pre',function(){UXN.back=NE&&NE.id})}
{hookFn('closeNote',()=>closeNote,f=>{closeNote=f},'post',function(){const id=UXN.back,sig=UXN.sig;UXN.back=null;if(!id)return;setTimeout(()=>{try{if(NE||$('.modal.on')||curView()!=='boards'||nbMode!=='notes')return;const c=$(`#notesGrid .ncard[data-note="${CSS.escape(id)}"]`);if(!c)return;
  const n=NOTES().find(x=>x.id===id),ch=n&&uxnSig(n)!==sig;const a=document.activeElement;if(!a||a===document.body||a.closest('#noteModal'))c.focus({preventScroll:true});
  if(!ch)return;const r=c.getBoundingClientRect(),H=innerHeight-(MOB.matches?100:0);if(r.top<60||r.bottom>H)c.scrollIntoView({block:'center',behavior:uxnRM()?'auto':'smooth'});c.classList.remove('uxnglow');void c.offsetWidth;c.classList.add('uxnglow');setTimeout(()=>c.classList.remove('uxnglow'),1500)}catch(e){}},90)})}
/* 25-27: the menu of a card (right click, or a long press on the phone) */
function uxnCardMenu(id,x,y){const n=NOTES().find(z=>z.id===id);if(!n)return;
  const p=qPopAt(`<div class="aymh" dir="auto">${esc(n.title||t('notes.untitled'))}</div><button data-a="open">📝 ${t('nfd.open')}</button><button data-a="pin">📌 ${t(n.pin?'uxn.unpin':'notes.pin')}</button><button data-a="mv">📁 ${t('nfd.mvNote')}</button><button data-a="arc">🗄 ${t(n.arc?'nfd.unarc':'nfd.toArc')}</button><button data-a="del" class="nfdanger">🗑 ${t('del')}</button>`,x,y,'aymenu uxncm');
  p.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;closePP();if(a==='open')openNote(id);else if(a==='mv')nfPick(t('nfd.mvNote'),to=>nfMoveNotes([id],to),{cur:nfOf(n)});else if(a==='arc')nteArc(id,!n.arc);
    else if(a==='pin'){if(n.pin)delete n.pin;else n.pin=true;save();toast(t(n.pin?'notes.pinned':'notes.unpinned'));notesChanged()}
    else{udoTake();trashPut('note',n);S.notes=NOTES().filter(z=>z.id!==id);save();notesChanged();udoToast()}});return p}
/* 32: colours are read by name */
{hookFn('nfMenu',()=>nfMenu,f=>{nfMenu=f},'post',function(){uxnColNames($('#ppPop'))})}
/* 35-37: selecting several notes */
{hookFn('nselBar',()=>nselBar,f=>{nselBar=f},'post',function(){try{const s=$('#nselBtn');if(s)s.setAttribute('aria-pressed',NSEL.on);$$('#notesGrid .ncard[data-note]').forEach(c=>{if(NSEL.on)c.setAttribute('aria-pressed',NSEL.ids.has(c.dataset.note));else c.removeAttribute('aria-pressed')});
  const b=$('#nselBar');if(!b)return;const x=b.querySelector('[data-a="x"]');if(x)x.setAttribute('aria-label',t('uxn.selEnd'));const n=b.querySelector('b');if(n)n.setAttribute('role','status');
  const all=[...new Set($$('#notesGrid .ncard[data-note]').map(c=>c.dataset.note))],full=all.length&&all.every(i=>NSEL.ids.has(i));const k=document.createElement('button');k.type='button';k.className='btn sm ghost';k.id='uxnAll';k.textContent=t(full?'uxn.selNone':'uxn.selAll');n?n.after(k):b.prepend(k);
  k.onclick=()=>{if(full)NSEL.ids.clear();else all.forEach(i=>NSEL.ids.add(i));nselBar();const z=$('#uxnAll');if(z)z.focus({preventScroll:true})}}catch(e){console.error(e)}})}
function uxnSelEnd(){if(!NSEL.on)return false;NSEL.on=false;NSEL.ids.clear();nselBar();return true}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!NSEL.on||$('.modal.on')||$('#ppPop'))return;e.preventDefault();e.stopPropagation();uxnSelEnd()},true);
{const _b=window.thabatBack;window.thabatBack=function(){if(typeof NSEL!=='undefined'&&NSEL.on&&!$('.modal.on')&&!$('#ppPop'))return uxnSelEnd();return _b?_b():false}}
{hookFn('showView',()=>showView,f=>{showView=f},'pre',function(v){if(v!=='boards')uxnSelEnd()})}
