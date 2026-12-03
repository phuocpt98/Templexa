/*
 * Mẫu "Huế" — mẫu thứ sáu của bộ theo văn hoá các tỉnh thành (user đặt hàng 2026-10-02).
 *
 * Bố cục KHÁC HẲN năm mẫu trước, và là mẫu NỀN ĐÊM đầu tiên của bộ: Hà Nội nhìn ngang mặt hồ ban ngày,
 * Sài Gòn hút sâu một điểm tụ, Điện Biên nhìn chếch xuống thung lũng, Đồng Nai nhìn từ trong rừng ra,
 * Bắc Ninh nhìn chính diện sân đình; còn đây là MẶT SÔNG LÚC CHẠNG VẠNG chiếm hơn nửa khung, cây cầu
 * vắt ngang ở phần trên, cả khung tối để hàng trăm đốm hoa đăng nổi lên.
 *
 * Cảnh lấy những thứ nhắc tới Huế là nhận ra ngay:
 *   - CẦU TRƯỜNG TIỀN sáu vài mười hai nhịp, vành thép ĐỔI MÀU chầm chậm, bóng cầu in xuống nước;
 *   - KỲ ĐÀI và NGỌ MÔN in bóng trong sương tím phía xa;
 *   - thuyền rồng nghe ca Huế trôi chầm chậm, đèn treo mũi thuyền;
 *   - HOA ĐĂNG thả trôi lập loè khắp mặt sông, mỗi ngọn kéo một vệt sáng dưới nước;
 *   - mưa Huế giăng mỏng, cành phượng rủ xuống góc khung;
 *   - hai bóng người ngồi bên bờ thả đèn.
 *
 * Chuyển cảnh: một ĐỢT HOA ĐĂNG mới được thả — cả dòng sông loé sáng lên một nhịp, một vệt sáng quét dọc
 * vành cầu và mặt nước lan vòng sóng.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra
 * giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.35;      // quãng chuyển cảnh của khung chung
  var WAVE = 3.4;       // đợt thả hoa đăng kéo 3,4 giây
  var SPANS = 6;        // cầu Trường Tiền: sáu vài

  // Vành cầu đổi màu chầm chậm — đúng kiểu đèn cầu Trường Tiền về đêm
  var BRIDGE_HUES = ['#5fc8ff', '#a86ce8', '#ff9a52', '#53dfa6', '#ff6f92', '#ffd358'];
  var LANTERN = '#ffb75e';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  function mixHex(a, b, k) {
    var x = parseInt(a.slice(1), 16);
    var y = parseInt(b.slice(1), 16);
    var r = Math.round((x >> 16) * (1 - k) + (y >> 16) * k);
    var g = Math.round(((x >> 8) & 255) * (1 - k) + ((y >> 8) & 255) * k);
    var bb = Math.round((x & 255) * (1 - k) + (y & 255) * k);
    return 'rgb(' + r + ',' + g + ',' + bb + ')';
  }

  /** Màu vành cầu lúc t, có thể lệch pha theo từng vài để màu chạy dọc cầu */
  function bridgeColor(t, offset) {
    var k = wrap(t * 0.07 + offset, 1) * BRIDGE_HUES.length;
    var i = Math.floor(k);
    return mixHex(BRIDGE_HUES[i % BRIDGE_HUES.length], BRIDGE_HUES[(i + 1) % BRIDGE_HUES.length], k - i);
  }

  // ── Kỳ Đài: cột cờ ba tầng bệ, lá cờ trên đỉnh ───────────────────────────
  function buildFlagTower(size) {
    var w = Math.round(size * 1.3);
    var h = Math.round(size * 2.4);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.fillStyle = '#0d0b1f';
    // ba tầng bệ, tầng dưới rộng nhất
    for (var i = 0; i < 3; i++) {
      var tw = w * (1 - i * 0.17);
      var ty = h * (0.62 + i * 0.13);
      g.fillRect((w - tw) / 2, ty, tw, h * 0.14);
    }
    // cột cờ + lá cờ
    g.fillRect(w * 0.47, h * 0.04, Math.max(1.6, w * 0.05), h * 0.6);
    g.beginPath();
    g.moveTo(w * 0.52, h * 0.06);
    g.lineTo(w * 0.86, h * 0.12);
    g.lineTo(w * 0.52, h * 0.19);
    g.closePath();
    g.fill();
    return c;
  }

  // ── Ngọ Môn: nền vuông + lầu Ngũ Phụng mái chồng ─────────────────────────
  function buildNgoMon(size) {
    var w = Math.round(size * 2.6);
    var h = Math.round(size * 1.5);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.fillStyle = '#0d0b1f';
    // nền đài hình chữ U
    g.fillRect(0, h * 0.52, w, h * 0.48);
    g.fillRect(w * 0.02, h * 0.42, w * 0.2, h * 0.14);
    g.fillRect(w * 0.78, h * 0.42, w * 0.2, h * 0.14);
    // lầu Ngũ Phụng: hai tầng mái, mái cong hất lên
    for (var lv = 0; lv < 2; lv++) {
      var hw = w * (0.42 - lv * 0.1);
      var ey = h * (0.48 - lv * 0.19);
      var ry = ey - h * 0.14;
      g.beginPath();
      g.moveTo(w * 0.5 - hw * 0.26, ry);
      g.lineTo(w * 0.5 + hw * 0.26, ry);
      g.quadraticCurveTo(w * 0.5 + hw * 0.9, ey - h * 0.02, w * 0.5 + hw, ey - h * 0.05);
      g.quadraticCurveTo(w * 0.5 + hw * 0.5, ey + h * 0.03, w * 0.5, ey + h * 0.04);
      g.quadraticCurveTo(w * 0.5 - hw * 0.5, ey + h * 0.03, w * 0.5 - hw, ey - h * 0.05);
      g.quadraticCurveTo(w * 0.5 - hw * 0.9, ey - h * 0.02, w * 0.5 - hw * 0.26, ry);
      g.closePath();
      g.fill();
      if (lv === 0) g.fillRect(w * 0.5 - hw * 0.6, ey, hw * 1.2, h * 0.08);
    }
    return c;
  }

  // ── Thuyền rồng nghe ca Huế ──────────────────────────────────────────────
  function buildBoat(size) {
    var w = Math.round(size * 3.4);
    var h = Math.round(size * 1.7);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.fillStyle = '#17142e';
    g.beginPath();
    g.moveTo(w * 0.03, h * 0.62);
    g.quadraticCurveTo(w * 0.5, h * 0.99, w * 0.97, h * 0.62);
    g.quadraticCurveTo(w * 0.5, h * 0.78, w * 0.03, h * 0.62);
    g.closePath();
    g.fill();
    // khoang thuyền có mui
    g.fillRect(w * 0.22, h * 0.3, w * 0.52, h * 0.32);
    g.beginPath();
    g.moveTo(w * 0.19, h * 0.3);
    g.quadraticCurveTo(w * 0.48, h * 0.12, w * 0.77, h * 0.3);
    g.closePath();
    g.fill();
    // cửa sổ khoang sáng đèn
    g.fillStyle = 'rgba(255, 196, 120, .9)';
    for (var i = 0; i < 4; i++) g.fillRect(w * (0.27 + i * 0.12), h * 0.4, w * 0.07, h * 0.12);
    // đầu rồng ở mũi
    g.fillStyle = '#17142e';
    g.beginPath();
    g.moveTo(w * 0.97, h * 0.62);
    g.quadraticCurveTo(w * 1.0, h * 0.36, w * 0.86, h * 0.3);
    g.quadraticCurveTo(w * 0.93, h * 0.44, w * 0.9, h * 0.58);
    g.closePath();
    g.fill();
    return c;
  }

  // ── Cành phượng rủ xuống góc khung (bóng đen) ────────────────────────────
  function buildBranch(size, seed, flip) {
    var w = Math.round(size * 2.2);
    var h = Math.round(size * 1.3);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    if (flip) {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    g.strokeStyle = '#120f26';
    g.lineCap = 'round';
    g.lineWidth = Math.max(1.6, size * 0.05);
    g.beginPath();
    g.moveTo(-size * 0.05, size * 0.04);
    g.quadraticCurveTo(w * 0.45, h * 0.26, w * 0.92, h * 0.6);
    g.stroke();
    for (var i = 0; i < 9; i++) {
      var k = 0.14 + i * 0.1;
      var bx = (1 - k) * (1 - k) * (-size * 0.05) + 2 * (1 - k) * k * (w * 0.45) + k * k * (w * 0.92);
      var by = (1 - k) * (1 - k) * (size * 0.04) + 2 * (1 - k) * k * (h * 0.26) + k * k * (h * 0.6);
      // lá phượng kép: một cuống nhỏ với hai hàng lá chét
      var ang = 0.6 + E.hash2(seed, i) * 0.6;
      var len = size * (0.2 + E.hash2(seed, i + 9) * 0.22);
      g.lineWidth = Math.max(1, size * 0.02);
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx + Math.cos(ang) * len * 0.4, by + Math.sin(ang) * len);
      g.stroke();
      g.fillStyle = '#120f26';
      for (var j = 1; j <= 5; j++) {
        var jk = j / 5;
        var lx = bx + Math.cos(ang) * len * 0.4 * jk;
        var ly = by + Math.sin(ang) * len * jk;
        g.beginPath();
        g.ellipse(lx - size * 0.035, ly, size * 0.035, size * 0.016, 0.4, 0, TAU);
        g.fill();
        g.beginPath();
        g.ellipse(lx + size * 0.035, ly, size * 0.035, size * 0.016, -0.4, 0, TAU);
        g.fill();
      }
    }
    return c;
  }

  // ── Nền tĩnh ─────────────────────────────────────────────────────────────
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = s.baseCtx;
    var i;

    // trời chạng vạng: tím than ở đỉnh, còn chút ráng ấm sát chân trời
    var sky = g.createLinearGradient(0, 0, 0, s.bankY);
    sky.addColorStop(0, '#15132c');
    sky.addColorStop(0.42, '#241d3d');
    sky.addColorStop(0.76, '#453050');
    sky.addColorStop(1, '#7d4f53');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, s.bankY + 2);

    // ráng chiều còn sót sau Kỳ Đài
    var glow = g.createRadialGradient(w * 0.3, s.bankY, 0, w * 0.3, s.bankY, w * 0.42);
    glow.addColorStop(0, 'rgba(210, 128, 94, .5)');
    glow.addColorStop(0.5, 'rgba(160, 92, 86, .2)');
    glow.addColorStop(1, 'rgba(140, 80, 80, 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, s.bankY + 2);

    // hàng cây bờ xa
    g.fillStyle = '#1a1734';
    for (var tx = -u; tx <= w + u; tx += u * 1.6) {
      var th = u * (1.2 + E.hash2(Math.round(tx / u), 3) * 1.6);
      g.beginPath();
      g.arc(tx, s.bankY - th * 0.4, th, Math.PI, TAU);
      g.fill();
    }

    // Kỳ Đài và Ngọ Môn in bóng trong sương tím
    g.drawImage(s.ngoMon, Math.round(w * (s.portrait ? 0.46 : 0.5)), Math.round(s.bankY - s.ngoMon.height));
    g.drawImage(s.flagTower, Math.round(w * (s.portrait ? 0.24 : 0.28)), Math.round(s.bankY - s.flagTower.height));

    // dải bờ xa + đèn đường lấm tấm
    g.fillStyle = '#141230';
    g.fillRect(0, s.bankY - u * 0.5, w, s.waterY - s.bankY + u * 0.5);
    for (i = 0; i < 26; i++) {
      var lx = E.hash2(i, 5) * w;
      g.fillStyle = 'rgba(255, 206, 142, ' + (0.3 + E.hash2(i, 7) * 0.5).toFixed(3) + ')';
      g.beginPath();
      g.arc(lx, s.bankY - u * (0.2 + E.hash2(i, 9) * 0.6), u * 0.11, 0, TAU);
      g.fill();
    }

    // mặt sông
    var water = g.createLinearGradient(0, s.waterY, 0, h);
    water.addColorStop(0, '#20203f');
    water.addColorStop(0.45, '#191a36');
    water.addColorStop(1, '#101127');
    g.fillStyle = water;
    g.fillRect(0, s.waterY, w, h - s.waterY);

    // vệt sáng của bờ xa hắt xuống nước
    var spill = g.createLinearGradient(0, s.waterY, 0, s.waterY + (h - s.waterY) * 0.3);
    spill.addColorStop(0, 'rgba(198, 140, 110, .3)');
    spill.addColorStop(1, 'rgba(198, 140, 110, 0)');
    g.fillStyle = spill;
    g.fillRect(0, s.waterY, w, (h - s.waterY) * 0.3);

    // bờ gần dưới chân: cỏ và hai bóng người ngồi thả đèn
    g.fillStyle = '#0d0b1e';
    g.beginPath();
    g.moveTo(-4, h);
    g.lineTo(-4, h - u * 1.6);
    for (var gx = -4; gx <= w + 4; gx += u * 0.7) {
      g.lineTo(gx, h - u * (0.9 + E.hash2(Math.round(gx / u), 11) * 1.4));
    }
    g.lineTo(w + 4, h);
    g.closePath();
    g.fill();
    for (i = 0; i < 2; i++) {
      var px = w * (s.portrait ? 0.2 : 0.14) + i * u * 2.6;
      var py = h - u * 1.3;
      g.fillStyle = '#0d0b1e';
      g.beginPath();
      g.moveTo(px - u * 0.9, py);
      g.quadraticCurveTo(px - u * 0.5, py - u * 2.4, px, py - u * 2.5);
      g.quadraticCurveTo(px + u * 0.6, py - u * 2.3, px + u * 0.8, py);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(px + u * 0.1, py - u * 2.9, u * 0.5, 0, TAU);
      g.fill();
    }
  }

  E.define('hue', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt chi tiết ở vùng giữa
      s.quiet = !!(s.opts && s.opts.quiet);

      /* ⚠️ Khối chữ của màn thông tin nằm quãng 28%–58% chiều cao, mà đây là mẫu NỀN ĐÊM chữ kem.
         Cầu phải nằm GỌN TRÊN quãng đó, mặt sông tối trải suốt phía dưới — chữ kem trên nước tối thì đọc rõ,
         còn để chữ đè lên vành cầu đang đổi màu là chữ nhảy màu liên tục. */
      s.deckY = Math.round(h * (P ? 0.24 : 0.26));
      s.archH = h * (P ? 0.07 : 0.08);
      s.bankY = Math.round(s.deckY + h * 0.03);
      s.waterY = Math.round(s.bankY + h * 0.022);

      /* Kỳ Đài và Ngọ Môn là bóng đen trên nền trời chạng vạng -> phải THẪM HƠN HẲN nền và đủ to.
         Tô cùng tông tím với trời là hai cái bóng biến mất, mất luôn thứ nói lên "đây là Huế". */
      s.flagTower = buildFlagTower(u * (P ? 5.2 : 6));
      s.ngoMon = buildNgoMon(u * (P ? 4 : 4.6));
      s.boat = buildBoat(u * (P ? 3.4 : 3.8));
      s.branchL = buildBranch(u * (P ? 9 : 11), 13, false);
      s.branchR = buildBranch(u * (P ? 7.6 : 9), 41, true);

      s.base = E.makeCanvas(w, h);
      s.baseCtx = s.base.getContext('2d');
      buildBase(s);

      // ── hoa đăng trôi trên sông ──
      s.lamps = [];
      var nL = Math.max(14, Math.round((P ? 44 : 58) * s.density));
      for (i = 0; i < nL; i++) {
        var depth = s.rand();            // 0 = xa (sát bờ), 1 = gần (mép dưới)
        s.lamps.push({
          x: s.rand(),
          d: depth,
          sp: (0.004 + s.rand() * 0.012) * (0.4 + depth),
          bob: s.rand() * TAU,
          r: u * (0.16 + depth * 0.32),
          blink: 0.5 + s.rand() * 1.3,
          ph: s.rand() * TAU,
          born: 0
        });
      }

      // ── mưa Huế giăng mỏng ──
      s.rain = [];
      var nR = Math.max(20, Math.round((P ? 70 : 90) * s.density));
      for (i = 0; i < nR; i++) {
        s.rain.push({
          x: s.rand(),
          y: s.rand(),
          sp: 0.5 + s.rand() * 0.55,
          len: u * (1.2 + s.rand() * 2.2),
          a: 0.06 + s.rand() * 0.12
        });
      }

      s.boatX = P ? 0.18 : 0.14;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.base, 0, 0);

      // ── nhịp chuyển cảnh: đợt thả hoa đăng ──
      var surge = 0;
      var surgeAt = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / WAVE;
        if (q >= 0 && q < 1) {
          var pulse = Math.sin(Math.PI * Math.min(1, q * 2.4)) * (1 - q);
          if (pulse > surge) {
            surge = pulse;
            surgeAt = ev.drops[i];
          }
        }
      }
      surge *= s.burst;

      /* ── Cầu Trường Tiền: SÁU VÀI nối nhau, vành thép đổi màu ──
         Vẽ ở draw() chứ không nướng vào nền vì màu vành cầu phải đổi được. */
      var bw = w * 1.04;
      var bx0 = -w * 0.02;
      var span = bw / SPANS;
      ctx.save();
      // trụ cầu
      ctx.fillStyle = '#17142e';
      for (i = 0; i <= SPANS; i++) {
        var px = bx0 + span * i;
        ctx.fillRect(px - u * 0.3, s.deckY, u * 0.6, s.waterY - s.deckY + u * 1.2);
      }
      // mặt cầu
      ctx.fillStyle = '#1b1833';
      ctx.fillRect(bx0, s.deckY - u * 0.34, bw, u * 0.68);
      // vành thép: mỗi vài một cung tròn, màu lệch pha nhau nên màu chạy dọc cầu
      ctx.lineCap = 'round';
      for (i = 0; i < SPANS; i++) {
        var sx = bx0 + span * i;
        var col = bridgeColor(t, i / SPANS * 0.5);
        var sweep = Math.max(0, 1 - Math.abs(wrap((t - surgeAt) / WAVE, 1) * SPANS - i)) * surge;
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = Math.max(1.6, u * 0.22);
        ctx.beginPath();
        ctx.moveTo(sx, s.deckY);
        ctx.quadraticCurveTo(sx + span * 0.5, s.deckY - s.archH * 2, sx + span, s.deckY);
        ctx.stroke();
        // thanh giằng dọc vài
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = Math.max(1, u * 0.09);
        for (var b = 1; b < 7; b++) {
          var bk = b / 7;
          var axx = sx + span * bk;
          /* ⚠️ Đỉnh đường cong bậc hai chỉ cao bằng NỬA điểm điều khiển: điểm điều khiển đặt ở
             deckY - archH*2 thì vòm chỉ lên tới deckY - archH. Lấy thẳng archH*2 làm chiều cao thì mấy
             thanh giằng vọt lên gấp đôi, chọc hẳn ra ngoài vòm, nhìn thành hàng rào cọc. */
          var ayy = s.deckY - s.archH * 4 * bk * (1 - bk);
          ctx.beginPath();
          ctx.moveTo(axx, ayy);
          ctx.lineTo(axx, s.deckY);
          ctx.stroke();
        }
        // quầng sáng quanh vành + vệt loé quét dọc cầu lúc thả đèn
        ctx.globalAlpha = 0.28 + sweep * 0.6;
        ctx.lineWidth = Math.max(2, u * (0.6 + sweep * 1.2));
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.moveTo(sx, s.deckY);
        ctx.quadraticCurveTo(sx + span * 0.5, s.deckY - s.archH * 2, sx + span, s.deckY);
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // bóng cầu in xuống nước
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, s.waterY, w, (h - s.waterY) * 0.42);
      ctx.clip();
      ctx.globalAlpha = 0.3;
      /* Lật bóng cầu sao cho MẶT CẦU rơi đúng vào mép nước: f(y) = waterY + 0.5*deckY - 0.5y.
         Lấy waterY*2 làm trục lật thì bóng tụt xuống tận đáy vùng cắt, chỉ còn ló ra mấy cái chóp nhọn
         nằm rải trên sông — nhìn ra đàn chim chứ không ra bóng cầu. */
      ctx.translate(0, s.waterY + s.deckY * 0.5);
      ctx.scale(1, -0.5);
      for (i = 0; i < SPANS; i++) {
        var rx2 = bx0 + span * i;
        ctx.strokeStyle = bridgeColor(t, i / SPANS * 0.5);
        ctx.lineWidth = Math.max(2, u * 0.5);
        ctx.beginPath();
        ctx.moveTo(rx2, s.deckY);
        ctx.quadraticCurveTo(rx2 + span * 0.5, s.deckY - s.archH * 2, rx2 + span, s.deckY);
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── thuyền rồng ca Huế trôi ngang ──
      var tx2 = wrap(s.boatX + t * 0.008, 1.3) * (w + s.boat.width) - s.boat.width * 0.7;
      var ty2 = s.waterY + (h - s.waterY) * 0.2 + Math.sin(t * 0.8) * u * 0.18;
      ctx.drawImage(s.boat, tx2, ty2 - s.boat.height * 0.75);
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.translate(tx2 + s.boat.width * 0.5, ty2 + s.boat.height * 0.18);
      ctx.scale(1, -0.45);
      ctx.drawImage(s.boat, -s.boat.width * 0.5, -s.boat.height * 0.75);
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── gợn sóng trên mặt sông ──
      ctx.save();
      ctx.strokeStyle = 'rgba(190, 200, 255, .22)';
      for (i = 0; i < 8; i++) {
        var wy = s.waterY + (h - s.waterY) * (0.12 + i * 0.12);
        ctx.globalAlpha = 0.1 + 0.06 * Math.sin(t * 0.6 + i * 1.5);
        ctx.lineWidth = Math.max(1, u * 0.08);
        ctx.beginPath();
        for (var x = 0; x <= w; x += u) {
          var yy = wy + Math.sin(x * 0.015 + t * 0.8 + i) * u * 0.16;
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      /* ── Hoa đăng ──
         Mỗi ngọn là một quầng ấm + một đài sen nhỏ, kéo theo một VỆT SÁNG DỌC dưới nước. Thiếu vệt sáng dọc
         thì mấy đốm đèn trông như đom đóm bay, không ra đèn đặt trên mặt nước. */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.lamps.length; i++) {
        var lp = s.lamps[i];
        var lx2 = wrap(lp.x + t * lp.sp, 1.2) * w;
        var ly2 = s.waterY + (h - s.waterY) * (0.06 + lp.d * 0.9) + Math.sin(t * 0.9 + lp.bob) * u * 0.12;
        if (s.quiet && lp.d < 0.55 && lx2 > w * 0.28 && lx2 < w * 0.72) continue;
        var blink = 0.72 + 0.28 * Math.sin(t * lp.blink + lp.ph);
        var amp = blink * (1 + surge * 0.9);
        var rr = lp.r * (1 + surge * 0.3);
        // vệt sáng kéo dài xuống nước
        var trail = ctx.createLinearGradient(0, ly2, 0, ly2 + rr * 9);
        trail.addColorStop(0, 'rgba(255, 184, 98, ' + (0.28 * amp).toFixed(3) + ')');
        trail.addColorStop(1, 'rgba(255, 160, 80, 0)');
        ctx.fillStyle = trail;
        ctx.fillRect(lx2 - rr * 0.8, ly2, rr * 1.6, rr * 9);
        // quầng
        var gl = ctx.createRadialGradient(lx2, ly2, 0, lx2, ly2, rr * 5);
        gl.addColorStop(0, 'rgba(255, 224, 168, ' + (0.85 * amp).toFixed(3) + ')');
        gl.addColorStop(0.28, 'rgba(255, 170, 86, ' + (0.4 * amp).toFixed(3) + ')');
        gl.addColorStop(1, 'rgba(255, 150, 70, 0)');
        ctx.fillStyle = gl;
        ctx.beginPath();
        ctx.arc(lx2, ly2, rr * 5, 0, TAU);
        ctx.fill();
        // ngọn nến
        ctx.fillStyle = 'rgba(255, 246, 216, ' + (0.95 * amp).toFixed(3) + ')';
        ctx.beginPath();
        ctx.ellipse(lx2, ly2 - rr * 0.3, rr * 0.4, rr * 0.7, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // đài sen của mấy ngọn gần nhất (vẽ thường, không dùng chế độ cộng sáng)
      ctx.save();
      for (i = 0; i < s.lamps.length; i++) {
        var lp2 = s.lamps[i];
        if (lp2.d < 0.62) continue;
        var lx3 = wrap(lp2.x + t * lp2.sp, 1.2) * w;
        var ly3 = s.waterY + (h - s.waterY) * (0.06 + lp2.d * 0.9) + Math.sin(t * 0.9 + lp2.bob) * u * 0.12;
        if (s.quiet && lx3 > w * 0.28 && lx3 < w * 0.72) continue;
        /* Đài sen là một CÁI ĐẾ BẸT nằm ngay dưới ngọn nến. Vẽ ba cánh chụm nhọn thì ở cỡ nhỏ trông
           đúng như con chim đang bay, cả mặt sông hoá ra đàn chim. */
        ctx.fillStyle = 'rgba(226, 118, 102, .8)';
        ctx.beginPath();
        ctx.ellipse(lx3, ly3 + lp2.r * 0.62, lp2.r * 1.5, lp2.r * 0.5, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(248, 186, 140, .55)';
        ctx.beginPath();
        ctx.ellipse(lx3, ly3 + lp2.r * 0.46, lp2.r * 0.9, lp2.r * 0.26, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // ── vòng sóng lan ra mỗi đợt thả đèn ──
      if (surge > 0.01) {
        var rk = E.clamp01((t - surgeAt) / WAVE);
        ctx.save();
        ctx.globalAlpha = (1 - rk) * 0.3 * s.burst;
        ctx.strokeStyle = 'rgba(255, 206, 150, .9)';
        ctx.lineWidth = Math.max(1, u * 0.18);
        ctx.beginPath();
        ctx.ellipse(w * 0.5, s.waterY + (h - s.waterY) * 0.62, rk * w * 0.6, rk * w * 0.14, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // ── mưa Huế giăng mỏng ──
      ctx.save();
      ctx.strokeStyle = 'rgba(214, 222, 255, .5)';
      ctx.lineWidth = Math.max(1, u * 0.055);
      for (i = 0; i < s.rain.length; i++) {
        var rn = s.rain[i];
        var ry3 = wrap(rn.y + t * rn.sp, 1.15) * h - h * 0.08;
        var rx3 = wrap(rn.x - t * rn.sp * 0.06, 1.1) * w;
        ctx.globalAlpha = rn.a;
        ctx.beginPath();
        ctx.moveTo(rx3, ry3);
        ctx.lineTo(rx3 - rn.len * 0.22, ry3 + rn.len);
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── cành phượng rủ hai góc trên ──
      var sway = Math.sin(t * 0.5) * 0.006 + surge * 0.01;
      ctx.save();
      ctx.translate(0, 0);
      ctx.rotate(sway);
      ctx.drawImage(s.branchL, -s.branchL.width * 0.08, -s.branchL.height * 0.12);
      ctx.restore();
      ctx.save();
      ctx.translate(w, 0);
      ctx.rotate(-sway);
      ctx.drawImage(s.branchR, -s.branchR.width * 0.92, -s.branchR.height * 0.14);
      ctx.restore();

      // ── viền tối quanh khung cho chữ kem nổi ──
      if (!s.vig) {
        s.vig = E.makeCanvas(w, h);
        var vg = s.vig.getContext('2d');
        var vgr = vg.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.2, w / 2, h * 0.5, Math.max(w, h) * 0.75);
        vgr.addColorStop(0, 'rgba(8, 6, 22, 0)');
        vgr.addColorStop(0.58, 'rgba(8, 6, 22, .2)');
        vgr.addColorStop(1, 'rgba(6, 4, 18, .68)');
        vg.fillStyle = vgr;
        vg.fillRect(0, 0, w, h);
      }
      ctx.drawImage(s.vig, 0, 0);
    }
  });
})();
