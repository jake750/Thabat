"""Puts a whole tafsir into the packages (3.235: al-Tabari in al-Jalalayn's place).

  python dev/mktafsir.py tabari ar-tafsir-al-tabari --drop jalalayn            packages: Thabat-Windows.zip, Thabat-Mac.zip, android/base.apk
  python dev/mktafsir.py tabari ar-tafsir-al-tabari --into "C:/…/Thabat"       a folder that runs the app (adds tafsir/tabari/, removes nothing)
  python dev/mktafsir.py mukhtasar quranenc:arabic_mokhtasar                    3.236: al-Mukhtasar from its publisher's channel, QuranEnc.com (its terms:
                                                                                unchanged text, the source and its version V1.0.0 named: tfs.src.mukhtasar)
  --json DIR   the source's 114 files already on disk (<surah>.json); otherwise they are downloaded

tafsir/<name>/NNN.js = TAFSIR_CB("<name>",surah,[…]): one text per ayah; a number = «same entry as ayah n» (the source repeats a
shared entry on each of its ayat). Text: spa5k/tafsir_api (QUL data), never changed here; the app joins the entries that hold only the
ayah itself (tfsFix). release.py keeps tafsir/ from the last packages, so this runs once per change; the Linux zip and the rpm follow the Mac zip."""
import argparse, concurrent.futures as cf, json, os, shutil, time, urllib.request, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AY = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6]


def fetch(slug, s, folder):
    if folder:
        return open(os.path.join(folder, f'{s}.json'), encoding='utf-8').read()
    for k in range(4):
        try:
            if slug.startswith('quranenc:'):
                q = urllib.request.Request(f'https://quranenc.com/api/v1/translation/sura/{slug[9:]}/{s}', headers={'User-Agent': 'Mozilla/5.0'})
                return urllib.request.urlopen(q, timeout=60).read().decode('utf-8')
            return urllib.request.urlopen(f'https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/{slug}/{s}.json', timeout=60).read().decode('utf-8')
        except OSError:
            if k == 3: raise
            time.sleep(1 + k)


def make(name, slug, folder):
    out = {}
    with cf.ThreadPoolExecutor(8) as x:
        texts = list(x.map(lambda s: fetch(slug, s, folder), range(1, 115)))
    for s, tx in enumerate(texts, 1):
        d = json.loads(tx)
        m = {int(x['aya']): x['translation'] for x in d['result']} if isinstance(d, dict) else {x['ayah']: x['text'] for x in d}
        assert set(m) == set(range(1, AY[s - 1] + 1)), f'surah {s}: its ayat do not match'
        assert all(isinstance(v, str) and v.strip() for v in m.values()), f'surah {s}: an empty entry'
        arr, first = [], 1
        for a in range(1, AY[s - 1] + 1):
            if a > 1 and m[a] == m[a - 1]: arr.append(first)
            else: first = a; arr.append(m[a])
        out[f'{s:03d}.js'] = f'TAFSIR_CB("{name}",{s},{json.dumps(arr, ensure_ascii=False, separators=(",", ":"))});'.encode('utf-8')
    return out


def into_zip(path, prefix, name, files, drop):
    gone = tuple(prefix + d + '/' for d in drop + [name]); tmp = path + '.tmp'; n = 0
    with zipfile.ZipFile(path) as zi, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zo:
        for it in zi.infolist():
            if it.filename.startswith(gone): n += 1; continue
            zo.writestr(it, zi.read(it), compress_type=it.compress_type)
        for f, data in sorted(files.items()):
            it = zipfile.ZipInfo(prefix + name + '/' + f, (2026, 1, 1, 0, 0, 0)); it.create_system = 3
            it.external_attr = 0o100644 << 16; it.compress_type = zipfile.ZIP_DEFLATED
            zo.writestr(it, data)
    with zipfile.ZipFile(tmp) as z: assert z.testzip() is None
    os.replace(tmp, path)
    print(f'{os.path.relpath(path, ROOT)}: {n} old files out, {len(files)} in, {os.path.getsize(path) / 1048576:.1f} MB')


def main():
    p = argparse.ArgumentParser(); p.add_argument('name'); p.add_argument('slug'); p.add_argument('--drop', action='append', default=[])
    p.add_argument('--json'); p.add_argument('--into', action='append', default=[]); a = p.parse_args()
    files = make(a.name, a.slug, a.json)
    print(f'{a.name}: {len(files)} surahs, {sum(map(len, files.values())) / 1048576:.1f} MB')
    if a.into:
        for d in a.into:
            assert os.path.exists(os.path.join(d, 'Thabat.html')) or os.path.exists(os.path.join(d, 'Thabat-Quran.html')), d + ': no app here'
            o = os.path.join(d, 'tafsir', a.name); os.makedirs(o, exist_ok=True)
            for f, data in files.items(): open(os.path.join(o, f), 'wb').write(data)
            print('added', o)
        return
    apk = os.path.join(ROOT, 'android', 'base.apk')
    shutil.copy(apk, os.path.join(ROOT, 'android', 'base-before-tafsir.apk'))
    jobs = [(apk, 'assets/www/tafsir/')] + [(os.path.join(ROOT, z), 'Thabat/tafsir/') for z in ('Thabat-Windows.zip', 'Thabat-Mac.zip')]
    with cf.ThreadPoolExecutor(3) as x:
        list(x.map(lambda j: into_zip(j[0], j[1], a.name, files, a.drop), jobs))


if __name__ == '__main__':
    main()
