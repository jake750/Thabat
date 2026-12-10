/* ============ v3.225.0: a session inside another cuts it on the wall (his pick «أ», items 1, 3, 4) ============ */
/* the wall follows the clock: a session that starts and ends inside a longer one is drawn at its place, splitting the longer one;
   every session keeps its full length, so overlapping time still counts twice (his choice) */
function wallSegs(k){const iv=timeline(k).map((s,i)=>({cat:s.cat,a:s.t0,b:s.t0+s.ms,i}));const out=[];
  iv.forEach(x=>{const ins=iv.filter(y=>y!==x&&y.a>x.a&&y.b<=x.b&&(y.b-y.a)<(x.b-x.a));
    const cuts=[...new Set(ins.map(y=>y.a))].sort((p,q)=>p-q),nm=c=>t('wsx.cut',ins.filter(y=>y.a===c).map(y=>catName(catOf(y.cat))+' '+fmtHM(y.b-y.a)).join('، '));
    /* only the pieces right before and right after a cut name it in their tooltip */
    let a=x.a;[...cuts,x.b].forEach((c,j)=>{if(c>a||j===cuts.length)out.push({cat:x.cat,t0:a,ms:Math.max(0,c-a),first:a===x.a,i:x.i,cutS:a>x.a?nm(a):'',cutE:j<cuts.length?nm(c):''});a=c})});
  out.sort((p,q)=>p.t0-q.t0||(q.first-p.first)||(p.i-q.i));return out.filter(s=>s.ms>0)}
/* the session list under the timer: a session inside another sits right under it, indented, with «داخلها» */
function wsxContainer(ss,s){let best=null;for(const c of ss){if(c===s||!(c.start<s.start&&c.end>=s.end&&(c.end-c.start)>(s.end-s.start)))continue;if(!best||(c.end-c.start)<(best.end-best.start))best=c}return best}
hookFn('renderLog',()=>renderLog,f=>{renderLog=f},'post',function(){try{const d=S.days[todayKey()],ul=$('#sessLog');if(!d||!ul)return;const ss=d.sessions;
  ss.forEach(s=>{const c=wsxContainer(ss,s);if(!c)return;const li=ul.querySelector(`li[data-sid="${s.id}"]`),cl=ul.querySelector(`li[data-sid="${c.id}"]`);if(!li||!cl)return;
    let at=cl;while(at.nextElementSibling&&at.nextElementSibling.classList.contains('wsxin')&&at.nextElementSibling.dataset.wsxp===String(c.id))at=at.nextElementSibling;
    at.after(li);li.classList.add('wsxin');li.dataset.wsxp=c.id;if(!li.querySelector('.wsxl')){const b=li.querySelector('b');if(b)b.insertAdjacentHTML('afterend',`<small class="wsxl">${esc(t('wsx.in'))}</small>`)}})}catch(e){console.error(e)}});
