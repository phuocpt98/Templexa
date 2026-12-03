/*
 * Mẫu slide ảnh "Đồng Nai – Nắng xuyên rừng Cát Tiên" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình
 * thông tin cưới (templates/dong-nai/effect.js): đứng dưới tán rừng già nhìn ra khoảng sáng, hai bên là cổ thụ
 * bạnh vè, trên đầu là vòm lá khép lại, giữa là sông Đồng Nai với Đá Ba Chồng và vườn bưởi Tân Triều bên kia bờ;
 * nắng xuyên tán thành từng luồng nghiêng, bướm rừng bay ngang, đom đóm lập loè trong bóng cây.
 * Mỗi lần sang phần ảnh mới: một luồng gió rừng lùa qua, vòm lá nghiêng cả mảng, các luồng nắng loé lên và
 * lá bay thành luồng.
 *
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (slide lặp lại vẫn liền mạch) rồi vẽ lên canvas của slide.
 * Giữa khung là ẢNH chứ không phải chữ nên bật `quiet` để lá lớp gần và đom đóm né vùng giữa.
 *
 * ⚠️ Nền SÁNG: chữ xanh rêu thẫm, textHalo là nệm NÕN CHUỐI và textScrim là nệm nắng — ngược hẳn mẫu nền đêm.
 *    Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới luồng gió đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var hz = H * (R.portrait ? 0.46 : 0.48);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var air = g.createLinearGradient(0, 0, 0, H);
    air.addColorStop(0, '#dfeab0');
    air.addColorStop(0.34, '#eef5cd');
    air.addColorStop(0.58, '#cfe3b4');
    air.addColorStop(1, '#8fb07c');
    g.fillStyle = air;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#b6d0ce';
    g.fillRect(0, hz, W, (H - hz) * 0.26);
    g.fillStyle = '#2f5527';
    g.fillRect(0, hz + (H - hz) * 0.26, W, H);
    g.fillStyle = '#4b3c2f';
    g.fillRect(0, 0, W * 0.07, H);
    g.fillRect(W * 0.93, 0, W * 0.07, H);
    return c;
  }

  // Chiếc lá rừng trên mép khung ảnh in — hai đường cong khép lại, nhọn hai đầu
  function leafMark(ctx, cx, cy, half, fill) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - half);
    ctx.quadraticCurveTo(cx + half, cy - half, cx + half, cy + half);
    ctx.quadraticCurveTo(cx - half, cy + half, cx - half, cy - half);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  K.define('dong-nai', {
    ink: '#25371c',
    inkSoft: '#44582f',
    accent: '#cf4a2a',
    accentDeep: '#8f2f17',
    line: '68, 88, 47',
    // Chữ tên tô đồng rêu: nền nõn chuối sáng nên các nấc SÁNG phải ít, không thì chữ mất nét
    metal: [[0, '#1b2a13'], [0.42, '#3c5527'], [0.6, '#6c8a3f'], [1, '#16220f']],
    shine: '236, 246, 190',
    textGlow: 'rgba(242, 224, 138, .55)',
    /* Nền SÁNG -> nệm sau chữ phải SÁNG. Nệm tối như mẫu nền đêm sẽ thành viền bẩn quanh chữ xanh thẫm. */
    textHalo: 'rgba(252, 253, 236, .82)',
    /* Chữ rơi vào đúng khoảng sáng giữa rừng, chỗ nắng loang lổ -> trải thêm một nệm nắng phía sau. */
    textScrim: 'rgba(248, 251, 220, .5)',
    paper: '#fbfcea',
    paperStroke: 'rgba(68, 88, 47, .3)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      // một nhành lá nhỏ vắt qua góc trên bên trái khung ảnh
      ctx.save();
      ctx.strokeStyle = 'rgba(68, 88, 47, .5)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
      ctx.restore();
      var e = Math.max(2, u * 0.34);
      for (var i = 0; i < 3; i++) {
        leafMark(ctx, x + b * 0.5 + e * (0.8 + i * 1.9), y + b * 0.5 + e * (i % 2 ? 1.4 : 0.6), e, i % 2 ? '#5f8a39' : '#cf4a2a');
      }
    },
    blank: '#dfe6cd',
    blankLine: '104, 124, 76',
    blankText: '46, 62, 32',
    blankLabel: '88, 104, 64',
    shadow: 'rgba(28, 44, 22, .5)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.44,
    mark: 'heart',
    portrait: 'arch',           // ảnh cô dâu chú rể trong khung vòm như vòm lá rừng
    vignette: '18, 34, 18',
    wash: '248, 251, 220',      // cảnh cảm ơn: phủ nắng sáng cho chữ xanh thẫm nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['dong-nai'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> lá lớp gần và đom đóm né vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.forest = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.forest && R.forest.effect) R.forest.effect.destroy();
      R.forest = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.forest;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả luồng gió đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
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
      ctx.strokeStyle = 'rgba(68, 88, 47, .42)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: chiếc lá rừng, sáng theo nhịp nắng xuyên tán
      ctx.globalAlpha = 1;
      var pulse = 0.76 + 0.24 * Math.sin(wall * 0.75);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.1);
        g.addColorStop(0, 'rgba(244, 232, 160, ' + (0.8 * pulse).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(224, 112, 70, ' + (0.3 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(224, 112, 70, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.1, 0, K.TAU);
        ctx.fill();
        leafMark(ctx, p[0], p[1], u * 0.44, '#cf4a2a');
      });
      ctx.restore();
    }
  });
})(window);
