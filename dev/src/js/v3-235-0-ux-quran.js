/* ============ v3.235 uxq: the Quran section, taps and smoothness (dev/lists/2026-12-21-ux-quran.md) ============ */
var UXQ={pend:0,sw:null};
/* the finger's speed over its last 90 ms (px per ms, + = towards the next page); a finger that rested has none */
function uxqVel(P,now){const L=(P||[]).filter(x=>now-x[0]<=90);if(L.length<2)return 0;const a=L[0],b=L[L.length-1];return(b[1]-a[1])/Math.max(8,b[0]-a[0])}
/* a turn still sliding is finished at once, so a quick second tap or swipe counts too */
function uxqFlush(){const d=UXQ.pend;if(!d)return;UXQ.pend=0;clearTimeout(qSlideGo._t);qSlideCommit(d)}
{const _sc=qSlideCommit;qSlideCommit=function(){UXQ.pend=0;return _sc.apply(this,arguments)}}
{const _go=qSlideGo;qSlideGo=function(dir){const sw=UXQ.sw;uxqFlush();const Q=S.quran,cur=Q.pv||Q.view||1,r=_go.apply(this,arguments),tr=$('#spread .strack');if(!tr)return r;
  if((dir>0&&cur>=604)||(dir<0&&cur<=1)){if(!sw)uxqEnd(tr,dir);return r}
  const x=tr.style.transform||'',d=/3d\(0/.test(x)?1:/-66/.test(x)?-1:0;if(!d)return r;UXQ.pend=d;
  /* the time follows what is left of the way and the finger's speed */
  if(sw){const ms=Math.round(Math.max(130,Math.min(300,sw.v>.35?sw.left/sw.v*1.6:300*Math.sqrt(sw.left/sw.w))));tr.style.transitionDuration=ms+'ms';clearTimeout(qSlideGo._t);qSlideGo._t=setTimeout(()=>qSlideCommit(d),ms)}
  return r}}
/* the first and the last page: a small nudge and a word instead of nothing */
function uxqEnd(tr,dir){if(HZD.lock)return;toast(t(dir>0?'uxq.last':'uxq.first'));if(apmRM()||!tr.animate)return;const k=dir>0?14:-14;tr.animate([{translate:'0 0'},{translate:k+'px 0'},{translate:'0 0'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})}
