/* ============================================================
   MUSIC MIXER — trình ghép nhạc dùng chung
   - thu-vien-nhac.html  : data-mixer-mode="admin"  (xuất MP3 + JSON)
   - nhac-cuoi.html      : data-mixer-mode="public" (chỉ JSON thiết kế)
   Thư viện: products/shared/music/manifest.json
   Playlist cưới: products/shared/music/playlists.json (8 playlist P1–P8;
   bài chưa có MP3 chỉ nghe trên YouTube, không thêm được vào bản ghép)
   Xuất MP3 (chỉ admin): OfflineAudioContext → lamejs 128kbps (assets/js/lame.min.js)
   ============================================================ */
(function () {
    'use strict';

    const root = document.querySelector('[data-mixer-mode]');
    if (!root) return;

    const ADMIN = root.dataset.mixerMode === 'admin';
    const MODE = ADMIN ? 'admin' : 'public';
    const MANIFEST_URL = root.dataset.manifest || 'products/shared/music/manifest.json';
    const PLAYLIST_URL = MANIFEST_URL.replace(/manifest\.json$/, 'playlists.json');
    const ZALO = root.dataset.zalo || 'https://zalo.me/0334884895';
    const MESSENGER = root.dataset.messenger || 'https://m.me/templexa';
    const LS_KEY = 'tmx-music-mix-v1:' + MODE;
    const FORMAT_APP = 'templexa-music-mix';
    const FORMAT_VERSION = 1;
    const FADE = 0.4;          // giây mờ đầu/cuối mỗi đoạn
    const MAX_VOL = 1.5;       // 150%
    const MIN_LEN = 0.5;       // đoạn ngắn nhất (giây)
    const SR = 44100;
    const DEFAULT_NAME = 'Nhạc cưới của chúng mình';

    /* ---------------- Icon SVG ---------------- */
    const sv = (p, extra) => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"' + (extra || '') + '>' + p + '</svg>';
    const I = {
        play: sv('<path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l12-7.2a1 1 0 0 0 0-1.72l-12-7.2A1 1 0 0 0 7 4.8z" fill="currentColor"/>'),
        pause: sv('<rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/>'),
        stop: sv('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'),
        back: sv('<path d="M6 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M19 5.8v12.4a.9.9 0 0 1-1.4.75L9 13.1a1.3 1.3 0 0 1 0-2.2l8.6-5.85A.9.9 0 0 1 19 5.8z" fill="currentColor"/>'),
        plus: sv('<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
        trash: sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
        copy: sv('<rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/>'),
        up: sv('<path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        down: sv('<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        grip: sv('<g fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></g>'),
        search: sv('<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
        upload: sv('<path d="M12 16V4M7 9l5-5 5 5M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
        download: sv('<path d="M12 4v12M7 11l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
        folder: sv('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1H3z" fill="currentColor" opacity=".35"/><path d="M3 10h18l-1.6 8.2A2 2 0 0 1 17.4 20H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M3 18V7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
        file: sv('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 3v5h5M9.5 13.5l-1.5 1.5 1.5 1.5M14.5 13.5l1.5 1.5-1.5 1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
        music: sv('<path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="16" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/>'),
        wave: sv('<path d="M3 12h2M7 8v8M11 4v16M15 7v10M19 10v4M21 12h0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
        vol: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
        volLow: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
        mute: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
        undo: sv('<path d="M9 14L4 9l5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
        clip: sv('<rect x="6" y="4" width="12" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
        close: sv('<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
        check: sv('<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        warn: sv('<path d="M12 3.5L2.5 20h19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.5M12 17.2v.3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
        share: sv('<circle cx="18" cy="5.5" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="12" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="18.5" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1" stroke="currentColor" stroke-width="2"/>'),
        scissors: sv('<circle cx="6" cy="6.5" r="2.8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="17.5" r="2.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.2 8.2L20 18M8.2 15.8L20 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
        pencil: sv('<path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
        messenger: sv('<path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.2 5.49 3.12 7.36V22l2.83-1.55c.8.22 1.65.35 2.55.35h.5C17.64 20.8 22 16.67 22 11.7S17.64 2 12 2zm1.13 12.2l-2.79-2.98-5.44 2.98 5.98-6.35 2.86 2.98 5.37-2.98-5.98 6.35z" fill="currentColor"/>'),
        chat: sv('<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>')
    };

    /* ---------------- Tiện ích ---------------- */
    const $ = (sel, el) => (el || root).querySelector(sel);
    const $$ = (sel, el) => Array.from((el || root).querySelectorAll(sel));
    const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const r1 = n => Math.round(n * 10) / 10;
    const r2 = n => Math.round(n * 100) / 100;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const tick = () => new Promise(r => setTimeout(r, 0));
    const noMark = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
    const slug = s => noMark(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    function fmt(s) {
        if (s == null || !isFinite(s)) return '--:--';
        s = Math.max(0, s);
        const m = Math.floor(s / 60), ss = Math.floor(s % 60);
        return m + ':' + String(ss).padStart(2, '0');
    }
    function fmtP(s) {   // 1:05.3
        if (s == null || !isFinite(s)) return '--:--';
        s = Math.max(0, r1(s));
        const m = Math.floor(s / 60), rest = s - m * 60;
        return m + ':' + (rest < 10 ? '0' : '') + rest.toFixed(1);
    }
    function prettyName(n) {
        n = String(n || '').trim();
        if (n && n === n.toLowerCase()) n = n.replace(/(^|\s)\S/g, c => c.toUpperCase());
        return n;
    }
    const isTouch = e => e.pointerType === 'touch' || e.pointerType === 'pen';

    /* ---------------- Trạng thái ---------------- */
    const st = {
        lib: [], genres: [], playlists: [], segs: [], sel: null, genre: 'all', playlist: 'all', q: '',
        name: DEFAULT_NAME, uid: 1, undo: [], loaded: false
    };
    let actx = null;          // AudioContext để phát
    let decCtx = null;        // OfflineAudioContext chỉ để giải mã (không cần thao tác người dùng)
    const bufs = new Map();   // trackId -> Promise<AudioBuffer>
    const ready = new Map();  // trackId -> AudioBuffer
    const peaks = new Map();  // trackId -> Float32Array
    const libAudio = new Audio();
    libAudio.preload = 'none';
    let libPlayingId = null;
    const play = { kind: null, nodes: [], base: 0, off: 0, total: 0, end: 0, raf: 0, uid: null };
    let pos = 0;              // vị trí đầu phát trong bản ghép (giây)
    let playToken = 0;
    let colors = null;
    let lastDlUrl = null;

    function getCtx() {
        if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended') actx.resume();
        return actx;
    }
    function getDecCtx() {
        if (!decCtx) {
            const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
            decCtx = O ? new O(2, SR, SR) : getCtx();
        }
        return decCtx;
    }
    const findTrack = id => st.lib.find(t => t.id === id);
    const getSeg = uid => st.segs.find(s => s.uid === +uid);
    const clipEl = uid => $('.mm-clip[data-uid="' + uid + '"]');
    const totalOf = list => (list || st.segs).reduce((a, s) => a + (s.end - s.start), 0);

    /* ---------------- Khung giao diện ---------------- */
    function shell() {
        const btn = (act, icon, label, cls, tip) =>
            '<button type="button" class="mm-btn ' + (cls || '') + '" data-act="' + act + '"' + (tip ? ' data-tip="' + esc(tip) + '"' : '') + '>' + icon + '<span>' + label + '</span></button>';
        root.innerHTML =
            '<div class="mm-top">' +
                '<div class="mm-brand">' +
                    '<span class="mm-brand-icon">' + I.wave + '</span>' +
                    '<div class="mm-brand-main">' +
                        '<label class="mm-name" data-tip="Đặt tên cho bản ghép">' +
                            '<input type="text" class="mm-name-input" maxlength="80" spellcheck="false" aria-label="Tên bản ghép">' + I.pencil +
                        '</label>' +
                        '<div class="mm-stats" data-ref="stats"></div>' +
                    '</div>' +
                '</div>' +
                '<div class="mm-actions">' +
                    btn('undo', I.undo, 'Hoàn tác', 'is-ghost', 'Hoàn tác thao tác vừa làm (Ctrl/Cmd + Z)') +
                    btn('open', I.folder, 'Mở file thiết kế', 'is-ghost', 'Mở lại file .json đã lưu để xem hoặc sửa tiếp') +
                    btn('copy', I.clip, 'Sao chép mô tả', 'is-ghost', 'Sao chép danh sách đoạn nhạc để dán vào tin nhắn') +
                    btn('save', I.file, 'Lưu file thiết kế', ADMIN ? 'is-soft' : 'is-primary', 'Tải file .json mô tả bản ghép (Ctrl/Cmd + S)') +
                    (ADMIN ? btn('mp3', I.download, 'Xuất MP3', 'is-primary', 'Dựng bản ghép thành 1 file MP3 128kbps') : '') +
                '</div>' +
            '</div>' +
            '<div class="mm-alert" data-ref="alert" hidden></div>' +
            '<div class="mm-out" data-ref="out"></div>' +
            '<div class="mm-body">' +
                '<aside class="mm-lib" aria-label="Thư viện nhạc">' +
                    '<div class="mm-sec-head"><span class="mm-step">1</span><h2 class="mm-h2">Thư viện nhạc</h2><span class="mm-count" data-ref="libCount"></span></div>' +
                    '<label class="mm-search">' + I.search + '<input type="search" data-ref="search" placeholder="Tìm bài hát, ví dụ: perfect, mot doi…" aria-label="Tìm bài hát"></label>' +
                    '<div class="mm-chips" data-ref="chips" role="toolbar" aria-label="Lọc thể loại"></div>' +
                    '<div class="mm-chips mm-pl-chips" data-ref="plChips" role="toolbar" aria-label="Lọc theo playlist cưới" hidden></div>' +
                    '<div class="mm-tracks" data-ref="tracks" role="list">' + skeleton() + '</div>' +
                    (ADMIN ?
                        '<button type="button" class="mm-upload" data-act="upload">' + I.upload +
                            '<span><b>Thêm nhạc từ máy</b><small>Kéo thả file MP3 vào đây hoặc bấm để chọn. Chỉ giữ trong tab này.</small></span>' +
                        '</button><input type="file" data-ref="uploadInput" accept="audio/*,.mp3" multiple hidden>' : '') +
                '</aside>' +
                '<section class="mm-editor" aria-label="Bản ghép">' +
                    '<div class="mm-sec-head"><span class="mm-step">2</span><h2 class="mm-h2">Bản ghép</h2>' +
                        '<span class="mm-hint" data-ref="edHint">' + I.scissors + 'Kéo hai mép tím trên sóng nhạc để cắt</span>' +
                        '<button type="button" class="mm-link-btn" data-act="clear" data-tip="Xoá toàn bộ bản ghép">' + I.trash + '<span>Xoá hết</span></button>' +
                    '</div>' +
                    '<div class="mm-tl" data-ref="tl" hidden>' +
                        '<div class="mm-ruler" data-ref="ruler"></div>' +
                        '<div class="mm-tl-track" data-ref="tlTrack"></div>' +
                        '<div class="mm-tl-ph" data-ref="tlPh"><i></i></div>' +
                    '</div>' +
                    '<div class="mm-clips" data-ref="clips"></div>' +
                    '<div class="mm-empty" data-ref="empty">' +
                        '<div class="mm-empty-art">' + I.music + '</div>' +
                        '<h3>Bản ghép đang trống</h3>' +
                        '<ol class="mm-empty-steps">' +
                            '<li><b>Chọn bài</b> trong Thư viện nhạc, bấm <span class="mm-kbd-ico">' + I.play + '</span> để nghe thử.</li>' +
                            '<li>Bấm <b>Thêm</b> để đưa bài vào bản ghép — thêm bao nhiêu bài cũng được.</li>' +
                            '<li><b>Kéo hai mép tím</b> trên sóng nhạc để giữ lại đoạn hay nhất.</li>' +
                        '</ol>' +
                        '<button type="button" class="mm-btn is-ghost" data-act="open">' + I.folder + '<span>Mở file thiết kế đã lưu</span></button>' +
                    '</div>' +
                '</section>' +
            '</div>' +
            '<div class="mm-transport" data-ref="transport">' +
                '<button type="button" class="mm-play" data-act="toggle" aria-label="Nghe thử bản ghép" data-tip="Phát / tạm dừng (phím Space)">' + I.play + '</button>' +
                '<div class="mm-tp-main">' +
                    '<div class="mm-tp-row">' +
                        '<span class="mm-tp-label" data-ref="tpLabel">Nghe thử bản ghép</span>' +
                        '<span class="mm-tp-time"><b data-ref="tpCur">0:00</b> / <span data-ref="tpTot">0:00</span></span>' +
                    '</div>' +
                    '<div class="mm-scrub" data-ref="scrub" role="slider" tabindex="0" aria-label="Vị trí phát" aria-valuemin="0"><div class="mm-scrub-fill" data-ref="scrubFill"></div><div class="mm-scrub-knob" data-ref="scrubKnob"></div></div>' +
                '</div>' +
                '<button type="button" class="mm-tp-btn" data-act="rewind" aria-label="Về đầu" data-tip="Dừng và về đầu bản ghép">' + I.back + '</button>' +
                '<span class="mm-tp-keys"><kbd>Space</kbd> phát/dừng <kbd>Del</kbd> xoá đoạn</span>' +
            '</div>' +
            '<input type="file" data-ref="jsonInput" accept=".json,application/json" hidden>' +
            '<div class="mm-toast" data-ref="toast" role="status" aria-live="polite"></div>' +
            '<div class="mm-tip" data-ref="tip" role="tooltip"></div>';
    }
    function skeleton() {
        let h = '';
        for (let i = 0; i < 6; i++) h += '<div class="mm-track is-skel"><span class="mm-tplay"></span><div class="mm-tinfo"><i></i><i></i></div></div>';
        return h;
    }
    const ref = name => $('[data-ref="' + name + '"]');

    /* ---------------- Thông báo ---------------- */
    function toast(msg) {
        const el = ref('toast');
        el.textContent = msg;
        el.classList.add('is-show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => el.classList.remove('is-show'), 2800);
    }
    function alertBox(type, html) {
        const el = ref('alert');
        if (!html) { el.hidden = true; el.innerHTML = ''; return; }
        el.className = 'mm-alert is-' + type;
        el.innerHTML = '<span class="mm-alert-ico">' + (type === 'ok' ? I.check : I.warn) + '</span><div class="mm-alert-msg">' + html + '</div>' +
            '<button type="button" class="mm-icon" data-act="closeAlert" aria-label="Đóng">' + I.close + '</button>';
        el.hidden = false;
    }

    /* ---------------- Tooltip (chuột) ---------------- */
    function bindTips() {
        const tip = ref('tip');
        let cur = null;
        root.addEventListener('pointerover', e => {
            if (e.pointerType !== 'mouse') return;
            const t = e.target.closest('[data-tip]');
            if (!t || t === cur) return;
            cur = t;
            tip.textContent = t.dataset.tip;
            tip.classList.add('is-show');
            const r = t.getBoundingClientRect();
            const tw = tip.offsetWidth, th = tip.offsetHeight;
            let x = r.left + r.width / 2 - tw / 2;
            x = clamp(x, 8, window.innerWidth - tw - 8);
            let y = r.top - th - 8;
            if (y < 70) y = r.bottom + 8;
            tip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
        });
        root.addEventListener('pointerout', e => {
            if (!cur) return;
            if (e.relatedTarget && cur.contains(e.relatedTarget)) return;
            cur = null; tip.classList.remove('is-show');
        });
        root.addEventListener('pointerdown', () => { cur = null; tip.classList.remove('is-show'); });
        window.addEventListener('scroll', () => { cur = null; tip.classList.remove('is-show'); }, { passive: true });
    }

    /* ---------------- Thư viện ---------------- */
    async function loadManifest() {
        try {
            const r = await fetch(MANIFEST_URL, { cache: 'no-cache' });
            if (!r.ok) throw new Error('HTTP ' + r.status);
            const m = await r.json();
            st.lib = (m.tracks || []).map(t => Object.assign({}, t, { name: prettyName(t.name), uploaded: false }));
            const order = ['wedding', 'romantic'];
            const gs = Array.from(new Set(st.lib.map(t => t.genre)));
            gs.sort((a, b) => {
                const ia = order.indexOf(a), ib = order.indexOf(b);
                return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
            });
            const rank = g => gs.indexOf(g);
            st.lib.sort((a, b) => rank(a.genre) - rank(b.genre));
            st.genres = gs.map((g, i) => ({ id: g, label: (st.lib.find(t => t.genre === g) || {}).genreLabel || g, n: st.lib.filter(t => t.genre === g).length, idx: i }));
            st.loaded = true;
            ref('libCount').textContent = st.lib.length + ' bài';
            renderChips(); renderLib();
            loadPlaylists();
        } catch (e) {
            ref('tracks').innerHTML = '<div class="mm-lib-empty">' + I.warn + '<p>Không tải được thư viện nhạc. Hãy tải lại trang hoặc thử lại sau ít phút.</p></div>';
            console.warn('[music-mixer] manifest:', e);
        }
    }
    // Playlist cưới (playlists.json) — tải kèm, thiếu file thì ẩn lặng lẽ.
    async function loadPlaylists() {
        try {
            const r = await fetch(PLAYLIST_URL, { cache: 'no-cache' });
            if (!r.ok) return;
            const d = await r.json();
            st.playlists = (d.playlists || []).map(p => Object.assign({}, p, { tracks: p.tracks || [] }));
            renderPlChips();
            if (st.playlist !== 'all') renderLib();
        } catch (e) { console.warn('[music-mixer] playlists:', e); }
    }
    const findTrackByMp3 = mp3 => st.lib.find(t => {
        try { return decodeURIComponent(t.path) === mp3; } catch (e) { return t.path === mp3; }
    });
    function renderPlChips() {
        const box = ref('plChips');
        if (!box) return;
        if (!st.playlists.length) { box.hidden = true; return; }
        box.hidden = false;
        let h = '<span class="mm-pl-label">Playlist cưới:</span>';
        st.playlists.forEach(p => {
            const short = String(p.name || '').split('–')[0].trim();
            h += '<button type="button" class="mm-chip mm-pl-chip' + (st.playlist === p.id ? ' is-on' : '') + '" data-playlist="' + esc(p.id) + '" aria-pressed="' + (st.playlist === p.id) + '">' + esc(p.id + ' · ' + short) + '<small>' + p.count + '</small></button>';
        });
        box.innerHTML = h;
    }
    function genreIdx(g) { const x = st.genres.find(x => x.id === g); return x ? x.idx % 7 : 7; }
    function renderChips() {
        const up = st.lib.filter(t => t.uploaded).length;
        let h = chip('all', 'Tất cả', st.lib.length - up);
        st.genres.forEach(g => { h += chip(g.id, g.label, g.n); });
        if (up) h += chip('upload', 'Nhạc tải lên', up);
        ref('chips').innerHTML = h;
        function chip(id, label, n) {
            return '<button type="button" class="mm-chip' + (st.genre === id ? ' is-on' : '') + '" data-genre="' + esc(id) + '" aria-pressed="' + (st.genre === id) + '">' + esc(label) + '<small>' + n + '</small></button>';
        }
    }
    function libFiltered() {
        const q = noMark(st.q.trim());
        return st.lib.filter(t => {
            if (st.genre === 'upload') { if (!t.uploaded) return false; }
            else if (st.genre !== 'all' && t.genre !== st.genre) return false;
            if (q && !noMark(t.name + ' ' + (t.artist || '') + ' ' + (t.genreLabel || '') + ' ' + (t.file || '')).includes(q)) return false;
            return true;
        });
    }
    function renderLib() {
        if (!st.loaded) return;
        if (st.playlist !== 'all') { renderPlaylistLib(); return; }
        const list = libFiltered();
        const box = ref('tracks');
        if (!list.length) {
            box.innerHTML = '<div class="mm-lib-empty">' + I.search + '<p>Không tìm thấy bài nào phù hợp.<br>Thử từ khoá khác hoặc chọn “Tất cả”.</p></div>';
            return;
        }
        const counts = {};
        st.segs.forEach(s => { counts[s.trackId] = (counts[s.trackId] || 0) + 1; });
        box.innerHTML = list.map(t => {
            const on = libPlayingId === t.id;
            const n = counts[t.id] || 0;
            return '<div class="mm-track' + (on ? ' is-playing' : '') + (n ? ' is-added' : '') + '" data-id="' + esc(t.id) + '" role="listitem">' +
                '<button type="button" class="mm-tplay" data-act="preview" aria-label="' + (on ? 'Dừng nghe ' : 'Nghe thử ') + esc(t.name) + '" data-tip="' + (on ? 'Dừng' : 'Nghe thử') + '">' + (on ? I.pause : I.play) + '</button>' +
                '<div class="mm-tinfo">' +
                    '<div class="mm-tname" title="' + esc(t.name) + '">' + esc(t.name) + '</div>' +
                    '<div class="mm-tmeta"><span class="mm-tag g-' + (t.uploaded ? 'up' : genreIdx(t.genre)) + '">' + esc(t.uploaded ? 'Tải lên' : t.genreLabel) + '</span>' +
                        (t.artist ? '<span>' + esc(t.artist) + '</span>' : '') +
                        '<span>' + fmt(t.duration) + '</span>' + (n ? '<span class="mm-added" title="Đã có trong bản ghép">' + I.check + (n > 1 ? '×' + n : 'Đã thêm') + '</span>' : '') + '</div>' +
                    '<div class="mm-tprog"><i></i></div>' +
                '</div>' +
                '<button type="button" class="mm-tadd" data-act="add" aria-label="Thêm ' + esc(t.name) + ' vào bản ghép" data-tip="Thêm vào bản ghép">' + I.plus + '<span>Thêm</span></button>' +
            '</div>';
        }).join('');
    }
    // Chế độ xem theo playlist cưới: bài có MP3 ghép được như thường,
    // bài chỉ có link YouTube thì hiện nút nghe trên YouTube (không thêm được).
    function renderPlaylistLib() {
        const p = st.playlists.find(x => x.id === st.playlist);
        const box = ref('tracks');
        if (!p) { st.playlist = 'all'; renderPlChips(); renderLib(); return; }
        const q = noMark(st.q.trim());
        const entries = p.tracks.filter(e => {
            if (!q) return true;
            return noMark(e.title + ' ' + (e.artist || '') + ' ' + (e.moment || '')).includes(q);
        });
        const counts = {};
        st.segs.forEach(s => { counts[s.trackId] = (counts[s.trackId] || 0) + 1; });
        const nMp3 = p.tracks.filter(e => e.status === 'co-mp3').length;
        let h = '<div class="mm-pl-info"><b>' + esc(p.id + ' · ' + p.name) + '</b>' +
            '<span>' + esc(p.moment) + ' — ' + esc(p.style) + '</span>' +
            '<span>' + nMp3 + '/' + p.count + ' bài có MP3 để ghép · ' + (p.count - nMp3) + ' bài chỉ nghe trên YouTube</span></div>';
        if (!entries.length) {
            box.innerHTML = h + '<div class="mm-lib-empty">' + I.search + '<p>Không tìm thấy bài nào phù hợp.<br>Thử từ khoá khác.</p></div>';
            return;
        }
        h += entries.map(e => {
            const t = e.mp3 ? findTrackByMp3(e.mp3) : null;
            const note = e.note ? '<div class="mm-tnote">' + esc(e.note) + '</div>' : '';
            if (!t) {
                return '<div class="mm-track is-yt" role="listitem">' +
                    '<span class="mm-tplay is-yt-ico" aria-hidden="true">' + I.music + '</span>' +
                    '<div class="mm-tinfo">' +
                        '<div class="mm-tname" title="' + esc(e.title) + '">' + esc(e.title) + '</div>' +
                        '<div class="mm-tmeta"><span>' + esc(e.artist || '') + '</span><span>Chưa có MP3</span></div>' + note +
                    '</div>' +
                    '<a class="mm-tadd mm-yt" href="' + esc(e.youtube || '') + '" target="_blank" rel="noopener">' + I.share + '<span>Nghe trên YouTube</span></a>' +
                '</div>';
            }
            const on = libPlayingId === t.id;
            const n = counts[t.id] || 0;
            return '<div class="mm-track' + (on ? ' is-playing' : '') + (n ? ' is-added' : '') + '" data-id="' + esc(t.id) + '" role="listitem">' +
                '<button type="button" class="mm-tplay" data-act="preview" aria-label="' + (on ? 'Dừng nghe ' : 'Nghe thử ') + esc(t.name) + '" data-tip="' + (on ? 'Dừng' : 'Nghe thử') + '">' + (on ? I.pause : I.play) + '</button>' +
                '<div class="mm-tinfo">' +
                    '<div class="mm-tname" title="' + esc(t.name) + '">' + esc(t.name) + '</div>' +
                    '<div class="mm-tmeta"><span class="mm-tag g-' + genreIdx(t.genre) + '">' + esc(t.genreLabel) + '</span>' +
                        '<span>' + esc(e.artist || '') + '</span>' +
                        '<span>' + fmt(t.duration) + '</span>' + (n ? '<span class="mm-added" title="Đã có trong bản ghép">' + I.check + (n > 1 ? '×' + n : 'Đã thêm') + '</span>' : '') + '</div>' + note +
                    '<div class="mm-tprog"><i></i></div>' +
                '</div>' +
                '<button type="button" class="mm-tadd" data-act="add" aria-label="Thêm ' + esc(t.name) + ' vào bản ghép" data-tip="Thêm vào bản ghép">' + I.plus + '<span>Thêm</span></button>' +
            '</div>';
        }).join('');
        box.innerHTML = h;
    }
    function previewTrack(t) {
        const was = libPlayingId === t.id;
        stopAll();
        if (was) return;
        if (!t.path && !t.fileObj) return;
        if (t.fileObj) { if (!t.objUrl) t.objUrl = URL.createObjectURL(t.fileObj); libAudio.src = t.objUrl; }
        else libAudio.src = t.path;
        libAudio.currentTime = 0;
        libAudio.volume = 0.9;
        libPlayingId = t.id;
        renderLib();
        const p = libAudio.play();
        if (p && p.catch) p.catch(err => {
            if (libPlayingId !== t.id) return;
            libPlayingId = null; renderLib();
            if (err && err.name !== 'AbortError') toast('Không phát được bài này.');
        });
    }
    libAudio.addEventListener('timeupdate', () => {
        if (!libPlayingId) return;
        const row = $('.mm-track[data-id="' + CSS.escape(libPlayingId) + '"] .mm-tprog i');
        if (row && libAudio.duration) row.style.width = (libAudio.currentTime / libAudio.duration * 100).toFixed(2) + '%';
    });
    libAudio.addEventListener('ended', () => { libPlayingId = null; renderLib(); });

    /* ---- Nhạc tải lên (admin) ---- */
    async function handleUpload(files) {
        const ok = Array.from(files || []).filter(f => /audio|\.mp3$/i.test(f.type + ' ' + f.name));
        if (!ok.length) { toast('Chỉ nhận file nhạc (MP3).'); return; }
        toast('Đang đọc ' + ok.length + ' file…');
        let added = 0;
        for (const f of ok) {
            const id = 'upload:' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
            const t = { id, name: f.name.replace(/\.[a-z0-9]+$/i, ''), file: f.name, genre: 'upload', genreLabel: 'Tải lên', path: null, duration: null, size: f.size, uploaded: true, fileObj: f };
            st.lib.push(t);
            try { const b = await decode(t); t.duration = b.duration; added++; }
            catch (e) { st.lib = st.lib.filter(x => x.id !== id); alertBox('err', 'Không đọc được file <b>' + esc(f.name) + '</b>.'); }
        }
        if (added) { st.genre = 'upload'; st.playlist = 'all'; renderPlChips(); renderChips(); renderLib(); toast('Đã thêm ' + added + ' bài tải lên vào thư viện.'); }
    }

    /* ---------------- Giải mã + sóng nhạc ---------------- */
    function decode(t) {
        if (!t) return Promise.reject(new Error('Bài nhạc không còn trong thư viện'));
        if (bufs.has(t.id)) return bufs.get(t.id);
        const p = (async () => {
            let ab;
            if (t.fileObj) ab = await t.fileObj.arrayBuffer();
            else {
                const r = await fetch(t.path);
                if (!r.ok) throw new Error('Không tải được file nhạc (' + r.status + ')');
                ab = await r.arrayBuffer();
            }
            const ctx = getDecCtx();
            const buf = await new Promise((res, rej) => {
                const pr = ctx.decodeAudioData(ab, res, rej);
                if (pr && pr.then) pr.then(res, rej);
            });
            ready.set(t.id, buf);
            return buf;
        })();
        bufs.set(t.id, p);
        p.catch(() => bufs.delete(t.id));
        return p;
    }
    function getPeaks(id) {
        if (peaks.has(id)) return peaks.get(id);
        const buf = ready.get(id);
        if (!buf) return null;
        const N = 1200;
        const c0 = buf.getChannelData(0), c1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : c0;
        const step = c0.length / N, out = new Float32Array(N);
        let max = 0;
        for (let i = 0; i < N; i++) {
            const s = Math.floor(i * step), e = Math.floor((i + 1) * step);
            const stride = Math.max(1, Math.floor((e - s) / 96));
            let p = 0;
            for (let j = s; j < e; j += stride) {
                const v = Math.max(Math.abs(c0[j]), Math.abs(c1[j]));
                if (v > p) p = v;
            }
            out[i] = p; if (p > max) max = p;
        }
        if (max > 0) for (let i = 0; i < N; i++) out[i] = Math.pow(out[i] / max, 0.85);
        peaks.set(id, out);
        return out;
    }
    function getColors() {
        if (colors) return colors;
        const cs = getComputedStyle(root);
        const g = n => cs.getPropertyValue(n).trim();
        colors = { on: g('--mm-wave-on'), on2: g('--mm-wave-on-2'), off: g('--mm-wave-off'), mini: g('--mm-wave-mini') };
        return colors;
    }
    function sizeCanvas(cv) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        return dpr;
    }
    function drawClipWave(seg) {
        const card = clipEl(seg.uid); if (!card) return;
        const cv = $('.mm-wave canvas', card); if (!cv) return;
        const dpr = sizeCanvas(cv);
        const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
        ctx.clearRect(0, 0, W, H);
        const pk = getPeaks(seg.trackId);
        if (!pk || !seg.full) return;
        const c = getColors();
        const bw = 2 * dpr, gap = 1.2 * dpr, n = Math.floor(W / (bw + gap));
        const a = seg.start / seg.full, b = seg.end / seg.full, mid = H / 2;
        const grad = ctx.createLinearGradient(0, 0, W, 0);
        grad.addColorStop(0, c.on); grad.addColorStop(1, c.on2);
        for (let i = 0; i < n; i++) {
            const f0 = i / n, f1 = (i + 1) / n;
            const s = Math.floor(f0 * pk.length), e = Math.max(s + 1, Math.floor(f1 * pk.length));
            let p = 0; for (let j = s; j < e; j++) if (pk[j] > p) p = pk[j];
            const h = Math.max(2 * dpr, p * (H - 10 * dpr));
            const x = i * (bw + gap);
            const inside = (f0 + f1) / 2 >= a && (f0 + f1) / 2 <= b;
            ctx.fillStyle = inside ? grad : c.off;
            roundBar(ctx, x, mid - h / 2, bw, h, bw / 2);
        }
    }
    function roundBar(ctx, x, y, w, h, r) {
        if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
        else ctx.fillRect(x, y, w, h);
    }
    function drawMini(cv, seg) {
        const dpr = sizeCanvas(cv);
        const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
        ctx.clearRect(0, 0, W, H);
        const pk = getPeaks(seg.trackId);
        if (!pk || !seg.full) return;
        const c = getColors();
        ctx.fillStyle = c.mini;
        const bw = 1.5 * dpr, gap = 1 * dpr, n = Math.max(1, Math.floor(W / (bw + gap)));
        const s0 = seg.start / seg.full * pk.length, s1 = seg.end / seg.full * pk.length;
        for (let i = 0; i < n; i++) {
            const s = Math.floor(s0 + (s1 - s0) * i / n), e = Math.max(s + 1, Math.floor(s0 + (s1 - s0) * (i + 1) / n));
            let p = 0; for (let j = s; j < e && j < pk.length; j++) if (pk[j] > p) p = pk[j];
            const h = Math.max(1.5 * dpr, p * H * 0.9);
            ctx.fillRect(i * (bw + gap), (H - h) / 2, bw, h);
        }
    }

    /* ---------------- Bản ghép: render ---------------- */
    function renderAll() {
        renderStats(); renderTimeline(); renderClips(); renderLib(); updateTransport();
    }
    function renderStats() {
        const n = st.segs.length, tot = totalOf();
        ref('stats').innerHTML = n
            ? '<span><b>' + n + '</b> đoạn</span><span class="mm-dot"></span><span>Tổng <b>' + fmt(tot) + '</b></span><span class="mm-dot"></span><span class="mm-saved">' + I.check + 'Đã tự lưu trên máy</span>'
            : '<span>Chưa có đoạn nào</span>';
        ref('tpTot').textContent = fmt(tot);
        ref('empty').hidden = !!n;
        ref('tl').hidden = !n;
        ref('edHint').hidden = !n;
        $('[data-act="clear"]').hidden = !n;
        root.classList.toggle('has-segs', !!n);
        $$('[data-act="save"],[data-act="mp3"],[data-act="copy"],[data-act="toggle"],[data-act="rewind"]').forEach(b => { b.disabled = !n; });
        $('[data-act="undo"]').disabled = !st.undo.length;
    }
    function rulerStep(tot) {
        const steps = [5, 10, 15, 30, 60, 120, 300];
        for (const s of steps) if (tot / s <= 8) return s;
        return 600;
    }
    function renderTimeline() {
        const tot = totalOf();
        if (!st.segs.length || tot <= 0) { ref('tlTrack').innerHTML = ''; ref('ruler').innerHTML = ''; return; }
        const step = rulerStep(tot);
        let rh = '';
        for (let t = 0; t <= tot + 0.001; t += step) {
            const p = t / tot * 100;
            if (p > 97 && t > 0) break;
            rh += '<span style="left:' + p.toFixed(3) + '%">' + fmt(t) + '</span>';
        }
        ref('ruler').innerHTML = rh;
        ref('tlTrack').innerHTML = st.segs.map((s, i) => {
            const d = s.end - s.start;
            return '<button type="button" class="mm-blk c-' + (i % 6) + (s.uid === st.sel ? ' is-sel' : '') + '" data-uid="' + s.uid + '" style="flex-grow:' + d.toFixed(2) + '" aria-label="Đoạn ' + (i + 1) + ': ' + esc(s.name) + ', ' + fmt(d) + '">' +
                '<canvas class="mm-blk-wave"></canvas>' +
                '<span class="mm-blk-label"><b>' + (i + 1) + '</b>' + esc(s.name) + '</span>' +
                '<span class="mm-blk-time">' + fmt(d) + '</span>' +
            '</button>';
        }).join('');
        $$('.mm-blk', ref('tlTrack')).forEach(b => { const s = getSeg(b.dataset.uid); if (s) drawMini($('canvas', b), s); });
        placePlayhead();
    }
    function clipHTML(s, i) {
        return '<article class="mm-clip c-' + (i % 6) + (s.uid === st.sel ? ' is-sel' : '') + '" data-uid="' + s.uid + '">' +
            '<div class="mm-clip-head">' +
                '<button type="button" class="mm-grip" data-act="grip" aria-label="Kéo để đổi thứ tự" data-tip="Giữ và kéo để đổi thứ tự">' + I.grip + '</button>' +
                '<span class="mm-clip-num">' + (i + 1) + '</span>' +
                '<div class="mm-clip-title"><b>' + esc(s.name) + '</b><small>' + esc(s.genreLabel || '') + ' · bài gốc ' + fmt(s.full) + '</small></div>' +
                '<div class="mm-clip-tools">' +
                    '<button type="button" class="mm-btn is-sm is-soft mm-clip-play" data-act="playClip" data-tip="Nghe riêng đoạn đã cắt">' + I.play + '<span>Nghe đoạn</span></button>' +
                    '<button type="button" class="mm-icon" data-act="up" aria-label="Đưa lên trên" data-tip="Đưa lên trên"' + (i === 0 ? ' disabled' : '') + '>' + I.up + '</button>' +
                    '<button type="button" class="mm-icon" data-act="down" aria-label="Đưa xuống dưới" data-tip="Đưa xuống dưới"' + (i === st.segs.length - 1 ? ' disabled' : '') + '>' + I.down + '</button>' +
                    '<button type="button" class="mm-icon" data-act="dup" aria-label="Nhân bản đoạn" data-tip="Nhân bản đoạn này">' + I.copy + '</button>' +
                    '<button type="button" class="mm-icon is-danger" data-act="del" aria-label="Xoá đoạn" data-tip="Xoá đoạn (phím Delete)">' + I.trash + '</button>' +
                '</div>' +
            '</div>' +
            '<div class="mm-wave">' +
                '<canvas></canvas>' +
                '<div class="mm-shade is-l"></div><div class="mm-shade is-r"></div>' +
                '<div class="mm-selbox"></div>' +
                '<div class="mm-h is-l" tabindex="0" role="slider" aria-label="Điểm bắt đầu cắt"><span class="mm-h-bar"></span><em class="mm-h-time"></em></div>' +
                '<div class="mm-h is-r" tabindex="0" role="slider" aria-label="Điểm kết thúc cắt"><span class="mm-h-bar"></span><em class="mm-h-time"></em></div>' +
                '<div class="mm-wph"></div>' +
                '<div class="mm-wave-msg"><span class="mm-spin"></span>Đang tải sóng nhạc…</div>' +
            '</div>' +
            '<div class="mm-clip-foot">' +
                '<label class="mm-field"><span>Bắt đầu</span><span class="mm-num"><input type="number" class="in-start" step="0.1" min="0" inputmode="decimal"><i>giây</i></span></label>' +
                '<label class="mm-field"><span>Kết thúc</span><span class="mm-num"><input type="number" class="in-end" step="0.1" min="0" inputmode="decimal"><i>giây</i></span></label>' +
                '<div class="mm-len"><span>Độ dài đoạn</span><b class="o-len"></b></div>' +
                '<div class="mm-vol"><span class="mm-vol-ico"></span>' +
                    '<input type="range" class="in-vol" min="0" max="150" step="5" aria-label="Âm lượng đoạn ' + (i + 1) + '">' +
                    '<output class="o-vol"></output>' +
                '</div>' +
            '</div>' +
        '</article>';
    }
    function renderClips() {
        const box = ref('clips');
        box.innerHTML = st.segs.map(clipHTML).join('');
        st.segs.forEach(updateClip);
        if (play.kind) markActive();
    }
    function updateClip(seg) {
        const card = clipEl(seg.uid); if (!card) return;
        const full = seg.full || Math.max(seg.end, 1);
        const wave = $('.mm-wave', card);
        wave.style.setProperty('--a', (seg.start / full * 100).toFixed(3) + '%');
        wave.style.setProperty('--b', (seg.end / full * 100).toFixed(3) + '%');
        const isReady = ready.has(seg.trackId);
        card.classList.toggle('is-loading', !isReady && !seg.error);
        card.classList.toggle('is-error', !!seg.error);
        if (seg.error) $('.mm-wave-msg', card).innerHTML = I.warn + esc(seg.error);
        $('.mm-h.is-l .mm-h-time', card).textContent = fmtP(seg.start);
        $('.mm-h.is-r .mm-h-time', card).textContent = fmtP(seg.end);
        $('.mm-h.is-l', card).setAttribute('aria-valuetext', fmtP(seg.start));
        $('.mm-h.is-r', card).setAttribute('aria-valuetext', fmtP(seg.end));
        const iS = $('.in-start', card), iE = $('.in-end', card);
        if (document.activeElement !== iS) iS.value = r1(seg.start).toFixed(1);
        if (document.activeElement !== iE) iE.value = r1(seg.end).toFixed(1);
        iS.max = r1(full); iE.max = r1(full);
        $('.o-len', card).textContent = fmtP(seg.end - seg.start);
        const v = Math.round(seg.volume * 100);
        const rng = $('.in-vol', card);
        if (document.activeElement !== rng) rng.value = v;
        rng.style.setProperty('--p', (v / 150 * 100).toFixed(1) + '%');
        $('.o-vol', card).textContent = v + '%';
        $('.mm-vol-ico', card).innerHTML = v === 0 ? I.mute : v < 60 ? I.volLow : I.vol;
        card.classList.toggle('is-boost', v > 100);
        if (isReady) drawClipWave(seg);
    }
    function updateBlock(seg) {
        const b = $('.mm-blk[data-uid="' + seg.uid + '"]');
        if (!b) return;
        const d = seg.end - seg.start;
        b.style.flexGrow = d.toFixed(2);
        $('.mm-blk-time', b).textContent = fmt(d);
        drawMini($('canvas', b), seg);
    }
    function select(uid, scroll) {
        st.sel = uid == null ? null : +uid;
        $$('.mm-clip').forEach(c => c.classList.toggle('is-sel', +c.dataset.uid === st.sel));
        $$('.mm-blk').forEach(c => c.classList.toggle('is-sel', +c.dataset.uid === st.sel));
        if (scroll && st.sel != null) {
            const c = clipEl(st.sel);
            if (c) c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    /* ---------------- Thao tác bản ghép ---------------- */
    function snapshot() {
        return JSON.stringify({ segs: st.segs.map(s => ({ uid: s.uid, trackId: s.trackId, name: s.name, genreLabel: s.genreLabel, start: s.start, end: s.end, volume: s.volume, full: s.full })), sel: st.sel, name: st.name });
    }
    function pushUndo() {
        st.undo.push(snapshot());
        if (st.undo.length > 50) st.undo.shift();
        $('[data-act="undo"]').disabled = false;
    }
    function undo() {
        const s = st.undo.pop();
        if (!s) { toast('Không còn gì để hoàn tác.'); return; }
        const o = JSON.parse(s);
        st.segs = o.segs; st.sel = o.sel;
        if (o.name != null) { st.name = o.name; $('.mm-name-input').value = st.name; }
        renderAll();
        st.segs.forEach(s2 => { if (!ready.has(s2.trackId)) loadSeg(s2); });
        changed(true);
        toast('Đã hoàn tác.');
    }
    function changed(skipRender) {
        if (!skipRender) { renderStats(); }
        save();
        if (play.kind === 'mix') playMix(pos);
        else if (play.kind === 'clip') stopAll();
    }
    function loadSeg(seg) {
        const t = findTrack(seg.trackId);
        return decode(t).then(buf => {
            seg.full = buf.duration;
            if (!seg.end || seg.end > seg.full) seg.end = Math.floor(seg.full * 10) / 10;
            clampSeg(seg);
            seg.error = null;
            updateClip(seg); updateBlock(seg); renderStats(); placePlayhead();
        }).catch(e => {
            seg.error = 'Không tải được bài nhạc: ' + e.message;
            updateClip(seg);
        });
    }
    function clampSeg(seg) {
        const full = seg.full || seg.end || 0;
        const minL = Math.min(MIN_LEN, full);
        seg.start = r1(clamp(seg.start, 0, Math.max(0, full - minL)));
        seg.end = r1(clamp(seg.end, seg.start + minL, full));
        if (seg.end > full) seg.end = Math.floor(full * 10) / 10;
        seg.volume = r2(clamp(seg.volume, 0, MAX_VOL));
    }
    function addTrack(t) {
        pushUndo();
        const seg = {
            uid: st.uid++, trackId: t.id, name: t.name, genreLabel: t.uploaded ? 'Tải lên' : t.genreLabel,
            start: 0, end: t.duration ? Math.floor(t.duration * 10) / 10 : 0, volume: 1, full: t.duration || 0
        };
        st.segs.push(seg);
        st.sel = seg.uid;
        renderAll();
        const card = clipEl(seg.uid);
        if (card) card.classList.add('is-new');
        loadSeg(seg);
        changed(true);
        const narrow = window.matchMedia('(max-width: 900px)').matches;
        toast('Đã thêm “' + t.name + '”' + (narrow ? ' — xem ở phần Bản ghép bên dưới' : ''));
    }
    function removeSeg(uid) {
        const i = st.segs.findIndex(s => s.uid === +uid);
        if (i < 0) return;
        pushUndo();
        const [gone] = st.segs.splice(i, 1);
        if (st.sel === gone.uid) st.sel = st.segs[Math.min(i, st.segs.length - 1)] ? st.segs[Math.min(i, st.segs.length - 1)].uid : null;
        if (play.kind === 'clip' && play.uid === gone.uid) stopAll();
        pos = Math.min(pos, totalOf());
        renderAll(); changed(true);
        toast('Đã xoá đoạn “' + gone.name + '”. Bấm Hoàn tác nếu lỡ tay.');
    }
    function moveSeg(uid, dir) {
        const i = st.segs.findIndex(s => s.uid === +uid), j = i + dir;
        if (i < 0 || j < 0 || j >= st.segs.length) return;
        pushUndo();
        const tmp = st.segs[i]; st.segs[i] = st.segs[j]; st.segs[j] = tmp;
        renderAll(); changed(true);
        const c = clipEl(uid);
        if (c) { c.classList.add('is-moved'); c.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    }
    function dupSeg(uid) {
        const s = getSeg(uid); if (!s) return;
        pushUndo();
        const copy = Object.assign({}, s, { uid: st.uid++ });
        st.segs.splice(st.segs.indexOf(s) + 1, 0, copy);
        st.sel = copy.uid;
        renderAll(); changed(true);
        toast('Đã nhân bản đoạn.');
    }
    function clearAll(silent) {
        if (!st.segs.length) return;
        if (!silent && !window.confirm('Xoá toàn bộ ' + st.segs.length + ' đoạn trong bản ghép? (Có thể bấm Hoàn tác để lấy lại)')) return;
        pushUndo();
        stopAll();
        st.segs = []; st.sel = null; pos = 0;
        renderAll(); changed(true);
        out('');
    }

    /* ---------------- Cắt trên sóng nhạc ---------------- */
    function bindWave() {
        ref('clips').addEventListener('pointerdown', e => {
            const wave = e.target.closest('.mm-wave'); if (!wave) return;
            const card = wave.closest('.mm-clip'); const seg = getSeg(card.dataset.uid);
            if (!seg || !seg.full || !ready.has(seg.trackId)) return;
            if (e.button && e.button !== 0) return;
            select(seg.uid);
            const rect = wave.getBoundingClientRect();
            const toT = x => clamp((x - rect.left) / rect.width * seg.full, 0, seg.full);
            const x = e.clientX - rect.left;
            const x0 = seg.start / seg.full * rect.width, x1 = seg.end / seg.full * rect.width;
            const hitR = isTouch(e) ? 22 : 12;
            const orig = { start: seg.start, end: seg.end };
            let mode, grab = 0, moved = false, undoPushed = false;
            const hl = e.target.closest('.mm-h');
            if (hl) mode = hl.classList.contains('is-l') ? 'start' : 'end';
            else if (Math.abs(x - x0) < hitR && Math.abs(x - x0) <= Math.abs(x - x1)) mode = 'start';
            else if (Math.abs(x - x1) < hitR) mode = 'end';
            else if (x > x0 && x < x1) { mode = 'move'; grab = toT(e.clientX) - seg.start; }
            else mode = 'new';
            const downT = toT(e.clientX), downX = e.clientX;
            // Tay nắm: chặn cuộn ngay; vùng khác: cho phép vuốt dọc để cuộn trang (pointercancel)
            if (mode === 'start' || mode === 'end' || !isTouch(e)) e.preventDefault();
            try { wave.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
            wave.classList.add('is-drag', 'is-drag-' + mode);
            const mv = ev => {
                if (!moved && Math.abs(ev.clientX - downX) < 3) return;
                if (!moved) { moved = true; if (!undoPushed) { pushUndoFrom(orig, seg); undoPushed = true; } }
                const t = toT(ev.clientX);
                if (mode === 'start') seg.start = Math.min(t, seg.end - MIN_LEN);
                else if (mode === 'end') seg.end = Math.max(t, seg.start + MIN_LEN);
                else if (mode === 'move') { const len = seg.end - seg.start; seg.start = clamp(t - grab, 0, seg.full - len); seg.end = seg.start + len; }
                else { seg.start = Math.min(downT, t); seg.end = Math.max(downT, t); if (seg.end - seg.start < MIN_LEN) seg.end = Math.min(seg.full, seg.start + MIN_LEN); }
                clampSeg(seg); updateClip(seg); updateBlock(seg); renderStats(); placePlayhead();
            };
            const end = ev => {
                wave.removeEventListener('pointermove', mv);
                wave.removeEventListener('pointerup', end);
                wave.removeEventListener('pointercancel', end);
                wave.classList.remove('is-drag', 'is-drag-' + mode);
                if (ev.type === 'pointercancel') {
                    if (moved) { seg.start = orig.start; seg.end = orig.end; st.undo.pop(); updateClip(seg); updateBlock(seg); renderStats(); }
                    return;
                }
                if (moved) changed();
            };
            wave.addEventListener('pointermove', mv);
            wave.addEventListener('pointerup', end);
            wave.addEventListener('pointercancel', end);
        });
        // Bàn phím trên tay nắm: ← → 0,1s (Shift: 1s)
        ref('clips').addEventListener('keydown', e => {
            const h = e.target.closest('.mm-h'); if (!h) return;
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault(); e.stopPropagation();
            const seg = getSeg(h.closest('.mm-clip').dataset.uid); if (!seg) return;
            const d = (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : 0.1);
            pushUndo();
            if (h.classList.contains('is-l')) seg.start += d; else seg.end += d;
            clampSeg(seg); updateClip(seg); updateBlock(seg); renderStats();
            clearTimeout(bindWave._t); bindWave._t = setTimeout(() => changed(), 400);
        });
    }
    function pushUndoFrom(orig, seg) {
        const cur = { start: seg.start, end: seg.end };
        seg.start = orig.start; seg.end = orig.end;
        pushUndo();
        seg.start = cur.start; seg.end = cur.end;
    }

    /* ---------------- Kéo tay nắm đổi thứ tự (chuột + cảm ứng) ---------------- */
    function bindReorder() {
        ref('clips').addEventListener('pointerdown', e => {
            const grip = e.target.closest('.mm-grip'); if (!grip) return;
            const card = grip.closest('.mm-clip');
            const list = ref('clips');
            e.preventDefault();
            try { grip.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
            const startIdx = Array.from(list.children).indexOf(card);
            const startTop = card.offsetTop;
            const downY = e.pageY;
            let lastY = e.clientY;
            let moved = false;
            let scrollTimer = 0;
            const update = pageY => {
                const desired = startTop + (pageY - downY);
                const others = Array.from(list.children).filter(c => c !== card);
                const centre = desired + card.offsetHeight / 2;
                let idx = 0;
                others.forEach(o => { if (o.offsetTop + o.offsetHeight / 2 < centre) idx++; });
                // dời các thẻ khác (không tháo thẻ đang kéo khỏi DOM để giữ pointer capture)
                let cur = Array.from(list.children).indexOf(card), guard = 0;
                while (idx < cur && guard++ < 50) { list.insertBefore(card.previousElementSibling, card.nextElementSibling); cur--; }
                while (idx > cur && guard++ < 50) { list.insertBefore(card.nextElementSibling, card); cur++; }
                card.style.transform = 'translateY(' + (desired - card.offsetTop) + 'px)';
            };
            const mv = ev => {
                if (!moved && Math.abs(ev.pageY - downY) < 4) return;
                if (!moved) { moved = true; card.classList.add('is-dragging'); list.classList.add('is-sorting'); }
                lastY = ev.clientY;
                update(ev.pageY);
                clearInterval(scrollTimer);
                if (lastY < 90 || lastY > window.innerHeight - 110) {
                    scrollTimer = setInterval(() => {
                        const dy = lastY < 90 ? -14 : 14;
                        window.scrollBy(0, dy);
                        update(lastY + window.scrollY);
                    }, 30);
                }
            };
            const up = () => {
                clearInterval(scrollTimer);
                grip.removeEventListener('pointermove', mv);
                grip.removeEventListener('pointerup', up);
                grip.removeEventListener('pointercancel', up);
                card.style.transform = '';
                card.classList.remove('is-dragging'); list.classList.remove('is-sorting');
                if (!moved) return;
                const newIdx = Array.from(list.children).indexOf(card);
                if (newIdx === startIdx) return;
                pushUndo();
                const order = Array.from(list.children).map(c => +c.dataset.uid);
                st.segs.sort((a, b) => order.indexOf(a.uid) - order.indexOf(b.uid));
                st.sel = +card.dataset.uid;
                renderAll(); changed(true);
                toast('Đã đổi thứ tự: đoạn này giờ ở vị trí ' + (newIdx + 1) + '.');
            };
            grip.addEventListener('pointermove', mv);
            grip.addEventListener('pointerup', up);
            grip.addEventListener('pointercancel', up);
        });
    }

    /* ---------------- Phát ---------------- */
    function ensureBuffers(list) {
        return Promise.all(list.map(s => {
            const t = findTrack(s.trackId);
            if (!t) return Promise.reject(new Error('Bài “' + s.name + '” không còn trong thư viện'));
            return decode(t);
        }));
    }
    // Dựng đồ thị âm thanh: dùng chung cho nghe thử (AudioContext) và xuất file (OfflineAudioContext)
    function schedule(ctx, base, off, list, buffers) {
        let t = 0; const nodes = [];
        list.forEach((seg, i) => {
            const dur = seg.end - seg.start, segEnd = t + dur;
            if (segEnd <= off + 0.001) { t = segEnd; return; }
            const local = Math.max(0, off - t);
            const absStart = base + (t - off), absEnd = absStart + dur;
            const when = Math.max(base, absStart);
            const f = Math.min(FADE, dur / 3), v = seg.volume;
            const src = ctx.createBufferSource(); src.buffer = buffers[i];
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, when);
            g.gain.linearRampToValueAtTime(v, local > 0 ? when + 0.04 : when + f);
            g.gain.setValueAtTime(v, Math.max(when + (local > 0 ? 0.05 : f), absEnd - f));
            g.gain.linearRampToValueAtTime(0.0001, absEnd);
            src.connect(g); g.connect(ctx.destination);
            src.start(when, seg.start + local, dur - local);
            nodes.push(src);
            t = segEnd;
        });
        return { nodes, total: t };
    }
    function stopAll() {
        playToken++;
        play.nodes.forEach(n => { try { n.onended = null; n.stop(); } catch (e) { /* */ } try { n.disconnect(); } catch (e) { /* */ } });
        play.nodes = [];
        cancelAnimationFrame(play.raf);
        const wasClip = play.kind === 'clip';
        play.kind = null; play.uid = null;
        root.classList.remove('is-playing', 'is-buffering');
        if (libPlayingId) { libAudio.pause(); libPlayingId = null; renderLib(); }
        if (wasClip) $$('.mm-clip.is-cplay').forEach(c => { c.classList.remove('is-cplay'); const b = $('.mm-clip-play', c); if (b) b.innerHTML = I.play + '<span>Nghe đoạn</span>'; });
        $$('.mm-clip.is-active, .mm-blk.is-active').forEach(c => c.classList.remove('is-active'));
        $$('.mm-wph').forEach(p => p.classList.remove('is-on'));
        updateTransport();
    }
    async function playMix(from) {
        if (!st.segs.length) return;
        stopAll();
        const token = playToken;
        const list = st.segs.slice();
        root.classList.add('is-buffering');
        ref('tpLabel').textContent = 'Đang chuẩn bị nhạc…';
        let buffers;
        try { buffers = await ensureBuffers(list); }
        catch (e) { root.classList.remove('is-buffering'); updateTransport(); alertBox('err', 'Không phát được bản ghép: ' + esc(e.message)); return; }
        if (token !== playToken) return;
        root.classList.remove('is-buffering');
        const ctx = getCtx();
        const tot = totalOf(list);
        if (from >= tot - 0.05) from = 0;
        const base = ctx.currentTime + 0.08;
        const r = schedule(ctx, base, from, list, buffers);
        Object.assign(play, { kind: 'mix', nodes: r.nodes, base, off: from, total: tot });
        root.classList.add('is-playing');
        updateTransport();
        loop();
    }
    async function playClip(seg) {
        if (play.kind === 'clip' && play.uid === seg.uid) { stopAll(); return; }
        stopAll();
        const token = playToken;
        let buf;
        try { buf = await decode(findTrack(seg.trackId)); } catch (e) { alertBox('err', 'Không phát được: ' + esc(e.message)); return; }
        if (token !== playToken) return;
        const ctx = getCtx();
        const base = ctx.currentTime + 0.05;
        const r = schedule(ctx, base, 0, [seg], [buf]);
        Object.assign(play, { kind: 'clip', nodes: r.nodes, base, off: seg.start, end: seg.end, uid: seg.uid });
        const c = clipEl(seg.uid);
        if (c) { c.classList.add('is-cplay'); const b = $('.mm-clip-play', c); if (b) b.innerHTML = I.stop + '<span>Dừng</span>'; }
        loop();
    }
    function loop() {
        if (!play.kind || !actx) return;
        const el = Math.max(0, actx.currentTime - play.base);
        if (play.kind === 'mix') {
            pos = play.off + el;
            if (pos >= play.total) { stopAll(); pos = 0; updateTransport(); placePlayhead(); return; }
            updateTransport(); placePlayhead(); markActive();
        } else {
            const seg = getSeg(play.uid);
            const p = play.off + el;
            if (!seg || p >= play.end) { stopAll(); return; }
            setWavePh(seg, p);
        }
        play.raf = requestAnimationFrame(loop);
    }
    function setWavePh(seg, t) {
        const c = clipEl(seg.uid); if (!c || !seg.full) return;
        const ph = $('.mm-wph', c);
        ph.classList.add('is-on');
        ph.style.left = (t / seg.full * 100).toFixed(3) + '%';
    }
    function markActive() {
        let t = 0, active = null, local = 0;
        for (const s of st.segs) {
            const d = s.end - s.start;
            if (pos < t + d) { active = s; local = pos - t; break; }
            t += d;
        }
        $$('.mm-clip').forEach(c => {
            const on = active && +c.dataset.uid === active.uid;
            c.classList.toggle('is-active', !!on);
            if (!on) { const p = $('.mm-wph', c); if (p) p.classList.remove('is-on'); }
        });
        $$('.mm-blk').forEach(c => c.classList.toggle('is-active', !!active && +c.dataset.uid === active.uid));
        if (active) setWavePh(active, active.start + local);
    }
    function placePlayhead() {
        const tot = totalOf();
        const p = tot > 0 ? clamp(pos / tot, 0, 1) * 100 : 0;
        const ph = ref('tlPh');
        if (ph) { ph.firstChild.style.left = p.toFixed(3) + '%'; ph.classList.toggle('is-on', tot > 0 && (pos > 0 || play.kind === 'mix')); }
    }
    function updateTransport() {
        const tot = totalOf();
        if (pos > tot) pos = tot;
        const p = tot > 0 ? pos / tot * 100 : 0;
        ref('tpCur').textContent = fmt(pos);
        ref('tpTot').textContent = fmt(tot);
        ref('scrubFill').style.width = p.toFixed(2) + '%';
        ref('scrubKnob').style.left = p.toFixed(2) + '%';
        const sc = ref('scrub');
        sc.setAttribute('aria-valuemax', Math.round(tot));
        sc.setAttribute('aria-valuenow', Math.round(pos));
        sc.setAttribute('aria-valuetext', fmt(pos) + ' / ' + fmt(tot));
        const playing = play.kind === 'mix';
        const b = $('[data-act="toggle"]');
        b.innerHTML = playing ? I.pause : I.play;
        b.setAttribute('aria-label', playing ? 'Tạm dừng' : 'Nghe thử bản ghép');
        if (!root.classList.contains('is-buffering')) {
            ref('tpLabel').textContent = playing ? 'Đang phát bản ghép' : (pos > 0 ? 'Đã tạm dừng' : (st.segs.length ? 'Nghe thử bản ghép' : 'Thêm nhạc để nghe thử'));
        }
    }
    function togglePlay() {
        if (play.kind === 'mix') { stopAll(); placePlayhead(); return; }
        playMix(pos);
    }
    function seekTo(t) {
        const tot = totalOf();
        pos = clamp(t, 0, tot);
        if (play.kind === 'mix') playMix(pos);
        else { updateTransport(); placePlayhead(); }
    }
    function bindScrub(el, getTime) {
        el.addEventListener('pointerdown', e => {
            if (!st.segs.length) return;
            if (e.target.closest('.mm-blk') && el === ref('tlTrack')) return; // khối xử lý riêng
            e.preventDefault();
            const wasPlaying = play.kind === 'mix';
            if (wasPlaying) stopAll();
            const set = ev => { pos = getTime(ev); updateTransport(); placePlayhead(); };
            set(e);
            try { el.setPointerCapture(e.pointerId); } catch (err) { /* */ }
            const mv = ev => set(ev);
            const up = () => {
                el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
                if (wasPlaying) playMix(pos);
            };
            el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        });
    }

    /* ---------------- File thiết kế JSON ---------------- */
    function projectData() {
        let t = 0;
        const segs = st.segs.map((s, i) => {
            const tr = findTrack(s.trackId) || {};
            const d = r1(s.end - s.start);
            const o = {
                order: i + 1, trackId: s.trackId, file: tr.path || tr.file || null, name: s.name,
                genre: tr.genre || null, start: r1(s.start), end: r1(s.end), duration: d,
                volume: r2(s.volume), startInMix: r1(t)
            };
            if (tr.uploaded) o.uploaded = true;
            t += s.end - s.start;
            return o;
        });
        return {
            app: FORMAT_APP, version: FORMAT_VERSION, createdAt: new Date().toISOString(),
            name: st.name || DEFAULT_NAME, totalDuration: r1(t), segmentCount: segs.length,
            fadeSeconds: FADE, segments: segs
        };
    }
    function save() {
        try { localStorage.setItem(LS_KEY, JSON.stringify(projectData())); } catch (e) { /* đầy bộ nhớ / chế độ ẩn danh */ }
    }
    function fileBase() { return slug(st.name) || 'nhac-ghep'; }
    function downloadBlob(blob, name) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = name; a.hidden = true;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
    function saveJSON() {
        if (!st.segs.length) { toast('Bản ghép đang trống — thêm nhạc trước nhé.'); return null; }
        const data = projectData();
        const text = JSON.stringify(data, null, 2);
        const name = fileBase() + '.json';
        const blob = new Blob([text], { type: 'application/json' });
        downloadBlob(blob, name);
        toast('Đã lưu file thiết kế ' + name);
        if (!ADMIN) showSendCard(blob, name, data);
        return data;
    }
    function showSendCard(blob, name, data) {
        let file = null;
        try { file = new File([blob], name, { type: 'application/json' }); } catch (e) { /* Safari cũ */ }
        const canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
        out('<div class="mm-out-card is-send">' +
            '<span class="mm-out-ico">' + I.check + '</span>' +
            '<div class="mm-out-main"><b>Đã lưu “' + esc(name) + '” vào máy</b>' +
                '<p>' + data.segmentCount + ' đoạn · tổng ' + fmt(data.totalDuration) + '. Gửi file này cho Templexa qua Zalo hoặc Messenger — shop sẽ dựng thành file nhạc và gắn vào thiệp của bạn.</p></div>' +
            '<div class="mm-out-acts">' +
                (canShare ? '<button type="button" class="mm-btn is-primary" data-act="shareFile">' + I.share + '<span>Gửi file ngay</span></button>' : '') +
                '<a class="mm-btn is-zalo" href="' + esc(ZALO) + '" target="_blank" rel="noopener">' + I.chat + '<span>Gửi qua Zalo</span></a>' +
                '<a class="mm-btn is-msg" href="' + esc(MESSENGER) + '" target="_blank" rel="noopener">' + I.messenger + '<span>Gửi qua Messenger</span></a>' +
                '<button type="button" class="mm-icon" data-act="closeOut" aria-label="Đóng">' + I.close + '</button>' +
            '</div></div>');
        showSendCard.file = file;
    }
    function out(html) { ref('out').innerHTML = html || ''; }

    function parseProject(obj) {
        const bad = 'File này không phải file thiết kế nhạc của Templexa.';
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error(bad);
        if (obj.app && !/^templexa-music/.test(String(obj.app))) throw new Error(bad);
        if (!Array.isArray(obj.segments)) throw new Error(bad);
        if (+obj.version > FORMAT_VERSION) throw new Error('File được tạo bằng phiên bản mới hơn của trình ghép. Hãy tải lại trang (Ctrl/Cmd + Shift + R) rồi mở lại.');
        const ord = x => (x.s && isFinite(+x.s.order) && +x.s.order > 0) ? +x.s.order : x.i + 1;
        const list = obj.segments.map((s, i) => ({ s, i })).sort((a, b) => (ord(a) - ord(b)) || (a.i - b.i)).map(x => x.s);
        const segs = [], missing = [];
        let invalid = 0;
        for (const s of list) {
            if (!s || typeof s !== 'object') { invalid++; continue; }
            let tr = s.trackId ? findTrack(s.trackId) : null;
            if (!tr && s.file) {
                const base = String(s.file).split('/').pop();
                tr = st.lib.find(t => t.path === s.file) || st.lib.find(t => !t.uploaded && t.file === base);
            }
            if (!tr) { missing.push(s.name || s.trackId || s.file || 'không rõ tên'); continue; }
            let start = +s.start, end = +s.end, vol = +s.volume;
            if (!isFinite(start) || start < 0) start = 0;
            if (!isFinite(end) || end <= start) end = 0;
            if (!isFinite(vol)) vol = 1;
            const full = tr.duration || 0;
            if (full && end > full) end = Math.floor(full * 10) / 10;
            if (full && start >= full) { start = 0; }
            segs.push({
                uid: st.uid++, trackId: tr.id, name: tr.name, genreLabel: tr.uploaded ? 'Tải lên' : tr.genreLabel,
                start: r1(start), end: r1(end || full), volume: r2(clamp(vol, 0, MAX_VOL)), full
            });
        }
        return { segs, missing, invalid, total: list.length, name: typeof obj.name === 'string' ? obj.name.trim().slice(0, 80) : '' };
    }
    function applyProject(obj, opts) {
        opts = opts || {};
        const res = parseProject(obj);
        if (!res.segs.length) {
            if (!res.total) throw new Error('File thiết kế không có đoạn nhạc nào.');
            throw new Error('Không bài nào trong file còn trong thư viện hiện tại (' + res.missing.map(esc).join(', ') + '). Liên hệ Templexa để được hỗ trợ.');
        }
        if (!opts.silent) pushUndo();
        stopAll();
        st.segs = res.segs; st.sel = res.segs[0].uid; pos = 0;
        if (res.name) { st.name = res.name; $('.mm-name-input').value = st.name; }
        renderAll();
        res.segs.forEach(loadSeg);
        save();
        return res;
    }
    async function openFile(file) {
        if (!file) return;
        let obj;
        try {
            if (file.size > 2 * 1024 * 1024) throw new Error('File quá lớn — file thiết kế chỉ vài KB.');
            const text = await file.text();
            try { obj = JSON.parse(text); } catch (e) { throw new Error('Không đọc được nội dung file. Hãy chọn đúng file .json đã lưu từ trang này.'); }
            if (st.segs.length && !window.confirm('Mở file sẽ thay bản ghép hiện tại (' + st.segs.length + ' đoạn). Tiếp tục? Bạn vẫn có thể bấm Hoàn tác.')) return;
            const res = applyProject(obj);
            out('');
            if (res.missing.length || res.invalid) {
                alertBox('warn', 'Đã mở <b>' + esc(file.name) + '</b> (' + res.segs.length + ' đoạn), nhưng ' +
                    (res.missing.length ? '<b>' + res.missing.length + ' bài không còn trong thư viện</b>: ' + res.missing.map(m => '“' + esc(m) + '”').join(', ') + '. ' : '') +
                    (res.invalid ? res.invalid + ' đoạn bị lỗi định dạng. ' : '') +
                    'Các đoạn còn lại vẫn giữ đúng thứ tự — bạn có thể chọn bài khác thay thế.');
            } else {
                alertBox('');
                toast('Đã mở “' + file.name + '”: ' + res.segs.length + ' đoạn, tổng ' + fmt(totalOf()));
            }
        } catch (e) {
            alertBox('err', '<b>Không mở được file.</b> ' + esc(e.message));
        }
    }
    function restore() {
        try {
            const raw = localStorage.getItem(LS_KEY);
            if (!raw) return;
            const p = JSON.parse(raw);
            if (!p || !Array.isArray(p.segments) || !p.segments.length) { if (p && p.name) { st.name = p.name; $('.mm-name-input').value = st.name; } return; }
            const res = applyProject(p, { silent: true });
            toast('Đã mở lại bản ghép đang làm dở (' + res.segs.length + ' đoạn).');
        } catch (e) { /* bỏ qua bản lưu hỏng */ }
    }
    function describe() {
        const lines = ['[Templexa — Yêu cầu ghép nhạc]', 'Tên bản ghép: ' + (st.name || DEFAULT_NAME), 'Tổng thời lượng: ' + fmt(totalOf()) + ' (' + st.segs.length + ' đoạn)', ''];
        st.segs.forEach((s, i) => lines.push((i + 1) + '. ' + s.name + ' — từ ' + fmtP(s.start) + ' đến ' + fmtP(s.end) + ' (' + r1(s.end - s.start) + 's) — âm lượng ' + Math.round(s.volume * 100) + '%'));
        lines.push('', 'Mỗi đoạn mờ dần đầu/cuối ' + FADE + 's. File thiết kế (.json) gửi kèm.');
        return lines.join('\n');
    }
    async function copyDesc() {
        if (!st.segs.length) return;
        const text = describe();
        try { await navigator.clipboard.writeText(text); toast('Đã sao chép — dán vào tin nhắn gửi Templexa nhé.'); }
        catch (e) {
            const ta = document.createElement('textarea');
            ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'mm-offscreen';
            document.body.appendChild(ta); ta.select();
            let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { /* */ }
            ta.remove();
            toast(ok ? 'Đã sao chép mô tả.' : 'Trình duyệt chặn sao chép — hãy dùng nút Lưu file thiết kế.');
        }
    }

    /* ---------------- Xuất MP3 (chỉ admin) ---------------- */
    function toInt16(f) {
        const o = new Int16Array(f.length);
        for (let i = 0; i < f.length; i++) { const v = Math.max(-1, Math.min(1, f[i])); o[i] = v < 0 ? v * 0x8000 : v * 0x7FFF; }
        return o;
    }
    function progressCard(pct, label) {
        let card = $('.mm-out-card.is-progress');
        if (!card) {
            out('<div class="mm-out-card is-progress"><span class="mm-out-ico"><span class="mm-spin"></span></span><div class="mm-out-main"><b data-ref="pLabel"></b><div class="mm-bar"><i data-ref="pBar"></i></div></div></div>');
            card = $('.mm-out-card.is-progress');
        }
        ref('pLabel').textContent = label;
        ref('pBar').style.width = Math.round(pct * 100) + '%';
    }
    async function exportMp3(opts) {
        opts = opts || {};
        if (!ADMIN) throw new Error('Chỉ bản quản trị mới xuất MP3.');
        if (!st.segs.length) { toast('Bản ghép đang trống.'); return null; }
        if (typeof window.lamejs === 'undefined' || !window.lamejs.Mp3Encoder) {
            alertBox('err', 'Không tải được bộ mã hoá MP3 (assets/js/lame.min.js).'); return null;
        }
        stopAll();
        const btn = $('[data-act="mp3"]'); btn.disabled = true;
        const list = st.segs.slice(), tot = totalOf(list);
        const fname = fileBase() + '.mp3';
        try {
            progressCard(0.03, 'Đang tải nhạc…');
            const buffers = await ensureBuffers(list);
            progressCard(0.1, 'Đang dựng bản nhạc (' + fmt(tot) + ')…');
            const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
            const off = new O(2, Math.ceil(tot * SR), SR);
            schedule(off, 0, 0, list, buffers);
            const rendered = await off.startRendering();
            progressCard(0.35, 'Đang mã hoá MP3 128kbps…');
            const enc = new window.lamejs.Mp3Encoder(2, SR, 128);
            const L = rendered.getChannelData(0), R = rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : L;
            const chunks = [], CH = 1152;
            for (let i = 0; i < L.length; i += CH) {
                const d = enc.encodeBuffer(toInt16(L.subarray(i, i + CH)), toInt16(R.subarray(i, i + CH)));
                if (d.length) chunks.push(new Int8Array(d));
                if (i % (CH * 240) === 0) { progressCard(0.35 + 0.62 * (i / L.length), 'Đang mã hoá MP3 128kbps… ' + Math.round(i / L.length * 100) + '%'); await tick(); }
            }
            const tail = enc.flush(); if (tail.length) chunks.push(new Int8Array(tail));
            const blob = new Blob(chunks, { type: 'audio/mpeg' });
            if (lastDlUrl) URL.revokeObjectURL(lastDlUrl);
            const url = lastDlUrl = URL.createObjectURL(blob);
            if (opts.download !== false) {
                const a = document.createElement('a'); a.href = url; a.download = fname; a.hidden = true;
                document.body.appendChild(a); a.click(); a.remove();
            }
            out('<div class="mm-out-card is-done">' +
                '<span class="mm-out-ico">' + I.check + '</span>' +
                '<div class="mm-out-main"><b>Đã xuất ' + esc(fname) + '</b><p>' + fmt(tot) + ' · ' + (blob.size / 1048576).toFixed(1) + ' MB · 128kbps stereo. Nếu file chưa tự tải xuống, bấm “Tải file MP3”.</p>' +
                    '<audio controls preload="metadata" src="' + url + '"></audio></div>' +
                '<div class="mm-out-acts"><a class="mm-btn is-primary" href="' + url + '" download="' + esc(fname) + '">' + I.download + '<span>Tải file MP3</span></a>' +
                '<button type="button" class="mm-icon" data-act="closeOut" aria-label="Đóng">' + I.close + '</button></div></div>');
            toast('Đã xuất xong file MP3.');
            return blob;
        } catch (e) {
            out('');
            alertBox('err', '<b>Xuất MP3 lỗi:</b> ' + esc(e.message));
            return null;
        } finally { btn.disabled = !st.segs.length; }
    }

    /* ---------------- Sự kiện ---------------- */
    function bind() {
        const nameIn = $('.mm-name-input');
        nameIn.value = st.name;
        nameIn.addEventListener('input', () => { st.name = nameIn.value.trim() || DEFAULT_NAME; save(); });
        nameIn.addEventListener('keydown', e => { if (e.key === 'Enter') nameIn.blur(); });

        ref('search').addEventListener('input', e => { st.q = e.target.value; renderLib(); });
        ref('chips').addEventListener('click', e => {
            const c = e.target.closest('.mm-chip'); if (!c) return;
            st.genre = c.dataset.genre; st.playlist = 'all'; renderPlChips(); renderChips(); renderLib();
        });
        ref('plChips').addEventListener('click', e => {
            const c = e.target.closest('[data-playlist]'); if (!c) return;
            st.playlist = (st.playlist === c.dataset.playlist) ? 'all' : c.dataset.playlist;
            st.genre = 'all'; renderPlChips(); renderChips(); renderLib();
        });
        ref('tracks').addEventListener('click', e => {
            const b = e.target.closest('[data-act]'); if (!b) return;
            const row = b.closest('.mm-track'); const t = row && findTrack(row.dataset.id); if (!t) return;
            if (b.dataset.act === 'add') addTrack(t);
            else if (b.dataset.act === 'preview') previewTrack(t);
        });

        root.addEventListener('click', e => {
            const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
            const act = b.dataset.act;
            const card = b.closest('.mm-clip');
            switch (act) {
                case 'undo': undo(); break;
                case 'open': ref('jsonInput').click(); break;
                case 'save': saveJSON(); break;
                case 'copy': copyDesc(); break;
                case 'mp3': exportMp3(); break;
                case 'clear': clearAll(); break;
                case 'toggle': togglePlay(); break;
                case 'rewind': stopAll(); pos = 0; updateTransport(); placePlayhead(); break;
                case 'closeAlert': alertBox(''); break;
                case 'closeOut': out(''); break;
                case 'upload': ref('uploadInput').click(); break;
                case 'shareFile':
                    if (showSendCard.file) navigator.share({ files: [showSendCard.file], title: 'Bản ghép nhạc cưới', text: 'Gửi Templexa file thiết kế nhạc cưới.' }).catch(() => { /* người dùng huỷ */ });
                    break;
                case 'playClip': if (card) playClip(getSeg(card.dataset.uid)); break;
                case 'up': if (card) moveSeg(card.dataset.uid, -1); break;
                case 'down': if (card) moveSeg(card.dataset.uid, 1); break;
                case 'dup': if (card) dupSeg(card.dataset.uid); break;
                case 'del': if (card) removeSeg(card.dataset.uid); break;
            }
        });
        ref('jsonInput').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; openFile(f); });

        // chọn đoạn khi bấm vào thẻ
        ref('clips').addEventListener('pointerdown', e => {
            const c = e.target.closest('.mm-clip');
            if (c && +c.dataset.uid !== st.sel) select(c.dataset.uid);
        }, true);
        ref('clips').addEventListener('animationend', e => { e.target.classList.remove('is-new', 'is-moved'); });

        // nhập số giây
        ref('clips').addEventListener('change', e => {
            const c = e.target.closest('.mm-clip'); if (!c) return;
            const seg = getSeg(c.dataset.uid); if (!seg) return;
            if (e.target.classList.contains('in-start') || e.target.classList.contains('in-end')) {
                pushUndo();
                const v = parseFloat(String(e.target.value).replace(',', '.'));
                if (e.target.classList.contains('in-start')) seg.start = isFinite(v) ? v : 0;
                else seg.end = isFinite(v) ? v : seg.full;
                clampSeg(seg); updateClip(seg); updateBlock(seg); changed();
            } else if (e.target.classList.contains('in-vol')) {
                changed();
            }
        });
        // âm lượng (kéo realtime)
        ref('clips').addEventListener('input', e => {
            if (!e.target.classList.contains('in-vol')) return;
            const c = e.target.closest('.mm-clip'); const seg = getSeg(c.dataset.uid); if (!seg) return;
            if (!e.target._undo) { pushUndo(); e.target._undo = true; }
            seg.volume = clamp(+e.target.value / 100, 0, MAX_VOL);
            updateClip(seg);
        });
        ref('clips').addEventListener('change', e => { if (e.target.classList.contains('in-vol')) e.target._undo = false; });

        // dòng thời gian: bấm khối = chọn + tua tới vị trí đó
        ref('tlTrack').addEventListener('click', e => {
            const b = e.target.closest('.mm-blk'); if (!b) return;
            const seg = getSeg(b.dataset.uid); if (!seg) return;
            const r = b.getBoundingClientRect();
            let t = 0; for (const s of st.segs) { if (s === seg) break; t += s.end - s.start; }
            const frac = clamp((e.clientX - r.left) / r.width, 0, 1);
            select(seg.uid, true);
            seekTo(t + frac * (seg.end - seg.start));
        });
        const scrub = ref('scrub');
        bindScrub(scrub, ev => { const r = scrub.getBoundingClientRect(); return clamp((ev.clientX - r.left) / r.width, 0, 1) * totalOf(); });
        bindScrub(ref('ruler'), ev => { const r = ref('ruler').getBoundingClientRect(); return clamp((ev.clientX - r.left) / r.width, 0, 1) * totalOf(); });
        scrub.addEventListener('keydown', e => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); seekTo(pos + (e.key === 'ArrowLeft' ? -5 : 5)); }
        });

        // kéo thả file .json vào trình ghép / file nhạc (admin)
        root.addEventListener('dragover', e => { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) { e.preventDefault(); root.classList.add('is-dropping'); } });
        root.addEventListener('dragleave', e => { if (!root.contains(e.relatedTarget)) root.classList.remove('is-dropping'); });
        root.addEventListener('drop', e => {
            if (!e.dataTransfer || !e.dataTransfer.files.length) return;
            e.preventDefault(); root.classList.remove('is-dropping');
            const files = Array.from(e.dataTransfer.files);
            const json = files.find(f => /\.json$/i.test(f.name) || f.type === 'application/json');
            if (json) openFile(json);
            else if (ADMIN) handleUpload(files);
            else toast('Chỉ mở được file thiết kế .json.');
        });
        if (ADMIN) ref('uploadInput').addEventListener('change', e => { handleUpload(e.target.files); e.target.value = ''; });

        // phím tắt
        document.addEventListener('keydown', e => {
            const t = e.target;
            const typing = (t.tagName === 'INPUT' && !/^(range|button|checkbox|radio|file)$/i.test(t.type)) || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable;
            const mod = e.ctrlKey || e.metaKey;
            if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); saveJSON(); return; }
            if (mod && !e.shiftKey && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); undo(); return; }
            if (typing || mod || e.altKey) return;
            if (e.code === 'Space' || e.key === ' ') {
                if (!st.segs.length) return;
                if (t.closest && t.closest('.nav, .header, .footer')) return;
                e.preventDefault(); togglePlay();
            } else if ((e.key === 'Delete' || e.key === 'Backspace') && st.sel != null) {
                if (t.closest && t.closest('.mm-h')) return;
                e.preventDefault(); removeSeg(st.sel);
            }
        });
        document.addEventListener('keyup', e => {
            const t = e.target;
            if ((e.code === 'Space' || e.key === ' ') && t.tagName === 'BUTTON' && root.contains(t)) e.preventDefault();
        });

        // vẽ lại khi đổi cỡ / đổi theme
        let rzT = 0;
        const redraw = () => { st.segs.forEach(s => { if (ready.has(s.trackId)) drawClipWave(s); }); $$('.mm-blk').forEach(b => { const s = getSeg(b.dataset.uid); if (s) drawMini($('canvas', b), s); }); };
        if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(rzT); rzT = setTimeout(redraw, 60); }).observe(ref('clips'));
        else window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(redraw, 100); });
        new MutationObserver(() => { colors = null; redraw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        window.addEventListener('pagehide', () => { stopAll(); save(); });
    }

    /* ---------------- Khởi động ---------------- */
    shell();
    bindTips();
    bind();
    bindWave();
    bindReorder();
    renderAll();
    loadManifest().then(() => { if (st.loaded) restore(); });

    // API cho kiểm thử / gọi từ console
    const api = {
        mode: MODE,
        get state() { return st; },
        exportJSON: projectData,
        saveJSON,
        loadJSON: obj => applyProject(typeof obj === 'string' ? JSON.parse(obj) : obj),
        addTrackById: id => { const t = findTrack(id); if (t) addTrack(t); return !!t; },
        clear: () => clearAll(true),
        play: () => playMix(pos), stop: stopAll
    };
    if (ADMIN) api.exportMp3 = exportMp3;
    window.TemplexaMixer = api;
})();
