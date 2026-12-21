# 3.231: pages kept laid out / not drawn again (js/v3-231-0-pages.js): after each change made elsewhere, a page opened from the bar must show exactly
# what a fresh drawing of it shows.   python dev/pagetest.py [--file built.html] [--data backup.json]     exit code 1 when a check fails
import argparse, pathlib, sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
ROOT = pathlib.Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser(); a.add_argument('--file', default=str(ROOT / 'Thabat/Thabat.html')); a.add_argument('--data'); a = a.parse_args()
fails = 0
def ck(name, ok, info=''):
    global fails
    fails += not ok; print(('ok   ' if ok else 'FAIL ') + name, '' if ok else info)
OPEN = """async v=>{nbtGo(v);await new Promise(r=>setTimeout(r,650));if(curView()!==v)throw new Error('not open: '+v)}"""
# the page's words now, and after drawing it again
SAME = """async v=>{const T=()=>{const c=document.querySelector('#v-'+v).cloneNode(true);c.querySelectorAll('script,style,.pgt,[hidden],input~small,label small').forEach(e=>e.remove());return c.textContent.replace(/\\s+/g,' ').trim()};
 const a=T();({cal:renderCal,brief:renderBrief,boards:renderBoardsView,set:renderSettings,quran:()=>{renderQuran()},lib:renderLib,today:renderToday})[v]();await new Promise(r=>setTimeout(r,v==='quran'?1500:500));const b=T();if(a===b)return'';let i=0;while(a[i]===b[i])i++;return'shown «'+a.slice(Math.max(0,i-30),i+50)+'» fresh «'+b.slice(Math.max(0,i-30),i+50)+'»'}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 411, 'height': 860}, is_mobile=True, has_touch=True, locale='ar')
    ctx.add_init_script("try{localStorage.setItem('thabat.perf','full')}catch(e){}")   # a tier chosen by measuring would change half way on a busy PC
    ctx.route('**/127.0.0.1:478*/**', lambda r: r.abort()); ctx.route('http://localhost:478*/**', lambda r: r.abort())
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(pathlib.Path(a.file).resolve().as_uri() + '?navtest=1'); pg.wait_for_function('typeof S==="object"&&document.querySelector(".view.on")', timeout=30000)
    if a.data: pg.evaluate('d=>{S=deepMerge(structuredClone(DEF),JSON.parse(d))}', pathlib.Path(a.data).read_text(encoding='utf-8'))
    pg.evaluate("S.welcomed=S.setupDone=S.tourDone=true;S.settings.tipsOff=true;S.settings.zoom=1;S.timer={...structuredClone(DEF.timer)};renderAll();document.querySelectorAll('.modal.on').forEach(e=>e.classList.remove('on'));window.DR={};for(const [k,g,s] of [['brief',()=>renderBrief,f=>{renderBrief=f}],['boards',()=>renderBoardsView,f=>{renderBoardsView=f}],['set',()=>renderSettings,f=>{renderSettings=f}],['cal',()=>renderCal,f=>{renderCal=f}],['lib',()=>renderLib,f=>{renderLib=f}],['quran',()=>renderQuran,f=>{renderQuran=f}]])hookFn(k+'_t',g,s,'post',()=>{DR[k]=(DR[k]||0)+1});setInterval(()=>$$('.modal.on').forEach(m=>m.classList.remove('on')),300);vkpUsed=()=>[];libLoad=async()=>{};lkCountScan=()=>{};lkCount=()=>{};0")
    pg.evaluate("async()=>{let n=-1,q=0;for(let i=0;i<40&&q<5;i++){q=n===VKP.n?q+1:0;n=VKP.n;await new Promise(r=>setTimeout(r,600))}}")   # the start's own saves are over
    go = lambda v: pg.evaluate(OPEN, v); drawn = lambda v: pg.evaluate('v=>DR[v]||0', v)
    V = ['brief', 'cal', 'boards', 'set', 'quran', 'lib']
    for v in (V + ['today']) * 2: go(v)
    pg.wait_for_timeout(900); WHY = "v=>{const m=SEC[v],a=m.sig.split('|'),b=secSig(v).split('|');return a.map((x,i)=>x===b[i]?0:x.slice(0,120)+' => '+String(b[i]).slice(0,120)).filter(Boolean).join(' ; ')}"
    for _ in range(4):   # a save of the app's own in the middle (weather, a reminder) rightly draws the pages again: then count another round
        n = {v: drawn(v) for v in V}; why = {}; c0 = pg.evaluate('VKP.n')
        for v in V: why[v] = pg.evaluate(WHY, v); go(v)
        if pg.evaluate('VKP.n') == c0: break
        print('     (a save in the middle, once more)')
    for v in V: ck(f'{v}: opened again without drawing it', drawn(v) == n[v], f'{n[v]} -> {drawn(v)} {why[v]}')
    ck('pages that are not open are kept, take no room and cannot be touched', pg.evaluate("(()=>{const h=$$('.view:not(.on)');return h.filter(e=>e.classList.contains('vkeep')).length>=6&&h.every(e=>e.getBoundingClientRect().height===0)&&$('main').scrollHeight<=Math.max($('main').clientHeight,$('.view.on').scrollHeight+260)})()"))
    # changes made on another page, then the page from the bar
    CH = [('a task done today', "{const d=day(todayKey());d.tasks.push({id:uid(),text:'اختبار مهمة',done:true,doneAt:Date.now(),created:Date.now()});save();renderTasks()}", ['brief', 'cal']),
          ('a focus session', "{const n=Date.now();addSession(S.settings.categories[0].id,n-3e6,n-6e4);save()}", ['brief', 'cal']),
          ('a prayer logged', "plSet(todayKey(),'fajr','on')", ['brief']),
          ('a note written', "{S.notes.unshift({id:uid(),title:'ملاحظة اختبار',text:'نص',created:Date.now(),updated:Date.now(),day:todayKey(),tags:[]});save()}", ['boards', 'cal']),
          ('Quran pages read', "{const q=qDay(todayKey());q.read=(q.read||0)+3;save()}", ['quran', 'brief']),
          ('the goal changed', "S.settings.goalHours=5;save()", ['brief', 'set', 'cal']),
          ('another riwaya', "S.quran.riwaya=S.quran.riwaya==='hafs'?'warsh':'hafs';S.quran.riwaya='hafs';save()", ['quran', 'set']),
          ('data that came from another device', "S.settings.goalHours=7;S.notes=S.notes.slice(1);renderAll()", ['brief', 'boards', 'set'])]
    for name, js, vs in CH:
        go('today'); pg.evaluate(js); pg.wait_for_timeout(150)
        for v in vs:
            go(v); pg.wait_for_timeout(1200 if v == 'quran' else 0); d = pg.evaluate(SAME, v); ck(f'{name}: {v} is up to date', not d, d)
    # a change of look while pages are kept: the colours are the new ones at once
    for v in V: go(v)
    go('today'); pg.evaluate("S.settings.mode=document.documentElement.classList.contains('mode-light')?'dark':'light';save();applyTheme()")
    ck('a change of look drops the kept pages', pg.evaluate("$$('.view.vkeep').length") == 0)
    for v in ('brief', 'cal', 'set'):
        go(v); c = "v=>{document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});return[...document.querySelectorAll('#v-'+v+' *')].slice(0,400).map(e=>getComputedStyle(e).color+getComputedStyle(e).backgroundColor).join()}"
        x = pg.evaluate(c, v); go('today'); go(v); ck(f'the new look on {v}', x == pg.evaluate(c, v))
    # the Quran: turning a page, leaving, coming back: the same page, not drawn again
    go('quran'); pg.evaluate("qGo?qGo(1):0") if pg.evaluate("typeof qGo==='function'") else None; pg.wait_for_timeout(700)
    p = pg.evaluate("[S.quran.pv,S.quran.view]"); k = drawn('quran'); go('today'); go('quran')
    ck('the Quran opens on the same page, not drawn again', pg.evaluate("[S.quran.pv,S.quran.view]") == p and drawn('quran') == k, f'{k} -> {drawn("quran")}')
    # the place in a long page is kept as before; a button elsewhere that opens a page still draws it
    # (the title above can change its height, the number of pixels scrolled with it: what counts is where the content stands)
    TOP = "Math.round($('#bTiles').getBoundingClientRect().top)"; go('brief'); pg.evaluate("$('main').scrollTop=500"); pg.wait_for_timeout(500); y = pg.evaluate(TOP); go('today'); go('brief'); pg.wait_for_timeout(300); ck('the place in the page is kept', abs(pg.evaluate(TOP) - y) < 4, f'{y} -> {pg.evaluate(TOP)}')
    go('today'); k = drawn('brief'); pg.evaluate("showView('brief')"); pg.wait_for_timeout(300); ck('a button elsewhere that opens the summary draws it', drawn('brief') == k + 1)
    # the preparation while idle: only used pages, only when quiet, and a prepared page is up to date
    go('today'); pg.evaluate("vkpUsed=()=>['brief','cal','boards'];S.settings.goalHours=6;VKP.at=performance.now();save()"); pg.wait_for_timeout(1600); ck('not while someone is touching the app', pg.evaluate("vkpStale('brief')"))
    P = "['brief','cal','boards'].every(v=>!vkpStale(v)&&$('#v-'+v).classList.contains('vkeep'))"
    try: pg.wait_for_function(P, timeout=15000)
    except Exception: pass
    ck('prepared once it is quiet', pg.evaluate(P), pg.evaluate("['brief','cal','boards'].map(v=>vkpStale(v)+' '+$('#v-'+v).className)"))
    ck('the open page did not change', pg.evaluate("curView()") == 'today'); k = drawn('brief'); go('brief'); d = pg.evaluate(SAME, 'brief'); ck('a prepared page is up to date', not d, d)
    ck('no errors', not errs, errs[:4]); b.close()
print('failed' if fails else 'passed', fails or ''); sys.exit(1 if fails else 0)
