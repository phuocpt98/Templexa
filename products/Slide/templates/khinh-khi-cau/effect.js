/*
 * Mẫu cưới "Khinh Khí Cầu" (khinh-khi-cau) — đợt 4 (20 mẫu) 2026-10-28.
 *
 * Tông: trời RẠNG ĐÔNG — tím than trên cao → hồng đào → vàng nhạt sát chân trời — trên một thung lũng đá kiểu
 * Cappadocia (đồi lượn + cột đá hình nấm) xếp lớp mờ dần trong sương. Khinh khí cầu màu tươi (đỏ, vàng, xanh ngọc,
 * sọc cầu vồng). Chữ trắng kem, tên Oooh Baby (template.css), nệm CSS tối 28,18,40.
 *
 * Nền:
 *   - Trời (vẽ sẵn mỗi sắc một tấm): dải màu dọc, vài sao sớm sắp tắt ở trên, mây mảnh ánh hồng, MẶT TRỜI vừa nhô ở
 *     chân trời bên PHẢI (ngoài vùng chữ) kèm quầng rộng.
 *   - Thung lũng: 3 lớp xa (đồi + cột đá, mỗi lớp nhạt dần về màu chân trời, chân lớp có dải sương) — vẽ theo sắc;
 *     1 lớp gần nhất (đá sẫm ở hai mép dưới) dùng chung. Sương mỏng trôi ngang (ảnh lặp liền mép).
 *   - Hàng chục khinh khí cầu (sprite dựng từng điểm ảnh ở layout: múi dọc sọc màu, đường may, sáng tối hình cầu theo
 *     nắng từ bên phải, giỏ mây, dây treo). Ba tầng xa — giữa — gần: xa nhỏ mờ, khuất sau đồi; gần to rõ, đi ở hai
 *     mép (khổ ngang). Bay lên chậm + trôi ngang nhẹ + lắc lư, lặp vòng NGOÀI màn nên không bật/tắt. Thỉnh thoảng
 *     đốt lửa (vàng cam, có bao mềm ≥ 0,18 s). Đi qua vùng chữ thì mờ bớt.
 *
 * CHUYỂN CẢNH = KHINH KHÍ CẦU KHỔNG LỒ (nhịp gốc 1,4 s; hiển thị chậm CHAM = 1,5 lần):
 *   0      quả khổng lồ (rộng ~gần cả khung) đang ở ngay dưới mép dưới, bay VÚT lên, nghiêng nhẹ, hơi phình to (đi sát
 *          ống kính). Cảnh tối đi một chút (bóng che).
 *   0,3–0,75  vỏ cầu phủ gần hết màn; 0,3 → 1,0 lửa đốt bùng sáng dưới miệng cầu, chiếu ấm cả cảnh + rơi tàn lửa.
 *   ~0,95  giỏ mây đã lên quá vùng chữ; 1,05 khỏi mép trên. Giữa màn sạch trước khi chữ mới hiện (~1,0).
 *   Sau lưng nó TRỜI ĐỔI SẮC: sắc mới quét từ dưới lên, mép chuyển nằm KHUẤT sau thân cầu (hồng đào / vàng cam /
 *   tím lavender xoay vòng); màu quả khổng lồ đổi theo cảnh. Luồng gió nó kéo theo làm các quả cầu khác dạt ra và
 *   lắc lư rồi lặng dần (hết ở 2,2).
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu. Không Math.random trong draw.
 * ⚠️ Hai mốc sát nhau: trời/thung lũng vẽ CHỒNG theo thứ tự (nền của mốc đã xong → mặt nạ của từng mốc còn chạy),
 *    như hoang-hon-sao. Sắc của mốc i = (dropsGone + i + 1) % 3.
 * ⚠️ Lớp CSS .stage::before (ellipse tối) đè giữa màn: vỏ cầu rực màu qua giữa là ổn; KHÔNG phủ mảng sáng nhạt qua
 *    giữa (ánh lửa là màu cam ấm, cộng sáng, tắt trước 1,0).
 * ⚠️ Quả cầu lặp vòng ở NGOÀI khung (dưới mép dưới / sau đồi) — đổi kích thước khung phải giữ biên lặp đủ rộng.
 * ⚠️ Gió đẩy dạt theo hướng mềm (clamp tuyến tính), KHÔNG dùng dấu ± (quả nằm ngay đường bay sẽ nhảy phía).
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;      // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc) — hằng số giờ dưới đây theo nhịp gốc
  var QBAY = 1.05;     // quả khổng lồ ra khỏi mép trên
  var QHET = 1.25;     // hết tàn lửa / ánh sáng của mốc
  var TRANS = 2.2;     // gió lặng hẳn
  var NGV = 8;         // số múi thấy được trên nửa mặt cầu

  /* Ba sắc rạng đông: dải trời (đỉnh → chân trời), màu chân trời, sương, đá, mặt trời */
  var SAC = [
    { ten: 'hồng đào', troi: ['#1d1636', '#3d2456', '#73396a', '#bf6478', '#f0a088', '#ffd2a2'],
      hz: [255, 198, 160], suong: [252, 200, 186], da: [70, 40, 66], mat: [255, 228, 176] },
    { ten: 'vàng cam', troi: ['#211737', '#4a2a56', '#8c4258', '#d8744e', '#f6ac58', '#ffe2a0'],
      hz: [255, 208, 140], suong: [252, 212, 164], da: [78, 42, 50], mat: [255, 238, 176] },
    { ten: 'tím lavender', troi: ['#17163c', '#33295f', '#634a8c', '#a27ab4', '#dca6c4', '#f8d8d2'],
      hz: [242, 202, 216], suong: [230, 204, 232], da: [56, 40, 78], mat: [255, 236, 216] }
  ];

  /* Bộ màu khinh khí cầu nhỏ. mau = màu các múi (xoay vòng); dai = [tâm y, nửa bề dày, màu] dải ngang răng cưa;
     chop = màu chỏm; vay = màu váy miệng cầu */
  var BO_NHO = [
    { mau: ['#d8283a', '#f8ead0'], chop: '#d8283a', vay: '#7a1a24' },
    { mau: ['#f8c42a', '#f0861c'], vay: '#8a4a14' },
    { mau: ['#14a8a0', '#eef6ee'], dai: [-0.05, 0.16, '#f6c42a'], vay: '#0e5a58' },
    { mau: ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#6a3cc0'], vay: '#3a2a3a' },
    { mau: ['#2456c8'], dai: [0.1, 0.2, '#f6c22a'], chop: '#f6c22a', vay: '#14306a' },
    { mau: ['#e8508a', '#8a3cc8'], vay: '#4a1a50' },
    { mau: ['#c81e3a', '#f6b42a', '#c81e3a', '#16a6a0'], vay: '#5a1420' },
    { mau: ['#2aa04a', '#f2d43a'], dai: [-0.4, 0.12, '#e53935'], vay: '#1a5a2a' }
  ];
  /* Ba bộ màu quả khổng lồ — đổi theo cảnh, cùng chỉ số với sắc trời */
  var BO_LON = [
    { mau: ['#ff4f6e', '#ff9a3c', '#ffd23f', '#2ec4a6', '#3a8dde', '#9b5de5'], dai: [0.32, 0.1, '#fff1d6'], chop: '#fff1d6', vay: '#5a2238' },
    { mau: ['#d81e2c', '#ffb81c', '#d81e2c', '#ffe066'], dai: [0.05, 0.2, '#14a8a0'], chop: '#ffb81c', vay: '#6a1418' },
    { mau: ['#12b5a8', '#ff7a6b', '#ffd25a', '#12b5a8', '#ff7a6b', '#7b5cd6'], dai: [-0.35, 0.1, '#ffffff'], chop: '#7b5cd6', vay: '#2a2a5a' }
  ];

  /* ── Nhiễu ─────────────────────────────────────────────────────────────── */
  function vnoise(x, y, seed, P) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var x0 = P ? ((xi % P) + P) % P : xi;
    var x1 = P ? (((xi + 1) % P) + P) % P : xi + 1;
    var a = E.hash2(x0 + seed * 1013, yi);
    var b = E.hash2(x1 + seed * 1013, yi);
    var c = E.hash2(x0 + seed * 1013, yi + 1);
    var d = E.hash2(x1 + seed * 1013, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbm(x, y, seed, P) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < 4; o++) {
      v += vnoise(x, y, seed + o * 7, P) * amp;
      tong += amp;
      x *= 2;
      y *= 2;
      if (P) P *= 2;
      amp *= 0.5;
    }
    return v / tong;
  }

  function hex(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }

  function tron(a, b, k) {
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }

  function rgb(c, al) {
    return 'rgba(' + Math.round(c[0]) + ', ' + Math.round(c[1]) + ', ' + Math.round(c[2]) + ', ' + (al === undefined ? 1 : al) + ')';
  }

  /* ── Hình khinh khí cầu (đơn vị R = bán kính vòm, gốc = tâm vòm, y hướng xuống) ── */
  function prof(y) {
    if (y < -1) return 0;
    if (y <= 0.25) return Math.sqrt(Math.max(0, 1 - y * y));
    if (y <= 1.2) {
      var s = (y - 0.25) / 0.95;
      var s2 = s * s;
      var s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * 0.9682 + (s3 - 2 * s2 + s) * (-0.2582 * 0.95) +
        (-2 * s3 + 3 * s2) * 0.25 + (s3 - s2) * (-0.3 * 0.95);
    }
    if (y <= 1.33) return 0.25 - (y - 1.2) * 0.3;
    return 0;
  }

  var TOP = 1.04;
  var BOT = 2.0;
  var PADX = 1.06;
  var LX = 0.72, LY = 0.02, LZ = 0.69;   // nắng từ bên phải (mặt trời thấp bên phải)
  (function () {
    var l = Math.sqrt(LX * LX + LY * LY + LZ * LZ);
    LX /= l; LY /= l; LZ /= l;
  })();

  /** Dựng sprite một khinh khí cầu bán kính R (điểm ảnh) với bộ màu bo. */
  function veQuaCau(R, bo) {
    var cw = Math.ceil(2 * PADX * R) + 2;
    var ch = Math.ceil((TOP + BOT) * R) + 2;
    var ox = cw / 2;
    var oy = TOP * R + 1;
    var c = E.makeCanvas(cw, ch);
    var g = c.getContext('2d');
    var img = g.createImageData(cw, ch);
    var d = img.data;
    var mau = bo.mau.map(hex);
    var dai = bo.dai ? hex(bo.dai[2]) : null;
    var chop = bo.chop ? hex(bo.chop) : null;
    var vay = hex(bo.vay);
    var bang = [-0.62, -0.2, 0.25, 0.7, 1.05];
    var seamW = Math.max(0.45, R * 0.006);
    var HX = LX, HY = LY, HZ = LZ + 1;
    var hl = Math.sqrt(HX * HX + HY * HY + HZ * HZ);
    HX /= hl; HY /= hl; HZ /= hl;
    for (var py = 0; py < ch; py++) {
      var y = (py + 0.5 - oy) / R;
      if (y < -1 || y > 1.33) continue;
      var r = prof(y);
      if (r <= 0.002) continue;
      var rp = (prof(y + 0.003) - prof(y - 0.003)) / 0.006;
      // mép trên vòm: làm mềm theo chiều dọc
      var aTop = Math.min(1, (y + 1) * R + 0.5);
      var x0 = Math.max(0, Math.floor(ox - r * R - 1));
      var x1 = Math.min(cw - 1, Math.ceil(ox + r * R + 1));
      for (var px = x0; px <= x1; px++) {
        var x = (px + 0.5 - ox) / R;
        var dmep = (r - Math.abs(x)) * R;
        var a = Math.min(aTop, Math.max(0, Math.min(1, dmep + 0.5)));
        if (a <= 0) continue;
        var sx = Math.max(-1, Math.min(1, x / r));
        var cz = Math.sqrt(1 - sx * sx);
        var nx = sx, ny = -rp, nz = cz;
        var nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx /= nl; ny /= nl; nz /= nl;
        var phi = Math.asin(sx);
        var gv = (phi + Math.PI / 2) / (Math.PI / NGV);
        var idx = Math.floor(gv);
        var fr = gv - idx;
        var col = mau[(idx + 64) % mau.length];
        if (y > 1.2) {
          col = [col[0] * 0.5 + vay[0] * 0.2, col[1] * 0.5 + vay[1] * 0.2, col[2] * 0.5 + vay[2] * 0.2]; // váy: màu múi sẫm lại
        } else {
          if (dai) {
            var tri = Math.abs(fr * 2 - 1);  // răng cưa theo múi
            if (Math.abs(y - bo.dai[0]) < bo.dai[1] * (0.55 + 0.45 * tri)) col = dai;
          }
          if (chop && y < -0.86) col = chop;
        }
        // sáng tối hình cầu
        var diff = Math.max(0, nx * LX + ny * LY + nz * LZ);
        var amb = 0.3 + 0.14 * Math.max(0, -ny);
        var sang = amb + 0.82 * diff;
        sang *= 0.88 + 0.12 * Math.sin(Math.PI * fr);  // múi vải phồng
        var spec = Math.pow(Math.max(0, nx * HX + ny * HY + nz * HZ), 28) * 0.4;
        var vien = Math.pow(1 - cz, 3) * Math.max(0, sx) * 0.55; // ánh nắng viền bên phải
        var R0 = col[0] * sang, G0 = col[1] * sang, B0 = col[2] * sang;
        var bong = (1 - Math.min(1, diff * 1.4)) * 0.28;            // phía khuất ngả tím
        R0 = R0 + (70 - R0) * bong; G0 = G0 + (34 - G0) * bong; B0 = B0 + (96 - B0) * bong;
        // đường may dọc giữa các múi + băng ngang
        var seam = Math.min(fr, 1 - fr) * (Math.PI / NGV) * r * R * cz;
        var k = 1;
        if (seam < seamW) k *= 0.72 + 0.28 * (seam / seamW);
        for (var bi = 0; bi < bang.length; bi++) {
          var db = Math.abs(y - bang[bi]) * R;
          if (db < seamW * 0.9) k *= 0.84 + 0.16 * (db / (seamW * 0.9));
        }
        if (Math.abs(y - 1.2) * R < seamW * 1.2) k *= 0.7;
        R0 = R0 * k + (255 * spec + 255 * vien);
        G0 = G0 * k + (240 * spec + 196 * vien);
        B0 = B0 * k + (220 * spec + 150 * vien);
        var p = (py * cw + px) * 4;
        d[p] = Math.min(255, R0);
        d[p + 1] = Math.min(255, G0);
        d[p + 2] = Math.min(255, B0);
        d[p + 3] = a * 255;
      }
    }
    g.putImageData(img, 0, 0);
    g.save();
    g.translate(ox, oy);
    // miệng cầu nhìn từ dưới lên
    g.fillStyle = 'rgba(46, 18, 22, .9)';
    g.beginPath();
    g.ellipse(0, 1.325 * R, 0.21 * R, 0.035 * R + 0.3, 0, 0, TAU);
    g.fill();
    // dây treo
    g.strokeStyle = 'rgba(52, 32, 30, .85)';
    g.lineWidth = Math.max(0.5, R * 0.011);
    g.beginPath();
    [[-0.21, -0.16], [-0.08, -0.06], [0.08, 0.06], [0.21, 0.16]].forEach(function (dd) {
      g.moveTo(dd[0] * R, 1.33 * R);
      g.lineTo(dd[1] * R, 1.68 * R);
    });
    g.stroke();
    // giá đèn đốt
    g.fillStyle = '#4a4248';
    g.fillRect(-0.075 * R, 1.5 * R, 0.15 * R, Math.max(1, 0.05 * R));
    g.fillStyle = 'rgba(200, 196, 210, .7)';
    g.fillRect(-0.04 * R, 1.5 * R, 0.08 * R, Math.max(0.5, 0.015 * R));
    // giỏ mây: sáng bên phải (phía nắng)
    var gx = -0.17 * R, gy = 1.66 * R, gw = 0.34 * R, gh = 0.3 * R;
    var lg = g.createLinearGradient(gx, 0, gx + gw, 0);
    lg.addColorStop(0, '#4a2a16');
    lg.addColorStop(0.65, '#8e5c2e');
    lg.addColorStop(1, '#c48a4a');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(gx, gy);
    g.lineTo(gx + gw, gy);
    g.lineTo(gx + gw * 0.95, gy + gh);
    g.lineTo(gx + gw * 0.05, gy + gh);
    g.closePath();
    g.fill();
    if (R > 14) {
      g.save();
      g.clip();
      g.strokeStyle = 'rgba(48, 24, 10, .45)';
      g.lineWidth = Math.max(0.5, R * 0.006);
      g.beginPath();
      for (var wy = gy + gh * 0.18; wy < gy + gh; wy += Math.max(1.5, R * 0.03)) {
        g.moveTo(gx, wy);
        g.lineTo(gx + gw, wy);
      }
      for (var wx = gx + gw * 0.12; wx < gx + gw; wx += Math.max(2, R * 0.045)) {
        g.moveTo(wx, gy);
        g.lineTo(wx, gy + gh);
      }
      g.stroke();
      g.restore();
    }
    g.fillStyle = '#3a200e';
    g.fillRect(gx - 0.01 * R, gy - 0.01 * R, gw + 0.02 * R, Math.max(1, 0.035 * R));
    g.restore();
    return { c: c, ox: ox, oy: oy, R: R };
  }

  /** Ngọn lửa đốt: giọt lửa dựng đứng, cộng sáng. */
  function veLua() {
    // ⚠️ giọt phải nằm GỌN trong ô (bán kính dọc 0,35 H quanh tâm 0,62 H), không thì bị cắt thành mép vuông
    var W = 48, H = 128;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.save();
    g.translate(W / 2, H * 0.62);
    g.scale(1, 1.85);
    var q = g.createRadialGradient(0, H * 0.04, 0, 0, 0, W / 2);
    q.addColorStop(0, 'rgba(255, 255, 236, 1)');
    q.addColorStop(0.22, 'rgba(255, 228, 130, .95)');
    q.addColorStop(0.55, 'rgba(255, 140, 40, .6)');
    q.addColorStop(1, 'rgba(220, 60, 20, 0)');
    g.fillStyle = q;
    g.fillRect(-W / 2, -H, W, H * 2);
    g.restore();
    return c;
  }

  /* ── Trời ──────────────────────────────────────────────────────────────── */
  function buildSky(W, H, HZ, sac, sun, rand) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var tr = g.createLinearGradient(0, 0, 0, HZ);
    var vt = [0, 0.24, 0.5, 0.74, 0.91, 1];
    for (var i = 0; i < 6; i++) tr.addColorStop(vt[i], sac.troi[i]);
    g.fillStyle = tr;
    g.fillRect(0, 0, W, H);
    // sao sớm sắp tắt
    for (i = 0; i < 160; i++) {
      var sy = Math.pow(rand(), 1.8) * HZ * 0.4;
      var al = (0.15 + 0.6 * Math.pow(rand(), 3)) * (1 - sy / (HZ * 0.4));
      g.fillStyle = 'rgba(255, 244, 236, ' + al.toFixed(3) + ')';
      g.fillRect(Math.floor(rand() * W), Math.floor(sy), 1, 1);
    }
    // quầng mặt trời
    var m = Math.min(W, H);
    [[1.25, 0.22], [0.6, 0.45], [0.2, 0.65]].forEach(function (q) {
      var rr = m * q[0];
      g.save();
      g.translate(sun.x, sun.y);
      g.scale(1.5, 0.75);
      var gg = g.createRadialGradient(0, 0, 0, 0, 0, rr);
      gg.addColorStop(0, rgb(sac.mat, q[1]));
      gg.addColorStop(0.4, rgb(sac.hz, q[1] * 0.4));
      gg.addColorStop(1, rgb(sac.hz, 0));
      g.fillStyle = gg;
      g.fillRect(-rr, -rr, rr * 2, rr * 2);
      g.restore();
    });
    // mây mảnh ánh hồng (fbm kéo dãn ngang)
    var MW = 240;
    var MH = Math.max(24, Math.round(MW * HZ / W));
    var may = E.makeCanvas(MW, MH);
    var gm = may.getContext('2d');
    var img = gm.createImageData(MW, MH);
    var dd = img.data;
    var giua = hex(sac.troi[3]);
    for (var j = 0; j < MH; j++) {
      var v = j / (MH - 1);
      var vung = Math.exp(-Math.pow((v - 0.8) / 0.08, 2)) + 0.7 * Math.exp(-Math.pow((v - 0.62) / 0.05, 2)) +
        0.5 * Math.exp(-Math.pow((v - 0.18) / 0.06, 2));
      if (vung < 0.03) continue;
      for (var ii = 0; ii < MW; ii++) {
        var u = ii / (MW - 1);
        var n = fbm(u * 3.2, v * 20, 41);
        var dens = Math.max(0, Math.min(1, (n - 0.52) / 0.2)) * vung;
        if (dens <= 0) continue;
        var p = (j * MW + ii) * 4;
        var cm = tron(giua, sac.mat, Math.min(1, v * 1.1));
        dd[p] = cm[0];
        dd[p + 1] = cm[1];
        dd[p + 2] = cm[2];
        dd[p + 3] = Math.min(1, dens * 0.5) * 255;
      }
    }
    gm.putImageData(img, 0, 0);
    g.drawImage(may, 0, 0, W, HZ);
    // đĩa mặt trời
    var R = m * 0.04;
    var dg = g.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, R * 1.6);
    dg.addColorStop(0, 'rgba(255, 252, 236, 1)');
    dg.addColorStop(0.6, rgb(sac.mat, 0.95));
    dg.addColorStop(1, rgb(sac.mat, 0));
    g.fillStyle = dg;
    g.beginPath();
    g.arc(sun.x, sun.y, R * 1.6, 0, TAU);
    g.fill();
    return c;
  }

  /* ── Thung lũng ────────────────────────────────────────────────────────── */
  function duongDa(g, da) {
    var x = da.x, b = da.b, Hh = da.H, y0 = da.base + 4;
    if (da.kieu === 2) {          // đồi tròn
      g.moveTo(x - b, y0);
      g.bezierCurveTo(x - b * 0.6, y0 - Hh * 1.1, x + b * 0.6, y0 - Hh * 1.1, x + b, y0);
      return;
    }
    g.moveTo(x - b, y0);
    g.quadraticCurveTo(x - b * 0.5, da.base - Hh * 0.3, x - b * 0.22, da.base - Hh * 0.9);
    if (da.kieu === 0) {          // chóp nhọn
      g.quadraticCurveTo(x, da.base - Hh * 1.08, x + b * 0.22, da.base - Hh * 0.9);
    } else {
      g.lineTo(x + b * 0.22, da.base - Hh * 0.9);
    }
    g.quadraticCurveTo(x + b * 0.5, da.base - Hh * 0.3, x + b, y0);
  }

  function veLopDa(g, W, H, lop, col, vien, suong) {
    // đồi lượn
    g.fillStyle = rgb(col);
    g.beginPath();
    g.moveTo(0, H);
    for (var i = 0; i < lop.ridge.length; i++) g.lineTo(i / (lop.ridge.length - 1) * W, lop.ridge[i]);
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    // cột đá: tối bên trái, ánh nắng bên phải
    lop.da.forEach(function (da) {
      var lg = g.createLinearGradient(da.x - da.b, 0, da.x + da.b, 0);
      lg.addColorStop(0, rgb(tron(col, [20, 10, 30], 0.12)));
      lg.addColorStop(0.55, rgb(col));
      lg.addColorStop(1, rgb(vien));
      g.fillStyle = lg;
      g.beginPath();
      duongDa(g, da);
      g.closePath();
      g.fill();
      if (da.kieu === 1) {        // mũ nấm
        var cy = da.base - da.H * 0.92;
        var cg = g.createLinearGradient(da.x - da.b * 0.4, 0, da.x + da.b * 0.4, 0);
        cg.addColorStop(0, rgb(tron(col, [18, 8, 26], 0.35)));
        cg.addColorStop(1, rgb(tron(vien, [18, 8, 26], 0.15)));
        g.fillStyle = cg;
        g.beginPath();
        g.ellipse(da.x, cy, da.b * 0.38, da.b * 0.17, 0, Math.PI, TAU);
        g.ellipse(da.x, cy, da.b * 0.38, da.b * 0.06, 0, 0, Math.PI);
        g.fill();
      }
    });
    // dải sương ở chân lớp
    if (suong) {
      var y0 = lop.base - H * 0.05;
      var y1 = lop.base + H * 0.05;
      var sg = g.createLinearGradient(0, y0, 0, y1);
      sg.addColorStop(0, rgb(suong[0], 0));
      sg.addColorStop(0.55, rgb(suong[0], suong[1]));
      sg.addColorStop(1, rgb(suong[0], 0));
      g.fillStyle = sg;
      g.fillRect(0, y0, W, y1 - y0);
    }
  }

  function taoLop(rand, w, h, m, cfg, tranhGiua) {
    var ridge = [];
    var N = 64;
    var seed = Math.floor(rand() * 900);
    for (var i = 0; i < N; i++) {
      var x = i / (N - 1);
      ridge.push(cfg.base - cfg.amp * (0.3 + 1.4 * fbm(x * cfg.tan, 0.5, seed)));
    }
    var da = [];
    for (i = 0; i < cfg.so; i++) {
      var xx = cfg.x0 + rand() * (cfg.x1 - cfg.x0);
      if (cfg.mep && xx > cfg.mep && xx < 1 - cfg.mep) xx = xx < 0.5 ? rand() * cfg.mep : 1 - rand() * cfg.mep;
      var Hh = (cfg.H0 + rand() * (cfg.H1 - cfg.H0)) * m;
      if (tranhGiua && Math.abs(xx - 0.5) < 0.3) Hh = Math.min(Hh, tranhGiua * m);
      var b = Hh * (0.32 + rand() * 0.22);
      var k = rand();
      var kieu = k < 0.45 ? 1 : k < 0.8 ? 0 : 2;
      if (kieu === 2) { b *= 2.2; Hh *= 0.6; }
      var ri = Math.round(xx * (N - 1));
      da.push({ x: xx * w, b: b, H: Hh, kieu: kieu, base: ridge[ri] + Hh * 0.08 });
      // vài cột mọc thành cụm
      if (rand() < 0.4) {
        var H2 = Hh * (0.5 + rand() * 0.3);
        da.push({ x: xx * w + (rand() < 0.5 ? -1 : 1) * b * (0.7 + rand() * 0.4), b: H2 * 0.4, H: H2, kieu: rand() < 0.6 ? 1 : 0, base: ridge[ri] + H2 * 0.1 });
      }
    }
    da.sort(function (a, b2) { return a.H - b2.H; });
    return { ridge: ridge, da: da, base: cfg.base };
  }

  function buildSuong(rand) {
    var FW = 256, FH = 40;
    var c = E.makeCanvas(FW, FH);
    var g = c.getContext('2d');
    var img = g.createImageData(FW, FH);
    var d = img.data;
    for (var j = 0; j < FH; j++) {
      var v = j / (FH - 1);
      var bao = Math.exp(-Math.pow((v - 0.5) / 0.24, 2));
      for (var i = 0; i < FW; i++) {
        var n = fbm(i / FW * 5, v * 2.2, 77, 5);
        var a = Math.max(0, Math.min(1, (n - 0.38) / 0.35)) * bao;
        var p = (j * FW + i) * 4;
        d[p] = 255; d[p + 1] = 222; d[p + 2] = 214;
        d[p + 3] = a * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /* ── Quả khổng lồ ──────────────────────────────────────────────────────── */
  function viTriLon(s, q, gi) {
    var x = E.clamp01(q / QBAY);
    var p = 0.5 * x + 0.5 * x * x;            // tăng tốc dần: "vút" lên
    var R = s.Rg;
    var sc = 0.92 + 0.16 * p;                  // đi sát ống kính: phình nhẹ
    var yS = s.h + R * 0.92 * 1.06;
    var yE = -R * 1.08 * BOT - s.h * 0.04;
    var dir = gi % 2 ? -1 : 1;
    return {
      cx: s.w * 0.5 + dir * s.w * (0.06 - 0.12 * p),
      cy: yS + (yE - yS) * p,
      R: R * sc,
      rot: dir * (0.06 - 0.1 * p),
      dir: dir
    };
  }

  function mieng(G, ly) {
    return { x: G.cx - ly * G.R * Math.sin(G.rot), y: G.cy + ly * G.R * Math.cos(G.rot) };
  }

  E.define('khinh-khi-cau', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var W = Math.round(w);
      var H = Math.round(h);
      var m = Math.min(w, h);
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;
      var HZ = h * (s.portrait ? 0.74 : 0.72);
      s.HZ = HZ;
      var sun = { x: w * (s.portrait ? 0.74 : 0.8), y: HZ - h * 0.005 };

      s.troi = SAC.map(function (sac) { return buildSky(W, H, HZ, sac, sun, E.mulberry32(91)); });

      // thung lũng: cùng hình cho cả ba sắc (seed riêng), khác màu
      var rl = E.mulberry32(517);
      var lops = [
        taoLop(rl, w, h, m, { base: HZ + h * 0.006, amp: h * 0.022, tan: 6, so: 12, x0: 0, x1: 1, H0: 0.018, H1: 0.045 }),
        taoLop(rl, w, h, m, { base: HZ + h * 0.05, amp: h * 0.028, tan: 4, so: 10, x0: 0, x1: 1, H0: 0.04, H1: 0.09 }, 0.06),
        taoLop(rl, w, h, m, { base: HZ + h * 0.12, amp: h * 0.03, tan: 3, so: 9, x0: 0, x1: 1, H0: 0.07, H1: 0.15 }, 0.07)
      ];
      var mo = [0.64, 0.46, 0.28];
      s.thungLung = SAC.map(function (sac) {
        var c = E.makeCanvas(W, H);
        var g = c.getContext('2d');
        lops.forEach(function (lop, k) {
          var col = tron(sac.da, sac.hz, mo[k]);
          var vien = tron(col, sac.mat, 0.4);
          veLopDa(g, W, H, lop, col, vien, [tron(sac.suong, sac.hz, 0.3), 0.55 - k * 0.08]);
        });
        return c;
      });
      // lớp gần nhất: đá sẫm hai mép dưới (dùng chung các sắc)
      var truoc = taoLop(rl, w, h, m, { base: h * 0.985, amp: h * 0.035, tan: 2, so: s.portrait ? 4 : 6, x0: 0, x1: 1,
        mep: s.portrait ? 0.16 : 0.2, H0: s.portrait ? 0.12 : 0.17, H1: s.portrait ? 0.22 : 0.3 });
      s.truoc = E.makeCanvas(W, H);
      veLopDa(s.truoc.getContext('2d'), W, H, truoc, [52, 30, 50], [150, 86, 74], null);

      s.suong = buildSuong(rand);
      s.lua = veLua();
      s.quang = E.glow(64, [[0, 'rgba(255, 196, 120, 1)'], [0.3, 'rgba(255, 150, 70, .4)'], [1, 'rgba(255, 110, 50, 0)']]);
      s.tia = E.glow(6, [[0, 'rgba(255, 240, 190, 1)'], [0.4, 'rgba(255, 170, 70, .6)'], [1, 'rgba(255, 110, 40, 0)']]);

      // sprite khinh khí cầu nhỏ: hai cỡ
      s.spNho = BO_NHO.map(function (bo) { return veQuaCau(26, bo); });
      s.spVua = BO_NHO.map(function (bo) { return veQuaCau(Math.max(40, Math.round(s.u * 8)), bo); });
      // quả khổng lồ
      s.Rg = s.portrait ? w * 0.56 : Math.min(w * 0.46, h * 0.86);
      var Rs = Math.round(Math.min(s.Rg * 1.08, 520));
      s.spLon = BO_LON.map(function (bo) { return veQuaCau(Rs, bo); });
      s.tam = E.makeCanvas(W, H);

      // đàn khinh khí cầu
      var qua = [];
      var nhom = [
        { so: Math.round(16 * day), z0: 0, z1: 0.3 },
        { so: Math.round(8 * day), z0: 0.38, z1: 0.62 },
        { so: Math.round(4 * day), z0: 0.78, z1: 1 }
      ];
      var id = 0;
      nhom.forEach(function (n, ni) {
        for (var k = 0; k < n.so; k++) {
          var z = n.z0 + (k + rand()) / n.so * (n.z1 - n.z0);
          var R = s.u * (0.75 + 6.2 * z * z);
          var x0;
          if (ni === 2) {
            // gần: khổ ngang đi ở hai mép; khổ dọc rải theo chiều ngang
            x0 = s.portrait ? 0.08 + rand() * 0.84 : (k % 2 ? 0.05 + rand() * 0.12 : 0.83 + rand() * 0.12);
          } else if (ni === 1 && !s.portrait) {
            x0 = rand() < 0.75 ? (rand() < 0.5 ? rand() * 0.24 : 0.76 + rand() * 0.24) : rand();
          } else {
            x0 = rand();
          }
          qua.push({
            id: id++, z: z, R: R, x0: x0 * w, pha: rand(), xa: ni === 0,
            vy: s.u * (0.45 + z * 2.2) * (0.8 + rand() * 0.4),
            vx: ni === 2 ? 0 : s.u * (rand() - 0.5) * 0.5,
            lac: s.u * (0.3 + z * 1.2), fl: 0.15 + rand() * 0.2, ph: rand() * TAU,
            rotA: 0.02 + rand() * 0.03, rotF: 0.3 + rand() * 0.3,
            bo: Math.floor(rand() * BO_NHO.length),
            P: 6 + rand() * 6, lech: rand() * 12, pLua: ni === 0 ? 0 : 0.55,
            alpha: ni === 0 ? 0.42 + z * 1.4 : 1
          });
        }
      });
      qua.sort(function (a, b) { return a.z - b.z; });
      s.qua = qua;

      // tàn lửa của quả khổng lồ
      var tan = [];
      for (i = 0; i < 30; i++) {
        tan.push({ qb: 0.4 + 0.34 * i / 30 + rand() * 0.01, vx: (rand() - 0.5) * 0.5, vy: -0.05 + rand() * 0.12, r: 0.6 + rand() * 0.9 });
      }
      s.tan = tan;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i, k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var bst = Math.min(1, s.burst);

      // mốc còn chạy
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < QBAY) { dau = i; break; }
      }
      var lon = [];
      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0 || q >= TRANS) continue;
        var gi = goc + i + 1;
        lon.push({ i: i, q: q, gi: gi, G: viTriLon(s, Math.min(q, QBAY), gi) });
      }

      /** Vẽ một lớp theo sắc: sắc nền + mặt nạ quét từ dưới lên của từng mốc đang bay (mép nằm sau thân cầu). */
      function veLop(arr) {
        ctx.drawImage(arr[(goc + dau) % 3], 0, 0);
        for (var a = 0; a < lon.length; a++) {
          var L = lon[a];
          if (L.i < dau || L.q >= QBAY) continue;
          var yE = L.G.cy + 0.3 * L.G.R;
          var band = Math.min(h * 0.12, L.G.R * 0.5);
          if (yE - band > h) continue;
          var tg = s.tam.getContext('2d');
          tg.globalCompositeOperation = 'copy';
          tg.drawImage(arr[L.gi % 3], 0, 0);
          tg.globalCompositeOperation = 'destination-in';
          var lg = tg.createLinearGradient(0, yE - band, 0, yE + band);
          lg.addColorStop(0, 'rgba(0, 0, 0, 0)');
          lg.addColorStop(1, 'rgba(0, 0, 0, 1)');
          tg.fillStyle = lg;
          tg.fillRect(0, 0, w, h);
          tg.globalCompositeOperation = 'source-over';
          ctx.drawImage(s.tam, 0, 0);
        }
      }

      function vungChu(x, y) {
        var ex = (x - w / 2) / (s.portrait ? w * 0.42 : w * 0.3);
        var ey = (y - h / 2) / (s.portrait ? h * 0.22 : h * 0.28);
        var dd = Math.sqrt(ex * ex + ey * ey);
        return 1 - E.smooth((dd - 0.7) / 0.6);
      }

      function veQua(b) {
        var R = b.R;
        var spanY = h + R * 4.4;
        var yy = h + R * 2.2 - (((t * b.vy + b.pha * spanY) % spanY) + spanY) % spanY;
        var spanX = w + R * 5;
        var xx = b.x0 + b.vx * t + b.lac * Math.sin(t * b.fl + b.ph);
        if (b.vx) xx = ((((xx + R * 2.5) % spanX) + spanX) % spanX) - R * 2.5;
        var rot = b.rotA * Math.sin(t * b.rotF + b.ph * 1.7);
        // gió của quả khổng lồ: dạt ra theo hướng mềm + lắc lư rồi lặng
        for (var a = 0; a < lon.length; a++) {
          var L = lon[a];
          var Gv = E.smooth((L.q - 0.3) / 0.35) * E.smooth((TRANS - L.q) / 0.9) * bst;
          if (Gv <= 0) continue;
          var ben = Math.max(-1, Math.min(1, (xx - L.G.cx) / (w * 0.3)));
          var song = Math.sin(TAU * 0.8 * (L.q - 0.3) + b.ph);
          xx += ben * u * 2.6 * Gv * (0.5 + 0.5 * b.z) + u * 1.2 * Gv * song * (0.4 + 0.6 * b.z);
          yy -= u * 1.2 * Gv * b.z;
          rot += 0.13 * Gv * song * (1.2 - b.z * 0.4);
        }
        var al = b.alpha * (1 - (b.xa ? 0.55 : 0.8) * vungChu(xx, yy + R * 0.4));
        if (al < 0.01) return;
        var sp = R > 30 ? s.spVua[b.bo] : s.spNho[b.bo];
        var kk = R / sp.R;
        ctx.save();
        ctx.globalAlpha = Math.min(1, al);
        ctx.translate(xx, yy);
        ctx.rotate(rot);
        ctx.drawImage(sp.c, -sp.ox * kk, -sp.oy * kk, sp.c.width * kk, sp.c.height * kk);
        // lửa đốt thỉnh thoảng
        if (b.pLua) {
          var tc = t + b.lech;
          var n = Math.floor(tc / b.P);
          var tt = tc - n * b.P;
          if (E.hash2(b.id, n) < b.pLua) {
            var st = 0.5 + E.hash2(b.id + 99, n) * (b.P - 2.5);
            var dur = 0.7 + E.hash2(b.id + 7, n) * 1.0;
            var env = E.smooth((tt - st) / 0.18) * E.smooth((st + dur - tt) / 0.25);
            if (env > 0.005) {
              var fl = 0.85 + 0.15 * Math.sin(t * 23 + b.ph * 5);
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = Math.min(1, al * env * 0.5);
              var gr = R * 1.0;
              ctx.drawImage(s.quang, -gr, 1.2 * R - gr, gr * 2, gr * 2);
              ctx.globalAlpha = Math.min(1, al * env);
              var lw = R * 0.1, lh = R * 0.32 * fl;
              ctx.drawImage(s.lua, -lw / 2, 1.53 * R - lh, lw, lh);
            }
          }
        }
        ctx.restore();
      }

      /* 1. trời */
      veLop(s.troi);
      /* 2. khinh khí cầu xa (khuất sau đồi) */
      for (k = 0; k < s.qua.length; k++) if (s.qua[k].xa) veQua(s.qua[k]);
      /* 3. thung lũng xa */
      veLop(s.thungLung);
      /* 4. sương trôi */
      var fh = h * 0.12;
      [[s.HZ - h * 0.02, 0.5, w * 0.012], [s.HZ + h * 0.08, 0.38, -w * 0.008]].forEach(function (sg) {
        var off = ((t * sg[2]) % w + w) % w;
        ctx.globalAlpha = sg[1];
        ctx.drawImage(s.suong, off - w, sg[0] - fh / 2, w + 1, fh);
        ctx.drawImage(s.suong, off, sg[0] - fh / 2, w + 1, fh);
      });
      ctx.globalAlpha = 1;
      /* 5. khinh khí cầu tầng giữa, 6. đá gần, 7. khinh khí cầu gần */
      for (k = 0; k < s.qua.length; k++) if (!s.qua[k].xa && s.qua[k].z < 0.7) veQua(s.qua[k]);
      ctx.drawImage(s.truoc, 0, 0);
      for (k = 0; k < s.qua.length; k++) if (s.qua[k].z >= 0.7) veQua(s.qua[k]);

      /* 8. KHINH KHÍ CẦU KHỔNG LỒ */
      for (var a = 0; a < lon.length; a++) {
        var L = lon[a];
        if (L.q >= QHET) continue;
        var G = L.G;
        var q2 = L.q;
        var che = E.smooth((q2 - 0.05) / 0.3) * E.smooth((1.0 - q2) / 0.3);
        var dot = E.smooth((q2 - 0.3) / 0.2) * E.smooth((1.0 - q2) / 0.22);
        var fl = 0.86 + 0.14 * Math.sin(q2 * 37 + L.gi);
        var M = mieng(G, 1.45);
        if (che > 0.003) {       // bóng che
          ctx.fillStyle = 'rgba(22, 12, 34, ' + (0.3 * che * bst).toFixed(3) + ')';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (dot > 0.003) {       // lửa bùng chiếu ấm cả cảnh
          var S = Math.max(w, h) * 1.2;
          ctx.globalAlpha = Math.min(1, 0.42 * dot * fl * bst);
          ctx.drawImage(s.quang, M.x - S / 2, M.y - S / 2, S, S);
        }
        ctx.restore();
        if (L.q < QBAY && bst > 0.003) {
          var sp = s.spLon[L.gi % 3];
          var kk = G.R / sp.R;
          ctx.save();
          ctx.globalAlpha = bst;
          ctx.translate(G.cx, G.cy);
          ctx.rotate(G.rot);
          ctx.drawImage(sp.c, -sp.ox * kk, -sp.oy * kk, sp.c.width * kk, sp.c.height * kk);
          if (dot > 0.003) {
            ctx.globalCompositeOperation = 'lighter';
            // lòng cầu hắt sáng
            ctx.globalAlpha = Math.min(1, 0.45 * dot * fl * bst);
            var gr = G.R * 1.15;
            ctx.drawImage(s.quang, -gr, 1.1 * G.R - gr, gr * 2, gr * 2);
            // ngọn lửa
            ctx.globalAlpha = Math.min(1, dot * bst);
            var lw = G.R * 0.12, lh = G.R * 0.4 * fl;
            ctx.drawImage(s.lua, -lw / 2, 1.54 * G.R - lh, lw, lh);
            lw *= 0.5; lh *= 0.75;
            ctx.drawImage(s.lua, -lw / 2, 1.54 * G.R - lh, lw, lh);
          }
          ctx.restore();
        }
        // tàn lửa rơi lại phía sau
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var Rt = s.tia.width / 2;
        for (k = 0; k < s.tan.length; k++) {
          var tn = s.tan[k];
          var tuoi = q2 - tn.qb;
          if (tuoi <= 0 || tuoi > 0.45) continue;
          var Gb = viTriLon(s, tn.qb, L.gi);
          var Mb = mieng(Gb, 1.5);
          var x = Mb.x + tn.vx * w * tuoi;
          var y = Mb.y + tn.vy * h * tuoi + 0.5 * 0.9 * h * tuoi * tuoi;
          var al = E.smooth(tuoi / 0.06) * E.smooth((0.45 - tuoi) / 0.25) * bst;
          if (al < 0.01) continue;
          ctx.globalAlpha = al;
          var rr = Rt * tn.r * u * 0.18;
          ctx.drawImage(s.tia, x - rr, y - rr, rr * 2, rr * 2);
        }
        ctx.restore();
      }

      /* 9. nệm nhẹ sau chữ + tối bốn góc */
      var cx = w / 2;
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(28, 18, 40, .26)');
      nem.addColorStop(0.6, 'rgba(28, 18, 40, .1)');
      nem.addColorStop(1, 'rgba(28, 18, 40, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.36, cx, h * 0.5, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(18, 10, 28, 0)');
      vig.addColorStop(1, 'rgba(18, 10, 28, .4)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
