#!/bin/bash
# Thabat (ثبات) for Linux (Fedora, Ubuntu, Mint, openSUSE, Arch…) — install or update. Created by jake750_.
# From the latest GitHub release, in a terminal:
#   curl -fsSL https://raw.githubusercontent.com/jake750/Thabat/main/dev/linux/install.sh | bash
# Or from an unpacked Thabat-Linux.zip:   bash install.sh
# For this user only, no password: the program goes to ~/Thabat (an existing folder is updated; your data lives in the
# browser, not here), «Thabat» and «Thabat library» join the applications menu, and PDF files get «Open with → Thabat».
#   bash install.sh --menu-only   only writes the menu entries for the folder this script is in (updates use it)
# Everything runs inside main, so a download cut short runs nothing.
main() {
  set -e
  APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
  DATA="${XDG_DATA_HOME:-$HOME/.local/share}/thabat"
  HERE=""
  if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; fi
  if [ "${1:-}" = "--menu-only" ]; then
    [ -n "$HERE" ] && [ -f "$HERE/Thabat.sh" ] && menu "$HERE"
    return 0
  fi
  DEST="${THABAT_DIR:-$HOME/Thabat}"
  TMP="$(mktemp -d)"
  trap 'rm -rf "$TMP"' EXIT
  if [ -n "$HERE" ] && [ -f "$HERE/Thabat.html" ] && [ -f "$HERE/Thabat.sh" ]; then
    SRC="$HERE"
    echo "ثبات · Thabat — installing from $HERE"
  else
    echo "ثبات · Thabat — downloading the latest Linux version…"
    if ! download "https://github.com/jake750/Thabat/releases/latest/download/Thabat-Linux.zip" "$TMP/Thabat-Linux.zip"; then
      echo "Could not download Thabat-Linux.zip from https://github.com/jake750/Thabat/releases/latest (no internet, or that release has no Linux file yet). Nothing was changed."
      echo "تعذّر تنزيل Thabat-Linux.zip من آخر إصدار (لا اتصال، أو لا يحوي ملف لينكس بعد). لم يتغيّر شيء."
      exit 1
    fi
    if ! unzip_to "$TMP/Thabat-Linux.zip" "$TMP/x"; then
      echo "Could not unpack the download: install «unzip» (Fedora: sudo dnf install unzip) and run this again."; exit 1
    fi
    SRC="$TMP/x/Thabat"
    [ -f "$SRC/Thabat.html" ] || SRC="$TMP/x"
  fi
  if [ ! -f "$SRC/Thabat.html" ]; then echo "The download looks wrong (Thabat.html missing). Nothing was changed."; exit 1; fi
  mkdir -p "$DEST"
  if [ "$(cd "$SRC" && pwd -P)" != "$(cd "$DEST" && pwd -P)" ]; then
    [ -f "$DEST/Thabat.html" ] && cp -f "$DEST/Thabat.html" "$DEST/Thabat.html.bak"
    cp -rf "$SRC/." "$DEST/"
  fi
  chmod +x "$DEST"/*.sh 2>/dev/null || true
  menu "$DEST"
  mkdir -p "$DATA"
  date +%s > "$DATA/update-check"   # just installed: the launcher need not ask GitHub today
  browser_hint
  echo ""
  echo "Done: Thabat is in $DEST, and «Thabat» is in your applications menu (PDF files: Open with → Thabat)."
  echo "تم: ثبات في المجلد $DEST، وتجده في قائمة التطبيقات باسم «ثبات» (وملفات PDF: فتح باستخدام ← ثبات)."
  echo "Thabat offers its updates itself; this line installs the latest version again. يعرض ثبات التحديثات بنفسه."
  if [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]; then
    if command -v setsid >/dev/null 2>&1; then setsid bash "$DEST/Thabat.sh" >/dev/null 2>&1 & else nohup bash "$DEST/Thabat.sh" >/dev/null 2>&1 & fi
  fi
  return 0
}

download() {   # url file
  if command -v curl >/dev/null 2>&1; then curl -fL --progress-bar "$1" -o "$2"
  elif command -v wget >/dev/null 2>&1; then wget -q --show-progress -O "$2" "$1"
  else echo "Install curl or wget first."; exit 1; fi
}
unzip_to() {   # zip folder (python3's zipfile keeps no permissions; the scripts are made executable afterwards)
  mkdir -p "$2" || return 1
  if command -v unzip >/dev/null 2>&1; then unzip -q -o "$1" -d "$2"
  elif command -v python3 >/dev/null 2>&1; then python3 -m zipfile -e "$1" "$2"
  elif command -v bsdtar >/dev/null 2>&1; then bsdtar -xf "$1" -C "$2"
  else return 1; fi
}

# a path as one argument of Exec= in a .desktop file (the spec's quoting, then the file's own escaping)
desk_q() { printf '"%s"' "$(printf '%s' "$1" | sed -e 's/\\/\\\\\\\\/g' -e 's/"/\\\\"/g' -e 's/`/\\\\`/g' -e 's/\$/\\\\$/g' -e 's/%/%%/g')"; }
desk_s() { printf '%s' "$1" | sed -e 's/\\/\\\\/g'; }
# the window name Chrome gives an --app=file://… window on X11, so the dock shows Thabat's icon for it (best effort)
wm_class() {
  local p="$1"
  if command -v python3 >/dev/null 2>&1; then p="$(python3 -c 'import sys,urllib.parse; print(urllib.parse.quote(sys.argv[1]))' "$p" 2>/dev/null || printf '%s' "$p")"; fi
  printf '_%s' "$p" | sed -e 's#[/"~*:<>?\\|]#_#g' -e 's/^_*//' -e 's/_*$//'
}

menu() {   # the menu entries for the Thabat folder $1
  local D="$1"
  mkdir -p "$APPS"
  cat > "$APPS/thabat.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Thabat
Name[ar]=ثبات
GenericName=Day planner around the prayers
GenericName[ar]=تنظيم اليوم حول الصلاة
Comment=Plan your day around the five prayers. Created by jake750_
Comment[ar]=نظّم يومك حول الصلوات الخمس. من صنع jake750_
Exec=/bin/bash $(desk_q "$D/Thabat.sh") %F
Icon=$(desk_s "$D/thabat.png")
Terminal=false
Categories=Office;Utility;
Keywords=prayer;salah;quran;planner;tasks;timer;ثبات;صلاة;قرآن;مهام;
MimeType=application/pdf;
StartupNotify=true
StartupWMClass=$(wm_class "$D/Thabat.html")
EOF
  cat > "$APPS/thabat-library.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Thabat library
Name[ar]=مكتبة ثبات
Comment=Watch the courses on this computer from your phone
Comment[ar]=شاهد دروس هذا الحاسوب من هاتفك
Exec=/bin/bash $(desk_q "$D/Thabat-Library.sh")
Icon=$(desk_s "$D/thabat.png")
Terminal=false
Categories=Education;Utility;
EOF
  chmod 644 "$APPS/thabat.desktop" "$APPS/thabat-library.desktop"
  command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database -q "$APPS" >/dev/null 2>&1 || true
}

has_chromium() {
  local b
  for b in google-chrome-stable google-chrome chromium-browser chromium microsoft-edge-stable microsoft-edge brave-browser brave vivaldi-stable; do
    command -v "$b" >/dev/null 2>&1 && return 0
  done
  if command -v flatpak >/dev/null 2>&1; then
    for b in com.google.Chrome org.chromium.Chromium com.microsoft.Edge com.brave.Browser io.github.ungoogled_software.ungoogled_chromium; do
      flatpak info "$b" >/dev/null 2>&1 && return 0
    done
  fi
  return 1
}
# Thabat needs a Chromium-family browser for its own window, notifications and saving to a folder; offer one when none is there
browser_hint() {
  has_chromium && return 0
  local CMD="" A=""
  if command -v dnf >/dev/null 2>&1; then CMD="sudo dnf install -y chromium"
  elif command -v zypper >/dev/null 2>&1; then CMD="sudo zypper install -y chromium"
  elif command -v pacman >/dev/null 2>&1; then CMD="sudo pacman -S --noconfirm chromium"
  elif command -v flatpak >/dev/null 2>&1; then CMD="flatpak install -y flathub org.chromium.Chromium"
  fi
  echo ""
  echo "Thabat opens in its own window with Chrome, Chromium, Edge or Brave. None was found."
  echo "يفتح ثبات في نافذته الخاصة مع Chrome أو Chromium أو Edge أو Brave، ولم يُعثر على أيّ منها."
  if [ -z "$CMD" ]; then
    echo "Install Google Chrome (https://www.google.com/chrome/) or Chromium, then open Thabat. ثبّت أحدها ثم افتح ثبات."
    return 0
  fi
  echo "Chromium: $CMD"
  if (exec </dev/tty) 2>/dev/null; then
    printf 'Install Chromium now? ثبّت Chromium الآن؟ [Y/n] '
    read -r A </dev/tty || A=n
    case "$A" in n*|N*|ل*) echo "Later: run the line above, then open Thabat. لاحقًا: شغّل السطر أعلاه ثم افتح ثبات." ;;
      *) $CMD || echo "Chromium was not installed; you can run the line above later. لم يُثبَّت، يمكنك تشغيل السطر لاحقًا." ;;
    esac
  fi
  return 0
}

main "$@"
