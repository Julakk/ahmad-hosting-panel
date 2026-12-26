# Ahmad Hosting untuk Pterodactyl 2.0

| Folder | Isi |
|---|---|
| `theme/` | Tema gelap ungu-biru khas Ahmad Hosting |
| `perpanjang/` | Extension sisa masa aktif + tombol Perpanjang ke Discord |
| `players/` | Halaman daftar pemain SA-MP |
| `monitoring/` | Halaman pemakaian CPU, RAM, disk, jaringan |
| `trash/` | File terhapus disimpan 7 hari dan bisa dipulihkan |

## Membuat file install

    sh build.sh

Hasilnya ada di `dist-release/`. Pasang lewat **Admin > Extensions > Install**.

## Sisa masa aktif

Tanggal dibaca dari deskripsi server, contoh: `EXPIRED 28 DESEMBER 2026`.
Link Discord diisi di **Settings** extension Ahmad Perpanjang.

## Pasang semua sekaligus

`sh build.sh` membuat `dist-release/semua.zip`. Di VPS:

```sh
unzip -o semua.zip && sh semua/pasang.sh     # pasang semua extension
sh semua/aktifkan.sh                         # pakai tema baru, lepas skrip lama
sh semua/balik.sh                            # kembali ke tampilan lama
```
