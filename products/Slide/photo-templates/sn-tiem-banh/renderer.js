/*
 * Mẫu slide ảnh cưới "Tiệm bánh ngọt" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/sn-tiem-banh/effect.js). Giấy gói bánh kem sữa, dải kem bắt bông mép trên, mưa cốm ngũ sắc, hàng cupcake cắm nến.
 *
 * Giữa khung là ẢNH của khách nên bật `quiet`: effect tự dịu lại để ảnh nổi lên.
 * ⚠️ Nền SÁNG: chữ tối, `textHalo` là nệm SÁNG — chép nhầm từ họ kia là chữ mất hút.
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
    g.fillStyle = '#fdf1e6';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(255, 250, 244, .55)');
    ph.addColorStop(0.5, 'rgba(253, 241, 230, 0)');
    ph.addColorStop(1, 'rgba(226, 150, 176, .3)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('sn-tiem-banh', {
    ink: '#7a3b52',
    inkSoft: '#a05f74',
    accent: '#e38aa6',
    accentDeep: '#c96a88',
    line: '226, 160, 184',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#c9718f'], [0.35, '#eaa0ba'], [0.63, '#b4546f'], [1, '#e8a7bd']],
    shine: '255, 240, 246',
    textGlow: 'rgba(255, 228, 238, .6)',
    textHalo: 'rgba(255, 253, 250, .95)',
    paper: '#fffaf5',
    paperStroke: 'rgba(226, 160, 184, .5)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 150, 176, .6)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(247, 211, 107, .45)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#f6dfe4',
    blankLine: '198, 120, 148',
    blankText: '122, 59, 82',
    blankLabel: '160, 95, 116',
    shadow: 'rgba(170, 110, 130, .45)',
    shadowAlpha: 0.48,
    portraitShadowAlpha: 0.42,
    mark: 'dot',
    portrait: 'arch',
    vignette: '226, 150, 176',
    wash: '250, 226, 232',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-tiem-banh'];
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
