/*
 * Mẫu slide ảnh cưới "Đại dương" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/dai-duong/effect.js). Nhìn từ dưới mặt nước: cột nắng xuyên xuống, bọt khí nổi lên, đàn cá lướt ngang, đáy san hô.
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
    g.fillStyle = '#03122a';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(42, 127, 168, .3)');
    ph.addColorStop(0.5, 'rgba(12, 54, 96, .1)');
    ph.addColorStop(1, 'rgba(3, 18, 42, .6)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('dai-duong', {
    ink: '#eff9ff',
    inkSoft: '#c4e4f2',
    accent: '#8fd3ee',
    accentDeep: '#bfe9f8',
    line: '150, 220, 240',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#ffffff'], [0.36, '#cbeaf9'], [0.64, '#6fb6d9'], [1, '#e9f8ff']],
    shine: '206, 240, 255',
    textGlow: 'rgba(120, 206, 238, .4)',
    textHalo: 'rgba(1, 14, 30, .9)',
    paper: '#0a2d50',
    paperStroke: 'rgba(150, 220, 240, .45)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(150, 220, 240, .75)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(150, 220, 240, .3)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#0a284a',
    blankLine: '150, 220, 240',
    blankText: '239, 249, 255',
    blankLabel: '196, 228, 242',
    shadow: 'rgba(0, 0, 0, .8)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.64,
    mark: 'dot',
    portrait: 'arch',
    vignette: '1, 12, 28',
    wash: '6, 32, 62',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['dai-duong'];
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
