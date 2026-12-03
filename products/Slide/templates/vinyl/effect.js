/*
 * Mẫu cưới "Bản Tình Ca Vinyl" (vinyl) — đợt 4 (20 mẫu) 2026-10-28.
 *
 * Tông: RETRO thập niên 50–60 — gỗ óc chó nâu tối, đồng thau, vàng mù tạt, điểm xuyết đỏ cherry / xanh ngọc nhạt.
 * Chữ kem vàng, phông Lobster (template.css).
 *
 * Nền = GÓC PHÒNG NGHE NHẠC (dựng sẵn trong layout, 3 bản theo 3 bộ màu nhấn):
 *   - tường dán giấy hoa văn "atomic" giữa thế kỷ (lưới thoi + sao nguyên tử) rất mờ, sọc đứng mờ;
 *   - đèn thả chao đồng thau rọi quầng ấm; kệ gỗ dựng một hàng bìa đĩa than (gáy màu mù tạt / cherry / ngọc / kem);
 *   - MÁY HÁT ĐĨA THAN lớn (đế gỗ óc chó, viền đồng) — ngang: góc dưới trái; dọc: dưới đáy;
 *     đĩa đen bóng có rãnh vòng + dải phản chiếu chéo (dựng sẵn), nhãn đĩa màu + cần kim đồng thau vẽ từng khung;
 *   - LOA KÈN gramophone đồng thau — ngang: bên phải; dọc: góc trên phải (trên một hộp gỗ);
 *   - mặt tủ gỗ óc chó dọc đáy.
 * Mỗi khung: nhãn đĩa quay đều 33⅓ vòng/phút + vệt sáng rãnh xoay theo; miệng loa toả vòng sóng âm mờ; vài nốt nhạc
 * vàng mờ trôi lơ lửng hai bên; bụi lấp lánh trong quầng đèn.
 *
 * CHUYỂN CẢNH = "ĐĨA QUAY – NHẠC BUNG" (nhịp gốc 1.4 s, khai cham 1.5 — effect-2d dời mốc):
 *   1. 0 → VAO 0.36: một chiếc ĐĨA THAN KHỔNG LỒ (bán kính ~0.44 bề ngang / 0.6 bề ngang khổ dọc) trượt vào giữa màn,
 *      nghiêng 3D thành elip (mở dần độ nghiêng), mang nhãn MÀU NHẤN MỚI (mù tạt → cherry → ngọc, xoay vòng).
 *      Lần lẻ vào từ trái, lần chẵn vào từ phải.
 *   2. 0.08 → 0.42: CẦN KIM đồng thau lớn xoay vào rồi HẠ xuống; chạm đĩa ở ~0.42 thì loé một đốm sáng nhỏ.
 *   3. 0.38 → 0.78: đĩa QUAY VÚT nhanh dần (góc = tích phân của smoothstep nên tốc độ tăng mượt); vệt sáng rãnh
 *      xoáy, nhãn đĩa nhoè dần (hoà sang bản nhãn đã "quay trung bình" dựng sẵn).
 *   4. 0.42 → 0.72: từ tâm toả 4 VÒNG SÓNG ÂM vàng đồng tâm vút ra ngoài màn; 0.42 → 0.80 HÀNG CHỤC NỐT NHẠC VÀNG
 *      (♪ ♫ vẽ bằng path) bung ra bay xoắn ốc khắp màn, lấp lánh, bay lên nhẹ rồi tắt dần tới HET 2.75.
 *   5. 0.74 → 1.06: đĩa trượt RA phía đối diện (nghiêng gập lại), cần kim nhấc lên; dưới đĩa nền đã hoà sang bộ màu
 *      mới (DOI 0.48 → 0.86: nhãn máy hát nền, quầng đèn, hoa văn tường). Vòng sóng đã ra mép, nốt gần tâm mờ đi →
 *      giữa màn sạch trước ~1.0 (chữ mới hiện 0.72 × DROP).
 *   Nhìn trên màn thật (× 1.5): đĩa phủ giữa màn ở ~0.5–1.2 s, chữ mới hiện ~1.5 s sau mốc.
 * ⚠️ Mỗi mốc trong ev.drops tự vẽ phần của nó (đĩa, kim, sóng, nốt); hai mốc sát nhau thì đĩa cũ vẫn trượt ra tiếp, nốt
 *    cũ vẫn bay tiếp. Màu nền xâu chuỗi như hoang-hon-sao: bộ màu trước mốc sớm nhất còn đang đổi, rồi phủ dần bộ màu
 *    của từng mốc sau.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`. Góc quay đĩa khổng lồ = ω0·q + Δω·(D·F(x) + phần sau ramp), F(x) = x³ − x⁴/2
 *    (tích phân smoothstep) — không cộng dồn qua khung.
 * ⚠️ Đĩa khổng lồ vào/ra bằng smoothstep (vận tốc bắt đầu từ 0 lúc còn ngoài khung) — bài giật STRICT bắt "đứng yên →
 *    vút trong 1 khung". Loé chạm kim σ 0.1 s, quầng nhãn ≥ 0.15 s.
 * ⚠️ Nền tối: lớp .stage::before của CSS đã tối giữa màn, nên nệm trong effect chỉ NHẸ. Không có mảng sáng lớn nào phủ
 *    qua giữa màn (đĩa đen, quầng nhãn nhỏ).
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;           // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc) — mọi hằng số dưới viết theo nhịp gốc

  var VAO = 0.36;           // đĩa khổng lồ trượt vào xong
  var KIM_VAO = [0.08, 0.30]; // cần kim xoay vào
  var KIM_HA = [0.28, 0.42];  // cần kim hạ xuống (chạm đĩa ở cuối)
  var KIM_NHAC = [0.70, 0.84];
  var QUAY = [0.38, 0.78];  // đĩa tăng tốc
  var RA = [0.74, 1.06];    // đĩa trượt ra
  var SONG = [0.42, 0.52, 0.62, 0.72]; // các vòng sóng âm
  var NOT0 = 0.42;          // nốt nhạc bung từ ...
  var NOT1 = 0.80;          // ... tới
  var HET = 2.75;           // mọi thứ của một mốc tắt hẳn
  var DOI = [0.48, 0.86];   // nền hoà sang bộ màu mới (dưới đĩa)
  var RPM = 33.333 / 60 * TAU; // 33⅓ vòng/phút
  var W_MAX = 15;           // rad/s (nhịp gốc) lúc quay vút

  /* Ba bộ màu nhấn: nhãn đĩa [sáng, giữa, tối], chữ trên nhãn, quầng đèn, hoa văn tường */
  var BO = [
    { nhan: ['#f6d27c', '#d99f30', '#7d5010'], chu: '255, 243, 214', den: '255, 190, 100', hoa: '232, 176, 80' },
    { nhan: ['#f39a92', '#b8283c', '#560a16'], chu: '255, 236, 220', den: '255, 150, 116', hoa: '214, 96, 96' },
    { nhan: ['#c2efe2', '#4fa696', '#174640'], chu: '246, 242, 222', den: '244, 214, 156', hoa: '116, 196, 176' }
  ];
  var GAY = ['#8a2c2c', '#c99a3c', '#2f5f58', '#d9c8a2', '#3b2a1e', '#9a6630', '#26474e', '#b8473c', '#e0b85a'];

  /* ── nhiễu cho vân gỗ ──────────────────────────────────────────────────────────────────────────── */
  function vnoise(x, y, seed) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var a = E.hash2(xi + seed * 1013, yi);
    var b = E.hash2(xi + 1 + seed * 1013, yi);
    var c = E.hash2(xi + seed * 1013, yi + 1);
    var d = E.hash2(xi + 1 + seed * 1013, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbm(x, y, seed) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < 4; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  /** Tấm vân gỗ óc chó (độ phân giải thấp, phóng lên khi vẽ). sang 0..1 = sáng hơn. */
  function buildGo(W, H, seed, sang) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var img = g.createImageData(c.width, c.height);
    var d = img.data;
    for (var j = 0; j < c.height; j++) {
      for (var i = 0; i < c.width; i++) {
        var n = fbm(i * 0.012, j * 0.16, seed);
        var van = 0.5 + 0.5 * Math.sin(i * 0.05 + n * 14 + j * 0.02);
        van = Math.pow(van, 3);
        var k = 0.55 + 0.45 * n - van * 0.35;
        var p = (j * c.width + i) * 4;
        d[p] = (48 + 46 * k) * (0.85 + sang * 0.3);
        d[p + 1] = (27 + 28 * k) * (0.85 + sang * 0.3);
        d[p + 2] = (15 + 16 * k) * (0.85 + sang * 0.3);
        d[p + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /* ── đĩa than nhìn thẳng từ trên (dựng một lần, dùng cho cả máy hát nền lẫn đĩa khổng lồ) ───────── */
  function vungRanh(v) {
    // 0 ở rãnh trống giữa các bài (track gap), 1 ở rãnh nhạc
    var GAP = [0.2, 0.39, 0.57, 0.74];
    var m = 1;
    for (var i = 0; i < GAP.length; i++) m = Math.min(m, E.smooth(Math.abs(v - GAP[i]) / 0.016));
    return m;
  }

  function buildDia(RS, RL) {
    var c = E.makeCanvas(RS * 2, RS * 2);
    var g = c.getContext('2d');
    g.translate(RS, RS);
    var nen = g.createRadialGradient(0, 0, RL, 0, 0, RS);
    nen.addColorStop(0, '#16120f');
    nen.addColorStop(0.9, '#0d0b09');
    nen.addColorStop(0.975, '#1d1915');
    nen.addColorStop(1, '#060504');
    g.fillStyle = nen;
    g.beginPath();
    g.arc(0, 0, RS, 0, TAU);
    g.fill();
    var buoc = Math.max(1, RS / 360);
    g.lineWidth = buoc * 0.55;
    var k = 0;
    for (var r = RL * 1.13; r < RS * 0.962; r += buoc) {
      var v = (r - RL) / (RS - RL);
      var m = vungRanh(v);
      var a = (0.025 + 0.05 * E.hash2(k++, 5)) * m;
      if (m < 0.6) {
        g.strokeStyle = 'rgba(0, 0, 0, ' + (0.5 * (1 - m)).toFixed(3) + ')';
        g.beginPath();
        g.arc(0, 0, r, 0, TAU);
        g.stroke();
      }
      if (a < 0.004) continue;
      g.strokeStyle = 'rgba(255, 236, 214, ' + a.toFixed(3) + ')';
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.stroke();
    }
    // mép đĩa bóng
    g.strokeStyle = 'rgba(255, 226, 180, .22)';
    g.lineWidth = RS * 0.008;
    g.beginPath();
    g.arc(0, 0, RS * 0.992, 0, TAU);
    g.stroke();
    return c;
  }

  /** Dải phản chiếu: hai nêm sáng đối nhau (ánh đèn trên rãnh) nhân với mặt nạ rãnh → thành vạch li ti. */
  function buildBong(RS, RL) {
    var c = E.makeCanvas(RS * 2, RS * 2);
    var g = c.getContext('2d');
    g.translate(RS, RS);
    var N = 240;
    for (var i = 0; i < N; i++) {
      var a = i / N * TAU;
      var cs = Math.abs(Math.cos(a));
      var al = 0.75 * Math.pow(cs, 14) + 0.12 * Math.pow(cs, 3);
      if (al < 0.004) continue;
      g.fillStyle = 'rgba(255, 238, 210, ' + al.toFixed(3) + ')';
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, RS, a, a + TAU / N + 0.004);
      g.closePath();
      g.fill();
    }
    var mn = E.makeCanvas(RS * 2, RS * 2);
    var gm = mn.getContext('2d');
    gm.translate(RS, RS);
    var buoc = Math.max(1, RS / 360);
    gm.lineWidth = buoc * 0.7;
    var k = 0;
    for (var r = RL * 1.13; r < RS * 0.97; r += buoc) {
      var m = vungRanh((r - RL) / (RS - RL));
      gm.strokeStyle = 'rgba(0, 0, 0, ' + ((0.3 + 0.7 * E.hash2(k++, 9)) * (0.25 + 0.75 * m)).toFixed(3) + ')';
      gm.beginPath();
      gm.arc(0, 0, r, 0, TAU);
      gm.stroke();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mn, 0, 0);
    return c;
  }

  /** Vệt sáng rãnh (cung sáng đuôi sao chổi) — quay theo đĩa, nhân bản nhoè khi đĩa quay vút. */
  function buildXoay(RS, RL, rand) {
    var c = E.makeCanvas(RS * 2, RS * 2);
    var g = c.getContext('2d');
    g.translate(RS, RS);
    g.lineCap = 'round';
    for (var i = 0; i < 9; i++) {
      var r = RL * 1.25 + rand() * (RS * 0.94 - RL * 1.25);
      var a0 = rand() * TAU;
      var dai = 0.5 + rand() * 1.1;
      var day = RS * (0.004 + rand() * 0.008);
      var SEG = 24;
      for (var j = 0; j < SEG; j++) {
        var f = j / SEG;
        g.strokeStyle = 'rgba(255, 232, 196, ' + (0.55 * Math.pow(f, 1.6)).toFixed(3) + ')';
        g.lineWidth = day * (0.4 + 0.6 * f);
        g.beginPath();
        g.arc(0, 0, r, a0 + f * dai, a0 + (f + 1 / SEG) * dai + 0.01);
        g.stroke();
      }
    }
    return c;
  }

  function tim(g, x, y, r) {
    g.beginPath();
    g.moveTo(x, y + r * 0.9);
    g.bezierCurveTo(x - r * 1.35, y - r * 0.05, x - r * 0.65, y - r * 1.15, x, y - r * 0.42);
    g.bezierCurveTo(x + r * 0.65, y - r * 1.15, x + r * 1.35, y - r * 0.05, x, y + r * 0.9);
    g.fill();
  }

  /** Nhãn đĩa tròn (bán kính RL): nền màu nhấn, viền kem, "chữ in" chạy vòng cung, trái tim, lỗ trục. */
  function buildNhan(RL, bo, rand) {
    var c = E.makeCanvas(RL * 2, RL * 2);
    var g = c.getContext('2d');
    g.translate(RL, RL);
    var gr = g.createRadialGradient(-RL * 0.25, -RL * 0.3, 0, 0, 0, RL);
    gr.addColorStop(0, bo.nhan[0]);
    gr.addColorStop(0.5, bo.nhan[1]);
    gr.addColorStop(1, bo.nhan[2]);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, RL, 0, TAU);
    g.fill();
    var chu = 'rgba(' + bo.chu + ', ';
    g.strokeStyle = chu + '.8)';
    g.lineWidth = RL * 0.022;
    g.beginPath();
    g.arc(0, 0, RL * 0.9, 0, TAU);
    g.stroke();
    g.lineWidth = RL * 0.05;
    g.strokeStyle = chu + '.45)';
    g.beginPath();
    g.arc(0, 0, RL * 0.6, 0, TAU);
    g.stroke();
    // "chữ in" vòng cung trên (to) và dưới (nhỏ)
    g.fillStyle = chu + '.9)';
    function cung(a0, a1, rr, cao, buoc) {
      var a = a0;
      while (a < a1) {
        var n = 2 + Math.floor(rand() * 5);
        for (var i = 0; i < n && a < a1; i++) {
          g.save();
          g.rotate(a + Math.PI / 2);
          var hc = cao * (rand() < 0.3 ? 1.25 : 1);
          g.fillRect(-RL * 0.014, -rr - hc / 2, RL * 0.028, hc);
          g.restore();
          a += buoc;
        }
        a += buoc * 1.6;
      }
    }
    cung(-Math.PI * 0.82, -Math.PI * 0.18, RL * 0.76, RL * 0.085, 0.07);
    cung(Math.PI * 0.3, Math.PI * 0.7, RL * 0.77, RL * 0.06, 0.06);
    tim(g, 0, -RL * 0.34, RL * 0.13);
    g.fillRect(-RL * 0.26, RL * 0.27, RL * 0.52, RL * 0.035);
    g.fillRect(-RL * 0.15, RL * 0.36, RL * 0.3, RL * 0.03);
    // lỗ trục kim loại
    var tr = g.createRadialGradient(-RL * 0.02, -RL * 0.02, 0, 0, 0, RL * 0.075);
    tr.addColorStop(0, '#fff2cc');
    tr.addColorStop(0.5, '#c9a250');
    tr.addColorStop(1, '#3a2a12');
    g.fillStyle = tr;
    g.beginPath();
    g.arc(0, 0, RL * 0.075, 0, TAU);
    g.fill();
    // ánh bóng giấy
    var bg = g.createRadialGradient(-RL * 0.4, -RL * 0.45, 0, -RL * 0.4, -RL * 0.45, RL * 1.1);
    bg.addColorStop(0, 'rgba(255, 255, 255, .16)');
    bg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = bg;
    g.beginPath();
    g.arc(0, 0, RL, 0, TAU);
    g.fill();
    return c;
  }

  /** Nhãn "đã quay trung bình" — thứ mắt thấy khi đĩa quay vút (vòng màu nhoè). */
  function buildNhanNhoe(nhan) {
    var RL = nhan.width / 2;
    var c = E.makeCanvas(RL * 2, RL * 2);
    var g = c.getContext('2d');
    var N = 40;
    for (var i = 0; i < N; i++) {
      g.save();
      g.globalAlpha = 1 / (i + 1);
      g.translate(RL, RL);
      g.rotate(i / N * TAU);
      g.drawImage(nhan, -RL, -RL);
      g.restore();
    }
    return c;
  }

  /* ── nốt nhạc vẽ bằng path (đơn vị: thân nốt cao ~1.35) ─────────────────────────────────────── */
  function pathNot(g, loai) {
    function dau(x, y) {
      g.save();
      g.translate(x, y);
      g.rotate(-0.38);
      g.beginPath();
      g.ellipse(0, 0, 0.3, 0.205, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    if (loai === 0) {
      dau(0, 0);
      g.fillRect(0.215, -1.15, 0.075, 1.12);
      g.beginPath();
      g.moveTo(0.215, -1.17);
      g.bezierCurveTo(0.3, -0.88, 0.74, -0.86, 0.6, -0.36);
      g.bezierCurveTo(0.63, -0.68, 0.42, -0.8, 0.29, -0.84);
      g.closePath();
      g.fill();
    } else {
      dau(0, 0);
      dau(0.78, -0.2);
      g.fillRect(0.215, -1.15, 0.075, 1.12);
      g.fillRect(0.995, -1.35, 0.075, 1.12);
      g.beginPath();
      g.moveTo(0.215, -1.17);
      g.lineTo(1.07, -1.37);
      g.lineTo(1.07, -1.15);
      g.lineTo(0.215, -0.95);
      g.closePath();
      g.fill();
    }
  }

  function buildNot(NS, loai) {
    var S = Math.ceil(NS * 2);
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var don = NS / 1.45;
    g.translate(S / 2, S / 2);
    g.scale(don, don);
    g.translate(loai === 0 ? -0.22 : -0.37, loai === 0 ? 0.48 : 0.58);
    var gr = g.createLinearGradient(0, -1.4, 0, 0.25);
    gr.addColorStop(0, '#fff3c4');
    gr.addColorStop(0.45, '#f2c25a');
    gr.addColorStop(1, '#b37a22');
    g.fillStyle = gr;
    g.shadowColor = 'rgba(255, 190, 80, .95)';
    g.shadowBlur = NS * 0.22;
    pathNot(g, loai);
    g.shadowBlur = NS * 0.08;
    pathNot(g, loai);
    return c;
  }

  function buildSao(R) {
    R = Math.max(3, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.12, 'rgba(255, 226, 150, .6)');
    q.addColorStop(0.4, 'rgba(255, 190, 90, .14)');
    q.addColorStop(1, 'rgba(255, 190, 90, 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 240, 200, 0)');
      lg.addColorStop(0.5, 'rgba(255, 246, 220, .85)');
      lg.addColorStop(1, 'rgba(255, 240, 200, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.035, R - d[1] * R - d[0] * R * 0.035,
        d[0] * R * 2 + d[1] * R * 0.07, d[1] * R * 2 + d[0] * R * 0.07);
    });
    return c;
  }

  /* ── bố cục từng khổ ────────────────────────────────────────────────────────────────────────── */
  function geo(s) {
    var w = s.w;
    var h = s.h;
    if (s.portrait) {
      return {
        tt: { cx: w * 0.5, cy: h * 0.905, R: w * 0.4, k: 0.36 },
        mat: h * 0.965,                       // mép trên mặt tủ
        hop: { x0: w * 0.72, x1: w * 1.02, y0: h * 0.205, y1: h * 0.262 },
        loa: { N: [w * 0.85, h * 0.205], C: [w * 0.95, h * 0.12], M: [w * 0.68, h * 0.09], r0: w * 0.018, r1: h * 0.07 },
        ke: { x0: -w * 0.02, x1: w * 0.38, y: h * 0.262, cao: h * 0.075 },
        den: { x: w * 0.2, y: h * 0.085, r: w * 0.085 },
        giant: { R: w * 0.6, k: 0.7 }
      };
    }
    return {
      tt: { cx: w * 0.2, cy: h * 0.885, R: w * 0.19, k: 0.36 },
      mat: h * 0.93,
      hop: { x0: w * 0.8, x1: w * 1.01, y0: h * 0.8, y1: h * 1.02 },
      loa: { N: [w * 0.9, h * 0.8], C: [w * 0.975, h * 0.52], M: [w * 0.865, h * 0.32], r0: h * 0.02, r1: h * 0.17 },
      ke: { x0: -w * 0.01, x1: w * 0.165, y: h * 0.5, cao: h * 0.14 },
      den: { x: w * 0.085, y: h * 0.14, r: w * 0.045 },
      giant: { R: w * 0.44, k: 0.56 }
    };
  }

  /* ── tường + đồ đạc tĩnh cho một bộ màu ─────────────────────────────────────────────────────── */
  function buildPhong(s, G, bo, tex) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;
    var j;
    // tường
    var tg = g.createLinearGradient(0, 0, 0, h);
    tg.addColorStop(0, '#20140d');
    tg.addColorStop(0.55, '#2b1b11');
    tg.addColorStop(1, '#1b110a');
    g.fillStyle = tg;
    g.fillRect(0, 0, w, h);
    // sọc đứng mờ
    var SS = u * 7;
    g.fillStyle = 'rgba(255, 214, 150, .022)';
    for (var x = 0; x < w; x += SS * 2) g.fillRect(x, 0, SS, h);
    // hoa văn atomic: lưới thoi + sao nguyên tử ở nút
    var S = u * 11;
    var hoa = 'rgba(' + bo.hoa + ', ';
    g.lineCap = 'round';
    for (j = -1; j * S * 0.87 < h + S; j++) {
      for (i = -1; i * S < w + S; i++) {
        var nx = i * S + (j % 2 ? S / 2 : 0);
        var ny = j * S * 0.87;
        g.strokeStyle = hoa + '.075)';
        g.lineWidth = Math.max(1, u * 0.13);
        g.beginPath();
        for (var a = 0; a < 4; a++) {
          var an = a * Math.PI / 4;
          var L = S * (a % 2 ? 0.1 : 0.17);
          g.moveTo(nx - Math.cos(an) * L, ny - Math.sin(an) * L);
          g.lineTo(nx + Math.cos(an) * L, ny + Math.sin(an) * L);
        }
        g.stroke();
        g.fillStyle = 'rgba(240, 196, 110, .1)';
        g.beginPath();
        g.arc(nx, ny, S * 0.035, 0, TAU);
        g.fill();
        // thoi nhỏ ở giữa hai nút
        var mx = nx + S / 2;
        var my = ny + S * 0.435;
        g.strokeStyle = 'rgba(240, 196, 110, .05)';
        g.beginPath();
        g.moveTo(mx, my - S * 0.12);
        g.lineTo(mx + S * 0.07, my);
        g.lineTo(mx, my + S * 0.12);
        g.lineTo(mx - S * 0.07, my);
        g.closePath();
        g.stroke();
      }
    }
    // tối dần xuống chân tường + hai mép
    var tt = g.createLinearGradient(0, h * 0.55, 0, h);
    tt.addColorStop(0, 'rgba(12, 7, 4, 0)');
    tt.addColorStop(1, 'rgba(12, 7, 4, .55)');
    g.fillStyle = tt;
    g.fillRect(0, 0, w, h);

    // quầng đèn ấm (theo màu nhấn)
    var D = G.den;
    var qd = g.createRadialGradient(D.x, D.y + D.r, 0, D.x, D.y + D.r, Math.max(w, h) * 0.55);
    qd.addColorStop(0, 'rgba(' + bo.den + ', .3)');
    qd.addColorStop(0.3, 'rgba(' + bo.den + ', .1)');
    qd.addColorStop(1, 'rgba(' + bo.den + ', 0)');
    g.fillStyle = qd;
    g.fillRect(0, 0, w, h);
    // quầng ấm phía loa kèn
    var M = G.loa.M;
    var ql = g.createRadialGradient(M[0], M[1], 0, M[0], M[1], Math.max(w, h) * 0.3);
    ql.addColorStop(0, 'rgba(' + bo.den + ', .12)');
    ql.addColorStop(1, 'rgba(' + bo.den + ', 0)');
    g.fillStyle = ql;
    g.fillRect(0, 0, w, h);

    // mặt tủ gỗ
    g.drawImage(tex.go, 0, G.mat, w, h - G.mat + 2);
    var mt = g.createLinearGradient(0, G.mat, 0, h);
    mt.addColorStop(0, 'rgba(255, 210, 150, .18)');
    mt.addColorStop(0.08, 'rgba(0, 0, 0, 0)');
    mt.addColorStop(1, 'rgba(0, 0, 0, .45)');
    g.fillStyle = mt;
    g.fillRect(0, G.mat, w, h - G.mat);
    g.fillStyle = 'rgba(214, 168, 90, .55)';
    g.fillRect(0, G.mat, w, Math.max(1, u * 0.18));
    var bong = g.createLinearGradient(0, G.mat - u * 3, 0, G.mat);
    bong.addColorStop(0, 'rgba(0, 0, 0, 0)');
    bong.addColorStop(1, 'rgba(0, 0, 0, .35)');
    g.fillStyle = bong;
    g.fillRect(0, G.mat - u * 3, w, u * 3);

    veKe(g, G, s, tex);
    veDen(g, G, bo, u);
    veLoa(g, G, s, tex);
    veMayHat(g, G, s, tex);
    return c;
  }

  function veKe(g, G, s, tex) {
    var K = G.ke;
    var u = s.u;
    var rand = E.mulberry32(77);
    var x = K.x0 + u * 0.6;
    // hàng bìa đĩa dựng nghiêng nhẹ
    var lan = 0;
    while (x < K.x1 - K.cao * 0.95) {
      var day = u * (0.45 + rand() * 0.55);
      var cao = K.cao * (0.88 + rand() * 0.1);
      var nghieng = lan > 9 && rand() < 0.35 ? 0.08 + rand() * 0.06 : 0;
      g.save();
      g.translate(x, K.y);
      g.rotate(nghieng);
      var mau = GAY[Math.floor(rand() * GAY.length)];
      g.fillStyle = mau;
      g.fillRect(0, -cao, day, cao);
      var sg = g.createLinearGradient(0, 0, day, 0);
      sg.addColorStop(0, 'rgba(0, 0, 0, .45)');
      sg.addColorStop(0.4, 'rgba(255, 240, 210, .08)');
      sg.addColorStop(1, 'rgba(0, 0, 0, .5)');
      g.fillStyle = sg;
      g.fillRect(0, -cao, day, cao);
      if (rand() < 0.5) {
        g.fillStyle = 'rgba(255, 236, 200, .35)';
        g.fillRect(day * 0.3, -cao * 0.8, day * 0.4, cao * 0.25);
      }
      g.restore();
      x += day + u * 0.05 + nghieng * cao;
      lan++;
    }
    // một bìa đĩa quay mặt ra, đĩa thò nửa vành
    var bw = K.cao * 0.92;
    var bx = K.x1 - bw - u * 0.3;
    g.save();
    g.translate(bx + bw / 2, K.y - bw / 2);
    g.rotate(-0.06);
    g.drawImage(tex.diaNho, -bw * 0.05, -bw * 0.45, bw * 0.9, bw * 0.9);
    var bia = g.createLinearGradient(-bw / 2, -bw / 2, bw / 2, bw / 2);
    bia.addColorStop(0, '#e7c873');
    bia.addColorStop(1, '#a8722a');
    g.fillStyle = bia;
    g.fillRect(-bw / 2, -bw / 2, bw * 0.78, bw);
    g.fillStyle = 'rgba(130, 36, 40, .9)';
    g.beginPath();
    g.arc(-bw * 0.12, -bw * 0.06, bw * 0.24, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(48, 92, 86, .9)';
    g.beginPath();
    g.arc(bw * 0.06, bw * 0.12, bw * 0.15, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255, 244, 220, .8)';
    g.fillRect(-bw * 0.42, bw * 0.34, bw * 0.4, bw * 0.03);
    g.fillRect(-bw * 0.42, bw * 0.4, bw * 0.25, bw * 0.025);
    g.restore();
    // tấm kệ
    var kd = u * 1.1;
    g.drawImage(tex.goSang, K.x0, K.y, K.x1 - K.x0, kd);
    g.fillStyle = 'rgba(214, 168, 90, .5)';
    g.fillRect(K.x0, K.y, K.x1 - K.x0, Math.max(1, u * 0.14));
    var kb = g.createLinearGradient(0, K.y + kd, 0, K.y + kd + u * 2.5);
    kb.addColorStop(0, 'rgba(0, 0, 0, .45)');
    kb.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = kb;
    g.fillRect(K.x0, K.y + kd, K.x1 - K.x0, u * 2.5);
  }

  function veDen(g, G, bo, u) {
    var D = G.den;
    // dây
    g.strokeStyle = 'rgba(20, 12, 6, .9)';
    g.lineWidth = Math.max(1, u * 0.18);
    g.beginPath();
    g.moveTo(D.x, 0);
    g.lineTo(D.x, D.y - D.r * 0.55);
    g.stroke();
    // chao hình nón đồng thau
    var cg = g.createLinearGradient(D.x - D.r, 0, D.x + D.r, 0);
    cg.addColorStop(0, '#5a3a12');
    cg.addColorStop(0.35, '#f2d48a');
    cg.addColorStop(0.55, '#c99838');
    cg.addColorStop(1, '#3e270b');
    g.fillStyle = cg;
    g.beginPath();
    g.moveTo(D.x - D.r * 0.18, D.y - D.r * 0.6);
    g.lineTo(D.x + D.r * 0.18, D.y - D.r * 0.6);
    g.lineTo(D.x + D.r, D.y + D.r * 0.35);
    g.lineTo(D.x - D.r, D.y + D.r * 0.35);
    g.closePath();
    g.fill();
    // miệng chao sáng
    var mg = g.createRadialGradient(D.x, D.y + D.r * 0.35, 0, D.x, D.y + D.r * 0.35, D.r);
    mg.addColorStop(0, 'rgba(255, 250, 225, 1)');
    mg.addColorStop(0.5, 'rgba(' + bo.den + ', .9)');
    mg.addColorStop(1, 'rgba(' + bo.den + ', .4)');
    g.fillStyle = mg;
    g.beginPath();
    g.ellipse(D.x, D.y + D.r * 0.35, D.r, D.r * 0.18, 0, 0, TAU);
    g.fill();
    // nón sáng mờ toả xuống
    var ng = g.createLinearGradient(0, D.y, 0, D.y + D.r * 9);
    ng.addColorStop(0, 'rgba(' + bo.den + ', .13)');
    ng.addColorStop(1, 'rgba(' + bo.den + ', 0)');
    g.fillStyle = ng;
    g.beginPath();
    g.moveTo(D.x - D.r * 0.95, D.y + D.r * 0.4);
    g.lineTo(D.x + D.r * 0.95, D.y + D.r * 0.4);
    g.lineTo(D.x + D.r * 3.6, D.y + D.r * 9);
    g.lineTo(D.x - D.r * 3.6, D.y + D.r * 9);
    g.closePath();
    g.fill();
  }

  /** Loa kèn gramophone: thân ống loe chồng nhiều elip dọc đường cong bậc hai, miệng loe có rãnh múi + vành sáng. */
  function veLoa(g, G, s, tex) {
    var L = G.loa;
    var H0 = G.hop;
    var u = s.u;
    // hộp gỗ
    g.drawImage(tex.goSang, H0.x0, H0.y0, H0.x1 - H0.x0, H0.y1 - H0.y0);
    var hg = g.createLinearGradient(0, H0.y0, 0, H0.y1);
    hg.addColorStop(0, 'rgba(255, 220, 160, .18)');
    hg.addColorStop(0.1, 'rgba(0, 0, 0, 0)');
    hg.addColorStop(1, 'rgba(0, 0, 0, .4)');
    g.fillStyle = hg;
    g.fillRect(H0.x0, H0.y0, H0.x1 - H0.x0, H0.y1 - H0.y0);
    g.strokeStyle = 'rgba(214, 168, 90, .6)';
    g.lineWidth = Math.max(1, u * 0.2);
    g.strokeRect(H0.x0 + u * 0.6, H0.y0 + u * 0.6, H0.x1 - H0.x0 - u * 1.2, H0.y1 - H0.y0 - u * 1.2);
    // ống loe
    var N = L.N;
    var C = L.C;
    var M = L.M;
    var SO = 90;
    for (var i = 0; i <= SO; i++) {
      var f = i / SO;
      var a = (1 - f) * (1 - f);
      var b = 2 * (1 - f) * f;
      var cc = f * f;
      var x = a * N[0] + b * C[0] + cc * M[0];
      var y = a * N[1] + b * C[1] + cc * M[1];
      var dx = 2 * (1 - f) * (C[0] - N[0]) + 2 * f * (M[0] - C[0]);
      var dy = 2 * (1 - f) * (C[1] - N[1]) + 2 * f * (M[1] - C[1]);
      var ang = Math.atan2(dy, dx);
      var r = L.r0 + (L.r1 - L.r0) * Math.pow(f, 3.4);
      var asp = 0.28 + 0.3 * f;
      g.save();
      g.translate(x, y);
      g.rotate(ang);
      var bg = g.createLinearGradient(0, -r, 0, r);
      bg.addColorStop(0, '#3c260a');
      bg.addColorStop(0.28, '#f6dc94');
      bg.addColorStop(0.42, '#d7a648');
      bg.addColorStop(0.8, '#7a5216');
      bg.addColorStop(1, '#2e1d07');
      g.fillStyle = bg;
      g.beginPath();
      g.ellipse(0, 0, Math.max(0.5, r * asp), r, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    // miệng loa
    var dxm = 2 * (M[0] - C[0]);
    var dym = 2 * (M[1] - C[1]);
    var am = Math.atan2(dym, dxm);
    var R1 = L.r1;
    g.save();
    g.translate(M[0], M[1]);
    g.rotate(am);
    var aspM = 0.58;
    var trong = g.createRadialGradient(-R1 * aspM * 0.2, 0, 0, 0, 0, R1);
    trong.addColorStop(0, '#120b04');
    trong.addColorStop(0.35, '#3a2509');
    trong.addColorStop(0.8, '#a87a2c');
    trong.addColorStop(1, '#e9c672');
    g.fillStyle = trong;
    g.beginPath();
    g.ellipse(0, 0, R1 * aspM, R1, 0, 0, TAU);
    g.fill();
    // rãnh múi hội tụ về họng
    g.strokeStyle = 'rgba(40, 24, 6, .45)';
    g.lineWidth = Math.max(1, u * 0.12);
    for (var k = 0; k < 10; k++) {
      var aa = k / 10 * TAU;
      g.beginPath();
      g.moveTo(Math.cos(aa) * R1 * aspM * 0.18 - R1 * aspM * 0.15, Math.sin(aa) * R1 * 0.18);
      g.lineTo(Math.cos(aa) * R1 * aspM * 0.97, Math.sin(aa) * R1 * 0.97);
      g.stroke();
    }
    g.strokeStyle = 'rgba(255, 236, 180, .85)';
    g.lineWidth = Math.max(1, u * 0.35);
    g.beginPath();
    g.ellipse(0, 0, R1 * aspM, R1, 0, 0, TAU);
    g.stroke();
    g.restore();
  }

  /** Máy hát nền: đế gỗ, mâm, đĩa (sprite dựng sẵn + dải phản chiếu). Nhãn + cần kim vẽ từng khung. */
  function veMayHat(g, G, s, tex) {
    var T = G.tt;
    var R = T.R;
    var k = T.k;
    var u = s.u;
    var x0 = T.cx - R * 1.3;
    var x1 = T.cx + R * 1.42;
    var y0 = T.cy - R * 1.16 * k;
    var y1 = T.cy + R * 1.16 * k;
    var day = R * 0.3;
    // bóng đổ
    g.fillStyle = 'rgba(0, 0, 0, .4)';
    g.fillRect(x0 + u, y0 + u, x1 - x0, y1 - y0 + day);
    // mặt trước
    g.drawImage(tex.go, x0, y1, x1 - x0, day);
    g.fillStyle = 'rgba(0, 0, 0, .35)';
    g.fillRect(x0, y1, x1 - x0, day);
    // mặt trên
    g.drawImage(tex.goSang, x0, y0, x1 - x0, y1 - y0);
    var mg = g.createLinearGradient(0, y0, 0, y1);
    mg.addColorStop(0, 'rgba(0, 0, 0, .25)');
    mg.addColorStop(1, 'rgba(255, 220, 170, .06)');
    g.fillStyle = mg;
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    // viền đồng
    g.fillStyle = 'rgba(226, 182, 100, .75)';
    g.fillRect(x0, y1 - Math.max(1, u * 0.12), x1 - x0, Math.max(1, u * 0.3));
    g.strokeStyle = 'rgba(226, 182, 100, .4)';
    g.lineWidth = Math.max(1, u * 0.12);
    g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    // núm vặn
    for (var i = 0; i < 2; i++) {
      var nx = T.cx + R * (1.12 + i * 0.18);
      var ny = T.cy + R * 0.85 * k;
      var ng = g.createRadialGradient(nx - R * 0.02, ny - R * 0.02, 0, nx, ny, R * 0.06);
      ng.addColorStop(0, '#fff0c0');
      ng.addColorStop(0.5, '#c9973c');
      ng.addColorStop(1, '#3a250a');
      g.fillStyle = ng;
      g.beginPath();
      g.ellipse(nx, ny, R * 0.06, R * 0.06 * k * 1.6, 0, 0, TAU);
      g.fill();
    }
    // mâm (viền kim loại hơi to hơn đĩa) + bóng
    g.fillStyle = 'rgba(0, 0, 0, .5)';
    g.beginPath();
    g.ellipse(T.cx, T.cy + R * 0.05, R * 1.05, R * 1.05 * k, 0, 0, TAU);
    g.fill();
    var vg = g.createLinearGradient(T.cx - R, 0, T.cx + R, 0);
    vg.addColorStop(0, '#4a3c2c');
    vg.addColorStop(0.4, '#d8c49a');
    vg.addColorStop(0.6, '#8a7656');
    vg.addColorStop(1, '#2c2218');
    g.fillStyle = vg;
    g.beginPath();
    g.ellipse(T.cx, T.cy + R * 0.025, R * 1.03, R * 1.03 * k, 0, 0, TAU);
    g.fill();
    // đĩa
    g.save();
    g.translate(T.cx, T.cy);
    g.scale(1, k);
    g.drawImage(tex.dia, -R, -R, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    g.rotate(0.55);
    g.globalAlpha = 0.85;
    g.drawImage(tex.bong, -R, -R, R * 2, R * 2);
    g.restore();
  }

  /* ── cần kim: vẽ theo phép chiếu pj(px, py, cao) của mặt đĩa ─────────────────────────────────── */
  var CAN_P = [0.98, -0.72];   // trụ xoay (theo R, toạ độ mặt đĩa)
  var CAN_N = [0.4, 0.62];     // đầu kim lúc đặt lên đĩa (bán kính ~0.74 R)
  var CAN_GOC = Math.atan2(CAN_N[1] - CAN_P[1], CAN_N[0] - CAN_P[0]);
  var CAN_DAI = Math.sqrt(Math.pow(CAN_N[0] - CAN_P[0], 2) + Math.pow(CAN_N[1] - CAN_P[1], 2));

  /** lech = góc xoay thêm ra ngoài (rad), cao = độ nhấc khỏi mặt đĩa (px). Trả toạ độ màn của mũi kim. */
  function veCan(ctx, pj, R, lech, cao, an) {
    var P = [CAN_P[0] * R, CAN_P[1] * R];
    var goc = CAN_GOC + lech;
    var Lc = CAN_DAI * R;
    var cs = Math.cos(goc);
    var sn = Math.sin(goc);
    var Hd = [P[0] + cs * Lc * 0.86, P[1] + sn * Lc * 0.86];
    var Nk = [P[0] + cs * Lc, P[1] + sn * Lc];
    var Cw = [P[0] - cs * R * 0.26, P[1] - sn * R * 0.26];
    var lw = R * 0.032;
    var mui = pj(Nk[0], Nk[1], cao);
    if (an < 0.01) return mui;
    ctx.save();
    ctx.globalAlpha = an;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // bóng trên mặt đĩa (lệch xa hơn khi kim nhấc cao)
    var s0 = pj(P[0], P[1], 0);
    var s1 = pj(Nk[0], Nk[1], 0);
    var lb = lw * 1.2 + cao * 0.25;
    ctx.strokeStyle = 'rgba(0, 0, 0, .32)';
    ctx.lineWidth = lw * 1.6;
    ctx.beginPath();
    ctx.moveTo(s0[0] + lb, s0[1] + lb);
    ctx.lineTo(s1[0] + lb, s1[1] + lb);
    ctx.stroke();
    // đế trụ xoay
    var pv = pj(P[0], P[1], 0);
    var e1 = pj(P[0] + R * 0.11, P[1], 0);
    var e2 = pj(P[0], P[1] + R * 0.11, 0);
    ctx.save();
    ctx.transform(e1[0] - pv[0], e1[1] - pv[1], e2[0] - pv[0], e2[1] - pv[1], pv[0], pv[1]);
    var dg = ctx.createRadialGradient(-0.3, -0.3, 0, 0, 0, 1);
    dg.addColorStop(0, '#7a5c34');
    dg.addColorStop(0.8, '#2a1c0c');
    dg.addColorStop(1, '#c9a050');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    ctx.restore();
    var pt = pj(P[0], P[1], R * 0.1);
    var a = pj(P[0], P[1], R * 0.1 + cao * 0.3);
    var hdp = pj(Hd[0], Hd[1], R * 0.04 + cao);
    var nkp = pj(Nk[0], Nk[1], R * 0.02 + cao);
    var c = pj(Cw[0], Cw[1], R * 0.1 + cao * 0.3);
    var nx = -(hdp[1] - a[1]);
    var ny = hdp[0] - a[0];
    var nl = Math.sqrt(nx * nx + ny * ny) || 1;
    nx /= nl;
    ny /= nl;
    var bg = ctx.createLinearGradient(a[0] - nx * lw, a[1] - ny * lw, a[0] + nx * lw, a[1] + ny * lw);
    bg.addColorStop(0, '#4a3010');
    bg.addColorStop(0.4, '#fbe3a0');
    bg.addColorStop(0.62, '#c9963e');
    bg.addColorStop(1, '#3c270b');
    ctx.strokeStyle = bg;
    ctx.lineWidth = lw * 2.2;
    ctx.beginPath();
    ctx.moveTo(pv[0], pv[1]);
    ctx.lineTo(pt[0], pt[1]);
    ctx.stroke();
    // ống cần: thẳng tới gần đầu rồi gập nhẹ vào đầu kim (dáng chữ J)
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(c[0], c[1]);
    ctx.lineTo(hdp[0], hdp[1]);
    ctx.stroke();
    // đối trọng (trụ ngắn)
    ctx.lineWidth = lw * 3.2;
    ctx.lineCap = 'butt';
    var cl = Math.sqrt((c[0] - a[0]) * (c[0] - a[0]) + (c[1] - a[1]) * (c[1] - a[1])) || 1;
    var dx0 = (c[0] - a[0]) / cl;
    var dy0 = (c[1] - a[1]) / cl;
    ctx.beginPath();
    ctx.moveTo(c[0] - dx0 * lw * 2, c[1] - dy0 * lw * 2);
    ctx.lineTo(c[0] + dx0 * lw * 2.5, c[1] + dy0 * lw * 2.5);
    ctx.stroke();
    // trụ xoay: mũ đồng
    var mg = ctx.createRadialGradient(a[0] - lw * 0.6, a[1] - lw * 0.6, 0, a[0], a[1], lw * 1.8);
    mg.addColorStop(0, '#fff2c4');
    mg.addColorStop(0.5, '#c99a44');
    mg.addColorStop(1, '#4a3010');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(a[0], a[1], lw * 1.8, 0, TAU);
    ctx.fill();
    // đầu kim: vỏ đồng thuôn + hộp kim đen + móc nhấc
    var dx = nkp[0] - hdp[0];
    var dy = nkp[1] - hdp[1];
    var dl = Math.sqrt(dx * dx + dy * dy) || 1;
    ctx.save();
    ctx.translate(hdp[0], hdp[1]);
    ctx.rotate(Math.atan2(dy, dx));
    var sg = ctx.createLinearGradient(0, -lw * 1.3, 0, lw * 1.3);
    sg.addColorStop(0, '#fbe6a8');
    sg.addColorStop(0.5, '#c8963e');
    sg.addColorStop(1, '#4a3010');
    ctx.fillStyle = '#16100a';
    ctx.fillRect(dl * 0.25, -lw * 0.75, dl * 0.6, lw * 1.5);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-lw * 0.4, -lw * 0.55);
    ctx.lineTo(dl * 1.05, -lw * 1.25);
    ctx.lineTo(dl * 1.12, lw * 1.0);
    ctx.lineTo(-lw * 0.4, lw * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8c878';
    ctx.lineWidth = lw * 0.35;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dl * 0.95, lw * 0.9);
    ctx.lineTo(dl * 1.0, lw * 2.4);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return mui;
  }

  /* ── chuyển cảnh: vị trí + độ nghiêng của đĩa khổng lồ ở q giây sau mốc (nhịp gốc) ──────────── */
  function viTri(s, q, chieu) {
    var Gg = s.G.giant;
    var vao = E.smooth(q / VAO);
    var ra = E.smooth((q - RA[0]) / (RA[1] - RA[0]));
    var Dx = s.w * 0.5 + Gg.R * 1.18;
    return {
      x: s.w * 0.5 - chieu * Dx * (1 - vao) + chieu * Dx * 1.04 * ra,
      y: s.h * 0.5 + s.h * 0.1 * (1 - vao) - s.h * 0.08 * ra,
      k: Gg.k - 0.3 * (1 - vao) - 0.26 * ra,
      rot: chieu * (-0.1 - 0.3 * (1 - vao) + 0.34 * ra),
      R: Gg.R
    };
  }

  /** Góc quay của đĩa khổng lồ (tích phân tốc độ — không cộng dồn qua khung). */
  function gocQuay(q) {
    var w0 = RPM * 1.4;
    var D = QUAY[1] - QUAY[0];
    var x = E.clamp01((q - QUAY[0]) / D);
    var F = x * x * x - x * x * x * x / 2;
    return w0 * q + (W_MAX - w0) * (D * F + Math.max(0, q - QUAY[1]));
  }

  function tocDo(q) {
    return E.smooth((q - QUAY[0]) / (QUAY[1] - QUAY[0]));
  }

  function chieuCua(g) {
    return g % 2 ? 1 : -1;
  }

  E.define('vinyl', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;
      var G = geo(s);
      s.G = G;

      var RS = Math.min(720, Math.ceil(Math.max(G.giant.R, G.tt.R)));
      var RL = Math.round(RS * 0.34);
      var tex = {
        dia: buildDia(RS, RL),
        bong: buildBong(RS, RL),
        go: buildGo(Math.max(120, Math.round(w / 4)), Math.max(20, Math.round(h / 16)), 3, 0),
        goSang: buildGo(Math.max(120, Math.round(w / 4)), Math.max(20, Math.round(h / 16)), 11, 0.35)
      };
      tex.diaNho = tex.dia;
      s.tex = tex;
      s.RS = RS;
      s.RL = RL;
      s.xoay = buildXoay(RS, RL, rand);
      s.nhan = BO.map(function (bo) { return buildNhan(RL, bo, E.mulberry32(41)); });
      s.nhanNhoe = s.nhan.map(buildNhanNhoe);
      s.phong = BO.map(function (bo) { return buildPhong(s, G, bo, tex); });

      var NS = Math.max(12, Math.round(u * 5));
      s.not = [buildNot(NS, 0), buildNot(NS, 1)];
      s.NS = NS;
      s.sao = buildSao(Math.max(6, u * 1.6));
      s.quang = BO.map(function (bo) {
        return E.glow(Math.max(16, Math.round(RL * 1.3)), [[0, 'rgba(' + bo.den + ', .9)'], [0.4, 'rgba(' + bo.den + ', .3)'], [1, 'rgba(' + bo.den + ', 0)']]);
      });
      s.bongDen = E.glow(64, [[0, 'rgba(0, 0, 0, .75)'], [0.6, 'rgba(0, 0, 0, .35)'], [1, 'rgba(0, 0, 0, 0)']]);

      /** Mức "được phép sáng" ở (x, y): ~0.12 giữa vùng chữ, 1 ở ngoài. */
      var bx = s.portrait ? 0.42 : 0.3;
      var by = s.portrait ? 0.22 : 0.28;
      s.mask = function (x, y) {
        var dx = (x / w - 0.5) / bx;
        var dy = (y / h - 0.5) / by;
        return 0.12 + 0.88 * E.smooth((Math.sqrt(dx * dx + dy * dy) - 0.75) / 0.5);
      };

      // nốt nhạc mờ trôi lơ lửng (nền)
      var lo = [];
      for (i = 0; i < Math.round(14 * day); i++) {
        var xx;
        var thu = 0;
        do {
          xx = rand() * w;
          thu++;
        } while (thu < 20 && s.mask(xx, h * 0.5) < 0.5);
        lo.push({ x: xx, y0: rand(), sp: 0.018 + rand() * 0.02, pha: rand() * TAU, to: 0.45 + rand() * 0.4, loai: rand() < 0.6 ? 0 : 1, lac: 0.4 + rand() * 0.5 });
      }
      s.loLung = lo;

      // bụi lấp lánh trong nón đèn
      var bui = [];
      for (i = 0; i < Math.round(26 * day); i++) {
        bui.push({ fx: rand() * 2 - 1, fy: rand(), sp: 0.01 + rand() * 0.02, pha: rand() * TAU, nh: 0.6 + rand() * 1.4 });
      }
      s.bui = bui;

      // nốt nhạc bung (dùng chung cho mọi mốc, mỗi mốc xoay góc khác qua hash)
      var nb = [];
      var SO = Math.min(110, Math.round(62 * day));
      for (i = 0; i < SO; i++) {
        var f = rand();
        nb.push({
          t0: NOT0 + Math.pow(f, 1.3) * (NOT1 - NOT0),
          a0: rand() * TAU,
          xoan: (rand() < 0.5 ? -1 : 1) * (0.8 + rand() * 1.6),
          xa: 0.45 + Math.pow(rand(), 0.7) * 0.85,
          song: 1.35 + rand() * 0.6,
          to: 0.55 + Math.pow(rand(), 1.5) * 1.1,
          loai: rand() < 0.55 ? 0 : 1,
          pha: rand() * TAU,
          lac: (rand() - 0.5) * 1.2,
          len: 0.05 + rand() * 0.12
        });
      }
      s.notBung = nb;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var G = s.G;
      var i;
      var j;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var no = Math.min(1, s.burst);
      var diag = Math.sqrt(w * w + h * h);

      /* ── nền: bộ màu trước mốc sớm nhất còn đang đổi, rồi phủ dần bộ màu từng mốc sau ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < DOI[1]) {
          dau = i;
          break;
        }
      }
      var lop = [{ p: (goc + dau) % 3, a: 1 }];
      for (i = dau; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 <= DOI[0]) continue;
        lop.push({ p: (goc + i + 1) % 3, a: E.smooth((q0 - DOI[0]) / (DOI[1] - DOI[0])) });
      }
      for (i = 0; i < lop.length; i++) {
        ctx.globalAlpha = lop[i].a;
        ctx.drawImage(s.phong[lop[i].p], 0, 0);
      }
      ctx.globalAlpha = 1;

      /* ── máy hát nền: nhãn quay + vệt sáng rãnh + cần kim ── */
      var T = G.tt;
      var R = T.R;
      var RLn = R * s.RL / s.RS;
      var gq = t * RPM;
      ctx.save();
      ctx.translate(T.cx, T.cy);
      ctx.scale(1, T.k);
      ctx.rotate(gq);
      for (i = 0; i < lop.length; i++) {
        ctx.globalAlpha = lop[i].a;
        ctx.drawImage(s.nhan[lop[i].p], -RLn, -RLn, RLn * 2, RLn * 2);
      }
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.35;
      ctx.drawImage(s.xoay, -R, -R, R * 2, R * 2);
      ctx.restore();
      var kT = T.k;
      var sT = Math.sqrt(1 - kT * kT);
      veCan(ctx, function (px, py, hz) {
        return [T.cx + px, T.cy + py * kT - hz * sT];
      }, R, Math.sin(t * 0.21) * 0.004, 0, 1);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      /* ── vòng sóng âm mờ từ miệng loa ── */
      var L = G.loa;
      var am = Math.atan2(L.M[1] - L.C[1], L.M[0] - L.C[0]);
      ctx.lineWidth = Math.max(1, u * 0.22);
      for (i = 0; i < 3; i++) {
        var ph = (t / 3.2 + i / 3) % 1;
        var rr = L.r1 * (1.05 + ph * 0.9);
        var al = 0.22 * E.smooth(ph / 0.15) * (1 - ph);
        if (al < 0.01) continue;
        ctx.strokeStyle = 'rgba(255, 210, 130, ' + al.toFixed(3) + ')';
        ctx.beginPath();
        ctx.ellipse(L.M[0] + Math.cos(am) * ph * L.r1 * 0.5, L.M[1] + Math.sin(am) * ph * L.r1 * 0.5, rr * 0.58, rr, am, 0, TAU);
        ctx.stroke();
      }

      /* ── bụi lấp lánh trong nón đèn ── */
      var D = G.den;
      var Rs = s.sao.width / 2;
      for (i = 0; i < s.bui.length; i++) {
        var b = s.bui[i];
        var fy = (b.fy + t * b.sp) % 1;
        var yb = D.y + D.r * 0.5 + fy * D.r * 8;
        var xb = D.x + b.fx * (D.r * 0.9 + fy * D.r * 2.6) + Math.sin(t * 0.4 + b.pha) * u;
        var lp = Math.pow(0.5 + 0.5 * Math.sin(t * b.nh + b.pha), 3);
        var ab = lp * 0.55 * E.smooth(fy / 0.1) * E.smooth((1 - fy) / 0.4) * s.mask(xb, yb);
        if (ab < 0.02) continue;
        ctx.globalAlpha = ab;
        var rb = Rs * 0.35;
        ctx.drawImage(s.sao, xb - rb, yb - rb, rb * 2, rb * 2);
      }
      ctx.restore();

      /* ── nốt nhạc mờ trôi lơ lửng ── */
      for (i = 0; i < s.loLung.length; i++) {
        var n = s.loLung[i];
        var fy2 = (n.y0 + t * n.sp) % 1;
        var yn = h * (1.08 - fy2 * 1.16);
        var xn = n.x + Math.sin(t * 0.5 + n.pha) * u * 2.5;
        var an = 0.42 * E.smooth(fy2 / 0.15) * E.smooth((1 - fy2) / 0.15) * s.mask(xn, yn);
        if (an < 0.02) continue;
        var sp = s.not[n.loai];
        var sz = sp.width * n.to * 0.7;
        ctx.save();
        ctx.globalAlpha = an;
        ctx.translate(xn, yn);
        ctx.rotate(Math.sin(t * 0.7 + n.pha) * n.lac * 0.4);
        ctx.drawImage(sp, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }

      /* ── chuyển cảnh ── */
      var toi = 0;
      for (i = 0; i < drops.length; i++) {
        var qq = t - drops[i];
        if (qq > 0 && qq < HET) toi = Math.max(toi, E.smooth(qq / 0.3) * E.smooth((1.25 - qq) / 0.4));
      }
      if (toi > 0.005) {
        ctx.fillStyle = 'rgba(10, 6, 3, ' + (0.4 * toi * no).toFixed(3) + ')';
        ctx.fillRect(0, 0, w, h);
      }

      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0 || q >= HET) continue;
        var gi = goc + i + 1;
        var bo = gi % 3;
        var chieu = chieuCua(gi);
        var V = viTri(s, q, chieu);
        var Rg = V.R;
        var cr = Math.cos(V.rot);
        var sr = Math.sin(V.rot);
        var kk = Math.max(0.05, V.k);
        var sk = Math.sqrt(1 - kk * kk);
        var pj = (function (X, Y, c1, s1, k1, s2) {
          return function (px, py, hz) {
            return [X + c1 * px - s1 * py * k1, Y + s1 * px + c1 * py * k1 - hz * s2];
          };
        })(V.x, V.y, cr, sr, kk, sk);
        var conDia = q < RA[1] + 0.02;
        var vS = tocDo(q);

        // vòng sóng âm (sau đĩa — như toả ra từ vành)
        var V0 = viTri(s, 0.5, chieu);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (j = 0; j < SONG.length; j++) {
          var qs = q - SONG[j];
          if (qs <= 0) continue;
          var rs = Rg * 0.35 + qs * diag * 1.05;
          var as = 0.6 * no * E.smooth(qs / 0.12) * (1 - E.smooth(rs / (diag * 0.75)));
          if (as < 0.01) continue;
          ctx.strokeStyle = 'rgba(255, 196, 96, ' + (as * 0.28).toFixed(3) + ')';
          ctx.lineWidth = u * 2.2;
          ctx.beginPath();
          ctx.ellipse(V0.x, V0.y, rs, rs * 0.8, 0, 0, TAU);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 232, 170, ' + as.toFixed(3) + ')';
          ctx.lineWidth = Math.max(1, u * 0.4);
          ctx.stroke();
        }
        ctx.restore();

        if (conDia) {
          // bóng đổ dưới đĩa
          ctx.save();
          ctx.translate(V.x + Rg * 0.04, V.y + Rg * 0.12 * kk + Rg * 0.06);
          ctx.rotate(V.rot);
          ctx.scale(1, kk);
          ctx.globalAlpha = 0.7;
          ctx.drawImage(s.bongDen, -Rg * 1.12, -Rg * 1.12, Rg * 2.24, Rg * 2.24);
          ctx.restore();
          // bề dày vành đĩa
          ctx.save();
          ctx.translate(V.x, V.y + Rg * 0.022 * sk);
          ctx.rotate(V.rot);
          ctx.scale(1, kk);
          ctx.fillStyle = '#050403';
          ctx.beginPath();
          ctx.arc(0, 0, Rg, 0, TAU);
          ctx.fill();
          ctx.restore();
          // mặt đĩa
          var gq2 = gocQuay(q) * chieu;
          ctx.save();
          ctx.translate(V.x, V.y);
          ctx.rotate(V.rot);
          ctx.scale(1, kk);
          ctx.drawImage(s.tex.dia, -Rg, -Rg, Rg * 2, Rg * 2);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.rotate(0.6 - V.rot * 1.5);
          ctx.globalAlpha = 0.9;
          ctx.drawImage(s.tex.bong, -Rg, -Rg, Rg * 2, Rg * 2);
          ctx.restore();
          // vệt sáng rãnh xoáy — nhân bản nhoè theo tốc độ
          var tr = (1 / 45) * (RPM * 1.4 + (W_MAX - RPM * 1.4) * vS);
          var nb = 1 + Math.round(vS * 5);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (j = 0; j < nb; j++) {
            ctx.save();
            ctx.rotate(gq2 - chieu * tr * j / nb * 1.5);
            ctx.globalAlpha = (0.5 + 0.9 * vS) / nb;
            ctx.drawImage(s.xoay, -Rg, -Rg, Rg * 2, Rg * 2);
            ctx.restore();
          }
          ctx.restore();
          // nhãn: sắc nét → nhoè theo tốc độ
          var RLg = Rg * s.RL / s.RS;
          ctx.save();
          ctx.rotate(gq2);
          ctx.drawImage(s.nhanNhoe[bo], -RLg, -RLg, RLg * 2, RLg * 2);
          var sac = 1 - E.smooth(vS / 0.7);
          if (sac > 0.01) {
            ctx.globalAlpha = sac;
            ctx.drawImage(s.nhan[bo], -RLg, -RLg, RLg * 2, RLg * 2);
          }
          ctx.restore();
          ctx.restore();

          // cần kim lớn: xoay vào, hạ xuống, nhấc lên khi đĩa trượt ra
          var lechC = 0.6 * (1 - E.smooth((q - KIM_VAO[0]) / (KIM_VAO[1] - KIM_VAO[0])));
          var cao = Rg * 0.16 * (1 - E.smooth((q - KIM_HA[0]) / (KIM_HA[1] - KIM_HA[0]))) +
            Rg * 0.14 * E.smooth((q - KIM_NHAC[0]) / (KIM_NHAC[1] - KIM_NHAC[0]));
          var muiKim = veCan(ctx, pj, Rg, lechC, cao, 1);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          // loé lúc kim chạm đĩa (σ 0.1 s)
          var loe = Math.exp(-Math.pow((q - 0.44) / 0.1, 2)) * no;
          if (loe > 0.01) {
            var kp = muiKim;
            var rl = Rs * 2.4;
            ctx.globalAlpha = Math.min(1, loe);
            ctx.drawImage(s.sao, kp[0] - rl, kp[1] - rl, rl * 2, rl * 2);
          }
          // quầng màu nhấn quanh nhãn khi nhạc bung
          var qn = E.smooth((q - 0.4) / 0.18) * (1 - E.smooth((q - 0.72) / 0.25)) * no;
          if (qn > 0.01) {
            var Qg = s.quang[bo];
            var rq = RLg * 1.6 * (0.8 + 0.3 * qn);
            ctx.globalAlpha = qn * 0.7;
            ctx.save();
            ctx.translate(V.x, V.y);
            ctx.rotate(V.rot);
            ctx.scale(1, kk);
            ctx.drawImage(Qg, -rq, -rq, rq * 2, rq * 2);
            ctx.restore();
          }
          ctx.restore();
        }

        /* nốt nhạc vàng bung xoắn ốc */
        var trungTam = 1 - E.smooth((q - 0.7) / 0.24);   // nốt trong vùng chữ mờ hẳn trước ~0.94
        for (j = 0; j < s.notBung.length; j++) {
          var nn = s.notBung[j];
          var tj = nn.t0 + E.hash2(gi, j) * 0.04;
          var qd = q - tj;
          if (qd <= 0) continue;
          var p = qd / nn.song;
          if (p >= 1) continue;
          var O = viTri(s, tj, chieu);
          var ra2 = 1 - Math.pow(1 - p, 2.4);
          var rr2 = Rg * 0.12 + nn.xa * diag * 0.62 * ra2;
          var aa = nn.a0 + E.hash2(gi, j + 500) * TAU + nn.xoan * ra2;
          var xj = O.x + Math.cos(aa) * rr2;
          var yj = O.y + Math.sin(aa) * rr2 * 0.85 - Math.pow(p, 1.5) * nn.len * h;
          var aj = E.smooth(qd / 0.14) * (1 - E.smooth((p - 0.55) / 0.45)) * no;
          var mk = s.mask(xj, yj);
          aj *= mk + (1 - mk) * trungTam;
          if (aj < 0.02 || xj < -s.NS * 2 || xj > w + s.NS * 2 || yj < -s.NS * 2 || yj > h + s.NS * 2) continue;
          var spn = s.not[nn.loai];
          var sz2 = spn.width * nn.to * (0.35 + 0.65 * E.smooth(qd / 0.25));
          ctx.save();
          ctx.globalAlpha = Math.min(1, aj);
          ctx.translate(xj, yj);
          ctx.rotate(nn.lac + Math.sin(qd * 4 + nn.pha) * 0.35);
          ctx.drawImage(spn, -sz2 / 2, -sz2 / 2, sz2, sz2);
          ctx.restore();
          var lap = Math.pow(0.5 + 0.5 * Math.sin(qd * 7 + nn.pha * 3), 6);
          if (lap > 0.05) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = Math.min(1, aj * lap);
            var rsao = Rs * (0.6 + nn.to * 0.5);
            ctx.drawImage(s.sao, xj - rsao + sz2 * 0.12, yj - rsao - sz2 * 0.12, rsao * 2, rsao * 2);
            ctx.restore();
          }
        }
      }

      /* ── nệm tối NHẸ sau chữ + tối bốn góc ── */
      var cx = w / 2;
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * (s.portrait ? 0.32 : 0.36));
      nem.addColorStop(0, 'rgba(14, 9, 5, .3)');
      nem.addColorStop(0.6, 'rgba(14, 9, 5, .12)');
      nem.addColorStop(1, 'rgba(14, 9, 5, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.4, cx, h * 0.5, diag * 0.58);
      vig.addColorStop(0, 'rgba(6, 3, 1, 0)');
      vig.addColorStop(1, 'rgba(6, 3, 1, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
