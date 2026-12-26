#!/bin/sh
# Pack every folder into releases/*.pteroext, plus an all-in-one dist-release/semua.zip.
set -e
cd "$(dirname "$0")"
rm -rf releases dist-release
mkdir -p releases dist-release/semua
for dir in theme perpanjang players monitoring trash; do
    info=$(python3 -c "import json;m=json.load(open('$dir/extension.json'));print(m['id']+'-'+m['version'])")
    (cd "$dir" && zip -qr "../releases/$info.pteroext" . )
    echo "releases/$info.pteroext"
done
cp releases/*.pteroext installer/*.sh dist-release/semua/
(cd dist-release && zip -qr semua.zip semua)
echo dist-release/semua.zip
