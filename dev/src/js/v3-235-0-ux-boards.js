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

/* ============ B. the note editor ============ */
/* 41-47: every tool writes through here, so Ctrl+Z (and the phone's undo button) can take it back. Only the part that changed is replaced; the caret moves with its text. */
function uxnPut(ta,nv,keep){const v=ta.value;if(v===nv)return;let a=0,n=Math.min(v.length,nv.length);while(a<n&&v[a]===nv[a])a++;let e=0;while(e<n-a&&v[v.length-1-e]===nv[nv.length-1-e])e++;
  const s0=ta.selectionStart,s1=ta.selectionEnd,ins=nv.slice(a,nv.length-e),d=nv.length-v.length,mp=p=>p<=a?p:p>=v.length-e?p+d:Math.min(p,a+ins.length);let ok=false;
  if(!ta.hidden&&ta.offsetParent&&(!keep||document.activeElement===ta))try{ta.focus({preventScroll:true});ta.setSelectionRange(a,v.length-e);ok=ins?document.execCommand('insertText',false,ins):document.execCommand('delete')}catch(x){}
  if(!ok||ta.value!==nv)ta.value=nv;try{ta.setSelectionRange(mp(s0),mp(s1))}catch(x){}
  if(!ok)ta.dispatchEvent(new Event('input',{bubbles:true}))}
const UXN_PRE=/^(\s*)(?:#{1,6} |[-*•] \[[ xX]\] |[-*•] |\d+[.)] )/;
/* 48-52: H, • and ☑ go on and off and work on every selected line; B takes its stars off again and works on the word under the caret */
function mdApply(k){const ta=$('#neBody');if(!ta)return;const v=ta.value,a=ta.selectionStart,b=ta.selectionEnd;
  if(k==='h'||k==='li'||k==='chk'){const ls=v.lastIndexOf('\n',a-1)+1,e0=b>a&&v[b-1]==='\n'?b-1:b,x=v.indexOf('\n',e0),le=x<0?v.length:x,L_=v.slice(ls,le).split('\n');
    const has={h:/^\s*#{1,6} /,li:/^\s*[-*•] (?!\[[ xX]\] )/,chk:/^\s*[-*•] \[[ xX]\] /}[k],p={h:'## ',li:'- ',chk:'- [ ] '}[k],full=L_.filter(l=>l.trim()),off=full.length&&full.every(l=>has.test(l));
    const out=L_.map(l=>L_.length>1&&!l.trim()?l:off?l.replace(UXN_PRE,'$1'):has.test(l)?l:(/^\s*/.exec(l)[0])+p+l.replace(UXN_PRE,'$1').trimStart()),tx=out.join('\n');uxnPut(ta,v.slice(0,ls)+tx+v.slice(le));
    if(a===b){const c=Math.max(ls,a+out[0].length-L_[0].length);ta.setSelectionRange(c,c)}else ta.setSelectionRange(ls,ls+tx.length)}
  else if(k==='b'){let s=a,e=b;const W=/[\p{L}\p{M}\p{N}_]/u;if(s===e){while(s>0&&W.test(v[s-1]))s--;while(e<v.length&&W.test(v[e]))e++}const sel=v.slice(s,e),c=a-s;
    if(v.slice(s-2,s)==='**'&&v.slice(e,e+2)==='**'){uxnPut(ta,v.slice(0,s-2)+sel+v.slice(e+2));ta.setSelectionRange(a===b?a-2:s-2,a===b?a-2:e-2)}
    else if(/^\*\*[^*]+\*\*$/.test(sel)){uxnPut(ta,v.slice(0,s)+sel.slice(2,-2)+v.slice(e));ta.setSelectionRange(s,e-4)}
    else if(sel.includes('\n')){const o=sel.split('\n').map(l=>l.trim()?l.replace(/^(\s*(?:#{1,6} |[-*•] \[[ xX]\] |[-*•] |\d+[.)] |> )?)(.*?)(\s*)$/,(m,p,t_,z)=>t_?p+'**'+t_+'**'+z:m):l).join('\n');uxnPut(ta,v.slice(0,s)+o+v.slice(e));ta.setSelectionRange(s,s+o.length)}
    else{uxnPut(ta,v.slice(0,s)+'**'+sel+'**'+v.slice(e));if(a===b)ta.setSelectionRange(s+2+c,s+2+c);else ta.setSelectionRange(s+2,e+2)}}
  else{const [l,r]=k==='link'?['[[',']]']:k==='tag'?['#','']:['',''];if(!l)return;uxnPut(ta,v.slice(0,a)+l+v.slice(a,b)+r+v.slice(b));ta.setSelectionRange(a+l.length,b+l.length)}
  ta.focus();neRead()}
/* 58, 59: a note written in Arabic keeps every line on the right, «- [x]» and «| --- |» too; a note with whole lines in Latin letters stays line by line */
const UXN_RTL=/[֐-ࣿיִ-﷿ﹰ-ﻼ]/,UXN_LTR=/[A-Za-zÀ-ɏЀ-ӿ]/;
function uxnStrip(l){return l.replace(/^\s*(?:[-*•] \[[ xX]\] ?|[-*•] |#{1,6} |\d+[.)] |> ?)/,'').replace(/https?:\/\/\S+/g,'').replace(/\]\([^)]*\)/g,']').replace(/`[^`]*`/g,'')}
function uxnDirOf(tx){let r=0,l=0;for(const x of String(tx||'').split('\n')){const m=/[A-Za-zÀ-ɏЀ-ӿ֐-ࣿיִ-﷿ﹰ-ﻼ]/.exec(uxnStrip(x));if(m)UXN_RTL.test(m[0])?r++:l++}return{r,l}}
function uxnEdDir(){const ta=$('#neBody');if(!ta)return;const d=uxnDirOf(ta.value),w=d.r&&!d.l?'rtl':'auto';if(ta.getAttribute('dir')!==w)ta.setAttribute('dir',w)}
/* 53: undo and redo on the phone */
function uxnUndoPaint(){try{const u=$('#uxnUn'),r=$('#uxnRe');if(!u)return;const ta=$('#neBody'),on=document.activeElement===ta;if(on){u.disabled=!document.queryCommandEnabled('undo');r.disabled=!document.queryCommandEnabled('redo')}}catch(e){}}
/* 60, 75: pictures are added with a sign of waiting; files can be dropped on the editor */
async function uxnAddImgs(files){files=[...files].filter(f=>/^image\//.test(f.type)||/\.(hei[cf]|jpe?g|png|gif|webp|bmp|avif)$/i.test(f.name));if(!files.length||!NE||UXN.imgs)return;neRead();const n=NE,add=$('#neImgs .neadd');UXN.imgs=1;if(add)add.classList.add('uxnbusy');let bad=0,heic=0;
  try{for(const f of files){try{const d=await shrinkImage(f),id=uid();await idbSet('nimg:'+id,d);nImgMem[id]=d;if(NE!==n){idbSet('nimg:'+id,null);continue}n.imgs.push(id);n._added.push(id)}catch(x){bad++;if(x&&x.message==='heic')heic++}}}finally{UXN.imgs=0}
  if(bad)toast(t(heic?'notes.imgHeic':'notes.imgErr'));if(NE!==n)return;uxnKeepEd(()=>{if(!n._view)neRead();renderNoteEd()})}
/* the editor is drawn again without losing the caret and the place */
function uxnKeepEd(fn){const ta=$('#neBody'),on=ta&&document.activeElement===ta,s=ta&&[ta.selectionStart,ta.selectionEnd],bx=$('#noteBox'),y=bx?bx.scrollTop:0;fn();const t2=$('#neBody');if(bx)bx.scrollTop=y;if(t2&&s)try{t2.setSelectionRange(s[0],s[1]);if(on)t2.focus({preventScroll:true})}catch(e){}}
/* a toast whose offer ends with the note it belongs to */
function uxnOffer(msg,label,fn){toastAct(msg,label,fn);const l=[...document.querySelectorAll('#toasts .toast.act')].pop();if(l)(UXN.offers||(UXN.offers=[])).push(l)}
{hookFn('renderNoteEd',()=>renderNoteEd,f=>{renderNoteEd=f},'post',function(){try{const box=$('#noteBox'),ta=$('#neBody');if(!box||!ta||!NE)return;const n=NE;
  uxnEdDir();ta.addEventListener('input',()=>{uxnEdDir();uxnUndoPaint()});
  const day=$('#neDay');if(day)day.setAttribute('aria-label',t('uxn.day'));const ti=$('#neTitle');if(ti)ti.setAttribute('aria-label',t('notes.titlePh'));ta.setAttribute('aria-label',t('notes.bodyPh'));
  /* 53 */
  if(MOB.matches&&!$('#uxnUn')){const m=$('#neMode');if(m){m.insertAdjacentHTML('afterend',`<span class="uxnur"><button type="button" class="btn sm ghost" id="uxnUn" aria-label="${esc(t('undo'))}" title="${esc(t('undo'))}" disabled><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button><button type="button" class="btn sm ghost" id="uxnRe" aria-label="${esc(t('uxn.redo'))}" title="${esc(t('uxn.redo'))}" disabled><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg></button></span>`);
    [['#uxnUn','undo'],['#uxnRe','redo']].forEach(([q,c])=>{$(q).onclick=()=>{ta.focus({preventScroll:true});document.execCommand(c);neRead();uxnUndoPaint()}})}}
  /* 68: pressing a tool leaves the keyboard open */
  const tl=box.querySelector('.netools');if(tl)tl.addEventListener('mousedown',e=>{if(document.activeElement===ta&&e.target.closest('.netb button,.uxnur button'))e.preventDefault()});
  /* 62 */
  const ic=(q,nm,emo)=>{const b=$(q);if(b&&!b.dataset.uxi){b.dataset.uxi=1;b.innerHTML=uicSvg(nm,emo)}};ic('#neToTask','target','🎯');ic('#neImg','camera','📸');
  /* 56, 57 */
  box.querySelectorAll('#neImgs .neimg').forEach(el=>{const i=+el.dataset.i,id=n.imgs[i],b=el.querySelector('[data-del]');if(b)b.onclick=e=>{e.preventDefault();uxnKeepEd(()=>{if(!n._view)neRead();n.imgs.splice(i,1);renderNoteEd()});uxnOffer(t('uxn.imgDel'),t('undo'),()=>{if(NE!==n)return;uxnKeepEd(()=>{if(!n._view)neRead();n.imgs.splice(Math.min(i,n.imgs.length),0,id);renderNoteEd()})})}});
  const nf=$('#neFile');if(nf)nf.onchange=e=>{const f=[...e.target.files];e.target.value='';uxnAddImgs(f)};
  /* 72 */
  const sp=box.querySelector('.neft .nesp');if(sp&&!$('#uxnSv'))sp.innerHTML='<small id="uxnSv" role="status"></small>';
  if(!UXN.dropped){UXN.dropped=1;const F=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');box.addEventListener('dragover',e=>{if(F(e)){e.preventDefault();e.dataTransfer.dropEffect='copy';box.classList.add('uxndrop')}});box.addEventListener('dragleave',e=>{if(!box.contains(e.relatedTarget))box.classList.remove('uxndrop')});
    box.addEventListener('drop',e=>{box.classList.remove('uxndrop');if(F(e)){e.preventDefault();e.stopPropagation();uxnAddImgs(e.dataTransfer.files)}})}
}catch(e){console.error(e)}})}
function uxnAudDel(i){const n=NE,x=n&&n.auds[i];if(!x)return;n.auds.splice(i,1);neRenderAuds();uxnOffer(t('uxn.audDel'),t('undo'),()=>{if(NE!==n)return;n.auds.splice(Math.min(i,n.auds.length),0,x);neRenderAuds()})}
document.addEventListener('selectionchange',()=>{if(NE&&document.activeElement&&document.activeElement.id==='neBody')uxnUndoPaint()});
/* 72, 74: the draft is saved while writing: it says so; Ctrl+S saves it now instead of opening the browser's window */
{hookFn('ndrSave',()=>ndrSave,f=>{ndrSave=f},'post',function(){const s=$('#uxnSv');if(!s||!NE)return;s.textContent=t('uxn.draft');clearTimeout(UXN.sv);UXN.sv=setTimeout(()=>{const x=$('#uxnSv');if(x)x.textContent=''},2600)})}
window.addEventListener('keydown',e=>{if(!NE||!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||(e.code!=='KeyS'&&e.key.toLowerCase()!=='s')||!$('#noteModal.on'))return;e.preventDefault();e.stopPropagation();ndrSave()},true);
/* 55: «cancel» after writing offers the text back (its pictures and voice clips too) */
function uxnNote(n){return JSON.stringify([n.title,String(n.body||'').replace(/\s+$/,''),n.imgs,(n.auds||[]).map(a=>a.id),n.day])}
{hookFn('openNote',()=>openNote,f=>{openNote=f},'post',function(){if(NE)NE._uxn0=uxnNote(NE)})}
{const _c=closeNote;closeNote=function(saveIt){let R=null;try{if(NE){if(!NE._view)neRead();(UXN.offers||[]).forEach(x=>x.remove());UXN.offers=[];
    if(!saveIt&&NE._uxn0&&uxnNote(NE)!==NE._uxn0&&(NE.title.trim()||NE.body.trim()||NE.imgs.length||(NE.auds||[]).length)){R={n:JSON.parse(JSON.stringify(NE)),im:{},au:[]};(NE._added||[]).forEach(i=>{if(nImgMem[i])R.im[i]=nImgMem[i]});(NE._addedA||[]).forEach(i=>R.au.push(idbGet('naud:'+i).then(b=>[i,b]).catch(()=>[i,null])))}}}catch(e){console.error(e)}
  const r=_c.apply(this,arguments);
  if(R)toastAct(t('uxn.canceled'),t('uxn.restore'),async()=>{for(const i in R.im){nImgMem[i]=R.im[i];await idbSet('nimg:'+i,R.im[i])}for(const [i,b] of await Promise.all(R.au))if(b)await idbSet('naud:'+i,b);
    if(NE)closeNote(true);const o=NOTES().find(x=>x.id===R.n.id),go=()=>{openNote(o?o.id:null,R.n.day);if(!NE)return;const z=NE._uxn0;Object.assign(NE,R.n);NE._uxn0=z;renderNoteEd()};if(o&&o.lock&&!notesUnlocked())pinAsk('check',go);else go()},12000);return r}}

/* ============ C. the reading view, tables and links ============ */
document.addEventListener('change',e=>{const c=e.target;if(c&&c.matches&&c.matches('#nePrev input[data-ln]'))UXN.ln=c.dataset.ln},true);
function uxnRead(){const pv=$('#nePrev');if(!pv||pv.hidden||!NE)return;
  const d=uxnDirOf(NE.body);pv.dir=d.r+d.l?(d.r>=d.l?'rtl':'ltr'):document.documentElement.dir;
  pv.querySelectorAll('blockquote[dir=auto],[data-l][dir=auto]').forEach(x=>x.removeAttribute('dir'));
  pv.querySelectorAll('.nchk input[data-ln]').forEach(c=>{const s=c.parentElement.querySelector(':scope>span:not(.ndh)');c.setAttribute('aria-label',s&&s.textContent.trim()||t('uxn.task'))});
  /* 79, 80 */
  if(UXN.ln!=null){const c=pv.querySelector(`input[data-ln="${UXN.ln}"]`);UXN.ln=null;if(c){c.focus({preventScroll:true});const li=c.closest('li');if(c.checked&&li&&!uxnRM()){li.classList.add('uxntick');setTimeout(()=>li.classList.remove('uxntick'),600)}}}
  /* 82, 83 */
  pv.querySelectorAll('.nfd').forEach(h=>{if(h.closest('.nsync'))return;uxnKey(h);h.setAttribute('aria-expanded',!h.classList.contains('nfdx'));if(h._uxf)return;h._uxf=1;
    h.addEventListener('click',()=>{const was=new Set(pv.querySelectorAll('.nfdh'));setTimeout(()=>{h.setAttribute('aria-expanded',!h.classList.contains('nfdx'));let i=0;was.forEach(x=>{if(!x.classList.contains('nfdh')&&i<24)uxnMove(x,[{transform:'translateY(-8px)',opacity:0},{transform:'none',opacity:1}],180+i++*14)})},0)},true)});
  /* 85, 86 */
  const T=new Set(NOTES().map(n=>(n.title||'').trim().toLowerCase()));
  pv.querySelectorAll('.nlink,.ntag').forEach(a=>{uxnKey(a);a.setAttribute('role','link');if(a.dataset.nl!=null&&a.classList.contains('nlink')){const k=a.dataset.nl.split('|')[0].split('#')[0].trim().toLowerCase(),miss=!!k&&!T.has(k);a.classList.toggle('uxnmiss',miss);if(miss)a.title=t('uxn.willMake')}});
  /* 89 */
  pv.querySelectorAll('.ntblw').forEach(w=>{const f=()=>{const m=w.scrollWidth-w.clientWidth,x=Math.abs(w.scrollLeft);w.classList.toggle('uxnL',m>4&&(pv.dir==='rtl'?x<m-4:x>4));w.classList.toggle('uxnR',m>4&&(pv.dir==='rtl'?x>4:x<m-4))};if(!w._uxs){w._uxs=1;w.addEventListener('scroll',f,{passive:true})}readSoon('uxnTb'+[...pv.querySelectorAll('.ntblw')].indexOf(w),f)});
  /* 90 */
  pv.querySelectorAll('img').forEach(i=>{if(i.onclick||i.dataset.img||i.classList.contains('nimgl'))uxnKey(i,t('lb.view'))});
  /* 92 */
  const em=pv.querySelector(':scope>.empty');if(em&&!NE.lock){em.classList.add('uxntap');uxnKey(em);em.onclick=()=>uxnEditAt(0)}}
function uxnEditAt(ln){const b=$('#neMode [data-m="edit"]');if(!b)return;b.click();const ta=$('#neBody');if(!ta)return;const L_=ta.value.split('\n');let p=0;for(let i=0;i<ln&&i<L_.length;i++)p+=L_[i].length+1;p+=(L_[ln]||'').length;ta.focus();ta.setSelectionRange(p,p);setTimeout(()=>{try{kbKeep()}catch(e){}},60)}
{hookFn('neShowMode',()=>neShowMode,f=>{neShowMode=f},'post',function(){try{uxnRead();$('#noteBox').classList.toggle('uxnview',!!(NE&&NE._view));setTimeout(uxnRead,30)}catch(e){console.error(e)}})}
/* 91: on the phone two taps on a paragraph open the editor on that line (the PC keeps two clicks for choosing a word) */
document.addEventListener('dblclick',e=>{if(!MOB.matches||!NE||NE.lock)return;const el=e.target.closest&&e.target.closest('#nePrev [data-l]');if(!el||e.target.closest('a,button,input,img,table,.nlink,.ntag,.nfd,.ndh'))return;e.preventDefault();const s=getSelection();if(s)s.removeAllRanges();uxnEditAt(+el.dataset.l)});
/* 87: a note opened from a link in another one has a way back */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#nePrev .nlink');if(a&&NE)UXN.jump=[...(NE._trail||[]),NE.id]},true);
function uxnBackBar(){const bx=$('#noteBox');if(!bx||!NE||!NE._trail||!NE._trail.length||$('#uxnBack'))return;const id=NE._trail[NE._trail.length-1],n=NOTES().find(x=>x.id===id);if(!n)return;const b=document.createElement('button');b.type='button';b.id='uxnBack';b.className='btn sm ghost uxnback';
  b.innerHTML=`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span dir="auto">${esc(t('uxn.backTo',n.title||t('notes.untitled')))}</span>`;
  b.onclick=()=>{const tr=NE._trail.slice(0,-1);closeNote(true);UXN.jump=tr;openNote(id)};bx.prepend(b)}
{hookFn('openNote',()=>openNote,f=>{openNote=f},'post',function(){const j=UXN.jump;UXN.jump=null;if(NE&&j&&j.length&&j[j.length-1]!==NE.id){NE._trail=j;uxnBackBar()}})}
{hookFn('renderNoteEd',()=>renderNoteEd,f=>{renderNoteEd=f},'post',function(){try{uxnBackBar()}catch(e){}})}
/* 63: the highlight colours and the note's own colours are read by name */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#nteHlB,.ntbmenu [data-i]'))setTimeout(()=>uxnColNames($('#ppPop')),0)});
{hookFn('nteMenu',()=>nteMenu,f=>{nteMenu=f},'post',function(){uxnColNames($('#ppPop'))})}

/* ============ D. the picture viewer (its gestures are in image-viewer-….js) ============ */
/* 103, 105, 106: names, and the focus goes in and comes back */
{hookFn('lbOpen',()=>lbOpen,f=>{lbOpen=f},'pre',function(ids){if(!ids||!ids.length)return;const lb=$('#lbox'),r=lbRtl();if(!lb.classList.contains('on'))UXN.lbBack=document.activeElement;lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label',t('lb.view'));
  [['lbX','uxn.close'],['lbIn','uxn.zin'],['lbOut','uxn.zout'],['lbFit','uxn.fit'],['lbDl','uxn.dl'],['lbPrev',r?'uxn.nextP':'uxn.prevP'],['lbNext',r?'uxn.prevP':'uxn.nextP']].forEach(([i,k])=>{const b=$('#'+i);if(b){b.setAttribute('aria-label',t(k));b.title=t(k)}});$('#lbN').setAttribute('role','status');
  setTimeout(()=>{if(lb.classList.contains('on')&&!lb.contains(document.activeElement))$('#lbX').focus({preventScroll:true})},60)})}
{hookFn('lbClose',()=>lbClose,f=>{lbClose=f},'pre',function(){const b=UXN.lbBack;UXN.lbBack=null;const lb=$('#lbox');if(lb.contains(document.activeElement))document.activeElement.blur();if(b&&b.isConnected&&b!==document.body)try{b.focus({preventScroll:true})}catch(e){}})}
{hookFn('renderNoteEd',()=>renderNoteEd,f=>{renderNoteEd=f},'post',function(){$$('#neImgs .neimg').forEach(el=>{uxnKey(el,t('lb.view'))})})}

/* ============ E. the board: its bar, tools and menus (its gestures are in whiteboard-infinite-canvas.js) ============ */
/* 129, 130, 159: the view travels instead of jumping, and a finger's push runs on a little; a press stops it where it is */
function uxnGlideStop(end){const g=UXN.gl;if(!g)return;UXN.gl=null;cancelAnimationFrame(g.raf);if(end&&g.b){Object.assign(g.v,g.b);wbApplyView()}else save()}
function uxnGlide(fn,ms){uxnGlideStop(true);const v=wbView(),a={x:v.x,y:v.y,z:v.z};fn();if(uxnRM()||document.hidden||WB.present)return;const b={x:v.x,y:v.y,z:v.z};if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<1&&Math.abs(a.z-b.z)<1e-3)return;
  const g=UXN.gl={v,b,raf:0},T=ms||280,l0=Math.log(a.z),l1=Math.log(b.z),t0=performance.now();Object.assign(v,a);wbApplyView();
  const step=now=>{if(UXN.gl!==g)return;const p=Math.min(1,Math.max(0,(now-t0)/T)),e=1-Math.pow(1-p,3);if(p>=1){UXN.gl=null;Object.assign(v,b);wbApplyView();save();return}
    v.z=Math.exp(l0+(l1-l0)*e);const k=Math.abs(b.z-a.z)>1e-3?(v.z-a.z)/(b.z-a.z):e;v.x=a.x+(b.x-a.x)*k;v.y=a.y+(b.y-a.y)*k;wbApplyView();g.raf=requestAnimationFrame(step)};g.raf=requestAnimationFrame(step)}
function uxnZoom(f){uxnGlide(()=>{const r=$('#bwrap').getBoundingClientRect();wbZoomAt(r.left+r.width/2,r.top+r.height/2,f)},220)}
function uxnFling(tr){if(uxnRM()||!tr||tr.length<3)return;const now=performance.now(),l=tr[tr.length-1];if(now-l[0]>70)return;const f=tr.find(q=>l[0]-q[0]<=90)||tr[0],dt=l[0]-f[0];if(dt<12)return;let vx=(l[1]-f[1])/dt,vy=(l[2]-f[2])/dt;const sp=Math.hypot(vx,vy);if(sp<.25)return;const m=Math.min(1,3.2/sp);vx*=m;vy*=m;
  const v=wbView(),g=UXN.gl={v,b:null,raf:0};let t0=now;const step=n=>{if(UXN.gl!==g)return;const d=Math.min(120,Math.max(0,n-t0));t0=n;v.x+=vx*d;v.y+=vy*d;const k=Math.exp(-d/260);vx*=k;vy*=k;wbApplyView();if(Math.hypot(vx,vy)<.03){UXN.gl=null;save();return}g.raf=requestAnimationFrame(step)};g.raf=requestAnimationFrame(step)}

/* a row that runs on past its edge fades there */
function uxnEdges(el){if(!el)return;const f=()=>{const m=el.scrollWidth-el.clientWidth,x=Math.abs(el.scrollLeft),rtl=getComputedStyle(el).direction==='rtl';el.classList.toggle('uxnfl',m>4&&(rtl?x<m-4:x>4));el.classList.toggle('uxnfr',m>4&&(rtl?x>4:x<m-4))};if(!el._uxne){el._uxne=1;el.addEventListener('scroll',f,{passive:true})}f()}
function uxnInto(row,el){if(!row||!el)return;const a=row.getBoundingClientRect(),b=el.getBoundingClientRect(),z=uiZoom()||1;if(b.left<a.left+30)row.scrollLeft-=(a.left+48-b.left)/z;else if(b.right>a.right-30)row.scrollLeft+=(b.right-a.right+48)/z}

/* 125–127: a press on the open board's tab opens its menu */
function uxnBoardName(){const b=board();uiAsk(t('board.name'),boardName(b),v=>{v=String(v||'').trim();if(!v)return;b.name=v;save();renderBoards()},{max:80})}
function uxnTabMenu(x){wbMenu(x,[['✎ '+t('uxn.ren'),uxnBoardName],['⧉ '+t('uxn.dupB'),()=>{const b=board();let j=JSON.stringify(b.els||[]);(b.els||[]).forEach(e=>{j=j.split('"'+e.id+'"').join('"'+uid()+'"')});const n=Object.assign(JSON.parse(JSON.stringify(b)),{id:uid(),name:t('uxn.copyOf',boardName(b)),els:JSON.parse(j)});S.boards.splice(S.boards.indexOf(b)+1,0,n);S.activeBoard=n.id;WB.sel.clear();save();renderBoards();toast(t('uxn.dupDone'))}],null,
  ['✕ '+t('board.del'),()=>{if(S.boards.length<2){toast(t('board.keepOne'));return}if(confirm(t('board.delQ',boardName(board())))){S.boards=S.boards.filter(b=>b!==board());S.activeBoard=S.boards[0].id;WB.sel.clear();save();renderBoards()}}]])}
{hookFn('renderBoards',()=>renderBoards,f=>{renderBoards=f},'post',function(){const id=board().id,row=$('#boardTabs .uxnbt'),top=$('#boardTabs .wbtop');if(!row||!top)return;
  $$('#boardTabs .btab[data-id]').forEach(b=>{const on=b.classList.contains('on');b.setAttribute('aria-pressed',on);if(on){b.setAttribute('aria-haspopup','menu');b.title=t('uxn.tabMenu')}else b.removeAttribute('title')});
  [['#bAdd','uxn.newB'],['#wbUndo','undo'],['#wbRedo','uxn.redo'],['#wbZo','uxn.zout'],['#wbZi','uxn.zin'],['#bZoom','uxn.z100'],['#wbMore','uxn.boardMenu']].forEach(([q,k])=>{const b=$(q);if(!b)return;const s=b.title;b.setAttribute('aria-label',t(k));b.title=t(k)+(/^Ctrl/.test(s)?'  '+s:'')});['#wbIns','#wbTpl','#wbMore'].forEach(q=>$(q)&&$(q).setAttribute('aria-haspopup','menu'));
  const w=$('#bworld'),ch=UXN.bid&&UXN.bid!==id;UXN.bid=id;if(ch)uxnMove(w,[{opacity:0},{opacity:1}],220);
  readSoon('uxntabs',()=>{const on=row.querySelector('.on');uxnInto(row,on);uxnEdges(row);uxnEdges(top);wbBarKeep()});if(typeof l15UR==='function')l15UR()})}
/* 110: nothing to take back: the buttons say so */
{hookFn('l15UR',()=>l15UR,f=>{l15UR=f},'post',function(){[['#wbUndo',WB.hist],['#wbRedo',WB.redo]].forEach(([q,H])=>{const b=$(q),h=H[board().id];if(b)b.disabled=!(h&&h.length)})})}

/* 114–117: the tool bar keeps its place, the focus and says which tool is chosen */
UXN.tb={};
{hookFn('wbToolbar',()=>wbToolbar,f=>{wbToolbar=f},'pre',function(){const a=document.activeElement;UXN.tb.f=null;if(a&&a!==document.body&&a.closest&&a.closest('#btbar,.wbdock')&&(a.type==='range'||a.matches(':focus-visible'))){const k=[...a.attributes].find(x=>/^data-/.test(x.name));if(k)UXN.tb.f=/^data-(t|a|r|pick|em)$/.test(k.name)?`[${k.name}="${k.value}"]`:`[${k.name}]`}})}
{hookFn('wbToolbar',()=>wbToolbar,f=>{wbToolbar=f},'post',function(){const w=$('#bwrap'),tb=$('#btbar');if(!w||!tb)return;const T=UXN.tb,A=tb.querySelector('.wbt:not(.wbs)'),B=w.querySelector('.wbs'),D=w.querySelector('.wbdock');
  [[A,'a','scrollLeft'],[D?null:B,'b','scrollLeft'],[D,'d','scrollTop']].forEach(([el,k,p])=>{if(!el)return;if(T[k])el[p]=T[k];el.addEventListener('scroll',()=>{T[k]=el[p]},{passive:true})});
  w.querySelectorAll('#btbar button,.wbdock button').forEach(b=>{if(b.title&&!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.title);if(b.dataset.t||b.closest('.wbseg')||['auto','rx','lock','dash','fw','fi'].some(k=>k in b.dataset))b.setAttribute('aria-pressed',b.classList.contains('on'))});
  w.querySelectorAll('.wbr').forEach(l=>{const i=l.querySelector('input'),o=l.querySelector('output');i.setAttribute('aria-label',l.title);const f=()=>i.setAttribute('aria-valuetext',o.textContent);f();i.addEventListener('input',f)});
  w.querySelectorAll('[data-pick]').forEach(b=>{const k=b.dataset.pick,e=wbSelFor(k)[0],c=e?wbGet(e,k):(wbSt(WB_TK[WB.tool]||'')||{})[k];b.setAttribute('aria-label',b.title+': '+uxnCol(c));b.setAttribute('aria-haspopup','dialog')});
  if(T.f){const b=w.querySelector('#btbar '+T.f+',.wbdock '+T.f);if(b)b.focus({preventScroll:true})}
  const tool=WB.tool!==T.tool;T.tool=WB.tool;if(!w.offsetParent&&!tool)return;readSoon('uxntb',()=>{if(tool&&A)uxnInto(A,A.querySelector('.tool.on'));uxnEdges(A);if(!D)uxnEdges(B);else{const f=()=>D.classList.toggle('uxnfd',D.scrollHeight-D.clientHeight-D.scrollTop>4);D.addEventListener('scroll',f,{passive:true});f()}UXN.barH=tb.offsetHeight});uxnSelUi();uxnEmpty()})}
/* 119: colours by name */
{hookFn('wbColorPop',()=>wbColorPop,f=>{wbColorPop=f},'post',function(btn,k){const p=$('#ppPop');if(!p||!p.classList.contains('wbcpop'))return;p.querySelectorAll('.cdot').forEach(b=>{if(b.dataset.padd)return;const i=b.querySelector('i'),c=b.title,n=/^(auto|accent|#)/.test(c)?uxnCol(c):c;b.title=n;b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',b.classList.contains('on'))});const ad=p.querySelector('[data-padd]');if(ad)ad.setAttribute('aria-label',ad.title)})}

/* 149, 124: the handle and the size label stand on the board itself: one size at every zoom, never cut by the element or the edge */
{const w=$('#bwrap');if(w){const h=document.createElement('i');h.id='uxnBh';h.className='bh uxnbh';h.hidden=true;w.append(h);const e=document.createElement('div');e.id='uxnWbE';e.className='uxnwbe';e.hidden=true;w.append(e);
  /* 166: writing near the edge made the browser scroll the board's own box (tools and all): the view moves instead */
  w.addEventListener('scroll',()=>{const x=w.scrollLeft,y=w.scrollTop;if(!x&&!y)return;w.scrollLeft=w.scrollTop=0;const v=wbView();v.x-=x;v.y-=y;wbApplyView()});
  if(window.ResizeObserver)new ResizeObserver(l=>{const r=l[0].contentRect;UXN.bw=r.width;UXN.bh=r.height;uxnSelUi()}).observe(w)}}
function uxnDimAt(d,x,top,bot){const W=UXN.bw||1e4,H=UXN.bh||1e4,n=d.textContent.length*6.7+16;let y=bot+10;if(y+22>H-(UXN.barH||0)-14)y=top-30;d.style.left=Math.max(6,Math.min(W-n-6,x))+'px';d.style.top=Math.max(6,Math.min(H-28,y))+'px'}
function uxnSelUi(){if(UXN.su)return;UXN.su=requestAnimationFrame(()=>{UXN.su=0;try{wbyDim()}catch(e){}uxnHandle()})}
function uxnHandle(){const h=$('#uxnBh'),w=$('#bwrap');if(!h||!w)return;const id=WB.sel.size===1?[...WB.sel][0]:null,e=id&&wbFind(id),n=id&&WB.nodes[id],on=!!(e&&n&&!e.lock&&e.type!=='arrow'&&WB.tool==='select'&&!WB.present&&WB.edit!==id&&!n.classList.contains('wbcoff'));
  w.classList.toggle('uxnone',on);h.hidden=!on;if(!on)return;const b=wbBox(e),v=wbView(),o=Math.min(b.w,b.h)*v.z<64?14:3;h.dataset.id=id;h.style.transform=`translate(${(b.x+b.w)*v.z+v.x+o}px,${(b.y+b.h)*v.z+v.y+o}px)`}
{hookFn('wbSetSel',()=>wbSetSel,f=>{wbSetSel=f},'post',uxnHandle)}
{hookFn('wbApplyView',()=>wbApplyView,f=>{wbApplyView=f},'post',function(){if(WB.sel.size)uxnHandle()})}
{hookFn('wbPlace',()=>wbPlace,f=>{wbPlace=f},'post',function(n,e){if(e&&WB.sel.has(e.id))uxnSelUi()})}

/* 132: an empty board says how to begin */
function uxnEmpty(){const e=$('#uxnWbE');if(!e)return;const on=!WB.present&&!wbEls().length;if(on)e.innerHTML=`<b>${esc(t('uxn.wbE1'))}</b><span>${esc(t(matchMedia('(hover:none)').matches?'uxn.wbE2t':'uxn.wbE2'))}</span>`;e.hidden=!on}
{hookFn('wbAdd',()=>wbAdd,f=>{wbAdd=f},'post',uxnEmpty)}
{hookFn('wbPresEnd',()=>wbPresEnd,f=>{wbPresEnd=f},'post',function(){uxnEmpty();uxnSelUi()})}

/* 131: what was removed can come back, even after other changes */
{hookFn('wbCopy',()=>wbCopy,f=>{wbCopy=f},'pre',function(cut){UXN.cut=!!cut})}
{hookFn('wbDelete',()=>wbDelete,f=>{wbDelete=f},'pre',function(){UXN.del=[...WB.sel].map(wbFind).filter(e=>e&&!e.lock)})}
{hookFn('wbDelete',()=>wbDelete,f=>{wbDelete=f},'post',function(){const D=UXN.del,cut=UXN.cut;UXN.del=null;UXN.cut=false;if(!D||!D.length||cut)return;const bid=board().id,h=WB.hist[bid],last=h&&h[h.length-1];
  uxnOffer(D.length>1?t('uxn.elDelN',D.length):t('uxn.elDel'),t('undo'),()=>{const b=S.boards.find(x=>x.id===bid);if(!b)return;const H=WB.hist[bid];
    if(board()===b&&H&&H[H.length-1]===last)wbUndo();else{const have=new Set(b.els.map(e=>e.id));if(board()===b)wbSnap();b.els.push(...D.filter(e=>!have.has(e.id)));save();if(board()===b)wbRender()}if(board()===b)wbSetSel(D.map(e=>e.id).filter(wbFind))})})}

/* 137: pictures on their way */
function uxnBusy(n){const w=$('#bwrap');if(!n||!w)return()=>{};w.setAttribute('aria-busy','true');const tm=setTimeout(()=>{toast(t('uxn.imgAdd'));w.classList.add('uxnbusy')},250);return()=>{clearTimeout(tm);w.removeAttribute('aria-busy');w.classList.remove('uxnbusy')}}

/* 153, 154: the element's menu at the pointer */
/* the finger that opened the menu must not choose from it as it lifts */
addEventListener('pointerup',()=>{if(UXN.lp&&!UXN.lpu)UXN.lpu=performance.now()},true);
addEventListener('click',e=>{if(!UXN.lp)return;const u=UXN.lpu||0;UXN.lp=UXN.lpu=0;if(u&&performance.now()-u<350){e.preventDefault();e.stopPropagation()}},true);
function uxnElMenu(x,y){window._ppGuard=Date.now()+700;wbSelMenu({id:'',dataset:{a:'more'},classList:{contains:()=>false},closest:()=>null,getBoundingClientRect:()=>({left:x,right:x,top:y,bottom:y,width:0,height:0,x,y})})}

/* 152: the element being written in stays above the phone's keyboard; the board comes back afterwards */
function uxnEditSee(){const E=UXN.ed;if(!E||!MOB.matches||WB.edit!==E.id)return;const n=WB.nodes[E.id],w=$('#bwrap'),bar=$('#btbar');if(!n||!w)return;uxnGlideStop(true);wbBarKeep();const z=uiZoom()||1,vb=window.visualViewport?visualViewport.offsetTop+visualViewport.height:innerHeight,r=n.getBoundingClientRect(),wr=w.getBoundingClientRect(),lim=Math.min(vb,wr.bottom,bar.getBoundingClientRect().top)-12;
  const d=Math.min(r.bottom-lim,r.top-wr.top-12);if(d<=2)return;const v=wbView();if(!E.y0)E.y0=[v.y];uxnGlide(()=>{v.y-=d/z;wbApplyView()},200);E.y1=v.y;if(UXN.gl)E.y1=UXN.gl.b.y}
function uxnEditIn(id){UXN.ed={id};uxnHandle();if(MOB.matches)[60,420].forEach(ms=>setTimeout(uxnEditSee,ms))}
function uxnEditOut(){const E=UXN.ed;UXN.ed=null;uxnSelUi();if(!E||!E.y0)return;uxnGlideStop(true);setTimeout(()=>{const v=wbView();if(UXN.ed||WB.op||Math.abs(v.y-E.y1)>1)return;uxnGlide(()=>{v.y=E.y0[0];wbApplyView();save()},220)},120)}
addEventListener('resize',()=>{if(UXN.ed)uxnEditSee()});if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(UXN.ed)uxnEditSee()});

/* 136: names for the presentation's buttons: in Arabic the left one goes on */
{hookFn('wbPresent',()=>wbPresent,f=>{wbPresent=f},'post',function(){const r=document.documentElement.dir==='rtl';$$('.bpres [data-p]').forEach(b=>{const n=t(b.dataset.p==='x'?'uxn.presX':(b.dataset.p==='1')!==r?'uxn.presN':'uxn.presP');b.setAttribute('aria-label',n);b.title=n});uxnHandle();uxnEmpty()})}
