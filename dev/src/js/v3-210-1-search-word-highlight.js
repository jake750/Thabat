/* ============ 3.210.1 a search result marks its word on the page ============ */
/* his report 2026-12-06: tapping a result jumped to the page and lit the whole ayah, so in a long ayah the word was hard to find.
   On text pages (one span per word) the searched word, or the words of a phrase, get a strong mark (.qwhl) inside the lit ayah, with a small pop.
   Word search only: the root search (QRS) matches other forms of the word. Picture pages keep the ayah mark. */
let QWH=null;
function qwhClear(){$$('#spread .qwhl').forEach(x=>x.classList.remove('qwhl'))}
function qwhMark(k){qwhClear();const o=QWH;if(!o||o.k!==k||Date.now()-o.t>8000)return;
  const sp=$$(`#spread span[data-k="${k}"]`);if(!sp.length)return;
  const N=sp.map(x=>{let s='';x.childNodes.forEach(c=>{if(!(c.classList&&c.classList.contains('aen')))s+=c.textContent});return qNorm(s)}),n=o.q.split(' ').length;
  const hit=(a,b)=>o.whole?(' '+a+' ').includes(' '+o.q+' ')||(' '+b+' ').includes(' '+o.q+' '):a.includes(o.q)||b.includes(o.q);let first=null;
  for(let i=0;i+n<=sp.length;i++){const w=N.slice(i,i+n);if(!hit(w.map(x=>x[0]).join(' '),w.map(x=>x[1]).join(' ')))continue;
    for(let j=i;j<i+n;j++){sp[j].classList.add('qwhl');first=first||sp[j]}}
  if(first){const r=first.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)first.scrollIntoView({block:'center'})}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('#qSres .qsr[data-k]');if(!b)return;
  if(typeof QRS!=='undefined'&&QRS.on){QWH=null;return}const inp=$('#qSrch'),q=inp?qNorm(inp.value)[0]:'';
  QWH=q.length>=2?{k:b.dataset.k,q,whole:!!(typeof QB2!=='undefined'&&QB2.whole),t:Date.now()}:null}catch(er){}},true);
{hookFn('qHl',()=>qHl,f=>{qHl=f},'post',function(s,a){try{if(!s){qwhClear();return}qwhMark(s+':'+a)}catch(e){}})}
