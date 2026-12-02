/* ============ v3.31.1: macOS — install and update with one Terminal command (files fetched by curl carry no quarantine mark, so Gatekeeper does not block the launchers) ============ */
const MAC_CMD='curl -fsSL https://raw.githubusercontent.com/jake750/Thabat/main/dev/mac/install.sh | bash';
/* 3.186: Linux installs and updates the same way, with its own script (dev/linux/install.sh, Thabat-Linux.zip) */
const LINUX_CMD='curl -fsSL https://raw.githubusercontent.com/jake750/Thabat/main/dev/linux/install.sh | bash';
function deskCmd(){return LINUX?LINUX_CMD:MAC_CMD}
function macUpdHelp(L){const k=x=>t((LINUX&&x!=='s2'?'lnx.':'mac.')+x),cmd=deskCmd();openInfo((LINUX?'🖥 ':'🍎 ')+k('t'),`<p>${k('sub')}</p><ol class="machow"><li>${k('s1')}</li><li>${k('s2')}</li><li>${k('s3')}</li></ol>
  <div class="maccmd"><code dir="ltr" id="macCmd">${esc(cmd)}</code><button class="btn sm pri" id="macCopy">📋 ${t('mac.copy')}</button></div><p class="muted">${k('note')}</p>${L?`<button class="link" id="macZip">${t('mac.zip')}</button>`:''}`);
  $('#macCopy').onclick=async()=>{try{await navigator.clipboard.writeText(cmd);toast(t('mac.copied'))}catch(e){const r=document.createRange();r.selectNodeContents($('#macCmd'));const s=getSelection();s.removeAllRanges();s.addRange(r)}};
  const z=$('#macZip');if(z)z.onclick=()=>openExt((LINUX?L.linux:L.mac)||L.page)}
/* 3.187: Linux and the Mac have a helper too: thabat-helper.py, started by Thabat.sh / Thabat.command when Python 3 is there.
   When it answers, PYH turns on what 3.186 hid on these systems: Mawaqit, «Update now», link downloads, LAN transfer and start at sign-in.
   Without it everything stays as in 3.186. The helper exits about 30 minutes after the last request, so the page says it is open. */
function tD(k,...a){if(MAC){const x='dsk.'+k+(LINUX?'.l':'.m');if(I18N.en[x]!=null)return t(x,...a);if(I18N.en['dsk.'+k]!=null)return t('dsk.'+k,...a)}return t(k,...a)}
async function pyhProbe(){if(!MAC)return false;const was=PYH;let j=null;
  try{const c=new AbortController(),tm=setTimeout(()=>c.abort(),1500);const r=await fetch(HELPER+'/ping',{cache:'no-store',signal:c.signal});clearTimeout(tm);if(r.ok)j=await r.json()}catch(e){}
  PYH=!!(j&&j.ok&&j.os);document.documentElement.classList.toggle('pyh',PYH);if(PYH!==was){try{renderSettings()}catch(e){}if(PYH)barPush()}return PYH}
/* (9) the next prayer in the top bar (GNOME extension / KDE widget from the Linux installer): today's and tomorrow's times go to bar.json */
let BAR_LAST='';
async function barPush(){if(!LINUX||!PYH||S._demo)return;try{const out=[];for(let d=0;d<2;d++){const pt=prayerTimes(addDays(new Date(),d));PRAYERS.forEach(k=>{if(k!=='sunrise'&&pt[k])out.push([t('pr.'+k),Math.round(pt[k]),fmtP(pt[k])])})}
  const js=JSON.stringify({v:1,lang:LANG,open:t('dsk.barOpen'),next:t('dsk.barNext'),p:out});if(js===BAR_LAST)return;
  const r=await fetch(HELPER+'/bar?d='+btoa(unescape(encodeURIComponent(js))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),{cache:'no-store'});if(r.ok)BAR_LAST=js}catch(e){}}
if(MAC){[700,3000,9000].forEach(ms=>setTimeout(()=>{if(!PYH)pyhProbe()},ms));
  setInterval(()=>{if(!PYH){pyhProbe();return}fetch(HELPER+'/alive',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;barPush()}).catch(()=>pyhProbe())},240000)}
{const _ua=updApply;updApply=async function(L,...a){if(MAC&&!PYH){macUpdHelp(L);return}return _ua(L,...a)}}

