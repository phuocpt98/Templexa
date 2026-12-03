/*
 * Mẫu slide ảnh "Sao treo dây" (user đặt hàng 2026-09-30).
 *
 * Yêu cầu và chỗ làm từng thứ:
 *   1. Bầu trời sao, sao trắng lấp lánh được TREO DÂY  -> buildSky() + hangingStars()
 *   2. Sao rơi xuống, dây giữ lại và BẬT ĐÀN HỒI       -> hangLen(): rơi tự do -> dây căng -> dao động tắt dần
 *   3. Animation ấn tượng                              -> chính khung ảnh cũng treo dây: thả rơi, dây giật nảy lên,
 *                                                         đung đưa như con lắc, hết cảnh thì bị kéo vụt lên trời
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ thời điểm t, không cộng dồn theo từng khung hình — có vậy video xuất ra mới
 *    giống hệt cái nhìn trên màn, và tua đi tua lại vẫn ra đúng một cảnh.
 *
 * Bảy bố cục ảnh (đều treo dây, rơi lệch nhịp nhau thành một nhịp thác đổ):
 *   den-sao (1)     một khung lớn treo giữa, hai chùm sao treo hai bên
 *   vong-sao (1)    khung tròn treo, quay chậm, vòng sao nhỏ xoay quanh
 *   doi-treo (2)    hai khung treo lệch cao thấp
 *   ba-treo (3)     ba khung treo so le
 *   bon-treo (4)    bốn khung, hai hàng lệch nhau
 *   nam-treo (5)    một khung lớn + bốn khung nhỏ hai bên
 *   sau-treo (6)    sáu khung treo thành hai hàng
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var hash = K.hash;
  var enter = K.enter;
  var leave = K.leave;
  var lerp = K.lerp;
  var clamp01 = K.clamp01;
  var easeOut = K.easeOut;
  var easeIn = K.easeIn;
  var smooth = K.smooth;

  // ── Vật lý sợi dây ──────────────────────────────────────────────────────
  var GRAV = 78;        // gia tốc rơi, tính theo đơn vị u mỗi giây bình phương
  var OMEGA = 9.2;      // tần số góc của dây khi căng (rad/s)
  var DAMP = 1.75;      // hệ số tắt dần — hết nảy sau khoảng 3 giây
  var SAG = 0.055;      // dây giãn thêm bao nhiêu phần khi vật nằm yên (trọng lượng kéo)

  /**
   * Độ dài dây tại thời điểm tt (giây, tính từ lúc buông vật), với chiều dài dây tự nhiên `len`
   * và điểm buông cách neo `from`.
   *
   *   Đoạn 1 — rơi tự do:   y = from + ½·g·tt²   cho tới khi y chạm `len`
   *   Đoạn 2 — dây căng:    dao động tắt dần quanh vị trí cân bằng (hơi thấp hơn `len` vì trọng lượng kéo giãn)
   *                         y = Leq + e^(-λτ)·[x₀·cos(ω_d·τ) + ((v₁ + λ·x₀)/ω_d)·sin(ω_d·τ)]
   *
   * Nối hai đoạn bằng đúng vận tốc lúc dây căng (v₁ = g·t₁) nên không thấy khựng ở chỗ nối.
   * Trả { y: độ dài dây, taut: vừa căng được bao lâu (giây), −1 nếu dây còn chùng }.
   */
  function hangLen(tt, len, from, g) {
    g = g || GRAV;
    if (tt <= 0) {
      return { y: from, taut: -1 };
    }
    var fall = len - from;
    var t1 = fall > 0 ? Math.sqrt(2 * fall / g) : 0;
    if (tt < t1) {
      return { y: from + 0.5 * g * tt * tt, taut: -1 };
    }
    var tau = tt - t1;
    var v1 = g * t1;
    var eq = len * (1 + SAG);
    var x0 = len - eq;                                   // âm: lúc dây vừa căng, vật còn ở trên chỗ cân bằng
    var wd = Math.sqrt(Math.max(0.01, OMEGA * OMEGA - DAMP * DAMP));
    var env = Math.exp(-DAMP * tau);
    var y = eq + env * (x0 * Math.cos(wd * tau) + ((v1 + DAMP * x0) / wd) * Math.sin(wd * tau));
    return { y: y, taut: tau };
  }

  /** Góc lắc ngang như con lắc: bắt đầu lúc dây căng, tắt dần nhưng còn đưa nhè nhẹ mãi (gió) */
  function swing(tt, seed, strength) {
    if (tt <= 0) {
      return 0;
    }
    var kick = Math.exp(-0.9 * tt) * Math.sin(tt * 3.4 + seed) * 0.09;
    var idle = Math.sin(tt * 0.72 + seed * 2.3) * 0.022 + Math.sin(tt * 1.13 + seed) * 0.009;
    return (kick + idle) * (strength == null ? 1 : strength);
  }

  /**
   * Vẽ sợi dây từ neo xuống vật. Dây chùng thì võng xuống thành cung; dây vừa căng thì rung
   * một nhịp rồi thẳng lại — chính cái rung đó cho thấy dây "giật" vật lại.
   */
  function rope(ctx, R, ax, ay, bx, by, taut, alpha) {
    if (alpha <= 0.01) {
      return;
    }
    var u = R.u;
    var dx = bx - ax;
    var dy = by - ay;
    var span = Math.hypot(dx, dy) || 1;
    var wobble = taut >= 0 ? Math.exp(-4.2 * taut) * Math.sin(taut * 26) * u * 0.9 : 0;
    var slackSag = taut < 0 ? u * 1.6 : 0;               // chùng thì võng xuống
    var nx = -dy / span;
    var ny = dx / span;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(224, 238, 255, .82)';
    ctx.lineWidth = Math.max(1.3, u * 0.1);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    for (var i = 1; i <= 12; i++) {
      var s = i / 12;
      var bend = Math.sin(s * Math.PI) * (wobble + slackSag);
      ctx.lineTo(ax + dx * s + nx * bend, ay + dy * s + ny * bend + Math.sin(s * Math.PI) * slackSag);
    }
    ctx.stroke();
    // nút buộc ở điểm neo
    ctx.fillStyle = 'rgba(226, 240, 255, .8)';
    ctx.beginPath();
    ctx.arc(ax, ay, Math.max(1.2, u * 0.13), 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ── Ngôi sao ────────────────────────────────────────────────────────────
  function starPath(ctx, cx, cy, r, rot) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = rot + i * Math.PI / 5 - Math.PI / 2;
      var rr = i % 2 ? r * 0.42 : r;
      var x = cx + Math.cos(a) * rr;
      var y = cy + Math.sin(a) * rr;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  /** Ngôi sao trắng: quầng sáng + thân sao + hai tia chữ thập lấp lánh */
  function drawStar(ctx, R, cx, cy, r, rot, twinkle, alpha) {
    if (alpha <= 0.01) {
      return;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    var gw = r * 6.5;
    ctx.drawImage(R.halo, cx - gw / 2, cy - gw / 2, gw, gw);

    ctx.globalCompositeOperation = 'lighter';
    var flick = 0.55 + 0.45 * twinkle;
    var arm = r * (2 + 1.6 * twinkle);
    var g = ctx.createLinearGradient(cx - arm, cy, cx + arm, cy);
    g.addColorStop(0, 'rgba(255, 255, 255, 0)');
    g.addColorStop(0.5, 'rgba(255, 255, 255, ' + (0.7 * flick).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - arm, cy - r * 0.05, arm * 2, r * 0.1);
    var g2 = ctx.createLinearGradient(cx, cy - arm, cx, cy + arm);
    g2.addColorStop(0, 'rgba(255, 255, 255, 0)');
    g2.addColorStop(0.5, 'rgba(255, 255, 255, ' + (0.7 * flick).toFixed(3) + ')');
    g2.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(cx - r * 0.05, cy - arm, r * 0.1, arm * 2);
    ctx.globalCompositeOperation = 'source-over';

    starPath(ctx, cx, cy, r, rot);
    var body = ctx.createRadialGradient(cx, cy - r * 0.2, 0, cx, cy, r);
    body.addColorStop(0, '#ffffff');
    body.addColorStop(0.55, '#eaf3ff');
    body.addColorStop(1, '#b9d2f2');
    ctx.fillStyle = body;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, .85)';
    ctx.lineWidth = Math.max(1, r * 0.06);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Chùm sao treo trên nền. Mỗi ngôi một chu kỳ riêng: treo yên → buông rơi → dây giật lại → nảy tắt dần.
   * Dùng đồng hồ `wall` nên chiếu lặp bao lâu cũng không trùng nhịp một cách lộ liễu.
   */
  /**
   * Giàn sao treo. Mỗi rãnh chạy một VÒNG ĐỜI lặp lại:
   *   rơi (mỗi ngôi một tốc độ — có ngôi buông nhẹ, có ngôi lao xuống)
   *   -> dây căng giữ lại, nảy đàn hồi
   *   -> đứng đung đưa một lúc
   *   -> mờ dần rồi biến mất
   *   -> nghỉ một quãng, sau đó một ngôi MỚI rơi xuống ở chỗ khác, dài ngắn khác, nhanh chậm khác.
   * Tham số lấy theo cả chỉ số rãnh LẪN số vòng, nên không vòng nào giống vòng nào; nhờ vậy
   * sao cũng không bị nhảy giật về chỗ cũ mỗi lần hết chu kỳ như trước.
   */
  function hangingStars(ctx, R, wall) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    // Mỗi rãnh có quãng nghỉ giữa hai vòng đời nên lúc nào cũng vài rãnh đang trống
    // -> phải khai nhiều rãnh hơn số sao muốn thấy cùng lúc.
    var n = R.count(R.preview ? 20 : 32);
    for (var i = 0; i < n; i++) {
      var period = 6.5 + hash(i * 9.1) * 7;          // trọn một vòng đời, kể cả quãng nghỉ
      var start = hash(i * 11.3) * period;
      var age = wall - start;
      var round = Math.floor(age / period);
      var tt = age - round * period;
      if (tt < 0) {
        continue;
      }
      // mỗi vòng một bộ tham số khác
      var rnd = round * 13.7;
      var live = period * (0.6 + 0.24 * hash(i * 2.3 + rnd));   // sống được bao lâu rồi mới tan
      if (tt > live) {
        continue;
      }
      var ax = W * (0.02 + 0.96 * hash(i * 3.1 + rnd));
      var len = H * (0.05 + 0.62 * Math.pow(hash(i * 5.7 + rnd), 1.5));
      var r = u * (0.4 + 0.95 * hash(i * 7.3 + rnd));
      // Gia tốc rơi riêng cho từng ngôi. Ngưỡng cố ý thấp hơn gia tốc của khung ảnh: sao là thứ
      // trôi lửng lơ trên nền, rơi nhanh quá thì nhìn gấp gáp. 0,22 lần là buông rất nhẹ, 0,84 lần là nhanh.
      var g = GRAV * (0.22 + 0.62 * hash(i * 4.9 + rnd));

      var hang = hangLen(tt, len, u * 1.2, g);
      var ang = swing(tt, i * 1.7 + round, 1);
      var sx = ax + Math.sin(ang) * hang.y;
      var twinkle = Math.pow(Math.abs(Math.sin(wall * (0.7 + hash(i * 13.7) * 0.9) + i)), 3);
      // hiện ra tức thì lúc buông, tan dần trong 1,2 giây cuối vòng đời
      var alpha = Math.min(1, tt / 0.12) * Math.min(1, (live - tt) / 1.2);
      rope(ctx, R, ax, 0, sx, hang.y, hang.taut, alpha * 0.72);
      drawStar(ctx, R, sx, hang.y, r, ang * 1.4, twinkle, alpha);
    }
  }

  // ── Nền ─────────────────────────────────────────────────────────────────
  function buildSky(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, W * 0.3, H);
    sky.addColorStop(0, '#040814');
    sky.addColorStop(0.45, '#0a1430');
    sky.addColorStop(0.75, '#112045');
    sky.addColorStop(1, '#060c1c');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // dải ngân hà mờ vắt chéo
    g.save();
    g.translate(W * 0.5, H * 0.6);
    g.rotate(-0.42);
    var mw = Math.hypot(W, H) * 1.2;
    var milky = g.createLinearGradient(0, -mw * 0.12, 0, mw * 0.12);
    milky.addColorStop(0, 'rgba(120, 160, 240, 0)');
    milky.addColorStop(0.5, 'rgba(150, 180, 250, .1)');
    milky.addColorStop(1, 'rgba(120, 160, 240, 0)');
    g.fillStyle = milky;
    g.fillRect(-mw / 2, -mw * 0.12, mw, mw * 0.24);
    g.restore();

    var stars = R.count(R.preview ? 320 : 620);
    for (var i = 0; i < stars; i++) {
      g.globalAlpha = 0.18 + 0.72 * hash(i * 5.3);
      g.fillStyle = hash(i * 7.9) < 0.18 ? '#cfe0ff' : '#ffffff';
      g.beginPath();
      g.arc(hash(i * 3.1) * W, hash(i * 9.7) * H, Math.max(0.5, R.u * 0.075 * (0.4 + hash(i * 11.3))), 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  /**
   * Sao băng lao chéo xuống. Hai chỗ trước đây làm sai, nay tính lại cho đúng:
   *   - đường bay gần như NẰM NGANG (đi 1,25 bề ngang mà chỉ hạ 0,3 chiều cao) -> nay dốc 33-52 độ;
   *   - đuôi vẽ theo một hướng cố định, không khớp hướng bay -> nay lấy thẳng vector bay rồi dựng
   *     ngược lại, nên đuôi luôn nằm đúng sau đầu sao dù bay theo góc nào.
   * Đuôi thon dần thành mũi nhọn chứ không phải một vạch dày đều.
   */
  function shootingStar(ctx, R, wall) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var cycle = 9;
    var k = (wall % cycle) / cycle;
    if (k > 0.24) {
      return;
    }
    var p = k / 0.24;
    var fade = Math.sin(p * Math.PI);
    var round = Math.floor(wall / cycle);

    // Hướng bay: chếch xuống bên trái, dốc 33-52 độ so với phương ngang
    var phi = 0.58 + 0.33 * hash(round * 3.7);
    var dx = -Math.cos(phi);
    var dy = Math.sin(phi);
    var travel = Math.hypot(W, H) * 1.25;
    var sx = W * (0.5 + 0.62 * hash(round * 5.3));
    var sy = -H * (0.08 + 0.12 * hash(round * 7.9));
    var x = sx + dx * travel * p;
    var y = sy + dy * travel * p;

    var len = u * (26 + 12 * hash(round * 11.3));
    var tx = x - dx * len;                 // đuôi nằm NGƯỢC hướng bay
    var ty = y - dy * len;
    var nx = -dy;                          // pháp tuyến của đường bay
    var ny = dx;
    var hw = u * 0.52;                     // nửa bề rộng ở sát đầu sao

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // Đuôi vẽ hai lớp: lớp ngoài rộng và mờ cho quầng sáng, lớp trong hẹp và rực cho lõi vệt.
    // Một lớp thôi thì hoặc quá mảnh không nhìn ra, hoặc dày bè trông như vạch kẻ.
    [[hw * 2.6, 0.3, '190, 218, 255'], [hw, 0.95, '255, 255, 255']].forEach(function (lay) {
      var g = ctx.createLinearGradient(x, y, tx, ty);
      g.addColorStop(0, 'rgba(' + lay[2] + ', ' + (lay[1] * fade).toFixed(3) + ')');
      g.addColorStop(0.3, 'rgba(' + lay[2] + ', ' + (lay[1] * 0.45 * fade).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + lay[2] + ', 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + nx * lay[0], y + ny * lay[0]);
      ctx.quadraticCurveTo(x + dx * u * 0.8, y + dy * u * 0.8, x - nx * lay[0], y - ny * lay[0]);
      ctx.lineTo(tx, ty);
      ctx.closePath();
      ctx.fill();
    });

    // Đầu sao: quầng trắng đậm vẽ thẳng bằng gradient (sprite R.halo chỉ tới 55% độ đục nên nhạt quá)
    var hr = u * (3.2 + 1.4 * fade);
    var head = ctx.createRadialGradient(x, y, 0, x, y, hr);
    head.addColorStop(0, 'rgba(255, 255, 255, ' + fade.toFixed(3) + ')');
    head.addColorStop(0.2, 'rgba(236, 246, 255, ' + (0.75 * fade).toFixed(3) + ')');
    head.addColorStop(0.5, 'rgba(180, 212, 255, ' + (0.26 * fade).toFixed(3) + ')');
    head.addColorStop(1, 'rgba(150, 190, 255, 0)');
    ctx.fillStyle = head;
    ctx.beginPath();
    ctx.arc(x, y, hr, 0, TAU);
    ctx.fill();
    // hai tia chữ thập ngắn ở đầu sao cho ra chất "ngôi sao" chứ không phải viên đạn sáng
    var arm = u * (2.2 + 1.8 * fade);
    [[arm, u * 0.16], [u * 0.16, arm]].forEach(function (d, i) {
      var ga = i
        ? ctx.createLinearGradient(x, y - arm, x, y + arm)
        : ctx.createLinearGradient(x - arm, y, x + arm, y);
      ga.addColorStop(0, 'rgba(255, 255, 255, 0)');
      ga.addColorStop(0.5, 'rgba(255, 255, 255, ' + (0.8 * fade).toFixed(3) + ')');
      ga.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = ga;
      ctx.fillRect(x - d[0], y - d[1], d[0] * 2, d[1] * 2);
    });
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Chuyển cảnh: một ngôi sao sáng bừng lên giữa màn rồi toả hào quang ra xung quanh.
   * Vẽ ở lớp trên cùng (frame) nên không bị khung ảnh che.
   */
  var FLARE_IN = 0.55;    // giây ngôi sao lớn dần trước mốc đổi cảnh
  var FLARE_OUT = 1.7;    // giây sóng lan ra rồi lặng — để dài cho nhẹ nhàng

  function flarePhase(R, t) {
    var tl = R.tl;
    if (!tl || !tl.scenes || tl.scenes.length < 2) {
      return null;
    }
    for (var i = 1; i < tl.scenes.length; i++) {
      var tau = t - tl.scenes[i].start;
      if (tau > -FLARE_IN && tau < FLARE_OUT) {
        return { tau: tau, index: i };
      }
    }
    // Mốc quay vòng: hết cảnh cuối thì quay về cảnh đầu, đó cũng là một lần đổi cảnh
    var last = tl.scenes[tl.scenes.length - 1];
    var total = last.start + last.dur;
    if (t > total - FLARE_IN) {
      return { tau: t - total, index: tl.scenes.length };
    }
    return null;
  }

  /**
   * Một vòng sóng gợn như trên mặt hồ: đường tròn có bán kính nhấp nhô theo hai hàm sin
   * chồng nhau, nên mép vòng lượn mềm chứ không phải một đường tròn cứng.
   */
  function ripple(ctx, cx, cy, r, wob, phase, squash) {
    ctx.beginPath();
    for (var i = 0; i <= 72; i++) {
      var a = i / 72 * TAU;
      var rr = r * (1 + wob * (Math.sin(a * 5 + phase) * 0.6 + Math.sin(a * 3 - phase * 0.8) * 0.4));
      var x = cx + Math.cos(a) * rr;
      var y = cy + Math.sin(a) * rr * squash;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  /** Ngôi sao năm cánh có mép gợn nhẹ — thân sao cũng "thở" theo sóng */
  function softStarPath(ctx, cx, cy, r, rot, wob, phase) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = rot + i * Math.PI / 5 - Math.PI / 2;
      var rr = (i % 2 ? r * 0.44 : r) * (1 + wob * Math.sin(a * 2 + phase) * 0.5);
      var x = cx + Math.cos(a) * rr;
      var y = cy + Math.sin(a) * rr;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  /** Bông hoa năm cánh: bán kính chạy theo |cos(2,5·θ)| nên ra năm cánh liền một nét */
  function softFlowerPath(ctx, cx, cy, r, rot, wob, phase) {
    ctx.beginPath();
    for (var i = 0; i <= 120; i++) {
      var a = rot + i / 120 * TAU;
      var petal = 0.36 + 0.64 * Math.pow(Math.abs(Math.cos(2.5 * (a - rot))), 0.55);
      var rr = r * petal * (1 + wob * Math.sin(a * 3 + phase) * 0.5);
      var x = cx + Math.cos(a) * rr;
      var y = cy + Math.sin(a) * rr;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  /** Trái tim theo đường cong tim quen thuộc (x = 16sin³t), thu về bán kính r */
  function softHeartPath(ctx, cx, cy, r, rot, wob, phase) {
    var k = r / 17;
    ctx.beginPath();
    for (var i = 0; i <= 120; i++) {
      var t = i / 120 * TAU;
      var hx = 16 * Math.pow(Math.sin(t), 3);
      var hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      var w = 1 + wob * Math.sin(t * 3 + phase) * 0.5;
      var x = cx + (hx * Math.cos(rot) - hy * Math.sin(rot)) * k * w;
      var y = cy + (hx * Math.sin(rot) + hy * Math.cos(rot)) * k * w;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  /** Một vòng nhẫn: đường tròn có mép gợn nhẹ, để tô bằng nét viền */
  function softRingPath(ctx, cx, cy, r, wob, phase) {
    ctx.beginPath();
    for (var i = 0; i <= 64; i++) {
      var a = i / 64 * TAU;
      var rr = r * (1 + wob * Math.sin(a * 3 + phase) * 0.5);
      var x = cx + Math.cos(a) * rr;
      var y = cy + Math.sin(a) * rr;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  var EMBLEMS = ['star', 'ring', 'flower', 'heart'];

  /**
   * Biểu tượng giữa màn lúc chuyển cảnh: ngôi sao, đôi nhẫn cưới, bông hoa hoặc trái tim
   * (user yêu cầu 2026-09-30). Bốn hình dùng CHUNG một lối vẽ để cùng một tông: quầng sáng phía sau,
   * thân tô trắng ngả xanh bạc, viền trắng mảnh, mép gợn theo sóng, kèm một bóng lệch pha
   * như hình phản trên mặt nước.
   */
  function drawEmblem(ctx, R, kind, cx, cy, r, rot, phase, alpha) {
    if (alpha <= 0.01) {
      return;
    }
    var wob = 0.045;
    ctx.save();
    ctx.globalAlpha = alpha;

    // quầng sát thân
    ctx.globalCompositeOperation = 'lighter';
    var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.6);
    glow.addColorStop(0, 'rgba(255, 255, 255, .5)');
    glow.addColorStop(0.35, 'rgba(206, 230, 255, .22)');
    glow.addColorStop(1, 'rgba(160, 200, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.6, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    var body = ctx.createRadialGradient(cx, cy - r * 0.18, 0, cx, cy, r);
    body.addColorStop(0, '#ffffff');
    body.addColorStop(0.5, '#eef5ff');
    body.addColorStop(1, '#c2d8f5');

    if (kind === 'ring') {
      // Đôi nhẫn lồng nhau: vẽ bằng NÉT VIỀN nên nhẫn rỗng ruột như nhẫn thật
      var rad = r * 0.6;
      var off = r * 0.42;
      ctx.lineWidth = Math.max(1.5, r * 0.15);
      ctx.strokeStyle = body;
      [[-off, 0.02], [off, -0.02]].forEach(function (d, i) {
        softRingPath(ctx, cx + d[0], cy + r * 0.06, rad, wob, phase + i * 1.7);
        ctx.stroke();
      });
      // viên đá trên nhẫn trái
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      var gx = cx - off;
      var gy = cy + r * 0.06 - rad;
      ctx.moveTo(gx, gy - r * 0.2);
      ctx.lineTo(gx + r * 0.13, gy);
      ctx.lineTo(gx, gy + r * 0.2);
      ctx.lineTo(gx - r * 0.13, gy);
      ctx.closePath();
      ctx.fill();
    } else {
      if (kind === 'flower') {
        softFlowerPath(ctx, cx, cy, r, rot, wob, phase);
      } else if (kind === 'heart') {
        softHeartPath(ctx, cx, cy, r * 0.95, Math.sin(phase * 0.35) * 0.06, wob, phase);
      } else {
        softStarPath(ctx, cx, cy, r, rot, wob, phase);
      }
      ctx.fillStyle = body;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, .9)';
      ctx.lineWidth = Math.max(1, r * 0.05);
      ctx.stroke();
      if (kind === 'flower') {
        // nhuỵ hoa
        ctx.fillStyle = 'rgba(255, 255, 255, .95)';
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.2, 0, TAU);
        ctx.fill();
      }
    }

    // bóng lệch pha một nhịp, như hình phản trên mặt nước đang gợn
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.3;
    ctx.strokeStyle = 'rgba(200, 226, 255, .8)';
    ctx.lineWidth = Math.max(1, r * 0.035);
    if (kind === 'ring') {
      softRingPath(ctx, cx, cy + r * 0.06, r * 0.98, wob * 1.6, phase + 1.6);
    } else if (kind === 'flower') {
      softFlowerPath(ctx, cx, cy, r * 1.14, rot - 0.06, wob * 1.6, phase + 1.6);
    } else if (kind === 'heart') {
      softHeartPath(ctx, cx, cy, r * 1.1, Math.sin(phase * 0.35) * 0.06 - 0.04, wob * 1.6, phase + 1.6);
    } else {
      softStarPath(ctx, cx, cy, r * 1.16, rot - 0.08, wob * 1.6, phase + 1.6);
    }
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Chuyển cảnh: một NGÔI SAO NĂM CÁNH sáng lên giữa màn, mặt sao khẽ rung, và từ nó lan ra
   * những vòng sóng mềm như gợn trên mặt hồ (user yêu cầu 2026-09-30 — bản trước là tia chói
   * kiểu loé ống kính, gắt quá).
   * Vẽ ở lớp trên cùng (frame) nên không bị khung ảnh che.
   */
  function sceneFlare(ctx, R, t, wall) {
    var ph = flarePhase(R, t);
    if (ph === null) {
      return;
    }
    var tau = ph.tau;
    // Bốn biểu tượng luân phiên theo thứ tự cảnh, không bốc ngẫu nhiên — xem hết một vòng slide
    // là gặp đủ cả bốn, và xem lại lần nữa vẫn đúng thứ tự ấy.
    var kind = EMBLEMS[ph.index % EMBLEMS.length];
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var cx = W / 2;
    var cy = H * (R.portrait ? 0.46 : 0.48);
    var up = clamp01((tau + FLARE_IN) / FLARE_IN);
    var out = tau <= 0 ? 1 : 1 - clamp01(tau / FLARE_OUT);
    var k = smooth(up) * smooth(out);
    if (k <= 0.004) {
      return;
    }
    var far = Math.max(W, H);
    var wave = clamp01(tau / FLARE_OUT);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // quầng sáng mềm quanh sao
    var gw = far * (0.3 + 0.36 * wave);
    ctx.globalAlpha = k * 0.5;
    ctx.drawImage(R.halo, cx - gw / 2, cy - gw / 2, gw, gw);

    // ba vòng sóng lan ra, vòng sau đi chậm hơn và mảnh hơn
    for (var i = 0; i < 3; i++) {
      var rp = clamp01((tau - i * 0.22) / FLARE_OUT);
      if (rp <= 0) {
        continue;
      }
      var rr = far * (0.045 + rp * (0.5 - i * 0.07));
      ctx.globalAlpha = k * (1 - rp) * (0.42 - i * 0.09);
      ctx.strokeStyle = 'rgba(214, 234, 255, .95)';
      ctx.lineWidth = Math.max(1, u * (0.26 - i * 0.06) * (1 - rp * 0.6));
      // mặt sóng nhấp nhô dần khi lan ra xa, như vòng gợn loang trên mặt nước
      ripple(ctx, cx, cy, rr, 0.012 + rp * 0.03, wall * 1.6 + i * 1.3, 0.97);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // ── Biểu tượng ở giữa: sao / nhẫn / hoa / trái tim ───────────────
    var breath = 1 + Math.sin(wall * 2.6) * 0.03;          // khẽ phập phồng
    drawEmblem(ctx, R, kind, cx, cy, u * (1.4 + 5 * k) * breath, wall * 0.16,
      wall * 2.2, Math.min(1, k * 1.25));
  }

  // ── Khung ảnh treo dây ──────────────────────────────────────────────────
  /**
   * Một khung ảnh treo dây. Đây là chỗ gom toàn bộ chuyển động của mẫu:
   *   vào cảnh → buông rơi, dây giật nảy lên xuống, rồi đung đưa
   *   hết cảnh  → dây thu lại, khung bị kéo vụt lên khỏi khung hình
   */
  function hungPhoto(ctx, R, slot, ax, restLen, w, h, opt) {
    opt = opt || {};
    var u = R.u;
    var lt = opt.lt;
    var dur = opt.dur;
    var delay = opt.delay || 0;
    var out = leave(lt, dur, 0.75);
    var tt = lt - delay;
    // Treo thành chuỗi: neo có thể là đáy của khung phía trên (đang đung đưa) thay vì mép trên màn hình
    var from = opt.from;
    var ax0 = from ? from.x : ax;
    var ay0 = from ? from.y : 0;
    var hang = hangLen(tt, restLen, h * 0.5 + u * 1.5);
    var ang = swing(tt, (slot.index + 1) * 1.7, opt.sway == null ? 1 : opt.sway) + (from ? from.ang : 0);
    // Kéo lên lúc hết cảnh: dây thu nhanh dần, khung bay khỏi mép trên
    var pull = (1 - out) * (restLen + h + R.H * 0.35);
    var len = Math.max(0, hang.y - easeIn(1 - out) * pull * 1.15);
    var cx = ax0 + Math.sin(ang) * len;
    var cy = ay0 + Math.cos(ang) * len;
    var alpha = Math.min(1, Math.max(0, tt / 0.18)) * Math.min(1, out * 3);
    var top = { x: cx - Math.sin(ang) * h * 0.5, y: cy - Math.cos(ang) * h * 0.5 };
    if (alpha <= 0.01) {
      return { cx: cx, cy: cy, ang: ang, h: h, alpha: 0 };
    }
    rope(ctx, R, ax0, ay0, top.x, top.y - u * 1.2, hang.taut, alpha * 0.85);
    // Móc treo: một ngôi sao nhỏ ngay trên khung
    drawStar(ctx, R, top.x, top.y - u * 1.2, u * 0.62, ang * 1.6,
      Math.pow(Math.abs(Math.sin(lt * 1.4 + slot.index)), 3), alpha);
    K.drawPrint(ctx, R, {
      cx: cx,
      cy: cy,
      w: w,
      h: h,
      rot: ang * 0.85,
      alpha: alpha,
      slot: slot,
      polaroid: false,
      kb: K.kenBurns(slot.index + (opt.seed || 0), lt, dur, 0.06)
    });
    return { cx: cx, cy: cy, ang: ang, h: h, alpha: alpha };
  }

  /** Điểm buộc dây cho khung treo bên dưới: đáy khung này, đã tính cả góc lắc */
  function hookUnder(hit, u) {
    return {
      x: hit.cx + Math.sin(hit.ang) * (hit.h * 0.5 + u * 0.4),
      y: hit.cy + Math.cos(hit.ang) * (hit.h * 0.5 + u * 0.4),
      ang: hit.ang
    };
  }

  /** Chiều dài dây để tâm khung ảnh rơi đúng chỗ muốn (dây buộc vào tâm khung) */
  function lenFor(R, centerY) {
    return Math.max(R.u * 4, centerY);
  }

  // ── Bố cục ảnh ──────────────────────────────────────────────────────────
  var LAYOUTS = {
    /* MỘT KHUNG LỚN TREO GIỮA, HAI CHÙM SAO TREO HAI BÊN */
    'den-sao': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.85 : 1.45), W * (P ? 0.76 : 0.5), H * (P ? 0.46 : 0.54));
      hungPhoto(ctx, R, slot, W / 2, lenFor(R, H * (P ? 0.46 : 0.48)), box.w, box.h,
        { lt: lt, dur: dur, delay: 0.05 });

      // hai chùm sao nhỏ treo hai bên, rơi sau khung một nhịp
      var out = leave(lt, dur, 0.7);
      [[0.13, 0.33], [0.87, 0.45], [0.2, 0.62], [0.8, 0.28]].forEach(function (p, i) {
        var ax = W * p[0];
        var rest = H * p[1];
        var tt = lt - 0.35 - i * 0.16;
        var hang = hangLen(tt, rest, u * 1.5);
        var ang = swing(tt, i * 2.1, 1);
        var sx = ax + Math.sin(ang) * hang.y;
        var sy = Math.cos(ang) * hang.y;
        var a = Math.min(1, Math.max(0, tt / 0.2)) * out;
        rope(ctx, R, ax, 0, sx, sy, hang.taut, a * 0.7);
        drawStar(ctx, R, sx, sy, u * (0.85 + 0.35 * hash(i * 3.3)), ang * 1.5,
          Math.pow(Math.abs(Math.sin(lt * 1.6 + i * 2)), 3), a);
      });

      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.4, 1.1) * out;
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 4.4 : 4), gradient: true, maxWidth: W * 0.82 });
        K.put(ctx, cap, W / 2, H * (P ? 0.84 : 0.86), en, (1 - en) * u * 1.2);
      }
    },

    /* KHUNG TRÒN TREO, VÒNG SAO NHỎ XOAY QUANH */
    'vong-sao': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var out = leave(lt, dur, 0.75);
      var rad = Math.min(W, H) * (P ? 0.3 : 0.27);
      var rest = H * (P ? 0.44 : 0.47);
      var hang = hangLen(lt - 0.05, rest, rad + u * 2);
      var ang = swing(lt - 0.05, 3.1, 1);
      var pull = (1 - out) * (rest + rad + H * 0.35);
      var len = Math.max(0, hang.y - easeIn(1 - out) * pull * 1.15);
      var cx = W / 2 + Math.sin(ang) * len;
      var cy = Math.cos(ang) * len;
      var a = Math.min(1, Math.max(0, lt / 0.18)) * Math.min(1, out * 3);
      if (a <= 0.01) {
        return;
      }
      rope(ctx, R, W / 2, 0, cx, cy - rad - u * 1.2, hang.taut, a * 0.85);

      ctx.save();
      ctx.globalAlpha = a;
      var gw = rad * 3;
      ctx.globalAlpha = a * 0.55;
      ctx.drawImage(R.halo, cx - gw / 2, cy - gw / 2, gw, gw);
      ctx.globalAlpha = a;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, TAU);
      ctx.clip();
      var img = R.image(slot.file);
      if (img) {
        K.drawCover(ctx, img, cx - rad, cy - rad, rad * 2, rad * 2, K.kenBurns(slot.index, lt, dur, 0.07));
      } else {
        K.drawBlank(ctx, R, cx - rad, cy - rad, rad * 2, rad * 2, slot);
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(232, 242, 255, .9)';
      ctx.lineWidth = Math.max(1.4, u * 0.18);
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, TAU);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;

      // vòng sao nhỏ xoay quanh khung
      var ring = enter(lt, 0.5, 1.2) * out;
      for (var i = 0; i < 9; i++) {
        var aa = lt * 0.34 + i * TAU / 9;
        var rr = rad * 1.26;
        drawStar(ctx, R, cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr * 0.96,
          u * (0.75 + 0.4 * hash(i * 4.1)), aa,
          Math.pow(Math.abs(Math.sin(lt * 2 + i * 1.6)), 3), ring * 0.95);
      }
    },

    /* HAI KHUNG TREO LỆCH CAO THẤP */
    'doi-treo': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var bw = W * (P ? 0.58 : 0.29);
      var bh = bw * (P ? 0.76 : 0.98);
      // Khổ dọc hai khung nằm cùng một cột: khung dưới phải treo vào ĐÁY khung trên,
      // không thì sợi dây của nó cắm thẳng qua giữa khung trên.
      var first = null;
      s.slots.forEach(function (slot, i) {
        var ax = P ? W * 0.5 : W * (i ? 0.7 : 0.3);
        if (P && i === 1 && first) {
          hungPhoto(ctx, R, slot, ax, H * 0.19, bw, bh,
            { lt: lt, dur: dur, delay: 0.27, seed: 2, from: hookUnder(first, R.u) });
          return;
        }
        var rest = P ? H * 0.28 : H * (i ? 0.56 : 0.42);
        var hit = hungPhoto(ctx, R, slot, ax, lenFor(R, rest), bw, bh,
          { lt: lt, dur: dur, delay: 0.05 + i * 0.22, seed: i * 2 });
        if (i === 0) {
          first = hit;
        }
      });
    },

    /* BA KHUNG TREO SO LE (khổ dọc: một chuỗi zigzag) */
    'ba-treo': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;

      if (P) {
        // Khổ dọc hẹp: ba khung xếp hai cột kiểu gì cũng chạm mép nhau khi lắc.
        // Treo thành một chuỗi zigzag — khung sau móc vào đáy khung trước, lệch sang bên kia.
        var bwP = W * 0.42;
        var bhP = bwP * 1.04;
        var linkP = bhP * 0.66;   // dài hơn nửa khung -> hai khung liền nhau không chạm
        var prev = null;
        s.slots.forEach(function (slot, i) {
          if (i === 0) {
            prev = hungPhoto(ctx, R, slot, W * 0.38, lenFor(R, H * 0.22), bwP, bhP,
              { lt: lt, dur: dur, delay: 0.05 });
            return;
          }
          if (!prev || prev.alpha <= 0) {
            return;
          }
          var hook = hookUnder(prev, u);
          prev = hungPhoto(ctx, R, slot, 0, linkP, bwP, bhP, {
            lt: lt, dur: dur, delay: 0.05 + i * 0.18, seed: i * 3, sway: 0.8,
            from: { x: hook.x + (i % 2 ? 1 : -1) * W * 0.24, y: hook.y, ang: hook.ang }
          });
        });
        return;
      }

      var bw = W * 0.215;
      var bh = bw * 1.06;
      s.slots.forEach(function (slot, i) {
        var ax = W * (0.22 + 0.28 * i);
        var rest = H * (i === 1 ? 0.6 : 0.42);
        hungPhoto(ctx, R, slot, ax, lenFor(R, rest), bw, bh,
          { lt: lt, dur: dur, delay: 0.05 + i * 0.18, seed: i * 3 });
      });
    },

    /* BỐN KHUNG, HAI HÀNG LỆCH NHAU */
    'bon-treo': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var bw = W * (P ? 0.36 : 0.185);
      var bh = bw * 1.04;
      // Khổ ngang bốn khung nằm bốn cột khác nhau nên treo thẳng từ mép màn được.
      // Khổ dọc chỉ có hai cột, hàng dưới nằm ngay dưới hàng trên -> phải treo thành chuỗi,
      // không thì dây của khung hàng dưới đâm xuyên qua khung hàng trên.
      var head = [];
      s.slots.forEach(function (slot, i) {
        var col = i % 2;
        var row = i < 2 ? 0 : 1;
        var ax = P ? W * (col ? 0.73 : 0.27) : W * (0.155 + 0.23 * i);
        if (P && row === 1 && head[col] && head[col].alpha > 0) {
          hungPhoto(ctx, R, slot, ax, H * 0.19, bw, bh,
            { lt: lt, dur: dur, delay: 0.05 + i * 0.15, seed: i * 4, sway: 0.75,
              from: hookUnder(head[col], R.u) });
          return;
        }
        var rest = P ? H * 0.27 : H * (col ? 0.62 : 0.37);
        head[col] = hungPhoto(ctx, R, slot, ax, lenFor(R, rest), bw, bh,
          { lt: lt, dur: dur, delay: 0.05 + i * 0.15, seed: i * 4 });
      });
    },

    /* MỘT KHUNG LỚN + BỐN KHUNG NHỎ HAI BÊN (khổ dọc: treo thành cây, khung lớn trên cùng) */
    'nam-treo': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var big = s.slots[0];

      if (P) {
        // Khổ dọc chỉ rộng 0,72 lần chiều cao: xếp khung lớn với hai khung nhỏ trên cùng một hàng
        // là chồng lên nhau. Treo thành cây: khung lớn trên cùng, hai nhánh rẽ, mỗi nhánh nối thêm một khung.
        var bwP = W * 0.5;
        var root = hungPhoto(ctx, R, big, W / 2, lenFor(R, H * 0.26), bwP, bwP * 0.84,
          { lt: lt, dur: dur, delay: 0.05 });
        var swP = W * 0.33;
        var branch = [];
        s.slots.slice(1, 3).forEach(function (slot, i) {
          var hook = hookUnder(root, u);
          branch[i] = hungPhoto(ctx, R, slot, 0, H * 0.13, swP, swP * 1.02, {
            lt: lt, dur: dur, delay: 0.26 + i * 0.12, seed: i * 5, sway: 0.8,
            from: { x: hook.x + (i ? 1 : -1) * W * 0.19, y: hook.y, ang: hook.ang }
          });
        });
        s.slots.slice(3, 5).forEach(function (slot, i) {
          if (!branch[i] || branch[i].alpha <= 0) {
            return;
          }
          hungPhoto(ctx, R, slot, 0, H * 0.14, swP, swP * 1.02, {
            lt: lt, dur: dur, delay: 0.46 + i * 0.12, seed: (i + 2) * 5, sway: 0.7,
            from: hookUnder(branch[i], u)
          });
        });
        return;
      }

      var bw = W * 0.29;
      var bh = bw;
      hungPhoto(ctx, R, big, W / 2, lenFor(R, H * 0.44), bw, bh, { lt: lt, dur: dur, delay: 0.05 });
      var sw = W * 0.155;
      var sh = sw * 1.04;
      var spots = [[0.13, 0.26], [0.87, 0.26], [0.13, 0.66], [0.87, 0.66]];
      // Hai ô sau nằm ngay dưới hai ô đầu cùng một cột -> treo vào đáy khung trên cùng bên
      var upper = [];
      s.slots.slice(1).forEach(function (slot, i) {
        var p = spots[i] || spots[0];
        if (i >= 2 && upper[i - 2] && upper[i - 2].alpha > 0) {
          hungPhoto(ctx, R, slot, W * p[0], H * 0.24, sw, sh,
            { lt: lt, dur: dur, delay: 0.3 + i * 0.1, seed: i * 5, from: hookUnder(upper[i - 2], u) });
          return;
        }
        upper[i] = hungPhoto(ctx, R, slot, W * p[0], lenFor(R, H * p[1]), sw, sh,
          { lt: lt, dur: dur, delay: 0.24 + i * 0.13, seed: i * 5 });
      });
    },

    /* SÁU KHUNG TREO THÀNH HAI HÀNG */
    'sau-treo': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var cols = P ? 2 : 3;
      var bw = W * (P ? 0.34 : 0.185);
      var bh = bw * 0.96;
      // Mỗi cột là một CHUỖI: khung hàng dưới treo vào đáy khung hàng trên cùng cột.
      // Treo cả hai từ mép màn thì dây của khung dưới đâm xuyên qua khung trên.
      var head = [];
      s.slots.forEach(function (slot, i) {
        var col = i % cols;
        var row = Math.floor(i / cols);
        var ax = W * ((col + 0.5) / cols);
        if (row > 0 && head[col] && head[col].alpha > 0) {
          head[col] = hungPhoto(ctx, R, slot, ax, H * (P ? 0.155 : 0.26), bw, bh,
            { lt: lt, dur: dur, delay: 0.05 + i * 0.11, seed: i * 6, sway: 0.7,
              from: hookUnder(head[col], R.u) });
          return;
        }
        head[col] = hungPhoto(ctx, R, slot, ax, lenFor(R, H * (P ? 0.2 : 0.28)), bw, bh,
          { lt: lt, dur: dur, delay: 0.05 + i * 0.11, seed: i * 6, sway: 0.85 });
      });
    }
  };

  K.define('sao-treo', {
    ink: '#f2f7ff',
    inkSoft: '#c8d8f2',
    accent: '#bcd6ff',
    accentDeep: '#8fb4e8',
    line: '188, 214, 255',
    metal: [[0, '#ffffff'], [0.42, '#eaf4ff'], [0.6, '#ffffff'], [0.82, '#cadeff'], [1, '#f4f9ff']],
    shine: '235, 245, 255',
    textGlow: 'rgba(150, 190, 255, .7)',
    textHalo: 'rgba(4, 8, 22, .95)',
    paper: '#f6faff',
    paperStroke: 'rgba(200, 224, 255, .7)',
    printRadius: 0.5,
    blank: '#122045',
    blankLine: '188, 214, 255',
    blankText: '236, 244, 255',
    blankLabel: '190, 210, 240',
    shadow: 'rgba(2, 5, 16, .7)',
    shadowAlpha: 0.45,
    portraitShadowAlpha: 0.5,
    mark: 'star',
    portrait: 'circle',
    vignette: '3, 6, 18',
    wash: '6, 12, 30',

    layouts: LAYOUTS,

    setup: function (R) {
      R.halo = K.radialSprite(256, [[0, 'rgba(255, 255, 255, .55)'], [0.18, 'rgba(198, 222, 255, .3)'],
        [0.5, 'rgba(150, 190, 255, .09)'], [1, 'rgba(150, 190, 255, 0)']]);
    },

    layout: function (R) {
      R.skyBg = buildSky(R);
    },

    background: function (ctx, R, wall, t) {
      ctx.drawImage(R.skyBg, 0, 0);
      shootingStar(ctx, R, wall);
      hangingStars(ctx, R, wall);
      // frame() chỉ nhận `wall`, mà hào quang lại phải biết thời điểm trong VÒNG CHIẾU để bám
      // đúng mốc đổi cảnh -> cất lại ở đây, chỗ duy nhất nhận được cả hai.
      R.sceneT = t;
      R.wallT = wall;
    },

    frame: function (ctx, R) {
      ctx.drawImage(R.vignette, 0, 0);
      sceneFlare(ctx, R, R.sceneT || 0, R.wallT || 0);
    }
  });
})(window);
