/*
 * Mẫu slide ảnh cưới "Xanh ô liu" (xanh-o-liu) — dựng theo bộ 6 ảnh mẫu user gửi 2026-10-06,
 * SỬA LẠI 2026-10-11: user bảo "mỗi khi phát ảnh thì đang có lớp phủ màu xanh đang chưa đẹp,
 * thay vì cho màu xanh vào ảnh thì hãy cho màu xanh đó vào nền và trang trí thêm hoạ tiết".
 *
 * Ngôn ngữ thiết kế BÂY GIỜ:
 *   - ẢNH CỦA KHÁCH GIỮ NGUYÊN MÀU THẬT, không nhuộm gì cả;
 *   - màu ô liu chuyển hết xuống NỀN: một bức tường ô liu sẫm có hoạ tiết (lưới trám mảnh,
 *     nhành ô liu bốn góc, khung chỉ vàng), ảnh dán lên tường ấy như ảnh in viền kem;
 *   - hai mép có HOA VĂN NGOẶC dọc mảnh kiểu art-deco, giữa thân ngoặc là hạt trám;
 *   - một THANH MỜ nằm ngang ôm lấy ngày cưới;
 *   - tiêu đề bằng chữ VIẾT TAY trắng nét mảnh, swash dài (Pinyon Script);
 *   - tên hai người bằng SANS CHỮ HOA giãn chữ, giữa là logo ĐÔI NHẪN;
 *   - vài cảnh vẫn LẤY ẢNH LÀM NỀN phủ kín (user dặn từ đầu: "một vài trang sẽ có nền là ảnh") —
 *     chỉ phủ NỆM TỐI TRUNG TÍNH chỗ đặt chữ, KHÔNG nhuộm sắc;
 *   - cảnh ngày cưới: BA ẢNH DỌC, số ngày / tháng / năm khổ KHỔNG LỒ đè lên chân ảnh;
 *   - các phần ảnh xếp lưới: rãnh và lề là NỀN Ô LIU, mỗi ảnh viền chỉ kem mảnh.
 *
 * ⚠️ KHÁC HẲN mẫu `ngay-chung-doi` (cũng tông xanh rêu): mẫu kia là MẢNG MÀU ĐẶC + hoa văn vàng
 *    + đĩa than quay. Ở đây hoạ tiết chìm, ảnh thật là nhân vật chính.
 *
 * ⚠️ ĐỔI NỀN TỪ KEM SANG Ô LIU SẪM LÀ ĐỔI CẢ BẢNG MÀU CHỮ. Mọi chữ trước đây đứng trên nền kem
 *    (`story`, `family`, và các nấc `ink` / `inkSoft` / `metal` / `textHalo` của bộ khung) đều phải
 *    lật sang TÔNG SÁNG; quên một chỗ là chữ tối trên nền tối, không lỗi nào nổ ra. Riêng CHỮ NẰM
 *    TRONG THẺ TRẮNG (ô chữ của lưới ảnh, thẻ tiêu đề câu chuyện) thì vẫn phải là vàng SẪM.
 * ⚠️ Chữ trắng nằm trên ẢNH BẤT KỲ nên cảnh nào dùng ảnh làm nền đều phải có NỆM TỐI chuyển sắc
 *    ở chỗ đặt chữ — ảnh của khách có thể sáng trắng. Nay ảnh không bị nhuộm sẫm nữa nên nệm càng
 *    phải đủ dày.
 * ⚠️ Nền + hoạ tiết vẽ MỘT LẦN vào canvas phụ trong `layout()` rồi mỗi khung hình chỉ dán lại —
 *    vẽ lại từng nét mỗi khung hình là tụt khung hình thấy rõ ở máy yếu.
 * ⚠️ Cảnh phần ảnh KHÔNG có `s.index`; hạt giống kenBurns phải lấy từ `slot.index`.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;

  var TRANG = '#ffffff';
  /* HAI SẮC VÀNG, đừng dùng lẫn: `VANG_OLIU` sẫm chỉ dành cho chữ nằm TRONG THẺ TRẮNG,
     `VANG_SANG` dành cho mọi chữ đứng trên nền ô liu. Dùng ngược là chữ chìm nghỉm. */
  var VANG_OLIU = '#8d7f4e';
  var VANG_SANG = '#dcc98d';
  var SANG = '#eef1e4';            // chữ chính trên nền ô liu
  var SANG_MO = 'rgba(230, 234, 216, .84)';
  var NEN_TREN = '#4c5742';
  var NEN_GIUA = '#3a4430';
  var NEN_DUOI = '#272e1f';

  var SCRIPT = '"Pinyon Script", cursive';
  var SERIF = '"Cormorant Garamond", serif';
  var SO = '"Playfair Display", serif';     // phông thứ ba: số ngày khổ lớn

  /** Lề (và rãnh) của mọi cảnh xếp ảnh — chỗ bức tường ô liu lộ ra. MỘT chỗ duy nhất để các
      cảnh lưới / ngày cưới / tiêu đề câu chuyện luôn chừa đúng một khoảng như nhau. */
  function leAnh(R) { return R.u * (R.portrait ? 2 : 2.6); }

  /** Ô ảnh thứ `i` trong thư viện — cảnh chữ mượn tạm để làm nền hoặc ảnh ghép. */
  function slotAt(R, i) {
    var sc = (R.tl && R.tl.scenes) || [];
    var ds = [];
    for (var k = 0; k < sc.length; k++) {
      if (sc[k].id === 'segment' && sc[k].slots) ds = ds.concat(sc[k].slots);
      if (ds.length > i) break;
    }
    return ds[i] || { index: i, label: 'Ảnh cưới', file: '', photo: null };
  }

  /**
   * Ảnh phủ kín một ô — GIỮ NGUYÊN MÀU THẬT của khách.
   * `dam` 0..1 = độ tối phủ thêm, CHỈ dùng ở cảnh có chữ trắng đè lên ảnh; màu phủ là xám-đen
   * trung tính, không phải ô liu.
   * `vien` = true thì viền chỉ kem mảnh quanh ô, cho ảnh nổi lên khỏi bức tường ô liu.
   *
   * ⚠️ Bản cũ nhuộm bằng `globalCompositeOperation = 'color'` + một lớp tối 0,18 CỐ ĐỊNH (kể cả
   *    `dam` = 0). User bảo ảnh bị phủ xanh, nhìn chưa đẹp — nay bỏ hẳn cả hai, `dam` = 0 nghĩa là
   *    ảnh sạch hoàn toàn.
   */
  function veAnh(ctx, R, x, y, w, h, slot, lt, dur, seed, dam, vien, loNen) {
    var img = slot ? R.image(slot.file) : null;
    /* `loNen`: cảnh lấy ảnh làm nền mà khách CHƯA CÓ ẢNH NÀO thì để lộ bức tường ô liu có hoạ tiết,
       đẹp hơn hẳn một mảng đặc kín màn. Riêng trong khung xem trước vẫn vẽ ô trống như thường —
       đó là chỗ nhắc khách "ảnh đặt vào đây", mất đi là khách không biết đường. */
    if (!img && loNen && !R.preview) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(seed, lt, dur, 0.07));
    else K.drawBlank(ctx, R, x, y, w, h, slot || { index: -1, label: 'Ảnh', file: '' });
    if (img && dam > 0.002) {
      ctx.fillStyle = 'rgba(18, 21, 15, ' + dam + ')';
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
    if (vien) {
      ctx.save();
      ctx.strokeStyle = 'rgba(243, 240, 226, .8)';
      ctx.lineWidth = Math.max(1, R.u * 0.16);
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      ctx.restore();
    }
  }

  /** Nệm tối chuyển sắc ở chỗ đặt chữ — ảnh của khách có thể sáng trắng. */
  function nem(ctx, x, y, w, h, tren) {
    var g = ctx.createLinearGradient(0, tren ? y : y + h, 0, tren ? y + h : y);
    g.addColorStop(0, 'rgba(26, 32, 20, .72)');
    g.addColorStop(0.55, 'rgba(26, 32, 20, .3)');
    g.addColorStop(1, 'rgba(26, 32, 20, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  /**
   * HOA VĂN NGOẶC dọc ở mép: một nét dọc mảnh, hai đầu loe thành mũi nhọn, giữa thân gắn hạt trám.
   * `lat` = -1 thì lật sang mép phải.
   */
  function ngoac(ctx, R, x, yc, cao, alpha, lat, mau) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var d = lat || 1;
    var i;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = mau || 'rgba(255, 255, 255, .8)';
    ctx.lineWidth = Math.max(1, u * 0.09);
    ctx.lineCap = 'round';
    // thân dọc
    ctx.beginPath();
    ctx.moveTo(x, yc - cao / 2 + u * 1.4);
    ctx.lineTo(x, yc + cao / 2 - u * 1.4);
    ctx.stroke();
    // hai đầu loe
    for (i = -1; i <= 1; i += 2) {
      var ey = yc + i * cao / 2;
      ctx.beginPath();
      ctx.moveTo(x, ey - i * u * 1.4);
      ctx.quadraticCurveTo(x, ey - i * u * 0.3, x + d * u * 1.5, ey);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, ey - i * u * 1.4);
      ctx.quadraticCurveTo(x, ey - i * u * 0.3, x - d * u * 1.5, ey);
      ctx.stroke();
      // hạt trám nhỏ ở hai đầu
      ctx.save();
      ctx.translate(x, ey - i * u * 2.1);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = mau || 'rgba(255, 255, 255, .8)';
      ctx.fillRect(-u * 0.22, -u * 0.22, u * 0.44, u * 0.44);
      ctx.restore();
    }
    // hạt trám lớn giữa thân
    ctx.save();
    ctx.translate(x, yc);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = mau || 'rgba(255, 255, 255, .8)';
    ctx.fillRect(-u * 0.34, -u * 0.34, u * 0.68, u * 0.68);
    ctx.restore();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Đôi nhẫn lồng nhau, nét mảnh — đặt giữa hai cái tên. */
  function doiNhan(ctx, cx, cy, size, alpha, mau) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = mau || 'rgba(255, 255, 255, .85)';
    ctx.lineWidth = Math.max(1, size * 0.07);
    ctx.beginPath();
    ctx.ellipse(cx - size * 0.24, cy, size * 0.34, size * 0.42, -0.2, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + size * 0.24, cy, size * 0.34, size * 0.42, 0.2, 0, TAU);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * NHÀNH Ô LIU — thân cong, lá so le hai bên, đôi quả ở gốc. Dùng trang trí bốn góc nền.
   * Toạ độ lá bám đúng đường cong bậc hai của thân, nên đổi độ cong là lá đi theo, không lệch.
   */
  function nhanhOliu(ctx, x, y, dai, goc, alpha, mau, lat) {
    if (alpha <= 0.01 || dai <= 2) return;
    var i;
    var n = 8;
    var d = lat || 1;
    var cx1 = dai * 0.5;
    var cy1 = -dai * 0.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(goc);
    ctx.scale(1, d);
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = mau;
    ctx.fillStyle = mau;
    ctx.lineWidth = Math.max(1, dai * 0.008);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(cx1, cy1, dai, -dai * 0.12);
    ctx.stroke();
    for (i = 0; i < n; i++) {
      var k = 0.1 + i * (0.88 / n);
      var px = 2 * (1 - k) * k * cx1 + k * k * dai;
      var py = 2 * (1 - k) * k * cy1 + k * k * (-dai * 0.12);
      var ben = i % 2 ? 1 : -1;
      var cl = dai * (0.21 - k * 0.08);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ben * 1.05 + 0.25);
      ctx.beginPath();
      ctx.ellipse(cl * 0.52, 0, cl * 0.52, cl * 0.165, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    // đôi quả ô liu ở quãng giữa thân
    for (i = 0; i < 2; i++) {
      var kq = 0.34 + i * 0.16;
      var qx = 2 * (1 - kq) * kq * cx1 + kq * kq * dai;
      var qy = 2 * (1 - kq) * kq * cy1 + kq * kq * (-dai * 0.12);
      ctx.beginPath();
      ctx.ellipse(qx + dai * 0.015, qy + dai * (i ? 0.075 : -0.07), dai * 0.028, dai * 0.036, 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * BỨC TƯỜNG Ô LIU + hoạ tiết — dựng MỘT LẦN mỗi khi đổi khung hình (gọi trong `layout`).
   * Bốn lớp: nền chuyển sắc + quầng sáng giữa · lưới trám chìm · nhành ô liu bốn góc ·
   * khung chỉ vàng có hạt trám ở góc. Thêm hạt giấy cho đỡ phẳng.
   */
  function dungNen(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var i;

    var nen = g.createLinearGradient(0, 0, W * 0.25, H);
    nen.addColorStop(0, NEN_TREN);
    nen.addColorStop(0.55, NEN_GIUA);
    nen.addColorStop(1, NEN_DUOI);
    g.fillStyle = nen;
    g.fillRect(0, 0, W, H);

    var quang = g.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, Math.max(W, H) * 0.62);
    quang.addColorStop(0, 'rgba(136, 150, 106, .22)');
    quang.addColorStop(1, 'rgba(136, 150, 106, 0)');
    g.fillStyle = quang;
    g.fillRect(0, 0, W, H);

    // lưới trám chìm: hai chùm đường chéo ngược nhau
    var buoc = u * 6.4;
    g.save();
    g.strokeStyle = 'rgba(216, 201, 141, .055)';
    g.lineWidth = Math.max(1, u * 0.055);
    for (i = -H; i < W + H; i += buoc) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + H, H);
      g.stroke();
      g.beginPath();
      g.moveTo(i, H);
      g.lineTo(i + H, 0);
      g.stroke();
    }
    g.restore();

    // nhành ô liu bốn góc — góc đối nhau lật ngược cho cân
    var dai = Math.min(W, H) * 0.3;
    var mauLa = 'rgba(206, 191, 134, .2)';
    nhanhOliu(g, -u * 1.2, u * 3.4, dai, -0.22, 1, mauLa, 1);
    nhanhOliu(g, W + u * 1.2, u * 3.4, dai, Math.PI + 0.22, 1, mauLa, 1);
    nhanhOliu(g, -u * 1.2, H - u * 3.4, dai, 0.22, 1, mauLa, -1);
    nhanhOliu(g, W + u * 1.2, H - u * 3.4, dai, Math.PI - 0.22, 1, mauLa, -1);

    // khung chỉ vàng + hạt trám bốn góc
    var le = u * 2.2;
    g.save();
    g.strokeStyle = 'rgba(216, 201, 141, .17)';
    g.lineWidth = Math.max(1, u * 0.06);
    g.strokeRect(le, le, W - le * 2, H - le * 2);
    g.fillStyle = 'rgba(216, 201, 141, .3)';
    for (i = 0; i < 4; i++) {
      g.save();
      g.translate(i % 2 ? W - le : le, i < 2 ? le : H - le);
      g.rotate(Math.PI / 4);
      g.fillRect(-u * 0.26, -u * 0.26, u * 0.52, u * 0.52);
      g.restore();
    }
    g.restore();

    // hạt giấy: nền phẳng lì nhìn ra ngay là đồ máy
    var hat = K.paperNoise();
    g.save();
    g.globalAlpha = 0.5;
    var pt = g.createPattern(hat, 'repeat');
    if (pt) {
      g.fillStyle = pt;
      g.fillRect(0, 0, W, H);
    }
    g.restore();
    return c;
  }

  /** Thanh mờ ngang ôm lấy ngày cưới. */
  function thanhNgay(ctx, R, cx, cy, chu, alpha) {
    if (alpha <= 0.01 || !chu) return;
    var u = R.u;
    var lop = R.text({
      text: chu, font: SERIF, size: u * 1.85, weight: 500, spacing: 0.3,
      color: '#2b3122', maxWidth: R.W * 0.6
    });
    var pw = lop.width + u * 5;
    var ph = lop.height + u * 1.5;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.fillStyle = 'rgba(244, 242, 234, .86)';
    ctx.fillRect(cx - pw / 2, cy - ph / 2, pw, ph);
    ctx.restore();
    ctx.globalAlpha = 1;
    K.put(ctx, lop, cx, cy, alpha, 0);
  }

  /** Ảnh in dán lên: viền trắng dày, hơi nghiêng, có bóng đổ. KHÔNG nhuộm — ảnh rời giữ màu thật. */
  function anhDan(ctx, R, cx, cy, w, h, xoay, slot, lt, dur, alpha, seed) {
    if (alpha <= 0.004) return;
    var u = R.u;
    var vien = Math.min(w, h) * 0.055;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.translate(cx, cy);
    ctx.rotate(xoay || 0);
    ctx.save();
    ctx.shadowColor = 'rgba(30, 36, 24, .4)';
    ctx.shadowBlur = u * 1.8;
    ctx.shadowOffsetY = u * 0.5;
    ctx.fillStyle = TRANG;
    ctx.fillRect(-w / 2 - vien, -h / 2 - vien, w + vien * 2, h + vien * 2);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(-w / 2, -h / 2, w, h);
    ctx.clip();
    var img = slot ? R.image(slot.file) : null;
    if (img) K.drawCover(ctx, img, -w / 2, -h / 2, w, h, K.kenBurns(seed, lt, dur, 0.06));
    else K.drawBlank(ctx, R, -w / 2, -h / 2, w, h, slot || { index: -1, label: 'Ảnh', file: '' });
    ctx.restore();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ── Lớp chữ ──────────────────────────────────────────────────────────────
  function scriptLayer(R, text, size, maxWidth, mau) {
    return R.text({ text: text, font: SCRIPT, size: size, color: mau || TRANG, maxWidth: maxWidth });
  }

  function capsLayer(R, text, size, maxWidth, mau, halo) {
    return R.text({
      text: text, font: SERIF, size: size, weight: 500, spacing: 0.34, upper: true,
      color: mau || TRANG, maxWidth: maxWidth, halo: halo
    });
  }

  function stack(ctx, R, parts, cx, cy, lt, delay, out, step) {
    var total = 0;
    var i;
    var cao = function (p) { return p.layer ? p.layer.height : (p.height || 0); };
    for (i = 0; i < parts.length; i++) total += cao(parts[i]) + (parts[i].gap || 0);
    var y = cy - total / 2;
    var st = step == null ? 0.3 : step;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      var e = K.enter(lt, delay + i * st, 1.4);
      if (p.mono) {
        if (root.SlideMonogram) {
          root.SlideMonogram.draw(ctx, cx, y + cao(p) / 2 + (1 - e) * R.u * 1.1,
            Object.assign({}, p.mono, { alpha: K.clamp01(e * out) }));
        }
      } else {
        K.put(ctx, p.layer, cx, y + p.layer.height / 2, e * out * (p.mo == null ? 1 : p.mo),
          (1 - e) * R.u * 1.2);
      }
      y += cao(p) + (p.gap || 0);
    }
    return total;
  }

  /** Khối TÊN: "KHỞI MY ⟨đôi nhẫn⟩ VĂN KHÁNH" trên một hàng.
      `mono` khác null thì LOGO LỒNG CHỮ CÁI thay chỗ đôi nhẫn (vị trí 'amp' — giữa hai tên). */
  function hangTen(ctx, R, d, cx, cy, rong, lt, delay, out, mau, mono) {
    var u = R.u;
    var ph = d.placeholder || {};
    var keys = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];
    var a = (d[keys[0]] || '').trim();
    var b = (d[keys[1]] || '').trim();
    if (!a && !b) return;
    var giua = mono ? K.fitMono(mono, u * 4.4) : null;
    var rongGiua = giua && root.SlideMonogram
      ? root.SlideMonogram.measure(ctx, giua).w : u * 2.67;
    /* Khoảng hở hai bên vật giữa phải RỘNG HƠN một khoảng cách TỪ (đo được: chữ cách
       chữ ~0,9u, từ cách từ ~2,2u) — không thì đôi nhẫn dính vào tên như một chữ cái nữa. */
    var gap = Math.max(u * 7.4, rongGiua + u * 4.6);
    /* Đo bề ngang tên SAU khi đã trừ khoảng giữa: khổ dọc hẹp, chia cứng 42% mỗi bên
       là cả hàng tràn ra ngoài lề mà không chỗ nào báo. */
    var rongTen = Math.max(u * 6, (rong - gap) / 2);
    var la = capsLayer(R, a, u * 2.05, rongTen, mau);
    var lb = capsLayer(R, b, u * 2.05, rongTen, mau);
    var tong = la.width + gap + lb.width;
    var trai = cx - tong / 2;
    /* ⚠ Đôi nhẫn phải nằm giữa KHOẢNG TRỐNG chứ không phải giữa khung: hai tên dài
       ngắn khác nhau nên tâm khung lệch hẳn sang một bên của khoảng trống, đặt ở `cx`
       là nhẫn đè lên chữ cái cuối của tên dài hơn. */
    var e = K.enter(lt, delay, 1.4);
    K.put(ctx, la, trai + la.width / 2, cy, e * out * (ph[keys[0]] ? 0.5 : 1), (1 - e) * u);
    K.put(ctx, lb, trai + la.width + gap + lb.width / 2, cy, e * out * (ph[keys[1]] ? 0.5 : 1), (1 - e) * u);
    var gx = trai + la.width + gap / 2;
    var eg = K.enter(lt, delay + 0.3, 1.4) * out;
    if (giua && root.SlideMonogram) {
      root.SlideMonogram.draw(ctx, gx, cy, Object.assign({}, giua, { alpha: K.clamp01(eg) }));
    } else {
      doiNhan(ctx, gx, cy, u * 2.3, eg, mau);
    }
  }

  K.define('xanh-o-liu', {
    /* ⚠️ NỀN LÀ Ô LIU SẪM nên mọi nấc chữ của bộ khung phải là TÔNG SÁNG. Trước 2026-10-11 nền là
       kem nên các nấc này đều tối — lật nền mà quên lật đây là chữ tối nằm trên nền tối. */
    ink: SANG,
    inkSoft: SANG_MO,
    accent: VANG_SANG,
    accentDeep: '#c3ad6d',
    line: '216, 201, 141',
    metal: [[0, '#f4f2e6'], [0.42, VANG_SANG], [0.72, '#c3ad6d'], [1, '#f4f2e6']],
    shine: '246, 241, 216',
    // Chữ đứng trên nền ô liu / trên ảnh -> nệm TỐI. Chữ trong thẻ trắng thì cảnh tự khai màu sẫm.
    textHalo: 'rgba(22, 27, 17, .55)',
    paper: TRANG,
    paperStroke: 'rgba(74, 85, 64, .22)',
    printRadius: 0,
    /* Ô ẢNH TRỐNG là một mảng ô liu NHẠT HƠN NỀN để thấy rõ chỗ khách còn thiếu ảnh (nền tường
       sẫm hơn). Chữ nhắc trong ô vì thế vẫn là tông sáng. */
    blank: '#55604a',
    blankLine: '230, 233, 218',
    blankText: '234, 237, 222',
    blankLabel: '214, 219, 198',
    shadow: 'rgba(14, 18, 11, .5)',
    shadowAlpha: 0.42,
    portraitShadowAlpha: 0.38,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '18, 23, 14',
    wash: '47, 55, 41',

    setup: function (R) {
      R.clock = 0;
      /* ⚠️ VẼ CHỮ LÊN CANVAS KHÔNG LÀM TRÌNH DUYỆT TẢI WEBFONT — phải tự yêu cầu tải cả BA phông,
         không thì chúng rơi về phông dự phòng của hệ máy. */
      if (root.document && document.fonts && document.fonts.load) {
        document.fonts.load('400 64px ' + SCRIPT, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
        document.fonts.load('500 64px ' + SERIF, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
        document.fonts.load('600 64px ' + SO, '0123456789').catch(function () {});
      }
    },

    layout: function (R) {
      R.clock = 0;
      /* ⚠️ Dựng bức tường + hoạ tiết ở ĐÂY, không dựng trong `background`: bộ khung gọi
         `background` MỖI KHUNG HÌNH, mà hoạ tiết có cả trăm nét — vẽ lại 60 lần/giây là tụt
         khung hình. `layout` chỉ chạy lại khi đổi khung hình nên vừa đúng chỗ. */
      R.nenOliu = dungNen(R);
    },

    dispose: function (R) {
      R.nenOliu = null;
    },

    /* Nền là BỨC TƯỜNG Ô LIU có hoạ tiết (user 2026-10-11: "cho màu xanh đó vào nền và trang trí
       thêm hoạ tiết"). Cảnh nào lấy ảnh làm nền thì tự phủ kín đè lên. */
    background: function (ctx, R, wall, t) {
      R.clock = wall == null ? t : wall;
      if (!R.nenOliu || R.nenOliu.width !== R.W) R.nenOliu = dungNen(R);
      ctx.drawImage(R.nenOliu, 0, 0);
    },

    scenes: {
      /* ══ MỞ ĐẦU — ảnh mẫu 1: ảnh phủ kín, hoa văn ngoặc hai mép, thanh ngày, tiêu đề, tên ══ */
      opening: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.1);
        var ei = K.enter(lt, 0, 1.6);

        veAnh(ctx, R, 0, 0, W, H, slotAt(R, 0), lt, dur, 3, 0.3, false, true);
        ctx.save();
        ctx.globalAlpha = K.clamp01(out);
        nem(ctx, 0, H * 0.3, W, H * 0.7, false);
        ctx.restore();

        var mep = W * (P ? 0.07 : 0.05);
        var ea = K.enter(lt, 0.3, 1.4) * out;
        ngoac(ctx, R, mep, H / 2, H * 0.62, ea, 1);
        ngoac(ctx, R, W - mep, H / 2, H * 0.62, ea, -1);

        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
        var tw = W * (P ? 0.74 : 0.72);
        var cy = H * (P ? 0.52 : 0.5);

        /* ⚠ MẪU TỰ VẼ CẢNH MỞ ĐẦU THÌ PHẢI TỰ VẼ LOGO LỒNG CHỮ CÁI — ba trong bốn vị trí
           khách chọn được nằm đúng ở cảnh này (tt trên tiêu đề · amp giữa hai tên · dt dưới tên;
           riêng 'gc' bộ khung tự lo ở mọi cảnh). Bỏ quên thì khách bật logo xong chẳng thấy gì
           mà không một lỗi nào nổ ra — bài e2e-mono-mau.js chốt đúng chỗ này.
           Nền ở đây là ảnh nhuộm ô liu SẪM, nên phải đổi màu logo sang TRẮNG: màu mặc định
           lấy từ `accentDeep` (ô liu đậm) thì chìm hẳn vào nền. */
        var mono = K.monoOpts(R, u * (d.mono === 'amp' ? 3.4 : 4.2));
        if (mono) mono = Object.assign({}, mono, { color: TRANG, sep: 'rgba(28, 34, 22, .55)' });

        if (mono && d.mono === 'tt' && root.SlideMonogram) {
          var mtt = K.fitMono(mono, u * 6);
          root.SlideMonogram.draw(ctx, W / 2, cy - u * (P ? 14.4 : 16),
            Object.assign({}, mtt, { alpha: K.clamp01(K.enter(lt, 0.4, 1.4) * out) }));
        }
        if (info) {
          thanhNgay(ctx, R, W / 2, cy - u * (P ? 9 : 10.5), info.short,
            K.enter(lt, 0.5, 1.3) * out * ((d.placeholder || {}).date ? 0.5 : 1));
        }
        var tieu = (d.title || '').trim();
        if (tieu) {
          var tl = scriptLayer(R, tieu, u * (P ? 8.4 : 9.6), tw * 0.94);
          var et = K.enter(lt, 0.65, 1.5);
          K.put(ctx, tl, W / 2, cy - u * (P ? 1.4 : 1.6), et * out, (1 - et) * u * 1.8);
        }
        hangTen(ctx, R, d, W / 2, cy + u * (P ? 7.4 : 8.2), tw, lt, 1, out, TRANG,
          mono && d.mono === 'amp' ? mono : null);
        if (mono && d.mono === 'dt' && root.SlideMonogram) {
          var mdt = K.fitMono(mono, u * 5.4);
          root.SlideMonogram.draw(ctx, W / 2, cy + u * (P ? 13.6 : 15),
            Object.assign({}, mdt, { alpha: K.clamp01(K.enter(lt, 1.3, 1.4) * out) }));
        }
        void ei;
      },

      /* ══ CÔ DÂU CHÚ RỂ — ảnh mẫu 3: nền ảnh, hai tấm ảnh dán viền trắng, chữ viết tay góc dưới ══ */
      couple: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var ph = d.placeholder || {};
        var out = K.leave(lt, dur, 1.1);
        var people = [
          { key: 'groom', role: 'Chú rể', name: d.groom, file: K.slotSrc(d, 'groomPhoto', d.groomPhoto), label: 'Ảnh chú rể' },
          { key: 'bride', role: 'Cô dâu', name: d.bride, file: K.slotSrc(d, 'bridePhoto', d.bridePhoto), label: 'Ảnh cô dâu' }
        ];
        if (d.brideFirst) people.reverse();

        veAnh(ctx, R, 0, 0, W, H, slotAt(R, 1), lt, dur, 7, 0.4, false, true);
        ctx.save();
        ctx.globalAlpha = K.clamp01(out);
        nem(ctx, 0, H * 0.4, W, H * 0.6, false);
        ctx.restore();
        /* Khung chỉ vàng mảnh — cảnh này không có hoa văn ngoặc như `opening` / `thanks`, thiếu nó
           thì nó là cảnh DUY NHẤT trong cả mẫu không mang dấu hiệu gì của bộ nhận diện. */
        var ek = K.enter(lt, 0.15, 1.3) * out;
        if (ek > 0.01) {
          ctx.save();
          ctx.globalAlpha = K.clamp01(ek) * 0.45;
          ctx.strokeStyle = 'rgba(243, 236, 206, .8)';
          ctx.lineWidth = Math.max(1, u * 0.07);
          ctx.strokeRect(u * 2.2, u * 2.2, W - u * 4.4, H - u * 4.4);
          ctx.restore();
          ctx.globalAlpha = 1;
        }

        // hai tấm ảnh dán: tấm trên to, tấm dưới nhỏ và lệch sang phải
        var aw = P ? W * 0.56 : W * 0.34;
        var ah = aw * 0.74;
        var vt = P
          ? [{ x: 0.46, y: 0.25, s: 1, r: -0.02 }, { x: 0.6, y: 0.5, s: 0.76, r: 0.03 }]
          : [{ x: 0.32, y: 0.33, s: 1, r: -0.022 }, { x: 0.71, y: 0.56, s: 0.78, r: 0.028 }];
        for (var i = 0; i < 2; i++) {
          var pr = people[i];
          var v = vt[i];
          var e = K.enter(lt, 0.2 + i * 0.26, 1.5);
          anhDan(ctx, R, v.x * W, v.y * H, aw * v.s, ah * v.s, v.r,
            { index: -1, label: pr.label, file: pr.file }, lt, dur,
            K.clamp01(e * out) * (ph[pr.key] ? 0.6 : 1), i * 13 + 5);
        }

        // lời chào khách tự gõ, hoặc tên hai người nếu mẫu không bật lời chào
        var tw = P ? W * 0.84 : W * 0.46;
        var tx = P ? W / 2 : W * 0.3;
        var ty = P ? H * 0.82 : H * 0.8;
        var head = (d.greetTitle || '').trim();
        var parts = [];
        if (head) parts.push({ layer: scriptLayer(R, head, u * (P ? 6 : 6.8), tw * 0.96), gap: u * 1.2 });
        if (d.greetText) {
          parts.push({
            layer: R.paragraph({
              text: d.greetText, font: SERIF, size: u * (P ? 1.9 : 1.8), weight: 400,
              color: 'rgba(246, 244, 237, .9)', maxWidth: tw * 0.94, lineHeight: 1.8,
              maxLines: P ? 4 : 5, halo: 'rgba(26, 32, 20, .55)'
            }), gap: 0
          });
        }
        if (parts.length) stack(ctx, R, parts, tx, ty, lt, 0.5, out);
        else hangTen(ctx, R, d, tx, ty, tw, lt, 0.5, out, TRANG);
      },

      /* ══ Tiêu đề CÂU CHUYỆN — ảnh mẫu 6: một ảnh lớn bên trái, ba ảnh nhỏ bên phải, thẻ chữ ══ */
      storyTitle: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        var title = d.kind === 'birthday' ? 'Những khoảnh khắc'
          : d.kind === 'company' ? 'Chặng đường' : 'Chuyện đôi mình';
        var m = leAnh(R);
        var i;

        if (P) {
          var th = H * 0.46;
          veAnh(ctx, R, m, m, W - m * 2, th, slotAt(R, 0), lt, dur, 11, 0, true);
          for (i = 0; i < 3; i++) {
            var cw = (W - m * 4) / 3;
            veAnh(ctx, R, m + i * (cw + m), m + th + m, cw, H * 0.26, slotAt(R, i + 1), lt, dur, 13 + i, 0, true);
          }
        } else {
          var bw = W * 0.56;
          veAnh(ctx, R, m, m, bw, H - m * 2, slotAt(R, 0), lt, dur, 11, 0, true);
          var rh = (H - m * 4) / 3;
          for (i = 0; i < 3; i++) {
            veAnh(ctx, R, m + bw + m, m + i * (rh + m), W - bw - m * 3, rh, slotAt(R, i + 1), lt, dur, 13 + i, 0, true);
          }
        }

        // thẻ chữ trắng ở góc dưới bên trái (ảnh mẫu 6)
        var e = K.enter(lt, 0.4, 1.4);
        if (e * out > 0.01) {
          var tl = scriptLayer(R, title, u * (P ? 4.6 : 5), W * (P ? 0.7 : 0.44), VANG_OLIU);
          var pw = tl.width + u * 5;
          var pwh = tl.height + u * 2.2;
          var px = P ? W / 2 : m + u * 2 + pw / 2;
          var py = P ? H * 0.88 : H - m - u * 3 - pwh / 2;
          ctx.save();
          ctx.globalAlpha = K.clamp01(e * out);
          ctx.fillStyle = TRANG;
          ctx.fillRect(px - pw / 2, py - pwh / 2, pw, pwh);
          ctx.restore();
          ctx.globalAlpha = 1;
          K.put(ctx, tl, px, py, e * out, (1 - e) * u);
        }
      },

      /* ══ Một mốc CÂU CHUYỆN — ảnh dán viền trắng một bên, chữ bên kia trên nền kem ══ */
      story: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var item = s.item;
        var out = K.leave(lt, dur, 1);
        var flip = s.index % 2 === 1;
        var hasPhoto = !!item.photo;

        if (hasPhoto) {
          var aw = P ? W * 0.68 : W * 0.4;
          var ah = aw * (P ? 0.72 : 0.78);
          var ax = P ? W / 2 : (flip ? W * 0.72 : W * 0.28);
          var ay = P ? H * 0.3 : H * 0.48;
          var e = K.enter(lt, 0.12, 1.5);
          anhDan(ctx, R, ax, ay, aw, ah, flip ? 0.02 : -0.02,
            { index: s.index, label: 'Ảnh câu chuyện', file: K.slotSrc(R.data, 'story:' + s.index, item.photo) },
            lt, dur, K.clamp01(e * out), s.index * 9 + 2);
        }

        /* KHÔNG CÓ ẢNH thì khối chữ phải nằm GIỮA khung, không thì nó nép một bên và chừa nguyên
           nửa màn trống trơn. */
        var tw = P ? W * 0.82 : (hasPhoto ? W * 0.38 : W * 0.6);
        var tx = P ? W / 2 : (hasPhoto ? (flip ? W * 0.27 : W * 0.73) : W / 2);
        var ty = P ? H * 0.76 : H * 0.5;
        var parts = [];
        /* ⚠ MỐC THỜI GIAN (`when`) là một ô khách gõ ở trang sửa — không vẽ là khách điền xong
           chẳng thấy đâu. Để chữ HOA giãn nét cho đồng bộ với các nhãn khác của mẫu. */
        if (item.when) {
          parts.push({ layer: capsLayer(R, item.when, u * (P ? 1.5 : 1.55), tw * 0.8, VANG_SANG), gap: u * 1.1 });
        }
        if (item.title) {
          parts.push({ layer: scriptLayer(R, item.title, u * (P ? 4.6 : 5), tw * 0.94, SANG), gap: u * 1.2 });
        }
        if (item.text) {
          parts.push({
            layer: R.paragraph({
              text: item.text, font: SERIF, size: u * (P ? 2 : 1.9), weight: 400,
              color: SANG_MO, maxWidth: tw * 0.92, lineHeight: 1.75, maxLines: 6
            }), gap: 0
          });
        }
        if (parts.length) stack(ctx, R, parts, tx, ty, lt, 0.45, out);
      },

      /* ══ NGÀY CƯỚI — ảnh mẫu 2: BA ẢNH DỌC, số ngày/tháng/năm khổ KHỔNG LỒ đè lên chân ảnh ══ */
      date: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
        if (!info) return;
        var dim = (d.placeholder || {}).date ? 0.45 : 1;
        var out = K.leave(lt, dur, 1);
        var m = leAnh(R);
        var i;

        // ngày · tháng · hai số cuối của năm
        var so = [info.day, String(info.monthLabel).replace(/\D/g, '') || '', String(info.year).slice(-2)];
        if (!so[1]) so[1] = '00';

        var cw = (W - m * 4) / 3;
        var ch = H - m * 2;
        for (i = 0; i < 3; i++) {
          var x = m + i * (cw + m);
          var e = K.enter(lt, 0.1 + i * 0.16, 1.5);
          ctx.save();
          ctx.globalAlpha = K.clamp01(e * out);
          veAnh(ctx, R, x, m, cw, ch, slotAt(R, i), lt, dur, 21 + i, 0.2, true);
          /* ⚠ Số ngày là chữ TRẮNG đè lên CHÂN ẢNH — gặp ảnh áo cưới trắng thì chìm.
             Nệm tối chỉ ở phần dưới, để phần trên ảnh vẫn sáng nguyên. */
          nem(ctx, x, m + ch * 0.52, cw, ch * 0.48, false);
          ctx.restore();
          ctx.globalAlpha = 1;

          var es = K.enter(lt, 0.45 + i * 0.16, 1.5);
          var lop = R.text({
            text: so[i], font: SO, size: u * (P ? 9 : 13), weight: 600,
            color: TRANG, maxWidth: cw * 0.96
          });
          K.put(ctx, lop, x + cw / 2, m + ch * (P ? 0.8 : 0.78), es * out * dim, (1 - es) * u * 1.6);
        }
      },

      /* ══ GIA ĐÌNH — nền Ô LIU, hai cột, hoa văn ngoặc ở giữa ═══════════════ */
      family: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        var Wd = root.SlideWedding;
        var sides = [
          { title: 'Nhà trai', father: d.groomFather, mother: d.groomMother, vai: 'Chú rể', con: d.groom },
          { title: 'Nhà gái', father: d.brideFather, mother: d.brideMother, vai: 'Cô dâu', con: d.bride }
        ];
        if (d.brideFirst) sides.reverse();

        for (var i = 0; i < 2; i++) {
          var sd = sides[i];
          var cx = P ? W / 2 : W * (i === 0 ? 0.28 : 0.72);
          var cy = P ? H * (i === 0 ? 0.33 : 0.67) : H * 0.5;
          var cw = P ? W * 0.8 : W * 0.36;
          var parts = [];
          parts.push({ layer: capsLayer(R, sd.title, u * (P ? 1.9 : 2), cw * 0.9, VANG_SANG), gap: u * 1.6 });
          /* ⚠ Khách thường chỉ gõ TÊN KHHÔNG — `withTitle` thêm Ông/Bà khi thiếu, và không thêm
             nữa nếu khách đã tự gõ. Bỏ bước này là trang họ hàng trống không xưng hô. */
          if (sd.father) parts.push({ layer: R.text({ text: Wd ? Wd.withTitle(sd.father, 'Ông') : sd.father, font: SERIF, size: u * (P ? 2.2 : 2.3), weight: 500, color: SANG, maxWidth: cw * 0.92 }), gap: u * 0.8 });
          if (sd.mother) parts.push({ layer: R.text({ text: Wd ? Wd.withTitle(sd.mother, 'Bà') : sd.mother, font: SERIF, size: u * (P ? 2.2 : 2.3), weight: 500, color: SANG, maxWidth: cw * 0.92 }), gap: u * 2.6 });
          if (sd.con) {
            parts[parts.length - 1].gap = u * 2.6;
            parts.push({ layer: capsLayer(R, sd.vai, u * (P ? 1.4 : 1.45), cw * 0.6, SANG_MO), gap: u * 1 });
            parts.push({ layer: scriptLayer(R, sd.con, u * (P ? 4.4 : 4.6), cw * 0.92, VANG_SANG), gap: 0 });
          } else if (parts.length) {
            parts[parts.length - 1].gap = 0;
          }
          stack(ctx, R, parts, cx, cy, lt, 0.25 + i * 0.3, out);
        }
        var e = K.enter(lt, 0.8, 1.4) * out;
        if (!P) ngoac(ctx, R, W / 2, H / 2, H * 0.4, e * 0.75, 1, 'rgba(216, 201, 141, .55)');
      },

      /* ══ CẢM ƠN — ảnh mẫu 5: ảnh phủ kín (đen trắng), ngoặc hai mép, thanh ngày, lời cảm ơn ══ */
      thanks: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);

        veAnh(ctx, R, 0, 0, W, H, slotAt(R, 2), lt, dur, 31, 0.45, false, true);
        ctx.save();
        ctx.globalAlpha = K.clamp01(out);
        nem(ctx, 0, H * 0.24, W, H * 0.76, false);
        ctx.restore();

        var mep = W * (P ? 0.07 : 0.05);
        var ea = K.enter(lt, 0.25, 1.4) * out;
        ngoac(ctx, R, mep, H / 2, H * 0.62, ea, 1);
        ngoac(ctx, R, W - mep, H / 2, H * 0.62, ea, -1);

        var tw = W * (P ? 0.74 : 0.74);
        var cy = H * (P ? 0.52 : 0.5);
        if (info) {
          thanhNgay(ctx, R, W / 2, cy - u * (P ? 9.5 : 11), info.short, K.enter(lt, 0.4, 1.3) * out);
        }
        var title = (d.thanksTitle || 'Cảm ơn').trim();
        var tl = scriptLayer(R, title, u * (P ? 7 : 8), tw * 0.94);
        var et = K.enter(lt, 0.55, 1.5);
        K.put(ctx, tl, W / 2, cy - u * (P ? 1 : 1.2), et * out, (1 - et) * u * 1.8);
        hangTen(ctx, R, d, W / 2, cy + u * (P ? 7.4 : 8.2), tw, lt, 0.9, out, TRANG);
        /* ⚠ LỜI CẢM ƠN khách gõ ở trang sửa PHẢI HIỆN LÊN — bản đầu chỉ vẽ mỗi tiêu đề
           nên khách nhập cả đoạn mà chẳng thấy đâu, không một lỗi nào nổ ra. */
        var loi = (d.thanksText || '').trim();
        if (loi) {
          var pl = R.paragraph({
            text: loi, font: SERIF, size: u * (P ? 1.85 : 1.75), weight: 400,
            color: 'rgba(246, 244, 237, .9)', maxWidth: tw * 0.9, lineHeight: 1.8,
            maxLines: P ? 4 : 3, halo: 'rgba(26, 32, 20, .55)'
          });
          var ep = K.enter(lt, 1.25, 1.5);
          K.put(ctx, pl, W / 2, cy + u * (P ? 13.6 : 14.4) + pl.height / 2, ep * out, (1 - ep) * u);
        }
      }
    },

    /* ══ Bố cục phần ẢNH — ảnh mẫu 4 và 6: lưới có RÃNH TRẮNG, ảnh nhuộm ô liu ══════════
       Bố cục nhiều ảnh thì chừa một ô làm THẺ CHỮ trắng (ảnh mẫu 4 để giữa lưới). */
    layouts: (function () {
      /* ⚠ Khổ DỌC dùng CHUNG lưới của khổ ngang thì mỗi ô thành một dải cao lên hàng nghìn
         pixel mà chỉ rộng vài trăm: ảnh nằm ngang bị cắt gần hết, và ô thẻ chữ hẹp đến mức
         tên cô dâu chú rể teo lại. Nên lưới đứng phải XOAY NGANG THÀNH DỌC riêng.
         `cellsP` / `oChuP` là bản dùng cho khổ dọc; không khai thì dùng lại bản ngang. */
      function grid(cells, oChu, cellsP, oChuP) {
        return function (ctx, R, s, lt, dur) {
          var W = R.W;
          var H = R.H;
          var u = R.u;
          var out = K.leave(lt, dur, 0.9);
          /* Lề RỘNG HƠN bản cũ (1,2u / 1,6u): rãnh và lề chính là chỗ bức tường ô liu lộ ra, hẹp
             quá thì nhìn như ảnh bị kẻ chỉ chứ không ra tấm nền. */
          var m = leAnh(R);
          var box = { x: m, y: m, w: W - m * 2, h: H - m * 2 };
          // khung chỉ vàng ôm cả khối ảnh, nằm giữa lề
          var ek = K.enter(lt, 0.05, 1.3) * out;
          if (ek > 0.01) {
            ctx.save();
            ctx.globalAlpha = K.clamp01(ek) * 0.5;
            ctx.strokeStyle = 'rgba(216, 201, 141, .7)';
            ctx.lineWidth = Math.max(1, u * 0.07);
            ctx.strokeRect(m * 0.42, m * 0.42, W - m * 0.84, H - m * 0.84);
            ctx.restore();
            ctx.globalAlpha = 1;
          }
          if (R.portrait && cellsP) { cells = cellsP; oChu = oChuP || null; }
          var i;
          for (i = 0; i < cells.length && i < s.slots.length; i++) {
            var c = cells[i];
            var x = box.x + c[0] * box.w;
            var y = box.y + c[1] * box.h;
            var w = c[2] * box.w - m;
            var h = c[3] * box.h - m;
            if (w <= 1 || h <= 1) continue;
            var e = K.enter(lt, 0.1 + i * 0.12, 1.45);
            var slot = s.slots[i];
            ctx.save();
            ctx.globalAlpha = K.clamp01(e * out);
            /* ⚠️ Hạt giống lấy từ `slot.index` — cảnh phần ảnh KHÔNG có `s.index`, lấy nhầm là ra
               NaN, kenBurns trả toạ độ NaN rồi drawImage im lặng không vẽ gì. */
            veAnh(ctx, R, x, y, w, h, slot, lt, dur, (slot.index || 0) * 7 + i, 0, true);
            ctx.restore();
            ctx.globalAlpha = 1;
          }
          // ô chừa làm thẻ chữ trắng
          if (oChu) {
            var ex = box.x + oChu[0] * box.w;
            var ey = box.y + oChu[1] * box.h;
            var ew = oChu[2] * box.w - m;
            var eh = oChu[3] * box.h - m;
            var et = K.enter(lt, 0.45, 1.4);
            if (et * out > 0.01) {
              ctx.save();
              ctx.globalAlpha = K.clamp01(et * out);
              ctx.fillStyle = TRANG;
              ctx.fillRect(ex, ey, ew, eh);
              ctx.restore();
              ctx.globalAlpha = 1;
              /* ⚠ Một hàng "A & B" trong ô rộng 1/3 khung thì `maxWidth` bóp chữ nhỏ tí, nhìn
                 như lọt thỏm giữa tấm thẻ trắng. Xếp thành BA DÒNG thì mỗi dòng ngắn đi một nửa
                 nên chữ to gần gấp đôi mà vẫn vừa ô. */
              var names = K.coupleNames(R.data);
              if (names) {
                var doi = names.split(' & ');
                var coChu = u * (R.portrait ? 3.4 : 3.8);
                var manh = [{ layer: scriptLayer(R, doi[0], coChu, ew * 0.84, VANG_OLIU), gap: u * 0.25 }];
                if (doi[1]) {
                  manh.push({ layer: capsLayer(R, '&', u * 1.25, ew * 0.3, VANG_OLIU), gap: u * 0.25 });
                  manh.push({ layer: scriptLayer(R, doi[1], coChu, ew * 0.84, VANG_OLIU) });
                }
                stack(ctx, R, manh, ex + ew / 2, ey + eh / 2, lt, 0.5, out, 0.12);
              }
            }
          }
        };
      }

      return {
        // [x, y, w, h] theo tỉ lệ vùng ảnh — rãnh trắng do trừ `m` ở mỗi ô
        single: grid([[0, 0, 1, 1]]),
        full: grid([[0, 0, 1, 1]]),
        pair: grid([[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]],
          null, [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]]),
        trio: grid([[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]],
          null, [[0, 0, 1, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]]),
        collage4: grid([[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]]),
        // ảnh mẫu 4: lưới 2x3, ô GIỮA HÀNG DƯỚI chừa làm thẻ chữ (khổ dọc: 3x2, thẻ ở ô cuối)
        collage5: grid([[0, 0, 1 / 3, 0.5], [1 / 3, 0, 1 / 3, 0.5], [2 / 3, 0, 1 / 3, 0.5],
          [0, 0.5, 1 / 3, 0.5], [2 / 3, 0.5, 1 / 3, 0.5]], [1 / 3, 0.5, 1 / 3, 0.5],
          [[0, 0, 0.5, 1 / 3], [0.5, 0, 0.5, 1 / 3], [0, 1 / 3, 0.5, 1 / 3],
            [0.5, 1 / 3, 0.5, 1 / 3], [0, 2 / 3, 0.5, 1 / 3]], [0.5, 2 / 3, 0.5, 1 / 3]),
        film: grid([[0, 0, 1 / 3, 0.5], [1 / 3, 0, 1 / 3, 0.5], [2 / 3, 0, 1 / 3, 0.5],
          [0, 0.5, 1 / 3, 0.5], [1 / 3, 0.5, 1 / 3, 0.5], [2 / 3, 0.5, 1 / 3, 0.5]],
          null, [[0, 0, 0.5, 1 / 3], [0.5, 0, 0.5, 1 / 3], [0, 1 / 3, 0.5, 1 / 3],
            [0.5, 1 / 3, 0.5, 1 / 3], [0, 2 / 3, 0.5, 1 / 3], [0.5, 2 / 3, 0.5, 1 / 3]])
      };
    })()
  });
})(window);
