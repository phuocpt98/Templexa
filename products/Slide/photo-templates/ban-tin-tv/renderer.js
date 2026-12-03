/*
 * Mẫu slide ảnh cưới "Bản tin TMXTV" (ban-tin-tv) — user đặt hàng 2026-10-13:
 * *"ý tưởng về bản tin thời sự trên TV, có những phân khúc phỏng vấn, đài truyền hình là TMXTV,
 * sẽ có các đoạn hội thoại như Nóng, phát hiện cặp đôi…, thêm các phần Phóng viên thường trú…,
 * nói chung Slide ảnh cưới này sẽ rất khác so với các mẫu trước"*.
 *
 * NGÔN NGỮ THIẾT KẾ — trường quay thời sự, KHÔNG có một nét lãng mạn nào của 71 mẫu còn lại:
 *   - nền là TRƯỜNG QUAY: tường xanh navy, tường màn hình mờ, quả cầu dây kinh tuyến, đèn rọi
 *     trên đỉnh, sàn bóng ở chân — dựng MỘT LẦN trong layout();
 *   - đồ đạc cố định ở MỌI CẢNH (frame): logo đài **TMXTV** + đèn TRỰC TIẾP nhấp nháy ở góc trên
 *     phải, và **DÒNG CHỮ CHẠY** dưới chân màn ("NÓNG · …") kèm đồng hồ ngày phát sóng;
 *   - ảnh của khách KHÔNG nhuộm màu, luôn nằm trong MÀN HÌNH có khung bezel + vệt kính + vạch quét;
 *   - chữ dẫn chương trình đi theo lối **THẺ DƯỚI MÀN** (lower third): hộp đỏ "mào" + thanh tên
 *     quét ngang từ trái sang;
 *   - các phân khúc: phỏng vấn trong trường quay (cảnh `couple`), phóng sự phóng viên thường trú
 *     (cảnh `story`), cầu truyền hình hai đầu nhà trai / nhà gái (cảnh `family`), lịch phát sóng
 *     (cảnh `date`), kết thúc bản tin (cảnh `thanks`).
 *
 * ⚠️ LOGO ĐÀI PHẢI Ở GÓC TRÊN **PHẢI**. Góc trên trái đã có thẻ thương hiệu của chính sản phẩm
 *    (`K.drawBrand` của photo-player.js vẽ ở `x = u*1.6, y = u*1.4` — SAU renderer, nên nó đè lên).
 *    Đặt logo đài ở đó là hai thẻ chồng nhau, mà không lỗi nào nổ ra.
 * ⚠️ CẢNH PHẦN ẢNH KHÔNG CÓ `s.index` — hạt giống kenBurns phải lấy từ `slot.index`, không thì
 *    `kenBurns` trả NaN, `drawCover` im lặng không vẽ gì và ô ảnh TRẮNG TRƠN (bẫy số 1 của kit).
 * ⚠️ MẪU TỰ VẼ CẢNH `opening` THÌ PHẢI TỰ VẼ LOGO LỒNG CHỮ CÁI: ba vị trí `tt` / `amp` / `dt` nằm
 *    trong cảnh ấy (chỉ `gc` là do kit lo). Bỏ quên thì khách bật logo xong chẳng thấy gì.
 * ⚠️ VẼ CHỮ LÊN CANVAS KHÔNG LÀM TRÌNH DUYỆT TẢI WEBFONT — phông thứ ba (Anton, dùng cho dòng tin
 *    giật tít và số ngày) phải tự `document.fonts.load` trong setup().
 * ⚠️ DÒNG CHỮ CHẠY nướng sẵn vào một canvas rồi mỗi khung chỉ `drawImage`: vẽ lại cả dòng chữ dài
 *    60 lần/giây là tụt khung hình. Khoá đệm có CẢ NỘI DUNG nên khách gõ lại là tự dựng lại.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;

  var TRANG = '#ffffff';
  var KHOI = 'rgba(221, 232, 246, .82)';      // chữ phụ trên nền navy
  var DO = '#e11d34';                          // đỏ tin nóng
  var DO_SAM = '#8d0f22';
  var XANH = '#43b8ff';                        // xanh màn hình (đường nét, nhãn phụ)
  var VANG = '#ffc53d';
  var NAVY_SANG = '#12294a';
  var NAVY = '#0a1830';
  var NAVY_SAU = '#050d1c';

  var ANTON = '"Anton", sans-serif';           // phông thứ ba: giật tít + số ngày

  /** Lề an toàn: chừa chỗ cho dòng chữ chạy ở chân màn + thẻ logo đài ở góc trên phải. */
  function caoChay(R) { return R.u * (R.portrait ? 3.4 : 3.8); }

  /** Ô ảnh thứ `i` trong thư viện — cảnh chữ mượn tạm làm hình hiện trường. */
  function slotAt(R, i) {
    var sc = (R.tl && R.tl.scenes) || [];
    var ds = [];
    for (var k = 0; k < sc.length; k++) {
      if (sc[k].id === 'segment' && sc[k].slots) ds = ds.concat(sc[k].slots);
      if (ds.length > i) break;
    }
    return ds[i] || { index: i, label: 'Ảnh cưới', file: '', photo: null };
  }

  // ── Mấy lớp chữ hay dùng ────────────────────────────────────────────────
  /** Chữ HOA giãn nét kiểu nhãn thời sự (phông tên của mẫu — khách đổi được). */
  function caps(R, text, size, maxW, color, spacing, weight) {
    return R.text({
      text: text, font: R.fonts.name, size: size, weight: weight || 600,
      spacing: spacing == null ? 0.14 : spacing, upper: true,
      color: color || TRANG, maxWidth: maxW
    });
  }

  /** Chữ thân bài. */
  function than(R, text, size, maxW, color, weight, italic) {
    return R.text({
      text: text, font: R.fonts.body, size: size, weight: weight || 500,
      italic: !!italic, color: color || KHOI, maxWidth: maxW
    });
  }

  /** GIẬT TÍT: Anton, chữ hoa, nén ngang — dòng chữ to nhất của bản tin. */
  function titLon(R, text, size, maxW, color) {
    return R.text({
      text: text, font: ANTON, size: size, weight: 400, spacing: 0.01, upper: true,
      color: color || TRANG, maxWidth: maxW
    });
  }

  /**
   * Xếp các lớp chữ thành một khối dọc, mỗi lớp hiện sau lớp trước `step` giây.
   * `parts`: [{ layer, gap } | { height, gap } | { mono, gap }]
   */
  function stack(ctx, R, parts, cx, cy, lt, delay, out, step) {
    var total = 0;
    var i;
    var cao = function (p) { return p.layer ? p.layer.height : (p.height || 0); };
    for (i = 0; i < parts.length; i++) total += cao(parts[i]) + (parts[i].gap || 0);
    var y = cy - total / 2;
    var st = step == null ? 0.26 : step;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      var e = K.enter(lt, delay + i * st, 1.3);
      if (p.mono) {
        if (root.SlideMonogram) {
          root.SlideMonogram.draw(ctx, cx, y + cao(p) / 2,
            Object.assign({}, p.mono, { alpha: K.clamp01(e * out) }));
        }
      } else if (p.layer) {
        K.put(ctx, p.layer, cx, y + p.layer.height / 2, e * out * (p.mo == null ? 1 : p.mo),
          (1 - e) * R.u * 1.1);
      }
      y += cao(p) + (p.gap || 0);
    }
    return total;
  }

  /** Nệm tối ở chỗ đặt chữ — ảnh của khách có thể sáng trắng. `tren` = tối ở phía trên. */
  function nem(ctx, x, y, w, h, tren, dam) {
    var g = ctx.createLinearGradient(0, tren ? y : y + h, 0, tren ? y + h : y);
    var a = dam == null ? 0.82 : dam;
    g.addColorStop(0, 'rgba(4, 10, 20, ' + a + ')');
    g.addColorStop(0.5, 'rgba(4, 10, 20, ' + a * 0.42 + ')');
    g.addColorStop(1, 'rgba(4, 10, 20, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  /** Vạch quét ngang kiểu màn hình — chồng lên ảnh cho ra chất "đang phát trên TV". */
  function vachQuet(ctx, x, y, w, h, u, alpha) {
    var buoc = Math.max(2, u * 0.34);
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.07 : alpha;
    ctx.fillStyle = '#000000';
    for (var yy = y; yy < y + h; yy += buoc) ctx.fillRect(x, yy, w, Math.max(1, buoc * 0.42));
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * MÀN HÌNH: ảnh của khách nằm trong một khung bezel tối, viền trong xanh mảnh, vệt kính chéo
   * và vạch quét. Đây là "ô ảnh" chung của cả mẫu — mọi bố cục đều gọi hàm này.
   *
   * ⚠️ `seed` phải lấy từ `slot.index` ở các bố cục phần ảnh (cảnh `segment` không có `s.index`).
   */
  function manHinh(ctx, R, x, y, w, h, slot, lt, dur, seed, o) {
    o = o || {};
    if (w <= 2 || h <= 2) return;
    var u = R.u;
    var alpha = o.alpha == null ? 1 : K.clamp01(o.alpha);
    if (alpha <= 0.005) return;
    var b = o.bezel == null ? Math.max(1, u * 0.42) : o.bezel;
    var img = slot ? R.image(slot.file) : null;
    var ix = x + b;
    var iy = y + b;
    var iw = w - b * 2;
    var ih = h - b * 2;
    ctx.save();
    ctx.globalAlpha = alpha;

    // bóng đổ dưới khung cho màn hình nổi khỏi tường
    if (o.bong !== false) {
      ctx.globalAlpha = alpha * 0.5;
      ctx.drawImage(R.shadow, x - w * 0.3, y - h * 0.26 + h * 0.05, w * 1.6, h * 1.6);
      ctx.globalAlpha = alpha;
    }
    // bezel
    ctx.fillStyle = o.khung || '#060f1e';
    ctx.fillRect(x, y, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(ix, iy, iw, ih);
    ctx.clip();
    if (img) K.drawCover(ctx, img, ix, iy, iw, ih, K.kenBurns(seed, lt, dur, o.kb == null ? 0.07 : o.kb));
    else K.drawBlank(ctx, R, ix, iy, iw, ih, slot || { index: -1, label: 'Ảnh', file: '' });
    if (img && o.dam > 0.002) {
      ctx.fillStyle = 'rgba(5, 12, 24, ' + o.dam + ')';
      ctx.fillRect(ix, iy, iw, ih);
    }
    if (img && o.quet !== false) vachQuet(ctx, ix, iy, iw, ih, u, 0.06);
    // vệt kính chéo ở góc trên trái
    if (o.kinh !== false) {
      var gk = ctx.createLinearGradient(ix, iy, ix + iw * 0.7, iy + ih * 0.9);
      gk.addColorStop(0, 'rgba(255, 255, 255, .11)');
      gk.addColorStop(0.42, 'rgba(255, 255, 255, .02)');
      gk.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gk;
      ctx.fillRect(ix, iy, iw, ih);
    }
    ctx.restore();

    // viền trong: xanh màn hình, hoặc ĐỎ khi ô đang "lên sóng"
    ctx.strokeStyle = o.onAir ? 'rgba(225, 29, 52, .95)' : 'rgba(67, 184, 255, .42)';
    ctx.lineWidth = Math.max(1, u * (o.onAir ? 0.2 : 0.11));
    ctx.strokeRect(ix + 0.5, iy + 0.5, iw - 1, ih - 1);
    ctx.restore();
    ctx.globalAlpha = 1;

    if (o.onAir) nhanDo(ctx, R, ix + u * 0.9, iy + u * 0.9, 'ON AIR', alpha);
    if (o.tag) nhanDo(ctx, R, ix + u * 0.9, iy + u * 0.9, o.tag, alpha, o.tagMau);
  }

  /** Nhãn chữ nhật nhỏ (ON AIR / TRỰC TIẾP / ĐẦU CẦU 1) — góc vuông, chữ hoa nén. */
  function nhanDo(ctx, R, x, y, chu, alpha, mau) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var cao = u * 1.9;
    var cy = u * 1.12;
    var lp = caps(R, chu, cy, u * 26, TRANG, 0.2, 700);
    var rong = lp.width + u * 1.5;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.fillStyle = mau || DO;
    ctx.fillRect(x, y, rong, cao);
    ctx.restore();
    K.put(ctx, lp, x + rong / 2, y + cao / 2, K.clamp01(alpha));
  }

  /**
   * THẺ DƯỚI MÀN (lower third) — chữ ký hình ảnh của cả mẫu:
   *   [hộp đỏ: mào tin]
   *   [thanh navy: tên / tiêu đề]  (+ dòng phụ)
   * Cả khối QUÉT NGANG từ trái sang theo `e` (0..1), chữ hiện sau một nhịp.
   *
   * `o.day` = mép DƯỚI mong muốn: thẻ tự lùi lên cho vừa. ⚠️ Phải có cách neo này vì chiều cao thẻ
   * phụ thuộc chữ của khách (tên dài tự xuống cỡ, dòng phụ có hay không) — chốt cứng một khoảng
   * cách từ đáy màn hình là thẻ thò ra ngoài và bị MÀN HÌNH KẾ TIẾP vẽ đè lên, mất luôn dòng phụ
   * (khổ dọc của cảnh phỏng vấn đã mất đúng như vậy ở ảnh chụp đợt hai).
   */
  function theDuoiMan(ctx, R, x, y, rong, o, lt, delay, out) {
    var u = R.u;
    var e = K.enter(lt, delay, 0.9) * out;
    if (e <= 0.01) return 0;
    var k = K.easeOut(e);
    var mao = o.mao ? caps(R, o.mao, u * 1.2, rong * 0.8, TRANG, 0.22, 700) : null;
    var ten = o.ten ? caps(R, o.ten, u * (o.coTen || 2.9), rong * 0.94, TRANG, 0.06, 600) : null;
    var phu = o.phu ? than(R, o.phu, u * 1.5, rong * 0.9, KHOI, 500) : null;
    var caoMao = mao ? u * 2.1 : 0;
    var caoTen = ten ? ten.height + u * 1.5 : 0;
    var caoPhu = phu ? phu.height + u * 1.1 : 0;
    var caoThanh = caoTen + caoPhu;
    if (o.day != null) y = o.day - (caoMao + caoThanh);
    var yThanh = y + caoMao;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y - u, rong * k, caoMao + caoThanh + u * 2);
    ctx.clip();

    if (mao) {
      var rongMao = mao.width + u * 2.2;
      ctx.fillStyle = DO;
      ctx.fillRect(x, y, rongMao, caoMao);
      // vạt chéo bên phải hộp mào cho ra dáng đồ hoạ thời sự
      ctx.beginPath();
      ctx.moveTo(x + rongMao, y);
      ctx.lineTo(x + rongMao + caoMao * 0.52, y);
      ctx.lineTo(x + rongMao, y + caoMao);
      ctx.closePath();
      ctx.fill();
      K.put(ctx, mao, x + rongMao / 2, y + caoMao / 2, 1);
    }
    if (caoThanh > 0) {
      var g = ctx.createLinearGradient(x, 0, x + rong, 0);
      g.addColorStop(0, 'rgba(8, 23, 46, .94)');
      g.addColorStop(0.72, 'rgba(8, 23, 46, .84)');
      g.addColorStop(1, 'rgba(8, 23, 46, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, yThanh, rong, caoThanh);
      ctx.fillStyle = DO;
      ctx.fillRect(x, yThanh, Math.max(1, u * 0.36), caoThanh);
      if (phu) {
        ctx.fillStyle = 'rgba(67, 184, 255, .5)';
        ctx.fillRect(x + u * 1.3, yThanh + caoTen - u * 0.1, rong * 0.42, Math.max(1, u * 0.07));
      }
    }
    ctx.restore();

    var ec = K.enter(lt, delay + 0.22, 1.1) * out;
    if (ten) K.put(ctx, ten, x + u * 1.3 + ten.width / 2, yThanh + caoTen / 2, ec, (1 - ec) * u * 0.8);
    if (phu) K.put(ctx, phu, x + u * 1.3 + phu.width / 2, yThanh + caoTen + caoPhu / 2 - u * 0.2, ec, (1 - ec) * u * 0.6);
    return caoMao + caoThanh;
  }

  /** Chiều cao hộp lời dẫn — đo TRƯỚC khi vẽ để chỗ gọi còn xếp chỗ cho vừa khung. */
  function caoHop(R, parts) {
    var cao = R.u * 3.2;
    for (var i = 0; i < parts.length; i++) {
      cao += (parts[i].layer ? parts[i].layer.height : 0) + (parts[i].gap || 0);
    }
    return cao;
  }

  /** Hộp lời dẫn / lời bình: vạch xanh bên trái, nền navy mờ, chữ thân bài. */
  function hopDan(ctx, R, x, y, w, parts, lt, delay, out) {
    var u = R.u;
    var e = K.enter(lt, delay, 1.2) * out;
    if (e <= 0.01) return 0;
    var cao = caoHop(R, parts);
    var i;
    ctx.save();
    ctx.globalAlpha = K.clamp01(e) * 0.9;
    ctx.fillStyle = 'rgba(7, 20, 40, .82)';
    ctx.fillRect(x, y, w, cao);
    ctx.fillStyle = XANH;
    ctx.fillRect(x, y, Math.max(1, u * 0.3), cao);
    ctx.restore();
    ctx.globalAlpha = 1;
    var yy = y + u * 1.6;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!p.layer) { yy += p.gap || 0; continue; }
      var ep = K.enter(lt, delay + 0.18 + i * 0.2, 1.2) * out;
      K.put(ctx, p.layer, x + u * 1.5 + p.layer.width / 2, yy + p.layer.height / 2, ep, (1 - ep) * u * 0.7);
      yy += p.layer.height + (p.gap || 0);
    }
    return cao;
  }

  /** Quả cầu dây kinh tuyến — đồ hoạ nền quen mặt của mọi bản tin thời sự. */
  function quaCau(ctx, cx, cy, r, mau, alpha) {
    var i;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = mau;
    ctx.lineWidth = Math.max(1, r * 0.006);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.stroke();
    for (i = -3; i <= 3; i++) {   // vĩ tuyến
      var yy = cy + (i / 4) * r;
      var rx = Math.sqrt(Math.max(0, r * r - (yy - cy) * (yy - cy)));
      ctx.beginPath();
      ctx.ellipse(cx, yy, rx, rx * 0.17, 0, 0, TAU);
      ctx.stroke();
    }
    for (i = 0; i < 6; i++) {     // kinh tuyến
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * Math.abs(Math.cos(i / 6 * Math.PI)), r, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * TƯỜNG TRƯỜNG QUAY — dựng MỘT LẦN trong layout(), mỗi khung hình chỉ dán lại.
   * Vẽ cả trăm nét (tường màn hình + quả cầu + lưới hạt + vạch quét) mỗi khung là tụt khung hình.
   */
  function dungNen(R) {
    var W = Math.max(2, Math.round(R.W));
    var H = Math.max(2, Math.round(R.H));
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var i;
    var j;

    var gd = g.createLinearGradient(0, 0, 0, H);
    gd.addColorStop(0, NAVY_SANG);
    gd.addColorStop(0.46, NAVY);
    gd.addColorStop(1, NAVY_SAU);
    g.fillStyle = gd;
    g.fillRect(0, 0, W, H);

    // đèn rọi trên đỉnh
    var den = g.createRadialGradient(W * 0.5, -H * 0.18, 0, W * 0.5, -H * 0.18, H * 0.95);
    den.addColorStop(0, 'rgba(126, 196, 255, .3)');
    den.addColorStop(0.55, 'rgba(90, 160, 230, .08)');
    den.addColorStop(1, 'rgba(90, 160, 230, 0)');
    g.fillStyle = den;
    g.fillRect(0, 0, W, H);

    // quả cầu dây lệch sang phải, bị khung cắt bớt
    quaCau(g, W * 0.78, H * 0.44, Math.min(W, H) * 0.46, 'rgba(90, 170, 240, .5)', 0.3);

    // TƯỜNG MÀN HÌNH: lưới ô chữ nhật mờ, vài ô sáng hơn
    var oW = u * 7.4;
    var oH = u * 4.3;
    var khe = u * 0.5;
    g.save();
    for (j = 0; j * (oH + khe) < H * 0.82; j++) {
      for (i = 0; i * (oW + khe) < W + oW; i++) {
        var hx = K.hash(i * 7.3 + j * 13.1 + 2.4);
        var x = i * (oW + khe) + (j % 2 ? -oW * 0.5 : 0);
        var y = j * (oH + khe) + u * 0.6;
        g.fillStyle = 'rgba(46, 104, 176, ' + (0.05 + hx * 0.09).toFixed(3) + ')';
        g.fillRect(x, y, oW, oH);
        if (hx > 0.88) {
          g.fillStyle = 'rgba(67, 184, 255, .1)';
          g.fillRect(x, y, oW, Math.max(1, u * 0.16));
        }
      }
    }
    g.restore();

    // lưới hạt kiểu bản đồ, dồn vào dải giữa
    g.save();
    var buoc = u * 1.5;
    for (j = 0; j * buoc < H; j++) {
      for (i = 0; i * buoc < W; i++) {
        var hv = K.hash(i * 3.1 + j * 9.7 + 0.7);
        if (hv < 0.72) continue;
        var dy = Math.abs(j * buoc - H * 0.5) / (H * 0.5);
        var a = (1 - dy) * 0.22 * hv;
        if (a < 0.01) continue;
        g.fillStyle = 'rgba(120, 198, 255, ' + a.toFixed(3) + ')';
        g.fillRect(i * buoc, j * buoc, Math.max(1, u * 0.14), Math.max(1, u * 0.14));
      }
    }
    g.restore();

    // sàn bóng ở chân màn + vệt sáng phản chiếu
    var san = g.createLinearGradient(0, H * 0.78, 0, H);
    san.addColorStop(0, 'rgba(3, 8, 16, 0)');
    san.addColorStop(0.5, 'rgba(3, 8, 16, .55)');
    san.addColorStop(1, 'rgba(3, 8, 16, .9)');
    g.fillStyle = san;
    g.fillRect(0, H * 0.78, W, H * 0.22);
    var loe = g.createRadialGradient(W * 0.5, H * 0.9, 0, W * 0.5, H * 0.9, W * 0.5);
    loe.addColorStop(0, 'rgba(80, 160, 235, .12)');
    loe.addColorStop(1, 'rgba(80, 160, 235, 0)');
    g.fillStyle = loe;
    g.fillRect(0, H * 0.74, W, H * 0.26);

    // vạch quét toàn màn + tối bốn góc
    vachQuet(g, 0, 0, W, H, u, 0.05);
    var vig = g.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.78);
    vig.addColorStop(0, 'rgba(2, 6, 14, 0)');
    vig.addColorStop(1, 'rgba(2, 6, 14, .72)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    return c;
  }

  // ── Đồ đạc cố định: logo đài + dòng chữ chạy ────────────────────────────
  /**
   * Logo đài ở góc trên PHẢI (góc trên trái đã có thẻ thương hiệu của sản phẩm) kèm đèn TRỰC TIẾP.
   * `wall` là đồng hồ liên tục nên đèn nhấp nháy đều, không giật lại ở mỗi vòng slide.
   */
  function logoDai(ctx, R, wall) {
    var u = R.u;
    var P = R.portrait;
    var cao = u * (P ? 3 : 3.2);
    var lp = caps(R, 'TMXTV', cao * 0.52, u * 30, TRANG, 0.08, 700);
    var tp = caps(R, 'Trực tiếp', cao * 0.3, u * 20, TRANG, 0.2, 600);
    var rong = lp.width + u * 2.2;
    var x = R.W - rong - u * (P ? 1.6 : 2);
    /* ⚠️ Khách chọn LOGO LỒNG CHỮ CÁI "ở góc màn" thì bộ khung vẽ nó ở ĐÚNG GÓC TRÊN PHẢI
       (photo-kit.js: `W - u*2.6 - gw/2`, y ≈ u*2.4) — và vẽ SAU frame nên nó đè lên. Thấy có
       logo ấy thì tụt thẻ đài xuống dưới; góc trên TRÁI thì đã có thẻ thương hiệu của sản phẩm
       (K.drawBrand), nên không còn chỗ nào khác. */
    var ne = (R.data && R.data.mono === 'gc') ? u * 6.2 : 0;
    var y = u * (P ? 1.6 : 1.8) + ne;
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = 'rgba(6, 16, 32, .72)';
    ctx.fillRect(x, y, rong, cao);
    ctx.fillStyle = DO;
    ctx.fillRect(x, y, rong, Math.max(1, u * 0.26));
    ctx.restore();
    K.put(ctx, lp, x + rong / 2, y + cao * 0.42, 0.98);

    // đèn TRỰC TIẾP: chấm đỏ nhấp nháy + chữ, nằm ngay dưới logo
    var nhay = 0.55 + 0.45 * Math.sin(wall * 3.1);
    var hy = y + cao + u * 0.7;
    var hr = u * 0.42;
    var hx = R.W - u * (P ? 1.6 : 2) - hr;
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = 'rgba(225, 29, 52, ' + (0.45 + nhay * 0.55).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(hx, hy + hr, hr, 0, TAU);
    ctx.fill();
    ctx.restore();
    K.put(ctx, tp, hx - hr - u * 0.5 - tp.width / 2, hy + hr, 0.85);
  }

  /** Nội dung dòng chữ chạy — ghép từ chính dữ liệu khách đã gõ. */
  function chuChay(R) {
    var d = R.data || {};
    var ten = K.coupleNames(d);
    var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, false);
    var manh = [];
    if (d.title) manh.push(d.title);
    if (ten) manh.push('Nóng · phát hiện cặp đôi ' + ten + ' chính thức về chung một nhà');
    if (info) manh.push('Hôn lễ cử hành ngày ' + info.short);
    manh.push('TMXTV đưa tin từ hiện trường');
    if (d.story && d.story.length && d.story[0].title) manh.push('Phóng sự: ' + d.story[0].title);
    return manh.join('   ✦   ');
  }

  /**
   * Dòng chữ chạy nướng sẵn vào canvas (đệm theo NỘI DUNG + cỡ chữ, nên khách gõ lại là dựng lại).
   * Canvas chứa đủ nhiều bản nối đuôi nhau để một lượt `drawImage` phủ hết bề ngang màn.
   */
  function dungChay(R, chu) {
    var u = R.u;
    var size = u * 1.62;
    var key = chu + '|' + Math.round(size * 10) + '|' + Math.round(R.W);
    if (R.chay && R.chay.key === key) return R.chay;
    var g0 = K.makeCanvas(1, 1).getContext('2d');
    g0.font = '500 ' + size + 'px ' + R.fonts.body;
    var mot = Math.max(10, Math.ceil(g0.measureText(chu + '   ✦   ').width));
    var lan = Math.max(2, Math.ceil((R.W + mot) / mot) + 1);
    var c = K.makeCanvas(mot * lan, Math.ceil(size * 2.1));
    var g = c.getContext('2d');
    g.font = '500 ' + size + 'px ' + R.fonts.body;
    g.textBaseline = 'middle';
    g.fillStyle = '#eaf2fb';
    for (var i = 0; i < lan; i++) g.fillText(chu + '   ✦   ', i * mot, c.height / 2);
    R.chay = { key: key, canvas: c, step: mot };
    return R.chay;
  }

  /** Thanh chữ chạy ở chân màn: [NÓNG] [chữ chạy] [ngày phát sóng]. */
  function thanhChay(ctx, R, wall) {
    var u = R.u;
    var W = R.W;
    var H = R.H;
    var cao = caoChay(R);
    var y = H - cao;
    var d = R.data || {};
    var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, false);

    ctx.save();
    ctx.fillStyle = 'rgba(6, 16, 32, .93)';
    ctx.fillRect(0, y, W, cao);
    ctx.fillStyle = DO;
    ctx.fillRect(0, y, W, Math.max(1, u * 0.22));
    ctx.restore();

    // hộp NÓNG
    var np = caps(R, 'Nóng', u * 1.5, u * 20, TRANG, 0.2, 700);
    var rongN = np.width + u * 2.4;
    ctx.save();
    ctx.fillStyle = DO;
    ctx.fillRect(0, y + u * 0.22, rongN, cao - u * 0.22);
    ctx.beginPath();
    ctx.moveTo(rongN, y + u * 0.22);
    ctx.lineTo(rongN + cao * 0.36, y + u * 0.22);
    ctx.lineTo(rongN, y + cao);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    K.put(ctx, np, rongN / 2, y + cao / 2 + u * 0.1, 1);

    // ngày phát sóng ở mép phải
    var ngay = info ? info.short : '';
    var np2 = ngay ? caps(R, ngay, u * 1.42, u * 24, TRANG, 0.1, 600) : null;
    var rongR = np2 ? np2.width + u * 2.4 : 0;
    if (np2) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 28, 54, .95)';
      ctx.fillRect(W - rongR, y + u * 0.22, rongR, cao - u * 0.22);
      ctx.fillStyle = 'rgba(67, 184, 255, .5)';
      ctx.fillRect(W - rongR, y + u * 0.22, Math.max(1, u * 0.12), cao - u * 0.22);
      ctx.restore();
      K.put(ctx, np2, W - rongR / 2, y + cao / 2 + u * 0.1, 0.95);
    }

    // chữ chạy ở khoảng giữa
    var x0 = rongN + cao * 0.36 + u * 1.2;
    var x1 = W - rongR - u * 1.2;
    if (x1 - x0 < u * 6) return;
    var ch = dungChay(R, chuChay(R));
    var toc = u * 5.6;                                  // px mỗi giây
    var off = (wall * toc) % ch.step;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y, x1 - x0, cao);
    ctx.clip();
    ctx.drawImage(ch.canvas, Math.round(x0 - off), Math.round(y + (cao - ch.canvas.height) / 2 + u * 0.1));
    ctx.restore();
  }

  // ── Mấy cụm chữ dùng lại giữa các cảnh ──────────────────────────────────
  /**
   * Hàng TÊN kiểu bảng tên thời sự: "VĂN KHÁNH" ⟨tim / logo lồng chữ⟩ "KHỞI MY".
   * `mono` khác null thì logo lồng chữ cái (vị trí 'amp') thay chỗ trái tim.
   */
  function hangTen(ctx, R, d, cx, cy, rong, lt, delay, out, mono) {
    var u = R.u;
    var ph = d.placeholder || {};
    var keys = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];
    var P = R.portrait;
    var co = u * (P ? 3.6 : 4.2);
    var t1 = caps(R, d[keys[0]] || '', co, rong * 0.42, TRANG, 0.08, 600);
    var t2 = caps(R, d[keys[1]] || '', co, rong * 0.42, TRANG, 0.08, 600);
    /* ⚠️ VẬT ĐẶT GIỮA HAI TÊN PHẢI TO BẰNG CHỮ VÀ HỞ RỘNG HƠN MỘT KHOẢNG CÁCH TỪ.
       Logo lồng chữ cái là HAI chữ cái lồng vào nhau: ép xuống 3,4u (nhỏ hơn cỡ tên 4,2u) thì hai
       chữ ấy dính bệt vào nhau, mà khe 1,5u lại hẹp hơn khoảng cách giữa hai TỪ (~2,2u) nên nó đọc
       ra như một chữ cái nữa của cái tên — user báo "chữ đè lên nhau" đúng chỗ này (2026-10-13).
       Cùng bài học đã ghi ở mẫu xanh-o-liu với đôi nhẫn. */
    var giua = mono ? K.fitMono(mono, u * (P ? 4.6 : 5.2)) : null;
    var rongGiua = giua && root.SlideMonogram ? root.SlideMonogram.measure(ctx, giua).w : u * 2.6;
    var khe = u * (P ? 2.4 : 2.9);
    var tong = t1.width + t2.width + rongGiua + khe * 2;
    var x = cx - tong / 2;
    var e1 = K.enter(lt, delay, 1.2) * out;
    var e2 = K.enter(lt, delay + 0.2, 1.2) * out;
    var eg = K.enter(lt, delay + 0.12, 1.2) * out;
    K.put(ctx, t1, x + t1.width / 2, cy, e1 * (ph[keys[0]] ? 0.55 : 1), (1 - e1) * u);
    var gx = x + t1.width + khe + rongGiua / 2;
    if (giua && root.SlideMonogram) {
      root.SlideMonogram.draw(ctx, gx, cy, Object.assign({}, giua, { alpha: K.clamp01(eg) }));
    } else {
      traiTim(ctx, gx, cy, u * 1.15, eg);
    }
    K.put(ctx, t2, x + t1.width + khe * 2 + rongGiua + t2.width / 2, cy, e2 * (ph[keys[1]] ? 0.55 : 1), (1 - e2) * u);
    return tong;
  }

  /** Trái tim đỏ đặc — vật duy nhất "ấm" trong cả mẫu, đặt giữa hai cái tên. */
  function traiTim(ctx, cx, cy, r, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.fillStyle = DO;
    /* ⚠️ `heartPath(ctx, cx, cy, w, h)` cần CẢ HAI số đo. Thiếu `h` thì mọi toạ độ y thành NaN,
       đường dẫn rỗng, `fill()` không vẽ gì — KHÔNG lỗi nào nổ ra, chỉ là trái tim biến mất
       (đã mất đúng như vậy ở cảnh mở đầu và cầu truyền hình, chụp ảnh ra mới thấy). */
    K.heartPath(ctx, cx, cy, r * 2.1, r * 2.1);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Nhãn chuyên mục nhỏ ở trên đầu cảnh: vạch đỏ + chữ hoa giãn nét. */
  function nhanMuc(ctx, R, cx, y, chu, e, mau) {
    if (e <= 0.01 || !chu) return;
    var u = R.u;
    var lp = caps(R, chu, u * 1.35, R.W * 0.7, mau || XANH, 0.3, 600);
    var w = lp.width;
    K.put(ctx, lp, cx, y, e);
    ctx.save();
    ctx.globalAlpha = K.clamp01(e) * 0.85;
    ctx.fillStyle = DO;
    var vw = u * 2.6 * e;
    ctx.fillRect(cx - w / 2 - u * 1.1 - vw, y - u * 0.08, vw, Math.max(1, u * 0.16));
    ctx.fillRect(cx + w / 2 + u * 1.1, y - u * 0.08, vw, Math.max(1, u * 0.16));
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  K.define('ban-tin-tv', {
    /* Nền là TRƯỜNG QUAY NAVY SẪM nên mọi nấc chữ của kit phải là tông sáng. */
    ink: '#f2f7ff',
    inkSoft: KHOI,
    accent: XANH,
    accentDeep: '#7fcbff',
    line: '67, 184, 255',
    metal: [[0, '#ffffff'], [0.45, '#dceeff'], [0.75, '#8fd0ff'], [1, '#ffffff']],
    shine: '235, 246, 255',
    textHalo: 'rgba(3, 9, 20, .62)',
    paper: '#081730',            // khung ảnh khi kit tự vẽ drawPrint (mẫu này tự vẽ màn hình)
    paperStroke: 'rgba(67, 184, 255, .4)',
    printRadius: 0,
    /* Ô ảnh TRỐNG là một màn hình chưa có tín hiệu: navy sáng hơn tường để thấy rõ chỗ thiếu ảnh. */
    blank: '#16304f',
    blankLine: '130, 200, 255',
    blankText: '226, 240, 255',
    blankLabel: '150, 205, 255',
    shadow: 'rgba(2, 7, 16, .62)',
    shadowAlpha: 0.5,
    portraitShadowAlpha: 0.45,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '2, 6, 14',
    wash: '8, 23, 46',

    setup: function (R) {
      /* ⚠️ Vẽ chữ lên canvas KHÔNG làm trình duyệt tải webfont — phông thứ ba (Anton) phải tự xin.
         Tải xong, photo-player.js bắt `loadingdone` rồi gọi invalidate() nên chữ tự vẽ lại. */
      if (root.document && document.fonts && document.fonts.load) {
        document.fonts.load('400 64px ' + ANTON, 'Aa Ăă Ơơ Ưư Đđ 0123456789').catch(function () {});
      }
    },

    layout: function (R) {
      R.tuong = dungNen(R);
      R.chay = null;   // dòng chữ chạy phụ thuộc bề ngang màn -> dựng lại
    },

    dispose: function (R) {
      R.tuong = null;
      R.chay = null;
    },

    background: function (ctx, R) {
      if (!R.tuong || R.tuong.width !== Math.round(R.W)) R.tuong = dungNen(R);
      ctx.drawImage(R.tuong, 0, 0);
    },

    /* Đồ đạc của đài — vẽ TRÊN mọi thứ, ở mọi cảnh.
       ⚠️ PHẢI TRẢ `globalAlpha` VỀ 1 TRƯỚC KHI RA. `K.put()` đặt `ctx.globalAlpha` rồi KHÔNG trả
          lại, mà photo-kit.js gọi `T.frame` KHÔNG bọc trong save/restore — nên độ mờ còn sót lại
          sẽ dính sang khung hình SAU, bắt đầu ngay từ lệnh vẽ nền. Hậu quả: nền navy vẽ ở 0,95
          và cảnh TRƯỚC hiện mờ mờ xuyên qua (đo được ở mọi ảnh chụp đợt đầu: chữ của cảnh mở đầu
          còn in bóng trên cảnh phỏng vấn). */
    frame: function (ctx, R, wall) {
      var t = wall == null ? 0 : wall;
      logoDai(ctx, R, t);
      thanhChay(ctx, R, t);
      ctx.globalAlpha = 1;
    },

    scenes: {
      /* ══ MỞ ĐẦU — TIN GIỜ CHÓT: hình hiện trường phủ kín, giật tít, bảng tên hai người ══ */
      opening: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.1);
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);

        // hình hiện trường phủ kín màn, chừa thanh chữ chạy
        var hC = H - caoChay(R);
        manHinh(ctx, R, 0, 0, W, hC, slotAt(R, 0), lt, dur, 3,
          { alpha: K.enter(lt, 0, 1.6) * out, dam: 0.34, bezel: 0, bong: false });
        ctx.save();
        ctx.globalAlpha = K.clamp01(out);
        nem(ctx, 0, hC * 0.3, W, hC * 0.7, false, 0.88);
        nem(ctx, 0, 0, W, hC * 0.22, true, 0.5);
        ctx.restore();

        /* ⚠️ MẪU TỰ VẼ CẢNH MỞ ĐẦU THÌ PHẢI TỰ VẼ LOGO LỒNG CHỮ CÁI — ba vị trí tt / amp / dt nằm
           đúng ở đây. Nền navy sẫm nên đổi màu logo sang TRẮNG, màu mặc định lấy từ `accentDeep`
           sẽ chìm vào tường. */
        /* ⚠️ `fitMono` CHỈ THU NHỎ, không phóng to — cỡ ở đây là trần thật sự. Để 3,2u cho vị trí
           'amp' thì logo bé hơn hẳn cỡ tên (4,2u) và hai chữ cái lồng nhau dính bệt lại. */
        var mono = K.monoOpts(R, u * (d.mono === 'amp' ? 4.8 : 4));
        if (mono) mono = Object.assign({}, mono, { color: TRANG, sep: 'rgba(6, 16, 32, .6)' });

        var x = u * (P ? 2.2 : 3.4);
        var rong = W - x * 2;
        /* ⚠️ XẾP TỪ DƯỚI LÊN, THEO CHIỀU CAO ĐO ĐƯỢC của từng lớp chữ — đừng chốt cứng khoảng cách
           tính từ hàng tên. Tiêu đề dài thì tự thu nhỏ, tiêu đề ngắn thì cao gần gấp đôi, nên một
           con số cố định là lúc thưa lúc ĐÈ LÊN TÊN (user báo đúng vậy 2026-10-13: "Lễ thành hôn"
           và dòng dẫn đè lên tên cô dâu chú rể).
           `kg` = nút "Giãn khoảng cách" khách kéo ở trang sửa, chỉ nhân vào KHE HỞ, không nhân vào
           chữ — kéo giãn mà chữ cũng to lên thì lại đè tiếp. */
        var kg = K.gapOf(d);
        var coTen = u * (P ? 3.6 : 4.2);
        var caoTen = caps(R, (d.groom || d.bride || 'M'), coTen, rong * 0.42, TRANG, 0.08, 600).height;
        var yKhoi = hC - u * (P ? 6 : 6.6);          // tâm hàng tên — neo gần đáy như cũ

        if (mono && d.mono === 'tt' && root.SlideMonogram) {
          var mtt = K.fitMono(mono, u * 5.6);
          root.SlideMonogram.draw(ctx, W / 2, u * (P ? 11 : 12),
            Object.assign({}, mtt, { alpha: K.clamp01(K.enter(lt, 0.3, 1.3) * out) }));
        }

        /* Dòng dẫn kiểu phát thanh viên — nằm NGAY TRÊN hàng tên, cách đúng một khe. */
        var dan = than(R, 'Bản tin đặc biệt · Phát hiện cặp đôi chính thức về chung một nhà',
          u * (P ? 1.55 : 1.75), rong * 0.9, 'rgba(226, 238, 252, .9)', 500, true);
        var yDan = yKhoi - caoTen / 2 - u * 2.2 * kg - dan.height / 2;

        // GIẬT TÍT: tiêu đề khách gõ, chữ Anton hoa, gạch đỏ dày bên dưới
        var tieu = (d.title || '').trim();
        var tl = tieu ? titLon(R, tieu, u * (P ? 6.8 : 8.2), rong * 0.96) : null;
        if (tl) {
          var yGach = yDan - dan.height / 2 - u * 2 * kg;        // mép DƯỚI của gạch đỏ
          var yTit = yGach - u * 1.3 - tl.height / 2;            // tâm tít
          var et = K.enter(lt, 0.5, 1.2);
          // tít quét ra từ trái
          ctx.save();
          ctx.beginPath();
          ctx.rect(x - u, yTit - tl.height, (tl.width + u * 2) * K.easeOut(et), tl.height * 2.4);
          ctx.clip();
          K.put(ctx, tl, x + tl.width / 2, yTit, out);
          ctx.restore();
          ctx.save();
          ctx.globalAlpha = K.clamp01(et * out);
          ctx.fillStyle = DO;
          ctx.fillRect(x, yGach - u * 0.4, tl.width * K.easeOut(et), Math.max(2, u * 0.4));
          ctx.restore();
          ctx.globalAlpha = 1;
        }

        var ed = K.enter(lt, 0.95, 1.2);
        K.put(ctx, dan, x + dan.width / 2, yDan, ed * out, (1 - ed) * u);

        // bảng tên hai người + ngày phát sóng
        hangTen(ctx, R, d, W / 2, yKhoi, W * (P ? 0.92 : 0.8), lt, 1.25, out,
          mono && d.mono === 'amp' ? mono : null);
        var yNgay = yKhoi + caoTen / 2 + u * 1.5 * kg;
        if (info) {
          var ngay = caps(R, info.weekday + ' · ' + info.short, u * 1.4, W * 0.8, XANH, 0.26, 600);
          var en = K.enter(lt, 1.7, 1.2);
          K.put(ctx, ngay, W / 2, yNgay + ngay.height / 2,
            en * out * ((d.placeholder || {}).date ? 0.5 : 1), (1 - en) * u);
          yNgay += ngay.height;
        }
        if (mono && d.mono === 'dt' && root.SlideMonogram) {
          var mdt = K.fitMono(mono, u * 4.6);
          root.SlideMonogram.draw(ctx, W / 2, Math.min(hC - u * 2, yNgay + u * 2.4 * kg + mdt.px * K.MONO_H * 0.5),
            Object.assign({}, mdt, { alpha: K.clamp01(K.enter(lt, 1.9, 1.3) * out) }));
        }

        // mào TIN GIỜ CHÓT ở góc trên trái của vùng hình (dưới thẻ thương hiệu)
        theDuoiMan(ctx, R, x, u * (P ? 6.4 : 6.8), rong * (P ? 0.86 : 0.5),
          { mao: 'Tin giờ chót', ten: 'TMXTV đưa tin', coTen: 2.1, phu: 'Trực tiếp từ hiện trường' },
          lt, 0.15, out);
      },

      /* ══ KHÁCH MỜI TRONG TRƯỜNG QUAY — hai màn hình phỏng vấn + lời dẫn ══ */
      couple: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var ph = d.placeholder || {};
        var out = K.leave(lt, dur, 1.1);
        var hC = H - caoChay(R);
        var people = [
          { key: 'groom', role: 'Chú rể', name: d.groom, file: K.slotSrc(d, 'groomPhoto', d.groomPhoto), label: 'Ảnh chú rể' },
          { key: 'bride', role: 'Cô dâu', name: d.bride, file: K.slotSrc(d, 'bridePhoto', d.bridePhoto), label: 'Ảnh cô dâu' }
        ];
        if (d.brideFirst) people.reverse();

        nhanMuc(ctx, R, W / 2, u * (P ? 7.4 : 7.8), 'Khách mời trong trường quay',
          K.enter(lt, 0.1, 1.2) * out);

        /* LỜI DẪN dựng TRƯỚC để biết hộp cao bao nhiêu, rồi mới chia chỗ cho hai màn hình:
           hộp neo vào ĐÁY vùng an toàn, màn hình lấy đúng phần còn lại.
           ⚠️ Không đo trước thì hộp chạy xuống dưới THANH CHỮ CHẠY và nuốt mất mấy dòng cuối —
              khách gõ lời chào dài là mất chữ mà không lỗi nào nổ ra (thấy ở ảnh chụp đợt đầu). */
        var le = u * (P ? 2.2 : 3.4);
        var tw = W - le * 2;
        var loi = [];
        if ((d.greetTitle || '').trim()) {
          loi.push({ layer: caps(R, d.greetTitle.trim(), u * (P ? 2.4 : 2.6), tw * 0.9, TRANG, 0.1, 600), gap: u * 1.1 });
        }
        if (d.greetText) {
          loi.push({
            layer: R.paragraph({
              text: d.greetText, font: R.fonts.body, size: u * (P ? 1.85 : 1.9), weight: 400,
              color: 'rgba(230, 240, 252, .92)', maxWidth: tw * 0.9, lineHeight: 1.7,
              maxLines: P ? 4 : 3, halo: 'rgba(3, 9, 20, .5)'
            }), gap: 0
          });
        }
        var caoLoi = loi.length ? caoHop(R, loi) : 0;
        var yHop = hC - u * 1.4 - caoLoi;

        // hai màn hình phỏng vấn: khổ ngang nằm cạnh nhau, khổ dọc xếp trên dưới
        var yTop = u * (P ? 10.4 : 11);
        var vung = {
          x: le,
          y: yTop,
          w: tw,
          h: (loi.length ? yHop - u * 2 : hC - u * 3) - yTop
        };
        var khe = u * 1.6;
        for (var i = 0; i < 2; i++) {
          var pr = people[i];
          var e = K.enter(lt, 0.25 + i * 0.3, 1.3);
          var bx = P ? vung.x : vung.x + i * (vung.w / 2 + khe / 2);
          var by = P ? vung.y + i * (vung.h / 2 + khe / 2) : vung.y;
          var bw = P ? vung.w : vung.w / 2 - khe / 2;
          var bh = P ? vung.h / 2 - khe / 2 : vung.h;
          manHinh(ctx, R, bx, by, bw, bh, { index: -1, label: pr.label, file: pr.file }, lt, dur,
            i * 13 + 5, { alpha: K.clamp01(e * out) * (ph[pr.key] ? 0.6 : 1), tag: i ? 'Cầu 2' : 'Cầu 1', tagMau: i ? 'rgba(10, 28, 54, .9)' : DO });
          // thẻ dưới màn của từng người, nằm đè lên chân màn hình
          theDuoiMan(ctx, R, bx + u * 0.9, 0, bw - u * 1.8,
            { day: by + bh - u * 1, mao: pr.role, ten: pr.name || '', coTen: P ? 2.5 : 2.3,
              phu: 'Nhân vật chính của bản tin' },
            lt, 0.6 + i * 0.3, out);
        }

        // LỜI DẪN của phát thanh viên = ô "Lời chào đầu slide" khách gõ
        if (loi.length) hopDan(ctx, R, le, yHop, tw, loi, lt, 1.3, out);
      },

      /* ══ MÀO PHÓNG SỰ — tấm thẻ chuyên mục giữa hai phần ══ */
      storyTitle: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        var hC = H - caoChay(R);
        var cy = hC * 0.47;
        var e = K.enter(lt, 0.15, 1.2);

        // hai vệt chéo quét qua: đỏ rồi xanh
        ctx.save();
        ctx.globalAlpha = K.clamp01(e * out) * 0.9;
        var veW = W * 1.2;
        var k = K.easeOut(e);
        ctx.fillStyle = 'rgba(141, 15, 34, .55)';
        ctx.beginPath();
        ctx.moveTo(-W * 0.2 + veW * (1 - k), cy - u * 9);
        ctx.lineTo(W * 1.1, cy - u * 9);
        ctx.lineTo(W * 1.1, cy - u * 5.4);
        ctx.lineTo(-W * 0.2 + veW * (1 - k) + u * 3.4, cy - u * 5.4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(12, 45, 84, .6)';
        ctx.beginPath();
        ctx.moveTo(W * 1.2 - veW * (1 - k), cy + u * 5.6);
        ctx.lineTo(-W * 0.1, cy + u * 5.6);
        ctx.lineTo(-W * 0.1, cy + u * 9.2);
        ctx.lineTo(W * 1.2 - veW * (1 - k) - u * 3.4, cy + u * 9.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.globalAlpha = 1;

        nhanMuc(ctx, R, W / 2, cy - u * (P ? 7 : 7.2), 'Phóng sự đặc biệt', e * out);
        /* Mẫu này chỉ khai cho hạng mục ĐÁM CƯỚI (lib/photo_templates.php), nên tên chuyên mục
           là cố định; đổi hạng mục về sau thì phải sửa cả chỗ khai báo. */
        var tenMuc = 'Câu chuyện tình yêu';
        var tl = titLon(R, tenMuc, u * (P ? 7.2 : 8.4), W * 0.86);
        K.put(ctx, tl, W / 2, cy, e * out, (1 - e) * u * 1.6);
        var ten = K.coupleNames(d);
        if (ten) {
          var es = K.enter(lt, 0.8, 1.2);
          var sp = than(R, ten, u * (P ? 2.2 : 2.4), W * 0.8, KHOI, 500, true);
          K.put(ctx, sp, W / 2, cy + u * (P ? 7.4 : 7.6), es * out, (1 - es) * u);
        }
      },

      /* ══ PHÓNG SỰ — phóng viên thường trú tường thuật từng mốc ══ */
      story: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var item = s.item || {};
        var out = K.leave(lt, dur, 1);
        var hC = H - caoChay(R);
        var ben = s.index % 2 === 0 ? 1 : -1;   // đổi bên mỗi mốc cho khỏi đơn điệu
        var le = u * (P ? 2.2 : 3.4);
        var yTop = u * (P ? 7.6 : 8);

        var hinhW;
        var hinhH;
        var hinhX;
        var hinhY;
        var tx;
        var tw;
        var ty;
        if (P) {
          hinhW = W - le * 2;
          hinhH = hC * 0.4;
          hinhX = le;
          hinhY = yTop;
          tx = le;
          tw = W - le * 2;
          ty = yTop + hinhH + u * 2.6;
        } else {
          hinhW = (W - le * 2) * 0.52;
          hinhH = hC - yTop - u * 3.4;
          hinhX = ben > 0 ? le : W - le - hinhW;
          hinhY = yTop;
          tw = (W - le * 2) * 0.42;
          tx = ben > 0 ? W - le - tw : le;
          ty = yTop + u * 1;
        }

        var slot = { file: K.slotSrc(R.data, 'story:' + s.index, item.photo), index: -1, label: 'Ảnh kỷ niệm' };
        if (!item.photo) slot = slotAt(R, 2 + s.index);
        var ep = K.enter(lt, 0.2, 1.3);
        manHinh(ctx, R, hinhX + ben * (1 - ep) * u * 4, hinhY, hinhW, hinhH, slot, lt, dur,
          s.index * 17 + 31, { alpha: K.clamp01(ep * 1.3) * out, tag: 'Hiện trường' });

        // thẻ phóng viên thường trú đè lên chân hình
        theDuoiMan(ctx, R, hinhX + u * 0.9, 0, hinhW - u * 1.8,
          { day: hinhY + hinhH - u * 1, mao: 'Phóng viên thường trú',
            ten: K.coupleNames(R.data) || 'TMXTV', coTen: 2.1,
            phu: 'Tường thuật từ hiện trường' }, lt, 0.5, out);

        // khối chữ của mốc
        var parts = [];
        if (item.when) {
          parts.push({ layer: caps(R, item.when, u * 1.4, tw * 0.9, VANG, 0.26, 600), gap: u * 1.5 });
        }
        if (item.title) {
          parts.push({ layer: titLon(R, item.title, u * (P ? 4.6 : 5), tw * 0.96), gap: u * 1.4 });
        }
        if (item.text) {
          parts.push({
            layer: R.paragraph({
              text: item.text, font: R.fonts.body, size: u * (P ? 1.9 : 1.85), weight: 400,
              color: 'rgba(232, 241, 253, .92)', maxWidth: tw * 0.94, lineHeight: 1.7,
              maxLines: P ? 6 : 7, halo: 'rgba(3, 9, 20, .5)'
            }), gap: 0
          });
        }
        if (!parts.length) return;
        if (P) {
          // Khổ dọc: hộp nằm dưới hình, nhưng không bao giờ được chạm thanh chữ chạy
          hopDan(ctx, R, tx, Math.min(ty, hC - u * 1.2 - caoHop(R, parts)), tw, parts, lt, 0.7, out);
        } else {
          stack(ctx, R, parts, tx + tw / 2, hC * 0.5, lt, 0.7, out, 0.24);
        }
      },

      /* ══ LỊCH PHÁT SÓNG — bảng ngày giờ kiểu bản tin dự báo ══ */
      date: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
        if (!info) return;
        var mo = (d.placeholder || {}).date ? 0.5 : 1;
        var out = K.leave(lt, dur, 1);
        var hC = H - caoChay(R);
        var cy = hC * 0.5;
        var e0 = K.enter(lt, 0.15, 1.2);

        nhanMuc(ctx, R, W / 2, u * (P ? 8 : 8.4), 'Lịch phát sóng', e0 * out);
        var cap = than(R, 'Trực tiếp · Hôn lễ được cử hành vào', u * (P ? 1.9 : 2.1), W * 0.84, KHOI, 500, true);
        K.put(ctx, cap, W / 2, u * (P ? 12 : 12.4), e0 * out, (1 - e0) * u);

        // bảng ngày: một tấm màn hình navy, số ngày khổ khổng lồ bên trong
        var bw = W * (P ? 0.84 : 0.56);
        var bh = u * (P ? 26 : 24);
        var bx = W / 2 - bw / 2;
        var by = cy - bh * 0.42;
        var e1 = K.enter(lt, 0.45, 1.2);
        ctx.save();
        ctx.globalAlpha = K.clamp01(e1 * out);
        ctx.fillStyle = 'rgba(7, 20, 40, .86)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = DO;
        ctx.fillRect(bx, by, bw, Math.max(2, u * 0.34));
        ctx.strokeStyle = 'rgba(67, 184, 255, .4)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        ctx.restore();
        ctx.globalAlpha = 1;

        var wd = caps(R, info.weekday, u * 1.5, bw * 0.8, XANH, 0.3, 600);
        K.put(ctx, wd, W / 2, by + u * 3.4, K.enter(lt, 0.7, 1.2) * out * mo);

        var e2 = K.enter(lt, 0.9, 1.3);
        var day = R.text({ text: info.day, font: ANTON, size: u * (P ? 15 : 14), weight: 400, gradient: true });
        var cyDay = by + bh * 0.5;
        K.put(ctx, day, W / 2, cyDay, e2 * out * mo, (1 - e2) * u * 2);
        var spec = { font: R.fonts.name, size: u * (P ? 1.7 : 1.9), weight: 600, spacing: 0.22, upper: true, color: '#f2f7ff', maxWidth: bw * 0.26 };
        var tl = R.text(Object.assign({ text: info.monthLabel }, spec));
        var tr = R.text(Object.assign({ text: 'Năm ' + info.year }, spec));
        var gap = day.width / 2 + u * (P ? 2.6 : 3.4);
        K.put(ctx, tl, W / 2 - gap - tl.width / 2, cyDay, e2 * out * mo);
        K.put(ctx, tr, W / 2 + gap + tr.width / 2, cyDay, e2 * out * mo);
        ctx.save();
        ctx.globalAlpha = K.clamp01(e2 * out) * 0.5;
        ctx.fillStyle = XANH;
        var lh = u * 7 * e2;
        ctx.fillRect(W / 2 - gap + u * 0.4, cyDay - lh / 2, Math.max(1, u * 0.1), lh);
        ctx.fillRect(W / 2 + gap - u * 0.4, cyDay - lh / 2, Math.max(1, u * 0.1), lh);
        ctx.restore();
        ctx.globalAlpha = 1;

        var e3 = K.enter(lt, 1.4, 1.2);
        if (info.lunar) {
          var lp = than(R, info.lunar, u * (P ? 1.8 : 1.9), bw * 0.9, KHOI, 500, true);
          K.put(ctx, lp, W / 2, by + bh - u * 3.2, e3 * out * mo, (1 - e3) * u);
        }
        var ten = K.coupleNames(d);
        if (ten) {
          var sp = caps(R, ten, u * (P ? 2.6 : 2.9), W * 0.8, TRANG, 0.1, 600);
          K.put(ctx, sp, W / 2, by + bh + u * (P ? 4.4 : 4.8), K.enter(lt, 1.7, 1.2) * out);
        }
      },

      /* ══ CẦU TRUYỀN HÌNH — hai đầu cầu nhà trai / nhà gái ══ */
      family: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var Wd = root.SlideWedding;
        var out = K.leave(lt, dur, 1);
        var hC = H - caoChay(R);
        var e0 = K.enter(lt, 0.1, 1.2);
        var sides = [
          { label: 'Đầu cầu nhà trai', father: d.groomFather, mother: d.groomMother, role: 'Chú rể', child: d.groom },
          { label: 'Đầu cầu nhà gái', father: d.brideFather, mother: d.brideMother, role: 'Cô dâu', child: d.bride }
        ];
        if (d.brideFirst) sides.reverse();
        sides = sides.filter(function (side) { return side.father || side.mother; });
        if (!sides.length) return;
        var hai = sides.length > 1;

        nhanMuc(ctx, R, W / 2, u * (P ? 8 : 8.4), 'Cầu truyền hình hai đầu', e0 * out);

        var colW = P ? W * 0.84 : W * (hai ? 0.4 : 0.64);
        sides.forEach(function (side, i) {
          var cx = P || !hai ? W / 2 : W * (i ? 0.73 : 0.27);
          var cy = P && hai ? hC * (i ? 0.72 : 0.36) : hC * 0.53;
          var parts = [];
          parts.push({ layer: caps(R, side.label, u * 1.35, colW * 0.9, XANH, 0.26, 600), gap: u * 2.2 });
          if (side.father) parts.push({ layer: caps(R, Wd.withTitle(side.father, 'Ông'), u * (P ? 2.5 : 2.6), colW * 0.94, TRANG, 0.06, 600), gap: u * 1.3 });
          if (side.mother) parts.push({ layer: caps(R, Wd.withTitle(side.mother, 'Bà'), u * (P ? 2.5 : 2.6), colW * 0.94, TRANG, 0.06, 600), gap: u * 1.3 });
          parts[parts.length - 1].gap = u * 2.4;
          parts.push({ layer: than(R, side.role, u * 1.5, colW * 0.8, KHOI, 500, true), gap: u * 1.4 });
          if (side.child) parts.push({ layer: titLon(R, side.child, u * (P ? 4.4 : 4.6), colW * 0.94), gap: 0 });
          stack(ctx, R, parts, cx, cy, lt, 0.4 + i * 0.3, out, 0.2);
        });

        // vạch nối giữa hai đầu cầu + nhãn ở chính giữa
        if (hai) {
          var e1 = K.enter(lt, 0.9, 1.3) * out;
          ctx.save();
          ctx.globalAlpha = K.clamp01(e1) * 0.6;
          ctx.strokeStyle = 'rgba(67, 184, 255, .8)';
          ctx.lineWidth = Math.max(1, u * 0.09);
          if (ctx.setLineDash) ctx.setLineDash([u * 0.9, u * 0.7]);
          ctx.beginPath();
          if (P) {
            ctx.moveTo(W / 2, hC * 0.5);
            ctx.lineTo(W / 2, hC * 0.58);
          } else {
            ctx.moveTo(W * 0.42, hC * 0.53);
            ctx.lineTo(W * 0.58, hC * 0.53);
          }
          ctx.stroke();
          if (ctx.setLineDash) ctx.setLineDash([]);
          ctx.restore();
          ctx.globalAlpha = 1;
          traiTim(ctx, W / 2, P ? hC * 0.54 : hC * 0.53, u * 1.2, e1);
        }
      },

      /* ══ KẾT THÚC BẢN TIN ══ */
      thanks: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.3);
        var hC = H - caoChay(R);
        var e0 = K.enter(lt, 0.1, 1.3);

        // hình cuối làm nền mờ trong một khung màn hình to
        var slot = s.cover ? { index: -1, label: 'Ảnh cưới', file: s.cover } : slotAt(R, 0);
        manHinh(ctx, R, 0, 0, W, hC, slot, lt, dur, 71,
          { alpha: e0 * out * 0.5, dam: 0.5, bezel: 0, bong: false });
        ctx.save();
        ctx.globalAlpha = K.clamp01(out);
        nem(ctx, 0, hC * 0.18, W, hC * 0.82, false, 0.8);
        ctx.restore();

        nhanMuc(ctx, R, W / 2, u * (P ? 8 : 8.4), 'Kết thúc bản tin', e0 * out);

        var parts = [];
        if (d.thanksTitle) {
          parts.push({ layer: titLon(R, d.thanksTitle, u * (P ? 7.6 : 8.6), W * 0.86), gap: u * 2.4 });
        }
        if (d.thanksText) {
          parts.push({
            layer: R.paragraph({
              text: d.thanksText, font: R.fonts.body, size: u * (P ? 2 : 1.95), weight: 400,
              color: 'rgba(234, 243, 254, .94)', maxWidth: W * (P ? 0.82 : 0.56), lineHeight: 1.75,
              maxLines: 5, halo: 'rgba(3, 9, 20, .55)'
            }), gap: u * 2.8
          });
        }
        var ten = K.coupleNames(d);
        if (ten) {
          parts.push({ layer: caps(R, ten, u * (P ? 3 : 3.2), W * 0.8, TRANG, 0.1, 600), gap: u * 1.2 });
          parts.push({ layer: than(R, 'Bản tin do TMXTV thực hiện · Cảm ơn quý vị đã theo dõi', u * 1.5, W * (P ? 0.86 : 0.6), KHOI, 500, true), gap: 0 });
        }
        if (parts.length) stack(ctx, R, parts, W / 2, hC * 0.5, lt, 0.5, out, 0.3);
      }
    },

    /* ══ BỐ CỤC PHẦN ẢNH — mỗi bố cục là một dạng đồ hoạ của bản tin ══════════════════════
       ⚠️ TẤT CẢ đều lấy hạt giống kenBurns từ `slot.index`: cảnh `segment` KHÔNG có `s.index`,
          dùng nó là NaN -> drawCover im lặng không vẽ -> ô ảnh trắng trơn (bẫy số 1 của kit).
       ⚠️ Thẻ dưới màn chỉ hiện ở PHẦN ẢNH ĐẦU TIÊN (`s.slots[0].index === 0`): slide có cả chục
          phần ảnh, lặp lại một dòng chữ ở phần nào cũng có thì vừa nhàm vừa che mất ảnh. */
    layouts: (function () {
      /** Vùng ảnh của một phần: chừa thanh chữ chạy ở chân màn và lề mảnh hai bên. */
      function vungAnh(R) {
        var u = R.u;
        var le = u * (R.portrait ? 1.6 : 2.2);
        return { x: le, y: le, w: R.W - le * 2, h: R.H - caoChay(R) - le * 1.4 };
      }

      function dauTien(s) { return s.slots && s.slots[0] && s.slots[0].index === 0; }

      /** Thẻ dưới màn chung cho các bố cục (chỉ phần ảnh đầu tiên). */
      function theChung(ctx, R, s, box, lt, out) {
        if (!dauTien(s)) return;
        var u = R.u;
        theDuoiMan(ctx, R, box.x + u * 1, 0, box.w * (R.portrait ? 0.92 : 0.52),
          { day: box.y + box.h - u * 1.2, mao: 'TMXTV',
            ten: K.coupleNames(R.data) || 'Bản tin hình ảnh', coTen: 2.2,
            phu: 'Hình ảnh từ hiện trường' }, lt, 0.75, out);
      }

      /** Lưới ô theo tỉ lệ [x, y, w, h] của vùng ảnh; khổ dọc dùng lưới riêng nếu có. */
      function luoi(cells, cellsP, o) {
        o = o || {};
        return function (ctx, R, s, lt, dur) {
          var u = R.u;
          var out = K.leave(lt, dur, 0.9);
          var box = vungAnh(R);
          var ds = (R.portrait && cellsP ? cellsP : cells);
          var khe = u * (o.khe == null ? 0.7 : o.khe);
          var vao = o.vao || 'mo';
          // dải tiêu đề của bảng tin
          if (o.bang && dauTien(s)) {
            var e = K.enter(lt, 0.1, 1.1) * out;
            var lp = caps(R, o.bang, u * 1.35, box.w * 0.8, TRANG, 0.28, 600);
            ctx.save();
            ctx.globalAlpha = K.clamp01(e) * 0.92;
            ctx.fillStyle = 'rgba(7, 20, 40, .9)';
            ctx.fillRect(box.x, box.y, box.w * K.easeOut(e), u * 2.8);
            ctx.fillStyle = DO;
            ctx.fillRect(box.x, box.y, Math.max(1, u * 0.34) + box.w * 0.08 * K.easeOut(e), u * 2.8);
            ctx.restore();
            ctx.globalAlpha = 1;
            K.put(ctx, lp, box.x + box.w * 0.08 + u * 1.4 + lp.width / 2, box.y + u * 1.4, e);
            box = { x: box.x, y: box.y + u * 3.4, w: box.w, h: box.h - u * 3.4 };
          }
          for (var i = 0; i < ds.length; i++) {
            var slot = (s.slots && s.slots[i]) || { index: i, label: 'Ảnh cưới', file: '' };
            var c = ds[i];
            var x = box.x + c[0] * box.w + khe / 2;
            var y = box.y + c[1] * box.h + khe / 2;
            var w = c[2] * box.w - khe;
            var h = c[3] * box.h - khe;
            var e2 = K.enter(lt, 0.1 + i * 0.16, 1.25);
            var dx = vao === 'truot' ? (1 - e2) * u * 5 * (i % 2 ? -1 : 1) : 0;
            /* ⚠️ Hạt giống từ slot.index — xem lời cảnh báo ở đầu khối layouts. */
            var air = o.onAir && i === (Math.floor(lt / 2.2) % ds.length);
            manHinh(ctx, R, x + dx, y, w, h, slot, lt, dur, (slot.index || 0) * 7 + i,
              { alpha: K.clamp01(e2 * 1.2) * out, onAir: air, dam: air ? 0 : (o.dam || 0) });
          }
          theChung(ctx, R, s, vungAnh(R), lt, out);
        };
      }

      /** MÀN HÌNH LỚN: một ảnh đặt trong màn hình to giữa trường quay, có bệ và bóng phản chiếu. */
      function manHinhLon(ctx, R, s, lt, dur) {
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 0.9);
        var box = vungAnh(R);
        var slot = (s.slots && s.slots[0]) || { index: 0, label: 'Ảnh cưới', file: '' };
        var e = K.enter(lt, 0.1, 1.4);
        var w = box.w * (P ? 0.94 : 0.76);
        var h = Math.min(box.h * 0.78, w * (P ? 1.08 : 0.58));
        var x = box.x + (box.w - w) / 2;
        var y = box.y + (box.h - h) * 0.4;
        // bệ màn hình
        ctx.save();
        ctx.globalAlpha = K.clamp01(e * out) * 0.7;
        ctx.fillStyle = 'rgba(4, 11, 22, .9)';
        ctx.fillRect(x - u * 1.2, y + h, w + u * 2.4, u * 0.9);
        ctx.restore();
        ctx.globalAlpha = 1;
        manHinh(ctx, R, x, y, w, h, slot, lt, dur, (slot.index || 0) * 7 + 3,
          { alpha: K.clamp01(e * 1.2) * out, bezel: u * 0.8, tag: 'Trong trường quay' });
        // bóng phản chiếu dưới bệ
        var img = R.image(slot.file);
        if (img) {
          ctx.save();
          ctx.globalAlpha = K.clamp01(e * out) * 0.16;
          ctx.translate(0, (y + h + u * 0.9) * 2);
          ctx.scale(1, -1);
          ctx.beginPath();
          ctx.rect(x, y + h - h * 0.3, w, h * 0.3);
          ctx.clip();
          K.drawCover(ctx, img, x, y, w, h, K.kenBurns((slot.index || 0) * 7 + 3, lt, dur, 0.07));
          ctx.restore();
          ctx.globalAlpha = 1;
        }
        theChung(ctx, R, s, box, lt, out);
      }

      /** TRƯỜNG QUAY: một màn hình lớn + dãy ảnh nhỏ kiểu bảng điều phối ở chân. */
      function truongQuay(ctx, R, s, lt, dur) {
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 0.9);
        var box = vungAnh(R);
        var khe = u * 0.8;
        var caoNho = box.h * (P ? 0.2 : 0.24);
        var big = (s.slots && s.slots[0]) || { index: 0, label: 'Ảnh cưới', file: '' };
        var e = K.enter(lt, 0.1, 1.3);
        manHinh(ctx, R, box.x, box.y, box.w, box.h - caoNho - khe, big, lt, dur,
          (big.index || 0) * 7 + 1, { alpha: K.clamp01(e * 1.2) * out, tag: 'Đang phát' });
        var n = 4;
        var w = (box.w - khe * (n - 1)) / n;
        for (var i = 0; i < n; i++) {
          var slot = (s.slots && s.slots[i + 1]) || { index: i + 1, label: 'Ảnh cưới', file: '' };
          var e2 = K.enter(lt, 0.4 + i * 0.14, 1.2);
          manHinh(ctx, R, box.x + i * (w + khe), box.y + box.h - caoNho, w, caoNho, slot, lt, dur,
            (slot.index || 0) * 7 + 9, { alpha: K.clamp01(e2 * 1.2) * out, dam: 0.16, bezel: u * 0.3 });
        }
        theChung(ctx, R, s, { x: box.x, y: box.y, w: box.w, h: box.h - caoNho - khe }, lt, out);
      }

      /** CẦU TRUYỀN HÌNH: hai nửa màn, vạch ngăn dày ở giữa có nhãn. */
      function cauNoi(ctx, R, s, lt, dur) {
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 0.9);
        var box = vungAnh(R);
        var khe = u * 1.4;
        for (var i = 0; i < 2; i++) {
          var slot = (s.slots && s.slots[i]) || { index: i, label: 'Ảnh cưới', file: '' };
          var e = K.enter(lt, 0.1 + i * 0.22, 1.25);
          var x = P ? box.x : box.x + i * (box.w / 2 + khe / 2);
          var y = P ? box.y + i * (box.h / 2 + khe / 2) : box.y;
          var w = P ? box.w : box.w / 2 - khe / 2;
          var h = P ? box.h / 2 - khe / 2 : box.h;
          manHinh(ctx, R, x + (P ? 0 : (1 - e) * u * 4 * (i ? 1 : -1)), y, w, h, slot, lt, dur,
            (slot.index || 0) * 7 + i, { alpha: K.clamp01(e * 1.2) * out, tag: 'Đầu cầu ' + (i + 1), tagMau: i ? 'rgba(10, 28, 54, .9)' : DO });
        }
        var e3 = K.enter(lt, 0.55, 1.2) * out;
        if (e3 > 0.02) {
          var lp = caps(R, 'Cầu truyền hình', u * 1.2, box.w * 0.5, TRANG, 0.26, 600);
          var cx = box.x + box.w / 2;
          var cy = box.y + box.h / 2;
          ctx.save();
          ctx.globalAlpha = K.clamp01(e3) * 0.95;
          ctx.fillStyle = DO;
          ctx.fillRect(cx - lp.width / 2 - u * 1.4, cy - u * 1.1, lp.width + u * 2.8, u * 2.2);
          ctx.restore();
          K.put(ctx, lp, cx, cy, e3);
        }
        theChung(ctx, R, s, box, lt, out);
      }

      return {
        // một ảnh phủ kín: hình trực tiếp từ hiện trường
        'truc-tiep': function (ctx, R, s, lt, dur) {
          var u = R.u;
          var out = K.leave(lt, dur, 0.9);
          var slot = (s.slots && s.slots[0]) || { index: 0, label: 'Ảnh cưới', file: '' };
          var e = K.enter(lt, 0, 1.5);
          var hC = R.H - caoChay(R);
          manHinh(ctx, R, 0, 0, R.W, hC, slot, lt, dur, (slot.index || 0) * 7 + 5,
            { alpha: K.clamp01(e * 1.2) * out, bezel: 0, bong: false, tag: 'Trực tiếp' });
          ctx.save();
          ctx.globalAlpha = K.clamp01(out);
          nem(ctx, 0, hC * 0.56, R.W, hC * 0.44, false, 0.6);
          ctx.restore();
          ctx.globalAlpha = 1;
          theChung(ctx, R, s, { x: u * 1.6, y: 0, w: R.W - u * 3.2, h: hC }, lt, out);
        },
        'man-hinh-lon': manHinhLon,
        'cau-noi': cauNoi,
        // ba đầu cầu: một hình lớn + hai hình nhỏ
        'ba-dau-cau': luoi(
          [[0, 0, 0.58, 1], [0.58, 0, 0.42, 0.5], [0.58, 0.5, 0.42, 0.5]],
          [[0, 0, 1, 0.52], [0, 0.52, 0.5, 0.48], [0.5, 0.52, 0.5, 0.48]],
          { vao: 'truot' }),
        // bảng tin bốn hình
        'bang-tin': luoi(
          [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]],
          null, { bang: 'Bản tin hình ảnh' }),
        'truong-quay': truongQuay,
        // tường màn hình: sáu ô, một ô "lên sóng" đổi theo thời gian
        'tuong-man-hinh': luoi(
          [[0, 0, 1 / 3, 0.5], [1 / 3, 0, 1 / 3, 0.5], [2 / 3, 0, 1 / 3, 0.5],
            [0, 0.5, 1 / 3, 0.5], [1 / 3, 0.5, 1 / 3, 0.5], [2 / 3, 0.5, 1 / 3, 0.5]],
          [[0, 0, 0.5, 1 / 3], [0.5, 0, 0.5, 1 / 3], [0, 1 / 3, 0.5, 1 / 3],
            [0.5, 1 / 3, 0.5, 1 / 3], [0, 2 / 3, 0.5, 1 / 3], [0.5, 2 / 3, 0.5, 1 / 3]],
          { onAir: true, dam: 0.28, bang: 'Tường màn hình' })
      };
    })()
  });
})(window);
