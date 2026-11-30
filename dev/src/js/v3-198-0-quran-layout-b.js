/* ============ v3.198.0: Quran list item 15, his pick «ب»: the side column keeps «اليوم» on top, and the khatma, hifz, study and stats sit in tabs under it ============ */
/* The cards stay where they are in the DOM (other modules find them by id and insert next to them); a card gets data-qly and only the chosen tab's cards are shown.
   «اليوم» and the tab row are put first with CSS order. Cards nobody named stay visible under the tab. Off with S.quran.qlyOff (Quran settings). */
const QLY={tabs:[['kh','qly.khatma','flag'],['hz','qly.hifz','brain'],['st','qly.study','bulb'],['ss','qly.stats','chart']],
  map:{qKhatma:'kh',qMap:'hz',qStudy:'st',fdvSsp:'st',qlySt:'ss'},mo:null};
function qlyOn(){return !(S.quran&&S.quran.qlyOff)}
function qlyCur(){const c=S.quran&&S.quran.qly;return QLY.tabs.some(x=>x[0]===c)?c:'kh'}
function qlyStack(){return $('#v-quran .qwrap>.stack')}
function qlyBar(st){let bar=$('#qlyBar');if(bar)return bar;
  bar=document.createElement('div');bar.id='qlyBar';bar.className='qlybar';bar.setAttribute('role','tablist');bar.setAttribute('aria-label',t('qly.aria'));
  bar.innerHTML=QLY.tabs.map(([k,lb,ic])=>`<button type="button" role="tab" id="qlyT-${k}" data-qlyk="${k}" aria-selected="false" tabindex="-1">${uicSvg(ic,'')}<span>${esc(t(lb))}</span></button>`).join('');
  st.prepend(bar);
  bar.onclick=e=>{const b=e.target.closest('[data-qlyk]');if(b)qlyGo(b.dataset.qlyk)};
  bar.onkeydown=e=>{const K=[...bar.querySelectorAll('[data-qlyk]')],i=K.indexOf(document.activeElement);if(i<0)return;
    const rtl=document.documentElement.dir==='rtl';let j=null;
    if(e.key==='ArrowLeft')j=i+(rtl?1:-1);else if(e.key==='ArrowRight')j=i+(rtl?-1:1);else if(e.key==='Home')j=0;else if(e.key==='End')j=K.length-1;
    if(j==null)return;e.preventDefault();j=(j+K.length)%K.length;qlyGo(K[j].dataset.qlyk);K[j].focus()};
  return bar}
function qlyGo(k){if(!QLY.tabs.some(x=>x[0]===k))return;S.quran.qly=k;save();qlyApply()}
function qlyApply(){const st=qlyStack();if(!st)return;const on=qlyOn();st.classList.toggle('qlyon',on);
  const bar0=$('#qlyBar');
  if(!on){if(bar0)bar0.hidden=true;st.querySelectorAll('[data-qly]').forEach(c=>{c.classList.remove('qlycur');c.removeAttribute('role');c.removeAttribute('aria-labelledby')});const sc=$('#qlySt');if(sc)sc.hidden=true;return}
  const bar=qlyBar(st);bar.hidden=false;
  let sc=$('#qlySt');if(!sc){sc=document.createElement('div');sc.className='card qlyst';sc.id='qlySt';st.append(sc)}sc.hidden=false;
  const cur=qlyCur();
  bar.querySelectorAll('[data-qlyk]').forEach(b=>{const y=b.dataset.qlyk===cur;b.setAttribute('aria-selected',String(y));b.classList.toggle('on',y);b.tabIndex=y?0:-1});
  [...st.children].forEach(c=>{const k=QLY.map[c.id];if(!k)return;if(c.dataset.qly!==k)c.dataset.qly=k;const y=k===cur;
    if(c.classList.contains('qlycur')!==y)c.classList.toggle('qlycur',y);if(c.getAttribute('role')!=='tabpanel'){c.setAttribute('role','tabpanel');c.setAttribute('aria-labelledby','qlyT-'+k)}});
  if(cur==='ss')qlyStats();
  if(!QLY.mo){QLY.mo=new MutationObserver(()=>{clearTimeout(QLY.mt);QLY.mt=setTimeout(()=>{try{qlyApply()}catch(e){}},30)});QLY.mo.observe(st,{childList:true})}}
/* the stats tab: drawn only while it is the chosen tab */
function qlyStats(){const box=$('#qlySt');if(!box)return;const Q=S.quran,M=qMem(),today=keyToDate(todayKey());
  const qd=k=>(S.days[k]&&S.days[k].quran)||null,kAt=i=>dKey(addDays(today,-i));
  const ks=[];for(let i=29;i>=0;i--)ks.push(kAt(i));
  const rd=ks.map(k=>{const q=qd(k);return q?Math.max(+q.read||0,(q.pgs||[]).length):0}),sum=rd.reduce((a,b)=>a+b,0),mx=Math.max(1,...rd);
  let sk=0;for(let i=0;i<4000;i++){const q=qd(kAt(i));if(q&&qWirdDone(q))sk++;else if(i===0)continue;else break}
  let rv=0;for(let i=0;i<7;i++){const q=qd(kAt(i));if(q&&q.review)rv++}
  const c=mlvCounts(),n=M.length,pct=Math.round(n/604*1000)/10;
  const tile=(lb,v)=>`<div class="qlymt"><small>${esc(t(lb))}</small><b>${v}</b></div>`;
  const bars=rd.map((v,i)=>`<i style="--h:${v?Math.max(8,Math.round(v/mx*100)):0}%" title="${esc(t('qly.dayT',gShort(keyToDate(ks[i])),v))}"${i===29?' class="now"':''}></i>`).join('');
  const seg=n?MLV.map(l=>c[l]?`<i style="flex:${c[l]};background:${MLV_C[l]}" title="${esc(t('lv.'+l))}: ${c[l]}"></i>`:'').join(''):'';
  const leg=n?MLV.map(l=>`<span><i style="background:${MLV_C[l]}"></i>${esc(t('lv.'+l))} <b>${c[l]||0}</b></span>`).join(''):'';
  box.innerHTML=`<h3><span>${uicSvg('chart','')} ${esc(t('qly.stats'))}</span></h3>
   <div class="qlym">${tile('qly.mem',`${esc(t('qpd.fN',n))} <em dir="ltr">${pct}%</em>`)}${tile('qly.kh',(Q.khatmas||[]).length)}${tile('qly.streak',sk)}${tile('qly.rv7',`<bdi dir="ltr">${rv} / 7</bdi>`)}</div>
   <div class="qlysec"><div class="qlysh"><span>${esc(t('qly.read30'))}</span><b>${esc(t('qpd.fN',sum))}</b></div><div class="qlybars" aria-hidden="true">${bars}</div></div>
   <div class="qlysec"><div class="qlysh"><span>${esc(t('qly.str'))}</span></div>${n?`<div class="qlystr">${seg}</div><div class="qlyleg">${leg}</div>`:`<p class="muted">${esc(t('qly.none'))}</p>`}</div>
   <div class="row qlybtns"><button class="btn sm" data-qlyo="khe">${uicSvg('chart','')} ${esc(t('khe.btn'))}</button><button class="btn sm ghost" data-qlyo="cal">${uicSvg('calendar','')} ${esc(t('qc1.calT'))}</button><button class="btn sm ghost" data-qlyo="log">${uicSvg('undo','')} ${esc(t('qpd.logT'))}</button></div>`;
  box.querySelectorAll('[data-qlyo]').forEach(b=>b.onclick=()=>{const k=b.dataset.qlyo;try{if(k==='khe')kheOpen();else if(k==='cal')qc1Cal();else qpdLogOpen()}catch(e){console.error(e)}})}
/* the hifz map lives in its tab, so it no longer moves under the mushaf on a wide PC while the tabs are on */
{const _mp=qmapPlace;qmapPlace=function(){if(!qlyOn())return _mp();const mp=$('#qMap'),w=$('#v-quran .qwrap');
  if(mp&&w&&mp.parentElement===w&&QMP.home){const h=QMP.home;h.p.insertBefore(mp,h.n&&h.n.parentElement===h.p?h.n:null);mp.classList.remove('qmapw')}}}
try{hookFn('renderQuran',()=>renderQuran,f=>{renderQuran=f},'post',function(){try{qlyApply()}catch(e){console.error(e)}})}catch(e){}
try{hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){try{qlyApply()}catch(e){console.error(e)}})}catch(e){}
/* Quran settings: one switch to go back to every card shown */
try{hookFn('qpdSetOpen',()=>qpdSetOpen,f=>{qpdSetOpen=f},'post',function(){try{const o=$('#infoBox .qpdset section .qaopts');if(!o||$('#qlySw'))return;
  const on=qlyOn();o.insertAdjacentHTML('beforeend',`<button class="qaopt${on?' on':''}" id="qlySw" aria-pressed="${on}">${uicSvg('window','')}<span>${esc(t('qly.sw'))}</span><i></i></button>`);
  const b=$('#qlySw');b.onclick=()=>{if(S.quran.qlyOff)delete S.quran.qlyOff;else S.quran.qlyOff=true;save();const y=qlyOn();b.classList.toggle('on',y);b.setAttribute('aria-pressed',String(y));try{qlyApply();qmapPlace()}catch(e){console.error(e)}}}catch(e){console.error(e)}})}catch(e){}
