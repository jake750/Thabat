# Build Thabat/Thabat.html from the parts in dev/src/ (fills in the large inline assets kept out of the source)
import json,os
D=os.path.dirname(os.path.abspath(__file__))
import sys;sys.path.insert(0,D);import srcparts
s=srcparts.join();open(D+'/src.html','w',encoding='utf-8',newline='').write(s)   # dev/src.html is a generated copy
sys.path.insert(0,D+'/i18n');import mkpacks
LG=mkpacks.build()   # 3.171: language files and the LANGS list
assert s.count('__LANGS__')==1;s=s.replace('__LANGS__',json.dumps(LG,ensure_ascii=False,separators=(',',':')))
for k,v in json.load(open(D+'/placeholders.json',encoding='utf-8')).items():
    assert s.count(k)==1,k; s=s.replace(k,v)
# 3.223 (start list 1): IBM Plex Sans Arabic inside the page (dev/fonts: the woff2 files Google Fonts serves, plex.css = their @font-face rules; licence in data/LICENSE-IBM-Plex.txt)
import re,base64
def plexCss():
    css=open(D+'/fonts/plex.css',encoding='utf-8').read();out=[]
    for sub,b in re.findall(r'/\* ([a-z-]+) \*/\s*@font-face\s*\{(.*?)\}',css,flags=re.S):
        w=re.search(r'font-weight:\s*(\d+)',b).group(1);ur=re.search(r'unicode-range:\s*([^;]+);',b).group(1).strip()
        data=base64.b64encode(open(f'{D}/fonts/plex-arabic-{w}-{sub}.woff2','rb').read()).decode()
        out.append(f"@font-face{{font-family:'IBM Plex Sans Arabic';font-style:normal;font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{data}) format('woff2');unicode-range:{ur}}}")
    return ''.join(out)
assert s.count('__PLEX_FONT__')==1;s=s.replace('__PLEX_FONT__',plexCss())
# 3.223 (start list 6): no comments in the built page (dev/src.html keeps them; THABAT_KEEP_COMMENTS=1 keeps them here too)
if not os.environ.get('THABAT_KEEP_COMMENTS'):
    import stripcomments
    i=s.index('<script type="text/x-thabat" id="thMain">');j=s.index('>',i)+1;k=s.index('</script>',j)
    sty=lambda h:re.sub(r'(<style[^>]*>)(.*?)(</style>)',lambda m:m.group(1)+stripcomments.css(m.group(2))+m.group(3),h,flags=re.S)   # page style sheets only, not the ones inside the app's code
    s=sty(s[:j])+stripcomments.js(s[j:k])+sty(s[k:])
open(os.path.join(D,'..','Thabat','Thabat.html'),'w',encoding='utf-8',newline='').write(s)
import shutil
for n in os.listdir(D+'/data'):
    for dst in (os.path.join(D,'..','Thabat',n),os.path.join(D,'..',n)):shutil.copy(os.path.join(D,'data',n),dst)
print('built',len(s))
