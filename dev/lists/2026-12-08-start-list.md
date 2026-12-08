# Start-up list (28 Jumada al-Akhira 1448 / 8 December 2026)

His answer «نعم، أعدّها» to «a new list to lighten the app file?» (after 3.215.0).
Measured on 3.215.0 (phone 411x860, CPU 4x slower, his backup from 2026-10-26), using per-part marks, a CPU profile and a CDP trace with invalidation tracking.

What was found
- File size is not the bottleneck: the ~330 code parts run in ~0.15 s at 4x and compiling the 4.3 MB script takes ~20–40 ms. `i18n.js` costs ~2 ms.
- At 4x: the file is read by 0.6 s, the start-up screen shows at 0.8 s, the app runs from 1.0 to 2.6 s (applyTheme ~0.39 s, the first full layout ~0.37 s, the look part v3-169 ~0.16 s, renderToday ~0.07 s), and the start-up screen closes at ~4.1 s.
- In the ~1.5 s between the app's end and the screen closing, the browser lays out the whole page 2–3 more times with the reason «Fonts changed» (251, 326 and 90 ms in one trace). The causes: IBM Plex Sans Arabic arrives from Google Fonts after the first drawing, and the Hafs mushaf font arrives from the ayah-of-the-day card.
- The ayah-of-the-day card (`renderAyd`) loads all of `mushaf/hafs.js` on every start (1.6 MB: text and font in base64), then `qBuild` builds 604 pages (~55 ms) just to show one ayah.
- Card headers (`hd2Fit`) cost 50–400 ms at start. They run at setTimeout 0, at 1200 ms, after showView and after applyTheme, and they read `offsetWidth` even for headers on hidden pages.
- The start-up screen waits for a quiet moment (requestIdleCallback, up to 0.5 s) and for the fonts (up to 0.7 s).
- Wall-clock timings at 4x vary ±40 % between runs on this PC, so gains are given as work removed (layouts and ms of work in a trace), not as seconds.

Items
1. Bundle the font (Plex, or his later choice) in the app folder and APK as woff2 for the weights used (300–700), loaded before the first drawing: the 1–2 «Fonts changed» layouts go, the screen doesn't wait for Google, the app works offline, and no request goes to Google. About +400 KB of files. Nothing visible changes.
2. Load the ayah of the day after the start-up screen closes, not during start-up. The card fills in a moment later. Visible.
3. Card headers: headers on hidden pages are skipped without measuring, and the pass runs once at start instead of 2–3 times. Nothing visible changes.
4. The start-up screen closes as soon as Today is painted, without waiting for a quiet moment. A shorter screen, with possibly a small stutter in the first second. Visible (his 3.174 design).
5. Build Settings when it is first opened, not right after start (~30–40 ms at 4x). Risky: 3.210 found code that looks for Settings rows.
6. Remove code comments from the built page: about −316 KB, ~6 % of the file. Small gain.
7. The glass light (`orbMake`) starts after the start-up screen closes (~40 ms at 4x).
8. `perf.py` measures until the start-up screen closes, alternating old and new runs and taking medians.

Recommended: 1, 3, 6, 7, 8 (nothing visible changes). 2 and 4 change what he sees, so they are his choice. 5: no.
