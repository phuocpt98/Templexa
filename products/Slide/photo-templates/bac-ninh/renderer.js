/*
 * Mẫu slide ảnh "Bắc Ninh – Hội Lim sân đình" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình
 * thông tin cưới (templates/bac-ninh/effect.js): sân đình nhìn chính diện cân đối hai bên, mái đình cong vút
 * đầu đao hất lên, tranh Đông Hồ hai bên cửa, cây đa cổ thụ và cây gạo nở đỏ, luỹ tre sau đình, ao làng soi
 * bóng mái với thuyền rồng quan họ, dây đèn lồng đỏ giăng ngang sân, cờ hội ngũ sắc phất và cánh hoa gạo rơi.
 * Mỗi lần sang phần ảnh mới: trống hội nổi một nhịp — đèn lồng đung đưa, cờ phất căng, mặt ao lan vòng sóng.
 *
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (slide lặp lại vẫn liền mạch) rồi vẽ lên canvas của slide.
 * Giữa khung là ẢNH chứ không phải chữ nên bật `quiet` để cánh hoa gạo lớp gần né vùng giữa.
 *
 * ⚠️ Nền SÁNG: chữ nâu sơn mài, textHalo là nệm GIẤY ĐIỆP và textScrim là nệm nắng chiều — ngược hẳn mẫu nền đêm.
 *    Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp trống đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var yard = H * (R.portrait ? 0.44 : 0.5);
    var water = yard + (H - yard) * 0.3;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, water);
    sky.addColorStop(0, '#bcd2e0');
    sky.addColorStop(0.45, '#e2dcc8');
    sky.addColorStop(1, '#f3e3c2');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, water);
    g.fillStyle = '#c9b593';
    g.fillRect(0, yard, W, water - yard);
    g.fillStyle = '#93a79c';
    g.fillRect(0, water, W, H - water);
    return c;
  }

  // Đồng tiền cổ: vành tròn, ruột giấy điệp, lỗ vuông ở giữa
  function coin(ctx, cx, cy, r) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, K.TAU);
    ctx.fillStyle = '#fff6e4';
    ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.28);
    ctx.strokeStyle = '#b5302a';
    ctx.stroke();
    var hole = r * 0.64;
    ctx.fillStyle = '#b5302a';
    ctx.fillRect(cx - hole / 2, cy - hole / 2, hole, hole);
  }

  /* Dải hoa văn CHỮ TRIỆN (đường gấp khúc vuông góc nối nhau) — hoạ tiết chạy quanh diềm đình, cửa võng.
     Vẽ bằng nét gấp vuông chứ không phải sóng lượn: gấp vuông mới ra chữ triện. */
  function meander(ctx, x, y, w, e, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, e * 0.22);
    ctx.lineJoin = 'miter';
    var step = e * 1.6;
    var n = Math.max(1, Math.floor(w / step));
    step = w / n;
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var x0 = x + i * step;
      ctx.moveTo(x0, y + e);
      ctx.lineTo(x0, y);
      ctx.lineTo(x0 + step * 0.72, y);
      ctx.lineTo(x0 + step * 0.72, y + e * 0.62);
      ctx.lineTo(x0 + step * 0.28, y + e * 0.62);
      ctx.lineTo(x0 + step * 0.28, y + e * 0.28);
    }
    ctx.stroke();
    ctx.restore();
  }

  K.define('bac-ninh', {
    ink: '#3a2418',
    inkSoft: '#6b4a32',
    accent: '#b5302a',
    accentDeep: '#7d1d19',
    line: '120, 88, 58',
    // Chữ tên tô sơn mài then pha son: nền giấy điệp sáng nên các nấc SÁNG phải ít, không thì chữ mất nét
    metal: [[0, '#2a1410'], [0.42, '#5d2b20'], [0.6, '#9c5038'], [1, '#20100c']],
    shine: '255, 228, 190',
    textGlow: 'rgba(255, 190, 126, .58)',
    /* Nền SÁNG -> nệm sau chữ phải SÁNG. Nệm tối như mẫu nền đêm sẽ thành viền bẩn quanh chữ nâu. */
    textHalo: 'rgba(255, 248, 232, .82)',
    /* Chữ rơi vào đúng khoảng sân gạch trước đình, chỗ sáng tối lẫn lộn -> trải thêm một nệm nắng phía sau. */
    textScrim: 'rgba(250, 240, 218, .52)',
    paper: '#fdf6e6',
    paperStroke: 'rgba(120, 88, 58, .32)',
    // Khung ảnh in có dải hoa văn chữ triện chạy trên mép, như diềm cửa võng đình làng
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var e = Math.max(2, u * 0.4);
      meander(ctx, x + b * 0.35, y + b * 0.4 - e, w - b * 0.7, e, 'rgba(181, 48, 42, .85)');
      ctx.save();
      ctx.strokeStyle = 'rgba(120, 88, 58, .45)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45 + e * 0.3, w - b * 0.9, h - b * 0.9 - e * 0.3);
      ctx.restore();
    },
    blank: '#e8dabe',
    blankLine: '150, 118, 78',
    blankText: '74, 50, 30',
    blankLabel: '116, 88, 58',
    shadow: 'rgba(74, 48, 24, .5)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.45,
    mark: 'diamond',
    portrait: 'arch',           // ảnh cô dâu chú rể trong khung vòm như cửa đình
    vignette: '48, 34, 20',
    wash: '252, 242, 222',      // cảnh cảm ơn: phủ giấy điệp sáng cho chữ nâu nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['bac-ninh'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> cánh hoa gạo lớp gần né vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.yard = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.yard && R.yard.effect) R.yard.effect.destroy();
      R.yard = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.yard;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả nhịp trống đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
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
      ctx.strokeStyle = 'rgba(120, 88, 58, .45)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: đồng tiền cổ, sáng theo nhịp trống hội
      ctx.globalAlpha = 1;
      var pulse = 0.76 + 0.24 * Math.sin(wall * 0.9);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.15);
        g.addColorStop(0, 'rgba(255, 210, 150, ' + (0.8 * pulse).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(206, 90, 70, ' + (0.3 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(206, 90, 70, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.15, 0, K.TAU);
        ctx.fill();
        coin(ctx, p[0], p[1], u * 0.4);
      });
      ctx.restore();
    }
  });
})(window);
