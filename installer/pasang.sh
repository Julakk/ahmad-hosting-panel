#!/bin/sh
# Pasang semua extension Ahmad Hosting sekaligus. Tema belum diaktifkan.
set -e
PANEL="${PANEL:-/var/www/pterodactyl}"
SINI="$(cd "$(dirname "$0")" && pwd)"
[ -f "$PANEL/artisan" ] || { echo "Panel tidak ketemu di $PANEL"; exit 1; }
# Paket zip: file ada di folder ini. Hasil git clone: ada di ../releases.
PAKET="$SINI"
ls "$PAKET"/*.pteroext >/dev/null 2>&1 || PAKET="$SINI/../releases"
ls "$PAKET"/*.pteroext >/dev/null 2>&1 || { echo "File .pteroext tidak ketemu"; exit 1; }
PAKET="$(cd "$PAKET" && pwd)"
cd "$PANEL"
for f in "$PAKET"/*.pteroext; do
    echo "== $(basename "$f")"
    php artisan p:extension:install "$f" --enable --replace
done
chown -R www-data:www-data "$PANEL"
echo
echo "Selesai terpasang. Cek panel dulu, lalu jalankan: sh $SINI/aktifkan.sh"
