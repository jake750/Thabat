# Improvement list (2026-11-29, 13 items, at 3.187.0)

Asked: «وش نقدر نحسن في المشروع». Checked against the rejected list in `CLAUDE_ARCHIVE.md` (left out: automatic tests, lazy-loading, error reports, beta channel, image compression, VM testing of 3.187).

A · Decisions waiting on him
1. Font: the five candidates (Plex / Noto Kufi / Readex Pro / Tajawal / Almarai) on the real Today page side by side.
2. Logo: three ideas as drawings, then item 181 (app icon) and 183 (About page).
3. Support e-mail: fills `SUPPORT_EMAIL` and `store/privacy.html` (needed before any store listing).
4. Today chips option A: move from the web demo (`dev/modules/smartchips.js`) into the app.
5. Two-way Google Calendar: walk him through creating the Google Cloud OAuth client.

B · Speed and memory (found in the code)
6. One serialisation per save: each edit runs `JSON.stringify(S)` three times (`flushSave` localStorage, `idbMirror`, `undoSnap`); share one string.
7. Undo keeps up to 15 full copies of `S` in memory (`UNDO.st`); keep diffs instead (less memory on the phone).
8. Run `dev/perf.py` (phone, CPU 4×) and fix the three slowest spots it shows.
9. Dead code: functions fully replaced by later parts (4.5 MB file, 295 JS parts, 725 `hookFn`); remove them for a faster start.

C · Known bugs (from the archive's open items)
10. Day challenges made between midnight and the day change start «tomorrow» (clock date, not logical day).
11. The ayah-of-the-day label stays in the old language after switching language until reload.

D · Checking on his devices
12. A checklist page of everything not yet tried on his phone/PC since 3.125, grouped by device; he ticks and sends back what failed.

E · Languages
13. The next language (id, ur, fr, fa, ms, bn, de, es, it, zh, ja): he picks one, one release.

## His picks
2026-11-29: 6, 7, 8, 9, 10, 11, 12. Built 6–11 as 3.189.0; 12 = device checklist page `dev/lists/2026-11-29-device-checklist.html`, published as artifact https://claude.ai/artifact/PXWBh3tDceKArAZv3MztnW (62 items in 4 groups; his ticks live in its db doc `checks/main`: read it with ArtifactData when he says he finished). 1–5 and 13 not picked (1–5 stay open in CLAUDE.md «Waiting on him»; 13 waits until he asks).
