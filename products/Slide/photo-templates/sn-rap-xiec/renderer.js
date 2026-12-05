/*
 * Mẫu slide ảnh sinh nhật "Rạp xiếc tí hon" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin
 * (templates/sn-rap-xiec/effect.js): đứng trong lều xiếc — mái sọc đỏ toả ra từ chóp, diềm răng cưa gắn kín
 * bóng đèn chớp đuổi nhau, hai cột sọc đỏ - trắng có cờ đuôi nheo, hai dây cờ tam giác ngũ sắc đung đưa,
 * hai đèn rọi quét qua đọng thành vũng sáng trên vòng diễn, bóng bay bay lên, sao giấy rơi.
 * Mỗi lần sang phần ảnh mới: trống xiếc nổi lên, hai đèn rọi chụm vào giữa và pháo giấy bắn ra từ hai bên.
 *
 * Giữa khung là ẢNH nên bật `quiet` (hiệu ứng tự bớt chi tiết ở vùng giữa).
 * ⚠️ Nền SÁNG: chữ nâu rạp xiếc và đỏ lều, textHalo là nệm KEM — ngược với mấy mẫu sinh nhật nền đêm.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới hồi trống đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  var RED = '#d8453f';
  var GOLD = '#f3b63c';
  var CREAM = '#fff6e2';

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var air = g.createRadialGradient(R.W * 0.5, R.H * 0.42, 0, R.W * 0.5, R.H * 0.42, Math.max(R.W, R.H) * 0.72);
    air.addColorStop(0, '#fbf1da');
    air.addColorStop(0.5, '#f2ddb6');
    air.addColorStop(1, '#d9b98a');
    g.fillStyle = air;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  /** Bóng đèn diềm lều: quầng ấm + ruột kem viền vàng */
  function bulb(ctx, cx, cy, r, alpha) {
    var halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 4.5);
    halo.addColorStop(0, 'rgba(255, 226, 150, ' + (0.8 * alpha).toFixed(3) + ')');
    halo.addColorStop(0.35, 'rgba(255, 200, 104, ' + (0.26 * alpha).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(255, 196, 90, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 4.5, 0, K.TAU);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.45, 0, K.TAU);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, K.TAU);
    ctx.fill();
  }

  K.define('sn-rap-xiec', {
    ink: '#5c2b1c',
    inkSoft: '#8a4a30',
    accent: '#d8453f',
    accentDeep: '#a32e2a',
    line: '150, 86, 56',
    // Chữ tên tô đỏ lều pha vàng kẹo: nền kem sáng nên các nấc SÁNG phải ít, không thì chữ mất nét
    metal: [[0, '#7a2c1c'], [0.42, '#d8453f'], [0.6, '#f3b63c'], [1, '#8a2a20']],
    shine: '255, 240, 208',
    textGlow: 'rgba(243, 182, 60, .55)',
    /* Nền SÁNG -> nệm sau chữ phải SÁNG. Nệm tối như mẫu nền đêm sẽ thành viền bẩn quanh chữ. */
    textHalo: 'rgba(255, 246, 226, .85)',
    /* Khối chữ nằm giữa lều, chỗ hai luồng đèn rọi quét qua -> trải thêm một nệm kem cho khỏi loang lổ. */
    textScrim: 'rgba(252, 240, 214, .56)',
    paper: '#fff8e8',
    paperStroke: 'rgba(150, 86, 56, .3)',
    // Ảnh in có dải SỌC ĐỎ - KEM chạy trên mép, hai đầu dải là bóng đèn diềm lều
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var e = Math.max(2, u * 0.44);
      var top = y + b * 0.42 - e;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + b * 0.3, top, w - b * 0.6, e);
      ctx.clip();
      ctx.fillStyle = CREAM;
      ctx.fillRect(x + b * 0.3, top, w - b * 0.6, e);
      ctx.fillStyle = RED;
      var step = e * 1.5;
      for (var sx = x + b * 0.3 - e; sx < x + w; sx += step) {
        ctx.beginPath();
        ctx.moveTo(sx, top + e);
        ctx.lineTo(sx + step * 0.5, top + e);
        ctx.lineTo(sx + step * 0.5 + e * 0.7, top);
        ctx.lineTo(sx + e * 0.7, top);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(150, 86, 56, .4)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
      ctx.restore();
      bulb(ctx, x + b * 0.34, top + e * 0.5, Math.max(1.6, u * 0.22), 0.9);
      bulb(ctx, x + w - b * 0.34, top + e * 0.5, Math.max(1.6, u * 0.22), 0.9);
    },
    blank: '#efdcbb',
    blankLine: '160, 100, 66',
    blankText: '92, 43, 28',
    blankLabel: '138, 74, 48',
    shadow: 'rgba(110, 56, 28, .5)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.44,
    mark: 'star',
    portrait: 'circle',         // ảnh nhân vật chính trong khung tròn như vòng diễn
    vignette: '96, 48, 24',
    wash: '252, 240, 214',      // cảnh cảm ơn: phủ kem cho chữ nâu nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-rap-xiec'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> sao giấy và đèn rọi bớt chen vào vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.tent = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.tent && R.tent.effect) R.tent.effect.destroy();
      R.tent = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.tent;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả hồi trống đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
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
      // 4 góc: bóng đèn diềm lều, chớp đuổi nhau theo vòng
      var chase = (wall / 2.4) % 1;
      ctx.save();
      [[m, m], [R.W - m, m], [R.W - m, R.H - m], [m, R.H - m]].forEach(function (p, i) {
        var near = Math.max(0, 1 - Math.abs(((i / 4 - chase + 1.5) % 1) - 0.5) * 5);
        bulb(ctx, p[0], p[1], u * 0.3, 0.5 + near * 0.5);
      });
      ctx.restore();
    }
  });
})(window);
