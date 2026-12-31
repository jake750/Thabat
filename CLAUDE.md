# Thabat (ثبات): guide for Claude

Prayer-centred productivity app by Fourat Bouchaa, credited **jake750_**. One HTML file (no framework, works from `file://`) + Android WebView shell + Windows helper.
- Version: **3.237.2** (`APP_VER`). Performance: `python dev/perf.py` (see its header) before and after any heavy change; three tiers `perfTier()`. Android shell: `android/base.apk` = versionCode 49, bridge 17 (launcher icon = 15 `Ic_<colour>` aliases; a new theme colour goes in the 4 places named in `mkicons.py`, `IconSw.java`, `dev/android/mkicons.py`).
- History, design notes per release, finished lists and **rejected suggestions** are in `CLAUDE_ARCHIVE.md` — grep it, never load it whole.

## Active
- Today chips, option A (time-aware strip + «المزيد N»): in the web demo only (`dev/modules/smartchips.js`); he wants it in the app later, ask before moving it.
- Languages: Turkish shipped (3.171). The rest wait until he asks, then one release each: id, ur, fr, fa, ms, bn, de, es, it, zh, ja (ur, fa are RTL).
- Waiting on him: font choice (Plex / Noto Kufi / Readex Pro / Tajawal / Almarai); logo pick from `branding/logo-concepts/index.html` (50 ideas + top-5 kits, 2026-12-01; app logo unchanged until he picks; then items 181 icon, 183 About page); takbir wording; Quran content sources (asbab an-nuzul, mutashabihat, qira'at); Google Cloud OAuth client for two-way Google Calendar; support e-mail (`SUPPORT_EMAIL`, `store/privacy.html`).
- Note templates stay off until he reviews alternatives one by one.
- Quran list (2026-11-30, `dev/lists/2026-11-30-quran-list.md`): he picked all but 31; groups A→G shipped 3.191–3.197, item 15 layout «ب» 3.198, 86 tajweed V4 fonts 3.199 (runtime only; offline copies need his Quran Foundation Developer Console account + credit).
- Quran settings list (2026-11-30, `dev/lists/2026-11-30-quran-settings-list.md`): he picked all but 7; order A→I at its end. A (window: search, sections, preview, reset, gear, key O) shipped 3.200; B display 16–29 shipped 3.201 (`S.quran.vw`, prefix `qbv`); C mushaf bar 30–41 shipped 3.202 (`S.quran.bar`, prefix `qcb`); D ayah bar 42–57 shipped 3.203 (`S.quran.ayb`, prefix `qdb`); E wird 58–68 shipped 3.204 (prefix `qwe`); F hifz 69–81 shipped 3.205 (prefix `qhf`); G reminders 82–89 shipped 3.206 (`S.quran.rmx`, prefix `qrm`); H sync, transfer, restore 90–97 shipped 3.207 (`QKP_G`: every new Quran setting goes in it; prefix `qkp`); I 98–100 shipped 3.208 (prefix `qfq`): list complete.
- Quran list of 200 (2026-12-08, `dev/lists/2026-12-08-quran-200-list.md`): all shipped 3.212–3.222 (prefix `q8a`…`q8j`, substitutions at the list's end, notes in the archive); `python dev/qtest.py` = Quran smoke test.
- 3.228.0–3.229.2 published together as v3.229.2 (2026-12-20); 3.230.0 rebuilt the bar (gathers into a circle at its start corner; since 3.237.1 the + leaves and returns with it), sped up page openings, fixed the mushaf zoom and light glass colours; 3.231.0 keeps and prepares pages on the phone, 3.232.0 all of them right after the start, 3.233.0 keeps the mushaf 6 h and redraws its side and the settings only when what they show changed, 3.234.0 loads the mushaf text after two pages. 3.237.0 = 1,100+ touch and quality improvements in every section (parts `v3-235-0-ux-*`, rules for Escape and in-app `confirm()` in the archive; 28 proposals wait for his pick: `dev/lists/2026-12-28-ux-proposals.md`). Untested on his devices: 3.228–3.237.1 (bar, long-press shortcuts, zoom, page openings); most of 3.125+; all Mac parts (never run on a real Mac); all Linux parts (3.186–3.187, tested only in Git Bash with fakes; GNOME/KDE top bar never run).

## Working with the owner
- Reply in فصحى or English, never Franco-Arabic. Dates: Hijri first, Gregorian under it, Maghrebi month names.
- Ship Android, Windows, macOS, Linux (`LINUX` takes the `MAC` path; 3.187: `PYH` = Python helper answers, turns helper features back on). Never iOS.
- Never suggest audio features. No emoji in the app: icons only (`UIC_E`/`UIC_P`).
- Bugs come as screenshots: phone ≈411×860, PC 1920×1040 @125 %. Reproduce at that size first.
- «اقتراحات» → 2–3 options as a visual mockup with a recommendation; build his pick. Ask before big redesigns.
- Suggestion lists: numbered checkboxes in the visualize widget. Check the code and the rejected list in the archive first.
- Finish end to end without asking (build, release, server restarts); ask only for real design choices.
- Keystore password: only in `THABAT_KS_PASS` on the command line. Never in a file, commit or memory.
- Never remove the «created by jake750_» credit, the logo or `LICENSE.txt`.
- His copy `C:\Users\foura\Documents\Thabat\`: release.py replaces only `Thabat.html`. Helper/library scripts are copied there and to `%LOCALAPPDATA%\Programs\Thabat` (the running one) with `.bak`, then restarted.
- Editing this file: add or change single lines with Edit; never rewrite it whole. Move finished detail to `CLAUDE_ARCHIVE.md`. Keep it between 50 and 80 lines, always: anything beyond goes to the archive.

## Machine
- Repo: `C:\Users\foura\Documents\Thabat Dev`, remote github.com/jake750/Thabat (public, `main`). Owner pushes directly; collaborators need PRs.
- `python` 3.14, `node`. gh: `export PATH="/c/Program Files/GitHub CLI:$PATH"`.
- Android SDK `%LOCALAPPDATA%\Android\Sdk` (build-tools 35.0.1, apktool, bundletool); JDK `C:\Users\foura\.jdks\temurin-24.0.2` by full path (Java 8 is first on PATH).
- His PC has no Edge: the app runs in Chrome app mode. His data lives in Chrome profile `Default`; «my data is gone» = the app opened in another profile (empty, and it writes empty backups). `Thabat.bat` pins the profile via `%LOCALAPPDATA%\Thabat\profile.txt` (since 2026-12-09).

## Code layout
- Source of truth: `dev/src/` (parts joined by `order.txt`). `dev/src.html` is generated; never edit it or `Thabat/Thabat.html`.
- `dev/build.py` builds; `dev/release.py` builds, checks, packages zips + APK + setup exe, updates his copies.
- `dev/modules/` = merged modules (latest g211). `dev/win/` helper/library scripts; `dev/mac/`; `dev/linux/` (its zip = Mac zip minus Mac launchers + `topbar/`; shares `thabat-library.py`, `thabat-helper.py`; `rpm/` built by `.github/workflows/rpm.yml` on release); `dev/android/` (shell sources, `build_win.py`); `dev/i18n/` language packs; `dev/data/` side files; `tafsir/` lives only in the packages (`dev/mktafsir.py`, 3.235). A new `setInterval(` needs a line in the Quran edition's `edition/timers.txt`.
- State: global `S` in IndexedDB `thabat`/`kv` (+ quick-start copy in localStorage). Days via `day(key)`.
- Strings: `t(key)`; every visible string goes through it.
- PC servers: helper 47813, library 47815. Every route needs the key check and refuses web origins.

## How to change code
- Patch with `lib.P` (`rep`, `css`, `js`, `i18n`, `save`), or edit a part file for small changes.
- Before adding: `bash dev/tlchk.sh dev/modules/x.js dev/src.html`; grep every new id, class, i18n key and table key (collisions happened many times).
- Extend functions with `hookFn(name, get, set, 'pre'|'post', fn)`; plain wrappers only when changing args/return. Declare extendable things with `function`, not `const`.
- `P.i18n` never replaces: change strings with `p.rep`.
- Bump `APP_VER` and `CHANGES` (new `chg.NN` per feature release) in the same patch.

## Test
- `python dev/build.py`, then `preview_start` name `thabat`, open `http://localhost:8765/Thabat.html?v=<new>`.
- Old servers from other sessions often hold 8765 and serve an older build (the `thabat` config's args pin 8765, so the preview fails quietly): check `curl -s 127.0.0.1:8765/Thabat.html | grep -o "APP_VER='[0-9.]*'"`; if stale, add a local config on another port with `--directory Thabat` and don't commit it.
- Close overlays first; test 411×860 and 1920×1040 @125 %, Arabic/English, dark/light.
- Hidden pane: no rAF, animations stuck (`document.getAnimations().forEach(a=>a.finish())`), stub `prompt`.
- Fake test values go into `S` + the render function, not the DOM: a re-render wipes DOM edits before the screenshot.
- Mock library/helper URLs: tests must never touch his real servers. Reset viewport to desktop after.

## Release
1. `git fetch`; `origin/main` must be an ancestor of HEAD. Never hide push errors.
2. `THABAT_KS_PASS=… python dev/release.py`; read its WARNING lines. No password given: `python dev/release.py --no-apk` (PC copies now), full release when it arrives. GitHub's «bypass» notice on push is normal for the owner. A fresh worktree first needs the last release's zips (`gh release download`) and `android/base.apk` + keystore copied from the main checkout.
2b. Two releases in a row: wait until the last `gh release create` lists all 5 assets (`gh release view vX --json assets -q '.assets|length'`) before running release.py again; it overwrites those files mid-upload.
3. Update the version line here (one Edit) and add the release's notes to `CLAUDE_ARCHIVE.md`.
4. Commit (Co-Authored-By line), push, `gh release create vX.Y.Z Thabat.apk Thabat-Windows.zip Thabat-Mac.zip Thabat-Linux.zip Thabat-Setup.exe --target main`.
5. Send him the three files from the checkout where release.py ran.

## Pitfalls (short)
- Interface zoom: divide screen rects by `uiZoom()`, heights and `100vw` by `--uiz`.
- `position:fixed` inside `.view` breaks (transform): append to `body`. Glass `.card` needs `!important` for fixed.
- Grids holding user text: `minmax(0,1fr)` + `min-width:0`. Colours (3.229.1): backgrounds and tints take `var(--accF)` (the fill; light-mode yellow `#ffcc00`), text/lines/borders `var(--accent)` (light yellow = amber `#a16a00`; gold 3.229.2: fill `#f4b740`, text `#8c6510`), text on a fill `var(--onAccent)`.
- Motion (3.173 g210 + 3.176 bubbly, his pick «ج · قوية»): use `var(--apm-smooth|snappy|out|sheet)` and `var(--bub)`/`var(--bub-out)` for things that appear/leave (the springs bounce since 3.176), transform/opacity only; never animate opacity/filter on `.view` or any ancestor of glass cards (breaks their blur, flicker); `apmRetime` retimes older rules at idle; tab rows animate generically (`apmTabGo`). Phone bar (rebuilt 3.230, `v3-228-0-nav-morph.js`): the page runs behind it (`--nvh`); `nvcFrame` may hold only transform/translate/opacity (width, clip-path or visibility puts it back on the page's thread); no blur on it; test with `python dev/navtest.py` (3.229 long-press shortcuts `nlp`: cases `short shortlt`, real CDP touches).
- PowerShell: variable names ignore case; commas inside method calls split arguments.
- Never fabricate Quran text or religious data; use only verified sources he approves.
- `lib.P().save()` re-splits `dev/src/`: renames ~30 parts and moves blocks into other files (3.189: the 3.173.0 CSS into `image-viewer.css`). Edit part files directly; if used, `git checkout` every touched non-feature file too and diff the build line by line against the last release in both directions.
- Scrollbars (3.209.4): never `scrollbar-width:thin`/`scrollbar-color` on a scroll area (Chrome then draws its native bar with arrows); use the global pill or `none`.
- Writing a CSSOM rule (even the same value) rebuilds all ~8,000 rules on the next style read (3.210): passes over the app's rules use `cssSheetRules`/`cssStyleRules` and write only via `cssPut`/`cssDrop` (`v3-210-0`); new start-up passes go in `cssBatch`.
- Never set `currentTime`/`startTime` on a CSS animation in a loop: each set forces a full restyle (3.189: glass light moved to `el.animate()` + `orbTick`).
- Size reads (getBoundingClientRect, clientWidth, getComputedStyle) inside a render force a full layout: put them in `readSoon(key,fn)` (next frame) / `bootLater` (3.215, helpers.js); perf.py's `lays` column shows the count per page. In a render use `WIN.w/WIN.h` (3.230), not `innerWidth`. Phone pages stay laid out while hidden (3.231, class `vkeep`, `v3-231-0-pages.js`) and brief, boards, lib, set, cal are drawn again only after a counted save: measure a page through `vkpAway(el,k,fn)`, save housekeeping with `saveQuiet()` (a plain `save()` makes every prepared page stale), and run `python dev/pagetest.py` (`--part 1..5` at the same time) after touching either. A page is also drawn while another is open (3.232): drawing code that asks `curView()` must accept `VKP.prep` too. Reminder sent-marks (`S.notified`) are saved with `saveQuiet()` (3.233).
- Mihrab card style puts «…» outside the card header on purpose: header measurements (overflow, two-row switch) must exclude it.
- Never use `document.startViewTransition` with the glass style on: Chrome 158 crashes the page (STATUS_BREAKPOINT) after 2–3 theme changes (3.227.1, `themeSwap` skips it for glass). Reproduce real-Chrome crashes over CDP with a throwaway profile + a copy of his `Default\IndexedDB\file__0.*` (notes in the archive).
