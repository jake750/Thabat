/* ============ 3.208.1: delete a repeating task for good; a delete button in the calendar day panel ============ */
/* rcKill: drops the repeat rule and every copy not done yet, on every day (done copies stay as history). Undo puts all of it back. */
function rcKill(rid){const i=RC().findIndex(r=>r.id===rid);if(i<0)return;const rule=RC()[i],gone=[];
  Object.keys(S.days).forEach(dk=>{const d=S.days[dk];if(!d||!d.tasks)return;let n=0;d.tasks.forEach((x,j)=>{if(x.recurId===rid&&!x.done){gone.push({dk,x,j});n++}});if(n)d.tasks=d.tasks.filter(x=>!(x.recurId===rid&&!x.done))});
  RC().splice(i,1);save();rcRedraw();
  toastAct(t('rcd.gone',rule.text||'',gone.length),t('undo'),()=>{if(!RC().some(r=>r.id===rid))RC().splice(Math.min(i,RC().length),0,rule);
    gone.slice().reverse().forEach(({dk,x,j})=>{const d=day(dk);if(d.tdel)d.tdel=d.tdel.filter(e=>e!==x.id&&e!=='r:'+rid);if(!d.tasks.some(q=>q.id===x.id))d.tasks.splice(Math.min(j,d.tasks.length),0,x)});save();rcRedraw()},9000)}
function rcRedraw(){try{renderTasks()}catch(e){}try{if(curView()==='cal')renderCal()}catch(e){}}
/* after a repeating task is deleted: «this time only» (what just happened) or «delete the repeat for good» */
function rcDelAsk(list){try{const ids=[...new Set((list||[]).map(o=>o&&o.x&&o.x.recurId).filter(id=>id&&RC().some(r=>r.id===id)))];if(!ids.length)return;
  const names=ids.map(id=>RC().find(r=>r.id===id).text||'');
  openInfo(esc(t('rc.title')),`<div class="rcd"><p>${esc(t('rcd.q',names.join('، ')))}</p><button class="btn danger" id="rcdAll">${esc(t('rcd.all'))}</button><small>${esc(t('rcd.allS'))}</small><button class="btn ghost" id="rcdOne">${esc(t('rcd.one'))}</button></div>`);
  const close=()=>$('#infoBox').closest('.modal')?.classList.remove('on');
  $('#rcdOne').onclick=close;$('#rcdAll').onclick=()=>{close();ids.forEach(rcKill)}}catch(e){console.error(e)}}
{const _u=uxUndoDel;uxUndoDel=function(k,list,...a){const r=_u(k,list,...a);rcDelAsk(list);return r}}
/* the calendar day panel: a delete button on each task row */
{hookFn('renderDetail',()=>renderDetail,f=>{renderDetail=f},'post',function(k){try{$$('#detail li.dtask').forEach(li=>{const b0=li.querySelector('[data-tck],[data-pp]');if(!b0||li.querySelector('[data-tdl]'))return;const id=b0.dataset.tck||b0.dataset.pp;
  const b=document.createElement('button');b.className='x';b.dataset.tdl=id;b.title=t('del');b.setAttribute('aria-label',t('del'));b.textContent='✕';li.append(b);
  b.onclick=e=>{e.stopPropagation();const rr=uxDelTask(k,id);if(!rr)return;save();rcRedraw();
    toastAct(t('ux.del1'),t('undo'),()=>{const d=day(k);if(!d.tasks.some(q=>q.id===rr.x.id)){rr.x.tdelBack=1;d.tasks.splice(Math.min(rr.i,d.tasks.length),0,rr.x)}S.trash=TRASH().filter(q=>!(q.kind==='task'&&q.item.id===rr.x.id));save();rcRedraw()},7000);rcDelAsk([rr])}})}catch(e){console.error(e)}})}
