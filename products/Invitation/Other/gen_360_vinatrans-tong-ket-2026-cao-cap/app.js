/* ==========================================================
   Vinatrans — Hội nghị Tổng kết 2026 (gen_360)
   - Tên khách ?ten= / ?to= / ?name=, giải mã lặp (tối đa 5 lần)
   - Phong bì bấm để mở, reveal khi cuộn, hạt vàng bay nhẹ
   - Đếm ngược tới 2026-12-19T09:00:00+07:00 (mặc định, khách online)
   - Hai tệp khách (giờ chốt 14/12/2026): khách online xem
     9h00 Thứ Bảy 19.12.2026 / Hội trường Lầu 6; khách thiệp giấy
     (15 khách) mở link có ?gio=11h thì toàn bộ giờ + địa điểm hiển
     thị đổi sang 11h00 / Sảnh Diamond B. Link cũ ?gio=16h30, ?gio=17h
     và ?gio=11h30 (mã QR thiệp giấy bản trước) vẫn được nhận và hiện
     giờ mới.
   - Mã QR check-in: tạo từ api.qrserver.com với URL thiệp hiện tại
     (kèm ?ten=...); chỉ hiện ở thẻ xác nhận sau khi khách đã xác nhận
     (để đối chiếu tại sự kiện), không dùng để mở mục xác nhận.
   - Mục xác nhận tham dự (#rsvp) hiện luôn trên thiệp — khách xác nhận
     trực tiếp, không cần quét mã QR.
   - Thẻ xác nhận sau khi gửi: hiện mã QR + mã khách VIN-XXXX + huy
     hiệu xanh "ĐÃ XÁC NHẬN THAM GIA" (giống mẫu THP); từ chối thì chỉ
     hiện huy hiệu xám, không có mã QR.
   - RSVP: chọn Tham gia / Không tham gia → form → thẻ xác nhận,
     lưu localStorage (key: vinatrans360_rsvp), tải lại vẫn giữ.
   - BẢN PRODUCTION sẽ nối Google Sheet — demo hiện CHỈ lưu local,
     KHÔNG có endpoint Sheet nào (không bịa).
   ========================================================== */
(function () {
    'use strict';
    var CFG = window.INVITE || {};
    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Tên khách ---------- */
    var guestName = 'Quý khách';
    var guestPos = ''; // chức vụ từ ?chucvu= — gửi kèm phản hồi lên Sheet (cột D)
    (function () {
        var q = new URLSearchParams(location.search);
        var raw = q.get('ten') || q.get('to') || q.get('name');
        if (raw) {
            var name = raw;
            for (var i = 0; i < 5; i++) {
                try {
                    var dec = decodeURIComponent(name);
                    if (dec === name) break;
                    name = dec;
                } catch (e) { break; }
            }
            name = name.replace(/\+/g, ' ').trim();
            if (name) guestName = name.slice(0, 60);
        }
        $$('.guest-name').forEach(function (el) { el.textContent = guestName; });
        var input = $('#wName');
        if (input && guestName !== 'Quý khách') input.value = guestName;
    })();

    /* ---------- Tên khách dài: tự thu nhỏ để vừa 1 dòng ----------
       Chỉ thu khi tên tràn khỏi khung (tên ngắn giữ nguyên cỡ chữ).
       Chạy sau khi gán tên, khi font đã tải xong và khi đổi cỡ màn hình. ---------- */
    function fitGuestNames() {
        $$('.guest-name').forEach(function (el) {
            el.style.fontSize = '';
            el.style.whiteSpace = '';
            var cs = getComputedStyle(el);
            var avail = (cs.display === 'inline' && el.parentElement) ? el.parentElement.clientWidth : el.clientWidth;
            if (!avail) return;
            el.style.whiteSpace = 'nowrap';
            /* Đo bằng rect: scrollWidth trả về 0 với phần tử inline (span),
               nên không dùng được để đo độ rộng tên. */
            var w = el.getBoundingClientRect().width;
            if (w > avail) {
                var size = parseFloat(cs.fontSize);
                var next = Math.max(size * avail / w * 0.98, size * 0.55);
                el.style.fontSize = next + 'px';
            }
        });
    }
    /* ---------- Khách Đảng uỷ: nhãn "Thư mời" thành tên Đảng uỷ ----------
       Chỉ áp dụng khi tên khách là Đảng uỷ Phường Cầu Ông Lãnh: trang Thư mời
       mang tiêu đề Đảng uỷ (như ảnh user gửi) thay cho nhãn "Thư mời" chung.
       Chữ serif đậm, màu đen như trong ảnh, căn giữa, 2 dòng. ---------- */
    var ORG_LABEL_1 = 'ĐẢNG ỦY CÔNG TY CỔ PHẦN GIAO NHẬN KHO VẬN';
    var ORG_LABEL_2 = 'NGOẠI THƯƠNG VIỆT NAM';
    function fitOrgLabel() {
        var label = document.querySelector('#invite .label');
        if (!label) return;
        if (guestName !== 'Đảng uỷ Phường Cầu Ông Lãnh, TP HCM') return;
        label.innerHTML = ORG_LABEL_1 + '<br>' + ORG_LABEL_2;
        label.style.color = '#1c2a52';
        label.style.fontFamily = '"Times New Roman", Times, serif';
        label.style.fontWeight = '700';
        label.style.letterSpacing = '0.02em';
        label.style.textTransform = 'none';
        label.style.textAlign = 'center';
        label.style.lineHeight = '1.4';
        label.style.fontSize = '1.2rem';
        var avail = label.clientWidth;
        if (!avail) return;
        /* Đo dòng 1 (dòng dài nhất) bằng Range để thu cỡ chữ cho vừa khung. */
        label.style.whiteSpace = 'nowrap';
        var range = document.createRange();
        range.setStart(label.firstChild, 0);
        range.setEnd(label.firstChild, label.firstChild.length);
        var w = range.getBoundingClientRect().width;
        label.style.whiteSpace = '';
        if (w > avail) {
            var size = parseFloat(getComputedStyle(label).fontSize);
            label.style.fontSize = Math.max(size * avail / w * 0.98, size * 0.5) + 'px';
        }
    }
    function fitAll() { fitGuestNames(); fitOrgLabel(); fitSignRole(); }
    /* ---------- Khách Đảng uỷ: chữ ký "Tổng Giám đốc" thành "T/M ĐẢNG ỦY / BÍ THƯ" ----------
       Chỉ áp dụng khi tên khách là Đảng uỷ Phường Cầu Ông Lãnh. Trình bày như
       ảnh user gửi: serif thẳng (không nghiêng), căn giữa, 2 dòng; màu chữ giữ nguyên bản gốc. */
    function fitSignRole() {
        if (guestName !== 'Đảng uỷ Phường Cầu Ông Lãnh, TP HCM') return;
        var role = document.querySelector('.sign-role');
        if (!role) return;
        role.innerHTML = 'T/M ĐẢNG ỦY<br>BÍ THƯ';
        role.style.fontFamily = 'var(--font-display)';
        role.style.fontStyle = 'normal';
        role.style.fontWeight = '600';
        role.style.fontSize = '1.05rem';
        role.style.letterSpacing = '0.02em';
        role.style.textTransform = 'none';
    }
    fitAll();
    /* Chạy lại sau khi font chữ thật đã tải xong: lúc script chạy lần đầu
       trình duyệt có thể vẫn dùng font dự phòng (hẹp hơn), đo sai nên
       không thu — phải đo lại khi Playfair Display đã về. */
    if (document.fonts) {
        if (document.fonts.ready) document.fonts.ready.then(fitAll);
        if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitAll);
        if (document.fonts.load) document.fonts.load('800 20px "Playfair Display"').then(fitAll).catch(function () {});
    }
    window.addEventListener('load', fitAll);
    var _fitT;
    window.addEventListener('resize', function () { clearTimeout(_fitT); _fitT = setTimeout(fitAll, 150); });

    /* ---------- Mã khách: VIN-XXXX theo tên (djb2, giống mẫu 359) ----------
       Mã hiển thị dưới mã QR ở mục check-in và ở thẻ xác nhận sau khi
       khách đã xác nhận tham gia. ---------- */
    function guestCode(name) {
        if (!name || name === 'Quý khách') return 'VIN-0000';
        var h = 5381;
        for (var i = 0; i < name.length; i++) {
            h = ((h << 5) + h + name.charCodeAt(i)) >>> 0; // djb2
        }
        return 'VIN-' + String(h % 10000).padStart(4, '0');
    }
    $$('.guest-code').forEach(function (el) { el.textContent = guestCode(guestName); });

    /* ---------- Chức vụ khách: ?chucvu= (hoặc ?cv= / ?title=) ----------
       Hiện ở mọi .guest-position dưới tên khách (khối "Trân trọng kính mời").
       Không có tham số → ẩn luôn dòng chức vụ + đường kẻ (không bịa chức vụ mặc định). ---------- */
    (function () {
        var q = new URLSearchParams(location.search);
        var raw = q.get('chucvu') || q.get('cv') || q.get('title');
        var title = '';
        if (raw) {
            var t = raw;
            for (var i = 0; i < 5; i++) {
                try { var dec = decodeURIComponent(t); if (dec === t) break; t = dec; } catch (e) { break; }
            }
            t = t.replace(/\+/g, ' ').trim();
            if (t) title = t.slice(0, 100);
        }
        if (title) {
            guestPos = title;
            $$('.guest-position').forEach(function (el) { el.textContent = title; });
        } else {
            $$('.guest-title').forEach(function (el) { el.style.display = 'none'; });
            $$('.guest-rule').forEach(function (el) { el.style.display = 'none'; });
        }
    })();

    /* ---------- Phiên 11h00 cho 15 khách thiệp giấy (?gio=11h) ----------
       Mặc định thiệp hiện 9h00 / Hội trường Lầu 6 (khách online).
       Khách thiệp giấy mở link có ?gio=11h thì đổi toàn bộ giờ + địa
       điểm hiển thị sang 11h00 / Sảnh Diamond B (cùng ngày Thứ Bảy
       19.12.2026). Link cũ ?gio=16h30, ?gio=17h, ?gio=11h30 cũng nhận. ---------- */
    (function () {
        var q = new URLSearchParams(location.search);
        var gio = (q.get('gio') || '').replace(/[^0-9]/g, '');
        if (gio !== '11' && gio !== '1100' && gio !== '1630' && gio !== '17' && gio !== '1700' && gio !== '1130') return;
        CFG.countdown = '2026-12-19T11:00:00+07:00';
        var VENUE_11H = 'Sảnh Diamond B — Lầu 3, Khách sạn Central Palace,<br>39-39A Nguyễn Trung Trực, P. Bến Thành, TP.HCM';
        var el;
        el = $('.l-date'); if (el) el.textContent = '19.12.2026 · 11:00';
        var spans = $$('.hero-date span'); if (spans.length) spans[spans.length - 1].textContent = '11 giờ 00';
        el = $('.hero-place'); if (el) el.innerHTML = VENUE_11H;
        el = $('.confirm-detail'); if (el) el.innerHTML = '11 giờ 00 · Thứ Bảy, 19.12.2026<br>' + VENUE_11H;
    })();

    /* ---------- Mã QR check-in ----------
       Mã QR mã hoá link thiệp hiện tại (kèm ?ten=...) — chỉ hiện ở thẻ
       xác nhận sau khi khách đã xác nhận, để đối chiếu tại sự kiện. ---------- */
    (function () {
        var img = $('#confirmQrImg');
        var fallback = $('#confirmQrFallback');
        if (!img) return;
        img.src = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=' + encodeURIComponent(location.href.split('#')[0]);
        img.addEventListener('error', function () {
            img.style.display = 'none';
            if (fallback) fallback.hidden = false;
        });
        img.addEventListener('load', function () {
            if (img.naturalWidth <= 1) { // ảnh lỗi trả về 1x1
                img.style.display = 'none';
                if (fallback) fallback.hidden = false;
            }
        });
    })();

    /* ---------- Phong bì ---------- */
    var env = $('#envelope');
    document.body.classList.add('locked');
    function openEnvelope() {
        if (!env || env.classList.contains('opening')) return;
        requestAnimationFrame(function () { env.classList.add('opening'); });
        setTimeout(function () {
            env.classList.add('open');
            document.body.classList.add('opened');
        }, 1300);
        setTimeout(function () {
            env.classList.add('done');
            document.body.classList.remove('locked');
        }, 2400);
    }
    if (env) {
        env.addEventListener('click', openEnvelope);
        env.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); } });
    }
    window.openEnvelope = openEnvelope;

    /* ---------- Reveal ---------- */
    $$('[data-stagger]').forEach(function (wrap) {
        var step = parseFloat(wrap.getAttribute('data-stagger')) || 0.12;
        $$('.rv, .rv-scale', wrap).forEach(function (el, i) {
            el.style.setProperty('--d', (i * step).toFixed(2) + 's');
        });
    });
    var revealEls = $$('.rv, .rv-scale');
    if ('IntersectionObserver' in window && !reduce) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
            });
        }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
        revealEls.forEach(function (el) { io.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    /* ---------- Đếm ngược ---------- */
    (function () {
        if (!CFG.countdown) return;
        var target = new Date(CFG.countdown).getTime();
        var els = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
        if (!els.d) return;
        var pad = function (n) { return (n < 10 ? '0' : '') + n; };
        var tick = function () {
            var diff = Math.max(0, target - Date.now());
            els.d.textContent = pad(Math.floor(diff / 864e5));
            els.h.textContent = pad(Math.floor(diff % 864e5 / 36e5));
            els.m.textContent = pad(Math.floor(diff % 36e5 / 6e4));
            els.s.textContent = pad(Math.floor(diff % 6e4 / 1e3));
        };
        tick();
        setInterval(tick, 1000);
    })();

    /* ---------- Xác nhận tham dự (localStorage) ---------- */
    (function () {
        var key = CFG.rsvpKey || 'vinatrans360_rsvp';
        var SHEET_ID = 'khach_53'; // tab phản hồi trong file 'data thiệp cưới'
        var choice = $('#rsvpChoice'), form = $('#rsvpForm'), card = $('#confirmCard');
        var btnYes = $('#btnAttend'), btnNo = $('#btnDecline');
        var out = $('#formMsg');
        var badge = $('#confirmBadge'), cName = $('#confirmName'), cNote = $('#confirmNote');
        if (!choice || !form || !card) return;

        var state = { attend: null, name: '', phone: '', note: '' };

        function readStored() {
            try {
                var raw = localStorage.getItem(key);
                return raw ? JSON.parse(raw) : null;
            } catch (e) { return null; }
        }
        function saveStored() {
            try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) { /* bỏ qua nếu trình duyệt chặn */ }
        }
        function clearStored() {
            try { localStorage.removeItem(key); } catch (e) { /* bỏ qua */ }
        }

        function showChoice() {
            choice.hidden = false;
            form.hidden = true;
            card.hidden = true;
            btnYes.classList.remove('selected-yes');
            btnNo.classList.remove('selected-no');
        }
        function showForm(attend) {
            state.attend = attend;
            choice.hidden = true;
            card.hidden = true;
            form.hidden = false;
            if (attend) { btnYes.classList.add('selected-yes'); btnNo.classList.remove('selected-no'); }
            else { btnNo.classList.add('selected-no'); btnYes.classList.remove('selected-yes'); }
            out.textContent = '';
            var nameInput = $('#wName');
            if (nameInput && !nameInput.value && guestName !== 'Quý khách') nameInput.value = guestName;
            nameInput.focus();
        }
        function showConfirm() {
            choice.hidden = true;
            form.hidden = true;
            card.hidden = false;
            var attend = !!state.attend;
            $('#confirmBadgeText').textContent = attend ? '✓ ĐÃ XÁC NHẬN THAM GIA' : 'ĐÃ XÁC NHẬN KHÔNG THAM GIA';
            badge.className = 'confirm-badge ' + (attend ? 'yes' : 'no');
            $('#confirmQrWrap').hidden = !attend;
            $('#confirmBadgeSub').style.display = attend ? '' : 'none';
            cName.textContent = state.name || guestName;
            cNote.textContent = attend
                ? 'Cảm ơn Quý khách đã xác nhận. Hẹn gặp Quý khách tại hội nghị!'
                : 'Cảm ơn Quý khách đã phản hồi. Ban tổ chức đã ghi nhận.';
            card.classList.add('in');
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        btnYes.addEventListener('click', function () { showForm(true); });
        btnNo.addEventListener('click', function () { showForm(false); });
        $('#rsvpBack').addEventListener('click', showChoice);
        $('#rsvpChange').addEventListener('click', function () {
            clearStored();
            state = { attend: null, name: '', phone: '', note: '' };
            showChoice();
            choice.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var name = $('#wName').value.trim();
            if (!name) { out.textContent = 'Bạn cho Ban tổ chức biết họ tên nhé!'; $('#wName').focus(); return; }
            state.name = name;
            state.phone = $('#wPhone').value.trim();
            state.note = $('#wMsg').value.trim();
            // Lưu local (bản sao) + gửi lên Google Sheet (tab khach_53).
            saveStored();
            if (window.sheetsAPI) {
                var now = new Date();
                var time = now.getDate() + '/' + (now.getMonth() + 1) + '/' + now.getFullYear() + ' ' + now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
                sheetsAPI.post(SHEET_ID, {
                    A: state.name,
                    B: state.phone,
                    C: state.attend ? 'Tham dự' : 'Không tham dự',
                    D: guestPos,
                    E: state.note,
                    F: time
                }).catch(function () { /* đã lưu local, không chặn thẻ xác nhận */ });
            }
            showConfirm();
        });

        // Tải lại trang vẫn giữ lựa chọn đã gửi
        var saved = readStored();
        if (saved && saved.name && typeof saved.attend === 'boolean') {
            state = saved;
            showConfirm();
        }
    })();
})();
