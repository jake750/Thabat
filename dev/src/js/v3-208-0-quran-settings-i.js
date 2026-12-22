/* ============ 3.208.0 Quran settings list I (items 98–100; prefix qfq) ============
   98 three questions the first time the mushaf opens, for someone with no Quran progress yet: the riwaya, memorising or reading only (S.quran.hfRo),
      pages a day (qweSetBase). Every question can be skipped, nothing is written before «Done», and S.quran.qfq=1 is set as soon as it opens, so it never
      comes back (it is synced too). 99 and 100 live where the settings are (see the archive). */
const QFQ={st:0,a:{}};
function qfqNew(){const Q=S.quran;if(!Q||Q.qfq||S._demo||S._slim)return false;
  return!(Q.page||Q.kStart||Q.hplan||Q.rdT||(Q.khatmas||[]).length||(Q.memorized||[]).length||(Q.qlog||[]).length||Object.values(S.days||{}).some(d=>d&&d.quran&&(d.quran.pgs||[]).length))}
{hookFn('showView',()=>showView,f=>{showView=f},'post',function(v){if(v==='quran'&&qfqNew())setTimeout(()=>{try{if(curView()==='quran'&&qfqNew()&&!$('.modal.on,.sheet.on')&&!$('#wntOv'))qfqOpen()}catch(e){}},700)})}
function qfqOpen(){S.quran.qfq=1;save();QFQ.st=0;QFQ.a={r:S.quran.riwaya,h:null,w:null};qfqPaint()}
function qfqDays(p){const n=Math.ceil(604/Math.max(1,p));let c='other';try{c=new Intl.PluralRules(LANG).select(n)}catch(e){}if(!['one','two','few','many'].includes(c))c='other';return t('qfq.d.'+c,n)}
function qfqPaint(){const st=QFQ.st,A=QFQ.a,W=[1,2,4,5,10,20];
  const card=(g,v,on,ic,tt,sub)=>`<button type="button" role="radio" class="qfqc${on?' on':''}" aria-checked="${on}" data-qfq${g}="${v}">${ic?uicSvg(ic,''):''}<span><b>${esc(tt)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span></button>`;
  const body=st===0?Object.keys(RIWAYAT).map(r=>card('r',r,A.r===r,'',riwName(r),'')).join('')
    :st===1?card('h','1',A.h===1,'brain',t('qfq.hY'),t('qfq.hYs'))+card('h','0',A.h===0,'book',t('qfq.hN'),t('qfq.hNs'))
    :W.map(n=>card('w',n,A.w===n,'',t(n===1?'qfq.p1':n===2?'qfq.p2':n<11?'qfq.pf':'qfq.pn',n),qfqDays(n))).join('');
  const own=st===2?`<label class="qfqown"><span>${esc(t('qfq.own'))}</span><input class="in num" id="qfqN" type="number" inputmode="numeric" min="1" max="604" value="${A.w&&!W.includes(A.w)?A.w:''}"><small id="qfqNd">${A.w&&!W.includes(A.w)?esc(qfqDays(A.w)):''}</small></label>`:'';
  openInfo(esc(t('qfq.t')),`<div class="qfq"><div class="qfqst"><div class="qfqdots" role="img" aria-label="${esc(t('qfq.step',st+1,3))}">${[0,1,2].map(i=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div><button type="button" class="btn ghost sm" id="qfqAll">${esc(t('qfq.skipAll'))}</button></div>
    <h3>${esc(t('qfq.q'+st))}</h3><p class="muted">${esc(t('qfq.s'+st))}</p><div class="qfqg g${st}" role="radiogroup" aria-label="${esc(t('qfq.q'+st))}">${body}</div>${own}
    <div class="qfqact">${st?`<button type="button" class="btn ghost" id="qfqBack">${esc(t('qfq.back'))}</button>`:''}<span></span><button type="button" class="btn ghost" id="qfqSkip">${esc(t('qfq.skip'))}</button><button type="button" class="btn pri" id="qfqNext">${esc(t(st===2?'qfq.done':'qfq.next'))}</button></div></div>`);
  const next=()=>{if(QFQ.st<2){QFQ.st++;qfqPaint()}else qfqEnd()};
  const mark=(g,b)=>$$(`#infoBox [data-qfq${g}]`).forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',String(on))});
  const dis=()=>{const n=$('#qfqNext');if(n)n.disabled=QFQ.st===1?A.h==null:QFQ.st===2?!A.w:!A.r};
  $$('#infoBox [data-qfqr]').forEach(b=>b.onclick=()=>{A.r=b.dataset.qfqr;mark('r',b);dis()});
  $$('#infoBox [data-qfqh]').forEach(b=>b.onclick=()=>{A.h=+b.dataset.qfqh;mark('h',b);dis()});
  $$('#infoBox [data-qfqw]').forEach(b=>b.onclick=()=>{A.w=+b.dataset.qfqw;mark('w',b);const i=$('#qfqN');if(i)i.value='';const d=$('#qfqNd');if(d)d.textContent='';dis()});
  const i=$('#qfqN');if(i)i.oninput=()=>{const n=Math.round(+i.value);A.w=n>=1&&n<=604?n:null;mark('w',[...$$('#infoBox [data-qfqw]')].find(b=>+b.dataset.qfqw===A.w)||null);$('#qfqNd').textContent=A.w?qfqDays(A.w):'';dis()};
  $('#qfqNext').onclick=next;$('#qfqAll').onclick=()=>$('#infoModal').classList.remove('on');
  $('#qfqSkip').onclick=()=>{if(QFQ.st===0)A.r=null;else if(QFQ.st===1)A.h=null;else A.w=null;next()};
  const bk=$('#qfqBack');if(bk)bk.onclick=()=>{QFQ.st--;if(QFQ.st===0&&!A.r)A.r=S.quran.riwaya;qfqPaint()};dis()}
/* only what was answered is written */
function qfqEnd(){const Q=S.quran,A=QFQ.a;$('#infoModal').classList.remove('on');let ch=false;
  if(A.w&&A.w!==Q.wird){ch=true;qweSetBase(A.w)}
  if(A.h!=null&&!!Q.hfRo!==(A.h===0)){ch=true;if(A.h===0)Q.hfRo=1;else delete Q.hfRo;qhfRoApply();try{qtbApply();qlyApply()}catch(e){}}
  save();if(A.r&&A.r!==Q.riwaya){ch=true;qSetRiwaya(A.r)}else if(ch&&curView()==='quran')renderQuran();
  try{renderQCard()}catch(e){}if(ch)toast(t('qfq.ok'))}
/* 100: the surah index, past khatmas and the 30-juz strip were added after renderQuran only, so a side panel drawn alone lost them */
{hookFn('renderQSide',()=>renderQSide,f=>{renderQSide=f},'post',function(){try{qc2IxBtn();khjPaint();qlyApply()}catch(e){}})}
