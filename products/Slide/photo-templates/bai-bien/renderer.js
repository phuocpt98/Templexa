/*
 * Mẫu slide ảnh cưới "Bãi biển hoàng hôn" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/bai-bien/effect.js). Trời hoàng hôn tím cam, mặt trời đậu chân trời rọi cột nắng, bọt sóng tràn lên cát.
 *
 * Giữa khung là ẢNH của khách nên bật `quiet`: effect tự dịu lại để ảnh nổi lên.
 * ⚠️ Nền TỐI: chữ sáng, `textHalo` là nệm TỐI — chép nhầm từ họ kia là chữ mất hút.
 * ⚠️ Không khai frame(): nền đã bám sẵn bốn mép trong effect.js.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp đầu tiên
  var FIRST_DROP = 2;

  /** Nền thay thế khi vì lí do nào đó không dựng được effect (không để khách thấy khung đen trơn). */
  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    g.fillStyle = '#2a1140';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(240, 137, 63, .3)');
    ph.addColorStop(0.5, 'rgba(107, 32, 80, .12)');
    ph.addColorStop(1, 'rgba(39, 26, 62, .6)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('bai-bien', {
    ink: '#fff7ee',
    inkSoft: '#ffe3c8',
    accent: '#ffc78f',
    accentDeep: '#ffd9ae',
    line: '255, 206, 158',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#fff8ec'], [0.35, '#ffd7a4'], [0.63, '#e89a62'], [1, '#fff0d8']],
    shine: '255, 232, 200',
    textGlow: 'rgba(255, 196, 140, .42)',
    textHalo: 'rgba(40, 12, 22, .88)',
    paper: '#3e1a38',
    paperStroke: 'rgba(255, 206, 158, .5)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 206, 158, .8)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(255, 206, 158, .32)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#3a1b36',
    blankLine: '255, 206, 158',
    blankText: '255, 247, 238',
    blankLabel: '255, 227, 200',
    shadow: 'rgba(0, 0, 0, .78)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.64,
    mark: 'dot',
    portrait: 'arch',
    vignette: '36, 10, 26',
    wash: '62, 24, 50',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['bai-bien'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.party = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.party && R.party.effect) R.party.effect.destroy();
      R.party = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.party;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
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
    }
  });
})(window);
