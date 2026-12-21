/* ============ v3.234.0 his message 2026-12-21: «سرّع تجهيز المصحف بعد التشغيل كمان» ============ */
/* The mushaf's text was asked for only when the five other pages were ready (3.232: reading it held the page up and must not meet an early
   tap), so the mushaf was ready last, 2–4 s after the others. Now it is asked for as soon as two pages are ready and 2.5 s have passed:
   the reading itself waits for the disk and the font while the other pages go on, and qrdyRun still steps back after a recent touch.
   Once its words are measured (QRDY.ok) the mushaf takes its place in the order of use like any other page. Also in this release: the pages
   measured are the ones on the screen (S.quran.view, was the khatma's page), the pack is read once, the icon pass skips the mushaf's
   text, and the weather no longer draws the whole day page again when the temperature did not change. */
function vkpPack(){try{if(QRDY.done||VKJ.asked||!vkpEarly()||!VKJ.todo.has('quran')||areaOff('quran'))return;
  if(performance.now()-(window.__thSplT||0)<2500||VKP_V.filter(v=>!vkpStale(v)).length<2)return;
  VKJ.asked=true;clearTimeout(QRDY.t);qrdyIdle(qrdyRun)}catch(e){}}
