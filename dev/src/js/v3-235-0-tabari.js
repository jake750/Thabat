/* ============ v3.235.0 his message 2026-12-22: Tafsir al-Tabari in the place of Tafsir al-Jalalayn ============ */
/* The text comes with the app (tafsir/tabari/NNN.js, 114 files made by dev/mktafsir.py from the source the app already read online, QUL data
   in spa5k/tafsir_api); an install updated only by its page has no such folder and still reads it online, then keeps it (tfsGet).
   TFJ.pk[src] = the source comes with the app (asked once, by its smallest surah)  TFJ.own[src] = surahs saved on this device by the reader.
   A tafsir khatma of al-Jalalayn (S.quran.tfk.jalalayn) stays in the data and is not turned into one of al-Tabari: those pages were not read. */
const TFJ={pk:{},own:{}};
/* one packed surah through its script file; null when it is not there */
function tfsPackRead(s,src){return new Promise(r=>{const sc=document.createElement('script');sc.src='tafsir/'+src+'/'+String(s).padStart(3,'0')+'.js';
  const end=()=>{sc.remove();r((TFS[src]||{})[s]||null)};sc.onload=end;sc.onerror=end;document.head.append(sc)})}
async function tfsPacked(src){if(TFJ.pk[src]==null)TFJ.pk[src]=!!(await tfsPackRead(114,src));return TFJ.pk[src]}
/* 21 ayat (74:46, 76:5, 79:15, 87:14, 92:11, 100:1…) hold only «القول في تأويل قوله تعالى ﴿…﴾»: al-Tabari explains them with the ayah after them.
   They join its entry, so none opens on an empty page. Running it twice changes nothing. */
const TFS_HDR=/^\s*القول في تأويل قوله[^﴿]{0,60}﴿[^﴾]*﴾[\s.:]*$/;
function tfsFix(src,arr){if(src!=='tabari'||!Array.isArray(arr))return arr;
  for(let i=arr.length-1;i>=0;i--){const x=arr[i];if(typeof x!=='string'||x.length>2000||!TFS_HDR.test(x))continue;
    let n=i+1;while(n<arr.length&&arr[n]===i+1)n++;if(n>=arr.length||typeof arr[n]!=='string')continue;
    arr[i]=x.replace(/[\s.:]+$/,'')+'\n\n'+arr[n].trim();arr[n]=i+1;for(let j=n+1;j<arr.length&&arr[j]===n+1;j++)arr[j]=i+1}
  return arr}
/* finds a text that AR_NORM would match, on the text as it is written: al-Tabari is 35 MB, folding all of it for each search took half a minute */
function tfsRx(q){const M='[\\u064B-\\u065F\\u0670\\u0640\\u06D6-\\u06ED]*',C={'ا':'[اأإآٱ]','ه':'[هة]','ي':'[يىئ]','و':'[وؤ]',' ':'[\\s\\u064B-\\u065F\\u0670\\u0640\\u06D6-\\u06ED]+'};
  return new RegExp([...q].map(c=>C[c]||c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join(M),'i')}
/* every choice that named al-Jalalayn names al-Tabari; asked again at each opening because data may arrive from an older device */
function tfsNoJal(){try{const Q=S.quran;if(!Q)return;const J='jalalayn',N='tabari',o=Q.q8;let c=false;
  if(Q.tfsSrc===J){Q.tfsSrc=N;c=true}
  if(Q.tfs2===J){Q.tfs2=Q.tfsSrc===N?'':N;c=true}
  if(Q.tfsLast&&Q.tfsLast.src===J){Q.tfsLast.src=N;c=true}
  if(o&&o.tfr)for(const r in o.tfr)if(o.tfr[r]===J){o.tfr[r]=N;c=true}
  if(o&&Array.isArray(o.tfh)&&o.tfh.includes(J)){o.tfh=o.tfh.filter(k=>k!==J);if(!o.tfh.length)delete o.tfh;c=true}
  if(Q.tfsOff&&Q.tfsOff[J]){delete Q.tfsOff[J];c=true;(async()=>{for(let s=1;s<=114;s++)try{await idbDel('tfs:'+J+':'+s)}catch(e){}})()}
  if(TF.src===J)TF.src=N;if(c)saveQuiet()}catch(e){console.error(e)}}
/* «My mushafs», «ready offline» and the search count a packed tafsir as whole */
{const _c=tfxOffCounts;tfxOffCounts=async function(){const c=await _c();TFJ.own={...c};await Promise.all(tfxMain().map(async k=>{if(await tfsPacked(k))c[k]=114}));return c}}
tfsNoJal();
