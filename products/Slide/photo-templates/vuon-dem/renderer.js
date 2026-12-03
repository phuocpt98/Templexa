/*
 * Mẫu slide ảnh "Tiệc vườn đêm" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin cưới
 * (templates/vuon-dem/effect.js): khu vườn ban đêm, mấy dây đèn Edison giăng chéo trên đầu và đung đưa,
 * vòm hoa cưới quấn lá đứng giữa sân cỏ, lọ thuỷ tinh có nến đặt trên cỏ, đom đóm trôi, thiêu thân lượn
 * quanh bóng đèn và cánh hoa rơi.
 * Mỗi lần sang phần ảnh mới: một đợt sáng chạy dọc dây đèn từ trái sang phải, vòm hoa sáng theo và cánh hoa cuốn đi.
 *
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (slide lặp lại vẫn liền mạch) rồi vẽ lên canvas của slide.
 * Giữa khung là ẢNH chứ không phải chữ nên bật `quiet` để đom đóm và cánh hoa né vùng giữa.
 *
 * ⚠️ Mẫu NỀN ĐÊM: chữ KEM SÁNG, textHalo là nệm XANH ĐÊM ĐẬM. Đừng chép bảng màu từ mẫu nền sáng sang.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới đợt đèn đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var gy = H * (R.portrait ? 0.72 : 0.68);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#07161a');
    sky.addColorStop(0.85, '#1d3330');
    sky.addColorStop(1, '#2c3b2e');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, gy);
    var lawn = g.createLinearGradient(0, gy, 0, H);
    lawn.addColorStop(0, '#16302a');
    lawn.addColorStop(1, '#081512');
    g.fillStyle = lawn;
    g.fillRect(0, gy, W, H - gy);
    return c;
  }

  // Bông hoa năm cánh trên vòm — dùng cho diềm khung ảnh và bốn góc khung
  function bloom(ctx, cx, cy, r) {
    ctx.fillStyle = '#e2879b';
    for (var i = 0; i < 5; i++) {
      var a = (i / 5) * K.TAU - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r * 0.56, cy + Math.sin(a) * r * 0.56, r * 0.56, 0, K.TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#f0d08a';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.38, 0, K.TAU);
    ctx.fill();
  }

  K.define('vuon-dem', {
    ink: '#f6ece2',
    inkSoft: '#d8cfc2',
    accent: '#e2879b',
    accentDeep: '#c9647e',
    line: '226, 210, 190',
    // Chữ tên tô kem ngả vàng đèn vườn — nền đêm nên các nấc SÁNG được phép nhiều
    metal: [[0, '#fff6ea'], [0.45, '#f0d8c2'], [0.62, '#fffaf2'], [1, '#d9b79c']],
    shine: '255, 240, 220',
    textGlow: 'rgba(255, 196, 140, .5)',
    // nền đêm -> nệm sau chữ phải TỐI
    textHalo: 'rgba(6, 16, 14, .9)',
    /* Chữ nằm trong lòng vòm hoa, nền đó là trời đêm ngả ấm dần về chân trời -> thêm một nệm xanh đêm
       cho phần dưới khối chữ khỏi chìm vào vệt sáng ấm. */
    textScrim: 'rgba(6, 18, 16, .56)',
    paper: '#f6efe4',
    paperStroke: 'rgba(226, 210, 190, .4)',
    // Ảnh in có một nhành lá + hai bông hoa vắt qua góc trên bên trái, như một góc vòm hoa
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 210, 190, .35)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
      // nhành lá
      ctx.strokeStyle = '#2d4e36';
      ctx.lineWidth = Math.max(1.4, u * 0.14);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + b * 0.2, y + h * 0.3);
      ctx.quadraticCurveTo(x + w * 0.1, y + b * 0.1, x + w * 0.34, y + b * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#24402e';
      for (var i = 0; i < 6; i++) {
        var k = i / 6;
        var lx = x + b * 0.2 + (w * 0.34 - b * 0.2 + b * 0.1) * k;
        var ly = y + h * 0.3 + (b * 0.3 - h * 0.3) * (k * (2 - k));
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(k * 2.2);
        ctx.beginPath();
        ctx.ellipse(0, 0, u * 0.4, u * 0.18, 0, 0, K.TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      bloom(ctx, x + b * 0.5, y + h * 0.24, Math.max(2.4, u * 0.5));
      bloom(ctx, x + w * 0.2, y + b * 0.3, Math.max(2, u * 0.38));
    },
    blank: '#16302a',
    blankLine: '130, 170, 150',
    blankText: '226, 236, 228',
    blankLabel: '176, 196, 182',
    shadow: 'rgba(4, 12, 10, .7)',
    shadowAlpha: 0.55,
    portraitShadowAlpha: 0.55,
    mark: 'star',
    portrait: 'arch',           // ảnh cô dâu chú rể trong khung vòm, đúng dáng vòm hoa cưới
    vignette: '4, 12, 12',
    wash: '8, 20, 18',          // cảnh cảm ơn: phủ xanh đêm cho chữ kem nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['vuon-dem'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> đom đóm và cánh hoa né vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.garden = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.garden && R.garden.effect) R.garden.effect.destroy();
      R.garden = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.garden;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả đợt đèn đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
      // Cảnh bắt đầu lúc nền còn hiện dần (mở màn) thì hoãn tới FIRST_DROP.
      var tl = R.tl;
      if (tl && tl.scenes.length) {
        var i = tl.scenes.length - 1;
        while (i > 0 && t < tl.scenes[i].start) i--;
        var dropAt = Math.max(FIRST_DROP, wall - (t - tl.scenes[i].start));
        if (st.lastDrop === null || Math.abs(dropAt - st.lastDrop) > 0.05) {
          st.effect.drop(dropAt);
          st.lastDrop = dropAt;
        }
      }
      st.effect.render(wall);
      ctx.drawImage(st.canvas, 0, 0, R.W, R.H);
    },

    frame: function (ctx, R, wall) {
      var u = R.u;
      var m = u * 1.7;
      var m2 = m + u * 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 210, 190, .3)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.45;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: bông hoa, sáng theo nhịp dây đèn
      ctx.globalAlpha = 1;
      var pulse = 0.76 + 0.24 * Math.sin(wall * 0.85);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.15);
        g.addColorStop(0, 'rgba(255, 214, 158, ' + (0.7 * pulse).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(226, 135, 155, ' + (0.28 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(226, 135, 155, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.15, 0, K.TAU);
        ctx.fill();
        bloom(ctx, p[0], p[1], u * 0.44);
      });
      ctx.restore();
    }
  });
})(window);
