# Ahmad Hosting for Pterodactyl 2.0

A dark theme and a set of extensions for [Pterodactyl Panel](https://pterodactyl.io) 2.0, built for SA-MP game hosting.

> The interface text added by these extensions is mostly in Indonesian.

## Screenshots

| Dashboard | Console | File manager |
|:---:|:---:|:---:|
| <img src="docs/screenshots/dashboard.jpg" alt="Server list with expiry and player count labels" width="260"> | <img src="docs/screenshots/console.jpg" alt="Console with expiry card, power buttons and charts" width="260"> | <img src="docs/screenshots/files.jpg" alt="File manager in the dark theme" width="260"> |

## Packages

Ready-to-install files are in [`releases/`](releases/).

| Package | Version | What it does |
|---|---|---|
| `ahmad-hosting` (theme) | 1.5.0 | Dark purple-blue theme, branded header and login page, server menu icons, coloured power buttons |
| `ahmad-perpanjang` | 1.2.1 | Days left before expiry, renew button, Discord link, language picker, SFTP button, phpMyAdmin button |
| `ahmad-players` | 1.1.0 | SA-MP player list, plus a player count on the dashboard |
| `ahmad-monitoring` | 1.0.0 | Live CPU, RAM, disk and network page |
| `ahmad-trash` | 1.1.0 | Deleted files are kept for 7 days and can be restored |

## Requirements

- Pterodactyl Panel 2.0
- Root access to the server that runs the panel
- `git`

## Install

Back up your panel first. Then, on the panel server:

```sh
git clone https://github.com/Julakk/ahmad-hosting-panel.git
cd ahmad-hosting-panel
sh installer/pasang.sh
```

`pasang.sh` installs and enables all five packages, then sets the owner of the panel folder to `www-data`. If your panel is not in `/var/www/pterodactyl`, run it as `PANEL=/path/to/panel sh installer/pasang.sh`. Change the owner line in the script if your web server uses another user.

Activate the theme:

```sh
sh installer/aktifkan.sh
```

This also removes the `<script>` and `<link>` tags for `public/custom/tema.*` and `g1.*` from `wrapper.blade.php`, after saving a backup to `/root/wrapper.sebelum-cabut`. These are the old custom scripts of the original panel; on other panels nothing is removed.

To go back to the classic theme and the saved wrapper:

```sh
sh installer/balik.sh
```

You can also install single packages from **Admin > Extensions > Install**.

## Update

```sh
git pull
sh installer/pasang.sh
```

## Configuration

**Expiry date.** Write it in the server description with Indonesian month names:

```
EXPIRED 28 DESEMBER 2026
```

Months: Januari, Februari, Maret, April, Mei, Juni, Juli, Agustus, September, Oktober, November, Desember. This is only a display: nothing is suspended or deleted when the date passes.

**Ahmad Perpanjang settings** (Admin > Extensions):

| Setting | Purpose |
|---|---|
| Discord invite link | Used by the Discord link and the renew button. Must start with `https://` |
| phpMyAdmin address | Adds a button to the Databases page. Hidden when empty |
| Warning starts at (days) | The label turns yellow at this many days left. Default: 7 |

**Theme settings:** logo, menu position, and the two accent colours.

## Good to know

- **Language picker.** It uses Google Translate in the visitor's browser, so page text is sent to Google when a language other than English is chosen.
- **Players.** The panel queries only the server's own primary allocation over UDP. Some servers do not send the name list when more than 100 players are online.
- **Trash.** Files are moved to a `.trash` folder inside the server and still count towards its disk quota. Items older than 7 days are removed when someone opens the Trash page.
- Tested on a local Pterodactyl 2.0.0 test panel with simulated Wings and SA-MP responses. Try it on a test server before relying on it.

## Build

Each folder is the source of one package. After editing, bump `version` in its `extension.json`, then run:

```sh
sh build.sh
```

This needs `python3` and `zip`. It rebuilds `releases/` and creates `dist-release/semua.zip`, a single archive with all packages and the install scripts.
