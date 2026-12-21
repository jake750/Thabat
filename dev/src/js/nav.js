/* ============ nav ============ */
function curView(){const v=$('.view.on');return v?v.id.slice(2):'today'}
function showView(v){$('main').scrollTop=0;$$('.navbtn').forEach(x=>x.classList.toggle('on',x.dataset.v===v));$$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
  if(v==='quran')secRender('quran');if(v==='cal')secRender('cal');if(v==='brief'||v==='boards'||v==='set')secRender(v);}
/* opening a section draws it; 3.183 skips the redraw when nothing it shows has changed */
function secRender(v){if(v==='brief')renderBrief();if(v==='boards')renderBoardsView();if(v==='set')renderSettings()}
$$('.navbtn').forEach(b=>b.onclick=()=>showView(b.dataset.v));
function setLang(l){LANG=l;S.settings.lang=l;save();applyI18n();renderAll();}

