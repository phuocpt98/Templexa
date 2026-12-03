/*
 * Logo lồng chữ cái đầu của cô dâu & chú rể (user đặt hàng 2026-10-02).
 *
 * MỘT bộ vẽ dùng cho CẢ HAI bên:
 *   - Slide ảnh  (photo-kit.js)  -> draw() thẳng vào canvas của trang chiếu
 *   - Màn thông tin (scenes.js)  -> make() ra một <canvas> rồi gắn vào DOM
 * Nhờ vậy logo ở hai nơi giống hệt nhau, và bộ xuất video (export-video.js vẽ lại từ DOM thật)
 * chỉ cần biết vẽ thẻ <canvas> là xong.
 *
 * Kiểu lồng: hai chữ ĐÈ NHAU ~26% bề ngang, chữ sau hạ thấp một nhịp, KHÔNG vòng viền (user chọn).
 * ⚠️ Chữ nằm trên phải có một viền mỏng màu nền (`sep`) thì chỗ giao nhau mới đọc ra hai chữ;
 *    bỏ viền đi là hai nét dính thành một khối đen, nhìn không ra chữ gì.
 */
(function (root) {
  'use strict';

  /* Bảng phông do PHP đưa sang (slide_mono_fonts_script) — găt từ chính các mẫu đang có nên
     phông nào cũng đủ chữ hoa tiếng Việt. ⚠️ JS KHÔNG khai lại bảng này: một nguồn sự thật duy nhất. */
  var FONTS = root.SLIDE_MONO_FONTS || {};
  var LIM = root.SLIDE_MONO_LIMITS || {};

  /* Vị trí đặt logo — user chốt cả bốn (2026-10-02).
     tt  trên dòng "Lễ Thành Hôn"      amp  thay dấu & giữa hai tên
     dt  dưới ngày cưới (cuối cảnh)    gc   góc màn hình, hiện ở MỌI cảnh */
  var POS = { tt: 1, amp: 1, dt: 1, gc: 1 };

  var SIZE_MIN = LIM.sizeMin || 60;
  var SIZE_MAX = LIM.sizeMax || 200;
  var GAPX_MIN = LIM.gapXMin == null ? -20 : LIM.gapXMin;
  var GAPX_MAX = LIM.gapXMax == null ? 55 : LIM.gapXMax;
  var GAPX_DEF = LIM.gapXDef == null ? 26 : LIM.gapXDef;
  var GAPY_MIN = LIM.gapYMin == null ? -35 : LIM.gapYMin;
  var GAPY_MAX = LIM.gapYMax == null ? 35 : LIM.gapYMax;
  var GAPY_DEF = LIM.gapYDef == null ? 7 : LIM.gapYDef;
  var AMP_MIN = LIM.ampMin == null ? 20 : LIM.ampMin;
  var AMP_MAX = LIM.ampMax == null ? 200 : LIM.ampMax;
  var AMP_DEF = LIM.ampDef == null ? 70 : LIM.ampDef;
  var CHAR_MAX = LIM.charMax == null ? 4 : LIM.charMax;

  function cleanFont(v) { return typeof v === 'string' && FONTS[v] ? v : ''; }
  // '' = TAT logo. O chon cua trang sua lay 'tt' lam vi tri mac dinh khi khach bat len.
  function cleanPos(v) { return typeof v === 'string' && POS[v] ? v : ''; }
  var POS_DEFAULT = 'tt';
  function cleanSize(v) {
    var n = Math.round(Number(v));
    if (!isFinite(n)) return 100;
    return Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(n / 5) * 5));
  }
  /** Một con số độ sát — khớp slide_mono_gap() bên PHP */
  function clampGap(v, min, max, def) {
    var n = Math.round(Number(v));
    if (!isFinite(n)) return def;
    return Math.min(max, Math.max(min, n));
  }
  function cleanGapX(v) { return clampGap(v, GAPX_MIN, GAPX_MAX, GAPX_DEF); }
  function cleanGapY(v) { return clampGap(v, GAPY_MIN, GAPY_MAX, GAPY_DEF); }
  /** Cỡ dấu "&" tính theo % cỡ chữ cái */
  function cleanAmpSize(v) { return clampGap(v, AMP_MIN, AMP_MAX, AMP_DEF); }

  /** Chữ cái đầu của TÊN — tiếng Việt lấy TỪ CUỐI ("Nguyễn Minh Tuấn" -> "T"), đúng lối photo-kit đang dùng. */
  function initial(name) {
    var words = String(name || '').trim().split(/\s+/);
    return (words[words.length - 1] || '').charAt(0).toLocaleUpperCase('vi');
  }

  /** Một ô chữ khách TỰ NHẬP — khớp slide_mono_char() bên PHP */
  function cleanChar(v) {
    var t = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    return t.slice(0, CHAR_MAX);
  }

  /**
   * Hai chữ của logo, theo đúng thứ tự khách đã xếp (cô dâu trước hay chú rể trước).
   *
   * Bật `monoCustom` thì lấy chữ khách TỰ NHẬP (user 2026-10-11).
   * ⚠️ Ô nào bỏ trống vẫn rơi về chữ cái đầu của tên — gõ nửa chừng mà logo cụt mất một bên thì
   *    khách tưởng hỏng. Và áp SAU khi đã đảo theo "cô dâu đứng trước": ô "chữ thứ nhất" luôn là
   *    chữ thứ nhất khách nhìn thấy, không bị cái công tắc kia hoán đi đâu cả.
   */
  function initials(info) {
    var a = info.brideFirst ? info.bride : info.groom;
    var b = info.brideFirst ? info.groom : info.bride;
    var t1 = initial(a);
    var t2 = initial(b);
    if (info && info.monoCustom) {
      t1 = cleanChar(info.monoA) || t1;
      t2 = cleanChar(info.monoB) || t2;
    }
    return [t1, t2];
  }

  /** '2' = chữ thứ hai nằm TRÊN; còn lại là chữ thứ nhất (nếp cũ). */
  function cleanTop(v) { return String(v) === '2' ? '2' : '1'; }

  function fontCss(id, px) {
    var f = FONTS[id];
    return f ? ((f.weight || 400) + ' ' + px + 'px ' + f.css) : null;
  }

  /** Dòng <link> Google Fonts cho phông logo (chỉ nạp khi khách bật logo và chọn phông riêng). */
  function fontUrl(id) {
    var f = FONTS[id];
    // phông tự chứa (`f.url`) không có link Google nào — chỗ gọi phải tự rẽ nhánh
    return f && f.google ? 'https://fonts.googleapis.com/css2?family=' + f.google + '&display=swap' : '';
  }

  /** Cỡ chữ thật (px) từ cỡ gốc + phần trăm khách chỉnh */
  function pxOf(base, size) { return Math.max(8, base * (cleanSize(size) / 100)); }

  /** Khung ảnh riêng: cao bằng cỡ chữ × 1,15, bề ngang theo đúng tỉ lệ ảnh */
  function imgBox(o) {
    var h = o.px * 1.15;
    var w = h * (o.img.width / Math.max(1, o.img.height));
    return { w: w, h: h };
  }

  function layout(ctx, o, px) {
    /* MỖI CHỮ MỘT PHÔNG (user yêu cầu 2026-10-11). `fontB` trống thì chữ sau dùng chung phông
       với chữ trước, y như trước đây — slide cũ không đổi dáng. */
    var fa = o.font || ('400 ' + px + 'px serif');
    var fb = o.fontB || fa;
    ctx.font = fa;
    var wa = ctx.measureText(o.a).width;
    ctx.font = fb;
    var wb = ctx.measureText(o.b).width;

    /* ĐỘ SÁT: 0 = hai chữ rời hẳn, 100 = CHUNG MỘT TÂM, đè hẳn lên nhau (user 2026-10-11).
       ⚠️ Công thức cũ `w = wa + wb - min(wa,wb)*k` kéo hết cỡ vẫn còn hở khi hai chữ rộng khác
          nhau: trừ đi bề ngang chữ HẸP nên chữ rộng vẫn thò ra một bên. Nay dịch THẲNG từng chữ
          về tâm theo `k`, nên k = 1 là cả hai đúng ở tâm, rộng hẹp gì cũng vậy.
       (Hai chữ rộng BẰNG NHAU thì công thức mới ra y hệt công thức cũ, nên phần lớn logo đang
        dùng không xê dịch gì.) */
    var k = cleanGapX(o.gapX == null ? GAPX_DEF : o.gapX) / 100;
    var xa = -wb * (1 - k) / 2;
    var xb = wa * (1 - k) / 2;
    // Hộp bao: canh lại cho cả cụm nằm giữa, không thì chữ rộng kéo lệch sang một bên
    var trai = Math.min(xa - wa / 2, xb - wb / 2);
    var phai = Math.max(xa + wa / 2, xb + wb / 2);
    var giua = (trai + phai) / 2;
    var dy = px * (cleanGapY(o.gapY == null ? GAPY_DEF : o.gapY) / 100);
    return {
      wa: wa, wb: wb, fa: fa, fb: fb, dy: dy,
      xa: xa - giua, xb: xb - giua,
      w: Math.max(px * 0.4, phai - trai)
    };
  }

  /** Cỡ px của dấu "&" — theo % cỡ chữ cái */
  function ampPxOf(o) {
    return o.px * (cleanAmpSize(o.ampSize == null ? AMP_DEF : o.ampSize) / 100);
  }

  /**
   * Dấu "&" lồng ở ĐÚNG TÂM logo (user 2026-10-11).
   * ⚠️ Phải có viền màu nền như chữ trước, không thì nằm đè lên hai chữ cái là dính thành một
   *    khối, nhìn không ra cái gì.
   */
  function drawAmp(ctx, cx, cy, o) {
    if (!o.amp) return;
    var px = ampPxOf(o);
    ctx.font = o.ampFont || o.font || ('400 ' + px + 'px serif');
    /* ⚠️ `textBaseline = 'middle'` canh giữa HỘP EM, không phải giữa NÉT CHỮ. Dấu "&" nằm lệch hẳn
       lên trên trong hộp em nên vẽ thẳng là nó cao hơn tâm chừng 7% cỡ chữ — đo được. User bảo "&
       LUÔN nằm ở tâm", nên phải canh theo nét chữ thật. */
    var m = ctx.measureText('&');
    if (isFinite(m.actualBoundingBoxAscent) && isFinite(m.actualBoundingBoxDescent)) {
      cy += (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    }
    if (o.sep) {
      ctx.strokeStyle = o.sep;
      ctx.lineWidth = Math.max(1.5, px * 0.085);
      ctx.lineJoin = 'round';
      ctx.strokeText('&', cx, cy);
    }
    ctx.fillStyle = o.ampColor || o.color;
    ctx.fillText('&', cx, cy);
  }

  /**
   * Vẽ logo, TÂM tại (cx, cy).
   *   o = { a, b, font (chuỗi font của ctx), color, sep (màu viền tách nét), alpha, px }
   * Trả về bề ngang đã vẽ để chỗ gọi tự xếp chỗ.
   */
  function draw(ctx, cx, cy, o) {
    /* Gói Pro: đã chọn ảnh riêng thì vẽ ẢNH thay cho hai chữ cái, ở đúng vị trí và đúng cỡ đó.
       Làm ngay trong draw() nên cả bốn vị trí dùng chung một đường, không phải sửa từng chỗ gọi. */
    if (o.img && o.img.width) {
      var b = imgBox(o);
      ctx.save();
      ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
      ctx.drawImage(o.img, cx - b.w / 2, cy - b.h / 2, b.w, b.h);
      ctx.restore();
      return b.w;
    }
    if (!o.a && !o.b && !o.amp) return 0;
    var px = o.px;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var L = layout(ctx, o, px);
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    /* Chữ nào NẰM TRÊN là khách chọn (user 2026-10-11). Trước đây luôn là chữ thứ nhất; từ khi
       cho đè khít một tâm thì chuyện này mới rõ ràng quan trọng.
       ⚠️ Chỉ đổi THỨ TỰ VẼ, không đổi chỗ đứng: chữ 1 vẫn ở bên trái và nhô lên, chữ 2 vẫn bên
          phải và tụt xuống — chỉ là nét của chữ nào đè lên nét của chữ kia.
       ⚠️ Viền tách nét (`sep`) phải đi theo chữ NẰM TRÊN, không thì chỗ giao nhau dính liền
          thành một khối, nhìn không ra chữ gì — đúng cái bẫy đã ghi từ đợt đầu. */
    var chu1 = { t: o.a, f: L.fa, x: cx + L.xa, y: cy - L.dy };
    var chu2 = { t: o.b, f: L.fb, x: cx + L.xb, y: cy + L.dy };
    var tren = cleanTop(o.top) === '2' ? chu2 : chu1;
    var duoi = tren === chu1 ? chu2 : chu1;

    ctx.font = duoi.f;
    ctx.fillStyle = o.color;
    ctx.fillText(duoi.t, duoi.x, duoi.y);

    ctx.font = tren.f;
    if (o.sep) {
      ctx.strokeStyle = o.sep;
      ctx.lineWidth = Math.max(1.5, px * 0.075);
      ctx.lineJoin = 'round';
      ctx.strokeText(tren.t, tren.x, tren.y);
    }
    ctx.fillStyle = o.color;
    ctx.fillText(tren.t, tren.x, tren.y);
    // Dấu "&" vẽ SAU CÙNG, ở đúng tâm — nằm trên cả hai chữ cái
    drawAmp(ctx, cx, cy, o);
    ctx.restore();
    return L.w;
  }

  /**
   * Mép NÉT THẬT của logo so với tâm vẽ (trái / phải / trên / dưới, đơn vị px).
   *
   * ⚠️ `measureText().width` là BỀ RỘNG BƯỚC CHỮ, không phải bề rộng nét. Phông viết tay có nét
   *    hất ra ngoài bước chữ rất xa (Great Vibes, Alex Brush, Windsong...), nên tính khung theo
   *    `width` là nét thò ra ngoài canvas và bị XÉN — đo được 16/58 phông dính (user báo
   *    2026-10-16: "logo bị cắt mất một phần cạnh phải hoặc cạnh trên").
   *    Chỗ này dùng `actualBoundingBox*` — mép nét thật — nên phải gọi SAU khi phông đã về.
   * ⚠️ draw() vẽ với textAlign 'center' + textBaseline 'middle': mốc của mỗi chữ là (x, y) của nó,
   *    nên mép nét tính theo đúng hai số dời chỗ xa/xb và dy của layout().
   */
  function inkExtents(ctx, o, L) {
    var px = o.px;
    var vien = o.sep ? Math.max(1.5, px * 0.075) / 2 : 0;
    var ex = { trai: 0, phai: 0, tren: 0, duoi: 0 };
    function gom(chu, font, ox, oy, nua) {
      if (!chu) return;
      ctx.font = font;
      var m = ctx.measureText(chu);
      var t = isFinite(m.actualBoundingBoxLeft) ? m.actualBoundingBoxLeft : m.width / 2;
      var p = isFinite(m.actualBoundingBoxRight) ? m.actualBoundingBoxRight : m.width / 2;
      var a = isFinite(m.actualBoundingBoxAscent) ? m.actualBoundingBoxAscent : nua * 0.78;
      var d = isFinite(m.actualBoundingBoxDescent) ? m.actualBoundingBoxDescent : nua * 0.25;
      ex.trai = Math.max(ex.trai, t - ox + vien);
      ex.phai = Math.max(ex.phai, p + ox + vien);
      ex.tren = Math.max(ex.tren, a - oy + vien);
      ex.duoi = Math.max(ex.duoi, d + oy + vien);
    }
    gom(o.a, L.fa, L.xa, -L.dy, px);
    gom(o.b, L.fb, L.xb, L.dy, px);
    if (o.amp) {
      // dấu "&" vẽ ở tâm, có dời theo nét chữ đúng như drawAmp()
      var ap = ampPxOf(o);
      var af = o.ampFont || o.font || ('400 ' + ap + 'px serif');
      ctx.font = af;
      var ma = ctx.measureText('&');
      var doi = (isFinite(ma.actualBoundingBoxAscent) && isFinite(ma.actualBoundingBoxDescent))
        ? (ma.actualBoundingBoxAscent - ma.actualBoundingBoxDescent) / 2 : 0;
      gom('&', af, 0, doi, ap);
    }
    return ex;
  }

  /** Khung chiếm chỗ của logo (đã tính cả phần chữ nhô lên / thò xuống của phông viết tay) */
  function measure(ctx, o) {
    if (o.img && o.img.width) {
      var b = imgBox(o);
      return { w: b.w, h: b.h };
    }
    if (!o.a && !o.b && !o.amp) return { w: 0, h: 0 };
    ctx.save();
    var L = layout(ctx, o, o.px);
    var ex = inkExtents(ctx, o, L);
    ctx.restore();
    // Dấu "&" có thể to hơn chữ cái (tới 200%) nên khung phải nới theo, không thì nó bị xén
    var ap = o.amp ? ampPxOf(o) : 0;
    var le = o.px * 0.06;   // chừa một vành nhỏ để nét không dính sát biên
    /* ⚠️ CHỈ NỚI RA, KHÔNG THU LẠI: khung cũ còn là chỗ dựa của bố cục bên ngoài
       (photo-kit K.fitMono thu logo theo CHIỀU CAO khung, các cảnh chừa chỗ theo bề ngang).
       Thu khung lại thì 42 phông đang vừa vặn sẽ tự nhảy cỡ khác — sửa một lỗi, đẻ ra lỗi khác.
       Lấy max của khung cũ và khung ôm trọn nét, giữ nguyên TÂM nên draw() không phải đổi gì. */
    return {
      w: Math.max(Math.max(L.w, ap * 1.2) + o.px * 0.2, 2 * Math.max(ex.trai, ex.phai) + le),
      h: Math.max(Math.max(o.px * 1.5, ap * 1.5) + Math.abs(L.dy) * 2, 2 * Math.max(ex.tren, ex.duoi) + le)
    };
  }

  /** Bản <canvas> rời để gắn vào DOM (màn hình thông tin). devicePixelRatio lo phần nét căng. */
  function make(o) {
    var dpr = Math.min(3, root.devicePixelRatio || 1);
    if (o.img && !o.img.width) return null;   // ảnh chưa tải xong
    var probe = document.createElement('canvas').getContext('2d');
    var box = measure(probe, o);
    if (!box.w) return null;
    var c = document.createElement('canvas');
    c.width = Math.ceil(box.w * dpr);
    c.height = Math.ceil(box.h * dpr);
    c.style.width = Math.ceil(box.w) + 'px';
    c.style.height = Math.ceil(box.h) + 'px';
    var g = c.getContext('2d');
    g.scale(dpr, dpr);
    draw(g, box.w / 2, box.h / 2, o);
    return c;
  }

  /**
   * Nạp phông logo vào trang (mỗi phông chỉ một lần). Trả Promise chờ phông tải xong.
   * ⚠️ Phải chờ thật: logo vẽ vào canvas MỘT LẦN, vẽ lúc phông chưa về là ra phông dự phòng
   *    và nằm nguyên như thế — không tự đẹp lên như chữ HTML bình thường.
   */
  /**
   * Phông TỰ CHỨA (tệp trên máy chủ, cùng kho với ô "Font chữ"): nạp thẳng bằng FontFace.
   * ⚠️ Không đi đường <link> như phông Google được — không có tờ kiểu nào để chờ cả.
   */
  function napTep(f) {
    if (!root.FontFace || !document.fonts) {
      var st = document.createElement('style');
      st.textContent = '@font-face{font-family:"' + f.family + '";src:url("' + f.url + '");font-display:swap}';
      document.head.appendChild(st);
      // trình duyệt cũ: không có cách nào biết lúc nào phông về, chờ một nhịp rồi vẽ
      return new Promise(function (xong) { setTimeout(xong, 800); });
    }
    return new FontFace(f.family, 'url("' + f.url + '")').load().then(function (face) {
      document.fonts.add(face);
    }, function () { /* tệp hỏng / mất mạng: để phông dự phòng, đừng treo */ });
  }

  var loaded = {};
  function loadFont(id, sample) {
    var f = FONTS[id];
    if (!f) return Promise.resolve();
    if (!loaded[id]) {
      if (f.url) { return (loaded[id] = napTep(f)); }
      loaded[id] = new Promise(function (xong) {
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = fontUrl(id);
        var da = false;
        /* ⚠️ PHẢI CHỜ TỜ KIỂU VỀ rồi mới gọi document.fonts.load — đây là chỗ từng làm
           ĐƠ cả link slide của khách (user báo 2026-10-16).
           Gọi ngay lúc vừa gắn <link> thì trang CHƯA CÓ @font-face nào mang tên phông ấy: lời gọi
           không tải gì cả nhưng vẫn resolve, lại được nhớ luôn là “đã nạp xong”. Mà tệp phông chỉ tải
           về khi có cái gì đó dùng tới nó — logo vẽ bằng CANVAS thì KHÔNG tính — nên phông không bao
           giờ về, và bên scenes.js cứ thế chờ rồi vẽ lại mãi.
           Đo được (scratchpad/soi-mang-phong.js): fonts.check trả CÓ lúc chưa có @font-face, lật sang
           KHÔNG ngay khi tờ kiểu về, và chỉ trả CÓ thật sau khi gọi fonts.load MỘT LẦN NỮA. */
        var tiep = function () {
          if (da) return;
          da = true;
          var job = document.fonts && document.fonts.load
            ? document.fonts.load(fontCss(id, 48), sample || 'MTHĐƯ').catch(function () {})
            : Promise.resolve();
          job.then(xong, xong);
        };
        link.addEventListener('load', tiep);
        link.addEventListener('error', tiep);   // mạng hỏng thì cũng phải thôi chờ
        setTimeout(tiep, 6000);                 // tờ kiểu treo lâu quá thì đừng treo theo
        document.head.appendChild(link);
      });
    }
    return loaded[id];
  }

  /**
   * MỌI phông mà logo này cần — chữ 1, chữ 2, dấu "&". Có hàm này thì chỗ nạp phông chỉ gọi một
   * câu, thêm phông riêng cho chữ nào về sau cũng không phải đi sửa sáu chỗ (user thêm phông
   * riêng cho từng chữ 2026-10-11).
   */
  function fontsOf(info) {
    var ds = [];
    ['monoFont', 'monoFont2', 'monoAmpFont'].forEach(function (k) {
      var id = cleanFont(info && info[k]);
      if (id && ds.indexOf(id) < 0) ds.push(id);
    });
    return ds;
  }

  /** Nạp hết phông của logo. Trả Promise — chờ xong rồi hãy vẽ canvas. */
  function loadAll(info, sample) {
    return Promise.all(fontsOf(info).map(function (id) { return loadFont(id, sample || 'MTHĐƯ&'); }));
  }

  root.SlideMonogram = {
    loadFont: loadFont,
    fontsOf: fontsOf,
    loadAll: loadAll,
    FONTS: FONTS,
    POS: POS,
    SIZE_MIN: SIZE_MIN,
    SIZE_MAX: SIZE_MAX,
    cleanFont: cleanFont,
    cleanPos: cleanPos,
    POS_DEFAULT: POS_DEFAULT,
    cleanSize: cleanSize,
    cleanGapX: cleanGapX,
    cleanGapY: cleanGapY,
    cleanAmpSize: cleanAmpSize,
    cleanChar: cleanChar,
    cleanTop: cleanTop,
    CHAR_MAX: CHAR_MAX,
    GAPX_DEF: GAPX_DEF,
    GAPY_DEF: GAPY_DEF,
    AMP_DEF: AMP_DEF,
    initial: initial,
    initials: initials,
    fontCss: fontCss,
    fontUrl: fontUrl,
    pxOf: pxOf,
    draw: draw,
    measure: measure,
    make: make
  };
})(window);
