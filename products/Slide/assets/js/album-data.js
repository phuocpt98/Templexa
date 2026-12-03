/*
 * Dữ liệu "Slide ảnh cưới" — dùng chung cho trang sửa (sua-slide.php) và trang chiếu (xem-slide.php).
 *   normalize(raw)                          chuẩn hoá — khớp slide_album_normalize() trong lib/album.php
 *   plan(data, manifest)                    các phần ảnh + đánh số ô ảnh theo độ dài (data.segments)
 *   timeline(data, manifest, photos, opts)  các cảnh nối tiếp nhau trong 1 vòng chiếu + tổng thời lượng (giây)
 * manifest = khai báo mẫu ở slide_photo_templates() (pattern, layouts, scenes); photos = { file: { url, w, h } }.
 */
(function (root) {
  'use strict';

  var LIMITS = {
    nameMax: 60,
    titleMax: 40,
    segmentsMin: 2,
    segmentsMax: 999, // gói trả phí "không giới hạn" — chỉ chặn kỹ thuật (lib/plan.php SLIDE_PAID_SEGMENTS)
    segmentsDefault: 6,
    slotMax: 2600, // 999 phần × tối đa 30 ô / 12 phần (pattern nhiều ảnh nhất) = 2508 ô — khớp SLIDE_SLOT_MAX
    songMax: 10,   // trần KỸ THUẬT số bài nhạc nền; gói quyết số thật (lib/plan.php SLIDE_PAID_SONGS)
    storyMax: 999, // gói trả phí "không giới hạn" — chỉ chặn kỹ thuật (lib/plan.php SLIDE_PAID_STORY)
    whenMax: 40,
    storyTitleMax: 60,
    storyTextMax: 320,
    thanksTitleMax: 40,
    thanksTextMax: 240,
    // Lời chào đầu slide (user yêu cầu 2026-10-03) — khớp SLIDE_GREET_* trong lib/album.php
    greetTitleMax: 40,
    greetTextMax: 240
  };
  /* Âm thanh từng phân cảnh (gói Pro) — phải KHỚP các hằng số bên lib/album.php + lib/plan.php. */
  /* Giãn khoảng cách ở CẢNH MỞ ĐẦU (user đặt hàng 2026-10-13): khoảng hở giữa dòng chữ trên tên,
     tên cô dâu chú rể và dòng ngày. 1 = như cũ. Phải KHỚP SLIDE_OPEN_GAP_* bên lib/album.php. */
  var OPEN_GAP = { min: 0.6, max: 1.6, step: 0.05, def: 1 };
  /* Tuỳ chỉnh chữ (2026-10-27) — khớp SLIDE_TEXT_COLOR_PARTS / SLIDE_DATE_STYLES / SLIDE_FAMILY_STYLES / SLIDE_GAP_*
     bên lib/common.php (và khối "TUỲ CHỈNH CHỮ" của wedding.js cho màn thông tin). */
  var TC_PARTS = ['kicker', 'name', 'date', 'family'];
  var DATE_STYLES = ['gon', 'lich', 'chu', 'doc'];
  var FAMILY_STYLES = ['doc', 'gon', 'khung'];
  var GAP_PARTS = ['kicker', 'date', 'logo'];
  var GAP_MIN = -3;
  var GAP_MAX = 6;

  var SCENE_KEY = /^[a-zA-Z]{2,14}(:[0-9]{1,3})?$/;
  /* Tên tệp tiếng mang luôn ĐỘ DÀI ở phần sau dấu _ (số phần mười giây) — xem lời giải thích
     ở lib/album.php. Số giây suy từ tên, không lấy số nào khác. */
  var AUDIO_FILE = /^[a-f0-9]{16}_(\d{1,5})\.mp3$/;
  var SCENE_AUDIO_MAX = 240;
  var AUDIO_FILE_SECONDS = 600;
  var SCENE_DUR_MIN = 1.5;
  var SCENE_DUR_MAX = 600;

  /** Số giây đọc từ tên tệp tiếng ('ab…cd_125.mp3' -> 12,5). Khớp slide_audio_secs_of() bên PHP. */
  function audioSecsOf(file) {
    var m = AUDIO_FILE.exec(String(file || ''));
    return m ? (+m[1]) / 10 : 0;
  }

  // Thứ tự các phần trong 1 vòng chiếu — khách đổi được ở trang sửa (user yêu cầu 2026-09-23).
  // Mảng này cũng là THỨ TỰ MẶC ĐỊNH (giữ nguyên như trước khi có tính năng đổi thứ tự).
  var ORDER_IDS = ['opening', 'couple', 'story', 'segment', 'date', 'family', 'thanks'];
  // Các phần CÓ CHỮ chỉnh được cỡ (gói Pro — user đặt hàng 2026-09-29). "Ảnh" không có chữ nên không nằm đây.
  var TEXT_PARTS = ['opening', 'couple', 'story', 'date', 'family', 'thanks'];

  /* Hạng mục SINH NHẬT (user mở rộng 2026-10-02) — phải khớp SLIDE_BD_ORDER_IDS bên lib/album.php.
     "story" dùng lại nguyên cấu trúc mốc của đám cưới, chỉ đổi nhãn thành "Dòng thời gian". */
  var KIND_WEDDING = 'wedding';
  var KIND_BIRTHDAY = 'birthday';
  var BD_ORDER_IDS = ['bdOpening', 'bdHero', 'story', 'segment', 'bdParty', 'bdWish', 'thanks'];
  var BD_TEXT_PARTS = ['bdOpening', 'bdHero', 'story', 'bdParty', 'bdWish', 'thanks'];
  var BD_DEFAULT_TITLE = 'Mừng Sinh Nhật';
  var BD_DEFAULT_THANKS_TEXT = 'Cảm ơn mọi người đã đến chung vui và dành cho mình những lời chúc thật đẹp.';
  var AGE_MAX = 120;
  /* Nhãn dưới số tuổi, khách tự đặt (user đặt hàng 2026-10-03): gõ "nồi bánh chưng" là ra
     "20 nồi bánh chưng". Để TRỐNG là ẩn hẳn nhãn, chỉ còn con số. Phải khớp lib/common.php. */
  var AGE_LABEL_MAX = 24;
  var DEFAULT_AGE_LABEL = 'Tuổi';
  var PLACE_MAX = 120;
  var WISH_MAX = 220;

  /* Hạng mục CÔNG TY (user đặt hàng 2026-10-03) — phải khớp SLIDE_CO_* bên lib/album.php + lib/common.php.
     "Cột mốc trong năm" dùng lại nguyên `story`; hai khối MỚI là con số nổi bật và vinh danh. */
  var KIND_COMPANY = 'company';
  /* Hai hạng mục mới (user đặt hàng 2026-10-05) — phải khớp SLIDE_HS_* / SLIDE_SV_* bên lib/common.php */
  var KIND_HOUSE = 'house';
  var HS_INVITE_MAX = 220;      // lời mời tân gia
  var KIND_SERVICE = 'service';
  var SV_LIST_MAX = 260;        // danh sách dịch vụ, mỗi dòng một dịch vụ
  var SV_OFFER_MAX = 200;
  var SV_PHONE_MAX = 40;
  var SV_WEB_MAX = 80;
  var HS_DEFAULT_TITLE = 'Mừng Tân Gia';
  var SV_DEFAULT_TITLE = 'Dịch Vụ Của Chúng Tôi';
  /* Canh CO CHU chinh duoc co chu (goi Pro) — phai khop SLIDE_HS_PHOTO_TEXT_PARTS /
     SLIDE_SV_PHOTO_TEXT_PARTS ben lib/album.php. */
  var HS_TEXT_PARTS = ['hsOpening', 'hsHero', 'story', 'hsParty', 'hsInvite', 'thanks'];
  var SV_TEXT_PARTS = ['svOpening', 'svList', 'story', 'svOffer', 'svContact', 'thanks'];
  var KINDS = [KIND_WEDDING, KIND_BIRTHDAY, KIND_COMPANY, KIND_HOUSE, KIND_SERVICE];   // phải khớp SLIDE_KINDS bên lib/common.php
  var CO_ORDER_IDS = ['coOpening', 'coMessage', 'coStats', 'story', 'segment', 'coAward', 'coGoal', 'thanks'];
  /* Hai hạng mục mới (2026-10-05) — phải khớp SLIDE_HS_ORDER_IDS / SLIDE_SV_ORDER_IDS bên lib/album.php */
  var HS_ORDER_IDS = ['hsOpening', 'hsHero', 'story', 'segment', 'hsParty', 'hsInvite', 'thanks'];
  var SV_ORDER_IDS = ['svOpening', 'svList', 'story', 'segment', 'svOffer', 'svContact', 'thanks'];
  var CO_TEXT_PARTS = ['coOpening', 'coMessage', 'coStats', 'story', 'coAward', 'coGoal', 'thanks'];
  var CO_DEFAULT_TITLE = 'Tổng Kết Năm';
  var CO_OCCASIONS = ['tong-ket', 'tat-nien', 'khai-xuan', 'ky-niem', 'vinh-danh', 'team'];
  var CO_DEFAULT_OCCASION = 'tong-ket';
  var COMPANY_MAX = 80;
  var EVENT_MAX = 80;
  var SLOGAN_MAX = 160;
  var GOAL_MAX = 220;
  var STATS_MAX = 6;
  var STAT_NUM_MAX = 12;
  var STAT_LABEL_MAX = 28;
  var AWARDS_MAX = 12;
  var AWARD_NAME_MAX = 40;
  var AWARD_TITLE_MAX = 60;
  var AWARD_DEPT_MAX = 40;
  /* Màu thương hiệu (user chốt 2026-10-03): mẫu công ty nhận MỘT màu rồi tự suy ra cả bảng. */
  var BRAND_COLOR_DEFAULT = '#3ba3d8';
  var HEX6 = /^#[0-9a-f]{6}$/;
  var HEX3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/;
  function cleanColor(v) {
    if (typeof v !== 'string') return BRAND_COLOR_DEFAULT;
    var x = v.toLowerCase().trim();
    var m = x.match(HEX3);
    if (m) return '#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3];
    return HEX6.test(x) ? x : BRAND_COLOR_DEFAULT;
  }
  var CLOCK = /^(\d{1,2}):(\d{2})$/;

  function orderIdsOf(kind) {
    if (kind === KIND_BIRTHDAY) return BD_ORDER_IDS;
    if (kind === KIND_COMPANY) return CO_ORDER_IDS;
    if (kind === KIND_HOUSE) return HS_ORDER_IDS;
    if (kind === KIND_SERVICE) return SV_ORDER_IDS;
    return ORDER_IDS;
  }
  /* ⚠️ Đừng viết `bd ? A : B` — thêm hạng mục thứ ba là mọi dòng kiểu đó âm thầm trả về của đám cưới. */
  function defaultTitleOf(kind) {
    if (kind === KIND_BIRTHDAY) return BD_DEFAULT_TITLE;
    if (kind === KIND_COMPANY) return CO_DEFAULT_TITLE;
    if (kind === KIND_HOUSE) return HS_DEFAULT_TITLE;
    if (kind === KIND_SERVICE) return SV_DEFAULT_TITLE;
    return DEFAULT_TITLE;
  }
  function textPartsOf(kind) {
    if (kind === KIND_BIRTHDAY) return BD_TEXT_PARTS;
    if (kind === KIND_COMPANY) return CO_TEXT_PARTS;
    if (kind === KIND_HOUSE) return HS_TEXT_PARTS;
    if (kind === KIND_SERVICE) return SV_TEXT_PARTS;
    return TEXT_PARTS;
  }

  function cleanAge(v) {
    var n = parseInt(v, 10);
    return isFinite(n) && n >= 1 && n <= AGE_MAX ? n : 0;
  }

  function cleanClock(v) {
    var m = CLOCK.exec(String(v == null ? '' : v).trim());
    if (!m) return '';
    var h = +m[1];
    var i = +m[2];
    if (h > 23 || i > 59) return '';
    return (h < 10 ? '0' : '') + h + ':' + (i < 10 ? '0' : '') + i;
  }
  var TEXT_SCALE = { min: 0.8, max: 1.3, step: 0.05 };
  /* CỠ TỪNG DÒNG CHỮ trong một phần (gói Pro, "Nâng cao" — user đặt hàng 2026-11-09). Tên dòng = `el` mà các cảnh
     của photo-kit gắn vào R.text(). data.textEl = { '<phần>.<dòng>': hệ số 0,5…1,6 }, nhân THÊM sau textScale.
     Khớp SLIDE_PHOTO_TEXT_ELS + slide_album_normalize() bên lib/album.php. */
  var TEXT_EL_SCALE = { min: 0.5, max: 1.6, step: 0.05 };
  var EL_BD_OPEN = ['kicker', 'name', 'age', 'ageLabel', 'date'];
  var EL_BD_HERO = ['name', 'sub'];
  var EL_BD_PARTY = ['cap', 'weekday', 'day', 'side', 'time', 'place'];
  var EL_WISH = ['kicker', 'text'];
  var EL_CO_OPEN = ['kicker', 'name', 'sub', 'line'];
  var TEXT_ELS = {
    opening: ['kicker', 'nameA', 'amp', 'nameB', 'date'],
    couple: ['role', 'name', 'amp'],
    story: ['title', 'sub', 'when', 'itemTitle', 'text'],
    date: ['cap', 'weekday', 'day', 'side', 'lunar'],
    family: ['label', 'parent', 'role', 'child'],
    thanks: ['title', 'text', 'sign'],
    bdOpening: EL_BD_OPEN, hsOpening: EL_BD_OPEN,
    bdHero: EL_BD_HERO, hsHero: EL_BD_HERO,
    bdParty: EL_BD_PARTY, hsParty: EL_BD_PARTY,
    bdWish: EL_WISH, hsInvite: EL_WISH, svOffer: EL_WISH, coGoal: EL_WISH,
    coOpening: EL_CO_OPEN, svOpening: EL_CO_OPEN,
    coMessage: ['kicker', 'text', 'who'],
    coStats: ['kicker', 'num', 'label'],
    coAward: ['kicker', 'name', 'title', 'dept'],
    svList: ['kicker', 'item'],
    svContact: ['kicker', 'phone', 'web', 'place']
  };
  function cleanTextEl(raw, kind) {
    var out = {};
    var parts = textPartsOf(kind);
    var src = raw && typeof raw === 'object' ? raw : {};
    Object.keys(src).slice(0, 120).forEach(function (key) {
      var b = key.split('.');
      if (b.length !== 2 || parts.indexOf(b[0]) === -1 || !TEXT_ELS[b[0]] || TEXT_ELS[b[0]].indexOf(b[1]) === -1) return;
      var v = Number(src[key]);
      if (!isFinite(v) || v <= 0) return;
      v = Math.round(Math.min(TEXT_EL_SCALE.max, Math.max(TEXT_EL_SCALE.min, v)) / TEXT_EL_SCALE.step) * TEXT_EL_SCALE.step;
      v = Math.round(v * 100) / 100;
      if (v !== 1) out[key] = v;
    });
    return out;
  }
  /* Cỡ ẢNH (user đặt hàng 2026-11-08): cỡ chung mọi phần ảnh + cỡ riêng từng phần, vẽ ở photo-kit draw().
     Khớp SLIDE_PHOTO_SIZE_* bên lib/album.php. */
  var PHOTO_SIZE = { min: 0.6, max: 1.25, step: 0.05 };
  /* Cỡ TỪNG TẤM ẢNH ("Nâng cao", 2026-11-09) — photo-kit photoK(). Khoá: số ô ảnh, couple / groom / bride / story / hero.
     Khớp SLIDE_PHOTO_EL_* + slide_album_normalize() bên lib/album.php. */
  var PHOTO_EL = { min: 0.5, max: 1.6, step: 0.05 };
  var PHOTO_EL_KEY = /^(\d{1,4}|couple|groom|bride|story|hero)$/;
  function cleanPhotoEl(value) {
    var v = Number(value);
    if (!isFinite(v) || value === null || value === '' || typeof value === 'boolean' || v <= 0) return 1;
    v = Math.round(Math.min(PHOTO_EL.max, Math.max(PHOTO_EL.min, v)) / PHOTO_EL.step) * PHOTO_EL.step;
    return Math.round(v * 100) / 100;
  }
  var DEFAULT_TEMPLATE = 'tinh-khoi';
  var DEFAULT_TITLE = 'Lễ Thành Hôn';
  var DEFAULT_GREET_TITLE = 'Lời chào';
  var DEFAULT_GREET_TEXT = 'Cảm ơn tất cả mọi người đã có mặt trong ngày đặc biệt này. Đây chính là dịp để chúng mình cùng nhìn lại kỷ niệm đẹp đã qua và chính thức bắt đầu một hành trình mới.';
  var DEFAULT_THANKS_TITLE = 'Thank You';
  var DEFAULT_THANKS_TEXT = 'Cảm ơn quý vị đã dành thời gian đến chung vui cùng gia đình chúng tôi trong ngày trọng đại này.';
  var HS_DEFAULT_THANKS_TEXT = 'Cảm ơn quý vị đã tới chung vui cùng gia đình chúng tôi trong ngày mừng nhà mới.';
  var SV_DEFAULT_THANKS_TEXT = 'Cảm ơn quý khách đã quan tâm và tin tưởng lựa chọn dịch vụ của chúng tôi.';
  /* Lời cảm ơn mặc định theo hạng mục. ⚠️ Phải khớp slide_default_thanks_text() bên lib/album.php —
     lệch nhau là khung xem trước một đằng, slide chiếu thật một nẻo.
     ⚠️ SINH NHẬT và CÔNG TY hiện vẫn rơi về câu của ĐÁM CƯỚI (“… trong ngày trọng đại này”):
     BD_DEFAULT_THANKS_TEXT khai ra từ đợt sinh nhật nhưng CHƯA BAO GIỜ được dùng. Hai hạng mục ấy
     user đã chốt rồi nên không tự đổi chữ — đang chờ user quyết. */
  var THANKS_TEXT_BY_KIND = {
    wedding: DEFAULT_THANKS_TEXT,
    birthday: DEFAULT_THANKS_TEXT,
    company: DEFAULT_THANKS_TEXT,
    house: HS_DEFAULT_THANKS_TEXT,
    service: SV_DEFAULT_THANKS_TEXT
  };
  /* Hạng mục nào CÓ ô ngày. ⚠️ “Giới thiệu dịch vụ” không có — mà withPlaceholders() vốn chốt cứng
     chữ mẫu của đám cưới cho mọi hạng mục, nên slide dịch vụ hiện một ngày giả 20·12·2026 ngay giữa
     cảnh mở đầu, khách không có chỗ nào sửa hay bỏ đi được (tìm ra 2026-10-05).
     Thêm hạng mục mới PHẢI khai ở đây — e2e-bang-tra-hang-muc.js soi bảng này. */
  var KIND_HAS_DATE = {
    wedding: true, birthday: true, company: true, house: true, service: false
  };
  var NAME_FIELDS = ['groom', 'bride', 'groomFather', 'groomMother', 'brideFather', 'brideMother'];
  var SAMPLE = { groom: 'Minh Tuấn', bride: 'Thu Hà', date: '2026-12-20' };
  var PHOTO_FILE = /^[a-f0-9]{16}\.webp$/;
  var FONT_FILE = /^[^\/\\"'<>]+\.(woff2?|ttf|otf)$/i;
  var YT_ID = /^[A-Za-z0-9_-]{11}$/;
  // Ký tự điều khiển (dựng bằng mã số để file nguồn không chứa byte điều khiển); bản thứ hai giữ lại xuống dòng U+000A
  var ch = String.fromCharCode;
  var CONTROL = new RegExp('[' + ch(0) + '-' + ch(31) + ch(127) + ']+', 'g');
  var CONTROL_KEEP_NL = new RegExp('[' + ch(0) + '-' + ch(9) + ch(11) + '-' + ch(31) + ch(127) + ']+', 'g');

  function nfc(value) {
    var s = String(value == null ? '' : value);
    return s.normalize ? s.normalize('NFC') : s;
  }

  function cleanText(value, max) {
    if (typeof value !== 'string') return '';
    return nfc(value).replace(CONTROL, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  }

  /* Tên người phải có ít nhất MỘT CHỮ CÁI — khớp slide_clean_name() bên PHP. Xem ghi chú ở đó. */
  var HAS_LETTER = /\p{L}/u;

  function cleanName(value, max) {
    var name = cleanText(value, max);
    return HAS_LETTER.test(name) ? name : '';
  }

  function cleanMultiline(value, max) {
    if (typeof value !== 'string') return '';
    return nfc(value)
      .replace(/\r\n?/g, '\n')
      .replace(CONTROL_KEEP_NL, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
      .slice(0, max);
  }

  function photoFile(value) {
    return typeof value === 'string' && PHOTO_FILE.test(value) ? value : '';
  }

  function isInt(value) {
    return (typeof value === 'number' && Math.floor(value) === value) || (typeof value === 'string' && /^\d+$/.test(value));
  }

  function validDate(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof value === 'string' ? value : '');
    if (!m) return false;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
  }

  /**
   * Khoá ô ảnh hợp lệ cho vùng cắt: "0".."N" (ô ảnh thư viện), ảnh chân dung riêng của từng hạng mục,
   * "story:<i>", "award:<i>".
   * ⚠️ PHẢI ĐỦ MỌI Ô ẢNH CỦA MỌI HẠNG MỤC và phải KHỚP slide_crop_slot_ok() bên lib/album.php.
   *    Thiếu một khoá thì vùng cắt của ô đó bị lọc bỏ lặng lẽ — khách cắt ảnh xong lưu lại là mất.
   *    (Danh sách này từng thiếu `heroPhoto` nên cắt ảnh nhân vật chính của slide sinh nhật không giữ được.)
   */
  var ANH_RIENG_CROP = ['groomPhoto', 'bridePhoto', 'heroPhoto', 'logoPhoto'];
  function cropSlotOk(key, data) {
    if (ANH_RIENG_CROP.indexOf(key) !== -1) return !!data[key];
    var m = /^story:(\d+)$/.exec(key);
    if (m) return !!(data.story[+m[1]] && data.story[+m[1]].photo);
    var a = /^award:(\d+)$/.exec(key);
    if (a) return !!(data.awards && data.awards[+a[1]] && data.awards[+a[1]].photo);
    return /^\d{1,4}$/.test(key) && !!data.photos[+key];
  }

  /** Vùng cắt hợp lệ: 4 số 0..1, rộng / cao tối thiểu 5%, không tràn ra ngoài ảnh; bỏ vùng "cắt cả ảnh". */
  function cleanCrop(v) {
    if (!Array.isArray(v) || v.length !== 4) return null;
    var n = v.map(function (x) { return typeof x === 'number' && isFinite(x) ? Math.round(x * 1e4) / 1e4 : -1; });
    if (n.some(function (x) { return x < 0; })) return null;
    if (n[2] < 0.05 || n[3] < 0.05 || n[0] + n[2] > 1.0001 || n[1] + n[3] > 1.0001) return null;
    if (n[2] > 0.999 && n[3] > 0.999) return null;   // nguyên ảnh = không cần lưu
    var r4 = function (v) { return Math.round(v * 1e4) / 1e4; };
    return [n[0], n[1], r4(Math.min(n[2], 1 - n[0])), r4(Math.min(n[3], 1 - n[1]))];
  }

  function cleanCrops(raw, data) {
    var out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(raw).slice(0, LIMITS.slotMax + 16).forEach(function (key) {
      var crop = cleanCrop(raw[key]);
      if (crop && cropSlotOk(key, data)) out[key] = crop;
    });
    return out;
  }

  /** Khoá ảnh kèm vùng cắt để bộ vẽ lấy đúng phần đã cắt: "<file>|x,y,w,h" (không cắt thì giữ nguyên tên file) */
  function cropKey(file, crop) {
    return file && crop ? file + '|' + crop.join(',') : file || '';
  }

  /** Tách tên file thật ra khỏi khoá có vùng cắt */
  function baseFile(key) {
    var i = typeof key === 'string' ? key.indexOf('|') : -1;
    return i < 0 ? (key || '') : key.slice(0, i);
  }

  /** Vùng cắt trong khoá (null nếu không có) */
  function cropOf(key) {
    var i = typeof key === 'string' ? key.indexOf('|') : -1;
    if (i < 0) return null;
    var n = key.slice(i + 1).split(',').map(Number);
    return n.length === 4 && n.every(function (x) { return isFinite(x); }) ? n : null;
  }

  function normalize(raw, templateIds, templateKinds) {
    raw = raw && typeof raw === 'object' ? raw : {};
    var out = {};
    var t = raw.template;
    out.template = typeof t === 'string' && t && (!templateIds || templateIds.indexOf(t) !== -1) ? t : DEFAULT_TEMPLATE;
    /* Hạng mục suy ra từ MẪU, không lưu riêng: bảng chọn mẫu đã lọc theo hạng mục nên không bao giờ lệch.
       templateKinds do trang truyền xuống ({ '<mã mẫu>': 'birthday' }); thiếu thì coi như đám cưới. */
    /* ⚠️ Đừng viết `=== KIND_BIRTHDAY ? A : B` ở đây — cách ấy nhốt hạng mục vào đúng HAI giá trị, hạng
       mục thứ ba rơi hết về đám cưới rồi dựng ra cảnh cưới mà **không nổ lỗi gì** (đã vấp 2026-10-03:
       slide công ty hiện ra dấu "&" giữa hai cái tên trống). Nhận MỌI hạng mục hợp lệ. */
    var kRaw = templateKinds && templateKinds[out.template];
    out.kind = KINDS.indexOf(kRaw) === -1 ? KIND_WEDDING : kRaw;
    var bd = out.kind === KIND_BIRTHDAY;
    out.title = typeof raw.title === 'string'
      ? cleanText(raw.title, LIMITS.titleMax)
      : defaultTitleOf(out.kind);
    if (bd) {
      out.name = cleanName(raw.name, LIMITS.nameMax);
      out.age = cleanAge(raw.age);
      out.ageLabel = typeof raw.ageLabel === 'string' ? cleanText(raw.ageLabel, AGE_LABEL_MAX) : DEFAULT_AGE_LABEL;
      out.time = cleanClock(raw.time);
      out.place = cleanText(raw.place, PLACE_MAX);
      out.wish = cleanText(raw.wish, WISH_MAX);
      out.heroPhoto = photoFile(raw.heroPhoto);
    } else if (out.kind === KIND_COMPANY) {
      out.ageLabel = '';
      out.company = cleanText(raw.company, COMPANY_MAX);
      out.event = cleanText(raw.event, EVENT_MAX);
      out.occasion = CO_OCCASIONS.indexOf(raw.occasion) === -1 ? CO_DEFAULT_OCCASION : raw.occasion;
      out.slogan = cleanMultiline(raw.slogan, SLOGAN_MAX);
      out.goal = cleanMultiline(raw.goal, GOAL_MAX);
      out.time = cleanClock(raw.time);
      out.place = cleanText(raw.place, PLACE_MAX);
      out.logoPhoto = photoFile(raw.logoPhoto);
      out.brandColor = cleanColor(raw.brandColor);
      /* Con số để dạng CHỮ chứ không phải số — khách gõ "128 tỷ", "1.240", "99,8%".
         Ô không có con số thì bỏ hẳn, khỏi chạy đếm một ô trống. */
      out.stats = (Array.isArray(raw.stats) ? raw.stats : []).slice(0, STATS_MAX)
        .map(function (it) {
          return it && typeof it === 'object'
            ? { num: cleanText(it.num, STAT_NUM_MAX), label: cleanText(it.label, STAT_LABEL_MAX) }
            : null;
        })
        .filter(function (it) { return it && it.num !== ''; });
      // Vinh danh — không có TÊN thì bỏ hẳn dòng
      out.awards = (Array.isArray(raw.awards) ? raw.awards : []).slice(0, AWARDS_MAX)
        .map(function (it) {
          return it && typeof it === 'object' ? {
            name: cleanText(it.name, AWARD_NAME_MAX),
            title: cleanText(it.title, AWARD_TITLE_MAX),
            dept: cleanText(it.dept, AWARD_DEPT_MAX),
            photo: photoFile(it.photo)
          } : null;
        })
        .filter(function (it) { return it && it.name !== ''; });
    } else if (out.kind === KIND_HOUSE) {
      /* TÂN GIA — khớp slide_album_normalize() bên lib/album.php. `place` là địa chỉ nhà mới,
         `wish` là lời mời, `heroPhoto` là ảnh ngôi nhà. */
      out.ageLabel = '';
      out.host = cleanName(raw.host, LIMITS.nameMax);
      out.time = cleanClock(raw.time);
      out.place = cleanText(raw.place, PLACE_MAX);
      out.wish = cleanMultiline(raw.wish, HS_INVITE_MAX);
      out.heroPhoto = photoFile(raw.heroPhoto);
    } else if (out.kind === KIND_SERVICE) {
      /* GIỚI THIỆU DỊCH VỤ — không có ngày tổ chức. `services` mỗi dòng một dịch vụ. */
      out.ageLabel = '';
      out.brand = cleanName(raw.brand, LIMITS.nameMax);
      out.slogan = cleanMultiline(raw.slogan, SLOGAN_MAX);
      out.services = cleanMultiline(raw.services, SV_LIST_MAX);
      out.offer = cleanMultiline(raw.offer, SV_OFFER_MAX);
      out.phone = cleanText(raw.phone, SV_PHONE_MAX);
      out.web = cleanText(raw.web, SV_WEB_MAX);
      out.place = cleanText(raw.place, PLACE_MAX);
      out.logoPhoto = photoFile(raw.logoPhoto);
      out.brandColor = cleanColor(raw.brandColor);
    } else {
      out.ageLabel = '';
      NAME_FIELDS.forEach(function (key) { out[key] = cleanName(raw[key], LIMITS.nameMax); });
      out.groomPhoto = photoFile(raw.groomPhoto);
      out.bridePhoto = photoFile(raw.bridePhoto);
    }
    /* Hai thứ CHỈ ĐÁM CƯỚI mới có — so sánh THẲNG với hạng mục.
       ⚠️ Trước đây viết `!bd &&` (sửa 2026-10-05): slide CÔNG TY vì thế đang bật ÂM LỊCH, và thêm
       tân gia / dịch vụ thì cả hai cũng bật theo. Bên lib/album.php vốn đã so thẳng, hai bên lệch nhau. */
    var wed = out.kind === KIND_WEDDING;
    out.brideFirst = wed && raw.brideFirst === true;
    out.date = validDate(raw.date) ? raw.date : '';
    out.lunar = wed && raw.lunar !== false;

    out.storyOn = raw.storyOn === true;
    out.story = [];
    (Array.isArray(raw.story) ? raw.story : []).slice(0, LIMITS.storyMax).forEach(function (item) {
      if (!item || typeof item !== 'object') return;
      out.story.push({
        when: cleanText(item.when, LIMITS.whenMax),
        title: cleanText(item.title, LIMITS.storyTitleMax),
        text: cleanMultiline(item.text, LIMITS.storyTextMax),
        photo: photoFile(item.photo)
      });
    });

    // Thứ tự các phần: giữ đúng thứ tự khách xếp, bỏ tên lạ / trùng, phần nào thiếu thì thêm vào cuối theo mặc định
    // (dữ liệu cũ không có `order` -> ra đúng thứ tự cũ). Khớp slide_album_normalize() bên PHP.
    out.order = [];
    var orderIds = orderIdsOf(out.kind);
    (Array.isArray(raw.order) ? raw.order : []).slice(0, orderIds.length * 2).forEach(function (id) {
      if (orderIds.indexOf(id) !== -1 && out.order.indexOf(id) === -1) out.order.push(id);
    });
    orderIds.forEach(function (id) { if (out.order.indexOf(id) === -1) out.order.push(id); });

    /* PHẦN BỊ ẨN (user đặt hàng 2026-10-13). Giữ thành MẢNG TÊN PHẦN riêng, không nhét cờ vào
       `order`: ẩn rồi hiện lại thì phần ấy vẫn nằm đúng chỗ cũ trong thứ tự.
       ⚠️ KHÔNG BAO GIỜ được ẩn hết: slide trống trơn thì khung xem trước đen ngòm và video tải về
          rỗng, mà chẳng có lỗi nào báo. Trang sửa khoá nút khi chỉ còn một phần, ở đây chặn lần nữa
          (dữ liệu có thể tới từ nơi khác). Khớp slide_album_normalize() bên PHP. */
    out.hidden = [];
    (Array.isArray(raw.hidden) ? raw.hidden : []).slice(0, orderIds.length * 2).forEach(function (id) {
      if (orderIds.indexOf(id) !== -1 && out.hidden.indexOf(id) === -1) out.hidden.push(id);
    });
    if (out.hidden.length >= out.order.length) out.hidden = out.hidden.slice(0, out.order.length - 1);

    /* ÂM THANH TỪNG PHÂN CẢNH + THỜI LƯỢNG CẢNH tự đặt (gói Pro, user đặt hàng 2026-10-13).
       Khớp slide_album_normalize() bên PHP — kể cả các trần. Khoá là `focus` của cảnh trong dòng
       thời gian ('opening', 'segment:3', 'story:1'…). */
    var kg = Number(raw.openGap);
    out.openGap = isFinite(kg)
      ? Math.round(Math.min(OPEN_GAP.max, Math.max(OPEN_GAP.min, kg)) / OPEN_GAP.step) * OPEN_GAP.step
      : OPEN_GAP.def;
    out.openGap = Math.round(out.openGap * 100) / 100;

    out.sceneAudio = {};
    var rawAudio = raw.sceneAudio && typeof raw.sceneAudio === 'object' ? raw.sceneAudio : {};
    Object.keys(rawAudio).slice(0, SCENE_AUDIO_MAX).forEach(function (k) {
      var one = rawAudio[k];
      if (!SCENE_KEY.test(k) || !one || typeof one !== 'object' || !AUDIO_FILE.test(String(one.file || ''))) return;
      out.sceneAudio[k] = { file: String(one.file), secs: audioSecsOf(String(one.file)) };
    });
    out.sceneDur = {};
    var rawDur = raw.sceneDur && typeof raw.sceneDur === 'object' ? raw.sceneDur : {};
    Object.keys(rawDur).slice(0, SCENE_AUDIO_MAX).forEach(function (k) {
      var v = Number(rawDur[k]);
      if (!SCENE_KEY.test(k) || !isFinite(v)) return;
      out.sceneDur[k] = Math.round(Math.min(SCENE_DUR_MAX, Math.max(SCENE_DUR_MIN, v)) * 10) / 10;
    });

    out.segments = isInt(raw.segments)
      ? Math.max(LIMITS.segmentsMin, Math.min(LIMITS.segmentsMax, parseInt(raw.segments, 10)))
      : LIMITS.segmentsDefault;
    // Ô ảnh vượt quá độ dài hiện tại vẫn giữ — giảm rồi tăng độ dài không mất ảnh đã chọn
    out.photos = (Array.isArray(raw.photos) ? raw.photos : []).slice(0, LIMITS.slotMax).map(photoFile);
    while (out.photos.length && !out.photos[out.photos.length - 1]) out.photos.pop();

    // Vùng cắt của từng Ô ẢNH (không phải của từng file): { "<ô>": [x, y, rộng, cao] } theo tỉ lệ 0..1 của ảnh gốc.
    // Cùng một ảnh đặt ở 2 ô khác nhau thì cắt riêng từng ô — khớp slide_album_normalize() bên PHP.
    out.crops = cleanCrops(raw.crops, out);

    /* Lời chào: CHỈ đám cưới (sinh nhật đã có "Lời chúc" riêng). Khớp slide_album_normalize() bên PHP. */
    // Lời chào đầu slide: chỉ ĐÁM CƯỚI mới có — so sánh THẲNG với hạng mục
    var wed = out.kind === KIND_WEDDING;
    out.greetTitle = wed ? (typeof raw.greetTitle === 'string' ? cleanText(raw.greetTitle, LIMITS.greetTitleMax) : DEFAULT_GREET_TITLE) : '';
    out.greetText = wed ? (typeof raw.greetText === 'string' ? cleanMultiline(raw.greetText, LIMITS.greetTextMax) : DEFAULT_GREET_TEXT) : '';

    out.thanksTitle = typeof raw.thanksTitle === 'string' ? cleanText(raw.thanksTitle, LIMITS.thanksTitleMax) : DEFAULT_THANKS_TITLE;
    out.thanksText = typeof raw.thanksText === 'string'
      ? cleanMultiline(raw.thanksText, LIMITS.thanksTextMax)
      : (THANKS_TEXT_BY_KIND[out.kind] || DEFAULT_THANKS_TEXT);
    /* Cỡ chữ riêng của từng phần: chỉ giữ phần nào KHÁC mặc định, nên slide cũ (không có trường này) và
       slide chưa chỉnh gì đều ra {} — không phình dữ liệu, không đổi hành vi. Khớp slide_album_normalize(). */
    /* Cỡ ảnh: số bằng 1 thì KHÔNG giữ (slide cũ / chưa chỉnh ra photoSize 1, segSize {}). Khớp slide_album_normalize(). */
    out.photoSize = cleanPhotoSize(raw.photoSize);
    out.segSize = {};
    var rawSeg = raw.segSize && typeof raw.segSize === 'object' ? raw.segSize : {};
    Object.keys(rawSeg).slice(0, LIMITS.segmentsMax).forEach(function (k) {
      if (!/^\d{1,3}$/.test(k) || +k >= LIMITS.segmentsMax) return;
      var v = cleanPhotoSize(rawSeg[k]);
      if (v !== 1) out.segSize[String(+k)] = v;
    });

    out.photoEl = {};
    var rawEl = raw.photoEl && typeof raw.photoEl === 'object' ? raw.photoEl : {};
    Object.keys(rawEl).slice(0, 400).forEach(function (k) {
      if (!PHOTO_EL_KEY.test(k)) return;
      var v = cleanPhotoEl(rawEl[k]);
      if (v !== 1) out.photoEl[/^\d+$/.test(k) ? String(+k) : k] = v;
    });

    out.textEl = cleanTextEl(raw.textEl, out.kind);   // cỡ từng dòng chữ (gói Pro, Nâng cao)
    out.textScale = {};
    var rawScale = raw.textScale && typeof raw.textScale === 'object' ? raw.textScale : {};
    textPartsOf(out.kind).forEach(function (id) {
      var v = Number(rawScale[id]);
      if (!isFinite(v)) return;
      v = Math.round(Math.min(TEXT_SCALE.max, Math.max(TEXT_SCALE.min, v)) / TEXT_SCALE.step) * TEXT_SCALE.step;
      v = Math.round(v * 100) / 100;
      if (v !== 1) out.textScale[id] = v;
    });

    /* Bố cục tên cô dâu chú rể (xếp dọc / nằm ngang) và bộ chỉnh hiệu ứng — gói trả phí trở lên.
       Khớp slide_album_normalize() + slide_clean_fx() bên PHP: giá trị bằng mặc định thì KHÔNG giữ. */
    out.nameRow = !!raw.nameRow;
    out.ampGiua = !!raw.ampGiua;   // tên nằm ngang: dấu & đứng đúng giữa màn (2026-11-13). Khớp slide_album_normalize()
    out.noTrans = !!raw.noTrans;   // chỉ một cảnh thì tắt chuyển cảnh (photo-kit draw). Khớp slide_album_normalize()
    /* Logo lồng chữ cái đầu (user đặt hàng 2026-10-02) — CHỈ đám cưới. Dùng chung luật làm sạch
       với màn hình thông tin (assets/js/monogram.js) và với slide_mono_read() bên PHP. */
    var MG = root.SlideMonogram;
    out.mono = out.kind !== KIND_BIRTHDAY && MG ? MG.cleanPos(raw.mono) : '';
    out.monoFont = out.mono ? MG.cleanFont(raw.monoFont) : '';
    out.monoFont2 = out.mono ? MG.cleanFont(raw.monoFont2) : '';
    out.monoAmp = !!(out.mono && raw.monoAmp);
    out.monoAmpSize = out.mono ? MG.cleanAmpSize(raw.monoAmpSize) : MG.AMP_DEF;
    out.monoAmpFont = out.mono ? MG.cleanFont(raw.monoAmpFont) : '';
    out.monoTop = out.mono ? MG.cleanTop(raw.monoTop) : '1';
    out.monoCustom = !!(out.mono && raw.monoCustom);
    out.monoA = out.monoCustom ? MG.cleanChar(raw.monoA) : '';
    out.monoB = out.monoCustom ? MG.cleanChar(raw.monoB) : '';
    out.monoSize = out.mono ? MG.cleanSize(raw.monoSize) : 100;
    out.monoGapX = out.mono ? MG.cleanGapX(raw.monoGapX) : MG.GAPX_DEF;
    out.monoGapY = out.mono ? MG.cleanGapY(raw.monoGapY) : MG.GAPY_DEF;
    out.monoImage = !!(out.mono && raw.monoImage);
    out.fx = {};
    var rawFx = raw.fx && typeof raw.fx === 'object' ? raw.fx : {};
    Object.keys(FX).forEach(function (id) {
      var r = FX[id];
      var v = Number(rawFx[id]);
      if (!isFinite(v)) return;
      v = Math.round(Math.min(r.max, Math.max(r.min, v)) / r.step) * r.step;
      v = Math.round(v * 100) / 100;
      if (v !== r.def) out.fx[id] = v;
    });

    out.fontName = FONT_FILE.test(raw.fontName || '') ? raw.fontName : '';
    out.fontBody = FONT_FILE.test(raw.fontBody || '') ? raw.fontBody : '';
    /* Tuỳ chỉnh chữ (user 2026-10-27 — giống màn thông tin). Khớp slide_text_custom_album() bên PHP. CHỈ đám cưới.
       Màu / kiểu ngày / kiểu cha mẹ là gói trả phí: slide_album_view_data() gỡ khi chủ slide hết gói. */
    out.textColor = {};
    out.gap = {};
    var rawMau = wed && raw.textColor && typeof raw.textColor === 'object' ? raw.textColor : {};
    TC_PARTS.forEach(function (id) {
      var c = String(rawMau[id] == null ? '' : rawMau[id]).toLowerCase().replace(/^#/, '');
      if (/^[0-9a-f]{6}$/.test(c)) out.textColor[id] = '#' + c;
    });
    out.dateStyle = wed && DATE_STYLES.indexOf(raw.dateStyle) !== -1 ? raw.dateStyle : '';
    out.familyStyle = wed && FAMILY_STYLES.indexOf(raw.familyStyle) !== -1 ? raw.familyStyle : '';
    var rawGap = wed && raw.gap && typeof raw.gap === 'object' ? raw.gap : {};
    GAP_PARTS.forEach(function (id) {
      var v = Number(rawGap[id]);
      if (rawGap[id] === '' || rawGap[id] == null || !isFinite(v)) return;
      v = Math.min(GAP_MAX, Math.max(GAP_MIN, Math.round(v * 2) / 2));
      if (v) out.gap[id] = v;
    });
    out.fontTitle = wed && FONT_FILE.test(raw.fontTitle || '') ? raw.fontTitle : '';
    out.fontDate = wed && FONT_FILE.test(raw.fontDate || '') ? raw.fontDate : '';
    out.fontParents = wed && FONT_FILE.test(raw.fontParents || '') ? raw.fontParents : '';
    /* NHẠC NỀN: nay là một DANH SÁCH bài YouTube (user đặt hàng 2026-10-07), phát nối đuôi nhau.
       ⚠️ Vẫn ghi `music` / `musicStart` / `musicEnd` = BÀI ĐẦU: slide khách đã lưu từ trước chỉ có
          ba khoá ấy, và mấy chỗ chưa đổi (link màn hình thông tin, yt-music.js bản cũ) vẫn đọc chúng.
          Bỏ đi là slide cũ mất nhạc mà không lỗi nào nổ. */
    out.musicList = musicListOf(raw).slice(0, LIMITS.songMax);
    var dau = out.musicList[0] || null;
    out.music = dau ? dau.id : '';
    out.musicStart = dau ? dau.start : 0;
    out.musicEnd = dau ? dau.end : 0;
    return out;
  }

  /** Một mốc thời gian trong bài (giây nguyên, 0..99999); rác thì về 0. */
  function musicSec(v) {
    return typeof v === 'number' && Math.floor(v) === v && v > 0 && v < 100000 ? v : 0;
  }

  /**
   * Danh sách bài nhạc nền. Nhận hai kiểu dữ liệu:
   *   - mới: raw.musicList = [{ id, start, end }, …]
   *   - cũ:  raw.music + raw.musicStart + raw.musicEnd (một bài)
   * Bỏ bài trùng id và bài sai định dạng. Mốc "đến" phải sau mốc "từ" ít nhất 2 giây.
   */
  function musicListOf(raw) {
    var tho = Array.isArray(raw.musicList) && raw.musicList.length
      ? raw.musicList
      : (raw.music ? [{ id: raw.music, start: raw.musicStart, end: raw.musicEnd }] : []);
    var ra = [];
    var da = {};
    tho.forEach(function (m) {
      if (!m || typeof m !== 'object') return;
      var id = YT_ID.test(m.id || '') ? m.id : '';
      if (!id || da[id]) return;
      da[id] = 1;
      var start = musicSec(m.start);
      var end = musicSec(m.end);
      ra.push({ id: id, start: start, end: end > start + 1 ? end : 0 });
    });
    return ra;
  }

  /** Trang sửa: trường bắt buộc còn trống thì hiện chữ mẫu mờ cho dễ hình dung (data.placeholder[key] = true). */
  function withPlaceholders(data) {
    var out = {};
    for (var key in data) out[key] = data[key];
    out.placeholder = {};
    // Hạng mục không có ô ngày thì ĐỪNG đắp ngày mẫu vào — xem ghi chú ở KIND_HAS_DATE
    var fields = KIND_HAS_DATE[data.kind] === false ? ['groom', 'bride'] : ['groom', 'bride', 'date'];
    fields.forEach(function (k) {
      if (!out[k]) {
        out[k] = SAMPLE[k];
        out.placeholder[k] = true;
      }
    });
    return out;
  }

  /** Cỡ ảnh đã kẹp PHOTO_SIZE, làm tròn theo bước; số lạ / thiếu = 1 (mặc định) */
  function cleanPhotoSize(value) {
    var v = Number(value);
    if (!isFinite(v) || value === null || value === '' || typeof value === 'boolean') return 1;
    v = Math.round(Math.min(PHOTO_SIZE.max, Math.max(PHOTO_SIZE.min, v)) / PHOTO_SIZE.step) * PHOTO_SIZE.step;
    return Math.round(v * 100) / 100;
  }

  /** Các phần ảnh theo độ dài: bố cục lặp theo manifest.pattern, ô ảnh đánh số liên tiếp từ 0. */
  function plan(data, manifest) {
    var segments = [];
    var slot = 0;
    for (var i = 0; i < data.segments; i++) {
      var layout = manifest.pattern[i % manifest.pattern.length];
      var def = manifest.layouts[layout];
      var slots = [];
      for (var k = 0; k < def.count; k++) slots.push(slot++);
      segments.push({ index: i, layout: layout, label: def.label, seconds: def.seconds, slots: slots });
    }
    return { segments: segments, slotCount: slot };
  }

  /**
   * Số lần mỗi ảnh xuất hiện trong slide (chỉ các vị trí đang hiện: ô ảnh trong độ dài hiện tại, ảnh chú rể / cô dâu,
   * ảnh mốc câu chuyện khi bật). hasPhoto(file) = ảnh còn trong thư viện (ảnh đã xoá không tính). -> { file: số lần }
   */
  function usageCounts(data, manifest, hasPhoto) {
    var counts = {};
    function add(file) {
      if (file && (!hasPhoto || hasPhoto(file))) counts[file] = (counts[file] || 0) + 1;
    }
    var n = plan(data, manifest).slotCount;
    for (var i = 0; i < n; i++) add(data.photos[i]);
    add(data.groomPhoto);
    add(data.bridePhoto);
    if (data.storyOn) data.story.forEach(function (item) { add(item.photo); });
    return counts;
  }

  /**
   * "Thêm toàn bộ ảnh thư viện": điền ảnh vào các ô ảnh còn trống (chưa có ảnh hoặc ảnh đã bị xoá) theo thứ tự ô.
   * Mỗi ô chọn ngẫu nhiên trong nhóm ảnh đang được dùng ít lần nhất → mọi ảnh chưa có trong slide được dùng hết
   * (không trùng) rồi mới lặp lại, và số lần lặp chia đều. Tránh ảnh đã có trong cùng phần ảnh / ở ô ngay trước nếu còn
   * ảnh khác. files = tên file trong thư viện; random() mặc định Math.random. -> { chỉ số ô: file }
   */
  function autoFill(data, manifest, files, hasPhoto, random) {
    random = random || Math.random;
    var out = {};
    if (!files.length) return out;
    var p = plan(data, manifest);
    var counts = usageCounts(data, manifest, hasPhoto);
    var segmentOf = {};
    p.segments.forEach(function (seg) {
      seg.slots.forEach(function (i) { segmentOf[i] = seg.slots; });
    });
    var current = data.photos.slice();
    for (var i = 0; i < p.slotCount; i++) {
      var file = current[i];
      if (file && (!hasPhoto || hasPhoto(file))) continue;
      var near = {};
      segmentOf[i].forEach(function (k) { if (current[k]) near[current[k]] = true; });
      if (i > 0 && current[i - 1]) near[current[i - 1]] = true;
      var pool = files.filter(function (f) { return !near[f]; });
      if (!pool.length) pool = files;
      var least = Infinity;
      pool.forEach(function (f) { least = Math.min(least, counts[f] || 0); });
      var best = pool.filter(function (f) { return (counts[f] || 0) === least; });
      var pick = best[Math.min(best.length - 1, Math.floor(random() * best.length))];
      current[i] = pick;
      out[i] = pick;
      counts[pick] = (counts[pick] || 0) + 1;
    }
    return out;
  }

  // Trang chiếu: phần ảnh thiếu ảnh thì đổi sang bố cục vừa đúng số ảnh còn lại — tìm trong chính mẫu đó
  // (manifest.fallback[n] → bố cục đầu tiên có đúng n ảnh theo thứ tự pattern → mọi bố cục của mẫu → bảng mặc định)
  var LAYOUT_FOR_COUNT = { 1: 'single', 2: 'pair', 3: 'trio', 4: 'collage4', 5: 'collage5', 6: 'film' };

  function layoutForCount(manifest, n) {
    if (manifest.fallback && manifest.layouts[manifest.fallback[n]]) return manifest.fallback[n];
    var names = manifest.pattern.concat(Object.keys(manifest.layouts));
    for (var i = 0; i < names.length; i++) {
      if (manifest.layouts[names[i]] && manifest.layouts[names[i]].count === n) return names[i];
    }
    return manifest.layouts[LAYOUT_FOR_COUNT[n]] ? LAYOUT_FOR_COUNT[n] : '';
  }

  function hasFamily(data) {
    return !!(data.groomFather || data.groomMother || data.brideFather || data.brideMother);
  }

  function coupleNames(data) {
    var names = data.brideFirst ? [data.bride, data.groom] : [data.groom, data.bride];
    return names.filter(Boolean).join(' & ');
  }

  /**
   * Dòng thời gian 1 vòng. opts.preview: giữ cả ô ảnh trống (khung đánh số) và mốc câu chuyện chưa có chữ.
   * Cảnh: { id, focus, start, dur, ... } — id: opening | couple | storyTitle | story | segment | date | family | thanks.
   * focus khớp data-focus của các khối trên trang sửa để khung xem trước nhảy tới đúng cảnh đang sửa.
   */
  /**
   * Bộ chỉnh hiệu ứng — PHẢI khớp hằng SLIDE_FX trong lib/common.php (min, max, bước, mặc định).
   * Lệch một con số là trang sửa và máy chủ hiểu khác nhau, lưu xong lại nhảy về giá trị khác.
   */
  var FX = {
    speed: { min: 0.5, max: 2, step: 0.05, def: 1 },
    density: { min: 0.3, max: 1.8, step: 0.05, def: 1 },
    scene: { min: 0.6, max: 1.6, step: 0.05, def: 1 },
    strength: { min: 0.2, max: 1, step: 0.05, def: 1 },
    burst: { min: 0, max: 1.6, step: 0.05, def: 1 },
    hue: { min: -180, max: 180, step: 5, def: 0 }
  };

  /** Giá trị một thông số hiệu ứng (đã bỏ phần bằng mặc định nên phải lấy kèm mặc định) */
  function fxOf(data, id) {
    var v = data && data.fx ? Number(data.fx[id]) : NaN;
    return isFinite(v) ? v : FX[id].def;
  }

  function timeline(data, manifest, photos, opts) {
    var preview = !!(opts && opts.preview);
    var S = manifest.scenes;
    var scenes = [];
    var t = 0;
    function meta(file, slotKey) {
      var m = file && photos[file] ? photos[file] : null;
      var crop = m && slotKey ? data.crops[slotKey] : null;
      // đã cắt: bố cục phải dùng tỉ lệ của phần cắt, không phải của ảnh gốc
      return crop ? { url: m.url, w: Math.max(1, m.w * crop[2]), h: Math.max(1, m.h * crop[3]) } : m;
    }
    // Thời lượng mỗi cảnh co giãn theo bộ chỉnh (fx.scene) — đổi luôn độ dài video tải về
    var sceneK = fxOf(data, 'scene');
    function add(scene) {
      /* ⚠️ Cảnh nào khách TỰ ĐẶT thời lượng (gõ số, hoặc để chạy theo tiếng đã thu) thì KHÔNG nhân
         thêm `fx.scene` nữa: nhân vào là tiếng dài hơn hình, câu nói bị cắt ngang — mà khách thì
         vừa tự tay đặt đúng con số ấy. */
      var rieng = sceneSeconds(data, scene.focus, scene.dur);
      scene.dur = Math.max(1.2, rieng.tuDat ? rieng.dur : rieng.dur * sceneK);
      scene.start = t;
      t += scene.dur;
      scenes.push(scene);
    }

    // Ảnh bìa (cảnh cảm ơn dùng) phải tìm TRƯỚC khi xếp cảnh: khách có thể đưa phần "Cảm ơn" lên trước phần ảnh
    var cover = '';
    var segPlan = plan(data, manifest).segments;
    segPlan.forEach(function (seg) {
      seg.slots.forEach(function (i) {
        var file = data.photos[i] || '';
        if (!cover && file && meta(file, String(i))) cover = cropKey(file, data.crops[String(i)]);
      });
    });

    var blocks = {};

    blocks.opening = function () {
      add({ id: 'opening', focus: 'opening', dur: S.opening });
    };

    blocks.couple = function () {
      if (preview || data.groom || data.bride || meta(data.groomPhoto) || meta(data.bridePhoto)) {
        add({ id: 'couple', focus: 'couple', dur: S.couple, groom: meta(data.groomPhoto, 'groomPhoto'), bride: meta(data.bridePhoto, 'bridePhoto') });
      }
    };

    blocks.story = function () {
      if (!data.storyOn) return;
      var items = [];
      data.story.forEach(function (item, i) {
        var photo = meta(item.photo, 'story:' + i);
        if (preview || item.title || item.text || item.when || photo) items.push({ item: item, index: i, photo: photo });
      });
      if (!items.length) return;
      add({ id: 'storyTitle', focus: 'story', dur: S.storyTitle });
      items.forEach(function (entry) {
        var item = entry.item;
        // trang chiếu: ảnh đã bị xoá khỏi thư viện thì cảnh chỉ còn chữ
        if (!preview && item.photo && !entry.photo) item = { when: item.when, title: item.title, text: item.text, photo: '' };
        add({ id: 'story', focus: 'story:' + entry.index, dur: S.story, item: item, index: entry.index, photo: entry.photo });
      });
    };

    blocks.segment = function () {
      segPlan.forEach(function (seg) {
        var slots = seg.slots.map(function (i) {
          var file = data.photos[i] || '';
          // file mang theo vùng cắt của ô (photo-kit đọc khoá này); src = tên file thật để tải ảnh
          return { index: i, file: cropKey(file, data.crops[String(i)]), src: file, photo: meta(file, String(i)) };
        });
        var layout = seg.layout;
        if (!preview) {
          slots = slots.filter(function (s) { return s.photo; });
          if (!slots.length) return;
          if (slots.length < seg.slots.length) layout = layoutForCount(manifest, slots.length) || layout;
        }
        add({ id: 'segment', focus: 'segment:' + seg.index, segment: seg.index, layout: layout, slots: slots, dur: manifest.layouts[layout].seconds });
      });
    };

    blocks.date = function () {
      if (data.date) add({ id: 'date', focus: 'date', dur: S.date });
    };

    /* ── Hạng mục SINH NHẬT (user mở rộng 2026-10-02) ──────────────────────
       Mượn luôn thời lượng của các phần tương ứng bên đám cưới để không phải khai thêm manifest:
       bdOpening ~ opening, bdHero ~ couple, bdParty ~ date, bdWish ~ family. */
    blocks.bdOpening = function () {
      add({ id: 'bdOpening', focus: 'bdOpening', dur: S.opening });
    };

    blocks.bdHero = function () {
      if (preview || data.name || meta(data.heroPhoto)) {
        add({ id: 'bdHero', focus: 'bdHero', dur: S.couple, hero: meta(data.heroPhoto, 'heroPhoto') });
      }
    };

    blocks.bdParty = function () {
      if (data.date || data.time || data.place) add({ id: 'bdParty', focus: 'bdParty', dur: S.date });
    };

    blocks.bdWish = function () {
      if (preview || data.wish) add({ id: 'bdWish', focus: 'bdWish', dur: S.family });
    };

    /* ── Hạng mục TÂN GIA (user đặt hàng 2026-10-05) ─────────────────────
       Mượn thời lượng của các phần tương ứng bên đám cưới, khỏi khai thêm manifest. */
    blocks.hsOpening = function () {
      add({ id: 'hsOpening', focus: 'hsOpening', dur: S.opening });
    };
    blocks.hsHero = function () {
      // Ảnh NGÔI NHÀ MỚI. Chưa có ảnh riêng thì cảnh vẫn chạy (mẫu tự mượn ô đầu thư viện).
      if (preview || data.host || meta(data.heroPhoto)) {
        add({ id: 'hsHero', focus: 'hsHero', dur: S.couple, hero: meta(data.heroPhoto, 'heroPhoto') });
      }
    };
    blocks.hsParty = function () {
      if (data.date || data.time || data.place) add({ id: 'hsParty', focus: 'hsParty', dur: S.date });
    };
    blocks.hsInvite = function () {
      if (preview || data.wish) add({ id: 'hsInvite', focus: 'hsInvite', dur: S.family });
    };

    /* ── Hạng mục GIỚI THIỆU DỊCH VỤ (user đặt hàng 2026-10-05) ───────────── */
    blocks.svOpening = function () {
      add({ id: 'svOpening', focus: 'svOpening', dur: S.opening, logo: meta(data.logoPhoto, 'logoPhoto') });
    };
    blocks.svList = function () {
      if (preview || data.services) add({ id: 'svList', focus: 'svList', dur: S.date });
    };
    blocks.svOffer = function () {
      if (preview || data.offer) add({ id: 'svOffer', focus: 'svOffer', dur: S.couple });
    };
    blocks.svContact = function () {
      if (preview || data.phone || data.web || data.place) add({ id: 'svContact', focus: 'svContact', dur: S.family });
    };

    /* ── Hạng mục CÔNG TY (user đặt hàng 2026-10-03) ─────────────────────
       Mượn luôn thời lượng của các phần tương ứng bên đám cưới để không phải khai thêm manifest:
       coOpening ~ opening, coMessage ~ couple, coStats ~ date, coAward ~ family, coGoal ~ couple. */
    blocks.coOpening = function () {
      add({ id: 'coOpening', focus: 'coOpening', dur: S.opening, logo: meta(data.logoPhoto, 'logoPhoto') });
    };

    blocks.coMessage = function () {
      if (preview || data.slogan) add({ id: 'coMessage', focus: 'coMessage', dur: S.couple });
    };

    blocks.coStats = function () {
      if (preview || (data.stats && data.stats.length)) add({ id: 'coStats', focus: 'coStats', dur: S.date });
    };

    /* Vinh danh: chia TRANG 3 người một cảnh. Một cảnh nhét hết 12 người thì chữ bé tí; mỗi người một
       cảnh thì slide dài lê thê. Ba người vừa đủ: khổ ngang xếp một hàng, khổ dọc xếp một cột. */
    blocks.coAward = function () {
      var list = data.awards || [];
      if (!list.length) {
        if (preview) add({ id: 'coAward', focus: 'coAward', dur: S.family, page: [], from: 0 });
        return;
      }
      for (var i = 0; i < list.length; i += 3) {
        var page = list.slice(i, i + 3).map(function (it, j) {
          return { item: it, photo: meta(it.photo, 'award:' + (i + j)), index: i + j };
        });
        add({ id: 'coAward', focus: 'coAward:' + (i / 3), dur: S.family, page: page, from: i });
      }
    };

    blocks.coGoal = function () {
      if (preview || data.goal) add({ id: 'coGoal', focus: 'coGoal', dur: S.couple });
    };

    blocks.family = function () {
      if (hasFamily(data)) add({ id: 'family', focus: 'family', dur: S.family });
    };

    blocks.thanks = function () {
      add({ id: 'thanks', focus: 'thanks', dur: S.thanks, cover: cover });
    };

    /* Phần khách ẩn đi thì KHÔNG dựng cảnh nào — không phải vẽ rồi giấu, mà là không có trong
       dòng thời gian, nên cả trang chiếu lẫn video tải về đều bỏ qua và slide ngắn lại đúng bấy nhiêu. */
    var an = Array.isArray(data.hidden) ? data.hidden : [];
    (Array.isArray(data.order) && data.order.length ? data.order : orderIdsOf(data.kind)).forEach(function (id) {
      if (blocks[id] && an.indexOf(id) === -1) blocks[id]();
    });
    return { scenes: scenes, total: t };
  }

  /**
   * Thời lượng THẬT của một cảnh: số khách tự điền > độ dài tiếng đã gắn > mặc định của mẫu.
   * -> { dur, tuDat } — `tuDat` = khách tự đặt (đừng nhân thêm hệ số hiệu ứng nữa).
   */
  function sceneSeconds(data, focus, macDinh) {
    var tay = data && data.sceneDur ? Number(data.sceneDur[focus]) : 0;
    if (tay > 0) return { dur: tay, tuDat: true };
    var am = data && data.sceneAudio ? data.sceneAudio[focus] : null;
    if (am && am.secs > 0) return { dur: am.secs, tuDat: true };
    return { dur: macDinh, tuDat: false };
  }

  function sceneIndexAt(tl, t) {
    for (var i = tl.scenes.length - 1; i > 0; i--) {
      if (t >= tl.scenes[i].start) return i;
    }
    return 0;
  }

  /** Vị trí cảnh ứng với khối đang sửa: "segment:3" không còn (hết ảnh ở trang chiếu) thì lấy cảnh ảnh gần nhất. */
  function focusIndex(tl, focus) {
    if (!focus) return -1;
    var prefix = focus.split(':')[0];
    var best = -1;
    for (var i = 0; i < tl.scenes.length; i++) {
      var f = tl.scenes[i].focus;
      if (f === focus) return i;
      if (best === -1 && f.split(':')[0] === prefix) best = i;
    }
    return best;
  }

  /**
   * Thời lượng video tải về (giây nguyên): hết cảnh cuối nghỉ trên nền ít nhất 0,6 giây rồi làm tròn lên cả giây —
   * trình phát nào cũng hiện đúng con số trang sửa báo (photo-player.js xuất đúng bằng số này).
   */
  /**
   * Video quay mấy VÒNG slide (user đặt hàng 2026-10-07).
   * Mặc định 1 vòng như trước. Có nhạc thì quay đủ vòng để PHỦ HẾT bài nhạc, nhưng luôn LÀM TRÒN LÊN
   * trọn vòng — user chốt: thà video dài hơn nhạc vài chục giây còn hơn cắt ngang giữa slide.
   * `maxPasses` là trần của gói (gói miễn phí = 1 vòng).
   */
  function videoPasses(tl, opts) {
    if (!opts || !(opts.musicSeconds > 0) || !(tl.total > 0)) return 1;
    var max = opts.maxPasses > 0 ? opts.maxPasses : Infinity;
    return Math.max(1, Math.min(max, Math.ceil(opts.musicSeconds / tl.total - 1e-9)));
  }

  /**
   * Độ dài video (giây nguyên).
   * ⚠️ Đuôi 0,6 giây chỉ cộng MỘT LẦN ở cuối video, không phải mỗi vòng — nhân cả `tl.total + 0.6`
   *    với số vòng là mỗi vòng thừa ra 0,6 giây, vòng sau lệch dần khỏi nhạc.
   */
  function videoSeconds(tl, opts) {
    return Math.ceil(tl.total * videoPasses(tl, opts) + 0.6 - 1e-6);
  }

  function formatDuration(seconds) {
    var total = Math.round(seconds);
    var h = Math.floor(total / 3600);
    var m = Math.floor(total / 60) % 60;
    var s = total % 60;
    // slide gói trả phí dài không giới hạn: từ 1 giờ trở lên ghi "1 giờ 54 phút 9 giây"
    var out = [];
    if (h) out.push(h + ' giờ');
    if (m) out.push(m + ' phút');
    if (s || !out.length) out.push(s + ' giây');
    return out.join(' ');
  }

  /** Mọi file ảnh slide đang dùng. */
  function usedFiles(data) {
    var files = data.photos.concat([data.groomPhoto, data.bridePhoto]);
    data.story.forEach(function (item) { files.push(item.photo); });
    return files.filter(function (f, i) { return f && files.indexOf(f) === i; });
  }

  var api = {
    LIMITS: LIMITS,
    DEFAULT_TITLE: DEFAULT_TITLE,
    DEFAULT_GREET_TITLE: DEFAULT_GREET_TITLE,
    DEFAULT_GREET_TEXT: DEFAULT_GREET_TEXT,
    DEFAULT_THANKS_TITLE: DEFAULT_THANKS_TITLE,
    DEFAULT_THANKS_TEXT: DEFAULT_THANKS_TEXT,
    THANKS_TEXT_BY_KIND: THANKS_TEXT_BY_KIND,
    KIND_HAS_DATE: KIND_HAS_DATE,
    PHOTO_FILE: PHOTO_FILE,
    ORDER_IDS: ORDER_IDS,
    BD_ORDER_IDS: BD_ORDER_IDS,
    BD_TEXT_PARTS: BD_TEXT_PARTS,
    BD_DEFAULT_TITLE: BD_DEFAULT_TITLE,
    BD_DEFAULT_THANKS_TEXT: BD_DEFAULT_THANKS_TEXT,
    KIND_WEDDING: KIND_WEDDING,
    KIND_BIRTHDAY: KIND_BIRTHDAY,
    KIND_COMPANY: KIND_COMPANY,
    CO_ORDER_IDS: CO_ORDER_IDS,
    CO_TEXT_PARTS: CO_TEXT_PARTS,
    CO_OCCASIONS: CO_OCCASIONS,
    BRAND_COLOR_DEFAULT: BRAND_COLOR_DEFAULT,
    STATS_MAX: STATS_MAX,
    STAT_NUM_MAX: STAT_NUM_MAX,
    STAT_LABEL_MAX: STAT_LABEL_MAX,
    AWARDS_MAX: AWARDS_MAX,
    AWARD_NAME_MAX: AWARD_NAME_MAX,
    AWARD_TITLE_MAX: AWARD_TITLE_MAX,
    AWARD_DEPT_MAX: AWARD_DEPT_MAX,
    cleanColor: cleanColor,
    AGE_MAX: AGE_MAX,
    AGE_LABEL_MAX: AGE_LABEL_MAX,
    DEFAULT_AGE_LABEL: DEFAULT_AGE_LABEL,
    PLACE_MAX: PLACE_MAX,
    WISH_MAX: WISH_MAX,
    orderIdsOf: orderIdsOf,
    defaultTitleOf: defaultTitleOf,
    textPartsOf: textPartsOf,
    cleanAge: cleanAge,
    cleanClock: cleanClock,
    hasLetter: function (v) { return HAS_LETTER.test(String(v || '')); },
    TEXT_PARTS: TEXT_PARTS,
    TEXT_SCALE: TEXT_SCALE,
    TEXT_ELS: TEXT_ELS,
    TEXT_EL_SCALE: TEXT_EL_SCALE,
    PHOTO_SIZE: PHOTO_SIZE,
    PHOTO_EL: PHOTO_EL,
    cleanPhotoEl: cleanPhotoEl,
    cleanPhotoSize: cleanPhotoSize,
    OPEN_GAP: OPEN_GAP,
    FX: FX,
    fxOf: fxOf,
    normalize: normalize,
    withPlaceholders: withPlaceholders,
    plan: plan,
    usageCounts: usageCounts,
    autoFill: autoFill,
    timeline: timeline,
    sceneSeconds: sceneSeconds,       // thoi luong THAT cua mot canh (tieng / so tu dien / mac dinh)
    audioSecsOf: audioSecsOf,
    SCENE_DUR_MIN: SCENE_DUR_MIN,
    SCENE_DUR_MAX: SCENE_DUR_MAX,
    sceneIndexAt: sceneIndexAt,
    focusIndex: focusIndex,
    formatDuration: formatDuration,
    videoSeconds: videoSeconds,
    videoPasses: videoPasses,
    coupleNames: coupleNames,
    hasFamily: hasFamily,
    usedFiles: usedFiles,
    cropKey: cropKey,
    baseFile: baseFile,
    cropOf: cropOf,
    cleanCrop: cleanCrop
  };
  root.SlideAlbum = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
