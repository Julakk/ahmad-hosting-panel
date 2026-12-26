import { createElement as h } from 'react';
import { Ikon } from './ikon.js';

// Pilihan bahasa lewat Google Translate. Panel v2 hanya punya bahasa Inggris.
const DAFTAR = [['en', 'English (asli)'], ['id', 'Indonesia'], ['ms', 'Melayu'], ['es', 'Español'], ['pt', 'Português'], ['ar', 'العربية'], ['hi', 'हिन्दी'], ['ru', 'Русский']];
const KUNCI = 'ah-bahasa';

const CSS = `
.ahb-pilih{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:0 6px 0 12px;border:1px solid var(--border,#2a2845);border-radius:10px;background:var(--card,#100f22);font-size:14px;font-weight:600}
.ahb-pilih select{background:transparent;color:inherit;border:0;padding:6px 2px;font:inherit;cursor:pointer;flex:1;min-width:0}
.ahb-pilih option{background:#100f22;color:#e7e7f5}
#ahb-google,.goog-te-banner-frame,body>.skiptranslate{display:none!important}
body{top:0!important}
`;

function baca() {
    try { return localStorage.getItem(KUNCI) || 'en'; } catch { return 'en'; }
}

function cookie(nilai) {
    const host = location.hostname;
    const domain = ['', host, `.${host}`, `.${host.split('.').slice(-3).join('.')}`];
    for (const d of domain) {
        document.cookie = `googtrans=${nilai}; path=/${d ? `; domain=${d}` : ''}${nilai ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT'}`;
    }
}

function pilih(kode) {
    try { localStorage.setItem(KUNCI, kode); } catch { return; }
    cookie(kode === 'en' ? '' : `/en/${kode}`);
    location.reload();
}

function terjemahkan() {
    // Google Translate mengubah teks milik React; tanpa ini panel bisa error saat pindah halaman.
    const hapus = Node.prototype.removeChild;
    const sisip = Node.prototype.insertBefore;
    Node.prototype.removeChild = function (anak) { return anak && anak.parentNode !== this ? anak : hapus.call(this, anak); };
    Node.prototype.insertBefore = function (baru, acuan) { return acuan && acuan.parentNode !== this ? baru : sisip.call(this, baru, acuan); };

    // Console, editor, dan kode tidak ikut diterjemahkan.
    const lindungi = () => document.querySelectorAll('.xterm,.cm-editor,code,pre').forEach((e) => {
        if (e.getAttribute('translate') !== 'no') { e.setAttribute('translate', 'no'); e.classList.add('notranslate'); }
    });
    new MutationObserver(lindungi).observe(document.body, { childList: true, subtree: true });
    lindungi();

    const wadah = document.createElement('div');
    wadah.id = 'ahb-google';
    document.body.append(wadah);
    window.ahbSiap = () => new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'ahb-google');
    const skrip = document.createElement('script');
    skrip.src = 'https://translate.google.com/translate_a/element.js?cb=ahbSiap';
    skrip.async = true;
    document.head.append(skrip);
}

export function pasangBahasa() {
    if (!document.getElementById('ahb-css')) {
        const gaya = document.createElement('style');
        gaya.id = 'ahb-css';
        gaya.textContent = CSS;
        document.head.append(gaya);
        if (baca() !== 'en') terjemahkan();
    }
}

export function PilihanBahasa() {
    return h('label', { className: 'ahb-pilih notranslate', translate: 'no' }, h(Ikon, { nama: 'bola' }),
        h('select', { 'aria-label': 'Pilih bahasa', value: baca(), onChange: (e) => pilih(e.target.value) },
            DAFTAR.map(([kode, nama]) => h('option', { key: kode, value: kode }, nama))));
}
