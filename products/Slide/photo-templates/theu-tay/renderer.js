/*
 * Mẫu slide ảnh cưới "Tranh Thêu Tay" (theu-tay) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu slide ảnh 2026-11-04).
 * Nền (vải lanh mộc có thớ dệt, cung khung thêu gỗ sồi ở bốn góc, cụm hoa thêu + dây leo) + chuyển cảnh (kim chỉ tháo hoa
 * cũ rồi thêu thần tốc bộ hoa văn mới) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Mẫu NỀN SÁNG (vải lanh ngà): khai `sang: true` — viền ảnh là nét nâu gỗ đặc + bóng mềm, chỉ mảnh hồng đào bên trong.
 * Bảy bố cục lấy ĐỒ THÊU MAY làm ý chính:
 *   khung-theu   1 ảnh  ảnh trong khung thêu tròn gỗ sồi có vít đồng, vòng mũi chỉ chạy dần quanh ảnh, hai cụm hoa thêu + tên
 *   nhan-vai     1 ảnh  miếng vải viền khâu mũi chỉ đính lên vải lanh, cuộn chỉ + cây kim còn kéo sợi chỉ tới góc + tên
 *   doi-khung    2 ảnh  đôi khung thêu tròn, sợi chỉ hồng khâu thành trái tim nối hai khung
 *   chu-thap     3 ảnh  ba ô vuông viền mũi thêu chữ thập hai màu (khổ dọc so le)
 *   chan-bong    4 ảnh  tấm chăn chần bông bốn ô ghép, đường chần chỉ quanh mỗi ô, nẹp viền vải hoa
 *   tuong-khung  5 ảnh  năm khung thêu to nhỏ (tròn, bầu dục) treo tường bằng ruy băng thắt nơ
 *   soi-chi      6 ảnh  sáu miếng vải khâu viền, một sợi chỉ dài luồn qua cả sáu, cây kim ở đầu sợi
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Nền sáng: hạt/sao phát quang của kit gần như tàng hình — không dùng S.hat / S.saoVien; trang trí bằng chỉ, gỗ, đồng.
 * ⚠️ Mũi chỉ vẽ như SỢI CHỈ (bóng + thân màu + vệt sáng), không phải nét phẳng — giống chỉ thêu của nền.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var NAU = '120, 82, 52';
  var BONG = '90, 66, 50';
  var HONG = '206, 98, 116';
  var CHI = ['206, 98, 116', '106, 140, 96', '214, 160, 60', '116, 148, 190', '150, 46, 66'];

  /* ── Sợi chỉ, mũi khâu ───────────────────────────────────────────────── */

  /**
   * Vẽ đường `veDuong` thành SỢI CHỈ: bóng đổ lệch, thân màu `mau`, vệt sáng giữa. net = [độ dài mũi, khe] (null = chỉ liền).
   * Gọi trong ctx đã đặt globalAlpha.
   */
  function soiChi(ctx, R, veDuong, mau, day, net) {
    var u = R.u;
    var w = Math.max(1.2, u * (day || 0.22));
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (net) ctx.setLineDash(net);
    // bóng đổ: dựng path lần nữa trong hệ toạ độ đã dời (path đã dựng không dời theo translate)
    ctx.save();
    ctx.translate(u * 0.07, u * 0.09);
    ctx.beginPath();
    veDuong(ctx);
    ctx.strokeStyle = 'rgba(60, 40, 30, .28)';
    ctx.lineWidth = w * 1.2;
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    veDuong(ctx);
    ctx.strokeStyle = 'rgb(' + mau + ')';
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 250, 240, .45)';
    ctx.lineWidth = Math.max(0.6, w * 0.3);
    ctx.stroke();
    ctx.restore();
  }

  /** Cắt vùng vẽ theo góc quạt từ a0 quét `k` vòng quanh (cx, cy) — để vòng mũi chỉ "chạy" dần. */
  function catQuat(ctx, cx, cy, r, a0, k) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a0 + TAU * k);
    ctx.closePath();
    ctx.clip();
  }

  /** Hoa thêu năm cánh (mũi sa tanh): tâm (x, y), cánh dài s, màu `mau`, xoay `goc`; nhuỵ nút chỉ vàng. */
  function hoaTheu(ctx, R, x, y, s, mau, goc) {
    var u = R.u;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(goc);
    // hai lá xanh
    [-0.55, 0.55].forEach(function (g) {
      ctx.save();
      ctx.rotate(Math.PI / 2 + g);
      ctx.translate(0, -s * 1.15);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.22, s * 0.62, 0, 0, TAU);
      ctx.fillStyle = 'rgb(' + CHI[1] + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(40, 60, 36, .45)';
      ctx.lineWidth = Math.max(0.8, u * 0.06);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.55);
      ctx.lineTo(0, s * 0.55);
      ctx.stroke();
      ctx.restore();
    });
    for (var i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate(i * TAU / 5);
      ctx.translate(0, -s * 0.55);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.3, s * 0.5, 0, 0, TAU);
      ctx.fillStyle = 'rgb(' + mau + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(70, 30, 30, .35)';
      ctx.lineWidth = Math.max(0.8, u * 0.07);
      ctx.stroke();
      // thớ mũi sa tanh: mấy vệt sáng dọc cánh
      ctx.strokeStyle = 'rgba(255, 245, 240, .4)';
      ctx.beginPath();
      for (var k = -1; k <= 1; k++) {
        ctx.moveTo(k * s * 0.1, -s * 0.36);
        ctx.lineTo(k * s * 0.14, s * 0.36);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = 'rgb(' + CHI[2] + ')';
    ctx.beginPath();
    for (var j = 0; j < 6; j++) {
      var g = j * TAU / 6;
      ctx.moveTo(Math.cos(g) * s * 0.16 + s * 0.09, Math.sin(g) * s * 0.16);
      ctx.arc(Math.cos(g) * s * 0.16, Math.sin(g) * s * 0.16, s * 0.09, 0, TAU);
    }
    ctx.fill();
    ctx.restore();
  }

  /* ── Khung thêu, cuộn chỉ, kim ───────────────────────────────────────── */

  /** Vòng gỗ khung thêu (tròn hoặc bầu dục rx × ry) + cụm vít đồng ở đỉnh. Vẽ SAU ảnh. */
  function vongGo(ctx, R, cx, cy, rx, ry, a) {
    if (a <= 0.01) return;
    var u = R.u;
    var day = u * 1.25;
    ctx.save();
    ctx.globalAlpha = a;
    // bóng đổ của vòng xuống vải
    ctx.beginPath();
    ctx.ellipse(cx + u * 0.3, cy + u * 0.5, rx + day, ry + day, 0, 0, TAU);
    ctx.ellipse(cx + u * 0.3, cy + u * 0.5, rx, ry, 0, 0, TAU, true);
    ctx.fillStyle = 'rgba(' + BONG + ', .22)';
    ctx.fill();
    // hai vòng gỗ lồng nhau (vòng ngoài to, vòng trong mảnh)
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + day, ry + day, 0, 0, TAU);
    ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU, true);
    var gr = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    gr.addColorStop(0, '#e8c08a');
    gr.addColorStop(0.5, '#c8925a');
    gr.addColorStop(1, '#9c6a3a');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 56, 30, .6)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + day * 0.45, ry + day * 0.45, 0, 0, TAU);
    ctx.strokeStyle = 'rgba(90, 56, 30, .45)';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx - u * 0.1, cy - u * 0.1, rx + day * 0.75, ry + day * 0.75, 0, Math.PI * 1.05, Math.PI * 1.55);
    ctx.strokeStyle = 'rgba(255, 240, 210, .6)';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.stroke();
    // vít đồng: hai tai gỗ nhô lên + trục vít ngang + núm vặn
    var ty = cy - ry - day;
    ctx.fillStyle = '#b07a44';
    ctx.strokeStyle = 'rgba(80, 50, 26, .7)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    [-1, 1].forEach(function (s) {
      K.roundRectPath(ctx, cx + s * u * 0.25 - (s < 0 ? u * 0.9 : 0), ty - u * 1.9, u * 0.9, u * 2.2, u * 0.2);
      ctx.fill();
      ctx.stroke();
    });
    var vg = ctx.createLinearGradient(0, ty - u * 1.6, 0, ty - u * 0.6);
    vg.addColorStop(0, '#f6dc96');
    vg.addColorStop(0.5, '#c89a40');
    vg.addColorStop(1, '#7c5a1e');
    ctx.fillStyle = vg;
    ctx.fillRect(cx - u * 2.2, ty - u * 1.5, u * 4.4, u * 0.8);
    K.roundRectPath(ctx, cx + u * 2.1, ty - u * 1.9, u * 1.2, u * 1.6, u * 0.4);
    ctx.fill();
    ctx.restore();
  }

  /** Khung thêu có ảnh: ảnh bầu dục rx × ry, vòng mũi chỉ hồng chạy dần quanh mép trong, vòng gỗ + vít. */
  function khungTheu(ctx, R, slot, cx, cy, rx, ry, lt, dur, a, tre, mauChi) {
    if (a <= 0.01) return;
    var u = R.u;
    var hinh = function (g) { g.ellipse(cx, cy, rx, ry, 0, 0, TAU); };
    S.quang(ctx, R, cx, cy, Math.max(rx, ry) * 2.3, a * 0.6);
    S.anh(ctx, R, slot, hinh, cx - rx, cy - ry, rx * 2, ry * 2, lt, dur, a);
    var k = K.easeInOut((lt - 0.4 - (tre || 0)) / 1.8);
    if (k > 0.001) {
      ctx.save();
      ctx.globalAlpha = a;
      catQuat(ctx, cx, cy, Math.max(rx, ry) * 1.2, -Math.PI / 2, k);
      soiChi(ctx, R, function (g) { g.ellipse(cx, cy, rx - u * 1.1, ry - u * 1.1, 0, -Math.PI / 2, Math.PI * 1.5); }, mauChi || HONG, 0.22, [u * 0.9, u * 0.65]);
      ctx.restore();
    }
    S.vien(ctx, R, hinh, a * 0.6, 0.5);
    vongGo(ctx, R, cx, cy, rx, ry, a);
  }

  /** Cuộn chỉ đứng: thân (x, y) rộng w cao h quấn chỉ màu `mau`, hai đầu gỗ. Trả về điểm đầu sợi chỉ (mép phải thân). */
  function cuonChi(ctx, R, x, y, w, h, mau, a) {
    var u = R.u;
    if (a > 0.01) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(' + BONG + ', .22)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2 + u * 0.6, y + h + u * 0.6, w * 0.75, u * 0.9, 0, 0, TAU);
      ctx.fill();
      var gr = ctx.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, 'rgb(' + mau + ')');
      gr.addColorStop(0.35, 'rgba(255, 245, 240, .9)');
      gr.addColorStop(0.5, 'rgb(' + mau + ')');
      gr.addColorStop(1, 'rgba(60, 30, 30, .9)');
      ctx.fillStyle = 'rgb(' + mau + ')';
      ctx.fillRect(x, y + u * 0.8, w, h - u * 1.6);
      ctx.globalAlpha = a * 0.55;
      ctx.fillStyle = gr;
      ctx.fillRect(x, y + u * 0.8, w, h - u * 1.6);
      ctx.globalAlpha = a;
      // vòng chỉ quấn
      ctx.strokeStyle = 'rgba(60, 30, 30, .25)';
      ctx.lineWidth = Math.max(0.8, u * 0.05);
      ctx.beginPath();
      for (var yy = y + u * 1.1; yy < y + h - u * 0.9; yy += u * 0.32) {
        ctx.moveTo(x, yy);
        ctx.lineTo(x + w, yy + u * 0.12);
      }
      ctx.stroke();
      // hai đầu gỗ
      var go = ctx.createLinearGradient(x - u, 0, x + w + u, 0);
      go.addColorStop(0, '#9c6a3a');
      go.addColorStop(0.4, '#e8c08a');
      go.addColorStop(1, '#8a5a30');
      ctx.fillStyle = go;
      K.roundRectPath(ctx, x - u * 0.6, y, w + u * 1.2, u * 0.9, u * 0.3);
      ctx.fill();
      K.roundRectPath(ctx, x - u * 0.6, y + h - u * 0.9, w + u * 1.2, u * 0.9, u * 0.3);
      ctx.fill();
      ctx.restore();
    }
    return [x + w, y + h * 0.4];
  }

  /** Cây kim bạc từ mũi (x0, y0) tới đuôi (x1, y1), lỗ xâu chỉ ở đuôi. Trả về toạ độ lỗ kim. */
  function kim(ctx, R, x0, y0, x1, y1, a) {
    var u = R.u;
    var dx = x1 - x0;
    var dy = y1 - y0;
    var L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / L;
    var ny = dx / L;
    var w = u * 0.22;
    var lx = x1 - dx / L * u * 1.0;
    var ly = y1 - dy / L * u * 1.0;
    if (a > 0.01) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1 + nx * w, y1 + ny * w);
      ctx.lineTo(x1 - nx * w, y1 - ny * w);
      ctx.closePath();
      var gr = ctx.createLinearGradient(x1 + nx * w, y1 + ny * w, x1 - nx * w, y1 - ny * w);
      gr.addColorStop(0, '#f4f4f6');
      gr.addColorStop(0.5, '#a8acb4');
      gr.addColorStop(1, '#6c7078');
      ctx.fillStyle = gr;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(lx, ly, u * 0.5, u * 0.09, Math.atan2(dy, dx), 0, TAU);
      ctx.fillStyle = 'rgba(244, 238, 226, 1)';
      ctx.fill();
      ctx.restore();
    }
    return [lx, ly];
  }

  /** Mũi thêu chữ thập quanh hình chữ nhật (x, y, w, h): một vòng ô vuông cạnh c, chữ X hai màu xen kẽ theo cụm. */
  function vienChuThap(ctx, R, x, y, w, h, c, a, k) {
    if (a <= 0.01) return;
    var nx = Math.max(2, Math.round(w / c));
    var ny = Math.max(2, Math.round(h / c));
    var cw = (w + c * 2) / (nx + 2);
    var ch = (h + c * 2) / (ny + 2);
    var o = [];
    var i;
    for (i = 0; i < nx + 2; i++) { o.push([i, 0]); o.push([i, ny + 1]); }
    for (i = 1; i < ny + 1; i++) { o.push([0, i]); o.push([nx + 1, i]); }
    var x0 = x - c;
    var y0 = y - c;
    var tong = o.length;
    [0, 1].forEach(function (m) {
      ctx.save();
      ctx.globalAlpha = a;
      soiChi(ctx, R, function (g) {
        o.forEach(function (p, n) {
          if (n / tong > k) return;
          var cum = Math.floor((p[0] + p[1]) / 3) % 2;
          if (cum !== m) return;
          var px = x0 + p[0] * cw;
          var py = y0 + p[1] * ch;
          var e = Math.min(cw, ch) * 0.18;
          g.moveTo(px + e, py + e);
          g.lineTo(px + cw - e, py + ch - e);
          g.moveTo(px + cw - e, py + e);
          g.lineTo(px + e, py + ch - e);
        });
      }, m ? CHI[1] : HONG, 0.17, null);
      ctx.restore();
    });
  }

  /** Miếng vải khâu: ảnh trong hình chữ nhật bo góc, nẹp vải màu `nen` rộng `bien`, đường khâu chạy giữa nẹp. */
  function mieng(ctx, R, slot, x, y, w, h, bien, nen, mauChi, lt, dur, a, k) {
    if (a <= 0.01) return;
    var u = R.u;
    S.quang(ctx, R, x + w / 2, y + h / 2, Math.max(w, h) * 1.15, a * 0.6);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = nen;
    K.roundRectPath(ctx, x - bien, y - bien, w + bien * 2, h + bien * 2, u * 0.7);
    ctx.fill();
    // chấm hoa nhí trên nẹp vải
    ctx.fillStyle = 'rgba(255, 252, 245, .55)';
    ctx.beginPath();
    var b = u * 1.1;
    for (var px = x - bien + b * 0.5; px < x + w + bien; px += b) {
      ctx.moveTo(px + u * 0.12, y - bien * 0.75);
      ctx.arc(px, y - bien * 0.75, u * 0.12, 0, TAU);
      ctx.moveTo(px + u * 0.12, y + h + bien * 0.75);
      ctx.arc(px, y + h + bien * 0.75, u * 0.12, 0, TAU);
    }
    ctx.fill();
    ctx.restore();
    var hinh = function (g) { g.rect(x, y, w, h); };
    S.anh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
    S.vien(ctx, R, hinh, a * 0.5, 0.35);
    if (k > 0.001) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.rect(x - bien * 2, y - bien * 2, (w + bien * 4) * Math.min(1, k * 1.05), h + bien * 4);
      ctx.clip();
      soiChi(ctx, R, function (g) { K.roundRectPath(g, x - bien * 0.5, y - bien * 0.5, w + bien, h + bien, u * 0.5); }, mauChi, 0.2, [u * 0.85, u * 0.6]);
      ctx.restore();
    }
  }

  /** Tên đôi trên một lớp nệm màu vải sáng (nền có hoa thêu + dây leo, không lót thì chữ lẫn vào chỉ). */
  function tenNem(ctx, R, x, y, lt, dur, tre) {
    // phông Petemoss nét rất mảnh: chữ to hơn mặc định của kit để đọc được trên vải
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      var rx = R.portrait ? R.W * 0.46 : R.W * 0.28;
      var ry = R.u * 4;
      ctx.save();
      ctx.globalAlpha = en;
      ctx.translate(x, y);
      ctx.scale(rx / ry, 1);
      var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
      rg.addColorStop(0, 'rgba(246, 240, 230, .92)');
      rg.addColorStop(0.62, 'rgba(246, 240, 230, .7)');
      rg.addColorStop(1, 'rgba(246, 240, 230, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-ry, -ry, ry * 2, ry * 2);
      ctx.restore();
    }
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre, R.portrait ? 5.6 : 5);
    ctx.restore();
  }

  /** Nơ ruy băng ở (x, y) + dải ruy băng thẳng lên tới đinh ở yDinh. */
  function no(ctx, R, x, y, yDinh, mau, a) {
    if (a <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgb(' + mau + ')';
    ctx.lineWidth = u * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, yDinh);
    ctx.stroke();
    ctx.fillStyle = '#8c7a70';
    ctx.beginPath();
    ctx.arc(x, yDinh, u * 0.45, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgb(' + mau + ')';
    ctx.strokeStyle = 'rgba(70, 30, 30, .35)';
    ctx.lineWidth = Math.max(0.8, u * 0.07);
    [-1, 1].forEach(function (s) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + s * u * 2.2, y - u * 1.6, x + s * u * 1.9, y + u * 0.2);
      ctx.quadraticCurveTo(x + s * u * 1.2, y + u * 0.5, x, y);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + s * u * 1.1, y + u * 2.4);
      ctx.lineTo(x + s * u * 0.5, y + u * 2.1);
      ctx.closePath();
      ctx.fill();
    });
    ctx.beginPath();
    ctx.arc(x, y, u * 0.45, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* KHUNG THÊU: ảnh trong khung thêu tròn gỗ sồi có vít đồng, vòng mũi chỉ chạy dần quanh ảnh, hai cụm hoa thêu ở chân. */
    'khung-theu': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = P ? W * 0.37 : H * 0.32;
      var cx = W / 2;
      var cy = P ? H * 0.41 : H * 0.47;
      khungTheu(ctx, R, s.slots[0], cx, cy, r, r, lt, dur, a, 0, HONG);
      var hk = K.easeOut((lt - 1.2) / 1);
      if (hk > 0.01) {
        ctx.save();
        ctx.globalAlpha = a * hk;
        hoaTheu(ctx, R, cx - r * 0.86, cy + r * 0.62, u * 2.4 * hk, CHI[0], 0.3);
        hoaTheu(ctx, R, cx - r * 0.6, cy + r * 0.9, u * 1.6 * hk, CHI[2], -0.4);
        hoaTheu(ctx, R, cx + r * 0.86, cy + r * 0.62, u * 2.1 * hk, CHI[3], -0.2);
        ctx.restore();
      }
      tenNem(ctx, R, W / 2, H * (P ? 0.75 : 0.905), lt, dur, 1.5);
    },

    /* MIẾNG VẢI: ảnh trên miếng vải khâu viền đính lên vải lanh, cạnh đó cuộn chỉ, cây kim còn kéo sợi chỉ tới góc miếng. */
    'nhan-vai': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.72 : W * 0.38;
      var h = P ? H * 0.4 : H * 0.54;
      var x = P ? W * 0.14 : W * 0.25;
      var y = P ? H * 0.13 : H * 0.15;
      var bien = u * 1.6;
      var k = K.easeInOut((lt - 0.4) / 2);
      mieng(ctx, R, s.slots[0], x, y, w, h, bien, '#d9a3a6', HONG, lt, dur, a, k);
      // cuộn chỉ + kim kéo sợi chỉ tới góc dưới phải của đường khâu
      var cw = u * 4.4;
      var ch = u * 7;
      var sx = P ? W * 0.7 : W * 0.74;
      var sy = P ? H * 0.565 : H * 0.48;
      var dau = cuonChi(ctx, R, sx, sy, cw, ch, HONG, a);
      var mx = x + w + bien * 0.5;
      var my = y + h + bien * 0.5;
      var kx0 = P ? mx - u * 9 : mx + u * 3;
      var ky0 = P ? my + u * 4 : my + u * 1;
      var lo = kim(ctx, R, kx0, ky0, kx0 + u * 9, ky0 + u * 4.2, a);
      if (a > 0.01) {
        ctx.save();
        ctx.globalAlpha = a;
        soiChi(ctx, R, function (g) {
          g.moveTo(mx, my);
          g.quadraticCurveTo((mx + lo[0]) / 2, my + u * 2, lo[0], lo[1]);
          g.bezierCurveTo(lo[0] + u * 4, lo[1] + u * 3, dau[0] + u * 3, dau[1] + u * 4, dau[0], dau[1]);
        }, HONG, 0.18, null);
        ctx.restore();
      }
      tenNem(ctx, R, P ? W / 2 : W * 0.44, H * (P ? 0.715 : 0.9), lt, dur, 1.6);
    },

    /* ĐÔI KHUNG: hai khung thêu tròn, sợi chỉ hồng khâu thành trái tim ở giữa nối hai khung (khổ dọc: so le). */
    'doi-khung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = P ? W * 0.28 : H * 0.29;
      var pos = P ? [[W * 0.36, H * 0.28], [W * 0.64, H * 0.65]] : [[W * 0.3, H * 0.5], [W * 0.7, H * 0.53]];
      // trái tim mũi chỉ giữa hai khung
      var hx = (pos[0][0] + pos[1][0]) / 2;
      var hy = (pos[0][1] + pos[1][1]) / 2;
      var hs = u * (P ? 4.4 : 4.8);
      var hk = K.easeInOut((lt - 0.9) / 1.4);
      if (hk > 0.001) {
        ctx.save();
        ctx.globalAlpha = S.hien(lt, dur);
        catQuat(ctx, hx, hy, hs * 3, -Math.PI / 2, hk);
        soiChi(ctx, R, function (g) {
          g.moveTo(hx, hy + hs * 1.1);
          g.bezierCurveTo(hx - hs * 2.2, hy - hs * 0.2, hx - hs * 0.9, hy - hs * 1.7, hx, hy - hs * 0.55);
          g.bezierCurveTo(hx + hs * 0.9, hy - hs * 1.7, hx + hs * 2.2, hy - hs * 0.2, hx, hy + hs * 1.1);
        }, HONG, 0.24, [u * 0.8, u * 0.55]);
        ctx.restore();
      }
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.2);
        khungTheu(ctx, R, slot, pos[i][0], pos[i][1], r, r, lt, dur, a, i * 0.3, i ? CHI[3] : HONG);
      });
    },

    /* CHỮ THẬP: ba ô vuông, viền mũi thêu chữ thập hai màu thêu dần quanh ảnh (khổ dọc so le). */
    'chu-thap': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.38 : W * 0.235;
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.15);
        var cx = P ? W * (i === 1 ? 0.65 : 0.35) : W * (0.2 + i * 0.3);
        var cy = P ? H * (0.22 + i * 0.28) : H * (0.5 + (i === 1 ? -0.03 : 0.03));
        var x = cx - w / 2;
        var y = cy - w / 2;
        var c = u * 1.15;
        S.quang(ctx, R, cx, cy, w * 1.2, a * 0.55);
        // ô vải aida (lưới lỗ) dưới mũi chữ thập
        if (a > 0.01) {
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = '#f8f3ea';
          ctx.fillRect(x - c * 1.6, y - c * 1.6, w + c * 3.2, w + c * 3.2);
          ctx.strokeStyle = 'rgba(' + BONG + ', .3)';
          ctx.lineWidth = Math.max(1, u * 0.06);
          ctx.strokeRect(x - c * 1.6, y - c * 1.6, w + c * 3.2, w + c * 3.2);
          ctx.restore();
        }
        var hinh = function (g) { g.rect(x, y, w, w); };
        S.anh(ctx, R, slot, hinh, x, y, w, w, lt, dur, a);
        S.vien(ctx, R, hinh, a * 0.45, 0.3);
        vienChuThap(ctx, R, x - c * 0.15, y - c * 0.15, w + c * 0.3, w + c * 0.3, c, a, K.easeInOut((lt - 0.4 - i * 0.2) / 1.8));
      });
    },

    /* CHĂN BÔNG: tấm chăn chần bông bốn ô ghép (2 × 2), đường chần quanh mỗi ô, nẹp viền vải hoa nhí. */
    'chan-bong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      var qw = P ? W * 0.86 : W * 0.6;
      var qh = P ? H * 0.6 : H * 0.8;
      var qx = (W - qw) / 2;
      var qy = P ? H * 0.17 : H * 0.1;
      var nep = u * 1.6;
      var khe = u * 1.4;
      if (a0 > 0.01) {
        S.quang(ctx, R, W / 2, qy + qh / 2, Math.max(qw, qh), a0 * 0.5);
        ctx.save();
        ctx.globalAlpha = a0;
        ctx.fillStyle = '#a9bccf';
        K.roundRectPath(ctx, qx, qy, qw, qh, u * 0.8);
        ctx.fill();
        // chấm hoa nhí trên nẹp
        ctx.fillStyle = 'rgba(255, 252, 245, .6)';
        ctx.beginPath();
        for (var px = qx + u * 0.6; px < qx + qw; px += u * 1.2) {
          for (var py = qy + u * 0.6; py < qy + qh; py += u * 1.2) {
            if (px > qx + nep && px < qx + qw - nep && py > qy + nep && py < qy + qh - nep) continue;
            ctx.moveTo(px + u * 0.14, py);
            ctx.arc(px, py, u * 0.14, 0, TAU);
          }
        }
        ctx.fill();
        ctx.fillStyle = '#f2e8d8';
        ctx.fillRect(qx + nep, qy + nep, qw - nep * 2, qh - nep * 2);
        ctx.restore();
      }
      var cw = (qw - nep * 2 - khe * 3) / 2;
      var chh = (qh - nep * 2 - khe * 3) / 2;
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.13);
        var x = qx + nep + khe + (i % 2) * (cw + khe);
        var y = qy + nep + khe + Math.floor(i / 2) * (chh + khe);
        var hinh = function (g) { g.rect(x, y, cw, chh); };
        S.anh(ctx, R, slot, hinh, x, y, cw, chh, lt, dur, a);
        // bóng phồng của bông ở mép ô
        if (a > 0.01) {
          ctx.save();
          ctx.globalAlpha = a * 0.5;
          ctx.strokeStyle = 'rgba(' + BONG + ', .35)';
          ctx.lineWidth = u * 0.5;
          ctx.strokeRect(x + u * 0.25, y + u * 0.25, cw - u * 0.5, chh - u * 0.5);
          ctx.restore();
        }
      });
      if (a0 > 0.01) {
        var k = K.easeInOut((lt - 0.6) / 2);
        ctx.save();
        ctx.globalAlpha = a0;
        ctx.beginPath();
        ctx.rect(qx - u, qy - u, (qw + u * 2) * k, qh + u * 2);
        ctx.clip();
        // đường chần: viền trong tấm + hai đường giữa các ô
        soiChi(ctx, R, function (g) {
          g.rect(qx + nep * 0.55, qy + nep * 0.55, qw - nep * 1.1, qh - nep * 1.1);
          g.moveTo(qx + nep, qy + qh / 2);
          g.lineTo(qx + qw - nep, qy + qh / 2);
          g.moveTo(qx + qw / 2, qy + nep);
          g.lineTo(qx + qw / 2, qy + qh - nep);
        }, CHI[4], 0.2, [u * 0.8, u * 0.55]);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = a0 * K.easeOut((lt - 1.4) / 0.8);
        hoaTheu(ctx, R, qx + qw / 2, qy + qh / 2, u * 1.2, CHI[0], 0);
        ctx.restore();
      }
    },

    /* TƯỜNG KHUNG: năm khung thêu to nhỏ (tròn, bầu dục) treo tường bằng ruy băng thắt nơ. */
    'tuong-khung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      // [cx, cy, rx, ry] theo W (dọc) hoặc H (ngang)
      var L = P
        ? [[0.5, 0.5, 0.25, 0.28], [0.27, 0.225, 0.18, 0.18], [0.74, 0.235, 0.16, 0.19], [0.27, 0.785, 0.18, 0.18], [0.73, 0.785, 0.16, 0.19]]
        : [[0.5, 0.55, 0.27, 0.31], [0.19, 0.37, 0.16, 0.16], [0.81, 0.375, 0.15, 0.18], [0.21, 0.76, 0.14, 0.14], [0.79, 0.765, 0.16, 0.14]];
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.12);
        var q = L[i];
        var cx = W * q[0] + (P ? 0 : (q[0] - 0.5) * 0);
        var cy = H * q[1] + Math.sin(lt * 0.6 + i * 1.4) * u * 0.15;
        var rx = (P ? W : H) * q[2];
        var ry = (P ? W : H) * q[3];
        var top = cy - ry - u * 1.25 - u * 2;
        no(ctx, R, cx, top + u * 0.2, top - u * (i ? 2.4 : 3.2), CHI[i % 4 === 1 ? 3 : 0], a);
        khungTheu(ctx, R, slot, cx, cy, rx, ry, lt, dur, a, i * 0.15, CHI[i % 5]);
      });
    },

    /* SỢI CHỈ: sáu miếng vải khâu viền, một sợi chỉ dài luồn qua cả sáu (chạy dần), cây kim ở đầu sợi. */
    'soi-chi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      var w = P ? W * 0.36 : W * 0.215;
      var h = P ? H * 0.18 : H * 0.29;
      var tam = [];
      for (var i = 0; i < 6; i++) {
        var cot = P ? i % 2 : i % 3;
        var hang = P ? Math.floor(i / 2) : Math.floor(i / 3);
        if (hang % 2) cot = (P ? 1 : 2) - cot;            // đường rắn: hàng lẻ chạy ngược
        tam.push([P ? W * (cot ? 0.72 : 0.28) : W * (0.2 + cot * 0.3), P ? H * (0.25 + hang * 0.25) : H * (0.31 + hang * 0.41)]);
      }
      // sợi chỉ: qua tâm từng miếng, uốn lượn giữa hai miếng (vẽ trước, miếng vải đè lên = chỉ luồn dưới)
      var pts = [];
      for (var j = 0; j < 6; j++) {
        var p = tam[j];
        pts.push(p);
        if (j < 5) {
          var q = tam[j + 1];
          pts.push([(p[0] + q[0]) / 2 + (q[1] - p[1]) * 0.3, (p[1] + q[1]) / 2 + (p[0] - q[0]) * 0.12 + u * 2]);
        }
      }
      var dai = 0;
      for (var m = 1; m < pts.length; m++) dai += Math.hypot(pts[m][0] - pts[m - 1][0], pts[m][1] - pts[m - 1][1]);
      var k = K.easeInOut((lt - 0.3) / 2.4);
      if (a0 > 0.01 && k > 0.001) {
        ctx.save();
        ctx.globalAlpha = a0;
        soiChi(ctx, R, function (g) {
          g.moveTo(pts[0][0], pts[0][1]);
          for (var n = 1; n < pts.length - 1; n += 2) g.quadraticCurveTo(pts[n][0], pts[n][1], pts[n + 1][0], pts[n + 1][1]);
        }, HONG, 0.32, [dai * 1.3 * k, dai * 2]);
        ctx.restore();
      }
      s.slots.forEach(function (slot, n) {
        var a = S.hien(lt, dur, n * 0.1);
        var x = tam[n][0] - w / 2;
        var y = tam[n][1] - h / 2;
        mieng(ctx, R, slot, x, y, w, h, u * 1.1, n % 2 ? '#c9d6c0' : '#e2c6b8', CHI[(n + 1) % 5], lt, dur, a, K.easeInOut((lt - 0.5 - n * 0.15) / 1.4));
      });
      // cây kim ở đầu sợi: sau miếng cuối
      // cây kim cài chéo qua góc trên miếng cuối (góc phía mép màn), mũi kim chĩa ra ngoài — không đè vùng mặt
      var c = tam[5];
      var huong = c[0] < W / 2 ? -1 : 1;
      var kx = c[0] + huong * (w / 2 - u * 2.5);
      var ky = c[1] - h / 2 + u * 2.2;
      kim(ctx, R, kx + huong * u * 10, ky - u * 6.5, kx, ky, a0 * K.easeOut((lt - 1.6) / 0.8));
    }
  };

  S.dinh('theu-tay', {
    effect: 'theu-tay',
    sang: true,
    mau: [NAU, BONG, HONG],
    nen: ['#f1e9da', '#ece2d0', '#e6dac6'],
    layouts: LAYOUTS,
    theme: {
      ink: '#2e2420',
      inkSoft: '#5a4840',
      accent: '#a8485a',
      accentDeep: '#8a3446',
      line: '150, 70, 80',
      metal: [[0, '#3a2a24'], [0.45, '#6a4034'], [0.72, '#a8485a'], [1, '#3a2a24']],
      shine: '255, 250, 240',
      textGlow: 'rgba(246, 240, 230, .85)',
      textHalo: 'rgba(246, 240, 230, .8)',
      paper: '#fbf7ee',
      paperStroke: 'rgba(90, 66, 50, .2)',
      printRadius: 0.3,
      blank: '#e8dfcc',
      blankLine: '120, 96, 74',
      blankText: '90, 74, 58',
      blankLabel: '110, 92, 74',
      shadow: 'rgba(60, 46, 34, .3)',
      shadowAlpha: 0.32,
      portraitShadowAlpha: 0.3,
      mark: 'heart',
      portrait: 'circle',
      vignette: '170, 150, 124',
      wash: '244, 238, 226'
    }
  });
})(window);
