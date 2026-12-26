import { createElement as h } from 'react';

// Ikon garis 24x24, warnanya ikut warna teks.
const GARIS = {
    obrolan: 'M21 12a8 8 0 0 1-8 8H4l2.3-2.8A8 8 0 1 1 21 12ZM8.5 12h.01M12.5 12h.01M16.5 12h.01',
    bola: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.500 18.5 12 21c-2.500-2.500-3.8-5.500-3.8-9S9.500 5.500 12 3Z',
    folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM12 16v-5M9.500 13.500 12 11l2.500 2.500',
    data: 'M12 2c-4.400 0-8 1.300-8 3s3.6 3 8 3 8-1.300 8-3-3.600-3-8-3ZM4 5v14c0 1.700 3.600 3 8 3s8-1.300 8-3V5M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
    ulang: 'M20 11a8 8 0 1 0-2.3 5.700M20 4v7h-7',
};

export function Ikon({ nama }) {
    return h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, style: { flex: 'none' } },
        h('path', { d: GARIS[nama] }));
}
