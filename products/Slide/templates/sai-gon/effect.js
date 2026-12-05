/*
 * Mẫu "Sài Gòn xưa" — mẫu thứ hai của bộ theo văn hoá các tỉnh thành (user đặt hàng 2026-10-02).
 *
 * Khác hẳn bố cục nhìn ngang của mẫu Hà Nội: đây là một CON ĐƯỜNG NHÌN HÚT SÂU, dựng bằng phối cảnh một điểm tụ —
 * mọi thứ (nhà, cây, xe) đặt theo độ sâu u (0 = tít xa ở điểm tụ, 1 = sát người xem) rồi suy ra vị trí và kích cỡ.
 * Nhờ vậy xe xích lô và xe Vespa chạy từ xa LỚN DẦN về phía người xem, cho cảm giác phố đang sống.
 *
 * Cảnh lấy những thứ ai cũng nhận ra ngay là Sài Gòn xưa:
 *   - nắng vàng rực, tia nắng xiên qua tán me;
 *   - hàng me hai bên đường, tán giao nhau trên cao;
 *   - dãy nhà phố kiểu Pháp: tường vàng mù tạt / nâu đất, cửa vòm, cửa chớp xanh cổ vịt, ban công sắt uốn,
 *     bảng hiệu xưa treo dọc;
 *   - tháp đôi Nhà thờ Đức Bà bằng gạch đỏ nhô lên phía xa bên trái;
 *   - tháp đồng hồ chợ Bến Thành bên phải, KIM ĐỒNG HỒ CHẠY THẬT theo giờ máy;
 *   - xích lô và Vespa cổ chạy trên đường, bồ câu đậu rồi vụt bay;
 *   - lá me li ti rụng như mưa, bụi nắng lơ lửng trong luồng sáng;
 *   - chất ẢNH CŨ: ngả nâu đỏ, hạt phim, vệt loé sáng chạy qua như phim nhựa.
 *
 * Chuyển cảnh: nắng bừng lên một nhịp, đàn bồ câu vụt bay lên, lá me cuốn thành luồng và một vệt loé phim quét ngang.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra giống màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.3;        // quãng chuyển cảnh của khung chung (chữ cảnh mới hiện ở 72% quãng này)
  var FLARE = 3.0;       // nắng bừng + bồ câu bay kéo 3 giây
  var LEAK = 13;         // cứ 13 giây lại một vệt loé phim quét qua

  // Bảng màu Sài Gòn xưa: nắng vàng, tường mù tạt, cửa chớp xanh cổ vịt, gạch đỏ nhà thờ
  var WALLS = ['#d9a441', '#c98a3c', '#e3c173', '#bf7c3a', '#efdcb6', '#cf9a4e'];
  var SHUTTER = '#2f6b63';
  var SHUTTER2 = '#3f7d6a';
  var BRICK = '#a3462c';
  var ROOF = '#8d4a2e';
  var SIGN = ['#b8342a', '#1f5f6b', '#c9892c', '#7a2f5e'];
  var LEAFY = ['#4a6b38', '#5f7f42', '#6d8a46', '#3e5c30'];

  function withAlpha(color, a) {
    var p = color.slice(color.indexOf('(') + 1, color.lastIndexOf(')')).split(',');
    return 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + a + ')';
  }

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  // ── Phối cảnh một điểm tụ ─────────────────────────────────────────────────
  // u = độ sâu: 0 ở điểm tụ (xa tít), 1 ở mép dưới khung (sát người xem).
  // Mọi thứ đặt trên đường đều dùng chung hai hàm này nên không bao giờ lệch nhau.

  function groundY(s, u) {
    return s.vy + (s.h - s.vy) * u;
  }

  /** Mép đường (hoặc mép vỉa hè) ở độ sâu u, side = -1 trái / +1 phải. */
  function edgeX(s, u, half) {
    return s.vx + (half * u) * (s.w * 0.5);
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /** Mặt tiền nhà phố kiểu Pháp: tường màu, cửa vòm có chớp, ban công sắt, bảng hiệu dọc, mái đua. */
  function buildFacade(W, H, seed) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rand = E.mulberry32(seed);
    var wall = WALLS[(rand() * WALLS.length) | 0];
    // mỗi nhà một độ cao riêng -> mái phố lô xô chứ không phẳng lì như một bức tường dài
    var top = H * (0.02 + rand() * 0.2);
    g.fillStyle = wall;
    g.fillRect(0, top, W, H - top);
    // vệt ố loang lổ cho ra tường cũ
    for (var k = 0; k < 10; k++) {
      g.globalAlpha = 0.05 + rand() * 0.07;
      g.fillStyle = rand() < 0.5 ? '#6b4a22' : '#fff1cf';
      g.beginPath();
      g.ellipse(rand() * W, rand() * H, W * (0.1 + rand() * 0.3), H * (0.04 + rand() * 0.12), 0, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    var floors = 2 + ((rand() * 2) | 0);
    var fh = H / (floors + 0.45);
    for (var f = 0; f < floors; f++) {
      var y0 = H - fh * (f + 1);
      // đường chỉ ngăn tầng
      g.fillStyle = 'rgba(90, 58, 24, .25)';
      g.fillRect(0, y0, W, Math.max(1, H * 0.012));
      var cols = 2 + ((rand() * 2) | 0);
      var ww = W / (cols * 2 + 1);
      var wh = fh * 0.56;
      for (var i = 0; i < cols; i++) {
        var x = ww * (1 + i * 2);
        var y = y0 + fh * 0.2;
        // hốc cửa vòm
        g.fillStyle = 'rgba(58, 38, 18, .75)';
        g.beginPath();
        g.moveTo(x, y + wh);
        g.lineTo(x, y + ww / 2);
        g.arc(x + ww / 2, y + ww / 2, ww / 2, Math.PI, 0);
        g.lineTo(x + ww, y + wh);
        g.closePath();
        g.fill();
        // hai cánh cửa chớp xanh cổ vịt
        g.fillStyle = f % 2 ? SHUTTER2 : SHUTTER;
        g.fillRect(x + ww * 0.04, y + ww * 0.42, ww * 0.42, wh - ww * 0.42);
        g.fillRect(x + ww * 0.54, y + ww * 0.42, ww * 0.42, wh - ww * 0.42);
        g.strokeStyle = 'rgba(12, 38, 34, .45)';
        g.lineWidth = Math.max(0.6, W * 0.004);
        for (var lv = 1; lv < 5; lv++) {
          var ly = y + ww * 0.42 + ((wh - ww * 0.42) * lv) / 5;
          g.beginPath();
          g.moveTo(x + ww * 0.04, ly);
          g.lineTo(x + ww * 0.96, ly);
          g.stroke();
        }
      }
      // ban công sắt uốn cho tầng trên
      if (f > 0) {
        var by = y0 + fh * 0.78;
        g.fillStyle = 'rgba(48, 36, 20, .55)';
        g.fillRect(-W * 0.02, by, W * 1.04, Math.max(1, H * 0.01));
        g.strokeStyle = 'rgba(48, 36, 20, .5)';
        g.lineWidth = Math.max(0.8, W * 0.008);
        for (var b = 0; b < 12; b++) {
          var bx = (W * (b + 0.5)) / 12;
          g.beginPath();
          g.moveTo(bx, by);
          g.lineTo(bx, by - fh * 0.16);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(0, by - fh * 0.16);
        g.lineTo(W, by - fh * 0.16);
        g.stroke();
      }
    }
    // mái đua trên cùng, đặt đúng ở độ cao riêng của ngôi nhà này
    g.clearRect(0, 0, W, top);
    g.fillStyle = ROOF;
    g.fillRect(-W * 0.04, top, W * 1.08, H * 0.05);
    g.fillStyle = 'rgba(255, 232, 180, .35)';
    g.fillRect(-W * 0.04, top + H * 0.05, W * 1.08, Math.max(1, H * 0.012));

    // bảng hiệu xưa treo dọc ở tầng trệt
    if (rand() < 0.75) {
      var sw = W * (0.14 + rand() * 0.1);
      var sh = H * (0.3 + rand() * 0.2);
      var sx = rand() < 0.5 ? W * 0.04 : W - sw - W * 0.04;
      var sy = H * 0.3;
      g.fillStyle = SIGN[(rand() * SIGN.length) | 0];
      g.fillRect(sx, sy, sw, sh);
      g.strokeStyle = 'rgba(255, 236, 190, .8)';
      g.lineWidth = Math.max(0.8, W * 0.008);
      g.strokeRect(sx + sw * 0.1, sy + sh * 0.06, sw * 0.8, sh * 0.88);
      // mấy nét chữ giả cho ra bảng hiệu, không đọc được là đúng ý
      g.fillStyle = 'rgba(255, 240, 200, .85)';
      for (var t2 = 0; t2 < 4; t2++) {
        g.fillRect(sx + sw * 0.3, sy + sh * (0.16 + t2 * 0.2), sw * 0.4, sh * 0.08);
      }
    }
    return { img: c, wall: wall };
  }

  /** Cây me: thân nghiêng, tán lá nhiều chùm nhỏ có khe hở cho nắng lọt qua. */
  function buildTamarind(W, H, seed) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rand = E.mulberry32(seed);
    var tx = W / 2;
    g.strokeStyle = '#4b3a26';
    g.lineCap = 'round';
    g.lineWidth = Math.max(2, W * 0.055);
    g.beginPath();
    g.moveTo(tx, H);
    g.quadraticCurveTo(tx - W * 0.04, H * 0.62, tx + W * 0.02, H * 0.44);
    g.stroke();
    for (var b = 0; b < 4; b++) {
      g.lineWidth = Math.max(1.2, W * 0.03 * (1 - b * 0.15));
      var dir = b % 2 ? 1 : -1;
      g.beginPath();
      g.moveTo(tx, H * (0.56 - b * 0.04));
      g.quadraticCurveTo(tx + dir * W * 0.16, H * (0.46 - b * 0.05), tx + dir * W * (0.3 + b * 0.05), H * (0.36 - b * 0.04));
      g.stroke();
    }
    /* Tán: nhiều chùm tròn chồng nhau, chừa khe hở cho nắng lọt.
       ⚠️ Mọi chùm phải nằm TRỌN trong khung ảnh — chùm nào tràn ra ngoài bị xén thành cạnh thẳng,
          nhìn ra ngay một ô vuông xanh lơ lửng giữa trời. Vì vậy bán kính lớn nhất trừ sẵn vào tâm. */
    var maxR = W * 0.12;
    var cyc = Math.max(maxR + 1, H * 0.28);
    for (var i = 0; i < 38; i++) {
      var a = rand() * TAU;
      var rr = Math.pow(rand(), 0.55);
      var cx = tx + Math.cos(a) * rr * (W / 2 - maxR);
      var cy = cyc + Math.sin(a) * rr * Math.min(H * 0.22, cyc - maxR);
      var r = maxR * (0.45 + rand() * 0.55);
      g.globalAlpha = 0.5 + rand() * 0.4;
      g.fillStyle = LEAFY[(rand() * LEAFY.length) | 0];
      g.beginPath();
      g.arc(cx, cy, r, 0, TAU);
      g.fill();
    }
    // vài chùm sáng phía trên (nắng rọi vào tán)
    for (var j = 0; j < 10; j++) {
      g.globalAlpha = 0.25 + rand() * 0.3;
      g.fillStyle = '#9fba5c';
      g.beginPath();
      g.arc(tx + (rand() - 0.5) * (W - maxR * 2), cyc - Math.min(H * 0.16, cyc - maxR) * rand(), maxR * (0.3 + rand() * 0.4), 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  /** Tháp đôi Nhà thờ Đức Bà: hai tháp gạch đỏ có chóp nhọn, hoa gió tròn ở giữa. */
  function buildCathedral(S) {
    var W = S * 1.5;
    var H = S * 2.3;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var brick = g.createLinearGradient(0, 0, 0, H);
    brick.addColorStop(0, '#b5503180');
    brick.addColorStop(0, '#b55031');
    brick.addColorStop(1, '#7e3520');
    function tower(cx, tw) {
      // thân tháp
      g.fillStyle = brick;
      g.fillRect(cx - tw / 2, H * 0.3, tw, H * 0.7);
      // hai tầng cửa sổ nhọn
      g.fillStyle = 'rgba(48, 22, 12, .6)';
      for (var r = 0; r < 2; r++) {
        for (var i = 0; i < 2; i++) {
          var ww = tw * 0.22;
          var x = cx - tw * 0.3 + i * tw * 0.38;
          var y = H * (0.42 + r * 0.19);
          g.beginPath();
          g.moveTo(x, y + ww * 1.5);
          g.lineTo(x, y + ww * 0.5);
          g.lineTo(x + ww / 2, y - ww * 0.2);
          g.lineTo(x + ww, y + ww * 0.5);
          g.lineTo(x + ww, y + ww * 1.5);
          g.closePath();
          g.fill();
        }
      }
      // chóp nhọn
      g.fillStyle = '#6f3b28';
      g.beginPath();
      g.moveTo(cx - tw * 0.62, H * 0.3);
      g.lineTo(cx, H * 0.02);
      g.lineTo(cx + tw * 0.62, H * 0.3);
      g.closePath();
      g.fill();
      // thánh giá nhỏ trên đỉnh
      g.strokeStyle = '#5a2e1e';
      g.lineWidth = Math.max(1, S * 0.025);
      g.beginPath();
      g.moveTo(cx, H * 0.02);
      g.lineTo(cx, H * -0.06);
      g.moveTo(cx - S * 0.05, H * -0.02);
      g.lineTo(cx + S * 0.05, H * -0.02);
      g.stroke();
    }
    tower(W * 0.26, S * 0.4);
    tower(W * 0.74, S * 0.4);
    // khối giữa + hoa gió
    g.fillStyle = brick;
    g.fillRect(W * 0.3, H * 0.52, W * 0.4, H * 0.48);
    g.fillStyle = '#6f3b28';
    g.beginPath();
    g.moveTo(W * 0.28, H * 0.52);
    g.lineTo(W * 0.5, H * 0.38);
    g.lineTo(W * 0.72, H * 0.52);
    g.closePath();
    g.fill();
    g.fillStyle = '#f0d49a';
    g.beginPath();
    g.arc(W * 0.5, H * 0.66, S * 0.14, 0, TAU);
    g.fill();
    g.strokeStyle = '#6f3b28';
    g.lineWidth = Math.max(1, S * 0.02);
    for (var a = 0; a < 8; a++) {
      g.beginPath();
      g.moveTo(W * 0.5, H * 0.66);
      g.lineTo(W * 0.5 + Math.cos((a / 8) * TAU) * S * 0.14, H * 0.66 + Math.sin((a / 8) * TAU) * S * 0.14);
      g.stroke();
    }
    return c;
  }

  /** Tháp đồng hồ chợ Bến Thành — mặt đồng hồ để TRỐNG, kim vẽ lúc chạy cho nhúc nhích theo giờ máy. */
  function buildMarket(S) {
    var W = S * 1.45;
    var H = S * 1.95;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var cx = W / 2;
    // thân chợ
    g.fillStyle = '#e0c489';
    g.fillRect(0, H * 0.58, W, H * 0.42);
    g.fillStyle = '#b5713a';
    g.fillRect(-W * 0.03, H * 0.55, W * 1.06, H * 0.05);
    // tháp giữa
    g.fillStyle = '#e8d1a0';
    g.fillRect(cx - S * 0.32, H * 0.2, S * 0.64, H * 0.45);
    // mái tháp
    g.fillStyle = '#9c4a30';
    g.beginPath();
    g.moveTo(cx - S * 0.46, H * 0.2);
    g.lineTo(cx, H * 0.03);
    g.lineTo(cx + S * 0.46, H * 0.2);
    g.closePath();
    g.fill();
    // mặt đồng hồ (vành + chấm giờ); kim do draw() vẽ
    g.fillStyle = '#fbf0d6';
    g.beginPath();
    g.arc(cx, H * 0.36, S * 0.23, 0, TAU);
    g.fill();
    g.strokeStyle = '#6b4320';
    g.lineWidth = Math.max(1, S * 0.03);
    g.stroke();
    g.fillStyle = '#6b4320';
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * TAU;
      g.beginPath();
      g.arc(cx + Math.cos(a) * S * 0.17, H * 0.36 + Math.sin(a) * S * 0.17, S * 0.016, 0, TAU);
      g.fill();
    }
    // mấy ô cửa vòm của dãy chợ
    g.fillStyle = 'rgba(70, 44, 20, .55)';
    for (var k = 0; k < 6; k++) {
      var x = W * (0.06 + k * 0.155);
      if (Math.abs(x + W * 0.055 - cx) < S * 0.36) continue;
      g.beginPath();
      g.moveTo(x, H * 0.95);
      g.lineTo(x, H * 0.74);
      g.arc(x + W * 0.055, H * 0.74, W * 0.055, Math.PI, 0);
      g.lineTo(x + W * 0.11, H * 0.95);
      g.closePath();
      g.fill();
    }
    return { img: c, clock: [cx, H * 0.36], cr: S * 0.19 };
  }

  /** Xích lô: bánh sau, hai bánh trước, ghế khách có mui, người đạp phía sau. */
  function buildCyclo(S) {
    var W = S * 2.1;
    var H = S * 1.5;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var base = H - S * 0.08;
    var wr = S * 0.26;
    g.strokeStyle = '#2b2118';
    g.lineWidth = Math.max(1.4, S * 0.05);
    [S * 0.42, S * 0.98, W - S * 0.42].forEach(function (x) {
      g.beginPath();
      g.arc(x, base - wr, wr, 0, TAU);
      g.stroke();
    });
    // khung + ghế khách có mui
    g.fillStyle = '#1f5f6b';
    g.beginPath();
    g.moveTo(S * 0.3, base - wr);
    g.lineTo(S * 1.15, base - wr);
    g.lineTo(S * 1.15, base - S * 0.8);
    g.lineTo(S * 0.3, base - S * 0.72);
    g.closePath();
    g.fill();
    g.fillStyle = '#163f49';
    g.beginPath();
    g.moveTo(S * 0.26, base - S * 0.72);
    g.quadraticCurveTo(S * 0.5, base - S * 1.34, S * 1.16, base - S * 1.1);
    g.lineTo(S * 1.16, base - S * 0.82);
    g.closePath();
    g.fill();
    // khách ngồi
    g.fillStyle = '#f2d9b8';
    g.beginPath();
    g.arc(S * 0.78, base - S * 0.98, S * 0.13, 0, TAU);
    g.fill();
    g.fillStyle = '#cf8a5c';
    g.fillRect(S * 0.63, base - S * 0.86, S * 0.3, S * 0.3);
    // người đạp
    g.strokeStyle = '#2b2118';
    g.lineWidth = Math.max(1.4, S * 0.045);
    g.beginPath();
    g.moveTo(S * 1.3, base - S * 0.52);
    g.lineTo(W - S * 0.55, base - S * 0.5);
    g.stroke();
    g.fillStyle = '#d8d2c4';
    g.fillRect(W - S * 0.72, base - S * 1.02, S * 0.3, S * 0.46);
    g.fillStyle = '#f2d9b8';
    g.beginPath();
    g.arc(W - S * 0.57, base - S * 1.12, S * 0.12, 0, TAU);
    g.fill();
    // nón lá
    g.fillStyle = '#e4c878';
    g.beginPath();
    g.moveTo(W - S * 0.78, base - S * 1.16);
    g.lineTo(W - S * 0.57, base - S * 1.42);
    g.lineTo(W - S * 0.36, base - S * 1.16);
    g.closePath();
    g.fill();
    return c;
  }

  /** Vespa cổ: thân bầu, chắn bùn tròn, người lái. */
  function buildVespa(S) {
    var W = S * 1.6;
    var H = S * 1.45;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var base = H - S * 0.06;
    var wr = S * 0.21;
    g.strokeStyle = '#2b2118';
    g.lineWidth = Math.max(1.3, S * 0.055);
    [S * 0.38, W - S * 0.38].forEach(function (x) {
      g.beginPath();
      g.arc(x, base - wr, wr, 0, TAU);
      g.stroke();
    });
    g.fillStyle = '#c9553d';
    g.beginPath();
    g.moveTo(S * 0.2, base - wr);
    g.quadraticCurveTo(S * 0.5, base - S * 0.78, S * 0.98, base - S * 0.72);
    g.quadraticCurveTo(W - S * 0.42, base - S * 0.66, W - S * 0.3, base - wr);
    g.lineTo(S * 0.2, base - wr);
    g.closePath();
    g.fill();
    // chắn bùn trước
    g.fillStyle = '#b1452f';
    g.beginPath();
    g.arc(W - S * 0.38, base - wr, wr * 1.35, Math.PI * 1.05, Math.PI * 1.95);
    g.lineTo(W - S * 0.38, base - wr);
    g.closePath();
    g.fill();
    // người lái + áo dài bay (xe sau có thể là nữ sinh)
    g.fillStyle = '#efe6d2';
    g.fillRect(S * 0.72, base - S * 1.26, S * 0.32, S * 0.58);
    g.fillStyle = '#f2d9b8';
    g.beginPath();
    g.arc(S * 0.88, base - S * 1.36, S * 0.13, 0, TAU);
    g.fill();
    g.strokeStyle = '#2b2118';
    g.lineWidth = Math.max(1.1, S * 0.04);
    g.beginPath();
    g.moveTo(S * 1.0, base - S * 1.08);
    g.lineTo(W - S * 0.34, base - S * 0.9);
    g.stroke();
    return c;
  }

  /** Bồ câu: thân trắng xám, hai cánh vẽ lúc chạy theo nhịp vỗ. */
  function buildDove(S) {
    var c = E.makeCanvas(S * 2, S * 1.4);
    var g = c.getContext('2d');
    g.fillStyle = '#eef0ea';
    g.beginPath();
    g.ellipse(S, S * 0.8, S * 0.5, S * 0.3, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.arc(S * 1.42, S * 0.6, S * 0.2, 0, TAU);
    g.fill();
    g.fillStyle = '#c9bca8';
    g.beginPath();
    g.moveTo(S * 0.52, S * 0.78);
    g.lineTo(S * 0.12, S * 0.62);
    g.lineTo(S * 0.52, S * 0.94);
    g.closePath();
    g.fill();
    g.fillStyle = '#d8a23c';
    g.beginPath();
    g.moveTo(S * 1.6, S * 0.6);
    g.lineTo(S * 1.78, S * 0.66);
    g.lineTo(S * 1.6, S * 0.7);
    g.closePath();
    g.fill();
    return c;
  }

  /** Lá me: lá kép gồm nhiều lá chét nhỏ xếp hai bên cuống — rơi lả tả rất đặc trưng. */
  function buildTamarindLeaf(S, tone) {
    var c = E.makeCanvas(S * 2.2, S * 0.9);
    var g = c.getContext('2d');
    g.strokeStyle = 'rgba(92, 72, 28, .6)';
    g.lineWidth = Math.max(0.8, S * 0.05);
    g.beginPath();
    g.moveTo(S * 0.1, S * 0.45);
    g.lineTo(S * 2.1, S * 0.45);
    g.stroke();
    g.fillStyle = tone;
    for (var i = 0; i < 13; i++) {
      var x = S * (0.22 + i * 0.145);
      var tap = 1 - Math.abs(i - 6) / 9;          // lá chét giữa to, hai đầu nhỏ dần
      g.beginPath();
      g.ellipse(x, S * 0.3, S * 0.075 * tap + S * 0.02, S * 0.13 * tap + S * 0.03, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.ellipse(x, S * 0.6, S * 0.075 * tap + S * 0.02, S * 0.13 * tap + S * 0.03, 0, 0, TAU);
      g.fill();
    }
    return c;
  }

  /** Hạt phim: một ô nhiễu dựng sẵn, lúc chạy chỉ việc lát ra với độ lệch đổi theo khung hình. */
  function buildGrain(size) {
    var c = E.makeCanvas(size, size);
    var g = c.getContext('2d');
    var img = g.createImageData(size, size);
    var rand = E.mulberry32(9112);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = (rand() * 255) | 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 26;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  // ── Nền tĩnh: trời, đường, vỉa hè, hai dãy nhà, hàng me, hai công trình ──

  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var P = s.portrait;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');

    // trời nắng
    var sky = g.createLinearGradient(0, 0, 0, s.vy + u * 6);
    sky.addColorStop(0, '#f0d9a6');
    sky.addColorStop(0.55, '#f7e0b0');
    sky.addColorStop(1, '#fdf0cf');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, s.vy + u * 6);

    // quầng nắng ở cuối đường — chỗ chữ sẽ nằm, phải sáng và sạch
    var sg = g.createRadialGradient(s.vx, s.vy - u * 2, 0, s.vx, s.vy - u * 2, Math.max(w, h) * 0.5);
    sg.addColorStop(0, 'rgba(255, 246, 214, .95)');
    sg.addColorStop(0.35, 'rgba(255, 236, 184, .55)');
    sg.addColorStop(1, 'rgba(255, 228, 164, 0)');
    g.fillStyle = sg;
    g.fillRect(0, 0, w, h);

    // ── mặt đường + vỉa hè, hút về điểm tụ ──
    function band(halfNear, halfFar, yNear, color) {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(s.vx - halfFar * (w * 0.5) * 0.02, s.vy);
      g.lineTo(s.vx + halfFar * (w * 0.5) * 0.02, s.vy);
      g.lineTo(s.vx + halfNear * (w * 0.5), yNear);
      g.lineTo(s.vx - halfNear * (w * 0.5), yNear);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#a07f55';
    g.fillRect(0, s.vy, w, h - s.vy);             // nền đất phủ kín, khỏi hở góc khung
    band(1.5, 1.5, h, '#b08f5e');                 // vỉa hè hai bên
    band(s.roadHalf, s.roadHalf, h, '#7d6a54');   // lòng đường

    // vạch chia đường mờ mờ
    g.save();
    g.beginPath();
    g.moveTo(s.vx - 2, s.vy);
    g.lineTo(s.vx + 2, s.vy);
    g.lineTo(s.vx + s.roadHalf * (w * 0.5), h);
    g.lineTo(s.vx - s.roadHalf * (w * 0.5), h);
    g.closePath();
    g.clip();
    g.fillStyle = 'rgba(244, 232, 200, .3)';
    for (var d = 0; d < 9; d++) {
      var u0 = Math.pow(0.68, 9 - d);
      var u1 = u0 * 1.42;
      var y0 = groundY(s, u0);
      var y1 = groundY(s, u1);
      g.beginPath();
      g.moveTo(s.vx - u0 * w * 0.006, y0);
      g.lineTo(s.vx + u0 * w * 0.006, y0);
      g.lineTo(s.vx + u1 * w * 0.012, y1);
      g.lineTo(s.vx - u1 * w * 0.012, y1);
      g.closePath();
      g.fill();
    }
    g.restore();
    // mép vỉa hè
    g.strokeStyle = 'rgba(248, 236, 206, .45)';
    g.lineWidth = Math.max(1, u * 0.12);
    [-1, 1].forEach(function (side) {
      g.beginPath();
      g.moveTo(s.vx, s.vy);
      g.lineTo(s.vx + side * s.roadHalf * (w * 0.5), h);
      g.stroke();
    });

    // ── hai dãy nhà, xa vẽ trước ──
    for (var i = s.row.length - 1; i >= 0; i--) {
      var b = s.row[i];
      g.save();
      g.globalAlpha = b.a;
      g.drawImage(b.img, b.x, b.y, b.w, b.hgt);
      g.restore();
    }

    // ── hai công trình biểu tượng, đứng xa phía sau dãy nhà ──
    g.drawImage(s.cathedral, s.cat[0], s.cat[1], s.catW, s.catH);
    g.drawImage(s.market.img, s.mkt[0], s.mkt[1], s.mktW, s.mktH);

    // ── hàng me: vẽ sau nhà, tán vươn vào giữa khung ──
    for (var k = s.trees.length - 1; k >= 0; k--) {
      var tr = s.trees[k];
      g.save();
      g.globalAlpha = tr.a;
      g.drawImage(tr.img, tr.x, tr.y, tr.w, tr.hgt);
      g.restore();
    }

    /* Làn hơi nắng bốc lên sát mặt đường ở cuối phố: không có nó thì mép đường và mép vỉa hè
       gặp nhau thành một hình tam giác sắc cạnh, nhìn như quả đồi chứ không ra con đường hút sâu. */
    var shTop = s.vy - u * 10;
    var shBot = s.vy + (h - s.vy) * 0.32;
    var shimmer = g.createLinearGradient(0, shTop, 0, shBot);
    shimmer.addColorStop(0, 'rgba(255, 246, 216, 0)');
    shimmer.addColorStop(0.3, 'rgba(255, 246, 216, .7)');
    shimmer.addColorStop(0.55, 'rgba(255, 242, 206, .4)');
    shimmer.addColorStop(1, 'rgba(255, 238, 196, 0)');
    g.fillStyle = shimmer;
    g.fillRect(0, shTop, w, shBot - shTop);

    // sương nắng ở cuối đường cho mọi thứ xa tan dần vào ánh sáng
    var haze = g.createRadialGradient(s.vx, s.vy, 0, s.vx, s.vy, Math.min(w, h) * (P ? 0.5 : 0.42));
    haze.addColorStop(0, 'rgba(255, 246, 216, .8)');
    haze.addColorStop(0.5, 'rgba(255, 242, 206, .38)');
    haze.addColorStop(1, 'rgba(255, 238, 196, 0)');
    g.fillStyle = haze;
    g.fillRect(0, 0, w, h);

    return c;
  }

  // ── Khai báo mẫu ──────────────────────────────────────────────────────────

  E.define('sai-gon', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var rand = s.rand;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt lá ở vùng giữa cho khỏi rối
      s.quiet = !!(s.opts && s.opts.quiet);

      // điểm tụ: hơi lệch trái cho khỏi đối xứng cứng; đặt THẤP hơn giữa khung để chừa trời cho chữ
      s.vx = Math.round(w * (P ? 0.5 : 0.47));
      s.vy = Math.round(h * (P ? 0.52 : 0.56));
      s.roadHalf = P ? 1.05 : 0.8;     // nửa bề ngang lòng đường ở mép dưới, tính theo w/2

      // hai dãy nhà hút về điểm tụ
      s.row = [];
      var depths = [];
      var uu = P ? 0.2 : 0.16;
      while (uu < 0.88) {
        depths.push(uu);
        uu *= 1.38;
      }
      for (i = 0; i < depths.length; i++) {
        for (var sd = -1; sd <= 1; sd += 2) {
          var du = depths[i];
          var bw = w * 0.26 * du;
          var bh = h * 0.62 * du;
          var fx = edgeX(s, du, sd * (s.roadHalf + 0.62));
          var fac = buildFacade(Math.max(8, Math.round(bw)), Math.max(10, Math.round(bh)), 500 + i * 13 + (sd > 0 ? 7 : 0));
          s.row.push({
            img: fac.img,
            x: Math.round(fx - (sd > 0 ? 0 : bw)),
            y: Math.round(groundY(s, du) - bh),
            w: bw,
            hgt: bh,
            a: 1
          });
        }
      }

      // Nhà thờ Đức Bà nhô lên phía xa bên trái, chợ Bến Thành bên phải
      var catS = u * (P ? 7 : 8.4);
      s.cathedral = buildCathedral(catS);
      s.catW = s.cathedral.width;
      s.catH = s.cathedral.height;
      s.cat = [Math.round(w * (P ? 0.14 : 0.17) - s.catW * 0.5), Math.round(s.vy - s.catH - u * 1.2)];

      var mktS = u * (P ? 6.4 : 7.6);
      s.market = buildMarket(mktS);
      s.mktW = s.market.img.width;
      s.mktH = s.market.img.height;
      s.mkt = [Math.round(w * (P ? 0.84 : 0.79) - s.mktW * 0.5), Math.round(s.vy - s.mktH - u * 1.6)];
      // toạ độ mặt đồng hồ trên khung hình thật (để vẽ kim lúc chạy)
      var mScale = s.mktW / s.market.img.width;
      s.clock = [s.mkt[0] + s.market.clock[0] * mScale, s.mkt[1] + s.market.clock[1] * mScale];
      s.clockR = s.market.cr * mScale;

      // hàng me hai bên, tán vươn vào giữa
      s.trees = [];
      /* Tán me chỉ để ÔM LẤY hai mép khung, không được tràn vào giữa: giữa khung vừa là chỗ đặt chữ,
         vừa là chỗ nhìn thấy Nhà thờ Đức Bà và chợ Bến Thành — hai thứ làm nên mẫu này. */
      var tDepths = P ? [0.26, 0.44, 0.8] : [0.24, 0.4, 0.68, 1.1];
      for (i = 0; i < tDepths.length; i++) {
        for (var ts = -1; ts <= 1; ts += 2) {
          var tu = tDepths[i];
          var tw = w * 0.4 * tu;
          var th = h * 0.8 * tu;
          var txx = edgeX(s, tu, ts * (s.roadHalf + 0.2));
          s.trees.push({
            img: buildTamarind(Math.max(10, Math.round(tw)), Math.max(12, Math.round(th)), 900 + i * 29 + (ts > 0 ? 5 : 0)),
            x: Math.round(txx - tw / 2),
            y: Math.round(groundY(s, tu) - th),
            w: tw,
            hgt: th,
            a: Math.min(1, 0.5 + tu * 0.7)
          });
        }
      }

      s.base = buildBase(s);
      s.grain = buildGrain(256);
      s.sunGlow = E.glow(256, [
        [0, 'rgba(255, 244, 206, .7)'],
        [0.25, 'rgba(255, 228, 160, .3)'],
        [0.6, 'rgba(255, 210, 130, .08)'],
        [1, 'rgba(255, 200, 120, 0)']
      ]);
      s.dust = E.glow(32, [[0, 'rgba(255, 248, 220, 1)'], [0.4, 'rgba(255, 236, 180, .4)'], [1, 'rgba(255, 226, 150, 0)']]);

      // xe cộ: mỗi chiếc một làn, một chu kỳ riêng -> không bao giờ chạy thành đoàn
      s.cyclo = buildCyclo(u * (P ? 3.4 : 3.8));
      s.vespa = buildVespa(u * (P ? 3 : 3.4));
      s.cars = [
        { img: s.cyclo, lane: -0.52, cyc: P ? 17 : 14, off: 0.1, sp: 1 },
        { img: s.vespa, lane: 0.46, cyc: P ? 21 : 18, off: 0.55, sp: 1.25 },
        { img: s.vespa, lane: 0.78, cyc: P ? 26 : 23, off: 0.3, sp: 0.9 }
      ];

      // bồ câu: đậu trên vỉa hè, mỗi lần đổi cảnh thì vụt bay lên
      s.dove = buildDove(u * 1.1);
      s.doves = [];
      var dn = Math.round((P ? 7 : 10) * s.density);
      for (i = 0; i < dn; i++) {
        s.doves.push({
          side: rand() < 0.5 ? -1 : 1,
          u: 0.5 + rand() * 0.8,
          off: rand(),
          ph: rand() * TAU,
          sz: 0.8 + rand() * 0.5
        });
      }

      // lá me rụng lả tả + bụi nắng
      s.leafImgs = ['#6d8a46', '#89a04e', '#b4a84a', '#9c7b34'].map(function (tone) {
        return buildTamarindLeaf(u * 1.1, tone);
      });
      var ln = Math.round((P ? 30 : 42) * s.density);
      s.leaves = [];
      for (i = 0; i < ln; i++) {
        var depth = rand();
        s.leaves.push({
          img: (rand() * s.leafImgs.length) | 0,
          x0: rand(),
          y0: rand(),
          size: u * (0.55 + depth * 1.25),
          fall: u * (2.6 + depth * 4.2),
          drift: u * (1.6 + rand() * 3.4),
          dsp: 0.3 + rand() * 0.5,
          spin: 0.6 + rand() * 1.8,
          tilt: rand() * TAU,
          alpha: 0.5 + depth * 0.5,
          depth: depth
        });
      }
      var dustN = Math.round((P ? 40 : 56) * s.density);
      s.motes = [];
      for (i = 0; i < dustN; i++) {
        s.motes.push({
          x0: rand(),
          y0: rand(),
          r: u * (0.1 + rand() * 0.22),
          sp: u * (0.15 + rand() * 0.5),
          drift: u * (1 + rand() * 3),
          dsp: 0.15 + rand() * 0.4,
          ph: rand() * TAU
        });
      }

      // mây mỏng trôi rất chậm trên nền trời nắng
      s.clouds = [];
      for (i = 0; i < 4; i++) {
        var cw = w * (0.35 + rand() * 0.4);
        var ch = h * (0.06 + rand() * 0.07);
        var cc = E.makeCanvas(Math.ceil(cw), Math.ceil(ch));
        var cg = cc.getContext('2d');
        for (var j = 0; j < 12; j++) {
          var r = ch * (0.3 + rand() * 0.42);
          var gx = r + rand() * (cw - r * 2);
          var gy = ch * (0.4 + rand() * 0.3);
          var grd = cg.createRadialGradient(gx, gy, 0, gx, gy, r);
          grd.addColorStop(0, 'rgba(255, 252, 240, .5)');
          grd.addColorStop(0.55, 'rgba(255, 246, 224, .2)');
          grd.addColorStop(1, 'rgba(255, 242, 214, 0)');
          cg.fillStyle = grd;
          cg.beginPath();
          cg.arc(gx, gy, r, 0, TAU);
          cg.fill();
        }
        s.clouds.push({ img: cc, w: cw, h: ch, y: h * (0.02 + rand() * 0.22), x0: rand() * w, sp: u * (0.1 + rand() * 0.22), a: 0.4 + rand() * 0.4 });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.base, 0, 0);

      // ── mốc chuyển cảnh ──
      var flares = [];
      var pulse = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / FLARE;
        if (q >= 0 && q < 1) {
          flares.push({ q: q, seed: Math.round(ev.drops[i] * 7), at: ev.drops[i] });
          pulse = Math.max(pulse, Math.sin(Math.PI * Math.min(1, q * 3)) * (1 - q));
        }
      }
      pulse *= s.burst;

      // ── mây trôi ──
      for (i = 0; i < s.clouds.length; i++) {
        var cl = s.clouds[i];
        var cx = wrap(cl.x0 + t * cl.sp, w + cl.w * 1.5) - cl.w * 1.25;
        ctx.globalAlpha = cl.a;
        ctx.drawImage(cl.img, cx, cl.y, cl.w, cl.h);
      }
      ctx.globalAlpha = 1;

      // ── kim đồng hồ chợ Bến Thành: chạy theo giờ máy, kim giây nhích từng nhịp ──
      var now = new Date();
      var hAng = ((now.getHours() % 12) + now.getMinutes() / 60) / 12 * TAU - Math.PI / 2;
      var mAng = (now.getMinutes() + now.getSeconds() / 60) / 60 * TAU - Math.PI / 2;
      ctx.save();
      ctx.strokeStyle = '#5c3a1c';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1, s.clockR * 0.16);
      ctx.beginPath();
      ctx.moveTo(s.clock[0], s.clock[1]);
      ctx.lineTo(s.clock[0] + Math.cos(hAng) * s.clockR * 0.5, s.clock[1] + Math.sin(hAng) * s.clockR * 0.5);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, s.clockR * 0.11);
      ctx.beginPath();
      ctx.moveTo(s.clock[0], s.clock[1]);
      ctx.lineTo(s.clock[0] + Math.cos(mAng) * s.clockR * 0.78, s.clock[1] + Math.sin(mAng) * s.clockR * 0.78);
      ctx.stroke();
      ctx.restore();

      // ── tia nắng xiên qua tán me: quạt sáng từ phía trên bên phải, đung đưa như lá lay ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var rays = Math.round(7 * ev.detail);
      for (i = 0; i < rays; i++) {
        var rp = i / rays;
        var sway = Math.sin(t * (0.5 + rp * 0.4) + rp * 5) * u * 2.4;
        var topX = w * (0.52 + rp * 0.52) + sway;
        var botX = w * (0.08 + rp * 0.4) + sway * 2.2;
        var wid = u * (2 + rp * 3);
        var gr = ctx.createLinearGradient(topX, -h * 0.1, botX, h);
        var ia = (0.055 + 0.035 * Math.sin(t * 0.7 + i * 1.3)) * (1 + pulse * 1.8);
        gr.addColorStop(0, 'rgba(255, 244, 206, ' + ia.toFixed(3) + ')');
        gr.addColorStop(0.55, 'rgba(255, 232, 170, ' + (ia * 0.5).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(255, 224, 150, 0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.moveTo(topX - wid, -h * 0.1);
        ctx.lineTo(topX + wid, -h * 0.1);
        ctx.lineTo(botX + wid * 2.4, h);
        ctx.lineTo(botX - wid * 2.4, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // ── xe chạy từ xa lớn dần về phía người xem ──
      for (i = 0; i < s.cars.length; i++) {
        var car = s.cars[i];
        var k = wrap(t / car.cyc + car.off, 1);
        // u đi từ 0,06 tới 1,25 theo đường cong mũ -> xa thì nhích chậm, gần thì lướt nhanh (đúng phối cảnh)
        var cu = 0.06 * Math.pow(1.25 / 0.06, Math.min(1, k / 0.82));
        if (k > 0.82) continue;
        var cs = cu * (car.img === s.cyclo ? 1 : 1);
        var cwid = car.img.width * cs;
        var chg = car.img.height * cs;
        var cxp = edgeX(s, cu, car.lane * s.roadHalf);
        var cyp = groundY(s, cu);
        var bob = Math.sin(t * 9 + i) * u * 0.06 * cu;
        ctx.save();
        ctx.globalAlpha = Math.min(1, cu * 3.2);
        // bóng xe trên mặt đường
        ctx.fillStyle = 'rgba(40, 28, 14, .25)';
        ctx.beginPath();
        ctx.ellipse(cxp, cyp, cwid * 0.42, chg * 0.08, 0, 0, TAU);
        ctx.fill();
        ctx.drawImage(car.img, cxp - cwid / 2, cyp - chg + bob, cwid, chg);
        ctx.restore();
      }

      // ── bồ câu: đậu lề đường, đổi cảnh thì vụt bay lên ──
      var fly = 0;
      var flySeed = 0;
      for (i = 0; i < flares.length; i++) {
        var fq = flares[i].q * (FLARE / 2.4);
        if (fq < 1) {
          fly = Math.max(fly, 1 - fq);
          flySeed = flares[i].seed;
        }
      }
      ctx.save();
      for (i = 0; i < s.doves.length; i++) {
        var dv = s.doves[i];
        var dux = edgeX(s, dv.u, dv.side * (s.roadHalf + 0.12 + dv.off * 0.1));
        var duy = groundY(s, dv.u);
        var dsz = u * 1.6 * dv.sz * dv.u;
        var dx = dux;
        var dy = duy - dsz * 0.5;
        var al = Math.min(1, dv.u * 2.6);
        if (fly > 0) {
          // bay vọt lên chéo, nhỏ dần rồi tan
          var rise = 1 - fly;
          var hz = E.hash2(flySeed, i);
          dx += (hz - 0.35) * w * 0.4 * rise;
          dy -= rise * h * (0.35 + hz * 0.4);
          dsz *= 1 + rise * 0.4;
          al *= Math.max(0, 1 - rise * 0.9);
        }
        if (al <= 0.02) continue;
        var flap = fly > 0 ? Math.sin(t * 16 + dv.ph) : Math.sin(t * 2.2 + dv.ph) * 0.25;
        ctx.save();
        ctx.globalAlpha = al;
        ctx.translate(dx, dy);
        ctx.rotate(fly > 0 ? -0.5 * (1 - fly) : 0);
        ctx.drawImage(s.dove, -dsz, -dsz * 0.7, dsz * 2, dsz * 1.4);
        // hai cánh vỗ
        ctx.fillStyle = 'rgba(248, 250, 244, .95)';
        var wingK = 0.3 + fly * 0.7;
        [-1, 1].forEach(function (wing) {
          ctx.save();
          ctx.translate(0, -dsz * 0.1);
          ctx.rotate(wing * (0.3 + flap * 0.8) * wingK);
          ctx.beginPath();
          ctx.ellipse(0, -dsz * 0.22 * wingK, dsz * 0.2, dsz * (0.22 + 0.3 * wingK), 0, 0, TAU);
          ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      }
      ctx.restore();

      // ── bụi nắng lơ lửng ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.motes.length; i++) {
        var mo = s.motes[i];
        var my = wrap(mo.y0 * h - t * mo.sp, h + u * 4) - u * 2;
        var mx = wrap(mo.x0 * w + Math.sin(t * mo.dsp + mo.ph) * mo.drift, w + u * 4) - u * 2;
        ctx.globalAlpha = (0.25 + 0.35 * Math.sin(t * 1.6 + mo.ph)) * (0.6 + pulse * 0.6);
        ctx.drawImage(s.dust, mx - mo.r * 4, my - mo.r * 4, mo.r * 8, mo.r * 8);
      }
      ctx.restore();

      // ── lá me rụng lả tả ──
      var windX = 0;
      var windSpin = 0;
      for (i = 0; i < flares.length; i++) {
        var force = Math.sin(Math.PI * Math.min(1, flares[i].q * 1.3)) * (1 - flares[i].q * 0.3);
        windX += force * u * 22 * s.burst;
        windSpin += force * 3 * s.burst;
      }
      ctx.save();
      for (i = 0; i < s.leaves.length; i++) {
        var lf = s.leaves[i];
        var ly = wrap(lf.y0 * (h + u * 8) + t * lf.fall, h + u * 10) - u * 5;
        var lx = wrap(lf.x0 * w + Math.sin(t * lf.dsp + lf.tilt) * lf.drift + t * u * 0.5 + windX, w + u * 10) - u * 5;
        // giữa khung là ảnh (mẫu slide ảnh) -> lá lớp gần né vùng giữa
        if (s.quiet && lf.depth > 0.45 && lx > w * 0.2 && lx < w * 0.8 && ly > h * 0.18 && ly < h * 0.74) continue;
        var spin = t * lf.spin + lf.tilt + windSpin;
        var flip = Math.cos(spin);
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(Math.sin(spin * 0.5) * 0.8);
        ctx.globalAlpha = lf.alpha * (0.4 + 0.6 * Math.abs(flip));
        var lh = lf.size * Math.max(0.12, Math.abs(flip));
        ctx.drawImage(s.leafImgs[lf.img], -lf.size * 1.1, -lh / 2, lf.size * 2.2, lh);
        ctx.restore();
      }
      ctx.restore();

      // ── gió cuốn lá lúc đổi cảnh ──
      for (i = 0; i < flares.length; i++) {
        var fl = flares[i];
        var head = easeOut4(fl.q * 1.15);
        var band2 = Math.round(14 * ev.detail * s.density);
        ctx.save();
        for (var n = 0; n < band2; n++) {
          var hn = E.hash2(fl.seed, n);
          var hn2 = E.hash2(fl.seed + 11, n);
          var lead = head - hn * 0.4;
          if (lead < 0 || lead > 1.15) continue;
          var gx = lead * (w + u * 20) - u * 10;
          var gy = h * (0.1 + hn2 * 0.76) + Math.sin(lead * 6 + hn * 9) * u * 3;
          var gs = u * (0.9 + hn2 * 2);
          var gflip = Math.cos(t * (2 + hn * 3) + hn2 * 9);
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(Math.sin(lead * 5 + hn * 6) * 0.9);
          ctx.globalAlpha = Math.sin(Math.PI * E.clamp01(lead)) * 0.9 * s.burst;
          var gh = gs * Math.max(0.12, Math.abs(gflip));
          ctx.drawImage(s.leafImgs[(hn * s.leafImgs.length) | 0], -gs * 1.1, -gh / 2, gs * 2.2, gh);
          ctx.restore();
        }
        ctx.restore();
      }

      // ── nắng bừng lên một nhịp ──
      if (pulse > 0.01) {
        var sgz = Math.max(w, h) * (0.9 + pulse * 0.5);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = pulse * 0.75;
        ctx.drawImage(s.sunGlow, s.vx - sgz / 2, s.vy - u * 4 - sgz / 2, sgz, sgz);
        ctx.restore();
      }

      // ── chất ẢNH CŨ: vệt loé phim quét ngang + hạt phim + ngả nâu đỏ ──
      var leak = wrap(t / LEAK, 1);
      var leakK = leak < 0.16 ? Math.sin((leak / 0.16) * Math.PI) : 0;
      leakK = Math.max(leakK, pulse * 0.9);
      if (leakK > 0.01) {
        var lx2 = (wrap(t / LEAK, 1) / 0.16) * w * 1.4 - w * 0.2;
        if (pulse > leakK * 0.9) lx2 = w * (0.2 + pulse * 0.6);
        var lg = ctx.createLinearGradient(lx2 - w * 0.22, 0, lx2 + w * 0.22, 0);
        lg.addColorStop(0, 'rgba(255, 180, 90, 0)');
        lg.addColorStop(0.5, 'rgba(255, 196, 110, ' + (0.26 * leakK).toFixed(3) + ')');
        lg.addColorStop(1, 'rgba(255, 180, 90, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
      // ngả nâu đỏ như ảnh phim cũ
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = '#c98f4e';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      // hạt phim: lệch theo SỐ KHUNG HÌNH (không theo t liên tục) nên nhảy đúng nhịp phim nhựa
      var fr = Math.floor(t * 20);
      var ox = E.hash2(fr, 1) * 256;
      var oy = E.hash2(fr, 2) * 256;
      ctx.save();
      ctx.globalAlpha = 0.5 * ev.detail;
      for (var gy2 = -oy; gy2 < h; gy2 += 256) {
        for (var gx2 = -ox; gx2 < w; gx2 += 256) ctx.drawImage(s.grain, gx2, gy2);
      }
      ctx.restore();

      // ── viền tối ấm quanh khung cho chữ nổi ──
      if (!s.vig) {
        s.vig = E.makeCanvas(w, h);
        var vg = s.vig.getContext('2d');
        var vgr = vg.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.2, w / 2, h * 0.46, Math.max(w, h) * 0.72);
        vgr.addColorStop(0, 'rgba(78, 42, 14, 0)');
        vgr.addColorStop(0.6, 'rgba(78, 42, 14, .14)');
        vgr.addColorStop(1, 'rgba(62, 32, 10, .46)');
        vg.fillStyle = vgr;
        vg.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(s.vig, 0, 0);
    }
  });
})();
