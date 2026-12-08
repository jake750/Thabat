"""Quran smoke test (3.222): opens the built app headless, goes to the Quran, turns pages both ways,
opens the tools sheet, the search, the settings window and the data window, goes to full screen and back,
and fails if the page throws or logs an error. Never touches his real helper/library servers.

  python dev/qtest.py              # phone 411x860
  python dev/qtest.py --pc         # PC 1536x832 (1920x1040 at 125 %)
  python dev/qtest.py --file dev/src.html --lang en
Exit code 0 = passed, 1 = errors (listed)."""
import argparse, json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
NOISE = ('Failed to load resource', 'ERR_CONNECTION_REFUSED', 'net::ERR_', 'favicon')

STEPS = [
    ('open the Quran', "showView('quran')"),
    ('next pages', "for(let i=0;i<6;i++)qShow(Math.min(604,(S.quran.pv||S.quran.view||1)+1))"),
    ('previous pages', "for(let i=0;i<4;i++)qShow(Math.max(1,(S.quran.pv||S.quran.view||1)-1))"),
    ('jump to the last page', "qShow(604)"),
    ('jump to the first page', "qShow(1)"),
    ('tools sheet', "qbLayout();qbOpen('qbTools')"),
    ('close the sheet', "qbClose()"),
    ('search', "qSearchOpen()"),
    ('close the search', "document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))"),
    ('settings window', "qpdSetOpen('mushaf')"),
    ('close the settings window', "try{qsaClose()}catch(e){};document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))"),
    ('data window', "q8jOpen()"),
    ('close the data window', "document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))"),
    ('full screen', "qFs(true)"),
    ('leave full screen', "qFs(false)"),
    ('statistics tab', "try{qlyStats()}catch(e){}"),
    ('back to Today', "showView('today')"),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--file', default='Thabat/Thabat.html')
    ap.add_argument('--pc', action='store_true')
    ap.add_argument('--lang', default='ar')
    a = ap.parse_args()
    errs = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        vp = {'width': 1536, 'height': 832} if a.pc else {'width': 411, 'height': 860}
        ctx = b.new_context(viewport=vp, is_mobile=not a.pc, has_touch=not a.pc, locale=a.lang)
        ctx.route('**/127.0.0.1:478*/**', lambda r: r.abort())
        ctx.route('http://localhost:478*/**', lambda r: r.abort())
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:300]))
        pg.on('console', lambda m: m.type == 'error' and not any(n in m.text for n in NOISE) and errs.append('console: ' + m.text[:300]))
        pg.add_init_script("window.prompt=()=>null;window.confirm=()=>false;")
        pg.goto((ROOT / a.file).resolve().as_uri() + '?qtest=1', wait_until='load')
        pg.wait_for_function('typeof S==="object"&&typeof showView==="function"&&document.querySelector(".view.on")', timeout=120000)
        pg.wait_for_timeout(1500)
        pg.evaluate("document.querySelectorAll('.modal.on,.praymodal.on').forEach(m=>m.classList.remove('on'));S.welcomed=true;S.setupDone=true;S.tourDone=true;LANG=%s" % json.dumps(a.lang))
        for name, js in STEPS:
            n = len(errs)
            try:
                pg.evaluate('(async()=>{' + js + '})()')
                pg.wait_for_timeout(500)
            except Exception as e:
                errs.append('%s: %s' % (name, str(e)[:300]))
            print(('FAIL ' if len(errs) > n else 'ok   ') + name)
        b.close()
    if errs:
        print('\n%d error(s):' % len(errs))
        for e in errs:
            print(' -', e)
        sys.exit(1)
    print('\npassed')


if __name__ == '__main__':
    main()
