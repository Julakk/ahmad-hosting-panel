#!/bin/sh
# Kembali ke tampilan lama. Extension tetap terpasang.
set -e
PANEL="${PANEL:-/var/www/pterodactyl}"
CADANGAN="${CADANGAN:-/root/wrapper.sebelum-cabut}"
[ -f "$CADANGAN" ] || { echo "Cadangan $CADANGAN tidak ada"; exit 1; }
cd "$PANEL"
cp "$CADANGAN" resources/views/templates/wrapper.blade.php
php artisan p:theme:reset
php artisan view:clear
chown -R www-data:www-data "$PANEL/storage"
echo "Sudah balik ke tampilan lama."
