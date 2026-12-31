# 3.227: the launcher icon in each theme colour (Android can't recolour an icon at runtime, so each colour is its own
# activity-alias with its own icon; IconSw.java switches between them). Makes res/mipmap-*/ic_fg_<colour>.png and
# res/mipmap-anydpi-v26/ic_launcher_<colour>.xml from ic_fg.png: only the yellow bar is recoloured (same rule as the PC
# favicon, v3-226-0-theme-icon.js: pixel = grey + f*yellow -> grey + f*colour). Colours = COLORS[k].d (dev/src/js/i18n.js, v3-3-health…, v3-66-0…).
# A new colour goes here, in the manifest, in IconSw.K and in AICO_K (v3-227-0-app-icon.js).
#   python dev/android/mkicons.py
import os
from PIL import Image
DA = os.path.dirname(os.path.abspath(__file__))
RES = os.path.join(DA, 'res')
COLORS = {'gold': '#e8b64c', 'orange': '#ff9a3c', 'red': '#ff5e5e', 'pink': '#ff72b8', 'purple': '#ab7dff',
          'darkblue': '#5b86ff', 'lightblue': '#4fcbff', 'green': '#3fd98a',
          'masjid': '#34d399', 'desert': '#e0b07a', 'night': '#a5b4fc', 'ivory': '#d2b27a', 'ink': '#8fb3d9', 'mgold': '#d9b64a'}   # yellow = the original ic_fg

def recolour(im, col):
    A = [int(col[i:i + 2], 16) for i in (1, 3, 5)]
    o = im.copy(); px = o.load()
    for y in range(o.height):
        for x in range(o.width):
            r, g, b, a = px[x, y]
            if not a: continue
            mx, mn = max(r, g, b), min(r, g, b); c = mx - mn
            if c < 14 or b > g or b > r: continue
            f = min(1, c / 253)
            px[x, y] = tuple(min(255, round(mn + f * k)) for k in A) + (a,)
    return o

XML = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/ic_bg"/>
  <foreground android:drawable="@mipmap/ic_fg_%s"/>
</adaptive-icon>
'''

for d in ('mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'):
    src = Image.open(os.path.join(RES, 'mipmap-' + d, 'ic_fg.png')).convert('RGBA')
    for k, col in COLORS.items():
        recolour(src, col).save(os.path.join(RES, 'mipmap-' + d, 'ic_fg_%s.png' % k), optimize=True)
for k in list(COLORS) + ['yellow']:
    open(os.path.join(RES, 'mipmap-anydpi-v26', 'ic_launcher_%s.xml' % k), 'w', encoding='utf-8', newline='\n').write((XML % k).replace('ic_fg_yellow"', 'ic_fg"'))
print('icons made for', ', '.join(COLORS), '+ yellow')
