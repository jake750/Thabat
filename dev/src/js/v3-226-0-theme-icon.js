/* ============ v3.226.0: the icon in the window's title bar and on the taskbar takes the theme colour ============ */
/* Chrome/Edge app windows (Thabat.bat --app=…) take their title-bar and taskbar icon from the page's <link rel=icon>, and follow it when it changes.
   The logo itself is untouched: its own picture is recoloured, only the coloured part (the yellow under the letter) becomes the theme colour;
   the dark square, the white letter and its dots stay as they are. The result is kept in localStorage 'thabat.ico' so head.html puts it on
   at start-up, before the first drawing (no yellow flash). The default yellow uses the original picture. Android: the WebView has no favicon. */
var ticoK=null,ticoN=0;
function ticoColor(){const st=S.settings,C=COLORS[st.color]||COLORS.yellow,a=st.accent;return(/^#[0-9a-f]{6}$/i.test(a||'')?a:C.d).toLowerCase()}
function ticoSet(a,b){document.querySelectorAll('link[rel=icon]').forEach(l=>{const o=l.getAttribute('data-o')||l.getAttribute('href'),want=String(l.sizes)==='32x32'?(b||o):(a||o);
  if(l.getAttribute('href')===want)return;const n=l.cloneNode();n.setAttribute('data-o',o);n.setAttribute('href',want);l.replaceWith(n)})}
function ticoPaint(){try{if(typeof ANDROID!=='undefined'&&ANDROID)return;const col=ticoColor();if(col===ticoK)return;ticoK=col;
  if(col===COLORS.yellow.d.toLowerCase()){ticoSet(null,null);try{localStorage.removeItem('thabat.ico')}catch(e){}return}
  try{const c=JSON.parse(localStorage.getItem('thabat.ico')||'null');if(c&&c.c===col&&c.a){ticoSet(c.a,c.b);return}}catch(e){}
  const l=document.querySelector('link[rel=icon][sizes="192x192"]');if(!l)return;const src=l.getAttribute('data-o')||l.getAttribute('href'),my=++ticoN,im=new Image();
  im.onload=()=>{if(my!==ticoN)return;const W=im.naturalWidth||192,H=im.naturalHeight||192,cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const x=cv.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,W,H),p=d.data,A=[1,3,5].map(i=>parseInt(col.substr(i,2),16));
    /* a pixel = grey + f·yellow (f = its colour strength against the logo's yellow); it becomes grey + f·theme colour, so the soft edges stay soft */
    for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),c=mx-mn;if(c<14||b>g||b>r)continue;
      const f=Math.min(1,c/253);for(let k=0;k<3;k++)p[i+k]=Math.min(255,Math.round(mn+f*A[k]))}
    x.putImageData(d,0,0);const s=document.createElement('canvas');s.width=s.height=32;const y=s.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(cv,0,0,32,32);
    const a=cv.toDataURL('image/png'),b2=s.toDataURL('image/png');ticoSet(a,b2);try{localStorage.setItem('thabat.ico',JSON.stringify({c:col,a:a,b:b2}))}catch(e){}};
  im.src=src}catch(e){console.error(e)}}
{hookFn('applyTheme',()=>applyTheme,f=>{applyTheme=f},'post',function(){setTimeout(ticoPaint,30)})}
/* the app's first applyTheme runs before this part is read: one pass after start-up (the icon kept by head.html is usually already right, then this only compares) */
setTimeout(ticoPaint,1500);
