/*
 * Mẫu cưới "Tháp Champagne" (thap-champagne) — đợt 5, 10 mẫu sao rơi / lấp lánh, 2026-11-01.
 * Khách thấy: "Tháp ly champagne lấp lánh; đổi cảnh, rượu vàng dâng ngập màn, bọt nhũ bay."
 *
 * Tông: mẫu NỀN SÁNG — ngà ấm, vàng sâm panh. Chữ nâu vàng đậm (template.css) → nệm sau chữ là màu sáng
 * rgba(252, 246, 232, …), không phải nệm tối.
 *
 * Nền (dựng sẵn trong layout, bốn canvas): phông ngà có vầng sáng vàng + hoa văn vảy quạt nhũ rất nhạt (chừa giữa) +
 * mặt bàn viền vàng + hai tháp ly coupe. Ly vẽ tử tế một lần thành sprite (buildLy): bầu thuỷ tinh có viền sáng, rượu
 * vàng có mặt rượu, thân, đế, ánh cong; tháp xếp tầng kiểu kim tự tháp, có hàng ly sau mờ hơn cho ra chiều sâu, có bóng
 * phản trên mặt bàn. Ngang: tháp 5 tầng + tháp 4 tầng ở hai góc dưới. Dọc: tháp lệch 5 tầng + tháp nhỏ 3 tầng ở đáy.
 * Mỗi khung: bụi nhũ rơi chậm, sao bốn cánh lơ lửng, bọt khí bay từ tháp lên, bọt trong ly, ánh loé trên miệng ly.
 *
 * CHUYỂN CẢNH = RƯỢU DÂNG NGẬP MÀN: dòng rượu từ mép trên đổ xuống đỉnh tháp và giữa màn, tràn qua từng tầng ly thành
 * thác nhỏ (bắn giọt), mức rượu vàng dâng từ đáy lên ngập cả màn: mặt rượu có hai lớp sóng, viền bọt kem, ánh loé; trong
 * lòng rượu có lưới sáng lăn tăn, cột sáng và hàng nghìn bọt nhũ cuộn lên. Rồi rượu rút xuống, để lộ phông sắc mới
 * (ngà / hồng đào nhạt / vàng nhạt) và tháp đổi bên, nhũ vàng rơi lả tả ở vùng ngoài.
 * Nhịp gốc: dâng RISE0 → RISE1 (ngập kín ~0,6), rút từ RUT0, mép rượu xuống dưới khối chữ ở ~0,96 (chữ hiện 1,0),
 * rút hết ở RUT1. CHAM = 1,5 nên trên màn thật: ngập kín ~0,9–1,1 s, chữ mới hiện ~1,5 s.
 * Mốc sát nhau: mức rượu = MAX các mốc (mỗi mốc liên tục) nên không nhảy.
 * ⚠️ Đổi phông chỉ xảy ra ở Q_DOI = 0,64, lúc mức rượu ≥ 1,1 (mép sóng ngoài khung) và body rượu đục 100 %: không cần
 *    hoà sắc, không lộ cú đổi. Sửa RISE/RUT phải giữ điều này. LTOP > 1 để vận tốc đột ngột ở đầu pha rút nằm NGOÀI khung.
 * ⚠️ Nền sáng: 'lighter' trên ngà ra trắng, mất hút. Hạt trên nền vẽ source-over bằng màu vàng đậm; 'lighter' chỉ dùng
 *    bên trong khối rượu.
 * ⚠️ Mọi thứ gắn tháp (ánh loé, bọt) lưu toạ độ bố cục gốc, lật bằng hàm lat() theo biến thể cảnh.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu. fr() xử lý được t âm ở khung đầu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;        // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc); mọi hằng số giờ dưới đây theo nhịp gốc
  var RISE0 = 0.2;       // rượu bắt đầu dâng
  var RISE1 = 0.66;      // mức rượu đạt LTOP
  var RUT0 = 0.69;       // bắt đầu rút
  var RUT1 = 1.41;       // rút hết
  var L0 = -0.09;        // mức rượu lúc nghỉ (dưới đáy khung)
  var LTOP = 1.25;       // mức đỉnh (trên đỉnh khung)
  var Q_DOI = 0.64;      // giây đổi phông, sau mốc
  var TR = 1.8;          // mốc thôi được vẽ
  var SO_CANH = 4;

  /* Phông từng cảnh: [giữa, lưng chừng, mép, màu vầng sáng] */
  var PHONG = [
    ['#fffaf0', '#fbf1dc', '#efddb8', '238, 190, 92'],     // ngà
    ['#fff8f3', '#fdeee5', '#f6dacb', '244, 186, 150'],    // hồng đào nhạt
    ['#fffdf0', '#fdf5d6', '#f5e4b0', '236, 200, 96'],     // vàng nhạt
    ['#fffaf3', '#f9eedf', '#ead5ba', '226, 170, 112']     // ngà hồng
  ];

  function fr(v) {
    return v - Math.floor(v);
  }

  function sm(a, b, v) {
    return E.smooth((v - a) / (b - a));
  }

  /** Mức rượu (0 = đáy khung, 1 = đỉnh khung) ở q giây sau mốc. */
  function mucRuou(q) {
    var k;
    if (q <= RISE0) return L0;
    if (q < RISE1) {
      k = (q - RISE0) / (RISE1 - RISE0);
      return L0 + (LTOP - L0) * Math.pow(k, 1.7);
    }
    if (q < RUT0) return LTOP;
    if (q < RUT1) {
      k = (q - RUT0) / (RUT1 - RUT0);
      return LTOP - (LTOP - L0) * (1 - Math.pow(1 - k, 3));
    }
    return L0;
  }

  /* ── Nhiễu tuần hoàn hai chiều, cho lưới sáng trong lòng rượu (lát kín không lộ mối) ── */
  function vnoiseP(x, y, seed, px) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var x0 = ((xi % px) + px) % px;
    var y0 = ((yi % px) + px) % px;
    var x1 = (x0 + 1) % px;
    var y1 = (y0 + 1) % px;
    var a = E.hash2(x0 + seed * 1013, y0);
    var b = E.hash2(x1 + seed * 1013, y0);
    var c = E.hash2(x0 + seed * 1013, y1);
    var d = E.hash2(x1 + seed * 1013, y1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbmP(x, y, seed, px) {
    return (vnoiseP(x, y, seed, px) * 4 + vnoiseP(x * 2, y * 2, seed + 7, px * 2) * 2) / 6;
  }

  /** Lưới sáng lăn tăn (caustic): đường đồng mức của hai trường nhiễu. Dùng chung mọi khổ. */
  var causticCache = null;
  function buildCaustic() {
    if (causticCache) return causticCache;
    var W = 512;
    var c = E.makeCanvas(W, W);
    var g = c.getContext('2d');
    var img = g.createImageData(W, W);
    var d = img.data;
    for (var j = 0; j < W; j++) {
      for (var i = 0; i < W; i++) {
        var x = i / W * 10;
        var y = j / W * 10;
        var n1 = fbmP(x, y, 3, 10);
        var n2 = fbmP(x, y, 19, 10);
        var a = Math.pow(Math.max(0, 1 - Math.abs(n1 - 0.5) * 22), 2);
        var b = Math.pow(Math.max(0, 1 - Math.abs(n2 - 0.5) * 22), 2);
        var p = (j * W + i) * 4;
        d[p] = 255;
        d[p + 1] = 224;
        d[p + 2] = 148;
        d[p + 3] = Math.min(255, (a + b) * 215);
      }
    }
    g.putImageData(img, 0, 0);
    causticCache = c;
    return c;
  }

  /** Sao bốn cánh trên nền SÁNG: quầng vàng + bốn cánh lõm, lõi trắng ngà, chân vàng đậm. */
  function buildSao(R, cham, vang) {
    R = Math.max(4, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    g.translate(R, R);
    var q = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.62);
    q.addColorStop(0, 'rgba(' + vang + ', .5)');
    q.addColorStop(0.4, 'rgba(' + vang + ', .16)');
    q.addColorStop(1, 'rgba(' + vang + ', 0)');
    g.fillStyle = q;
    g.fillRect(-R, -R, R * 2, R * 2);
    function canh(L, N) {
      g.beginPath();
      g.moveTo(0, -L);
      g.quadraticCurveTo(N, -N, L, 0);
      g.quadraticCurveTo(N, N, 0, L);
      g.quadraticCurveTo(-N, N, -L, 0);
      g.quadraticCurveTo(-N, -N, 0, -L);
      g.closePath();
    }
    var t = g.createRadialGradient(0, 0, 0, 0, 0, R);
    t.addColorStop(0, cham);
    t.addColorStop(0.45, 'rgb(' + vang + ')');
    t.addColorStop(1, 'rgba(' + vang + ', .55)');
    g.fillStyle = t;
    canh(R, R * 0.07);
    g.fill();
    g.fillStyle = '#fffdf2';
    canh(R * 0.42, R * 0.04);
    g.fill();
    return c;
  }

  /** Bọt khí: vòng mảnh + đốm sáng. */
  function buildBot(R, vien, sang) {
    R = Math.max(4, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, R * 0.62, R, R, R * 0.96);
    q.addColorStop(0, vien.replace('A', '0'));
    q.addColorStop(0.75, vien.replace('A', '.85'));
    q.addColorStop(1, vien.replace('A', '0'));
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.fillStyle = sang;
    g.beginPath();
    g.arc(R * 0.68, R * 0.66, R * 0.17, 0, TAU);
    g.fill();
    return c;
  }

  /** Vẽ đường dáng bầu ly, gốc toạ độ ở tâm miệng ly. */
  function dangBau(g, R) {
    g.beginPath();
    g.moveTo(-R, 0);
    g.bezierCurveTo(-R, R * 0.34, -R * 0.46, R * 0.6, -R * 0.07, R * 0.66);
    g.lineTo(R * 0.07, R * 0.66);
    g.bezierCurveTo(R * 0.46, R * 0.6, R, R * 0.34, R, 0);
    g.ellipse(0, 0, R, R * 0.17, 0, 0, Math.PI, true);
    g.closePath();
  }

  /** Ly coupe: trả { c, ox, oy, sc } — tâm miệng ly nằm ở (ox, oy) của ảnh; vẽ ở cỡ gấp đôi cho nét mịn. */
  function buildLy(R0) {
    var R = Math.ceil(R0 * 2);
    var cw = Math.ceil(R * 2.5);
    var ch = Math.ceil(R * 2.1);
    var ox = cw / 2;
    var oy = R * 0.3;
    var c = E.makeCanvas(cw, ch);
    var g = c.getContext('2d');
    g.translate(ox, oy);
    g.lineCap = 'round';
    g.lineJoin = 'round';

    // thân + cục nối + đế
    var th = g.createLinearGradient(-R * 0.07, 0, R * 0.07, 0);
    th.addColorStop(0, 'rgba(142, 104, 48, .7)');
    th.addColorStop(0.35, 'rgba(255, 255, 250, .95)');
    th.addColorStop(0.65, 'rgba(236, 214, 170, .8)');
    th.addColorStop(1, 'rgba(126, 90, 38, .7)');
    g.fillStyle = th;
    g.beginPath();
    g.moveTo(-R * 0.07, R * 0.66);
    g.bezierCurveTo(-R * 0.03, R * 0.8, -R * 0.026, R * 1.05, -R * 0.09, R * 1.33);
    g.lineTo(R * 0.09, R * 1.33);
    g.bezierCurveTo(R * 0.026, R * 1.05, R * 0.03, R * 0.8, R * 0.07, R * 0.66);
    g.closePath();
    g.fill();
    var de = g.createLinearGradient(-R * 0.56, 0, R * 0.56, 0);
    de.addColorStop(0, 'rgba(255, 255, 250, .78)');
    de.addColorStop(0.5, 'rgba(232, 210, 166, .5)');
    de.addColorStop(1, 'rgba(250, 240, 214, .78)');
    g.fillStyle = de;
    g.beginPath();
    g.ellipse(0, R * 1.36, R * 0.56, R * 0.1, 0, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(130, 94, 40, .6)';
    g.lineWidth = R * 0.016;
    g.stroke();
    g.strokeStyle = 'rgba(255, 255, 255, .9)';
    g.lineWidth = R * 0.02;
    g.beginPath();
    g.ellipse(0, R * 1.355, R * 0.5, R * 0.075, 0, Math.PI * 1.05, Math.PI * 1.6);
    g.stroke();

    // kính phần trên mặt rượu: trắng mỏng
    dangBau(g, R);
    g.fillStyle = 'rgba(255, 255, 252, .34)';
    g.fill();

    // rượu trong bầu
    g.save();
    dangBau(g, R);
    g.clip();
    var mat = R * 0.13;
    var ruou = g.createLinearGradient(0, mat, 0, R * 0.66);
    ruou.addColorStop(0, '#f6d27c');
    ruou.addColorStop(0.45, '#e8b348');
    ruou.addColorStop(1, '#c4851f');
    g.fillStyle = ruou;
    g.fillRect(-R * 1.1, mat, R * 2.2, R * 0.6);
    // hai mép tối cho bầu ra khối tròn
    var khoi = g.createRadialGradient(-R * 0.15, R * 0.28, R * 0.1, 0, R * 0.2, R * 1.04);
    khoi.addColorStop(0, 'rgba(255, 238, 180, .55)');
    khoi.addColorStop(0.55, 'rgba(255, 220, 140, 0)');
    khoi.addColorStop(1, 'rgba(120, 72, 14, .55)');
    g.fillStyle = khoi;
    g.fillRect(-R * 1.1, mat, R * 2.2, R * 0.6);
    // mặt rượu
    g.beginPath();
    g.ellipse(0, mat, R * 0.915, R * 0.13, 0, 0, TAU);
    var mg = g.createLinearGradient(-R, 0, R, 0);
    mg.addColorStop(0, '#fff0bd');
    mg.addColorStop(0.5, '#fbdf95');
    mg.addColorStop(1, '#efc261');
    g.fillStyle = mg;
    g.fill();
    g.strokeStyle = 'rgba(255, 252, 232, .9)';
    g.lineWidth = R * 0.016;
    g.stroke();
    g.restore();

    // viền bầu
    dangBau(g, R);
    g.strokeStyle = 'rgba(120, 84, 32, .62)';
    g.lineWidth = R * 0.022;
    g.stroke();

    // ánh cong trái + ánh phụ phải
    g.strokeStyle = 'rgba(255, 255, 255, .92)';
    g.lineWidth = R * 0.05;
    g.beginPath();
    g.moveTo(-R * 0.83, R * 0.17);
    g.bezierCurveTo(-R * 0.78, R * 0.33, -R * 0.6, R * 0.47, -R * 0.42, R * 0.54);
    g.stroke();
    g.strokeStyle = 'rgba(255, 255, 255, .6)';
    g.lineWidth = R * 0.03;
    g.beginPath();
    g.moveTo(R * 0.8, R * 0.22);
    g.bezierCurveTo(R * 0.72, R * 0.34, R * 0.62, R * 0.42, R * 0.5, R * 0.49);
    g.stroke();

    // miệng ly: nửa sau mảnh, nửa trước sáng rõ
    g.strokeStyle = 'rgba(138, 100, 44, .5)';
    g.lineWidth = R * 0.016;
    g.beginPath();
    g.ellipse(0, 0, R, R * 0.17, 0, Math.PI, TAU);
    g.stroke();
    g.strokeStyle = 'rgba(146, 106, 46, .75)';
    g.lineWidth = R * 0.03;
    g.beginPath();
    g.ellipse(0, 0, R, R * 0.17, 0, 0, Math.PI);
    g.stroke();
    g.strokeStyle = 'rgba(255, 255, 255, .98)';
    g.lineWidth = R * 0.016;
    g.beginPath();
    g.ellipse(0, -R * 0.006, R, R * 0.17, 0, 0.15, Math.PI - 0.15);
    g.stroke();
    return { c: c, ox: ox / 2, oy: oy / 2, w: cw / 2, h: ch / 2 };
  }

  /**
   * Danh sách ly một tháp, tầng đáy trước. spec = { x, tang, ban }. Mỗi ly: { x, y, R, tang, sau, ke }.
   * Bước tầng 1,35 R, bước ly 2,04 R: chân ly tầng trên đứng đúng khe hai miệng ly tầng dưới.
   */
  function xepThap(spec, R, yBan) {
    var ly = [];
    var buoc = R * 1.35;
    var yDay = yBan - R * 1.44;
    for (var k = 0; k < spec.tang; k++) {
      var so = spec.tang - k;
      var y = yDay - k * buoc;
      for (var i = 0; i < so; i++) {
        ly.push({ x: spec.x + (i - (so - 1) / 2) * R * 2.04, y: y, R: R, tang: spec.tang - 1 - k, day: k === 0 });
      }
    }
    return ly;
  }

  /** Lớp tháp trong suốt, một bản. */
  function buildThap(W, H, thap, spr, R, yBan) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    thap.forEach(function (T) {
      var rong = T.ly.length ? (R * 2.04 * T.so) / 2 + R * 0.5 : R;
      // khay vàng dưới tháp + bóng đổ trên bàn
      g.save();
      g.translate(T.x, yBan);
      g.scale(1, 0.11);
      var bong = g.createRadialGradient(0, 0, 0, 0, 0, rong * 1.2);
      bong.addColorStop(0, 'rgba(112, 74, 22, .4)');
      bong.addColorStop(0.7, 'rgba(112, 74, 22, .18)');
      bong.addColorStop(1, 'rgba(112, 74, 22, 0)');
      g.fillStyle = bong;
      g.beginPath();
      g.arc(0, R * 1.4, rong * 1.2, 0, TAU);
      g.fill();
      g.restore();
      var kh = g.createLinearGradient(T.x - rong, 0, T.x + rong, 0);
      kh.addColorStop(0, '#b98a33');
      kh.addColorStop(0.3, '#f6dc97');
      kh.addColorStop(0.55, '#d9ad52');
      kh.addColorStop(0.8, '#f9e6ae');
      kh.addColorStop(1, '#a87a28');
      g.fillStyle = kh;
      g.beginPath();
      g.ellipse(T.x, yBan + R * 0.05, rong, R * 0.19, 0, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255, 248, 220, .9)';
      g.lineWidth = Math.max(1, R * 0.03);
      g.beginPath();
      g.ellipse(T.x, yBan + R * 0.015, rong * 0.985, R * 0.17, 0, Math.PI, TAU);
      g.stroke();

      // hàng ly SAU: lệch nửa ly, lên một chút, mờ — cho tháp có bề sâu
      var i;
      for (i = 0; i < T.ly.length; i++) {
        var L = T.ly[i];
        if (i + 1 < T.ly.length && T.ly[i + 1].y === L.y) {
          g.globalAlpha = 0.58;
          g.drawImage(spr.c, L.x + L.R * 1.02 - spr.ox, L.y - L.R * 0.22 - spr.oy, spr.w, spr.h);
        }
      }
      g.globalAlpha = 1;
      for (i = 0; i < T.ly.length; i++) {
        var Ly = T.ly[i];
        g.drawImage(spr.c, Ly.x - spr.ox, Ly.y - spr.oy, spr.w, spr.h);
      }
    });
    return c;
  }

  /** Lớp hoa văn vảy quạt nhũ vàng: chỉ ở vùng ngoài, giữa màn bị xoá sạch. */
  function buildHoaVan(W, H, u, portrait, rand) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var o = u * 7.5;
    g.lineWidth = Math.max(1, u * 0.09);
    var hang = Math.ceil(H / (o * 0.5)) + 3;
    var cot = Math.ceil(W / (o * 2)) + 2;
    for (var j = 0; j < hang; j++) {
      for (var i = -1; i < cot; i++) {
        var x = i * o * 2 + (j % 2 ? o : 0);
        var y = (j + 1) * o * 0.5;
        g.save();
        g.beginPath();
        g.arc(x, y, o, Math.PI, TAU);
        g.lineTo(x + o, y + o);
        g.lineTo(x - o, y + o);
        g.closePath();
        g.clip();
        g.clearRect(x - o, y - o, o * 2, o * 2);
        for (var r = 1; r >= 0.4; r -= 0.2) {
          g.strokeStyle = 'rgba(190, 142, 46, ' + (r > 0.95 ? 0.34 : 0.2) + ')';
          g.beginPath();
          g.arc(x, y, o * r, Math.PI, TAU);
          g.stroke();
        }
        g.restore();
      }
    }
    // chấm nhũ rải
    var so = Math.round(W * H / (u * u) * 0.5);
    for (var k = 0; k < so; k++) {
      g.fillStyle = 'rgba(' + (rand() < 0.5 ? '204, 156, 60' : '226, 186, 96') + ', ' + (0.2 + rand() * 0.45).toFixed(2) + ')';
      g.fillRect(rand() * W, rand() * H, 1 + (rand() < 0.2 ? 1 : 0), 1 + (rand() < 0.2 ? 1 : 0));
    }
    // xoá giữa bằng ellipse mờ
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.translate(W / 2, H * 0.48);
    g.scale(portrait ? W * 0.72 : W * 0.5, portrait ? H * 0.44 : H * 0.62);
    var x0 = g.createRadialGradient(0, 0, 0.45, 0, 0, 1);
    x0.addColorStop(0, 'rgba(0, 0, 0, 1)');
    x0.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = x0;
    g.fillRect(-3, -3, 6, 6);
    g.fillStyle = 'rgba(0, 0, 0, 1)';
    g.beginPath();
    g.arc(0, 0, 0.46, 0, TAU);
    g.fill();
    g.restore();
    return c;
  }

  /** Một phông hoàn chỉnh: gradient + vầng sáng + hoa văn + mặt bàn + tháp + phản chiếu. */
  function buildNen(W, H, P, hoaVan, thap, yBan, portrait) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var bg = g.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, Math.max(W, H) * 0.72);
    bg.addColorStop(0, P[0]);
    bg.addColorStop(0.42, P[1]);
    bg.addColorStop(1, P[2]);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // vầng sáng vàng: hai góc trên + vòng rất nhạt ôm vùng chữ
    [[0, 0], [W, 0], [portrait ? W * 0.5 : W * 0.5, -H * 0.1]].forEach(function (D, i) {
      var r = Math.max(W, H) * (i === 2 ? 0.45 : 0.58);
      var q = g.createRadialGradient(D[0], D[1], 0, D[0], D[1], r);
      q.addColorStop(0, 'rgba(' + P[3] + ', ' + (i === 2 ? 0.3 : 0.42) + ')');
      q.addColorStop(0.5, 'rgba(' + P[3] + ', .12)');
      q.addColorStop(1, 'rgba(' + P[3] + ', 0)');
      g.fillStyle = q;
      g.fillRect(0, 0, W, H);
    });
    g.drawImage(hoaVan, 0, 0);

    // mặt bàn phủ khăn ngà, nẹp vàng
    var ban = g.createLinearGradient(0, yBan, 0, H);
    ban.addColorStop(0, 'rgba(255, 250, 238, .95)');
    ban.addColorStop(1, 'rgba(226, 200, 150, .95)');
    g.fillStyle = ban;
    g.fillRect(0, yBan, W, H - yBan);
    var nep = g.createLinearGradient(0, 0, W, 0);
    for (var i = 0; i <= 8; i++) nep.addColorStop(i / 8, i % 2 ? '#f4d98f' : '#c0913a');
    g.fillStyle = nep;
    var day = Math.max(2, H * 0.0035);
    g.fillRect(0, yBan, W, day);
    g.fillStyle = 'rgba(255, 252, 240, .8)';
    g.fillRect(0, yBan + day, W, 1);

    g.drawImage(thap, 0, 0);

    // bóng phản nhạt của tháp trên mặt bàn
    g.save();
    g.beginPath();
    g.rect(0, yBan + day, W, H - yBan);
    g.clip();
    g.globalAlpha = 0.16;
    g.translate(0, yBan * 2 + day * 2);
    g.scale(1, -1);
    g.drawImage(thap, 0, 0);
    g.restore();
    return c;
  }

  /** Thân rượu theo chiều sâu: ảnh hẹp, kéo ngang. */
  function buildThanRuou() {
    var c = E.makeCanvas(8, 512);
    var g = c.getContext('2d');
    var l = g.createLinearGradient(0, 0, 0, 512);
    l.addColorStop(0, '#fbe19c');
    l.addColorStop(0.07, '#f5cf72');
    l.addColorStop(0.32, '#edbb50');
    l.addColorStop(0.68, '#dda136');
    l.addColorStop(1, '#c48724');
    g.fillStyle = l;
    g.fillRect(0, 0, 8, 512);
    return c;
  }

  /** Cột sáng trong lòng rượu: dựng ở ảnh rất nhỏ rồi phóng lên nên mép tự mềm, không cần filter. */
  function buildCotSang(W, H, rand) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    for (var i = 0; i < 7; i++) {
      var x = (i + 0.2 + rand() * 0.6) / 7 * W;
      var r0 = W * (0.015 + rand() * 0.03);
      var nghieng = (x / W - 0.5) * W * 0.5;
      var l = g.createLinearGradient(0, 0, 0, H);
      var a = 0.22 + rand() * 0.3;
      l.addColorStop(0, 'rgba(255, 236, 176, ' + a.toFixed(2) + ')');
      l.addColorStop(0.6, 'rgba(255, 222, 140, ' + (a * 0.3).toFixed(2) + ')');
      l.addColorStop(1, 'rgba(255, 216, 130, 0)');
      g.fillStyle = l;
      g.beginPath();
      g.moveTo(x - r0, 0);
      g.lineTo(x + r0, 0);
      g.lineTo(x + r0 * 2.4 + nghieng, H);
      g.lineTo(x - r0 * 2.4 + nghieng, H);
      g.closePath();
      g.fill();
    }
    return c;
  }

  /** Dòng rượu: dải có bề rộng thuôn, ba lớp màu. */
  function veDong(ctx, x, y0, y1, rong, t, pha, u, cong) {
    if (y1 <= y0 || rong <= 0.2) return;
    var SO = 10;
    var i;
    var trai = [];
    var phai = [];
    for (i = 0; i <= SO; i++) {
      var p = i / SO;
      var y = y0 + (y1 - y0) * p;
      var cx = x + Math.sin(y * 0.018 / (u / 12.8) + t * 3.1 + pha) * u * 0.34 * (0.4 + p) + cong * (1 - p) * (1 - p);
      var r = rong * (1 - p * 0.42) * (1 + 0.1 * Math.sin(y * 0.05 / (u / 12.8) - t * 9 + pha));
      trai.push(cx - r);
      phai.push(cx + r);
    }
    function ve(hs, mau) {
      var mid;
      ctx.beginPath();
      for (i = 0; i <= SO; i++) {
        mid = (trai[i] + phai[i]) / 2;
        var yy = y0 + (y1 - y0) * i / SO;
        var xx = mid + (trai[i] - mid) * hs;
        if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      }
      for (i = SO; i >= 0; i--) {
        mid = (trai[i] + phai[i]) / 2;
        ctx.lineTo(mid + (phai[i] - mid) * hs, y0 + (y1 - y0) * i / SO);
      }
      ctx.closePath();
      ctx.fillStyle = mau;
      ctx.fill();
    }
    ve(1, 'rgba(198, 134, 32, .92)');
    ve(0.72, 'rgba(240, 192, 84, .96)');
    ve(0.26, 'rgba(255, 244, 206, .95)');
  }

  E.define('thap-champagne', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;
      var portrait = s.portrait;
      var R = u * (portrait ? 3.5 : 3.2);
      var yBan = h - (portrait ? u * 3.4 : u * 3);
      s.R = R;
      s.yBan = yBan;

      var specs = portrait
        ? [{ x: 0.29 * w, tang: 5 }, { x: 0.82 * w, tang: 3 }]
        : [{ x: 0.082 * w, tang: 5 }, { x: 0.93 * w, tang: 4 }];
      var thap = specs.map(function (P) {
        var ly = xepThap(P, R, yBan);
        return { x: P.x, ly: ly, so: P.tang, dinh: ly[ly.length - 1] };
      });
      s.thap = thap;

      // hai bản tháp: gốc và lật ngang (đổi bên theo cảnh)
      var spr = buildLy(R);
      var lop = buildThap(Math.round(w), Math.round(h), thap, spr, R, yBan);
      var lat = E.makeCanvas(w, h);
      var gl = lat.getContext('2d');
      gl.translate(w, 0);
      gl.scale(-1, 1);
      gl.drawImage(lop, 0, 0);
      var hoaVan = buildHoaVan(Math.round(w), Math.round(h), u, portrait, rand);
      s.nen = PHONG.map(function (P, n) {
        return buildNen(Math.round(w), Math.round(h), P, hoaVan, n % 2 ? lat : lop, yBan, portrait);
      });

      // danh sách phẳng: ánh loé miệng ly + bọt trong ly
      var ca = [];
      thap.forEach(function (T) {
        T.ly.forEach(function (L) { ca.push(L); });
      });
      s.ca = ca;
      s.lo = ca.map(function (L) {
        return { x: L.x + (rand() - 0.5) * L.R * 1.5, y: L.y + L.R * 0.1 * (rand() - 0.5), pha: rand() * TAU, sp: 0.5 + rand() * 0.8, to: 0.6 + rand() * 0.6 };
      });
      var trong = [];
      ca.forEach(function (L) {
        for (var b = 0; b < 3; b++) {
          trong.push({ x: L.x + (rand() - 0.5) * L.R * 1.1, y: L.y + L.R * 0.5, cao: L.R * (0.24 + rand() * 0.12), v: 0.3 + rand() * 0.5, pha: rand(), to: 0.5 + rand() * 0.6 });
        }
      });
      s.trong = trong;

      // sprite
      s.saoTo = buildSao(u * 2.2, '#fff6cf', '198, 146, 40');
      s.saoNho = buildSao(u * 1.1, '#fff6cf', '198, 146, 40');
      s.saoRuou = buildSao(u * 1.6, '#ffffff', '255, 232, 160');
      s.bot = buildBot(u * 0.7, 'rgba(164, 120, 44, A)', 'rgba(255, 255, 255, .95)');
      s.botRuou = buildBot(u * 0.9, 'rgba(255, 246, 214, A)', 'rgba(255, 255, 255, 1)');
      s.hatRuou = E.glow(Math.max(3, u * 0.5), [[0, 'rgba(255, 252, 232, 1)'], [0.45, 'rgba(255, 242, 196, .75)'], [1, 'rgba(255, 234, 170, 0)']]);
      s.nhu = E.glow(Math.max(3, u * 0.32), [[0, 'rgba(226, 176, 66, 1)'], [0.4, 'rgba(208, 156, 52, .75)'], [1, 'rgba(198, 146, 40, 0)']]);
      s.giot = E.glow(Math.max(3, u * 0.4), [[0, 'rgba(255, 238, 176, 1)'], [0.55, 'rgba(232, 176, 66, .95)'], [0.8, 'rgba(204, 144, 40, .5)'], [1, 'rgba(200, 140, 40, 0)']]);
      s.bong = E.glow(Math.max(4, u * 0.8), [[0, 'rgba(255, 252, 238, 1)'], [0.6, 'rgba(255, 246, 216, .85)'], [1, 'rgba(255, 240, 200, 0)']]);
      s.quang = E.glow(64, [[0, 'rgba(255, 228, 150, .8)'], [0.45, 'rgba(244, 196, 96, .3)'], [1, 'rgba(236, 180, 70, 0)']]);

      s.thanRuou = buildThanRuou();
      s.caustic = buildCaustic();
      s.cotSang = buildCotSang(Math.max(32, Math.round(w / 12)), Math.max(32, Math.round(h / 12)), rand);

      // bảng mức sóng
      s.dx = Math.max(5, w / 170);
      s.soDiem = Math.ceil(w / s.dx) + 1;
      s.Yt = new Float32Array(s.soDiem + 1);
      s.Ys = new Float32Array(s.soDiem + 1);

      /* ── Hạt lúc yên ── */
      function ngoaiChu(x, y) {
        return Math.abs(x - 0.5) >= (portrait ? 0.46 : 0.33) || Math.abs(y - 0.5) >= (portrait ? 0.27 : 0.32);
      }
      var sao = [];
      var thu = 0;
      while (sao.length < (portrait ? 30 : 36) && thu++ < 3000) {
        var sx = rand();
        var sy = rand() * 0.86;
        if (!ngoaiChu(sx, sy)) continue;
        sao.push({ x: sx * w, y: sy * h, pha: rand() * TAU, sp: 0.5 + rand() * 0.9, to: 0.45 + rand() * 0.75, troiX: rand() * TAU, troiV: 0.1 + rand() * 0.14, lon: rand() < 0.35 });
      }
      s.sao = sao;

      var bui = [];
      for (i = 0; i < Math.round(110 * day); i++) {
        bui.push({ x: rand(), y: rand(), v: 0.012 + rand() * 0.022, lac: rand() * TAU, to: 0.3 + rand() * 0.6, pha: rand() * TAU, sp: 0.8 + rand() * 1.6 });
      }
      s.bui = bui;

      var botBay = [];
      for (i = 0; i < Math.round(64 * day); i++) {
        var T = thap[rand() < 0.6 ? 0 : 1];
        var rong = portrait ? R * T.so * 0.9 : R * 3.6;
        var bx = T.x + (rand() - 0.5) * rong * 2;
        if (!portrait) bx = Math.min(w * 0.985, Math.max(w * 0.015, bx));
        if (!portrait) bx = bx < w / 2 ? Math.min(bx, w * 0.19) : Math.max(bx, w * 0.81);
        var dinh = T.dinh.y;
        botBay.push({
          x: bx, y0: dinh + rand() * R * 2.4,
          dai: portrait ? (dinh - h * 0.76) * (0.6 + rand() * 0.6) + R * 2 : h * (0.26 + rand() * 0.34),
          v: 0.07 + rand() * 0.11, pha: rand(), lac: rand() * TAU, to: 0.3 + rand() * 0.6
        });
      }
      s.botBay = botBay;

      /* ── Hạt của chuyển cảnh ── */
      // Bọt nhũ cuộn: phần lớn gom theo vài cột cuộn, số còn lại rải đều
      var cot = portrait ? [0.2, 0.5, 0.8] : [0.14, 0.34, 0.54, 0.74, 0.9];
      function taoBot(so, loai) {
        var a = [];
        for (var n = 0; n < so; n++) {
          var theoCot = rand() < 0.62;
          var g1 = rand() + rand() + rand() - 1.5;
          a.push({
            x: theoCot ? cot[Math.floor(rand() * cot.length)] * w + g1 * w * 0.09 : rand() * w,
            y0: rand(), v: 0.75 + rand() * 1.2, cu: 3 + rand() * 5, pha: rand() * TAU,
            bien: (1.5 + rand() * 6) * u, to: 0.35 + Math.pow(rand(), 2.2) * 1.1, loai: loai
          });
        }
        return a;
      }
      s.botNho = taoBot(Math.round(1180 * day), 0);
      s.botTo = taoBot(Math.round(170 * day), 1);
      s.botSao = taoBot(Math.round(64 * day), 2);

      // bọt kem bám mặt rượu
      var kem = [];
      var soKem = Math.round(w / (u * 0.42));
      for (i = 0; i < soKem; i++) {
        kem.push({ x: rand() * w, d: Math.pow(rand(), 1.8) * u * 1.7, to: 0.4 + rand() * 0.9, pha: rand() * TAU, sp: 1 + rand() * 2 });
      }
      s.kem = kem;

      var anhMat = [];
      for (i = 0; i < 16; i++) anhMat.push({ x: (i + rand()) / 16 * w, pha: rand() * TAU, sp: 1.6 + rand() * 2 });
      s.anhMat = anhMat;

      // giọt bắn ở điểm rơi của dòng rượu
      var ban = [];
      for (i = 0; i < Math.round(44 * day); i++) {
        var goc = -Math.PI / 2 + (rand() - 0.5) * 2.1;
        ban.push({ cx: Math.cos(goc), cy: Math.sin(goc), v: u * (7 + rand() * 13), pha: rand(), to: 0.4 + rand() * 0.8 });
      }
      s.ban = ban;

      // nhũ rơi lả tả sau khi rượu rút (chỉ vùng ngoài)
      var nhuRoi = [];
      for (i = 0; i < Math.round(130 * day); i++) {
        nhuRoi.push({ x: rand() * w, y: rand() * 0.7 - 0.1, v: 0.14 + rand() * 0.22, lac: rand() * TAU, to: 0.4 + rand() * 0.8, sao: rand() < 0.3, tre: rand() * 0.2, pha: rand() * TAU });
      }
      s.nhuRoi = nhuRoi;

      // dòng rót riêng ngoài hai đỉnh tháp: [x, rộng theo u, trễ]
      s.dongPhu = portrait ? [[0.56, 3.4, 0.0], [0.1, 1.2, 0.04], [0.96, 1.3, 0.06]] : [[0.5, 3.4, 0.0], [0.34, 1.3, 0.04], [0.67, 1.5, 0.06]];
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var cx = w / 2;
      var cy = h / 2;
      var i;
      var k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var bung = Math.min(1, s.burst);
      var portrait = s.portrait;
      var ZX = portrait ? 0.42 : 0.3;
      var ZY = portrait ? 0.22 : 0.28;

      /* ── Mức rượu (max các mốc) + cảnh đang hiện (đổi lúc rượu đã ngập) ── */
      var L = L0;
      var canh = goc;
      var dang = [];
      for (i = 0; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 <= 0) continue;
        if (q0 >= Q_DOI) canh = goc + i + 1;
        if (q0 < TR) {
          dang.push(q0);
          L = Math.max(L, mucRuou(q0));
        }
      }
      var sc = ((canh % SO_CANH) + SO_CANH) % SO_CANH;
      var dao = sc % 2 === 1;
      function lat(x) {
        return dao ? w - x : x;
      }
      /** Vùng ngoài khối chữ: 0 trong khối chữ, 1 ở ngoài. */
      function ngoai(x, y) {
        var dx = Math.abs(x - cx) / (w * ZX);
        var dy = Math.abs(y - cy) / (h * ZY);
        var m = dx > dy ? dx : dy;
        return m <= 0.98 ? 0 : m >= 1.28 ? 1 : E.smooth((m - 0.98) / 0.3);
      }

      ctx.drawImage(s.nen[sc], 0, 0);

      /* ── Hạt lúc yên (bị rượu phủ lên, khỏi cần tắt) ── */
      var R;
      var dat;
      // bụi nhũ rơi chậm
      var rN = s.nhu.width / 2;
      for (i = 0; i < s.bui.length; i++) {
        var b = s.bui[i];
        var by = fr(b.y + t * b.v) * h * 1.04 - h * 0.02;
        var bx = b.x * w + Math.sin(t * 0.5 + b.lac) * u * 1.4;
        dat = (0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * b.sp + b.pha))) * (0.12 + 0.88 * ngoai(bx, by));
        ctx.globalAlpha = dat;
        R = rN * b.to;
        ctx.drawImage(s.nhu, bx - R, by - R, R * 2, R * 2);
      }

      // bọt khí bay lên từ tháp
      var rB = s.bot.width / 2;
      for (i = 0; i < s.botBay.length; i++) {
        var bo = s.botBay[i];
        var pb = fr(bo.pha + t * bo.v);
        var yb = bo.y0 - pb * bo.dai;
        var xb = lat(bo.x) + Math.sin(pb * 9 + bo.lac) * u * 0.7;
        ctx.globalAlpha = Math.sin(pb * Math.PI) * 0.8;
        R = rB * bo.to * (0.75 + pb * 0.5);
        ctx.drawImage(s.bot, xb - R, yb - R, R * 2, R * 2);
      }

      // bọt trong ly: nổi từ đáy tới mặt rượu
      for (i = 0; i < s.trong.length; i++) {
        var bt = s.trong[i];
        var pt = fr(bt.pha + t * bt.v);
        ctx.globalAlpha = Math.sin(pt * Math.PI) * 0.75;
        R = rN * 0.6 * bt.to;
        ctx.drawImage(s.hatRuou, lat(bt.x) - R, bt.y - pt * bt.cao - R, R * 2, R * 2);
      }

      // sao bốn cánh lơ lửng
      for (i = 0; i < s.sao.length; i++) {
        var st = s.sao[i];
        var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
        var nhon = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp * 0.43 + st.pha * 1.7), 10);
        var spr = st.lon ? s.saoTo : s.saoNho;
        var sxx = st.x + Math.sin(t * st.troiV + st.troiX) * u * 1.2;
        var syy = st.y + Math.cos(t * st.troiV * 0.8 + st.troiX) * u * 0.9;
        R = spr.width / 2 * st.to * (0.46 + nh * 0.34 + nhon * 0.5);
        ctx.globalAlpha = Math.min(1, 0.3 + nh * 0.45 + nhon * 0.4);
        ctx.drawImage(spr, sxx - R, syy - R, R * 2, R * 2);
      }

      // ánh loé trên miệng ly
      for (i = 0; i < s.lo.length; i++) {
        var lo = s.lo[i];
        var lp = Math.pow(0.5 + 0.5 * Math.sin(t * lo.sp + lo.pha), 14);
        if (lp < 0.02) continue;
        R = s.saoNho.width / 2 * lo.to * (0.4 + lp * 0.8);
        ctx.globalAlpha = lp;
        ctx.drawImage(s.saoNho, lat(lo.x) - R, lo.y - R, R * 2, R * 2);
      }
      ctx.globalAlpha = 1;

      /* ── Dòng rót + thác qua các tầng ly (vẽ TRƯỚC rượu để mặt rượu cắt qua) ── */
      var tangBuoc = s.R * 1.35;
      var rGiot = s.giot.width / 2;
      /* Mặt rượu ở khung này, dùng cả cho điểm dừng của dòng rót */
      var nuoc = h * (1 - L);
      for (k = 0; k < dang.length; k++) {
        var q = dang[k];
        if (q > 0.64) continue;
        var ve = E.smooth(q / 0.12) * (1 - sm(0.42, 0.6, q)) * (0.6 + 0.4 * bung);
        var g = 6 * h;
        var v0 = 1.6 * h;

        // dòng phụ từ mép trên đổ vào lòng rượu
        for (i = 0; i < s.dongPhu.length; i++) {
          var dp = s.dongPhu[i];
          var qd = q - dp[2];
          if (qd <= 0) continue;
          var dy = Math.min(g * qd * qd + qd * v0, nuoc + u * 2);
          veDong(ctx, dp[0] * w, -u, dy, u * dp[1] * 0.5 * ve, t, i * 1.7 + k, u, u * (i === 1 ? 5 : i === 2 ? -6 : 3.5));
        }

        for (var m = 0; m < s.thap.length; m++) {
          var T = s.thap[m];
          var xd = lat(T.dinh.x);
          var yd = T.dinh.y + s.R * 0.08;
          var dyT = Math.min(g * q * q + q * v0, yd);
          ctx.globalAlpha = 1;
          veDong(ctx, xd, -u, dyT, u * 0.95 * ve, t, m * 2.3 + 0.7 + k, u, u * (m ? -4 : 4));

          // thác nhỏ: mỗi ly tràn hai bên, xuống giữa ly tầng dưới
          var tHit = (Math.sqrt(v0 * v0 + 4 * g * yd) - v0) / (2 * g);
          ctx.lineCap = 'round';
          for (i = 0; i < T.ly.length; i++) {
            var Ly = T.ly[i];
            var tre = tHit + Ly.tang * 0.04;
            var pr = E.smooth((q - tre) / 0.09);
            if (pr <= 0) continue;
            var lx = lat(Ly.x);
            var yr = Ly.y;
            // bầu ly sáng lên lúc rượu tới
            var sg = Math.exp(-Math.pow((q - tre - 0.08) / 0.1, 2)) * ve;
            if (sg > 0.02) {
              ctx.globalAlpha = sg * 0.8;
              ctx.drawImage(s.quang, lx - Ly.R * 1.3, yr - Ly.R * 0.9, Ly.R * 2.6, Ly.R * 2.2);
            }
            var cao = Ly.day ? s.yBan - yr : tangBuoc;
            for (var ben = -1; ben <= 1; ben += 2) {
              // màn rượu tràn qua miệng ly, rơi gần thẳng xuống giữa ly tầng dưới
              var ex = lx + ben * Ly.R * 0.99;
              var ey = yr + cao * pr;
              var ex2 = lx + ben * Ly.R * 1.03 + Math.sin(t * 7 + i + ben) * u * 0.08;
              ctx.beginPath();
              ctx.moveTo(ex, yr + Ly.R * 0.1);
              ctx.lineTo(ex2, ey);
              ctx.globalAlpha = ve;
              ctx.strokeStyle = 'rgba(226, 170, 66, .72)';
              ctx.lineWidth = Math.max(1.4, u * 0.5 * ve);
              ctx.stroke();
              ctx.strokeStyle = 'rgba(252, 222, 140, .9)';
              ctx.lineWidth = Math.max(1, u * 0.3 * ve);
              ctx.stroke();
              ctx.strokeStyle = 'rgba(255, 248, 220, .95)';
              ctx.lineWidth = Math.max(0.6, u * 0.11 * ve);
              ctx.stroke();
            }
          }

          // giọt bắn ở đỉnh tháp
          if (q > tHit) {
            for (i = 0; i < s.ban.length; i += 2) {
              var bn = s.ban[i];
              var pc = fr(bn.pha + q / 0.26);
              var dx2 = bn.cx * bn.v * pc;
              var dy2 = bn.cy * bn.v * pc + pc * pc * u * 9;
              ctx.globalAlpha = Math.sin(pc * Math.PI) * ve * E.smooth((q - tHit) / 0.08);
              R = rGiot * bn.to * 0.8;
              ctx.drawImage(s.giot, xd + dx2 - R, yd + dy2 - R, R * 2, R * 2);
            }
          }
        }
      }
      ctx.globalAlpha = 1;

      /* ── Khối rượu ── */
      if (L > L0 + 0.001) {
        var n = s.soDiem;
        var dxx = s.dx;
        var Yt = s.Yt;
        var Ys = s.Ys;
        var Ym = h * (1 - L);
        var bien = u * 3.3 * (0.34 + 0.66 * sm(0.05, 0.38, L));
        var nghieng = bien * 0.9 * Math.sin(t * 1.55);
        var k1 = 1 / (u * 8.5);
        var k2 = 1 / (u * 4.6);
        var k3 = 1 / (u * 2.3);
        for (i = 0; i <= n; i++) {
          var xx = i * dxx;
          var so = xx * k1 + t * 1.5;
          Yt[i] = Ym + bien * (0.56 * Math.sin(so) + 0.3 * Math.sin(xx * k2 - t * 2.3 + 1) + 0.14 * Math.sin(xx * k3 + t * 3.7 + 2)) +
            (xx / w - 0.5) * nghieng;
          Ys[i] = Ym - bien * 0.42 + bien * (0.42 * Math.sin(xx * k1 * 1.3 - t * 1.2 + 2.2) + 0.28 * Math.sin(xx * k2 * 1.1 + t * 1.9));
        }
        var duc = E.lerp(0.86, 1, sm(0.5, 0.95, L));

        // hào quang vàng ngay trên mặt rượu; lúc rút thành màng rượu mỏng còn đọng lại
        if (Ym > -h * 0.2) {
          var ch = u * 12;
          var q2 = ctx.createLinearGradient(0, Ym - ch, 0, Ym);
          q2.addColorStop(0, 'rgba(244, 196, 90, 0)');
          q2.addColorStop(1, 'rgba(244, 196, 90, .34)');
          ctx.fillStyle = q2;
          ctx.fillRect(0, Ym - ch, w, ch + bien * 2);
        }

        function matRuou(Y) {
          ctx.beginPath();
          ctx.moveTo(0, h + 4);
          ctx.lineTo(0, Y[0]);
          for (var p = 1; p <= n; p++) ctx.lineTo(p * dxx, Y[p]);
          ctx.lineTo(w + dxx, h + 4);
          ctx.closePath();
        }

        // sóng sau: nhạt, trong
        matRuou(Ys);
        ctx.fillStyle = 'rgba(244, 204, 112, ' + (0.5 * duc).toFixed(3) + ')';
        ctx.fill();

        // thân rượu + ánh sáng trong lòng, cắt theo mặt sóng trước
        ctx.save();
        matRuou(Yt);
        ctx.clip();
        ctx.globalAlpha = duc;
        ctx.drawImage(s.thanRuou, 0, Ym - bien * 2, w, h * 1.7);
        var dayThan = Ym - bien * 2 + h * 1.7;
        if (dayThan < h) {
          ctx.fillStyle = '#c48724';
          ctx.fillRect(0, dayThan - 1, w, h - dayThan + 2);
        }
        ctx.globalCompositeOperation = 'lighter';
        var manh = 0.5 + 0.5 * sm(0.3, 0.85, L);   // rượu nông, nền sáng lộ qua: bớt ánh kẻo ra màu chanh
        if (!s.mauCau) s.mauCau = ctx.createPattern(s.caustic, 'repeat');
        var tile = Math.max(w, h) / 860;        // ảnh lát 512 phóng theo khung
        [[0.2, 2.6, 1.1, 1], [0.15, -1.9, -0.8, 1.45]].forEach(function (C) {
          var sl = tile * C[3];
          ctx.save();
          ctx.globalAlpha = C[0] * manh;
          ctx.scale(sl, sl);
          ctx.translate(-fr(t * C[1] * u / sl / 512) * 512, -fr(t * C[2] * u / sl / 512) * 512);
          ctx.fillStyle = s.mauCau;
          ctx.fillRect(0, 0, w / sl + 512, h / sl + 512);
          ctx.restore();
        });
        ctx.globalAlpha = (0.42 + 0.14 * Math.sin(t * 1.3)) * manh;
        var lech = Math.sin(t * 0.8) * u * 2;
        ctx.drawImage(s.cotSang, lech - w * 0.05, Ym - bien * 2, w * 1.1, h * 1.2);
        ctx.restore();

        // bọt nhũ cuộn trong lòng rượu (mỗi mốc một loạt)
        for (k = 0; k < dang.length; k++) {
          var qb = dang[k];
          var hs = E.smooth((qb - RISE0) / 0.22) * (1 - sm(0.82, 1.25, qb)) * bung;
          if (hs < 0.01) continue;
          [s.botNho, s.botTo, s.botSao].forEach(function (ds, loai) {
            var spB = loai === 0 ? s.hatRuou : loai === 1 ? s.botRuou : s.saoRuou;
            var rr0 = spB.width / 2;
            for (var bi = 0; bi < ds.length; bi++) {
              var P = ds[bi];
              var pp = fr(P.y0 + qb * P.v);
              var py = h * 1.08 - pp * h * 1.16;
              var px = P.x + Math.sin(pp * P.cu + qb * 3.1 + P.pha) * P.bien;
              var c0 = Math.floor(px / dxx);
              if (c0 < 0 || c0 > n || py < Yt[c0] + u * 0.2) continue;
              var rr = rr0 * P.to * (loai === 1 ? 0.55 + pp * 0.75 : 1);
              ctx.globalAlpha = hs * (loai === 2 ? 0.55 + 0.45 * Math.sin(qb * 13 + P.pha) : 0.9);
              ctx.drawImage(spB, px - rr, py - rr, rr * 2, rr * 2);
            }
          });
        }

        // viền bọt kem + nét sáng mặt rượu
        if (Ym < h + u * 8 && Ym > -bien * 3) {
          var rK = s.bong.width / 2;
          for (i = 0; i < s.kem.length; i++) {
            var kk = s.kem[i];
            var ckx = Math.floor(kk.x / dxx);
            var kky = Yt[ckx] + kk.d;
            ctx.globalAlpha = 0.8 * (1 - kk.d / (u * 2.1)) * (0.75 + 0.25 * Math.sin(t * kk.sp + kk.pha));
            R = rK * kk.to;
            ctx.drawImage(s.bong, kk.x - R, kky - R, R * 2, R * 2);
          }
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.moveTo(0, Yt[0]);
          for (i = 1; i <= n; i++) ctx.lineTo(i * dxx, Yt[i]);
          ctx.lineJoin = 'round';
          ctx.strokeStyle = 'rgba(214, 156, 50, .55)';
          ctx.lineWidth = u * 0.55;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 252, 232, .96)';
          ctx.lineWidth = Math.max(1.2, u * 0.2);
          ctx.stroke();

          // ánh loé trôi trên đỉnh sóng
          var rS = s.saoRuou.width / 2;
          for (i = 0; i < s.anhMat.length; i++) {
            var am = s.anhMat[i];
            var al = Math.pow(0.5 + 0.5 * Math.sin(t * am.sp + am.pha), 6);
            if (al < 0.03) continue;
            var ca = Math.floor(am.x / dxx);
            ctx.globalAlpha = al;
            R = rS * (0.6 + al * 0.9);
            ctx.drawImage(s.saoRuou, am.x - R, Yt[ca] - R, R * 2, R * 2);
          }

          // giọt bắn nơi dòng chính đâm vào mặt rượu
          for (k = 0; k < dang.length; k++) {
            var qg = dang[k];
            var vg = E.smooth((qg - 0.12) / 0.08) * (1 - sm(0.44, 0.6, qg)) * bung;
            if (vg < 0.02) continue;
            var dpx = s.dongPhu[0][0] * w;
            var dpy = Yt[Math.floor(dpx / dxx)];
            for (i = 0; i < s.ban.length; i++) {
              var bg = s.ban[i];
              var pg = fr(bg.pha + qg / 0.3);
              ctx.globalAlpha = Math.sin(pg * Math.PI) * vg;
              R = rGiot * bg.to;
              ctx.drawImage(s.giot, dpx + bg.cx * bg.v * 1.5 * pg - R, dpy + bg.cy * bg.v * 1.5 * pg + pg * pg * u * 12 - R, R * 2, R * 2);
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      /* ── Nhũ rơi lả tả sau khi rượu rút: vùng ngoài, giữa màn sạch ── */
      for (k = 0; k < dang.length; k++) {
        var qr = dang[k];
        if (qr < RUT0) continue;
        var hr = E.smooth((qr - RUT0 - 0.04) / 0.12) * (1 - sm(1.3, 1.72, qr)) * bung;
        if (hr < 0.01) continue;
        for (i = 0; i < s.nhuRoi.length; i++) {
          var nr = s.nhuRoi[i];
          var qq = qr - RUT0 - nr.tre;
          if (qq <= 0) continue;
          var ry = (nr.y + qq * nr.v * 1.6) * h;
          var rx = nr.x + Math.sin(qq * 3 + nr.lac) * u * 2;
          var mNg = ngoai(rx, ry);
          if (mNg <= 0.01) continue;
          var sp2 = nr.sao ? s.saoNho : s.nhu;
          ctx.globalAlpha = hr * mNg * E.smooth(qq / 0.12) * (0.7 + 0.3 * Math.sin(qq * 9 + nr.pha));
          R = sp2.width / 2 * nr.to;
          ctx.drawImage(sp2, rx - R, ry - R, R * 2, R * 2);
        }
      }
      ctx.globalAlpha = 1;

      /* ── Nệm sáng sau chữ + ám vàng bốn góc ── */
      var nemK = 1 - 0.85 * sm(0.28, 0.6, L);
      var nem = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * (portrait ? 0.3 : 0.36));
      nem.addColorStop(0, 'rgba(252, 246, 232, ' + (0.5 * nemK).toFixed(3) + ')');
      nem.addColorStop(0.6, 'rgba(252, 246, 232, ' + (0.24 * nemK).toFixed(3) + ')');
      nem.addColorStop(1, 'rgba(252, 246, 232, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.46, cx, cy, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(150, 104, 36, 0)');
      vig.addColorStop(1, 'rgba(150, 104, 36, .2)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
