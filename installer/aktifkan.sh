#!/bin/sh
# Aktifkan tema baru dan lepas skrip tema lama. Kembalikan dengan balik.sh.
set -e
PANEL="${PANEL:-/var/www/pterodactyl}"
CADANGAN="${CADANGAN:-/root/wrapper.sebelum-cabut}"
W="$PANEL/resources/views/templates/wrapper.blade.php"
cd "$PANEL"
[ -f "$CADANGAN" ] || cp "$W" "$CADANGAN"
php artisan p:theme:activate ahmad-hosting
python3 - "$W" <<'PY'
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
# g1-config.js sengaja ditinggal: isinya cuma alamat Discord.
s, a = re.subn(r'[ \t]*<script\b(?:(?!</script>).)*?custom/(?:tema|g1)\.(?:(?!</script>).)*?</script>[ \t]*\n?', '', s, flags=re.S)
s, b = re.subn(r'[ \t]*<link\b[^\n]*?custom/(?:tema|g1)\.[^\n]*?>[ \t]*(?=\n|@|$)\n?', '', s)
open(p, 'w', encoding='utf-8').write(s)
print(f'Tag lama dilepas: {a + b}')
PY
php artisan view:clear
echo "Selesai. Kalau tampilannya aneh: sh $(dirname "$0")/balik.sh"
