/* ============ image viewer: zoom, pan, swipe, download ============ */
const LB={ids:[],i:0,title:'',s:1,x:0,y:0,w:0,h:0,pts:new Map(),pinch:null,drag:null};
async function lbOpen(ids,i,title){if(!ids||!ids.length)return;LB.ids=ids;LB.i=i||0;LB.title=title||'';$('#lbox').classList.add('on');await lbShow()}
async function lbShow(){const id=LB.ids[LB.i],img=$('#lbImg');$('#lbN').textContent=LB.ids.length>1?(LB.i+1)+' / '+LB.ids.length:'';$('#lbT').textContent=LB.title;
  $('#lbPrev').hidden=$('#lbNext').hidden=LB.ids.length<2;img.style.opacity='0';const d=await nImg(id);if(!d){img.removeAttribute('src');toast(t('lb.miss'));return}
  img.onload=()=>{LB.w=img.naturalWidth;LB.h=img.naturalHeight;img.getAnimations().forEach(x=>x.cancel());lbFit();img.style.opacity='1';const f=LB.from;LB.from=0;if(f)uxnMove(img,[{transform:`translateX(${f}px) ${img.style.transform}`},{transform:img.style.transform}],300)};img.src=d}
/* 3.235: sizes and pointer places in the interface's own pixels (with the interface zoomed the picture was too large and moved off the pointer) */
function lbW(){return innerWidth/(uiZoom()||1)}function lbH(){return innerHeight/(uiZoom()||1)}
function lbBase(){return Math.min(lbW()/LB.w,lbH()/LB.h,1)}
function lbFit(){const W=lbW(),H=lbH(),b=lbBase();LB.s=b;LB.x=(W-LB.w*b)/2;LB.y=(H-LB.h*b)/2;lbApply()}
function lbClamp(){const W=lbW(),H=lbH(),w=LB.w*LB.s,h=LB.h*LB.s;LB.x=w<=W?(W-w)/2:Math.min(0,Math.max(W-w,LB.x));LB.y=h<=H?(H-h)/2:Math.min(0,Math.max(H-h,LB.y))}
function lbApply(){const img=$('#lbImg');img.style.width=LB.w+'px';img.style.height=LB.h+'px';img.style.maxWidth='none';img.style.maxHeight='none';img.style.transform=`translate(${LB.x}px,${LB.y}px) scale(${LB.s})`}
function lbZoom(f,cx,cy){const b=lbBase(),ns=Math.max(b,Math.min(b*8,LB.s*f));cx=cx??lbW()/2;cy=cy??lbH()/2;LB.x=cx-(cx-LB.x)*ns/LB.s;LB.y=cy-(cy-LB.y)*ns/LB.s;LB.s=ns;lbClamp();lbApply()}
/* fn changes the place or the zoom; the picture moves there instead of jumping */
function lbSmooth(fn,ms){const img=$('#lbImg'),was=getComputedStyle(img).transform;img.getAnimations().forEach(x=>x.cancel());fn();uxnMove(img,[{transform:was==='none'?img.style.transform:was},{transform:img.style.transform}],ms||280)}
function lbRtl(){return document.documentElement.dir==='rtl'}
/* the next picture slides in from its own side while the old one leaves by the other */
function lbGo(d){const n=LB.ids.length;if(n<2)return;const img=$('#lbImg'),st=$('#lbStage'),x=(d>0)===lbRtl()?1:-1,W=lbW()+20;
  if(!uxnRM()&&img.getAttribute('src')&&LB.w){const c=img.cloneNode();c.removeAttribute('id');st.append(c);const a=uxnMove(c,[{transform:img.style.transform},{transform:`translate(${LB.x0??LB.x}px,${LB.y}px) translateX(${x*W}px) scale(${LB.s})`}],300);if(a){a.onfinish=a.oncancel=()=>c.remove();setTimeout(()=>c.remove(),500)}else c.remove();LB.from=-x*W}
  LB.i=(LB.i+d+n)%n;lbShow()}
function lbClose(){const lb=$('#lbox');lb.classList.remove('on');lb.style.backgroundColor='';$$('#lbStage img:not(#lbImg)').forEach(x=>x.remove());LB.pts.clear();LB.pinch=LB.drag=null}
async function lbDownload(){const d=await nImg(LB.ids[LB.i]);if(!d)return;const mime=(d.match(/^data:([^;]+)/)||[])[1]||'image/jpeg',ext=mime.split('/')[1].replace('jpeg','jpg'),base=(LB.title||'thabat').replace(/[\\/:*?"<>|]+/g,' ').trim().slice(0,40)||'thabat',name=`${base}-${LB.i+1}.${ext}`;
  if(ANDROID){try{const r=window.ThabatAndroid.saveFile(name,mime,d.split(',')[1]);toast(r?t('lb.saved',r):t('toast.saveFail'))}catch(e){toast(t('toast.saveFail'))}return}
  const a=document.createElement('a');a.href=d;a.download=name;document.body.append(a);a.click();a.remove();toast(t('lb.dl',name))}
{const st=$('#lbStage'),lb=$('#lbox'),P=e=>{const z=uiZoom()||1;return{x:e.clientX/z,y:e.clientY/z}},two=()=>{const [a,b]=[...LB.pts.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2}},
  tog=p=>lbSmooth(()=>{const b=lbBase();if(LB.s>b*1.05)lbFit();else lbZoom(2.5,p.x,p.y)}),shift=(x,y,k)=>{const img=$('#lbImg');img.style.transform=`translate(${LB.x+x}px,${LB.y+y}px) scale(${LB.s*(k||1)})`};
  st.addEventListener('wheel',e=>{e.preventDefault();const p=P(e);lbZoom(e.deltaY<0?1.15:1/1.15,p.x,p.y)},{passive:false});
  let lastTap=0,tapAt=null,touch=false;st.addEventListener('dblclick',e=>{if(!touch)tog(P(e))});
  st.addEventListener('pointerdown',e=>{if(e.button>0)return;try{st.setPointerCapture(e.pointerId)}catch(x){}touch=e.pointerType!=='mouse';const p=P(e);LB.pts.set(e.pointerId,p);
    if(LB.pts.size===2){if(LB.drag&&LB.drag.ax){lb.style.backgroundColor='';lbApply()}const m=two();LB.pinch={d:m.d,s:LB.s,x:LB.x,y:LB.y,cx:m.x,cy:m.y};LB.drag=null;lastTap=0}
    else if(LB.pts.size===1){$('#lbImg').getAnimations().forEach(x=>x.finish());LB.drag={x:p.x,y:p.y,ox:LB.x,oy:LB.y,t:Date.now()};st.classList.add('drag');
      if(touch){const now=Date.now();if(now-lastTap<300&&tapAt&&Math.hypot(p.x-tapAt.x,p.y-tapAt.y)<40){tog(p);LB.drag=null;lastTap=0}else{lastTap=now;tapAt=p}}}});
  st.addEventListener('pointermove',e=>{if(!LB.pts.has(e.pointerId))return;const p=P(e);LB.pts.set(e.pointerId,p);
    /* two fingers: the point between them stays under them, so they zoom and move at once */
    if(LB.pinch&&LB.pts.size>=2){const m=two(),b=lbBase(),q=LB.pinch;LB.s=Math.max(b*.6,Math.min(b*8,q.s*m.d/q.d));LB.x=m.x-(q.cx-q.x)*LB.s/q.s;LB.y=m.y-(q.cy-q.y)*LB.s/q.s;lbApply();return}
    const D=LB.drag;if(!D)return;const b=lbBase(),dx=p.x-D.x,dy=p.y-D.y;if(Math.hypot(dx,dy)>8)lastTap=0;
    if(LB.s>b*1.02){LB.x=D.ox+dx;LB.y=D.oy+dy;lbClamp();lbApply();return}
    if(D.after)return;if(!D.ax){if(Math.hypot(dx,dy)<8)return;D.ax=Math.abs(dx)>Math.abs(dy)?'x':'y'}
    if(D.ax==='x')shift(LB.ids.length>1?dx:dx/4,0);else{const k=dy>0?dy:dy/4,f=Math.max(0,Math.min(1,dy/lbH()));shift(0,k,1-f*.12);lb.style.backgroundColor=`rgba(5,5,6,${(1-f*.9).toFixed(3)})`}});
  const up=e=>{if(!LB.pts.has(e.pointerId))return;const D=LB.drag,p=e.type==='pointercancel'?null:P(e);LB.pts.delete(e.pointerId);
    if(LB.pinch&&LB.pts.size<2){LB.pinch=null;const b=lbBase(),x0=LB.x,y0=LB.y,s0=LB.s;lbSmooth(()=>{if(LB.s<b)lbFit();else{lbClamp();lbApply()}},Math.abs(LB.x-x0)+Math.abs(LB.y-y0)+Math.abs(LB.s-s0)?260:220);const r=[...LB.pts.values()][0];LB.drag=r?{x:r.x,y:r.y,ox:LB.x,oy:LB.y,t:Date.now(),after:1}:null;if(!r)st.classList.remove('drag');return}
    st.classList.remove('drag');LB.drag=null;if(!D||!D.ax||LB.pts.size)return;const dx=p?p.x-D.x:0,dy=p?p.y-D.y:0,v=1/Math.max(1,Date.now()-D.t);
    if(D.ax==='x'&&LB.ids.length>1&&(Math.abs(dx)>lbW()*.28||Math.abs(dx)>40&&Math.abs(dx)*v>.35)){LB.x0=LB.x;lbGo((dx<0)!==lbRtl()?1:-1);LB.x0=null;return}
    if(D.ax==='y'&&(dy>110||dy>50&&dy*v>.6)){LB.y+=dy;lbClose();return}
    const c=getComputedStyle(lb).backgroundColor;lb.style.backgroundColor='';if(D.ax==='y')uxnMove(lb,[{backgroundColor:c},{backgroundColor:'#050506'}],220);lbSmooth(lbApply,320)};
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up)}
$('#lbX').onclick=()=>lbClose();$('#lbIn').onclick=()=>lbSmooth(()=>lbZoom(1.4));$('#lbOut').onclick=()=>lbSmooth(()=>lbZoom(1/1.4));$('#lbFit').onclick=()=>lbSmooth(lbFit);$('#lbDl').onclick=lbDownload;
/* the left button and the left arrow go where a swipe from the left goes: in Arabic that is the next picture */
$('#lbPrev').onclick=()=>lbGo(lbRtl()?1:-1);$('#lbNext').onclick=()=>lbGo(lbRtl()?-1:1);
document.addEventListener('keydown',e=>{const lb=$('#lbox');if(!lb.classList.contains('on'))return;e.stopPropagation();const k=e.key;
  if(k==='Tab'){const B=[...lb.querySelectorAll('button')].filter(b=>b.offsetParent),i=B.indexOf(document.activeElement);e.preventDefault();if(B.length)B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus();return}
  if(k==='Escape')lbClose();else if(k==='ArrowLeft')lbGo(lbRtl()?1:-1);else if(k==='ArrowRight')lbGo(lbRtl()?-1:1);else if(k==='+'||k==='=')lbSmooth(()=>lbZoom(1.4));else if(k==='-')lbSmooth(()=>lbZoom(1/1.4));else if(k==='0')lbSmooth(lbFit)},true);
addEventListener('resize',()=>{if($('#lbox').classList.contains('on')&&LB.w)lbFit()});

