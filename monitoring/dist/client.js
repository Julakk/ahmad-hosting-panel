import { createElement as h, useRef, useState } from 'react';
import { ServerContentBlock, useCurrentServer, useServerWebsocketEvent } from '@pterodactyl/sdk';

const PANJANG = 60;

const CSS = `
.ahm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:12px}
.ahm-kartu{border:1px solid var(--border,#2a2a40);background:var(--card,#100f22);border-radius:12px;padding:12px 14px;min-width:0}
.ahm-kecil{font-size:12px;opacity:.7}
.ahm-angka{font-size:20px;font-weight:700;overflow-wrap:anywhere}
.ahm-jalur{height:5px;border-radius:99px;background:rgba(148,163,184,.2);margin-top:8px;overflow:hidden}
.ahm-isi{height:100%;border-radius:99px;transition:width .4s}
.ahm-grafik{display:block;width:100%;height:110px;margin-top:8px}
.ahm-kolom{display:grid;gap:12px;margin-bottom:12px}
@media (min-width:1024px){.ahm-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.ahm-kolom{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;

export function ukuran(byte) {
    const satuan = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
    let i = 0;
    let n = Math.max(byte || 0, 0);
    while (n >= 1024 && i < satuan.length - 1) { n /= 1024; i++; }

    return `${n >= 100 || i === 0 ? Math.round(n) : n.toFixed(1)} ${satuan[i]}`;
}

export function lama(ms) {
    const d = Math.floor((ms || 0) / 1000);
    const hari = Math.floor(d / 86400);

    const jam = Math.floor((d % 86400) / 3600);
    const menit = Math.floor((d % 3600) / 60);

    return [hari && `${hari} hari`, (hari || jam) && `${jam} jam`, `${menit} menit`].filter(Boolean).join(' ');
}

function Kartu({ judul, nilai, batas, persen, warna }) {
    return h('div', { className: 'ahm-kartu' },
        h('div', { className: 'ahm-kecil' }, judul),
        h('div', { className: 'ahm-angka' }, nilai),
        batas && h('div', { className: 'ahm-kecil' }, batas),
        persen != null && h('div', { className: 'ahm-jalur' },
            h('div', { className: 'ahm-isi', style: { width: `${Math.min(persen, 100)}%`, background: persen >= 90 ? '#f87171' : warna } })));
}

function Grafik({ judul, keterangan, garis }) {
    const puncak = Math.max(1, ...garis.flatMap((g) => g.data));
    const titik = (data) => data.map((v, i) => `${((PANJANG - data.length + i) / (PANJANG - 1)) * 300},${100 - (v / puncak) * 92}`).join(' ');

    return h('div', { className: 'ahm-kartu' },
        h('div', null, h('strong', null, judul)),
        h('div', { className: 'ahm-kecil' }, keterangan(puncak)),
        h('svg', { className: 'ahm-grafik', viewBox: '0 0 300 102', preserveAspectRatio: 'none', 'aria-hidden': true },
            garis.map((g) => h('polyline', { key: g.warna, points: titik(g.data), fill: 'none', stroke: g.warna, strokeWidth: 2, vectorEffect: 'non-scaling-stroke' }))));
}

function HalamanMonitoring() {
    const server = useCurrentServer((s) => s);
    const [kini, setKini] = useState(null);
    const [riwayat, setRiwayat] = useState([]);
    const sebelumnya = useRef(null);

    useServerWebsocketEvent('stats', (pesan) => {
        let s;
        try { s = JSON.parse(pesan); } catch { return; }

        // Wings mengirim total byte; kecepatan dihitung dari selisih dua pesan.
        const waktu = Date.now();
        const rx = s.network?.rx_bytes || 0;
        const tx = s.network?.tx_bytes || 0;
        const lalu = sebelumnya.current;
        const jeda = lalu ? Math.max((waktu - lalu.waktu) / 1000, 1) : 1;
        const titik = {
            cpu: s.cpu_absolute || 0,
            ram: s.memory_bytes || 0,
            masuk: lalu ? Math.max(rx - lalu.rx, 0) / jeda : 0,
            keluar: lalu ? Math.max(tx - lalu.tx, 0) / jeda : 0,
        };
        sebelumnya.current = { waktu, rx, tx };

        setKini({ ...titik, disk: s.disk_bytes || 0, uptime: s.uptime || 0, state: s.state, rx, tx });
        setRiwayat((r) => [...r.slice(1 - PANJANG), titik]);
    });

    const atribut = server?.attributes ?? {};
    const batas = atribut.limits ?? {};
    const alokasi = atribut.relationships?.allocations?.data?.map((a) => a.attributes).find((a) => a.is_default);
    const ramMaks = (batas.memory || 0) * 1048576;
    const diskMaks = (batas.disk || 0) * 1048576;
    const persen = (nilai, maks) => (maks ? (nilai / maks) * 100 : null);
    const sampai = (maks) => (maks ? `dari ${ukuran(maks)}` : 'tanpa batas');

    return h(ServerContentBlock, { title: 'Monitoring' },
        h('div', { className: 'ahm-kartu', style: { marginBottom: 12 } },
            h('strong', null, atribut.name),
            h('div', { className: 'ahm-kecil' }, [
                alokasi && `${alokasi.ip_alias || alokasi.ip}:${alokasi.port}`,
                atribut.node,
                kini ? (kini.state === 'running' ? `menyala ${lama(kini.uptime)}` : kini.state) : 'menunggu data…',
            ].filter(Boolean).join(' · '))),
        h('div', { className: 'ahm-grid' },
            h(Kartu, { judul: 'CPU', nilai: kini ? `${kini.cpu.toFixed(1)}%` : '-', batas: batas.cpu ? `dari ${batas.cpu}%` : 'tanpa batas', persen: kini && persen(kini.cpu, batas.cpu), warna: '#a855f7' }),
            h(Kartu, { judul: 'RAM', nilai: kini ? ukuran(kini.ram) : '-', batas: sampai(ramMaks), persen: kini && persen(kini.ram, ramMaks), warna: '#3b82f6' }),
            h(Kartu, { judul: 'Disk', nilai: kini ? ukuran(kini.disk) : '-', batas: sampai(diskMaks), persen: kini && persen(kini.disk, diskMaks), warna: '#34d399' }),
            h(Kartu, { judul: 'Total jaringan', nilai: kini ? `↓ ${ukuran(kini.rx)}` : '-', batas: kini ? `↑ ${ukuran(kini.tx)}` : null })),
        h('div', { className: 'ahm-kolom' },
            h(Grafik, { judul: 'CPU', keterangan: (p) => `puncak ${p <= 1 ? '<1' : p.toFixed(1)}%`, garis: [{ warna: '#a855f7', data: riwayat.map((r) => r.cpu) }] }),
            h(Grafik, { judul: 'RAM', keterangan: (p) => `puncak ${ukuran(p)}`, garis: [{ warna: '#3b82f6', data: riwayat.map((r) => r.ram) }] }),
            h(Grafik, { judul: 'Jaringan', keterangan: (p) => `biru masuk, hijau keluar · puncak ${ukuran(p)}/dtk`, garis: [{ warna: '#3b82f6', data: riwayat.map((r) => r.masuk) }, { warna: '#34d399', data: riwayat.map((r) => r.keluar) }] })));
}

export default {
    setup({ screens }) {
        if (!document.getElementById('ahm-css')) {
            const gaya = document.createElement('style');
            gaya.id = 'ahm-css';
            gaya.textContent = CSS;
            document.head.append(gaya);
        }

        screens.register('monitoring', () => Promise.resolve({ default: HalamanMonitoring }));
    },
};
