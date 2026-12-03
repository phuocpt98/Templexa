/*
 * Bộ khung chung cho các mẫu slide ảnh (photo-templates/<id>/renderer.js).
 * Phần giống nhau giữa các mẫu nằm ở đây: dựng chữ thành ảnh, ảnh in có viền, ô trống đánh số, các bố cục phần ảnh và
 * các cảnh chữ — chạy theo dòng thời gian của assets/js/album-data.js. Mỗi mẫu chỉ khai báo một "theme": màu, kiểu
 * khung ảnh, nền động và khung viền. Mọi chuyển động tính thẳng từ thời gian nên trang chiếu, xem trước và video giống nhau.
 *
 * SlidePhotoKit.define(id, theme) -> window.SlidePhotoTemplates[id] = { create(env) }
 *   theme.setup(R)                         hình vẽ sẵn không phụ thuộc kích thước (1 lần / renderer)
 *   theme.layout(R)                        dựng lại thứ phụ thuộc khung hình (R.W, R.H, R.u, R.portrait)
 *   theme.background(ctx, R, wall, t)      nền; wall = đồng hồ liên tục (không quay về 0 khi slide lặp), t = thời điểm trong vòng
 *   theme.frame(ctx, R, wall)              lớp trên cùng (khung viền)
 *   theme.decorate[sceneId](ctx, R, s, lt, dur)   vẽ thêm vào một cảnh (tuỳ chọn)
 *   theme.dispose(R)                       giải phóng tài nguyên (WebGL…) khi đổi kích thước / huỷ renderer
 *   Màu + kiểu: ink, inkSoft, accent, accentDeep, line ('r, g, b'), metal (điểm dừng gradient chữ tên), shine ('r, g, b'),
 *   textGlow, textHalo (bóng tối cho chữ thường), bodyScale (thu nhỏ font nội dung), paper, paperStroke, printRadius (đơn vị u), printDecor(ctx, R, x, y, w, h, border), blank, blankLine,
 *   blankText, blankLabel ('r, g, b'), shadow, shadowAlpha, portraitShadowAlpha, mark ('diamond' | 'heart' | 'star'),
 *   portrait ('arch' | 'circle' | 'heart'), vignette ('r, g, b'), wash ('r, g, b')
 *
 * renderer = create({ image(file), fonts: { name, body, ui }, preview })
 *   renderer.draw(ctx, width, height, t, timeline, data, wall)   renderer.invalidate()   renderer.setFonts(fonts)   renderer.destroy()
 */
(function (root) {
  'use strict';

  var TAU = Math.PI * 2;
  var scratch = null;

  // ── Tiện ích ─────────────────────────────────────────────────────────────
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function easeOut(k) { k = clamp01(k); return 1 - (1 - k) * (1 - k) * (1 - k); }
  function easeIn(k) { k = clamp01(k); return k * k * k; }
  function easeInOut(k) { k = clamp01(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function smooth(k) { k = clamp01(k); return k * k * (3 - 2 * k); }
  /** 0 -> 1 trong [delay, delay + dur] giây của cảnh */
  function enter(lt, delay, dur) { return easeOut((lt - delay) / dur); }
  /** 1 -> 0 trong `dur` giây cuối cảnh; lead: xong sớm hơn cuối cảnh bấy nhiêu giây */
  function leave(lt, sceneDur, dur, lead) { return 1 - easeIn((lt - (sceneDur - dur - (lead || 0))) / dur); }
  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  function probe() {
    if (!scratch) scratch = makeCanvas(1, 1).getContext('2d');
    return scratch;
  }

  function fit(aspect, maxW, maxH) {
    var w = maxW;
    var h = w / aspect;
    if (h > maxH) {
      h = maxH;
      w = h * aspect;
    }
    return { w: w, h: h };
  }

  /** Tỉ lệ khung in theo ảnh (đã biết kích thước từ máy chủ trước khi tải xong), giới hạn để không cắt quá nhiều */
  function aspectFor(photo, fallback) {
    return photo && photo.w && photo.h ? clamp(photo.w / photo.h, 0.66, 1.5) : fallback;
  }

  /* Tên ký dưới các cảnh chữ. Hạng mục SINH NHẬT không có cô dâu chú rể nên ký bằng tên người mừng
     sinh nhật — trước đây trả chuỗi rỗng nên cảnh "Cảm ơn" của slide sinh nhật không có chữ ký nào. */
  /**
   * Hệ số GIÃN KHOẢNG CÁCH ở cảnh mở đầu (khách chỉnh ở trang sửa). 1 = như cũ.
   * ⚠️ Kẹp lại ở đây chứ đừng tin số trong dữ liệu: slide cũ không có trường này, và số lạ thì
   *    cả cụm chữ trôi ra khỏi màn.
   */
  function gapOf(d) {
    var v = d && isFinite(Number(d.openGap)) ? Number(d.openGap) : 1;
    return clamp(v, 0.6, 1.6);
  }

  function coupleNames(d) {
    /* ⚠️ Nhận MỌI hạng mục. Trước đây chỉ có nhánh sinh nhật (sửa 2026-10-05): công ty / tân gia /
       dịch vụ đều rơi vào nhánh cuối và ký tên bằng "cô dâu & chú rể" — hai ô luôn rỗng nên cảnh
       "Cảm ơn" của mấy hạng mục ấy KHÔNG CÓ chữ ký nào, mà chẳng lỗi nào nổ ra. */
    if (!d) return '';
    if (d.kind === 'birthday') return d.name || '';
    if (d.kind === 'house') return d.host || '';
    if (d.kind === 'service') return d.brand || '';
    if (d.kind === 'company') return d.company || '';
    return (d.brideFirst ? [d.bride, d.groom] : [d.groom, d.bride]).filter(Boolean).join(' & ');
  }

  /**
   * SỐ CHẠY TĂNG DẦN cho khối "Con số nổi bật" của hạng mục công ty (user đặt hàng 2026-10-03).
   *
   * ⚠️ Khách gõ con số ở dạng CHỮ chứ không phải số: "128 tỷ", "1.240", "99,8%", "+37". Ép kiểu số là
   * mất sạch phần chữ. Hàm này tách CỤM SỐ ĐẦU TIÊN ra, chạy riêng cụm đó từ 0 tới đích, giữ nguyên
   * mọi thứ còn lại — và **giữ đúng cách viết của khách**: dấu chấm phân cách nghìn, dấu phẩy thập phân
   * (kiểu Việt Nam), và đúng số chữ số sau dấu phẩy. k = 0..1.
   */
  function countUp(text, k) {
    var sTxt = String(text == null ? '' : text);
    var m = sTxt.match(/\d[\d.,]*/);
    if (!m || k >= 1) return sTxt;
    var raw = m[0];
    var nghin = /^\d{1,3}(\.\d{3})+$/.test(raw);           // 1.240 = phân cách nghìn
    var le = raw.match(/,(\d{1,2})$/);                      // 99,8 = thập phân
    var soChuSo = le ? le[1].length : 0;
    var num = parseFloat(raw.replace(/\./g, nghin ? '' : '.').replace(',', '.'));
    if (!isFinite(num)) return sTxt;
    var now = num * clamp01(k);
    var ra = soChuSo ? now.toFixed(soChuSo).replace('.', ',') : String(Math.round(now));
    if (nghin) {
      var ph = ra.split(',');
      ph[0] = ph[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      ra = ph.join(',');
    }
    return sTxt.slice(0, m.index) + ra + sTxt.slice(m.index + raw.length);
  }

  var AGE_LABEL_MAC_DINH = 'Tuổi';

  /**
   * Nhãn dưới số tuổi (user đặt hàng 2026-10-03: *"thay vì hiển thị chữ tuổi luôn thì có thể đổi
   * lại được chữ khác theo ý người dùng, ví dụ 20 nồi bánh chưng"*). Ba nước:
   *   - khách đã gõ chữ riêng  -> theo khách;
   *   - khách xoá trắng ô        -> trả '' = ẩn hẳn nhãn, chỉ còn con số;
   *   - khách chưa đụng tới      -> mẫu nào có chữ riêng (vd "Cấp độ") được dùng chữ của mình.
   * ⚠️ Mẫu nào vẽ nhãn tuổi PHẢI gọi hàm này, đừng viết thẳng chữ 'Tuổi' nữa.
   */
  function ageLabel(d, riengCuaMau) {
    var v = d && typeof d.ageLabel === 'string' ? d.ageLabel.trim() : AGE_LABEL_MAC_DINH;
    if (v !== AGE_LABEL_MAC_DINH) return v;
    return riengCuaMau || v;
  }

  function initial(name) {
    var words = String(name || '').trim().split(/\s+/);
    return (words[words.length - 1] || '').charAt(0).toLocaleUpperCase('vi');
  }

  /** Ken Burns: phóng + trượt rất chậm trong suốt cảnh, hướng cố định theo seed */
  function kenBurns(seed, lt, dur, strength) {
    var k = clamp01(lt / dur);
    var dir = hash(seed * 1.3 + 0.2) < 0.5 ? -1 : 1;
    var zoomIn = hash(seed * 2.7 + 0.4) < 0.62;
    var z = 1 + (strength || 0.1);
    return {
      zoom: zoomIn ? lerp(1, z, k) : lerp(z, 1, k),
      px: dir * lerp(-0.55, 0.55, k),
      py: (hash(seed * 4.1 + 0.6) - 0.5) * lerp(-0.6, 0.6, k)
    };
  }

  // ── Ảnh đã cắt theo ô ──────────────────────────────────────────────────
  // Khoá "<file>|x,y,w,h" (tỉ lệ 0..1 của ảnh gốc). Cắt xong nhớ lại (mỗi khoá 1 canvas) để không cắt lại mỗi khung hình.
  var cropCache = new Map();

  function baseFile(key) {
    var i = key.indexOf('|');
    return i < 0 ? key : key.slice(0, i);
  }

  /** Khoá ảnh của một ô: kèm vùng cắt riêng của ô đó nếu có (dữ liệu slide giữ ở data.crops) */
  function slotSrc(d, slotKey, file) {
    var crop = d && d.crops ? d.crops[slotKey] : null;
    return file && crop ? file + '|' + crop.join(',') : (file || '');
  }

  function cropped(key, img) {
    if (!img) return null;
    var i = key.indexOf('|');
    if (i < 0) return img;
    var hit = cropCache.get(key);
    if (hit && hit.img === img) return hit.canvas;
    var n = key.slice(i + 1).split(',').map(Number);
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    if (n.length !== 4 || !n.every(function (v) { return isFinite(v); }) || !iw || !ih) return img;
    var sw = Math.max(1, Math.round(iw * n[2]));
    var sh = Math.max(1, Math.round(ih * n[3]));
    var c = makeCanvas(sw, sh);
    c.getContext('2d').drawImage(img, Math.round(iw * n[0]), Math.round(ih * n[1]), sw, sh, 0, 0, sw, sh);
    if (cropCache.size > 60) cropCache.clear();
    cropCache.set(key, { img: img, canvas: c });
    return c;
  }

  /** Vẽ ảnh phủ kín khung (cắt phần thừa bằng toạ độ nguồn — không cần clip) */
  function drawCover(ctx, img, x, y, w, h, kb) {
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    if (!iw || !ih || w <= 0 || h <= 0) return;
    var s = Math.max(w / iw, h / ih) * (kb ? kb.zoom : 1);
    var sw = Math.min(iw, w / s);
    var sh = Math.min(ih, h / s);
    var sx = (iw - sw) * (0.5 + 0.5 * clamp(kb ? kb.px : 0, -1, 1));
    var sy = (ih - sh) * (0.5 + 0.5 * clamp(kb ? kb.py : 0, -1, 1));
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  // ── Hình vẽ sẵn ─────────────────────────────────────────────────────────
  function radialSprite(size, stops) {
    var c = makeCanvas(size, size);
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  /** Nệm mờ hình bầu dục sau khối chữ (T.textScrim) — dựng một lần cho mỗi màu rồi kéo giãn theo khung chữ. */
  var scrims = {};
  function scrimSprite(color) {
    if (!scrims[color]) {
      scrims[color] = radialSprite(256, [[0, color], [0.42, color], [0.72, fade(color, 0.45)], [1, fade(color, 0)]]);
    }
    return scrims[color];
  }

  /** Đổi độ đục của một màu "rgba(r, g, b, a)" theo hệ số k (dùng cho các nấc của nệm mờ). */
  function fade(color, k) {
    var m = /^rgba?\(([^)]+)\)$/.exec(String(color));
    if (!m) return color;
    var p = m[1].split(',');
    var a = p.length > 3 ? parseFloat(p[3]) : 1;
    return 'rgba(' + p[0].trim() + ',' + p[1].trim() + ',' + p[2].trim() + ',' + (a * k) + ')';
  }

  /**
   * Nệm mờ sau khối chữ (T.textScrim). Chỉ mẫu nào có nền RỐI hoặc nền SÁNG TỐI LẪN LỘN ngay chỗ đặt chữ mới bật:
   * nền như thế thì không màu chữ nào đọc được cả, phải kéo nền về một tông. Màu nệm do mẫu đặt, nên nền tối thì
   * nệm tối mà nền sáng thì nệm sáng. Mờ dần theo cảnh nên người xem không thấy ra một cái khối.
   *
   * ⚠️ Gọi ở ĐẦU từng cảnh chữ chứ không gọi ở chỗ điều phối cảnh: mẫu nào dời cảnh sang nửa màn
   *    (vd dem-day-sao qua textScene) thì nệm phải đi theo phép dời đó, gọi bên ngoài là nệm phủ cả màn.
   */
  function textScrim(ctx, R, lt, dur) {
    var color = R.T.textScrim;
    if (!color) return;
    var a = smooth(lt / 0.6) * smooth((dur - lt) / 0.8);
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(scrimSprite(color), R.W * 0.02, R.H * (R.portrait ? 0.14 : 0.08),
                  R.W * 0.96, R.H * (R.portrait ? 0.68 : 0.86));
    ctx.restore();
  }

  /**
   * Vẽ một cảnh vào MỘT KHU VỰC của màn hình: trong lúc `fn` chạy thì khu đó ĐƯỢC COI LÀ cả màn hình
   * (gốc toạ độ, R.W, R.H, và tuỳ chọn R.u / R.portrait), xong thì trả lại nguyên trạng.
   * Dùng cho mẫu chia màn làm hai khu — bên ảnh và bên thông tin (user đặt hàng 2026-10-02).
   *
   * zone = { x, y, w, h, u (nhân vào R.u), portrait (ép khổ dọc / ngang) }
   *
   * ⚠️ Khu hẹp mà vẫn để R.portrait = false thì cảnh chạy nhánh "màn ngang": chữ xếp thành hàng,
   *    tràn ra ngoài khu ngay. Khu cao hơn rộng thì phải ép `portrait: true`.
   * ⚠️ Phải trả R.W / R.H / R.u / R.portrait về cũ trong `finally`: cảnh ném lỗi giữa chừng mà không
   *    trả lại là mọi khung hình sau đó vẽ sai khổ, rất khó lần ra.
   */
  function inZone(ctx, R, zone, fn) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    ctx.save();
    ctx.translate(zone.x, zone.y);
    R.W = zone.w;
    R.H = zone.h;
    if (zone.u) R.u = u * zone.u;
    if (zone.portrait != null) R.portrait = zone.portrait;
    try {
      fn();
    } finally {
      R.W = W;
      R.H = H;
      R.u = u;
      R.portrait = P;
      ctx.restore();
    }
  }

  /**
   * Logo lồng chữ cái đầu cô dâu / chú rể (user đặt hàng 2026-10-02) — bộ tham số để gọi SlideMonogram.
   * `base` là cỡ gốc theo R.u, còn phần trăm khách chỉnh (d.monoSize) nhân vào ở đây.
   * Trả null khi khách tắt logo hoặc chưa nhập đủ tên — chỗ gọi cứ việc bỏ qua.
   * ⚠️ Phải có `sep` (màu nền) thì chỗ hai chữ giao nhau mới tách ra đọc được.
   */
  function monoOpts(R, base) {
    var M = root.SlideMonogram;
    var d = R.data;
    if (!M || !d || !d.mono) return null;
    var ini = M.initials(d);
    // Chọn ảnh riêng (gói Pro) thì vẽ ảnh; chưa tải xong thì coi như chưa có, vẽ lại ở khung hình sau
    var img = d.monoImage && R.monoImg ? R.monoImg() : null;
    if (!img && !ini[0] && !ini[1]) return null;
    var px = M.pxOf(base, d.monoSize);
    var T = R.T;
    var base = function (size) { return fontOf({ font: R.fonts.name }, size); };
    var o = {
      a: ini[0], b: ini[1], px: px, img: img,
      gapX: d.monoGapX, gapY: d.monoGapY,   // độ sát hai chữ, khách kéo ở trang sửa
      /* Giữ lại MÃ phông (không phải chuỗi font) để fitMono() dựng lại được ở cỡ khác.
         Ba phông riêng: chữ 1, chữ 2, dấu "&" (user 2026-10-11). */
      fontId: d.monoFont,
      fontId2: d.monoFont2,
      ampFontId: d.monoAmpFont,
      fontBase: base,
      amp: !!d.monoAmp,
      ampSize: d.monoAmpSize,
      top: d.monoTop,            // chữ nào nằm trên khi hai chữ đè nhau
      color: T.accentDeep || T.accent || T.ink,
      sep: T.textHalo || R.bg || 'rgba(0, 0, 0, .45)'
    };
    return Object.assign(o, monoFonts(M, o, px));
  }

  /** Ba chuỗi font của logo ở một cỡ px — dùng chung cho monoOpts() và fitMono() để không lệch nhau. */
  function monoFonts(M, o, px) {
    var ampPx = px * (M.cleanAmpSize(o.ampSize) / 100);
    return {
      font: M.fontCss(o.fontId, px) || o.fontBase(px),
      // Chữ sau chưa chọn phông riêng thì dùng chung phông với chữ trước
      fontB: M.fontCss(o.fontId2 || o.fontId, px) || o.fontBase(px),
      ampFont: M.fontCss(o.ampFontId || o.fontId, ampPx) || o.fontBase(ampPx)
    };
  }

  /* Chiều cao thực tế logo chiếm, tính theo cỡ chữ (phông viết tay có nét nhô lên / thò xuống). */
  var MONO_H = 1.35;

  /**
   * Thu cỡ logo cho VỪA khoảng trống còn lại.
   * ⚠️ Khách kéo cỡ lên 200% thì ở nhiều chỗ đơn giản là KHÔNG CÒN CHỖ. Chỉ đẩy vị trí đi thì nó
   *    đè sang thứ bên cạnh (logo đè lên "LỄ THÀNH HÔN", hay đè lên chính tên cô dâu) — phải thu cỡ.
   */
  function fitMono(mono, maxH) {
    if (!mono || !(maxH > 0)) return mono;
    var M = root.SlideMonogram;
    /* ⚠️ Dấu "&" kéo được tới 200% cỡ chữ cái, lúc đó NÓ mới là thứ cao nhất — đo theo cỡ chữ
       không thôi là & thò ra ngoài khoảng trống rồi đè sang thứ bên cạnh (user thêm & 2026-10-11). */
    var caoNhat = mono.amp
      ? Math.max(mono.px, mono.px * (M.cleanAmpSize(mono.ampSize) / 100))
      : mono.px;
    var h = caoNhat * MONO_H;
    if (h <= maxH) return mono;
    var px = Math.max(8, mono.px * (maxH / h));
    return Object.assign({}, mono, { px: px }, monoFonts(M, mono, px));
  }

  /** Bóng mềm: khối vuông chiếm 62,5% ảnh (lề 18,75% mỗi bên) — kéo giãn theo khung in */
  function shadowSprite(color) {
    var s = 160;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    g.shadowColor = color;
    g.shadowBlur = 24;
    g.shadowOffsetX = s * 4;
    g.fillStyle = '#000';
    g.fillRect(30 - s * 4, 30, 100, 100);
    return c;
  }

  /** Vân giấy mờ (lát gạch được) */
  function paperNoise() {
    var s = 160;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var img = g.createImageData(s, s);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = hash(i * 0.0137 + (i % 7) * 3.1);
      img.data[i] = 150 + v * 60;
      img.data[i + 1] = 130 + v * 55;
      img.data[i + 2] = 105 + v * 45;
      img.data[i + 3] = Math.round(v * 12);
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  // ── Hình khối ────────────────────────────────────────────────────────────
  // Trái tim chuẩn hoá trong ô [-0.5, 0.5] (đường cong tham số kinh điển, 90 điểm)
  var HEART = (function () {
    var pts = [];
    var minX = Infinity;
    var maxX = -Infinity;
    var minY = Infinity;
    var maxY = -Infinity;
    for (var i = 0; i < 90; i++) {
      var a = (i / 90) * TAU;
      var x = 16 * Math.pow(Math.sin(a), 3);
      var y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      pts.push([x, y]);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    return pts.map(function (p) {
      return [(p[0] - minX) / (maxX - minX) - 0.5, (p[1] - minY) / (maxY - minY) - 0.5];
    });
  })();

  function heartPath(ctx, cx, cy, w, h) {
    ctx.beginPath();
    for (var i = 0; i < HEART.length; i++) {
      var x = cx + HEART[i][0] * w;
      var y = cy + HEART[i][1] * h;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  function archPath(ctx, cx, cy, w, h) {
    var r = w / 2;
    var y0 = cy - h / 2;
    var y1 = cy + h / 2;
    ctx.beginPath();
    ctx.moveTo(cx - r, y1);
    ctx.lineTo(cx - r, y0 + r);
    ctx.arc(cx, y0 + r, r, Math.PI, 0);
    ctx.lineTo(cx + r, y1);
    ctx.closePath();
  }

  function ellipsePath(ctx, cx, cy, w, h) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU);
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** Vòm nhọn gothic (ô cửa kính nhà thờ): 2 cung bán kính = bề rộng gặp nhau ở đỉnh */
  function lancetPath(ctx, cx, cy, w, h) {
    var x0 = cx - w / 2;
    var x1 = cx + w / 2;
    var y1 = cy + h / 2;
    var ys = cy - h / 2 + w * 0.866;
    ctx.beginPath();
    ctx.moveTo(x0, y1);
    ctx.lineTo(x0, ys);
    ctx.arc(x1, ys, w, Math.PI, Math.PI * 4 / 3);
    ctx.arc(x0, ys, w, -Math.PI / 3, 0);
    ctx.lineTo(x1, y1);
    ctx.closePath();
  }

  /** Thẻ vuông bo tròn nhiều (sticker) */
  function squirclePath(ctx, cx, cy, w, h) {
    roundRectPath(ctx, cx - w / 2, cy - h / 2, w, h, Math.min(w, h) * 0.22);
  }

  /** Khung chữ nhật đứng (mẫu tối giản kiểu phòng tranh) */
  function rectPath(ctx, cx, cy, w, h) {
    ctx.beginPath();
    ctx.rect(cx - w / 2, cy - h / 2, w, h);
  }

  var PORTRAIT_PATHS = { arch: archPath, circle: ellipsePath, heart: heartPath, lancet: lancetPath, oval: ellipsePath, rect: rectPath, squircle: squirclePath };
  // Cảnh cô dâu chú rể: hệ số bề rộng khung (ngang / dọc), tỉ lệ cao/rộng; tall = khung cao (tên đặt như khung vòm)
  var PORTRAIT_DIMS = {
    arch: { land: 1, port: 1, ratio: 1.3, tall: true },
    circle: { land: 1.12, port: 1, ratio: 1 },
    heart: { land: 1.12, port: 1.12, ratio: 0.92 },
    lancet: { land: 0.92, port: 0.9, ratio: 1.42, tall: true },
    oval: { land: 1, port: 0.98, ratio: 1.26, tall: true },
    rect: { land: 0.94, port: 0.9, ratio: 1.32, tall: true },
    squircle: { land: 1.1, port: 1, ratio: 1.04 }
  };

  /** Hạt trang trí nhỏ ở giữa đường kẻ: hình thoi, trái tim hoặc sao lấp lánh 4 cánh */
  function markShape(ctx, kind, x, y, r, color) {
    ctx.fillStyle = color;
    if (kind === 'heart') {
      heartPath(ctx, x, y + r * 0.08, r * 2.3, r * 2.1);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    if (kind === 'star') {
      var s = r * 1.5;
      ctx.moveTo(x, y - s);
      ctx.quadraticCurveTo(x, y, x + s, y);
      ctx.quadraticCurveTo(x, y, x, y + s);
      ctx.quadraticCurveTo(x, y, x - s, y);
      ctx.quadraticCurveTo(x, y, x, y - s);
    } else {
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  /* ── TUỲ CHỈNH CHỮ (user 2026-10-27 — cùng bộ với màn thông tin) ─────────────────────────────────────
     R.data.textColor[phần] (gói trả phí) · R.data.gap[phần] (đơn vị u) · R.fonts.title / date / parents (photo-player
     fontsFor). CHỈ các cảnh MẶC ĐỊNH của kit đọc mấy thứ này (opening / date / family) — mẫu nào tự vẽ cảnh riêng thì
     cảnh ấy giữ nguyên kiểu của mẫu. */
  function tcCo(R, part) {
    var m = R.data && R.data.textColor;
    return !!(m && m[part]);
  }
  function tcMau(R, part, macDinh) {
    return tcCo(R, part) ? R.data.textColor[part] : macDinh;
  }
  function tcGap(R, part) {
    var g = R.data && R.data.gap;
    var v = g ? Number(g[part]) : 0;
    return isFinite(v) ? v : 0;
  }
  function tcFont(R, part) {
    return (R.fonts && R.fonts[part]) || R.fonts.body;
  }
  /** Chữ dùng màu gradient của mẫu, trừ khi khách đặt màu riêng cho phần đó (thì tô đặc màu ấy). */
  function tcFill(R, part, spec) {
    if (tcCo(R, part)) {
      spec.gradient = false;
      spec.color = R.data.textColor[part];
    }
    return spec;
  }

  // ── Chữ: dựng sẵn thành ảnh, mỗi khung chỉ vẽ lại ảnh đó ─────────────────
  function fontOf(spec, px) {
    return (spec.italic ? 'italic ' : '') + (spec.weight || 400) + ' ' + px.toFixed(2) + 'px ' + spec.font;
  }

  function spacedWidth(g, text, spacing) {
    if (!spacing) return g.measureText(text).width;
    var chars = Array.from(text);
    var w = 0;
    for (var i = 0; i < chars.length; i++) w += g.measureText(chars[i]).width;
    return w + spacing * (chars.length - 1);
  }

  function metalFill(g, stops, top, bottom) {
    var grad = g.createLinearGradient(0, top, 0, bottom);
    stops.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    return grad;
  }

  /** 1 dòng chữ -> { canvas, cx, cy (tâm khối chữ trong canvas), width, height } */
  function lineLayer(spec, T) {
    var text = String(spec.text || '');
    if (spec.upper) text = text.toLocaleUpperCase('vi');
    var g0 = probe();
    var size = spec.size;
    g0.font = fontOf(spec, size);
    var spacing = (spec.spacing || 0) * size;
    var width = spacedWidth(g0, text, spacing);
    if (spec.maxWidth && width > spec.maxWidth) {
      size *= spec.maxWidth / width;
      spacing = (spec.spacing || 0) * size;
      g0.font = fontOf(spec, size);
      width = spacedWidth(g0, text, spacing);
    }
    var m = g0.measureText(text || ' ');
    var ascent = m.actualBoundingBoxAscent || size * 0.75;
    var descent = m.actualBoundingBoxDescent || size * 0.25;
    var left = Math.max(0, m.actualBoundingBoxLeft || 0);
    var right = Math.max(width, (m.actualBoundingBoxRight || 0) + (spacing ? spacing * Array.from(text).length : 0));
    var pad = Math.ceil(size * (spec.halo ? 0.6 : spec.glow ? 0.35 : 0.12) + (spec.outline ? size * spec.outline.width : 0) + (spec.depth ? size * spec.depth.size : 0)) + 2;
    var c = makeCanvas(left + right + pad * 2, ascent + descent + pad * 2);
    var g = c.getContext('2d');
    g.font = fontOf(spec, size);
    g.textBaseline = 'alphabetic';
    g.fillStyle = spec.gradient ? metalFill(g, T.metal, pad, pad + ascent + descent) : (spec.color || T.ink);
    if (spec.glow) {
      // quầng sáng / bóng mềm quanh chữ (mẫu nền tối, nền đỏ)
      g.shadowColor = spec.glow;
      g.shadowBlur = size * 0.2;
    }
    var base = pad + ascent;
    var paint = function (method) {
      var x = pad + left;
      if (spacing) {
        Array.from(text).forEach(function (chr) {
          g[method](chr, x, base);
          x += g.measureText(chr).width + spacing;
        });
      } else {
        g[method](text, x, base);
      }
    };
    if (spec.halo) haloStroke(g, spec.halo, size, paint);
    if (spec.outline) {
      // viền dày quanh chữ kiểu sticker (T.textOutline: { color, width theo cỡ chữ })
      g.save();
      g.strokeStyle = spec.outline.color;
      g.lineWidth = size * spec.outline.width * 2;
      g.lineJoin = 'round';
      paint('strokeText');
      g.restore();
    }
    if (spec.depth) {
      // chữ nổi khối (T.textDepth: { color, size theo cỡ chữ }): các lớp tối dịch xuống từng px rồi mới tô mặt chữ
      var face = g.fillStyle;
      g.fillStyle = spec.depth.color;
      for (var dz = Math.max(1, Math.round(size * spec.depth.size)); dz >= 1; dz--) {
        g.save();
        g.translate(0, dz);
        paint('fillText');
        g.restore();
      }
      g.fillStyle = face;
    }
    paint('fillText');
    return { canvas: c, cx: pad + left + width / 2, cy: pad + (ascent + descent) / 2, width: width, height: ascent + descent };
  }

  /**
   * Nệm tối mềm quanh chữ thường (T.textHalo) — vẫn đọc rõ khi nằm trên dải sao sáng lấp lánh.
   *
   * ⚠️ Phải là BÓNG MỜ chứ không phải VIỀN. Bản cũ kẻ nét dày 16% cỡ chữ nên quanh mỗi chữ hiện một
   *    vành đen sắc cạnh — user báo "chữ có thêm viền đen nữa thì khó nhìn" (2026-10-01). Nay nét mảnh
   *    đi hơn một nửa, bù lại tô 3 lượt để bóng mờ chồng lên nhau dày dần: nhìn ra nệm tối, không ra viền.
   */
  function haloStroke(g, color, size, paint) {
    g.save();
    g.shadowColor = color;
    g.shadowBlur = size * 0.5;
    g.strokeStyle = color;
    g.lineWidth = Math.max(1.5, size * 0.07);
    g.lineJoin = 'round';
    for (var i = 0; i < 3; i++) paint('strokeText');
    g.restore();
  }

  function wrapLines(g, text, maxWidth) {
    var lines = [];
    String(text).split('\n').forEach(function (para) {
      var line = '';
      para.split(' ').forEach(function (word) {
        var test = line ? line + ' ' + word : word;
        if (line && g.measureText(test).width > maxWidth) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      });
      lines.push(line);
    });
    return lines;
  }

  /** Đoạn văn nhiều dòng, căn giữa, tối đa maxLines dòng (dòng cuối thêm "…") */
  function paragraphLayer(spec, T) {
    var g0 = probe();
    g0.font = fontOf(spec, spec.size);
    var lines = wrapLines(g0, spec.text, spec.maxWidth);
    if (lines.length > spec.maxLines) {
      lines = lines.slice(0, spec.maxLines);
      var last = lines[lines.length - 1];
      while (last && g0.measureText(last + '…').width > spec.maxWidth) last = last.slice(0, -1);
      lines[lines.length - 1] = last.replace(/[\s.,;:]+$/, '') + '…';
    }
    var lh = spec.size * (spec.lineHeight || 1.45);
    var pad = Math.ceil(spec.size * (spec.halo ? 0.6 : 0.3));
    var c = makeCanvas(spec.maxWidth + pad * 2, lines.length * lh + pad * 2);
    var g = c.getContext('2d');
    g.font = fontOf(spec, spec.size);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = spec.color || T.ink;
    var paint = function (method) {
      lines.forEach(function (ln, i) { g[method](ln, c.width / 2, pad + lh * (i + 0.5)); });
    };
    if (spec.halo) haloStroke(g, spec.halo, spec.size, paint);
    paint('fillText');
    return { canvas: c, cx: c.width / 2, cy: c.height / 2, width: spec.maxWidth, height: lines.length * lh };
  }

  /** Vẽ lớp chữ, tâm tại (x, y). Đứng yên thì làm tròn toạ độ cho chữ sắc nét. */
  function put(ctx, layer, x, y, alpha, dy) {
    if (!layer || alpha <= 0.004) return;
    ctx.globalAlpha = clamp01(alpha);
    var yy = y - layer.cy + (dy || 0);
    ctx.drawImage(layer.canvas, Math.round(x - layer.cx), dy ? yy : Math.round(yy));
  }

  /** Vệt sáng lướt qua chữ kim loại (k: 0 -> 1) */
  function shine(ctx, R, layer, x, y, alpha, k) {
    if (!layer || k <= 0 || k >= 1 || alpha <= 0.02) return;
    var c = layer.shine || (layer.shine = makeCanvas(layer.canvas.width, layer.canvas.height));
    var g = c.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(layer.canvas, 0, 0);
    g.globalCompositeOperation = 'source-in';
    var bx = lerp(-c.width * 0.25, c.width * 1.25, easeInOut(k));
    var bw = Math.max(c.height * 0.7, c.width * 0.14);
    var grad = g.createLinearGradient(bx - bw, 0, bx + bw, c.height * 0.5);
    grad.addColorStop(0, 'rgba(' + R.T.shine + ', 0)');
    grad.addColorStop(0.5, 'rgba(' + R.T.shine + ', .95)');
    grad.addColorStop(1, 'rgba(' + R.T.shine + ', 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);
    ctx.globalAlpha = clamp01(alpha) * 0.9;
    ctx.drawImage(c, Math.round(x - layer.cx), Math.round(y - layer.cy));
  }

  // ── Hoạ tiết ─────────────────────────────────────────────────────────────
  /** Hai nét nhạt dần từ tâm ra hai bên + hạt trang trí ở giữa */
  function flourish(ctx, R, cx, y, half, alpha, grow) {
    if (alpha <= 0.004 || grow <= 0) return;
    var T = R.T;
    var u = R.u;
    var gap = u * 1.3;
    var len = half * grow;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.lineWidth = Math.max(1, u * 0.08);
    [-1, 1].forEach(function (side) {
      var x1 = cx + side * gap;
      var x2 = cx + side * (gap + len);
      var grad = ctx.createLinearGradient(x1, 0, x2, 0);
      grad.addColorStop(0, 'rgba(' + T.line + ', .85)');
      grad.addColorStop(1, 'rgba(' + T.line + ', 0)');
      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
    });
    markShape(ctx, T.mark, cx, y, u * 0.42 * clamp01(grow * 1.5), T.accent);
    ctx.restore();
  }

  /** Nét ngang hai bên một dòng chữ (dòng tiêu đề) */
  function sideLines(ctx, R, cx, y, half, len, alpha) {
    if (alpha <= 0.004 || len <= 0) return;
    var T = R.T;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.lineWidth = Math.max(1, u * 0.08);
    [-1, 1].forEach(function (side) {
      var x1 = cx + side * half;
      var x2 = cx + side * (half + len);
      var grad = ctx.createLinearGradient(x1, 0, x2, 0);
      grad.addColorStop(0, 'rgba(' + T.line + ', .8)');
      grad.addColorStop(1, 'rgba(' + T.line + ', 0)');
      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
      markShape(ctx, T.mark, x1 - side * u * 0.2, y, u * 0.26, T.accent);
    });
    ctx.restore();
  }

  // ── Khung ảnh ────────────────────────────────────────────────────────────
  /** Ô ảnh trống: nền giấy; ở trang sửa có viền nét đứt + số thứ tự để khách biết thêm ảnh nào vào đâu */
  function drawBlank(ctx, R, x, y, w, h, slot) {
    var T = R.T;
    ctx.fillStyle = T.blank;
    ctx.fillRect(x, y, w, h);
    if (!R.preview || !slot || slot.file) return; // có file = ảnh đang tải
    var u = R.u;
    ctx.save();
    ctx.strokeStyle = 'rgba(' + T.blankLine + ', .5)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    if (ctx.setLineDash) ctx.setLineDash([u * 0.7, u * 0.5]);
    var inset = Math.min(u * 0.8, Math.min(w, h) * 0.06);
    ctx.strokeRect(x + inset, y + inset, w - inset * 2, h - inset * 2);
    if (ctx.setLineDash) ctx.setLineDash([]);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var label = slot.label || 'Ảnh ' + (slot.index + 1);
    if (slot.index >= 0) {
      // chữ số kiểu cũ của font serif có số 3, 5, 7, 9 thò xuống dưới dòng -> nhãn đặt thấp hẳn bên dưới
      var fs = Math.min(w, h) * 0.32;
      ctx.fillStyle = 'rgba(' + T.blankText + ', .78)';
      ctx.font = fontOf({ font: R.fonts.body, weight: 600 }, fs);
      ctx.fillText(String(slot.index + 1), x + w / 2, y + h / 2 - fs * 0.24);
      ctx.font = fontOf({ font: R.fonts.ui, weight: 500 }, Math.max(9, fs * 0.19));
      ctx.fillStyle = 'rgba(' + T.blankLabel + ', .85)';
      ctx.fillText(label, x + w / 2, y + h / 2 + fs * 0.7);
    } else {
      ctx.font = fontOf({ font: R.fonts.ui, weight: 500 }, Math.max(9, Math.min(w, h) * 0.075));
      ctx.fillStyle = 'rgba(' + T.blankLabel + ', .85)';
      ctx.fillText(label, x + w / 2, y + h * 0.78);
    }
    ctx.restore();
  }

  /**
   * Ảnh in có viền và bóng. p: { cx, cy, w, h (phần ảnh), rot, scale, alpha, slot, kb, polaroid (đáy dày) }
   */
  /* CỠ TỪNG TẤM ẢNH (user đặt hàng 2026-11-09, "Nâng cao" ở trang sửa): data.photoEl = { khoá: hệ số }.
     Khoá: số ô ảnh của phần ảnh ("12"), 'groom' / 'bride' (nhân thêm 'couple'), 'story' (mọi ảnh câu chuyện), 'hero'.
     Phóng / thu quanh TÂM của chính tấm ảnh — các hàm vẽ ảnh dùng chung (drawPrint, drawPortrait, photo-sao-chung)
     tự áp; mẫu tự vẽ ảnh riêng thì không theo (lib/photo_templates.php đánh dấu 'perPhoto' => false). */
  function slotKeyOf(slot) {
    if (!slot) return '';
    if (slot.key) return String(slot.key);
    return slot.index != null && slot.index >= 0 ? String(slot.index) : '';
  }
  function photoK(R, key) {
    var m = R && R.data && R.data.photoEl;
    if (!m || !key) return 1;
    var k = Number(m[key]) || 1;
    if (key === 'groom' || key === 'bride') k *= Number(m.couple) || 1;
    return isFinite(k) && k > 0 ? Math.min(1.8, Math.max(0.4, k)) : 1;
  }
  function slotScale(R, slot) { return photoK(R, slotKeyOf(slot)); }

  function drawPrint(ctx, R, p) {
    if (p.alpha <= 0.004) return;
    var T = R.T;
    var u = R.u;
    var b = Math.max(u * 0.45, Math.min(p.w, p.h) * 0.03);
    var bb = p.polaroid ? b * 3.4 : b;
    var fw = p.w + b * 2;
    var fh = p.h + b + bb;
    var x0 = -fw / 2;
    var y0 = -fh / 2;
    var img = R.image(p.slot.file);
    var sc = (p.scale != null ? p.scale : 1) * slotScale(R, p.slot);   // cỡ riêng của tấm ảnh (photoEl)
    ctx.save();
    ctx.translate(p.cx, p.cy);
    if (p.rot) ctx.rotate(p.rot);
    if (sc !== 1) ctx.scale(sc, sc);
    ctx.globalAlpha = clamp01(p.alpha) * T.shadowAlpha;
    ctx.drawImage(R.shadow, x0 - fw * 0.3, y0 - fh * 0.3 + fh * 0.03 + u * 0.3, fw * 1.6, fh * 1.6);
    ctx.globalAlpha = clamp01(p.alpha);
    if (T.printRadius) {
      var rad = T.printRadius * u;
      roundRectPath(ctx, x0, y0, fw, fh, rad);
      ctx.fillStyle = T.paper;
      ctx.fill();
      ctx.save();
      roundRectPath(ctx, x0 + b, y0 + b, p.w, p.h, Math.max(0, rad - b * 0.6));
      ctx.clip();
      if (img) drawCover(ctx, img, x0 + b, y0 + b, p.w, p.h, p.kb);
      else drawBlank(ctx, R, x0 + b, y0 + b, p.w, p.h, p.slot);
      ctx.restore();
      if (T.printDecor) T.printDecor(ctx, R, x0, y0, fw, fh, b);
      roundRectPath(ctx, x0, y0, fw, fh, rad);
      ctx.strokeStyle = T.paperStroke;
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.stroke();
    } else {
      ctx.fillStyle = T.paper;
      ctx.fillRect(x0, y0, fw, fh);
      if (img) drawCover(ctx, img, x0 + b, y0 + b, p.w, p.h, p.kb);
      else drawBlank(ctx, R, x0 + b, y0 + b, p.w, p.h, p.slot);
      if (T.printDecor) T.printDecor(ctx, R, x0, y0, fw, fh, b);
      ctx.strokeStyle = T.paperStroke;
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x0, y0, fw, fh);
    }
    ctx.restore();
  }

  /** Khung ảnh chú rể / cô dâu (vòm, tròn hoặc trái tim theo theme) viền giấy + chỉ mảnh. Không có ảnh: chữ cái đầu của tên. */
  function drawPortrait(ctx, R, cx, cy, w, h, person, kb, alpha) {
    if (alpha <= 0.004) return;
    var pk = photoK(R, person && person.key);   // cỡ riêng ảnh chú rể / cô dâu / nhân vật (photoEl)
    if (pk !== 1) { w *= pk; h *= pk; }
    var T = R.T;
    var shape = T.portrait || 'arch';
    var path = PORTRAIT_PATHS[shape];
    var u = R.u;
    var b = Math.max(u * 0.5, w * 0.035);
    var img = R.image(person.file);
    ctx.save();
    ctx.globalAlpha = clamp01(alpha) * (T.portraitShadowAlpha != null ? T.portraitShadowAlpha : 0.55);
    if (shape === 'arch' || shape === 'lancet' || shape === 'rect') ctx.drawImage(R.shadow, cx - w * 0.8, cy - h * 0.8 + h * 0.035, w * 1.6, h * 1.6);
    else ctx.drawImage(R.roundShadow, cx - w * 0.72, cy - h * 0.72 + h * 0.04, w * 1.44, h * 1.44);
    ctx.globalAlpha = clamp01(alpha);
    path(ctx, cx, cy, w + u * 1.8, h + u * 1.8);
    ctx.strokeStyle = 'rgba(' + T.line + ', .6)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.stroke();
    path(ctx, cx, cy, w, h);
    ctx.fillStyle = T.paper;
    ctx.fill();
    var iw = w - b * 2;
    var ih = h - b * 2;
    path(ctx, cx, cy, iw, ih);
    ctx.save();
    ctx.clip();
    if (img) {
      drawCover(ctx, img, cx - iw / 2, cy - ih / 2, iw, ih, kb);
    } else {
      ctx.fillStyle = T.blank;
      ctx.fillRect(cx - iw / 2, cy - ih / 2, iw, ih);
      if (!person.file) {
        var mono = initial(person.name);
        if (mono) {
          ctx.font = fontOf({ font: R.fonts.name }, iw * 0.46);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'rgba(' + T.line + ', .7)';
          ctx.fillText(mono, cx, cy);
        }
      }
    }
    ctx.restore();
    if (!img && !person.file && R.preview) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = fontOf({ font: R.fonts.ui, weight: 500 }, Math.max(9, iw * 0.075));
      ctx.fillStyle = 'rgba(' + T.blankLabel + ', .85)';
      ctx.fillText(person.label, cx, cy + ih * (shape === 'heart' ? 0.2 : 0.36));
    }
    if (T.portraitDecor) T.portraitDecor(ctx, R, cx, cy, w, h, alpha);
    ctx.restore();
  }

  /** Xếp dọc các dòng chữ quanh tâm centerY, mỗi dòng hiện lần lượt */
  function stack(ctx, R, parts, x, centerY, lt, delay, out, width) {
    var total = 0;
    parts.forEach(function (p, i) {
      total += (p.layer ? p.layer.height : p.height) + (i < parts.length - 1 ? p.gap : 0);
    });
    var y = centerY - total / 2;
    parts.forEach(function (p, i) {
      var h = p.layer ? p.layer.height : p.height;
      var e = enter(lt, delay + i * 0.22, 1.2);
      var mid = y + h / 2;
      if (p.layer) put(ctx, p.layer, x, mid, e * out * (p.alpha == null ? 1 : p.alpha), (1 - e) * R.u * 1.4);
      else flourish(ctx, R, x, mid, Math.min(width * 0.22, R.u * 8), e * out, e);
      y += h + p.gap;
    });
  }

  // ── Lớp phủ theo kích thước khung ────────────────────────────────────────
  /** Viền mờ cho ảnh tràn màn hình: nhạt quanh mép, đậm dần ở đáy để tên cô dâu chú rể dễ đọc */
  function buildVignette(R) {
    var W = R.W;
    var H = R.H;
    var col = R.T.vignette;
    var c = makeCanvas(W, H);
    var g = c.getContext('2d');
    var rad = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.32, W / 2, H * 0.45, Math.hypot(W, H) * 0.6);
    rad.addColorStop(0, 'rgba(' + col + ', 0)');
    rad.addColorStop(1, 'rgba(' + col + ', .6)');
    g.fillStyle = rad;
    g.fillRect(0, 0, W, H);
    var lin = g.createLinearGradient(0, H * 0.6, 0, H);
    lin.addColorStop(0, 'rgba(' + col + ', 0)');
    lin.addColorStop(0.6, 'rgba(' + col + ', .8)');
    lin.addColorStop(1, 'rgba(' + col + ', .92)');
    g.fillStyle = lin;
    g.fillRect(0, H * 0.6, W, H * 0.4);
    return c;
  }

  /** Lớp phủ đậm ở giữa, nhạt dần ra mép (cảnh cảm ơn có ảnh mờ phía sau) */
  function buildWash(R) {
    var W = R.W;
    var H = R.H;
    var col = R.T.wash;
    var c = makeCanvas(W, H);
    var g = c.getContext('2d');
    var rad = g.createRadialGradient(W / 2, H * 0.52, 0, W / 2, H * 0.52, Math.hypot(W, H) * 0.55);
    rad.addColorStop(0, 'rgba(' + col + ', .9)');
    rad.addColorStop(0.55, 'rgba(' + col + ', .72)');
    rad.addColorStop(1, 'rgba(' + col + ', .25)');
    g.fillStyle = rad;
    g.fillRect(0, 0, W, H);
    return c;
  }

  // ── Bố cục phần ảnh ──────────────────────────────────────────────────────
  var COLLAGE = {
    4: {
      land: [[0.31, 0.3, -0.08], [0.68, 0.31, 0.06], [0.33, 0.72, 0.05], [0.7, 0.71, -0.07]],
      port: [[0.31, 0.23, -0.09], [0.69, 0.36, 0.07], [0.31, 0.62, 0.06], [0.68, 0.78, -0.08]],
      landBox: [0.3, 0.37],
      portBox: [0.52, 0.27]
    },
    5: {
      land: [[0.19, 0.32, -0.11], [0.5, 0.27, 0.04], [0.81, 0.34, -0.06], [0.33, 0.72, 0.08], [0.67, 0.71, -0.05]],
      port: [[0.3, 0.17, -0.08], [0.7, 0.3, 0.06], [0.31, 0.5, 0.07], [0.69, 0.65, -0.07], [0.36, 0.83, 0.05]],
      landBox: [0.27, 0.37],
      portBox: [0.48, 0.21]
    }
  };

  function collage(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var n = s.slots.length;
    var def = COLLAGE[n >= 5 ? 5 : 4];
    var spots = P ? def.port : def.land;
    var box = P ? def.portBox : def.landBox;
    s.slots.forEach(function (slot, i) {
      var spot = spots[i % spots.length];
      var b = fit(aspectFor(slot.photo, P ? 1 : 0.85), W * box[0], H * box[1]);
      var delay = 0.15 + i * 0.45;
      var e = enter(lt, delay, 0.9);
      var fade = smooth((lt - delay) / 0.35);
      var out = leave(lt, dur, 0.8, (n - 1 - i) * 0.09);
      var cx = clamp(W * spot[0], b.w / 2 + u * 3.5, W - b.w / 2 - u * 3.5);
      var cy = clamp(H * spot[1], b.h / 2 + u * 4.5, H - b.h / 2 - u * 5.5);
      drawPrint(ctx, R, {
        cx: cx, cy: cy + (1 - out) * u * 3, w: b.w, h: b.h,
        rot: spot[2] + (1 - e) * (i % 2 ? 0.12 : -0.12), scale: lerp(1.28, 1, e),
        alpha: fade * out, slot: slot, polaroid: true, kb: kenBurns(slot.index, lt, dur, 0.06)
      });
    });
  }

  var LAYOUTS = {
    single: function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = fit(aspectFor(slot.photo, P ? 0.8 : 1.5), W * (P ? 0.84 : 0.64), H * (P ? 0.6 : 0.76));
      var e = enter(lt, 0.1, 1.5);
      var out = leave(lt, dur, 1.0);
      var rot = (hash(slot.index + 1) - 0.5) * 0.05;
      drawPrint(ctx, R, {
        cx: W / 2, cy: H * 0.5 + (1 - e) * u * 4 - (1 - out) * u * 2, w: box.w, h: box.h,
        rot: rot + (1 - e) * 0.05, scale: lerp(0.92, 1, e) + (1 - out) * 0.02,
        alpha: Math.min(1, e * 1.3) * out, slot: slot, kb: kenBurns(slot.index, lt, dur, 0.1)
      });
    },

    full: function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var img = R.image(slot.file);
      var reveal = easeInOut(lt / 1.6);
      var out = leave(lt, dur, 1.1);
      var radius = reveal * Math.hypot(W, H) * 0.52;
      if (radius <= 0 || out <= 0.004) return;
      ctx.save();
      ctx.globalAlpha = out;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, radius, 0, TAU);
      ctx.clip();
      if (img) drawCover(ctx, img, 0, 0, W, H, kenBurns(slot.index + 5, lt, dur, 0.12));
      else drawBlank(ctx, R, 0, 0, W, H, slot);
      ctx.drawImage(R.vignette, 0, 0);
      ctx.restore();
      if (reveal < 1) {
        ctx.globalAlpha = (1 - reveal) * 0.8 * out;
        ctx.strokeStyle = R.T.paper;
        ctx.lineWidth = u * 1.4;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, radius, 0, TAU);
        ctx.stroke();
      }
      var names = coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.4, 1.4);
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 5 : 4.6), gradient: true, maxWidth: W * 0.8 });
        put(ctx, cap, W / 2, H * (P ? 0.88 : 0.865), en * out, (1 - en) * u * 1.4);
      }
    },

    pair: function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var gap = u * (P ? 3.2 : 3.6);
      var boxes = s.slots.map(function (slot) {
        return fit(aspectFor(slot.photo, P ? 1.4 : 0.8), W * (P ? 0.78 : 0.41), H * (P ? 0.4 : 0.68));
      });
      var sum = boxes.reduce(function (a, b) { return a + (P ? b.h : b.w); }, 0) + gap * (boxes.length - 1);
      var pos = (P ? H : W) / 2 - sum / 2;
      s.slots.forEach(function (slot, i) {
        var b = boxes[i];
        var sign = i ? 1 : -1;
        var e = enter(lt, 0.15 + i * 0.35, 1.4);
        var out = leave(lt, dur, 0.95, (1 - i) * 0.12);
        var along = pos + (P ? b.h : b.w) / 2;
        pos += (P ? b.h : b.w) + gap;
        drawPrint(ctx, R, {
          cx: P ? W / 2 + sign * u * 2.4 : along + (1 - e) * sign * u * 10,
          cy: P ? along + (1 - e) * sign * u * 8 : H / 2 + sign * u * 2,
          w: b.w, h: b.h, rot: sign * 0.03 + (1 - e) * sign * 0.06,
          alpha: Math.min(1, e * 1.4) * out, slot: slot, kb: kenBurns(slot.index, lt, dur, 0.08)
        });
      });
    },

    trio: function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var main = s.slots[0];
      var spots = P ? [[0.3, 0.19, -0.08], [0.7, 0.82, 0.07]] : [[0.2, 0.52, -0.1], [0.8, 0.48, 0.09]];
      s.slots.slice(1).forEach(function (slot, i) {
        var b = fit(aspectFor(slot.photo, P ? 1.3 : 0.8), W * (P ? 0.5 : 0.28), H * (P ? 0.25 : 0.52));
        var e = enter(lt, 0.1 + i * 0.3, 1.3);
        var out = leave(lt, dur, 0.9, 0.15);
        var cx = clamp(W * spots[i][0], b.w / 2 + u * 3.5, W - b.w / 2 - u * 3.5);
        var cy = clamp(H * spots[i][1], b.h / 2 + u * 3.5, H - b.h / 2 - u * 3.5);
        drawPrint(ctx, R, {
          cx: cx, cy: cy + (1 - e) * u * 8, w: b.w, h: b.h, rot: spots[i][2] * (2 - e),
          alpha: Math.min(1, e * 1.4) * out, slot: slot, kb: kenBurns(slot.index, lt, dur, 0.08)
        });
      });
      var mb = fit(aspectFor(main.photo, P ? 0.8 : 1.45), W * (P ? 0.72 : 0.44), H * (P ? 0.42 : 0.74));
      var em = enter(lt, 0.7, 1.4);
      var outm = leave(lt, dur, 1.0);
      drawPrint(ctx, R, {
        cx: W / 2, cy: H / 2 + (1 - em) * u * 3, w: mb.w, h: mb.h, rot: 0.012, scale: lerp(0.9, 1, em),
        alpha: Math.min(1, em * 1.4) * outm, slot: main, kb: kenBurns(main.index, lt, dur, 0.1)
      });
    },

    collage4: collage,
    collage5: collage,

    film: function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var gap = u * 2.8;
      var e = enter(lt, 0, 1.2);
      var out = leave(lt, dur, 1.0);
      var k = easeInOut(lt / dur);
      var sizes = s.slots.map(function (slot) {
        var asp = aspectFor(slot.photo, P ? 1.4 : 0.8);
        return P ? { w: W * 0.6, h: W * 0.6 / asp } : { w: H * 0.46 * asp, h: H * 0.46 };
      });
      var span = P ? H : W;
      var total = sizes.reduce(function (a, b) { return a + (P ? b.h : b.w); }, 0) + gap * (sizes.length - 1);
      var pos = total > span * 0.88 ? lerp(span * 0.07, span * 0.93 - total, k) : (span - total) / 2 + lerp(u * 5, -u * 5, k);

      // hai đường chỉ mảnh chạy dọc dải ảnh, nằm trong khung viền
      ctx.save();
      ctx.globalAlpha = e * out * 0.3;
      ctx.fillStyle = R.T.accent;
      var thick = Math.max(1, u * 0.07);
      var inset = u * 2.2;
      if (P) {
        var hw = W * 0.3 + u * 3.4;
        ctx.fillRect(W / 2 - hw, inset, thick, H - inset * 2);
        ctx.fillRect(W / 2 + hw, inset, thick, H - inset * 2);
      } else {
        var hh = H * 0.23 + u * 3.4;
        ctx.fillRect(inset, H / 2 - hh, W - inset * 2, thick);
        ctx.fillRect(inset, H / 2 + hh, W - inset * 2, thick);
      }
      ctx.restore();

      s.slots.forEach(function (slot, i) {
        var sz = sizes[i];
        var length = P ? sz.h : sz.w;
        var along = pos + length / 2;
        pos += length + gap;
        if (along + length < -span * 0.1 || along - length > span * 1.1) return;
        var ei = enter(lt, 0.1 + i * 0.12, 1.0);
        var wob = i % 2 ? 1 : -1;
        drawPrint(ctx, R, {
          cx: P ? W / 2 + wob * u * 1.6 : along,
          cy: P ? along : H / 2 + wob * u * 1.8 + (1 - ei) * u * 4,
          w: sz.w, h: sz.h, rot: wob * 0.018,
          alpha: Math.min(1, ei * 1.4) * out, slot: slot, kb: kenBurns(slot.index, lt, dur, 0.05)
        });
      });
    }
  };

  /* Cảnh nào thuộc "phần" nào của trang sửa — để áp đúng cỡ chữ khách đặt cho phần đó (data.textScale).
     Hai cảnh storyTitle + story cùng thuộc phần "Câu chuyện"; các cảnh ẢNH không có chữ nên không nằm đây. */
  /* ── TÊN CHÍNH và NHÃN của từng hạng mục ───────────────────────────────────────────────────
     ⚠️ ĐỪNG viết `d.kind === 'birthday' ? A : B` trong cảnh nữa. Cách ấy chỉ đúng khi có đúng hai
     hạng mục: thêm hạng mục thứ ba trở đi là mọi dòng kiểu đó âm thầm trả nhãn của ĐÁM CƯỚI mà
     không nổ lỗi nào — slide CÔNG TY vì thế đang đề "Câu chuyện tình yêu" (phát hiện 2026-10-05).
     Thêm hạng mục mới thì thêm một dòng vào bảng này, không sửa cảnh. */
  var KIND_TEXT = {
    wedding:  { party: 'Lễ thành hôn',        wishKick: 'Lời chúc',            story: 'Câu chuyện tình yêu', dateKick: 'Ngày cưới',   placeKick: 'Địa điểm' },
    birthday: { party: 'Tiệc mừng sinh nhật', wishKick: 'Lời chúc',            story: 'Dòng thời gian',      dateKick: 'Ngày tiệc',   placeKick: 'Địa điểm' },
    company:  { party: 'Sự kiện công ty',     wishKick: 'Thông điệp',          story: 'Chặng đường',         dateKick: 'Ngày tổ chức', placeKick: 'Địa điểm' },
    house:    { party: 'Tiệc mừng tân gia',   wishKick: 'Trân trọng kính mời', story: 'Ngôi nhà của chúng tôi', dateKick: 'Ngày tân gia', placeKick: 'Nhà mới' },
    service:  { party: '',                    wishKick: 'Ưu đãi',              story: 'Về chúng tôi',        dateKick: '',            placeKick: 'Địa chỉ' }
  };

  /** Một nhãn của hạng mục; hạng mục lạ rơi về đám cưới để màn hình không bao giờ trống chữ. */
  function kindWord(d, key) {
    var row = KIND_TEXT[(d && d.kind) || 'wedding'] || KIND_TEXT.wedding;
    return row[key] != null ? row[key] : KIND_TEXT.wedding[key];
  }

  /** Tên chính của slide — mỗi hạng mục lấy từ một trường khác nhau. */
  function mainName(d) {
    if (!d) return '';
    if (d.kind === 'birthday') return d.name || '';
    if (d.kind === 'house') return d.host || '';
    if (d.kind === 'service') return d.brand || '';
    if (d.kind === 'company') return d.company || '';
    return coupleNames(d);
  }

  /** Đoạn chữ của cảnh “Lời chúc / Trân trọng kính mời / Ưu đãi” — mỗi hạng mục một trường khác.
      ⚠️ Cảnh `bdWish` dùng chung cho sinh nhật (wish), tân gia (wish) và DỊCH VỤ (offer). Quên nhánh
      dịch vụ thì R.paragraph nhận undefined rồi vẽ thẳng chữ “undefined” lên slide — user đã báo đúng
      lỗi này một lần ở bảng thứ tự cảnh, lần này nó nằm giữa màn hình (tìm ra 2026-10-05). */
  function wishText(d) {
    if (!d) return '';
    return (d.kind === 'service' ? d.offer : d.wish) || '';
  }

  /** Ô placeholder tương ứng với đoạn chữ ở trên (trang sửa tô mờ khi khách chưa điền). */
  function wishKey(d) {
    return d && d.kind === 'service' ? 'offer' : 'wish';
  }

  /** Dòng phụ ngay dưới tên chính ở cảnh mở đầu: CÔNG TY là tên sự kiện, DỊCH VỤ là KHẨU HIỆU.
      ⚠️ Khẩu hiệu trước đây CHỈ được vẽ ở cảnh `coMessage`, mà vòng chiếu của dịch vụ không có
      cảnh ấy (xem blocks.* trong album-data.js) — khách gõ vào thì lưu được nhưng KHÔNG CHỖ NÀO
      hiện ra (user báo 2026-10-05). Ô "Khẩu hiệu" nằm ngay dưới "Tên thương hiệu" trong cùng thẻ
      svOpening nên khách chờ thấy nó Ở ĐÂY; màn hình thông tin của dịch vụ cũng đặt đúng chỗ này
      (scenes.js::svName). */
  function subLine(d) {
    if (!d) return '';
    return (d.kind === 'service' ? d.slogan : d.event) || '';
  }

  /** Ô placeholder tương ứng với tên chính (trang sửa tô mờ khi khách chưa điền). */
  function mainNameKey(d) {
    if (!d) return 'groom';
    if (d.kind === 'birthday') return 'name';
    if (d.kind === 'house') return 'host';
    if (d.kind === 'service') return 'brand';
    if (d.kind === 'company') return 'company';
    return 'groom';
  }

  /** Hệ số cỡ ảnh của một phần ảnh: cỡ chung × cỡ riêng, kẹp 0,5…1,6 (mỗi số đã được normalize kẹp 0,7…1,3). */
  function photoSizeOf(data, seg) {
    if (!data) return 1;
    var all = Number(data.photoSize) || 1;
    var own = (data.segSize && Number(data.segSize[seg])) || 1;
    var k = all * own;
    return isFinite(k) && k > 0 ? Math.min(1.6, Math.max(0.5, k)) : 1;
  }

  /**
   * Vẽ thứ PHỦ CẢ MÀN trong cảnh phần ảnh (ảnh nền phóng to, màn tối…) mà không bị co giãn theo cỡ ảnh:
   * gỡ lại phép phóng quanh tâm của draw(). Không có cỡ ảnh (R.photoK = 1) thì gọi thẳng fn.
   */
  function fullScreen(ctx, R, fn) {
    var k = R.photoK || 1;
    if (k === 1) return fn();
    ctx.save();
    ctx.translate(R.W / 2, R.H / 2);
    ctx.scale(1 / k, 1 / k);
    ctx.translate(-R.W / 2, -R.H / 2);
    try { return fn(); } finally { ctx.restore(); }
  }

  var SCENE_PART = {
    opening: 'opening', couple: 'couple', storyTitle: 'story', story: 'story',
    date: 'date', family: 'family', thanks: 'thanks',
    // Hang muc SINH NHAT (user mo rong 2026-10-02)
    bdOpening: 'bdOpening', bdHero: 'bdHero', bdParty: 'bdParty', bdWish: 'bdWish',
    // Hang muc CONG TY (user dat hang 2026-10-03)
    coOpening: 'coOpening', coMessage: 'coMessage', coStats: 'coStats', coAward: 'coAward', coGoal: 'coGoal',
    // Hang muc TAN GIA + GIOI THIEU DICH VU (user dat hang 2026-10-05)
    hsOpening: 'hsOpening', hsHero: 'hsHero', hsParty: 'hsParty', hsInvite: 'hsInvite',
    svOpening: 'svOpening', svList: 'svList', svOffer: 'svOffer', svContact: 'svContact'
  };

  // ── Cảnh ─────────────────────────────────────────────────────────────────
  var SCENES = {
    opening: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.1);
      var lift = -(1 - out) * u * 1.6;
      var cx = W / 2;
      var Y = P ? [0.31, 0.415, 0.5, 0.585, 0.685, 0.735] : [0.235, 0.4, 0.53, 0.655, 0.775, 0.83];
      /* GIÃN KHOẢNG CÁCH (user đặt hàng 2026-10-13): kéo giãn quanh TÂM MÀN nên cả cụm vẫn cân
         giữa, chỉ thưa hoặc khít hơn. Kẹp hai đầu để dòng trên cùng không trôi khỏi màn. */
      var kGap = gapOf(d);
      if (kGap !== 1) {
        Y = Y.map(function (y) { return clamp(0.5 + (y - 0.5) * kGap, 0.06, 0.94); });
      }
      var keys = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];

      /* Logo lồng chữ cái — ba trong bốn vị trí nằm ở cảnh này (vị trí 'gc' vẽ ở draw(), mọi cảnh).
         Tính TRƯỚC khi xếp chỗ: vị trí 'amp' thay dấu & nên bề ngang của nó ăn vào phép chia chỗ
         của bố cục tên nằm ngang. */
      var mono = monoOpts(R, u * (d.mono === 'amp' ? 5.6 : d.mono === 'dt' ? 4.6 : 6));
      var monoW = mono ? SlideMonogram.measure(ctx, mono).w : 0;

      /* Bố cục tên: xếp DỌC (mặc định) hay nằm NGANG trên một hàng — khách chọn, gói trả phí (d.nameRow).
         Hàng ngang phải tự thu cỡ chữ: hai cái tên cộng dấu & nằm cùng một dòng nên dài gấp đôi, để nguyên
         cỡ của bố cục dọc thì tên dài tràn ra khỏi màn. Khổ dọc hẹp nên thu mạnh tay hơn.
         ⚠️ Đo chữ ở ĐÂY, trước cả tiêu đề: phải biết chữ cao bao nhiêu mới tính được phần hụt `dy`
            bên dưới, mà `dy` thì tiêu đề cũng cần. */
      var row = !!d.nameRow;
      var nameSize = u * (row ? (P ? 5 : 5.6) : (P ? 8.8 : 7.8));
      var ampSize = u * (row ? 3.4 : 4.6);
      var wide = row ? W * (P ? 0.4 : 0.38) : W * 0.84;
      var n1 = R.text(tcFill(R, 'name', { el: 'nameA', text: d[keys[0]], font: R.fonts.name, size: nameSize, gradient: true, maxWidth: wide }));
      var n2 = R.text(tcFill(R, 'name', { el: 'nameB', text: d[keys[1]], font: R.fonts.name, size: nameSize, gradient: true, maxWidth: wide }));
      var amp = R.text({ el: 'amp', text: '&', font: R.fonts.name, size: ampSize, color: tcMau(R, 'name', T.accent) });
      // Khoảng cách riêng từng dòng (miễn phí, 2026-10-27) — CỘNG THÊM sau hệ số giãn chung openGap
      var gK = tcGap(R, 'kicker') * u;
      var gD = tcGap(R, 'date') * u;
      var gL = tcGap(R, 'logo') * u;

      /* ⚠️ NẰM NGANG thì hai dòng tên + dấu & dồn lại còn MỘT dòng, cụm chữ hụt mất chừng này:
            khoảng tên1→tên2 của bố cục dọc, CỘNG phần chữ thấp đi vì cỡ nhỏ hơn.
         Không bù thì hoa văn và ngày cưới đứng nguyên chỗ cũ, cách tên tới 25% chiều cao màn ở khổ
         ngang, 27% ở khổ dọc (đo được, scratchpad/do-bo-cuc-ten.js) — user báo "ngày cưới xa tên
         quá" 2026-10-09. Bù bằng cách kéo nửa TRÊN xuống và nửa DƯỚI lên, mỗi bên `dy`: khe về lại
         như bố cục dọc mà cả cụm vẫn cân giữa màn. */
      var dy = 0;
      if (row) {
        var tyLe = (P ? 8.8 : 7.8) / (P ? 5 : 5.6);   // cỡ chữ bố cục dọc / bố cục ngang
        dy = (H * (Y[3] - Y[1]) + n1.height * (tyLe - 1)) / 2;
      }

      if (d.title) {
        var ek = enter(lt, 0.25, 1.3);
        var kick = R.text({ el: 'kicker', text: d.title, font: tcFont(R, 'title'), size: u * 1.5, weight: 600, spacing: 0.32, upper: true, color: tcMau(R, 'kicker', T.accentDeep), maxWidth: W * (P ? 0.66 : 0.46) });
        var yKick = H * Y[0] + dy - gK;
        put(ctx, kick, cx, yKick, ek * out, lift + (1 - ek) * u * 0.8);
        sideLines(ctx, R, cx, yKick + lift, kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.5) / 1.5), ek * out);
        if (mono && d.mono === 'tt') {
          var em = enter(lt, 0.05, 1.3);
          // Khoảng trống trên dòng tiêu đề: từ mép trên màn tới đỉnh chữ "LỄ THÀNH HÔN"
          var topEnd = yKick - kick.height / 2 - u * 1.1 - gL;
          var mtt = fitMono(mono, Math.max(u * 2, topEnd - H * 0.045));
          SlideMonogram.draw(ctx, cx, topEnd - mtt.px * MONO_H * 0.5 + lift + (1 - em) * u * 1.6,
            Object.assign({}, mtt, { alpha: em * out }));
        }
      } else if (mono && d.mono === 'tt') {
        var em0 = enter(lt, 0.05, 1.3);
        SlideMonogram.draw(ctx, cx, H * Y[0] + dy - gK - gL + lift + (1 - em0) * u * 1.6, Object.assign({}, mono, { alpha: em0 * out }));
      }

      var e1 = enter(lt, 0.75, 1.6);
      var ea = enter(lt, 1.15, 1.4);
      var e2 = enter(lt, 1.45, 1.6);
      var a1 = e1 * out * (ph[keys[0]] ? 0.45 : 1);
      var a2 = e2 * out * (ph[keys[1]] ? 0.45 : 1);
      var y1 = H * Y[1];
      var x1 = cx;
      var y2 = H * Y[3];
      var x2 = cx;
      var xAmp = cx;
      var yAmp = H * Y[2];
      if (row) {
        /* Cả cụm "tên & tên" căn giữa màn: đo bề ngang THẬT của từng tên rồi chia chỗ.
           ⚠️ Dấu & phải đặt ở giữa HAI TÊN, không phải giữa màn: hai tên dài ngắn khác nhau thì
           hai chỗ đó lệch nhau, và & dính luôn vào tên dài hơn. */
        var gap = u * 2.4;
        // Logo thay dấu & thì chia chỗ theo BỀ NGANG CỦA LOGO, không phải của dấu &
        var midW = (mono && d.mono === 'amp') ? monoW : amp.width;
        if (d.ampGiua) {
          /* CĂN & VÀO CHÍNH GIỮA (user 2026-11-13): dấu & ở đúng tâm màn, hai tên bám hai bên nó — tên dài ngắn
             khác nhau thì cả cụm lệch đi một chút chứ & không trôi về phía tên ngắn. Mỗi tên tối đa ~0.38 W nên
             không tràn mép màn. */
          xAmp = cx;
          x1 = cx - midW / 2 - gap - n1.width / 2;
          x2 = cx + midW / 2 + gap + n2.width / 2;
        } else {
          var total = n1.width + midW + n2.width + gap * 2;
          var left = cx - total / 2;
          x1 = left + n1.width / 2;
          xAmp = left + n1.width + gap + midW / 2;
          x2 = left + total - n2.width / 2;
        }
        /* Một dòng tên đặt vào ĐÚNG CHỖ dòng tên đầu rồi dịch xuống `dy` — hoá ra nằm giữa
           khoảng mà hai dòng tên cũ chiếm, chứ không phải một con số đoán bừa như trước. */
        y1 = y2 = yAmp = H * Y[1] + dy;
      }
      put(ctx, n1, x1, y1, a1, lift + (1 - e1) * u * 2.4);
      if (mono && d.mono === 'amp') {
        /* Thu cỡ cho vừa KHE giữa hai tên (bố cục dọc) hay vừa chiều cao một tên (bố cục ngang).
           Không thu thì kéo cỡ lên là logo đè chồng lên chính tên cô dâu chú rể. */
        var ampH = row ? n1.height * 1.15 : (y2 - n2.height / 2) - (y1 + n1.height / 2) + u * 1.2;
        var mam = fitMono(mono, ampH);
        SlideMonogram.draw(ctx, xAmp, yAmp + lift + (1 - ea) * u * (row ? 0.8 : 1.6), Object.assign({}, mam, { alpha: ea * out }));
      } else {
        put(ctx, amp, xAmp, yAmp, ea * out, lift + (1 - ea) * u * (row ? 0.8 : 1.6));
      }
      put(ctx, n2, x2, y2, a2, lift + (1 - e2) * u * 2.4);
      if (!lift) {
        shine(ctx, R, n1, x1, y1, a1, (lt - 3) / 1.6);
        shine(ctx, R, n2, x2, y2, a2, (lt - 3.3) / 1.6);
      }

      var ef = enter(lt, 2, 1.4);
      flourish(ctx, R, cx, H * Y[4] - dy + gD + lift, u * (P ? 9 : 12), ef * out, ef);
      var date = root.SlideWedding && root.SlideWedding.describeDate(d.date, false);
      var yDate = H * Y[5] - dy + gD;
      var dateBottom = yDate;
      if (date) {
        var ed = enter(lt, 2.3, 1.4);
        var dl = R.text({ el: 'date', text: date.short, font: tcFont(R, 'date'), size: u * 2.3, weight: 500, spacing: 0.12, color: tcMau(R, 'date', T.inkSoft) });
        put(ctx, dl, cx, yDate, ed * out * (ph.date ? 0.45 : 1), lift + (1 - ed) * u);
        dateBottom = yDate + dl.height / 2;
      }
      /* Logo đóng ở CHÂN cảnh, DƯỚI dòng ngày cưới — đúng như nhãn user đã chọn.
         Chỗ này rộng hơn khe trên dòng ngày nhiều, kéo cỡ to vẫn đủ chỗ. */
      if (mono && d.mono === 'dt') {
        var emd = enter(lt, 2.4, 1.4);
        var dt0 = dateBottom + u * 1.4 + gL;
        var dt1 = H * 0.965;
        var mdt = fitMono(mono, dt1 - dt0);
        SlideMonogram.draw(ctx, cx, (dt0 + dt1) / 2 + lift + (1 - emd) * u, Object.assign({}, mdt, { alpha: emd * out }));
      }
    },

    couple: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.1);
      var people = [
        { key: 'groom', role: 'Chú rể', name: d.groom, file: slotSrc(d, 'groomPhoto', d.groomPhoto), label: 'Ảnh chú rể' },
        { key: 'bride', role: 'Cô dâu', name: d.bride, file: slotSrc(d, 'bridePhoto', d.bridePhoto), label: 'Ảnh cô dâu' }
      ];
      if (d.brideFirst) people.reverse();

      // Ngang: 2 khung cạnh nhau, tên bên dưới. Dọc: 2 hàng, khung và tên đổi bên so le.
      var shape = T.portrait || 'arch';
      var dims = PORTRAIT_DIMS[shape] || PORTRAIT_DIMS.arch;
      // khung tròn / tim / sticker ở bố cục dọc: tên lùi ra mép và hẹp lại để không chạm khung
      var round = P && !dims.tall;
      var fw = P ? W * 0.42 * dims.port : H * 0.4 * dims.land;
      var fh = fw * dims.ratio;
      people.forEach(function (p, i) {
        var e = enter(lt, 0.3 + i * 0.35, 1.4);
        var er = enter(lt, 0.95 + i * 0.35, 1.2);
        var fx, fy, tx, ty;
        if (P) {
          fy = H * (i ? 0.71 : 0.29);
          fx = W * (i ? 0.69 : 0.31);
          tx = W * (i ? (round ? 0.245 : 0.27) : (round ? 0.755 : 0.73));
          ty = fy;
        } else {
          fx = W * (i ? 0.7 : 0.3);
          fy = H * 0.4;
          tx = fx;
          ty = fy + fh / 2 + u * 7.1;
        }
        drawPortrait(ctx, R, fx, fy + (1 - e) * u * 4 - (1 - out) * u * 1.5, fw, fh, p, kenBurns(i + 11, lt, dur, 0.08), e * out);
        var role = R.text({ el: 'role', text: p.role, font: R.fonts.body, size: u * 1.25, weight: 600, spacing: 0.3, upper: true, color: T.accentDeep });
        var name = R.text({ el: 'name', text: p.name, font: R.fonts.name, size: u * (P ? 5.2 : 5), gradient: true, maxWidth: P ? W * (round ? 0.36 : 0.4) : W * 0.34 });
        put(ctx, role, tx, ty - u * 2.6, er * out, (1 - er) * u);
        put(ctx, name, tx, ty + u * 2.1, er * out * (ph[p.key] ? 0.45 : 1), (1 - er) * u * 1.6);
      });

      var ea = enter(lt, 1.5, 1.3);
      var amp = R.text({ el: 'amp', text: '&', font: R.fonts.name, size: u * 5.6, color: T.accent });
      var ay = P ? H * 0.5 : H * 0.4;
      put(ctx, amp, W / 2, ay, ea * out);
      ctx.globalAlpha = ea * out * 0.55;
      ctx.fillStyle = T.accent;
      var line = u * (P ? 4 : 6) * ea;
      var thick = Math.max(1, u * 0.08);
      if (P) {
        ctx.fillRect(W / 2 - u * 4 - line, ay, line, thick);
        ctx.fillRect(W / 2 + u * 4, ay, line, thick);
      } else {
        ctx.fillRect(W / 2, ay - u * 4.2 - line, thick, line);
        ctx.fillRect(W / 2, ay + u * 4.2, thick, line);
      }
    },

    storyTitle: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.0);
      var e = enter(lt, 0.2, 1.6);
      var es = enter(lt, 0.9, 1.3);
      var y = H * 0.46;
      /* Tên phần phải theo HẠNG MỤC: slide sinh nhật mà đề "Câu chuyện tình yêu" là sai hẳn
         (đúng tên phần ở trang sửa là "Dòng thời gian"). */
      var headline = kindWord(d, 'story');
      var title = R.text({ el: 'title', text: headline, font: R.fonts.name, size: u * (P ? 7.6 : 7), gradient: true, maxWidth: W * 0.86 });
      put(ctx, title, W / 2, y, e * out, (1 - e) * u * 2 - (1 - out) * u);
      if (out >= 1) shine(ctx, R, title, W / 2, y, e, (lt - 1.8) / 1.5);
      flourish(ctx, R, W / 2, y - title.height / 2 - u * 3.2, u * 10, es * out, es);
      var names = coupleNames(d);
      if (names) {
        var sub = R.text({ el: 'sub', text: names, font: R.fonts.body, size: u * 2.4, italic: true, weight: 500, color: T.inkSoft, maxWidth: W * 0.8 });
        put(ctx, sub, W / 2, y + title.height / 2 + u * 4.2, es * out, (1 - es) * u);
      }
    },

    story: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var item = s.item;
      var out = leave(lt, dur, 1.0);
      var side = s.index % 2 === 0 ? 1 : -1;
      var tx = W / 2;
      var tw = W * (P ? 0.8 : 0.56);
      var blockY = H * 0.5;
      if (item.photo) {
        var asp = aspectFor(s.photo, P ? 1.25 : 0.8);
        var box;
        var ep = enter(lt, 0.2, 1.4);
        var slot = { key: 'story', file: slotSrc(R.data, 'story:' + s.index, item.photo), index: -1, label: 'Ảnh kỷ niệm' };
        if (P) {
          box = fit(asp, W * 0.78, H * 0.38);
          drawPrint(ctx, R, { cx: W / 2, cy: H * 0.29 + (1 - ep) * u * 5, w: box.w, h: box.h, rot: 0.012 * side, alpha: Math.min(1, ep * 1.4) * out, slot: slot, kb: kenBurns(s.index + 31, lt, dur, 0.09) });
          blockY = H * 0.69;
          tw = W * 0.8;
        } else {
          box = fit(asp, W * 0.38, H * 0.64);
          var px = W * (side > 0 ? 0.31 : 0.69);
          drawPrint(ctx, R, { cx: px - side * (1 - ep) * u * 8, cy: H / 2, w: box.w, h: box.h, rot: -side * 0.03 * (2 - ep), alpha: Math.min(1, ep * 1.4) * out, slot: slot, kb: kenBurns(s.index + 31, lt, dur, 0.09) });
          tx = W * (side > 0 ? 0.7 : 0.3);
          tw = W * 0.34;
        }
      }
      var parts = [];
      if (item.when) parts.push({ layer: R.text({ el: 'when', text: item.when, font: R.fonts.body, size: u * 1.3, weight: 600, spacing: 0.26, upper: true, color: T.accentDeep, maxWidth: tw }), gap: u * 2.2 });
      if (item.title) parts.push({ layer: R.text({ el: 'itemTitle', text: item.title, font: R.fonts.name, size: u * (P ? 5.2 : 4.7), gradient: true, maxWidth: tw }), gap: u * 2 });
      if (item.text || !parts.length) {
        parts.push({ height: u, gap: u * 2.2 });
        if (item.text) parts.push({ layer: R.paragraph({ el: 'text', text: item.text, font: R.fonts.body, size: u * (P ? 2.35 : 2.15), weight: 500, color: T.ink, maxWidth: tw, lineHeight: 1.5, maxLines: P ? 8 : 7 }), gap: 0 });
      }
      stack(ctx, R, parts, tx, blockY, lt, 0.7, out, tw);
    },

    segment: function (ctx, R, s, lt, dur) {
      // mẫu tự khai báo bố cục riêng (T.layouts) — trùng tên thì bố cục của mẫu thắng
      var own = R.T.layouts && R.T.layouts[s.layout];
      (own || LAYOUTS[s.layout] || LAYOUTS.single)(ctx, R, s, lt, dur);
    },

    /* Kiểu hiện ngày (gói trả phí, 2026-10-27 — R.data.dateStyle, cùng bộ với màn thông tin): '' = tháng | NGÀY TO | năm
       của kit, 'gon' "20 · 12 · 2026" một dòng, 'lich' tờ lịch có khung, 'chu' "Ngày 20 tháng 12" bằng phông tên,
       'doc' tháng / ngày / năm xếp dọc. Màu + phông riêng của phần "ngày" áp cho cả cảnh. */
    date: function (ctx, R, s, lt, dur) {
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
      if (!info) return;
      var kieu = d.dateStyle || '';
      var fD = tcFont(R, 'date');
      var dim = (d.placeholder || {}).date ? 0.45 : 1;
      var out = leave(lt, dur, 1.0);
      var e0 = enter(lt, 0.2, 1.3);
      textScrim(ctx, R, lt, dur);
      var e1 = enter(lt, 0.5, 1.3);
      var e2 = enter(lt, 0.85, 1.5);
      var e3 = enter(lt, 1.4, 1.3);
      var cap = R.text({ el: 'cap', text: 'Hôn lễ được cử hành vào', font: fD, size: u * 2.4, italic: true, weight: 500, color: tcMau(R, 'date', T.inkSoft), maxWidth: W * 0.8 });
      put(ctx, cap, W / 2, H * (P ? 0.31 : 0.25), e0 * out, (1 - e0) * u);
      if (kieu !== 'lich') {
        var wd = R.text({ el: 'weekday', text: info.weekday, font: fD, size: u * 1.5, weight: 600, spacing: 0.32, upper: true, color: tcMau(R, 'date', T.accentDeep) });
        put(ctx, wd, W / 2, H * (P ? 0.37 : 0.335), e1 * out * dim, (1 - e1) * u);
      }

      var cy = H * (P ? 0.47 : 0.505);
      var sideSpec = { font: fD, size: u * (P ? 1.45 : 1.7), weight: 600, spacing: 0.22, upper: true, color: tcMau(R, 'date', T.ink), maxWidth: W * (P ? 0.24 : 0.2) };
      var a2 = e2 * out * dim;
      var thick = Math.max(1, u * 0.08);
      if (kieu === 'gon') {
        var mot = R.text(tcFill(R, 'date', { el: 'day', text: info.day + ' · ' + info.month + ' · ' + info.year, font: fD, size: u * (P ? 8 : 8.5), weight: 600, gradient: true, maxWidth: W * 0.86 }));
        put(ctx, mot, W / 2, cy, a2, (1 - e2) * u * 2);
      } else if (kieu === 'chu') {
        var chu = R.text(tcFill(R, 'date', { el: 'day', text: 'Ngày ' + Number(info.day) + ' tháng ' + Number(info.month), font: R.fonts.name, size: u * (P ? 7.2 : 7), gradient: true, maxWidth: W * 0.86 }));
        var nam = R.text(Object.assign({ el: 'side', text: 'Năm ' + info.year }, sideSpec, { maxWidth: W * 0.6 }));
        put(ctx, chu, W / 2, cy - u * 1.2, a2, (1 - e2) * u * 2);
        put(ctx, nam, W / 2, cy + chu.height / 2 + u * 1.4, a2, (1 - e2) * u);
      } else if (kieu === 'doc' || kieu === 'lich') {
        var day2 = R.text(tcFill(R, 'date', { el: 'day', text: info.day, font: fD, size: u * (P ? 13 : 11.5), weight: 600, gradient: true }));
        var tren = R.text(Object.assign({ el: 'side', text: kieu === 'lich' ? info.monthLabel + ' · ' + info.year : info.monthLabel }, sideSpec, { maxWidth: W * 0.6 }));
        var duoi = R.text(Object.assign({ el: 'side', text: kieu === 'lich' ? info.weekday : 'Năm ' + info.year }, sideSpec, { maxWidth: W * 0.6 }));
        var yTren = cy - day2.height / 2 - u * 1.6 - tren.height / 2;
        var yDuoi = cy + day2.height / 2 + u * 1.6 + duoi.height / 2;
        put(ctx, tren, W / 2, yTren, a2, (1 - e2) * u);
        put(ctx, day2, W / 2, cy, a2, (1 - e2) * u * 2);
        put(ctx, duoi, W / 2, yDuoi, a2, (1 - e2) * u);
        if (kieu === 'lich') {
          // Khung tờ lịch + vạch ngăn dưới dòng tháng — nét mảnh màu nhấn của mẫu
          var bw = Math.max(day2.width, tren.width, duoi.width) + u * 6;
          var top = yTren - tren.height / 2 - u * 1.4;
          var bot = yDuoi + duoi.height / 2 + u * 1.4;
          ctx.globalAlpha = a2 * 0.75;
          ctx.strokeStyle = tcMau(R, 'date', T.accent);
          ctx.lineWidth = Math.max(1, u * 0.1);
          ctx.strokeRect(W / 2 - bw / 2, top, bw, bot - top);
          ctx.fillStyle = tcMau(R, 'date', T.accent);
          ctx.fillRect(W / 2 - bw / 2 + u * 1.5, yTren + tren.height / 2 + u * 0.8, bw - u * 3, thick);
        }
      } else {
        var day = R.text(tcFill(R, 'date', { el: 'day', text: info.day, font: fD, size: u * (P ? 15 : 13.5), weight: 600, gradient: true }));
        var left = R.text(Object.assign({ el: 'side', text: info.monthLabel }, sideSpec));
        var right = R.text(Object.assign({ el: 'side', text: 'Năm ' + info.year }, sideSpec));
        var gap = day.width / 2 + u * (P ? 3 : 4);
        put(ctx, day, W / 2, cy, a2, (1 - e2) * u * 2);
        put(ctx, left, W / 2 - gap - u * 1.6 - left.width / 2, cy, a2, (1 - e2) * u);
        put(ctx, right, W / 2 + gap + u * 1.6 + right.width / 2, cy, a2, (1 - e2) * u);
        ctx.globalAlpha = e2 * out * 0.6;
        ctx.fillStyle = tcMau(R, 'date', T.accent);
        var lh = u * 7 * e2;
        ctx.fillRect(W / 2 - gap, cy - lh / 2, thick, lh);
        ctx.fillRect(W / 2 + gap, cy - lh / 2, thick, lh);
      }

      // tờ lịch / xếp dọc cao hơn nên đẩy dòng âm lịch + hoa văn xuống một nhịp
      var cao = kieu === 'lich' || kieu === 'doc' ? u * (P ? 4.5 : 5) : 0;
      if (info.lunar) {
        var lunar = R.text({ el: 'lunar', text: info.lunar, font: fD, size: u * (P ? 2 : 2.2), italic: true, weight: 500, color: tcMau(R, 'date', T.inkSoft), maxWidth: W * 0.84 });
        put(ctx, lunar, W / 2, H * (P ? 0.6 : 0.7) + cao, e3 * out * dim, (1 - e3) * u);
      }
      flourish(ctx, R, W / 2, H * (P ? 0.66 : 0.78) + cao, u * 9, e3 * out, e3);
    },

    /* Kiểu hiện tên cha mẹ (gói trả phí, 2026-10-27 — R.data.familyStyle, cùng bộ với màn thông tin): '' = hai cột
       của kit, 'doc' hai nhà xếp trên dưới, 'gon' "Ông … & Bà …" một dòng, 'khung' mỗi nhà một khung viền.
       Màu + phông riêng của phần "cha mẹ" áp cho nhãn nhà, tên bố mẹ, vai; tên cô dâu / chú rể giữ phông tên. */
    family: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var Wd = root.SlideWedding;
      var kieu = d.familyStyle || '';
      var fP = tcFont(R, 'parents');
      var out = leave(lt, dur, 1.0);
      var sides = [
        { label: 'Nhà Trai', father: d.groomFather, mother: d.groomMother, role: 'Chú rể', child: d.groom },
        { label: 'Nhà Gái', father: d.brideFather, mother: d.brideMother, role: 'Cô dâu', child: d.bride }
      ];
      if (d.brideFirst) sides.reverse();
      sides = sides.filter(function (side) { return side.father || side.mother; });
      var two = sides.length > 1;
      var doc = P || kieu === 'doc';            // hai nhà xếp trên dưới
      var k = kieu === 'doc' && !P ? 0.82 : 1;  // khổ ngang xếp dọc thì thu chữ lại cho vừa chiều cao
      var colW = doc ? W * (P ? 0.8 : 0.6) : W * (two ? 0.36 : 0.6);
      sides.forEach(function (side, i) {
        var x = doc || !two ? W / 2 : W * (i ? 0.72 : 0.28);
        var cy = doc && two ? H * (i ? (P ? 0.71 : 0.735) : (P ? 0.3 : 0.27)) : H * 0.5;
        var parts = [{ layer: R.text({ el: 'label', text: side.label, font: fP, size: u * 1.45 * k, weight: 600, spacing: 0.32, upper: true, color: tcMau(R, 'family', T.accentDeep), maxWidth: colW }), gap: u * 2.8 * k }];
        var ong = Wd.withTitle(side.father, 'Ông');
        var ba = Wd.withTitle(side.mother, 'Bà');
        var bm = { font: fP, size: u * 2.7 * k, weight: 600, color: tcMau(R, 'family', T.ink), maxWidth: colW };
        if (kieu === 'gon') {
          parts.push({ layer: R.text(Object.assign({ el: 'parent', text: [ong, ba].filter(Boolean).join(' & ') }, bm)), gap: u * 1.6 * k });
        } else {
          if (side.father) parts.push({ layer: R.text(Object.assign({ el: 'parent', text: ong }, bm)), gap: u * 1.6 * k });
          if (side.mother) parts.push({ layer: R.text(Object.assign({ el: 'parent', text: ba }, bm)), gap: u * 1.6 * k });
        }
        parts[parts.length - 1].gap = u * 3 * k;
        parts.push({ layer: R.text({ el: 'role', text: side.role, font: fP, size: u * 1.2 * k, weight: 600, spacing: 0.28, upper: true, color: tcMau(R, 'family', T.inkSoft) }), gap: u * 2.2 * k });
        if (side.child) parts.push({ layer: R.text(tcFill(R, 'family', { el: 'child', text: side.child, font: R.fonts.name, size: u * (P ? 4.8 : 4.4) * k, gradient: true, maxWidth: colW })), gap: 0 });
        if (kieu === 'khung') {
          // khung viền quanh cả khối của mỗi nhà — đo đúng chiều cao khối như stack() sẽ xếp
          var tong = 0;
          parts.forEach(function (p, j) { tong += p.layer.height + (j < parts.length - 1 ? p.gap : 0); });
          var bw = Math.min(colW + u * 4, (doc ? W * 0.86 : W * 0.44));
          var ek = enter(lt, 0.3 + i * 0.4, 1.2);
          ctx.globalAlpha = ek * out * 0.7;
          ctx.strokeStyle = tcMau(R, 'family', T.accent);
          ctx.lineWidth = Math.max(1, u * 0.1);
          ctx.strokeRect(x - bw / 2, cy - tong / 2 - u * 2.4, bw, tong + u * 4.8);
        }
        stack(ctx, R, parts, x, cy, lt, 0.3 + i * 0.4, out, colW);
      });
      if (two && kieu !== 'khung') {
        var e = enter(lt, 0.6, 1.4);
        ctx.globalAlpha = e * out * 0.55;
        ctx.fillStyle = tcMau(R, 'family', T.accent);
        var thick = Math.max(1, u * 0.08);
        if (doc) {
          var len = W * 0.5 * e;
          ctx.fillRect(W / 2 - len / 2, H * 0.505, len, thick);
        } else {
          var lh = H * 0.5 * e;
          ctx.fillRect(W / 2, H * 0.5 - lh / 2, thick, lh);
        }
        markShape(ctx, T.mark, W / 2, doc ? H * 0.505 : H * 0.5, u * 0.45 * e, tcMau(R, 'family', T.accent));
      }
    },

    /* ── Hạng mục SINH NHẬT (user mở rộng 2026-10-02) ──────────────────
       Bốn cảnh riêng; các cảnh dùng chung với đám cưới là storyTitle / story / segment / thanks.
       Dùng lại helper của kit (sideLines, drawPortrait, flourish) nên mẫu nào cũng ăn theo theme. */

    bdOpening: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.1);
      var lift = -(1 - out) * u * 1.6;
      var cx = W / 2;
      // Có tuổi thì khối chữ cao hơn -> đẩy mọi thứ lên một nhịp cho cân khung
      var hasAge = !!d.age;
      var Y = hasAge
        ? (P ? [0.3, 0.405, 0.55, 0.645, 0.72] : [0.23, 0.355, 0.56, 0.675, 0.775])
        : (P ? [0.37, 0.48, 0, 0, 0.6] : [0.3, 0.44, 0, 0, 0.62]);

      if (d.title) {
        var ek = enter(lt, 0.25, 1.3);
        var kick = R.text({ el: 'kicker', text: d.title, font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.32, upper: true, color: T.accentDeep, maxWidth: W * (P ? 0.66 : 0.46) });
        put(ctx, kick, cx, H * Y[0], ek * out, lift + (1 - ek) * u * 0.8);
        sideLines(ctx, R, cx, H * Y[0] + lift, kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.5) / 1.5), ek * out);
      }

      var e1 = enter(lt, 0.75, 1.6);
      /* Tên chính lấy qua mainName(): cảnh này nay dùng chung cho SINH NHẬT và TÂN GIA
         (SCENES.hsOpening trỏ thẳng vào đây) nên không đọc cứng `d.name` được nữa. */
      var nm = R.text({ el: 'name', text: mainName(d), font: R.fonts.name, size: u * (P ? 8.2 : 7.4), gradient: true, maxWidth: W * 0.84 });
      put(ctx, nm, cx, H * Y[1], e1 * out * (ph.name ? 0.45 : 1), lift + (1 - e1) * u * 2.2);

      if (hasAge) {
        // Số tuổi TO giữa màn, hai bên hai vạch — user chốt 2026-10-02
        var e2 = enter(lt, 1.25, 1.5);
        var age = R.text({ el: 'age', text: String(d.age), font: R.fonts.name, size: u * (P ? 12 : 11), gradient: true });
        put(ctx, age, cx, H * Y[2], e2 * out, lift + (1 - e2) * u * 2);
        sideLines(ctx, R, cx, H * Y[2] + lift, age.width / 2 + u * 3.6, u * (P ? 5 : 8) * easeOut((lt - 1.3) / 1.4), e2 * out * 0.8);
        var lbTxt = ageLabel(d);
        if (lbTxt) {
          var lb = R.text({ el: 'ageLabel', text: lbTxt, font: R.fonts.body, size: u * 1.6, weight: 600, spacing: 0.42, upper: true, color: T.inkSoft, maxWidth: W * (P ? 0.8 : 0.56) });
          put(ctx, lb, cx, H * Y[3], e2 * out, lift + (1 - e2) * u);
        }
      }

      var date = root.SlideWedding && root.SlideWedding.describeDate(d.date, false);
      if (date) {
        var ed = enter(lt, hasAge ? 1.7 : 1.2, 1.3);
        var dl = R.text({ el: 'date', text: date.short, font: R.fonts.body, size: u * 2.3, weight: 500, spacing: 0.12, color: T.inkSoft });
        put(ctx, dl, cx, H * Y[4], ed * out * (ph.date ? 0.45 : 1), lift + (1 - ed) * u);
      }
    },

    bdHero: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.1);
      var shape = T.portrait || 'arch';
      var dims = PORTRAIT_DIMS[shape] || PORTRAIT_DIMS.arch;
      // Chỉ MỘT khung ảnh nên cho to hơn cảnh "cô dâu chú rể" của đám cưới
      var fw = P ? W * 0.56 * dims.port : H * 0.48 * dims.land;
      var fh = fw * dims.ratio;
      var e = enter(lt, 0.3, 1.4);
      var er = enter(lt, 0.95, 1.2);
      var fy = H * (P ? 0.4 : 0.42);
      /* Cảnh này dùng chung cho SINH NHẬT và TÂN GIA (SCENES.hsHero trỏ thẳng vào đây) nên tên và
         nhãn ô ảnh phải lấy theo hạng mục, không đọc cứng `d.name`. */
      var laNha = d.kind === 'house';
      var nhanAnh = laNha ? 'Ảnh ngôi nhà mới' : 'Ảnh nhân vật chính';
      var person = { key: 'hero', role: laNha ? 'Nhà mới' : 'Nhân vật chính', name: mainName(d), file: slotSrc(d, 'heroPhoto', d.heroPhoto), label: nhanAnh };
      drawPortrait(ctx, R, W / 2, fy + (1 - e) * u * 4 - (1 - out) * u * 1.5, fw, fh, person, kenBurns(13, lt, dur, 0.08), e * out);

      var ty = fy + fh / 2 + u * (P ? 7.4 : 8.2);
      var name = R.text({ el: 'name', text: mainName(d), font: R.fonts.name, size: u * (P ? 6 : 5.6), gradient: true, maxWidth: W * 0.72 });
      put(ctx, name, W / 2, ty, er * out * (ph[mainNameKey(d)] ? 0.45 : 1), (1 - er) * u * 1.6);
      if (d.age) {
        var sub = R.text({ el: 'sub', text: 'Mừng sinh nhật lần thứ ' + d.age, font: R.fonts.body, size: u * 1.9, italic: true, weight: 500, color: T.inkSoft, maxWidth: W * 0.7 });
        put(ctx, sub, W / 2, ty + u * (P ? 5 : 4.8), er * out, (1 - er) * u);
      }
    },

    bdParty: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, false);
      var out = leave(lt, dur, 1.0);
      var dim = (d.placeholder || {}).date ? 0.45 : 1;
      var e0 = enter(lt, 0.2, 1.3);
      var e1 = enter(lt, 0.5, 1.3);
      var e2 = enter(lt, 0.85, 1.5);
      var e3 = enter(lt, 1.4, 1.3);
      var e4 = enter(lt, 1.8, 1.3);

      // Nhãn theo hạng mục — cảnh này dùng chung cho sinh nhật và tân gia
      var cap = R.text({ el: 'cap', text: kindWord(d, 'party'), font: R.fonts.body, size: u * 2.4, italic: true, weight: 500, color: T.inkSoft, maxWidth: W * 0.8 });
      put(ctx, cap, W / 2, H * (P ? 0.26 : 0.2), e0 * out, (1 - e0) * u);

      if (info) {
        var wd = R.text({ el: 'weekday', text: info.weekday, font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.32, upper: true, color: T.accentDeep });
        put(ctx, wd, W / 2, H * (P ? 0.33 : 0.29), e1 * out * dim, (1 - e1) * u);

        var cy = H * (P ? 0.44 : 0.46);
        var day = R.text({ el: 'day', text: info.day, font: R.fonts.body, size: u * (P ? 14 : 12.5), weight: 600, gradient: true });
        var sideSpec = { font: R.fonts.body, size: u * (P ? 1.45 : 1.7), weight: 600, spacing: 0.22, upper: true, color: T.ink, maxWidth: W * (P ? 0.24 : 0.2) };
        var left = R.text(Object.assign({ el: 'side', text: info.monthLabel }, sideSpec));
        var right = R.text(Object.assign({ el: 'side', text: 'Năm ' + info.year }, sideSpec));
        var gap = day.width / 2 + u * (P ? 3 : 4);
        put(ctx, day, W / 2, cy, e2 * out * dim, (1 - e2) * u * 2);
        put(ctx, left, W / 2 - gap - u * 1.6 - left.width / 2, cy, e2 * out * dim, (1 - e2) * u);
        put(ctx, right, W / 2 + gap + u * 1.6 + right.width / 2, cy, e2 * out * dim, (1 - e2) * u);
        ctx.globalAlpha = e2 * out * 0.6;
        ctx.fillStyle = T.accent;
        var lh = u * 7 * e2;
        var thick = Math.max(1, u * 0.08);
        ctx.fillRect(W / 2 - gap, cy - lh / 2, thick, lh);
        ctx.fillRect(W / 2 + gap, cy - lh / 2, thick, lh);
      }

      if (d.time) {
        var tm = R.text({ el: 'time', text: d.time, font: R.fonts.body, size: u * (P ? 3.4 : 3.2), weight: 600, spacing: 0.1, color: T.accentDeep });
        put(ctx, tm, W / 2, H * (P ? 0.56 : 0.62), e3 * out, (1 - e3) * u);
      }
      if (d.place) {
        var pl = R.text({ el: 'place', text: d.place, font: R.fonts.body, size: u * (P ? 2.2 : 2.4), weight: 500, color: T.ink, maxWidth: W * 0.82 });
        put(ctx, pl, W / 2, H * (P ? 0.64 : 0.71), e4 * out, (1 - e4) * u);
      }
      flourish(ctx, R, W / 2, H * (P ? 0.72 : 0.8), u * 9, e4 * out, e4);
    },

    bdWish: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.0);
      var e0 = enter(lt, 0.2, 1.3);
      var e1 = enter(lt, 0.6, 1.5);
      // "Lời chúc" / "Trân trọng kính mời" / "Ưu đãi" — theo hạng mục, cảnh dùng chung cho cả ba
      var kick = R.text({ el: 'kicker', text: kindWord(d, 'wishKick'), font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.36, upper: true, color: T.accentDeep });
      put(ctx, kick, W / 2, H * (P ? 0.36 : 0.32), e0 * out, (1 - e0) * u);
      sideLines(ctx, R, W / 2, H * (P ? 0.36 : 0.32), kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.4) / 1.5), e0 * out);
      var wish = R.paragraph({ el: 'text',
        text: wishText(d),
        font: R.fonts.body,
        size: u * (P ? 2.5 : 2.7),
        italic: true,
        weight: 500,
        color: T.inkSoft,
        maxWidth: W * (P ? 0.82 : 0.62),
        lineHeight: 1.6
      });
      put(ctx, wish, W / 2, H * 0.5, e1 * out * (ph[wishKey(d)] ? 0.45 : 1), (1 - e1) * u * 1.4);
      flourish(ctx, R, W / 2, H * (P ? 0.66 : 0.72), u * 9, e1 * out, e1);
    },

    /* ── Hạng mục CÔNG TY (user đặt hàng 2026-10-03) ─────────────────────────
       Trục chính của slide công ty không phải một cái tên mà là MỘT NĂM: con số, cột mốc, vinh danh.
       "Cột mốc trong năm" dùng lại nguyên cảnh `story` của đám cưới (chỉ đổi nhãn ở trang sửa). */

    coOpening: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.1);
      var lift = -(1 - out) * u * 1.6;
      var cx = W / 2;
      /* Logo doanh nghiệp (gói trả phí) đứng trên cùng. Bản miễn phí không có logo thì tên công ty
         vốn đã là dòng chữ to nhất màn — không hụt nội dung, chỉ thiếu nhận diện. */
      var logo = s.logo ? R.image(slotSrc(d, 'logoPhoto', d.logoPhoto)) : null;
      /* ⚠️ Logo của khách có đủ kiểu: vuông, dài ngang (chữ + biểu tượng), đứng cao. Phải lồng vỪA
         VÀO MỘT KHUNG (cả rộng lẫn cao) và GIỮ NGUYÊN TỈ LỆ. Chỉ chặn bề ngang mà để nguyên chiều cao
         thì logo dài ngang bị BÓP MÉO — logo doanh nghiệp méo là lỗi không ai bỏ qua được. */
      var khung = { w: W * (P ? 0.56 : 0.3), h: u * (P ? 9 : 8) };
      var lw = 0;
      var lh = 0;
      if (logo) {
        var iw = logo.naturalWidth || logo.width || 1;
        var ih = logo.naturalHeight || logo.height || 1;
        var k = Math.min(khung.w / iw, khung.h / ih);
        lw = iw * k;
        lh = ih * k;
      }
      var Y = logo
        ? (P ? [0.2, 0.37, 0.47, 0.6, 0.72] : [0.17, 0.35, 0.46, 0.62, 0.75])
        : (P ? [0, 0.33, 0.44, 0.58, 0.72] : [0, 0.3, 0.43, 0.6, 0.74]);

      if (logo) {
        var el = enter(lt, 0.05, 1.2);
        ctx.globalAlpha = clamp01(el * out);
        ctx.drawImage(logo, cx - lw / 2, H * Y[0] - lh / 2 + lift + (1 - el) * u * 1.4, lw, lh);
        ctx.globalAlpha = 1;
      }

      if (d.title) {
        var ek = enter(lt, 0.25, 1.3);
        var kick = R.text({ el: 'kicker', text: d.title, font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.34, upper: true, color: T.accentDeep, maxWidth: W * (P ? 0.78 : 0.56) });
        put(ctx, kick, cx, H * Y[1], ek * out, lift + (1 - ek) * u * 0.8);
        sideLines(ctx, R, cx, H * Y[1] + lift, kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.5) / 1.5), ek * out);
      }

      var e1 = enter(lt, 0.7, 1.6);
      /* Cảnh này dùng chung cho CÔNG TY và GIỚI THIỆU DỊCH VỤ (SCENES.svOpening trỏ vào đây). */
      var name = R.text({ el: 'name', text: mainName(d), font: R.fonts.name, size: u * (P ? 6.6 : 6.2), gradient: true, maxWidth: W * 0.86 });
      put(ctx, name, cx, H * Y[2], e1 * out * (ph.company ? 0.45 : 1), lift + (1 - e1) * u * 2.2);
      if (!lift) shine(ctx, R, name, cx, H * Y[2], e1 * out, (lt - 2.6) / 1.6);

      /* Tên sự kiện của công ty ngắn gọn nên vẽ một dòng; KHẨU HIỆU của dịch vụ cho tới 160 ký tự
         nên phải cho XUỐNG DÒNG — ép một dòng là R.text co chữ lại bé tí không đọc nổi. Hai dòng
         vừa đủ chỗ: u ≈ H/56.25 nên khối cao ~0.14H, mà từ đây xuống dòng ngày/địa chỉ còn 0.14H. */
      var phu = subLine(d);
      if (phu) {
        var e2 = enter(lt, 1.15, 1.4);
        var ev = d.kind === 'service'
          ? R.paragraph({ el: 'sub', text: phu, font: R.fonts.body, size: u * (P ? 2.5 : 2.6), weight: 500, color: T.ink, maxWidth: W * (P ? 0.84 : 0.62), lineHeight: 1.45, maxLines: 2 })
          : R.text({ el: 'sub', text: phu, font: R.fonts.body, size: u * (P ? 2.6 : 2.8), weight: 500, color: T.ink, maxWidth: W * (P ? 0.84 : 0.62) });
        put(ctx, ev, cx, H * Y[3], e2 * out, lift + (1 - e2) * u * 1.4);
      }

      // Ngày · giờ · địa điểm dồn về một dòng: màn LED sảnh tiệc đọc một dòng dễ hơn ba dòng rời
      var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, false);
      var bits = [];
      if (info) bits.push(info.short);
      if (d.time) bits.push(d.time);
      if (d.place) bits.push(d.place);
      if (bits.length) {
        var e3 = enter(lt, 1.6, 1.3);
        var line = R.text({ el: 'line', text: bits.join('  ·  '), font: R.fonts.body, size: u * (P ? 1.9 : 2), weight: 500, spacing: 0.08, color: T.inkSoft, maxWidth: W * (P ? 0.88 : 0.72) });
        put(ctx, line, cx, H * Y[4], e3 * out * (ph.date ? 0.45 : 1), lift + (1 - e3) * u);
      }
    },

    coMessage: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.0);
      var e0 = enter(lt, 0.2, 1.3);
      var e1 = enter(lt, 0.6, 1.5);
      var cx = W / 2;

      var kick = R.text({ el: 'kicker', text: 'Thông điệp', font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.36, upper: true, color: T.accentDeep });
      put(ctx, kick, cx, H * (P ? 0.34 : 0.3), e0 * out, (1 - e0) * u);
      sideLines(ctx, R, cx, H * (P ? 0.34 : 0.3), kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.4) / 1.5), e0 * out);

      var msg = R.paragraph({ el: 'text',
        text: d.slogan,
        font: R.fonts.body,
        size: u * (P ? 2.6 : 2.9),
        italic: true,
        weight: 500,
        color: T.ink,
        maxWidth: W * (P ? 0.84 : 0.66),
        lineHeight: 1.55
      });
      put(ctx, msg, cx, H * 0.5, e1 * out * (ph.slogan ? 0.45 : 1), (1 - e1) * u * 1.4);

      // Dong ky ten: canh nay dung chung nen lay ten chinh theo hang muc
      var tenKy = mainName(d);
      if (tenKy) {
        var e2 = enter(lt, 1.3, 1.3);
        var who = R.text({ el: 'who', text: tenKy, font: R.fonts.body, size: u * 1.6, weight: 600, spacing: 0.24, upper: true, color: T.inkSoft, maxWidth: W * 0.7 });
        put(ctx, who, cx, H * (P ? 0.68 : 0.72), e2 * out, (1 - e2) * u);
      }
      flourish(ctx, R, cx, H * (P ? 0.76 : 0.81), u * 9, e1 * out, e1);
    },

    /* Con số nổi bật — linh hồn của slide tổng kết. Số CHẠY TĂNG DẦN tới giá trị khách gõ.
       ⚠️ Khách gõ con số ở dạng CHỮ ("128 tỷ", "1.240", "99,8%") nên không ép kiểu số được:
          countUp() tách cụm số đầu tiên ra, chạy riêng cụm đó, giữ nguyên phần chữ còn lại. */
    coStats: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.0);
      var list = (d.stats || []).slice(0, 6);
      var cx = W / 2;

      var e0 = enter(lt, 0.2, 1.2);
      var kick = R.text({ el: 'kicker', text: d.event || 'Một năm nhìn lại', font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.34, upper: true, color: T.accentDeep, maxWidth: W * 0.8 });
      put(ctx, kick, cx, H * (P ? 0.2 : 0.17), e0 * out, (1 - e0) * u);
      sideLines(ctx, R, cx, H * (P ? 0.2 : 0.17), kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.4) / 1.5), e0 * out);

      if (!list.length) return;
      /* Lưới: khổ ngang tối đa 3 cột, khổ dọc tối đa 2 cột. Số ô lẻ thì hàng cuối tự căn giữa,
         không để một ô lệch hẳn sang trái. */
      var cols = P ? Math.min(2, list.length) : Math.min(3, list.length);
      var rows = Math.ceil(list.length / cols);
      // Phải tính cả nhãn + vạch dưới con số (đến ~3,8u dưới đáy số) thì khối mới cân giữa khung
      var zoneTop = H * (P ? 0.28 : 0.26);
      var zoneH = H * (P ? 0.54 : 0.5);
      var cellH = zoneH / rows;
      var numSize = u * (P ? (rows > 2 ? 4.6 : 6) : (rows > 1 ? 5.4 : 7.4));

      list.forEach(function (it, i) {
        var r = Math.floor(i / cols);
        var inRow = Math.min(cols, list.length - r * cols);
        var k = i - r * cols;
        var colW = W * (P ? 0.86 : 0.82) / inRow;
        var x = cx - (inRow * colW) / 2 + colW * (k + 0.5);
        var y = zoneTop + cellH * (r + 0.5);
        var e = enter(lt, 0.5 + i * 0.22, 1.1);
        // 0 -> 1 trong 1,2 giây kể từ lúc ô đó hiện ra
        var run = smooth(clamp01((lt - (0.5 + i * 0.22)) / 1.2));
        var num = R.text({ el: 'num', text: countUp(it.num, run), font: R.fonts.name, size: numSize, gradient: true, maxWidth: colW * 0.94 });
        put(ctx, num, x, y - u * 0.6, e * out, (1 - e) * u * 1.6);
        if (it.label) {
          var lb = R.text({ el: 'label', text: it.label, font: R.fonts.body, size: u * (P ? 1.6 : 1.7), weight: 600, spacing: 0.18, upper: true, color: T.inkSoft, maxWidth: colW * 0.94 });
          put(ctx, lb, x, y + num.height * 0.52 + u * 1.5, e * out, (1 - e) * u);
        }
        // vạch mảnh dưới mỗi ô, chạy ra từ giữa
        ctx.save();
        ctx.globalAlpha = clamp01(e * out * 0.5);
        ctx.fillStyle = T.accent;
        var half = colW * 0.24 * easeOut((lt - (0.7 + i * 0.22)) / 1.2);
        ctx.fillRect(x - half, y + num.height * 0.52 + u * 3.4, half * 2, Math.max(1, u * 0.08));
        ctx.restore();
      });
    },

    /* Vinh danh — mỗi cảnh ba người (album-data.js chia trang). Ảnh tròn, tên, danh hiệu, phòng ban. */
    coAward: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.0);
      var page = s.page || [];
      var cx = W / 2;

      var e0 = enter(lt, 0.2, 1.2);
      // Trang thứ hai trở đi không lặp lại tiêu đề — nhìn như một mạch, không phải ba cảnh rời
      if (!s.from) {
        var kick = R.text({ el: 'kicker', text: 'Vinh danh', font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.36, upper: true, color: T.accentDeep });
        put(ctx, kick, cx, H * (P ? 0.19 : 0.16), e0 * out, (1 - e0) * u);
        sideLines(ctx, R, cx, H * (P ? 0.19 : 0.16), kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.4) / 1.5), e0 * out);
      }
      if (!page.length) return;

      var n = page.length;
      var zoneTop = H * (s.from ? (P ? 0.16 : 0.14) : (P ? 0.27 : 0.26));
      var zoneH = H * (s.from ? (P ? 0.72 : 0.74) : (P ? 0.62 : 0.62));
      var fw = P ? Math.min(W * 0.46, zoneH / n * 0.6) : Math.min(W * 0.76 / n * 0.56, zoneH * 0.46);

      page.forEach(function (row, i) {
        var it = row.item;
        var e = enter(lt, 0.45 + i * 0.3, 1.2);
        var a = clamp01(e * out);
        var x = P ? W * 0.3 : cx - (W * 0.78) / 2 + (W * 0.78) * (i + 0.5) / n;
        var y = P ? zoneTop + zoneH * (i + 0.5) / n : zoneTop + zoneH * 0.42;
        var slot = { file: slotSrc(R.data, 'award:' + row.index, it.photo), index: -1, label: 'Ảnh ' + (it.name || 'người được vinh danh') };
        var img = R.image(slot.file);

        // khung tròn
        ctx.save();
        ctx.globalAlpha = a * (T.portraitShadowAlpha != null ? T.portraitShadowAlpha : 0.5);
        ctx.drawImage(R.roundShadow, x - fw * 0.74, y - fw * 0.7 + fw * 0.05, fw * 1.48, fw * 1.48);
        ctx.globalAlpha = a;
        ellipsePath(ctx, x, y, fw + u * 1.1, fw + u * 1.1);
        ctx.fillStyle = T.paper;
        ctx.fill();
        ctx.save();
        ellipsePath(ctx, x, y, fw, fw);
        ctx.clip();
        if (img) drawCover(ctx, img, x - fw / 2, y - fw / 2, fw, fw, kenBurns(row.index * 7 + 3, lt, dur, 0.06));
        else drawBlank(ctx, R, x - fw / 2, y - fw / 2, fw, fw, slot);
        ctx.restore();
        ellipsePath(ctx, x, y, fw + u * 1.1, fw + u * 1.1);
        ctx.strokeStyle = 'rgba(' + T.line + ', .6)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.stroke();
        ctx.restore();

        // chữ
        var tw = P ? W * 0.46 : (W * 0.78) / n * 0.92;
        var tx = P ? W * 0.63 : x;
        var ty = P ? y : y + fw / 2 + u * 3.4;
        var parts = [];
        parts.push({ layer: R.text({ el: 'name', text: it.name, font: R.fonts.name, size: u * (P ? 3.2 : 3), gradient: true, maxWidth: tw }), gap: u * 1.1 });
        if (it.title) parts.push({ layer: R.text({ el: 'title', text: it.title, font: R.fonts.body, size: u * 1.6, weight: 600, spacing: 0.14, color: T.accentDeep, maxWidth: tw }), gap: u * 0.8 });
        if (it.dept) parts.push({ layer: R.text({ el: 'dept', text: it.dept, font: R.fonts.body, size: u * 1.4, weight: 500, color: T.inkSoft, maxWidth: tw }), gap: 0 });
        /* ⚠️ stack() căn GIỮA khối chữ vào `centerY`, không phải đặt đỉnh khối. Đưa thẳng đáy ảnh tròn
           vào thì nửa trên của khối trèo lên đè chính cái ảnh — phải cộng thêm NỬA CHIỀU CAO THẬT. */
        var blockH = 0;
        parts.forEach(function (pr, pi) { blockH += pr.layer.height + (pi < parts.length - 1 ? pr.gap : 0); });
        stack(ctx, R, parts, tx, P ? ty : ty + blockH / 2, lt, 0.45 + i * 0.3, out, tw);
      });
    },

    coGoal: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.0);
      var e0 = enter(lt, 0.2, 1.3);
      var e1 = enter(lt, 0.6, 1.5);
      var cx = W / 2;

      var kick = R.text({ el: 'kicker', text: 'Mục tiêu năm mới', font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.34, upper: true, color: T.accentDeep, maxWidth: W * 0.8 });
      put(ctx, kick, cx, H * (P ? 0.34 : 0.3), e0 * out, (1 - e0) * u);
      sideLines(ctx, R, cx, H * (P ? 0.34 : 0.3), kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.4) / 1.5), e0 * out);

      var goal = R.paragraph({ el: 'text',
        text: d.goal,
        font: R.fonts.body,
        size: u * (P ? 2.5 : 2.6),
        weight: 500,
        color: T.ink,
        maxWidth: W * (P ? 0.84 : 0.64),
        lineHeight: 1.6
      });
      put(ctx, goal, cx, H * 0.5, e1 * out * (ph.goal ? 0.45 : 1), (1 - e1) * u * 1.4);
      flourish(ctx, R, cx, H * (P ? 0.68 : 0.74), u * 9, e1 * out, e1);
    },

    /* ══ Hạng mục GIỚI THIỆU DỊCH VỤ — hai cảnh phải vẽ riêng ═══════════════════════════════
       Mấy cảnh còn lại của hai hạng mục mới DÙNG LẠI cảnh sẵn có, khai ở cuối bảng SCENES. */

    /** Danh sách dịch vụ: mỗi dòng một mục, có vạch mảnh ngăn giữa các dòng. */
    svList: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.0);
      var e0 = enter(lt, 0.2, 1.3);

      var kick = R.text({ el: 'kicker', text: 'Dịch vụ của chúng tôi', font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.36, upper: true, color: T.accentDeep });
      put(ctx, kick, W / 2, H * (P ? 0.2 : 0.17), e0 * out, (1 - e0) * u);
      sideLines(ctx, R, W / 2, H * (P ? 0.2 : 0.17), kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.4) / 1.5), e0 * out);

      /* ⚠️ MỖI DÒNG MỘT DỊCH VỤ — phải tự tách chuỗi ở đây. Đổ cả cục vào R.paragraph là ra một
         đoạn văn dính liền, mất hẳn dáng danh sách mà chẳng lỗi nào nổ. */
      var ds = String(d.services || '').split('\n').filter(function (x) { return x.trim() !== ''; }).slice(0, 7);
      if (!ds.length) return;
      var mo = ph.services ? 0.45 : 1;
      var buoc = Math.min(u * (P ? 6.4 : 6.8), (H * (P ? 0.58 : 0.6)) / ds.length);
      var y0 = H * (P ? 0.5 : 0.52) - (ds.length - 1) * buoc / 2;
      for (var i = 0; i < ds.length; i++) {
        var e = enter(lt, 0.5 + i * 0.16, 1.4);
        var a = e * out * mo;
        var y = y0 + i * buoc;
        var ten = R.text({ el: 'item', text: ds[i], font: R.fonts.name, size: u * (P ? 3.4 : 3.6), gradient: true, maxWidth: W * (P ? 0.84 : 0.66) });
        put(ctx, ten, W / 2, y, a, (1 - e) * u * 1.2);
        if (i < ds.length - 1 && a > 0.01) {
          ctx.save();
          ctx.globalAlpha = a * 0.3;
          ctx.fillStyle = T.accent;
          var rong = Math.min(W * 0.3, ten.width * 0.6 + u * 4) * e;
          ctx.fillRect(W / 2 - rong / 2, y + buoc / 2 - Math.max(1, u * 0.04), rong, Math.max(1, u * 0.07));
          ctx.restore();
          ctx.globalAlpha = 1;
        }
      }
    },

    /** Màn liên hệ: số điện thoại to nhất, rồi web và địa chỉ. */
    svContact: function (ctx, R, s, lt, dur) {
      textScrim(ctx, R, lt, dur);
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ph = d.placeholder || {};
      var out = leave(lt, dur, 1.0);
      var e0 = enter(lt, 0.2, 1.3);
      var kick = R.text({ el: 'kicker', text: 'Liên hệ', font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.36, upper: true, color: T.accentDeep });
      put(ctx, kick, W / 2, H * (P ? 0.28 : 0.26), e0 * out, (1 - e0) * u);
      sideLines(ctx, R, W / 2, H * (P ? 0.28 : 0.26), kick.width / 2 + u * 2.2, u * (P ? 5 : 8) * easeOut((lt - 0.4) / 1.5), e0 * out);

      var y = H * (P ? 0.42 : 0.43);
      if (d.phone) {
        var e1 = enter(lt, 0.55, 1.5);
        var sdt = R.text({ el: 'phone', text: d.phone, font: R.fonts.name, size: u * (P ? 6.2 : 6.6), gradient: true, maxWidth: W * 0.86 });
        put(ctx, sdt, W / 2, y, e1 * out * (ph.phone ? 0.45 : 1), (1 - e1) * u * 1.6);
        y += u * (P ? 6.2 : 6);
      }
      if (d.web) {
        var e2 = enter(lt, 0.95, 1.3);
        var wb = R.text({ el: 'web', text: d.web, font: R.fonts.body, size: u * (P ? 2.6 : 2.8), weight: 600, spacing: 0.08, color: T.ink, maxWidth: W * 0.8 });
        put(ctx, wb, W / 2, y, e2 * out, (1 - e2) * u);
        y += u * (P ? 4.4 : 4.2);
      }
      if (d.place) {
        var e3 = enter(lt, 1.3, 1.3);
        var pl = R.paragraph({ el: 'place', text: d.place, font: R.fonts.body, size: u * (P ? 2.1 : 2.2), weight: 500, color: T.inkSoft, maxWidth: W * (P ? 0.82 : 0.6), lineHeight: 1.55, maxLines: 2 });
        put(ctx, pl, W / 2, y + pl.height / 2 - u * 0.6, e3 * out, (1 - e3) * u);
        y += pl.height + u * 1.6;
      }
      flourish(ctx, R, W / 2, Math.min(H * (P ? 0.84 : 0.86), y + u * 2.4), u * 9, e0 * out, e0);
    },

    thanks: function (ctx, R, s, lt, dur) {
      var T = R.T;
      var d = R.data;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.3);
      var img = s.cover ? R.image(s.cover) : null;
      if (img) {
        // ảnh đầu tiên mờ làm nền, phủ màu nền ở giữa để lời cảm ơn luôn dễ đọc
        var eb = enter(lt, 0, 2) * out;
        ctx.globalAlpha = 0.2 * eb;
        drawCover(ctx, img, 0, 0, W, H, kenBurns(71, lt, dur, 0.08));
        ctx.globalAlpha = eb;
        ctx.drawImage(R.wash, 0, 0);
      }
      var y = H * (P ? 0.36 : 0.33);
      var bottom = y;
      if (d.thanksTitle) {
        var title = R.text({ el: 'title', text: d.thanksTitle, font: R.fonts.name, size: u * (P ? 11 : 10), gradient: true, maxWidth: W * 0.84 });
        // chữ hiện dần từ trái sang phải như đang viết
        var reveal = easeInOut((lt - 0.3) / 2);
        if (reveal > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(Math.round(W / 2 - title.cx) - u, 0, (title.canvas.width + u * 2) * reveal, H);
          ctx.clip();
          put(ctx, title, W / 2, y, out);
          ctx.restore();
          if (out >= 1) shine(ctx, R, title, W / 2, y, 1, (lt - 3.2) / 1.6);
        }
        bottom = y + title.height / 2;
      }
      var et = enter(lt, 1.7, 1.4);
      if (d.thanksText) {
        var para = R.paragraph({ el: 'text', text: d.thanksText, font: R.fonts.body, size: u * (P ? 2.5 : 2.35), italic: true, weight: 500, color: T.ink, maxWidth: W * (P ? 0.8 : 0.52), lineHeight: 1.5, maxLines: 5 });
        put(ctx, para, W / 2, bottom + u * 4 + para.height / 2, et * out, (1 - et) * u * 1.2);
        bottom += u * 4 + para.height;
      }
      var ef = enter(lt, 2.2, 1.3);
      flourish(ctx, R, W / 2, bottom + u * 3.4, u * 8, ef * out, ef);
      var names = coupleNames(d);
      if (names) {
        var en = enter(lt, 2.5, 1.4);
        var sign = R.text({ el: 'sign', text: names, font: R.fonts.name, size: u * (P ? 4.6 : 4.2), gradient: true, maxWidth: W * 0.8 });
        put(ctx, sign, W / 2, bottom + u * 8.4, en * out, (1 - en) * u * 1.4);
      }
    }
  };

  /* ── Sáu cảnh của hai hạng mục mới DÙNG LẠI cảnh sẵn có ────────────────────────────────────
     Tên chính và mọi nhãn trong mấy cảnh ấy đã lấy qua mainName() / kindWord() nên chúng tự đổi
     chữ theo hạng mục. Trỏ thẳng vào cùng một hàm thay vì chép ra bản thứ ba: chép là hai bản
     lệch nhau dần, sửa một bên quên bên kia.
     ⚠️ Mẫu nào muốn vẽ riêng thì cứ khai `scenes.hsOpening` trong theme của nó — theme luôn thắng. */
  SCENES.hsOpening = SCENES.bdOpening;   // tên gia chủ + tiêu đề + ngày
  SCENES.hsHero = SCENES.bdHero;         // ảnh ngôi nhà mới
  SCENES.hsParty = SCENES.bdParty;       // ngày giờ + địa chỉ
  SCENES.hsInvite = SCENES.bdWish;       // lời mời
  SCENES.svOpening = SCENES.coOpening;   // logo + tên thương hiệu + khẩu hiệu
  SCENES.svOffer = SCENES.bdWish;        // ưu đãi

  function create(T, env) {
    var cache = new Map();
    var R = {
      T: T,
      W: 0,
      H: 0,
      u: 1,
      portrait: false,
      data: null,
      tl: null,
      preview: !!env.preview,
      fonts: env.fonts,
      // Bộ chỉnh hiệu ứng (gói trả phí) — draw() đặt lại mỗi khung hình theo data.fx:
      //   density  mẫu nhân vào số hạt, qua R.count()
      //   burst    mẫu nhân vào độ mạnh của hiệu ứng lúc chuyển cảnh
      // speed / strength / hue thì kit tự lo, mẫu không phải biết gì.
      density: 1,
      burst: 1,
      /** Số hạt sau khi nhân mật độ. Mẫu nào có hạt thì gọi hàm này thay vì viết thẳng con số. */
      count: function (n) { return Math.max(1, Math.round(n * (R.density || 1))); },
      bg: env.bg || null,   // màu nền của mẫu — logo lồng chữ dùng làm viền tách nét
      /* Ảnh riêng thay logo chữ (gói Pro) — HÀM trả <img> đã tải xong.
         ⚠️ 27Big Slide Studio bản 0.1.0 (đã cài trên máy khách, không tự cập nhật) truyền thẳng tấm ẢNH chứ không phải
         hàm → "R.monoImg is not a function", dựng video hỏng ở slide có logo ảnh riêng (user 2026-10-30). Nhận cả hai. */
      monoImg: typeof env.monoImg === 'function' ? env.monoImg : (env.monoImg ? function () { return env.monoImg; } : null),
      shadow: shadowSprite(T.shadow),
      roundShadow: radialSprite(128, [[0, T.shadow], [0.5, T.shadow], [1, 'rgba(0, 0, 0, 0)']]),
      // Khoá ảnh có thể kèm vùng cắt của ô đó: "<file>|x,y,w,h" (xem SlideAlbum.cropKey) -> trả ảnh ĐÃ CẮT.
      // Cắt theo Ô chứ không theo file, nên cùng một ảnh đặt ở ô dọc và ô ngang vẫn cắt riêng được.
      image: function (key) { return key ? cropped(key, env.image(baseFile(key))) : null; },
      text: function (spec) {
        if (T.textGlow && spec.gradient && !spec.glow) spec = Object.assign({ glow: T.textGlow }, spec);
        else if (T.textHalo && spec.font === R.fonts.body && !spec.gradient && !spec.glow && !spec.halo) spec = Object.assign({ halo: T.textHalo }, spec);
        if (spec.font === R.fonts.name) {
          if (T.textOutline && !spec.outline) spec = Object.assign({ outline: T.textOutline }, spec);
          if (T.textDepth && !spec.depth) spec = Object.assign({ depth: T.textDepth }, spec);
        }
        return cached('t', bodySize(spec), lineLayer);
      },
      paragraph: function (spec) {
        if (T.textHalo && !spec.halo) spec = Object.assign({ halo: T.textHalo }, spec);
        return cached('p', bodySize(spec), paragraphLayer);
      }
    };
    R.textScale = 1;   // cỡ chữ của cảnh đang vẽ (draw đặt lại mỗi khung); 1 = mặc định
    if (T.setup) T.setup(R);

    /* Hai thứ cùng nhân vào cỡ chữ:
       - T.bodyScale: font nội dung to bề ngang (Lora…) thu nhỏ lại để đoạn văn không rớt 1 chữ xuống dòng;
       - R.textScale: cỡ chữ khách tự đặt cho phần đang vẽ (gói Pro), 1 = mặc định.
       maxWidth giãn theo nhưng không quá 95% bề ngang khung: không giãn thì chữ dài tự co lại đúng bằng cũ
       (chỉnh mà không thấy gì đổi), giãn thả cửa thì chữ tràn ra ngoài màn. */
    function bodySize(spec) {
      var k = (R.textScale || 1) * (T.bodyScale && T.bodyScale !== 1 && spec.font === R.fonts.body ? T.bodyScale : 1);
      /* Cỡ TỪNG DÒNG trong phần (gói Pro, "Nâng cao" — 2026-11-09): spec.el là tên dòng do cảnh của kit gắn,
         data.textEl['<phần>.<dòng>'] là hệ số. Mẫu tự vẽ chữ riêng không gắn el nên không đổi (SLIDE_PHOTO_OWN_TEXT_SCENES). */
      if (spec.el && R.textPart && R.data && R.data.textEl) {
        var ke = Number(R.data.textEl[R.textPart + '.' + spec.el]);
        if (ke > 0 && isFinite(ke)) k *= ke;
      }
      if (k === 1) return spec;
      var next = Object.assign({}, spec, { size: spec.size * k });
      if (spec.maxWidth) next.maxWidth = Math.min(spec.maxWidth * k, R.W * 0.95);
      return next;
    }

    function cached(kind, spec, build) {
      // spec đã mang sẵn size/maxWidth đã nhân cỡ chữ nên khoá tự khác nhau giữa các cỡ — không cần thêm gì
      var key = kind + JSON.stringify(spec);
      var layer = cache.get(key);
      if (!layer) {
        if (cache.size > 300) cache.clear();
        layer = build(spec, T);
        cache.set(key, layer);
      }
      return layer;
    }

    function resize(W, H) {
      if (T.dispose && R.W) T.dispose(R);
      R.W = W;
      R.H = H;
      // Mẫu nào dựng sẵn chữ trong T.layout thì phải dựng ở CỠ MẶC ĐỊNH, không dính cỡ của cảnh vừa vẽ xong
      R.textScale = 1;
      R.textPart = '';
      R.portrait = H > W * 1.1;
      R.u = Math.min(Math.max(W, H) / 100, Math.min(W, H) / 56.25);
      if (T.layout) T.layout(R);
      R.vignette = buildVignette(R);
      R.wash = buildWash(R);
      cache.clear();
    }

    return {
      invalidate: function () { cache.clear(); },
      setFonts: function (fonts) {
        R.fonts = fonts;
        cache.clear();
      },
      destroy: function () {
        if (T.dispose && R.W) T.dispose(R);
        R.W = 0;
        R.H = 0;
      },
      draw: function (ctx, W, H, t, tl, data, wall) {
        if (W !== R.W || H !== R.H) resize(W, H);
        R.data = data;
        R.tl = tl;
        var fx = (data && data.fx) || {};
        var num = function (id, def) { var v = Number(fx[id]); return isFinite(v) ? v : def; };
        var speed = num('speed', 1);
        var strength = num('strength', 1);
        var hue = num('hue', 0);
        var nextDensity = num('density', 1);
        if (nextDensity !== R.density) {
          // Số hạt thường dựng sẵn trong layout() -> đổi mật độ thì phải dựng lại
          R.density = nextDensity;
          if (R.W) {
            if (T.dispose) T.dispose(R);
            if (T.layout) T.layout(R);
            cache.clear();
          }
        }
        R.burst = num('burst', 1);

        /* Nền hiệu ứng vẽ qua một lớp lọc: xoay tông màu (hue) rồi hạ độ đậm (strength) bằng cách phủ
           lại chính màu nền của mẫu. Làm ở ĐÂY nên mọi mẫu đều chỉnh được mà không phải sửa renderer;
           và vì chỉ bọc quanh T.background, ảnh cưới vẽ sau không bị đổi màu theo. */
        var wall2 = (wall == null ? t : wall) * speed;
        /* Khách tắt chuyển cảnh + slide chỉ còn MỘT cảnh (user 2026-10-30): cảnh chạy theo đồng hồ nền rồi DỪNG ở chỗ chữ đã
           hiện đủ, trước đoạn tan — không quay lại đầu cảnh mỗi vòng. Làm ở ĐÂY chứ không ở trình phát: Studio đã cài trên
           máy khách vẫn truyền t % tổng, chỉ bộ vẽ này mới tới được nó.
           ⚠️ Nền nhận wall2 thay cho t: mẫu tính mốc nhịp = wall − (t − đầu cảnh); hai đồng hồ trùng nhau thì mốc đứng yên
              ở nhịp mở màn. Giữ t cũ là mỗi khung một mốc mới, nền thả nhịp liên tục. */
        var giuCanh = data && data.noTrans && tl && tl.scenes.length === 1 ? tl.scenes[0] : null;
        ctx.save();
        if (hue) ctx.filter = 'hue-rotate(' + hue + 'deg)';
        T.background(ctx, R, wall2, giuCanh ? wall2 : t);
        ctx.restore();
        if (strength < 1 && env.bg) {
          ctx.save();
          ctx.globalAlpha = 1 - strength;
          ctx.fillStyle = env.bg;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
        if (tl && tl.scenes.length) {
          var scenes = tl.scenes;
          var i = scenes.length - 1;
          while (i > 0 && t < scenes[i].start) i--;
          var s = scenes[i];
          // Cỡ chữ riêng của phần đang chiếu (gói Pro); phần chưa chỉnh hoặc cảnh ảnh thì là 1 = như cũ
          var part = SCENE_PART[s.id];
          R.textScale = (part && data && data.textScale && data.textScale[part]) || 1;
          R.textPart = part || '';   // cho cỡ từng dòng (bodySize đọc data.textEl['<phần>.<dòng>'])
          var lt = t - s.start;
          if (giuCanh) lt = Math.min(wall2, Math.max(s.dur * 0.6, s.dur - 1.6));
          ctx.save();
          /* CỠ ẢNH (user đặt hàng 2026-11-08): phần ảnh phóng to / thu nhỏ quanh TÂM MÀN. Làm ở ĐÂY bằng phép
             biến đổi canvas nên MỌI mẫu (kể cả mẫu tự khai T.layouts / T.scenes.segment) đều theo, khỏi sửa
             từng renderer; nền hiệu ứng vẽ ở trên (T.background) nên không bị co giãn theo.
             Số = cỡ chung (data.photoSize) × cỡ riêng của phần đó (data.segSize[chỉ số phần]). */
          var kAnh = s.id === 'segment' ? photoSizeOf(data, s.segment) : 1;
          R.photoK = kAnh;
          if (kAnh !== 1) {
            ctx.translate(W / 2, H / 2);
            ctx.scale(kAnh, kAnh);
            ctx.translate(-W / 2, -H / 2);
          }
          ((T.scenes && T.scenes[s.id]) || SCENES[s.id])(ctx, R, s, lt, s.dur);
          ctx.restore();
          R.photoK = 1;
          if (T.decorate && T.decorate[s.id]) {
            ctx.save();
            T.decorate[s.id](ctx, R, s, lt, s.dur);
            ctx.restore();
          }
        }
        /* Logo ở GÓC MÀN HÌNH: vẽ NGOÀI vòng cảnh nên hiện ở MỌI cảnh, kể cả cảnh ảnh —
           đúng ý "hiện ở mọi cảnh" user chọn. Đặt góc trên-phải cho khỏi đụng logo 27BigGroup
           (.brand-mark nằm góc trên-trái, xem xem-slide.php). */
        if (data && data.mono === 'gc') {
          var gcm = monoOpts(R, R.u * 4.4);
          if (gcm) {
            ctx.save();
            // Đo BỀ NGANG THẬT rồi mới đặt: đoán theo cỡ chữ thì phông viết tay nét rộng bị cắt mất một bên
            var gw = SlideMonogram.measure(ctx, gcm).w;
            SlideMonogram.draw(ctx, W - R.u * 2.6 - gw / 2, R.u * 2.4 + gcm.px * MONO_H * 0.5,
                               Object.assign({}, gcm, { alpha: 0.85 }));
            ctx.restore();
          }
        }
        if (T.frame) T.frame(ctx, R, wall2);
      }
    };
  }

  root.SlidePhotoTemplates = root.SlidePhotoTemplates || {};
  /**
   * Logo + chữ góc trái trong video — cùng số đo với .brand-mark (show.css + photo-show.css).
   * Gói Pro ẩn hẳn (`show: false`) hoặc thay bằng logo + chữ riêng, nên phải chịu được: không có
   * ảnh (chỉ chữ), không có chữ (chỉ ảnh).
   *
   * ⚠️ Ở PHOTO-KIT chứ không ở photo-player: phần mềm dựng video trên máy tính (slide_studio/) vẽ
   *    cùng một cái logo này. Để hai bản riêng là có ngày web đổi mà video tải về vẫn logo cũ —
   *    tệ hơn nữa, bản nào quên vẽ thì thành "gỡ logo miễn phí", đúng thứ gói Pro bán.
   * ⚠️ `logo.naturalWidth || logo.width`: ảnh có thể là <img> (web) hoặc ImageBitmap (phần mềm).
   */
  function drawBrand(ctx, w, h, logo, opts) {
    var o = opts || {};
    if (o.show === false) return;
    var label = o.label || '';
    var lgW = logo ? (logo.naturalWidth || logo.width || 0) : 0;
    var lgH = logo ? (logo.naturalHeight || logo.height || 0) : 0;
    if (!label && !lgW) return;
    var portrait = h > w * 1.25;
    var u = portrait ? Math.min(w * 0.0145, h * 0.0115) : Math.min(w * 0.01, h * 0.0178);
    /* Cỡ logo theo cài đặt gói Pro. ⚠️ Nhân SAU khi đã kẹp clamp, giống hệt CSS
       (show.css: calc(clamp(...) * var(--brand-scale))) — nhân trước thì video lệch màn chiếu. */
    var k = (o.size || 100) / 100;
    var fs = Math.max(10, Math.min(16, u * 0.72)) * k;
    var lh = Math.max(14, Math.min(30, u * 1.25)) * k;
    var gap = fs * 0.7;
    var padX = fs * 0.9;
    var padY = fs * 0.55;
    ctx.save();
    ctx.font = '500 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
    var tw = label ? ctx.measureText(label).width : 0;
    var lw = lgW ? lh * lgW / lgH : 0;
    var bw = padX * 2 + (lw ? lw + (label ? gap * 2 + 1 : 0) : 0) + tw;
    var bh = Math.max(lh, fs) + padY * 2;
    var x = Math.max(u * 1.6, 14);
    var y = Math.max(u * 1.4, 12);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = 'rgba(38, 28, 22, .5)';
    roundRectPath(ctx, x, y, bw, bh, bh / 2);
    ctx.fill();
    var tx = x + padX;
    if (lw) {
      ctx.drawImage(logo, tx, y + (bh - lh) / 2, lw, lh);
      if (label) {
        ctx.fillStyle = 'rgba(255, 255, 255, .35)';
        ctx.fillRect(tx + lw + gap, y + (bh - fs * 1.1) / 2, 1, fs * 1.1);
        tx += lw + gap * 2 + 1;
      }
    }
    if (label) {
      ctx.fillStyle = '#f4ede4';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx, y + bh / 2);
    }
    ctx.restore();
  }

  root.SlidePhotoKit = {
    drawBrand: drawBrand,
    TAU: TAU,
    clamp01: clamp01,
    clamp: clamp,
    lerp: lerp,
    easeOut: easeOut,
    easeIn: easeIn,
    easeInOut: easeInOut,
    smooth: smooth,
    enter: enter,
    leave: leave,
    hash: hash,
    makeCanvas: makeCanvas,
    radialSprite: radialSprite,
    paperNoise: paperNoise,
    heartPath: heartPath,
    archPath: archPath,
    ellipsePath: ellipsePath,
    lancetPath: lancetPath,
    rectPath: rectPath,
    squirclePath: squirclePath,
    roundRectPath: roundRectPath,
    markShape: markShape,
    inZone: inZone,
    slotSrc: slotSrc,   // khoá ảnh của một ô, kèm vùng cắt riêng của ô đó
    put: put,
    shine: shine,
    flourish: flourish,
    fontOf: fontOf,
    fit: fit,
    aspectFor: aspectFor,
    kenBurns: kenBurns,
    drawCover: drawCover,
    drawBlank: drawBlank,
    drawPrint: drawPrint,
    slotScale: slotScale,
    photoK: photoK,
    fullScreen: fullScreen,
    shadowSprite: shadowSprite,
    coupleNames: coupleNames,
    gapOf: gapOf,         // hệ số giãn khoảng cách cảnh mở đầu (khách chỉnh ở trang sửa)
    ageLabel: ageLabel,   // nhãn dưới số tuổi, khách tự đặt được
    countUp: countUp,     // số chạy tăng dần, giữ nguyên phần chữ ("128 tỷ")
    /* Logo lồng chữ cái — ba hàm này mở ra cho MẪU TỰ VẺ CẢNH `opening`.
       ⚠️ Ba vị trí `tt` / `amp` / `dt` đều nằm TRONG cảnh mở đầu, nên mẫu nào đè cảnh ấy mà không tự vẽ
       logo là khách bật logo xong chẳng thấy gì (chỉ còn vị trí `gc` ở góc màn, do draw() lo). */
    monoOpts: monoOpts,   // bộ tham số ở cỡ gốc `base`; null = khách không bật logo
    fitMono: fitMono,     // thu cỡ cho VỪA khoảng trống — khách kéo cỡ 200% thì nhiều chỗ hết chỗ thật
    MONO_H: MONO_H,       // chiều cao logo = px * MONO_H
    LAYOUTS: LAYOUTS,
    SCENES: SCENES, // cảnh chữ mặc định — mẫu tự vẽ cảnh riêng có thể gọi lại (vd than-quang vẽ trong nửa màn hình)
    SCENE_PART: SCENE_PART,
    define: function (id, theme) {
      root.SlidePhotoTemplates[id] = { create: function (env) { return create(theme, env); } };
    }
  };
})(window);
