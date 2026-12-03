/*
 * BỘ VẼ BƯỚM KHÔNG GIAN dùng chung (2026-10-25, mẫu "Bướm Ngân Hà" — ngan-ha-buom).
 *
 * Dáng bướm 3 chiều + 4 kiểu cánh lấy từ mẫu "Đêm trăng bên hồ" (templates/ho-trang/effect.js — mẫu ấy giữ nguyên
 * bản riêng của nó, không đổi theo tệp này). Khác ở chỗ:
 *   - cánh tô MÀU VŨ TRỤ (tím hồng / lam tím / hồng sữa): lòng cánh chuyển màu từ gốc ra mép, rắc sao li ti bên
 *     trong, viền sáng phát quang;
 *   - nhịp vỗ cánh như bướm thật: ĐẬP XUỐNG NHANH (~40% chu kỳ) rồi NÂNG LÊN CHẬM, thân nhún lên lúc đập xuống
 *     (flapAt / bobAt) — vỗ đều kiểu sin trông như đồ chơi lên dây cót.
 *
 * window.SlideButterfly = {
 *   sprites()                                   -> bộ ảnh cánh / thân / quầng (dựng một lần, dùng cho mọi canvas)
 *   frameOf(vx, vy, vz, bank, face, upright)    -> hệ trục 3 chiều của con bướm theo hướng bay
 *   draw(ctx, b, x, y, size, fr, flap, alpha)   -> vẽ một con; b = { color: 0..2, shape: 0..3 }
 *   flapAt(pha), bobAt(pha)                     -> góc vỗ cánh / độ nhún thân theo pha (số vòng vỗ, không cần bọc)
 *   spark()                                     -> đốm sáng nhỏ cho vệt bụi phấn
 *   PALETTES, SHAPES
 * }
 */
(function (root) {
  'use strict';

  var TAU = Math.PI * 2;

  /* Ba sắc cánh. a = màu ở GỐC cánh, b = màu ở MÉP cánh. */
  var PALETTES = [
    { line: 'rgba(255, 238, 255, 0.96)', a: [255, 128, 214], b: [148, 112, 255], glow: 'rgba(226, 140, 255, 0.62)' },
    { line: 'rgba(236, 244, 255, 0.96)', a: [120, 196, 255], b: [196, 130, 255], glow: 'rgba(150, 190, 255, 0.6)' },
    { line: 'rgba(255, 246, 252, 0.96)', a: [255, 196, 232], b: [255, 128, 196], glow: 'rgba(255, 168, 224, 0.58)' }
  ];

  /* 4 kiểu cánh — chép từ ho-trang (toạ độ chuẩn hoá: x theo bề ngang ảnh, y tính từ bản lề, âm = về phía đầu). */
  var SHAPES = [
    {
      fore: [['M', 0.04, 0], ['C', 0.28, -0.22, 0.58, -0.4, 0.9, -0.52], ['C', 0.99, -0.55, 1, -0.43, 0.95, -0.34], ['C', 0.84, -0.13, 0.62, 0.01, 0.4, 0.05], ['C', 0.26, 0.06, 0.13, 0.04, 0.04, 0]],
      hind: [['M', 0.04, 0.03], ['C', 0.16, 0.1, 0.42, 0.14, 0.56, 0.26], ['C', 0.66, 0.36, 0.6, 0.5, 0.44, 0.52], ['C', 0.28, 0.54, 0.1, 0.32, 0.04, 0.03]],
      centers: [[0.6, -0.26], [0.34, 0.29]],
      veins: [[0.5, -0.5], [0.78, -0.46], [0.88, -0.26], [0.45, 0.4], [0.52, 0.22]],
      dots: [[0.88, -0.34, 0.028], [0.76, -0.5, 0.022], [0.48, 0.44, 0.026], [0.3, 0.3, 0.02]]
    },
    {
      fore: [['M', 0.04, 0], ['C', 0.3, -0.26, 0.62, -0.46, 0.94, -0.6], ['C', 0.99, -0.6, 0.98, -0.5, 0.92, -0.4], ['C', 0.8, -0.22, 0.6, -0.1, 0.38, -0.02], ['C', 0.24, 0, 0.12, 0, 0.04, 0]],
      hind: [['M', 0.04, 0.03], ['C', 0.14, 0.1, 0.34, 0.14, 0.45, 0.24], ['C', 0.54, 0.33, 0.48, 0.46, 0.34, 0.46], ['C', 0.22, 0.46, 0.09, 0.28, 0.04, 0.03]],
      centers: [[0.62, -0.28], [0.27, 0.26]],
      veins: [[0.52, -0.52], [0.8, -0.48], [0.84, -0.3], [0.34, 0.36], [0.42, 0.2]],
      dots: [[0.84, -0.46, 0.02], [0.66, -0.54, 0.016], [0.36, 0.38, 0.018]]
    },
    {
      fore: [['M', 0.04, 0], ['C', 0.3, -0.2, 0.6, -0.36, 0.88, -0.48], ['C', 0.97, -0.52, 0.99, -0.4, 0.93, -0.3], ['C', 0.82, -0.11, 0.6, 0.02, 0.38, 0.05], ['C', 0.25, 0.06, 0.13, 0.04, 0.04, 0]],
      hind: [['M', 0.04, 0.03], ['C', 0.16, 0.1, 0.38, 0.14, 0.5, 0.24], ['C', 0.58, 0.32, 0.56, 0.4, 0.48, 0.42],
        ['C', 0.5, 0.54, 0.44, 0.66, 0.34, 0.73], ['C', 0.34, 0.6, 0.32, 0.5, 0.28, 0.44],
        ['C', 0.18, 0.36, 0.08, 0.22, 0.04, 0.03]],
      centers: [[0.6, -0.24], [0.3, 0.26]],
      veins: [[0.56, -0.46], [0.82, -0.42], [0.86, -0.22], [0.4, 0.34], [0.46, 0.2]],
      dots: [[0.36, 0.66, 0.02], [0.88, -0.32, 0.024], [0.62, -0.5, 0.018]]
    },
    {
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

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  function rgba(c, a) {
    return 'rgba(' + c[0] + ', ' + c[1] + ', ' + c[2] + ', ' + a + ')';
  }

  function withAlpha(color, a) {
    var parts = color.slice(color.indexOf('(') + 1, color.lastIndexOf(')')).split(',');
    return 'rgba(' + parts[0] + ',' + parts[1] + ',' + parts[2] + ', ' + a + ')';
  }

  /** Số ngẫu nhiên CỐ ĐỊNH (cùng hạt giống ra cùng dãy) — ảnh cánh phải giống hệt nhau giữa màn chiếu và video. */
  function rng(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Một bên cánh: bản lề ở cạnh trái ảnh để vỗ cánh; trả kèm vị trí bản lề trong ảnh. */
  function buildWing(v, shape, seed) {
    var W = 200;
    var H = 292;
    var m = 140;
    var hx = 8;
    var c = makeCanvas(W, H);
    var x = c.getContext('2d');
    var rand = rng(seed);

    function path(cmds, k, cx, cy) {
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

    // lòng cánh: màu gốc -> màu mép, trong mờ như kính màu
    wings.forEach(function (cmds, i) {
      path(cmds, 1, ctr[i][0], ctr[i][1]);
      var g = x.createRadialGradient(hx, m, 0, hx, m, W * 0.98);
      g.addColorStop(0, rgba(v.a, 0.62));
      g.addColorStop(0.45, rgba(v.a, 0.4));
      g.addColorStop(0.8, rgba(v.b, 0.34));
      g.addColorStop(1, rgba(v.b, 0.5));
      x.fillStyle = g;
      x.fill();
    });

    // sao li ti trong lòng cánh — "bướm không gian": cánh như một mảnh trời sao
    x.save();
    path(wings[0], 1, ctr[0][0], ctr[0][1]);
    x.clip();
    for (var s = 0; s < 70; s++) {
      x.fillStyle = 'rgba(255, 255, 255, ' + (0.25 + rand() * 0.7).toFixed(2) + ')';
      var sr = 0.6 + Math.pow(rand(), 3) * 2.2;
      x.beginPath();
      x.arc(hx + rand() * W, m - rand() * W * 0.6, sr, 0, TAU);
      x.fill();
    }
    x.restore();
    x.save();
    path(wings[1], 1, ctr[1][0], ctr[1][1]);
    x.clip();
    for (s = 0; s < 40; s++) {
      x.fillStyle = 'rgba(255, 255, 255, ' + (0.25 + rand() * 0.7).toFixed(2) + ')';
      x.beginPath();
      x.arc(hx + rand() * W * 0.7, m + rand() * W * 0.7, 0.6 + Math.pow(rand(), 3) * 2, 0, TAU);
      x.fill();
    }
    x.restore();

    // viền phát quang (shadowBlur nướng vào ảnh nên lúc chạy không tốn gì)
    x.shadowColor = v.glow;
    x.shadowBlur = 12;
    x.strokeStyle = v.line;
    x.lineJoin = 'round';
    x.lineCap = 'round';
    x.lineWidth = 3;
    wings.forEach(function (cmds, i) {
      path(cmds, 1, ctr[i][0], ctr[i][1]);
      x.stroke();
    });
    // viền trong song song mép cánh
    x.shadowBlur = 5;
    x.lineWidth = 1.2;
    x.globalAlpha = 0.4;
    wings.forEach(function (cmds, i) {
      path(cmds, 0.74, ctr[i][0], ctr[i][1]);
      x.stroke();
    });
    // gân cánh
    x.shadowBlur = 3;
    x.lineWidth = 1;
    x.globalAlpha = 0.3;
    shape.veins.forEach(function (d) {
      x.beginPath();
      x.moveTo(hx + 2, m + (d[1] > 0 ? 3 : 0));
      x.quadraticCurveTo(W * d[0] * 0.45, m + W * d[1] * 0.3, W * d[0], m + W * d[1]);
      x.stroke();
    });
    // chấm sáng trên cánh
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

  /** Thân + râu dài, đầu râu có chấm sáng. */
  function buildBody(v) {
    var W = 96;
    var H = 128;
    var mid = W / 2;
    var c = makeCanvas(W, H);
    var x = c.getContext('2d');
    x.lineCap = 'round';
    x.shadowColor = v.glow;
    x.shadowBlur = 8;
    x.strokeStyle = v.line;
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(mid, H * 0.3);
    x.quadraticCurveTo(mid + 1.5, H * 0.56, mid, H * 0.82);
    x.stroke();
    x.lineWidth = 1.8;
    x.beginPath();
    x.moveTo(mid - 1, H * 0.31);
    x.bezierCurveTo(W * 0.34, H * 0.2, W * 0.16, H * 0.14, W * 0.06, H * 0.03);
    x.moveTo(mid + 1, H * 0.31);
    x.bezierCurveTo(W * 0.66, H * 0.2, W * 0.84, H * 0.14, W * 0.94, H * 0.03);
    x.stroke();
    x.shadowBlur = 6;
    x.fillStyle = v.line;
    [[0.06, 0.03], [0.94, 0.03]].forEach(function (d) {
      x.beginPath();
      x.arc(W * d[0], H * d[1], 2.1, 0, TAU);
      x.fill();
    });
    x.shadowBlur = 0;
    return { img: c, hx: mid, hy: H * 0.36 };
  }

  function glowSprite(color, r) {
    var c = makeCanvas(r * 2, r * 2);
    var x = c.getContext('2d');
    var g = x.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, color);
    g.addColorStop(0.35, withAlpha(color, 0.18));
    g.addColorStop(1, withAlpha(color, 0));
    x.fillStyle = g;
    x.fillRect(0, 0, r * 2, r * 2);
    return c;
  }

  var bo = null;
  function sprites() {
    if (bo) return bo;
    var sp = makeCanvas(64, 64);
    var sx = sp.getContext('2d');
    var g = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.3, 'rgba(255, 220, 250, 0.55)');
    g.addColorStop(1, 'rgba(220, 170, 255, 0)');
    sx.fillStyle = g;
    sx.fillRect(0, 0, 64, 64);
    bo = {
      wings: SHAPES.map(function (shape, si) {
        return PALETTES.map(function (v, vi) { return buildWing(v, shape, 101 + si * 17 + vi * 5); });
      }),
      bodies: PALETTES.map(buildBody),
      glows: PALETTES.map(function (v) { return glowSprite(v.glow, 96); }),
      spark: sp
    };
    return bo;
  }

  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }

  function norm(a) {
    var l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  /** Hệ trục 3 chiều theo hướng bay (xem ho-trang/effect.js frameOf — cùng công thức). */
  function frameOf(vx, vy, vz, bank, face, upright) {
    var v = norm([vx, vy, vz || 0]);
    if (upright) {
      v = norm([v[0] * (1 - upright), v[1] * (1 - upright) - upright, v[2] * (1 - upright * 0.5)]);
    }
    var ref = Math.abs(v[1]) > 0.94 ? [0, 0, 1] : [0, -1, 0];
    var u = norm(cross(v, ref));
    var n = cross(u, v);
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

  function smooth(k) {
    k = k < 0 ? 0 : k > 1 ? 1 : k;
    return k * k * (3 - 2 * k);
  }

  /**
   * Góc vỗ cánh (radian, 0 = xoè phẳng, dương = cánh gập lên) theo PHA đếm bằng số vòng vỗ.
   * Bướm thật ĐẬP XUỐNG NHANH rồi NÂNG LÊN CHẬM: 40% chu kỳ đi từ gập (1,2) xuống quá phẳng (-0,4), 60% còn lại
   * nâng lên. Vỗ đều theo sin thì trông như đồ chơi lên dây cót.
   */
  function flapAt(pha) {
    var p = pha - Math.floor(pha);
    if (p < 0.4) return 1.2 - 1.6 * smooth(p / 0.4);
    return -0.4 + 1.6 * smooth((p - 0.4) / 0.6);
  }

  /** Thân nhún theo nhịp cánh: đập xuống thì thân bật lên (âm = lên trên màn), nâng cánh thì thân chùng xuống. */
  function bobAt(pha) {
    var p = pha - Math.floor(pha);
    return p < 0.4 ? -Math.sin(Math.PI * p / 0.4) : Math.sin(Math.PI * (p - 0.4) / 0.6) * 0.6;
  }

  /**
   * Vẽ 1 con bướm: mỗi cánh là ảnh "dán" lên mặt phẳng cánh trong không gian rồi chiếu xuống màn, nên cánh tự co
   * lại khi nhìn nghiêng. size ~ nửa sải cánh / 2 (giống ho-trang: sải cánh ≈ 4,2 × size).
   */
  function draw(ctx, b, x, y, size, fr, flap, alpha) {
    if (alpha <= 0.01 || size <= 0.2) return;
    var S = sprites();
    var wing = S.wings[b.shape || 0][b.color || 0];
    var body = S.bodies[b.color || 0];
    var sc = size / 95;
    var cf = Math.cos(flap);
    var sf = Math.sin(flap);
    var u = fr.u;
    var v = fr.v;
    var n = fr.n;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var span = size * 2.2;
    ctx.globalAlpha = alpha * 0.4;
    ctx.drawImage(S.glows[b.color || 0], x - span, y - span, span * 2, span * 2);
    var sides = [-1, 1];
    var depth = [-cf * u[2] + sf * n[2], cf * u[2] + sf * n[2]];
    if (depth[0] > depth[1]) sides = [1, -1];
    for (var i = 0; i < 2; i++) {
      var sd = sides[i];
      var ax = (u[0] * sd * cf + n[0] * sf) * sc;
      var ay = (u[1] * sd * cf + n[1] * sf) * sc;
      var az = u[2] * sd * cf + n[2] * sf;
      ctx.globalAlpha = alpha * (az < 0 ? 0.74 : 1);
      ctx.save();
      ctx.transform(ax, ay, -v[0] * sc, -v[1] * sc, x, y);
      ctx.drawImage(wing.img, -wing.hx, -wing.hy);
      ctx.restore();
    }
    ctx.globalAlpha = alpha * 0.95;
    ctx.save();
    ctx.transform(u[0] * sc, u[1] * sc, -v[0] * sc, -v[1] * sc, x, y);
    ctx.drawImage(body.img, -body.hx, -body.hy);
    ctx.restore();
    ctx.restore();
  }

  root.SlideButterfly = {
    PALETTES: PALETTES,
    SHAPES: SHAPES,
    sprites: sprites,
    frameOf: frameOf,
    flapAt: flapAt,
    bobAt: bobAt,
    draw: draw,
    spark: function () { return sprites().spark; }
  };
})(window);
