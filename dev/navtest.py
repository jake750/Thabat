# 3.230: the phone's bottom bar (js/v3-228-0-nav-morph.js: gathers into a circle at its start corner) in a real Chromium at full frame rate; 3.229: its long-press shortcuts (v3-229-0-nav-shortcuts.js, cases short shortlt).
#   python dev/navtest.py [case ...]     cases: motion views en light lite rm zoom edge pc short shortlt (default: all, three at a time in separate processes: more starves the frames)
# Writes pictures to --out (default dev/_navtest, not committed) and prints one line per check; exit code 1 when a check fails.
import json, pathlib, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
ALL = ['motion', 'views', 'en', 'light', 'lite', 'rm', 'zoom', 'edge', 'pc', 'short', 'shortlt']
args = sys.argv[1:]
OUT = pathlib.Path(args[args.index('--out') + 1]) if '--out' in args else ROOT / 'dev/_navtest'
cases = [a for a in args if a in ALL] or ALL
if len(cases) > 1:
    OUT.mkdir(parents=True, exist_ok=True)
    from concurrent.futures import ThreadPoolExecutor
    one = lambda c: (c, subprocess.run([sys.executable, __file__, c, '--out', str(OUT)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8', timeout=170))
    bad = 0
    with ThreadPoolExecutor(3) as ex:
        for c, p in ex.map(one, cases): print(f'== {c}\n{p.stdout.rstrip()}' + ('\nFAIL the case stopped before its end' if 'Traceback' in p.stdout else '')); bad |= p.returncode
    sys.exit(1 if bad else 0)
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
CASE = cases[0]; OUT.mkdir(parents=True, exist_ok=True); fails = 0
def ck(name, ok, info=''):
    global fails
    fails += not ok; print(('ok   ' if ok else 'FAIL ') + name, info)
JS = r'''window.WMAX=0;(function w(){if(document.scrollingElement)WMAX=Math.max(WMAX,document.scrollingElement.scrollWidth,innerWidth);requestAnimationFrame(w)})();window.NT={bar(){return{getBoundingClientRect(){const a=document.querySelector('.navpill').getBoundingClientRect();if(!NVC.m)return a;const b=document.querySelector('.nvw').getBoundingClientRect(),l=Math.max(a.left,b.left),r=Math.min(a.right,b.right);return{left:l,right:r,width:r-l,height:a.height,top:a.top,bottom:a.bottom,x:l,y:a.top}}}},sl:ms=>new Promise(r=>setTimeout(r,ms)),
 snap(){const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return[b.x,b.y,b.width,b.height].map(v=>Math.round(v*10)/10)};const p=document.querySelector('.navpill');
  return{pill:r(p),set:r(document.querySelector('.navset')),ind:r(document.querySelector('#l15Nav')),btn:[...p.querySelectorAll('.navbtn')].map(r),sty:[p,document.querySelector('nav.side'),document.querySelector('.navset'),...p.querySelectorAll('.navbtn')].map(e=>e.getAttribute('style')||'').join('')}},
 go(y){const m=document.querySelector('main'),a=m.scrollTop;let i=0;const f=()=>{m.dispatchEvent(new Event('wheel'));m.scrollTop=a+(y-a)*++i/6;NT.busy=i<6;if(i<6)setTimeout(f,16)};f()},
 idle(){return!NT.busy&&!NVC.an&&!NVI.an&&!document.getAnimations().some(a=>a.playState==='running'&&a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('nav.side'))},
 curve(on){const o=[];nvcSet(on);const p=NT.bar(),A=NVC.an;if(!A){const b=p.getBoundingClientRect();return[[0,b.width,b.height,b.left+b.width/2,0,0,b.bottom]]}A.forEach(a=>a.pause());for(let i=0;i<NVC.path.length;i++){A.forEach(a=>{a.currentTime=i*1000/60});const b=p.getBoundingClientRect();o.push([i/60*1000,b.width,b.height,b.left+b.width/2,0,0,b.bottom])}A.forEach(a=>a.finish());return o},
 frames(on){const o=[];nvcSet(on);const A=NVC.an;if(!A)return o;A.forEach(a=>a.pause());const st=document.querySelector('.navset'),P=document.querySelector('.navpill');
  for(let i=0;i<NVC.path.length;i++){A.forEach(a=>{a.currentTime=i*1000/60});const g=NT.bar().getBoundingClientRect(),q=P.getBoundingClientRect(),sr=st&&+getComputedStyle(st).opacity>.05?st.getBoundingClientRect():null;
   const bs=[...document.querySelectorAll('.navpill .navbtn')].filter(b=>+getComputedStyle(b).opacity>.12).map(b=>{const l=b.querySelector('span'),on=b.classList.contains('on'),r=on&&+getComputedStyle(l).opacity<.12?b.querySelector('svg').getBoundingClientRect():l.getBoundingClientRect();return[Math.max(q.left,r.left),Math.min(q.right,r.right)]}).filter(b=>b[1]-b[0]>1);
   o.push([g.left,g.right,g.height,sr?[sr.left,sr.right]:null,bs])}A.forEach(a=>a.finish());return o},
 rec(ms,fn){return new Promise(res=>{const o=[],t0=performance.now(),i=document.querySelector('#l15Nav');fn();const f=()=>{const t=performance.now()-t0,b=NT.bar().getBoundingClientRect(),d=i.getBoundingClientRect();o.push([+t.toFixed(1),+b.width.toFixed(1),+b.height.toFixed(1),+(b.left+b.width/2).toFixed(1),+d.left.toFixed(1),+d.right.toFixed(1),+b.bottom.toFixed(1)]);t<ms?requestAnimationFrame(f):res(o)};requestAnimationFrame(f)})}};'''
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'])
    pc = CASE == 'pc'
    ctx = b.new_context(viewport={'width': 1536, 'height': 832} if pc else {'width': 411, 'height': 860}, device_scale_factor=1.25 if pc else 2, is_mobile=not pc, has_touch=not pc, locale='ar')
    ctx.route('**/127.0.0.1:478*/**', lambda r: r.abort()); ctx.route('http://localhost:478*/**', lambda r: r.abort())
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(JS + "localStorage.setItem('thabat.ptour',JSON.stringify({today:1,quran:1,cal:1,brief:1,boards:1,lib:1,set:1}));localStorage.setItem('thabat.perf','%s');" % ('full' if CASE == 'motion' else 'lite' if CASE == 'lite' else 'auto'))
    pg.goto((ROOT / 'Thabat/Thabat.html').as_uri() + '?navtest=1', wait_until='load')
    pg.wait_for_function('typeof S==="object"&&typeof showView==="function"&&document.querySelector(".view.on")', timeout=60000); pg.wait_for_timeout(2500)
    pg.evaluate("S.welcomed=S.setupDone=S.tourDone=true;S.settings.lang='%s';S.settings.mode='%s';LANG=S.settings.lang;applyI18n();renderAll();try{applyTheme()}catch(e){};document.querySelectorAll('.modal.on').forEach(e=>e.classList.remove('on'))" % ('en' if CASE in ('en', 'shortlt') else 'ar', 'light' if CASE in ('light', 'shortlt') else 'dark'))
    if CASE == 'zoom': pg.evaluate("S.settings.zoom=1.2;applyLook2()")
    pg.add_style_tag(content='body>:not(.app):not(#aurora):not(.fab):not(#l15Nav):not(.nlp){display:none!important}')   # welcome windows and tours open by themselves and catch the taps
    if CASE == 'rm': pg.evaluate("document.documentElement.classList.add('rmotion')")
    if CASE == 'edge': pg.evaluate("document.documentElement.classList.add('nvs-edge')")
    pg.wait_for_timeout(900)
    shot = lambda n: pg.screenshot(path=str(OUT / f'{CASE}-{n}.png'))
    def settle(more='true'):
        pg.wait_for_timeout(250)
        try: pg.wait_for_function(f'({more})&&NT.idle()', timeout=6000)
        except Exception: ck('settles: ' + more, False, pg.evaluate("({on:NVC.on,m:NVC.m,x:NVC.x,an2:[!!NVC.an,!!NVI.an],top:document.querySelector('main').scrollTop,an:document.getAnimations().filter(a=>a.playState==='running'&&a.effect.target&&a.effect.target.closest('nav.side')).map(a=>a.effect.target.className+'|'+(a.animationName||a.transitionProperty||a.id)+'|'+a.currentTime)})"))
        return pg.evaluate('NT.snap()')
    rest = pg.evaluate('NT.snap()')
    if CASE == 'pc':
        pg.evaluate("NT.go(500)"); pg.wait_for_timeout(700); s = pg.evaluate('NT.snap()')
        ck('PC rail does not move on scroll', s['pill'] == rest['pill'] and not pg.evaluate('NVC.m'), s['pill'])
        ck('PC main keeps its padding', pg.evaluate("getComputedStyle(document.querySelector('main')).paddingBottom") == '24px')
        pg.evaluate("showView('cal')"); pg.wait_for_timeout(1200); s = pg.evaluate('NT.snap()'); on = pg.evaluate("[...document.querySelectorAll('.navpill .navbtn')].findIndex(b=>b.classList.contains('on'))")
        bb = pg.evaluate("(()=>{const b=document.querySelector('nav.side .navbtn[data-v=\"quran\"]').getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]})()"); pg.mouse.move(*bb); pg.mouse.down(); pg.wait_for_timeout(600); pg.mouse.up(); pg.wait_for_timeout(300)
        ck('PC rail: no shortcuts panel', pg.evaluate("!document.querySelector('.nlp')"))
        ck('PC highlight sits on the new page', all(abs(a - c) < 1.5 for a, c in zip(s['ind'], s['btn'][on])), (s['ind'], s['btn'][on])); shot('rail')
        pg.set_viewport_size({'width': 600, 'height': 832}); pg.wait_for_timeout(500); pg.evaluate("showView('today')"); pg.wait_for_timeout(900); pg.evaluate("NT.go(600)"); pg.wait_for_timeout(1200); n = pg.evaluate('NVC.on')
        pg.set_viewport_size({'width': 1536, 'height': 832}); pg.wait_for_timeout(700); s = pg.evaluate('NT.snap()')
        ck('a narrow PC window gets the pill, a wide one gets its rail back', n and s['pill'] == rest['pill'] and not s['sty'] and pg.evaluate("getComputedStyle(document.querySelector('.nvw')).display") == 'none', (n, s['pill'], s['sty'][:200]))
    elif CASE in ('short', 'shortlt'):
        cdp = ctx.new_cdp_session(pg)
        def touch(kind, x=0, y=0): cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x, 'y': y}]})
        def btn(v): return pg.evaluate("v=>{const b=document.querySelector(`nav.side.flt .navbtn[data-v=\"${v}\"]`).getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]}", v)
        def hold(v, ms=520): x, y = btn(v); touch('touchStart', x, y); pg.wait_for_timeout(ms); return x, y
        def rows(): return pg.evaluate("[...document.querySelectorAll('.nlp .nlpit')].map(e=>{const b=e.getBoundingClientRect();return{t:e.textContent,x:b.left+b.width/2,y:b.top+b.height/2,hi:e.classList.contains('hi')}})")
        gone = lambda: pg.wait_for_function("!document.querySelector('.nlp')", timeout=3000)
        bad = pg.evaluate("['today','quran','cal','brief','boards','lib','set'].map(v=>[v,nlpItems(v)]).filter(([v,L])=>L.length<(v==='lib'?1:2)||L.some(x=>/^nlp[.]/.test(x.l)||typeof x.run!=='function')).map(([v])=>v)")
        ck('every page has its shortcuts, all strings found', not bad, bad)
        x, y = hold('today'); top0 = pg.evaluate("document.querySelector('main').scrollTop")
        ck('holding opens the panel, the page stays', pg.evaluate("!!document.querySelector('.nlp')&&curView()==='today'&&document.querySelector('nav.side.flt .navbtn[data-v=\"today\"]').getAttribute('aria-expanded')==='true'"))
        pg.wait_for_timeout(700); shot('open-today')
        pb = pg.evaluate("(()=>{const p=document.querySelector('.nlp').getBoundingClientRect(),n=document.querySelector('.navpill').getBoundingClientRect();return[p.left,p.right,p.bottom,n.top,p.top]})()")
        ck('the panel stays on the screen, above the bar', pb[0] >= 9.5 and pb[1] <= 401.5 and pb[2] <= pb[3] - 4 and pb[4] > 40, pb)
        R = rows(); tx, ty = R[1]['x'], R[1]['y']
        for k in range(1, 9): touch('touchMove', x + (tx - x) * k / 8, y + (ty - y) * k / 8); pg.wait_for_timeout(16)
        ck('sliding the finger marks the row under it', rows()[1]['hi'] and not rows()[0]['hi'])
        ck('the held finger does not scroll the page', pg.evaluate("document.querySelector('main').scrollTop") == top0)
        touch('touchEnd'); pg.wait_for_timeout(400)
        ck('letting go on a row runs it (new task: the task box has the focus)', pg.evaluate("document.activeElement&&document.activeElement.id==='taskIn'"), pg.evaluate("document.activeElement&&(document.activeElement.id||document.activeElement.className)"))
        gone(); pg.evaluate("document.activeElement.blur()")
        hold('quran'); touch('touchEnd'); pg.wait_for_timeout(400)
        ck('letting go on the button keeps it open and does not open the page', pg.evaluate("!!document.querySelector('.nlp')&&curView()==='today'"))
        R = rows(); ck('Quran rows', len(R) == 4, [r['t'] for r in R]); shot('open-quran')
        pg.touchscreen.tap(R[1]['x'], R[1]['y']); pg.wait_for_timeout(900)
        ck('a tap on a row runs it (search the mushaf)', pg.evaluate("curView()==='quran'&&!!document.querySelector('#qSrch')&&!document.querySelector('.nlp')"))
        pg.evaluate("document.querySelectorAll('.modal.on').forEach(e=>e.classList.remove('on'));showView('today')"); pg.wait_for_timeout(600)
        x, y = btn('cal'); pg.touchscreen.tap(x, y); pg.wait_for_timeout(700)
        ck('a short tap still opens the page', pg.evaluate("curView()==='cal'&&!document.querySelector('.nlp')"))
        hold('brief'); touch('touchEnd'); pg.wait_for_timeout(300); pg.touchscreen.tap(200, 300); pg.wait_for_timeout(500)
        ck('a tap outside closes it', pg.evaluate("!document.querySelector('.nlp')&&curView()==='cal'"))
        hold('boards'); touch('touchEnd'); pg.wait_for_timeout(300); ok = pg.evaluate("window.thabatBack()"); pg.wait_for_timeout(500)
        ck('Back closes it', ok and pg.evaluate("!document.querySelector('.nlp')&&curView()==='cal'"))
        x, y = hold('set', 200); pg.wait_for_timeout(10); touch('touchMove', x + 30, y - 4); pg.wait_for_timeout(400); touch('touchEnd'); pg.wait_for_timeout(200)
        ck('moving away before the hold is done cancels it', pg.evaluate("!document.querySelector('.nlp')"))
        pg.evaluate("document.querySelector('nav.side.flt .navbtn[data-v=\"lib\"]').focus()"); pg.keyboard.press('Shift+F10'); pg.wait_for_timeout(300)
        ck('the menu key opens it with the first row focused', pg.evaluate("document.activeElement&&document.activeElement.matches('.nlp .nlpit')"))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
        ck('Escape closes it and gives the focus back', pg.evaluate("!document.querySelector('.nlp')&&document.activeElement.dataset.v==='lib'"))
        pg.evaluate("showView('today')"); pg.wait_for_timeout(600); pg.evaluate("NT.go(document.querySelector('main').scrollTop+400)"); settle('NVC.on'); hold('today'); touch('touchEnd'); pg.wait_for_timeout(300)
        ck('the pill is not held open (a tap opens the bar instead)', pg.evaluate("!document.querySelector('.nlp')"))
        pg.evaluate("nvcSet(false)"); settle(); pg.evaluate("document.documentElement.classList.add('rmotion')")
        hold('cal'); n = pg.evaluate("document.querySelector('.nlp').getAnimations({subtree:true}).length"); touch('touchEnd'); pg.wait_for_timeout(300); shot('open-cal-rm')
        ck('less motion: it appears with no animation', n == 0, n)
    elif CASE == 'edge':
        pg.evaluate("NT.go(500)"); pg.wait_for_timeout(700)
        ck('edge bar still slides away', pg.evaluate("document.documentElement.classList.contains('navhide')&&!NVC.m")); shot('hidden')
        pg.evaluate("NT.go(440)"); pg.wait_for_timeout(700)
        ck('edge bar returns', pg.evaluate("!document.documentElement.classList.contains('navhide')") and pg.evaluate('NT.snap()')['pill'] == rest['pill']); shot('back')
    else:
        shot('0-open')
        rest = settle(); hl = next((x for x in rest['btn'] if abs(x[0] - rest['ind'][0]) < 1.5), None)
        ck('the highlight covers its button', hl and all(abs(a - x) < 1.5 for a, x in zip(rest['ind'], hl)), (rest['ind'], rest['btn']))
        nm = pg.evaluate("[...document.querySelectorAll('.navpill .navbtn span')].map(e=>{const r=e.getBoundingClientRect();return[r.left,r.right]}).sort((a,b)=>a[0]-b[0])")
        ck('at rest the names do not touch', all(b[0] - a[1] > 1.5 for a, b in zip(nm, nm[1:])), nm)
        pg.evaluate("NT.go(500)"); settle('NVC.on'); pg.evaluate('nvcLeave()')
        c = pg.evaluate('NT.curve(true)'); shot('1-pill')
        W = [x[1] for x in c]; full, end = rest['pill'][2], W[-1]; d = full - end
        cir = pg.evaluate("(()=>{nvcSet(true);NVC.an&&NVC.an.forEach(a=>a.finish());const r=NT.bar().getBoundingClientRect(),c=e=>{const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]};return{l:r.left,r:r.right,cx:(r.left+r.right)/2,cy:(r.top+r.bottom)/2,fab:c(document.querySelector('#fab')),ic:c(document.querySelector('.navpill .navbtn.on svg')),press:[...document.querySelectorAll('.navpill .navbtn')].filter(b=>getComputedStyle(b).pointerEvents!=='none').length,set:getComputedStyle(document.querySelector('.navset')).pointerEvents,op:+getComputedStyle(document.querySelector('.navset')).opacity}})()"); Z = 1.2 if CASE == 'zoom' else 1
        side = cir['l'] - rest['pill'][0] if CASE == 'en' else cir['r'] - rest['pill'][0] - full
        ck('gathers into a circle at the corner where it starts', abs(end - 52 * Z) < 1.5 and abs(end - c[-1][2]) < 1.5 and abs(side) < 1, (full, end, c[-1][2], side))
        ck('the page icon sits in the middle of the circle', abs(cir['ic'][0] - cir['cx']) < 1.2 and abs(cir['ic'][1] - cir['cy']) < 1.2, (cir['ic'], cir['cx'], cir['cy']))
        ck('the gear and the + leave with the bar and take no taps', cir['op'] < .02 and pg.evaluate("(()=>{const f=document.querySelector('#fab'),c=getComputedStyle(f);return c.opacity==='0'&&c.pointerEvents==='none'})()"), cir['op'])
        if CASE != 'rm':
            t50 = next(x[0] for x in c if x[1] < full - d * .5)
            ck('no bounce: it only gets smaller', all(b <= a + .3 for a, b in zip(W, W[1:]))); ck('half way after about 85 ms', 45 < t50 < 130, f'{t50:.0f} ms')
            ck('never taller than the bar (no squash)', max(x[2] for x in c) <= rest['pill'][3] + .5, max(x[2] for x in c))
        else: ck('reduced motion: no frames between', len({round(w) for w in W}) <= 2, sorted({round(w) for w in W}))
        ck('bottom edge stays put', max(abs(x[6] - rest['pill'][1] - rest['pill'][3]) for x in c) < 1)
        ck('others cannot be pressed', cir['press'] == 1 and cir['set'] == 'none', (cir['press'], cir['set']))
        o = pg.evaluate('NT.curve(false)'); s = settle()
        ck('opens back to exactly the bar it was', s == rest, {k: (s[k], rest[k]) for k in s if s[k] != rest[k]} or ''); shot('2-back')
        if CASE != 'rm':
            ck('opening never goes past the whole bar', max(x[1] for x in o) <= full + .6, max(x[1] for x in o))
            pr = pg.evaluate("(()=>{const o=new Set();for(const on of[true,false]){nvcSet(on);(NVC.an||[]).forEach(a=>a.effect.getKeyframes().forEach(k=>Object.keys(k).forEach(x=>o.add(x))));NVC.an&&NVC.an.forEach(a=>a.finish())}return[...o].filter(x=>!['offset','computedOffset','easing','composite'].includes(x))})()"); settle('!NVC.m')
            ck('only the graphics chip moves it (transform, translate, opacity)', pr and set(pr) <= {'transform', 'translate', 'opacity'}, pr)
            fc = pg.evaluate("(()=>{const f=NT.frames(true);NVC.an&&NVC.an.forEach(a=>a.finish());return f.concat(NT.frames(false))})()"); settle('!NVC.m')
            out = [(round(f[0]), round(f[1])) for f in fc if f[0] < 3.5 or f[1] > 407.5 or (f[3] and (f[3][0] < 3.5 or f[3][1] > 407.5))]
            ck('bar and gear stay on the screen the whole way', fc and not out, out[:4])
            past = [(round(f[0]), round(f[1]), [round(v) for v in b[:2]]) for f in fc for b in f[4] if b[0] < f[0] - .5 or b[1] > f[1] + .5]
            ck('no name shows outside the glass', not past, past[:4])
            pile = [[round(v) for v in a + b] for f in fc for n, a in enumerate(f[4]) for b in f[4][n + 1:] if min(a[1], b[1]) - max(a[0], b[0]) > 1]
            ck('names never sit on each other', not pile, pile[:4])
        # turned round in the middle of the way
        pg.evaluate("(async()=>{const m=document.querySelector('main');NT.go(700);await NT.sl(130);NT.go(640);await NT.sl(90);NT.go(720);await NT.sl(60);NT.go(650)})()"); s = settle('!NVC.m')
        ck('turning round half way ends clean', s == rest)
        pg.evaluate("NT.go(900)"); settle('NVC.on'); shot('3-circle'); pg.touchscreen.tap(cir['cx'], cir['cy']); s = settle('!NVC.m')
        ck('a tap on the circle opens it, same page, same place', s == rest and pg.evaluate("curView()==='today'&&document.querySelector('main').scrollTop>=890"))
        pg.wait_for_timeout(800); pg.evaluate("document.querySelector('main').scrollTop=1300"); pg.wait_for_timeout(500); ck('a page that scrolls itself does not close it', not pg.evaluate('NVC.on'))
        pg.evaluate("NT.go(1500)"); settle('NVC.on')
        pg.evaluate("showView('cal')"); pg.wait_for_timeout(1000); s = settle(); on = pg.evaluate("[...document.querySelectorAll('.navpill .navbtn')].findIndex(b=>b.classList.contains('on'))")
        ck('another page opens the bar, highlight on it', s['pill'] == rest['pill'] and all(abs(a - x) < 1.5 for a, x in zip(s['ind'], s['btn'][on])), (s['ind'], s['btn'][on]))
        n = pg.evaluate("(()=>{const i=document.querySelector('#l15Nav'),o=[];document.querySelectorAll('.navpill .navbtn').forEach(b=>b.classList.toggle('on',b.dataset.v==='today'));l15NavPaint();const A=NVI.an;if(!A){const d=i.getBoundingClientRect();return[[0,0,0,0,d.left,d.right]]}A.forEach(a=>a.pause());for(let k=0;k<NVI.path.length;k++){A[0].currentTime=k*1000/60;const d=i.getBoundingClientRect();o.push([0,0,0,0,d.left,d.right])}A[0].finish();return o})()"); w = [x[5] - x[4] for x in n]; pg.evaluate("showView('today')"); pg.wait_for_timeout(1000); settle()
        if CASE != 'rm': ck('the highlight stretches on its way', max(w) > w[-1] * 1.2, f'{max(w):.0f} from {w[-1]:.0f}')
        pg.evaluate("NT.go(document.querySelector('main').scrollTop+400)"); settle('NVC.on'); pg.set_viewport_size({'width': 380, 'height': 800}); pg.wait_for_timeout(600)
        # lines that wrap anew move the page, and that can gather the bar again (always in English): open it, its size is what counts
        if pg.evaluate('NVC.on'): pg.evaluate('nvcSet(false)'); pg.wait_for_timeout(900)
        ck('a new window size starts again from the whole bar', pg.evaluate('!NVC.m') and abs(pg.evaluate('NT.snap()')['pill'][2] - rest['pill'][2] + 31) < .4 or CASE == 'zoom', (pg.evaluate('NT.snap()')['pill'], rest['pill']))
        pg.set_viewport_size({'width': 411, 'height': 860}); pg.wait_for_timeout(500)
        pg.evaluate("showView('set')"); pg.wait_for_timeout(1000); pg.evaluate("NT.go(document.querySelector('main').scrollTop+500)"); settle('NVC.on'); shot('4-set')
        g = pg.evaluate("(()=>{const s=document.querySelector('.navset'),r=s.getBoundingClientRect();return{op:+getComputedStyle(s).opacity,cx:r.left+r.width/2,cy:r.top+r.height/2,bar:+getComputedStyle(document.querySelector('.nvcbg')).opacity,fab:document.querySelector('#fab').getBoundingClientRect().width}})()")
        ck('on Settings the gear stays and the bar goes', g['op'] == 1 and g['bar'] == 0, g); pg.touchscreen.tap(g['cx'], g['cy']); settle('!NVC.m')
        ck('a tap on the gear brings the bar back', pg.evaluate("curView()==='set'") and pg.evaluate('NT.snap()')['pill'] == rest['pill']); pg.evaluate("showView('today')"); pg.wait_for_timeout(800)
        if CASE == 'views':
            for v in ['quran', 'cal', 'brief', 'boards', 'lib', 'set']:
                pg.evaluate("v=>{showView(v);document.querySelectorAll('.modal.on').forEach(e=>e.classList.remove('on'))}", v); pg.wait_for_timeout(1000); shot(f'v-{v}-top')
                r = pg.evaluate("(async()=>{const m=document.querySelector('main');NT.go(m.scrollHeight);await NT.sl(800);m.scrollTop=1e6;await NT.sl(150);const l=m.scrollTop,kids=[...document.querySelector('.view.on').children].filter(e=>e.offsetHeight&&getComputedStyle(e).position!=='fixed'&&getComputedStyle(e).position!=='absolute');return{top:l,on:NVC.on,end:Math.max(0,...kids.map(e=>e.getBoundingClientRect().bottom)),sw:m.scrollWidth-m.clientWidth}})()"); shot(f'v-{v}-end')
                ck(f'{v}: the last card ends above the bar', r['end'] <= 791, r)
        if CASE in ('motion', 'lite'):     # pictures of the way, stepped by hand
            pg.evaluate("showView('today')"); pg.wait_for_timeout(900)
            for nm, sc, tos in (('close', "NT.go(520);nvcSet(true)", 1), ('open', "nvcSet(false)", 0)):
                pg.evaluate("()=>{%s;window.AN=NVC.an;AN.forEach(a=>a.pause())}" % sc)
                for k in range(9):
                    pg.evaluate("k=>AN.forEach(a=>{a.currentTime=Math.min(a.effect.getTiming().duration-1,(k+1)*2000/60)})", k); pg.screenshot(path=str(OUT / f'{CASE}-{nm}{k}.png'), clip={'x': 0, 'y': 770, 'width': 411, 'height': 90})
                pg.evaluate("AN.forEach(a=>a.finish())"); pg.wait_for_timeout(300)
    ck('the page never got wider than the screen', pg.evaluate('window.WMAX') <= (1536 if pc else 411), pg.evaluate('[window.WMAX,visualViewport.scale]'))
    ck('no script errors', not errs, errs[:3]); b.close()
sys.exit(1 if fails else 0)
