/*
 * Mẫu slide ảnh sinh nhật "Hội mê bia" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin
 * (templates/sn-me-bia/effect.js): mặt bàn gỗ dưới đèn vàng, dải bọt bia tràn mép trên có giọt chảy xuống,
 * bong bóng sủi lên, hai vại bia đứng hai góc dưới, nắp chai rải trên bàn.
 * Mỗi lần sang phần ảnh mới: hai vại CỤNG NHAU, bọt bắn tung và đèn loé sáng.
 *
 * Giữa khung là ẢNH nên bật `quiet` (bong bóng né hẳn vùng giữa).
 * ⚠️ Nền TỐI: chữ kem bọt bia, điểm nhấn hổ phách, textHalo là nệm TỐI — ngược với mẫu nền sáng.
 * ⚠️ Không khai frame(): mép trên đã có dải bọt trong effect.js, vẽ thêm khung là đè hai lớp.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp cụng ly đầu tiên
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    g.fillStyle = '#38220f';
    g.fillRect(0, 0, R.W, R.H);
    var warm = g.createRadialGradient(R.W / 2, R.H * 0.1, 0, R.W / 2, R.H * 0.1, Math.max(R.W, R.H) * 0.9);
    warm.addColorStop(0, 'rgba(255, 198, 108, .4)');
    warm.addColorStop(1, 'rgba(24, 12, 4, .5)');
    g.fillStyle = warm;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('sn-me-bia', {
    ink: '#fbf3df',
    inkSoft: '#e4cfa4',
    accent: '#f3b74e',
    accentDeep: '#ffd98a',
    line: '243, 183, 78',
    // Tên khách rót màu BIA: vàng sáng trên, hổ phách sẫm dần xuống
    metal: [[0, '#fff3d4'], [0.32, '#f3b74e'], [0.68, '#d98a22'], [1, '#f7c86b']],
    shine: '255, 238, 196',
    textGlow: 'rgba(243, 183, 78, .5)',
    // Nền gỗ sẫm: nệm TỐI quanh chữ thường
    textHalo: 'rgba(16, 8, 2, .88)',
    paper: '#241405',
    paperStroke: 'rgba(243, 183, 78, .42)',
    // Khung ảnh: viền gỗ sẫm kẻ chỉ hổ phách, như tấm ảnh treo trong quán
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(243, 183, 78, .7)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(243, 183, 78, .26)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.74, y + b * 0.74, w - b * 1.48, h - b * 1.48);
      ctx.restore();
    },
    blank: '#1d1006',
    blankLine: '243, 183, 78',
    blankText: '251, 243, 223',
    blankLabel: '228, 207, 164',
    shadow: 'rgba(0, 0, 0, .78)',
    shadowAlpha: 0.66,
    portraitShadowAlpha: 0.6,
    mark: 'star',
    portrait: 'circle',
    vignette: '18, 9, 3',
    wash: '56, 34, 15',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-me-bia'];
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
