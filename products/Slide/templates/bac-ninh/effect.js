/*
 * Mẫu "Bắc Ninh" — mẫu thứ năm của bộ theo văn hoá các tỉnh thành (user đặt hàng 2026-10-02).
 *
 * Bố cục KHÁC HẲN bốn mẫu trước: Hà Nội nhìn ngang mặt hồ, Sài Gòn hút sâu một điểm tụ, Điện Biên nhìn chếch
 * xuống thung lũng, Đồng Nai nhìn từ trong rừng ra; còn đây là NHÌN CHÍNH DIỆN, CÂN ĐỐI HAI BÊN như đứng giữa
 * sân đình ngày hội — mái đình nằm đúng trục giữa, hai bên cân nhau, dưới chân là ao làng soi bóng.
 *
 * Cảnh lấy những thứ nhắc tới Bắc Ninh là nhận ra ngay:
 *   - MÁI ĐÌNH cong vút lợp ngói mũi hài, hai đầu đao uốn ngược lên, kìm nóc trên bờ nóc, cột lim đỏ sẫm;
 *   - TRANH ĐÔNG HỒ dán hai bên cửa đình;
 *   - cây đa cổ thụ rễ phụ rủ bên trái, cây gạo nở đỏ bên phải;
 *   - AO LÀNG trước sân soi bóng mái đình, THUYỀN RỒNG QUAN HỌ với liền anh liền chị và nón quai thao;
 *   - dây đèn lồng đỏ giăng ngang sân, cờ hội ngũ sắc phất hai bên;
 *   - cánh hoa gạo đỏ rơi, bồ câu đậu trên bờ nóc.
 *
 * Chuyển cảnh: TRỐNG HỘI nổi lên một nhịp — đèn lồng đung đưa mạnh, cờ phất căng, mặt ao lan một vòng sóng
 * và cánh hoa gạo cuốn thành luồng.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra
 * giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.35;      // quãng chuyển cảnh của khung chung
  var BEAT = 3;         // nhịp trống hội kéo 3 giây

  var TILE_DARK = '#3c4450';
  var TILE_LIT = '#5a6472';
  var LIM = '#8e3326';        // cột lim quét son
  var LIM_DARK = '#6d2419';
  var WALL = '#d9c396';
  var LANTERN = '#c62f2a';
  var GAO = '#d8392f';        // hoa gạo
  var FLAGS = ['#d7372e', '#e8a33a', '#2f8f63', '#2f5fa8', '#e9e2cf'];   // cờ hội ngũ sắc

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  /* ── Mái đình ─────────────────────────────────────────────────────────────
     Dáng mái là thứ nói lên ngay "đình làng Bắc Bộ": tàu mái VÕNG XUỐNG ở giữa rồi HẤT NGƯỢC LÊN ở hai đầu
     (đầu đao). Vẽ thành đường thẳng xiên là ra cái lều, không ra đình.
     ⚠️ Mái phải là một KHỐI DÀY: nóc ở trên, hai sườn đổ xuống, mép hiên khép lại bên dưới. Lần đầu em dựng
     mái bằng hai nét mảnh hất lên — ra đúng hình con dơi dang cánh, nhìn ảnh mới biết. */
  function roofPath(g, cx, ridgeY, eaveY, half) {
    var rise = eaveY - ridgeY;
    var flare = rise * 0.3;          // đầu đao hất ngược lên bao nhiêu
    var sag = rise * 0.09;           // mép hiên võng xuống giữa bao nhiêu
    var rh = half * 0.26;            // nửa bề dài bờ nóc
    g.beginPath();
    g.moveTo(cx - rh, ridgeY);
    // sườn mái trái: dốc sát nóc rồi thoải dần ra hiên
    g.bezierCurveTo(cx - half * 0.5, ridgeY + rise * 0.56, cx - half * 0.87, eaveY - flare * 0.15, cx - half, eaveY - flare);
    // đầu đao trái quay về mép hiên
    g.quadraticCurveTo(cx - half * 0.94, eaveY + sag * 0.5, cx - half * 0.82, eaveY + sag * 0.8);
    // mép hiên võng xuống ở giữa rồi vòng sang đầu đao phải
    g.quadraticCurveTo(cx, eaveY + sag * 2.2, cx + half * 0.82, eaveY + sag * 0.8);
    g.quadraticCurveTo(cx + half * 0.94, eaveY + sag * 0.5, cx + half, eaveY - flare);
    g.bezierCurveTo(cx + half * 0.87, eaveY - flare * 0.15, cx + half * 0.5, ridgeY + rise * 0.56, cx + rh, ridgeY);
    g.closePath();
  }

  // kìm nóc: con vật gắn hai đầu bờ nóc, hất đuôi lên
  function ridgeBeast(g, x, y, s, dir) {
    g.save();
    g.translate(x, y);
    g.scale(dir, 1);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(s * 0.9, -s * 0.2, s * 1.2, -s * 1.1);
    g.quadraticCurveTo(s * 0.7, -s * 0.7, s * 0.55, -s * 0.1);
    g.closePath();
    g.fillStyle = TILE_DARK;
    g.fill();
    g.restore();
  }

  function buildDinh(w, h, u) {
    var c = E.makeCanvas(Math.round(w), Math.round(h));
    var g = c.getContext('2d');
    var cx = w * 0.5;
    var ridgeY = h * 0.06;
    var eaveY = h * 0.46;
    var baseY = h * 0.94;
    var half = w * 0.49;
    var flare = (eaveY - ridgeY) * 0.3;
    var sag = (eaveY - ridgeY) * 0.09;
    var i;

    // ── thân đình: tường vàng, cột lim, cửa bức bàn ──
    var bodyTop = eaveY - flare * 0.2;   // thân chui lên dưới mái cho mái đổ bóng xuống
    g.fillStyle = WALL;
    g.fillRect(cx - half * 0.62, bodyTop, half * 1.24, baseY - bodyTop);
    /* Cửa bức bàn gian giữa phải là GỖ SÁNG. Dòng "LỄ THÀNH HÔN" rơi đúng vào chính giữa đình, tô cửa
       nâu sẫm là chữ nâu nằm trên nền nâu sẫm, đọc không ra — xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC". */
    g.fillStyle = '#c9a97c';
    g.fillRect(cx - half * 0.2, bodyTop + (baseY - bodyTop) * 0.16, half * 0.4, (baseY - bodyTop) * 0.84);
    g.strokeStyle = 'rgba(110, 74, 40, .5)';
    g.lineWidth = Math.max(1, u * 0.07);
    for (i = 1; i < 5; i++) {
      var dx = cx - half * 0.2 + half * 0.4 * (i / 5);
      g.beginPath();
      g.moveTo(dx, bodyTop + (baseY - bodyTop) * 0.16);
      g.lineTo(dx, baseY);
      g.stroke();
    }
    // tranh Đông Hồ dán hai bên cửa: khung giấy điệp, hình in nâu đỏ
    for (i = 0; i < 2; i++) {
      var px = cx + (i ? 1 : -1) * half * 0.38 - half * 0.1;
      var py = bodyTop + (baseY - bodyTop) * 0.26;
      var pw = half * 0.2;
      var ph = pw * 1.25;
      g.fillStyle = '#efe3c3';
      g.fillRect(px, py, pw, ph);
      g.strokeStyle = '#8c6a3a';
      g.lineWidth = Math.max(1, u * 0.05);
      g.strokeRect(px, py, pw, ph);
      g.fillStyle = '#9c3f2a';
      g.beginPath();
      g.ellipse(px + pw * 0.5, py + ph * 0.52, pw * 0.26, ph * 0.2, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#3f6b4a';
      g.fillRect(px + pw * 0.2, py + ph * 0.74, pw * 0.6, ph * 0.08);
    }
    // cột lim
    var cols = 6;
    for (i = 0; i < cols; i++) {
      var k = i / (cols - 1);
      var colX = cx - half * 0.62 + half * 1.24 * k;
      g.fillStyle = i === 0 || i === cols - 1 ? LIM_DARK : LIM;
      g.fillRect(colX - u * 0.42, bodyTop, u * 0.84, baseY - bodyTop);
    }
    // bậc thềm
    g.fillStyle = '#9a9387';
    g.fillRect(cx - half * 0.72, baseY, half * 1.44, h - baseY);
    g.fillStyle = 'rgba(0, 0, 0, .14)';
    g.fillRect(cx - half * 0.72, baseY + (h - baseY) * 0.55, half * 1.44, Math.max(1, u * 0.12));

    // ── mái ──
    roofPath(g, cx, ridgeY, eaveY, half);
    g.fillStyle = TILE_DARK;
    g.fill();
    // ngói mũi hài: những hàng vảy cong
    g.save();
    roofPath(g, cx, ridgeY, eaveY, half);
    g.clip();
    g.strokeStyle = 'rgba(122, 134, 150, .55)';
    g.lineWidth = Math.max(1, u * 0.08);
    for (var row = 1; row < 7; row++) {
      var ry = ridgeY + (eaveY - ridgeY) * (row / 6.2);
      g.beginPath();
      for (var x = cx - half; x <= cx + half; x += u * 0.9) {
        g.moveTo(x, ry);
        g.quadraticCurveTo(x + u * 0.45, ry + u * 0.45, x + u * 0.9, ry);
      }
      g.stroke();
    }
    // vệt sáng trên mái
    var lit = g.createLinearGradient(cx - half, ridgeY, cx + half, eaveY);
    lit.addColorStop(0, 'rgba(255, 244, 214, .22)');
    lit.addColorStop(0.5, 'rgba(255, 244, 214, 0)');
    lit.addColorStop(1, 'rgba(255, 244, 214, .16)');
    g.fillStyle = lit;
    g.fillRect(cx - half, ridgeY, half * 2, eaveY - ridgeY + flare + sag * 3);
    g.restore();
    // bờ nóc + kìm nóc hai đầu
    g.fillStyle = TILE_LIT;
    g.fillRect(cx - half * 0.27, ridgeY - u * 0.45, half * 0.54, u * 0.7);
    ridgeBeast(g, cx + half * 0.26, ridgeY + u * 0.25, u * 1.3, 1);
    ridgeBeast(g, cx - half * 0.26, ridgeY + u * 0.25, u * 1.3, -1);
    return c;
  }

  // ── Cây đa: tán rộng + rễ phụ rủ ─────────────────────────────────────────
  function buildBanyan(w, h, u, seed) {
    var c = E.makeCanvas(Math.round(w), Math.round(h));
    var g = c.getContext('2d');
    var i;
    // thân
    g.fillStyle = '#4d3c2c';
    g.beginPath();
    g.moveTo(w * 0.41, h);
    g.lineTo(w * 0.455, h * 0.36);
    g.lineTo(w * 0.555, h * 0.36);
    g.lineTo(w * 0.6, h);
    g.closePath();
    g.fill();
    // rễ phụ rủ từ cành xuống — dấu hiệu nhận ra cây đa
    g.strokeStyle = '#5b4733';
    g.lineCap = 'round';
    for (i = 0; i < 9; i++) {
      var rx = w * (0.14 + E.hash2(seed, i) * 0.72);
      var top = h * (0.3 + E.hash2(seed, i + 10) * 0.12);
      var len = h * (0.16 + E.hash2(seed, i + 20) * 0.4);
      g.lineWidth = Math.max(1, u * (0.07 + E.hash2(seed, i + 30) * 0.1));
      g.beginPath();
      g.moveTo(rx, top);
      g.quadraticCurveTo(rx + u * (E.hash2(seed, i + 40) - 0.5) * 1.6, top + len * 0.6, rx, top + len);
      g.stroke();
    }
    // tán: nhiều cụm tròn chồng nhau
    for (i = 0; i < 16; i++) {
      var a = E.hash2(seed, i + 50) * TAU;
      var d = E.hash2(seed, i + 60);
      var bx = w * 0.5 + Math.cos(a) * w * 0.42 * d;
      var by = h * 0.26 + Math.sin(a) * h * 0.22 * d;
      g.beginPath();
      g.arc(bx, by, u * (1.6 + E.hash2(seed, i + 70) * 2.4), 0, TAU);
      g.fillStyle = ['#2f5733', '#3a6a3a', '#447a41'][i % 3];
      g.fill();
    }
    return c;
  }

  // ── Cây gạo: cành khẳng khiu, hoa đỏ chi chít ────────────────────────────
  function buildGao(w, h, u, seed) {
    var c = E.makeCanvas(Math.round(w), Math.round(h));
    var g = c.getContext('2d');
    var i;
    g.strokeStyle = '#4f4036';
    g.lineCap = 'round';
    g.lineWidth = Math.max(2, u * 0.4);
    g.beginPath();
    g.moveTo(w * 0.5, h);
    g.lineTo(w * 0.5, h * 0.38);
    g.stroke();
    var tips = [];
    for (i = 0; i < 7; i++) {
      var a = -Math.PI * (0.18 + i * 0.11);
      var len = h * (0.3 + E.hash2(seed, i) * 0.26);
      var ex = w * 0.5 + Math.cos(a) * len;
      var ey = h * 0.38 + Math.sin(a) * len * 0.8;
      g.lineWidth = Math.max(1.4, u * (0.14 + E.hash2(seed, i + 5) * 0.14));
      g.beginPath();
      g.moveTo(w * 0.5, h * (0.38 + E.hash2(seed, i + 9) * 0.12));
      g.quadraticCurveTo(w * 0.5 + Math.cos(a) * len * 0.5, h * 0.3, ex, ey);
      g.stroke();
      tips.push([ex, ey]);
      tips.push([w * 0.5 + Math.cos(a) * len * 0.6, h * 0.33 + Math.sin(a) * len * 0.4]);
    }
    for (i = 0; i < tips.length * 3; i++) {
      var tp = tips[i % tips.length];
      var r = u * (0.26 + E.hash2(seed, i + 80) * 0.2);
      g.beginPath();
      g.arc(tp[0] + (E.hash2(seed, i + 90) - 0.5) * u * 3, tp[1] + (E.hash2(seed, i + 100) - 0.5) * u * 3, r, 0, TAU);
      g.fillStyle = i % 4 === 0 ? '#ef5a3c' : GAO;
      g.fill();
    }
    return c;
  }

  // ── Thuyền rồng quan họ ──────────────────────────────────────────────────
  function buildBoat(size, u) {
    var w = Math.round(size * 3.2);
    var h = Math.round(size * 1.9);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    // thân thuyền cong hai đầu
    g.beginPath();
    g.moveTo(w * 0.04, h * 0.56);
    g.quadraticCurveTo(w * 0.5, h * 0.98, w * 0.96, h * 0.56);
    g.quadraticCurveTo(w * 0.5, h * 0.74, w * 0.04, h * 0.56);
    g.closePath();
    g.fillStyle = '#7a3324';
    g.fill();
    // đầu rồng ở mũi
    g.beginPath();
    g.moveTo(w * 0.96, h * 0.56);
    g.quadraticCurveTo(w * 1.0, h * 0.3, w * 0.86, h * 0.24);
    g.quadraticCurveTo(w * 0.93, h * 0.36, w * 0.9, h * 0.52);
    g.closePath();
    g.fillStyle = '#c8a33c';
    g.fill();
    // hai liền anh liền chị đứng hát, nón quai thao
    for (var i = 0; i < 2; i++) {
      var px = w * (0.36 + i * 0.22);
      var py = h * 0.56;
      g.fillStyle = i ? '#9c2f3a' : '#2f3c6b';
      g.beginPath();
      g.moveTo(px - size * 0.17, py);
      g.lineTo(px - size * 0.1, py - size * 0.5);
      g.lineTo(px + size * 0.1, py - size * 0.5);
      g.lineTo(px + size * 0.17, py);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(px, py - size * 0.58, size * 0.1, 0, TAU);
      g.fillStyle = '#e8cfae';
      g.fill();
      // nón quai thao: vành rộng, chóp bẹt
      g.beginPath();
      g.ellipse(px, py - size * 0.68, size * 0.22, size * 0.08, 0, 0, TAU);
      g.fillStyle = '#d8bc7e';
      g.fill();
    }
    // đèn treo mũi thuyền
    g.beginPath();
    g.arc(w * 0.12, h * 0.34, Math.max(2, u * 0.34), 0, TAU);
    g.fillStyle = LANTERN;
    g.fill();
    return c;
  }

  // ── Nền tĩnh ─────────────────────────────────────────────────────────────
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = s.baseCtx;
    var i;

    // trời chiều tháng Ba: vàng nhạt ngả hồng ở chân trời
    var sky = g.createLinearGradient(0, 0, 0, s.waterY);
    sky.addColorStop(0, '#bcd2e0');
    sky.addColorStop(0.45, '#e2dcc8');
    sky.addColorStop(1, '#f3e3c2');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, s.waterY + 2);

    /* Luỹ tre sau đình: từng BỤI TRE, mỗi bụi là mấy cây vút cong toả ra, ngọn có chùm lá.
       Vẽ mỗi cây thành một chiếc lá to đứng thẳng thì cả luỹ tre hoá ra đám cỏ khổng lồ — nhìn ảnh mới biết. */
    for (var bi = 0; bi * u * 5 <= w + u * 5; bi++) {
      var bx = bi * u * 5 - u * 2;
      var bh = u * (12 + E.hash2(bi, 3) * 8);
      g.strokeStyle = 'rgba(86, 114, 82, .72)';
      g.lineCap = 'round';
      for (var ci = 0; ci < 6; ci++) {
        var lean = (ci - 2.5) * 0.22 + (E.hash2(bi, ci + 7) - 0.5) * 0.2;
        var ch = bh * (0.68 + E.hash2(bi, ci + 17) * 0.42);
        var tipX = bx + Math.sin(lean) * ch * 0.5;
        var tipY = s.yardY - ch;
        g.lineWidth = Math.max(1, u * 0.14);
        g.beginPath();
        g.moveTo(bx, s.yardY);
        g.quadraticCurveTo(bx + Math.sin(lean) * ch * 0.16, s.yardY - ch * 0.6, tipX, tipY);
        g.stroke();
        // chùm lá ở ngọn
        g.fillStyle = 'rgba(78, 106, 76, .7)';
        for (var li2 = 0; li2 < 5; li2++) {
          var la = lean + (li2 - 2) * 0.5;
          g.save();
          g.translate(tipX, tipY);
          g.rotate(la);
          g.beginPath();
          g.ellipse(0, u * 0.9, u * 0.17, u * 1.1, 0, 0, TAU);
          g.fill();
          g.restore();
        }
      }
    }

    // sân gạch trước đình
    var yard = g.createLinearGradient(0, s.yardY, 0, s.waterY);
    yard.addColorStop(0, '#c9b593');
    yard.addColorStop(1, '#b59e7c');
    g.fillStyle = yard;
    g.fillRect(0, s.yardY, w, s.waterY - s.yardY);

    // mạch gạch lát sân: mấy đường ngang cho sân khỏi trơ một mảng màu
    g.strokeStyle = 'rgba(134, 112, 84, .35)';
    g.lineWidth = Math.max(1, u * 0.06);
    for (var gi = 1; gi < 5; gi++) {
      var gy = s.yardY + (s.waterY - s.yardY) * (gi / 5);
      g.beginPath();
      g.moveTo(0, gy);
      g.lineTo(w, gy);
      g.stroke();
    }

    // đình ở đúng trục giữa
    g.drawImage(s.dinh, Math.round(w * 0.5 - s.dinh.width * 0.5), Math.round(s.dinhY));
    // bóng đình đổ xuống sân
    var shd = g.createLinearGradient(0, s.yardY, 0, s.yardY + (s.waterY - s.yardY) * 0.7);
    shd.addColorStop(0, 'rgba(78, 60, 38, .3)');
    shd.addColorStop(1, 'rgba(78, 60, 38, 0)');
    g.fillStyle = shd;
    g.fillRect(w * 0.5 - s.dinh.width * 0.46, s.yardY, s.dinh.width * 0.92, (s.waterY - s.yardY) * 0.7);

    // cây đa trái, cây gạo phải
    g.drawImage(s.banyan, Math.round(-s.banyan.width * 0.26), Math.round(s.yardY - s.banyan.height * 0.94));
    g.drawImage(s.gao, Math.round(w - s.gao.width * 0.78), Math.round(s.yardY - s.gao.height * 0.9));

    // ao làng
    var water = g.createLinearGradient(0, s.waterY, 0, h);
    water.addColorStop(0, '#b9c6b4');
    water.addColorStop(0.4, '#93a79c');
    water.addColorStop(1, '#6e8477');
    g.fillStyle = water;
    g.fillRect(0, s.waterY, w, h - s.waterY);

    /* Bóng mái đình in xuống ao: vẽ lại ảnh đình LỘN NGƯỢC và bẹp bớt. Không có bóng nước thì cái ao chỉ là
       một dải màu, nhìn không ra mặt nước. */
    g.save();
    g.beginPath();
    g.rect(0, s.waterY, w, h - s.waterY);
    g.clip();
    /* Bóng phải MỜ và BẸP hẳn. Vẽ rõ nét thì thành một ngôi đình thứ hai nằm dưới nước. */
    g.globalAlpha = 0.17;
    g.translate(w * 0.5, s.waterY);
    g.scale(1, -0.42);
    g.drawImage(s.dinh, -s.dinh.width * 0.5, -(s.waterY - s.dinhY));
    g.restore();
    g.globalAlpha = 1;

    // bờ ao gần, cỏ rậm ở mép dưới
    g.fillStyle = '#5b6b48';
    g.beginPath();
    g.moveTo(-4, h);
    g.lineTo(-4, h - u * 2.2);
    for (var gx = -4; gx <= w + 4; gx += u * 0.8) {
      g.lineTo(gx, h - u * (1.4 + E.hash2(Math.round(gx / u), 7) * 1.8));
    }
    g.lineTo(w + 4, h);
    g.closePath();
    g.fill();

    // viền tối quanh khung
    var vg = g.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.2, w / 2, h * 0.46, Math.max(w, h) * 0.74);
    vg.addColorStop(0, 'rgba(58, 42, 24, 0)');
    vg.addColorStop(0.6, 'rgba(58, 42, 24, .14)');
    vg.addColorStop(1, 'rgba(48, 34, 20, .52)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
    for (i = 0; i < 0; i++) { /* chừa chỗ, không dùng */ }
  }

  E.define('bac-ninh', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt chi tiết ở vùng giữa
      s.quiet = !!(s.opts && s.opts.quiet);

      /* ⚠️ Khối chữ của màn thông tin nằm quãng 28%–58% chiều cao. Đình phải LÊN HẲN để quãng đó rơi vào
         SÂN GẠCH sáng và trơn. Để đình xuống giữa khung thì dòng "LỄ THÀNH HÔN" nằm đúng trên mái ngói
         xám đen, chữ nâu trên nền xám đen là không đọc nổi — xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC". */
      s.dinhY = Math.round(h * (P ? 0.04 : 0.02));
      var dinhW = w * (P ? 0.84 : 0.56);
      var dinhH = h * (P ? 0.28 : 0.33);
      s.dinh = buildDinh(dinhW, dinhH, u);
      s.yardY = Math.round(s.dinhY + dinhH);
      s.waterY = Math.round(s.yardY + (h - s.yardY) * 0.42);

      s.banyan = buildBanyan(w * (P ? 0.5 : 0.32), h * (P ? 0.34 : 0.42), u, 7);
      s.gao = buildGao(w * (P ? 0.44 : 0.28), h * (P ? 0.36 : 0.44), u, 23);
      s.boat = buildBoat(u * (P ? 4.6 : 5.2), u);

      s.base = E.makeCanvas(w, h);
      s.baseCtx = s.base.getContext('2d');
      buildBase(s);

      // ── dây đèn lồng giăng ngang sân ──
      s.lanterns = [];
      var nL = P ? 7 : 11;
      for (i = 0; i < nL; i++) {
        s.lanterns.push({ k: (i + 0.5) / nL, r: u * (0.78 + E.hash2(i, 3) * 0.34), ph: E.hash2(i, 5) * TAU });
      }
      // dây đèn giăng ngang SÂN (trước đình), không phải vắt qua giữa thân đình
      s.wireY = s.yardY - h * 0.05;
      s.wireSag = h * 0.05;

      // ── cờ hội ngũ sắc hai bên sân ──
      s.poles = [];
      var nP = P ? 2 : 4;
      for (i = 0; i < nP; i++) {
        var side = i % 2 ? 1 : -1;
        var slot = Math.floor(i / 2);
        s.poles.push({
          // cột cờ phải cao hơn dây đèn, không thì lá cờ nấp sau đèn lồng chẳng ai thấy
          x: w * 0.5 + side * w * (P ? 0.4 : 0.3 + slot * 0.13),
          base: s.waterY - u * 0.4,
          hgt: (s.waterY - s.wireY) + u * (5 - slot * 1.2),
          dir: side,
          tone: FLAGS[i % FLAGS.length],
          ph: E.hash2(i, 11) * TAU
        });
      }

      // ── cánh hoa gạo rơi ──
      s.petals = [];
      var nPet = Math.max(8, Math.round((P ? 22 : 28) * s.density));
      for (i = 0; i < nPet; i++) {
        s.petals.push({
          x: s.rand(),
          y: s.rand(),
          sp: 0.02 + s.rand() * 0.034,
          sz: u * (0.28 + s.rand() * 0.34),
          sway: 0.5 + s.rand() * 1.5,
          ph: s.rand() * TAU,
          spin: (s.rand() - 0.5) * 2.4,
          near: s.rand() < 0.3
        });
      }

      // ── bồ câu đậu trên bờ nóc ──
      s.doves = [];
      for (i = 0; i < 3; i++) {
        s.doves.push({ x: w * 0.5 + (i - 1) * dinhW * 0.17, y: s.dinhY + dinhH * 0.1, ph: E.hash2(i, 13) * TAU });
      }

      // ── vòng sóng trên mặt ao ──
      s.rings = [];
      s.boatX = P ? 0.3 : 0.26;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.base, 0, 0);

      // ── nhịp chuyển cảnh: trống hội ──
      var beat = 0;
      var beatAt = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / BEAT;
        if (q >= 0 && q < 1) {
          var pulse = Math.sin(Math.PI * Math.min(1, q * 2.6)) * (1 - q);
          if (pulse > beat) {
            beat = pulse;
            beatAt = ev.drops[i];
          }
        }
      }
      beat *= s.burst;

      // ── mặt ao: gợn sóng + vòng sóng lan ra mỗi nhịp trống ──
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 252, 238, .3)';
      for (i = 0; i < 7; i++) {
        var wy = s.waterY + (h - s.waterY) * (0.1 + i * 0.13);
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.globalAlpha = 0.16 + 0.1 * Math.sin(t * 0.7 + i * 1.3);
        ctx.beginPath();
        for (var x = 0; x <= w; x += u) {
          var yy = wy + Math.sin(x * 0.016 + t * 0.9 + i) * u * 0.18;
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      if (beat > 0.01) {
        var rk = E.clamp01((t - beatAt) / BEAT);
        var rr = rk * w * 0.55;
        ctx.globalAlpha = (1 - rk) * 0.4 * s.burst;
        ctx.lineWidth = Math.max(1, u * 0.2);
        ctx.strokeStyle = 'rgba(255, 252, 238, .9)';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, s.waterY + (h - s.waterY) * 0.45, rr, rr * 0.26, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── thuyền rồng quan họ trôi ngang ao ──
      var bx = wrap(s.boatX + t * 0.012, 1.3) * (w + s.boat.width) - s.boat.width * 0.7;
      var by = s.waterY + (h - s.waterY) * 0.34 + Math.sin(t * 0.9) * u * 0.22;
      ctx.drawImage(s.boat, bx, by - s.boat.height * 0.7);
      // bóng thuyền
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.translate(bx + s.boat.width * 0.5, by + s.boat.height * 0.22);
      ctx.scale(1, -0.4);
      ctx.drawImage(s.boat, -s.boat.width * 0.5, -s.boat.height * 0.7);
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── cờ hội ngũ sắc phất ──
      ctx.save();
      for (i = 0; i < s.poles.length; i++) {
        var po = s.poles[i];
        ctx.strokeStyle = '#6b563c';
        ctx.lineWidth = Math.max(1.4, u * 0.16);
        ctx.beginPath();
        ctx.moveTo(po.x, po.base);
        ctx.lineTo(po.x, po.base - po.hgt);
        ctx.stroke();
        var fw = u * 3.4;
        var fh = u * 2.2;
        var wave = 0.5 + beat * 1.8;
        ctx.fillStyle = po.tone;
        ctx.beginPath();
        ctx.moveTo(po.x, po.base - po.hgt);
        for (var fi = 0; fi <= 8; fi++) {
          var fk = fi / 8;
          ctx.lineTo(po.x + po.dir * fw * fk, po.base - po.hgt + Math.sin(fk * 5 - t * 3.6 + po.ph) * fh * 0.2 * wave * fk);
        }
        for (var fj = 8; fj >= 0; fj--) {
          var fk2 = fj / 8;
          ctx.lineTo(po.x + po.dir * fw * fk2, po.base - po.hgt + fh + Math.sin(fk2 * 5 - t * 3.6 + po.ph) * fh * 0.2 * wave * fk2);
        }
        ctx.closePath();
        ctx.fill();
        // tua răng cưa ở đuôi cờ hội
        ctx.fillStyle = 'rgba(255, 250, 230, .8)';
        for (var ti = 0; ti < 4; ti++) {
          ctx.beginPath();
          ctx.arc(po.x + po.dir * fw, po.base - po.hgt + fh * (0.14 + ti * 0.26), u * 0.16, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();

      // ── bồ câu trên bờ nóc ──
      ctx.save();
      ctx.fillStyle = 'rgba(244, 244, 238, .92)';
      for (i = 0; i < s.doves.length; i++) {
        var dv = s.doves[i];
        var bob = Math.sin(t * 1.6 + dv.ph) * u * 0.1;
        ctx.beginPath();
        ctx.ellipse(dv.x, dv.y + bob, u * 0.42, u * 0.3, -0.2, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dv.x + u * 0.34, dv.y + bob - u * 0.22, u * 0.16, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      /* ── dây đèn lồng đỏ giăng ngang sân ──
         Dây võng xuống theo hình parabol, cả dây lắc quanh điểm treo mỗi khi trống nổi. */
      var swing = (Math.sin(t * 1.1) * 0.02 + beat * 0.1) * s.burst;
      ctx.save();
      ctx.strokeStyle = 'rgba(70, 54, 36, .8)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      ctx.beginPath();
      for (var lk = 0; lk <= 1.0001; lk += 0.05) {
        var sagx = lk * w;
        var sagy = s.wireY + Math.sin(lk * Math.PI) * s.wireSag;
        if (lk === 0) ctx.moveTo(sagx, sagy);
        else ctx.lineTo(sagx, sagy);
      }
      ctx.stroke();
      for (i = 0; i < s.lanterns.length; i++) {
        var ln = s.lanterns[i];
        var lx = ln.k * w;
        var ly = s.wireY + Math.sin(ln.k * Math.PI) * s.wireSag;
        var tilt = swing * Math.sin(t * 1.4 + ln.ph) * 14;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(tilt);
        var glow = ctx.createRadialGradient(0, ln.r * 2.2, 0, 0, ln.r * 2.2, ln.r * 4.4);
        glow.addColorStop(0, 'rgba(255, 162, 108, ' + (0.5 + beat * 0.4).toFixed(3) + ')');
        glow.addColorStop(1, 'rgba(255, 140, 90, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, ln.r * 2.2, ln.r * 4.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#5a3a1f';
        ctx.fillRect(-ln.r * 0.1, 0, ln.r * 0.2, ln.r * 0.9);
        ctx.fillStyle = LANTERN;
        ctx.beginPath();
        ctx.ellipse(0, ln.r * 2.2, ln.r, ln.r * 1.3, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 214, 140, .75)';
        ctx.fillRect(-ln.r * 0.9, ln.r * 2.05, ln.r * 1.8, ln.r * 0.3);
        ctx.fillStyle = '#d9b14a';
        ctx.fillRect(-ln.r * 0.5, ln.r * 3.4, ln.r, ln.r * 0.5);
        ctx.restore();
      }
      ctx.restore();

      // ── cánh hoa gạo rơi ──
      ctx.save();
      for (i = 0; i < s.petals.length; i++) {
        var pt = s.petals[i];
        if (s.quiet && !pt.near && pt.x > 0.3 && pt.x < 0.7) continue;
        var py = wrap(pt.y + t * pt.sp, 1.25) - 0.12;
        if (py < -0.08 || py > 1.08) continue;
        var drift = Math.sin(t * 0.85 * pt.sway + pt.ph) * 0.035 * pt.sway;
        var push = beat * easeOut4((t - beatAt) / BEAT) * 0.26 * (0.4 + pt.sway * 0.5);
        var px2 = wrap(pt.x + drift + push, 1.2) * w;
        var sz = pt.sz * (pt.near ? 1.4 : 1);
        ctx.save();
        ctx.translate(px2, py * h);
        ctx.rotate(pt.ph + t * pt.spin);
        ctx.scale(Math.max(0.22, Math.abs(Math.cos(t * pt.spin * 0.8 + pt.ph))), 1);
        ctx.globalAlpha = pt.near ? 0.95 : 0.7;
        ctx.fillStyle = pt.near ? '#ef5a3c' : GAO;
        // cánh hoa gạo: bản dày, đầu tròn
        ctx.beginPath();
        ctx.moveTo(0, -sz * 1.4);
        ctx.quadraticCurveTo(sz * 1.1, -sz * 0.2, 0, sz * 1.4);
        ctx.quadraticCurveTo(-sz * 1.1, -sz * 0.2, 0, -sz * 1.4);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── nắng bừng theo nhịp trống ──
      if (beat > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = beat * 0.22;
        var fg = ctx.createRadialGradient(w * 0.5, s.yardY, 0, w * 0.5, s.yardY, Math.max(w, h) * 0.6);
        fg.addColorStop(0, 'rgba(255, 228, 170, .9)');
        fg.addColorStop(1, 'rgba(255, 216, 150, 0)');
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }
  });
})();
