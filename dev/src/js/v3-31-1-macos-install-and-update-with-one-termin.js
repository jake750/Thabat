/* ============ v3.31.1: macOS — install and update with one Terminal command (files fetched by curl carry no quarantine mark, so Gatekeeper does not block the launchers) ============ */
const MAC_CMD='curl -fsSL https://raw.githubusercontent.com/jake750/Thabat/main/dev/mac/install.sh | bash';
/* 3.186: Linux installs and updates the same way, with its own script (dev/linux/install.sh, Thabat-Linux.zip) */
const LINUX_CMD='curl -fsSL https://raw.githubusercontent.com/jake750/Thabat/main/dev/linux/install.sh | bash';
function deskCmd(){return LINUX?LINUX_CMD:MAC_CMD}
function macUpdHelp(L){const k=x=>t((LINUX&&x!=='s2'?'lnx.':'mac.')+x),cmd=deskCmd();openInfo((LINUX?'🖥 ':'🍎 ')+k('t'),`<p>${k('sub')}</p><ol class="machow"><li>${k('s1')}</li><li>${k('s2')}</li><li>${k('s3')}</li></ol>
  <div class="maccmd"><code dir="ltr" id="macCmd">${esc(cmd)}</code><button class="btn sm pri" id="macCopy">📋 ${t('mac.copy')}</button></div><p class="muted">${k('note')}</p>${L?`<button class="link" id="macZip">${t('mac.zip')}</button>`:''}`);
  $('#macCopy').onclick=async()=>{try{await navigator.clipboard.writeText(cmd);toast(t('mac.copied'))}catch(e){const r=document.createRange();r.selectNodeContents($('#macCmd'));const s=getSelection();s.removeAllRanges();s.addRange(r)}};
  const z=$('#macZip');if(z)z.onclick=()=>openExt((LINUX?L.linux:L.mac)||L.page)}
{const _ua=updApply;updApply=async function(L,...a){if(MAC){macUpdHelp(L);return}return _ua(L,...a)}}

