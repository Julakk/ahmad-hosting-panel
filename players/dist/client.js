import { createElement as h, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ServerContentBlock, useCurrentServerUuid } from '@pterodactyl/sdk';
import { http } from '@pterodactyl/sdk/api';

const CSS = `
.ahp-lencana{display:inline-block;margin-left:10px;padding:2px 9px;border-radius:99px;background:rgba(99,102,241,.22);color:#c7d2fe;font-size:11px;font-weight:600;white-space:nowrap}
/* dua lencana di kartu server: turun ke baris sendiri supaya nama server tidak terjepit */
[data-ui=list-row] div:has(>.ahp-lencana){flex-wrap:wrap}
[data-ui=list-row] div:has(>.ahp-lencana)>div:has(>[data-part=title]){flex:1 1 calc(100% - 5rem);min-width:0}
[data-ui=list-row] div:has(>.ahp-lencana)>span{margin:6px 8px 0 0}
[data-ui=list-row] div:has(>.ahp-lencana)>div:has(>[data-part=title])+span{margin-left:5rem}
.ahp-kartu{border:1px solid var(--border,#2a2a40);background:var(--card,#100f22);border-radius:12px;padding:14px 16px;margin-bottom:12px}
.ahp-baris{display:flex;justify-content:space-between;align-items:center;gap:12px}
.ahp-nama{font-weight:700;overflow-wrap:anywhere}
.ahp-kecil{font-size:12px;opacity:.7}
.ahp-angka{font-size:26px;font-weight:700;white-space:nowrap}
.ahp-jalur{height:6px;border-radius:99px;background:rgba(148,163,184,.2);margin-top:10px;overflow:hidden}
.ahp-isi{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ah-ungu,#7c3aed),var(--ah-biru,#3b82f6))}
.ahp-cari{width:100%;box-sizing:border-box;padding:10px 12px;margin-bottom:12px;border-radius:9px;border:1px solid var(--border,#2a2a40);background:var(--card,#100f22);color:inherit}
.ahp-daftar{border:1px solid var(--border,#2a2a40);background:var(--card,#100f22);border-radius:12px}
.ahp-pemain{display:grid;grid-template-columns:36px 1fr 64px 56px;gap:8px;padding:10px 14px;border-bottom:1px solid var(--border,#2a2a40);font-size:14px}
.ahp-pemain:last-child{border-bottom:0}
.ahp-pemain>:nth-child(n+3){text-align:right}
.ahp-pemain>:nth-child(2){overflow-wrap:anywhere}
`;

function Pesan(teks) {
    return h('div', { className: 'ahp-kartu' }, teks);
}

function useQuerySamp(uuid, jeda) {
    return useQuery({
        queryKey: ['ahmad-players', uuid],
        queryFn: async () => (await http.get(`/api/client/servers/${uuid}/extensions/ahmad-players`)).data,
        enabled: Boolean(uuid),
        refetchInterval: jeda,
    });
}

/* Jumlah pemain di kartu daftar server. Server mati atau bukan SA-MP: tidak tampil apa-apa. */
function JumlahPemain({ data: server }) {
    const { data } = useQuerySamp(server?.attributes?.uuid, 30000);
    if (!data?.online) return null;

    return h('span', { className: 'ahp-lencana' }, `${data.players}/${data.max} pemain`);
}

function HalamanPlayers() {
    const uuid = useCurrentServerUuid();
    const [cari, setCari] = useState('');
    const { data, isPending, isError } = useQuerySamp(uuid, 15000);

    let isi;
    if (isError) isi = Pesan('Gagal memuat data pemain. Akan dicoba lagi otomatis.');
    else if (isPending) isi = Pesan('Memuat…');
    else if (!data.online) isi = Pesan('Server tidak menjawab. Pastikan server sedang menyala.');
    else {
        const lebar = data.max ? Math.min(data.players / data.max, 1) * 100 : 0;
        const tampil = data.list.filter((p) => p.name.toLowerCase().includes(cari.trim().toLowerCase()));

        isi = [
            h('div', { key: 'info', className: 'ahp-kartu' },
                h('div', { className: 'ahp-baris' },
                    h('div', null,
                        h('div', { className: 'ahp-nama' }, data.hostname),
                        h('div', { className: 'ahp-kecil' }, [data.gamemode, data.language, data.password && 'Pakai password'].filter(Boolean).join(' · '))),
                    h('div', { className: 'ahp-angka' }, `${data.players}/${data.max}`)),
                h('div', { className: 'ahp-jalur' }, h('div', { className: 'ahp-isi', style: { width: `${lebar}%` } }))),
        ];

        if (data.players === 0) isi.push(h('div', { key: 'kosong', className: 'ahp-kartu' }, 'Belum ada pemain.'));
        else if (data.list.length === 0) isi.push(h('div', { key: 'tanpa', className: 'ahp-kartu' }, 'Daftar nama tidak dikirim server (SA-MP membatasi kalau pemain lebih dari 100).'));
        else {
            isi.push(
                h('input', { key: 'cari', className: 'ahp-cari', type: 'search', placeholder: 'Cari nama pemain', value: cari, onChange: (e) => setCari(e.target.value) }),
                h('div', { key: 'daftar', className: 'ahp-daftar' },
                    h('div', { className: 'ahp-pemain ahp-kecil' }, h('span', null, 'ID'), h('span', null, 'Nama'), h('span', null, 'Skor'), h('span', null, 'Ping')),
                    tampil.map((p, i) => h('div', { key: `${p.id}-${p.name}-${i}`, className: 'ahp-pemain' },
                        h('span', null, p.id ?? '-'), h('span', null, p.name), h('span', null, p.score), h('span', null, p.ping ?? '-')))));
        }
    }

    return h(ServerContentBlock, { title: 'Players' }, isi);
}

export default {
    setup({ screens, slots }) {
        if (!document.getElementById('ahp-css')) {
            const gaya = document.createElement('style');
            gaya.id = 'ahp-css';
            gaya.textContent = CSS;
            document.head.append(gaya);
        }

        slots.register('dashboard.serverRow.name.after', JumlahPemain);
        screens.register('players', () => Promise.resolve({ default: HalamanPlayers }));
    },
};
