#!/bin/sh
# Pasang semua extension Ahmad Hosting sekaligus. Tema belum diaktifkan.
set -e
PANEL="${PANEL:-/var/www/pterodactyl}"
SINI="$(cd "$(dirname "$0")" && pwd)"
[ -f "$PANEL/artisan" ] || { echo "Panel tidak ketemu di $PANEL"; exit 1; }
cd "$PANEL"
for f in "$SINI"/*.pteroext; do
    echo "== $(basename "$f")"
    php artisan p:extension:install "$f" --enable --replace
done
chown -R www-data:www-data "$PANEL"
echo
echo "Selesai terpasang. Cek panel dulu, lalu jalankan: sh $SINI/aktifkan.sh"
