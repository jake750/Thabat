/* ============ v3.224.2: the backup guard ============ */
/* An empty window (Thabat opened in another browser profile, or a fresh browser) used to write its empty data over the real
   backups in the folder: thabat-backup.json, today's day file, and a new weekly copy that pushed an old full one out of the 8 kept.
   Now, before writing, the size of this window's data is compared with the largest copy in the folder; when it is under a quarter
   of it (and that copy is over 100 KB) nothing is written, and a banner offers to restore that copy or to overwrite anyway.
   «Overwrite anyway» keeps its time in localStorage (per browser profile): only copies written after it count from then on. */
const BKZ={files:null,t:0,big:null};
function bkzSince(){try{return +localStorage.getItem('thabat.bkzAt')||0}catch(e){return 0}}
async function bkzFiles(){if(BKZ.files&&Date.now()-BKZ.t<6e5)return BKZ.files;let L_=[];try{L_=await k14BkFiles()}catch(e){}BKZ.files=L_;BKZ.t=Date.now();return L_}
/* true = writing is safe */
async function bkzPass(){if(!dirHandle)return true;
  const len=new TextEncoder().encode(JSON.stringify(S)).length,since=bkzSince();
  const big=(await bkzFiles()).filter(f=>f.m>since&&f.s>0).sort((a,b)=>b.s-a.s)[0];
  if(big&&big.s>102400&&len<big.s/4){BKZ.big=big;bkzBanner(true);return false}
  BKZ.big=null;bkzBanner(false);return true}
function bkzBanner(on){let b=$('#bkzBanner');
  if(!on){if(b)b.classList.remove('on');return}
  if(!b){const ref=$('#permBanner');if(!ref)return;ref.insertAdjacentHTML('afterend',`<div class="banner bkzbn" id="bkzBanner" role="alert"><span id="bkzMsg"></span><span class="row"><button class="btn sm pri" id="bkzRs"></button><button class="btn sm" id="bkzKeep"></button></span></div>`);b=$('#bkzBanner');
    $('#bkzRs').onclick=async()=>{const f=BKZ.big;if(!f)return;try{toast(t('k14.reading'));const js=await k14BkRead(f);await k14Preview(js,f.n+' · '+gStr(new Date(f.m)));bkzAfter()}catch(e){toast(t('toast.badFile'))}};
    $('#bkzKeep').onclick=async()=>{if(!confirm(t('bkz.keepQ')))return;try{localStorage.setItem('thabat.bkzAt',String(Date.now()))}catch(e){}BKZ.files=null;bkzBanner(false);await folderBackup(true)}}
  const f=BKZ.big;$('#bkzMsg').textContent=t('bkz.msg',f?k14Sz(f.s)+' · '+gStr(new Date(f.m)):'');$('#bkzRs').textContent=t('bkz.rs');$('#bkzKeep').textContent=t('bkz.keep');b.classList.add('on')}
{const _f=folderBackup;folderBackup=async function(...a){if(dirHandle&&!(await bkzPass()))return;return _f.apply(this,a)}}
{const _w=weeklyBackup;weeklyBackup=async function(...a){if(dirHandle&&!(await bkzPass()))return false;return _w.apply(this,a)}}
/* the restore window: once «replace» or «merge» is pressed, check again, so the banner leaves and the folder is brought up to date */
function bkzAfter(){const box=$('#infoBox');if(!box||box.bkz)return;box.bkz=1;box.addEventListener('click',e=>{if(BKZ.big&&e.target.closest('button'))setTimeout(()=>{BKZ.files=null;folderBackup(true)},800)})}
