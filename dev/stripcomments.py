"""3.223 (start list 6): comments out of the built page (dev/src keeps them all).
js(s) walks the code the way the browser reads it: strings, template literals (with ${...} inside), regular expressions and
comments, so only real comments go. A comment that had a line break becomes a line break (automatic semicolons stay the
same), and a line that held only a comment is dropped. css(s) does the same for style sheets (strings kept).
  python dev/stripcomments.py file.js   -> prints the sizes and checks the result compiles (node --check)"""
import re

KW_BEFORE_REGEX = {'return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'void', 'new', 'delete', 'throw', 'yield', 'await', 'instanceof'}
PUNCT_BEFORE_REGEX = set('(,=:[!&|?{};+-*%<>~^')


def js(s):
    out = []; i = 0; n = len(s)
    last = ''          # last significant character of code ('' = start)
    lastword = ''      # last identifier/keyword, for «return /re/»
    stack = []         # template literal nesting: brace depth of each ${ ... }
    depth = 0
    def line_start(k):  # index where the line of k starts in out-joined text: we look back in s instead
        j = k
        while j > 0 and s[j - 1] in ' \t': j -= 1
        return j == 0 or s[j - 1] == '\n'
    while i < n:
        c = s[i]
        if c in '"\'':
            j = i + 1
            while j < n and s[j] != c:
                if s[j] == '\\': j += 1
                elif s[j] == '\n': break
                j += 1
            out.append(s[i:j + 1]); i = j + 1; last = c; lastword = ''; continue
        if c == '`':
            j = i + 1
            while j < n:
                if s[j] == '\\': j += 2; continue
                if s[j] == '`': break
                if s[j] == '$' and j + 1 < n and s[j + 1] == '{':
                    break
                j += 1
            if j < n and s[j] == '$':      # ${ : back to code until its closing brace
                out.append(s[i:j + 2]); i = j + 2; stack.append(depth); depth = 0; last = '{'; lastword = ''; continue
            out.append(s[i:j + 1]); i = j + 1; last = '`'; lastword = ''; continue
        if c == '}' and stack and depth == 0:  # end of ${ ... }: continue the template
            depth = stack.pop()
            j = i + 1
            while j < n:
                if s[j] == '\\': j += 2; continue
                if s[j] == '`': break
                if s[j] == '$' and j + 1 < n and s[j + 1] == '{': break
                j += 1
            if j < n and s[j] == '$':
                out.append(s[i:j + 2]); i = j + 2; stack.append(depth); depth = 0; last = '{'; continue
            out.append(s[i:j + 1]); i = j + 1; last = '`'; lastword = ''; continue
        if c == '/' and i + 1 < n and s[i + 1] in '/*':
            if s[i + 1] == '/':
                j = s.find('\n', i); j = n if j < 0 else j
                body = s[i:j]; nl = False
            else:
                j = s.find('*/', i + 2); assert j >= 0, 'unclosed comment at %d' % i
                j += 2; body = s[i:j]; nl = '\n' in body
            # a line with only this comment (and spaces): drop the whole line
            k = j
            while k < n and s[k] in ' \t': k += 1
            if line_start(i) and (k >= n or s[k] == '\n'):
                while out and out[-1] and out[-1][-1] in ' \t':
                    out[-1] = out[-1].rstrip(' \t')
                i = k + 1 if k < n else k
                if nl or s[i - 1:i] == '\n': pass
                continue
            out.append('\n' if nl else ' '); i = j; continue
        if c == '/':
            if last == '' or last in PUNCT_BEFORE_REGEX or lastword in KW_BEFORE_REGEX:   # a regular expression
                j = i + 1; cls = False
                while j < n:
                    if s[j] == '\\': j += 2; continue
                    if s[j] == '\n': raise ValueError('regex runs to end of line at %d: %r' % (i, s[i:i + 60]))
                    if cls:
                        if s[j] == ']': cls = False
                    elif s[j] == '[': cls = True
                    elif s[j] == '/': break
                    j += 1
                j += 1
                while j < n and (s[j].isalnum() or s[j] == '_'): j += 1
                out.append(s[i:j]); i = j; last = 'r'; lastword = ''; continue
            out.append(c); i += 1; last = '/'; lastword = ''; continue
        if c.isalpha() or c in '_$':
            j = i + 1
            while j < n and (s[j].isalnum() or s[j] in '_$'): j += 1
            w = s[i:j]; out.append(w); i = j; last = 'a'; lastword = w; continue
        if c.isdigit():
            j = i + 1
            while j < n and (s[j].isalnum() or s[j] in '._'): j += 1
            out.append(s[i:j]); i = j; last = '0'; lastword = ''; continue
        if c == '{': depth += 1
        elif c == '}': depth -= 1
        out.append(c); i += 1
        if c not in ' \t\r\n':
            last = c; lastword = ''
    return ''.join(out)


def css(s):
    out = []; i = 0; n = len(s)
    while i < n:
        c = s[i]
        if c in '"\'':
            j = i + 1
            while j < n and s[j] != c:
                if s[j] == '\\': j += 1
                j += 1
            out.append(s[i:j + 1]); i = j + 1; continue
        if c == '/' and s[i + 1:i + 2] == '*':
            j = s.find('*/', i + 2); assert j >= 0
            i = j + 2; continue
        out.append(c); i += 1
    return re.sub(r'\n[ \t]*\n+', '\n', ''.join(out))


if __name__ == '__main__':
    import sys, subprocess, tempfile, os
    src = open(sys.argv[1], encoding='utf-8').read(); r = js(src)
    print(len(src.encode()) >> 10, 'KB ->', len(r.encode()) >> 10, 'KB')
    f = tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8'); f.write(r); f.close()
    p = subprocess.run(['node', '--check', f.name], capture_output=True, text=True); os.unlink(f.name)
    print('node --check:', 'OK' if p.returncode == 0 else p.stderr[:800])
