#!/bin/sh
# Bungkus tiap folder jadi file .pteroext di folder dist-release/
set -e
cd "$(dirname "$0")"
mkdir -p dist-release
for dir in theme perpanjang players monitoring trash; do
    info=$(python3 -c "import json;m=json.load(open('$dir/extension.json'));print(m['id']+'-'+m['version'])")
    rm -f "dist-release/$info.pteroext"
    (cd "$dir" && zip -qr "../dist-release/$info.pteroext" . )
    echo "dist-release/$info.pteroext"
done
