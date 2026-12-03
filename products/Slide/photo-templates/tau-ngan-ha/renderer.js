/*
 * Mẫu slide ảnh cưới "Chuyến Tàu Ngân Hà" (tau-ngan-ha) — bản slide ảnh của màn thông tin cùng tên (user 2026-11-02: "4 mẫu slide
 * ảnh cưới chủ đề ngân hà, vũ trụ"). Nền + chuyển cảnh là effect của màn thông tin (assets/js/photo-sao-chung.js lo phần nối).
 *
 * Bảy bố cục lấy CHUYẾN TÀU làm ý chính, tông đồng thau + hồng cam + kem:
 *   cua-toa     1 ảnh  cận cảnh một toa tàu, ô cửa vòm lớn là ảnh, ngoài kia vệt sao lướt ngược
 *   ve-tau      2 ảnh  hai tấm vé tàu, nửa vé là ảnh, nửa kia in chữ
 *   khoi-may    1 ảnh  đầu máy nhả khói, đám khói nở thành ảnh tròn
 *   ba-toa      3 ảnh  ba toa chạy vào ga rồi dừng, mỗi toa một ô cửa ảnh
 *   bon-cua     4 ảnh  trong khoang tàu, bốn ô cửa vòm, đèn đồng giữa các ô
 *   nam-thiep   5 ảnh  năm tấm bưu thiếp viền răng tem
 *   sau-cua     6 ảnh  hai đoàn toa tránh nhau, mỗi toa ba ô cửa
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var DONG = '232, 178, 112';
  var CAM = '255, 160, 130';
  var KEM = '255, 240, 222';
  var THAN = '#2a1638';

  function toaRect(g, x, y, w, h, r) {
    K.roundRectPath(g, x, y, w, h, r);
  }

  /** Thân toa: khối tím than, mái cong, nẹp đồng, bánh xe có nan quay. */
  function toa(ctx, R, x, y, w, h, lt, alpha, quay) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    // mái
    ctx.beginPath();
    ctx.moveTo(x - w * 0.02, y + h * 0.06);
    ctx.quadraticCurveTo(x + w / 2, y - h * 0.1, x + w * 1.02, y + h * 0.06);
    ctx.lineTo(x + w * 1.02, y + h * 0.1);
    ctx.lineTo(x - w * 0.02, y + h * 0.1);
    ctx.closePath();
    ctx.fillStyle = '#1c0e28';
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + DONG + ', .8)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.stroke();
    // thân
    ctx.beginPath();
    toaRect(ctx, x, y + h * 0.08, w, h * 0.84, u * 0.8);
    var gr = ctx.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#3a1f4a');
    gr.addColorStop(1, THAN);
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.stroke();
    // nẹp đồng ngang
    ctx.strokeStyle = 'rgba(' + DONG + ', .55)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    [0.16, 0.84].forEach(function (k) {
      ctx.beginPath();
      ctx.moveTo(x + u, y + h * k);
      ctx.lineTo(x + w - u, y + h * k);
      ctx.stroke();
    });
    // bánh xe
    var rb = h * 0.1;
    [0.18, 0.32, 0.68, 0.82].forEach(function (k) {
      var bx = x + w * k;
      var by = y + h * 0.95;
      ctx.beginPath();
      ctx.arc(bx, by, rb, 0, TAU);
      ctx.fillStyle = '#140a1c';
      ctx.fill();
      ctx.strokeStyle = 'rgba(' + DONG + ', .9)';
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, u * 0.06);
      for (var n = 0; n < 3; n++) {
        var a = (quay || 0) + n * Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(bx - Math.cos(a) * rb, by - Math.sin(a) * rb);
        ctx.lineTo(bx + Math.cos(a) * rb, by + Math.sin(a) * rb);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  /** Đường ray sao nằm ngang ở cao độ y. */
  function ray(ctx, R, y, lt, alpha, troi) {
    if (alpha <= 0.01) return;
    var W = R.W;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(' + DONG + ', .7)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    var buoc = u * 4;
    var lech = ((troi || 0) % buoc + buoc) % buoc;
    for (var x = -buoc + lech; x < W + buoc; x += buoc) {
      var nh = 0.5 + 0.5 * Math.sin(lt * 2 + x * 0.05);
      S.hat(ctx, R, x, y + u * 0.3, u * (0.35 + 0.4 * nh), alpha * (0.35 + 0.5 * nh), false);
    }
    ctx.restore();
  }

  /** Vệt sao lướt ngang (cảnh tàu đang chạy). */
  function vetLuot(ctx, R, y0, y1, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    var W = R.W;
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (var i = 0; i < 26; i++) {
      var h1 = K.hash(seed + i * 1.7);
      var h2 = K.hash(seed + i * 3.1);
      var v = 0.25 + h2 * 0.6;
      var x = W * 1.2 - ((lt * v * 0.5 + h1) % 1) * W * 1.5;
      var y = y0 + (y1 - y0) * K.hash(seed + i * 5.3);
      var dai = u * (3 + h2 * 9);
      var gr = ctx.createLinearGradient(x, 0, x + dai, 0);
      gr.addColorStop(0, 'rgba(' + KEM + ', ' + (0.5 * alpha).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + CAM + ', 0)');
      ctx.strokeStyle = gr;
      ctx.lineWidth = Math.max(1, u * (0.08 + h2 * 0.12));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dai, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Đầu máy hơi nước nhìn ngang, mũi quay về `dir`. Trả toạ độ miệng ống khói. */
  function dauMay(ctx, R, x, y, w, dir, lt, alpha) {
    var u = R.u;
    var h = w * 0.62;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = THAN;
    ctx.strokeStyle = 'rgba(' + DONG + ', .85)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    // nồi hơi
    ctx.beginPath();
    toaRect(ctx, -w * 0.15, -h * 0.55, w * 0.62, h * 0.38, h * 0.19);
    ctx.fill();
    ctx.stroke();
    // buồng lái
    ctx.beginPath();
    toaRect(ctx, -w * 0.5, -h * 0.9, w * 0.36, h * 0.74, u * 0.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 210, 150, .75)';
    ctx.fillRect(-w * 0.43, -h * 0.78, w * 0.22, h * 0.24);
    // ống khói
    ctx.fillStyle = THAN;
    ctx.beginPath();
    ctx.moveTo(w * 0.26, -h * 0.55);
    ctx.lineTo(w * 0.24, -h * 0.86);
    ctx.lineTo(w * 0.4, -h * 0.86);
    ctx.lineTo(w * 0.36, -h * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // đèn pha
    ctx.globalCompositeOperation = 'lighter';
    S.hat(ctx, R, w * 0.5, -h * 0.4, u * 1.6, alpha, true);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    // bánh
    [-0.36, -0.08, 0.2].forEach(function (k, n) {
      var rb = h * (n ? 0.15 : 0.2);
      ctx.beginPath();
      ctx.arc(w * k, -rb, rb, 0, TAU);
      ctx.fillStyle = '#140a1c';
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
    return [x + dir * w * 0.32, y - h * 0.88];
  }

  /** Khói: những cụm quầng hồng cam bay lên theo một đường từ (x0, y0) tới (x1, y1). */
  function khoi(ctx, R, x0, y0, x1, y1, lt, alpha, so) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var k = (lt * 0.22 + i / so) % 1;
      var x = x0 + (x1 - x0) * k + Math.sin(k * 7 + i) * R.u * 2;
      var y = y0 + (y1 - y0) * Math.pow(k, 0.8);
      var r = R.u * (1.5 + k * 9);
      ctx.globalAlpha = alpha * 0.32 * Math.sin(k * Math.PI);
      ctx.drawImage(R.khoi, x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  /** Viền răng tem: chấm tròn sát mép hình chữ nhật. */
  function rangTem(ctx, R, x, y, w, h, alpha) {
    var u = R.u;
    var buoc = u * 1.3;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(' + KEM + ', .9)';
    function cham(px, py) {
      ctx.beginPath();
      ctx.arc(px, py, u * 0.28, 0, TAU);
      ctx.fill();
    }
    for (var a = 0; a <= w; a += buoc) {
      cham(x + a, y);
      cham(x + a, y + h);
    }
    for (var b = buoc; b < h; b += buoc) {
      cham(x, y + b);
      cham(x + w, y + b);
    }
    ctx.restore();
  }

  var LAYOUTS = {
    /* CỬA TOA: cận cảnh một toa, ô cửa vòm lớn là ảnh; ngoài kia vệt sao lướt ngược chiều nên thấy tàu đang chạy. */
    'cua-toa': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = W * (P ? 0.94 : 0.62);
      var h = H * (P ? 0.6 : 0.78);
      var x = (W - w) / 2;
      var y = H * (P ? 0.16 : 0.08) + Math.sin(lt * 9) * u * 0.06;
      vetLuot(ctx, R, H * 0.05, H * 0.95, lt, a, 3);
      toa(ctx, R, x, y, w, h, lt, a, lt * 2);
      var cw = w * 0.7;
      var ch = h * 0.62;
      var cx = W / 2;
      var cy = y + h * 0.5;
      S.khung(ctx, R, s.slots[0], function (g) { K.archPath(g, cx, cy, cw, ch); }, cx - cw / 2, cy - ch / 2, cw, ch, lt, dur, a, 1);
      ray(ctx, R, y + h * 1.06, lt, a, -lt * u * 18);
    },

    /* VÉ TÀU: hai tấm vé, nửa trái là ảnh, nửa phải in chữ vé; đường răng xé chấm chấm ở giữa. */
    've-tau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var chu = [['VÉ MỘT CHIỀU', 'GA HẠNH PHÚC'], ['CHUYẾN TRỌN ĐỜI', 'GHẾ SỐ 2']];
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.3);
        if (a <= 0.01) return;
        var w = P ? W * 0.86 : W * 0.43;
        var h = P ? H * 0.32 : H * 0.5;
        var cx = P ? W / 2 : W * (i ? 0.73 : 0.27);
        var cy = P ? H * (i ? 0.7 : 0.3) : H * (i ? 0.55 : 0.45);
        var rot = (i ? 1 : -1) * 0.05 + Math.sin(lt * 0.5 + i) * 0.008;
        ctx.save();
        ctx.translate(cx, cy + (1 - a) * u * 3);
        ctx.rotate(rot);
        ctx.globalAlpha = a;
        ctx.beginPath();
        toaRect(ctx, -w / 2, -h / 2, w, h, u * 0.9);
        ctx.fillStyle = '#f6e6d2';
        ctx.fill();
        var aw = w * (P ? 0.52 : 0.58);
        S.anh(ctx, R, slot, function (g) { K.roundRectPath(g, -w / 2 + u * 0.8, -h / 2 + u * 0.8, aw - u * 0.8, h - u * 1.6, u * 0.5); },
          -w / 2, -h / 2, aw, h, lt, dur, 1);
        // đường xé
        ctx.strokeStyle = 'rgba(120, 70, 60, .55)';
        ctx.setLineDash([u * 0.5, u * 0.5]);
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.beginPath();
        ctx.moveTo(-w / 2 + aw + u * 0.4, -h / 2 + u);
        ctx.lineTo(-w / 2 + aw + u * 0.4, h / 2 - u);
        ctx.stroke();
        ctx.setLineDash([]);
        var tx = -w / 2 + aw + (w - aw) / 2 + u * 0.2;
        var tw = (w - aw) * 0.86;
        var l1 = R.text({ text: chu[i][0], font: R.fonts.body, size: u * (P ? 2.6 : 2.1), weight: 600, spacing: 0.08, color: '#7a2f3a', maxWidth: tw });
        var l2 = R.text({ text: chu[i][1], font: R.fonts.body, size: u * (P ? 2 : 1.6), weight: 600, spacing: 0.06, color: '#8a5a48', maxWidth: tw });
        K.put(ctx, l1, tx, -h * 0.16, 1);
        K.put(ctx, l2, tx, h * 0.06, 1);
        ctx.globalCompositeOperation = 'lighter';
        S.hat(ctx, R, tx, h * 0.28, u * 1.1, 0.9, true);
        ctx.restore();
        ctx.save();
        ctx.translate(cx, cy + (1 - a) * u * 3);
        ctx.rotate(rot);
        S.vien(ctx, R, function (g) { toaRect(g, -w / 2, -h / 2, w, h, u * 0.9); }, a * 0.8, 0.8);
        ctx.restore();
      });
    },

    /* KHÓI MÁY: đầu máy ở góc dưới nhả khói; khói bay lên nở thành ảnh tròn. */
    'khoi-may': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = Math.min(W, H) * (P ? 0.36 : 0.33);
      var cx = W * (P ? 0.55 : 0.58);
      var cy = H * (P ? 0.4 : 0.42) + Math.sin(lt * 0.6) * R.u * 0.5;
      var no = K.easeOut((lt - 0.4) / 1.6);
      ray(ctx, R, H * 0.9, lt, a, -lt * R.u * 6);
      var ong = dauMay(ctx, R, W * (P ? 0.24 : 0.16), H * 0.9, W * (P ? 0.34 : 0.17), 1, lt, a);
      khoi(ctx, R, ong[0], ong[1], cx, cy + r * 0.6, lt, a, 9);
      S.khung(ctx, R, s.slots[0], S.tron(cx, cy, r * Math.max(0.05, no)), cx - r, cy - r, r * 2, r * 2, lt, dur, a * Math.min(1, no * 3), 1);
      S.saoVien(ctx, R, cx, cy, r * 1.1, r * 1.1, lt, 7, a * no, 6);
    },

    /* BA TOA: ba toa chạy vào ga từ phải, chậm dần rồi dừng; mỗi toa một ô cửa ảnh. Khổ dọc: ba toa ba đường ray. */
    'ba-toa': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var den = K.easeOut((lt - 0.2) / 2.2);
      var di = K.easeIn((lt - dur + 1.4) / 1.4);
      s.slots.forEach(function (slot, i) {
        var w = P ? W * 0.84 : W * 0.3;
        var h = P ? H * 0.26 : H * 0.48;
        var x0 = P ? (W - w) / 2 : W * 0.04 + i * (W * 0.32);
        var y0 = P ? H * (0.06 + i * 0.31) : H * 0.28;
        var chieu = P && i % 2 ? -1 : 1;
        var x = x0 + chieu * ((1 - den) * W * 1.1 - di * W * 1.2);
        toa(ctx, R, x, y0, w, h, lt, a, -x / (h * 0.1));
        var cw = w * 0.8;
        var ch = h * 0.6;
        S.khung(ctx, R, slot, function (g) { K.roundRectPath(g, x + (w - cw) / 2, y0 + h * 0.2, cw, ch, u * 1.2); }, x + (w - cw) / 2, y0 + h * 0.2, cw, ch, lt, dur, a, 0.8);
        if (P) ray(ctx, R, y0 + h * 1.06, lt, a * 0.8, 0);
      });
      if (!P) {
        ray(ctx, R, H * 0.28 + H * 0.48 * 1.06, lt, a, 0);
        S.ten(ctx, R, W / 2, H * 0.9, lt, dur, 1.6);
      }
    },

    /* BỐN CỬA: trong khoang tàu nhìn ra, bốn ô cửa vòm, đèn đồng giữa các ô; vệt sao lướt ngoài cửa. */
    'bon-cua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      ctx.save();
      ctx.globalAlpha = a * 0.78;
      ctx.fillStyle = '#1a0d24';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      var cot = P ? 2 : 4;
      var cw = P ? W * 0.4 : W * 0.19;
      var ch = P ? H * 0.34 : H * 0.6;
      var gx = (W - cot * cw) / (cot + 1);
      s.slots.forEach(function (slot, i) {
        var c = i % cot;
        var r = Math.floor(i / cot);
        var x = gx + c * (cw + gx);
        var y = P ? H * (0.1 + r * 0.44) : H * 0.18;
        var ai = S.hien(lt, dur, i * 0.15);
        S.khung(ctx, R, slot, function (g) { K.archPath(g, x + cw / 2, y + ch / 2, cw, ch); }, x, y, cw, ch, lt, dur, ai, 0.9);
        // bậu cửa đồng
        ctx.save();
        ctx.globalAlpha = ai;
        ctx.fillStyle = 'rgba(' + DONG + ', .8)';
        ctx.fillRect(x - u * 0.6, y + ch, cw + u * 1.2, u * 0.5);
        ctx.restore();
        // đèn giữa hai cửa
        if (c < cot - 1) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          var nh = 0.85 + 0.15 * Math.sin(lt * 3 + i);
          S.quang(ctx, R, x + cw + gx / 2, y + ch * 0.25, u * 7, ai * nh);
          S.hat(ctx, R, x + cw + gx / 2, y + ch * 0.25, u * 1.2, ai * nh, true);
          ctx.restore();
        }
      });
    },

    /* NĂM THIỆP: năm tấm bưu thiếp viền răng tem nằm nghiêng, mỗi tấm ghim một ngôi sao. */
    'nam-thiep': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ds = P ? [[0.3, 0.19, -0.06], [0.72, 0.3, 0.07], [0.3, 0.52, 0.05], [0.7, 0.68, -0.05], [0.4, 0.85, 0.04]]
        : [[0.15, 0.32, -0.07], [0.4, 0.62, 0.05], [0.6, 0.3, -0.04], [0.84, 0.6, 0.07], [0.22, 0.75, 0.04]];
      var w = P ? W * 0.44 : W * 0.21;
      var h = w * 0.78;
      s.slots.forEach(function (slot, i) {
        var d = ds[i];
        var ai = S.hien(lt, dur, i * 0.18);
        if (ai <= 0.01) return;
        ctx.save();
        ctx.translate(W * d[0], H * d[1] + (1 - ai) * u * 3 + Math.sin(lt * 0.6 + i) * u * 0.3);
        ctx.rotate(d[2]);
        ctx.globalAlpha = ai;
        ctx.fillStyle = 'rgba(' + KEM + ', .95)';
        ctx.fillRect(-w / 2, -h / 2, w, h);
        rangTem(ctx, R, -w / 2, -h / 2, w, h, ai);
        S.anh(ctx, R, slot, function (g) { g.rect(-w / 2 + u * 0.7, -h / 2 + u * 0.7, w - u * 1.4, h - u * 1.4); }, -w / 2, -h / 2, w, h, lt, dur, 1);
        ctx.globalCompositeOperation = 'lighter';
        S.hat(ctx, R, 0, -h / 2, u * 1.3, 0.9, true);
        ctx.restore();
      });
    },

    /* SÁU CỬA: hai đoàn toa tránh nhau, mỗi đoàn hai toa ba cửa; trôi chậm ngược chiều. Khổ dọc: ba hàng hai cửa. */
    'sau-cua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var hang = P ? 3 : 2;
      var moi = Math.ceil(s.slots.length / hang);
      for (var r = 0; r < hang; r++) {
        var h = H * (P ? 0.25 : 0.36);
        var y = H * (P ? 0.06 + r * 0.31 : 0.1 + r * 0.46);
        var troi = (r % 2 ? -1 : 1) * (lt / dur - 0.5) * W * 0.04;
        var w = W * 0.96;
        var x = (W - w) / 2 + troi;
        toa(ctx, R, x, y, w, h, lt, a, troi / (h * 0.1));
        for (var c = 0; c < moi; c++) {
          var slot = s.slots[r * moi + c];
          if (!slot) continue;
          var cw = w / moi * 0.84;
          var ch = h * 0.6;
          var cx = x + w / moi * (c + 0.5);
          S.khung(ctx, R, slot, function (g) { K.roundRectPath(g, cx - cw / 2, y + h * 0.2, cw, ch, u); }, cx - cw / 2, y + h * 0.2, cw, ch, lt, dur, S.hien(lt, dur, (r * moi + c) * 0.1), 0.7);
        }
      }
    }
  };

  S.dinh('tau-ngan-ha', {
    effect: 'tau-ngan-ha',
    mau: [CAM, '200, 130, 220', KEM],
    nen: ['#1c1240', '#2a1640', '#3a1a3a'],
    setup: function (R) {
      R.khoi = K.radialSprite(64, [[0, 'rgba(255, 196, 170, .9)'], [0.4, 'rgba(240, 150, 150, .35)'], [1, 'rgba(200, 120, 170, 0)']]);
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#fff5ea',
      inkSoft: '#f0d8c8',
      accent: '#f0b07a',
      accentDeep: '#ffd2a8',
      line: '240, 170, 130',
      metal: [[0, '#fff6e8'], [0.32, '#ffd6a6'], [0.62, '#e8a070'], [1, '#fff0de']],
      shine: '255, 236, 210',
      textGlow: 'rgba(255, 160, 120, .42)',
      textHalo: 'rgba(20, 8, 28, .92)',
      paper: '#2a1638',
      paperStroke: 'rgba(240, 190, 140, .5)',
      printRadius: 0.7,
      blank: '#33193f',
      blankLine: '240, 190, 150',
      blankText: '255, 240, 226',
      blankLabel: '240, 220, 206',
      shadow: 'rgba(10, 2, 14, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '12, 4, 16',
      wash: '30, 12, 34'
    }
  });
})(window);
