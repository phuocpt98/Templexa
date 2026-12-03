/*
 * Mẫu "Đêm trăng bên hồ" — đêm thơ mộng: bầu trời xanh mực có trăng sáng và quầng trăng thở nhẹ, mây đêm nhiều lớp
 * trôi lững lờ (viền mây hắt sáng phía trăng), sao li ti lấp lánh; nửa dưới là mặt hồ với đường trăng loang trên nước,
 * gợn sóng trôi và bóng mây rung rinh.
 *
 * Bướm (user chốt hình dáng 2026-09-20 theo ảnh đèn neon): viền sáng trắng, lòng cánh trong mờ, râu dài.
 *   - Dựng theo HỆ TRỤC 3 CHIỀU (frameOf + drawButterfly): mỗi cánh là ảnh sprite "dán" lên mặt phẳng cánh trong
 *     không gian rồi chiếu xuống màn, nên cùng một hình mà thấy đủ góc — bay ngang thì nhìn nghiêng, bay về phía
 *     người xem thì chính diện, bay lên / xuống thì thấy từ trên hoặc từ dưới, lượn vòng thì nghiêng cánh thành góc chéo.
 *   - Bay qua tới đâu để lại VỆT SÁNG LẤP LÁNH tới đó (drawTrail: các đốm sáng ở những chỗ vừa đi qua, nhấp nháy).
 *   - Bay THEO ĐÀN: nối đuôi con dẫn đầu, cả đàn cùng lúc lại gần rồi ra xa (đổi kích thước + độ rõ theo chiều sâu z).
 *   - 4 KIỂU CÁNH khác nhau (SHAPES): rộng tròn / nhọn dài / phượng vĩ có đuôi / mép sò nhiều chấm.
 *   - Quấn quýt với chữ THEO NHỊP CHỮ: chữ cảnh mới hiện ra thì bướm mới bay tới đậu lên mép trên hàng chữ
 *     (xen kẽ vài vòng lượn quanh chữ); tới lúc đổi cảnh, chữ bắt đầu tan là bướm vụt bay đi ngay.
 *   - Đổi cảnh: cả đàn ùa lên từ CẠNH DƯỚI và hai GÓC DƯỚI, uốn lượn theo đàn rồi bay ra xa (nhỏ dần, tan vào đêm),
 *     xong thì chỉ còn đàn bướm bay nhẹ nhàng như cũ.
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính từ t nên xuất video giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var DROP = 1.3;        // quãng chuyển cảnh của khung chung (chữ cảnh mới hiện ở 72% quãng này)
  var FLIGHT = 3.4;      // đàn bướm chuyển cảnh bay trong 3.4 giây rồi tan
  var RUSH = 0.42;       // tới 42% quãng bay là đàn bướm đã tới nơi — phần còn lại chỉ dập dờn nhẹ
  var MOUNT = 0.72;      // chữ cảnh mới hiện khi quãng chuyển cảnh đi được 72% (SlideScenes.TIMING.mountAtFall)
  var FIRST_TEXT = 2 + 1.3 * 0.72;  // cảnh đầu tiên: 2 giây mở màn rồi mới tới chữ (TIMING.introMs)
  var SIZE = 0.74;       // hệ số cỡ bướm chung — chỉnh một chỗ là cả đàn to / nhỏ theo
  var TAU = Math.PI * 2;

  /**
   * Bướm kiểu đèn neon trắng (theo ảnh mẫu user gửi): viền sáng trắng, lòng cánh trong mờ, gân cánh mảnh, râu dài.
   * 2 sắc trắng cho đàn bướm đỡ đều: trắng lạnh ánh trăng và trắng ngà ấm.
   */
  var WINGS = [
    { line: 'rgba(255, 255, 255, 0.96)', fill: 'rgba(226, 242, 255, 0.16)', glow: 'rgba(196, 226, 255, 0.6)' },
    { line: 'rgba(255, 252, 240, 0.96)', fill: 'rgba(255, 248, 232, 0.16)', glow: 'rgba(255, 232, 190, 0.55)' }
  ];

  /** Đổi độ mờ của một chuỗi màu rgba(...) — dùng khi cần cùng màu ở nhiều mức mờ khác nhau */
  function withAlpha(color, a) {
    var parts = color.slice(color.indexOf('(') + 1, color.lastIndexOf(')')).split(',');
    return 'rgba(' + parts[0] + ',' + parts[1] + ',' + parts[2] + ', ' + a + ')';
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  /** Nền tĩnh: trời đêm + sao + đường trăng trên hồ + viền tối quanh khung (vẽ 1 lần mỗi khi đổi cỡ) */
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var wy = s.waterY;
    var mx = s.moon[0];
    var my = s.moon[1];
    var big = Math.max(w, h);
    var c = E.makeCanvas(w, h);
    var x = c.getContext('2d');
    var rand = E.mulberry32(9281);
    var i;

    // trời: xanh mực ở đỉnh, ấm dần về phía chân trời
    var sky = x.createLinearGradient(0, 0, 0, wy);
    sky.addColorStop(0, '#04060f');
    sky.addColorStop(0.42, '#091432');
    sky.addColorStop(0.78, '#122a50');
    sky.addColorStop(1, '#1b3b63');
    x.fillStyle = sky;
    x.fillRect(0, 0, w, wy);

    // dải Ngân Hà mờ vắt chéo cho trời bớt phẳng
    x.save();
    x.translate(w * 0.5, wy * 0.42);
    x.rotate(-0.32);
    var mw = x.createLinearGradient(0, -wy * 0.3, 0, wy * 0.3);
    mw.addColorStop(0, 'rgba(120, 150, 210, 0)');
    mw.addColorStop(0.5, 'rgba(132, 160, 220, 0.12)');
    mw.addColorStop(1, 'rgba(120, 150, 210, 0)');
    x.fillStyle = mw;
    x.fillRect(-w, -wy * 0.3, w * 2, wy * 0.6);
    x.restore();

    // sao li ti (sao lớn lấp lánh vẽ theo từng khung ở draw)
    var stars = Math.round(210 * Math.sqrt((w * h) / (1920 * 1080)));
    for (i = 0; i < stars; i++) {
      var sx = rand() * w;
      var sy = Math.pow(rand(), 1.35) * wy;
      var sr = (0.35 + rand() * 0.95) * (s.u * 0.11);
      var sa = 0.25 + rand() * 0.6;
      // sao gần trăng bị ánh trăng lấn -> mờ đi
      var d = Math.hypot(sx - mx, sy - my) / (big * 0.32);
      sa *= E.clamp01(d);
      x.fillStyle = 'rgba(' + (214 + rand() * 40 | 0) + ', ' + (226 + rand() * 28 | 0) + ', 255, ' + sa.toFixed(3) + ')';
      x.beginPath();
      x.arc(sx, sy, sr, 0, TAU);
      x.fill();
    }

    // quầng trăng lớn phủ lên trời
    var halo = x.createRadialGradient(mx, my, 0, mx, my, big * 0.52);
    halo.addColorStop(0, 'rgba(226, 238, 255, 0.5)');
    halo.addColorStop(0.16, 'rgba(180, 206, 248, 0.22)');
    halo.addColorStop(0.45, 'rgba(120, 156, 216, 0.09)');
    halo.addColorStop(1, 'rgba(90, 130, 190, 0)');
    x.fillStyle = halo;
    x.fillRect(0, 0, w, wy);

    // mặt hồ: sáng ở chân trời, tối dần xuống đáy khung
    var wat = x.createLinearGradient(0, wy, 0, h);
    wat.addColorStop(0, '#1d4068');
    wat.addColorStop(0.3, '#102743');
    wat.addColorStop(1, '#050a16');
    x.fillStyle = wat;
    x.fillRect(0, wy, w, h - wy);

    // đường trăng loang trên nước: vẽ theo từng dải ngang, mép tan dần sang hai bên (không có cạnh cứng)
    var fh = h - wy;
    var rows = Math.ceil(fh / 3);
    for (i = 0; i < rows; i++) {
      var f = i / rows;
      var ry = wy + f * fh;
      var half = s.u * 2.6 + Math.pow(f, 1.15) * fh * 0.72;
      var al = (0.3 - 0.2 * f) * (0.9 + 0.1 * Math.sin(f * 26));
      var rg = x.createLinearGradient(mx - half, 0, mx + half, 0);
      rg.addColorStop(0, 'rgba(206, 228, 255, 0)');
      rg.addColorStop(0.3, 'rgba(218, 236, 255, ' + (al * 0.45).toFixed(3) + ')');
      rg.addColorStop(0.5, 'rgba(232, 244, 255, ' + al.toFixed(3) + ')');
      rg.addColorStop(0.7, 'rgba(218, 236, 255, ' + (al * 0.45).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(206, 228, 255, 0)');
      x.fillStyle = rg;
      x.fillRect(mx - half, ry, half * 2, 3.5);
    }

    // vệt sáng sát chân trời
    var hl = x.createLinearGradient(0, wy - s.u * 2.4, 0, wy + s.u * 2.6);
    hl.addColorStop(0, 'rgba(180, 208, 252, 0)');
    hl.addColorStop(0.48, 'rgba(198, 222, 255, 0.4)');
    hl.addColorStop(1, 'rgba(180, 208, 252, 0)');
    x.fillStyle = hl;
    x.fillRect(0, wy - s.u * 2.4, w, s.u * 5);

    // viền tối quanh khung cho chữ nổi
    var vig = x.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.3, w / 2, h * 0.46, Math.hypot(w, h) * 0.66);
    vig.addColorStop(0, 'rgba(2, 5, 14, 0)');
    vig.addColorStop(1, 'rgba(2, 5, 14, 0.72)');
    x.fillStyle = vig;
    x.fillRect(0, 0, w, h);
    return c;
  }

  /** Mặt trăng: đĩa sáng ngà, rìa sáng hơn, vài hố mờ */
  function buildMoon(r) {
    var S = Math.ceil(r * 2.4);
    var m = S / 2;
    var c = E.makeCanvas(S, S);
    var x = c.getContext('2d');
    var rand = E.mulberry32(404);
    var g = x.createRadialGradient(m - r * 0.22, m - r * 0.25, r * 0.15, m, m, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#f6f3e6');
    g.addColorStop(0.88, '#e6e2d0');
    g.addColorStop(1, '#d8d6c8');
    x.beginPath();
    x.arc(m, m, r, 0, TAU);
    x.fillStyle = g;
    x.fill();
    // hố trăng mờ
    x.save();
    x.beginPath();
    x.arc(m, m, r, 0, TAU);
    x.clip();
    for (var i = 0; i < 11; i++) {
      var a = rand() * TAU;
      var d = Math.pow(rand(), 0.6) * r * 0.82;
      var cr = r * (0.06 + rand() * 0.16);
      x.beginPath();
      x.arc(m + Math.cos(a) * d, m + Math.sin(a) * d, cr, 0, TAU);
      x.fillStyle = 'rgba(206, 204, 190, ' + (0.16 + rand() * 0.2).toFixed(3) + ')';
      x.fill();
    }
    x.restore();
    return c;
  }

  /**
   * Mây đêm mỏng như khói: nhiều vệt mờ rất dẹt chồng lên nhau (không thành cục), sáng dần về phía mặt trăng.
   * moonSide = +1 nếu trăng ở bên phải ảnh mây.
   */
  function buildCloud(seed, W, H, moonSide) {
    var c = E.makeCanvas(W, H);
    var x = c.getContext('2d');
    var rand = E.mulberry32(seed);
    var i;
    // thân mây: vệt dẹt, mờ, nhiều lớp
    for (i = 0; i < 22; i++) {
      var f = rand();
      var bx = W * (0.08 + f * 0.84);
      var by = H * (0.38 + (rand() - 0.5) * 0.4 + Math.sin(f * 3.4 + seed) * 0.1);
      var br = W * (0.09 + rand() * 0.16);
      var edge = 1 - Math.abs(f - 0.5) * 1.7; // hai đầu mây loãng dần
      var a = (0.06 + rand() * 0.09) * E.clamp01(edge);
      var g = x.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0, 'rgba(124, 152, 200, ' + a.toFixed(3) + ')');
      g.addColorStop(0.5, 'rgba(96, 124, 176, ' + (a * 0.55).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(70, 96, 146, 0)');
      x.fillStyle = g;
      x.beginPath();
      x.ellipse(bx, by, br, br * (0.16 + rand() * 0.16), 0, 0, TAU);
      x.fill();
    }
    // mép hắt ánh trăng ở phía có trăng
    x.globalCompositeOperation = 'lighter';
    for (i = 0; i < 14; i++) {
      var lf = rand();
      var lx = W * (0.1 + lf * 0.8);
      var ly = H * (0.34 + (rand() - 0.5) * 0.24);
      var lr = W * (0.07 + rand() * 0.12);
      var near = moonSide > 0 ? lf : 1 - lf;          // càng gần trăng càng sáng
      var la = (0.05 + rand() * 0.07) * Math.pow(near, 1.6);
      var lg = x.createRadialGradient(lx, ly - lr * 0.1, 0, lx, ly, lr);
      lg.addColorStop(0, 'rgba(216, 234, 255, ' + la.toFixed(3) + ')');
      lg.addColorStop(0.55, 'rgba(184, 210, 250, ' + (la * 0.4).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(160, 190, 240, 0)');
      x.fillStyle = lg;
      x.beginPath();
      x.ellipse(lx, ly, lr, lr * 0.14, 0, 0, TAU);
      x.fill();
    }
    x.globalCompositeOperation = 'source-over';
    return c;
  }

  /** Dải gợn sóng ngang trên mặt hồ (vẽ sẵn, mỗi khung trượt ngang một chút) */
  function buildRipples(s) {
    var w = s.w;
    var fh = s.h - s.waterY;
    var u = s.u;
    var c = E.makeCanvas(w, fh);
    var x = c.getContext('2d');
    var rand = E.mulberry32(517);
    for (var i = 0; i < 64; i++) {
      // gần chân trời gợn dày và mảnh, xuống dưới thưa và dài hơn — tránh thành các vạch đều như ván gỗ
      var f = Math.pow(rand(), 0.85);
      var y = f * fh;
      var len = w * (0.03 + rand() * 0.13) * (0.6 + f);
      var px = rand() * w;
      var a = (0.05 + 0.13 * (1 - f)) * (0.4 + rand() * 0.7);
      var g = x.createLinearGradient(px, 0, px + len, 0);
      g.addColorStop(0, 'rgba(206, 228, 255, 0)');
      g.addColorStop(0.5, 'rgba(206, 228, 255, ' + a.toFixed(3) + ')');
      g.addColorStop(1, 'rgba(206, 228, 255, 0)');
      x.fillStyle = g;
      x.beginPath();
      x.ellipse(px + len / 2, y, len / 2, Math.max(0.6, u * (0.05 + 0.07 * rand())), 0, 0, TAU);
      x.fill();
    }
    return c;
  }

  /**
   * 4 KIỂU CÁNH cho đàn bướm khỏi giống hệt nhau (user yêu cầu 2026-09-20). Toạ độ chuẩn hoá: x theo bề ngang ảnh,
   * y tính từ bản lề cánh (âm = về phía đầu). Mỗi kiểu khai báo: đường bao cánh trước / cánh sau, tâm từng cánh
   * (để vẽ viền trong song song mép), gân cánh và chấm trang trí trên cánh.
   */
  var SHAPES = [
    { // 0 — cánh rộng tròn đầy, cánh sau to (dáng bướm phổ biến trong ảnh mẫu)
      fore: [['M', 0.04, 0], ['C', 0.28, -0.22, 0.58, -0.4, 0.9, -0.52], ['C', 0.99, -0.55, 1, -0.43, 0.95, -0.34], ['C', 0.84, -0.13, 0.62, 0.01, 0.4, 0.05], ['C', 0.26, 0.06, 0.13, 0.04, 0.04, 0]],
      hind: [['M', 0.04, 0.03], ['C', 0.16, 0.1, 0.42, 0.14, 0.56, 0.26], ['C', 0.66, 0.36, 0.6, 0.5, 0.44, 0.52], ['C', 0.28, 0.54, 0.1, 0.32, 0.04, 0.03]],
      centers: [[0.6, -0.26], [0.34, 0.29]],
      veins: [[0.5, -0.5], [0.78, -0.46], [0.88, -0.26], [0.45, 0.4], [0.52, 0.22]],
      dots: [[0.88, -0.34, 0.028], [0.76, -0.5, 0.022], [0.48, 0.44, 0.026], [0.3, 0.3, 0.02]]
    },
    { // 1 — cánh nhọn dài, mép sau lõm: dáng bướm đang lướt
      fore: [['M', 0.04, 0], ['C', 0.3, -0.26, 0.62, -0.46, 0.94, -0.6], ['C', 0.99, -0.6, 0.98, -0.5, 0.92, -0.4], ['C', 0.8, -0.22, 0.6, -0.1, 0.38, -0.02], ['C', 0.24, 0, 0.12, 0, 0.04, 0]],
      hind: [['M', 0.04, 0.03], ['C', 0.14, 0.1, 0.34, 0.14, 0.45, 0.24], ['C', 0.54, 0.33, 0.48, 0.46, 0.34, 0.46], ['C', 0.22, 0.46, 0.09, 0.28, 0.04, 0.03]],
      centers: [[0.62, -0.28], [0.27, 0.26]],
      veins: [[0.52, -0.52], [0.8, -0.48], [0.84, -0.3], [0.34, 0.36], [0.42, 0.2]],
      dots: [[0.84, -0.46, 0.02], [0.66, -0.54, 0.016], [0.36, 0.38, 0.018]]
    },
    { // 2 — phượng vĩ: cánh trước hình tam giác, cánh sau kéo dài thành đuôi
      fore: [['M', 0.04, 0], ['C', 0.3, -0.2, 0.6, -0.36, 0.88, -0.48], ['C', 0.97, -0.52, 0.99, -0.4, 0.93, -0.3], ['C', 0.82, -0.11, 0.6, 0.02, 0.38, 0.05], ['C', 0.25, 0.06, 0.13, 0.04, 0.04, 0]],
      hind: [['M', 0.04, 0.03], ['C', 0.16, 0.1, 0.38, 0.14, 0.5, 0.24], ['C', 0.58, 0.32, 0.56, 0.4, 0.48, 0.42],
        ['C', 0.5, 0.54, 0.44, 0.66, 0.34, 0.73], ['C', 0.34, 0.6, 0.32, 0.5, 0.28, 0.44],
        ['C', 0.18, 0.36, 0.08, 0.22, 0.04, 0.03]],
      centers: [[0.6, -0.24], [0.3, 0.26]],
      veins: [[0.56, -0.46], [0.82, -0.42], [0.86, -0.22], [0.4, 0.34], [0.46, 0.2]],
      dots: [[0.36, 0.66, 0.02], [0.88, -0.32, 0.024], [0.62, -0.5, 0.018]]
    },
    { // 3 — mép cánh gợn sóng như vỏ sò, viền nhiều chấm sáng
      fore: [['M', 0.04, 0], ['C', 0.28, -0.22, 0.56, -0.38, 0.86, -0.5], ['C', 0.96, -0.54, 0.99, -0.42, 0.94, -0.34],
        ['C', 0.9, -0.28, 0.84, -0.3, 0.8, -0.24], ['C', 0.76, -0.18, 0.7, -0.2, 0.64, -0.14],
        ['C', 0.55, -0.02, 0.44, 0.02, 0.33, 0.05], ['C', 0.22, 0.06, 0.12, 0.04, 0.04, 0]],
      hind: [['M', 0.04, 0.03], ['C', 0.16, 0.1, 0.4, 0.12, 0.52, 0.2], ['C', 0.62, 0.27, 0.56, 0.34, 0.6, 0.38],
        ['C', 0.64, 0.44, 0.54, 0.54, 0.42, 0.5], ['C', 0.34, 0.47, 0.3, 0.4, 0.22, 0.4],
        ['C', 0.12, 0.36, 0.06, 0.2, 0.04, 0.03]],
      centers: [[0.6, -0.24], [0.33, 0.26]],
      veins: [[0.46, -0.46], [0.74, -0.44], [0.86, -0.26], [0.38, 0.36], [0.48, 0.2]],
      dots: [[0.9, -0.36, 0.028], [0.78, -0.5, 0.024], [0.56, -0.54, 0.018], [0.5, 0.44, 0.026], [0.3, 0.34, 0.02]]
    }
  ];

  /**
   * Một bên cánh bướm kiểu ĐÈN NEON (ảnh mẫu user gửi): viền sáng trắng dày, lòng cánh trong mờ, có đường viền
   * trong và gân cánh mảnh. Bản lề nằm ở cạnh trái ảnh để vỗ cánh; trả kèm vị trí bản lề trong ảnh.
   */
  function buildWing(v, shape) {
    var W = 200;          // đơn vị hình: mọi toạ độ (kể cả dọc) tính theo bề ngang này
    var H = 292;          // khung ảnh phải đủ chỗ cho cánh trước vươn lên và đuôi cánh sau rủ xuống
    var m = 140;          // bản lề (nối vào thân)
    var hx = 8;
    var c = E.makeCanvas(W, H);
    var x = c.getContext('2d');

    function path(cmds, k, cx, cy) {
      // k < 1: thu nhỏ quanh tâm cánh (cx, cy) để vẽ đường viền trong song song mép
      var px = function (n) { return cx + (W * n - cx) * k; };
      var py = function (n) { return cy + (m + W * n - cy) * k; };
      x.beginPath();
      for (var i = 0; i < cmds.length; i++) {
        var d = cmds[i];
        if (d[0] === 'M') x.moveTo(px(d[1]), py(d[2]));
        else x.bezierCurveTo(px(d[1]), py(d[2]), px(d[3]), py(d[4]), px(d[5]), py(d[6]));
      }
      x.closePath();
    }

    var wings = [shape.fore, shape.hind];
    var ctr = shape.centers.map(function (p) { return [W * p[0], m + W * p[1]]; });

    // lòng cánh trong mờ
    wings.forEach(function (cmds, i) {
      path(cmds, 1, ctr[i][0], ctr[i][1]);
      var g = x.createLinearGradient(0, m, W * 0.95, m);
      g.addColorStop(0, withAlpha(v.fill, 0.42));
      g.addColorStop(0.55, withAlpha(v.fill, 0.24));
      g.addColorStop(1, withAlpha(v.fill, 0.12));
      x.fillStyle = g;
      x.fill();
    });

    // viền neon: nét sáng + quầng toả (shadowBlur nướng luôn vào ảnh nên lúc chạy không tốn gì)
    x.shadowColor = v.glow;
    x.shadowBlur = 11;
    x.strokeStyle = v.line;
    x.lineJoin = 'round';
    x.lineCap = 'round';
    x.lineWidth = 3.2;
    wings.forEach(function (cmds, i) {
      path(cmds, 1, ctr[i][0], ctr[i][1]);
      x.stroke();
    });

    // đường viền trong chạy song song mép cánh
    x.shadowBlur = 5;
    x.lineWidth = 1.3;
    x.globalAlpha = 0.42;
    wings.forEach(function (cmds, i) {
      path(cmds, 0.74, ctr[i][0], ctr[i][1]);
      x.stroke();
    });

    // gân cánh toả từ gốc cánh
    x.shadowBlur = 3;
    x.lineWidth = 1;
    x.globalAlpha = 0.3;
    shape.veins.forEach(function (d) {
      x.beginPath();
      x.moveTo(hx + 2, m + (d[1] > 0 ? 3 : 0));
      x.quadraticCurveTo(W * d[0] * 0.45, m + W * d[1] * 0.3, W * d[0], m + W * d[1]);
      x.stroke();
    });

    // chấm sáng trang trí trên cánh
    x.globalAlpha = 1;
    x.shadowBlur = 6;
    shape.dots.forEach(function (d) {
      var dx = W * d[0];
      var dy = m + W * d[1];
      var dr = W * d[2];
      var g = x.createRadialGradient(dx, dy, 0, dx, dy, dr);
      g.addColorStop(0, v.line);
      g.addColorStop(0.55, withAlpha(v.glow, 0.5));
      g.addColorStop(1, withAlpha(v.glow, 0));
      x.fillStyle = g;
      x.beginPath();
      x.arc(dx, dy, dr, 0, TAU);
      x.fill();
    });
    x.shadowBlur = 0;
    return { img: c, hx: hx, hy: m };
  }

  /** Bụi lau sậy ven hồ: bóng gần như đen, viền phải hắt ánh trăng */
  function buildReeds(seed, W, H) {
    var c = E.makeCanvas(W, H);
    var x = c.getContext('2d');
    var rand = E.mulberry32(seed);
    var dark = '#020610';
    var rim = 'rgba(176, 202, 244, 0.3)';
    for (var i = 0; i < 16; i++) {
      var bx = W * (0.04 + rand() * 0.92);
      var hh = H * (0.4 + rand() * 0.55);
      var lean = (rand() - 0.5) * W * 0.16;
      var th = W * (0.004 + rand() * 0.005);
      var topX = bx + lean;
      var topY = H - hh;
      // thân mảnh
      x.beginPath();
      x.moveTo(bx - th, H);
      x.quadraticCurveTo(bx + lean * 0.4 - th, H - hh * 0.55, topX, topY);
      x.quadraticCurveTo(bx + lean * 0.4 + th, H - hh * 0.55, bx + th, H);
      x.closePath();
      x.fillStyle = dark;
      x.fill();
      x.strokeStyle = rim;
      x.lineWidth = 0.7;
      x.beginPath();
      x.moveTo(bx + th * 0.6, H);
      x.quadraticCurveTo(bx + lean * 0.4 + th, H - hh * 0.55, topX, topY);
      x.stroke();
      // bông lau thuôn dài
      if (rand() < 0.5) {
        x.save();
        x.translate(topX, topY + W * 0.018);
        x.rotate(lean / W * 1.2);
        x.beginPath();
        x.ellipse(0, 0, W * 0.009, W * 0.036, 0, 0, TAU);
        x.fillStyle = dark;
        x.fill();
        x.strokeStyle = rim;
        x.stroke();
        x.restore();
      }
      // 1–2 lá kiếm mảnh vươn ra từ thân
      var blades = rand() < 0.5 ? 1 : 2;
      for (var k = 0; k < blades; k++) {
        var dir = rand() < 0.5 ? -1 : 1;
        var at = 0.5 + rand() * 0.34;                   // vị trí trên thân
        var bxs = bx + lean * at;
        var bys = H - hh * at;
        var len = W * (0.1 + rand() * 0.12);
        var rise = hh * (0.12 + rand() * 0.16);
        x.beginPath();
        x.moveTo(bxs, bys);
        x.quadraticCurveTo(bxs + dir * len * 0.5, bys - rise, bxs + dir * len, bys - rise * 0.35);
        x.quadraticCurveTo(bxs + dir * len * 0.45, bys - rise * 0.45, bxs, bys + W * 0.006);
        x.closePath();
        x.fillStyle = dark;
        x.fill();
        x.strokeStyle = 'rgba(176, 202, 244, 0.18)';
        x.lineWidth = 0.6;
        x.stroke();
      }
    }
    return c;
  }

  /** Lá sen (và một bông sen) bóng đen trên mặt nước, mép hắt sáng */
  function buildLotus(seed, S) {
    var c = E.makeCanvas(S, S * 0.6);
    var x = c.getContext('2d');
    var rand = E.mulberry32(seed);
    var m = S / 2;
    var by = S * 0.42;
    x.beginPath();
    for (var i = 0; i <= 44; i++) {
      var a = (i / 44) * TAU;
      var notch = Math.abs(a - Math.PI * 1.5) < 0.24 ? 0.55 : 1;
      var r = m * 0.88 * notch * (0.97 + 0.03 * Math.sin(a * 6 + seed));
      var px = m + Math.cos(a) * r;
      var py = by + Math.sin(a) * r * 0.3;
      if (i) x.lineTo(px, py);
      else x.moveTo(px, py);
    }
    x.closePath();
    x.fillStyle = '#020811';
    x.fill();
    // chỉ mép trên hắt ánh trăng — lá sen là khối tối chứ không phải vòng viền
    x.save();
    x.clip();
    var rim = x.createLinearGradient(0, by - m * 0.32, 0, by + m * 0.32);
    rim.addColorStop(0, 'rgba(178, 206, 248, 0.34)');
    rim.addColorStop(0.35, 'rgba(150, 180, 230, 0.08)');
    rim.addColorStop(1, 'rgba(120, 150, 210, 0)');
    x.fillStyle = rim;
    x.fillRect(0, by - m * 0.34, S, m * 0.7);
    x.restore();
    if (rand() < 0.6) {
      // bông sen khép cánh
      var fx = m + S * (rand() - 0.5) * 0.3;
      x.beginPath();
      x.moveTo(fx, by - S * 0.02);
      x.quadraticCurveTo(fx - S * 0.07, by - S * 0.16, fx, by - S * 0.3);
      x.quadraticCurveTo(fx + S * 0.07, by - S * 0.16, fx, by - S * 0.02);
      x.fillStyle = '#04101f';
      x.fill();
      x.strokeStyle = 'rgba(214, 226, 255, 0.4)';
      x.stroke();
    }
    return c;
  }

  /**
   * Thân + RÂU DÀI kiểu đèn neon (không co ngang khi vỗ cánh). Râu cong dài vươn lên như ảnh mẫu,
   * đầu râu có chấm sáng.
   */
  function buildBody(v) {
    var W = 96;
    var H = 128;
    var mid = W / 2;
    var c = E.makeCanvas(W, H);
    var x = c.getContext('2d');
    x.lineCap = 'round';
    x.shadowColor = v.glow;
    x.shadowBlur = 8;
    x.strokeStyle = v.line;

    // thân thon
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(mid, H * 0.3);
    x.quadraticCurveTo(mid + 1.5, H * 0.56, mid, H * 0.82);
    x.stroke();

    // 2 râu dài cong ra ngoài
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(mid - 1, H * 0.31);
    x.bezierCurveTo(W * 0.34, H * 0.2, W * 0.16, H * 0.14, W * 0.06, H * 0.03);
    x.moveTo(mid + 1, H * 0.31);
    x.bezierCurveTo(W * 0.66, H * 0.2, W * 0.84, H * 0.14, W * 0.94, H * 0.03);
    x.stroke();

    // chấm sáng đầu râu
    x.shadowBlur = 6;
    x.fillStyle = v.line;
    [[0.06, 0.03], [0.94, 0.03]].forEach(function (d) {
      x.beginPath();
      x.arc(W * d[0], H * d[1], 2.1, 0, TAU);
      x.fill();
    });
    x.shadowBlur = 0;
    // kèm chỗ nối cánh (ngay dưới đầu) để đặt thân đúng vào tâm con bướm
    return { img: c, hx: mid, hy: H * 0.36 };
  }

  /**
   * Con dẫn đầu của một đàn tại thời điểm t (hàm thuần theo t để xuất video khớp màn chiếu).
   * Trả [x, y, z] với z = chiều sâu: 0 là xa tít (bướm nhỏ, mờ), 1 là bay sát người xem (to, rõ).
   */
  function leaderAt(f, t) {
    var a = t * f.sp * TAU + f.ph;
    return [
      f.cx + Math.sin(a) * f.rx + Math.sin(a * 2.3 + 1.1) * f.rx * 0.12,
      f.cy + Math.sin(a * 1.7 + 0.6) * f.ry + Math.sin(a * 3.1) * f.ry * 0.28,
      0.5 + 0.5 * Math.sin(t * f.zsp * TAU + f.zph)
    ];
  }

  /** Vị trí 1 con trong đàn: bám sau con dẫn đầu (lệch thời gian) và lệch ngang theo đội hình. */
  function flockPos(f, mb, t) {
    var now = leaderAt(f, t - mb.lag);
    var pre = leaderAt(f, t - mb.lag - 0.12);
    var hx = now[0] - pre[0];
    var hy = now[1] - pre[1];
    var hl = Math.hypot(hx, hy) || 1;
    var off = f.spread * (mb.side + Math.sin(t * 1.5 + mb.ph) * 0.3);
    // lệch ngang theo đội hình + lệch dọc cố định: con dẫn đầu chậm lại ở khúc quành thì đàn vẫn không dồn cục
    var ahead = f.spread * mb.ahead;
    return [
      now[0] + (-hy / hl) * off + (hx / hl) * ahead,
      now[1] + (hx / hl) * off * 0.5 + (hy / hl) * ahead + Math.sin(t * 1.1 + mb.ph) * f.bob + mb.lift * f.bob,
      now[2]
    ];
  }

  /**
   * Bướm quấn quýt quanh khung chữ, CHẠY THEO NHỊP CHỮ (user yêu cầu 2026-09-20):
   *   - chữ cảnh mới hiện ra (textIn) thì bướm mới bay tới đậu lên mép trên hàng chữ, xen kẽ vài vòng lượn quanh chữ;
   *   - tới lúc đổi cảnh (chữ bắt đầu tan) là vụt bay đi ngay, rồi chờ chữ cảnh sau mới quay lại.
   * textIn = mốc chữ hiện (lần đổi cảnh gần nhất + 72% quãng chuyển cảnh, xem SlideScenes.TIMING.mountAtFall).
   */
  function perchState(s, p, t, textIn) {
    var box = s.textBox;
    var u = s.u;
    var cx = (box.x0 + box.x1) / 2;
    var cy = (box.y0 + box.y1) / 2;
    var rx = (box.x1 - box.x0) / 2 + u * 2.2;
    var ry = (box.y1 - box.y0) / 2 + u * 1.8;
    var age = t - textIn - p.delay;
    if (age < 0) return null;                       // chữ vừa hiện, con này chưa tới lượt bay ra
    var loop = p.hold + p.orbit;
    var round = Math.max(0, Math.floor((age - p.fly) / loop));
    var spotX = box.x0 + (box.x1 - box.x0) * wrap(p.spot + round * 0.31, 1) * 0.92 + (box.x1 - box.x0) * 0.04;
    var spotY = box.y0 - p.size * 0.45;
    var out = { size: p.size, alpha: 1, perched: false, z: 0.62, x: spotX, y: spotY };
    var enterX = cx + p.side * (rx + u * 11);
    var enterY = cy + u * (3 + p.side * 2);
    var k;
    if (age < p.fly) {                              // bay từ ngoài vào, nhanh rồi chậm dần khi tới chỗ đậu
      k = easeOut4(age / p.fly);
      out.x = enterX + (spotX - enterX) * k;
      out.y = enterY + (spotY - enterY) * k - Math.sin(Math.PI * k) * u * 3;
      out.alpha = E.smooth(age / (p.fly * 0.3));
      return out;
    }
    var c = (age - p.fly) % loop;
    if (c < p.hold) {                               // đậu: nhún rất nhẹ, cánh khép mở chậm
      out.x = spotX + Math.sin(t * 1.2 + p.ph) * u * 0.08;
      out.y = spotY + Math.sin(t * 1.7 + p.ph) * u * 0.1;
      out.perched = true;
      return out;
    }
    k = (c - p.hold) / p.orbit;                     // bay một vòng quanh khung chữ rồi đậu lại chỗ khác
    var a = -Math.PI / 2 + p.side * k * TAU;
    out.x = cx + Math.cos(a) * rx;
    out.y = cy + Math.sin(a) * ry;
    out.z = 0.62 + 0.3 * Math.sin(a);               // vòng ra sau chữ thì xa hơn
    out.size = p.size * (0.88 + 0.2 * (0.5 + 0.5 * Math.sin(a)));
    return out;
  }

  /** Chữ đang hiện thì đậu / lượn quanh chữ; chữ vừa tan (t < textIn) thì vụt bay đi rồi biến mất. */
  function perchAt(s, p, t, textIn, lastDrop, prevTextIn) {
    if (t >= textIn) return perchState(s, p, t, textIn);
    var gone = t - lastDrop;                        // đã bao lâu kể từ lúc chữ bắt đầu tan
    if (gone < 0 || gone > 0.85) return null;
    var was = perchState(s, p, lastDrop, prevTextIn);
    if (!was) return null;
    var k = easeOut4(gone / 0.85);
    var away = (was.x >= (s.textBox.x0 + s.textBox.x1) / 2 ? 1 : -1);
    return {
      size: was.size,
      alpha: was.alpha * (1 - E.smooth(k)),
      perched: false,
      z: was.z,
      x: was.x + away * s.u * 13 * k,               // vụt chéo lên, ra khỏi khung chữ
      y: was.y - s.u * 9 * k
    };
  }

  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }

  function norm(a) {
    var l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  /**
   * HỆ TRỤC 3 CHIỀU của con bướm dựng từ hướng bay (vx, vy, vz) — nhờ đó cùng một hình cánh mà nhìn được đủ góc:
   * bay ngang qua màn thì thấy nghiêng, bay thẳng về phía người xem thì thấy chính diện, bay lên / xuống thì
   * thấy từ trên hoặc từ dưới, vừa bay vừa nghiêng cánh (bank) thì thấy chéo.
   *   v = hướng đầu bướm, u = trục sải cánh, n = "lưng" bướm (vuông góc mặt phẳng cánh khi xoè).
   */
  function frameOf(vx, vy, vz, bank, face, upright) {
    var v = norm([vx, vy, vz || 0]);
    // upright 0..1: giữ thân bướm dựng đứng thay vì nằm theo đúng hướng bay. Bướm thật bay ngang vẫn ngẩng thân,
    // để 0 hết thì nhìn như con chuồn chuồn nằm ngang; mỗi con một mức nên đàn có đủ dáng.
    if (upright) {
      v = norm([v[0] * (1 - upright), v[1] * (1 - upright) - upright, v[2] * (1 - upright * 0.5)]);
    }
    // trục sải cánh vuông góc hướng bay và trục đứng của thế giới; bay gần như thẳng đứng thì lấy trục sâu
    var ref = Math.abs(v[1]) > 0.94 ? [0, 0, 1] : [0, -1, 0];
    var u = norm(cross(v, ref));
    var n = cross(u, v);
    // face 0..1: xoay quanh trục bay để mặt cánh ngả về phía người xem. 0 = đúng vật lý (bay ngang thì thấy
    // gần như mỗi cạnh cánh), 1 = xoè hẳn mặt cánh ra. Mỗi con một mức -> đàn bướm đủ góc nhìn như ảnh mẫu.
    var roll = (bank || 0) + Math.atan2(-u[2], n[2]) * (face === undefined ? 0.6 : face);
    if (roll) {
      var c = Math.cos(roll);
      var sn = Math.sin(roll);
      var u2 = [u[0] * c + n[0] * sn, u[1] * c + n[1] * sn, u[2] * c + n[2] * sn];
      n = [n[0] * c - u[0] * sn, n[1] * c - u[1] * sn, n[2] * c - u[2] * sn];
      u = u2;
    }
    return { u: u, v: v, n: n };
  }

  /**
   * Vẽ 1 con bướm theo hệ trục 3 chiều: mỗi cánh là ảnh sprite được "dán" lên mặt phẳng cánh trong không gian rồi
   * chiếu xuống màn, nên cánh tự co lại khi nhìn nghiêng. flap = góc vỗ cánh (radian, 0 = xoè phẳng).
   * squash < 0 = bóng lộn ngược dưới mặt nước.
   */
  function drawButterfly(ctx, s, b, x, y, size, fr, flap, alpha, squash) {
    var wing = s.wings[b.shape || 0][b.color];
    var body = s.bodies[b.color];
    var sc = size / 95;
    var cf = Math.cos(flap);
    var sf = Math.sin(flap);
    var sq = squash || 1;
    var u = fr.u;
    var v = fr.v;
    var n = fr.n;
    var i;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // quầng sáng quanh con bướm
    var glow = s.glows[b.color];
    var span = size * 2.2;
    ctx.globalAlpha = alpha * 0.45;
    ctx.drawImage(glow, x - span, y - span * sq * (sq < 0 ? -1 : 1), span * 2, span * 2 * Math.abs(sq));

    // 2 cánh: vẽ cánh ở xa trước rồi tới cánh gần (cánh ở xa mờ hơn một chút)
    var sides = [-1, 1];
    var depth = [-cf * u[2] + sf * n[2], cf * u[2] + sf * n[2]];
    if (depth[0] > depth[1]) sides = [1, -1];
    for (i = 0; i < 2; i++) {
      var sd = sides[i];
      // trục sải cánh trong không gian = u * (bên) * cos(vỗ) + n * sin(vỗ)
      var ax = (u[0] * sd * cf + n[0] * sf) * sc;
      var ay = (u[1] * sd * cf + n[1] * sf) * sc * sq;
      var az = u[2] * sd * cf + n[2] * sf;
      ctx.globalAlpha = alpha * (az < 0 ? 0.72 : 1);
      ctx.save();
      // local x -> trục sải cánh, local y -> dọc thân (xuống dưới ảnh = về phía đuôi)
      ctx.transform(ax, ay, -v[0] * sc, -v[1] * sc * sq, x, y);
      ctx.drawImage(wing.img, -wing.hx, -wing.hy);
      ctx.restore();
    }

    // thân + râu
    ctx.globalAlpha = alpha * 0.95;
    ctx.save();
    ctx.transform(u[0] * sc, u[1] * sc * sq, -v[0] * sc, -v[1] * sc * sq, x, y);
    ctx.drawImage(body.img, -body.hx, -body.hy);
    ctx.restore();

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  /**
   * Vệt sáng lấp lánh bướm để lại: các đốm sáng ở những vị trí con bướm vừa đi qua, nhỏ và mờ dần về sau,
   * kèm nhịp nhấp nháy riêng nên nhìn lấp lánh. pos(k) trả vị trí ở mốc thứ k lùi về trước (null = bỏ qua).
   */
  function drawTrail(ctx, s, t, seed, size, alpha, pos) {
    ctx.globalCompositeOperation = 'lighter';
    for (var k = 1; k <= 7; k++) {
      var p = pos(k);
      if (!p) continue;
      var fade = 1 - k / 8;
      var tw = 0.45 + 0.55 * Math.sin(t * 7 - k * 1.3 + seed * 6.28);
      var r = size * (0.34 * fade + 0.08) * (0.55 + 0.75 * Math.abs(tw));
      var a = alpha * 0.5 * fade * fade * (0.35 + 0.65 * Math.abs(tw));
      if (a < 0.015) continue;
      // lệch nhẹ sang ngang cho vệt sáng tơi ra như bụi phấn
      var off = Math.sin(seed * 12 + k * 2.1) * size * 0.18 * k / 7;
      ctx.globalAlpha = a;
      ctx.drawImage(s.spark, p[0] + off - r, p[1] - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  E.define('ho-trang', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var rand = s.rand;
      var i;

      s.waterY = Math.round(h * (P ? 0.66 : 0.6));
      s.moonR = u * (P ? 4.4 : 4.8);
      s.moon = [Math.round(w * (P ? 0.74 : 0.8)), Math.round(h * (P ? 0.13 : 0.16))];
      s.base = buildBase(s);
      s.ripples = buildRipples(s);
      s.moonImg = buildMoon(s.moonR);
      s.moonGlow = E.glow(256, [
        [0, 'rgba(236, 245, 255, 0.55)'],
        [0.22, 'rgba(198, 222, 255, 0.24)'],
        [0.6, 'rgba(140, 180, 240, 0.07)'],
        [1, 'rgba(120, 160, 230, 0)']
      ]);
      s.spark = E.glow(32, [[0, 'rgba(255, 255, 255, 1)'], [0.32, 'rgba(228, 242, 255, 0.5)'], [1, 'rgba(190, 220, 255, 0)']]);
      s.wings = SHAPES.map(function (shape) {
        return WINGS.map(function (v) { return buildWing(v, shape); });
      });
      s.glows = WINGS.map(function (cl) {
        return E.glow(96, [[0, cl.glow], [0.35, withAlpha(cl.glow, 0.18)], [1, withAlpha(cl.glow, 0)]]);
      });
      s.bodies = WINGS.map(buildBody);

      // mây: 3 lớp mỏng như khói, lớp xa mờ và trôi chậm hơn. Trăng luôn ở nửa phải khung -> hắt sáng mép phải.
      s.clouds = [];
      for (i = 0; i < 6; i++) {
        var layer = i % 3;
        var cw = w * (0.62 + rand() * 0.5) * (1 - layer * 0.1);
        s.clouds.push({
          img: buildCloud(31 + i * 7, 512, 150, 1),
          w: cw,
          h: cw * 0.26,
          y: s.waterY * (0.1 + rand() * 0.66),
          x0: rand() * (w + cw),
          sp: u * (0.05 + rand() * 0.07) * (1 - layer * 0.24),
          a: 0.85 + rand() * 0.15 - layer * 0.16,
          bob: u * (0.25 + rand() * 0.45),
          ph: rand() * TAU
        });
      }

      // ven hồ: bụi lau hai bên + lá sen trên mặt nước + làn sương sát chân trời
      s.reeds = [
        { img: buildReeds(61, 512, 512), w: w * (P ? 0.42 : 0.26), h: h * (P ? 0.2 : 0.26), at: -w * 0.04, flip: false },
        { img: buildReeds(97, 512, 512), w: w * (P ? 0.46 : 0.3), h: h * (P ? 0.22 : 0.3), at: w * (P ? 0.66 : 0.78), flip: true }
      ];
      s.lotus = [];
      for (i = 0; i < 4; i++) {
        var ls = u * (7 + rand() * 6);
        s.lotus.push({
          img: buildLotus(11 + i * 5, 256),
          w: ls,
          x: w * (i % 2 === 0 ? 0.04 + rand() * 0.2 : 0.74 + rand() * 0.22),
          y: s.waterY + (h - s.waterY) * (0.45 + rand() * 0.5),
          ph: rand() * TAU
        });
      }
      s.mist = E.glow(256, [
        [0, 'rgba(198, 222, 255, 0.3)'],
        [0.45, 'rgba(176, 204, 248, 0.12)'],
        [1, 'rgba(160, 190, 240, 0)']
      ]);

      // sao lớn lấp lánh (ngoài lớp sao tĩnh trong nền)
      s.twinkles = [];
      var tw = Math.round(34 * Math.sqrt((w * h) / (1920 * 1080)));
      for (i = 0; i < tw; i++) {
        s.twinkles.push({
          x: rand() * w,
          y: Math.pow(rand(), 1.3) * s.waterY * 0.94,
          r: u * (0.2 + rand() * 0.42),
          sp: 0.5 + rand() * 1.5,
          ph: rand() * TAU
        });
      }

      // Khung chữ (ước lượng theo bố cục của show.css): bướm đậu trên mép trên và bay vòng quanh chữ
      s.textBox = P
        ? { x0: w * 0.17, x1: w * 0.83, y0: h * 0.33, y1: h * 0.56 }
        : { x0: w * 0.28, x1: w * 0.72, y0: h * 0.3, y1: h * 0.58 };

      // ĐÀN bướm: bay nối đuôi thành đàn, cả đàn cùng lúc lại gần rồi ra xa (z đổi -> to nhỏ, mờ tỏ)
      s.flocks = [];
      for (i = 0; i < 2; i++) {
        var members = [];
        var n = (P ? 5 : 6) + Math.floor(rand() * 2);
        for (var j = 0; j < n; j++) {
          members.push({
            color: j % WINGS.length,
            shape: (i * 2 + j) % SHAPES.length,   // mỗi con một kiểu cánh
            lag: 0.25 + j * (0.34 + rand() * 0.22),          // bay nối đuôi nhau, cách nhau rõ ràng
            side: (j % 2 ? 1 : -1) * (0.55 + rand() * 1.45), // lệch ngang so với con dẫn đầu
            lift: (rand() - 0.5) * 2.4,
            size: 0.85 + rand() * 0.5,
            face: 0.5 + rand() * 0.45,          // mỗi con một góc nhìn: ngang, chéo, chính diện…
            upright: 0.4 + rand() * 0.45,       // dáng thân: 0 = nằm theo hướng bay, 1 = dựng đứng
            ahead: (j - (n - 1) / 2) * 0.9 + (rand() - 0.5) * 0.5,  // giãn dọc theo đường bay
            flap: 6 + rand() * 3.5,
            ph: rand() * TAU
          });
        }
        s.flocks.push({
          members: members,
          cx: w * (i ? 0.7 : 0.3),
          cy: i ? s.waterY * 0.4 : s.waterY + (h - s.waterY) * 0.44,
          rx: w * (0.3 + rand() * 0.12),
          ry: h * (0.07 + rand() * 0.05),
          sp: 0.075 + rand() * 0.03,
          ph: rand() * TAU,
          zsp: 0.05 + rand() * 0.035,   // nhịp "gần rồi xa" chậm để thấy rõ chiều sâu
          zph: rand() * TAU,
          base: u * (1.7 + rand() * 0.45) * SIZE,
          spread: u * 7,
          bob: u * 0.8,
          low: i === 0                  // đàn bay là là mặt hồ -> có bóng nước
        });
      }

      // bướm quấn quýt quanh chữ (đậu / bay vòng)
      s.perch = [];
      var pn = P ? 2 : 3;
      for (i = 0; i < pn; i++) {
        s.perch.push({
          color: i % WINGS.length,
          shape: (i + 1) % SHAPES.length,
          size: u * (1.5 + rand() * 0.4) * SIZE,
          face: 0.7 + rand() * 0.25,
          delay: 0.35 + i * 0.5 + rand() * 0.4,   // chữ hiện xong mới lần lượt bay ra
          fly: 1.1 + rand() * 0.3,                // bay từ ngoài vào chỗ đậu mất bao lâu
          hold: 3.2 + rand() * 1.8,               // đậu bao lâu rồi lại lượn một vòng quanh chữ
          orbit: 2.6 + rand() * 1.2,
          spot: 0.16 + 0.68 * ((i + 0.3 + rand() * 0.4) / pn),
          side: i % 2 ? 1 : -1,
          flap: 5.5 + rand() * 3,
          ph: rand() * TAU
        });
      }

      // Đàn bướm chuyển cảnh: 3 dải ùa lên từ CẠNH DƯỚI và hai GÓC DƯỚI. Mỗi dải là một đường bay uốn lượn,
      // các con trong dải nối đuôi nhau (lệch thời gian) nên nhìn thành ĐÀN lượn sóng rồi cùng bay ra xa.
      s.lanes = [];
      var lanePaths = [
        [w * 0.5, h * 1.12, w * (P ? 0.5 : 0.54), -h * 0.08],      // giữa cạnh dưới -> lên thẳng
        [-w * 0.08, h * 0.95, w * 0.32, -h * 0.05],                // góc dưới trái -> chếch lên phải
        [w * 1.08, h * 0.95, w * 0.7, -h * 0.05]                   // góc dưới phải -> chếch lên trái
      ];
      for (i = 0; i < lanePaths.length; i++) {
        var lp = lanePaths[i];
        var lm = [];
        var cnt = P ? 5 : 6;
        for (var q = 0; q < cnt; q++) {
          lm.push({
            color: (i + q) % WINGS.length,
            shape: (i + q * 3) % SHAPES.length,
            delay: 0.1 + i * 0.12 + q * (0.13 + rand() * 0.05),   // nối đuôi nhau
            off: (q % 2 ? 1 : -1) * (0.35 + rand() * 1.5),        // lệch ngang trong đội hình
            size: u * (1.7 + rand() * 0.9) * SIZE,
            face: 0.5 + rand() * 0.45,
            upright: 0.35 + rand() * 0.45,
            flap: 8 + rand() * 4,
            ph: rand() * TAU
          });
        }
        s.lanes.push({
          members: lm,
          sx: lp[0] + (rand() - 0.5) * w * 0.05,
          sy: lp[1],
          ex: lp[2] + (rand() - 0.5) * w * 0.08,
          ey: lp[3],
          wave: u * (5 + rand() * 4),        // biên độ uốn lượn của cả dải
          wsp: 1.5 + rand() * 0.8,           // số nhịp lượn trên quãng đường
          wph: rand() * TAU,
          spread: u * 2.8
        });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var wy = s.waterY;
      var i;
      var k;
      var b;
      var pos;
      ctx.drawImage(s.base, 0, 0);

      // mốc chuyển cảnh đang hoạt động
      var bursts = [];
      var pulse = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / FLIGHT;
        if (q >= 0 && q < 1) {
          bursts.push({ q: q, at: ev.drops[i] });
          pulse = Math.max(pulse, Math.sin(Math.PI * Math.min(1, q * 3.2)) * (1 - q));
        }
      }

      // ── trời: mây trôi ──
      for (i = 0; i < s.clouds.length; i++) {
        var cl = s.clouds[i];
        var cx = wrap(cl.x0 + t * cl.sp, w + cl.w * 1.6) - cl.w * 1.3;
        var cy = cl.y + Math.sin(t * 0.13 + cl.ph) * cl.bob;
        ctx.globalAlpha = cl.a;
        ctx.drawImage(cl.img, cx, cy, cl.w, cl.h);
      }
      ctx.globalAlpha = 1;

      // ── trăng: quầng thở nhẹ + đĩa trăng ──
      var mg = Math.max(w, h) * (1.05 + 0.04 * Math.sin(t * 0.32)) + pulse * u * 10;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.85 + pulse * 0.15;
      ctx.drawImage(s.moonGlow, s.moon[0] - mg / 2, s.moon[1] - mg / 2, mg, mg);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      var mr = s.moonImg.width / 2;
      ctx.drawImage(s.moonImg, s.moon[0] - mr, s.moon[1] - mr);

      // ── sao lớn lấp lánh ──
      ctx.globalCompositeOperation = 'lighter';
      var tw = Math.round(s.twinkles.length * ev.detail);
      for (i = 0; i < tw; i++) {
        var st = s.twinkles[i];
        var a = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp + st.ph), 3) * (0.55 + pulse * 0.4);
        if (a < 0.05) continue;
        var ss = st.r * 5;
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(s.spark, st.x - ss / 2, st.y - ss / 2, ss, ss);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      // ── mặt hồ: bóng mây rung rinh + gợn sóng + đường trăng lấp lánh ──
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, wy, w, h - wy);
      ctx.clip();

      for (i = 0; i < s.clouds.length; i++) {
        var rc = s.clouds[i];
        var rx = wrap(rc.x0 + t * rc.sp, w + rc.w * 1.6) - rc.w * 1.3 + Math.sin(t * 0.7 + rc.ph) * u * 0.5;
        var ry = wy + (wy - (rc.y + rc.h)) * 0.32;
        ctx.globalAlpha = rc.a * 0.22;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.scale(1, -0.55);
        ctx.drawImage(rc.img, 0, 0, rc.w, rc.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      var rs = -((t * u * 0.22) % w);
      ctx.globalAlpha = 0.9;
      ctx.drawImage(s.ripples, rs, wy);
      ctx.drawImage(s.ripples, rs + w, wy);
      ctx.globalAlpha = 1;

      // vệt sáng trên đường trăng: càng xuống dưới càng loe rộng và chậm
      ctx.globalCompositeOperation = 'lighter';
      var streaks = Math.round(30 * ev.detail);
      for (i = 0; i < streaks; i++) {
        var f = (i + 0.5) / streaks;
        var sy2 = wy + (h - wy) * Math.pow(f, 1.25);
        var spread = (h - wy) * 0.62 * f + u * 5;
        var ph = E.hash2(i, 7) * TAU;
        var sway = Math.sin(t * (0.5 + f * 0.7) + ph) * spread * 0.55;
        var len = u * (2.5 + 9 * f) * (0.7 + 0.5 * Math.sin(t * 0.8 + ph));
        var th = Math.max(1, u * (0.1 + 0.16 * f));
        var al = (0.3 - 0.16 * f) * (0.55 + 0.45 * Math.sin(t * (0.9 + f) + ph * 1.7)) * (1 + pulse * 0.8);
        if (al <= 0.01) continue;
        var gx = s.moon[0] + sway;
        var g = ctx.createLinearGradient(gx - len, 0, gx + len, 0);
        g.addColorStop(0, 'rgba(226, 240, 255, 0)');
        g.addColorStop(0.5, 'rgba(232, 244, 255, ' + al.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(226, 240, 255, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(gx - len, sy2, len * 2, th);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();

      // ── làn sương mỏng trôi sát chân trời ──
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < 3; i++) {
        var mw2 = w * (0.75 + i * 0.3);
        var mh2 = u * (6 + i * 2.5);
        var mxp = wrap(i * w * 0.42 + t * u * 0.1, w + mw2) - mw2 * 0.6;
        ctx.globalAlpha = (0.3 - i * 0.07) * (0.8 + 0.2 * Math.sin(t * 0.25 + i));
        ctx.drawImage(s.mist, mxp, wy - mh2 * 0.62 + Math.sin(t * 0.3 + i) * u * 0.4, mw2, mh2);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      // ── lá sen nổi, dập dềnh rất nhẹ ──
      for (i = 0; i < s.lotus.length; i++) {
        var lo = s.lotus[i];
        var lw = lo.w * (1 + 0.015 * Math.sin(t * 0.7 + lo.ph));
        ctx.drawImage(lo.img, lo.x - lw / 2, lo.y - lw * 0.3 + Math.sin(t * 0.8 + lo.ph) * u * 0.18, lw, lw * 0.6);
      }

      // ── bụi lau hai bên mép khung, đung đưa theo gió ──
      for (i = 0; i < s.reeds.length; i++) {
        var rd = s.reeds[i];
        var rw = rd.w;
        var rh = rd.h;
        ctx.save();
        ctx.translate(rd.at + (rd.flip ? rw : 0), h);
        if (rd.flip) ctx.scale(-1, 1);
        ctx.transform(1, 0, Math.sin(t * 0.42 + i * 1.7) * 0.035, 1, 0, 0);
        ctx.drawImage(rd.img, 0, -rh, rw, rh);
        ctx.restore();
      }

      // ── ĐÀN bướm bay lượn: nối đuôi thành đàn, lại gần rồi ra xa ──
      var dgain = (w + h) * 0.4;      // đổi mức chênh chiều sâu thành "vận tốc" cùng thang với màn hình
      for (i = 0; i < s.flocks.length; i++) {
        var fl = s.flocks[i];
        for (k = 0; k < fl.members.length; k++) {
          var mb = fl.members[k];
          var p0 = flockPos(fl, mb, t);
          var p1 = flockPos(fl, mb, t - 0.12);
          var p2 = flockPos(fl, mb, t - 0.24);
          var z = p0[2];
          var fsize = fl.base * mb.size * (0.34 + 0.95 * z);
          var falpha = 0.58 + 0.42 * z;
          // nghiêng cánh theo độ đổi hướng (lượn vòng thì nghiêng người) -> thấy bướm ở góc chéo
          var turn = Math.atan2(p0[1] - p1[1], p0[0] - p1[0]) - Math.atan2(p1[1] - p2[1], p1[0] - p2[0]);
          turn = Math.atan2(Math.sin(turn), Math.cos(turn));
          var fr = frameOf(p0[0] - p1[0], p0[1] - p1[1], (p0[2] - p1[2]) * dgain,
            turn * 2.2 + Math.sin(t * 0.7 + mb.ph) * 0.25,
            mb.face + Math.sin(t * 0.33 + mb.ph) * 0.18, mb.upright);  // góc nhìn từng con dao động chậm
          var flap = Math.sin(t * mb.flap + mb.ph) * 0.85;   // biên độ vỗ cánh (radian)
          drawTrail(ctx, s, t, mb.ph, fsize, falpha, function (kk) {
            return flockPos(fl, mb, t - kk * 0.085);
          });
          if (fl.low && p0[1] > wy + fsize) {
            drawButterfly(ctx, s, mb, p0[0] + Math.sin(t * 1.6 + mb.ph) * u * 0.3, p0[1] + fsize * 1.15,
              fsize, fr, flap, falpha * 0.3, -0.6);
          }
          drawButterfly(ctx, s, mb, p0[0], p0[1], fsize, fr, flap, falpha);
        }
      }

      // ── bướm quấn quýt quanh chữ: chỉ đậu khi chữ đang hiện, chữ tan là bay đi ngay ──
      // mốc chữ hiện = lần đổi cảnh gần nhất + 72% quãng chuyển cảnh (SlideScenes.TIMING.mountAtFall)
      var lastDrop = null;
      var prevDrop = null;
      for (i = 0; i < ev.drops.length; i++) {
        if (ev.drops[i] <= t && (lastDrop === null || ev.drops[i] > lastDrop)) {
          prevDrop = lastDrop;
          lastDrop = ev.drops[i];
        }
      }
      var textIn = lastDrop === null ? FIRST_TEXT : lastDrop + DROP * MOUNT;
      var prevTextIn = prevDrop === null ? FIRST_TEXT : prevDrop + DROP * MOUNT;
      // mẫu slide ảnh dùng lại nền này nhưng giữa khung là ẢNH chứ không phải chữ -> tắt đàn bướm quanh chữ
      for (i = 0; s.opts && s.opts.noPerch !== true && i < s.perch.length; i++) {
        var pb = s.perch[i];
        var pa = perchAt(s, pb, t, textIn, lastDrop, prevTextIn);
        if (!pa || pa.alpha <= 0.02) continue;
        var pprev = perchAt(s, pb, t - 0.12, textIn, lastDrop, prevTextIn) || pa;
        var pfr;
        var pflap;
        if (pa.perched) {
          // đang đậu: quay người chậm để thấy lúc chính diện, lúc nghiêng; cánh khép mở nhẹ
          var turnA = t * 0.35 + pb.ph;
          pfr = frameOf(Math.cos(turnA) * 0.5, -0.75, Math.sin(turnA) * 0.5, Math.sin(t * 0.5 + pb.ph) * 0.2, 0.85);
          pflap = 0.55 + 0.45 * Math.sin(t * 1.05 + pb.ph);
        } else {
          pfr = frameOf(pa.x - pprev.x, pa.y - pprev.y, (pa.z - pprev.z) * dgain, Math.sin(t * 0.8 + pb.ph) * 0.3, pb.face, 0.62);
          pflap = Math.sin(t * pb.flap + pb.ph) * 0.85;
        }
        drawTrail(ctx, s, t, pb.ph, pa.size, pa.alpha, function (kk) {
          var q = perchAt(s, pb, t - kk * 0.085, textIn, lastDrop, prevTextIn);
          return !q || q.alpha <= 0.02 || q.perched ? null : [q.x, q.y];
        });
        drawButterfly(ctx, s, pb, pa.x, pa.y, pa.size, pfr, pflap, pa.alpha);
      }

      // ── đổi cảnh: 3 dải bướm ùa lên từ cạnh dưới + hai góc dưới, uốn lượn theo đàn rồi bay ra xa ──
      for (k = 0; k < bursts.length; k++) {
        var bu = bursts[k];
        for (i = 0; i < s.lanes.length; i++) {
          var ln = s.lanes[i];
          var ldx = ln.ex - ln.sx;
          var ldy = ln.ey - ln.sy;
          var ldl = Math.hypot(ldx, ldy) || 1;
          var lnx = -ldy / ldl;
          var lny = ldx / ldl;
          for (var mi = 0; mi < ln.members.length; mi++) {
            var mb2 = ln.members[mi];
            // vị trí của con này tại thời điểm tt (dùng lại cho cả vệt sáng)
            var posAt = function (tt) {
              var qq = (tt - bu.at - mb2.delay) / (FLIGHT - mb2.delay);
              if (qq <= 0) return null;
              var tr = easeOut4(Math.min(1, Math.min(1, qq) / RUSH));
              var sway = Math.sin(tr * Math.PI * ln.wsp * 2 + ln.wph) * ln.wave * (1 - tr * 0.4);
              return [
                ln.sx + ldx * tr + lnx * (sway + mb2.off * ln.spread),
                ln.sy + ldy * tr + lny * (sway + mb2.off * ln.spread),
                tr
              ];
            };
            var now2 = posAt(t);
            if (!now2) continue;
            var pre2 = posAt(t - 0.1) || now2;
            var travel = now2[2];
            var bz = 1 - travel;                                  // càng đi càng xa -> nhỏ và mờ dần
            var bsize = mb2.size * (0.28 + 0.9 * bz);
            var balpha = E.smooth(Math.min(1, (t - bu.at - mb2.delay) * 6)) * (0.62 + 0.38 * bz)
              * (1 - E.smooth(Math.max(0, ((t - bu.at) / FLIGHT - 0.72) / 0.28)));
            if (balpha <= 0.02) continue;
            // bay vụt ra xa -> vận tốc có thành phần chiều sâu âm: nhìn thấy bướm từ phía sau / chếch dưới
            var bfr = frameOf(now2[0] - pre2[0], now2[1] - pre2[1], -(travel - pre2[2]) * dgain * 0.9,
              Math.sin(travel * Math.PI * ln.wsp * 2 + ln.wph) * 0.5, mb2.face, mb2.upright);
            var bflap = Math.sin(t * mb2.flap * (0.6 + 0.6 * bz) + mb2.ph) * 0.95;
            drawTrail(ctx, s, t, mb2.ph, bsize, balpha, function (kk) {
              return posAt(t - kk * 0.07);
            });
            drawButterfly(ctx, s, mb2, now2[0], now2[1], bsize, bfr, bflap, balpha);
          }
        }
      }

      // ánh sáng loé nhẹ toàn khung lúc đổi cảnh
      if (pulse > 0.01) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.1 * pulse;
        ctx.fillStyle = '#9fc4ff';
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
    }
  });
})();
