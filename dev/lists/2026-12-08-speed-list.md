# Speed list (28 Jumada al-Akhira 1448 / 8 December 2026)

His request: «عايزين نحسّن من سرعة التطبيق سواء في الفتح و الا في الإستعمال».
Measured on 3.210.3 with `dev/perf.py`, a CPU profile and a CDP trace (CPU 4x slower, his backup from 2026-10-26).
Phone start-up: app run 2.5 s, 41 forced layouts = 3.4 s of layout. Main cause: code that measures the page in the middle of building it, so the browser lays out the whole page again each time.

Start-up
1. Measure once at start-up: `tcPaint`, `evfPaint`, `dtlLabels`, `pcFit`, `hd2Fit`, `apmCurve` are deferred and read together after the build. Phone layout 3.4 s → ~1.2 s.
2. `tcPaint` reads the colour from the theme values and `apmCurve` reads the CSS text, so neither uses getComputedStyle. Phone −0.6 s, PC −0.4 s.
3. PC: `placeCalSky` runs after the paint. PC −0.35 s.

Page switches
4. Library: `lpathMount` scrolls after the render. Phone −0.47 s, PC −0.34 s.
5. Notes: `notesCols` uses a stored width. −0.15 s.
6. Calendar: `dtlLabels` finds overlaps from the label percentages instead of measuring. −0.13 s, and every Today render −25 %.
7. Summary: `hd2Fit` and `badW` run in one pass. Phone −0.2 s.

Everyday use
8. Today re-render after a tap: its measurements run after the render. About −40 % per tap.
9. PC: `#aurora` pauses while the window is in the background (it already pauses when the window is minimised).

Development
10. `dev/perf.py` gets a forced-layout column.

Recommended: all. Items 1–8 and 10 change nothing visible.
