#!/bin/bash
# Thabat library on Linux — created by jake750_
# Starts the library server (thabat-library.py, the same one as on the Mac) so your phone can watch the courses
# in the folders you choose. The first run asks for the folders and whether to start the library when you sign in.
# The menu entry «Thabat library» runs this file.
main() {
  cd "$(dirname "$(readlink -f "$0")")" || exit 1
  HERE="$(pwd)"
  DATA="${XDG_DATA_HOME:-$HOME/.local/share}/thabat"
  AUTO="${XDG_CONFIG_HOME:-$HOME/.config}/autostart/thabat-library.desktop"
  mkdir -p "$DATA"
  if ! python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 7) else 1)' >/dev/null 2>&1; then
    ui_info "تحتاج المكتبة إلى Python 3: ثبّته (في Fedora: sudo dnf install python3) ثم شغّل المكتبة مرة أخرى.\n\nThe library needs Python 3: install it (Fedora: sudo dnf install python3), then open the library again."
    exit 1
  fi
  # folders: asked only when none is set yet (later: Thabat › Library › Settings)
  if ! python3 -c "import json,sys; c=json.load(open(sys.argv[1])); sys.exit(0 if c.get('roots') else 1)" "$DATA/library.json" >/dev/null 2>&1; then
    ROOTS="$(pick_folders)"
    if [ -n "$ROOTS" ]; then
      printf '%s' "$ROOTS" | python3 -c "
import json,sys
p=sys.argv[1]
try: c=json.load(open(p))
except Exception: c={}
c['roots']=[l.rstrip('/') or '/' for l in sys.stdin.read().splitlines() if l.strip()]
json.dump(c,open(p,'w'),ensure_ascii=False)" "$DATA/library.json"
    fi
  fi
  # start at sign-in (asked once)
  if [ ! -f "$AUTO" ] && [ ! -f "$DATA/library.noauto" ]; then
    ui_ask "تشغيل المكتبة تلقائيًا عند الدخول إلى الحاسوب؟\nStart the library when you sign in?" "نعم · Yes" "لا · No"
    case $? in
      0) mkdir -p "$(dirname "$AUTO")"
         cat > "$AUTO" <<EOF
[Desktop Entry]
Type=Application
Name=Thabat library
Name[ar]=مكتبة ثبات
Exec=/usr/bin/env python3 $(desk_q "$HERE/thabat-library.py")
Icon=$HERE/thabat.png
Terminal=false
NoDisplay=true
X-GNOME-Autostart-enabled=true
EOF
         ;;
      1) : > "$DATA/library.noauto" ;;
    esac
  fi
  # start it now (it exits by itself if it is already running)
  if command -v setsid >/dev/null 2>&1; then setsid python3 "$HERE/thabat-library.py" >/dev/null 2>&1 & else nohup python3 "$HERE/thabat-library.py" >/dev/null 2>&1 & fi
  sleep 1
  ui_info "مكتبة ثبات تعمل الآن على هذا الحاسوب. افتح ثبات ← المكتبة ← الإعدادات لترى رمز الربط للهاتف.\n\nThe Thabat library is running on this computer. Open Thabat › Library › Settings for the phone pairing code."
}

desk_q() { printf '"%s"' "$(printf '%s' "$1" | sed -e 's/\\/\\\\\\\\/g' -e 's/"/\\\\"/g' -e 's/`/\\\\`/g' -e 's/\$/\\\\$/g' -e 's/%/%%/g')"; }
ui_info() {
  local T; T="$(printf '%b' "$1")"
  if command -v zenity >/dev/null 2>&1; then zenity --info --title="ثبات · Thabat" --width=440 --text="$T" >/dev/null 2>&1
  elif command -v kdialog >/dev/null 2>&1; then kdialog --title "ثبات · Thabat" --msgbox "$T" >/dev/null 2>&1
  elif command -v notify-send >/dev/null 2>&1; then notify-send "ثبات · Thabat" "$T" >/dev/null 2>&1
  else printf '%s\n' "$T"; fi
}
# 0 = yes, 1 = no, 2 = no way to ask
ui_ask() {
  local T; T="$(printf '%b' "$1")"
  if command -v zenity >/dev/null 2>&1; then
    zenity --question --title="ثبات · Thabat" --width=440 --text="$T" --ok-label="$2" --cancel-label="$3" >/dev/null 2>&1 && return 0; return 1
  elif command -v kdialog >/dev/null 2>&1; then
    kdialog --title "ثبات · Thabat" --yes-label "$2" --no-label "$3" --yesno "$T" >/dev/null 2>&1 && return 0; return 1
  elif [ -t 0 ]; then
    local A; printf '%s [y/N] ' "$T"; read -r A; case "$A" in y*|Y*|ن*) return 0 ;; *) return 1 ;; esac
  fi
  return 2
}
# one folder per line
pick_folders() {
  local T="اختر مجلدات الدورات · Choose your course folders" d out=""
  if command -v zenity >/dev/null 2>&1; then
    zenity --file-selection --directory --multiple --separator=$'\n' --title="$T" 2>/dev/null
  elif command -v kdialog >/dev/null 2>&1; then
    d="$(kdialog --title "$T" --getexistingdirectory "$HOME" 2>/dev/null)" || return 0
    while [ -n "$d" ]; do
      out="$out$d"$'\n'
      kdialog --title "ثبات · Thabat" --yesno "$(printf 'مجلد آخر؟\nAnother folder?')" >/dev/null 2>&1 || break
      d="$(kdialog --title "$T" --getexistingdirectory "$HOME" 2>/dev/null)" || break
    done
    printf '%s' "$out"
  elif [ -t 0 ]; then
    echo "$T: one per line, then an empty line." >&2
    while IFS= read -r d && [ -n "$d" ]; do out="$out${d/#\~/$HOME}"$'\n'; done
    printf '%s' "$out"
  fi
}
main "$@"; exit $?
