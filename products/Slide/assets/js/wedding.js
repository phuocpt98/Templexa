/*
 * Dữ liệu màn hình thông tin cưới — dùng chung cho trang tạo (thong-tin.php) và trang trình chiếu (chieu.php).
 * Thông tin không lưu database mà nằm trên query string; tên tham số phải khớp slide_read_info() trong lib/common.php.
 */
(function (root) {
  'use strict';

  var FIELDS = {
    cr: 'groom',
    cd: 'bride',
    bt: 'groomFather',
    mt: 'groomMother',
    bg: 'brideFather',
    mg: 'brideMother'
  };
  var NAME_MAX = 60;
  var TITLE_MAX = 40;
  var DEFAULT_TITLE = 'Lễ Thành Hôn';

  /* ── Hạng mục SINH NHẬT (user mở rộng 2026-10-02) ──────────────────────────
     Bộ trường và bộ cảnh riêng; tên tham số phải khớp SLIDE_BD_FIELDS + slide_read_info() bên lib/common.php.
     ⚠️ Module vẫn tên SlideWedding vì cả trang đang gọi theo tên đó — đổi tên là phải sửa chục file. */
  var KIND_WEDDING = 'wedding';
  var KIND_BIRTHDAY = 'birthday';
  var BD_FIELDS = { bn: 'name' };
  /* Hạng mục CÔNG TY (user đặt hàng 2026-10-03) — khớp SLIDE_CO_* bên lib/common.php. */
  var KIND_COMPANY = 'company';
  var CO_FIELDS = { cn: 'company' };
  var CO_TEXT_PARTS = ['coName', 'coWhen', 'coWhere', 'coMessage'];
  var CO_DEFAULT_TITLE = 'Tổng Kết Năm';
  var CO_OCCASIONS = ['tong-ket', 'tat-nien', 'khai-xuan', 'ky-niem', 'vinh-danh', 'team'];
  var CO_DEFAULT_OCCASION = 'tong-ket';
  var EVENT_MAX = 80;
  var SLOGAN_MAX = 160;
  var BRAND_COLOR_DEFAULT = '#3ba3d8';
  function cleanColor(v) {
    if (typeof v !== 'string') return BRAND_COLOR_DEFAULT;
    var x = v.toLowerCase().trim();
    var m = x.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/);
    if (m) return '#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3];
    return /^#[0-9a-f]{6}$/.test(x) ? x : BRAND_COLOR_DEFAULT;
  }
  var BD_DEFAULT_TITLE = 'Mừng Sinh Nhật';
  var BD_TEXT_PARTS = ['bdName', 'bdWhen', 'bdWhere', 'bdWish'];
  var AGE_MAX = 120;
  /* Nhãn dưới số tuổi, khách tự đặt (user đặt hàng 2026-10-03, vd "20 nồi bánh chưng").
     Tham số link là `an=` — ĐừNG dùng `al=`, khoá ấy đã là ÂM LỊCH của đám cưới. Phải khớp lib/common.php. */
  var BD_DEFAULT_AGE_LABEL = 'Tuổi';
  var AGE_LABEL_MAX = 24;
  var PLACE_MAX = 120;
  var WISH_MAX = 220;
  var CLOCK = /^(\d{1,2}):(\d{2})$/;

  /* ── Hạng mục TÂN GIA + GIỚI THIỆU DỊCH VỤ (user đặt hàng 2026-10-05) ──────
     Phải khớp SLIDE_HS_* / SLIDE_SV_* bên lib/common.php — lệch một tên tham số là link đọc ra
     dữ liệu sai mà không báo gì. */
  var KIND_HOUSE = 'house';
  var HS_FIELDS = { hn: 'host' };
  var HS_TEXT_PARTS = ['hsName', 'hsWhen', 'hsWhere', 'hsInvite'];
  var HS_DEFAULT_TITLE = 'Mừng Tân Gia';
  var HS_INVITE_MAX = 220;

  var KIND_SERVICE = 'service';
  var SV_FIELDS = { sv: 'brand' };
  var SV_TEXT_PARTS = ['svName', 'svList', 'svOffer', 'svContact'];
  var SV_DEFAULT_TITLE = 'Dịch Vụ Của Chúng Tôi';
  var SV_LIST_MAX = 260;
  var SV_OFFER_MAX = 200;
  var SV_PHONE_MAX = 40;
  var SV_WEB_MAX = 80;

  /** Chữ NHIỀU DÒNG (danh sách dịch vụ). cleanText() gộp cả xuống dòng thành dấu cách nên không dùng được. */
  function cleanMultiline(v, max) {
    if (typeof v !== 'string') return '';
    var dong = v.replace(/\r\n?/g, '\n').split('\n').map(function (d) {
      return d.replace(/[^\S\n]+/g, ' ').replace(/[\u0000-\u0009\u000B-\u001F\u007F]+/g, ' ').trim();
    }).filter(function (d) { return d !== ''; });
    return dong.join('\n').slice(0, max);
  }

  /* ⚠️ Nhận MỌI hạng mục hợp lệ — viết `=== KIND_BIRTHDAY ? A : B` là hạng mục thứ ba âm thầm thành đám cưới. */
  var KINDS = [KIND_WEDDING, KIND_BIRTHDAY, KIND_COMPANY, KIND_HOUSE, KIND_SERVICE];   // phải khớp SLIDE_KINDS bên lib/common.php
  function cleanKind(v) { return KINDS.indexOf(v) === -1 ? KIND_WEDDING : v; }

  /** Tuổi 1..120; 0 = để trống = slide tự ẩn số tuổi (user chốt 2026-10-02). */
  function cleanAge(v) {
    var n = parseInt(v, 10);
    return isFinite(n) && n >= 1 && n <= AGE_MAX ? n : 0;
  }

  /** Giờ tiệc "HH:MM"; không hợp lệ thì rỗng = không hiện giờ. */
  function cleanClock(v) {
    var m = CLOCK.exec(String(v == null ? '' : v).trim());
    if (!m) return '';
    var h = +m[1];
    var i = +m[2];
    if (h > 23 || i > 59) return '';
    return (h < 10 ? '0' : '') + h + ':' + (i < 10 ? '0' : '') + i;
  }
  var FONT_FILE = /^[^\/\\"'<>]+\.(woff2?|ttf|otf)$/i;
  var YT_ID = /^[A-Za-z0-9_-]{11}$/;
  var WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  // Ký tự điều khiển U+0000–U+001F và U+007F (dựng bằng mã số để file nguồn không chứa byte điều khiển)
  var CONTROL_CHARS = new RegExp('[' + String.fromCharCode(0) + '-' + String.fromCharCode(31) + String.fromCharCode(127) + ']+', 'g');

  function cleanText(value, max) {
    var s = String(value == null ? '' : value);
    if (s.normalize) s = s.normalize('NFC');
    return s.replace(CONTROL_CHARS, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  }

  /* Tên phải có ít nhất MỘT CHỮ CÁI — "." hay "...." coi như chưa nhập (khớp slide_clean_name bên PHP).
     Gõ toàn dấu chấm thì trên màn chiếu gần như không thấy gì, dễ bị dùng để xoá tên khỏi video mẫu. */
  var HAS_LETTER = /\p{L}/u;

  function cleanName(value) {
    var name = cleanText(value, NAME_MAX);
    return HAS_LETTER.test(name) ? name : '';
  }

  /** "2026-12-20" -> {y, m, d} hoặc null nếu không phải ngày hợp lệ */
  function parseDate(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d, weekday: dt.getUTCDay() };
  }

  /** "90", "90s", "1m30s", "1h2m3s" -> số giây */
  function parseTime(value) {
    var s = String(value || '').trim();
    if (/^\d+$/.test(s)) return parseInt(s, 10);
    var m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(s);
    return m && s ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
  }

  /**
   * Mốc thời gian khách gõ ở ô "Từ … đến …" của nhạc nền: "1:05", "01:05", "1:02:03", "65", "1m5s" -> số giây.
   * Trống -> 0; gõ sai -> NaN.
   */
  function parseClock(value) {
    var s = String(value == null ? '' : value).trim();
    if (!s) return 0;
    if (/^\d{1,3}(:\d{1,2}){1,2}$/.test(s)) {
      var parts = s.split(':').map(Number);
      if (parts.slice(1).some(function (n) { return n > 59; })) return NaN;
      return parts.reduce(function (sum, n) { return sum * 60 + n; }, 0);
    }
    var t = parseTime(s);
    return t > 0 || /^0+$/.test(s) ? t : NaN;
  }

  /**
   * Đoạn nhạc phát: start / end (giây nguyên, end 0 = tới hết bài). end không sau start ít nhất 2 giây thì bỏ (0).
   * -> { start, end }
   */
  function musicRange(start, end) {
    start = parseInt(start, 10);
    end = parseInt(end, 10);
    start = start > 0 && start < 100000 ? start : 0;
    end = end > start + 1 && end < 100000 ? end : 0;
    return { start: start, end: end };
  }

  function formatTime(sec) {
    var h = Math.floor(sec / 3600);
    var m = Math.floor(sec % 3600 / 60);
    var s = sec % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  /** Link YouTube (watch, youtu.be, shorts, embed, live, music.youtube) hoặc mã video -> { id, start } | null */
  function parseYouTube(input) {
    var s = String(input || '').trim();
    if (!s) return null;
    if (YT_ID.test(s)) return { id: s, start: 0 };
    var url;
    try {
      url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : 'https://' + s);
    } catch (err) {
      return null;
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    var host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
    var id = '';
    if (host === 'youtu.be') {
      id = url.pathname.split('/')[1] || '';
    } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      var m = /^\/(?:embed|shorts|live|v)\/([^/]+)/.exec(url.pathname);
      id = url.pathname === '/watch' ? (url.searchParams.get('v') || '') : (m ? m[1] : '');
    }
    if (!YT_ID.test(id)) return null;
    var start = parseTime(url.searchParams.get('t') || url.searchParams.get('start') || '');
    return { id: id, start: start > 0 && start < 100000 ? start : 0 };
  }

  /** Tên font-family cho file font — giống php/edit-text.php ("etf_" + tên file đã thay ký tự lạ). */
  function fontFamily(file) {
    return 'etf_' + String(file).replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9]/g, '_');
  }

  /* Cỡ chữ riêng của từng cảnh (gói Pro — user đặt hàng 2026-09-29). Màn hình thông tin KHÔNG có CSDL:
     mọi thứ nằm trong link, nên ba số này đi trong link bằng một tham số gọn `ts=<tên>-<ngày>-<gia đình>`
     tính theo phần trăm, vd ts=110-100-85. Tất cả bằng 100 thì không ghi tham số cho link ngắn. */
  var TEXT_PARTS = ['names', 'date', 'family'];
  var TEXT_SCALE = { min: 0.8, max: 1.3, step: 0.05 };

  /* CỠ CHỮ CHI TIẾT từng dòng trong một phần (gói Pro, "Nâng cao" — user đặt hàng 2026-11-09).
     Khoá "<cảnh>.<dòng>" → hệ số, nhân THÊM sau cỡ của cả phần (textScale). Danh sách dòng của từng cảnh ở đây,
     cách tìm dòng trong DOM ở scenes.js (EL_SEL). Link: te=<cảnh>.<dòng>.<phần trăm>_… Khớp slide_read_info(). */
  var TEXT_ELS = {
    names: ['kicker', 'nameA', 'amp', 'nameB', 'dateline'],
    date: ['kicker', 'side', 'day', 'lunar'],
    family: ['label', 'parent', 'role', 'child'],
    bdName: ['kicker', 'name', 'age', 'ageLabel', 'dateline'],
    bdWhen: ['kicker', 'side', 'day', 'time'],
    bdWhere: ['kicker', 'place'],
    bdWish: ['kicker', 'wish'],
    coName: ['kicker', 'name', 'event', 'dateline'],
    coWhen: ['kicker', 'side', 'day', 'time'],
    coWhere: ['kicker', 'place'],
    coMessage: ['kicker', 'wish', 'who'],
    hsName: ['kicker', 'name', 'dateline'],
    hsWhen: ['kicker', 'side', 'day', 'time'],
    hsWhere: ['kicker', 'place'],
    hsInvite: ['kicker', 'wish', 'who'],
    svName: ['kicker', 'name', 'event'],
    svList: ['kicker', 'item'],
    svOffer: ['kicker', 'wish'],
    svContact: ['kicker', 'name', 'event', 'place', 'who']
  };
  var TEXT_EL_SCALE = { min: 0.5, max: 1.6, step: 0.05 };
  function cleanElScale(v) {
    v = Number(v);
    if (!isFinite(v) || v <= 0) return 1;
    v = Math.round(Math.min(TEXT_EL_SCALE.max, Math.max(TEXT_EL_SCALE.min, v)) / TEXT_EL_SCALE.step) * TEXT_EL_SCALE.step;
    return Math.round(v * 100) / 100;
  }
  /** Dạng link "names.nameA.120_date.day.90" HOẶC object { 'names.nameA': 1.2 } → object đã lọc theo hạng mục */
  function readTextEl(raw, kind) {
    var out = {};
    var parts = partsOf(kind);
    var pairs = [];
    if (typeof raw === 'string') {
      raw.split('_').slice(0, 80).forEach(function (one) {
        var m = /^([A-Za-z]+)\.([A-Za-z]+)\.(\d{1,3})$/.exec(one);
        if (m) pairs.push([m[1] + '.' + m[2], Number(m[3]) / 100]);
      });
    } else if (raw && typeof raw === 'object') {
      Object.keys(raw).slice(0, 80).forEach(function (k) { pairs.push([k, raw[k]]); });
    }
    pairs.forEach(function (p) {
      var bits = p[0].split('.');
      if (parts.indexOf(bits[0]) === -1 || !TEXT_ELS[bits[0]] || TEXT_ELS[bits[0]].indexOf(bits[1]) === -1) return;
      var v = cleanElScale(p[1]);
      if (v !== 1) out[p[0]] = v;
    });
    return out;
  }
  function writeTextEl(map) {
    return Object.keys(map || {}).filter(function (k) { return cleanElScale(map[k]) !== 1; })
      .map(function (k) { return k + '.' + Math.round(cleanElScale(map[k]) * 100); }).join('_');
  }

  var REPEAT_MAX = 20;   // khớp SLIDE_VIDEO_REPEAT_MAX (lib/common.php)
  /** Số lần lặp của video: số nguyên 0…REPEAT_MAX, lạ / thiếu = 0 (tự động) */
  function cleanRepeat(v) {
    var n = parseInt(v, 10);
    return isFinite(n) && n > 0 ? Math.min(REPEAT_MAX, n) : 0;
  }

  function cleanScale(v) {
    var n = Number(v);
    if (!isFinite(n)) return 1;
    n = Math.min(TEXT_SCALE.max, Math.max(TEXT_SCALE.min, n));
    return Math.round(Math.round(n / TEXT_SCALE.step) * TEXT_SCALE.step * 100) / 100;
  }

  /** Bộ cảnh có chữ của một hạng mục — quyết định thứ tự các số trong ts= của link. */
  /* ⚠️ Mỗi hạng mục một bộ trường + một dòng chữ mặc định. Đừng viết `bd ? A : B`: thêm hạng mục
     thứ ba là cách ấy âm thầm trả về của đám cưới mà không nổ lỗi gì. Khớp SLIDE_KIND_META bên lib/common.php. */
  function fieldsOf(kind) {
    if (kind === KIND_BIRTHDAY) return BD_FIELDS;
    if (kind === KIND_COMPANY) return CO_FIELDS;
    if (kind === KIND_HOUSE) return HS_FIELDS;
    if (kind === KIND_SERVICE) return SV_FIELDS;
    return FIELDS;
  }
  function defaultTitleOf(kind) {
    if (kind === KIND_BIRTHDAY) return BD_DEFAULT_TITLE;
    if (kind === KIND_COMPANY) return CO_DEFAULT_TITLE;
    if (kind === KIND_HOUSE) return HS_DEFAULT_TITLE;
    if (kind === KIND_SERVICE) return SV_DEFAULT_TITLE;
    return DEFAULT_TITLE;
  }

  function partsOf(kind) {
    if (kind === KIND_BIRTHDAY) return BD_TEXT_PARTS;
    if (kind === KIND_COMPANY) return CO_TEXT_PARTS;
    if (kind === KIND_HOUSE) return HS_TEXT_PARTS;
    if (kind === KIND_SERVICE) return SV_TEXT_PARTS;
    return TEXT_PARTS;
  }

  /** "110-100-85" -> { names: 1.1, family: 0.85 } (bỏ phần đúng cỡ mặc định) */
  function readScale(raw, kind) {
    var out = {};
    if (typeof raw !== 'string' || !raw) return out;
    var parts = raw.split('-');
    partsOf(kind).forEach(function (id, i) {
      if (parts[i] === undefined || parts[i] === '') return;
      var v = cleanScale(Number(parts[i]) / 100);
      if (v !== 1) out[id] = v;
    });
    return out;
  }

  /** { names: 1.1 } -> "110-100-100"; rỗng khi mọi phần đều mặc định */
  function writeScale(scale, kind) {
    if (!scale) return '';
    var any = false;
    var parts = partsOf(kind).map(function (id) {
      var v = cleanScale(scale[id] === undefined ? 1 : scale[id]);
      if (v !== 1) any = true;
      return String(Math.round(v * 100));
    });
    return any ? parts.join('-') : '';
  }

  /* Bộ chỉnh hiệu ứng (gói trả phí — user đặt hàng 2026-10-01). Màn hình thông tin KHÔNG có CSDL nên
     sáu số này đi trong link bằng một tham số gọn `fx=<6 số>` theo PHẦN TRĂM, đúng thứ tự dưới đây;
     riêng tông màu cộng 180 cho khỏi có dấu trừ. Mọi số bằng mặc định thì không ghi tham số cho link ngắn.
     ⚠️ PHẢI khớp hằng SLIDE_FX trong lib/common.php — lệch một con số là link hiểu sai. */
  var FX = {
    speed: { min: 0.5, max: 2, step: 0.05, def: 1 },
    density: { min: 0.3, max: 1.8, step: 0.05, def: 1 },
    scene: { min: 0.6, max: 1.6, step: 0.05, def: 1 },
    strength: { min: 0.2, max: 1, step: 0.05, def: 1 },
    burst: { min: 0, max: 1.6, step: 0.05, def: 1 },
    hue: { min: -180, max: 180, step: 5, def: 0 }
  };
  var FX_IDS = ['speed', 'density', 'scene', 'strength', 'burst', 'hue'];

  function cleanFx(id, v) {
    var r = FX[id];
    var n = Number(v);
    if (!isFinite(n)) return r.def;
    n = Math.min(r.max, Math.max(r.min, n));
    return Math.round(Math.round(n / r.step) * r.step * 100) / 100;
  }

  /** "150-60-100-100-100-240" -> { speed: 1.5, density: 0.6, hue: 60 } (bỏ phần đúng mặc định) */
  function readFx(raw) {
    var out = {};
    if (typeof raw !== 'string' || !raw) return out;
    var parts = raw.split('-');
    FX_IDS.forEach(function (id, i) {
      if (parts[i] === undefined || parts[i] === '') return;
      var v = cleanFx(id, id === 'hue' ? Number(parts[i]) - 180 : Number(parts[i]) / 100);
      if (v !== FX[id].def) out[id] = v;
    });
    return out;
  }

  /** { speed: 1.5 } -> "150-100-100-100-100-180"; rỗng khi mọi số đều mặc định */
  function writeFx(fx) {
    if (!fx) return '';
    var any = false;
    var parts = FX_IDS.map(function (id) {
      var v = cleanFx(id, fx[id] === undefined ? FX[id].def : fx[id]);
      if (v !== FX[id].def) any = true;
      return String(Math.round(id === 'hue' ? v + 180 : v * 100));
    });
    return any ? parts.join('-') : '';
  }

  /* ── TUỲ CHỈNH CHỮ của màn thông tin CƯỚI (user 2026-10-27) ── khớp slide_read_info() bên lib/common.php.
     · Màu chữ từng phần (gói trả phí):  xc=<dòng trên>-<tên>-<ngày>-<cha mẹ>, mỗi phần 6 số hex hoặc để trống
     · Kiểu hiện ngày (gói trả phí):       dk=<gon | lich | chu | doc>, không có = kiểu của mẫu
     · Kiểu hiện tên cha mẹ (trả phí):     pk=<doc | gon | khung>, không có = kiểu của mẫu
     · Khoảng cách ở cảnh tên (miễn phí): gp=<dòng trên>-<ngày>-<logo>, đơn vị u, ghi (v*10 + 30) cho khỏi dấu trừ
     · Phông từng phần (miễn phí):         fk (dòng trên tên) · fy (ngày) · fp (tên cha mẹ)
     ⚠️ Tên tham số phải KHÁC mọi tham số đang dùng (ag al an bn cr cd bt mt bg mg d fc ft fx lf lg li lx ly lz nr o pl t
        tm ts tt ws ye ys yt cn ev dp sg bc hn sv sl of ph wb lf2 lt lc l1 l2 la laz laf ai aiz k kind preview). */
  var COLOR_PARTS = ['kicker', 'name', 'date', 'family'];
  var DATE_STYLES = ['gon', 'lich', 'chu', 'doc'];
  var FAMILY_STYLES = ['doc', 'gon', 'khung'];
  var GAP_PARTS = ['kicker', 'date', 'logo'];
  var GAP_MIN = -3;
  var GAP_MAX = 6;

  function cleanHex(v) {
    var x = String(v == null ? '' : v).toLowerCase().trim().replace(/^#/, '');
    return /^[0-9a-f]{6}$/.test(x) ? '#' + x : '';
  }
  function readColors(raw) {
    var out = {};
    if (typeof raw === 'string') {
      var parts = raw.split('-');
      COLOR_PARTS.forEach(function (id, i) { var c = cleanHex(parts[i]); if (c) out[id] = c; });
    } else if (raw && typeof raw === 'object') {
      COLOR_PARTS.forEach(function (id) { var c = cleanHex(raw[id]); if (c) out[id] = c; });
    }
    return out;
  }
  function writeColors(obj) {
    var any = false;
    var parts = COLOR_PARTS.map(function (id) {
      var c = cleanHex(obj && obj[id]);
      if (c) any = true;
      return c ? c.slice(1) : '';
    });
    return any ? parts.join('-') : '';
  }
  function cleanGap(v) {
    var n = Number(v);
    if (v === '' || v === null || v === undefined || !isFinite(n)) return 0;
    n = Math.round(n * 2) / 2;
    return Math.min(GAP_MAX, Math.max(GAP_MIN, n));
  }
  function readGap(raw) {
    var out = {};
    if (typeof raw === 'string') {
      var parts = raw.split('-');
      GAP_PARTS.forEach(function (id, i) {
        if (!/^\d{1,3}$/.test(parts[i] || '')) return;
        var v = cleanGap((Number(parts[i]) - 30) / 10);
        if (v) out[id] = v;
      });
    } else if (raw && typeof raw === 'object') {
      GAP_PARTS.forEach(function (id) { var v = cleanGap(raw[id]); if (v) out[id] = v; });
    }
    return out;
  }
  function writeGap(obj) {
    var any = false;
    var parts = GAP_PARTS.map(function (id) {
      var v = cleanGap(obj && obj[id]);
      if (v) any = true;
      return String(Math.round(v * 10 + 30));
    });
    return any ? parts.join('-') : '';
  }

  function normalize(info, templates, defaultTemplate) {
    info = info || {};
    var out = {};
    out.kind = cleanKind(info.kind);
    var bd = out.kind === KIND_BIRTHDAY;
    var fields = fieldsOf(out.kind);
    for (var key in fields) out[fields[key]] = cleanName(info[fields[key]]);
    if (bd) {
      out.age = cleanAge(info.age);
      // không có khoá = mặc định; có khoá nhưng rỗng = ẩn hẳn nhãn, chỉ còn con số
      out.ageLabel = typeof info.ageLabel === 'string' ? cleanText(info.ageLabel, AGE_LABEL_MAX) : BD_DEFAULT_AGE_LABEL;
      /* ⚠️ BA DÒNG NÀY TỪNG NẰM NHẦM TRONG NHÁNH CÔNG TY (sửa 2026-10-05). Hậu quả: màn hình thông
         tin SINH NHẬT mất sạch giờ, địa điểm và lời chúc — ba trong bốn màn — vì toQuery() đọc đúng
         object đã chuẩn hoá này, `undefined` là falsy nên tm= pl= ws= không bao giờ được ghi vào
         link khách copy. Không một lỗi nào nổ ra. */
      out.time = cleanClock(info.time);
      out.place = cleanText(info.place, PLACE_MAX);
      out.wish = cleanText(info.wish, WISH_MAX);
    }
    if (out.kind === KIND_COMPANY) {
      // Màn hình thông tin công ty (user đặt hàng 2026-10-03) — khớp slide_read_info() bên lib/common.php
      out.event = cleanText(info.event, EVENT_MAX);
      out.occasion = CO_OCCASIONS.indexOf(info.occasion) === -1 ? CO_DEFAULT_OCCASION : info.occasion;
      out.slogan = cleanText(info.slogan, SLOGAN_MAX);
      out.time = cleanClock(info.time);
      out.place = cleanText(info.place, PLACE_MAX);
      out.brandColor = cleanColor(info.brandColor);
    }
    if (out.kind === KIND_HOUSE) {
      // TÂN GIA: `place` là địa chỉ nhà mới, `wish` là lời mời — khớp slide_read_info() bên PHP
      out.time = cleanClock(info.time);
      out.place = cleanText(info.place, PLACE_MAX);
      out.wish = cleanText(info.wish, HS_INVITE_MAX);
    }
    if (out.kind === KIND_SERVICE) {
      // GIỚI THIỆU DỊCH VỤ: không có ngày tổ chức, `place` là địa chỉ quán
      out.slogan = cleanText(info.slogan, SLOGAN_MAX);
      out.services = cleanMultiline(info.services, SV_LIST_MAX);
      out.offer = cleanText(info.offer, SV_OFFER_MAX);
      out.phone = cleanText(info.phone, SV_PHONE_MAX);
      out.web = cleanText(info.web, SV_WEB_MAX);
      out.place = cleanText(info.place, PLACE_MAX);
    }
    out.date = parseDate(info.date) ? info.date : '';
    var t = info.template;
    out.template = templates && templates.indexOf(t) === -1 ? defaultTemplate : (t || defaultTemplate);
    /* Hai thứ CHỈ ĐÁM CƯỚI mới có — so sánh THẲNG với hạng mục.
       ⚠️ Trước đây viết `!bd && …` (sửa 2026-10-05): cách ấy chỉ đúng khi có đúng hai hạng mục, nên
       slide CÔNG TY đang bật ÂM LỊCH, và thêm tân gia / dịch vụ thì cả hai cũng bật theo. */
    var wed = out.kind === KIND_WEDDING;
    out.brideFirst = wed && !!info.brideFirst;
    out.lunar = wed && info.lunar !== false;
    // nd=1 (user 2026-10-29): ngày chỉ hiện ở dòng dưới tên, bỏ màn ngày riêng (scenes.js list)
    out.noDateScene = wed && !!info.noDateScene;
    // nc=1 (user 2026-10-30): chỉ một cảnh thì tắt chuyển cảnh, tên đứng yên (scenes.js still)
    out.noTrans = wed && !!info.noTrans;
    /* SỐ LẦN LẶP của video tải về (user đặt hàng 2026-11-09): 0 = tự động (một vòng, có nhạc thì quay đủ bài),
       1…REPEAT_MAX = đúng chừng ấy lần. Mọi hạng mục. Link: vl=<số>. Khớp slide_read_info() bên PHP. */
    out.videoRepeat = cleanRepeat(info.videoRepeat);
    out.title = typeof info.title === 'string'
      ? cleanText(info.title, TITLE_MAX)
      : defaultTitleOf(out.kind);
    out.fontName = FONT_FILE.test(info.fontName || '') ? info.fontName : '';
    out.fontBody = FONT_FILE.test(info.fontBody || '') ? info.fontBody : '';
    out.music = YT_ID.test(info.music || '') ? info.music : '';
    var range = musicRange(info.musicStart, info.musicEnd);
    out.musicStart = out.music ? range.start : 0;
    out.musicEnd = out.music ? range.end : 0; // 0 = phát tới hết bài
    // Cỡ chữ từng cảnh: chấp nhận cả dạng chuỗi của link (ts=…) lẫn dạng object khi trang tự dựng
    out.textScale = typeof info.textScale === 'string' ? readScale(info.textScale, out.kind) : {};
    if (info.textScale && typeof info.textScale === 'object') {
      partsOf(out.kind).forEach(function (id) {
        if (info.textScale[id] === undefined) return;
        var v = cleanScale(info.textScale[id]);
        if (v !== 1) out.textScale[id] = v;
      });
    }
    out.textEl = readTextEl(info.textEl, out.kind);   // cỡ chữ từng dòng (gói Pro, Nâng cao)
    // Bố cục tên + bộ chỉnh hiệu ứng: nhận cả dạng chuỗi của link (fx=…) lẫn dạng object khi trang tự dựng
    out.nameRow = !bd && !!info.nameRow;   // bố cục tên ngang: chỉ đám cưới (hai tên)
    out.ampGiua = !bd && !!info.ampGiua;   // nm=1: dấu & đứng đúng giữa màn khi tên nằm ngang (2026-11-13)
    /* Logo lồng chữ cái đầu (user đặt hàng 2026-10-02) — CHỈ đám cưới, sinh nhật chỉ có một tên.
       `mono` = '' là tắt, khác '' là vị trí đặt. Luật làm sạch nằm ở assets/js/monogram.js để cả
       màn thông tin lẫn slide ảnh dùng chung một bộ. */
    var MG = root.SlideMonogram;
    out.mono = !bd && MG ? MG.cleanPos(info.mono) : '';
    out.monoFont = out.mono ? MG.cleanFont(info.monoFont) : '';
    // Phông riêng cho chữ thứ hai + dấu "&" lồng ở tâm (user 2026-10-11)
    out.monoFont2 = out.mono ? MG.cleanFont(info.monoFont2) : '';
    out.monoAmp = !!(out.mono && info.monoAmp);
    out.monoAmpSize = out.mono ? MG.cleanAmpSize(info.monoAmpSize) : MG.AMP_DEF;
    out.monoAmpFont = out.mono ? MG.cleanFont(info.monoAmpFont) : '';
    // Chữ nào nằm trên + chữ tự nhập (user 2026-10-11)
    out.monoTop = out.mono ? MG.cleanTop(info.monoTop) : '1';
    out.monoCustom = !!(out.mono && info.monoCustom);
    out.monoA = out.monoCustom ? MG.cleanChar(info.monoA) : '';
    out.monoB = out.monoCustom ? MG.cleanChar(info.monoB) : '';
    out.monoSize = out.mono ? MG.cleanSize(info.monoSize) : 100;
    out.monoGapX = out.mono ? MG.cleanGapX(info.monoGapX) : MG.GAPX_DEF;
    out.monoGapY = out.mono ? MG.cleanGapY(info.monoGapY) : MG.GAPY_DEF;
    out.monoImage = !!(out.mono && info.monoImage);
    /* Biểu tượng thay dấu "&" giữa hai tên — gói Pro (user 2026-10-25). Chỉ đám cưới. Khớp slide_amp_icon() /
       slide_amp_size() trong lib/common.php. '' = giữ dấu "&", 'anh' = ảnh riêng của tài khoản. */
    out.ampIcon = out.kind === KIND_WEDDING ? cleanAmpIcon(info.ampIcon) : '';
    out.ampSize = out.ampIcon ? cleanAmpSize(info.ampSize) : AMP_SIZE_DEF;
    out.fx = typeof info.fx === 'string' ? readFx(info.fx) : {};
    if (info.fx && typeof info.fx === 'object') {
      FX_IDS.forEach(function (id) {
        if (info.fx[id] === undefined) return;
        var v = cleanFx(id, info.fx[id]);
        if (v !== FX[id].def) out.fx[id] = v;
      });
    }
    // Tuỳ chỉnh chữ — chỉ đám cưới (xem khối khai báo phía trên normalize)
    out.textColor = wed ? readColors(info.textColor) : {};
    out.dateStyle = wed && DATE_STYLES.indexOf(info.dateStyle) !== -1 ? info.dateStyle : '';
    out.familyStyle = wed && FAMILY_STYLES.indexOf(info.familyStyle) !== -1 ? info.familyStyle : '';
    out.gap = wed ? readGap(info.gap) : {};
    out.fontTitle = wed && FONT_FILE.test(info.fontTitle || '') ? info.fontTitle : '';
    out.fontDate = wed && FONT_FILE.test(info.fontDate || '') ? info.fontDate : '';
    out.fontParents = wed && FONT_FILE.test(info.fontParents || '') ? info.fontParents : '';
    return out;
  }

  /* ── Biểu tượng thay dấu "&" (gói Pro) ── danh sách mã do PHP đưa sang (window.SLIDE_AMP, slide_amp_script()),
     trang nào không in ra thì hỏi thẳng bộ vẽ amp-icons.js. */
  var AMP_SIZE_DEF = 100;
  function cleanAmpIcon(v) {
    if (typeof v !== 'string' || !v) return '';
    var A = root.SLIDE_AMP;
    if (A && v === A.img) return v;
    if (A && A.icons && A.icons.indexOf(v) >= 0) return v;
    if (!A && (v === 'anh' || (root.SlideAmpIcons && root.SlideAmpIcons.has(v)))) return v;
    return '';
  }
  function cleanAmpSize(v) {
    var A = root.SLIDE_AMP || { sizeMin: 50, sizeMax: 200 };
    var n = Number(v);
    if (v === '' || v === null || v === undefined || !isFinite(n)) return AMP_SIZE_DEF;
    n = Math.round(n / 5) * 5;
    return Math.min(A.sizeMax, Math.max(A.sizeMin, n));
  }

  /** Query string cho link trình chiếu — bỏ trống các trường rỗng / giá trị mặc định cho link ngắn. */
  function toQuery(info) {
    var p = new URLSearchParams();
    var kind = cleanKind(info.kind);
    var bd = kind === KIND_BIRTHDAY;
    var co = kind === KIND_COMPANY;
    // Đám cưới KHÔNG mang `kind` — link cũ của khách vốn không có tham số này, giữ nguyên hành vi
    if (kind !== KIND_WEDDING) p.set('kind', kind);
    if (info.template) p.set('t', info.template);
    if (bd) {
      if (info.name) p.set('bn', info.name);
      if (info.age) p.set('ag', String(info.age));
      if (typeof info.ageLabel === 'string' && info.ageLabel !== BD_DEFAULT_AGE_LABEL) p.set('an', info.ageLabel);
    } else if (co) {
      /* ⚠️ Tham số của công ty phải KHÁC mọi tham số đang dùng (ag al an bn cr cd bt mt bg mg d fc ft
         fx lf lg li lx ly lz nr o pl t tm ts tt ws ye ys yt) — trùng một cái là link cũ đọc ra dữ liệu sai. */
      if (info.company) p.set('cn', info.company);
      if (info.event) p.set('ev', info.event);
      if (info.occasion && info.occasion !== CO_DEFAULT_OCCASION) p.set('dp', info.occasion);
      if (info.slogan) p.set('sg', info.slogan);
      if (info.time) p.set('tm', info.time);
      if (info.place) p.set('pl', info.place);
      if (info.brandColor && info.brandColor !== BRAND_COLOR_DEFAULT) p.set('bc', info.brandColor);
    } else if (kind === KIND_HOUSE) {
      if (info.host) p.set('hn', info.host);
    } else if (kind === KIND_SERVICE) {
      if (info.brand) p.set('sv', info.brand);
      if (info.slogan) p.set('sg', info.slogan);
      if (info.services) p.set('sl', info.services);
      if (info.offer) p.set('of', info.offer);
      if (info.phone) p.set('ph', info.phone);
      if (info.web) p.set('wb', info.web);
      if (info.place) p.set('pl', info.place);
    } else {
      ['cr', 'cd'].forEach(function (k) { if (info[FIELDS[k]]) p.set(k, info[FIELDS[k]]); });
    }
    if (info.date) p.set('d', info.date);
    /* Sinh nhật và tân gia dùng CHUNG ba tham số tm / pl / ws (giờ · nơi · lời nhắn) — ý nghĩa
       tương đương nên không đẻ thêm tham số mới. Chỉ ĐÁM CƯỚI mới có bố mẹ hai bên. */
    if (bd || kind === KIND_HOUSE) {
      if (info.time) p.set('tm', info.time);
      if (info.place) p.set('pl', info.place);
      if (info.wish) p.set('ws', info.wish);
    } else if (kind === KIND_WEDDING) {
      ['bt', 'mt', 'bg', 'mg'].forEach(function (k) { if (info[FIELDS[k]]) p.set(k, info[FIELDS[k]]); });
    }
    // tt= (rỗng) nghĩa là ẩn dòng tiêu đề; không có tt = dùng tiêu đề mặc định của hạng mục
    var defTitle = defaultTitleOf(cleanKind(info.kind));
    if (typeof info.title === 'string' && info.title !== defTitle) p.set('tt', info.title);
    if (info.fontName) p.set('ft', info.fontName);
    if (info.fontBody) p.set('fc', info.fontBody);
    var ts = writeScale(info.textScale, info.kind);
    if (ts) p.set('ts', ts);
    var te = writeTextEl(info.textEl);
    if (te) p.set('te', te);
    if (info.music) {
      p.set('yt', info.music);
      if (info.musicStart) p.set('ys', String(info.musicStart));
      if (info.musicEnd) p.set('ye', String(info.musicEnd));
    }
    if (info.brideFirst) p.set('o', 'cd');
    // al / nr chỉ có nghĩa với đám cưới — sinh nhật mà vẫn ghi vào link thì chỉ tổ dài link vô ích
    /* al=0 CHI co nghia voi dam cuoi. `!bd` lam moi hang muc khac deu dinh them al=0 vo nghia
       vao link (cong ty / tan gia / dich vu) — rac, va de nguoi doc sau tuong la co am lich. */
    if (kind === KIND_WEDDING && info.lunar === false) p.set('al', '0');
    // Không có ngày thì nd vô nghĩa — đừng ghi rác vào link (khớp slide_read_info)
    if (kind === KIND_WEDDING && info.noDateScene && info.date) p.set('nd', '1');
    if (kind === KIND_WEDDING && info.noTrans) p.set('nc', '1');
    if (info.videoRepeat) p.set('vl', String(info.videoRepeat));
    if (!bd && info.nameRow) p.set('nr', '1');
    if (!bd && info.nameRow && info.ampGiua) p.set('nm', '1');
    // Logo: lg=<vị trí> là BẬT; lf / lz bỏ qua khi đúng mặc định cho link ngắn — khớp slide_read_info()
    if (!bd && info.mono) {
      // ⚠️ Khai báo TRƯỚC mọi chỗ dùng: trước 2026-11-30 nằm dưới khối dấu "&" -> bật "Lồng dấu &" là MGq còn undefined, toQuery ném lỗi, không tạo được link
      var MGq = root.SlideMonogram;
      p.set('lg', info.mono);
      if (info.monoFont) p.set('lf', info.monoFont);
      if (info.monoFont2) p.set('lf2', info.monoFont2);
      if (info.monoTop === '2') p.set('lt', '2');
      if (info.monoCustom) {
        p.set('lc', '1');
        if (info.monoA) p.set('l1', info.monoA);
        if (info.monoB) p.set('l2', info.monoB);
      }
      if (info.monoAmp) {
        p.set('la', '1');
        if (info.monoAmpSize !== MGq.AMP_DEF) p.set('laz', String(info.monoAmpSize));
        if (info.monoAmpFont) p.set('laf', info.monoAmpFont);
      }
      if (info.monoSize && info.monoSize !== 100) p.set('lz', String(info.monoSize));
      if (info.monoGapX !== MGq.GAPX_DEF) p.set('lx', String(info.monoGapX));
      if (info.monoGapY !== MGq.GAPY_DEF) p.set('ly', String(info.monoGapY));
      if (info.monoImage) p.set('li', '1');
    }
    if (kind === KIND_WEDDING && info.ampIcon) {
      p.set('ai', info.ampIcon);
      if (info.ampSize && info.ampSize !== AMP_SIZE_DEF) p.set('aiz', String(info.ampSize));
    }
    var fx = writeFx(info.fx);
    if (fx) p.set('fx', fx);
    if (kind === KIND_WEDDING) {
      var xc = writeColors(info.textColor);
      if (xc) p.set('xc', xc);
      if (DATE_STYLES.indexOf(info.dateStyle) !== -1) p.set('dk', info.dateStyle);
      if (FAMILY_STYLES.indexOf(info.familyStyle) !== -1) p.set('pk', info.familyStyle);
      var gp = writeGap(info.gap);
      if (gp) p.set('gp', gp);
      if (info.fontTitle) p.set('fk', info.fontTitle);
      if (info.fontDate) p.set('fy', info.fontDate);
      if (info.fontParents) p.set('fp', info.fontParents);
    }
    return p.toString();
  }

  function isComplete(info) {
    var kind = cleanKind(info.kind);
    if (kind === KIND_BIRTHDAY) return !!(info.name && info.date);
    // Cưới: ngày KHÔNG bắt buộc (user 2026-10-28) — xem slide_info_complete()
    if (kind === KIND_WEDDING) return !!(info.groom && info.bride);
    return !!(info.groom && info.bride && info.date);
  }

  function hasFamily(info) {
    return !!(info.groomFather || info.groomMother || info.brideFather || info.brideMother);
  }

  /** Thêm "Ông"/"Bà" trước tên, trừ khi người dùng đã tự ghi (Ông, Bà, Cụ, Cố). */
  function withTitle(name, title) {
    if (!name) return '';
    return /^(ông|bà|cụ|cố)\s/i.test(name) ? name : title + ' ' + name;
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function describeDate(value, withLunar) {
    var d = parseDate(value);
    if (!d) return null;
    var out = {
      weekday: WEEKDAYS[d.weekday],
      day: pad2(d.d),
      month: pad2(d.m),
      monthLabel: 'Tháng ' + d.m,
      year: String(d.y),
      short: pad2(d.d) + ' · ' + pad2(d.m) + ' · ' + d.y,
      lunar: ''
    };
    if (withLunar && root.SlideLunar) {
      var l = root.SlideLunar.toLunar(d.d, d.m, d.y);
      out.lunar = 'Tức ngày ' + l.day + ' tháng ' + l.month + (l.leap ? ' nhuận' : '') + ' năm ' + l.yearName;
      out.lunarShort = l.day + '/' + l.month + (l.leap ? ' nhuận' : '') + ' năm ' + l.yearName;
    }
    return out;
  }

  var api = {
    FIELDS: FIELDS,
    NAME_MAX: NAME_MAX,
    DEFAULT_TITLE: DEFAULT_TITLE,
    cleanName: cleanName,
    parseDate: parseDate,
    parseYouTube: parseYouTube,
    parseClock: parseClock,
    musicRange: musicRange,
    formatTime: formatTime,
    fontFamily: fontFamily,
    FX: FX,
    FX_IDS: FX_IDS,
    normalize: normalize,
    toQuery: toQuery,
    hasLetter: function (v) { return HAS_LETTER.test(String(v || '')); },
    TEXT_PARTS: TEXT_PARTS,
    BD_TEXT_PARTS: BD_TEXT_PARTS,
    BD_DEFAULT_TITLE: BD_DEFAULT_TITLE,
    BD_DEFAULT_AGE_LABEL: BD_DEFAULT_AGE_LABEL,
    AGE_LABEL_MAX: AGE_LABEL_MAX,
    KIND_WEDDING: KIND_WEDDING,
    KIND_BIRTHDAY: KIND_BIRTHDAY,
    AGE_MAX: AGE_MAX,
    PLACE_MAX: PLACE_MAX,
    WISH_MAX: WISH_MAX,
    cleanKind: cleanKind,
    cleanAge: cleanAge,
    cleanClock: cleanClock,
    partsOf: partsOf,
    fieldsOf: fieldsOf,
    KIND_COMPANY: KIND_COMPANY,
    KIND_HOUSE: KIND_HOUSE,
    KIND_SERVICE: KIND_SERVICE,
    CO_OCCASIONS: CO_OCCASIONS,
    cleanColor: cleanColor,
    defaultTitleOf: defaultTitleOf,
    TEXT_SCALE: TEXT_SCALE,
    readScale: readScale,
    REPEAT_MAX: REPEAT_MAX,
    TEXT_ELS: TEXT_ELS,
    TEXT_EL_SCALE: TEXT_EL_SCALE,
    cleanElScale: cleanElScale,
    readTextEl: readTextEl,
    cleanRepeat: cleanRepeat,
    writeScale: writeScale,
    isComplete: isComplete,
    hasFamily: hasFamily,
    withTitle: withTitle,
    describeDate: describeDate,
    COLOR_PARTS: COLOR_PARTS,
    DATE_STYLES: DATE_STYLES,
    FAMILY_STYLES: FAMILY_STYLES,
    GAP_PARTS: GAP_PARTS,
    GAP_MIN: GAP_MIN,
    GAP_MAX: GAP_MAX,
    cleanHex: cleanHex,
    cleanGap: cleanGap
  };
  root.SlideWedding = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
