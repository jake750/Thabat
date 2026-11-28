#!/bin/bash
# Thabat (ثبات) for Linux — uninstaller. Created by jake750_.
# Run in a terminal:  bash ~/Thabat/uninstall.sh
# It removes ONLY Thabat's program files from this folder, its menu entries and the library's sign-in start.
# It never deletes your data: your days, tasks and notes live in the browser; your backups and
# ~/.local/share/thabat (library settings, pairing key) are left where they are.
main() {
  DIR="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
  APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
  DATA="${XDG_DATA_HOME:-$HOME/.local/share}/thabat"
  AUTO="${XDG_CONFIG_HOME:-$HOME/.config}/autostart/thabat-library.desktop"
  [ -f "$DIR/Thabat.html" ] || { echo "Thabat.html is not in $DIR: nothing to remove."; exit 1; }
  echo "إزالة ثبات من $DIR؟ تُحذف ملفات البرنامج وعناصر القائمة فقط، وبياناتك (في المتصفح) ونسخك الاحتياطية تبقى."
  printf 'Remove Thabat from %s? Only the program files and menu entries go; your data (in the browser) and backups stay. [y/N] ' "$DIR"
  local A=""
  read -r A </dev/tty 2>/dev/null || read -r A || true
  case "$A" in y*|Y*|ن*) ;; *) echo "Nothing was changed."; exit 0 ;; esac
  # stop the library server if it runs from here
  : > "$DATA/library.stop" 2>/dev/null
  rm -f "$APPS/thabat.desktop" "$APPS/thabat-library.desktop" "$AUTO"
  command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database -q "$APPS" >/dev/null 2>&1
  sleep 2
  cd "$DIR" || exit 1
  rm -rf mushaf tafsir pdfjs inbox
  rm -f Thabat.html Thabat.html.bak Thabat-*.js thabat-key.js thabat-library.py thabat.png adhan*.mp3 LICENSE*.txt \
        Thabat.sh Thabat-Library.sh install.sh "اقرأني - Read me.txt" uninstall.sh
  cd .. && rmdir "$DIR" 2>/dev/null
  echo "Done: Thabat was removed. تم: أُزيل ثبات."
  [ -d "$DIR" ] && echo "Files of your own are still in $DIR. بقيت في المجلد ملفات تخصّك."
  return 0
}
main "$@"; exit $?
