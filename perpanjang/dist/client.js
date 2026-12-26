import { createElement as h } from 'react';
import { Can, useCurrentUser } from '@pterodactyl/sdk';
import { pasangBahasa, PilihanBahasa } from './bahasa.js';
import { Ikon } from './ikon.js';

const BULAN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
const POLA = /expired\s*:?\s+(\d{1,2})\s+([a-z]+)\s+(\d{4})/i;

/** "EXPIRED 28 DESEMBER 2026" -> { teks, hari }, atau null kalau tidak ada / tanggalnya ngawur. */
export function bacaMasaAktif(deskripsi, sekarang = new Date()) {
    const cocok = POLA.exec(deskripsi || '');
    if (!cocok) return null;

    const tanggal = Number(cocok[1]);
    const bulan = BULAN.indexOf(cocok[2].toLowerCase());
    const tahun = Number(cocok[3]);
    if (bulan < 0) return null;

    const akhir = Date.UTC(tahun, bulan, tanggal);
    if (new Date(akhir).getUTCDate() !== tanggal) return null;

    const hariIni = Date.UTC(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
    const nama = BULAN[bulan][0].toUpperCase() + BULAN[bulan].slice(1);

    return { teks: `${tanggal} ${nama} ${tahun}`, hari: Math.round((akhir - hariIni) / 86400000) };
}

function status(hari, batas) {
    if (hari < 0) return { warna: '#f87171', label: `Lewat ${-hari} hari` };
    if (hari === 0) return { warna: '#f87171', label: 'Berakhir hari ini' };

    return { warna: hari <= batas ? '#fbbf24' : '#34d399', label: `Sisa ${hari} hari` };
}

function tautanDiscord(config) {
    const url = config.discord_url || window.AH_CONFIG?.discord || '';

    return /^https:\/\//i.test(url) ? url : '';
}

/** sftp://user.idserver@host:port, dibuka oleh aplikasi SFTP di HP/PC. */
export function alamatSftp(username, server) {
    const { identifier, sftp_details: sftp } = server?.attributes ?? {};
    if (!username || !identifier || !sftp?.ip) return '';
    const host = sftp.ip.includes(':') ? `[${sftp.ip}]` : sftp.ip;

    return `sftp://${encodeURIComponent(username)}.${identifier}@${host}:${sftp.port}`;
}

const CSS = `
.ahx-menu{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;font-weight:600;font-size:14px;white-space:nowrap;color:inherit;opacity:.85}
.ahx-bawah{display:flex;flex-direction:column;gap:6px;width:100%;padding-top:6px}
.ahx-bilah{flex-direction:row;flex-wrap:wrap;justify-content:flex-end;padding:0;margin-bottom:10px}
.ahx-tengah{align-items:center;margin-top:12px}
.ahx-menu{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:0 14px;border:1px solid var(--border,#2a2845);border-radius:10px;background:var(--card,#100f22);font-weight:600;font-size:14px;white-space:nowrap;color:inherit}
.ahx-menu:hover{border-color:var(--ah-ungu,#7c3aed);color:inherit}
.ahx-sftp{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:8px;min-height:40px;border-radius:9px;border:1px solid var(--border,#2a2a40);background:var(--card,#100f22);color:inherit;font-weight:700;letter-spacing:.08em;font-size:14px}
/* lencana di kartu server selalu di bawah nama, sejajar dengan teks */
[data-ui=list-row] div:has(>.ahx-lencana){flex-wrap:wrap}
[data-ui=list-row] div:has(>.ahx-lencana)>div:has(>[data-part=title]){flex:1 1 calc(100% - 5rem);min-width:0}
[data-ui=list-row] div:has(>.ahx-lencana)>span{margin:6px 8px 0 0}
[data-ui=list-row] div:has(>.ahx-lencana)>div:has(>[data-part=title])+span{margin-left:5rem}

.ahx-kartu{border:1px solid var(--border,#2a2a40);background:var(--card,#100f22);border-radius:12px;padding:14px 16px;margin-bottom:12px}
.ahx-baris{display:flex;gap:12px;align-items:center;justify-content:space-between}
.ahx-judul{font-size:18px;font-weight:700}
.ahx-kecil{font-size:12px;opacity:.7}
.ahx-jalur{height:6px;border-radius:99px;background:rgba(148,163,184,.2);margin-top:10px;overflow:hidden}
.ahx-isi{height:100%;border-radius:99px}
.ahx-tombol{display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border-radius:9px;font-weight:600;font-size:14px;color:#fff;background:linear-gradient(90deg,var(--ah-ungu,#7c3aed),var(--ah-biru,#3b82f6))}
.ahx-tombol:hover{filter:brightness(1.1);color:#fff}
.ahx-lencana{display:inline-block;margin-left:10px;padding:2px 9px;border-radius:99px;border:1px solid currentColor;font-size:11px;font-weight:600;white-space:nowrap}
`;

export default {
    setup({ slots, config }) {
        if (!document.getElementById('ahx-css')) {
            const gaya = document.createElement('style');
            gaya.id = 'ahx-css';
            gaya.textContent = CSS;
            document.head.append(gaya);
        }

        const batas = Number(config.warn_days) || 7;

        slots.register('server.console.before', function KartuMasaAktif({ data }) {
            const info = bacaMasaAktif(data?.attributes?.description);
            if (!info) return null;

            const { warna, label } = status(info.hari, batas);
            const lebar = Math.max(0, Math.min(info.hari / 30, 1)) * 100;
            const url = tautanDiscord(config);

            return h('div', { className: 'ahx-kartu' },
                h('div', { className: 'ahx-baris' },
                    h('div', null,
                        h('div', { className: 'ahx-kecil' }, 'Masa aktif server'),
                        h('div', { className: 'ahx-judul', style: { color: warna } }, label),
                        h('div', { className: 'ahx-kecil' }, `Berlaku sampai ${info.teks}`)),
                    url && h('a', { className: 'ahx-tombol', href: url, target: '_blank', rel: 'noopener noreferrer' }, h(Ikon, { nama: 'ulang' }), 'Perpanjang')),
                h('div', { className: 'ahx-jalur' },
                    h('div', { className: 'ahx-isi', style: { width: `${lebar}%`, background: warna } })));
        });

        function Discord() {
            const url = tautanDiscord(config);

            return url ? h('a', { className: 'ahx-menu', href: url, target: '_blank', rel: 'noopener noreferrer' }, h(Ikon, { nama: 'obrolan' }), 'Discord') : null;
        }

        // Bahasa selalu tepat di bawah Discord.
        // Div luar: menu HP memaksa anak langsungnya jadi display:block.
        const Menu = () => h('div', null, h('div', { className: 'ahx-bawah' }, h(Discord), h(PilihanBahasa)));

        slots.register('server.navigation.after', Menu);
        slots.register('account.navigation.after', Menu);
        slots.register('dashboard.before', () => h('div', { className: 'ahx-bawah ahx-bilah' }, h(Discord), h(PilihanBahasa)));
        slots.register('auth.login.after', () => h('div', { className: 'ahx-bawah ahx-tengah' }, h(PilihanBahasa)));

        function Sftp({ data }) {
            const user = useCurrentUser();
            const url = alamatSftp(user?.username, data);

            return url ? h(Can, { action: 'file.sftp' }, h('a', { className: 'ahx-sftp', href: url }, h(Ikon, { nama: 'folder' }), 'SFTP')) : null;
        }

        slots.register('server.console.power.after', Sftp);

        // Alamat dari pengaturan; di panel Ahmad Hosting sendiri sudah ada di /phpmyadmin/.
        const pma = /^https:\/\//i.test(config.phpmyadmin_url || '') ? config.phpmyadmin_url
            : location.hostname === 'panel.ahmadhosting.my.id' ? '/phpmyadmin/' : '';
        if (pma) {
            slots.register('server.databases.before', () => h('div', { style: { textAlign: 'right', padding: '12px 16px 0' } },
                h('a', { className: 'ahx-tombol', href: pma, target: '_blank', rel: 'noopener noreferrer' }, h(Ikon, { nama: 'data' }), 'Buka phpMyAdmin')));
        }
        pasangBahasa();

        // Di dashboard cukup lencana: kartunya sendiri sudah berupa link ke server.
        slots.register('dashboard.serverRow.name.after', function LencanaMasaAktif({ data }) {
            const info = bacaMasaAktif(data?.attributes?.description);
            if (!info) return null;

            const { warna, label } = status(info.hari, batas);

            return h('span', { className: 'ahx-lencana', style: { color: warna } }, label);
        });
    },
};
