#!/bin/bash
# Thabat (ثبات) launcher for Linux (Fedora, Ubuntu, Mint, openSUSE, Arch…) — created by jake750_
# Opens Thabat.html in its own app window: Chrome, Chromium, Edge, Brave or Vivaldi, installed as a package, a Snap
# or a Flatpak; otherwise in the default browser. The browser found the first time is kept while it is installed,
# because your data lives in that browser.
# PDF files given to it («Open with → Thabat», the menu entry passes them) reach the open window through inbox/,
# as on the Mac: the page cannot read files by itself, so each book is copied beside it as a small script.
# At most twice a day it asks GitHub for the latest release and offers to update this folder (Thabat-Linux.zip).
# 3.187: it also starts thabat-helper.py (Mawaqit, «Update now», link downloads, LAN transfer, start at sign-in), which
# listens on this computer only and exits by itself about half an hour after Thabat is closed.
# Everything runs inside main, so replacing this file during an update cannot disturb the script that is running.
main() {
  DIR="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
  FILE="$DIR/Thabat.html"
  DATA="${XDG_DATA_HOME:-$HOME/.local/share}/thabat"
  mkdir -p "$DATA" 2>/dev/null
  if [ ! -f "$FILE" ]; then
    ui_alert "Thabat.html is missing next to this launcher. Keep Thabat.sh in the Thabat folder."
    exit 1
  fi
  local got=0 p
  for p in "$@"; do
    case "$p" in file://*) p="$(printf '%b' "$(printf '%s' "${p#file://}" | sed 's/%/\\x/g')")" ;; esac
    inbox_add "$p" && got=1
  done
  # a book for a window that is already open: it picks it up by itself within a few seconds
  if [ "$got" = 1 ] && pgrep -f "app=file://.*Thabat.html" >/dev/null 2>&1; then exit 0; fi
  [ "$got" = 0 ] && update_check
  helper_start
  library_start
  open_window
}

# messages are written with \n for new lines; zenity (GNOME), kdialog (KDE) or a notification shows them
ui_alert() {
  local T; T="$(printf '%b' "$1")"
  if command -v zenity >/dev/null 2>&1; then zenity --warning --title="ثبات · Thabat" --width=440 --text="$T" >/dev/null 2>&1
  elif command -v kdialog >/dev/null 2>&1; then kdialog --title "ثبات · Thabat" --sorry "$T" >/dev/null 2>&1
  elif command -v notify-send >/dev/null 2>&1; then notify-send "ثبات · Thabat" "$T" >/dev/null 2>&1
  else printf '%s\n' "$T" >&2; fi
}
# 0 = yes, 1 = no, 2 = no way to ask (no zenity or kdialog)
ui_ask() {
  local T; T="$(printf '%b' "$1")"
  if command -v zenity >/dev/null 2>&1; then
    zenity --question --title="ثبات · Thabat" --width=440 --text="$T" --ok-label="$2" --cancel-label="$3" --timeout=120 >/dev/null 2>&1 && return 0; return 1
  elif command -v kdialog >/dev/null 2>&1; then
    kdialog --title "ثبات · Thabat" --yes-label "$2" --no-label "$3" --yesno "$T" >/dev/null 2>&1 && return 0; return 1
  fi
  return 2
}
ui_note() { notify-send -i "$DIR/thabat.png" "$1" "$2" >/dev/null 2>&1 || true; }
# start a program on its own, so closing a terminal does not close it
run_bg() { if command -v setsid >/dev/null 2>&1; then setsid "$@" >/dev/null 2>&1 & else nohup "$@" >/dev/null 2>&1 & fi; }

fetch() {   # url seconds -> stdout
  if command -v curl >/dev/null 2>&1; then curl -fsSL --max-time "$2" "$1" 2>/dev/null
  elif command -v wget >/dev/null 2>&1; then wget -q -T "$2" -O - "$1" 2>/dev/null
  else return 1; fi
}
fetch_to() {   # url file seconds
  if command -v curl >/dev/null 2>&1; then curl -fsSL --max-time "$3" "$1" -o "$2"
  elif command -v wget >/dev/null 2>&1; then wget -q -T 60 -O "$2" "$1"
  else return 1; fi
}
unzip_to() {   # zip folder
  mkdir -p "$2" || return 1
  if command -v unzip >/dev/null 2>&1; then unzip -q -o "$1" -d "$2"
  elif command -v python3 >/dev/null 2>&1; then python3 -m zipfile -e "$1" "$2"
  elif command -v bsdtar >/dev/null 2>&1; then bsdtar -xf "$1" -C "$2"
  else return 1; fi
}

inbox_add() {
  local P="$1" SZ IN ID NAME LIST
  [ -f "$P" ] || return 1
  case "$(printf '%s' "$P" | tr 'A-Z' 'a-z')" in *.pdf) ;; *) return 1 ;; esac
  head -c 5 "$P" | grep -q '%PDF-' || return 1
  SZ=$(stat -c%s "$P" 2>/dev/null || wc -c <"$P" | tr -d ' ')
  if [ "$SZ" -gt 83886080 ]; then
    ui_alert "الملف أكبر من 80 م.ب.، أضفه من «الكتب» في ثبات.\nThe file is over 80 MB; add it from Books in Thabat."
    return 1
  fi
  IN="$DIR/inbox"; mkdir -p "$IN" || return 1
  find "$IN" -name 'thabat-pdf-*.js' -mtime +2 -delete 2>/dev/null
  ID="$(date +%s)$RANDOM"
  NAME="$(basename "$P" | tr -d '\r\n' | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g')"
  { printf '(window.__THPDF=window.__THPDF||{})["%s"]={n:"%s",s:%s,b:"' "$ID" "$NAME" "$SZ"; base64 -w0 "$P"; printf '"};\n'; } > "$IN/thabat-pdf-$ID.js.part" &&
    mv -f "$IN/thabat-pdf-$ID.js.part" "$IN/thabat-pdf-$ID.js" || return 1
  # the list the page reads: the ten newest
  LIST=$(ls -1t "$IN"/thabat-pdf-*.js 2>/dev/null | head -10 | sed -e 's#.*/thabat-pdf-##' -e 's#\.js$##' | awk '{printf "%s\"%s\"", (NR>1?",":""), $0}')
  printf 'window.__THINB=[%s];\n' "$LIST" > "$IN/thabat-inbox.js"
}

vnum() { echo "$1" | awk -F. '{printf "%d%04d%04d\n", $1, $2, $3}'; }
update_check() {
  local STAMP="$DATA/update-check" NOW LAST LOCAL LATEST TMP SRC A
  NOW=$(date +%s); LAST=$(head -1 "$STAMP" 2>/dev/null | tr -cd '0-9'); [ -z "$LAST" ] && LAST=0
  [ $((NOW - LAST)) -lt 43200 ] && return 0
  echo "$NOW" > "$STAMP" 2>/dev/null
  [ -w "$DIR" ] || return 0   # a folder this user cannot change: nothing to offer
  LOCAL=$(grep -o "APP_VER='[0-9.]*'" "$FILE" | head -1 | sed -e "s/APP_VER='//" -e "s/'//")
  LATEST=$(fetch "https://api.github.com/repos/jake750/Thabat/releases/latest" 6 | grep -o '"tag_name": *"[^"]*"' | head -1 | sed -e 's/.*"v\{0,1\}\([0-9.]*\)"$/\1/')
  { [ -z "$LOCAL" ] || [ -z "$LATEST" ]; } && return 0
  [ "$(vnum "$LATEST")" -gt "$(vnum "$LOCAL")" ] || return 0
  ui_ask "يوجد إصدار جديد من ثبات: $LATEST (عندك $LOCAL).\nA new version of Thabat is available: $LATEST (you have $LOCAL)." "حدّث الآن · Update now" "لاحقًا · Later"; A=$?
  if [ "$A" = 2 ]; then ui_note "ثبات · Thabat $LATEST" "Thabat › Settings › Update"; return 0; fi
  [ "$A" = 0 ] || return 0
  TMP="$(mktemp -d)"
  dl() { fetch_to "https://github.com/jake750/Thabat/releases/latest/download/Thabat-Linux.zip" "$TMP/t.zip" 900 && unzip_to "$TMP/t.zip" "$TMP/x" && : > "$TMP/ok"; }
  if command -v zenity >/dev/null 2>&1; then
    { dl >/dev/null 2>&1; echo 100; } | zenity --progress --pulsate --auto-close --no-cancel --title="ثبات · Thabat" --width=440 --text="جارٍ تنزيل $LATEST… · Downloading $LATEST…" >/dev/null 2>&1
  else dl >/dev/null 2>&1; fi
  SRC="$TMP/x/Thabat"; [ -f "$SRC/Thabat.html" ] || SRC="$TMP/x"
  if [ -f "$TMP/ok" ] && [ -f "$SRC/Thabat.html" ]; then
    cp -f "$FILE" "$FILE.bak" 2>/dev/null
    cp -rf "$SRC/." "$DIR/"
    chmod +x "$DIR"/*.sh 2>/dev/null
    # the menu entries point at this folder; refresh them with the new installer
    [ -f "$DIR/install.sh" ] && bash "$DIR/install.sh" --menu-only >/dev/null 2>&1
    ui_note "ثبات · تم التحديث / Updated" "$LATEST"
  else
    ui_alert "تعذّر التحديث الآن، سيُفتح الإصدار الحالي.\nThe update failed; the current version opens."
  fi
  rm -rf "$TMP"
}

# the helper (it exits by itself if it is already running)
helper_start() {
  [ -f "$DIR/thabat-helper.py" ] && command -v python3 >/dev/null 2>&1 || return 0
  run_bg python3 "$DIR/thabat-helper.py"
}
# the video library server, when it has been set up (Thabat-Library.sh); it exits by itself if it is already running
library_start() {
  [ -f "$DIR/thabat-library.py" ] && command -v python3 >/dev/null 2>&1 || return 0
  python3 -c "import json,sys; sys.exit(0 if json.load(open(sys.argv[1])).get('roots') else 1)" "$DATA/library.json" >/dev/null 2>&1 || return 0
  run_bg python3 "$DIR/thabat-library.py"
}

NATIVE="google-chrome-stable google-chrome chromium-browser chromium microsoft-edge-stable microsoft-edge brave-browser brave vivaldi-stable"
FLATPAKS="com.google.Chrome org.chromium.Chromium com.microsoft.Edge com.brave.Browser io.github.ungoogled_software.ungoogled_chromium"
browser_ok() {
  case "$1" in
    native:*) command -v "${1#native:}" >/dev/null 2>&1 ;;
    flatpak:*) command -v flatpak >/dev/null 2>&1 && flatpak info "${1#flatpak:}" >/dev/null 2>&1 ;;
    *) return 1 ;;
  esac
}
pick_browser() {
  local b saved
  saved=$(head -1 "$DATA/browser" 2>/dev/null)
  if [ -n "$saved" ] && browser_ok "$saved"; then echo "$saved"; return 0; fi
  for b in $NATIVE; do browser_ok "native:$b" && { echo "native:$b" > "$DATA/browser"; echo "native:$b"; return 0; }; done
  for b in $FLATPAKS; do browser_ok "flatpak:$b" && { echo "flatpak:$b" > "$DATA/browser"; echo "flatpak:$b"; return 0; }; done
  return 1
}
open_window() {
  local URL B ID SIZE=""
  URL="file://$(printf '%s' "$FILE" | sed -e 's/%/%25/g' -e 's/ /%20/g' -e 's/#/%23/g' -e 's/?/%3F/g')"
  # the first window gets a good size; the browser remembers it after that
  [ -f "$DATA/opened" ] || { SIZE="--window-size=1320,860"; : > "$DATA/opened"; }
  B="$(pick_browser)"
  case "$B" in
    native:*)
      run_bg "${B#native:}" --app="$URL" $SIZE --autoplay-policy=no-user-gesture-required
      exit 0 ;;
    flatpak:*)
      ID="${B#flatpak:}"
      # a Flatpak browser sees only its own folders: let it read this one (and nothing else)
      flatpak override --user --show "$ID" 2>/dev/null | grep -qF "$DIR" || flatpak override --user --filesystem="$DIR:ro" "$ID" >/dev/null 2>&1
      run_bg flatpak run "$ID" --app="$URL" $SIZE --autoplay-policy=no-user-gesture-required
      exit 0 ;;
  esac
  if [ ! -f "$DATA/browser-note" ]; then
    : > "$DATA/browser-note"
    ui_alert "يفتح ثبات الآن في متصفحك الافتراضي. لنافذة مستقلة وإشعارات وحفظ في مجلد ثبّت Chromium أو Google Chrome (في Fedora: sudo dnf install chromium) ثم افتح ثبات مرة أخرى قبل أن تبدأ، فبياناتك تبقى في المتصفح الذي تستعمله.\n\nThabat opens in your default browser now. For its own window, notifications and saving to a folder, install Chromium or Google Chrome (Fedora: sudo dnf install chromium) and open Thabat again before you start: your data stays in the browser you use."
  fi
  run_bg xdg-open "$FILE"
}
main "$@"; exit $?
