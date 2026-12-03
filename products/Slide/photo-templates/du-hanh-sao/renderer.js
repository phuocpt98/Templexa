/*
 * Mẫu slide ảnh cưới "Du Hành Ánh Sao" (du-hanh-sao) — bản slide ảnh của màn thông tin cùng tên (user 2026-11-02: "4 mẫu slide
 * ảnh cưới chủ đề ngân hà, vũ trụ"). Nền + chuyển cảnh (nhảy siêu tốc, sao kéo vệt) là effect của màn thông tin.
 *
 * Bảy bố cục lấy CHUYẾN BAY XUYÊN SAO làm ý chính; tông nửa đêm + băng bạc + tím oải hương:
 *   cua-tau     1 ảnh  ô cửa tròn phi thuyền viền kim loại có đinh tán nhìn ra ảnh
 *   buong-lai   2 ảnh  kính buồng lái hai tấm vát chéo đối xứng
 *   lao-toi     1 ảnh  ảnh lao từ tâm ra giữa vệt sao, dừng lại trong khung chữ nhật
 *   ba-tang     3 ảnh  ba khung xếp lớp theo chiều sâu như ba tầng đường hầm
 *   bon-tuong   4 ảnh  bốn bức tường của đường hầm phối cảnh (trên, dưới, trái, phải) là bốn ảnh
 *   nam-o       5 ảnh  năm ô cửa tròn dọc thân tàu nhìn nghiêng
 *   to-ong      6 ảnh  bảng điều khiển sáu màn hình lục giác xếp tổ ong
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var BANG = '180, 214, 255';
  var TIM = '196, 170, 255';
  var BAC = '236, 244, 255';

  /** Vệt sao toả từ tâm (cảnh đang bay). */
  function vetToa(ctx, R, cx, cy, lt, alpha, so, toc) {
    var W = R.W;
    var H = R.H;
    var dai = Math.max(W, H) * 0.75;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (var i = 0; i < so; i++) {
      var g = K.hash(i * 2.1 + 0.3) * TAU;
      var k = (lt * (toc || 0.18) * (0.6 + K.hash(i * 4.7)) + K.hash(i * 1.3)) % 1;
      var r0 = dai * Math.pow(k, 2);
      var r1 = r0 + dai * 0.04 * (0.3 + k * 2);
      var a = alpha * Math.sin(k * Math.PI) * 0.6;
      ctx.strokeStyle = 'rgba(' + (i % 3 ? BANG : TIM) + ', ' + a.toFixed(3) + ')';
      ctx.lineWidth = Math.max(1, R.u * (0.06 + k * 0.2));
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(g) * r0, cy + Math.sin(g) * r0);
      ctx.lineTo(cx + Math.cos(g) * r1, cy + Math.sin(g) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Vành kim loại quanh ô cửa tròn: vành tối + ánh bạc + đinh tán. */
  function vanhKimLoai(ctx, R, cx, cy, r, alpha, dinh) {
    var u = R.u;
    var day = r * 0.13;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(cx, cy, r + day, 0, TAU);
    ctx.arc(cx, cy, r, TAU, 0, true);
    var gr = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    gr.addColorStop(0, '#5a6a8a');
    gr.addColorStop(0.45, '#1c2440');
    gr.addColorStop(1, '#3a4868');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + BAC + ', .55)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.stroke();
    for (var i = 0; i < (dinh || 12); i++) {
      var g = i / (dinh || 12) * TAU;
      var x = cx + Math.cos(g) * (r + day * 0.5);
      var y = cy + Math.sin(g) * (r + day * 0.5);
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1, day * 0.16), 0, TAU);
      ctx.fillStyle = 'rgba(' + BAC + ', .75)';
      ctx.fill();
    }
    ctx.restore();
  }

  /** Lớp kính: một vệt phản chiếu chéo mờ trên ảnh. */
  function kinh(ctx, R, veHinh, x, y, w, h, lt, alpha) {
    ctx.save();
    ctx.beginPath();
    veHinh(ctx);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    var q = (lt * 0.1) % 1;
    var gx = x + w * (q * 1.8 - 0.4);
    var gr = ctx.createLinearGradient(gx - w * 0.2, y, gx + w * 0.2, y + h);
    gr.addColorStop(0, 'rgba(' + BAC + ', 0)');
    gr.addColorStop(0.5, 'rgba(' + BAC + ', ' + (0.14 * alpha).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(' + BAC + ', 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function hex(cx, cy, r) {
    return function (g) {
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * TAU + Math.PI / 6;
        if (i) g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        else g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      g.closePath();
    };
  }

  var LAYOUTS = {
    /* CỬA TÀU: ô cửa tròn phi thuyền, vành kim loại đinh tán, ngoài viền vệt sao toả. */
    'cua-tau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = Math.min(W, H) * (P ? 0.36 : 0.34);
      var cx = W / 2;
      var cy = H * (P ? 0.44 : 0.47);
      vetToa(ctx, R, cx, cy, lt, a, 60);
      var hinh = S.tron(cx, cy, r);
      S.khung(ctx, R, s.slots[0], hinh, cx - r, cy - r, r * 2, r * 2, lt, dur, a, 0.8);
      kinh(ctx, R, hinh, cx - r, cy - r, r * 2, r * 2, lt, a);
      vanhKimLoai(ctx, R, cx, cy, r, a, 16);
      S.ten(ctx, R, W / 2, H * (P ? 0.86 : 0.93), lt, dur, 1.4);
    },

    /* BUỒNG LÁI: kính buồng lái hai tấm vát chéo đối xứng, khung giữa đứng, đèn bảng điều khiển phía dưới. */
    'buong-lai': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      vetToa(ctx, R, W / 2, H * 0.45, lt, a, 50);
      var y0 = H * (P ? 0.1 : 0.1);
      var y1 = H * (P ? 0.78 : 0.8);
      var khe = u * 1.2;
      s.slots.forEach(function (slot, i) {
        var b = i ? 1 : -1;
        var xg = W / 2 + b * khe;
        var xn = W / 2 + b * W * (P ? 0.47 : 0.45);
        var xt = W / 2 + b * W * (P ? 0.4 : 0.36);
        var p = [xg, y0, xt, y0 + (y1 - y0) * 0.1, xn, y1, xg, y1];
        var x0 = Math.min(xg, xn);
        S.khung(ctx, R, slot, S.daGiac(p), x0, y0, Math.abs(xn - xg), y1 - y0, lt, dur, S.hien(lt, dur, i * 0.15), 1);
        kinh(ctx, R, S.daGiac(p), x0, y0, Math.abs(xn - xg), y1 - y0, lt + i, a);
      });
      // bảng điều khiển
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#121a30';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, y1 + u * 2);
      ctx.quadraticCurveTo(W / 2, y1 - u * 1.5, W, y1 + u * 2);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(' + BANG + ', .5)';
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < 18; i++) {
        var x = W * (0.08 + i / 17 * 0.84);
        var nh = 0.5 + 0.5 * Math.sin(lt * (1 + K.hash(i) * 3) + i);
        S.hat(ctx, R, x, y1 + u * (3 + (i % 3) * 1.4), u * 0.5, a * (0.3 + 0.7 * nh), false);
      }
      ctx.restore();
    },

    /* LAO TỚI: ảnh lao từ tâm ra giữa vệt sao, dừng lại trong khung chữ nhật bo góc. */
    'lao-toi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.78 : 1.45), W * (P ? 0.84 : 0.66), H * (P ? 0.64 : 0.76));
      var k = 0.06 + 0.94 * K.easeOut((lt - 0.2) / 1.6);
      var w = box.w * k;
      var h = box.h * k;
      var cx = W / 2;
      var cy = H / 2;
      vetToa(ctx, R, cx, cy, lt, a, 90, 0.18 + (1 - k) * 0.5);
      var hinh = function (g) { K.roundRectPath(g, cx - w / 2, cy - h / 2, w, h, u * 1.2 * k); };
      S.khung(ctx, R, slot, hinh, cx - w / 2, cy - h / 2, w, h, lt, dur, a, 1);
    },

    /* BA TẦNG: ba khung xếp theo chiều sâu như ba tầng đường hầm; khung xa nhỏ, nằm sau. */
    'ba-tang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ds = P ? [[0.5, 0.2, 0.62], [0.5, 0.45, 0.76], [0.5, 0.74, 0.9]] : [[0.24, 0.5, 0.62], [0.5, 0.5, 0.78], [0.76, 0.5, 0.62]];
      var thu = P ? [0, 1, 2] : [0, 2, 1];
      vetToa(ctx, R, W / 2, H / 2, lt, S.hien(lt, dur), 50);
      thu.forEach(function (i) {
        var slot = s.slots[i];
        var d = ds[i];
        var a = S.hien(lt, dur, i * 0.15);
        var w = P ? W * d[2] * 0.95 : W * 0.33 * d[2] / 0.62;
        var h = P ? H * 0.26 : H * 0.6 * d[2] / 0.62;
        if (!P && i === 1) { w = W * 0.4; h = H * 0.76; }
        var cx = W * d[0] + Math.sin(lt * 0.5 + i) * u * 0.4;
        var cy = H * d[1] + Math.cos(lt * 0.4 + i) * u * 0.4;
        S.khung(ctx, R, slot, function (g) { K.roundRectPath(g, cx - w / 2, cy - h / 2, w, h, u); }, cx - w / 2, cy - h / 2, w, h, lt, dur, a, 0.9);
      });
    },

    /* BỐN TƯỜNG: đường hầm phối cảnh, bốn bức tường (trên, dưới, trái, phải) là bốn ảnh; lối ra sáng ở giữa. */
    'bon-tuong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var a = S.hien(lt, dur);
      var cx = W / 2;
      var cy = H / 2;
      var hw = W * 0.17;
      var hh = H * 0.17;
      var khe = u * 0.5;
      var trong = [cx - hw, cy - hh, cx + hw, cy - hh, cx + hw, cy + hh, cx - hw, cy + hh];
      var ngoai = [0, 0, W, 0, W, H, 0, H];
      // tường i nối cạnh i của khung trong với cạnh i của khung ngoài
      s.slots.forEach(function (slot, i) {
        var j = (i + 1) % 4;
        var p = [ngoai[i * 2], ngoai[i * 2 + 1], ngoai[j * 2], ngoai[j * 2 + 1], trong[j * 2], trong[j * 2 + 1], trong[i * 2], trong[i * 2 + 1]];
        // co mỗi tường vào một chút cho khe sáng giữa các tường
        var mx = (p[0] + p[2] + p[4] + p[6]) / 4;
        var my = (p[1] + p[3] + p[5] + p[7]) / 4;
        for (var n = 0; n < 8; n += 2) {
          var dx = mx - p[n];
          var dy = my - p[n + 1];
          var l = Math.sqrt(dx * dx + dy * dy) || 1;
          p[n] += dx / l * khe;
          p[n + 1] += dy / l * khe;
        }
        var x0 = Math.min(p[0], p[2], p[4], p[6]);
        var y0 = Math.min(p[1], p[3], p[5], p[7]);
        var x1 = Math.max(p[0], p[2], p[4], p[6]);
        var y1 = Math.max(p[1], p[3], p[5], p[7]);
        S.khung(ctx, R, slot, S.daGiac(p), x0, y0, x1 - x0, y1 - y0, lt, dur, S.hien(lt, dur, i * 0.12), 0.7);
      });
      // lối ra: ô sáng giữa + vệt sao bay ra
      S.quang(ctx, R, cx, cy, hw * 2.6, a);
      vetToa(ctx, R, cx, cy, lt, a * 0.8, 30);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.hat(ctx, R, cx, cy, u * 2.2, a, true);
      ctx.restore();
    },

    /* NĂM Ô: thân tàu nhìn nghiêng vắt ngang khung, năm ô cửa tròn dọc thân. Khổ dọc: tàu dựng đứng. */
    'nam-o': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var n = s.slots.length;
      var r = P ? Math.min(W * 0.2, H * 0.072) : Math.min(H * 0.2, W * 0.088);
      var nhun = Math.sin(lt * 0.6) * u * 0.4;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(W / 2, H / 2 + nhun);
      if (P) ctx.rotate(Math.PI / 2);
      var L = (P ? H : W) * 1.1;
      var T = r * 3.2;
      ctx.beginPath();
      ctx.moveTo(-L / 2, -T / 2);
      ctx.lineTo(L * 0.36, -T / 2);
      ctx.quadraticCurveTo(L * 0.56, 0, L * 0.36, T / 2);
      ctx.lineTo(-L / 2, T / 2);
      ctx.closePath();
      var gr = ctx.createLinearGradient(0, -T / 2, 0, T / 2);
      gr.addColorStop(0, '#3a4868');
      gr.addColorStop(0.5, '#1a2240');
      gr.addColorStop(1, '#0e1428');
      ctx.fillStyle = gr;
      ctx.fill();
      ctx.strokeStyle = 'rgba(' + BAC + ', .5)';
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.stroke();
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var k = (i + 0.5) / n;
        var dd = ((P ? H : W) * (0.08 + 0.78 * k)) - (P ? H : W) / 2;
        var x = P ? W / 2 : W / 2 + dd;
        var y = P ? H / 2 + dd + nhun : H / 2 + nhun;
        var ai = S.hien(lt, dur, i * 0.12);
        var hinh = S.tron(x, y, r);
        S.khung(ctx, R, slot, hinh, x - r, y - r, r * 2, r * 2, lt, dur, ai, 0.6);
        vanhKimLoai(ctx, R, x, y, r, ai, 8);
      });
      // lửa động cơ
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var ex = P ? W / 2 : W * -0.02;
      var ey = P ? H * -0.02 : H / 2 + nhun;
      S.quang(ctx, R, ex, ey, r * 3 * (0.9 + 0.1 * Math.sin(lt * 9)), a);
      ctx.restore();
    },

    /* TỔ ONG: bảng điều khiển sáu màn hình lục giác xếp tổ ong, viền phát sáng nhấp nháy nhẹ. */
    'to-ong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var r = P ? Math.min(W * 0.18, H * 0.1) : Math.min(H * 0.24, W * 0.135);   // dọc: hàng giữa ba ô phải lọt bề ngang
      var dx = r * Math.sqrt(3);
      var ds = P ? [[-0.5, -1.5], [0.5, -1.5], [-1, 0], [0, 0], [1, 0], [0, 1.5]].map(function (p) { return [p[0] * dx, p[1] * r * 1.05]; })
        : [[-1.5, -0.75], [-0.5, -0.75], [0.5, -0.75], [-1, 0.75], [0, 0.75], [1, 0.75]].map(function (p) { return [p[0] * dx * 1.04, p[1] * r * 1.45]; });
      vetToa(ctx, R, W / 2, H / 2, lt, S.hien(lt, dur), 40);
      s.slots.forEach(function (slot, i) {
        var d = ds[i] || [0, 0];
        var x = W / 2 + d[0];
        var y = H / 2 + d[1];
        var ai = S.hien(lt, dur, i * 0.1);
        var nh = 0.85 + 0.15 * Math.sin(lt * 1.6 + i * 1.3);
        S.khung(ctx, R, slot, hex(x, y, r * 0.96), x - r, y - r, r * 2, r * 2, lt, dur, ai * nh + ai * (1 - nh) * 0.8, 0.7);
      });
    }
  };

  S.dinh('du-hanh-sao', {
    effect: 'du-hanh-sao',
    mau: [BANG, TIM, BAC],
    nen: ['#060c24', '#0a1232', '#120c30'],
    layouts: LAYOUTS,
    theme: {
      ink: '#f2f7ff',
      inkSoft: '#d2def4',
      accent: '#a8c8ff',
      accentDeep: '#cfe0ff',
      line: '180, 210, 255',
      metal: [[0, '#ffffff'], [0.32, '#d6e4ff'], [0.62, '#a8b8f0'], [1, '#f0f4ff']],
      shine: '226, 236, 255',
      textGlow: 'rgba(150, 180, 255, .42)',
      textHalo: 'rgba(2, 6, 22, .92)',
      paper: '#101a3a',
      paperStroke: 'rgba(180, 210, 255, .5)',
      printRadius: 0.7,
      blank: '#121c40',
      blankLine: '180, 210, 255',
      blankText: '236, 244, 255',
      blankLabel: '210, 222, 244',
      shadow: 'rgba(0, 2, 12, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '2, 4, 16',
      wash: '6, 10, 32'
    }
  });
})(window);
