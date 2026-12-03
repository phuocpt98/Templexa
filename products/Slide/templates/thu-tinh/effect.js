/*
 * Mẫu "Thư tay ngày cưới" (thu-tinh) — ý tưởng tự nghĩ, user đặt hàng 2026-10-02 ("nghĩ ý tưởng và làm").
 *
 * Bố cục KHÁC HẲN mọi mẫu đang có: không có trời, không có phong cảnh, không có sân khấu.
 * CẢ MÀN HÌNH LÀ MỘT TỜ THƯ TAY đặt trên khăn lanh — nhìn thẳng từ trên xuống như ảnh chụp bàn làm việc.
 * Chữ của slide chính là nội dung lá thư, nên mọi thứ khác phải nép vào bốn mép khung:
 *   - phong bì hé nắp sau mép trên tờ thư;
 *   - hai con TEM răng cưa + DẤU BƯU ĐIỆN tròn ở góc trên bên phải;
 *   - nhành hoa khô ép và dải ruy băng ở góc dưới bên trái;
 *   - bút máy nằm chéo cùng lọ mực ở góc dưới bên phải;
 *   - DẤU SI (sáp niêm phong) đỏ rượu ở giữa mép dưới.
 * Giấy có thớ, mép răng cưa thủ công và những dòng kẻ mờ như giấy viết thư.
 *
 * Chuyển động: một vệt NẮNG CỬA SỔ quét chậm qua trang giấy (bụi li ti bay trong vệt nắng), một nét hoa văn
 * MỰC TỰ VẼ RA dưới phần ngày, dấu si loé nhẹ, vài cánh hoa khô trôi.
 * Chuyển cảnh: dấu si loé mạnh toả bụi vàng, nét mực vẽ lại từ đầu, nắng cửa sổ bừng lên và cánh hoa khô cuốn đi.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra
 * giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.35;      // quãng chuyển cảnh của khung chung
  var SEAL = 3.2;       // nhịp dấu si loé kéo 3,2 giây

  var LINEN = '#cdc2ae';        // khăn lanh lót dưới
  var PAPER = '#fbf3e2';        // giấy ngà
  var PAPER_DARK = '#efe3cb';
  var INK = '#4a3524';          // mực nâu sepia
  var WAX = '#8e2f3c';          // sáp niêm phong đỏ rượu
  var SPRIG = '#9aa585';        // hoa khô ép đã bạc màu

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  /* ── Mép giấy xé tay ──────────────────────────────────────────────────────
     Mép thẳng tắp thì ra tờ giấy in sẵn; thư tay phải có mép gợn. Gợn bằng hai tầng sin cộng nhiễu. */
  function deckle(g, x, y, w, h, u, seed) {
    /* Sóng chậm + một tầng gợn rất nhẹ. Để tầng gợn mạnh và bước nhỏ thì mép giấy hoá ra lưỡi cưa. */
    var step = Math.max(4, u * 0.9);
    var amp = u * 0.16;
    var wob = function (p, side) {
      return Math.sin(p * 0.028 + side * 2.1 + seed) * amp + Math.sin(p * 0.085 + side) * amp * 0.3;
    };
    g.beginPath();
    var p;
    for (p = 0; p <= w; p += step) g.lineTo(x + p, y + wob(p, 0));
    for (p = 0; p <= h; p += step) g.lineTo(x + w + wob(p, 1), y + p);
    for (p = w; p >= 0; p -= step) g.lineTo(x + p, y + h + wob(p, 2));
    for (p = h; p >= 0; p -= step) g.lineTo(x + wob(p, 3), y + p);
    g.closePath();
  }

  /* ── Con tem: ô có răng cưa quanh mép + hình khắc nhỏ bên trong ───────────
     ⚠️ Răng cưa khoét bằng `destination-out`, mà phép ấy ăn vào TOÀN BỘ canvas đang vẽ. Vẽ thẳng lên nền là
     khoét thủng luôn tờ giấy bên dưới, mỗi lỗ răng cưa thành một chấm đen. Phải vẽ ra ẢNH RIÊNG rồi dán lên. */
  function stamp(gBase, x, y, w, h, u, seed, tone) {
    var pad = Math.max(2, u * 0.3);
    var c = E.makeCanvas(Math.ceil(w + pad * 2), Math.ceil(h + pad * 2));
    var g = c.getContext('2d');
    var ox = x;
    var oy = y;
    x = pad;
    y = pad;
    var r = Math.max(1.4, u * 0.17);
    g.save();
    // răng cưa: đục những nửa hình tròn quanh mép bằng cách vẽ nền rồi khoét
    g.fillStyle = '#fdf8ec';
    g.fillRect(x, y, w, h);
    g.globalCompositeOperation = 'destination-out';
    var nx = Math.max(3, Math.round(w / (r * 2.1)));
    var ny = Math.max(3, Math.round(h / (r * 2.1)));
    var i;
    for (i = 0; i <= nx; i++) {
      var px = x + (w / nx) * i;
      g.beginPath();
      g.arc(px, y, r, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(px, y + h, r, 0, TAU);
      g.fill();
    }
    for (i = 0; i <= ny; i++) {
      var py = y + (h / ny) * i;
      g.beginPath();
      g.arc(x, py, r, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(x + w, py, r, 0, TAU);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    // ruột tem: nền màu + khung chỉ + hình đôi chim / nhẫn khắc đơn giản
    g.fillStyle = tone;
    g.fillRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8);
    g.strokeStyle = 'rgba(255, 250, 238, .7)';
    g.lineWidth = Math.max(1, u * 0.06);
    g.strokeRect(x + w * 0.16, y + h * 0.15, w * 0.68, h * 0.7);
    g.strokeStyle = 'rgba(255, 250, 238, .85)';
    g.lineWidth = Math.max(1, u * 0.09);
    if (seed % 2 === 0) {
      // đôi nhẫn lồng nhau
      g.beginPath();
      g.arc(x + w * 0.42, y + h * 0.5, w * 0.16, 0, TAU);
      g.stroke();
      g.beginPath();
      g.arc(x + w * 0.6, y + h * 0.54, w * 0.14, 0, TAU);
      g.stroke();
    } else {
      // cánh chim bồ câu
      g.beginPath();
      g.moveTo(x + w * 0.26, y + h * 0.56);
      g.quadraticCurveTo(x + w * 0.44, y + h * 0.3, x + w * 0.5, y + h * 0.52);
      g.quadraticCurveTo(x + w * 0.58, y + h * 0.3, x + w * 0.76, y + h * 0.56);
      g.stroke();
    }
    // mệnh giá
    g.fillStyle = 'rgba(255, 250, 238, .9)';
    g.fillRect(x + w * 0.2, y + h * 0.72, w * 0.18, Math.max(1.4, u * 0.12));
    g.restore();
    gBase.drawImage(c, ox - pad, oy - pad);
  }

  // ── Dấu bưu điện: vòng tròn mờ có gạch sóng, in đè lên tem ───────────────
  function postmark(g, cx, cy, r, u) {
    g.save();
    g.globalAlpha = 0.5;
    g.strokeStyle = INK;
    g.lineWidth = Math.max(1, u * 0.1);
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, r * 0.74, 0, TAU);
    g.stroke();
    // gạch sóng chạy ra khỏi vòng tròn
    for (var i = 0; i < 4; i++) {
      var yy = cy - r * 0.42 + i * r * 0.28;
      g.beginPath();
      g.moveTo(cx + r * 0.8, yy);
      for (var p = 0; p <= r * 2.4; p += r * 0.3) {
        g.lineTo(cx + r * 0.8 + p, yy + Math.sin(p / r * 3) * r * 0.1);
      }
      g.stroke();
    }
    // vạch ngày tháng giả bên trong
    g.lineWidth = Math.max(1, u * 0.14);
    g.beginPath();
    g.moveTo(cx - r * 0.44, cy);
    g.lineTo(cx + r * 0.44, cy);
    g.stroke();
    g.restore();
  }

  // ── Bút máy nằm chéo + lọ mực ───────────────────────────────────────────
  function fountainPen(g, cx, cy, len, ang, u) {
    g.save();
    g.translate(cx, cy);
    g.rotate(ang);
    var th = len * 0.082;
    // bóng đổ
    g.fillStyle = 'rgba(96, 78, 54, .22)';
    g.fillRect(-len * 0.5, -th * 0.4 + th * 1.5, len, th * 1.1);
    // thân bút
    var body = g.createLinearGradient(0, -th, 0, th);
    body.addColorStop(0, '#4b3f3a');
    body.addColorStop(0.45, '#20191a');
    body.addColorStop(1, '#3a302c');
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(-len * 0.5, -th * 0.72);
    g.lineTo(len * 0.22, -th);
    g.lineTo(len * 0.22, th);
    g.lineTo(-len * 0.5, th * 0.72);
    g.closePath();
    g.fill();
    // khoen vàng
    g.fillStyle = '#c9a44e';
    g.fillRect(len * 0.14, -th * 1.02, len * 0.07, th * 2.04);
    g.fillRect(-len * 0.3, -th * 0.86, len * 0.03, th * 1.72);
    // ngòi bút
    g.fillStyle = '#d7b45c';
    g.beginPath();
    g.moveTo(len * 0.21, -th * 0.9);
    g.quadraticCurveTo(len * 0.44, -th * 0.5, len * 0.5, 0);
    g.quadraticCurveTo(len * 0.44, th * 0.5, len * 0.21, th * 0.9);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(60, 44, 20, .6)';
    g.lineWidth = Math.max(1, u * 0.06);
    g.beginPath();
    g.moveTo(len * 0.24, 0);
    g.lineTo(len * 0.5, 0);
    g.stroke();
    g.restore();
  }

  function inkPot(g, cx, cy, r, u) {
    g.save();
    g.fillStyle = 'rgba(96, 78, 54, .2)';
    g.beginPath();
    g.ellipse(cx + r * 0.2, cy + r * 0.95, r * 1.15, r * 0.3, 0, 0, TAU);
    g.fill();
    // thân lọ thuỷ tinh
    var gl = g.createLinearGradient(cx - r, 0, cx + r, 0);
    gl.addColorStop(0, 'rgba(70, 86, 96, .85)');
    gl.addColorStop(0.4, 'rgba(126, 146, 152, .7)');
    gl.addColorStop(1, 'rgba(58, 72, 82, .9)');
    g.fillStyle = gl;
    g.beginPath();
    g.moveTo(cx - r, cy + r * 0.9);
    g.lineTo(cx - r * 0.86, cy - r * 0.5);
    g.lineTo(cx + r * 0.86, cy - r * 0.5);
    g.lineTo(cx + r, cy + r * 0.9);
    g.closePath();
    g.fill();
    // mực bên trong
    g.fillStyle = 'rgba(28, 24, 38, .85)';
    g.fillRect(cx - r * 0.92, cy + r * 0.1, r * 1.84, r * 0.8);
    // cổ lọ + nút
    g.fillStyle = '#5b4a3a';
    g.fillRect(cx - r * 0.42, cy - r * 0.95, r * 0.84, r * 0.46);
    g.restore();
  }

  // ── Nhành hoa khô ép ────────────────────────────────────────────────────
  function sprig(g, cx, cy, len, ang, seed, u) {
    g.save();
    g.translate(cx, cy);
    g.rotate(ang);
    g.strokeStyle = SPRIG;
    g.lineCap = 'round';
    g.lineWidth = Math.max(1.2, u * 0.1);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.4, -len * 0.1, len, -len * 0.06);
    g.stroke();
    for (var i = 1; i <= 7; i++) {
      var k = i / 7.4;
      var bx = 2 * (1 - k) * k * (len * 0.4) + k * k * len;
      var by = 2 * (1 - k) * k * (-len * 0.1) + k * k * (-len * 0.06);
      var dir = i % 2 ? 1 : -1;
      var bl = len * (0.2 - k * 0.1);
      g.lineWidth = Math.max(1, u * 0.06);
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx + bl * 0.4, by + dir * bl);
      g.stroke();
      /* Chùm nụ ở đầu nhánh con. Nụ bé quá thì cả nhành chỉ còn mấy que khẳng khiu, nhìn ra cành củi khô
         chứ không ra hoa ép. */
      for (var b = 0; b < 5; b++) {
        g.beginPath();
        g.arc(bx + bl * 0.4 + (E.hash2(seed, i * 4 + b) - 0.5) * bl * 0.9,
          by + dir * bl + (E.hash2(seed, i * 7 + b) - 0.5) * bl * 0.8,
          u * (0.17 + E.hash2(seed, i * 11 + b) * 0.12), 0, TAU);
        g.fillStyle = ['#e3dcc6', '#c6cfae', '#d6cdb4'][b % 3];
        g.fill();
      }
    }
    g.restore();
  }

  /* ── Dấu si (sáp niêm phong) ─────────────────────────────────────────────
     Mép phải LOANG KHÔNG ĐỀU — vẽ hình tròn trơn thì ra cái nút áo, không ra giọt sáp chảy. */
  function waxSeal(g, cx, cy, r, u) {
    g.save();
    g.beginPath();
    var n = 22;
    for (var i = 0; i <= n; i++) {
      var a = (i / n) * TAU;
      var rr = r * (0.9 + E.hash2(i % n, 5) * 0.22 + Math.sin(a * 3) * 0.04);
      var px = cx + Math.cos(a) * rr;
      var py = cy + Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    var wg = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r * 1.15);
    wg.addColorStop(0, '#b94a54');
    wg.addColorStop(0.55, WAX);
    wg.addColorStop(1, '#5f1d27');
    g.fillStyle = wg;
    g.fill();
    // vành in chìm + hình trái tim lồng nhành lá
    g.strokeStyle = 'rgba(52, 14, 22, .55)';
    g.lineWidth = Math.max(1, u * 0.1);
    g.beginPath();
    g.arc(cx, cy, r * 0.72, 0, TAU);
    g.stroke();
    g.fillStyle = 'rgba(248, 206, 206, .32)';
    g.beginPath();
    g.moveTo(cx, cy + r * 0.3);
    g.bezierCurveTo(cx - r * 0.52, cy - r * 0.04, cx - r * 0.26, cy - r * 0.42, cx, cy - r * 0.16);
    g.bezierCurveTo(cx + r * 0.26, cy - r * 0.42, cx + r * 0.52, cy - r * 0.04, cx, cy + r * 0.3);
    g.closePath();
    g.fill();
    g.restore();
  }

  // ── Nền tĩnh ─────────────────────────────────────────────────────────────
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = s.baseCtx;
    var i;

    // khăn lanh lót dưới
    g.fillStyle = LINEN;
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.14;
    g.strokeStyle = '#8d8270';
    g.lineWidth = 1;
    for (i = 0; i < w + h; i += Math.max(3, u * 0.32)) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i - h, h);
      g.stroke();
    }
    g.globalAlpha = 1;

    // nắp phong bì hé sau mép trên tờ thư
    var ex = w * 0.5;
    var ew = w * (s.portrait ? 0.96 : 0.9);
    var eTop = s.sheet.y - u * 3.8;
    var eg = g.createLinearGradient(0, eTop, 0, s.sheet.y + u * 1.4);
    eg.addColorStop(0, '#e9dcc4');
    eg.addColorStop(1, '#d9c9ab');
    g.fillStyle = eg;
    g.beginPath();
    g.moveTo(ex - ew * 0.5, s.sheet.y + u * 1.4);
    g.quadraticCurveTo(ex, eTop - u * 0.6, ex + ew * 0.5, s.sheet.y + u * 1.4);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(126, 104, 72, .35)';
    g.lineWidth = Math.max(1, u * 0.07);
    g.stroke();
    // nếp gấp giữa nắp phong bì
    g.strokeStyle = 'rgba(126, 104, 72, .22)';
    g.beginPath();
    g.moveTo(ex, eTop);
    g.lineTo(ex, s.sheet.y + u * 1.2);
    g.stroke();

    // tờ thư: bóng đổ rồi tới giấy
    g.save();
    g.filter = 'blur(' + Math.max(1, u * 0.5).toFixed(1) + 'px)';
    g.fillStyle = 'rgba(86, 70, 48, .34)';
    deckle(g, s.sheet.x + u * 0.5, s.sheet.y + u * 0.9, s.sheet.w, s.sheet.h, u, 3);
    g.fill();
    g.restore();

    g.save();
    deckle(g, s.sheet.x, s.sheet.y, s.sheet.w, s.sheet.h, u, 3);
    g.clip();
    var pg = g.createLinearGradient(s.sheet.x, s.sheet.y, s.sheet.x + s.sheet.w, s.sheet.y + s.sheet.h);
    pg.addColorStop(0, PAPER);
    pg.addColorStop(0.5, '#f7eeda');
    pg.addColorStop(1, PAPER_DARK);
    g.fillStyle = pg;
    g.fillRect(s.sheet.x - u, s.sheet.y - u, s.sheet.w + u * 2, s.sheet.h + u * 2);

    // thớ giấy: gạch ngắn ngẫu nhiên rất mờ
    g.globalAlpha = 0.5;
    for (i = 0; i < 900; i++) {
      var fx = s.sheet.x + E.hash2(i, 3) * s.sheet.w;
      var fy = s.sheet.y + E.hash2(i, 5) * s.sheet.h;
      g.fillStyle = E.hash2(i, 7) < 0.5 ? 'rgba(168, 146, 110, .16)' : 'rgba(255, 252, 240, .3)';
      g.fillRect(fx, fy, u * (0.1 + E.hash2(i, 9) * 0.45), 1);
    }
    g.globalAlpha = 1;

    // dòng kẻ mờ của giấy viết thư
    g.strokeStyle = 'rgba(146, 122, 86, .13)';
    g.lineWidth = 1;
    var lineGap = u * 2.4;
    for (var ly = s.sheet.y + lineGap * 1.6; ly < s.sheet.y + s.sheet.h - lineGap; ly += lineGap) {
      g.beginPath();
      g.moveTo(s.sheet.x + u * 1.2, ly);
      g.lineTo(s.sheet.x + s.sheet.w - u * 1.2, ly);
      g.stroke();
    }

    // nếp gấp đôi của tờ thư (một vệt sáng - tối chạy ngang)
    var fold = s.sheet.y + s.sheet.h * 0.46;
    var fg = g.createLinearGradient(0, fold - u * 0.9, 0, fold + u * 0.9);
    fg.addColorStop(0, 'rgba(255, 252, 242, 0)');
    fg.addColorStop(0.45, 'rgba(255, 253, 244, .6)');
    fg.addColorStop(0.55, 'rgba(150, 126, 88, .18)');
    fg.addColorStop(1, 'rgba(150, 126, 88, 0)');
    g.fillStyle = fg;
    g.fillRect(s.sheet.x, fold - u * 0.9, s.sheet.w, u * 1.8);
    g.restore();

    // ── Tem + dấu bưu điện (góc trên bên phải) ──
    var sw = u * (s.portrait ? 5 : 5.4);
    var sh = sw * 1.26;
    var sx = s.sheet.x + s.sheet.w - sw * 2.5 - u * 1.6;
    var sy = s.sheet.y + u * 2.4;
    stamp(g, sx, sy, sw, sh, u, 0, '#8fa6a0');
    stamp(g, sx + sw * 1.12, sy + sh * 0.1, sw, sh, u, 1, '#b08a6a');
    postmark(g, sx + sw * 0.3, sy + sh * 0.86, sw * 0.62, u);

    // ── Nhành hoa khô + ruy băng (góc dưới bên trái) ──
    sprig(g, s.sheet.x + u * 2.2, s.sheet.y + s.sheet.h - u * 6.6, u * (s.portrait ? 11 : 12.5), -0.55, 11, u);
    sprig(g, s.sheet.x + u * 1.6, s.sheet.y + s.sheet.h - u * 3.4, u * (s.portrait ? 9 : 10), -0.18, 29, u);
    sprig(g, s.sheet.x + u * 3.4, s.sheet.y + s.sheet.h - u * 9.4, u * (s.portrait ? 7 : 8), -0.95, 53, u);
    g.save();
    g.strokeStyle = 'rgba(206, 176, 170, .85)';
    g.lineWidth = Math.max(2, u * 0.42);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(s.sheet.x + u * 1.2, s.sheet.y + s.sheet.h - u * 1.1);
    g.bezierCurveTo(s.sheet.x + u * 6, s.sheet.y + s.sheet.h - u * 2.6,
      s.sheet.x + u * 9, s.sheet.y + s.sheet.h + u * 0.4, s.sheet.x + u * 13, s.sheet.y + s.sheet.h - u * 1.6);
    g.stroke();
    g.restore();

    // ── Bút máy + lọ mực (góc dưới bên phải) ──
    var penLen = u * (s.portrait ? 13 : 15);
    fountainPen(g, s.sheet.x + s.sheet.w - penLen * 0.6 - u * 1.4, s.sheet.y + s.sheet.h - u * 3.6, penLen, -0.34, u);
    inkPot(g, s.sheet.x + s.sheet.w - u * 5, s.sheet.y + s.sheet.h - u * 8.2, u * 2.1, u);

    // viền tối rất nhẹ quanh khung cho trang giấy có chiều sâu
    var vg = g.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.3, w / 2, h * 0.46, Math.max(w, h) * 0.76);
    vg.addColorStop(0, 'rgba(96, 76, 48, 0)');
    vg.addColorStop(1, 'rgba(96, 76, 48, .26)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
  }

  E.define('thu-tinh', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt chi tiết ở vùng giữa
      s.quiet = !!(s.opts && s.opts.quiet);

      var m = P ? 0.035 : 0.045;
      s.sheet = { x: w * m, y: h * (m * 1.3), w: w * (1 - m * 2), h: h * (1 - m * 2.6) };

      s.base = E.makeCanvas(w, h);
      s.baseCtx = s.base.getContext('2d');
      buildBase(s);

      // dấu si ở giữa mép dưới, dưới hẳn khối chữ
      s.sealR = u * (P ? 3 : 3.4);
      s.sealX = Math.round(w * 0.5);
      s.sealY = Math.round(s.sheet.y + s.sheet.h - s.sealR * 1.5);

      /* Nét hoa văn mực TỰ VẼ RA, nằm ở khoảng trống giữa dòng ngày và dấu si.
         Lưu sẵn các điểm để lúc chạy chỉ việc vẽ tới đâu hay tới đó. */
      s.swirl = [];
      var sw = w * (P ? 0.46 : 0.3);
      var sy = s.sheet.y + s.sheet.h * (P ? 0.77 : 0.78);
      for (i = 0; i <= 90; i++) {
        var k = i / 90;
        var env = Math.sin(k * Math.PI);          // nét tắt dần về hai đầu
        var x = w * 0.5 + (k - 0.5) * sw;
        var y = sy + (Math.sin(k * Math.PI * 2) * u * 1.05 + Math.sin(k * Math.PI * 4) * u * 0.3) * env
          - env * u * 0.45;
        // bề dày nét: đầu nét mảnh, giữa nét đậm — kiểu ngòi bút máy
        s.swirl.push([x, y, u * (0.05 + Math.pow(env, 1.3) * 0.2)]);
      }

      // bụi li ti bay trong vệt nắng
      s.motes = [];
      var nm = Math.max(10, Math.round((P ? 26 : 34) * s.density));
      for (i = 0; i < nm; i++) {
        s.motes.push({
          x: s.rand(),
          y: s.rand(),
          r: u * (0.07 + s.rand() * 0.14),
          sp: 0.004 + s.rand() * 0.012,
          ph: s.rand() * TAU,
          amp: 0.006 + s.rand() * 0.018
        });
      }

      // cánh hoa khô trôi
      s.petals = [];
      var np = Math.max(5, Math.round((P ? 12 : 16) * s.density));
      for (i = 0; i < np; i++) {
        s.petals.push({
          x: s.rand(),
          y: s.rand(),
          sp: 0.012 + s.rand() * 0.022,
          sz: u * (0.3 + s.rand() * 0.42),
          sway: 0.4 + s.rand() * 1.2,
          ph: s.rand() * TAU,
          spin: (s.rand() - 0.5) * 1.8,
          tone: ['#d9c4ae', '#c9b49d', '#e2d3bd', '#bfa98f'][Math.floor(s.rand() * 4)]
        });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.base, 0, 0);

      // ── nhịp chuyển cảnh: dấu si loé ──
      var flare = 0;
      var flareAt = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / SEAL;
        if (q >= 0 && q < 1) {
          var pulse = Math.sin(Math.PI * Math.min(1, q * 2.6)) * (1 - q);
          if (pulse > flare) {
            flare = pulse;
            flareAt = ev.drops[i];
          }
        }
      }
      flare *= s.burst;

      /* ── Vệt NẮNG CỬA SỔ quét chậm qua trang giấy ──
         Một dải chéo sáng, mép tan dần hai bên; mỗi vòng 26 giây. Lúc chuyển cảnh thì bừng mạnh hơn. */
      var sweep = wrap(t / 26, 1);
      var bandW = w * 0.42;
      var cx = -bandW + sweep * (w + bandW * 2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5 + flare * 0.5;
      var lg = ctx.createLinearGradient(cx - bandW * 0.5, 0, cx + bandW * 0.5, h);
      lg.addColorStop(0, 'rgba(255, 246, 214, 0)');
      lg.addColorStop(0.45, 'rgba(255, 248, 220, .26)');
      lg.addColorStop(0.55, 'rgba(255, 250, 226, .3)');
      lg.addColorStop(1, 'rgba(255, 246, 214, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      ctx.globalAlpha = 1;

      // bụi li ti — sáng rõ khi rơi vào vệt nắng
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.motes.length; i++) {
        var mo = s.motes[i];
        var mx = wrap(mo.x + t * mo.sp, 1.1) * w;
        var my = (mo.y + Math.sin(t * 0.5 + mo.ph) * mo.amp) * h;
        var near = 1 - Math.min(1, Math.abs(mx - cx) / (bandW * 0.6));
        var a = 0.1 + near * 0.6;
        ctx.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 2 + mo.ph));
        ctx.fillStyle = 'rgba(255, 248, 220, .9)';
        ctx.beginPath();
        ctx.arc(mx, my, mo.r * (1 + near), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      /* ── Nét hoa văn mực tự vẽ ra ──
         Mỗi vòng 9 giây: vẽ dần trong 3,2 giây, đậm lại, rồi nhạt đi; chuyển cảnh thì vẽ lại từ đầu. */
      var since = t - flareAt;
      var cycle = flare > 0.02 && since < 9 ? since : wrap(t, 9);
      var grow = E.clamp01(cycle / 3.2);
      var fade = cycle > 7 ? 1 - (cycle - 7) / 2 : 1;
      if (grow > 0.01 && fade > 0.01) {
        ctx.save();
        ctx.globalAlpha = 0.72 * E.clamp01(fade);
        ctx.strokeStyle = INK;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        /* Nét vẽ bằng MỘT HÌNH TÔ ĐẶC có bề dày thay đổi: lấy pháp tuyến ở từng điểm, dựng hai mép rồi
           khép lại. Trước đây stroke từng đoạn ngắn với bề dày khác nhau + lineCap tròn — mỗi đoạn để lại
           một cái bướu, cả nét hoá ra chuỗi hạt cườm. */
        var upto = Math.max(2, Math.floor(s.swirl.length * grow));
        ctx.fillStyle = INK;
        ctx.beginPath();
        var seg;
        for (seg = 0; seg < upto; seg++) {
          var a = s.swirl[Math.max(0, seg - 1)];
          var b = s.swirl[Math.min(s.swirl.length - 1, seg + 1)];
          var dx = b[0] - a[0];
          var dy = b[1] - a[1];
          var L = Math.hypot(dx, dy) || 1;
          var hw = s.swirl[seg][2];
          var px2 = s.swirl[seg][0] - (dy / L) * hw;
          var py2 = s.swirl[seg][1] + (dx / L) * hw;
          if (seg === 0) ctx.moveTo(px2, py2);
          else ctx.lineTo(px2, py2);
        }
        for (seg = upto - 1; seg >= 0; seg--) {
          var a2 = s.swirl[Math.max(0, seg - 1)];
          var b2 = s.swirl[Math.min(s.swirl.length - 1, seg + 1)];
          var dx2 = b2[0] - a2[0];
          var dy2 = b2[1] - a2[1];
          var L2 = Math.hypot(dx2, dy2) || 1;
          var hw2 = s.swirl[seg][2];
          ctx.lineTo(s.swirl[seg][0] + (dy2 / L2) * hw2, s.swirl[seg][1] - (dx2 / L2) * hw2);
        }
        ctx.closePath();
        ctx.fill();
        // giọt mực đọng ở đầu nét đang chạy
        if (grow < 1) {
          var tip = s.swirl[upto - 1];
          ctx.globalAlpha = 0.5 * fade;
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(tip[0], tip[1], u * 0.16, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // ── Dấu si: loé và toả bụi vàng mỗi lần chuyển cảnh ──
      waxSeal(ctx, s.sealX, s.sealY, s.sealR, u);
      var glint = 0.2 + 0.18 * Math.sin(t * 0.8) + flare * 0.8;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = E.clamp01(glint) * 0.55;
      var sg = ctx.createRadialGradient(s.sealX - s.sealR * 0.3, s.sealY - s.sealR * 0.35, 0,
        s.sealX, s.sealY, s.sealR * 2.4);
      sg.addColorStop(0, 'rgba(255, 226, 190, .9)');
      sg.addColorStop(0.35, 'rgba(255, 196, 150, .3)');
      sg.addColorStop(1, 'rgba(255, 190, 140, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(s.sealX, s.sealY, s.sealR * 2.4, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;

      if (flare > 0.01) {
        var burst = easeOut4(since / SEAL);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 16; i++) {
          var a2 = (i / 16) * TAU + flareAt;
          var d = s.sealR * (0.8 + burst * 4.2);
          ctx.globalAlpha = (1 - burst) * 0.7 * s.burst;
          ctx.fillStyle = i % 2 ? 'rgba(255, 222, 160, .9)' : 'rgba(255, 190, 120, .9)';
          ctx.beginPath();
          ctx.arc(s.sealX + Math.cos(a2) * d, s.sealY + Math.sin(a2) * d * 0.7,
            u * 0.16 * (1 - burst * 0.5), 0, TAU);
          ctx.fill();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // ── Cánh hoa khô trôi ──
      ctx.save();
      for (i = 0; i < s.petals.length; i++) {
        var p = s.petals[i];
        if (s.quiet && p.x > 0.3 && p.x < 0.7) continue;
        var py = wrap(p.y + t * p.sp, 1.2) - 0.1;
        if (py < -0.06 || py > 1.06) continue;
        var drift = Math.sin(t * 0.7 * p.sway + p.ph) * 0.03 * p.sway;
        var push = flare * easeOut4(since / SEAL) * 0.2 * (0.4 + p.sway * 0.5);
        var px = wrap(p.x + drift + push, 1.15) * w;
        ctx.save();
        ctx.translate(px, py * h);
        ctx.rotate(p.ph + t * p.spin);
        ctx.scale(Math.max(0.25, Math.abs(Math.cos(t * p.spin * 0.7 + p.ph))), 1);
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = p.tone;
        ctx.beginPath();
        ctx.moveTo(0, -p.sz * 1.3);
        ctx.quadraticCurveTo(p.sz, -p.sz * 0.1, 0, p.sz * 1.3);
        ctx.quadraticCurveTo(-p.sz, -p.sz * 0.1, 0, -p.sz * 1.3);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  });
})();
