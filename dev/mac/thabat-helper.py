#!/usr/bin/env python3
# Thabat helper for Linux and macOS - created by jake750_
# The small local helper of the Windows version (Thabat-Helper.ps1), for the few things the page cannot do by itself:
#   /mq?u=           Mawaqit mosque search and times (mawaqit.net only)
#   /selfupdate      update this folder from Thabat's official GitHub releases (Thabat-Linux.zip / Thabat-Mac.zip)
#   /yt*, /ytjob*    recitations from YouTube / SoundCloud links (only those sites) through yt-dlp, fetched once on request
#   /lan*            moving your data between this computer and the phone on the same Wi-Fi, with a one-time code
#                    (port 47814, open only while you transfer, 15 minutes at most)
#   /appstartup, /libstartup, /startupinfo   open Thabat (or the library) when you sign in
#   /bar?d=          today's prayer times for the next-prayer indicator in the top bar (bar.json)
# It listens on 127.0.0.1:47813 only. Every request needs the key in helper.key (Thabat reads it from thabat-key.js
# beside Thabat.html, as with the library server) and requests from web pages are refused.
# Data: ~/.local/share/thabat on Linux, ~/Library/Application Support/Thabat on the Mac. It never sends notifications or sounds.
# It exits after 30 idle minutes (Thabat says it is open every few minutes) or when helper.stop appears there.
import base64, hmac, json, os, re, secrets, shutil, signal, socket, subprocess, sys, tempfile, threading, time, urllib.parse, urllib.request, zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LINUX = (os.environ.get('THABAT_HELPER_OS') or ('linux' if sys.platform.startswith('linux') else 'mac')) == 'linux'   # the variable only for tests
PORT = int(os.environ.get('THABAT_HELPER_PORT') or 47813)        # other ports and folders only for tests
LAN_PORT = int(os.environ.get('THABAT_LAN_PORT') or 47814)
HERE = os.environ.get('THABAT_HELPER_HERE') or os.path.dirname(os.path.abspath(__file__))
DIR = os.environ.get('THABAT_HELPER_DIR') or (os.path.join(os.environ.get('XDG_DATA_HOME') or os.path.expanduser('~/.local/share'), 'thabat') if LINUX
                                               else os.path.expanduser('~/Library/Application Support/Thabat'))
KEYF = os.path.join(DIR, 'helper.key')
STOP = os.path.join(DIR, 'helper.stop')
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36 Thabat/1.0'
REPO = 'https://github.com/jake750/Thabat/releases/download/'
IDLE = 30 * 60
os.makedirs(DIR, exist_ok=True)
# a window opened from the desktop has a short PATH: add the usual places of ffmpeg and yt-dlp
for p in ('/usr/local/bin', '/opt/homebrew/bin', '/opt/local/bin', os.path.expanduser('~/.local/bin'), '/snap/bin'):
    if os.path.isdir(p) and p not in os.environ.get('PATH', '').split(os.pathsep):
        os.environ['PATH'] = os.environ.get('PATH', '') + os.pathsep + p

LOCK = threading.RLock()
LAST = [time.time()]


def read_key():
    try:
        return open(KEYF).read().strip()
    except Exception:
        return ''


def the_key():
    """The key only Thabat on this computer knows (shared with the library server): created once, then written beside Thabat.html."""
    k = read_key()
    if not k:
        try:   # O_EXCL: when the library server starts at the same moment, only one key is ever made
            fd = os.open(KEYF, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
            os.write(fd, secrets.token_hex(16).encode())
            os.close(fd)
        except FileExistsError:
            time.sleep(0.3)
        k = read_key()
    try:
        js = 'window.THABAT_KEY=%s;' % json.dumps(k)
        f = os.path.join(HERE, 'thabat-key.js')
        if not os.path.exists(f) or open(f).read() != js:
            with open(f, 'w') as o:
                o.write(js)
    except Exception:
        pass
    return k


def get(url, secs=20, headers=None):
    rq = urllib.request.Request(url, headers=dict({'User-Agent': UA}, **(headers or {})))
    with urllib.request.urlopen(rq, timeout=secs) as r:
        return r.read()


def save_to(url, dst, secs=900):
    rq = urllib.request.Request(url, headers={'User-Agent': 'Thabat/1.0'})
    part = dst + '.part'
    with urllib.request.urlopen(rq, timeout=60) as r, open(part, 'wb') as f:
        t0 = time.time()
        while True:
            b = r.read(262144)
            if not b:
                break
            f.write(b)
            if time.time() - t0 > secs:
                raise IOError('slow')
    os.replace(part, dst)


def bg(cmd):
    return subprocess.Popen(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)


def my_ips():
    ips = set()
    for cmd in (['ip', '-4', '-o', 'addr', 'show'], ['ifconfig']) if LINUX else (['ifconfig'],):
        try:
            out = subprocess.run(cmd, capture_output=True, text=True, timeout=3).stdout
            ips.update(re.findall(r'inet (\d+\.\d+\.\d+\.\d+)', out))
        except Exception:
            pass
        if ips:
            break
    if not ips:
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.connect(('192.0.2.1', 9))
            ips.add(s.getsockname()[0])
            s.close()
        except Exception:
            pass
    return sorted(ip for ip in ips if not ip.startswith('127.') and not ip.startswith('169.254.') and not ip.startswith('172.17.'))


# ---------------------------------------------------------------- update
OKTOP = re.compile(r'^(Thabat\.html|Thabat-[A-Za-z0-9]+(-[a-z]{2,3})?\.js|thabat-(library|helper)\.py|[A-Za-z][A-Za-z0-9-]*\.(sh|command)|Thabat\.icns|thabat\.png'
                   r'|LICENSE[A-Za-z0-9-]*\.txt|اقرأني - Read me\.txt)$')
OKSUB = re.compile(r'^(pdfjs/[A-Za-z0-9_./-]+|mushaf/[a-z0-9_-]+\.js|topbar/[A-Za-z0-9_./-]+)$')


def self_update():
    """Only from github.com/jake750/Thabat; program files only (your data lives in the browser, the tafsir and adhan files stay)."""
    name = 'Thabat-Linux.zip' if LINUX else 'Thabat-Mac.zip'
    tmp = tempfile.mkdtemp(prefix='thabat-upd-')
    try:
        zp = os.environ.get('THABAT_UPD_TEST_ZIP')   # tests only
        if not zp:
            rel = json.loads(get('https://api.github.com/repos/jake750/Thabat/releases/latest', 20, {'Accept': 'application/vnd.github+json'}))
            url = next((a.get('browser_download_url') or '' for a in rel.get('assets', []) if a.get('name') == name), '')
            if not url.startswith(REPO):
                raise IOError('asset')
            zp = os.path.join(tmp, name)
            save_to(url, zp)
        new = {}
        with zipfile.ZipFile(zp) as z:
            for it in z.infolist():
                n = it.filename
                n = n[7:] if n.startswith('Thabat/') else n
                if it.is_dir() or '..' in n or n.startswith('/') or not (OKTOP.match(n) or OKSUB.match(n)):
                    continue
                new[n] = z.read(it)
        if 'Thabat.html' not in new:
            raise IOError('nohtml')
        m = re.search(rb"APP_VER='([0-9.]+)'", new['Thabat.html'])
        ver = m.group(1).decode() if m else ''
        changed = []
        for n, data in sorted(new.items()):
            dst = os.path.join(HERE, *n.split('/'))
            try:
                if open(dst, 'rb').read() == data:
                    continue
            except Exception:
                pass
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if '/' not in n and os.path.exists(dst):
                shutil.copy2(dst, dst + '.bak')
            with open(dst + '.new', 'wb') as f:
                f.write(data)
            os.chmod(dst + '.new', 0o755 if n.endswith(('.sh', '.command')) else 0o644)
            os.replace(dst + '.new', dst)
            changed.append(n)
        if LINUX:
            if os.path.exists(os.path.join(HERE, 'install.sh')):   # the menu entries and the font, from the new installer
                subprocess.run(['bash', os.path.join(HERE, 'install.sh'), '--menu-only'], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                               stderr=subprocess.DEVNULL, timeout=180)
        else:
            try:   # files from a download carry the quarantine mark: remove it, as the Mac launcher does
                subprocess.run(['/usr/bin/xattr', '-dr', 'com.apple.quarantine', HERE], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
            except Exception:
                pass
        if 'thabat-library.py' in changed:   # restart the library server only if it runs
            try:
                socket.create_connection(('127.0.0.1', 47815), 1).close()
                open(os.path.join(DIR, 'library.stop'), 'w').close()
                bg(['/bin/sh', '-c', 'sleep 6; exec "$0" "$1"', sys.executable, os.path.join(HERE, 'thabat-library.py')])
            except Exception:
                pass
        return {'ok': True, 'ver': ver, 'changed': changed, 'restart': 'thabat-helper.py' in changed}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


# ---------------------------------------------------------------- sign-in start
def auto_paths():
    if LINUX:
        d = os.path.join(os.environ.get('XDG_CONFIG_HOME') or os.path.expanduser('~/.config'), 'autostart')
        return d, os.path.join(d, 'thabat.desktop'), os.path.join(d, 'thabat-library.desktop')
    d = os.path.expanduser('~/Library/LaunchAgents')
    return d, os.path.join(d, 'tn.thabat.app.plist'), os.path.join(d, 'tn.thabat.library.plist')


def desk_q(p):
    p = p.replace('\\', '\\\\\\\\').replace('"', '\\\\"').replace('`', '\\\\`').replace('$', '\\\\$').replace('%', '%%')
    return '"%s"' % p


def plist(label, args):
    esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n'
            '<plist version="1.0"><dict>\n<key>Label</key><string>%s</string>\n<key>ProgramArguments</key><array>%s</array>\n'
            '<key>RunAtLoad</key><true/>\n</dict></plist>\n' % (label, ''.join('<string>%s</string>' % esc(a) for a in args)))


def startup_set(which, on):
    d, app, lib = auto_paths()
    f = app if which == 'app' else lib
    if not on:
        try:
            os.remove(f)
        except FileNotFoundError:
            pass
        if which == 'lib':
            open(os.path.join(DIR, 'library.noauto'), 'w').close()
        return
    os.makedirs(d, exist_ok=True)
    if LINUX:
        if which == 'app':
            body = ('[Desktop Entry]\nType=Application\nName=Thabat\nName[ar]=ثبات\nExec=/bin/bash %s\nIcon=%s\nTerminal=false\nX-GNOME-Autostart-enabled=true\n'
                    'X-GNOME-Autostart-Delay=5\n' % (desk_q(os.path.join(HERE, 'Thabat.sh')), os.path.join(HERE, 'thabat.png')))
        else:
            body = ('[Desktop Entry]\nType=Application\nName=Thabat library\nName[ar]=مكتبة ثبات\nExec=/usr/bin/env python3 %s\nIcon=%s\nTerminal=false\n'
                    'NoDisplay=true\nX-GNOME-Autostart-enabled=true\n' % (desk_q(os.path.join(HERE, 'thabat-library.py')), os.path.join(HERE, 'thabat.png')))
    else:
        body = (plist('tn.thabat.app', ['/bin/bash', os.path.join(HERE, 'Thabat.command')]) if which == 'app'
                else plist('tn.thabat.library', ['/usr/bin/python3', os.path.join(HERE, 'thabat-library.py')]))
    with open(f + '.tmp', 'w', encoding='utf-8') as o:
        o.write(body)
    os.replace(f + '.tmp', f)
    if which == 'lib':
        try:
            os.remove(os.path.join(DIR, 'library.noauto'))
        except FileNotFoundError:
            pass


def startup_info():
    _, app, lib = auto_paths()
    return {'ok': True, 'app': os.path.exists(app), 'lib': os.path.exists(lib)}


# ---------------------------------------------------------------- yt-dlp
YT_OK = re.compile(r'^https://((www|m|music|on)\.)?(youtube\.com|youtu\.be|soundcloud\.com)/[A-Za-z0-9_\-\./\?=&%:@,]+$')
YT_API = re.compile(r'^https://api(-v2)?\.soundcloud\.com/tracks/\d+$')
YTDLP = os.path.join(DIR, 'yt-dlp')   # the platform-independent yt-dlp (a Python zip app), run with this same Python
JOBS = {}


def yt_ok(u):
    return bool(YT_OK.match(u) or YT_API.match(u))


def yt_cmd():
    if os.path.isfile(YTDLP) and sys.version_info >= (3, 9):
        return [sys.executable, YTDLP]
    w = shutil.which('yt-dlp')
    return [w] if w else None


def yt_setup(update):
    if os.path.isfile(YTDLP) and update:
        subprocess.run([sys.executable, YTDLP, '-U'], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=300)
    if yt_cmd():
        return True
    if sys.version_info < (3, 9):
        return False
    save_to('https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp', YTDLP, 600)
    os.chmod(YTDLP, 0o755)
    return True


def yt_why(t):
    for why, pat in (('bot', r'not a bot|Sign in to confirm you'), ('age', r'confirm your age|age-restricted|inappropriate'), ('private', r'Private video|private'),
                     ('members', r'members-only|Join this channel'), ('geo', r'not available in your country|geo'),
                     ('gone', r'Video unavailable|not available|removed|404'), ('rate', r'HTTP Error 429|Too Many Requests'),
                     ('net', r'timed out|getaddrinfo|Connection|Network|SSL|Name or service')):
        if re.search(pat, t or ''):
            return why
    return 'other'


def lib_roots():
    try:
        return list(json.load(open(os.path.join(DIR, 'library.json'), encoding='utf-8')).get('roots') or [])
    except Exception:
        return []


def yt_vdir(ri, name):
    """A course folder inside one of the library folders (created if needed); never outside it."""
    try:
        roots = lib_roots()
        i = int(ri)
        if i < 0 or i >= len(roots):
            return None
        root = os.path.realpath(roots[i])
        if not os.path.isdir(root):
            return None
        n = re.sub(r'[\\/:*?"<>|\x00-\x1f]', '_', str(name or '')).strip().lstrip('.').rstrip('. ')[:120].strip()
        if not n:
            return None
        full = os.path.realpath(os.path.join(root, n))
        if not full.startswith(root + os.sep):
            return None
        os.makedirs(full, exist_ok=True)
        return full
    except Exception:
        return None


def yt_args(tmp, vdir, pre):
    a = ['--no-playlist', '--newline', '--no-warnings', '--no-simulate', '--concurrent-fragments', '8', '--retries', '5', '--fragment-retries', '10',
         '--socket-timeout', '30', '--ignore-config', '--print-to-file', 'after_move:%(title)s|||%(uploader)s|||%(duration)s|||%(filepath)s', tmp + '.txt']
    if vdir:
        a += ['-f', 'bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720][ext=mp4]/bv*[height<=720]+ba/b[height<=720]/b', '--merge-output-format', 'mp4',
              '-o', os.path.join(vdir, pre + '%(title).150B.%(ext)s')]
    else:
        a += ['-f', 'bestaudio[ext=m4a]/bestaudio', '-o', tmp + '.%(ext)s']
        if shutil.which('ffmpeg'):
            a += ['-x', '--audio-format', 'mp3', '--audio-quality', '2']
    return a


def yt_start(url, vdir, pre):
    jid = secrets.token_hex(16)
    tmp = os.path.join(tempfile.gettempdir(), 'thabat_' + jid)
    out, err = open(tmp + '.out', 'wb'), open(tmp + '.err', 'wb')
    p = subprocess.Popen(yt_cmd() + yt_args(tmp, vdir, pre) + ['--', url], stdin=subprocess.DEVNULL, stdout=out, stderr=err, start_new_session=True)
    out.close()
    err.close()
    with LOCK:
        JOBS[jid] = {'p': p, 'tmp': tmp, 'at': time.time()}
    return jid


def tail(f, n=4000):
    try:
        with open(f, 'rb') as o:
            o.seek(0, 2)
            o.seek(max(0, o.tell() - n))
            return o.read().decode('utf-8', 'replace')
    except Exception:
        return ''


def last_line(f):
    try:
        lines = [l for l in open(f, encoding='utf-8', errors='replace').read().splitlines() if '|||' in l]
        return lines[-1] if lines else ''
    except Exception:
        return ''


def yt_state(jid):
    j = JOBS.get(jid)
    if not j:
        return {'s': 'none'}
    if j['p'].poll() is None:
        m = re.findall(r'\[download\]\s+([\d.]+)%', tail(j['tmp'] + '.out'))
        return {'s': 'run', 'p': float(m[-1]) if m else 0}
    parts = last_line(j['tmp'] + '.txt').split('|||')
    if len(parts) >= 4 and os.path.isfile(parts[3]):
        return {'s': 'ok', 'file': parts[3], 'title': parts[0], 'uploader': parts[1], 'duration': parts[2]}
    err = [l for l in tail(j['tmp'] + '.err', 8000).splitlines() if 'ERROR' in l]
    e = err[-1] if err else ''
    return {'s': 'err', 'why': yt_why(e), 'msg': e[:240]}


def yt_clean(jid):
    with LOCK:
        j = JOBS.pop(jid, None)
    if not j:
        return
    if j['p'].poll() is None:
        try:
            os.killpg(j['p'].pid, signal.SIGTERM)
        except Exception:
            try:
                j['p'].kill()
            except Exception:
                pass
    d, b = os.path.split(j['tmp'])
    for n in os.listdir(d):
        if n.startswith(b):
            try:
                os.remove(os.path.join(d, n))
            except Exception:
                pass


def audio_type(ext):
    return {'m4a': 'audio/mp4', 'mp4': 'audio/mp4', 'webm': 'audio/webm', 'opus': 'audio/ogg', 'ogg': 'audio/ogg'}.get(ext, 'audio/mpeg')


def meta_of(st, ext):
    return base64.b64encode(json.dumps({'title': st['title'], 'uploader': st['uploader'], 'duration': st['duration'], 'ext': ext}, ensure_ascii=False)
                            .encode('utf-8')).decode('ascii')


def yt_list(url):
    yt = yt_cmd()
    f = os.path.join(tempfile.gettempdir(), 'thabat_list_%s.txt' % secrets.token_hex(8))
    subprocess.run(yt + ['--flat-playlist', '--simulate', '--no-warnings', '--ignore-config', '--playlist-end', '500', '--print-to-file',
                         '%(playlist_title)s|||%(url)s|||%(title)s|||%(duration)s', f, '--', url],
                   stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=600)
    items, title = [], ''
    try:
        for ln in open(f, encoding='utf-8', errors='replace').read().splitlines():
            p = ln.split('|||')
            if len(p) >= 4 and p[1].startswith('https://'):
                if not title and p[0] != 'NA':
                    title = p[0]
                try:
                    d = int(float(p[3]))
                except Exception:
                    d = 0
                items.append({'u': p[1], 't': p[2] if p[2] != 'NA' else '', 'd': d})
        os.remove(f)
    except Exception:
        pass
    need = [it['u'] for it in items if YT_API.match(it['u']) or (not it['t'] and it['u'].startswith('https://soundcloud.com/'))][:300]
    if need:   # SoundCloud sets list their tracks by number: ask for the real addresses and names
        f2 = f + '2'
        subprocess.run(yt + ['--simulate', '--no-warnings', '--ignore-errors', '--ignore-config', '--print-to-file',
                             '%(original_url)s|||%(webpage_url)s|||%(title)s|||%(duration)s', f2, '--'] + need,
                       stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900)
        mp = {}
        try:
            for ln in open(f2, encoding='utf-8', errors='replace').read().splitlines():
                p = ln.split('|||')
                if len(p) >= 4:
                    mp[p[0]] = p
            os.remove(f2)
        except Exception:
            pass
        for it in items:
            m = mp.get(it['u'])
            if m:
                if m[1].startswith('https://soundcloud.com/'):
                    it['u'] = m[1]
                if m[2] != 'NA':
                    it['t'] = m[2]
                try:
                    it['d'] = int(float(m[3])) or it['d']
                except Exception:
                    pass
    return title, items


# ---------------------------------------------------------------- local network transfer
LAN = {'srv': None, 'code': '', 'until': 0, 'pc': {}, 'pcn': 0, 'ph': {}, 'phn': 0}


def lan_close():
    with LOCK:
        s, LAN['srv'], LAN['code'] = LAN['srv'], None, ''
    if s:
        threading.Thread(target=lambda: (s.shutdown(), s.server_close()), daemon=True).start()


class LanH(BaseHTTPRequestHandler):
    """Requests from the phone on the same network: only /lan/, only with the one-time code."""
    protocol_version = 'HTTP/1.0'

    def log_message(self, *a):
        pass

    def send(self, code, typ, body):
        self.send_response(code)
        for k, v in (('Content-Type', typ), ('Content-Length', str(len(body))), ('Access-Control-Allow-Origin', '*'),
                     ('Access-Control-Allow-Private-Network', 'true'), ('Access-Control-Allow-Methods', 'GET, OPTIONS'),
                     ('Access-Control-Allow-Headers', '*'), ('Cache-Control', 'no-store'), ('Connection', 'close')):
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send(204, 'text/plain', b'')

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        q = {k: v[0] for k, v in urllib.parse.parse_qs(u.query, keep_blank_values=True).items()}
        code = LAN['code']
        if not code or not hmac.compare_digest(q.get('c', ''), code):
            return self.send(403, 'application/json', b'{"error":"code"}')
        try:
            i = int(q.get('i') or 0)
        except ValueError:
            i = 0
        if u.path == '/lan/info':
            return self.send(200, 'application/json', json.dumps({'pc': LAN['pcn'], 'ok': True}).encode())
        if u.path == '/lan/get':
            return self.send(200, 'text/plain', LAN['pc'].get(i, '').encode())
        if u.path == '/lan/put':
            with LOCK:
                LAN['ph'][i] = q.get('d', '')
                LAN['phn'] = int(q.get('n') or 0) if (q.get('n') or '').isdigit() else LAN['phn']
                LAN['until'] = time.time() + 900
            return self.send(200, 'application/json', b'{"ok":true}')
        return self.send(404, 'application/json', b'{"error":"route"}')


def lan_open():
    lan_close()
    s = ThreadingHTTPServer(('0.0.0.0', LAN_PORT), LanH)
    s.daemon_threads = True
    with LOCK:
        LAN.update(srv=s, code='%06d' % (100000 + secrets.randbelow(900000)), until=time.time() + 900, pc={}, pcn=0, ph={}, phn=0)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return {'ok': True, 'code': LAN['code'], 'port': LAN_PORT, 'ips': my_ips()}


# ---------------------------------------------------------------- the server
class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.0'
    server_version = 'Thabat'

    def log_message(self, *a):
        pass

    def head(self, code, typ, n, extra=None):
        self.send_response(code)
        h = {'Content-Type': typ, 'Content-Length': str(n), 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Private-Network': 'true',
             'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': '*', 'Cache-Control': 'no-store', 'Connection': 'close'}
        h.update(extra or {})
        for k, v in h.items():
            self.send_header(k, v)
        self.end_headers()

    def send(self, code, typ, body, extra=None):
        self.head(code, typ, len(body), extra)
        if self.command != 'HEAD':
            self.wfile.write(body)

    def js(self, o, code=200):
        self.send(code, 'application/json; charset=utf-8', json.dumps(o, ensure_ascii=False).encode('utf-8'))

    def fail(self, code, err):
        self.js({'error': err}, code)

    def send_file(self, path, typ, meta):
        size = os.path.getsize(path)
        self.head(200, typ, size, {'X-Meta': meta, 'Access-Control-Expose-Headers': 'X-Meta'})
        with open(path, 'rb') as f:
            shutil.copyfileobj(f, self.wfile, 262144)

    def do_OPTIONS(self):
        self.send(204, 'text/plain', b'')

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        LAST[0] = time.time()
        # only Thabat itself (a file:// page sends «Origin: null» or nothing); never a web site
        o = self.headers.get('Origin', '') or ''
        if re.match(r'^https?://', o, re.I) and o != os.environ.get('THABAT_HELPER_TEST_ORIGIN', '-'):   # that variable only for tests
            return self.fail(403, 'origin')
        u = urllib.parse.urlsplit(self.path)
        r = u.path
        q = {k: v[0] for k, v in urllib.parse.parse_qs(u.query, keep_blank_values=True).items()}
        if r == '/ping':
            return self.js({'ok': True, 'v': 1, 'os': 'linux' if LINUX else 'mac'})
        if r == '/alive':
            return self.js({'ok': True})
        k = q.get('k', '')
        if not (re.match(r'^[0-9a-f]{32}$', k) and (hmac.compare_digest(k, KEY) or hmac.compare_digest(k, read_key()))):
            return self.fail(401, 'key')
        try:
            return self.route(r, q)
        except Exception as e:
            try:
                return self.fail(500, 'helper')
            except Exception:
                pass

    def route(self, r, q):
        if r == '/mq':
            url = q.get('u', '')
            if not re.match(r'^https://mawaqit\.net/[A-Za-z0-9/_\-\.\?=&%,]*$', url):
                return self.fail(403, 'forbidden')
            try:
                body = get(url, 25, {'Accept-Language': 'ar,en;q=0.8'})
            except Exception:
                return self.fail(502, 'fetch')
            return self.send(200, 'application/json; charset=utf-8' if '/api/' in url else 'text/html; charset=utf-8', body)
        if r == '/selfupdate':
            try:
                o = self_update()
            except Exception:
                return self.fail(502, 'update')
            self.js(o)
            if o.get('restart'):   # a new helper: start it once this one has let go of the port
                bg(['/bin/sh', '-c', 'sleep 2; exec "$0" "$1"', sys.executable, os.path.join(HERE, 'thabat-helper.py')])
                threading.Thread(target=lambda: (time.sleep(0.5), SRV.shutdown()), daemon=True).start()
            return
        m = re.match(r'^/(app|lib)startup$', r)
        if m:
            if q.get('on') not in ('0', '1'):
                return self.fail(400, 'on')
            try:
                startup_set(m.group(1), q['on'] == '1')
            except Exception:
                return self.fail(500, 'startup')
            return self.js({'ok': True})
        if r == '/startupinfo':
            return self.js(startup_info())
        if r == '/bar':
            d = q.get('d', '')
            if len(d) > 20000:
                return self.fail(413, 'size')
            f = os.path.join(DIR, 'bar.json')
            if not d:
                try:
                    os.remove(f)
                except FileNotFoundError:
                    pass
                return self.js({'ok': True})
            try:
                o = json.loads(base64.urlsafe_b64decode(d + '=' * (-len(d) % 4)).decode('utf-8'))
                assert isinstance(o, dict)
            except Exception:
                return self.fail(400, 'data')
            with open(f + '.tmp', 'w', encoding='utf-8') as w:
                json.dump(o, w, ensure_ascii=False)
            os.replace(f + '.tmp', f)
            return self.js({'ok': True})
        if r == '/bar/take':   # 3.196: «+1 page» taps from the top bar (one line each in bar-act.json), taken once
            f = os.path.join(DIR, 'bar-act.json')
            n = 0
            try:
                with open(f, encoding='utf-8') as fh:
                    n = sum(1 for ln in fh.read(20000).splitlines() if '"wird"' in ln)
                os.remove(f)
            except FileNotFoundError:
                pass
            return self.js({'wird': min(n, 50)})
        # ---- yt-dlp
        if r == '/ytsetup':
            try:
                ok = yt_setup(q.get('update') == '1')
            except Exception:
                ok = False
            return self.js({'ok': True}) if ok else self.fail(502, 'setup')
        if r == '/ytjob':
            url = q.get('u', '')
            vdir, pre = None, ''
            if 'r' in q:
                vdir = yt_vdir(q.get('r'), q.get('d'))
                n = q.get('n', '')
                if n.isdigit() and 0 < int(n) < 10000:
                    pre = '%03d - ' % int(n)
            if not yt_ok(url):
                return self.fail(403, 'forbidden')
            if 'r' in q and not vdir:
                return self.fail(404, 'dir')
            if not yt_cmd():
                return self.fail(428, 'setup')
            with LOCK:
                for jid in [j for j, v in JOBS.items() if time.time() - v['at'] > 7200]:
                    yt_clean(jid)
                if len(JOBS) >= 3:
                    return self.fail(429, 'busy')
            return self.js({'ok': True, 'id': yt_start(url, vdir, pre)})
        m = re.match(r'^/ytjob/(state|get|cancel)$', r)
        if m:
            jid = q.get('id', '')
            if not re.match(r'^[0-9a-f]{32}$', jid):
                return self.fail(400, 'id')
            if m.group(1) == 'cancel':
                yt_clean(jid)
                return self.js({'ok': True})
            st = yt_state(jid)
            if m.group(1) == 'state':
                o = {'ok': True, 's': st['s']}
                if st.get('p'):
                    o['p'] = st['p']
                if st.get('why'):
                    o['why'], o['msg'] = st['why'], st['msg']
                return self.js(o)
            if st['s'] != 'ok':
                return self.fail(409, 'notready')
            ext = st['file'].rsplit('.', 1)[-1].lower()
            self.send_file(st['file'], audio_type(ext), meta_of(st, ext))
            try:
                os.remove(st['file'])
            except Exception:
                pass
            yt_clean(jid)
            return
        if r == '/ytlist':
            url = q.get('u', '')
            if not yt_ok(url):
                return self.fail(403, 'forbidden')
            if not yt_cmd():
                return self.fail(428, 'setup')
            title, items = yt_list(url)
            return self.js({'ok': True, 'title': title, 'items': items}) if items else self.fail(502, 'list')
        if r == '/yt':   # one link at once (older pages)
            url = q.get('u', '')
            if not yt_ok(url):
                return self.fail(403, 'forbidden')
            if not yt_cmd():
                return self.fail(428, 'setup')
            tmp = os.path.join(tempfile.gettempdir(), 'thabat_' + secrets.token_hex(16))
            subprocess.run(yt_cmd() + yt_args(tmp, None, '') + ['--', url], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                           timeout=1800)
            parts = last_line(tmp + '.txt').split('|||')
            try:
                os.remove(tmp + '.txt')
            except Exception:
                pass
            if len(parts) >= 4 and os.path.isfile(parts[3]):
                st = {'title': parts[0], 'uploader': parts[1], 'duration': parts[2]}
                ext = parts[3].rsplit('.', 1)[-1].lower()
                self.send_file(parts[3], audio_type(ext), meta_of(st, ext))
                os.remove(parts[3])
                return
            return self.fail(502, 'download')
        # ---- local network
        if r == '/lanopen':
            try:
                return self.js(lan_open())
            except Exception:
                lan_close()
                return self.fail(500, 'lan')
        if r == '/lanstage':
            try:
                i, n = int(q.get('i')), int(q.get('n'))
            except Exception:
                return self.fail(400, 'i')
            with LOCK:
                LAN['pc'][i] = q.get('d', '')
                LAN['pcn'] = n
            return self.js({'ok': True})
        if r == '/laninfo':
            return self.js({'ph': LAN['phn'], 'got': len(LAN['ph']), 'open': bool(LAN['srv'])})
        if r == '/lanpull':
            try:
                i = int(q.get('i'))
            except Exception:
                return self.fail(400, 'i')
            return self.send(200, 'text/plain', LAN['ph'].get(i, '').encode())
        if r == '/lanclose':
            lan_close()
            return self.js({'ok': True})
        return self.fail(404, 'route')


def watch():
    while True:
        time.sleep(5)
        if LAN['srv'] and time.time() > LAN['until']:
            lan_close()
        busy = bool(JOBS) or bool(LAN['srv'])
        if os.path.exists(STOP) or (not busy and time.time() - LAST[0] > IDLE):
            try:
                os.remove(STOP)
            except Exception:
                pass
            lan_close()
            SRV.shutdown()
            return


if __name__ == '__main__':
    try:
        os.remove(STOP)
    except Exception:
        pass
    KEY = the_key()
    try:
        SRV = ThreadingHTTPServer(('127.0.0.1', PORT), H)
    except OSError:
        sys.exit(0)   # already running
    SRV.daemon_threads = True
    threading.Thread(target=watch, daemon=True).start()
    SRV.serve_forever()
    for j in list(JOBS):
        yt_clean(j)
