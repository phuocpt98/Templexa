/*
 * Mẫu slide ảnh cưới "Khinh Khí Cầu" (khinh-khi-cau) — bản slide ảnh của màn thông tin cùng tên. Nền (thung lũng đá rạng đông,
 * hàng chục khinh khí cầu bay) + chuyển cảnh (quả khổng lồ bay vút qua màn, trời đổi sắc) là effect của màn thông tin.
 *
 * Bảy bố cục lấy CHUYẾN BAY KHINH KHÍ CẦU làm ý chính: ảnh là vỏ quả cầu, là ô nhìn qua ống nhòm, là cờ, là bưu thiếp; tông
 * hồng đào + vàng nắng sớm + kem. Nền rạng đông tối vừa (trời tím than, chân trời sáng) → viền phát quang (không dùng `sang`).
 *   qua-cau       1 ảnh  ảnh là vỏ một quả khinh khí cầu lớn: đường may múi, dải váy răng cưa, giỏ mây, lửa đốt từng đợt
 *   hai-qua       2 ảnh  hai quả bay đôi lệch tầng, khổ ngang có dây cờ nhỏ nối hai giỏ
 *   ong-nhom      1 ảnh  nhìn qua ống nhòm: ảnh trong khung hai mắt kính (khổ dọc xếp chồng), mở dần như chỉnh nét
 *   co-duoi-nheo  3 ảnh  ba lá cờ đuôi nheo treo trên dây căng giữa hai quả cầu nhỏ (khổ dọc: hai dây)
 *   may-om        4 ảnh  bốn ảnh viền trên hình mây, chân ảnh có mây bông ôm, trôi lững lờ
 *   chum-cau      5 ảnh  chùm năm quả cầu ảnh nhiều cỡ bay lên lệch nhịp
 *   buu-thiep     6 ảnh  sáu tem bưu thiếp răng cưa có dấu bưu điện; quả cầu nhỏ bay dọc đường chấm nối hành trình
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Vỏ cầu rộng nhất ở 0,42 chiều cao — đúng chỗ mặt người (0,4) nên khung không cắt mặt; KHÔNG kẻ đường may ở giữa vỏ.
 * ⚠️ Ống nhòm: viền chỉ đi theo ĐƯỜNG BAO NGOÀI hai mắt kính (hai cung), vẽ trọn hai vòng tròn là có vạch cắt qua giữa ảnh.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var DAO = '255, 176, 146';
  var VANG = '255, 214, 160';
  var KEM = '255, 244, 230';

  /* Bộ màu quả cầu: [màu múi 1, màu múi 2, màu vải miệng cầu] — đổi theo slot.index */
  var BO = [
    ['#e8384f', '#ffd166', '#6a1a28'],
    ['#14a8a0', '#fff1d6', '#0e5a58'],
    ['#ff7a3c', '#9b5de5', '#4a2050'],
    ['#2456c8', '#f6c22a', '#14306a'],
    ['#e8508a', '#ffe0ea', '#5a1a3a'],
    ['#2aa04a', '#f2d43a', '#1a5a2a']
  ];

  function bo(i) {
    return BO[((i % BO.length) + BO.length) % BO.length];
  }

  /** Vỏ khinh khí cầu: đỉnh ở (cx, y0), rộng w, cao h, miệng rộng 0,28w ở đáy. */
  function vo(cx, y0, w, h) {
    return function (g) {
      g.moveTo(cx, y0);
      g.bezierCurveTo(cx + w * 0.3, y0, cx + w / 2, y0 + h * 0.17, cx + w / 2, y0 + h * 0.42);
      g.bezierCurveTo(cx + w / 2, y0 + h * 0.66, cx + w * 0.2, y0 + h * 0.8, cx + w * 0.14, y0 + h);
      g.lineTo(cx - w * 0.14, y0 + h);
      g.bezierCurveTo(cx - w * 0.2, y0 + h * 0.8, cx - w / 2, y0 + h * 0.66, cx - w / 2, y0 + h * 0.42);
      g.bezierCurveTo(cx - w / 2, y0 + h * 0.17, cx - w * 0.3, y0, cx, y0);
      g.closePath();
    };
  }

  /** Giỏ mây ở tâm trên (cx, y), rộng bw, cao bh: đan dọc + ngang, vành trên sẫm. */
  function gio(ctx, R, cx, y, bw, bh) {
    var x = cx - bw / 2;
    var gr = ctx.createLinearGradient(x, 0, x + bw, 0);
    gr.addColorStop(0, 'rgb(120, 74, 40)');
    gr.addColorStop(0.4, 'rgb(196, 140, 80)');
    gr.addColorStop(1, 'rgb(104, 62, 34)');
    ctx.fillStyle = gr;
    K.roundRectPath(ctx, x, y, bw, bh, bw * 0.08);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 32, 18, .7)';
    ctx.lineWidth = Math.max(1, bw * 0.02);
    ctx.beginPath();
    for (var i = 1; i < 6; i++) {
      ctx.moveTo(x + bw * i / 6, y + bh * 0.2);
      ctx.lineTo(x + bw * i / 6, y + bh);
    }
    ctx.moveTo(x, y + bh * 0.6);
    ctx.lineTo(x + bw, y + bh * 0.6);
    ctx.stroke();
    ctx.fillStyle = 'rgb(84, 48, 28)';
    ctx.fillRect(x - bw * 0.04, y, bw * 1.08, bh * 0.2);
  }

  /** Miệng vải + dây treo + giỏ + lửa đốt (từng đợt) dưới vỏ cầu (cx, y0, w, h). */
  function duoiCau(ctx, R, cx, y0, w, h, lt, alpha, mau, pha) {
    if (alpha <= 0.01) return;
    var ym = y0 + h;
    var yv = ym + w * 0.06;
    var bw = w * 0.2;
    var bh = w * 0.15;
    var yg = ym + w * 0.21;
    ctx.save();
    ctx.globalAlpha = alpha;
    // vải miệng cầu
    ctx.fillStyle = mau[2];
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.14, ym - 1);
    ctx.lineTo(cx + w * 0.14, ym - 1);
    ctx.lineTo(cx + w * 0.1, yv);
    ctx.lineTo(cx - w * 0.1, yv);
    ctx.closePath();
    ctx.fill();
    // dây treo
    ctx.strokeStyle = 'rgba(70, 44, 36, .9)';
    ctx.lineWidth = Math.max(1, w * 0.007);
    ctx.beginPath();
    [-1, -0.35, 0.35, 1].forEach(function (k) {
      ctx.moveTo(cx + k * w * 0.1, yv);
      ctx.lineTo(cx + k * bw * 0.45, yg);
    });
    ctx.stroke();
    gio(ctx, R, cx, yg, bw, bh);
    // lửa: bùng từng đợt (pha theo quả), có bao mềm
    var f = Math.pow(Math.max(0, Math.sin(lt * 0.9 + pha)), 6);
    if (f > 0.02) {
      ctx.globalCompositeOperation = 'lighter';
      var fr = w * 0.09 * (0.6 + 0.4 * f) * (1 + 0.08 * Math.sin(lt * 23 + pha));
      ctx.globalAlpha = alpha * f;
      ctx.drawImage(R.lua, cx - fr * 0.6, ym - fr * 0.8, fr * 1.2, fr * 2.2);
      ctx.globalAlpha = alpha * f * 0.5;
      ctx.drawImage(R.lua, cx - w * 0.3, ym - w * 0.3, w * 0.6, w * 0.5);
    }
    ctx.restore();
  }

  /** Đường may múi + dải váy răng cưa + chỏm màu trên vỏ ảnh (không kẻ giữa vỏ — chỗ mặt người). */
  function trangTriVo(ctx, R, cx, y0, w, h, alpha, mau) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    // đường may: chính hình vỏ, co ngang 0,45 / 0,8
    ctx.strokeStyle = 'rgba(' + KEM + ', .34)';
    ctx.lineWidth = Math.max(1, w * 0.004);
    [0.48, 0.8].forEach(function (k) {
      ctx.beginPath();
      vo(cx, y0, w * k, h)(ctx);
      ctx.stroke();
    });
    // dải váy dưới đáy vỏ: sọc hai màu, mép trên răng cưa
    ctx.beginPath();
    vo(cx, y0, w, h)(ctx);
    ctx.clip();
    var yb = y0 + h * 0.86;
    var n = 10;
    for (var i = 0; i < n; i++) {
      ctx.fillStyle = mau[i % 2];
      ctx.fillRect(cx - w / 2 + i * w / n, yb, w / n + 1, h * 0.15);
    }
    ctx.fillStyle = mau[1];
    ctx.beginPath();
    var rc = 14;
    for (var j = 0; j <= rc; j++) {
      var x = cx - w * 0.3 + j * w * 0.6 / rc;
      ctx.lineTo(x, yb + (j % 2 ? -h * 0.025 : h * 0.005));
    }
    ctx.lineTo(cx + w * 0.3, yb + h * 0.02);
    ctx.lineTo(cx - w * 0.3, yb + h * 0.02);
    ctx.closePath();
    ctx.fill();
    // chỏm đỉnh
    ctx.fillStyle = mau[0];
    ctx.beginPath();
    ctx.ellipse(cx, y0, w * 0.16, h * 0.045, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Quả khinh khí cầu ảnh: vỏ rộng w, đỉnh y0. Tổng cao ≈ 1,48w (vỏ 1,12w + giỏ). */
  function cauAnh(ctx, R, slot, cx, y0, w, lt, dur, alpha, day) {
    if (alpha <= 0.01) return;
    var h = w * 1.12;
    var mau = bo(slot.index);
    S.khung(ctx, R, slot, vo(cx, y0, w, h), cx - w / 2, y0, w, h, lt, dur, alpha, day);
    trangTriVo(ctx, R, cx, y0, w, h, alpha, mau);
    duoiCau(ctx, R, cx, y0, w, h, lt, alpha, mau, slot.index * 1.9);
  }

  /** Quả cầu nhỏ trang trí (không ảnh): múi sọc màu + bóng khối. */
  function cauNho(ctx, R, cx, y0, w, lt, alpha, mau, pha) {
    if (alpha <= 0.01) return;
    var h = w * 1.12;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    vo(cx, y0, w, h)(ctx);
    ctx.save();
    ctx.clip();
    var n = 8;
    for (var i = 0; i < n; i++) {
      ctx.fillStyle = mau[i % 2];
      ctx.fillRect(cx - w / 2 + i * w / n, y0, w / n + 1, h);
    }
    ctx.drawImage(R.khoi, cx - w * 0.6, y0 - h * 0.05, w * 1.2, h * 1.1);
    ctx.restore();
    ctx.strokeStyle = 'rgba(' + KEM + ', .5)';
    ctx.lineWidth = Math.max(1, w * 0.012);
    ctx.stroke();
    ctx.restore();
    duoiCau(ctx, R, cx, y0, w, h, lt, alpha, mau, pha);
  }

  /** Đường bao ngoài hai mắt ống nhòm: hai vòng bán kính r cách tâm ±d theo trục ngang (hoặc dọc nếu `doc`). */
  function ongNhom(cx, cy, r, d, doc) {
    var al = Math.acos(Math.min(0.999, d / r));
    var q = doc ? Math.PI / 2 : 0;
    var c1x = doc ? cx : cx + d;
    var c1y = doc ? cy + d : cy;
    var c2x = doc ? cx : cx - d;
    var c2y = doc ? cy - d : cy;
    return function (g) {
      g.arc(c1x, c1y, r, -(Math.PI - al) + q, Math.PI - al + q);
      g.arc(c2x, c2y, r, al + q, TAU - al + q);
      g.closePath();
    };
  }

  /** Dây căng võng giữa hai điểm; trả hàm y theo x (parabol trùng đường cong quadratic). */
  function day(ctx, R, x0, y0, x1, y1, vong, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(' + KEM + ', .8)';
    ctx.lineWidth = Math.max(1, R.u * 0.14);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + vong * 2, x1, y1);
    ctx.stroke();
    ctx.restore();
    return function (x) {
      var k = (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * k + vong * 4 * k * (1 - k);
    };
  }

  /** Cờ tam giác nhỏ trên dây ở x (đỉnh treo theo hàm y), phất nhẹ. */
  function coNho(ctx, R, yDay, x, s, lt, alpha, mau) {
    var y = yDay(x);
    var p = Math.sin(lt * 2.4 + x * 0.01) * s * 0.12;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = mau;
    ctx.beginPath();
    ctx.moveTo(x - s / 2, y);
    ctx.lineTo(x + s / 2, yDay(x + s / 2) - yDay(x) + y);
    ctx.lineTo(x + p, y + s * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Cờ đuôi nheo: chữ nhật đứng, đáy khoét chữ V. */
  function coDuoi(x, y, w, h) {
    return function (g) {
      g.moveTo(x, y);
      g.lineTo(x + w, y);
      g.lineTo(x + w, y + h);
      g.lineTo(x + w / 2, y + h - w * 0.24);
      g.lineTo(x, y + h);
      g.closePath();
    };
  }

  /** Viền trên hình mây (ba bướu), thân chữ nhật bo đáy. Hộp (x, y, w, h). */
  function mayTren(x, y, w, h) {
    var r = w * 0.08;
    return function (g) {
      g.moveTo(x, y + h - r);
      g.lineTo(x, y + w * 0.3);
      g.arc(x + w * 0.2, y + w * 0.3, w * 0.2, Math.PI, Math.PI * 1.75);
      g.arc(x + w * 0.52, y + w * 0.2, w * 0.2, Math.PI * 1.1, Math.PI * 1.9);
      g.arc(x + w * 0.82, y + w * 0.3, w * 0.18, Math.PI * 1.25, TAU);
      g.lineTo(x + w, y + h - r);
      g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      g.lineTo(x + r, y + h);
      g.quadraticCurveTo(x, y + h, x, y + h - r);
      g.closePath();
    };
  }

  /** Đám mây bông (sprite) tâm (cx, cy), rộng w. */
  function may(ctx, R, cx, cy, w, alpha) {
    if (alpha <= 0.01) return;
    var h = w * R.may.height / R.may.width;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(R.may, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
  }

  /** Tem bưu chính: nền kem có răng cưa (đục lỗ bằng destination-out), dựng một lần mỗi cỡ. */
  function tem(R, w, h, m) {
    var khoa = Math.round(w) + 'x' + Math.round(h);
    var bo2 = R.temCache || (R.temCache = {});
    if (bo2[khoa]) return bo2[khoa];
    if (Object.keys(bo2).length > 8) bo2 = R.temCache = {};
    var W = Math.ceil(w + m * 2);
    var H = Math.ceil(h + m * 2);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = 'rgb(252, 244, 230)';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(200, 120, 100, .55)';
    g.lineWidth = Math.max(1, m * 0.08);
    g.strokeRect(m * 0.55, m * 0.55, W - m * 1.1, H - m * 1.1);
    g.globalCompositeOperation = 'destination-out';
    var r = m * 0.3;
    var buoc = m * 0.95;
    g.beginPath();
    for (var x = buoc / 2; x < W; x += buoc) {
      g.moveTo(x + r, 0); g.arc(x, 0, r, 0, TAU);
      g.moveTo(x + r, H); g.arc(x, H, r, 0, TAU);
    }
    for (var y = buoc / 2; y < H; y += buoc) {
      g.moveTo(r, y); g.arc(0, y, r, 0, TAU);
      g.moveTo(W + r, y); g.arc(W, y, r, 0, TAU);
    }
    g.fill();
    bo2[khoa] = c;
    return c;
  }

  /** Dấu bưu điện: vòng tròn kép + ba sóng ngang, mực tím nhạt, đóng ở góc trên phải ảnh. */
  function dauBuuDien(ctx, R, x, y, r, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = 'rgba(70, 40, 90, .8)';
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.moveTo(x + r * 0.72, y);
    ctx.arc(x, y, r * 0.72, 0, TAU);
    for (var i = -1; i <= 1; i++) {
      var yy = y + i * r * 0.32;
      ctx.moveTo(x - r * 1.9, yy);
      for (var k = 1; k <= 8; k++) ctx.quadraticCurveTo(x - r * 1.9 + (k - 0.5) * r * 0.24, yy + (k % 2 ? -1 : 1) * r * 0.12, x - r * 1.9 + k * r * 0.24, yy);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* Chỗ đặt [cx theo bề ngang, đỉnh y theo bề cao, rộng vỏ theo cạnh ngắn] cho chùm năm quả. Đã soi không chạm nhau. */
  var CHUM = {
    ngang: [[0.5, 0.1, 0.42], [0.26, 0.2, 0.34], [0.74, 0.06, 0.34], [0.09, 0.5, 0.26], [0.91, 0.46, 0.26]],
    doc: [[0.5, 0.37, 0.56], [0.25, 0.04, 0.4], [0.76, 0.12, 0.38], [0.2, 0.7, 0.3], [0.8, 0.65, 0.3]]
  };
  var MAY = {
    ngang: [[0.14, 0.12, 0.18], [0.38, 0.28, 0.18], [0.62, 0.12, 0.18], [0.86, 0.28, 0.18]],
    doc: [[0.27, 0.05, 0.4], [0.73, 0.1, 0.4], [0.27, 0.5, 0.4], [0.73, 0.55, 0.4]]
  };
  var TEM = {
    ngang: [[0.18, 0.25], [0.5, 0.25], [0.82, 0.25], [0.18, 0.75], [0.5, 0.75], [0.82, 0.75]],
    doc: [[0.25, 0.19], [0.75, 0.19], [0.25, 0.5], [0.75, 0.5], [0.25, 0.81], [0.75, 0.81]]
  };

  var LAYOUTS = {
    /* QUẢ CẦU: ảnh là vỏ một quả khinh khí cầu lớn, bồng bềnh lên xuống, lửa đốt từng đợt; tên đôi ở dưới. */
    'qua-cau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.8 : H * 0.54;
      var y0 = (P ? H * 0.08 : H * 0.04) + Math.sin(lt * 0.6) * R.u * 0.8;
      var cx = W / 2 + Math.sin(lt * 0.35) * R.u * 0.6;
      cauAnh(ctx, R, s.slots[0], cx, y0, w, lt, dur, a, 1.2);
      S.ten(ctx, R, W / 2, H * (P ? 0.85 : 0.92), lt, dur, 1.4);
    },

    /* HAI QUẢ: hai quả bay đôi lệch tầng, lệch nhịp; khổ ngang có dây cờ nhỏ võng giữa hai giỏ. */
    'hai-qua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.56 : H * 0.44;
      var CHO = P ? [[0.36, 0.03], [0.64, 0.5]] : [[0.3, 0.06], [0.7, 0.14]];
      var tam = CHO.map(function (c, i) {
        return [c[0] * W + Math.sin(lt * 0.4 + i * 2) * u * 0.5, c[1] * H + Math.sin(lt * 0.6 + i * 2.6) * u * 0.8];
      });
      if (!P) {
        // dây cờ nối hai giỏ
        var yg = function (t) { return t[1] + w * 1.12 + w * 0.3; };
        var a0 = S.hien(lt, dur, 0.3);
        var x0 = tam[0][0] + w * 0.1;
        var x1 = tam[1][0] - w * 0.1;
        var f = day(ctx, R, x0, yg(tam[0]), x1, yg(tam[1]), H * 0.04, a0);
        for (var i = 1; i < 12; i++) coNho(ctx, R, f, x0 + (x1 - x0) * i / 12, u * 1.4, lt, a0, bo(i)[i % 2 ? 0 : 1]);
      }
      s.slots.forEach(function (slot, i) {
        cauAnh(ctx, R, slot, tam[i][0], tam[i][1], w, lt, dur, S.hien(lt, dur, i * 0.18), 1);
      });
    },

    /* ỐNG NHÒM: ảnh trong khung hai mắt kính (khổ dọc xếp chồng), mắt kính mở rộng dần như vừa chỉnh nét. */
    'ong-nhom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      if (a <= 0.01) return;
      var r = P ? W * 0.38 : H * 0.34;
      var d = r * 0.62;
      var cx = W / 2;
      var cy = P ? H * 0.43 : H * 0.45;
      var mo = r * (0.8 + 0.2 * K.easeOut((lt - 0.3) / 1.4));
      var hinh = ongNhom(cx, cy, mo, d, P);
      var bx = P ? r : d + r;
      var by = P ? d + r : r;
      // tối dần quanh ống nhòm như đang ghé mắt nhìn
      ctx.save();
      ctx.globalAlpha = a * 0.45;
      ctx.strokeStyle = 'rgba(16, 8, 26, .6)';
      ctx.lineJoin = 'round';
      [r * 0.9, r * 0.5].forEach(function (lw) {
        ctx.lineWidth = lw;
        ctx.beginPath();
        hinh(ctx);
        ctx.stroke();
      });
      ctx.restore();
      S.khung(ctx, R, s.slots[0], hinh, cx - bx, cy - by, bx * 2, by * 2, lt, dur, a, 1);
      // vành cao su ống nhòm + chỉ sáng
      ctx.save();
      ctx.globalAlpha = a;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgb(30, 22, 38)';
      ctx.lineWidth = r * 0.08;
      ctx.beginPath();
      ongNhom(cx, cy, mo + r * 0.04, d, P)(ctx);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(' + VANG + ', .55)';
      ctx.lineWidth = Math.max(1, r * 0.008);
      ctx.beginPath();
      ongNhom(cx, cy, mo + r * 0.075, d, P)(ctx);
      ctx.stroke();
      // núm chỉnh nét ở chỗ hai mắt giao nhau
      var hx = Math.sqrt(Math.max(0, mo * mo - d * d)) + r * 0.08;
      ctx.fillStyle = 'rgb(42, 32, 52)';
      if (P) K.roundRectPath(ctx, cx + hx - r * 0.02, cy - r * 0.16, r * 0.14, r * 0.32, r * 0.04);
      else K.roundRectPath(ctx, cx - r * 0.16, cy - hx - r * 0.12, r * 0.32, r * 0.14, r * 0.04);
      ctx.fill();
      // vệt loá trên mặt kính
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255, 255, 255, .22)';
      ctx.lineWidth = r * 0.03;
      ctx.lineCap = 'round';
      [-1, 1].forEach(function (b) {
        var ox = P ? cx : cx + b * d;
        var oy = P ? cy + b * d : cy;
        ctx.beginPath();
        ctx.arc(ox, oy, mo * 0.84, Math.PI * 1.1, Math.PI * 1.32);
        ctx.stroke();
      });
      ctx.restore();
      S.ten(ctx, R, W / 2, H * (P ? 0.9 : 0.93), lt, dur, 1.4);
    },

    /* CỜ ĐUÔI NHEO: ba lá cờ ảnh treo trên dây căng giữa hai quả cầu nhỏ, cờ tam giác nhỏ xen giữa; khổ dọc hai dây. */
    'co-duoi-nheo': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      var wb = P ? W * 0.12 : W * 0.075;                  // bề rộng quả cầu nhỏ
      var cw = P ? W * 0.34 : W * 0.19;                   // bề rộng cờ
      var ch = P ? H * 0.27 : H * 0.5;
      // [y đỉnh quả trái, y đỉnh quả phải, các x tâm cờ]
      var DAY = P
        ? [[0.02, 0.035, [0.29, 0.71]], [0.495, 0.48, [0.5]]]
        : [[0.04, 0.06, [0.27, 0.5, 0.73]]];
      var k = 0;
      DAY.forEach(function (dd, n) {
        var xl = W * (P ? 0.09 : 0.06);
        var xr = W - xl;
        var yl = dd[0] * H + Math.sin(lt * 0.6 + n) * u * 0.6;
        var yr = dd[1] * H + Math.sin(lt * 0.6 + n + 2.2) * u * 0.6;
        cauNho(ctx, R, xl, yl, wb, lt, a0, bo(n * 2 + 2), n * 2);
        cauNho(ctx, R, xr, yr, wb, lt, a0, bo(n * 2 + 3), n * 2 + 1.3);
        var dg = wb * 1.12 + wb * 0.36;                   // từ đỉnh quả tới đáy giỏ
        var f = day(ctx, R, xl, yl + dg, xr, yr + dg, H * 0.03, a0);
        // cờ nhỏ ở các khoảng trống giữa cờ lớn
        var mocs = [xl + wb * 0.4].concat(dd[2].map(function (c) { return c * W; }), [xr - wb * 0.4]);
        for (var m = 0; m < mocs.length - 1; m++) {
          var g0 = mocs[m] + (m ? cw / 2 : 0) + u * 0.8;
          var g1 = mocs[m + 1] - (m + 1 < mocs.length - 1 ? cw / 2 : 0) - u * 0.8;
          var so = Math.max(0, Math.floor((g1 - g0) / (u * 2.2)));
          for (var q = 0; q < so; q++) coNho(ctx, R, f, g0 + (g1 - g0) * (q + 0.5) / so, u * 1.3, lt, a0, bo(q + m)[q % 2]);
        }
        dd[2].forEach(function (c) {
          var slot = s.slots[k++];
          if (!slot) return;
          var hx = c * W;
          var hy = f(hx);
          var y = hy + cw * 0.16;
          var x = hx - cw / 2;
          var a = S.hien(lt, dur, k * 0.12);
          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(Math.sin(lt * 0.9 + k * 1.7) * 0.03);
          ctx.translate(-hx, -hy);
          // hai dây chéo từ móc xuống thanh gỗ
          ctx.globalAlpha = a;
          ctx.strokeStyle = 'rgba(' + KEM + ', .8)';
          ctx.lineWidth = Math.max(1, u * 0.12);
          ctx.beginPath();
          ctx.moveTo(x + cw * 0.08, y);
          ctx.lineTo(hx, hy);
          ctx.lineTo(x + cw * 0.92, y);
          ctx.stroke();
          ctx.globalAlpha = 1;
          S.khung(ctx, R, slot, coDuoi(x, y, cw, ch), x, y, cw, ch, lt, dur, a, 0.8);
          // thanh gỗ
          ctx.globalAlpha = a;
          ctx.fillStyle = 'rgb(150, 98, 60)';
          K.roundRectPath(ctx, x - cw * 0.05, y - u * 0.45, cw * 1.1, u * 0.9, u * 0.45);
          ctx.fill();
          ctx.restore();
        });
      });
    },

    /* MÂY ÔM: bốn ảnh viền trên hình mây, chân ảnh chìm trong mây bông, cả khối trôi lững lờ. */
    'may-om': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var bang = MAY[P ? 'doc' : 'ngang'];
      s.slots.forEach(function (slot, i) {
        var c = bang[i];
        var w = c[2] * W;
        var h = w * (P ? 1.36 : 1.45);
        var x = c[0] * W - w / 2;
        var y = c[1] * H + Math.sin(lt * 0.5 + i * 1.6) * R.u * 0.7;
        var a = S.hien(lt, dur, i * 0.12);
        S.khung(ctx, R, slot, mayTren(x, y, w, h), x, y, w, h, lt, dur, a, 0.8);
        var troi = Math.sin(lt * 0.3 + i * 2) * w * 0.05;
        // mây nhỏ bên hông chọn phía HƯỚNG VÀO GIỮA màn — phía ngoài là chạm mép
        var trong = c[0] < 0.5 ? 1 : 0;
        may(ctx, R, x + (trong ? w * 0.98 : w * 0.02) - troi * 0.6, y + h * 0.8, w * 0.55, a * 0.9);
        may(ctx, R, x + w * 0.5 + troi, y + h - w * 0.02, w * 1.2, a);
      });
    },

    /* CHÙM CẦU: năm quả cầu ảnh nhiều cỡ, mỗi quả bồng bềnh lệch nhịp, cả chùm nhích lên chậm. */
    'chum-cau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var bang = CHUM[P ? 'doc' : 'ngang'];
      var ngan = Math.min(W, H);
      var len = (0.5 - lt / dur) * R.u * 1.6;
      // vẽ quả nhỏ trước (xa), quả lớn sau (gần)
      [3, 4, 1, 2, 0].forEach(function (i) {
        var slot = s.slots[i];
        if (!slot) return;
        var c = bang[i];
        var w = c[2] * ngan;
        var cx = c[0] * W + Math.sin(lt * 0.35 + i * 1.3) * R.u * 0.5;
        var y0 = c[1] * H + len + Math.sin(lt * 0.55 + i * 2.1) * R.u * 0.7;
        cauAnh(ctx, R, slot, cx, y0, w, lt, dur, S.hien(lt, dur, i * 0.1), 0.8);
      });
    },

    /* BƯU THIẾP: sáu tem răng cưa có dấu bưu điện; quả cầu nhỏ bay dọc đường chấm nối hành trình (khổ dọc bay lên). */
    'buu-thiep': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      var bang = TEM[P ? 'doc' : 'ngang'];
      var w = P ? W * 0.34 : W * 0.24;
      var h = P ? H * 0.24 : H * 0.31;
      var m = Math.min(w, h) * 0.07;
      // đường chấm hành trình: hiện dần theo quả cầu
      var tien = 0.06 + 0.88 * K.smooth((lt - 0.4) / (dur - 1.4));
      var diem = function (k) {
        return P ? [W / 2 + Math.sin(k * TAU * 1.5) * W * 0.02, H * (0.97 - 0.94 * k)]
          : [W * (0.03 + 0.94 * k), H / 2 + Math.sin(k * TAU * 1.5) * H * 0.025];
      };
      s.slots.forEach(function (slot, i) {
        var c = bang[i];
        var cx = c[0] * W;
        var cy = c[1] * H;
        var a = S.hien(lt, dur, i * 0.1);
        if (a <= 0.01) return;
        var t = tem(R, w, h, m);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((K.hash(slot.index * 2.3) - 0.5) * 0.08 + Math.sin(lt * 0.4 + i) * 0.006);
        ctx.globalAlpha = a * 0.45;
        ctx.fillStyle = 'rgb(12, 6, 20)';
        ctx.fillRect(-t.width / 2 + u * 0.4, -t.height / 2 + u * 0.6, t.width, t.height);
        ctx.globalAlpha = a;
        ctx.drawImage(t, -t.width / 2, -t.height / 2);
        S.anh(ctx, R, slot, function (g) { g.rect(-w / 2, -h / 2, w, h); }, -w / 2, -h / 2, w, h, lt, dur, a);
        dauBuuDien(ctx, R, w * 0.36, -h * 0.3, Math.min(w, h) * 0.12, a);
        ctx.restore();
      });
      ctx.save();
      ctx.globalAlpha = a0 * 0.85;
      ctx.strokeStyle = 'rgba(' + KEM + ', .85)';
      ctx.lineWidth = Math.max(1, u * 0.2);
      ctx.setLineDash([u * 0.7, u * 0.6]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (var j = 0; j <= 60; j++) {
        var k = tien * j / 60;
        var p = diem(k);
        if (j) ctx.lineTo(p[0], p[1]);
        else ctx.moveTo(p[0], p[1]);
      }
      ctx.stroke();
      ctx.restore();
      var p1 = diem(tien);
      var wb = P ? W * 0.06 : W * 0.045;
      cauNho(ctx, R, p1[0], p1[1] - wb * 1.25, wb, lt, a0, bo(0), 0);
    }
  };

  S.dinh('khinh-khi-cau', {
    effect: 'khinh-khi-cau',
    mau: [VANG, DAO, KEM],
    nen: ['#1d1636', '#73396a', '#f0a088'],
    setup: function (R) {
      // lửa đốt: lõi trắng vàng → cam → tắt
      R.lua = K.radialSprite(64, [[0, 'rgba(255, 252, 230, 1)'], [0.25, 'rgba(255, 206, 100, .9)'], [0.6, 'rgba(255, 130, 50, .35)'], [1, 'rgba(255, 90, 30, 0)']]);
      // bóng khối cho quả cầu nhỏ: sáng góc trên trái, tối mép
      var c = K.makeCanvas(128, 128);
      var g = c.getContext('2d');
      var rg = g.createRadialGradient(46, 40, 0, 64, 64, 82);
      rg.addColorStop(0, 'rgba(255, 255, 255, .4)');
      rg.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
      rg.addColorStop(1, 'rgba(30, 14, 40, .55)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 128, 128);
      R.khoi = c;
      // mây bông: MỘT khối liền (hợp các cụm tròn) tô dải dọc kem → hồng tím, vài đốm sáng đỉnh cụm, rồi nhoè nhẹ cả khối.
      // Tô từng cụm bằng gradient tròn riêng thì mép cụm nào cũng hiện → trông như chùm ngọc trai.
      var CUM = [[70, 140, 50], [122, 118, 64], [192, 96, 78], [272, 82, 88], [352, 98, 78], [420, 122, 62], [462, 146, 42],
        [130, 154, 52], [210, 150, 64], [300, 150, 68], [384, 152, 56]];
      var tho = K.makeCanvas(512, 220);
      var tg = tho.getContext('2d');
      var doc = tg.createLinearGradient(0, 10, 0, 210);
      doc.addColorStop(0, 'rgb(255, 251, 246)');
      doc.addColorStop(0.55, 'rgb(252, 234, 234)');
      doc.addColorStop(1, 'rgb(214, 176, 206)');
      tg.fillStyle = doc;
      tg.beginPath();
      CUM.forEach(function (p) { tg.moveTo(p[0] + p[2], p[1]); tg.arc(p[0], p[1], p[2], 0, TAU); });
      tg.fill();
      tg.globalCompositeOperation = 'source-atop';
      CUM.forEach(function (p) {
        var hg = tg.createRadialGradient(p[0] - p[2] * 0.25, p[1] - p[2] * 0.45, 0, p[0] - p[2] * 0.25, p[1] - p[2] * 0.45, p[2] * 0.8);
        hg.addColorStop(0, 'rgba(255, 255, 255, .55)');
        hg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        tg.fillStyle = hg;
        tg.fillRect(0, 0, 512, 220);
      });
      var mc = K.makeCanvas(512, 220);
      var mg = mc.getContext('2d');
      mg.filter = 'blur(3px)';
      mg.drawImage(tho, 0, 0);
      R.may = mc;
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#fffaf4',
      inkSoft: '#f4e2d4',
      accent: '#ffc8a0',
      accentDeep: '#ffe0c8',
      line: '255, 210, 170',
      metal: [[0, '#fffaf0'], [0.32, '#ffdcc0'], [0.62, '#f4a07c'], [1, '#fff2e2']],
      shine: '255, 240, 224',
      textGlow: 'rgba(255, 170, 130, .42)',
      textHalo: 'rgba(28, 18, 40, .92)',
      paper: '#3d2456',
      paperStroke: 'rgba(255, 210, 170, .5)',
      printRadius: 0.7,
      blank: '#3a2450',
      blankLine: '255, 210, 170',
      blankText: '255, 244, 232',
      blankLabel: '244, 226, 212',
      shadow: 'rgba(14, 8, 22, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '16, 10, 26',
      wash: '30, 20, 50'
    }
  });
})(window);
