/*
 * Mẫu "Thần quang – Celestial" — màn hình thông tin cưới phong cách CHÒM SAO (user yêu cầu 2026-09-22): giữa vũ trụ
 * đầy sao nhấp nháy, mỗi cảnh hiện MỘT hình vẽ bằng các ngôi sao nối với nhau bằng nét mảnh (như tranh chòm sao
 * hoàng đạo) kèm đường viền rất mờ để nhận ra dáng. Cảnh đầu (cảnh tên) = CẢ HAI NGƯỜI đứng cạnh nhau nắm tay; các cảnh
 * sau hình tự đổi ngay GIỮA CẢNH theo nhịp ~PERIOD giây (chia đều theo thời lượng cảnh, SlideScenes.TIMING), lần lượt
 * cô dâu -> chú rể -> bó hoa -> nhẫn cưới, vòng xoay nối tiếp qua các cảnh (user yêu cầu 2026-09-22).
 *
 *   - Bố cục chia đôi: khung ngang chữ một bên, hình bên kia (cảnh tên + gia đình: chữ phải / hình trái; cảnh ngày:
 *     chữ trái / hình phải — khớp template.css); khung dọc chữ trên / hình dưới (cảnh ngày ngược lại). Hiệu ứng biết
 *     cảnh nào đang hiện nhờ mã cảnh gửi kèm drop(t, sceneId) (show.js, export-video.js); thiếu mã thì đoán theo thứ
 *     tự names -> date -> family.
 *   - Hiện hình: các ngôi sao bừng sáng lần lượt từ dưới lên, nét nối chạy từ sao này sang sao kia, đường viền mờ hiện
 *     sau cùng; hình cũ mờ đi. Vòng sáng loang nhẹ ở chỗ hình mới. Phía sau chữ tối lại cho dễ đọc (vẽ ngay trên canvas).
 *   - Chú rể / cô dâu dựng trên khung xương (xương + IK tay, cẳng tay co theo trục khi gập sát người) nên luôn cử động
 *     nhẹ: đung đưa, thở, nghiêng đầu về phía chữ, tay trôi, khăn voan bay, gấu váy gợn. Mỗi lần xuất hiện đổi dáng:
 *     chú rể đặt tay lên ngực / vẫy chào + chống hông; cô dâu ôm hoa / giơ cao bó hoa. Hình ở bên phải thì lật ngang để
 *     luôn quay về phía chữ (khăn voan bay ra phía ngoài).
 *   - Bó hoa và nhẫn: hình đơn giản, cùng màu vàng kim với hai người; bó hoa đung đưa, nhẫn xoay nhẹ.
 *   - Nền: vũ trụ đen ấm, tinh vân rất mờ, sao nhỏ + lớp sao nhấp nháy, thỉnh thoảng một sao băng — không vật thể lớn.
 *
 * Quầng sáng = "bloom" rẻ: vẽ lại nét lên canvas 1/4 độ phân giải, thu tiếp xuống 1/8, phóng lên bằng 'lighter'.
 * Mọi chuyển động tính thẳng từ t (xuất video khớp màn chiếu); thứ tự hình lấy theo thứ tự các mốc drop đã thấy.
 * Nét hình người khai báo ở hệ toạ độ cao 1000 (đầu y = 0, chân y = 1000, trục thân x = 0) — xem GROOM / BRIDE / RIG_*.
 *
 * Mẫu SLIDE ẢNH cùng tên (photo-templates/than-quang/renderer.js) dùng lại hiệu ứng này ở chế độ manual với
 * opts.plan(t) -> { cur, prev, leaveAt }: renderer tự báo hình nào (cur/prev như segOf: at, sub, side, variant, delay,
 * first) theo dòng thời gian slide ảnh; cur = null + leaveAt = cảnh hiện tại không có chòm sao (hình cũ mờ đi từ leaveAt).
 * Không có mốc drop nên không làm tối phía sau chữ (bộ khung ảnh tự lo bóng chữ).
 */
(function (root) {
  'use strict';

  var E = root.SlideEffect2D;
  if (!E) return;
  var TAU = Math.PI * 2;
  var clamp01 = E.clamp01;
  var smooth = E.smooth;
  var lerp = E.lerp;

  var DROP = 1.4;          // giây — chữ cảnh mới hiện ở 72% quãng (≈1 giây)
  var INDIV = ['bride', 'groom', 'bouquet', 'ring']; // sau cảnh đầu (cả hai người): lần lượt từng hình
  var PERIOD = 5.5;        // giây — mỗi hình hiện chừng này; cảnh dài thì đổi hình ngay giữa cảnh
  var SWAP_DELAY = 0.45;   // đổi hình giữa cảnh: chờ hình cũ mờ bớt rồi hình mới mới bắt đầu hiện
  var SCENE_CYCLE = ['names', 'date', 'family'];
  // phía của CHỮ: ngang 1 = phải (hình bên trái), -1 = trái; dọc 1 = trên (hình phía dưới), -1 = dưới. Khớp template.css
  var TEXT_SIDE = { names: 1, date: -1, family: 1 };

  var CORE = '255, 244, 218';    // lõi nét sáng
  var GOLD = '255, 176, 70';     // quầng vàng kim
  var LINE = '255, 226, 170';    // nét nối chòm sao

  // ── Khung xương ────────────────────────────────────────────────────────────
  var ROOT = 0;
  var HIPS = 1;
  var CHEST = 2;
  var HEAD = 3;
  var UARM_L = 4;
  var FARM_L = 5;
  var UARM_R = 6;
  var FARM_R = 7;
  // S/E/H = vai / khuỷu / bàn tay TRÁI (x âm) lúc đứng yên — tay phải đối xứng; anchor = bàn tay phải (gắn bó hoa)
  var RIG_GROOM = { S: [-104, 184], E: [-116, 360], H: [-107, 560], neck: 138, waist: 460, feet: 995, blend: [440, 540], anchor: [107, 560] };
  var RIG_BRIDE = { S: [-82, 188], E: [-98, 322], H: [-26, 444], neck: 140, waist: 424, feet: 995, blend: [396, 436], anchor: [26, 444] };

  // ── Nét hình ───────────────────────────────────────────────────────────────
  // [đường vẽ, cờ, vùng]: cờ m = thêm bản đối xứng qua trục thân, * = nét chòm sao (có sao ở các đỉnh), f = nét mảnh
  // vùng (hình người): h đầu, n cổ, t thân, a cánh tay, l chân, s chân váy, v khăn voan, b bó hoa cầm tay
  // Lệnh: M L C Q Z như SVG (toạ độ tuyệt đối) + "O cx cy rx ry" = elip kín.
  var GROOM = [
    ['M -40 50 C -42 92 -25 122 0 128 C 25 122 42 92 40 50', '*', 'h'],
    ['M -40 52 C -46 16 -22 -5 4 -4 C 30 -3 48 18 42 54', '*', 'h'],
    ['M -12 -3 C -20 12 -28 22 -38 30', 'f', 'h'],
    ['M -17 120 L -19 148', 'm', 'n'],
    ['M -4 164 L -26 153 L -26 181 L -4 172', 'mf', 't'],
    ['M -19 148 C -52 150 -92 158 -110 178', 'm*', 'a'],
    ['M -110 178 C -123 240 -126 380 -118 534', 'm*', 'a'],
    ['M -82 262 C -86 340 -92 440 -96 530', 'mf', 'a'],
    ['M -117 536 C -122 574 -110 598 -100 590 C -94 582 -94 554 -96 533', 'm', 'a'],
    ['M -82 262 C -74 330 -68 400 -70 440 C -72 500 -78 540 -82 568', 'm*', 't'],
    ['M -82 568 C -58 575 -28 578 -2 572', 'm', 't'],
    ['M -21 149 L -60 206 L -48 222 L -3 388', 'm*', 't'],
    ['O 0 404 5 5', 'f', 't'],
    ['O 0 452 5 5', 'f', 't'],
    ['O -50 238 9 9', 'f', 't'],
    ['M -80 570 C -76 700 -70 840 -66 958', 'm*', 'l'],
    ['M -8 604 C -12 720 -18 850 -24 958', 'm*', 'l'],
    ['M -8 604 Q 0 590 8 604', '', 'l'],
    ['M -66 958 C -74 980 -62 998 -38 998 C -22 998 -16 990 -24 958', 'm', 'l']
  ];

  var BRIDE = [
    ['M -36 62 C -38 100 -22 126 0 130 C 22 126 38 100 36 62', '*', 'h'],
    ['M -36 64 C -44 30 -24 8 0 8 C 24 8 44 30 36 64', '*', 'h'],
    ['O 0 -6 26 17', '*', 'h'],
    ['M -28 24 L -18 12 L -9 20 L 0 4 L 9 20 L 18 12 L 28 24', 'f', 'h'],
    ['M -14 126 L -16 152', 'm', 'n'],
    ['M -16 152 C -40 158 -70 164 -84 184', 'm*', 'a'],
    ['M -84 184 C -98 234 -104 290 -96 330 C -84 372 -52 420 -26 446', 'm*', 'a'],
    ['M -64 226 C -70 270 -74 306 -68 330 C -58 362 -40 392 -22 420', 'mf', 'a'],
    ['M -62 222 C -52 206 -26 204 0 226 C 26 204 52 206 62 222', '*', 't'],
    ['M -63 222 C -60 300 -52 370 -46 424', 'm*', 't'],
    ['M -46 424 Q 0 438 46 424', '', 't'],
    // bó hoa cầm tay (gắn vào bàn tay phải, luôn giữ thẳng)
    ['O 0 426 17 15', '*', 'b'],
    ['O -24 444 15 14', '', 'b'],
    ['O 24 444 15 14', '', 'b'],
    ['M -4 476 C -10 512 -2 540 -12 584', 'f', 'b'],
    ['M 6 476 C 12 510 4 546 16 592', 'f', 'b'],
    // chân váy xoè + đuôi váy kéo sang phải
    ['M -46 424 C -78 560 -140 790 -206 978', '*', 's'],
    ['M 46 424 C 80 560 150 790 212 972', '*', 's'],
    ['M -206 978 C -120 998 60 1000 212 972', '*', 's'],
    ['M 212 972 C 250 976 285 986 304 996 C 240 1001 150 1003 60 999', '', 's'],
    ['M 8 490 C 10 640 14 830 20 1000', 'f', 's'],
    ['M -38 470 C -70 600 -120 790 -160 986', 'f', 's'],
    // khăn voan: từ búi tóc bay ra sau, xoè rộng về phía phải
    ['M 22 2 C 110 36 196 240 226 520 C 246 700 284 880 344 982', '*', 'v'],
    ['M 26 26 C 96 100 148 300 166 520 C 180 700 214 860 262 962', 'f', 'v'],
    ['M 344 982 C 312 994 290 974 262 962', 'f', 'v']
  ];

  // Nhẫn cưới: 1 vòng nhẫn + viên kim cương (đơn giản, cùng màu)
  var RING = [
    ['O 0 42 72 72', '*', ''],
    ['O 0 42 58 58', 'f', ''],
    ['M -27 -42 L -16 -57 L 16 -57 L 27 -42 L 0 -19 Z', '*', 'G'],
    ['M -27 -42 L 27 -42', '*', 'G'],
    ['M -16 -57 L -7 -42 L 0 -19 L 7 -42 L 16 -57', 'f', 'G']
  ];

  function leafPath(bx, by, ang, len, wid) {
    var dx = Math.cos(ang);
    var dy = Math.sin(ang);
    var tx = bx + dx * len;
    var ty = by + dy * len;
    var mx = bx + dx * len * 0.5;
    var my = by + dy * len * 0.5;
    var nx = -dy * wid;
    var ny = dx * wid;
    return 'M ' + tx + ' ' + ty + ' Q ' + (mx + nx) + ' ' + (my + ny) + ' ' + bx + ' ' + by + ' Q ' + (mx - nx) + ' ' + (my - ny) + ' ' + tx + ' ' + ty;
  }

  // Bó hoa: 3 bông tròn + 2 lá + cành chụm lại + nơ tam giác (đơn giản, cùng màu)
  function bouquetDefs() {
    return [
      ['O -42 -118 31 31', '*', ''],
      ['O 42 -118 31 31', '*', ''],
      ['O 0 -168 33 33', '*', ''],
      ['O -42 -118 9 9', 'f', ''],
      ['O 42 -118 9 9', 'f', ''],
      ['O 0 -168 10 10', 'f', ''],
      [leafPath(-70, -80, 2.55, 58, 15), '*', ''],
      [leafPath(70, -80, 0.59, 58, 15), '*', ''],
      ['M -32 -90 L -4 20 L -16 112', '*', ''],
      ['M 0 -135 L 0 20 L 0 116', '*', ''],
      ['M 32 -90 L 4 20 L 16 112', '*', ''],
      ['M 0 24 L -32 6 L -28 40 Z', '*', ''],
      ['M 0 24 L 32 6 L 28 40 Z', '*', '']
    ];
  }

  // ── Đường nét: phân tích, làm phẳng ─────────────────────────────────────────
  function parsePath(str) {
    var tk = str.split(',').join(' ').split(' ').filter(function (v) { return v !== ''; });
    var pts = [];
    var i = 0;
    var cmd = '';
    var x = 0;
    var y = 0;
    var sx = 0;
    var sy = 0;
    function num() {
      return parseFloat(tk[i++]);
    }
    while (i < tk.length) {
      if (isNaN(parseFloat(tk[i]))) cmd = tk[i++];
      var k;
      if (cmd === 'M') {
        x = sx = num();
        y = sy = num();
        pts.push(x, y);
        cmd = 'L';
      } else if (cmd === 'L') {
        x = num();
        y = num();
        pts.push(x, y);
      } else if (cmd === 'C') {
        var x1 = num(), y1 = num(), x2 = num(), y2 = num(), x3 = num(), y3 = num();
        var n = Math.max(6, Math.min(40, Math.round((Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)) / 9)));
        for (k = 1; k <= n; k++) {
          var tt = k / n;
          var mt = 1 - tt;
          pts.push(mt * mt * mt * x + 3 * mt * mt * tt * x1 + 3 * mt * tt * tt * x2 + tt * tt * tt * x3,
            mt * mt * mt * y + 3 * mt * mt * tt * y1 + 3 * mt * tt * tt * y2 + tt * tt * tt * y3);
        }
        x = x3;
        y = y3;
      } else if (cmd === 'Q') {
        var qx = num(), qy = num(), ex = num(), ey = num();
        var nq = Math.max(6, Math.min(30, Math.round((Math.hypot(qx - x, qy - y) + Math.hypot(ex - qx, ey - qy)) / 9)));
        for (k = 1; k <= nq; k++) {
          var tq = k / nq;
          var mq = 1 - tq;
          pts.push(mq * mq * x + 2 * mq * tq * qx + tq * tq * ex, mq * mq * y + 2 * mq * tq * qy + tq * tq * ey);
        }
        x = ex;
        y = ey;
      } else if (cmd === 'Z') {
        pts.push(sx, sy);
        x = sx;
        y = sy;
        cmd = '';
      } else if (cmd === 'O') {
        var cx = num(), cy = num(), rx = num(), ry = num();
        var no = Math.max(16, Math.min(48, Math.round((rx + ry) * 0.9)));
        for (k = 0; k <= no; k++) {
          var a = Math.PI / 2 + (TAU * k) / no; // bắt đầu ở đáy elip
          pts.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
        }
        cmd = '';
      } else {
        i++;
      }
    }
    return pts;
  }

  function reverseXY(a) {
    for (var i = 0, j = a.length - 2; i < j; i += 2, j -= 2) {
      var x = a[i];
      var y = a[i + 1];
      a[i] = a[j];
      a[i + 1] = a[j + 1];
      a[j] = x;
      a[j + 1] = y;
    }
  }

  /** Thêm vào path hiện tại cả nét (đường viền mờ). */
  function addAll(c, st) {
    var p = st.pts;
    c.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  }

  function segProj(px, py, ax, ay, bx, by) {
    var dx = bx - ax;
    var dy = by - ay;
    var t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1);
    var tc = clamp01(t);
    return [t, Math.hypot(px - (ax + dx * tc), py - (ay + dy * tc))];
  }

  /** Đỉnh giữ lại khi rút gọn đường (Douglas–Peucker) — chỗ đặt sao. */
  function dpIndices(pts, tol) {
    var n = pts.length / 2;
    var keep = new Uint8Array(n);
    keep[0] = 1;
    keep[n - 1] = 1;
    var stack = [[0, n - 1]];
    while (stack.length) {
      var seg = stack.pop();
      var a = seg[0];
      var b = seg[1];
      var best = -1;
      var bi = -1;
      for (var i = a + 1; i < b; i++) {
        var q = segProj(pts[2 * i], pts[2 * i + 1], pts[2 * a], pts[2 * a + 1], pts[2 * b], pts[2 * b + 1]);
        if (q[1] > best) {
          best = q[1];
          bi = i;
        }
      }
      if (best > tol) {
        keep[bi] = 1;
        stack.push([a, bi], [bi, b]);
      }
    }
    var out = [];
    for (var j = 0; j < n; j++) if (keep[j]) out.push(j);
    return out;
  }

  // ── Ma trận 2D [a, b, c, d, e, f]: x' = a x + c y + e, y' = b x + d y + f ───
  function mMul(A, B) {
    return [
      A[0] * B[0] + A[2] * B[1],
      A[1] * B[0] + A[3] * B[1],
      A[0] * B[2] + A[2] * B[3],
      A[1] * B[2] + A[3] * B[3],
      A[0] * B[4] + A[2] * B[5] + A[4],
      A[1] * B[4] + A[3] * B[5] + A[5]
    ];
  }

  /** Quay góc a quanh điểm (px, py). */
  function mRot(px, py, a) {
    var c = Math.cos(a);
    var sn = Math.sin(a);
    return [c, sn, -sn, c, px - c * px + sn * py, py - sn * px - c * py];
  }

  /** Co giãn theo 1 trục (góc ang) quanh điểm (px, py) — cẳng tay hướng về phía người xem thì ngắn lại. */
  function mScaleAxis(px, py, ang, f) {
    var c = Math.cos(ang);
    var sn = Math.sin(ang);
    var a = c * c * f + sn * sn;
    var bc = c * sn * (f - 1);
    var d = sn * sn * f + c * c;
    return [a, bc, bc, d, px - (a * px + bc * py), py - (bc * px + d * py)];
  }

  function mX(M, x, y) {
    return M[0] * x + M[2] * y + M[4];
  }

  function mY(M, x, y) {
    return M[1] * x + M[3] * y + M[5];
  }

  function angDiff(d) {
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    return d;
  }

  /** Trọng số xương của 1 điểm lúc đứng yên: [xương, trọng số] × 3 (da mềm ở vai, khuỷu, eo, cổ). */
  function skin(rig, region, x, y, side) {
    if (region === 'h') return [HEAD, 1, 0, 0, 0, 0];
    if (region === 'n') {
      var wh = 1 - smooth((y - rig.neck + 22) / 30);
      return [HEAD, wh, CHEST, 1 - wh, 0, 0];
    }
    if (region === 't') {
      var wp = smooth((y - rig.blend[0]) / (rig.blend[1] - rig.blend[0]));
      return [CHEST, 1 - wp, HIPS, wp, 0, 0];
    }
    if (region === 'a') {
      var sx = Math.abs(rig.S[0]) * side;
      var ex = Math.abs(rig.E[0]) * side;
      var hx = Math.abs(rig.H[0]) * side;
      var q1 = segProj(x, y, sx, rig.S[1], ex, rig.E[1]);
      var q2 = segProj(x, y, ex, rig.E[1], hx, rig.H[1]);
      var wf = clamp01(0.5 + (q1[1] - q2[1]) / 68);
      var wc = (1 - wf) * (1 - smooth(q1[0] / 0.2));
      return [CHEST, wc, side < 0 ? UARM_L : UARM_R, 1 - wf - wc, side < 0 ? FARM_L : FARM_R, wf];
    }
    return [HIPS, 1, 0, 0, 0, 0];
  }

  // ── Hình (người hoặc biểu tượng): nét + chòm sao ──────────────────────────
  /**
   * defs -> { strokes, stars, lines }. Mỗi nét giữ toạ độ lúc đứng yên (rest) và toạ độ màn hình của khung hiện tại (pts).
   * Nét có cờ * được rút gọn (Douglas–Peucker, sai số tol đơn vị) -> các đỉnh thành SAO (gộp sao trùng chỗ giữa các nét),
   * các cặp đỉnh liền nhau thành NÉT NỐI chòm sao.
   */
  function buildSubject(kind, defs, rig, tol, seed) {
    var sub = { kind: kind, rig: rig, strokes: [], stars: [], lines: [], M: [], rc: 0, hand: [{ x: 0, y: 0, rot: 0 }, { x: 0, y: 0, rot: 0 }] };
    var rand = E.mulberry32(seed);
    var minY = 1e9;
    var maxY = -1e9;
    var minX = 1e9;
    var maxX = -1e9;
    defs.forEach(function (def) {
      var flags = def[1];
      var region = def[2];
      var base = typeof def[0] === 'string' ? parsePath(def[0]) : def[0];
      var copies = flags.indexOf('m') !== -1 ? [1, -1] : [1];
      copies.forEach(function (sign) {
        var n = base.length / 2;
        var rest = new Float32Array(base.length);
        var mean = 0;
        for (var i = 0; i < n; i++) {
          rest[2 * i] = base[2 * i] * sign;
          rest[2 * i + 1] = base[2 * i + 1];
          mean += rest[2 * i];
          minX = Math.min(minX, rest[2 * i]);
          maxX = Math.max(maxX, rest[2 * i]);
          minY = Math.min(minY, rest[2 * i + 1]);
          maxY = Math.max(maxY, rest[2 * i + 1]);
        }
        if (rest[1] < rest[rest.length - 1] - 0.5) reverseXY(rest);
        var side = mean < 0 ? -1 : 1;
        var st = { rest: rest, pts: new Float32Array(rest.length), region: region, fine: flags.indexOf('f') !== -1, star: flags.indexOf('*') !== -1 };
        if (rig) {
          st.bones = new Uint8Array(n * 3);
          st.wts = new Float32Array(n * 3);
          for (var j = 0; j < n; j++) {
            var w = skin(rig, region, rest[2 * j], rest[2 * j + 1], side);
            for (var q = 0; q < 3; q++) {
              st.bones[3 * j + q] = w[2 * q];
              st.wts[3 * j + q] = w[2 * q + 1];
            }
          }
        }
        sub.strokes.push(st);
      });
    });
    sub.minX = minX;
    sub.maxX = maxX;
    sub.minY = minY;
    sub.maxY = maxY;
    // chòm sao: đỉnh -> sao (gộp sao cách nhau < 12 đơn vị), cặp đỉnh liền nhau -> nét nối
    var span = maxY - minY || 1;
    sub.strokes.forEach(function (st) {
      if (!st.star) return;
      var idx = dpIndices(st.rest, st.region === 'h' ? tol * 0.45 : tol); // đầu: nhiều sao hơn cho tròn
      var prevStar = -1;
      idx.forEach(function (pi, k) {
        var x = st.rest[2 * pi];
        var y = st.rest[2 * pi + 1];
        var found = -1;
        for (var s2 = 0; s2 < sub.stars.length; s2++) {
          var o = sub.stars[s2];
          if (Math.hypot(o.rx - x, o.ry - y) < 12) {
            found = s2;
            break;
          }
        }
        if (found < 0) {
          sub.stars.push({ st: st, i: pi, rx: x, ry: y, deg: 0, bottomN: clamp01((y - minY) / span), jit: rand(), ph: rand() * TAU, sp: 1.2 + rand() * 2.2, mag: 0.55 + rand() * 0.3 });
          found = sub.stars.length - 1;
        }
        sub.stars[found].deg += k === 0 || k === idx.length - 1 ? 2 : 1;
        if (prevStar >= 0 && prevStar !== found) sub.lines.push([prevStar, found]);
        prevStar = found;
      });
    });
    sub.stars.forEach(function (star) {
      if (star.deg >= 3) star.mag = 0.9 + star.jit * 0.25; // sao ở khớp / đầu mút: sáng hơn
    });
    return sub;
  }

  /** Góc (thế giới) của cánh tay trên: spec.elbow = mở ra ngoài so với phương thẳng đứng; không có thì IK 2 đoạn. */
  function upperAngle(sub, side, spec, T, Sx, Sy, L1, L2) {
    if (spec.elbow != null) return Math.PI / 2 - side * spec.elbow + sub.rc;
    var dx = T[0] - Sx;
    var dy = T[1] - Sy;
    var d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 0.5, Math.hypot(dx, dy)));
    var base = Math.atan2(dy, dx);
    var A = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    var best = null;
    for (var g = -1; g <= 1; g += 2) {
      var a1 = base + g * A;
      var score = spec.bend === 'out' ? (Sx + Math.cos(a1) * L1) * side : Sy + Math.sin(a1) * L1;
      if (!best || score > best[1]) best = [a1, score];
    }
    return best[0];
  }

  /** Đặt cánh tay: cánh tay trên theo góc, cẳng tay chĩa tới đích và co lại nếu đích gần (phối cảnh). */
  function solveArm(sub, side, spec) {
    var r = sub.rig;
    var M = sub.M;
    var sx = Math.abs(r.S[0]) * side;
    var sy = r.S[1];
    var ex = Math.abs(r.E[0]) * side;
    var ey = r.E[1];
    var hx = Math.abs(r.H[0]) * side;
    var hy = r.H[1];
    var L1 = Math.hypot(ex - sx, ey - sy);
    var L2 = Math.hypot(hx - ex, hy - ey);
    var au0 = Math.atan2(ey - sy, ex - sx);
    var af0 = Math.atan2(hy - ey, hx - ex);
    var Sx = mX(M[CHEST], sx, sy);
    var Sy = mY(M[CHEST], sx, sy);
    var T = spec.world ? [spec.x, spec.y] : [mX(M[CHEST], spec.x, spec.y), mY(M[CHEST], spec.x, spec.y)];
    var a1 = upperAngle(sub, side, spec, T, Sx, Sy, L1, L2);
    var ox = Sx + Math.cos(a1) * L1;
    var oy = Sy + Math.sin(a1) * L1;
    var a2 = Math.atan2(T[1] - oy, T[0] - ox);
    var f = Math.max(0.42, Math.min(1.12, Math.hypot(T[0] - ox, T[1] - oy) / L2));
    var ul = a1 - au0 - sub.rc;
    var fl = angDiff(a2 - af0 - (a1 - au0)) + (spec.wave || 0);
    var Mu = mMul(M[CHEST], mRot(sx, sy, ul));
    var Mf = mMul(mMul(Mu, mRot(ex, ey, fl)), mScaleAxis(ex, ey, af0, f));
    M[side < 0 ? UARM_L : UARM_R] = Mu;
    M[side < 0 ? FARM_L : FARM_R] = Mf;
    var h = sub.hand[side < 0 ? 0 : 1];
    h.x = mX(Mf, hx, hy);
    h.y = mY(Mf, hx, hy);
    h.rot = sub.rc + ul + fl;
  }

  function waveEnv(t) {
    return smooth((Math.sin(t * 0.8) - 0.15) / 0.45);
  }

  /** Cảnh đầu: hai người đứng cạnh nhau nắm tay (chú rể tay phải, cô dâu tay trái), cô dâu tay kia ôm hoa. meet = đơn vị hình. */
  function couplePose(kind, t, meet) {
    var hx = 3 * Math.sin(t * 1.2);
    var hy = 4 * Math.sin(t * 0.9);
    if (kind === 'groom') {
      return {
        root: 0.015 + 0.01 * Math.sin(t * 0.8),
        chest: 0.01 * Math.sin(t * 1.6),
        head: 0.1 + 0.03 * Math.sin(t * 0.55),
        L: { x: -107 + 5 * Math.sin(t * 1.1), y: 560, elbow: 0.04 + 0.025 * Math.sin(t * 1.1) },
        // khuỷu buông sát người, hơi mở về phía cô dâu (IK tự chọn khuỷu thì gập vào trong thân -> tay vòng qua ngực)
        R: { x: meet[0] - 6 + hx, y: meet[1] + hy, world: true, elbow: 0.12 }
      };
    }
    return {
      root: -0.015 + 0.01 * Math.sin(t * 0.8 + 2),
      chest: 0.01 * Math.sin(t * 1.6 + 1),
      head: -0.1 + 0.03 * Math.sin(t * 0.55 + 1.5),
      L: { x: meet[0] + 6 + hx, y: meet[1] + hy, world: true, elbow: 0.26 },
      R: { x: 40, y: 452 + 6 * Math.sin(t * 1.2), elbow: 0.2 }
    };
  }

  /** Dáng: variant 0 = chú rể đặt tay lên ngực / cô dâu ôm hoa; 1 = chú rể vẫy chào + chống hông / cô dâu giơ cao bó hoa. */
  function poseOf(kind, variant, t, meet) {
    if (meet) return couplePose(kind, t, meet);
    if (kind === 'groom') {
      var g = {
        root: 0.012 * Math.sin(t * 0.8),
        chest: 0.01 * Math.sin(t * 1.6),
        head: 0.07 + 0.04 * Math.sin(t * 0.55),
        L: { x: -107 + 5 * Math.sin(t * 1.1), y: 560, elbow: 0.04 + 0.025 * Math.sin(t * 1.1) },
        R: { x: 30 + 3 * Math.sin(t * 1.3), y: 296 + 5 * Math.sin(t * 0.9), elbow: 0.14 }
      };
      if (variant) {
        g.L = { x: -175, y: 40 + 8 * Math.sin(t * 0.7), bend: 'out', wave: 0.34 * Math.sin(t * 7) * waveEnv(t) };
        g.R = { x: 62, y: 470, elbow: 0.62 };
        g.head = -0.02 + 0.04 * Math.sin(t * 0.55);
      }
      return g;
    }
    var bob = 6 * Math.sin(t * 1.2);
    var b = {
      root: 0.012 * Math.sin(t * 0.8 + 2),
      chest: 0.01 * Math.sin(t * 1.6 + 1),
      head: -0.07 + 0.04 * Math.sin(t * 0.55 + 1.5),
      L: { x: -26, y: 444 + bob, elbow: 0.16 },
      R: { x: 26, y: 444 + bob, elbow: 0.16 }
    };
    if (variant) {
      b.R = { x: 150, y: 18 + 8 * Math.sin(t * 1.4), bend: 'out' };
      b.L = { x: -50, y: 420, elbow: 0.55 };
      b.head = 0.04 * Math.sin(t * 0.55 + 1.5);
    }
    return b;
  }

  /**
   * Tính toạ độ màn hình mọi nét của 1 hình theo vị trí (place) + dáng / cử động tại t.
   * place = { x, y (tâm hình trên màn), h (chiều cao px), dir (1 hoặc -1 = lật ngang) }
   */
  function poseSubject(sub, place, variant, t) {
    var sc = place.h / (sub.maxY - sub.minY);
    var dir = place.dir;
    var ox = place.x - ((sub.minX + sub.maxX) / 2) * sc * dir;
    var oy = place.y - ((sub.minY + sub.maxY) / 2) * sc;
    var M = sub.M;
    var i;
    var j;
    if (sub.rig) {
      var r = sub.rig;
      var meet = place.meet ? [(place.meet[0] - ox) / (sc * dir), (place.meet[1] - oy) / sc] : null;
      var p = poseOf(sub.kind, variant, t, meet);
      M[ROOT] = mRot(0, r.feet, p.root);
      M[HIPS] = M[ROOT];
      M[CHEST] = mMul(M[ROOT], mRot(0, r.waist, p.chest));
      M[HEAD] = mMul(M[CHEST], mRot(0, r.neck, p.head));
      sub.rc = p.root + p.chest;
      solveArm(sub, -1, p.L);
      solveArm(sub, 1, p.R);
      var hand = sub.hand[1];
      var th = hand.rot * 0.25; // bó hoa theo bàn tay nhưng gần như luôn thẳng đứng
      var cth = Math.cos(th);
      var sth = Math.sin(th);
      for (i = 0; i < sub.strokes.length; i++) {
        var st = sub.strokes[i];
        var rest = st.rest;
        var pts = st.pts;
        var reg = st.region;
        for (j = 0; j < rest.length / 2; j++) {
          var x = rest[2 * j];
          var y = rest[2 * j + 1];
          var px;
          var py;
          if (reg === 'v') {
            // khăn voan: đầu gắn theo đầu, càng xuống càng theo thân + gợn sóng bay
            var kv = smooth((y - 40) / 260);
            var amp = smooth((y - 120) / 700);
            var ph = t * 1.25 - y * 0.0075;
            px = lerp(mX(M[HEAD], x, y), mX(M[ROOT], x, y), kv) + (14 * Math.sin(ph) + 6 * Math.sin(t * 2.1 - y * 0.013)) * amp;
            py = lerp(mY(M[HEAD], x, y), mY(M[ROOT], x, y), kv) + 3 * Math.sin(ph + 1) * amp;
          } else if (reg === 's') {
            // chân váy: mép eo nối thân, gấu váy gợn nhẹ
            var wc = 1 - smooth((y - r.waist) / 80);
            px = lerp(mX(M[HIPS], x, y), mX(M[CHEST], x, y), wc);
            py = lerp(mY(M[HIPS], x, y), mY(M[CHEST], x, y), wc);
            var qq = clamp01((y - r.waist) / (1000 - r.waist));
            px += (7 * Math.sin(t * 1.1 + y * 0.012) + 3 * Math.sin(t * 1.9 - x * 0.02)) * qq * qq;
          } else if (reg === 'b') {
            var vx = x - r.anchor[0];
            var vy = y - r.anchor[1];
            px = hand.x + cth * vx - sth * vy;
            py = hand.y + sth * vx + cth * vy;
          } else {
            px = 0;
            py = 0;
            for (var q = 0; q < 3; q++) {
              var w = st.wts[3 * j + q];
              if (w > 0.0001) {
                var Mq = M[st.bones[3 * j + q]];
                px += w * mX(Mq, x, y);
                py += w * mY(Mq, x, y);
              }
            }
          }
          pts[2 * j] = ox + px * sc * dir;
          pts[2 * j + 1] = oy + py * sc;
        }
      }
      return;
    }
    // biểu tượng: bó hoa đung đưa quanh chỗ buộc nơ, nhẫn xoay nhẹ quanh trục đứng + nhún
    var isRing = sub.kind === 'ring';
    var turn = isRing ? 0.72 + 0.28 * Math.cos(t * 0.7) : 1;
    var sway = isRing ? 0 : 0.045 * Math.sin(t * 0.75);
    var bob = isRing ? 5 * Math.sin(t * 0.9) : 0;
    var c = Math.cos(sway);
    var sn = Math.sin(sway);
    var gy = isRing ? 0 : 24; // bó hoa xoay quanh nơ
    for (i = 0; i < sub.strokes.length; i++) {
      var s2 = sub.strokes[i];
      var kx = isRing ? (s2.region === 'G' ? 0.85 + 0.15 * turn : turn) : 1;
      for (j = 0; j < s2.rest.length; j += 2) {
        var ex = s2.rest[j] * kx;
        var ey = s2.rest[j + 1] - gy;
        s2.pts[j] = ox + (c * ex - sn * ey) * sc * dir;
        s2.pts[j + 1] = oy + (sn * ex + c * ey + gy + bob) * sc;
      }
    }
  }

  // ── Nền vũ trụ vẽ sẵn: đen ấm, tinh vân rất mờ, sao nhỏ (không vật thể lớn / hành tinh) ─────
  function buildBackground(s) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var x = c.getContext('2d');
    var rand = E.mulberry32(9127);
    var g = x.createRadialGradient(w * 0.5, h * 0.48, 0, w * 0.5, h * 0.48, Math.hypot(w, h) * 0.62);
    g.addColorStop(0, '#0e070b');
    g.addColorStop(0.5, '#070408');
    g.addColorStop(1, '#020104');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'lighter';
    [
      [0.3, 0.35, 0.42, '110, 44, 24', 0.08],
      [0.72, 0.62, 0.42, '90, 22, 50', 0.07],
      [0.55, 0.12, 0.3, '80, 40, 20', 0.05]
    ].forEach(function (n) {
      var r = n[2] * Math.max(w, h);
      var gg = x.createRadialGradient(n[0] * w, n[1] * h, 0, n[0] * w, n[1] * h, r);
      gg.addColorStop(0, 'rgba(' + n[3] + ', ' + n[4] + ')');
      gg.addColorStop(1, 'rgba(' + n[3] + ', 0)');
      x.fillStyle = gg;
      x.fillRect(0, 0, w, h);
    });
    var stars = Math.round((w * h) / 3200);
    for (var i = 0; i < stars; i++) {
      var sx = rand() * w;
      var sy = rand() * h;
      var b = Math.pow(rand(), 2.6);
      var warm = rand() < 0.35;
      x.fillStyle = warm ? 'rgba(255, 216, 170, ' + (0.12 + b * 0.6).toFixed(3) + ')' : 'rgba(228, 226, 255, ' + (0.1 + b * 0.6).toFixed(3) + ')';
      x.beginPath();
      x.arc(sx, sy, Math.max(0.5, s.u * (0.03 + b * 0.06)), 0, TAU);
      x.fill();
    }
    x.globalCompositeOperation = 'source-over';
    return c;
  }

  /** Thời lượng dự kiến 1 cảnh (từ drop tới drop sau) — cùng công thức nhịp cảnh với show.js / export-video.js. */
  function sceneDur(id) {
    var T = root.SlideScenes && root.SlideScenes.TIMING;
    var hold = T && T.hold && T.hold[id] != null ? T.hold[id] : ({ names: 9000, date: 8000, family: 10000 })[id] || 9000;
    return DROP * (T ? T.mountAtFall : 0.72) + (hold + (T ? T.enterMs : 1800)) / 1000 + ((T ? T.leaveMs : 1100) * (T ? T.leaveBeforeDrop : 0.55)) / 1000;
  }

  /** Ghi nhận mốc drop mới theo thứ tự: cảnh gì, chữ phía nào, chia mấy hình, hình đầu là thứ mấy trong vòng xoay. */
  function observe(s, drops, scenes) {
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      if (s.dropSeen[d]) continue;
      s.dropSeen[d] = 1;
      var list = s.dropList;
      var prev = list.length ? list[list.length - 1] : null;
      var id = (scenes && scenes[i]) || SCENE_CYCLE[s.dropCount % SCENE_CYCLE.length];
      var dur = sceneDur(id);
      list.push({
        at: d, id: id, side: TEXT_SIDE[id] || 1, dur: dur,
        n: id === 'names' ? 1 : Math.max(1, Math.round(dur / PERIOD)),
        base: prev ? prev.base + (prev.id === 'names' ? 0 : prev.n) : 0,
        first: !prev
      });
      s.dropCount++;
      if (list.length > 12) list.shift();
    }
  }

  /** Hình thứ j của 1 cảnh: cảnh tên = cả hai người; cảnh khác = lần lượt INDIV (nối tiếp qua các cảnh). */
  function segOf(entry, j) {
    var k = entry.base + j;
    return {
      at: entry.at + (j * entry.dur) / entry.n,
      sub: entry.id === 'names' ? 'couple' : INDIV[k % INDIV.length],
      variant: Math.floor(k / INDIV.length) % 2,
      side: entry.side,
      delay: j === 0 ? 0 : SWAP_DELAY,
      first: entry.first && j === 0
    };
  }

  function segIndex(entry, t) {
    if (entry.id === 'names') return 0;
    return Math.max(0, Math.min(entry.n - 1, Math.floor(((t - entry.at) * entry.n) / entry.dur)));
  }

  function frameState(s, t, drops, scenes) {
    observe(s, drops, scenes);
    var list = s.dropList;
    var ci = -1;
    for (var i = 0; i < list.length; i++) if (list[i].at <= t) ci = i;
    if (ci < 0) return { cur: null, prev: null, drop: null, prevDrop: null };
    var entry = list[ci];
    var j = segIndex(entry, t);
    var prev = null;
    if (j > 0) prev = segOf(entry, j - 1);
    else if (ci > 0) prev = segOf(list[ci - 1], segIndex(list[ci - 1], entry.at - 0.001));
    return { cur: segOf(entry, j), prev: prev, drop: entry, prevDrop: ci > 0 ? list[ci - 1] : null };
  }

  /** Cảnh đầu: chú rể trái, cô dâu phải, đứng sát nhau ở nửa màn không có chữ; meet = chỗ hai bàn tay nắm (px). */
  function placeCouple(s, seg) {
    var P = s.portrait;
    var w = s.w;
    var h = s.h;
    var G = s.subjects.cGroom;
    var B = s.subjects.cBride;
    var gh = P ? h * 0.42 : h * 0.76;
    var bh = gh * 0.97;
    var feet = P ? h * 0.965 : h * 0.955;
    var cx = P ? w * 0.5 : seg.side > 0 ? w * 0.27 : w * 0.73;
    var gsc = gh / (G.maxY - G.minY);
    var bsc = bh / (B.maxY - B.minY);
    var gAxis = P ? w * 0.34 : cx - w * 0.108;
    var bAxis = P ? w * 0.6 : cx + w * 0.045;
    // chỗ nắm tay: giữa hai vai theo chiều ngang, ngang hông — dưới hai khuỷu chừng một cẳng tay (tay cô dâu ngắn hơn)
    var meet = [(gAxis + 104 * gsc + bAxis - 82 * bsc) / 2, feet - gh * 0.52];
    return [
      [G, { x: gAxis + ((G.minX + G.maxX) / 2) * gsc, y: feet - gh / 2, h: gh, dir: 1, meet: meet }],
      [B, { x: bAxis + ((B.minX + B.maxX) / 2) * bsc, y: feet - bh / 2, h: bh, dir: 1, meet: meet }]
    ];
  }

  /** Các hình của 1 lượt: [[hình, vị trí], ...] */
  function subjectsFor(s, seg) {
    return seg.sub === 'couple' ? placeCouple(s, seg) : [[s.subjects[seg.sub], placeFor(s, seg)]];
  }

  /** Vị trí hình: phía đối diện chữ. */
  function placeFor(s, plan) {
    var P = s.portrait;
    var w = s.w;
    var h = s.h;
    var kind = plan.sub;
    var fig = kind === 'groom' || kind === 'bride';
    var x;
    var y;
    var hh;
    if (!P) {
      x = plan.side > 0 ? w * 0.27 : w * 0.73;
      hh = fig ? h * (kind === 'bride' ? 0.8 : 0.82) : h * (kind === 'ring' ? 0.46 : 0.6);
      y = fig ? h * 0.955 - hh / 2 : h * 0.5;
    } else {
      x = w * 0.5;
      var lower = plan.side > 0; // chữ trên -> hình ở nửa dưới
      hh = fig ? h * 0.46 : h * (kind === 'ring' ? 0.25 : 0.33);
      if (fig) y = lower ? h * 0.965 - hh / 2 : h * 0.035 + hh / 2;
      else y = lower ? h * 0.74 : h * 0.26;
    }
    // hai người luôn quay về phía chữ: chú rể lật khi đứng bên phải, cô dâu lật khi đứng bên trái (khăn voan bay ra ngoài)
    var dir = 1;
    if (!P && kind === 'groom' && x > w / 2) dir = -1;
    if (!P && kind === 'bride' && x < w / 2) dir = -1;
    return { x: x, y: y, h: hh, dir: dir };
  }

  /** Tâm vùng chữ (để làm tối phía sau chữ). */
  function textCenter(s, side) {
    if (!s.portrait) return [side > 0 ? s.w * 0.73 : s.w * 0.27, s.h * 0.5];
    return [s.w * 0.5, side > 0 ? s.h * 0.27 : s.h * 0.73];
  }

  // ── Vẽ 1 hình: đường viền mờ + nét nối chòm sao (gọi cho canvas quầng sáng và màn chính) ──
  function starTime(star, first) {
    return 0.1 + (1 - star.bottomN) * (first ? 2.1 : 1.3) + star.jit * 0.25;
  }

  function paintSubject(c, bloom, s, sub, te, first, alpha) {
    if (alpha < 0.01) return;
    var lw = s.lw;
    var span = first ? 2.1 : 1.3;
    // đường viền mờ: hiện sau khi chòm sao đã nối xong
    var ghost = alpha * smooth((te - (span + 0.55)) / 1.1);
    if (ghost > 0.01) {
      c.lineWidth = lw * (bloom ? 2.6 : 0.6);
      [[false, 0.2], [true, 0.12]].forEach(function (pass) {
        c.beginPath();
        for (var i = 0; i < sub.strokes.length; i++) {
          if (sub.strokes[i].fine === pass[0]) addAll(c, sub.strokes[i]);
        }
        c.strokeStyle = 'rgba(' + (bloom ? GOLD : CORE) + ', ' + (pass[1] * ghost * (bloom ? 1.1 : 1)).toFixed(3) + ')';
        c.stroke();
      });
    }
    // nét nối: chạy từ sao này sang sao kia khi cả hai đã sáng
    c.lineWidth = lw * (bloom ? 2.4 : 0.75);
    c.strokeStyle = bloom ? 'rgba(' + GOLD + ', ' + (0.5 * alpha).toFixed(3) + ')' : 'rgba(' + LINE + ', ' + (0.62 * alpha).toFixed(3) + ')';
    c.beginPath();
    for (var l = 0; l < sub.lines.length; l++) {
      var A = sub.stars[sub.lines[l][0]];
      var B = sub.stars[sub.lines[l][1]];
      var ta = starTime(A, first);
      var tb = starTime(B, first);
      var k = smooth((te - Math.max(ta, tb) - 0.05) / 0.4);
      if (k <= 0) continue;
      var from = ta <= tb ? A : B;
      var to = ta <= tb ? B : A;
      var fx = from.st.pts[2 * from.i];
      var fy = from.st.pts[2 * from.i + 1];
      c.moveTo(fx, fy);
      c.lineTo(lerp(fx, to.st.pts[2 * to.i], k), lerp(fy, to.st.pts[2 * to.i + 1], k));
    }
    c.stroke();
  }

  /** Sao của chòm sao: bừng sáng lần lượt (to lên rồi dịu lại), sau đó nhấp nháy nhẹ. */
  function paintStars(ctx, s, sub, te, first, alpha, t) {
    if (alpha < 0.01) return;
    var img = s.cStar;
    var base = img.width;
    for (var i = 0; i < sub.stars.length; i++) {
      var st = sub.stars[i];
      var dt = te - starTime(st, first);
      if (dt <= 0) continue;
      var pop = smooth(dt / 0.28);
      var flash = Math.exp(-dt * 4) * 1.4;
      var tw = 0.82 + 0.18 * Math.sin(t * st.sp + st.ph);
      var size = base * st.mag * (pop * tw + flash * 0.9) * 0.78;
      var x = st.st.pts[2 * st.i];
      var y = st.st.pts[2 * st.i + 1];
      ctx.globalAlpha = clamp01(alpha * (0.9 * pop + flash * 0.5));
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
      // sao lớn thỉnh thoảng loé tia chữ thập
      if (st.mag > 0.9) {
        var g = Math.pow(Math.max(0, Math.sin(t * 0.9 + st.ph * 3)), 18) * alpha * pop;
        if (g > 0.03) {
          var cl = s.u * 1.3 * g;
          ctx.globalAlpha = g;
          ctx.beginPath();
          ctx.moveTo(x - cl, y);
          ctx.lineTo(x + cl, y);
          ctx.moveTo(x, y - cl);
          ctx.lineTo(x, y + cl);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  E.define('than-quang', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      s.lw = Math.max(1.1, s.u * 0.085);
      s.dropSeen = {};
      s.dropList = [];
      s.dropCount = 0;
      // cặp đôi ở cảnh đầu dùng bản riêng (hình đơn cô dâu / chú rể có thể đang hiện cùng lúc lúc chuyển)
      s.subjects = {
        cGroom: buildSubject('groom', GROOM, RIG_GROOM, 20, 11),
        cBride: buildSubject('bride', BRIDE, RIG_BRIDE, 20, 23),
        groom: buildSubject('groom', GROOM, RIG_GROOM, 20, 11),
        bride: buildSubject('bride', BRIDE, RIG_BRIDE, 20, 23),
        bouquet: buildSubject('bouquet', bouquetDefs(), null, 9, 37),
        ring: buildSubject('ring', RING, null, 9, 31)
      };
      s.bg = buildBackground(s);
      s.bw = Math.ceil(w / 4);
      s.bh = Math.ceil(h / 4);
      s.bloom = E.makeCanvas(s.bw, s.bh);
      s.bctx = s.bloom.getContext('2d');
      s.bloom2 = E.makeCanvas(Math.ceil(w / 8), Math.ceil(h / 8));
      s.b2ctx = s.bloom2.getContext('2d');
      s.cStar = E.glow(s.u * 1.6, [[0, 'rgba(255, 254, 248, 1)'], [0.12, 'rgba(255, 246, 220, 1)'], [0.22, 'rgba(255, 214, 140, 0.7)'], [0.45, 'rgba(255, 170, 70, 0.2)'], [1, 'rgba(255, 150, 60, 0)']]);
      s.twStar = E.glow(s.u * 0.32, [[0, 'rgba(255, 255, 255, 1)'], [0.22, 'rgba(236, 232, 255, 0.55)'], [1, 'rgba(210, 200, 255, 0)']]);
      s.flash = E.glow(s.u * 5, [[0, 'rgba(255, 240, 210, 0.55)'], [0.3, 'rgba(255, 190, 110, 0.18)'], [1, 'rgba(255, 160, 60, 0)']]);
      // sao nhấp nháy: nhỏ, rải khắp màn
      var tw = [];
      var nt = Math.round((s.portrait ? 160 : 180) * (s.density || 1));
      for (var ti = 0; ti < nt; ti++) {
        tw.push({ x: s.rand() * w, y: s.rand() * h, r: 0.35 + s.rand() * 0.55, sp: 0.7 + s.rand() * 2.6, ph: s.rand() * TAU, cross: s.rand() < 0.16 });
      }
      s.twinkles = tw;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var fr = s.opts && s.opts.plan ? s.opts.plan(t) || { cur: null, prev: null } : frameState(s, t, ev.drops, ev.scenes);
      var detail = ev.detail == null ? 1 : ev.detail;

      // ── hình hiện tại + hình cũ đang mờ đi (đổi lúc sang cảnh mới HOẶC giữa cảnh) ──
      var shown = [];
      var used = [];
      if (fr.cur) {
        subjectsFor(s, fr.cur).forEach(function (it) {
          poseSubject(it[0], it[1], fr.cur.variant, t);
          used.push(it[0]);
          shown.push([it[0], t - fr.cur.at - fr.cur.delay, fr.cur.first, 1]);
        });
      }
      // hình cũ mờ đi từ lúc hình mới bắt đầu (slide ảnh: hoặc từ lúc sang cảnh không có chòm sao — fr.leaveAt)
      var fadeFrom = fr.cur ? fr.cur.at : fr.leaveAt;
      var fadeOld = fr.prev && fadeFrom != null ? 1 - smooth((t - fadeFrom) / 0.7) : 0;
      if (fadeOld > 0.01) {
        subjectsFor(s, fr.prev).forEach(function (it) {
          if (used.indexOf(it[0]) !== -1) return;
          poseSubject(it[0], it[1], fr.prev.variant, t);
          shown.push([it[0], t - fr.prev.at - fr.prev.delay, fr.prev.first, fadeOld]);
        });
      }

      // ── nền vũ trụ + sao nhấp nháy ──
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(s.bg, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      var tsr = s.twStar.width;
      var ntw = Math.round(s.twinkles.length * detail);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 1;
      for (var k2 = 0; k2 < ntw; k2++) {
        var sw = s.twinkles[k2];
        var tv = 0.5 + 0.5 * Math.sin(t * sw.sp + sw.ph);
        var a = 0.12 + 0.88 * tv * tv * tv * tv;
        var sz = tsr * sw.r;
        ctx.globalAlpha = a;
        ctx.drawImage(s.twStar, sw.x - sz / 2, sw.y - sz / 2, sz, sz);
        if (sw.cross && a > 0.6) {
          var cl = s.u * 0.55 * sw.r * a;
          ctx.globalAlpha = (a - 0.6) * 1.6;
          ctx.beginPath();
          ctx.moveTo(sw.x - cl, sw.y);
          ctx.lineTo(sw.x + cl, sw.y);
          ctx.moveTo(sw.x, sw.y - cl);
          ctx.lineTo(sw.x, sw.y + cl);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // sao băng thỉnh thoảng (mỗi ~9 giây một vệt, vị trí cố định theo thứ tự)
      var sj = Math.floor((t - 5) / 9);
      var su = (t - 5 - sj * 9) / 1.1;
      if (t > 5 && su < 1) {
        var hx0 = (0.12 + 0.76 * E.hash2(sj, 1)) * w;
        var hy0 = (0.04 + 0.22 * E.hash2(sj, 2)) * h;
        var dirx = E.hash2(sj, 3) < 0.5 ? -1 : 1;
        var L = 0.22 * Math.max(w, h);
        var cx = Math.cos(0.5) * dirx;
        var cy = Math.sin(0.5);
        var hx = hx0 + cx * L * su;
        var hy = hy0 + cy * L * su;
        var tail = L * 0.28 * Math.min(1, su * 3);
        var sa = Math.sin(su * Math.PI);
        var grad = ctx.createLinearGradient(hx, hy, hx - cx * tail, hy - cy * tail);
        grad.addColorStop(0, 'rgba(255, 248, 230, ' + (0.85 * sa).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255, 200, 140, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1, s.u * 0.12);
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx - cx * tail, hy - cy * tail);
        ctx.stroke();
      }

      // ── phía sau chữ tối lại (chuyển dần khi chữ đổi phía) ──
      ctx.globalCompositeOperation = 'source-over';
      var dk = fr.drop ? smooth((t - fr.drop.at) / 0.9) : 0;
      [[fr.prevDrop, 1 - dk], [fr.drop, dk]].forEach(function (it) {
        if (!it[0] || it[1] < 0.01) return;
        var tc = textCenter(s, it[0].side);
        var rx = s.portrait ? w * 0.62 : w * 0.34;
        var ry = s.portrait ? h * 0.3 : h * 0.56;
        ctx.save();
        ctx.translate(tc[0], tc[1]);
        ctx.scale(rx, ry);
        var gd = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        gd.addColorStop(0, 'rgba(4, 2, 4, ' + (0.55 * it[1]).toFixed(3) + ')');
        gd.addColorStop(0.6, 'rgba(4, 2, 4, ' + (0.3 * it[1]).toFixed(3) + ')');
        gd.addColorStop(1, 'rgba(4, 2, 4, 0)');
        ctx.fillStyle = gd;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      });

      // ── quầng sáng: nét lên canvas 1/4 rồi thu xuống 1/8 ──
      var b = s.bctx;
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.globalCompositeOperation = 'source-over';
      b.fillStyle = '#000';
      b.fillRect(0, 0, s.bw, s.bh);
      b.setTransform(s.bw / w, 0, 0, s.bh / h, 0, 0);
      b.globalCompositeOperation = 'lighter';
      b.lineCap = b.lineJoin = 'round';
      shown.forEach(function (it) { paintSubject(b, true, s, it[0], it[1], it[2], it[3]); });
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.globalCompositeOperation = 'source-over';
      s.b2ctx.drawImage(s.bloom, 0, 0, s.bloom2.width, s.bloom2.height);

      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = ctx.lineJoin = 'round';
      shown.forEach(function (it) { paintSubject(ctx, false, s, it[0], it[1], it[2], it[3]); });
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(s.bloom, 0, 0, w, h);
      ctx.globalAlpha = 0.85;
      ctx.drawImage(s.bloom2, 0, 0, w, h);
      ctx.globalAlpha = 1;

      // vòng sáng loang nhẹ + quầng loé ở chỗ hình mới hiện
      var tn = fr.cur ? t - fr.cur.at - fr.cur.delay : -1;
      if (fr.cur && tn >= 0 && tn < 1.4) {
        var pls = subjectsFor(s, fr.cur).map(function (it) { return it[1]; });
        var pl = { x: 0, y: 0, h: 0 };
        pls.forEach(function (q) {
          pl.x += q.x / pls.length;
          pl.y += q.y / pls.length;
          pl.h = Math.max(pl.h, q.h);
        });
        var kr = tn / 1.3;
        if (kr < 1) {
          ctx.strokeStyle = 'rgba(255, 226, 170, ' + (0.45 * Math.pow(1 - kr, 2)).toFixed(3) + ')';
          ctx.lineWidth = s.lw * (0.8 + kr * 1.2);
          ctx.beginPath();
          ctx.arc(pl.x, pl.y, pl.h * lerp(0.08, 0.62, 1 - Math.pow(1 - kr, 3)), 0, TAU);
          ctx.stroke();
        }
        var fl = Math.exp(-tn * 3.2);
        var fs = s.flash.width * (1 + tn);
        ctx.globalAlpha = fl * 0.9;
        ctx.drawImage(s.flash, pl.x - fs / 2, pl.y - fs / 2, fs, fs);
        ctx.globalAlpha = 1;
      }

      // sao của chòm sao (trên cùng)
      ctx.strokeStyle = 'rgba(255, 250, 235, 0.9)';
      ctx.lineWidth = Math.max(1, s.lw * 0.7);
      shown.forEach(function (it) { paintStars(ctx, s, it[0], it[1], it[2], it[3], t); });
      ctx.globalCompositeOperation = 'source-over';
    }
  });
})(window);
