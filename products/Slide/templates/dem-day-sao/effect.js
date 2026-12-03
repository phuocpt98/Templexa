/*
 * Mẫu "Đêm đầy sao" — theo bức tranh "The Starry Night" (Vincent van Gogh, 1889): bầu trời vẽ bằng hàng nghìn nét cọ
 * dày chảy theo một trường xoáy (hai vòng xoáy quấn vào nhau — đôi uyên ương), các ngôi sao có quầng vòng tròn nét cọ,
 * trăng lưỡi liềm mà quầng sáng là HAI CHIẾC NHẪN CƯỚI lồng vào nhau, cây bách đen như ngọn lửa, ngôi làng có nhà thờ tháp
 * nhọn với cửa sổ vàng, và đôi cô dâu chú rể nắm tay trên đồi (khăn voan bay theo gió).
 * Chuyển động: nét cọ trên trời trôi theo dòng xoáy, quầng sao xoay + nhấp nháy, hai chiếc nhẫn quay ngược chiều, cây bách
 * đung đưa như lửa, cửa sổ lập loè, khăn voan bay.
 * Mở màn: bức tranh "được vẽ ra" — nét cọ xoáy dần ra từ tâm xoáy, sao bật sáng lần lượt, cây bách mọc lên, đèn trong làng
 * sáng dần từng ô cửa.
 * Mỗi lần đổi cảnh: chuông nhà thờ ngân thành những vòng sóng vàng, đàn bồ câu bay lên từ tháp chuông, một sao chổi bay vẽ
 * nên trái tim bằng nét cọ vàng quanh vòng xoáy, sao và nhẫn bừng sáng.
 * Chữ ở chỗ trời thưa nét (khớp template.css): khung ngang chữ ở phần phải, khung dọc chữ giữa màn lệch xuống 4u — nét cọ
 * sau chữ tối + dịu đi (textMask), không có sao / vòng xoáy.
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính từ t nên xuất video được.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var DROP = 1.4;    // giây; chữ cảnh mới hiện ở 72% quãng này
  var TAU = Math.PI * 2;
  var BELL = 2.2;    // giây sóng chuông lan hết
  var DOVE = 3.4;    // giây bồ câu bay khuất
  var COMET = 2.6;   // giây sao chổi vẽ xong trái tim
  var HEART = 2.4;   // giây trái tim mờ dần sau khi vẽ xong

  // tối -> sáng: xanh đêm, lam, cô-ban, lam nhạt, ngọc, trắng xanh
  var SKY = ['#0a1747', '#11286f', '#193a8f', '#2651ad', '#3669bf', '#5389cc', '#7aabd6', '#a6d0da', '#d6ebe6'];
  // cây bách: 6 màu tối (thân) + 3 màu sáng hơn cho mép lưỡi lửa
  var CYP = ['#050b0a', '#0a1512', '#101f18', '#172a1f', '#13232d', '#1f301d', '#2a4230', '#34472a', '#243a44'];
  var HILL = ['#0c1b42', '#122957', '#1a386c', '#23477a', '#193342', '#2b4c68'];

  function easeOut(k) {
    k = E.clamp01(k);
    return 1 - (1 - k) * (1 - k) * (1 - k);
  }

  function easeInOut(k) {
    k = E.clamp01(k);
    return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  }

  /** bật ra có nảy nhẹ (sao hiện lúc mở màn) */
  function easeBack(k) {
    k = E.clamp01(k);
    var c = 1.8;
    return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
  }

  /** Bố cục: vùng chữ, vòng xoáy, trăng, sao, cây bách, nhà thờ, đôi uyên ương, trái tim sao chổi */
  function geom(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = { w: w, h: h };
    if (s.portrait) {
      g.tx = w / 2;
      g.ty = h / 2 + u * 4;
      g.trx = w * 0.56;
      g.tRy = u * 23;
      g.vort = [{ x: w * 0.33, y: h * 0.19, r: w * 0.2, s: 2.7, dir: -1 }, { x: w * 0.67, y: h * 0.115, r: w * 0.13, s: 2.3, dir: 1 }];
      g.moon = { x: w * 0.85, y: h * 0.07, r: w * 0.05 };
      g.stars = [[0.1, 0.06, 0.8], [0.3, 0.04, 0.65], [0.52, 0.05, 0.75], [0.9, 0.19, 0.75], [0.08, 0.28, 0.85], [0.58, 0.27, 0.8], [0.88, 0.31, 0.65], [0.3, 0.31, 0.7]];
      g.ridge = [0.79, 0.018, 0.012];
      g.cyp = { x: w * 0.1, top: h * 0.66, wid: w * 0.17 };
      g.church = { x: w * 0.64, top: h * 0.735, wid: w * 0.07 };
      g.village = [0.22, 1.02];
      g.couple = { x: w * 0.34, base: h * 0.975, hgt: h * 0.115 };
      // mẫu slide ảnh (photo-templates/dem-day-sao) đặt chữ cao hơn -> truyền opts.heartY / heartSize để trái tim lên cao, nhỏ lại
      var ho = s.opts || {};
      g.heart = { x: w * 0.47, y: h * (ho.heartY || 0.19), size: w * (ho.heartSize || 0.3) };
      g.doveDir = 1;
    } else {
      g.tx = w * 0.69;
      g.ty = h * 0.46;
      g.trx = w * 0.29;
      g.tRy = h * 0.36;
      g.vort = [{ x: w * 0.26, y: h * 0.36, r: w * 0.12, s: 2.8, dir: -1 }, { x: w * 0.43, y: h * 0.21, r: w * 0.08, s: 2.3, dir: 1 }];
      g.moon = { x: w * 0.9, y: h * 0.14, r: h * 0.055 };
      g.stars = [[0.06, 0.3, 1], [0.14, 0.09, 0.85], [0.29, 0.1, 1], [0.42, 0.055, 0.8], [0.56, 0.07, 0.9], [0.7, 0.05, 0.75], [0.36, 0.56, 0.85], [0.07, 0.56, 0.7]];
      g.ridge = [0.73, 0.022, 0.014];
      g.cyp = { x: w * 0.1, top: h * 0.08, wid: w * 0.11 };
      g.church = { x: w * 0.41, top: h * 0.6, wid: h * 0.07 };
      g.village = [0.25, 1.02];
      g.couple = { x: w * 0.245, base: h * 0.968, hgt: h * 0.2 };
      g.heart = { x: w * 0.27, y: h * 0.34, size: h * 0.27 };
      g.doveDir = -1;
    }
    return g;
  }

  /** đường sống đồi xa (y) tại x */
  function ridge(g, x) {
    var k = x / g.w;
    return g.h * (g.ridge[0] - g.ridge[1] * Math.sin(k * 5.2 + 0.6) + g.ridge[2] * Math.sin(k * 13 + 2.1));
  }

  /** 1 ở giữa vùng chữ, 0 ngoài vùng */
  function textMask(g, x, y) {
    var dx = (x - g.tx) / g.trx;
    var dy = (y - g.ty) / g.tRy;
    var d = dx * dx + dy * dy;
    return d >= 1 ? 0 : 1 - d;
  }

  /** Trường hướng nét cọ: dòng chảy sang phải lượn sóng + các vòng xoáy (tiếp tuyến + hút nhẹ vào tâm -> xoắn ốc) */
  function field(g, x, y, out) {
    var vx = 1;
    var vy = 0.3 * Math.sin(y * g.k1 + x * g.k2) + 0.14 * Math.sin(x * g.k3 + 1.3);
    for (var i = 0; i < g.vort.length; i++) {
      var v = g.vort[i];
      var dx = x - v.x;
      var dy = y - v.y;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      var f = v.s * Math.exp(-(d * d) / (v.r * v.r * 1.3));
      vx += f * (-dy / d * v.dir - 0.28 * dx / d);
      vy += f * (dx / d * v.dir - 0.28 * dy / d);
    }
    var n = Math.sqrt(vx * vx + vy * vy) || 1;
    out[0] = vx / n;
    out[1] = vy / n;
  }

  /** Đường dòng từ (x, y): mảng [x0, y0, x1, y1, …] (RK2) */
  function trace(g, x, y, steps, step) {
    var pts = new Float32Array(steps * 2);
    var v = [0, 0];
    for (var i = 0; i < steps; i++) {
      pts[i * 2] = x;
      pts[i * 2 + 1] = y;
      field(g, x, y, v);
      var mx = x + v[0] * step * 0.5;
      var my = y + v[1] * step * 0.5;
      field(g, mx, my, v);
      x += v[0] * step;
      y += v[1] * step;
    }
    return pts;
  }

  /** Độ sáng nét cọ trời 0..8: sáng trong lòng xoáy và về phía chân trời, tối + dịu sau vùng chữ */
  function skyShade(g, x, y, rand) {
    var k = 1.6 + rand() * 2.6 + 1.3 * (y / g.h);
    for (var i = 0; i < g.vort.length; i++) {
      var v = g.vort[i];
      var dx = (x - v.x) / v.r;
      var dy = (y - v.y) / v.r;
      k += 3.4 * Math.exp(-(dx * dx + dy * dy) * 0.7) * (0.5 + 0.5 * rand());
    }
    var ry = ridge(g, x);
    k += 2 * Math.exp(-Math.pow((ry - y) / (g.h * 0.05), 2)); // dải sáng sát sống đồi như trong tranh
    k -= 3.4 * textMask(g, x, y);
    return Math.max(0, Math.min(8, Math.round(k)));
  }

  function strokeBuckets(ctx, buckets, colors, widths) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (var c = 0; c < colors.length; c++) {
      for (var wi = 0; wi < widths.length; wi++) {
        var list = buckets[c * widths.length + wi];
        if (!list || !list.length) continue;
        ctx.strokeStyle = colors[c];
        ctx.lineWidth = widths[wi];
        ctx.beginPath();
        for (var i = 0; i < list.length; i++) {
          var p = list[i];
          ctx.moveTo(p[0], p[1]);
          for (var j = 2; j < p.length; j += 2) ctx.lineTo(p[j], p[j + 1]);
        }
        ctx.stroke();
      }
    }
  }

  /** Nét cọ đơn vẽ sẵn (thuôn tròn hai đầu + vệt sáng dọc thân như sơn dầu). Mỗi khung chỉ xoay + giãn nét này theo
   *  đường dòng — nhanh hơn nhiều so với stroke hàng nghìn đường cong dày mỗi khung (đo: 37 ms -> vài ms / khung 1080p). */
  function buildDab(color) {
    var c = E.makeCanvas(64, 16);
    var x = c.getContext('2d');
    x.lineCap = 'round';
    x.strokeStyle = color;
    x.lineWidth = 14;
    x.beginPath();
    x.moveTo(8, 8);
    x.lineTo(56, 8);
    x.stroke();
    x.globalAlpha = 0.22;
    x.strokeStyle = '#ffffff';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(13, 6);
    x.lineTo(50, 6.6);
    x.stroke();
    return c;
  }

  /** Vẽ một nét cọ đơn từ (x0, y0) tới (x1, y1), bề dày wd (đầu tròn tính cả vào) */
  function dab(ctx, spr, x0, y0, x1, y1, wd) {
    var dx = x1 - x0;
    var dy = y1 - y0;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < 0.01) return;
    var c = dx / d;
    var sn = dy / d;
    ctx.setTransform(c, sn, -sn, c, x0, y0);
    ctx.drawImage(spr, -wd / 2, -wd / 2, d + wd, wd);
  }

  // ── Lớp tĩnh vẽ sẵn: trời nét cọ, đồi, làng + nhà thờ, gò đất phía trước ─────────────────────────────

  function buildBase(s, g, rand) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var c = E.makeCanvas(w, h);
    var x = c.getContext('2d');
    var sky = x.createLinearGradient(0, 0, 0, h * 0.8);
    sky.addColorStop(0, '#0a1645');
    sky.addColorStop(0.6, '#15307a');
    sky.addColorStop(1, '#2a5299');
    x.fillStyle = sky;
    x.fillRect(0, 0, w, h);

    // trời: 2 lượt nét cọ theo trường xoáy (lượt 1 dày + tối để phủ kín, lượt 2 mảnh + sáng)
    var widths = [u * 0.62, u * 0.95];
    [0, 1].forEach(function (pass) {
      var buckets = [];
      var step = u * (pass ? 1.25 : 1.05);
      for (var yy = step * 0.5; yy < h * 0.82; yy += step) {
        for (var xx = -step; xx < w + step; xx += step) {
          var px = xx + (rand() - 0.5) * step;
          var py = yy + (rand() - 0.5) * step;
          if (py > ridge(g, px) + u) continue;
          var shade = skyShade(g, px, py, rand) + (pass ? 1 : -1);
          shade = Math.max(0, Math.min(8, shade));
          var wi = pass ? 0 : (rand() < 0.6 ? 1 : 0);
          var key = shade * 2 + wi;
          (buckets[key] = buckets[key] || []).push(trace(g, px, py, 4 + Math.floor(rand() * 5), u * 0.85));
        }
      }
      strokeBuckets(x, buckets, SKY, widths);
    });

    // đồi xa: tô nền theo sống đồi rồi phủ nét cọ chạy dọc sườn
    x.beginPath();
    x.moveTo(0, h);
    for (var xi = 0; xi <= w; xi += u) x.lineTo(xi, ridge(g, xi));
    x.lineTo(w, h);
    x.closePath();
    x.fillStyle = '#0e1f4a';
    x.fill();
    var hb = [];
    var nh = Math.round(w * h / (u * u * 3.2) * 0.3);
    for (var i = 0; i < nh; i++) {
      var hx = rand() * w;
      var top = ridge(g, hx);
      var hy = top + Math.pow(rand(), 1.4) * (h - top);
      var slope = (ridge(g, hx + u) - ridge(g, hx - u)) / (2 * u) * (1 - (hy - top) / (h - top));
      var len = u * (1.6 + rand() * 2.4);
      var ci = Math.floor(rand() * HILL.length);
      var key2 = ci * 2 + (rand() < 0.5 ? 1 : 0);
      var pts = [];
      for (var k = 0; k <= 3; k++) {
        var px2 = hx + (k / 3 - 0.5) * len;
        pts.push(px2, hy + (px2 - hx) * slope + Math.sin(k * 1.7 + i) * u * 0.15);
      }
      (hb[key2] = hb[key2] || []).push(pts);
    }
    strokeBuckets(x, hb, HILL, [u * 0.55, u * 0.85]);

    buildVillage(x, s, g, rand);

    // gò đất phía trước (chân cây bách + chỗ đôi uyên ương đứng)
    var mx = g.couple.x;
    var my = g.couple.base;
    x.beginPath();
    x.moveTo(-u * 2, h);
    x.lineTo(-u * 2, my - h * 0.04);
    x.quadraticCurveTo(mx - h * 0.05, my - h * 0.035, mx + h * 0.03, my - u * 0.2);
    x.quadraticCurveTo(mx + h * 0.2, my + h * 0.01, mx + h * 0.32, h);
    x.closePath();
    x.fillStyle = '#081330';
    x.fill();
    var mb = [];
    for (i = 0; i < 90; i++) {
      var ax = rand() * (mx + h * 0.28);
      var ay = my - h * 0.02 + rand() * (h - my + h * 0.02);
      var key3 = Math.floor(rand() * 3) * 2;
      (mb[key3] = mb[key3] || []).push([ax, ay, ax + u * (1.2 + rand() * 1.6), ay - u * 0.2 * rand()]);
    }
    strokeBuckets(x, mb, ['#0c1a3c', '#13264f', '#1a2f45'], [u * 0.5, u * 0.5]);

    // tối góc
    var vig = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.62);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(2, 4, 16, 0.55)');
    x.fillStyle = vig;
    x.fillRect(0, 0, w, h);
    return c;
  }

  /** Làng: nhà nhỏ nhiều lớp theo sườn đồi, cửa sổ vàng; nhà thờ tháp nhọn (điểm chuông = g.bell, tháp = g.spire) */
  function buildVillage(x, s, g, rand) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    g.windows = [];
    var x0 = w * g.village[0];
    var x1 = w * g.village[1];
    var rows = [[0.035, 0.75], [0.075, 0.9], [0.12, 1.05]]; // [độ sâu dưới sống đồi (theo h), cỡ nhà]
    rows.forEach(function (row, ri) {
      var size = u * row[1] * (s.portrait ? 1.25 : 1);
      var xx = x0 + rand() * size * 2;
      while (xx < x1) {
        var hw = size * (2 + rand() * 1.6);
        var hh = size * (1.5 + rand() * 1.2);
        var by = ridge(g, xx) + h * row[0] + rand() * size;
        if (Math.abs(xx + hw / 2 - g.church.x) < g.church.wid * 1.3 && ri < 2) { xx += hw + size * 1.5; continue; }
        var wall = ['#223350', '#2b3d5a', '#1b2a44', '#34475f'][Math.floor(rand() * 4)];
        x.fillStyle = wall;
        x.fillRect(xx, by - hh, hw, hh);
        // mái: tam giác hoặc mái lệch
        x.fillStyle = ['#0e1830', '#152440', '#1b2c3a'][Math.floor(rand() * 3)];
        x.beginPath();
        if (rand() < 0.6) {
          x.moveTo(xx - size * 0.2, by - hh);
          x.lineTo(xx + hw / 2, by - hh - size * (0.8 + rand() * 0.6));
          x.lineTo(xx + hw + size * 0.2, by - hh);
        } else {
          x.moveTo(xx - size * 0.2, by - hh);
          x.lineTo(xx + hw + size * 0.2, by - hh - size * 0.7);
          x.lineTo(xx + hw + size * 0.2, by - hh);
        }
        x.closePath();
        x.fill();
        // vài nét cọ lệch ngẫu nhiên trên tường (không thành sọc)
        x.strokeStyle = 'rgba(130, 160, 200, 0.2)';
        x.lineWidth = u * 0.3;
        x.lineCap = 'round';
        x.beginPath();
        for (var k = 0; k < 2; k++) {
          var ly = by - hh * (0.2 + 0.55 * rand());
          var lx = xx + hw * rand() * 0.4;
          x.moveTo(lx, ly);
          x.lineTo(lx + hw * (0.3 + 0.3 * rand()), ly + (rand() - 0.5) * size * 0.5);
        }
        x.stroke();
        // cửa sổ
        var nwin = hw > size * 2.6 ? 2 : 1;
        for (k = 0; k < nwin; k++) {
          if (rand() < 0.25) continue;
          var ww = size * 0.55;
          var wh = size * 0.62;
          var wx = xx + hw * (nwin === 1 ? 0.5 : 0.3 + 0.4 * k) - ww / 2;
          var wy = by - hh * 0.62;
          x.fillStyle = '#6b5424';
          x.fillRect(wx, wy, ww, wh);
          g.windows.push({ x: wx, y: wy, w: ww, h: wh, ph: rand() * TAU, sp: 0.6 + rand() * 1.8, church: false });
        }
        xx += hw + size * (0.3 + rand() * 1.4);
      }
    });

    // nhà thờ: thân + tháp nhọn cao vượt sống đồi
    var cw = g.church.wid;
    var cx = g.church.x;
    var cb = ridge(g, cx) + h * 0.1;
    var bodyH = cw * 1.1;
    var towerW = cw * 0.34;
    var towerTop = cb - bodyH - cw * 0.55;
    x.fillStyle = '#1d2c4a';
    x.fillRect(cx - cw / 2, cb - bodyH, cw, bodyH);
    x.fillStyle = '#101a33';
    x.beginPath();
    x.moveTo(cx - cw / 2 - cw * 0.06, cb - bodyH);
    x.lineTo(cx, cb - bodyH - cw * 0.42);
    x.lineTo(cx + cw / 2 + cw * 0.06, cb - bodyH);
    x.closePath();
    x.fill();
    x.fillStyle = '#243656';
    x.fillRect(cx - towerW / 2, towerTop, towerW, cb - towerTop);
    var spire = [[cx - towerW / 2 - cw * 0.04, towerTop], [cx, g.church.top], [cx + towerW / 2 + cw * 0.04, towerTop]];
    x.fillStyle = '#0d1630';
    x.beginPath();
    x.moveTo(spire[0][0], spire[0][1]);
    x.lineTo(spire[1][0], spire[1][1]);
    x.lineTo(spire[2][0], spire[2][1]);
    x.closePath();
    x.fill();
    // viền sáng trăng bên phải tháp
    x.strokeStyle = 'rgba(150, 190, 220, 0.55)';
    x.lineWidth = u * 0.28;
    x.beginPath();
    x.moveTo(spire[1][0], spire[1][1]);
    x.lineTo(spire[2][0], spire[2][1]);
    x.moveTo(cx + towerW / 2, towerTop);
    x.lineTo(cx + towerW / 2, cb - bodyH);
    x.stroke();
    // thánh giá nhỏ trên đỉnh tháp
    x.strokeStyle = '#8fb4d6';
    x.lineWidth = Math.max(1, u * 0.22);
    x.beginPath();
    x.moveTo(cx, g.church.top);
    x.lineTo(cx, g.church.top - cw * 0.3);
    x.moveTo(cx - cw * 0.09, g.church.top - cw * 0.2);
    x.lineTo(cx + cw * 0.09, g.church.top - cw * 0.2);
    x.stroke();
    // ô chuông + cửa sổ nhà thờ
    var bellY = towerTop + (cb - bodyH - towerTop) * 0.35;
    g.bell = { x: cx, y: bellY };
    g.spire = [[spire[0][0], cb - bodyH], spire[0], spire[1], [cx, g.church.top - cw * 0.35], spire[1], spire[2], [spire[2][0], cb - bodyH]];
    var bw = towerW * 0.42;
    x.fillStyle = '#6b5424';
    x.fillRect(cx - bw / 2, bellY - bw * 0.6, bw, bw * 1.2);
    g.windows.push({ x: cx - bw / 2, y: bellY - bw * 0.6, w: bw, h: bw * 1.2, ph: 0, sp: 0.5, church: true });
    [-0.3, 0.3].forEach(function (k) {
      var ww = cw * 0.12;
      var wx = cx + cw * k - ww / 2;
      var wy = cb - bodyH * 0.72;
      x.fillStyle = '#6b5424';
      x.fillRect(wx, wy, ww, ww * 1.7);
      g.windows.push({ x: wx, y: wy, w: ww, h: ww * 1.7, ph: k * 3, sp: 0.8, church: true });
    });
  }

  // ── Sprite: quầng sao, trăng + nhẫn, đôi uyên ương ───────────────────────────────────────────────────

  /** Quầng sao kiểu Van Gogh: lõi vàng trắng + các vòng nét cọ (vàng / trắng / xanh nhạt) */
  function buildStar(R, rand) {
    var S = Math.ceil(R * 2);
    var c = E.makeCanvas(S, S);
    var x = c.getContext('2d');
    var m = S / 2;
    x.lineCap = 'round';
    var ringColors = ['#fff4c4', '#bfe2e2', '#f4d25a', '#8fc0d6', '#e9f3e6'];
    for (var j = 4; j >= 0; j--) {
      var rr = R * (0.3 + 0.15 * j);
      var n = 9 + j * 5;
      x.lineWidth = R * (0.085 - j * 0.008);
      x.globalAlpha = 0.9 - j * 0.12;
      for (var k = 0; k < n; k++) {
        var a0 = (k / n) * TAU + rand() * 0.2;
        var span = (TAU / n) * (0.55 + rand() * 0.3);
        x.strokeStyle = ringColors[(j + (k % 2)) % ringColors.length];
        x.beginPath();
        x.arc(m, m, rr + (rand() - 0.5) * R * 0.04, a0, a0 + span);
        x.stroke();
      }
    }
    x.globalAlpha = 1;
    var core = x.createRadialGradient(m, m, 0, m, m, R * 0.26);
    core.addColorStop(0, '#fffbe6');
    core.addColorStop(0.55, '#f8dc62');
    core.addColorStop(1, 'rgba(232, 170, 58, 0.9)');
    x.fillStyle = core;
    x.beginPath();
    x.arc(m, m, R * 0.24, 0, TAU);
    x.fill();
    return c;
  }

  /** Trăng lưỡi liềm vàng cam có vân nét cọ */
  function buildMoon(R, rand) {
    var S = Math.ceil(R * 2.4);
    var c = E.makeCanvas(S, S);
    var x = c.getContext('2d');
    var m = S / 2;
    x.fillStyle = '#f3c23f';
    x.beginPath();
    x.arc(m, m, R, 0, TAU);
    x.fill();
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    x.arc(m + R * 0.42, m - R * 0.3, R * 0.88, 0, TAU);
    x.fill();
    x.globalCompositeOperation = 'source-atop';
    x.lineCap = 'round';
    for (var k = 0; k < 26; k++) {
      var a = -Math.PI * 0.2 + rand() * Math.PI * 1.4;
      var rr = R * (0.55 + rand() * 0.45);
      x.strokeStyle = ['#fbe08a', '#e79d34', '#f6cf57', '#fff1b8'][k % 4];
      x.lineWidth = R * (0.1 + rand() * 0.08);
      x.beginPath();
      x.arc(m, m, rr, a, a + 0.5 + rand() * 0.5);
      x.stroke();
    }
    return c;
  }

  /** Một chiếc nhẫn cưới bằng nét cọ vàng (vẽ 2 lần lồng vào nhau quanh trăng) */
  function buildRing(R, rand) {
    var S = Math.ceil(R * 2.3);
    var c = E.makeCanvas(S, S);
    var x = c.getContext('2d');
    var m = S / 2;
    x.lineCap = 'round';
    [[1, 0.1, '#f7d768', 0.95], [0.9, 0.06, '#fff3c0', 0.85], [1.1, 0.05, '#e3a23a', 0.7]].forEach(function (band) {
      var n = 16;
      x.lineWidth = R * band[1];
      x.globalAlpha = band[3];
      for (var k = 0; k < n; k++) {
        var a0 = (k / n) * TAU + rand() * 0.15;
        x.strokeStyle = band[2];
        x.beginPath();
        x.arc(m, m, R * band[0] + (rand() - 0.5) * R * 0.03, a0, a0 + (TAU / n) * (0.7 + rand() * 0.25));
        x.stroke();
      }
    });
    // viên đá sáng trên nhẫn
    x.globalAlpha = 1;
    var gem = x.createRadialGradient(m, m - R, 0, m, m - R, R * 0.16);
    gem.addColorStop(0, '#ffffff');
    gem.addColorStop(0.5, '#e6f6ff');
    gem.addColorStop(1, 'rgba(180, 220, 255, 0)');
    x.fillStyle = gem;
    x.beginPath();
    x.arc(m, m - R, R * 0.16, 0, TAU);
    x.fill();
    return c;
  }

  /** Đôi uyên ương đứng nắm tay: chú rể vest tối + sơ mi trắng, cô dâu váy xoè sáng màu trăng có nét cọ theo nếp váy,
   *  bó hoa, viền sáng trăng. Khăn voan vẽ riêng mỗi khung (drawCouple). Toạ độ: cao 1, x = 0 ở giữa hai người. */
  function buildCouple(H, u) {
    var W = H * 0.8;
    var c = E.makeCanvas(W, H * 1.03);
    var x = c.getContext('2d');
    var ox = W * 0.42;
    function X(v) { return ox + v * H; }
    function Y(v) { return v * H; }
    var DARK = '#0a1128';
    x.lineCap = 'round';
    x.lineJoin = 'round';

    // ── chú rể (trái)
    x.fillStyle = DARK;
    x.beginPath(); // quần
    x.moveTo(X(-0.176), Y(0.5));
    x.lineTo(X(-0.17), Y(0.985));
    x.lineTo(X(-0.121), Y(0.985));
    x.lineTo(X(-0.112), Y(0.6));
    x.lineTo(X(-0.101), Y(0.985));
    x.lineTo(X(-0.052), Y(0.985));
    x.lineTo(X(-0.048), Y(0.5));
    x.closePath();
    x.fill();
    x.beginPath(); // áo vest
    x.moveTo(X(-0.112), Y(0.14));
    x.quadraticCurveTo(X(-0.17), Y(0.145), X(-0.196), Y(0.178));
    x.quadraticCurveTo(X(-0.214), Y(0.34), X(-0.19), Y(0.535));
    x.lineTo(X(-0.112), Y(0.55));
    x.lineTo(X(-0.034), Y(0.535));
    x.quadraticCurveTo(X(-0.012), Y(0.34), X(-0.029), Y(0.178));
    x.quadraticCurveTo(X(-0.055), Y(0.145), X(-0.112), Y(0.14));
    x.closePath();
    x.fill();
    x.fillRect(X(-0.126), Y(0.1), H * 0.028, H * 0.05); // cổ
    x.beginPath();
    x.arc(X(-0.112), Y(0.07), H * 0.045, 0, TAU);
    x.fill();
    x.fillStyle = '#dce7ef'; // sơ mi chữ V
    x.beginPath();
    x.moveTo(X(-0.134), Y(0.148));
    x.lineTo(X(-0.112), Y(0.25));
    x.lineTo(X(-0.09), Y(0.148));
    x.closePath();
    x.fill();
    x.fillStyle = DARK; // nơ
    x.beginPath();
    x.moveTo(X(-0.13), Y(0.152));
    x.lineTo(X(-0.094), Y(0.168));
    x.lineTo(X(-0.094), Y(0.152));
    x.lineTo(X(-0.13), Y(0.168));
    x.closePath();
    x.fill();
    x.fillStyle = '#f2c14e'; // hoa cài áo
    x.beginPath();
    x.arc(X(-0.066), Y(0.205), H * 0.012, 0, TAU);
    x.fill();
    x.strokeStyle = DARK; // tay chú rể vươn sang nắm tay cô dâu
    x.lineWidth = H * 0.036;
    x.beginPath();
    x.moveTo(X(-0.04), Y(0.19));
    x.quadraticCurveTo(X(-0.012), Y(0.34), X(0.02), Y(0.43));
    x.stroke();

    // ── cô dâu (phải): váy xoè sáng + nét cọ theo nếp
    var dress = x.createLinearGradient(0, Y(0.3), 0, Y(1));
    dress.addColorStop(0, '#e2edf2');
    dress.addColorStop(1, '#98b6cd');
    x.fillStyle = dress;
    x.beginPath();
    x.moveTo(X(0.068), Y(0.33));
    x.bezierCurveTo(X(0.04), Y(0.55), X(-0.03), Y(0.8), X(-0.065), Y(0.99));
    x.quadraticCurveTo(X(0.1), Y(1.025), X(0.275), Y(0.99));
    x.bezierCurveTo(X(0.225), Y(0.78), X(0.15), Y(0.55), X(0.126), Y(0.33));
    x.closePath();
    x.fill();
    x.beginPath(); // thân áo
    x.moveTo(X(0.06), Y(0.165));
    x.quadraticCurveTo(X(0.056), Y(0.26), X(0.068), Y(0.338));
    x.lineTo(X(0.126), Y(0.338));
    x.quadraticCurveTo(X(0.138), Y(0.26), X(0.132), Y(0.165));
    x.closePath();
    x.fill();
    var folds = ['#f5fafb', '#b5cddc', '#8cabc3', '#dbe9ef'];
    for (var k = 0; k < 10; k++) {
      var a = k / 9;
      var tx = X(0.074 + 0.046 * a);
      var bx = X(-0.05 + 0.31 * a);
      x.strokeStyle = folds[k % folds.length];
      x.lineWidth = Math.max(1, H * (0.009 + 0.005 * (k % 3)));
      x.beginPath();
      x.moveTo(tx, Y(0.36));
      x.quadraticCurveTo((tx + bx) / 2 + H * 0.012 * (a - 0.5), Y(0.68), bx, Y(0.975));
      x.stroke();
    }
    x.fillStyle = '#1b2540'; // cổ + đầu + búi tóc
    x.fillRect(X(0.084), Y(0.115), H * 0.022, H * 0.055);
    x.beginPath();
    x.arc(X(0.094), Y(0.09), H * 0.041, 0, TAU);
    x.fill();
    x.fillStyle = '#0e1428';
    x.beginPath();
    x.arc(X(0.122), Y(0.072), H * 0.023, 0, TAU);
    x.fill();
    x.strokeStyle = '#c3d4df'; // tay cô dâu nắm tay chú rể + tay cầm hoa
    x.lineWidth = H * 0.026;
    x.beginPath();
    x.moveTo(X(0.064), Y(0.19));
    x.quadraticCurveTo(X(0.036), Y(0.33), X(0.022), Y(0.432));
    x.moveTo(X(0.128), Y(0.19));
    x.quadraticCurveTo(X(0.16), Y(0.3), X(0.15), Y(0.37));
    x.stroke();
    // bó hoa
    [[0.15, 0.385, '#3d5c3a', 0.02], [0.14, 0.375, '#fff6dd', 0.016], [0.16, 0.37, '#f4c65a', 0.016], [0.152, 0.392, '#e98c7a', 0.015], [0.166, 0.388, '#f8e7b0', 0.013], [0.138, 0.392, '#f4c65a', 0.012]].forEach(function (f) {
      x.fillStyle = f[2];
      x.beginPath();
      x.arc(X(f[0]), Y(f[1]), H * f[3], 0, TAU);
      x.fill();
    });
    // hai bàn tay nắm nhau
    x.fillStyle = '#c3d4df';
    x.beginPath();
    x.arc(X(0.021), Y(0.437), H * 0.016, 0, TAU);
    x.fill();

    // viền sáng trăng (bên phải) bằng nét cọ xanh nhạt
    x.strokeStyle = 'rgba(160, 204, 230, 0.75)';
    x.lineWidth = Math.max(1, H * 0.008);
    x.beginPath();
    x.arc(X(-0.112), Y(0.07), H * 0.045, -1.1, 0.8);
    x.moveTo(X(-0.029), Y(0.18));
    x.quadraticCurveTo(X(-0.012), Y(0.34), X(-0.034), Y(0.53));
    x.moveTo(X(-0.052), Y(0.55));
    x.lineTo(X(-0.052), Y(0.98));
    x.moveTo(X(0.094) + H * 0.03, Y(0.09) - H * 0.03);
    x.arc(X(0.094), Y(0.09), H * 0.041, -0.8, 0.9);
    x.stroke();
    return { canvas: c, ox: ox, head: [0.11, 0.06] };
  }

  // ── Cây bách: hình ngọn lửa, đung đưa ──────────────────────────────────────────────────────────────────

  function cypCenter(g, s, yn, t) {
    return g.cyp.x + s.u * 1.8 * Math.pow(yn, 1.6) * Math.sin(t * 0.7 + yn * 2.5) + g.cyp.wid * 0.08 * Math.sin(yn * 7 + 1);
  }

  /** Nửa bề ngang cây bách ở độ cao yn (0 gốc, 1 ngọn) phía side (-1 trái / 1 phải): phình ở ~1/4 dưới, nhọn dần lên
   *  ngọn; mép có lưỡi lửa lượn (hai bên lệch nhịp nhau, chạy chậm theo t) */
  function cypHalf(g, yn, t, side) {
    var p = Math.pow(1 - Math.min(1, yn), 1.15) * (0.78 + 0.34 * Math.sin(Math.PI * Math.min(1, yn / 0.55)));
    var tongue = 1 + 0.2 * Math.sin(yn * (side > 0 ? 23 : 19) + (side > 0 ? 0.8 : 2.3) + t * 1.1 * side);
    return g.cyp.wid / 2 * p * tongue;
  }

  function drawCypress(ctx, s, g, t, grow) {
    if (grow <= 0) return;
    var h = s.h;
    var u = s.u;
    var base = h * 1.02;
    var H = base - g.cyp.top;
    var top = Math.min(1, grow);
    var i;
    // bóng đen phía dưới các nét cọ (không để trời lộ qua khe)
    ctx.fillStyle = '#050b09';
    ctx.beginPath();
    for (i = 0; i <= 30; i++) {
      var yn = (i / 30) * top;
      var x0 = cypCenter(g, s, yn, t) - cypHalf(g, yn, t, -1) * 0.9;
      if (i) ctx.lineTo(x0, base - yn * H); else ctx.moveTo(x0, base - yn * H);
    }
    for (i = 30; i >= 0; i--) {
      var yn2 = (i / 30) * top;
      ctx.lineTo(cypCenter(g, s, yn2, t) + cypHalf(g, yn2, t, 1) * 0.9, base - yn2 * H);
    }
    ctx.closePath();
    ctx.fill();
    // nét cọ dọc uốn như lửa (3 nét cọ đơn nối nhau); nét sát mép cong ra ngoài thành lưỡi lửa
    for (i = 0; i < g.cypStrokes.length; i++) {
      var st = g.cypStrokes[i];
      if (st.y0 > top) continue;
      var side = st.rel < 0 ? -1 : 1;
      var edge = Math.abs(st.rel) > 0.72;
      var px = 0;
      var py = 0;
      for (var j = 0; j <= 3; j++) {
        var y = Math.min(top, st.y0 + st.len * j / 3);
        var hw = cypHalf(g, y, t, side);
        var curl = edge ? side * u * 0.9 * Math.sin((j / 3) * Math.PI) * (1 - y) : 0;
        var flick = u * 0.35 * Math.sin(t * 2.1 + st.ph + y * 11);
        var nx = cypCenter(g, s, y, t) + st.rel * hw + curl + flick;
        var ny = base - y * H;
        if (j) dab(ctx, s.cypDabs[st.ci], px, py, nx, ny, st.wi ? u * (y > 0.85 ? 0.6 : 1) : u * 0.55);
        px = nx;
        py = ny;
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

    // ── Các lớp động ──────────────────────────────────────────────────────────────────────────────────────

  /** Nét cọ trời trôi theo dòng xoáy: mỗi nét trượt dọc đường dòng của nó, ngắn lại khi quay vòng (không giật).
   *  Mỗi nét = 2 nét cọ đơn nối nhau (giữ độ cong quanh tâm xoáy). Nét rơi xuống dưới sống đồi / vào tháp nhà thờ thì
   *  bỏ qua (thay cho clip — clip đường phức tạp mỗi khung rất tốn). */
  function drawFlow(ctx, s, g, t, detail) {
    var list = g.flow;
    var n = Math.round(list.length * detail);
    var sp = g.spireBox;
    for (var i = 0; i < n; i++) {
      var st = list[i];
      var reveal = E.smooth(t * 0.9 - 0.15 - st.d * 1.3);
      if (reveal <= 0) continue;
      var p = (st.ph + t * st.sp) % 1;
      var a = p * st.room;
      var len = st.L * Math.sin(Math.PI * p) * reveal;
      if (len < 0.6) continue;
      var pts = st.pts;
      var m = a + len / 2;
      var e = a + len;
      var ia = Math.floor(a);
      var im = Math.floor(m);
      var ie = Math.min(st.n - 2, Math.floor(e));
      var fa = a - ia;
      var fm = m - im;
      var fe = e - ie;
      var x0 = pts[ia * 2] + (pts[ia * 2 + 2] - pts[ia * 2]) * fa;
      var y0 = pts[ia * 2 + 1] + (pts[ia * 2 + 3] - pts[ia * 2 + 1]) * fa;
      var xm = pts[im * 2] + (pts[im * 2 + 2] - pts[im * 2]) * fm;
      var ym = pts[im * 2 + 1] + (pts[im * 2 + 3] - pts[im * 2 + 1]) * fm;
      var x1 = pts[ie * 2] + (pts[ie * 2 + 2] - pts[ie * 2]) * fe;
      var y1 = pts[ie * 2 + 1] + (pts[ie * 2 + 3] - pts[ie * 2 + 1]) * fe;
      if (ym > ridge(g, xm) - st.w * 0.7) continue;
      if (xm > sp[0] && xm < sp[2] && ym > sp[1]) continue;
      dab(ctx, st.spr, x0, y0, xm, ym, st.w);
      dab(ctx, st.spr, xm, ym, x1, y1, st.w);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

    function drawStars(ctx, s, g, t, flare) {
    for (var i = 0; i < g.starList.length; i++) {
      var st = g.starList[i];
      var pop = easeBack((t - 0.55 - i * 0.1) / 0.7);
      if (pop <= 0.01) continue;
      var pulse = 1 + 0.06 * Math.sin(t * 1.3 + i * 1.7) + 0.22 * flare;
      var R = st.R * pop * pulse;
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.rotate(st.dir * t * 0.14 + i);
      ctx.globalAlpha = Math.min(1, pop);
      ctx.drawImage(st.sprite, -R, -R, R * 2, R * 2);
      ctx.restore();
      ctx.globalCompositeOperation = 'lighter';
      var gr = R * (0.75 + 0.1 * Math.sin(t * 2.2 + i));
      ctx.globalAlpha = Math.min(1, (0.35 + 0.4 * flare) * pop);
      ctx.drawImage(s.glowWarm, st.x - gr, st.y - gr, gr * 2, gr * 2);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  }

  function drawMoon(ctx, s, g, t, flare) {
    var m = g.moon;
    var k = easeOut((t - 0.9) / 1.2);
    if (k <= 0) return;
    // quầng ấm
    ctx.globalCompositeOperation = 'lighter';
    var gr = m.r * (3.2 + 0.2 * Math.sin(t * 0.8)) * (1 + 0.2 * flare);
    ctx.globalAlpha = (0.45 + 0.3 * flare) * k;
    ctx.drawImage(s.glowWarm, m.x - gr, m.y - gr, gr * 2, gr * 2);
    ctx.globalCompositeOperation = 'source-over';
    // hai chiếc nhẫn lồng vào nhau, quay ngược chiều
    var rr = s.ringSprite.width / 2;
    var off = m.r * 0.78;
    [[-1, 1], [1, -1]].forEach(function (d, i) {
      ctx.save();
      ctx.translate(m.x + d[0] * off, m.y + m.r * 0.08);
      ctx.rotate(d[1] * t * 0.25 + i * 1.3);
      var sc = (0.75 + 0.25 * k) * (1 + 0.06 * flare);
      ctx.scale(sc, sc);
      ctx.globalAlpha = k;
      ctx.drawImage(s.ringSprite, -rr, -rr);
      ctx.restore();
    });
    var mr = s.moonSprite.width / 2;
    ctx.globalAlpha = k;
    ctx.drawImage(s.moonSprite, m.x - mr, m.y - mr);
    ctx.globalAlpha = 1;
  }

  /** Cửa sổ lên đèn dần + lập loè: vẽ hết ô sáng trước rồi mới tới một lượt quầng (đỡ đổi chế độ hoà màu từng ô) */
  function drawWindows(ctx, s, g, t, flare) {
    var i;
    var lits = s.winLit;
    ctx.fillStyle = '#ffd85e';
    for (i = 0; i < g.windows.length; i++) {
      var wd = g.windows[i];
      var lit = E.smooth((t - 1 - (wd.church ? 0.2 : 0.35 + (i % 23) * 0.045)) / 0.35);
      var f = lit <= 0 ? 0 : (0.72 + 0.28 * Math.sin(t * wd.sp + wd.ph)) * lit * (wd.church ? 1 + 0.8 * flare : 1);
      lits[i] = f;
      if (f <= 0) continue;
      ctx.globalAlpha = Math.min(1, f);
      ctx.fillRect(wd.x, wd.y, wd.w, wd.h);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < g.windows.length; i++) {
      if (lits[i] <= 0) continue;
      var w2 = g.windows[i];
      var r = Math.max(w2.w, w2.h) * 1.8;
      ctx.globalAlpha = Math.min(1, 0.4 * lits[i]);
      ctx.drawImage(s.glowWarm, w2.x + w2.w / 2 - r, w2.y + w2.h / 2 - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function drawCouple(ctx, s, g, t) {
    var k = E.smooth((t - 1.2) / 1);
    if (k <= 0) return;
    var cp = s.coupleSprite;
    var H = g.couple.hgt;
    var top = g.couple.base - H;
    ctx.globalAlpha = k;
    ctx.drawImage(cp.canvas, g.couple.x - cp.ox, top);
    // khăn voan: dải mỏng trong suốt bay theo gió (sang phải, theo dòng trời), rộng dần về đuôi, gợn sóng
    var hx = g.couple.x + cp.head[0] * H;
    var hy = top + cp.head[1] * H;
    var N = 16;
    var upper = [];
    var lower = [];
    for (var q = 0; q <= N; q++) {
      var a = q / N;
      var wave = Math.sin(t * 1.8 - a * 5) * H * 0.035 * a;
      var lift = (0.5 + 0.5 * Math.sin(t * 0.7 + 1)) * H * 0.05 * a * a;
      var cx = hx + a * H * 0.46;
      var cy = hy + a * a * H * 0.34 + wave - lift;
      var spread = H * (0.012 + 0.11 * a);
      upper.push([cx + spread * 0.2, cy - spread * 0.5]);
      lower.push([cx - spread * 0.2, cy + spread * 0.5]);
    }
    ctx.fillStyle = 'rgba(226, 240, 246, 0.3)';
    ctx.beginPath();
    ctx.moveTo(upper[0][0], upper[0][1]);
    for (q = 1; q <= N; q++) ctx.lineTo(upper[q][0], upper[q][1]);
    for (q = N; q >= 0; q--) ctx.lineTo(lower[q][0], lower[q][1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 249, 251, 0.5)';
    ctx.lineWidth = Math.max(1, s.u * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    [0.2, 0.55, 0.85].forEach(function (m) {
      for (var j = 0; j <= N; j++) {
        var px = upper[j][0] + (lower[j][0] - upper[j][0]) * m;
        var py = upper[j][1] + (lower[j][1] - upper[j][1]) * m;
        if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
    });
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /** Mỗi lần đổi cảnh: sóng chuông vàng từ tháp chuông + bồ câu bay lên */
  function drawBell(ctx, s, g, t, drops) {
    var u = s.u;
    var b = g.bell;
    for (var i = 0; i < drops.length; i++) {
      var dt = t - drops[i];
      if (dt < 0 || dt > DOVE) continue;
      ctx.lineCap = 'round';
      for (var k = 0; k < 3; k++) {
        var p = (dt - k * 0.28) / BELL;
        if (p <= 0 || p >= 1) continue;
        var r = u * (1.5 + 24 * easeOut(p));
        ctx.globalAlpha = Math.pow(1 - p, 1.3) * 0.9;
        ctx.strokeStyle = k % 2 ? '#fff1b8' : '#f4cf57';
        ctx.lineWidth = u * 0.45 * (1 - p * 0.6);
        ctx.setLineDash([u * 1.3, u * 0.9]);
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, -Math.PI * 0.97, -Math.PI * 0.03);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      // bồ câu: chữ V trắng vỗ cánh, bay lên theo đường cong
      var seed = Math.round(drops[i] * 100);
      for (var d = 0; d < 4; d++) {
        var q = (dt - 0.15 - d * 0.18) / DOVE;
        if (q <= 0 || q >= 1) continue;
        var e = easeOut(q);
        var dx = g.doveDir * u * (8 + 16 * E.hash2(seed, d)) * e;
        var dy = -u * (16 + 18 * E.hash2(seed + 1, d)) * e;
        var bx = b.x + dx + Math.sin(q * 7 + d) * u * 1.2;
        var by = b.y + dy;
        var sz = u * (1 + 0.4 * E.hash2(seed + 2, d)) * (1 - q * 0.3);
        var wing = Math.sin(dt * 13 + d * 1.7) * 0.55;
        ctx.globalAlpha = Math.min(1, (1 - Math.pow(q, 2)) * 1.1);
        ctx.strokeStyle = '#eef5f4';
        ctx.lineWidth = Math.max(1, u * 0.28);
        ctx.beginPath();
        ctx.moveTo(bx - sz, by - sz * (0.3 + wing));
        ctx.quadraticCurveTo(bx - sz * 0.4, by - sz * 0.1, bx, by);
        ctx.quadraticCurveTo(bx + sz * 0.4, by - sz * 0.1, bx + sz, by - sz * (0.3 + wing));
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  /** Mỗi lần đổi cảnh: sao chổi bay vẽ trái tim bằng nét cọ vàng quanh vòng xoáy, rồi trái tim mờ dần */
  function drawHeart(ctx, s, g, t, drops) {
    var u = s.u;
    for (var i = 0; i < drops.length; i++) {
      var dt = t - drops[i];
      if (dt < 0 || dt > COMET + HEART) continue;
      var seed = Math.round(drops[i] * 100);
      var hx = g.heart.x + (E.hash2(seed, 3) - 0.5) * g.heart.size * 0.25;
      var hy = g.heart.y + (E.hash2(seed, 4) - 0.5) * g.heart.size * 0.15;
      var S = g.heart.size / 34 * (1 + (dt > COMET ? 0.06 * Math.sin((dt - COMET) * 5) * (1 - (dt - COMET) / HEART) : 0));
      var q = easeInOut(Math.min(1, dt / COMET));
      var fade = dt < COMET ? 1 : 1 - E.smooth((dt - COMET) / HEART);
      var end = Math.PI + TAU * q;
      var pts = [];
      for (var th = Math.PI; th <= end + 1e-6; th += TAU / 140) pts.push(heartPt(th, hx, hy, S));
      pts.push(heartPt(end, hx, hy, S));
      if (pts.length < 2) continue;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      [[u * 0.75, '#f3cc4f', 0.85], [u * 0.3, '#fff6cf', 0.9]].forEach(function (pass) {
        ctx.globalAlpha = pass[2] * fade;
        ctx.strokeStyle = pass[1];
        ctx.lineWidth = pass[0];
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (var k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        ctx.stroke();
      });
      // nét cọ chấm dọc trái tim cho giống sơn dầu
      ctx.strokeStyle = '#ffe98f';
      ctx.lineWidth = u * 0.28;
      ctx.globalAlpha = 0.8 * fade;
      ctx.beginPath();
      for (var k2 = 3; k2 < pts.length - 1; k2 += 4) {
        var nx = pts[k2 + 1][1] - pts[k2 - 1][1];
        var ny = -(pts[k2 + 1][0] - pts[k2 - 1][0]);
        var nl = Math.hypot(nx, ny) || 1;
        var j = (E.hash2(seed, k2) - 0.5) * u * 1.4;
        ctx.moveTo(pts[k2][0] + nx / nl * j, pts[k2][1] + ny / nl * j);
        ctx.lineTo(pts[k2][0] + nx / nl * (j + u * 0.9), pts[k2][1] + ny / nl * (j + u * 0.9));
      }
      ctx.stroke();
      // đầu sao chổi
      if (dt < COMET + 0.3) {
        var head = pts[pts.length - 1];
        var hs = u * (5 + 1.5 * Math.sin(dt * 20)) * (dt < COMET ? 1 : 1 - (dt - COMET) / 0.3);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 1;
        ctx.drawImage(s.glowWarm, head[0] - hs, head[1] - hs, hs * 2, hs * 2);
        ctx.drawImage(s.glowWarm, head[0] - hs * 0.4, head[1] - hs * 0.4, hs * 0.8, hs * 0.8);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    ctx.globalAlpha = 1;
  }

  function heartPt(th, cx, cy, S) {
    var sn = Math.sin(th);
    return [cx + 16 * sn * sn * sn * S, cy - (13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) * S - 2 * S];
  }

  E.define('dem-day-sao', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var g = s.g = geom(s);
      var i;
      g.k1 = 5.2 / h;
      g.k2 = 2.1 / w;
      g.k3 = 7.5 / w;
      s.base = buildBase(s, g, rand);
      // nền trời trơn (chưa có nét cọ) cho màn mở đầu: tranh được "vẽ ra" từ tâm xoáy
      s.plain = E.makeCanvas(w, h);
      var px0 = s.plain.getContext('2d');
      var pg = px0.createLinearGradient(0, 0, 0, h);
      pg.addColorStop(0, '#060d2c');
      pg.addColorStop(0.7, '#0c1c4c');
      pg.addColorStop(1, '#070f2a');
      px0.fillStyle = pg;
      px0.fillRect(0, 0, w, h);
      g.paintR = Math.hypot(Math.max(g.vort[0].x, w - g.vort[0].x), Math.max(g.vort[0].y, h - g.vort[0].y)) * 1.05;

      // hộp bao tháp nhà thờ (nét cọ trời không vẽ vào đây — drawFlow)
      var sx0 = Infinity;
      var sx1 = -Infinity;
      var sy0 = Infinity;
      g.spire.forEach(function (q) {
        sx0 = Math.min(sx0, q[0]);
        sx1 = Math.max(sx1, q[0]);
        sy0 = Math.min(sy0, q[1]);
      });
      g.spireBox = [sx0 - u * 0.6, sy0 - u * 0.6, sx1 + u * 0.6];
      s.skyDabs = SKY.map(buildDab);
      s.cypDabs = CYP.map(buildDab);

      // nét cọ động: gieo dày quanh vòng xoáy, bỏ vùng chữ
      g.flow = [];
      var na = Math.round((s.portrait ? 560 : 760) * Math.sqrt((w * h) / (1920 * 1080)) * (s.density || 1));
      var maxD = Math.hypot(w, h);
      for (i = 0; i < na * 1.6 && g.flow.length < na; i++) {
        var px;
        var py;
        if (rand() < 0.6) {
          var v = g.vort[rand() < 0.62 ? 0 : 1];
          var ang = rand() * TAU;
          var rad = v.r * 1.4 * Math.sqrt(rand());
          px = v.x + Math.cos(ang) * rad;
          py = v.y + Math.sin(ang) * rad;
        } else {
          px = rand() * w;
          py = rand() * h * 0.8;
        }
        if (py > ridge(g, px) - u * 2 || textMask(g, px, py) > 0.25) continue;
        var shade = Math.min(8, skyShade(g, px, py, rand) + 2);
        var L = 6 + rand() * 6;
        g.flow.push({
          pts: trace(g, px, py, 40, u * 0.75),
          n: 40,
          L: L,
          room: 39 - L,
          ph: rand(),
          sp: 0.045 + rand() * 0.06,
          d: Math.hypot(px - g.vort[0].x, py - g.vort[0].y) / maxD,
          spr: s.skyDabs[shade],
          w: u * (rand() < 0.4 ? 0.8 : 0.5)
        });
      }

      // sao, trăng, nhẫn
      g.starList = g.stars.map(function (a, k) {
        var R = u * 4.2 * a[2] * (s.portrait ? 0.95 : 1);
        return { x: w * a[0], y: h * a[1], R: R, dir: k % 2 ? 1 : -1, sprite: buildStar(R, rand) };
      });
      s.moonSprite = buildMoon(g.moon.r, rand);
      s.ringSprite = buildRing(g.moon.r * 1.55, rand);
      s.glowWarm = E.glow(64, [[0, 'rgba(255, 244, 196, 0.95)'], [0.3, 'rgba(250, 210, 110, 0.45)'], [1, 'rgba(240, 180, 70, 0)']]);

      // cây bách
      g.cypStrokes = [];
      for (i = 0; i < 320; i++) {
        var rel = (rand() * 2 - 1) * 0.95;
        g.cypStrokes.push({
          rel: rel,
          y0: Math.pow(rand(), 0.9) * 0.97,
          len: 0.05 + rand() * 0.14,
          ph: rand() * TAU,
          // mép lưỡi lửa hay bắt ánh trăng: 1/3 nét sát mép dùng 3 màu sáng cuối bảng
          ci: Math.abs(rel) > 0.72 && rand() < 0.35 ? 6 + Math.floor(rand() * 3) : Math.floor(rand() * 6),
          wi: rand() < 0.5 ? 1 : 0
        });
      }
      s.winLit = new Float32Array(g.windows.length);
      s.coupleSprite = buildCouple(g.couple.hgt, u);
    },

    draw: function (ctx, s, t, ev) {
      var g = s.g;
      var flare = 0;
      for (var i = 0; i < ev.drops.length; i++) {
        var dt = t - ev.drops[i];
        if (dt >= 0 && dt < 2.4) flare = Math.max(flare, Math.exp(-Math.pow((dt - 0.5) / 0.5, 2)));
      }
      var paint = easeOut((t - 0.05) / 2.3);
      if (paint < 1) {
        // mở màn: lớp nét cọ lan dần ra từ tâm vòng xoáy lớn
        ctx.drawImage(s.plain, 0, 0);
        ctx.save();
        ctx.beginPath();
        ctx.arc(g.vort[0].x, g.vort[0].y, Math.max(1, paint * g.paintR), 0, TAU);
        ctx.clip();
        ctx.drawImage(s.base, 0, 0);
        ctx.restore();
      } else {
        ctx.drawImage(s.base, 0, 0);
      }
      drawFlow(ctx, s, g, t, ev.detail);
      drawStars(ctx, s, g, t, flare);
      drawMoon(ctx, s, g, t, flare);
      drawHeart(ctx, s, g, t, ev.drops);
      drawCypress(ctx, s, g, t, easeOut((t - 0.3) / 1.6));
      drawWindows(ctx, s, g, t, flare);
      drawCouple(ctx, s, g, t);
      drawBell(ctx, s, g, t, ev.drops);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  });

})();
