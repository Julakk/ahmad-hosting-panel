import { createElement as h } from 'react';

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

const CSS = `
.ahx-kartu{border:1px solid var(--border,#2a2a40);background:var(--card,#100f22);border-radius:12px;padding:14px 16px;margin-bottom:12px}
.ahx-baris{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.ahx-judul{font-size:18px;font-weight:700}
.ahx-kecil{font-size:12px;opacity:.7}
.ahx-jalur{height:6px;border-radius:99px;background:rgba(148,163,184,.2);margin-top:10px;overflow:hidden}
.ahx-isi{height:100%;border-radius:99px}
.ahx-tombol{display:inline-block;padding:9px 18px;border-radius:9px;font-weight:600;font-size:14px;color:#fff;background:linear-gradient(90deg,var(--ah-ungu,#7c3aed),var(--ah-biru,#3b82f6))}
.ahx-tombol:hover{filter:brightness(1.1);color:#fff}
.ahx-lencana{margin-left:10px;padding:2px 9px;border-radius:99px;border:1px solid currentColor;font-size:11px;font-weight:600;white-space:nowrap}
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
                    url && h('a', { className: 'ahx-tombol', href: url, target: '_blank', rel: 'noopener noreferrer' }, 'Perpanjang')),
                h('div', { className: 'ahx-jalur' },
                    h('div', { className: 'ahx-isi', style: { width: `${lebar}%`, background: warna } })));
        });

        // Di dashboard cukup lencana: kartunya sendiri sudah berupa link ke server.
        slots.register('dashboard.serverRow.name.after', function LencanaMasaAktif({ data }) {
            const info = bacaMasaAktif(data?.attributes?.description);
            if (!info) return null;

            const { warna, label } = status(info.hari, batas);

            return h('span', { className: 'ahx-lencana', style: { color: warna } }, label);
        });
    },
};
