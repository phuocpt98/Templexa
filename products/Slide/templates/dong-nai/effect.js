/*
 * Mẫu "Đồng Nai" — mẫu thứ tư của bộ theo văn hoá các tỉnh thành (user đặt hàng 2026-10-02).
 *
 * Bố cục KHÁC HẲN ba mẫu trước: Hà Nội nhìn ngang mặt hồ, Sài Gòn nhìn hút sâu một điểm tụ, Điện Biên nhìn chếch
 * xuống thung lũng; còn đây là NHÌN TỪ TRONG RỪNG GIÀ RA — người xem đứng dưới tán rừng Nam Cát Tiên, hai bên là
 * thân cổ thụ bạnh vè, trên đầu là vòm lá khép lại, chính giữa hở ra một KHOẢNG SÁNG nhìn thấu ra sông.
 *
 * Cảnh lấy những thứ nhắc tới Đồng Nai là nhận ra ngay:
 *   - rừng già Nam Cát Tiên: cổ thụ có bộ rễ bạnh vè xoè ra như vách, dây leo rủ, dương xỉ dưới gốc;
 *   - NẮNG XUYÊN TÁN thành từng luồng nghiêng, lay động theo gió;
 *   - sông Đồng Nai uốn khúc lấp lánh phía xa;
 *   - ĐÁ BA CHỒNG Định Quán: ba tảng đá lớn chồng lên nhau bên kia sông;
 *   - vườn bưởi Tân Triều ở bìa rừng, quả vàng lúc lỉu;
 *   - bướm rừng bay ngang khoảng sáng, đom đóm lập loè trong bóng cây.
 *
 * Chuyển cảnh: một luồng GIÓ RỪNG lùa qua — vòm lá nghiêng cả mảng, các luồng nắng loé lên, lá bay thành luồng
 * và đàn bướm vụt bung ra giữa khoảng sáng.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra
 * giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.35;      // quãng chuyển cảnh của khung chung
  var GUST = 3.4;       // luồng gió rừng kéo 3,4 giây

  // Bảng màu: tán rừng ngả tối, khoảng sáng giữa ngả vàng xanh, sông bạc lục
  var CANOPY = ['#1d3520', '#27482a', '#315c31', '#3d7239'];
  var MID = ['#4e8040', '#5f9448', '#6fa552'];
  var BARK = '#4b3c2f';
  var BARK_LIT = '#6d5944';
  var FERN = '#3f6b33';
  var RAMBUTAN = '#cf4a2a';   // chôm chôm Long Khánh — màu điểm nhấn của mẫu
  var POMELO = '#d8c45a';     // bưởi Tân Triều

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  // ── Một chiếc lá: hai đường cong khép lại thành hình thoi bo ─────────────
  function leafAt(g, x, y, len, wid, rot, fill) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    g.moveTo(0, -len * 0.5);
    g.quadraticCurveTo(wid * 0.5, -len * 0.1, 0, len * 0.5);
    g.quadraticCurveTo(-wid * 0.5, -len * 0.1, 0, -len * 0.5);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    g.restore();
  }

  /* Một chùm lá: nhiều lá toả quanh một điểm. Vẽ cả vòm bằng những chùm như thế này, chừa khe cho nắng lọt. */
  function leafClump(g, x, y, r, seed, fill) {
    var n = 7 + Math.round(E.hash2(seed, 1) * 5);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * TAU + E.hash2(seed, i + 3) * 0.7;
      var d = r * (0.25 + E.hash2(seed, i + 20) * 0.6);
      leafAt(g, x + Math.cos(a) * d, y + Math.sin(a) * d,
        r * (0.75 + E.hash2(seed, i + 40) * 0.6), r * (0.3 + E.hash2(seed, i + 60) * 0.22), a + 1.57, fill);
    }
  }

  // ── Vòm lá trên đầu: dải lá khép từ hai mép vào, chừa khoảng sáng ở giữa ──
  function buildCanopy(w, h, u, portrait) {
    var c = E.makeCanvas(Math.round(w), Math.round(h));
    var g = c.getContext('2d');
    var i;
    // ba lớp: lớp sau nhạt (xa), lớp trước tối (gần) — xếp theo mép cong của vòm
    for (var layer = 0; layer < 3; layer++) {
      var fill = CANOPY[3 - layer];
      var depth = h * (0.36 + layer * 0.2);
      var r = u * (1.6 + layer * 0.9);
      var stepX = r * 1.05;
      // mép dưới của vòm: võng xuống ở hai bên, hớt lên ở giữa -> hở ra khoảng sáng
      var archAt = function (x) {
        var k = x / w;
        return depth * (0.26 + 0.74 * Math.pow(Math.abs(k - 0.5) * 2, 1.5));
      };
      /* Tô kín phần trên vòm THEO ĐÚNG ĐƯỜNG CONG ấy. Trước đây tô một dải ngang sát mép trên: ở giữa khung
         các chùm lá nằm thấp hơn dải, hở ra một VẠCH THẲNG chạy ngang đầu màn, nhìn như cái thanh viền. */
      g.beginPath();
      g.moveTo(-r, -r);
      g.lineTo(w + r, -r);
      for (var fx = w + r; fx >= -r; fx -= stepX * 0.5) g.lineTo(fx, archAt(fx) - r * 0.85);
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      for (var x = -r; x <= w + r; x += stepX) {
        var jitter = E.hash2(layer * 31 + Math.round(x), 7) * r * 0.9;
        leafClump(g, x, archAt(x) - r * 0.3 - jitter, r, layer * 97 + Math.round(x), fill);
      }
    }
    // dây leo rủ từ vòm xuống
    g.strokeStyle = '#2d4a2a';
    g.lineCap = 'round';
    for (i = 0; i < (portrait ? 5 : 7); i++) {
      var vx = w * (0.05 + E.hash2(i, 11) * 0.9);
      var top = h * (0.08 + E.hash2(i, 13) * 0.1);
      var len = h * (0.3 + E.hash2(i, 17) * 0.55);
      g.lineWidth = Math.max(1, u * (0.06 + E.hash2(i, 19) * 0.07));
      /* Độ uốn của dây leo: vẽ thẳng đuỗn thì ra cây tre, mà uốn quá tay thì ra vòng dây thép gai.
         Chừng 1–3 lần u là vừa — rộng hơn nữa là hai đầu dây quặp lại thành cái móc. */
      var bend = u * (1.2 + E.hash2(i, 23) * 2.2) * (E.hash2(i, 25) < 0.5 ? -1 : 1);
      var vine = function (kk) {
        return [vx + bend * Math.sin(kk * Math.PI * 0.9), top + len * kk];
      };
      g.beginPath();
      g.moveTo(vx, top);
      for (var vk = 0.05; vk <= 1.0001; vk += 0.05) {
        var pt = vine(vk);
        g.lineTo(pt[0], pt[1]);
      }
      g.stroke();
      // lá nhỏ mọc so le dọc dây
      for (var j = 1; j < 8; j++) {
        var pj = vine(j / 8);
        leafAt(g, pj[0], pj[1], u * 0.95, u * 0.44, (j % 2 ? 1 : -1) * 0.65, '#355c30');
      }
    }
    return c;
  }

  /* ── Cổ thụ có bộ RỄ BẠNH VÈ ──────────────────────────────────────────────
     Rễ bạnh vè (vách rễ xoè ra sát gốc) là thứ nhìn một cái là biết rừng già Cát Tiên, không phải rừng trồng. */
  function buildTrunk(w, h, seed, flip) {
    var c = E.makeCanvas(Math.max(4, Math.round(w)), Math.max(4, Math.round(h)));
    var g = c.getContext('2d');
    if (flip) {
      g.translate(c.width, 0);
      g.scale(-1, 1);
    }
    var tw = c.width * 0.46;
    var cx = c.width * 0.42;
    var rootTop = c.height * 0.58;
    // thân
    var trunkPath = function () {
      g.beginPath();
      g.moveTo(cx - tw * 0.5, 0);
      g.lineTo(cx - tw * 0.56, rootTop);
      g.lineTo(cx + tw * 0.56, rootTop);
      g.lineTo(cx + tw * 0.5, 0);
      g.closePath();
    };
    trunkPath();
    g.fillStyle = BARK;
    g.fill();
    // ba vách rễ xoè ra chân
    var fins = [[-1, 1], [-1, 0.52], [1, 0.88]];
    for (var i = 0; i < fins.length; i++) {
      var dir = fins[i][0];
      var reach = c.width * 0.5 * fins[i][1];
      g.beginPath();
      g.moveTo(cx + dir * tw * 0.5, rootTop - c.height * 0.1);
      g.quadraticCurveTo(cx + dir * (tw * 0.5 + reach * 0.4), c.height * 0.88, cx + dir * (tw * 0.5 + reach), c.height);
      g.lineTo(cx + dir * tw * 0.3, c.height);
      g.closePath();
      /* Vách rễ phải khác màu HẲN thân, không thì cả bộ rễ chìm vào thân thành một cái cột trơn. */
      g.fillStyle = [BARK_LIT, '#352b22', '#5a4838'][i];
      g.fill();
    }
    /* Vệt nắng hắt vào thân: PHẢI cắt theo hình thân. Tô thẳng bằng fillRect thì vệt sáng tràn ra ngoài
       đường viền, cả cây thành một tấm ván chữ nhật dán ở mép khung — lỗi này chỉ nhìn ảnh mới thấy. */
    g.save();
    trunkPath();
    g.clip();
    var lg = g.createLinearGradient(cx - tw * 0.5, 0, cx + tw * 0.5, 0);
    lg.addColorStop(0, 'rgba(255, 232, 170, 0)');
    lg.addColorStop(0.78, 'rgba(255, 232, 170, .16)');
    lg.addColorStop(1, 'rgba(255, 240, 190, .3)');
    g.fillStyle = lg;
    g.fillRect(cx - tw * 0.6, 0, tw * 1.2, rootTop);
    g.restore();
    // vân vỏ
    g.save();
    trunkPath();
    g.clip();
    g.strokeStyle = 'rgba(28, 22, 16, .35)';
    g.lineWidth = Math.max(1, c.width * 0.012);
    for (var v = 0; v < 7; v++) {
      var vx = cx - tw * 0.45 + tw * 0.9 * (v / 6);
      g.beginPath();
      g.moveTo(vx, 0);
      g.quadraticCurveTo(vx + c.width * (E.hash2(seed, v) - 0.5) * 0.1, rootTop * 0.5, vx, rootTop);
      g.stroke();
    }
    g.restore();
    return c;
  }

  // ── Đá Ba Chồng (Định Quán): ba tảng đá lớn chồng lên nhau ────────────────
  function buildRocks(size) {
    var w = Math.round(size * 1.5);
    var h = Math.round(size * 2.1);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    /* Ba khối đá GÓC CẠNH chồng lên nhau, khối giữa thắt lại — vẽ bằng hình bầu dục thì ra hòn cuội
       xếp thác nước chứ không ra Đá Ba Chồng. Mỗi khối có một mặt ăn nắng và một mặt đổ bóng. */
    var blocks = [
      [w * 0.5, h * 0.85, w * 0.46, h * 0.18, 0.06],
      [w * 0.46, h * 0.56, w * 0.33, h * 0.16, -0.1],
      [w * 0.53, h * 0.26, w * 0.28, h * 0.17, 0.14]
    ];
    for (var i = 0; i < 3; i++) {
      var b = blocks[i];
      var pts = [];
      var n = 7;
      for (var k = 0; k < n; k++) {
        var a = k / n * TAU + b[4];
        var rr = 0.74 + E.hash2(i * 13 + k, 5) * 0.34;
        pts.push([b[0] + Math.cos(a) * b[2] * rr, b[1] + Math.sin(a) * b[3] * rr]);
      }
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (var q = 1; q < pts.length; q++) g.lineTo(pts[q][0], pts[q][1]);
      g.closePath();
      g.fillStyle = ['#6b7570', '#79847c', '#879189'][i];
      g.fill();
      // mặt ăn nắng bên phải
      g.save();
      g.clip();
      var lit = g.createLinearGradient(b[0] - b[2], 0, b[0] + b[2], 0);
      lit.addColorStop(0, 'rgba(26, 34, 30, .3)');
      lit.addColorStop(0.55, 'rgba(26, 34, 30, 0)');
      lit.addColorStop(1, 'rgba(255, 246, 214, .3)');
      g.fillStyle = lit;
      g.fillRect(b[0] - b[2] * 1.2, b[1] - b[3] * 1.4, b[2] * 2.4, b[3] * 2.8);
      g.restore();
    }
    return c;
  }

  // ── Cây bưởi Tân Triều: tán tròn thấp, quả vàng lúc lỉu ───────────────────
  function buildPomelo(size, seed) {
    var w = Math.round(size * 1.6);
    var h = Math.round(size * 1.8);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.fillStyle = '#4a3326';
    g.fillRect(w * 0.46, h * 0.62, Math.max(1.5, size * 0.07), h * 0.38);
    leafClump(g, w * 0.5, h * 0.42, size * 0.5, seed, '#3f6f35');
    leafClump(g, w * 0.32, h * 0.52, size * 0.34, seed + 3, '#4b7d3c');
    leafClump(g, w * 0.69, h * 0.5, size * 0.34, seed + 7, '#356330');
    for (var i = 0; i < 5; i++) {
      var a = E.hash2(seed, i + 5) * TAU;
      var d = size * (0.2 + E.hash2(seed, i + 15) * 0.42);
      g.beginPath();
      g.arc(w * 0.5 + Math.cos(a) * d, h * 0.46 + Math.sin(a) * d * 0.8, size * 0.1, 0, TAU);
      g.fillStyle = POMELO;
      g.fill();
    }
    return c;
  }

  // ── Dương xỉ dưới gốc ────────────────────────────────────────────────────
  function fern(g, x, y, size, rot, fill) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.strokeStyle = fill;
    g.lineWidth = Math.max(1, size * 0.04);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(size * 0.12, -size * 0.55, size * 0.1, -size);
    g.stroke();
    for (var i = 1; i <= 7; i++) {
      var k = i / 8;
      var px = (1 - k) * (1 - k) * 0 + 2 * (1 - k) * k * size * 0.12 + k * k * size * 0.1;
      var py = 2 * (1 - k) * k * -size * 0.55 + k * k * -size;
      var len = size * 0.34 * (1 - k * 0.65);
      leafAt(g, px - len * 0.5, py, len, len * 0.3, -0.5, fill);
      leafAt(g, px + len * 0.5, py, len, len * 0.3, 0.5, fill);
    }
    g.restore();
  }

  // ── Nền tĩnh ─────────────────────────────────────────────────────────────
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = s.baseCtx;
    var i;

    // khoảng sáng giữa rừng: vàng nắng ở trên, xanh nõn phía dưới
    var air = g.createLinearGradient(0, 0, 0, h);
    air.addColorStop(0, '#dfeab0');
    air.addColorStop(0.34, '#eef5cd');
    air.addColorStop(0.58, '#cfe3b4');
    air.addColorStop(1, '#8fb07c');
    g.fillStyle = air;
    g.fillRect(0, 0, w, h);

    // các lớp đồi Cát Tiên mờ dần sau khoảng sáng
    for (i = 0; i < 3; i++) {
      var hy = s.hz - u * (5 - i * 2.2);
      g.beginPath();
      g.moveTo(-u, s.hz + u);
      for (var x = -u; x <= w + u; x += u * 2) {
        g.lineTo(x, hy - Math.sin(x * 0.004 + i * 2.1) * u * (2.6 - i * 0.7) - E.hash2(i, Math.round(x / u)) * u);
      }
      g.lineTo(w + u, s.hz + u);
      g.closePath();
      g.fillStyle = ['rgba(146, 178, 150, .55)', 'rgba(119, 157, 124, .7)', 'rgba(96, 136, 103, .85)'][i];
      g.fill();
    }

    /* Sông Đồng Nai: một KHÚC SÔNG NHÌN NGANG, không phải khúc chảy về phía người xem.
       Vẽ kiểu uốn về phía người xem thì hai đường bờ cắt nhau thành hình cái nêm, nhìn ra tấm vải chứ
       không ra dòng sông — thử rồi mới biết. */
    var ry = s.hz + u * 1;
    var rh = (h - s.hz) * 0.26;
    var bank = function (x) { return ry + Math.sin(x * 0.0042) * u * 0.55 + Math.sin(x * 0.011) * u * 0.25; };
    // bãi bồi sáng ở bờ xa
    g.beginPath();
    g.moveTo(-4, bank(-4) - u * 1.5);
    for (var bx = -4; bx <= w + 4; bx += u) g.lineTo(bx, bank(bx) - u * 1.5);
    g.lineTo(w + 4, bank(w + 4) + u);
    g.lineTo(-4, bank(-4) + u);
    g.closePath();
    g.fillStyle = '#c9cda2';
    g.fill();
    // mặt sông
    g.beginPath();
    g.moveTo(-4, bank(-4));
    for (var rx = -4; rx <= w + 4; rx += u) g.lineTo(rx, bank(rx));
    g.lineTo(w + 4, ry + rh);
    g.lineTo(-4, ry + rh);
    g.closePath();
    var rg = g.createLinearGradient(0, ry, 0, ry + rh);
    rg.addColorStop(0, '#dfeae4');
    rg.addColorStop(0.42, '#b6d0ce');
    rg.addColorStop(1, '#88aaad');
    g.fillStyle = rg;
    g.fill();
    s.river = { y: ry, h: rh };

    // Đá Ba Chồng đứng trên bờ xa
    var rock = buildRocks(u * (s.portrait ? 6.2 : 7));
    s.rockX = Math.round(w * (s.portrait ? 0.68 : 0.73));
    g.drawImage(rock, s.rockX, Math.round(bank(s.rockX + rock.width * 0.5) - u * 1.2 - rock.height));

    // vườn bưởi Tân Triều ở bờ xa bên trái
    var pom = buildPomelo(u * (s.portrait ? 3.6 : 4), 5);
    g.drawImage(pom, Math.round(w * 0.09), Math.round(bank(w * 0.12) - u * 1.1 - pom.height));
    var pom2 = buildPomelo(u * (s.portrait ? 2.8 : 3.1), 19);
    g.drawImage(pom2, Math.round(w * 0.2), Math.round(bank(w * 0.23) - u * 1.1 - pom2.height));

    /* ── Nền rừng dưới chân ──
       Bìa rừng trung cảnh cắt ngang ngay dưới sông, rồi tới thảm lá mục. Thảm này phải CÓ ĐỘ SÂU
       (sáng ở giữa nơi nắng rọi xuống, tối dần ra hai mép và xuống đáy) — tô một màu phẳng là cả
       nửa dưới khung thành một mảng xanh trơ, nhìn như chưa vẽ xong. */
    var edgeY = ry + rh;
    var fg2 = g.createLinearGradient(0, edgeY, 0, h);
    fg2.addColorStop(0, '#3e6b33');
    fg2.addColorStop(0.3, '#2f5527');
    fg2.addColorStop(1, '#1b3317');
    g.fillStyle = fg2;
    g.fillRect(0, edgeY, w, h - edgeY);
    // vũng nắng rọi xuống thảm lá
    var pool = g.createRadialGradient(w * 0.5, edgeY + (h - edgeY) * 0.35, 0, w * 0.5, edgeY + (h - edgeY) * 0.35, w * 0.42);
    pool.addColorStop(0, 'rgba(236, 244, 176, .56)');
    pool.addColorStop(0.5, 'rgba(210, 230, 152, .24)');
    pool.addColorStop(1, 'rgba(200, 220, 140, 0)');
    g.fillStyle = pool;
    g.fillRect(0, edgeY, w, h - edgeY);
    // lá mục rải trên thảm
    for (var li = 0; li < 220; li++) {
      var lx2 = E.hash2(li, 3) * w;
      var lk = E.hash2(li, 5);
      var ly2 = edgeY + (h - edgeY) * (lk * lk);
      var lsz = u * (0.3 + E.hash2(li, 7) * 0.5) * (0.5 + lk);
      g.globalAlpha = 0.34 + E.hash2(li, 11) * 0.44;
      leafAt(g, lx2, ly2, lsz * 2.2, lsz, E.hash2(li, 13) * TAU, E.hash2(li, 17) < 0.4 ? '#8a9a46' : '#35561f');
    }
    g.globalAlpha = 1;
    /* Một thân cổ thụ ĐỔ nằm vắt ngang thảm lá: vừa cho thảm có chỗ bấu mắt, vừa là thứ chỉ rừng già mới có. */
    var logY = edgeY + (h - edgeY) * 0.52;
    var logR = u * 1.15;
    var logX1 = -u * 2;
    var logX2 = w * (s.portrait ? 0.58 : 0.46);
    g.save();
    g.filter = 'blur(' + Math.max(1, u * 0.3).toFixed(1) + 'px)';
    g.fillStyle = 'rgba(14, 26, 12, .45)';
    g.beginPath();
    g.ellipse((logX1 + logX2) / 2, logY + logR * 1.15, (logX2 - logX1) * 0.5, logR * 0.5, 0, 0, TAU);
    g.fill();
    g.restore();
    g.beginPath();
    g.moveTo(logX1, logY - logR);
    g.quadraticCurveTo((logX1 + logX2) / 2, logY - logR * 2.2, logX2, logY - logR * 0.2);
    g.lineTo(logX2, logY + logR * 0.9);
    g.quadraticCurveTo((logX1 + logX2) / 2, logY + logR * 1.1, logX1, logY + logR);
    g.closePath();
    g.fillStyle = '#4a3b2c';
    g.fill();
    // rêu phủ lưng thân đổ
    g.save();
    g.clip();
    g.fillStyle = 'rgba(104, 140, 68, .72)';
    g.fillRect(logX1, logY - logR * 2.2, logX2 - logX1, logR * 1.5);
    g.restore();
    // mặt cắt đầu thân
    g.beginPath();
    g.ellipse(logX2, logY + logR * 0.35, logR * 0.34, logR * 0.62, 0, 0, TAU);
    g.fillStyle = '#7a6245';
    g.fill();
    g.beginPath();
    g.ellipse(logX2, logY + logR * 0.35, logR * 0.2, logR * 0.38, 0, 0, TAU);
    g.fillStyle = '#5d4a33';
    g.fill();

    // dương xỉ mọc lên từ mép dưới, rải khắp bề ngang
    for (var fi2 = 0; fi2 < (s.portrait ? 8 : 11); fi2++) {
      var fx2 = w * ((fi2 + 0.5) / (s.portrait ? 8 : 11)) + (E.hash2(fi2, 31) - 0.5) * u * 5;
      fern(g, fx2, h + u * 1.6, u * (5 + E.hash2(fi2, 33) * 4.6),
        (E.hash2(fi2, 37) - 0.5) * 0.9, E.hash2(fi2, 39) < 0.45 ? '#2c4a24' : '#35592c');
    }

    // dải lá răng cưa ở bìa rừng, che chỗ nối giữa sông và thảm lá
    for (var ex = -u * 2; ex <= w + u * 2; ex += u * 1.7) {
      leafClump(g, ex, edgeY + u * (0.2 + E.hash2(Math.round(ex / u), 3) * 1.2), u * 1.9,
        Math.round(ex), MID[Math.round(E.hash2(Math.round(ex / u), 9) * 2.99)]);
    }

    // hai cổ thụ bạnh vè ở sát mép khung
    var tw = w * (s.portrait ? 0.3 : 0.2);
    var th = h * 1.02;
    var tL = buildTrunk(tw, th, 3, false);
    var tR = buildTrunk(tw * 0.86, th, 11, true);
    /* ⚠️ Đặt thân cây ở đâu thì nhớ: tâm thân nằm ở 42% bề ngang ảnh thân. Dán mép ảnh vào mép khung là
       cả tâm thân lẫn bộ rễ bạnh vè nằm ngoài màn, chỉ còn một dải vỏ cây trơn — mất đúng thứ đặc trưng
       của rừng già Cát Tiên. Phải chừa cho gốc cây một khoảng. */
    g.drawImage(tL, Math.round(-tw * 0.26), Math.round(h - th));
    g.drawImage(tR, Math.round(w - tw * 0.86 * 0.82), Math.round(h - th));
    s.trunkW = tw;

    // dương xỉ hai góc dưới
    for (i = 0; i < (s.portrait ? 5 : 7); i++) {
      var side = i % 2 ? 1 : -1;
      var fx = side > 0 ? w - u * (1 + E.hash2(i, 5) * 7) : u * (1 + E.hash2(i, 5) * 7);
      fern(g, fx, h + u * 0.5, u * (3.4 + E.hash2(i, 7) * 2.4), side * (0.15 + E.hash2(i, 11) * 0.45), i % 3 ? FERN : '#34592c');
    }

    // viền tối quanh khung: trong rừng thì mép khung bao giờ cũng tối
    var vg = g.createRadialGradient(w / 2, h * 0.44, Math.min(w, h) * 0.18, w / 2, h * 0.44, Math.max(w, h) * 0.72);
    vg.addColorStop(0, 'rgba(18, 34, 18, 0)');
    vg.addColorStop(0.55, 'rgba(18, 34, 18, .18)');
    vg.addColorStop(1, 'rgba(14, 28, 16, .62)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
  }

  E.define('dong-nai', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt chi tiết ở vùng giữa
      s.quiet = !!(s.opts && s.opts.quiet);
      s.hz = Math.round(h * (P ? 0.46 : 0.48));

      s.base = E.makeCanvas(w, h);
      s.baseCtx = s.base.getContext('2d');
      s.canopy = buildCanopy(w, h * (P ? 0.52 : 0.48), u, P);
      buildBase(s);

      // ── luồng nắng xuyên tán ──
      s.shafts = [];
      var ns = P ? 5 : 7;
      for (i = 0; i < ns; i++) {
        s.shafts.push({
          x: (i + 0.5) / ns + (E.hash2(i, 3) - 0.5) * 0.08,
          wid: u * (2.2 + E.hash2(i, 5) * 3.6),
          tilt: 0.18 + E.hash2(i, 7) * 0.26,
          a: 0.1 + E.hash2(i, 9) * 0.14,
          sp: 0.25 + E.hash2(i, 11) * 0.5,
          ph: E.hash2(i, 13) * TAU
        });
      }

      // ── lá rơi ──
      s.leaves = [];
      var nl = Math.max(8, Math.round((P ? 24 : 30) * s.density));
      for (i = 0; i < nl; i++) {
        s.leaves.push({
          x: s.rand(),
          y: s.rand(),
          sp: 0.02 + s.rand() * 0.035,
          sz: u * (0.5 + s.rand() * 0.7),
          sway: 0.5 + s.rand() * 1.6,
          ph: s.rand() * TAU,
          spin: (s.rand() - 0.5) * 2.6,
          near: s.rand() < 0.3,
          tone: ['#6fa552', '#8bb95c', '#c4a94a', '#5f9448'][Math.floor(s.rand() * 4)]
        });
      }

      // ── đom đóm trong bóng cây ──
      s.flies = [];
      var nf = Math.max(6, Math.round((P ? 16 : 22) * s.density));
      for (i = 0; i < nf; i++) {
        s.flies.push({
          x: s.rand(),
          y: 0.5 + s.rand() * 0.5,
          r: u * (0.16 + s.rand() * 0.16),
          sp: 0.01 + s.rand() * 0.03,
          amp: 0.012 + s.rand() * 0.03,
          ph: s.rand() * TAU,
          blink: 0.6 + s.rand() * 1.6,
          edge: s.rand() < 0.6     // phần lớn nép vào hai mép tối
        });
      }

      // ── bướm rừng bay ngang khoảng sáng ──
      s.flutters = [];
      var nb = Math.max(3, Math.round(7 * s.density));
      for (i = 0; i < nb; i++) {
        s.flutters.push({
          t0: s.rand() * 24,
          y: 0.26 + s.rand() * 0.34,
          sp: 0.045 + s.rand() * 0.05,
          sz: u * (0.9 + s.rand() * 0.8),
          dir: s.rand() < 0.5 ? 1 : -1,
          bob: 0.6 + s.rand() * 1.4,
          tone: s.rand() < 0.5 ? '#efc44e' : RAMBUTAN
        });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.base, 0, 0);

      // ── nhịp chuyển cảnh: luồng gió rừng ──
      var gust = 0;
      var gustAt = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / GUST;
        if (q >= 0 && q < 1) {
          var pulse = Math.sin(Math.PI * Math.min(1, q * 2.4)) * (1 - q);
          if (pulse > gust) {
            gust = pulse;
            gustAt = ev.drops[i];
          }
        }
      }
      gust *= s.burst;

      // ── mặt sông lấp lánh ──
      if (s.river) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 5; i++) {
          var sy = s.river.y + s.river.h * (0.15 + i * 0.18);
          ctx.globalAlpha = (0.1 + 0.06 * Math.sin(t * 0.8 + i * 1.7)) * (1 + gust * 1.2);
          ctx.strokeStyle = 'rgba(255, 253, 236, .9)';
          ctx.lineWidth = Math.max(1, u * 0.14);
          ctx.beginPath();
          var x0 = w * (0.3 + i * 0.07);
          ctx.moveTo(x0, sy);
          ctx.quadraticCurveTo(x0 + u * 4, sy + Math.sin(t + i) * u * 0.3, x0 + u * (6 + i * 1.6), sy);
          ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // ── luồng nắng xuyên tán ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.shafts.length; i++) {
        var sh = s.shafts[i];
        var breathe = 0.6 + 0.4 * Math.sin(t * sh.sp + sh.ph);
        var alpha = sh.a * breathe * (1 + gust * 2.2);
        if (s.quiet) alpha *= 0.72;
        var topX = sh.x * w + Math.sin(t * 0.3 + sh.ph) * u * 0.8 + gust * u * 1.6;
        var botX = topX + h * sh.tilt;
        var grd = ctx.createLinearGradient(topX, 0, botX, h);
        grd.addColorStop(0, 'rgba(255, 244, 196, ' + alpha.toFixed(3) + ')');
        grd.addColorStop(0.55, 'rgba(255, 236, 170, ' + (alpha * 0.5).toFixed(3) + ')');
        grd.addColorStop(1, 'rgba(255, 230, 160, 0)');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.moveTo(topX - sh.wid * 0.5, 0);
        ctx.lineTo(topX + sh.wid * 0.5, 0);
        ctx.lineTo(botX + sh.wid * 1.5, h);
        ctx.lineTo(botX - sh.wid * 1.5, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── bướm rừng ──
      ctx.save();
      for (i = 0; i < s.flutters.length; i++) {
        var b = s.flutters[i];
        var bk = wrap((t - b.t0) * b.sp + (gust > 0.1 ? easeOut4((t - gustAt) / GUST) * 0.12 : 0), 1.35) - 0.18;
        if (bk < 0 || bk > 1) continue;
        var bx = b.dir > 0 ? bk * w : (1 - bk) * w;
        var by = h * b.y + Math.sin(bk * 7 * b.bob + i) * u * 2.6;
        var flap = Math.abs(Math.sin(t * 7 + i * 1.7));
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(b.dir, 1);
        ctx.fillStyle = b.tone;
        ctx.globalAlpha = 0.9;
        // hai cánh: bóp bề ngang theo nhịp vỗ
        ctx.beginPath();
        ctx.ellipse(-b.sz * 0.5 * (0.3 + flap * 0.7), -b.sz * 0.15, b.sz * 0.55 * (0.3 + flap * 0.7), b.sz * 0.42, -0.3, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(b.sz * 0.5 * (0.3 + flap * 0.7), -b.sz * 0.15, b.sz * 0.55 * (0.3 + flap * 0.7), b.sz * 0.42, 0.3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(48, 36, 20, .85)';
        ctx.fillRect(-b.sz * 0.06, -b.sz * 0.3, b.sz * 0.12, b.sz * 0.6);
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      /* ── vòm lá trên đầu, NGHIÊNG CẢ MẢNG theo gió ──
         Nghiêng bằng cách vẽ lại ảnh vòm đã nướng sẵn với một phép xoay nhỏ quanh mép trên: rẻ hơn hẳn
         so với dựng lại từng chùm lá mỗi khung. */
      var sway = (Math.sin(t * 0.55) * 0.004 + gust * 0.018) * (1 + s.burst * 0.3);
      ctx.save();
      ctx.translate(w / 2, -h * 0.04);
      ctx.rotate(sway);
      ctx.drawImage(s.canopy, -w / 2 - u * 0.6, 0, w + u * 1.2, s.canopy.height);
      ctx.restore();

      // ── lá rơi (gió cuốn thành luồng lúc chuyển cảnh) ──
      ctx.save();
      for (i = 0; i < s.leaves.length; i++) {
        var lf = s.leaves[i];
        if (s.quiet && !lf.near && lf.x > 0.3 && lf.x < 0.7) continue;
        var ly = wrap(lf.y + t * lf.sp, 1.25) - 0.12;
        if (ly < -0.08 || ly > 1.08) continue;
        var drift = Math.sin(t * 0.9 * lf.sway + lf.ph) * 0.04 * lf.sway;
        var push = gust * easeOut4((t - gustAt) / GUST) * 0.3 * (0.4 + lf.sway * 0.5);
        var lx = wrap(lf.x + drift + push, 1.2) * w;
        var sz = lf.sz * (lf.near ? 1.4 : 1);
        ctx.save();
        ctx.translate(lx, ly * h);
        ctx.scale(Math.max(0.22, Math.abs(Math.cos(t * lf.spin * 0.8 + lf.ph))), 1);
        ctx.globalAlpha = lf.near ? 0.95 : 0.7;
        leafAt(ctx, 0, 0, sz * 2.4, sz * 1.1, lf.ph + t * lf.spin, lf.tone);
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── đom đóm lập loè ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.flies.length; i++) {
        var f = s.flies[i];
        var fx = f.x + Math.sin(t * f.sp * 6 + f.ph) * f.amp;
        if (f.edge) fx = fx < 0.5 ? fx * 0.34 : 1 - (1 - fx) * 0.34;
        if (s.quiet && !f.edge) continue;
        var fy = f.y + Math.cos(t * f.sp * 5 + f.ph * 1.7) * f.amp * 0.8;
        var blink = Math.max(0, Math.sin(t * f.blink + f.ph));
        blink = blink * blink * (0.45 + gust * 0.55);
        if (blink < 0.02) continue;
        var gl = ctx.createRadialGradient(fx * w, fy * h, 0, fx * w, fy * h, f.r * 5);
        gl.addColorStop(0, 'rgba(255, 246, 190, ' + (0.9 * blink).toFixed(3) + ')');
        gl.addColorStop(0.3, 'rgba(255, 232, 140, ' + (0.4 * blink).toFixed(3) + ')');
        gl.addColorStop(1, 'rgba(255, 226, 120, 0)');
        ctx.fillStyle = gl;
        ctx.beginPath();
        ctx.arc(fx * w, fy * h, f.r * 5, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  });
})();
