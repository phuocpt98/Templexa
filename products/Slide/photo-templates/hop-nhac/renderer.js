/*
 * Mẫu slide ảnh cưới "Hộp Nhạc Vũ Công" (hop-nhac) — bản slide ảnh của màn thông tin cùng tên, đợt 6 "trưng bày ảnh
 * KHỔ LỚN" (2026-11-11). Nền (phông nhung mận rủ nếp, riềm rèm võng tua vàng ở trên, hộp nhạc mạ vàng hồng + vũ công ở
 * dải đáy giữa màn) + chuyển cảnh (nắp bật, ruy băng + nốt nhạc xoáy kín màn) là effect của màn thông tin. Nền TỐI.
 *
 * Ý chính: ảnh to treo trên phông nhung PHÍA SAU hộp nhạc. Ảnh nào lấn xuống dải đáy thì chiếc hộp + vũ công được vẽ
 * lại ĐÈ LÊN ảnh (chép đúng điểm ảnh của effect trong đường viền hộp — `truoc()`), có bóng đổ lên ảnh → hộp như đứng
 * trước tấm ảnh, không bao giờ bị ảnh che. Riềm rèm + quả tua phía trên cũng thế: ảnh nằm sau riềm như sân khấu thật.
 * Khung ảnh là đồ vật của hộp nhạc / bàn trang điểm: kim loại vàng hồng chạm nổi, đệm nhung, ngọc trai, đá hồng.
 *
 * Bảy bố cục (ba bố cục 1 ảnh, hai 2 ảnh, một 3, một 4 — đề "ảnh khổ lớn"):
 *   guong-nap       1 ảnh  gương bầu dục vuông góc như gương nắp hộp nhạc, nằm trong tấm nắp vàng hồng chạm nổi lớn
 *   san-khau        1 ảnh  gần tràn màn: ảnh là sân khấu, viền vàng hồng mảnh, hai cánh rèm nhung vén buộc dây hai bên
 *   guong-dung      1 ảnh  gương soi đứng vòm cung có trụ + chân (ngang: bên phải hộp, tên đôi bên trái; dọc: trên hộp)
 *   cua-tu          2 ảnh  hai cánh cửa tủ trang sức vòm thấp, lót nhung, bản lề + ổ khoá (ngang: hai bên hộp)
 *   ban-nhac        2 ảnh  cuốn bản nhạc mở hai trang, khuông nhạc trên/dưới mỗi trang, nốt sáng lần lượt như đang chơi
 *   ngan-trang-suc  3 ảnh  ba ngăn khay trang sức góc lõm, đệm nhung phồng, chuỗi ngọc trai võng giữa các ngăn
 *   day-lua         4 ảnh  bốn khung vàng hồng mảnh treo dây ruy băng lụa từ thanh rèm, nơ trên đỉnh, đung đưa rất nhẹ
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Hình học hộp nhạc + riềm rèm trong `hinhHop` / `hinhRiem` CHÉP từ templates/hop-nhac/effect.js (layout, buildHop,
 *    veNap, veRiem, veQuaTua). Sửa kích thước hộp / riềm bên effect thì phải sửa theo ở đây, không thì vùng chép lệch.
 * ⚠️ Cỡ từng tấm ảnh (K.slotScale): mọi tấm — bóng, khung, ảnh, trang trí — vẽ trong `tam()` phóng quanh tâm tấm đó.
 *    Cỡ chung (R.photoK) là phép biến đổi kit đặt sẵn; `truoc()` gỡ nó ra để chép hộp đúng chỗ trên màn.
 * ⚠️ Hạt giống từ slot.index (cảnh ảnh không có s.index); mọi chuyển động tính thẳng từ lt, không Math.random().
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var VH = '246, 196, 176';    // vàng hồng
  var HONG = '236, 146, 172';  // hồng phấn
  var KEM = '255, 238, 228';   // hồng ngà
  var NAP0 = 1.66;             // góc nắp mở lúc yên (effect)

  /* ── Đường hình (không beginPath — ghép được nhiều hình trong một path) ────────────────────────────────────────── */

  function rr(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  /** Bầu dục vuông góc (siêu elip, mũ 0.55) — cùng dáng gương nắp hộp nhạc của effect. */
  function sieuDiem(cx, cy, rx, ry) {
    var p = [];
    for (var k = 0; k < 56; k++) {
      var a = k / 56 * TAU;
      var c = Math.cos(a);
      var s = Math.sin(a);
      p.push(cx + rx * (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 0.55), cy + ry * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 0.55));
    }
    return p;
  }

  function theoDiem(g, p) {
    g.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
  }

  /** Chữ nhật đỉnh vòm thấp: vòm cao `v` (nửa elip). */
  function vomThap(g, x, y, w, h, v) {
    g.moveTo(x, y + h);
    g.lineTo(x, y + v);
    g.ellipse(x + w / 2, y + v, w / 2, v, 0, Math.PI, TAU);
    g.lineTo(x + w, y + h);
    g.closePath();
  }

  /** Chữ nhật góc LÕM (khay trang sức): bốn góc khoét cung bán kính r. */
  function gocLom(g, x, y, w, h, r) {
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.arc(x + w, y, r, Math.PI, Math.PI / 2, true);
    g.lineTo(x + w, y + h - r);
    g.arc(x + w, y + h, r, -Math.PI / 2, -Math.PI, true);
    g.lineTo(x + r, y + h);
    g.arc(x, y + h, r, 0, -Math.PI / 2, true);
    g.lineTo(x, y + r);
    g.arc(x, y, r, Math.PI / 2, 0, true);
    g.closePath();
  }

  /* ── Vật liệu ──────────────────────────────────────────────────────────────────────────────────────────────── */

  /** Kim loại vàng hồng: dải sáng tối xiên chéo. */
  function kimHong(ctx, x0, y0, x1, y1) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#fbe4d4');
    g.addColorStop(0.22, '#d99a86');
    g.addColorStop(0.45, '#f8d6c4');
    g.addColorStop(0.7, '#b26e62');
    g.addColorStop(0.88, '#ecbca8');
    g.addColorStop(1, '#8e4e48');
    return g;
  }

  /** Nhung mận: đậm ở mép, sáng giữa (đệm phồng). */
  function nhung(ctx, x0, y0, x1, y1) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#2a0818');
    g.addColorStop(0.5, '#6e1e44');
    g.addColorStop(1, '#2a0818');
    return g;
  }

  /** Bóng đổ mềm của một tấm lên phông: ba lớp path mờ dần lệch xuống (rẻ hơn shadowBlur). */
  function bong(ctx, R, ve, a) {
    if (a <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.lineJoin = 'round';
    for (var i = 0; i < 3; i++) {
      ctx.translate(0, u * 0.45);
      ctx.beginPath();
      ve(ctx);
      ctx.lineWidth = u * (0.8 + i * 1.3);
      ctx.strokeStyle = 'rgba(8, 0, 6, ' + (a * (0.26 - i * 0.07)).toFixed(3) + ')';
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
    }
    ctx.restore();
  }

  /** Viền chạm nổi: nét tối lệch xuống-phải + nét sáng lệch lên-trái theo cùng đường. */
  function chamNoi(ctx, R, ve, lw, a) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.globalAlpha = a;
    ctx.translate(lw * 0.5, lw * 0.6);
    ctx.beginPath();
    ve(ctx);
    ctx.lineWidth = lw;
    ctx.strokeStyle = 'rgba(86, 30, 30, .7)';
    ctx.stroke();
    ctx.translate(-lw, -lw * 1.2);
    ctx.beginPath();
    ve(ctx);
    ctx.lineWidth = lw * 0.75;
    ctx.strokeStyle = 'rgba(255, 240, 228, .8)';
    ctx.stroke();
    ctx.restore();
  }

  /** Hạt chuỗi dọc đường gấp khúc p (mảng x, y, khép kín), cách nhau `buoc`. */
  function hatChuoi(ctx, p, buoc, r, mau) {
    ctx.fillStyle = mau;
    ctx.beginPath();
    var du = 0;
    var n = p.length / 2;
    for (var i = 0; i < n; i++) {
      var x0 = p[i * 2];
      var y0 = p[i * 2 + 1];
      var x1 = p[((i + 1) % n) * 2];
      var y1 = p[((i + 1) % n) * 2 + 1];
      var d = Math.hypot(x1 - x0, y1 - y0);
      var s = du;
      while (s < d) {
        var k = s / d;
        var x = x0 + (x1 - x0) * k;
        var y = y0 + (y1 - y0) * k;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
        s += buoc;
      }
      du = s - d;
    }
    ctx.fill();
  }

  function hcnDiem(x, y, w, h) {
    return [x, y, x + w, y, x + w, y + h, x, y + h];
  }

  /** Đá hồng cắt giác có điểm sáng. */
  function daHong(ctx, R, x, y, r, a, lt, seed) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = kimHong(ctx, x - r * 1.5, y - r * 1.5, x + r * 1.5, y + r * 1.5);
    ctx.beginPath();
    ctx.arc(x, y, r * 1.45, 0, TAU);
    ctx.fill();
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r);
    g.addColorStop(0, '#ffe8f0');
    g.addColorStop(0.35, '#f08aa8');
    g.addColorStop(1, '#8a2046');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
    var nh = Math.pow(0.5 + 0.5 * Math.sin(lt * 1.7 + seed * 2.3), 4);
    if (nh > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.hat(ctx, R, x - r * 0.3, y - r * 0.35, r * (0.6 + nh * 1.2), a * nh, true);
      ctx.restore();
    }
  }

  /** Hoa hồng xoắn chạm nổi (đường xoáy ốc) — trang trí góc khung. */
  function hoaXoan(ctx, x, y, r, a) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    var ve = function () {
      ctx.beginPath();
      for (var i = 0; i <= 28; i++) {
        var g = i / 28 * TAU * 2.2;
        var rr2 = r * (0.12 + 0.88 * i / 28);
        if (i === 0) ctx.moveTo(x + Math.cos(g) * rr2, y + Math.sin(g) * rr2);
        else ctx.lineTo(x + Math.cos(g) * rr2, y + Math.sin(g) * rr2);
      }
    };
    ctx.translate(r * 0.08, r * 0.1);
    ve();
    ctx.lineWidth = Math.max(1, r * 0.18);
    ctx.strokeStyle = 'rgba(96, 36, 34, .6)';
    ctx.stroke();
    ctx.translate(-r * 0.16, -r * 0.2);
    ve();
    ctx.lineWidth = Math.max(1, r * 0.12);
    ctx.strokeStyle = 'rgba(255, 236, 222, .85)';
    ctx.stroke();
    ctx.restore();
  }

  /* ── Ảnh + cỡ từng tấm ──────────────────────────────────────────────────────────────────────────────────────── */

  /** Ảnh của slot cắt theo hình `ve`, phủ kín hộp (x, y, w, h), ken burns nhẹ. */
  function veAnh(ctx, R, slot, ve, x, y, w, h, lt, dur, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ve(ctx);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(slot.index, lt, dur, 0.05));
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    ctx.restore();
  }

  /** Vệt sáng gương lướt chéo trên mặt ảnh (rất nhẹ, mỗi ~5 giây một lượt). */
  function vetGuong(ctx, ve, x, y, w, h, lt, a, seed) {
    var k = ((lt + seed * 1.3) / 5.2) % 1;
    if (lt < 0.9 || k > 0.42) return;
    var q = k / 0.42;
    ctx.save();
    ctx.beginPath();
    ve(ctx);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a * Math.sin(Math.PI * q) * 0.42;
    ctx.translate(x - w * 0.3 + q * w * 1.6, y + h / 2);
    ctx.rotate(0.42);
    var d = Math.max(w, h) * 0.12;
    var g = ctx.createLinearGradient(-d, 0, d, 0);
    g.addColorStop(0, 'rgba(255, 230, 236, 0)');
    g.addColorStop(0.5, 'rgba(255, 236, 240, .5)');
    g.addColorStop(1, 'rgba(255, 230, 236, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-d, -h * 1.2, d * 2, h * 2.4);
    ctx.restore();
  }

  /**
   * Bọc một tấm: phóng quanh (cx, cy) theo cỡ riêng của slot + nhô lên nhẹ lúc vào. Trả hộp bao sau khi phóng
   * [x, y, w, h] (để `truoc()` biết ảnh có lấn vào hộp nhạc / riềm rèm không).
   */
  function tam(ctx, R, slot, x, y, w, h, a, ve) {
    var k = K.slotScale ? K.slotScale(R, slot) : 1;
    var cx = x + w / 2;
    var cy = y + h / 2;
    var vao = 0.975 + 0.025 * a;
    ctx.save();
    ctx.translate(cx, cy + (1 - a) * R.u * 1.2);
    ctx.scale(k * vao, k * vao);
    ctx.translate(-cx, -cy);
    ve();
    ctx.restore();
    return [cx - w / 2 * k, cy - h / 2 * k, w * k, h * k];
  }

  /* ── Hộp nhạc + riềm rèm của effect ĐỨNG TRƯỚC ảnh ─────────────────────────────────────────────────────────── */

  /** Viền hộp nhạc (nắp mở + thân + chân + chìa vặn) theo đúng hình học của effect; nhớ theo cỡ màn. */
  function hinhHop(R) {
    var W = R.W;
    var H = R.H;
    var c = R.hnHop;
    if (c && c.W === W && c.H === H) return c;
    var P = H > W * 1.25;
    var BW = P ? W * 0.46 : W * 0.15;
    var BH = P ? H * 0.056 : H * 0.05;
    var yT = P ? H * 0.9 : H * 0.93;
    var D3 = BW * (P ? 0.4 : 0.3);
    var SV = P ? H * 0.13 : H * 0.1;          // chiều cao vũ công
    var DZ = D3 * 0.34;
    var cx = W / 2;
    var L = BW / 2;
    var yB = yT + BH;
    function chieu(x, y, z) {
      var f = (D3 / 2 - z) / D3;
      return [cx + x * (1 - f * 0.1), yT - f * DZ - y * (1 - f * 0.05)];
    }
    var Ln = L * 1.03;
    function LP(uu, vv) {
      return chieu(uu * Ln, BH * 0.06 + D3 * Math.sin(NAP0) * vv, -D3 / 2 + D3 * Math.cos(NAP0) * vv);
    }
    var f1 = LP(1, 1);
    var h1 = LP(1, 0);
    var a2 = chieu(Ln, 0, -D3 / 2);
    var m = Math.max(1.5, BH * 0.03);
    var top = f1[1] - BH * 0.1 - m - BH * 0.06;
    // vũ công có thể nhô cao hơn mép nắp: thêm một cột hẹp quanh trục tượng
    var th = BW * 0.045;
    var bF = chieu(-Ln + th, 0, D3 / 2 - th);
    var bS = chieu(-Ln + th, 0, -D3 / 2 + th);
    var chanY = (bF[1] + bS[1]) / 2 + (bF[1] - bS[1]) * 0.05;
    var dinhVC = Math.min(top, chanY - SV * 1.04 - m);
    var nuaVC = SV * 0.2;
    var phai = [
      cx + nuaVC, dinhVC,
      cx + nuaVC, top,
      f1[0] + m, top,
      h1[0] + m, h1[1],
      a2[0] + m, a2[1],
      cx + Ln + m, yT,
      cx + L * 1.05 + m, yB - BH * 0.12,
      cx + L * 1.05 + m, yB + BH * 0.05,
      cx + L * 0.86 + BH * 0.14, yB + BH * 0.18
    ];
    var p = [];
    var i;
    for (i = 0; i < phai.length; i += 2) p.push(phai[i], phai[i + 1]);
    for (i = phai.length - 2; i >= 0; i -= 2) p.push(cx * 2 - phai[i], phai[i + 1]);
    // chìa vặn cánh bướm bên phải
    var ky = (yT + yB) / 2;
    var kx = cx + L;
    var kr = BH * 0.32;
    var khoa = [kx, ky - kr * 1.25, BW * 0.07 + kr * 1.4, kr * 2.5];
    c = R.hnHop = {
      W: W, H: H, p: p, khoa: khoa,
      box: [cx - L * 1.08 - m, dinhVC, L * 2.16 + m * 2 + BW * 0.07 + kr * 1.5, yB + BH * 0.2 - dinhVC]
    };
    return c;
  }

  /** Viền riềm rèm: các nhịp võng (kể cả tua mép) + quả tua giữa các nhịp; nhớ theo cỡ màn. */
  function hinhRiem(R) {
    var W = R.W;
    var H = R.H;
    var c = R.hnRiem;
    if (c && c.W === W && c.H === H) return c;
    var P = H > W * 1.25;
    var n = P ? 3 : 4;
    var nhip = W / n;
    var dinh = H * (P ? 0.03 : 0.045);
    var vong = H * (P ? 0.055 : 0.085);
    var tua = H * (P ? 0.016 : 0.024);
    var dai = H * (P ? 0.11 : 0.16);
    var nhips = [];
    for (var k = 0; k < n; k++) {
      var x0 = k * nhip - nhip * 0.06;
      var x1 = (k + 1) * nhip + nhip * 0.06;
      var p = [x0, 0];
      for (var j = 0; j <= 32; j++) {
        var q = j / 32;
        var x = x0 + (x1 - x0) * q;
        p.push(x, dinh + vong * Math.sin(Math.PI * q) + tua * 1.08);
      }
      p.push(x1, 0);
      nhips.push(p);
    }
    var tuas = [];
    for (k = 1; k < n; k++) {
      var tx = k * nhip;
      var y0 = dinh * 0.5;
      var r = dai * 0.09;
      var cy = y0 + dai * 0.3 + r;
      var pr = [tx + r * 0.3, y0, tx + r * 0.3, cy - r * 1.1, tx + r * 1.15, cy - r * 0.4, tx + r * 1.15, cy + r * 0.9,
        tx + r * 0.85, cy + r * 1.45, tx + r * 1.65, y0 + dai + 2];
      var pt = [];
      var i;
      for (i = 0; i < pr.length; i += 2) pt.push(pr[i], pr[i + 1]);
      for (i = pr.length - 2; i >= 0; i -= 2) pt.push(tx * 2 - pr[i], pr[i + 1]);
      tuas.push(pt);
    }
    c = R.hnRiem = { W: W, H: H, nhips: nhips, tuas: tuas, day: dinh + vong + tua * 1.1, dai: dinh * 0.5 + dai + 2 };
    return c;
  }

  function giao(a, b) {
    return a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  }

  /**
   * Vẽ lại hộp nhạc (và riềm rèm) của effect ĐÈ lên những tấm ảnh lấn vào chúng. `hops` = hộp bao các tấm (toạ độ bố
   * cục), `a` = độ hiện. Trước khi chép: bóng đổ của hộp / riềm rơi lên ảnh (chỉ trong phạm vi ảnh, không làm tối phông).
   */
  function truoc(ctx, R, hops, a) {
    var st = R.party;
    if (!st || !st.effect || !hops.length) return;
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var kA = R.photoK || 1;
    // hộp bao trên màn thật (gỡ cỡ chung của phần ảnh)
    var man = hops.map(function (b) {
      return [W / 2 + (b[0] - W / 2) * kA, H / 2 + (b[1] - H / 2) * kA, b[2] * kA, b[3] * kA];
    });
    var hop = hinhHop(R);
    var riem = hinhRiem(R);
    var dungHop = man.some(function (b) { return giao(b, hop.box); });
    var dungRiem = man.some(function (b) { return b[1] < riem.dai; });
    if (!dungHop && !dungRiem) return;
    ctx.save();
    if (kA !== 1) {
      ctx.translate(W / 2, H / 2);
      ctx.scale(1 / kA, 1 / kA);
      ctx.translate(-W / 2, -H / 2);
    }
    // bóng đổ — chỉ trong phạm vi các tấm ảnh
    if (a > 0.01) {
      ctx.save();
      ctx.beginPath();
      man.forEach(function (b) { ctx.rect(b[0], b[1], b[2], b[3]); });
      ctx.clip();
      ctx.fillStyle = 'rgba(10, 0, 8, ' + (0.1 * a).toFixed(3) + ')';
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineJoin = 'round';
      if (dungHop) {
        ctx.translate(0, u * 0.25);
        for (var i = 0; i < 3; i++) {
          ctx.beginPath();
          theoDiem(ctx, hop.p);
          ctx.rect(hop.khoa[0], hop.khoa[1], hop.khoa[2], hop.khoa[3]);
          ctx.lineWidth = u * (0.5 + i * 0.7);
          ctx.stroke();
        }
      }
      if (dungRiem) {
        ctx.save();
        ctx.translate(0, H * 0.014);
        ctx.beginPath();
        riem.nhips.forEach(function (p) { theoDiem(ctx, p); });
        ctx.fillStyle = 'rgba(10, 0, 8, ' + (0.42 * a).toFixed(3) + ')';
        ctx.fill();
        ctx.translate(u * 0.5, 0);
        ctx.beginPath();
        riem.tuas.forEach(function (p) { theoDiem(ctx, p); });
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    // chép điểm ảnh của effect trong viền hộp / riềm (đúng toạ độ, không co giãn)
    if (dungHop) {
      ctx.save();
      ctx.beginPath();
      theoDiem(ctx, hop.p);
      ctx.rect(hop.khoa[0], hop.khoa[1], hop.khoa[2], hop.khoa[3]);
      ctx.clip();
      var b = hop.box;
      var bx = Math.max(0, Math.floor(b[0]));
      var by = Math.max(0, Math.floor(b[1]));
      var bw = Math.min(W - bx, Math.ceil(b[2]) + 2);
      var bh = Math.min(H - by, Math.ceil(b[3]) + 2);
      if (bw > 0 && bh > 0) ctx.drawImage(st.canvas, bx, by, bw, bh, bx, by, bw, bh);
      ctx.restore();
    }
    if (dungRiem) {
      ctx.save();
      ctx.beginPath();
      riem.nhips.forEach(function (p) { theoDiem(ctx, p); });
      riem.tuas.forEach(function (p) { theoDiem(ctx, p); });
      ctx.clip();
      var rh = Math.min(H, Math.ceil(riem.dai) + 2);
      ctx.drawImage(st.canvas, 0, 0, W, rh, 0, 0, W, rh);
      ctx.restore();
    }
    ctx.restore();
  }

  /* ── Tên đôi trên nệm nhung ────────────────────────────────────────────────────────────────────────────────── */

  function tenNem(ctx, R, x, y, w, lt, dur, co) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var en = K.enter(lt, 1.3, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var h = u * co * 2.1;
    ctx.save();
    ctx.globalAlpha = en;
    // nệm nhung mận viền vàng hồng, hai đầu tròn
    ctx.beginPath();
    rr(ctx, x - w / 2, y - h / 2, w, h, h / 2);
    var g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, 'rgba(70, 16, 42, .9)');
    g.addColorStop(0.5, 'rgba(40, 8, 26, .92)');
    g.addColorStop(1, 'rgba(24, 4, 16, .94)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, u * 0.22);
    ctx.strokeStyle = kimHong(ctx, x - w / 2, y - h, x + w / 2, y + h);
    ctx.stroke();
    ctx.beginPath();
    rr(ctx, x - w / 2 + u * 0.5, y - h / 2 + u * 0.5, w - u, h - u, h / 2 - u * 0.5);
    ctx.lineWidth = Math.max(0.8, u * 0.07);
    ctx.strokeStyle = 'rgba(246, 196, 176, .55)';
    ctx.stroke();
    ctx.restore();
    daHong(ctx, R, x - w / 2 + u * 0.1, y, u * 0.5, en, lt, 3);
    daHong(ctx, R, x + w / 2 - u * 0.1, y, u * 0.5, en, lt, 7);
    var cap = R.text({ text: names, font: R.fonts.name, size: u * co, gradient: true, maxWidth: w - u * 5 });
    ctx.save();
    K.put(ctx, cap, x, y, en, (1 - en) * u);
    ctx.restore();
  }

  /* ── Các vật thể khung ─────────────────────────────────────────────────────────────────────────────────────── */

  /** Tấm nắp gương: tấm vàng hồng chạm nổi, lòng gương siêu elip chứa ảnh, viền hạt, hoa xoắn + đá hồng bốn góc. */
  function napGuong(ctx, R, slot, cx, cy, rx, ry, lt, dur, a) {
    var u = R.u;
    var pad = u * 2.6;
    var x0 = cx - rx - pad;
    var y0 = cy - ry - pad;
    var w0 = (rx + pad) * 2;
    var h0 = (ry + pad) * 2;
    var p = sieuDiem(cx, cy, rx, ry);
    var ve = function (g) { theoDiem(g, p); };
    var tam0 = function (g) { rr(g, x0, y0, w0, h0, u * 1.2); };
    bong(ctx, R, tam0, a);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    tam0(ctx);
    ctx.fillStyle = kimHong(ctx, x0, y0, x0 + w0, y0 + h0);
    ctx.fill();
    ctx.restore();
    // gờ viền tấm nắp: hai đường chạm song song
    chamNoi(ctx, R, function (g) { rr(g, x0 + u * 0.55, y0 + u * 0.55, w0 - u * 1.1, h0 - u * 1.1, u * 0.8); }, Math.max(1, u * 0.16), a);
    // lòng gương lõm: vành tối quanh ảnh
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    theoDiem(ctx, sieuDiem(cx, cy, rx + u * 0.75, ry + u * 0.75));
    ctx.fillStyle = 'rgba(70, 22, 30, .75)';
    ctx.fill();
    ctx.restore();
    veAnh(ctx, R, slot, ve, cx - rx, cy - ry, rx * 2, ry * 2, lt, dur, a);
    vetGuong(ctx, ve, cx - rx, cy - ry, rx * 2, ry * 2, lt, a, slot.index || 0);
    // viền gương: chỉ sáng + chuỗi hạt ngọc trai ngoài mép
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ve(ctx);
    ctx.lineWidth = Math.max(1.5, u * 0.3);
    ctx.strokeStyle = 'rgba(255, 238, 226, .9)';
    ctx.stroke();
    hatChuoi(ctx, sieuDiem(cx, cy, rx + u * 0.42, ry + u * 0.42), u * 0.95, u * 0.26, 'rgba(255, 240, 232, .92)');
    ctx.restore();
    // hoa xoắn + đá hồng ở bốn góc tấm nắp (ngoài lòng gương)
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s, i) {
      var gx = cx + s[0] * (rx + pad * 0.45);
      var gy = cy + s[1] * (ry + pad * 0.45);
      hoaXoan(ctx, gx - s[0] * u * 1.6, gy, u * 0.85, a);
      daHong(ctx, R, gx, gy, u * 0.55, a, lt, i);
    });
    return [x0, y0, w0, h0];
  }

  /** Cánh rèm nhung vén: từ góc trên rủ xuống, thắt dây ở `yBuoc`, xoè ra ở chân. b = -1 trái, 1 phải. */
  function canhRem(ctx, R, xMep, y0, y1, wTren, wBuoc, wChan, yBuoc, b, lt, a) {
    var u = R.u;
    var lac = Math.sin(lt * 0.8 + (b > 0 ? 1.3 : 0)) * u * 0.25;
    var xi = function (w) { return xMep - b * w; };
    // b = -1: rèm bên trái, mép ngoài ở xMep, phần rèm nằm về phía +x
    var ve = function (g) {
      g.moveTo(xMep, y0);
      g.lineTo(xi(wTren), y0);
      g.bezierCurveTo(xi(wTren * 0.8), y0 + (yBuoc - y0) * 0.45, xi(wBuoc * 1.6) + lac, yBuoc - (yBuoc - y0) * 0.2, xi(wBuoc) + lac, yBuoc);
      g.quadraticCurveTo(xi(wBuoc * 0.9) + lac, yBuoc + (y1 - yBuoc) * 0.4, xi(wChan), y1);
      g.lineTo(xMep, y1);
      g.closePath();
    };
    ctx.save();
    ctx.globalAlpha = a;
    // bóng rèm lên ảnh
    ctx.save();
    ctx.translate(-b * u * 0.9, u * 0.4);
    ctx.beginPath();
    ve(ctx);
    ctx.fillStyle = 'rgba(8, 0, 6, .35)';
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ve(ctx);
    var x0 = Math.min(xMep, xi(wTren));
    var x1 = Math.max(xMep, xi(wTren));
    var g = ctx.createLinearGradient(x0, 0, x1, 0);
    var n = 7;
    for (var i = 0; i <= n; i++) {
      var q = i / n;
      g.addColorStop(Math.min(1, q), i % 2 ? '#8e2e5c' : '#2c0a20');
      if (i < n) g.addColorStop(Math.min(1, q + 0.5 / n), '#5e1840');
    }
    ctx.fillStyle = g;
    ctx.fill();
    // sáng dần về phía ánh đèn sân khấu (mép trong)
    var g2 = ctx.createLinearGradient(0, y0, 0, y1);
    g2.addColorStop(0, 'rgba(20, 0, 12, .45)');
    g2.addColorStop(0.5, 'rgba(255, 170, 200, .06)');
    g2.addColorStop(1, 'rgba(20, 0, 12, .55)');
    ctx.fillStyle = g2;
    ctx.fill();
    // viền tua vàng mép trong
    ctx.beginPath();
    ctx.moveTo(xi(wTren), y0);
    ctx.bezierCurveTo(xi(wTren * 0.8), y0 + (yBuoc - y0) * 0.45, xi(wBuoc * 1.6) + lac, yBuoc - (yBuoc - y0) * 0.2, xi(wBuoc) + lac, yBuoc);
    ctx.quadraticCurveTo(xi(wBuoc * 0.9) + lac, yBuoc + (y1 - yBuoc) * 0.4, xi(wChan), y1);
    ctx.lineWidth = Math.max(1.5, u * 0.4);
    ctx.strokeStyle = 'rgba(240, 196, 150, .85)';
    ctx.setLineDash([u * 0.25, u * 0.18]);
    ctx.stroke();
    ctx.setLineDash([]);
    // dây buộc vàng + quả tua
    var xb = xi(wBuoc) + lac;
    ctx.lineCap = 'round';
    ctx.strokeStyle = kimHong(ctx, xMep, yBuoc - u, xb, yBuoc + u);
    ctx.lineWidth = Math.max(2, u * 0.75);
    ctx.beginPath();
    ctx.moveTo(xMep, yBuoc - u * 0.4);
    ctx.quadraticCurveTo((xMep + xb) / 2, yBuoc + u * 1.1, xb + b * u * 0.4, yBuoc - u * 0.2);
    ctx.stroke();
    var tx = xb - b * u * 0.6;
    var ty = yBuoc + u * 0.6;
    ctx.fillStyle = '#e8b07a';
    ctx.beginPath();
    ctx.ellipse(tx, ty + u * 0.5, u * 0.55, u * 0.65, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(236, 184, 120, .9)';
    ctx.lineWidth = Math.max(0.8, u * 0.1);
    ctx.beginPath();
    for (var k = -4; k <= 4; k++) {
      ctx.moveTo(tx + k * u * 0.1, ty + u * 1.1);
      ctx.lineTo(tx + k * u * 0.2 + Math.sin(lt * 1.2 + k) * u * 0.1, ty + u * 3.4);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Gương soi đứng: ảnh vòm thấp, khung vàng hồng dày, hoa đỉnh, hai trụ có núm xoay + chân choãi xuống sàn. */
  function guongDung(ctx, R, slot, x, y, w, h, ySan, lt, dur, a) {
    var u = R.u;
    var t = u * 1.7;
    var v = w * 0.3;
    var ve = function (g) { vomThap(g, x, y, w, h, v); };
    var ngoai = function (g) { vomThap(g, x - t, y - t, w + t * 2, h + t * 2, v + t); };
    var xa = x - t - u * 1.3;
    var xb = x + w + t + u * 1.3;
    var yNum = y + h * 0.48;
    // trụ + chân (sau khung)
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    [xa, xb].forEach(function (px, i) {
      var b = i ? 1 : -1;
      ctx.strokeStyle = kimHong(ctx, px - u, 0, px + u, 0);
      ctx.lineWidth = Math.max(2, u * 0.85);
      ctx.beginPath();
      ctx.moveTo(px, yNum - u * 2.2);
      ctx.lineTo(px, ySan - u * 1.2);
      ctx.stroke();
      ctx.lineWidth = Math.max(2, u * 0.6);
      ctx.beginPath();
      ctx.moveTo(px, ySan - u * 1.6);
      ctx.quadraticCurveTo(px + b * u * 0.8, ySan - u * 0.2, px + b * u * 2.6, ySan);
      ctx.moveTo(px, ySan - u * 1.6);
      ctx.quadraticCurveTo(px - b * u * 0.6, ySan - u * 0.3, px - b * u * 2, ySan);
      ctx.stroke();
      ctx.fillStyle = '#f8d6c4';
      ctx.beginPath();
      ctx.arc(px, yNum - u * 2.6, u * 0.65, 0, TAU);
      ctx.fill();
    });
    // thanh giằng dưới
    ctx.strokeStyle = 'rgba(214, 150, 130, .9)';
    ctx.lineWidth = Math.max(1.5, u * 0.4);
    ctx.beginPath();
    ctx.moveTo(xa, ySan - u * 3);
    ctx.lineTo(xb, ySan - u * 3);
    ctx.stroke();
    ctx.restore();
    bong(ctx, R, ngoai, a);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ngoai(ctx);
    ve(ctx);
    ctx.fillStyle = kimHong(ctx, x - t, y - t, x + w + t, y + h + t);
    ctx.fill('evenodd');
    ctx.restore();
    chamNoi(ctx, R, function (g) { vomThap(g, x - t * 0.5, y - t * 0.5, w + t, h + t, v + t * 0.5); }, Math.max(1, u * 0.14), a);
    veAnh(ctx, R, slot, ve, x, y, w, h + 1, lt, dur, a);
    vetGuong(ctx, ve, x, y, w, h, lt, a, 2);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ve(ctx);
    ctx.lineWidth = Math.max(1.2, u * 0.22);
    ctx.strokeStyle = 'rgba(255, 238, 226, .85)';
    ctx.stroke();
    ctx.restore();
    // núm xoay hai bên (ngoài mép khung) + hoa xoắn + đá hồng trên đỉnh vòm
    [xa, xb].forEach(function (px, i) {
      daHong(ctx, R, px, yNum, u * 0.6, a, lt, 11 + i);
    });
    hoaXoan(ctx, x + w / 2 - u * 2.2, y - t * 0.5, u * 0.9, a);
    hoaXoan(ctx, x + w / 2 + u * 2.2, y - t * 0.5, u * 0.9, a);
    daHong(ctx, R, x + w / 2, y - t * 0.55, u * 0.7, a, lt, 13);
    return [Math.min(xa, x - t) - u * 3, y - t * 2, xb - xa + u * 6, ySan - y + t * 2];
  }

  /** Cánh tủ trang sức: khung vàng hồng + dải lót nhung + ảnh vòm thấp; bản lề mép ngoài, ổ khoá mép trong. */
  function canhTu(ctx, R, slot, x, y, w, h, b, lt, dur, a, seed) {
    var u = R.u;
    var t = u * 1.35;
    var nh = u * 0.9;
    var v = w * 0.16;
    var ve = function (g) { vomThap(g, x, y, w, h, v); };
    var ngoai = function (g) { vomThap(g, x - t - nh, y - t - nh, w + (t + nh) * 2, h + (t + nh) * 2, v + t + nh); };
    var giua = function (g) { vomThap(g, x - nh, y - nh, w + nh * 2, h + nh * 2, v + nh); };
    bong(ctx, R, ngoai, a);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ngoai(ctx);
    giua(ctx);
    ctx.fillStyle = kimHong(ctx, x - t, y - t, x + w + t, y + h + t);
    ctx.fill('evenodd');
    ctx.beginPath();
    giua(ctx);
    ve(ctx);
    ctx.fillStyle = nhung(ctx, x - nh, 0, x + w + nh, 0);
    ctx.fill('evenodd');
    ctx.restore();
    chamNoi(ctx, R, function (g) { vomThap(g, x - nh - t * 0.5, y - nh - t * 0.5, w + nh * 2 + t, h + nh * 2 + t, v + nh + t * 0.5); }, Math.max(1, u * 0.13), a);
    veAnh(ctx, R, slot, ve, x, y, w, h + 1, lt, dur, a);
    vetGuong(ctx, ve, x, y, w, h, lt, a, seed);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ve(ctx);
    ctx.lineWidth = Math.max(1, u * 0.18);
    ctx.strokeStyle = 'rgba(255, 228, 214, .8)';
    ctx.stroke();
    // ngọc trai dọc vòm trên khung
    var pv = [];
    for (var k = 0; k <= 24; k++) {
      var g = Math.PI + k / 24 * Math.PI;
      pv.push(x + w / 2 + Math.cos(g) * (w / 2 + nh + t * 0.5), y + v + Math.sin(g) * (v + nh + t * 0.5));
    }
    ctx.fillStyle = 'rgba(255, 242, 236, .95)';
    ctx.beginPath();
    for (k = 0; k < pv.length; k += 2) {
      ctx.moveTo(pv[k] + u * 0.3, pv[k + 1]);
      ctx.arc(pv[k], pv[k + 1], u * 0.3, 0, TAU);
    }
    ctx.fill();
    // bản lề mép ngoài (hai tấm)
    var xh = b < 0 ? x - nh - t * 0.5 : x + w + nh + t * 0.5;
    [0.2, 0.8].forEach(function (q) {
      var yh = y + v + (h - v) * q;
      ctx.fillStyle = kimHong(ctx, xh - u, yh - u * 2, xh + u, yh + u * 2);
      ctx.beginPath();
      rr(ctx, xh - u * 0.7, yh - u * 1.6, u * 1.4, u * 3.2, u * 0.5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(96, 36, 34, .6)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    ctx.restore();
    // ổ khoá mép trong giữa thân
    var xk = b < 0 ? x + w + nh + t * 0.5 : x - nh - t * 0.5;
    var yk = y + h * 0.52;
    daHong(ctx, R, xk, yk - u * 1.4, u * 0.45, a, lt, seed + 5);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(70, 20, 26, .85)';
    ctx.beginPath();
    ctx.arc(xk, yk, u * 0.32, 0, TAU);
    ctx.moveTo(xk - u * 0.16, yk);
    ctx.lineTo(xk + u * 0.16, yk);
    ctx.lineTo(xk + u * 0.26, yk + u * 0.9);
    ctx.lineTo(xk - u * 0.26, yk + u * 0.9);
    ctx.fill();
    ctx.restore();
    var e = t + nh;
    return [x - e - u, y - e, w + e * 2 + u * 2, h + e * 2];
  }

  /** Một trang bản nhạc: giấy ngà, ảnh ở giữa, khuông nhạc trên + dưới, nốt sáng theo đầu đọc `pha` (0..1). */
  function trangNhac(ctx, R, slot, px, py, pw, ph, mx, my, gay, lt, dur, a, pha, doc) {
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = a;
    // giấy: tối dần về gáy
    var g = doc
      ? ctx.createLinearGradient(0, py, 0, py + ph)
      : ctx.createLinearGradient(px, 0, px + pw, 0);
    var s0 = gay < 0 ? 0 : 1;
    g.addColorStop(s0, '#c9a898');
    g.addColorStop(gay < 0 ? 0.08 : 0.92, '#f2e2d6');
    g.addColorStop(gay < 0 ? 1 : 0, '#fbf1e8');
    ctx.fillStyle = g;
    ctx.fillRect(px, py, pw, ph);
    ctx.restore();
    var x = px + mx;
    var y = py + my;
    var w = pw - mx * 2;
    var h = ph - my * 2;
    var ve = function (gg) { gg.rect(x, y, w, h); };
    veAnh(ctx, R, slot, ve, x, y, w, h, lt, dur, a);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(120, 60, 56, .85)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.strokeRect(x - u * 0.35, y - u * 0.35, w + u * 0.7, h + u * 0.7);
    // khuông nhạc
    var buoc = u * 0.4;
    [py + my / 2, py + ph - my / 2].forEach(function (yc, hang) {
      ctx.strokeStyle = 'rgba(120, 66, 60, .55)';
      ctx.lineWidth = Math.max(0.8, u * 0.06);
      ctx.beginPath();
      for (var l = -2; l <= 2; l++) {
        ctx.moveTo(x, yc + l * buoc);
        ctx.lineTo(x + w, yc + l * buoc);
      }
      // vạch nhịp
      for (var v = 0; v <= 4; v++) {
        var xv = x + w * v / 4;
        ctx.moveTo(xv, yc - buoc * 2);
        ctx.lineTo(xv, yc + buoc * 2);
      }
      ctx.stroke();
      // nốt: đầu nốt elip nghiêng + đuôi; sáng lên khi đầu đọc đi qua
      var so = 14;
      for (var n = 0; n < so; n++) {
        var q = (n + 0.5) / so;
        var nx = x + w * q;
        var ny = yc + (Math.round(K.hash(slot.index * 7 + hang * 31 + n) * 8) - 4) * buoc * 0.5;
        var dq = (hang + q) / 2;
        var sang = Math.max(0, 1 - Math.abs(pha - dq) * 14);
        ctx.fillStyle = sang > 0.02 ? 'rgba(' + Math.round(110 + 140 * sang) + ', ' + Math.round(50 + 120 * sang) + ', ' + Math.round(56 + 90 * sang) + ', .95)' : 'rgba(96, 44, 48, .9)';
        ctx.save();
        ctx.translate(nx, ny);
        ctx.rotate(-0.35);
        ctx.beginPath();
        ctx.ellipse(0, 0, buoc * 0.62, buoc * 0.44, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = Math.max(0.8, u * 0.07);
        ctx.beginPath();
        ctx.moveTo(nx + buoc * 0.55, ny - buoc * 0.1);
        ctx.lineTo(nx + buoc * 0.55, ny - buoc * 2.6);
        ctx.stroke();
        if (sang > 0.3) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          S.hat(ctx, R, nx, ny, u * (0.5 + sang * 0.8), a * sang * 0.8, n % 3 === 0);
          ctx.restore();
          ctx.globalAlpha = a;
        }
      }
    });
    ctx.restore();
  }

  /** Ngăn khay trang sức góc lõm: vành vàng hồng + đệm nhung phồng + ảnh; đá hồng ở bốn góc lõm. */
  function nganKhay(ctx, R, slot, x, y, w, h, lt, dur, a, seed) {
    var u = R.u;
    var vr = u * 1.1;
    var dm = u * 1.5;
    var rl = u * 2.4;
    var e = vr + dm;
    var ve = function (g) { gocLom(g, x, y, w, h, rl * 0.55); };
    var ngoai = function (g) { gocLom(g, x - e, y - e, w + e * 2, h + e * 2, rl); };
    var giua = function (g) { gocLom(g, x - dm, y - dm, w + dm * 2, h + dm * 2, rl * 0.8); };
    bong(ctx, R, ngoai, a);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ngoai(ctx);
    giua(ctx);
    ctx.fillStyle = kimHong(ctx, x - e, y - e, x + w + e, y + h + e);
    ctx.fill('evenodd');
    // đệm nhung: sáng ở giữa dải, tối sát ảnh và sát vành
    ctx.beginPath();
    giua(ctx);
    ve(ctx);
    ctx.fillStyle = '#4a1230';
    ctx.fill('evenodd');
    ctx.lineJoin = 'round';
    ctx.beginPath();
    gocLom(ctx, x - dm * 0.5, y - dm * 0.5, w + dm, h + dm, rl * 0.68);
    ctx.lineWidth = dm * 0.55;
    ctx.strokeStyle = 'rgba(160, 62, 110, .45)';
    ctx.stroke();
    ctx.lineWidth = dm * 0.2;
    ctx.strokeStyle = 'rgba(220, 120, 160, .3)';
    ctx.stroke();
    ctx.restore();
    chamNoi(ctx, R, function (g) { gocLom(g, x - e + vr * 0.5, y - e + vr * 0.5, w + (e - vr * 0.5) * 2, h + (e - vr * 0.5) * 2, rl * 0.9); }, Math.max(1, u * 0.12), a);
    veAnh(ctx, R, slot, ve, x, y, w, h, lt, dur, a);
    vetGuong(ctx, ve, x, y, w, h, lt, a, seed);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ve(ctx);
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.strokeStyle = 'rgba(255, 228, 214, .8)';
    ctx.stroke();
    ctx.restore();
    [[x - e, y - e], [x + w + e, y - e], [x + w + e, y + h + e], [x - e, y + h + e]].forEach(function (c, i) {
      var sx = i === 1 || i === 2 ? -1 : 1;
      var sy = i >= 2 ? -1 : 1;
      daHong(ctx, R, c[0] + sx * rl * 0.62, c[1] + sy * rl * 0.62, u * 0.42, a, lt, seed + i);
    });
    return [x - e, y - e, w + e * 2, h + e * 2];
  }

  /** Chuỗi ngọc trai võng giữa hai điểm (dây xích catenary gần đúng bằng parabol). */
  function chuoiNgoc(ctx, R, x0, y0, x1, y1, vong, lt, a, seed) {
    var u = R.u;
    var d = Math.hypot(x1 - x0, y1 - y0);
    var n = Math.max(6, Math.round(d / (u * 0.78)));
    var lac = Math.sin(lt * 1.1 + seed) * u * 0.3;
    ctx.save();
    ctx.globalAlpha = a;
    for (var i = 0; i <= n; i++) {
      var q = i / n;
      var x = x0 + (x1 - x0) * q;
      var y = y0 + (y1 - y0) * q + (vong + lac) * 4 * q * (1 - q);
      var g = ctx.createRadialGradient(x - u * 0.12, y - u * 0.14, 0, x, y, u * 0.36);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, '#f6e6e2');
      g.addColorStop(1, '#b8948e');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, u * 0.34, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Khung treo: viền vàng hồng mảnh + hạt, nơ ruy băng trên đỉnh (dây vẽ riêng). */
  function khungTreo(ctx, R, slot, x, y, w, h, lt, dur, a, seed) {
    var u = R.u;
    var t = u * 0.95;
    var ve = function (g) { g.rect(x, y, w, h); };
    var ngoai = function (g) { rr(g, x - t, y - t, w + t * 2, h + t * 2, u * 0.35); };
    bong(ctx, R, ngoai, a);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ngoai(ctx);
    ve(ctx);
    ctx.fillStyle = kimHong(ctx, x - t, y - t, x + w + t, y + h + t);
    ctx.fill('evenodd');
    ctx.restore();
    veAnh(ctx, R, slot, ve, x, y, w, h, lt, dur, a);
    vetGuong(ctx, ve, x, y, w, h, lt, a, seed);
    ctx.save();
    ctx.globalAlpha = a;
    hatChuoi(ctx, hcnDiem(x - t * 0.5, y - t * 0.5, w + t, h + t), u * 0.8, u * 0.17, 'rgba(255, 238, 228, .85)');
    ctx.strokeStyle = 'rgba(96, 36, 34, .55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
    ctx.restore();
    no(ctx, R, x + w / 2, y - t * 0.6, lt, a, seed);
    return [x - t, y - t - u * 1.6, w + t * 2, h + t * 2 + u * 1.6];
  }

  /** Nơ ruy băng lụa hồng: hai quai + hai đuôi + nút. */
  function no(ctx, R, x, y, lt, a, seed) {
    var u = R.u;
    var lac = Math.sin(lt * 1.6 + seed) * 0.06;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    var g = ctx.createLinearGradient(-u * 2.4, -u, u * 2.4, u);
    g.addColorStop(0, '#c86a88');
    g.addColorStop(0.3, '#f8c4d2');
    g.addColorStop(0.5, '#e690aa');
    g.addColorStop(0.75, '#fad0dc');
    g.addColorStop(1, '#b45a78');
    ctx.fillStyle = g;
    [-1, 1].forEach(function (b) {
      ctx.save();
      ctx.rotate(b * lac);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(b * u * 1.2, -u * 1.5, b * u * 2.6, -u * 1.1, b * u * 2.3, 0);
      ctx.bezierCurveTo(b * u * 2.6, u * 0.9, b * u * 1.2, u * 1.0, 0, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-b * u * 0.1, u * 0.2);
      ctx.lineTo(b * u * 1.1, u * 2.4);
      ctx.lineTo(b * u * 0.75, u * 2.2);
      ctx.lineTo(b * u * 0.55, u * 2.55);
      ctx.lineTo(b * u * 0.3, u * 0.3);
      ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = '#f6b8ca';
    ctx.beginPath();
    ctx.ellipse(0, 0, u * 0.45, u * 0.55, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Dây ruy băng lụa thẳng đứng (hai mép sáng tối xen kẽ cho mặt lụa). */
  function dayLua(ctx, R, x, y0, y1, a) {
    if (y1 <= y0) return;
    var u = R.u;
    var w = u * 0.7;
    ctx.save();
    ctx.globalAlpha = a;
    var g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, '#a84e6c');
    g.addColorStop(0.35, '#f6c0d0');
    g.addColorStop(0.7, '#dc86a2');
    g.addColorStop(1, '#8e3c5a');
    ctx.fillStyle = g;
    ctx.fillRect(x - w / 2, y0, w, y1 - y0);
    ctx.restore();
  }

  /* ── BỐ CỤC ─────────────────────────────────────────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* GƯƠNG NẮP: tấm nắp hộp nhạc phóng lớn treo trên phông, lòng gương siêu elip chứa ảnh; hộp nhạc thật đứng trước
       mép dưới tấm nắp (ngang) / ngay dưới chân tấm nắp (dọc). */
    'guong-nap': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var cx = W / 2;
      var cy = P ? H * 0.44 : H * 0.5;
      var rx = P ? W * 0.4 : W * 0.277;
      var ry = P ? H * 0.285 : H * 0.335;
      var slot = s.slots[0];
      var hop = tam(ctx, R, slot, cx - rx, cy - ry, rx * 2, ry * 2, a, function () {
        napGuong(ctx, R, slot, cx, cy, rx, ry, lt, dur, a);
      });
      var e = R.u * 2.6;
      truoc(ctx, R, [[hop[0] - e, hop[1] - e, hop[2] + e * 2, hop[3] + e * 2]], a);
    },

    /* SÂN KHẤU: ảnh gần tràn màn là chính sân khấu — viền vàng hồng mảnh, riềm rèm của nền rủ phía trước mép trên,
       hai cánh rèm nhung vén buộc dây tua hai bên, đèn rọi ấm từ trên; hộp nhạc đứng trước mép dưới. */
    'san-khau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var x0 = P ? W * 0.045 : W * 0.035;
      var x1 = W - x0;
      var y0 = P ? H * 0.035 : H * 0.055;
      var y1 = P ? H * 0.905 : H * 0.925;
      var slot = s.slots[0];
      var ve = function (g) { g.rect(x0, y0, x1 - x0, y1 - y0); };
      var hop = tam(ctx, R, slot, x0, y0, x1 - x0, y1 - y0, a, function () {
        bong(ctx, R, ve, a);
        veAnh(ctx, R, slot, ve, x0, y0, x1 - x0, y1 - y0, lt, dur, a);
        // đèn rọi sân khấu: vệt ấm từ trên giữa toả xuống
        ctx.save();
        ctx.beginPath();
        ve(ctx);
        ctx.clip();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * (0.16 + 0.04 * Math.sin(lt * 0.7));
        var g = ctx.createRadialGradient(W / 2, y0, 0, W / 2, y0, (y1 - y0) * 0.95);
        g.addColorStop(0, 'rgba(255, 210, 190, .9)');
        g.addColorStop(0.5, 'rgba(255, 170, 170, .25)');
        g.addColorStop(1, 'rgba(255, 160, 170, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        ctx.restore();
        // hai cánh rèm vén
        var wT = (x1 - x0) * (P ? 0.2 : 0.13);
        var wB = (x1 - x0) * (P ? 0.055 : 0.035);
        var wC = (x1 - x0) * (P ? 0.1 : 0.07);
        var yb = y0 + (y1 - y0) * (P ? 0.6 : 0.64);
        ctx.save();
        ctx.beginPath();
        ve(ctx);
        ctx.clip();
        canhRem(ctx, R, x0, y0, y1, wT, wB, wC, yb, -1, lt, a);
        canhRem(ctx, R, x1, y0, y1, wT, wB, wC, yb, 1, lt, a);
        ctx.restore();
        // viền vàng hồng mảnh: nét đặc + chỉ sáng trong
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = kimHong(ctx, x0, y0, x1, y1);
        ctx.lineWidth = Math.max(2, u * 0.6);
        ctx.strokeRect(x0 - u * 0.3, y0 - u * 0.3, x1 - x0 + u * 0.6, y1 - y0 + u * 0.6);
        ctx.strokeStyle = 'rgba(255, 238, 226, .7)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.strokeRect(x0 + u * 0.35, y0 + u * 0.35, x1 - x0 - u * 0.7, y1 - y0 - u * 0.7);
        ctx.restore();
      });
      truoc(ctx, R, [hop], a);
    },

    /* GƯƠNG ĐỨNG: gương soi đứng vòm cung trên hai trụ có chân choãi. Ngang: đứng bên PHẢI hộp nhạc, tên đôi trên nệm
       nhung bên trái. Dọc: gương trên cao, tên đôi giữa gương và hộp. */
    'guong-dung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var x = P ? W * 0.1 : W * 0.65;
      var w = P ? W * 0.8 : W * 0.285;
      var y = P ? H * 0.125 : H * 0.15;
      var h = P ? H * 0.47 : H * 0.67;
      var ySan = P ? H * 0.94 : H * 0.94;
      var slot = s.slots[0];
      var hop = tam(ctx, R, slot, x, y, w, h, a, function () {
        guongDung(ctx, R, slot, x, y, w, h, ySan, lt, dur, a);
      });
      truoc(ctx, R, [hop], a);
      // hai chùm nốt nhạc nhỏ lấp lánh bên tên (ngang)
      if (P) tenNem(ctx, R, W / 2, H * 0.67, W * 0.78, lt, dur, 4.6);
      else {
        tenNem(ctx, R, W * 0.2, H * 0.52, W * 0.32, lt, dur, 4.4);
        S.saoVien(ctx, R, W * 0.2, H * 0.52, W * 0.18, H * 0.12, lt, 5, K.enter(lt, 1.3, 1.1) * K.leave(lt, dur, 0.8), 9);
      }
    },

    /* CỬA TỦ: hai cánh cửa tủ trang sức mở, mỗi cánh một ảnh (ngang: hai bên hộp nhạc; dọc: trên dưới). */
    'cua-tu': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var T = P
        ? [[0.12, 0.14, 0.76, 0.27], [0.12, 0.45, 0.76, 0.27]]
        : [[0.06, 0.2, 0.295, 0.7], [0.645, 0.2, 0.295, 0.7]];
      var hops = [];
      var a0 = S.hien(lt, dur);
      s.slots.forEach(function (slot, i) {
        var c = T[i];
        if (!c) return;
        var a = S.hien(lt, dur, i * 0.18);
        var x = c[0] * W;
        var y = c[1] * H;
        var w = c[2] * W;
        var h = c[3] * H;
        hops.push(tam(ctx, R, slot, x, y, w, h, a, function () {
          canhTu(ctx, R, slot, x, y, w, h, P ? -1 : (i ? 1 : -1), lt, dur, a, i * 3);
        }));
      });
      truoc(ctx, R, hops, a0);
    },

    /* BẢN NHẠC: cuốn bản nhạc bìa nhung mở hai trang, mỗi trang một ảnh lớn kẹp giữa hai khuông nhạc; nốt nhạc sáng lần
       lượt theo đầu đọc chạy qua hai trang. Ngang: hai trang trái phải, hộp nhạc đứng trước gáy sách; dọc: trên dưới. */
    'ban-nhac': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      var bx = P ? W * 0.06 : W * 0.05;
      var bw = W - bx * 2;
      var by = P ? H * 0.135 : H * 0.2;
      var bh = P ? H * 0.6 : H * 0.72;
      var pha = ((lt - 0.8) / 6) % 1;
      if (pha < 0) pha += 1;
      var hops = [];
      // bìa nhung + mép giấy xếp lớp (chung hai trang, không theo cỡ từng tấm)
      var bia = function (g) { rr(g, bx - u * 1.1, by - u * 1.1, bw + u * 2.2, bh + u * 2.2, u * 0.8); };
      bong(ctx, R, bia, a0);
      ctx.save();
      ctx.globalAlpha = a0;
      ctx.beginPath();
      bia(ctx);
      ctx.fillStyle = '#3a0c26';
      ctx.fill();
      ctx.strokeStyle = kimHong(ctx, bx, by, bx + bw, by + bh);
      ctx.lineWidth = Math.max(1.5, u * 0.3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(236, 214, 200, .9)';
      if (P) {
        ctx.fillRect(bx - u * 0.5, by + u * 0.4, u * 0.5, bh - u * 0.8);
        ctx.fillRect(bx + bw, by + u * 0.4, u * 0.5, bh - u * 0.8);
      } else {
        ctx.fillRect(bx + u * 0.4, by + bh, bw - u * 0.8, u * 0.5);
      }
      ctx.restore();
      var my = u * 3.4;
      var mx = u * 1.4;
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.18);
        var px = P ? bx : bx + i * bw / 2;
        var py = P ? by + i * bh / 2 : by;
        var pw = P ? bw : bw / 2;
        var ph = P ? bh / 2 : bh;
        var gay = i ? -1 : 1;
        hops.push(tam(ctx, R, slot, px, py, pw, ph, a, function () {
          if (P) trangNhac(ctx, R, slot, px, py, pw, ph, mx, my, gay, lt, dur, a, pha, true);
          else trangNhac(ctx, R, slot, px, py, pw, ph, mx, my, gay, lt, dur, a, pha, false);
        }));
      });
      // dải đánh dấu trang lụa hồng thò ra ở gáy
      ctx.save();
      ctx.globalAlpha = a0;
      ctx.fillStyle = '#d86a8e';
      if (P) ctx.fillRect(bx + bw * 0.86, by + bh / 2 - u * 0.4, u * 1.1, u * 4.2 + Math.sin(lt * 1.2) * u * 0.25);
      else ctx.fillRect(W / 2 - u * 0.55, by - u * 2.2, u * 1.1, u * 3.4);
      ctx.restore();
      truoc(ctx, R, hops, a0);
    },

    /* NGĂN TRANG SỨC: ba ngăn khay góc lõm của hộp trang sức, đệm nhung phồng, đá hồng ở góc; chuỗi ngọc trai võng
       giữa các ngăn. Ngang: ngăn lớn giữa trên hộp nhạc, hai ngăn đứng hai bên; dọc: ngăn lớn trên, hai ngăn dưới. */
    'ngan-trang-suc': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      var T = P
        ? [[0.095, 0.145, 0.81, 0.27], [0.095, 0.455, 0.355, 0.26], [0.55, 0.455, 0.355, 0.26]]
        : [[0.3, 0.25, 0.4, 0.42], [0.055, 0.24, 0.18, 0.64], [0.765, 0.24, 0.18, 0.64]];
      var hops = [];
      s.slots.forEach(function (slot, i) {
        var c = T[i];
        if (!c) return;
        var a = S.hien(lt, dur, i * 0.15);
        var x = c[0] * W;
        var y = c[1] * H;
        var w = c[2] * W;
        var h = c[3] * H;
        hops.push(tam(ctx, R, slot, x, y, w, h, a, function () {
          nganKhay(ctx, R, slot, x, y, w, h, lt, dur, a, i * 4);
        }));
      });
      // chuỗi ngọc trai võng qua góc trên giữa các ngăn (vẽ đè lên vành)
      if (P) {
        chuoiNgoc(ctx, R, W * 0.43, H * 0.47, W * 0.57, H * 0.47, u * 1.6, lt, a0, 1);
      } else {
        chuoiNgoc(ctx, R, W * 0.225, H * 0.255, W * 0.315, H * 0.265, u * 2.2, lt, a0, 1);
        chuoiNgoc(ctx, R, W * 0.685, H * 0.265, W * 0.775, H * 0.255, u * 2.2, lt, a0, 2);
      }
      truoc(ctx, R, hops, a0);
    },

    /* DÂY LỤA: bốn khung vàng hồng mảnh treo dây ruy băng lụa từ thanh rèm (dây chui ra từ sau riềm), nơ trên đỉnh,
       đung đưa rất nhẹ. Ngang: hai khung giữa cao (trên hộp nhạc), hai khung ngoài thấp; dọc: lưới 2×2. */
    'day-lua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      // [x, y, rộng, cao, y móc treo] theo W/H
      var T = P
        ? [[0.055, 0.15, 0.42, 0.27, 0.012], [0.525, 0.15, 0.42, 0.27, 0.012], [0.055, 0.465, 0.42, 0.255, 0.42], [0.525, 0.465, 0.42, 0.255, 0.42]]
        : [[0.045, 0.3, 0.19, 0.58, 0.012], [0.265, 0.2, 0.22, 0.47, 0.012], [0.515, 0.2, 0.22, 0.47, 0.012], [0.765, 0.3, 0.19, 0.58, 0.012]];
      var hops = [];
      s.slots.forEach(function (slot, i) {
        var c = T[i];
        if (!c) return;
        var a = S.hien(lt, dur, i * 0.14);
        var x = c[0] * W;
        var y = c[1] * H;
        var w = c[2] * W;
        var h = c[3] * H;
        var ym = c[4] * H;
        var xm = x + w / 2;
        var k = K.slotScale ? K.slotScale(R, slot) : 1;
        var cy = y + h / 2;
        var yTren = cy - (cy - y) * k - u * 1.2;
        var goc = Math.sin(lt * 0.9 + i * 1.9) * 0.008 + (1 - K.easeOut((lt - 0.2 - i * 0.14) / 1.6)) * 0.03 * (i % 2 ? 1 : -1);
        ctx.save();
        ctx.translate(xm, ym);
        ctx.rotate(goc);
        ctx.translate(-xm, -ym);
        dayLua(ctx, R, xm, ym, yTren, a);
        hops.push(tam(ctx, R, slot, x, y, w, h, a, function () {
          khungTreo(ctx, R, slot, x, y, w, h, lt, dur, a, i * 2);
        }));
        ctx.restore();
      });
      truoc(ctx, R, hops, a0);
    }
  };

  S.dinh('hop-nhac', {
    effect: 'hop-nhac',
    mau: [VH, HONG, KEM],
    nen: ['#1a0614', '#3e1030', '#5a1e40'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fff1f4',
      inkSoft: '#f0d0da',
      accent: '#f4bfae',
      accentDeep: '#ffd9cc',
      line: '240, 170, 190',
      metal: [[0, '#fff0e6'], [0.32, '#f4c2ae'], [0.62, '#e892aa'], [1, '#ffe8dc']],
      shine: '255, 236, 228',
      textGlow: 'rgba(250, 160, 190, .4)',
      textHalo: 'rgba(16, 6, 14, .92)',
      paper: '#3a0c26',
      paperStroke: 'rgba(244, 191, 174, .5)',
      printRadius: 0.7,
      blank: '#3a1430',
      blankLine: '244, 191, 174',
      blankText: '255, 238, 228',
      blankLabel: '240, 208, 218',
      shadow: 'rgba(10, 2, 8, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'arch',
      vignette: '12, 2, 10',
      wash: '30, 8, 22'
    }
  });
})(window);
