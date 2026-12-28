/* ============ v3.235 UX pass, the settings section (list: dev/lists/2026-12-21-ux-set.md; numbers below are the list's) ============ */
/* Nothing here changes what a saved setting means. uxsPass() runs after every renderSettings and after late rows are added; it reads no sizes. */
const UXS={top:0,last:null,focus:null,okT:0,n:0,rep:null,kb:false};
/* the smallest and largest value a number field takes (fields that had none); a saved value outside them stays until it is changed */
const UXS_LIM={goalIn:[.5,24],pomoW:[5,180],pomoB:[1,60],pomoL:[1,120],pomoE:[2,12],idleM:[15,480],learnGoalIn:[0,168],weekGoalIn:[0,168],fajrA:[5,30],ishaA:[5,120]};
/* these may be left empty: empty = off */
const UXS_OPT=['learnGoalIn','weekGoalIn','maxH'];
/* names for fields that share one row */
const UXS_NM={ml_b:'uxs.nB',ml_l:'uxs.nL',ml_d:'uxs.nD',wrWd:'uxs.nDay',wrAt:'uxs.nTime',frDay:'uxs.nDay',frName:'uxs.nName',jum2T:'uxs.nTime',jum2R:'uxs.nBefore',latIn:'uxs.nLat',lngIn:'uxs.nLng',fajrA:'pr.fajr',ishaA:'pr.isha',idleF:'uxs.nFrom',idleTo:'uxs.nTo',idleM:'uxs.nMin',pomoW:'pomo.work',pomoB:'pomo.brk',pomoL:'pomo.long',pomoE:'pomo.every',trvUntil:'uxs.nTo'};
/* rows whose only button opens a window: the whole row opens it */
const UXS_OPEN='#lkBtn,#thOpenB,#areasBtn,#navCfgBtn,#trashBtn,#undoHBtn,#unusedBtn,#verBtn,#shareBtn,#locChange,#tk13PerB,#rcwB,#ksBtn,#gestBtn,#mqmB,#tsbEdit,#tourAgain,#pjManage,#pinBtnS,#c30Btn,#homeLayBtn,#jrnB,#k14HrB,#autoHB,#obsRowB,#impOpenB,#bugBtn,#icsImpBtn';
const UXS_CTL='button,input,select,textarea,a,summary,.seg,.nstepw,.swatches,[contenteditable]';
function uxsF(el){return el&&el.closest?el.closest('#v-set .field'):null}
function uxsLab(f){return f.querySelector(':scope>div>label,:scope>label')||f.querySelector('label')}
function uxsTxt(l){return l?[...l.childNodes].filter(n=>!(n.classList&&n.classList.contains('uxs-ok'))).map(n=>n.textContent).join('').trim():''}
function uxsSay(m){let l=$('#uxsLive');if(!l){l=document.createElement('div');l.id='uxsLive';l.className='uxs-sr';l.setAttribute('role','status');document.body.append(l)}l.textContent='';setTimeout(()=>{l.textContent=m},30)}

/* 22. every change says «saved» beside the name of the setting it changed; 16, 17: or why the value was not taken as typed */
function uxsOk(f,msg){if(!f||!f.isConnected)return;const l=uxsLab(f);if(!l)return;const v=$('#v-set');v.querySelectorAll('.uxs-ok').forEach(x=>x.remove());
  const s=document.createElement('span');s.className='uxs-ok'+(msg?' warn':'');s.setAttribute('aria-hidden','true');s.innerHTML=(msg?'':ICON_CHECK)+`<i>${esc(msg||t('uxs.saved'))}</i>`;l.append(s);
  uxsSay((msg||t('uxs.saved'))+' — '+uxsTxt(l));clearTimeout(UXS.okT);UXS.okT=setTimeout(()=>{s.classList.add('bye');setTimeout(()=>s.remove(),260)},msg?3200:1300)}

/* the switch of a row, and what a press on the row's words does */
function uxsSw(f){return[...f.querySelectorAll('.sw-toggle')].find(b=>b.closest('.field')===f)||null}
function uxsAct(f){const s=uxsSw(f);if(s)return s;const C=[...f.querySelectorAll('button:not(.nsb),input,select')].filter(e=>e.closest('.field')===f);if(C.length!==1)return null;
  const c=C[0];if(c.matches('button'))return c.matches(UXS_OPEN)?c:null;return c.matches('select,input:not([type=range]):not([type=color]):not([type=file]):not([type=checkbox])')?c:null}

/* 8. what belongs to a switch that is off is dimmed and cannot be changed */
function uxsDep(f){const s=uxsSw(f);if(!s)return;const off=!s.classList.contains('on');f.querySelectorAll('input,select').forEach(i=>{if(i.closest('.field')===f)uxsDis(i,off)})}
function uxsDis(i,off){if(i.disabled!==off){i.disabled=off;i.classList.toggle('uxs-off',off)}uxsEdge(i)}
function uxsDepAll(v){v.querySelectorAll('.field').forEach(uxsDep);
  const rows=(on,L)=>L.forEach(q=>{const e=v.querySelector(q),f=e&&e.closest('.field');if(!f)return;f.classList.toggle('uxs-dim',!on);f.querySelectorAll('input,select,.seg button').forEach(i=>{i.disabled=!on;if(i.matches('input'))uxsEdge(i)})});
  const a=$('#adhanT'),r=$('#adhRemT');if(a)rows(a.classList.contains('on'),['#adhanModeSeg','#adhanVolIn','#adhVP','#adhFdS','.adpbox']);if(r)rows(r.classList.contains('on'),['#adhRemM','#adhRemE'])}

/* 13–15. steppers: named, held down they keep going, and a button that can go no further is greyed */
function uxsEdge(i){if(!i.classList||!i.classList.contains('nstepi'))return;const a=i.previousElementSibling,b=i.nextElementSibling,v=+i.value||0,foc=document.activeElement;
  if(a&&a.classList.contains('nsb'))a.disabled=i.disabled||(i.min!==''&&v<=+i.min);if(b&&b.classList.contains('nsb'))b.disabled=i.disabled||(i.max!==''&&v>=+i.max);const o=foc===a?b:foc===b?a:null;if(o&&foc.disabled&&!o.disabled)o.focus({preventScroll:true})}
function uxsStepNames(v){v.querySelectorAll('.nsb:not([data-uxs])').forEach(b=>{b.dataset.uxs=1;const i=b.parentElement.querySelector('input');if(!i)return;const up=b.previousElementSibling===i;b.setAttribute('aria-label',t(up?'uxs.more':'uxs.less',i.closest('#v-set')?uxsName(i):i.getAttribute('aria-label')||uxsTxt(i.closest('label')).replace(/[−+]/g,'').trim()||i.placeholder||''));uxsEdge(i)})}
function uxsStepBy(i,d){const st=+i.step||1,mn=i.min!==''?+i.min:-Infinity,mx=i.max!==''?+i.max:Infinity,v=Math.min(mx,Math.max(mn,Math.round(((+i.value||0)+d*st)*1000)/1000));if(v===+i.value&&i.value!=='')return false;i.value=v;uxsEdge(i);return true}
document.addEventListener('pointerdown',e=>{UXS.kb=false;const b=e.target.closest&&e.target.closest('#v-set .nsb,.uxsw .nsb,#tsBox .nsb');if(!b||e.button)return;const i=b.parentElement.querySelector('input'),d=b.previousElementSibling===i?1:-1;let n=0;
  const R=UXS.rep={b,i,did:false,tm:setTimeout(function go(){if(!uxsStepBy(i,d)){uxsRepEnd();return}R.did=true;try{if(n%5===0)vib(4)}catch(x){}n++;R.tm=setTimeout(go,n>12?45:100)},420)}},true);
function uxsRepEnd(){const R=UXS.rep;if(!R)return;clearTimeout(R.tm);UXS.rep=null;if(!R.did)return;UXS.eat=R.b;setTimeout(()=>{UXS.eat=null},350);R.i.dispatchEvent(new Event('input',{bubbles:true}));R.i.dispatchEvent(new Event('change',{bubbles:true}))}
['pointerup','pointercancel'].forEach(n=>addEventListener(n,uxsRepEnd,true));addEventListener('blur',e=>{if(e.target===window)uxsRepEnd()});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#v-set .nsb,.uxsw .nsb,#tsBox .nsb'))e.preventDefault()},true);

/* 11, 6. every control says what it is */
function uxsName(i){const k=UXS_NM[i.id],f=i.closest('.field'),l=f&&uxsLab(f),own=i.dataset.wd!=null||i.closest('.offs')?String((i.closest('label,.offs>div')||{textContent:''}).textContent).replace(/[−+\d:]/g,'').trim():'';return[uxsTxt(l),k?t(k):own].filter(Boolean).join(' — ')||i.placeholder||''}
function uxsNames(v){v.querySelectorAll('.sw-toggle').forEach(b=>{b.setAttribute('role','switch');b.setAttribute('aria-checked',b.classList.contains('on'));if(!b.hasAttribute('aria-label')){const f=b.closest('.field'),l=f&&uxsLab(f);if(l)b.setAttribute('aria-label',uxsTxt(l))}});
  v.querySelectorAll('input:not([type=file]),select').forEach(i=>{if(i.id==='setQ'||i.dataset.uxsn===LANG||i.closest('.catedit'))return;i.dataset.uxsn=LANG;const n=uxsName(i);if(n)i.setAttribute('aria-label',n);const L=UXS_LIM[i.id]||(i.closest('.offs')?[-60,60]:i.dataset.wd!=null?[.5,24]:null);if(L&&i.type==='number'){if(i.min==='')i.min=L[0];if(i.max==='')i.max=L[1]}
    if(i.matches('input')&&!/range|color|checkbox/.test(i.type))i.enterKeyHint='done'})}

/* 24, 25. choices in a row: one Tab stop, arrows move and choose, the chosen one is announced */
function uxsSegs(v){v.querySelectorAll('.seg').forEach(g=>{const f=g.closest('.field'),l=f&&uxsLab(f);g.setAttribute('role','radiogroup');if(l)g.setAttribute('aria-label',uxsTxt(l));const B=[...g.querySelectorAll('button')],on=B.find(b=>b.classList.contains('on'))||B[0];
  B.forEach(b=>{b.setAttribute('role','radio');b.setAttribute('aria-checked',b.classList.contains('on'));b.tabIndex=b===on?0:-1})})}
document.addEventListener('keydown',e=>{UXS.kb=true;const b=e.target;if(!b.matches||!b.matches('#v-set .seg button,#infoBox .lkseg button'))return;const B=[...b.parentElement.querySelectorAll('button')],i=B.indexOf(b),rtl=document.documentElement.dir==='rtl';
  const d={ArrowRight:rtl?-1:1,ArrowLeft:rtl?1:-1,ArrowDown:1,ArrowUp:-1}[e.key],n=e.key==='Home'?0:e.key==='End'?B.length-1:d?(i+d+B.length)%B.length:-1;if(n<0)return;e.preventDefault();e.stopPropagation();B[n].focus();B[n].click()},true);

/* 23. a redraw keeps the focus where it was (the buttons are made again) */
function uxsKey(e){if(!e||!e.closest||!e.closest('#v-set'))return null;if(e.id)return'#'+CSS.escape(e.id);const g=e.closest('.seg[id],#swatches');if(g&&e.dataset.k)return`#${g.id} [data-k="${CSS.escape(e.dataset.k)}"]`;if(e.dataset.reset)return`[data-reset="${e.dataset.reset}"]`;
  const c=e.closest('.catgrp');if(c){const kd=e.closest('.kid'),L=[...c.querySelectorAll('input,select,button')];return kd?`.kid[data-id="${CSS.escape(kd.dataset.id)}"] ${e.tagName}`:{c:c.dataset.id,n:L.indexOf(e)}}if(e.closest('#offs')&&e.dataset.k)return`#offs [data-k="${e.dataset.k}"]`;const sg=e.closest('.seg'),fl=sg&&sg.closest('.field[id]');if(fl)return{f:fl.id,n:[...fl.querySelectorAll('.seg button')].indexOf(e)};return null}
{hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'pre',function(){const a=document.activeElement;UXS.focus=a&&a!==document.body?uxsKey(a):null})}
function uxsRefocus(){const k=UXS.focus;UXS.focus=null;if(!k||document.activeElement&&document.activeElement!==document.body)return;let e=null;if(typeof k==='string')e=$('#v-set '+k)||$(k);else if(k.f){const x=document.getElementById(k.f);e=x&&x.querySelectorAll('.seg button')[k.n]}else{const c=$(`#v-set .catgrp[data-id="${CSS.escape(k.c)}"]`);e=c&&c.querySelectorAll('input,select,button')[k.n]}
  if(e)try{e.focus({preventScroll:true})}catch(x){}}

/* the choice rows that draw themselves again (no id on them): the same choice of the same row takes the focus back; a new rule is ready to be written */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#v-set .seg button,#fgAdd');if(!b)return;const f=b.closest('.field'),l=f&&uxsLab(f),n=l&&uxsTxt(l),i=b.id?-1:[...b.parentElement.children].indexOf(b);
  setTimeout(()=>{const a=document.activeElement;if(b.isConnected||a&&a!==document.body)return;let x=null;if(b.id){const L=$$('#v-set .fgr input[type=text],#v-set .fgr input:not([type])');x=L[L.length-1]||$('#fgAdd')}
    else{const r=n&&$$('#v-set .field').find(q=>{const k=uxsLab(q);return k&&q.querySelector('.seg')&&uxsTxt(k)===n});x=r&&r.querySelector('.seg').children[i]}if(x)x.focus({preventScroll:true})},0)},true);

/* 2, 21, 26, 30: small rows */
function uxsRows(v){const P=S.settings.prayer,o=$('#offs');if(o){let pt=null;try{pt=prayerTimes(new Date())}catch(e){}o.querySelectorAll(':scope>div').forEach(d=>{const i=d.querySelector('input'),s=d.querySelector('.uxs-at')||(()=>{const x=document.createElement('b');x.className='uxs-at';d.prepend(x);return x})();if(pt&&i)s.textContent=fmtP(pt[i.dataset.k])})}
  const x=$('#adhVPx');if(x)x.disabled=!Object.keys(P.adhVolP||{}).length;
  v.querySelectorAll('[data-reset]').forEach(b=>{b.disabled=!S.settings[b.dataset.reset]});
  const a=$('#hAdj'),m=$('#hMinus'),p=$('#hPlus');if(a&&m&&p){const n=+S.settings.hijriAdj||0,f=a.closest('.field');m.setAttribute('aria-label',t('uxs.hLess'));p.setAttribute('aria-label',t('uxs.hMore'));m.disabled=n<=-5;p.disabled=n>=5;let s=f.querySelector('.uxs-hd');if(!s){s=document.createElement('small');s.className='uxs-hd';f.querySelector(':scope>div').append(s)}try{s.textContent=t('uxs.hNow',hStr(keyToDate(todayKey())))}catch(e){}}
  v.querySelectorAll('.swatches .swt').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('on')))}

function uxsPass(){const v=$('#v-set');if(!v)return;uxsNames(v);uxsStepNames(v);uxsSegs(v);uxsDepAll(v);uxsRows(v);v.querySelectorAll('.card:not(.sgsec) .field').forEach(f=>f.classList.toggle('uxs-r',!!uxsAct(f)));uxsRefocus()}
{hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'post',function(){
  if(BOOTM.on&&curView()!=='set'){if(!UXS.late){UXS.late=1;setTimeout(()=>{const go=()=>{if(UXS.late){UXS.late=0;try{uxsPass()}catch(e){console.error(e)}}};window.requestIdleCallback?requestIdleCallback(go,{timeout:2000}):go()},1500)}return}   /* not during the start: nobody sees the settings yet */
  UXS.late=0;try{uxsPass()}catch(e){console.error(e)}})}
domIdle(()=>{if(curView()==='set'){try{const v=$('#v-set');uxsStepNames(v);if(v.querySelector('.sw-toggle:not([role]),.card:not(.sgsec) .field select:not([data-uxsn])'))uxsPass()}catch(e){console.error(e)}}});

/* 3, 4, 5, 27. a press on the words of a row does what its control does; a press beside a small switch still reaches it */
document.addEventListener('click',e=>{const el=e.target;if(!el.closest||e.defaultPrevented)return;const f=el.closest('#v-set .card:not(.sgsec) .field,#infoBox .arrow');if(!f)return;
  if(el.closest(UXS_CTL)||(el.closest('label')&&el.closest('label').querySelector('input,select')))return;if(String(getSelection()||''))return;
  const near=b=>{const r=b.getBoundingClientRect();return e.clientX>r.left-64&&e.clientX<r.right+64&&e.clientY>r.top-14&&e.clientY<r.bottom+14};
  if(f.classList.contains('arrow')){const b=f.querySelector('.sw-toggle');if(b)b.click();return}
  const a=uxsAct(f);if(!a||a.disabled)return;const words=f.firstElementChild&&f.firstElementChild.contains(el);
  if(a.matches('.sw-toggle')){if(words||near(a)||el===f)a.click();return}
  if(!words)return;if(a.matches('button'))a.click();else{a.focus();try{if(a.matches('select,[type=time],[type=date]')&&a.showPicker)a.showPicker()}catch(x){}}});
/* the state of a switch, what depends on it, and «saved» */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#v-set .sw-toggle,#v-set .seg button,#v-set .swt,#v-set #hMinus,#v-set #hPlus,#v-set [data-reset]');if(!b||!e.isTrusted&&!b.matches('.sw-toggle,.seg button'))return;const f=uxsF(b);
  if(b.matches('.sw-toggle')){b.setAttribute('aria-checked',b.classList.contains('on'));uxsDepAll($('#v-set'))}uxsOk(f)});
/* a held stepper button does not add one more step when it is let go */
document.addEventListener('click',e=>{const b=UXS.eat&&e.target.closest&&e.target.closest('.nsb');if(b&&b===UXS.eat){UXS.eat=null;e.preventDefault();e.stopImmediatePropagation()}},true);
/* 16, 17. a number out of range goes to the nearest allowed one and says so; an emptied field gets its saved value back */
document.addEventListener('focusin',e=>{const i=e.target;if(i.matches&&i.matches('#v-set input')){i.dataset.uxv=i.value;UXS.fresh=i}});
document.addEventListener('change',e=>{const i=e.target;if(!i.matches||!i.matches('#v-set .field input'))return;const f=uxsF(i),geo=i.id==='latIn'?90:i.id==='lngIn'?180:0;
  if(i.type==='number'||geo){const raw=i.value.trim(),v=raw===''?NaN:+raw;if(raw===''&&(UXS_OPT.includes(i.id)))return;
    if(isNaN(v)||(geo&&Math.abs(v)>geo)){e.stopImmediatePropagation();i.value=i.dataset.uxv??i.defaultValue;uxsEdge(i);UXS.said=Date.now();uxsOk(f,geo&&!isNaN(v)?t('uxs.range',-geo,geo):t('uxs.kept'));return}
    if(!geo){const mn=i.min!==''?+i.min:-Infinity,mx=i.max!==''?+i.max:Infinity;if(v<mn||v>mx){i.value=v<mn?mn:mx;UXS.said=Date.now();setTimeout(()=>uxsOk(f,v<mn?t('uxs.min',mn):t('uxs.max',mx)),0)}}
    i.dataset.uxv=i.value;uxsEdge(i)}},true);
document.addEventListener('change',e=>{const i=e.target;if(!i.matches||!i.matches('#v-set .field input,#v-set .field select')||i.type==='file'||i.type==='password')return;if(Date.now()-(UXS.said||0)<60)return;const f=uxsF(i);
  if(i.closest('#offs')||i.matches('[data-avp]'))uxsRows($('#v-set'));uxsOk(f&&f.isConnected?f:null)});
document.addEventListener('input',e=>{const i=e.target;if(!i.matches||!i.matches('#v-set input'))return;if(i.type==='number')uxsEdge(i);if(i.type==='color'){const b=i.parentElement.querySelector('[data-reset]');if(b)b.disabled=false}});
/* 18, 19. a first press on a number selects it, so typing replaces it; Enter finishes and closes the keyboard */
document.addEventListener('click',e=>{const i=e.target;if(i===UXS.fresh&&i.type==='number'){UXS.fresh=null;try{i.select()}catch(x){}}});
document.addEventListener('keydown',e=>{const i=e.target;if(e.key!=='Enter'||e.isComposing||!i.matches||!i.matches('#v-set .card .field input:not([type=checkbox]):not([type=password]):not([type=range]):not([type=color]),#v-set .kid input,#v-set .catgrp input.in'))return;if(i.closest('.syncbox,.icsadd'))return;i.blur()});

/* ---- moving between the list and a group ---- */
/* 32, 33. back returns to the same place in the list and marks the row you came from; the keyboard's focus follows */
function uxsBusy(){return!!document.querySelector('.modal.on,#ppPop,.sheet.on,#tfsSheet.on,#lbox.on,#fpk,#bkReader.on')}
function uxsBack(){if(!SG.cur)return;const m=$('main'),was=SG.cur,kb=UXS.kb;SG.cur=null;sgApply();m.scrollTop=was===UXS.last?UXS.top:0;const r=$(`#sgList [data-g="${was}"]`);if(!r)return;r.classList.add('uxs-was');setTimeout(()=>r.classList.remove('uxs-was'),900);if(kb)r.focus({preventScroll:true})}
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('#sgList .sgrow,#sgList [data-g]');if(!r)return;UXS.top=$('main').scrollTop;UXS.last=r.dataset.g;if(UXS.kb)setTimeout(()=>{const b=$('#sgBack');if(b&&SG.cur)b.focus({preventScroll:true})},0)},true);
/* 34, 35. Esc, the phone's back button and a second press on the settings button leave the group (or the search) before the page */
function uxsUp(){const q=$('#setQ');if(q&&q.value.trim()){uxsClear();return true}if(SG.cur){uxsBack();return true}return false}
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.isComposing||curView()!=='set'||uxsBusy())return;if(e.target.matches&&e.target.matches('#v-set input:not(#setQ),#v-set select')){e.target.blur();return}if(uxsUp()){e.preventDefault();e.stopPropagation()}},true);
{const _tb=window.thabatBack;window.thabatBack=function(){try{if(curView()==='set'&&!uxsBusy()&&!document.querySelector('.pop.on')&&uxsUp())return true}catch(e){}return _tb?_tb():false}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('nav.side .navset')&&curView()==='set'&&!uxsBusy()){UXS.kb=false;uxsUp()}},true);
/* 36. a press on the group's title goes to its top */
/* 37. one title: the card's own is hidden when the bar already says it */
{hookFn('sgApply',()=>sgApply,f=>{sgApply=f},'post',function(){try{const bar=$('#sgBar'),b=$('#sgBack');if(!bar||!b)return;const tt=bar.querySelector('b');b.onclick=uxsBack;b.setAttribute('aria-label',t('uxs.back'));if(tt&&!tt.onclick)tt.onclick=()=>$('main').scrollTo({top:0,behavior:apmRM()?'instant':'smooth'});
  const G=SG.cur&&sgAll().flat().find(g=>g.k===SG.cur),C=G&&!bar.hidden?sgCards(G):[];setCards().forEach(c=>{const h=c.querySelector(':scope>h3');if(h)h.classList.toggle('uxs-noh',C.length===1&&C[0]===c&&!h.querySelector('button,input,select'))})}catch(e){console.error(e)}})}
/* 38. the list is walked with the arrows */
document.addEventListener('keydown',e=>{const r=e.target;if((e.key!=='ArrowDown'&&e.key!=='ArrowUp')||!r.matches||!r.matches('#sgList .sgrow'))return;const L=[...$$('#sgList .sgrow')],n=L[L.indexOf(r)+(e.key==='ArrowDown'?1:-1)];e.preventDefault();if(n)n.focus();else if(e.key==='ArrowUp'&&$('#setQ'))$('#setQ').focus()});

/* 39, 40. «advanced options»: the button stays under the finger when the rows above it fold, says open/closed, and the new rows slide in */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#v-set .sgabtn');if(!b)return;const c=b.closest('.card'),was=c.classList.contains('sga-on'),y=b.getBoundingClientRect().top;
  setTimeout(()=>{b.setAttribute('aria-expanded',!was);if(was){const m=$('main');m.scrollTop+=(b.getBoundingClientRect().top-y)/(uiZoom()||1)}else if(!apmRM())[...c.querySelectorAll('.sga-x')].slice(0,9).forEach((f,i)=>apmAnim(f,[{transform:'translateY(-10px)'},{transform:'none'}],{duration:320,delay:i*22,fill:'backwards'}))},0)},true);

/* ---- search ---- */
function uxsWords(q){const W=q.split(/\s+/).filter(w=>w.length>1);return W.length?W:[q]}
/* 43. the name of the setting in the app's other languages is searched too */
function uxsOther(f){if(f._uxsO!=null&&f._uxsL===LANG)return f._uxsO;f._uxsL=LANG;return f._uxsO=[...f.querySelectorAll('[data-i18n]')].map(e=>['ar','en'].map(l=>(I18N[l]||{})[e.dataset.i18n]||'').join(' ')).join(' ')}
function uxsClear(){const q=$('#setQ');if(!q)return;q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));$('main').scrollTop=0}
/* 44. the words found are marked in the results (a highlight layer: the text itself is not touched) */
function uxsMark(v,W){if(!window.Highlight||!CSS.highlights)return;CSS.highlights.delete('uxs');if(!W.length)return;const R=[];
  v.querySelectorAll('.card:not([hidden]):not(.sgsec) .field:not(.sqhide):is(:has(label),.qsasum)').forEach(f=>f.querySelectorAll('label,small').forEach(el=>el.childNodes.forEach(n=>{if(n.nodeType!==3||R.length>400)return;let s='';const M=[];for(let i=0;i<n.data.length;i++){const c=AR_NORM(n.data[i]);for(const x of c){s+=x;M.push(i)}}
    W.forEach(w=>{for(let i=s.indexOf(w);i>=0;i=s.indexOf(w,i+w.length)){const r=new Range();r.setStart(n,M[i]);r.setEnd(n,M[i+w.length-1]+1);R.push(r)}})})));if(R.length)CSS.highlights.set('uxs',new Highlight(...R))}
/* 41, 42, 45. how many were found, what to do when nothing was, and a title that opens its group */
{hookFn('setSearch',()=>setSearch,f=>{setSearch=f},'post',function(){try{const v=$('#v-set'),q=$('#setQ'),raw=q?q.value.trim():'';if(!v||!q)return;let s=$('#uxsFound');if(!s){s=document.createElement('div');s.id='uxsFound';s.setAttribute('role','status');q.closest('.setq').after(s)}
  const C=setCards();if(!raw){v.querySelectorAll('.icsbox.sqhide,.lnghelp.sqhide').forEach(x=>x.classList.remove('sqhide'));s.innerHTML='';s.hidden=true;uxsMark(v,[]);C.forEach(c=>{const g=c.querySelector('.uxs-go');if(g)g.remove()});return}
  let n=0;C.forEach(c=>{const k=c.hidden?0:[...c.querySelectorAll('.field:not(.sqhide)')].filter(f=>!f.hidden&&f.style.display!=='none'&&f.querySelector('label')).length+c.querySelectorAll('.qsahit').length;n+=k;if(!k&&!c.hidden)c.hidden=true;
    const h=c.querySelector(':scope>h3');if(h&&k&&!h.querySelector('.uxs-go')){const g=sgAll().flat().find(x=>x.cards.includes(sgKey(c)));if(g)h.insertAdjacentHTML('beforeend',`<button type="button" class="uxs-go" data-uxg="${g.k}">${esc(t('uxs.openG'))}</button>`)}});
  C.forEach(c=>{let hid=false;[...c.children].forEach(x=>{if(x.matches('.field'))hid=x.classList.contains('sqhide');else if(x.matches('.icsbox,.lnghelp'))x.classList.toggle('sqhide',hid)})});
  s.hidden=false;s.className=n?'':'none';s.innerHTML=n?esc(t('uxs.found',n)):`<b>${esc(t('uxs.none',raw))}</b><span>${esc(t('uxs.noneS'))}</span><button type="button" class="btn sm" id="uxsClr">${esc(t('uxs.clear'))}</button>`;
  const x=$('#uxsClr');if(x)x.onclick=()=>{uxsClear();q.focus()};uxsMark(v,uxsWords(raw).map(AR_NORM))}catch(e){console.error(e)}})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#v-set .uxs-go');if(!b)return;UXS.last=b.dataset.uxg;UXS.top=0;SG.cur=b.dataset.uxg;uxsClear();sgApply()});
/* 46. a search is not kept after leaving the page: settings opened on old results */
{const _sv=showView;showView=function(v,...a){if(v!=='set'&&curView()==='set'){const q=$('#setQ');if(q&&q.value)uxsClear()}return _sv(v,...a)}}
/* 47. Enter goes to the first result, ↓ walks into the list */
document.addEventListener('keydown',e=>{const i=e.target;if(i.id==='setQ'&&!e.isComposing&&(e.key==='Enter'||e.key==='ArrowDown')){const raw=i.value.trim();if(!raw){if(e.key==='ArrowDown'){const r=$('#sgList .sgrow');if(r){e.preventDefault();r.focus()}}return}
    const f=[...$$('#v-set .card:not([hidden]):not(.sgsec) .field:not(.sqhide)')].find(x=>x.getClientRects().length&&x.querySelector('label'));if(!f)return;e.preventDefault();if(MOB.matches)i.blur();f.scrollIntoView({block:'center',behavior:apmRM()?'instant':'smooth'});f.classList.remove('sflash');void f.offsetWidth;f.classList.add('sflash');setTimeout(()=>f.classList.remove('sflash'),1600);const c=uxsAct(f)||f.querySelector('.seg [tabindex="0"],button,input,select');if(c&&!MOB.matches)c.focus({preventScroll:true});return}
});

/* ---- the windows settings opens ---- */
const UXS_WIN='.qdgrid,.dulist,.hbgrid,.ssnl,.uxtr,.hlist,.arlist,.cwgset,.lkwrap,#thE,.verl,.pinl,.shrow,.eidr,#stuOn,#c30N,[data-wt],[data-k14t],#lnIp,#bugTx,#obsSubIn,#eclOn,#bedR';
/* 48. a window that draws itself again after a press keeps its place and the focus */
{hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'pre',function(){UXS.win=null;try{const b=$('#infoModal.on #infoBox'),k=b&&['.qdgrid','.dulist','.hbgrid','.ssnl','.uxtr','.hlist'].find(q=>b.querySelector(q));if(!k)return;const a=document.activeElement,r=a&&b.contains(a)&&a.closest('[data-id],[data-v]');
  const d=a&&b.contains(a)?Object.entries(a.dataset).filter(([x])=>/^[a-z]+$/.test(x)).map(([x,v])=>`[data-${x}="${CSS.escape(v)}"]`).join('')||(a.className&&'.'+a.className.split(' ')[0]):'';
  UXS.win={k,top:b.scrollTop,in:(b.querySelector(k)||{}).scrollTop||0,f:d?(r&&r!==a?`[data-id="${CSS.escape(r.dataset.id||'')}"] `:'')+d:''}}catch(e){}})}
{hookFn('openInfo',()=>openInfo,f=>{openInfo=f},'post',function(){try{const b=$('#infoBox');if(!b)return;b.classList.toggle('uxsw',!!b.querySelector(UXS_WIN));const w=UXS.win;UXS.win=null;if(w&&b.querySelector(w.k)){b.scrollTop=w.top;b.querySelector(w.k).scrollTop=w.in;if(w.f)setTimeout(()=>{const e=b.querySelector(w.f);if(e&&!e.disabled&&(!document.activeElement||document.activeElement===document.body))e.focus({preventScroll:true})},0)}if(b.classList.contains('uxsw'))setTimeout(()=>uxsWin(b),0)}catch(e){console.error(e)}})}
/* 49. on phones a press on the name beside a stepper pressed its «−» (the first button inside the label): it goes to the field */
function uxsLabels(root){root.querySelectorAll('label .nstepw>input').forEach(i=>{const l=i.closest('label');if(l.htmlFor)return;if(!i.id)i.id='uxsI'+(++UXS.n);l.htmlFor=i.id})}
function uxsWin(b){if(!b||!b.isConnected)return;uxsLabels(b);uxsStepNames(b);b.querySelectorAll('input:not([type=file]),select,textarea').forEach(i=>{if(i.getAttribute('aria-label')||(i.labels&&i.labels.length&&i.labels[0].textContent.trim()))return;const f=i.closest('.field,.lkrow,label,.row,div'),l=f&&(f.querySelector('label,b,span')||f);const n=i.placeholder&&i.placeholder!=='—'&&i.type!=='number'?i.placeholder:l?l.textContent.replace(/[−+]/g,'').trim().slice(0,60):'';if(n)i.setAttribute('aria-label',n)});
  b.querySelectorAll('.lkc').forEach(c=>{c.setAttribute('aria-label',c.title);c.setAttribute('aria-pressed',c.classList.contains('on'))});b.querySelectorAll('.lkseg').forEach(g=>{const l=g.closest('.lkrow');g.setAttribute('role','radiogroup');if(l)g.setAttribute('aria-label',l.firstElementChild.textContent);uxsRove(g)});b.querySelectorAll('.arrow .sw-toggle').forEach(s=>{s.setAttribute('role','switch');s.removeAttribute('aria-pressed');s.setAttribute('aria-checked',s.classList.contains('on'))})}
function uxsRove(g){const B=[...g.querySelectorAll('button')],on=B.find(x=>x.classList.contains('on'))||B[0];B.forEach(x=>{x.setAttribute('role','radio');x.setAttribute('aria-checked',x.classList.contains('on'));x.tabIndex=x===on?0:-1})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#infoBox .lkseg button,#infoBox .lkc,#infoBox .arrow .sw-toggle');if(!b)return;if(b.matches('.sw-toggle')){b.removeAttribute('aria-pressed');b.setAttribute('aria-checked',b.classList.contains('on'))}else if(b.matches('.lkc'))b.parentElement.querySelectorAll('.lkc').forEach(c=>c.setAttribute('aria-pressed',c.classList.contains('on')));else uxsRove(b.parentElement)});
domIdle(()=>{const b=$('#infoModal.on #infoBox.uxsw')||$('#tsModal.on #tsBox');if(b&&b.querySelector('.nsb:not([data-uxs])'))try{uxsWin(b)}catch(e){}});
function uxsNoHit(box,sel,q){if(!box)return;let e=box.querySelector('.uxs-nh');const none=!!q&&![...box.querySelectorAll(sel)].some(d=>!d.hidden);if(!none){if(e)e.remove();return}if(!e){e=document.createElement('div');e.className='empty uxs-nh';e.setAttribute('role','status');box.append(e)}e.textContent=t('uxs.nh',q)}
function uxsCopied(b,ok){if(!b||!ok)return;clearTimeout(b._uxc);if(!b._uxh)b._uxh=b.innerHTML;b.style.minWidth=b.offsetWidth+'px';b.innerHTML=ICON_CHECK+' '+esc(t('uxs.copied'));b.classList.add('uxs-cop');b._uxc=setTimeout(()=>{b.innerHTML=b._uxh;b._uxh=null;b.classList.remove('uxs-cop');b.style.minWidth=''},1600)}

/* ---- first run: welcome, place, tour ---- */
function uxsIn(box,q,d){if(apmRM()||!box)return;const w=getComputedStyle(box).direction==='rtl'?-1:1;box.querySelectorAll(q).forEach((e,i)=>apmAnim(e,[{transform:`translateX(${d*w*26}px)`,opacity:0},{transform:'none',opacity:1}],{duration:300,delay:i*28,fill:'backwards'}))}
function uxsWc(i){if(i<0||i>WC.length||i===WCI)return;const d=i>WCI?1:-1,b=$('#wcBox'),a=document.activeElement;if(!UXS.wh)UXS.wh=b.offsetHeight;WCI=i;renderWelcome();uxsIn(b,'.wcic,h2,p,.wcm',d);const f=$('#wcNext')||b.querySelector('.wcm');if(f&&(!a||!a.isConnected))f.focus({preventScroll:true})}
function uxsSwipe(m,go){let x=0,y=0,on=false;m.addEventListener('pointerdown',e=>{on=!e.target.closest('button,input,select');x=e.clientX;y=e.clientY});m.addEventListener('pointerup',e=>{const dx=e.clientX-x;if(on&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.clientY-y)*1.5)go((dx<0)!==(document.documentElement.dir==='rtl')?1:-1);on=false})}
uxsSwipe($('#wcModal'),d=>uxsWc(WCI+d));
document.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'||!$('#wcModal.on'))return;uxsWc(WCI+((e.key==='ArrowLeft')===(document.documentElement.dir==='rtl')?1:-1))});
/* the tour says where you are, keeps the focus on «next», and its dots can be hit */
function uxsTour(){const b=$('#tourBox');if(!b)return;b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');const d=b.querySelector('.tourdots');if(d)d.insertAdjacentHTML('afterend',`<small class="uxs-step">${esc(t('uxs.step',tourI+1,TOUR.length))}</small>`);b.querySelectorAll('.tourdots i').forEach((x,i)=>x.title=t(TOUR[i][1]+'.t'));const n=$('#tourNext');if(n)n.focus({preventScroll:true});const h=b.querySelector('h2');if(h)uxsSay(h.textContent)}
/* the place: what was typed, the caret and the focus stay when the window draws itself again; a new step slides in and takes the focus */
{hookFn('renderSetup',()=>renderSetup,f=>{renderSetup=f},'pre',function(){const b=$('#setupBox'),a=document.activeElement;UXS.su={step:UXS.suStep,v:b?[...b.querySelectorAll('input[id]')].map(i=>[i.id,i.value]):[],f:a&&b&&b.contains(a)?(a.id?'#'+a.id:a.dataset.su7c?`[data-su7c="${a.dataset.su7c}"]`:a.dataset.su7m?`[data-su7m="${a.dataset.su7m}"]`:a.dataset.su7k?`[data-su7k="${a.dataset.su7k}"]`:''):'',c:a&&a.id&&b&&b.contains(a)&&a.type!=='number'?a.selectionStart:null,cs:SU._cs}})}
{hookFn('renderSetup',()=>renderSetup,f=>{renderSetup=f},'post',function(){try{const b=$('#setupBox'),w=UXS.su||{};if(!b)return;const same=w.step===SU.step;UXS.suStep=SU.step;const h=b.querySelector('h2');b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');if(h){h.id='uxsSuH';h.tabIndex=-1;b.setAttribute('aria-labelledby','uxsSuH')}
  if(SU.step==='cats'&&!b.querySelector('.uxs-suB')){b.insertAdjacentHTML('afterbegin',`<button class="link subk uxs-suB">‹ ${esc(t('su.back'))}</button>`);b.querySelector('.uxs-suB').onclick=()=>{SU.step='color';renderSetup()}}
  if(!same){uxsIn(b,':scope>*',1);b.scrollTop=0;if(SU.step!=='manual'){if(SU.step==='done'){const p=b.querySelector('.btn.pri');if(p)p.focus({preventScroll:true})}else if(h)h.focus({preventScroll:true})}uxsSay((h||b).textContent.trim().slice(0,120));SU._cs=SU.cities;return}
  w.v.forEach(([id,v])=>{const i=document.getElementById(id);if(i&&b.contains(i)&&v&&i.value!==v)i.value=v});
  const f=w.f&&b.querySelector(w.f);if(f){f.focus({preventScroll:true});if(w.c!=null)try{f.setSelectionRange(w.c,w.c)}catch(e){}}
  if(SU.step==='manual'&&SU.cities!==SU._cs){SU._cs=SU.cities;const L=$('#suCities');if(L){const n=SU.cities.length;uxsSay(n?t('uxs.found',n):SU.cityErr||'');if(MOB.matches&&n&&document.activeElement)document.activeElement.blur();L.scrollIntoView({block:'nearest',behavior:apmRM()?'instant':'smooth'})}}}catch(e){console.error(e)}})}
function uxsCityBusy(){const g=$('#suCityGo'),L=$('#suCities');if(g)g.disabled=true;if(L)L.innerHTML='<div class="suspin sm"></div>';uxsSay(t('su.searching'))}
document.addEventListener('keydown',e=>{const i=e.target;if(!$('#setupModal.on'))return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){const L=[...$$('#setupBox .suitem')];if(!L.length||!(i.matches('.suitem')||i.id==='suCity'||i.id==='suMq'))return;e.preventDefault();const k=L.indexOf(i),n=k<0?(e.key==='ArrowDown'?0:-1):k+(e.key==='ArrowDown'?1:-1);if(L[n])L[n].focus();else if(n<0&&$('#suCity'))$('#suCity').focus()}});
/* Esc and the phone's back button go one step back in the place window, not out of it */
function uxsSuBack(){if(!$('#setupModal.on')||!SU)return false;if(['manual','mosques','geoerr','locating'].includes(SU.step)){suGo('start');return true}if(SU.step==='cats'){SU.step='color';renderSetup();return true}return false}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.isComposing&&uxsSuBack()){e.preventDefault();e.stopImmediatePropagation()}},true);
{const _tb=window.thabatBack;window.thabatBack=function(){try{if(!$('#ppPop')&&uxsSuBack())return true;if($('#wcModal.on')&&WCI>0){uxsWc(WCI-1);return true}}catch(e){}return _tb?_tb():false}}

/* ---- sync, calendars, copies ---- */
/* a mistake is said under its field, not in a passing message */
function uxsBad(i,msg){if(!i)return;const h=i.closest('.syrow,.icsadd')||i;let m=h.parentElement.querySelector('.uxs-err');if(!m){m=document.createElement('small');m.className='uxs-err';m.id='uxsErr'+(++UXS.n);m.setAttribute('role','alert');h.after(m)}m.textContent=msg;i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',m.id);i.focus();const off=()=>{m.remove();i.removeAttribute('aria-invalid');i.removeAttribute('aria-describedby')};i.addEventListener('input',off,{once:true})}
function uxsBusyB(b,p){if(!b)return Promise.resolve(p);const foc=document.activeElement===b;b.disabled=true;b.classList.add('uxs-busy');b.setAttribute('aria-busy','true');const t0=Date.now(),end=()=>setTimeout(()=>{b.disabled=false;b.classList.remove('uxs-busy');b.removeAttribute('aria-busy');if(foc&&b.isConnected&&(!document.activeElement||document.activeElement===document.body))b.focus({preventScroll:true})},Math.max(0,350-(Date.now()-t0)));return Promise.resolve(p).then(r=>{end();return r},e=>{end();throw e})}
{hookFn('renderSync',()=>renderSync,f=>{renderSync=f},'post',function(){try{const n=$('#syNow'),i=$('#syTok');if(n&&SY.state==='busy'){n.disabled=true;n.classList.add('uxs-busy')}if(!i){if(SY.state==='ok')UXS.tok='';return}
  i.setAttribute('aria-label',t('uxs.tok'));if(UXS.tok)i.value=UXS.tok;i.insertAdjacentHTML('afterend',`<button type="button" class="btn sm ghost" id="uxsEye" aria-pressed="false">${esc(t('uxs.show'))}</button>`);
  $('#uxsEye').onclick=e=>{const on=i.type==='password';i.type=on?'text':'password';e.currentTarget.textContent=t(on?'uxs.conceal':'uxs.show');e.currentTarget.setAttribute('aria-pressed',on)};
  i.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#syLink').click()};
  const l=$('#syLink'),go=l.onclick;l.onclick=()=>{const v=i.value.trim();if(!v){uxsBad(i,t('uxs.tok0'));return}if(/\s/.test(v)||v.length<20){uxsBad(i,t('uxs.tok1'));return}UXS.tok=v;return go.call(l)}}catch(e){console.error(e)}})}
{hookFn('icsBoxPaint',()=>icsBoxPaint,f=>{icsBoxPaint=f},'pre',function(){const b=$('#icsBox'),a=document.activeElement;UXS.ic=a&&b&&b.contains(a)?(a.dataset.icc!=null?`[data-icc="${a.dataset.icc}"]`:a.id?'#'+a.id:a.dataset.icx!=null?'#icsN':''):''})}
{hookFn('icsBoxPaint',()=>icsBoxPaint,f=>{icsBoxPaint=f},'post',function(){try{const b=$('#icsBox');if(!b)return;b.querySelectorAll('#icsN,#icsU').forEach(i=>{i.setAttribute('aria-label',t(i.id==='icsN'?'uxs.icN':'uxs.icU'));i.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();if(i.id==='icsN'&&!$('#icsU').value.trim())$('#icsU').focus();else $('#icsA').click()})});if(UXS.ic){const f=b.querySelector(UXS.ic);if(f)f.focus({preventScroll:true})}}catch(e){console.error(e)}})}
/* notifications blocked in the browser: the button says so and tells where to allow them (pressing it did nothing) */
{hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'post',function(){try{const b=$('#notifBtn');if(!b||!('Notification' in window))return;const p=Notification.permission,f=b.closest('.field'),s=f&&f.querySelector('small');b.disabled=p==='granted';if(p!=='denied'){if(b._uxs&&s){s.textContent=b._uxs;b._uxs=''}return}b.textContent=t('uxs.blk');if(s&&!b._uxs){b._uxs=s.textContent;s.textContent=t('uxs.blkS')}}catch(e){}})}

/* ---- categories, general, language, size ---- */
function uxsCats(){const G=[...$$('#catEdit .catgrp')];G.forEach(g=>{const r=g.querySelector('.r'),nm=r&&r.querySelector('input.in');if(!nm)return;const n=nm.value,set=(q,k)=>{const e=r.querySelector(q);if(e)e.setAttribute('aria-label',t(k,n))};nm.setAttribute('aria-label',t('uxs.nName'));set('input[type=color]','uxs.cCol');set('[data-sub]','uxs.cSub');set('[data-del]','uxs.cDel');
    const d=r.querySelector('[data-del]');if(d){d.disabled=G.length<2;d.title=G.length<2?t('uxs.cLast'):''}g.style.setProperty('--c',r.querySelector('input[type=color]').value);
    g.querySelectorAll('.kid').forEach(k=>{const i=k.querySelector('input'),x=k.querySelector('button');i.setAttribute('aria-label',n+' — '+t('uxs.nName'));x.setAttribute('aria-label',t('uxs.cDel',i.value))})});
  {const q=$('#setQ');if(q)q.setAttribute('aria-label',q.placeholder)}
  ['learnGoalIn','weekGoalIn'].forEach(id=>{const i=document.getElementById(id);if(i)i.placeholder='—'})}
{hookFn('renderSettings',()=>renderSettings,f=>{renderSettings=f},'post',function(){try{uxsCats()}catch(e){console.error(e)}})}
/* changing the language reloads the app: it comes back to the same group instead of «Today» */
document.addEventListener('change',e=>{if(e.target.id==='langIn')try{sessionStorage.setItem('uxsLang',JSON.stringify({g:SG.cur||'',at:Date.now()}))}catch(x){}},true);
setTimeout(()=>{try{const s=sessionStorage.getItem('uxsLang');if(!s)return;sessionStorage.removeItem('uxsLang');const x=JSON.parse(s);if(Date.now()-x.at>3e4)return;showView('set');if(x.g){SG.cur=x.g;sgApply()}}catch(e){}},0);
/* the size slider stays under the finger when the page changes size */
document.addEventListener('change',e=>{const i=e.target;if(i.id!=='zoomIn')return;const y=i.getBoundingClientRect().top;setTimeout(()=>{const m=$('main');m.scrollTop+=(i.getBoundingClientRect().top-y)/(uiZoom()||1)},0)},true);
