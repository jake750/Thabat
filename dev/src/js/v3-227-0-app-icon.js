/* ============ v3.227.0: the phone's launcher icon in the theme colour ============ */
/* Android can't recolour an app icon at runtime: the shell (bridge 16) has one ready icon per preset colour (activity-alias
   Ic_<colour>, dev/android/mkicons.py) and switches to the one asked for when the app goes to the background (IconSw.java).
   «My colours» and a custom accent take the nearest preset. */
var aicoK=null;
function aicoKey(){const st=S.settings,ks=Object.keys(COLORS).filter(k=>k!=='custom');if(!st.accent&&ks.includes(st.color))return st.color;
  const h=ticoColor(),rgb=x=>[1,3,5].map(i=>parseInt(x.substr(i,2),16)),a=rgb(h);let best='yellow',bd=1e9;
  for(const k of ks){const b=rgb(COLORS[k].d),d=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;if(d<bd){bd=d;best=k}}return best}
function aicoSend(){try{if(andV()<16)return;const k=aicoKey();if(k===aicoK)return;aicoK=k;window.ThabatAndroid.appIcon(k)}catch(e){console.error(e)}}
{hookFn('applyTheme',()=>applyTheme,f=>{applyTheme=f},'post',function(){setTimeout(aicoSend,30)})}
setTimeout(aicoSend,1500);
