/*
 * Mẫu slide ảnh "Album kỷ niệm" — ảnh và chữ nằm trên trang của một CUỐN ALBUM mở trên bàn gỗ: bìa da nâu có đường chỉ
 * khâu, giấy ngà có vân, mép giấy xếp lớp, bóng gáy sách vắt qua trang, ruy băng đánh dấu trang và số trang viết tay.
 * Ảnh dán bằng GÓC DÁN ở bốn góc như album thật (printDecor).
 * Mỗi lần sang cảnh mới: LẬT MỘT TRANG (user yêu cầu 2026-09-23 — chậm, cong và mềm như giấy thật). Tờ giấy quay quanh
 * gáy và CONG theo một cung: mép ngoài trễ hơn chân gáy (curl lớn nhất ở giữa vòng lật), vẽ bằng 44 dải dọc đặt dọc cung
 * đó, mỗi dải có sáng tối riêng theo góc nghiêng nên thấy độ cong. Mặt trước tờ giấy là ẢNH CHỤP LẠI nội dung trang cũ
 * (captureFor) nên lật giống album thật; nội dung cảnh mới CHỈ HIỆN SAU KHI LẬT XONG (cảnh được vẽ với đồng hồ lùi đúng
 * bằng thời gian lật). Khung dọc: album một trang, tờ giấy lật quanh gáy bên trái.
 * Mọi cảnh của photo-kit được vẽ gọn trong lòng trang (inPage) nên ảnh / chữ luôn nằm trên giấy.
 * Nền còn có bụi sáng ấm bay lơ lửng trong luồng đèn vàng.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var FLIP = 2.1;    // giây lật một trang (chậm + mềm)
  var STRIPS = 96;   // số dải dọc tối đa để bẻ cong tờ giấy (ít lại khi tờ giấy gần dựng đứng -> không thành sọc)
  var CURL = 1.3;    // độ cong lớn nhất của tờ giấy (radian, giữa vòng lật)
  var IDS = ['opening', 'couple', 'storyTitle', 'story', 'segment', 'date', 'family', 'thanks'];

  // ── Hình vẽ sẵn ────────────────────────────────────────────────────────────

  /** Bàn gỗ ấm: vân gỗ ngang + quầng đèn vàng phía trên */
  function buildDesk(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#4a3220');
    g.addColorStop(0.5, '#3a2516');
    g.addColorStop(1, '#241509');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    // vân gỗ
    x.lineCap = 'round';
    for (var i = 0; i < 90; i++) {
      var y = K.hash(i * 3.7) * H;
      var a = 0.03 + 0.05 * K.hash(i * 9.1);
      x.strokeStyle = K.hash(i * 5.3) < 0.5 ? 'rgba(255, 220, 170, ' + a + ')' : 'rgba(20, 10, 4, ' + (a * 2) + ')';
      x.lineWidth = u * (0.1 + 0.5 * K.hash(i * 7.7));
      x.beginPath();
      x.moveTo(-u, y);
      for (var k = 0; k <= 6; k++) x.lineTo(W * k / 6, y + Math.sin(k * 1.7 + i) * u * 0.5);
      x.stroke();
    }
    // quầng đèn ấm từ phía trên
    var lamp = x.createRadialGradient(W * 0.5, -H * 0.15, 0, W * 0.5, -H * 0.15, Math.hypot(W, H) * 0.95);
    lamp.addColorStop(0, 'rgba(255, 206, 140, 0.3)');
    lamp.addColorStop(0.5, 'rgba(255, 190, 120, 0.09)');
    lamp.addColorStop(1, 'rgba(255, 180, 110, 0)');
    x.fillStyle = lamp;
    x.fillRect(0, 0, W, H);
    var vig = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.62);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
    x.fillStyle = vig;
    x.fillRect(0, 0, W, H);
    return c;
  }

  /** Giấy ngà có vân + ố nhẹ (dùng cho trang album và tờ giấy đang lật) */
  function buildPaper(w, h, u, seed) {
    var c = K.makeCanvas(w, h);
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#fdf8ec');
    g.addColorStop(0.5, '#f8f1e0');
    g.addColorStop(1, '#f2e8d4');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    // ố giấy + vân
    for (var i = 0; i < 26; i++) {
      var sx = K.hash(i * 3.1 + seed) * w;
      var sy = K.hash(i * 5.7 + seed) * h;
      var r = u * (2 + 9 * K.hash(i * 7.3 + seed));
      var sg = x.createRadialGradient(sx, sy, 0, sx, sy, r);
      sg.addColorStop(0, 'rgba(206, 178, 132, 0.09)');
      sg.addColorStop(1, 'rgba(206, 178, 132, 0)');
      x.fillStyle = sg;
      x.fillRect(sx - r, sy - r, r * 2, r * 2);
    }
    x.globalAlpha = 0.5;
    x.drawImage(K.paperNoise(), 0, 0, w, h);
    x.globalAlpha = 1;
    return c;
  }

  /** Cuốn album mở: bìa da, đường chỉ khâu, mép giấy xếp lớp, hai trang giấy (khung dọc: một trang) */
  function buildBook(R, g) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var x = c.getContext('2d');
    // bìa da
    var cover = x.createLinearGradient(g.x0, g.y0, g.x1, g.y1);
    cover.addColorStop(0, '#6d3b28');
    cover.addColorStop(0.5, '#53291a');
    cover.addColorStop(1, '#3d1d12');
    x.fillStyle = cover;
    K.roundRectPath(x, g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, u * 1.2);
    x.fill();
    // bóng đổ của cuốn album lên bàn
    x.save();
    x.globalCompositeOperation = 'destination-over';
    x.fillStyle = 'rgba(0, 0, 0, 0.45)';
    K.roundRectPath(x, g.x0 - u * 0.8, g.y0 + u * 0.8, g.x1 - g.x0 + u * 1.6, g.y1 - g.y0 + u * 1.6, u * 2);
    x.filter = 'blur(' + (u * 1.2) + 'px)';
    x.fill();
    x.filter = 'none';
    x.restore();
    // đường chỉ khâu trên bìa
    x.strokeStyle = 'rgba(244, 216, 168, 0.4)';
    x.lineWidth = Math.max(1, u * 0.09);
    x.setLineDash([u * 0.5, u * 0.45]);
    K.roundRectPath(x, g.x0 + u * 0.55, g.y0 + u * 0.55, g.x1 - g.x0 - u * 1.1, g.y1 - g.y0 - u * 1.1, u * 0.9);
    x.stroke();
    x.setLineDash([]);
    // mép giấy xếp lớp quanh trang
    for (var e = 0; e < 5; e++) {
      x.fillStyle = e % 2 ? 'rgba(232, 220, 196, 0.9)' : 'rgba(208, 192, 162, 0.9)';
      var o = (5 - e) * u * 0.16;
      x.fillRect(g.px0 - o, g.py0 - o, g.px1 - g.px0 + o * 2, g.py1 - g.py0 + o * 2);
    }
    // trang giấy
    var paper = buildPaper(Math.round(g.px1 - g.px0), Math.round(g.py1 - g.py0), u, 3);
    x.drawImage(paper, g.px0, g.py0);
    // bóng cong ở mép trên / dưới trang cho ra khối giấy
    var top = x.createLinearGradient(0, g.py0, 0, g.py0 + u * 3);
    top.addColorStop(0, 'rgba(120, 96, 62, 0.28)');
    top.addColorStop(1, 'rgba(120, 96, 62, 0)');
    x.fillStyle = top;
    x.fillRect(g.px0, g.py0, g.px1 - g.px0, u * 3);
    var bot = x.createLinearGradient(0, g.py1, 0, g.py1 - u * 3);
    bot.addColorStop(0, 'rgba(120, 96, 62, 0.3)');
    bot.addColorStop(1, 'rgba(120, 96, 62, 0)');
    x.fillStyle = bot;
    x.fillRect(g.px0, g.py1 - u * 3, g.px1 - g.px0, u * 3);
    return c;
  }

  /** Tờ giấy đang lật: giấy ngà + khung chỉ mảnh và trái tim nhỏ ở giữa (mặt sau trang album) */
  function buildFlipPage(R, g) {
    var u = R.u;
    var w = Math.round(g.pageW);
    var h = Math.round(g.py1 - g.py0);
    var c = K.makeCanvas(w, h);
    var x = c.getContext('2d');
    x.drawImage(buildPaper(w, h, u, 11), 0, 0);
    x.strokeStyle = 'rgba(150, 120, 88, 0.4)';
    x.lineWidth = Math.max(1, u * 0.07);
    x.strokeRect(u * 2.2, u * 2.2, w - u * 4.4, h - u * 4.4);
    x.globalAlpha = 0.5;
    K.heartPath(x, w / 2, h / 2, u * 3.4, u * 3);
    x.fillStyle = 'rgba(176, 130, 92, 0.5)';
    x.fill();
    x.globalAlpha = 1;
    return c;
  }

  // ── Bố cục cuốn album theo khung hình ─────────────────────────────────────

  function geom(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var g = {};
    var cb = u * 1.5;                       // bề dày bìa lộ ra quanh trang
    if (R.portrait) {
      g.x0 = W * 0.03;
      g.x1 = W * 0.97;
      g.y0 = H * 0.065;
      g.y1 = H * 0.935;
      g.px0 = g.x0 + cb * 2.2;              // gáy nằm bên trái: bìa dày hơn
      g.px1 = g.x1 - cb;
      g.py0 = g.y0 + cb;
      g.py1 = g.y1 - cb;
      g.spine = g.px0;
      g.pageW = g.px1 - g.px0;
      g.pad = [u * 3.5, u * 3, u * 3, u * 3];   // trái, trên, phải, dưới
    } else {
      g.x0 = W * 0.035;
      g.x1 = W * 0.965;
      g.y0 = H * 0.05;
      g.y1 = H * 0.95;
      g.px0 = g.x0 + cb;
      g.px1 = g.x1 - cb;
      g.py0 = g.y0 + cb;
      g.py1 = g.y1 - cb;
      g.spine = (g.px0 + g.px1) / 2;
      g.pageW = (g.px1 - g.px0) / 2;
      g.pad = [u * 3, u * 2.8, u * 3, u * 3];
    }
    g.area = {
      x: g.px0 + g.pad[0],
      y: g.py0 + g.pad[1],
      w: g.px1 - g.px0 - g.pad[0] - g.pad[2],
      h: g.py1 - g.py0 - g.pad[1] - g.pad[3]
    };
    return g;
  }

  /** Hệ số nén chiều cao của từng cảnh trong lòng trang (lời cảm ơn xếp theo u nên phải nén cho chữ ký khỏi rơi ra) */
  function heightK(id) {
    return id === 'thanks' ? 0.86 : 1;
  }

  /** Vẽ một cảnh của photo-kit gọn trong lòng trang album (dùng cho cả lúc chiếu và lúc chụp lại trang cũ) */
  function drawScene(ctx, R, scene, lt, dur) {
    var W = R.W;
    var H = R.H;
    var P = R.portrait;
    var a = R.book.area;
    var s = scene;
    if (scene.id === 'thanks') {
      // bỏ ảnh bìa mờ + lớp phủ: trên giấy ngà chúng thành một mảng sáng lạ giữa trang
      s = {};
      for (var key in scene) s[key] = scene[key];
      s.cover = null;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(a.x - R.u, a.y - R.u, a.w + R.u * 2, a.h + R.u * 2);
    ctx.clip();
    ctx.translate(a.x, a.y);
    R.W = a.w;
    R.H = a.h * heightK(scene.id);
    R.portrait = R.H > a.w * 1.1;
    try {
      K.SCENES[scene.id](ctx, R, s, lt, dur);
    } finally {
      R.W = W;
      R.H = H;
      R.portrait = P;
      ctx.restore();
    }
  }

  var SCENES = {};
  IDS.forEach(function (id) {
    SCENES[id] = function (ctx, R, s, lt, dur) {
      var f = flipState(R);
      // đang lật trang: nội dung cảnh mới chưa hiện (trang cũ nằm trên tờ giấy đang lật — frame() vẽ)
      if (f && f.on) return;
      // cảnh có lật ở đầu: lùi đồng hồ đúng bằng thời gian lật -> ảnh hiện ra sau khi trang đã hạ xuống
      if (f && f.flips) {
        lt -= FLIP;
        dur -= FLIP;
        if (lt <= 0) return;
      }
      drawScene(ctx, R, s, lt, dur);
    };
  });

  // ── Lật trang ─────────────────────────────────────────────────────────────

  /** Cảnh đang chiếu + thời điểm trong cảnh (photo-kit chỉ đưa `t`, `wall` vào background nên lưu lại ở R.nowT / R.wallNow) */
  function sceneAt(R) {
    var tl = R.tl;
    var t = R.nowT;
    if (!tl || !tl.scenes.length || t == null) return null;
    var i = tl.scenes.length - 1;
    while (i > 0 && t < tl.scenes[i].start) i--;
    return { i: i, lt: t - tl.scenes[i].start };
  }

  /** Trạng thái lật trang: flips = cảnh này mở đầu bằng một cú lật (lần chiếu đầu tiên của cảnh mở màn thì không lật) */
  function flipState(R) {
    var sc = sceneAt(R);
    if (!sc) return null;
    var n = R.tl.scenes.length;
    var flips = (R.wallNow == null ? 0 : R.wallNow) - sc.lt > 0.4;
    return { i: sc.i, lt: sc.lt, flips: flips, on: flips && sc.lt < FLIP, p: K.clamp01(sc.lt / FLIP), prev: (sc.i - 1 + n) % n };
  }

  /** Chụp lại nội dung cảnh cũ (lúc đã hiện đủ) để dán lên mặt trước tờ giấy đang lật + giữ trang trái trong lúc lật */
  function captureFor(R, idx) {
    var cap = R.cap;
    if (cap.idx === idx && cap.w === R.W && cap.h === R.H && cap.tl === R.tl) return;
    var g = R.book;
    var sc = R.tl.scenes[idx];
    var x = cap.full.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, R.W, R.H);
    // thời điểm "đứng yên" của cảnh cũ: đã hiện đủ và chưa bắt đầu tan
    drawScene(x, R, sc, Math.max(0.8, Math.min(sc.dur * 0.55, sc.dur - 1.6)), sc.dur);
    var f = cap.front.getContext('2d');
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, cap.front.width, cap.front.height);
    f.drawImage(R.flipPaper, 0, 0);
    f.drawImage(cap.full, R.portrait ? g.px0 : g.spine, g.py0, cap.front.width, cap.front.height, 0, 0, cap.front.width, cap.front.height);
    cap.idx = idx;
    cap.w = R.W;
    cap.h = R.H;
    cap.tl = R.tl;
    cap.ready = true;
  }

  /** Vị trí ngang / độ nhô về phía người xem của điểm cách gáy s phần trang, khi tờ giấy quay góc th và cong thêm curl */
  function arcX(th, curl, s, P) {
    return Math.abs(curl) < 1e-4 ? P * s * Math.cos(th) : P * (Math.sin(th + curl * s) - Math.sin(th)) / curl;
  }

  function arcZ(th, curl, s, P) {
    return Math.abs(curl) < 1e-4 ? P * s * Math.sin(th) : P * (Math.cos(th) - Math.cos(th + curl * s)) / curl;
  }

  /** Tô sẵn sáng - tối lên một mặt giấy: dải chuyển màu chạy dọc tờ giấy (toạ độ trên giấy nên s tăng đều -> liền mạch).
   *  Tô riêng từng dải dọc lúc vẽ sẽ để lại vệt sọc: hai dải cạnh nhau đè nhau 1 px nên mép bị tối hai lần. */
  function shadeFace(tex, out, th, curl, isBack) {
    var g = out.getContext('2d');
    var w = out.width;
    var h = out.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
    g.drawImage(tex, 0, 0, w, h);
    var S = 20;
    var dk = g.createLinearGradient(0, 0, w, 0);
    var sn = g.createLinearGradient(0, 0, w, 0);
    var sheen = 0;
    for (var k = 0; k <= S; k++) {
      var q = k / S;
      var lam = Math.abs(Math.cos(th + curl * q - 0.5));
      // dựng đứng thì tối, mặt sau tối hơn
      dk.addColorStop(q, 'rgba(64, 42, 22, ' + ((1 - lam) * (isBack ? 0.68 : 0.55)).toFixed(3) + ')');
      // mặt giấy hướng về đèn thì loé nhẹ
      var sh = !isBack && lam > 0.86 ? (lam - 0.86) * 0.75 : 0;
      if (sh > 0) sheen = 1;
      sn.addColorStop(q, 'rgba(255, 246, 224, ' + sh.toFixed(3) + ')');
    }
    g.fillStyle = dk;
    g.fillRect(0, 0, w, h);
    if (sheen) {
      g.fillStyle = sn;
      g.fillRect(0, 0, w, h);
    }
    return out;
  }

  /** Tờ giấy đang lật: quay quanh gáy + cong mềm; vẽ bằng các dải dọc đặt dọc cung cong, mỗi dải một độ sáng */
  function drawFlip(ctx, R, p) {
    var g = R.book;
    var P = g.pageW;
    var cy = (g.py0 + g.py1) / 2;
    var hgt = g.py1 - g.py0;
    var th = Math.PI * p;
    var curl = CURL * Math.pow(Math.sin(Math.PI * p), 0.8);   // phẳng ở đầu / cuối, cong nhất ở giữa vòng lật
    var lift = Math.sin(th);
    var side = Math.cos(th) >= 0 ? 1 : -1;
    // bóng tờ giấy đổ lên trang bên dưới (nhô càng cao bóng càng rộng và đậm)
    if (lift > 0.02) {
      var sw = P * (0.3 + 0.35 * lift);
      var sh = ctx.createLinearGradient(g.spine, 0, g.spine + side * sw, 0);
      sh.addColorStop(0, 'rgba(58, 38, 20, ' + (0.5 * lift).toFixed(3) + ')');
      sh.addColorStop(1, 'rgba(58, 38, 20, 0)');
      ctx.fillStyle = sh;
      ctx.fillRect(side > 0 ? g.spine : g.spine - sw, g.py0, sw, hgt);
    }
    var front = shadeFace(R.cap && R.cap.ready ? R.cap.front : R.flipPaper, R.shadeF, th, curl, false);
    var back = shadeFace(R.flipPage, R.shadeB, th, curl, true);
    var texH = front.height;
    // bề ngang tờ giấy trên màn lúc này: chia đủ nhỏ để cong mượt nhưng mỗi dải vẫn >= 3 px (nhỏ hơn thì thành sọc)
    var span = 0;
    for (var q = 0; q <= 8; q++) span += Math.abs(arcX(th, curl, (q + 1) / 8, P) - arcX(th, curl, q / 8, P));
    var n = Math.max(6, Math.min(STRIPS, Math.round(span / 3)));
    for (var i = 0; i < n; i++) {
      var s0 = i / n;
      var s1 = (i + 1) / n;
      var am = th + curl * (s0 + s1) / 2;
      var faceFront = Math.cos(am) >= 0;
      var tex = faceFront ? front : back;
      var texW = tex.width;
      var sx = s0 * texW;
      var sw2 = (s1 - s0) * texW;
      var xa = g.spine + arcX(th, curl, s0, P);
      var xb = g.spine + arcX(th, curl, s1, P);
      var sc = (xb - xa) / sw2;
      if (!isFinite(sc) || Math.abs(sc) < 1e-4) continue;
      var zm = arcZ(th, curl, (s0 + s1) / 2, P) / P;
      var d = 1 + 0.26 * zm;              // nhô về phía người xem -> cao hơn (thấy mép trên / dưới cong)
      var tilt = -0.07 * zm;              // hơi nghiêng: góc giấy vểnh lên như trang sách thật
      ctx.save();
      ctx.transform(sc, tilt, 0, d, xa - sc * sx, cy - texH * d / 2 - tilt * sx);
      ctx.drawImage(tex, sx, 0, sw2 + 1, texH, sx, 0, sw2 + 1, texH);
      ctx.restore();
    }
    // mép ngoài tờ giấy: một vạch sáng mảnh cho thấy bề dày
    var ex = g.spine + arcX(th, curl, 1, P);
    var ez = 1 + 0.26 * arcZ(th, curl, 1, P) / P;
    ctx.strokeStyle = 'rgba(255, 246, 226, 0.7)';
    ctx.lineWidth = Math.max(1, R.u * 0.07);
    ctx.beginPath();
    ctx.moveTo(ex, cy - hgt * ez / 2);
    ctx.lineTo(ex, cy + hgt * ez / 2);
    ctx.stroke();
  }

  /** Ruy băng đánh dấu trang: nằm DƯỚI trang giấy, chỉ ló ra ở nửa dưới rồi thõng xuống ngoài mép album (vẽ ở nền, và
   *  bắt đầu ngay dưới vùng nội dung — chạy suốt từ mép trên thì nó cắt ngang tên và ảnh giữa trang) */
  function drawRibbon(ctx, R) {
    var g = R.book;
    var u = R.u;
    var rx = R.portrait ? g.spine + u * 2.6 : g.spine + u * 1.6;
    var top = g.area.y + g.area.h - u * 0.5;   // ngay dưới vùng nội dung -> không bao giờ cắt ngang chữ / ảnh
    var ribbon = ctx.createLinearGradient(rx - u, 0, rx + u, 0);
    ribbon.addColorStop(0, '#8d2f3c');
    ribbon.addColorStop(0.5, '#c4576a');
    ribbon.addColorStop(1, '#7c2634');
    ctx.save();
    ctx.fillStyle = 'rgba(60, 30, 16, 0.35)';
    ctx.fillRect(rx - u * 0.45, top, u * 1.5, g.y1 - top + u * 3);
    ctx.fillStyle = ribbon;
    ctx.beginPath();
    ctx.moveTo(rx - u * 0.55, top);
    ctx.lineTo(rx + u * 0.55, top);
    ctx.lineTo(rx + u * 0.75, g.y1 + u * 3.4);
    ctx.lineTo(rx, g.y1 + u * 2.2);
    ctx.lineTo(rx - u * 0.75, g.y1 + u * 3.4);
    ctx.closePath();
    ctx.fill();
    // mép trên ruy băng mờ dần như chui vào dưới trang giấy
    var fade = ctx.createLinearGradient(0, top, 0, top + u * 2.2);
    fade.addColorStop(0, 'rgba(250, 244, 232, 0.95)');
    fade.addColorStop(1, 'rgba(250, 244, 232, 0)');
    ctx.fillStyle = fade;
    ctx.fillRect(rx - u, top, u * 2, u * 2.2);
    ctx.restore();
  }

  K.define('album-ky-niem', {
    ink: '#3b2b20',
    inkSoft: '#6d5540',
    accent: '#b0724a',
    accentDeep: '#8a5433',
    line: '150, 120, 88',
    metal: [[0, '#7b5334'], [0.45, '#4a3120'], [0.62, '#8a5c38'], [1, '#5c3c26']],
    shine: '255, 236, 200',
    paper: '#fffdf7',
    paperStroke: 'rgba(150, 120, 88, .35)',
    blank: '#efe6d4',
    blankLine: '150, 120, 88',
    blankText: '90, 70, 50',
    blankLabel: '120, 95, 70',
    shadow: 'rgba(70, 48, 26, .5)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.45,
    mark: 'heart',
    portrait: 'rect',
    vignette: '90, 64, 36',
    wash: '253, 248, 236',

    scenes: SCENES,

    layouts: {
      // "Ảnh tràn màn hình" trong album = một tấm ảnh lớn dán giữa trang: ảnh tràn kín sẽ làm chữ nâu đậm của mẫu
      // (ink tối vì nền là giấy ngà) không đọc được trên ảnh
      full: function (ctx, R, s, lt, dur) {
        var slot = s.slots[0];
        var box = K.fit(K.aspectFor(slot.photo, R.portrait ? 0.85 : 1.45), R.W * 0.92, R.H * 0.88);
        var e = K.enter(lt, 0.1, 1.4);
        var out = K.leave(lt, dur, 1);
        K.drawPrint(ctx, R, {
          cx: R.W / 2, cy: R.H / 2, w: box.w, h: box.h,
          rot: (K.hash(slot.index + 3) - 0.5) * 0.03,
          scale: K.lerp(0.95, 1, e), alpha: Math.min(1, e * 1.3) * out,
          slot: slot, kb: K.kenBurns(slot.index, lt, dur, 0.08)
        });
      }
    },

    /** Góc dán ảnh ở bốn góc như album dán tay */
    printDecor: function (ctx, R, x, y, w, h, b) {
      var s = Math.max(R.u * 1.2, b * 2.6);
      ctx.save();
      ctx.fillStyle = 'rgba(58, 40, 24, 0.82)';
      [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(c[0], c[1] + c[3] * s);
        ctx.lineTo(c[0] + c[2] * s, c[1]);
        ctx.lineTo(c[0], c[1]);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    },

    layout: function (R) {
      var g = R.book = geom(R);
      R.desk = buildDesk(R);
      R.bookImg = buildBook(R, g);
      R.flipPage = buildFlipPage(R, g);
      R.flipPaper = buildPaper(Math.round(g.pageW), Math.round(g.py1 - g.py0), R.u, 5);   // mặt trước: giấy trơn + nội dung cũ
      R.shadeF = K.makeCanvas(Math.round(g.pageW), Math.round(g.py1 - g.py0));
      R.shadeB = K.makeCanvas(Math.round(g.pageW), Math.round(g.py1 - g.py0));
      R.cap = {
        full: K.makeCanvas(R.W, R.H),
        front: K.makeCanvas(Math.round(g.pageW), Math.round(g.py1 - g.py0)),
        idx: -1, w: 0, h: 0, tl: null, ready: false
      };
      R.motes = [];
      var n = R.count(Math.round((R.portrait ? 26 : 36) * (R.preview ? 0.6 : 1)));
      for (var i = 0; i < n; i++) {
        R.motes.push({
          x: K.hash(i * 3.1) * R.W,
          y: K.hash(i * 5.7) * R.H,
          r: R.u * (0.12 + 0.5 * Math.pow(K.hash(i * 7.9), 2)),
          v: R.u * (0.25 + 0.9 * K.hash(i * 9.3)),
          sway: R.u * (1 + 3 * K.hash(i * 11.7)),
          ph: K.hash(i * 13.1) * TAU
        });
      }
      R.mote = K.radialSprite(48, [[0, 'rgba(255, 238, 200, 0.9)'], [0.4, 'rgba(255, 216, 150, 0.4)'], [1, 'rgba(255, 200, 120, 0)']]);
    },

    background: function (ctx, R, wall, t) {
      // photo-kit chỉ đưa `t` + `wall` vào background; lớp trên (frame) và các cảnh cần để biết đang ở giây thứ mấy
      R.nowT = t;
      R.wallNow = wall;
      ctx.drawImage(R.desk, 0, 0);
      // bụi sáng ấm bay lơ lửng trong luồng đèn
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < R.motes.length; i++) {
        var m = R.motes[i];
        var y = (m.y - wall * m.v) % (R.H + R.u * 6);
        if (y < -R.u * 3) y += R.H + R.u * 6;
        var x = m.x + Math.sin(wall * 0.4 + m.ph) * m.sway;
        ctx.globalAlpha = 0.25 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(wall * 1.1 + m.ph), 2);
        ctx.drawImage(R.mote, x - m.r * 3, y - m.r * 3, m.r * 6, m.r * 6);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(R.bookImg, 0, 0);
      drawRibbon(ctx, R);
    },

    frame: function (ctx, R, wall) {
      var g = R.book;
      var u = R.u;
      var h = g.py1 - g.py0;
      ctx.save();
      // đang lật: trang bên kia vẫn là nội dung CŨ cho tới khi tờ giấy hạ xuống che (cảnh mới chưa vẽ gì)
      var fl = flipState(R);
      if (fl && fl.on) {
        captureFor(R, fl.prev);
        if (!R.portrait) ctx.drawImage(R.cap.full, g.px0, g.py0, g.spine - g.px0, h, g.px0, g.py0, g.spine - g.px0, h);
      }
      // bóng gáy sách vắt qua nội dung (ảnh nằm vắt qua khe như album thật)
      var gut = ctx.createLinearGradient(g.spine - u * 4, 0, g.spine + u * 4, 0);
      if (R.portrait) {
        gut = ctx.createLinearGradient(g.spine - u * 1.5, 0, g.spine + u * 5, 0);
        gut.addColorStop(0, 'rgba(60, 40, 22, 0.55)');
        gut.addColorStop(0.35, 'rgba(60, 40, 22, 0.3)');
        gut.addColorStop(1, 'rgba(60, 40, 22, 0)');
        ctx.fillStyle = gut;
        ctx.fillRect(g.spine - u * 1.5, g.py0, u * 6.5, h);
      } else {
        gut.addColorStop(0, 'rgba(60, 40, 22, 0)');
        gut.addColorStop(0.45, 'rgba(60, 40, 22, 0.42)');
        gut.addColorStop(0.5, 'rgba(46, 30, 16, 0.5)');
        gut.addColorStop(0.55, 'rgba(60, 40, 22, 0.42)');
        gut.addColorStop(1, 'rgba(60, 40, 22, 0)');
        ctx.fillStyle = gut;
        ctx.fillRect(g.spine - u * 4, g.py0, u * 8, h);
      }
      // số trang viết tay ở góc dưới (đang lật thì vẫn là số trang cũ — trang mới chưa hạ xuống)
      var f = flipState(R);
      if (f) {
        var page = (f.on ? f.prev : f.i) * 2 + 1;
        var num = R.text({ text: String(page), font: R.fonts.body, size: u * 1.5, weight: 500, color: 'rgba(120, 95, 70, .85)' });
        K.put(ctx, num, R.portrait ? g.px1 - u * 3 : g.px0 + u * 4, g.py1 - u * 1.6, 0.9);
        if (!R.portrait) {
          var num2 = R.text({ text: String(page + 1), font: R.fonts.body, size: u * 1.5, weight: 500, color: 'rgba(120, 95, 70, .85)' });
          K.put(ctx, num2, g.px1 - u * 4, g.py1 - u * 1.6, 0.9);
        }
        ctx.globalAlpha = 1;
        if (f.on) drawFlip(ctx, R, K.easeInOut(f.p));
      }
      ctx.restore();
    }
  });
})(window);
