/*
 * Mẫu slide ảnh sinh nhật "Hội độc thân vui tính" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn
 * hình thông tin (templates/sn-doc-than/effect.js): chiều sa mạc hồng đào, đồi cát, mấy chậu xương rồng
 * đội nón sinh nhật và nở hoa, bóng bay buộc dây, hoa giấy và tim nét mảnh bay lên.
 * Mỗi lần sang phần ảnh mới: xương rồng bật thêm hoa, hoa giấy bung ra, bóng nảy lên một nhịp.
 *
 * Giữa khung là ẢNH nên bật `quiet` (hoa giấy né hẳn vùng giữa).
 * ⚠️ Nền SÁNG: chữ nâu đất, textHalo là nệm KEM — ngược hẳn mẫu "Hội mê bia" cùng đợt (nền gỗ tối).
 * ⚠️ Không khai frame(): đồi cát và xương rồng đã bám sẵn chân khung trong effect.js.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var troi = g.createLinearGradient(0, 0, 0, R.H);
    troi.addColorStop(0, '#f8c9a6');
    troi.addColorStop(0.44, '#fdeedd');
    troi.addColorStop(1, '#efbb92');
    g.fillStyle = troi;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('sn-doc-than', {
    ink: '#6b3f2a',
    inkSoft: '#8c5a3f',
    accent: '#d4556f',
    accentDeep: '#b53f58',
    line: '176, 106, 70',
    // Tên khách tô màu HOA XƯƠNG RỒNG — nền sáng nên mọi nấc phải TỐI
    metal: [[0, '#e2657f'], [0.36, '#d4556f'], [0.68, '#b53f58'], [1, '#d4556f']],
    shine: '242, 116, 143',
    // Nền sa mạc SÁNG → nệm sau chữ phải SÁNG, đặt nệm tối là ra viền bẩn quanh từng chữ
    textHalo: 'rgba(255, 250, 240, .66)',
    paper: '#fff7ec',
    paperStroke: 'rgba(176, 106, 70, .45)',
    printRadius: 2.2,
    // Khung ảnh: viền kem dày kẻ chỉ đất nung, như tấm ảnh dán sổ tay
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(176, 106, 70, .5)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.46, y + b * 0.46, w - b * 0.92, h - b * 0.92);
      ctx.restore();
    },
    blank: '#f3ddc6',
    blankLine: '176, 106, 70',
    blankText: '107, 63, 42',
    blankLabel: '140, 90, 63',
    shadow: 'rgba(150, 95, 62, .35)',
    shadowAlpha: 0.38,
    portraitShadowAlpha: 0.34,
    mark: 'heart',
    portrait: 'arch',
    vignette: '214, 142, 100',
    wash: '253, 238, 221',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-doc-than'];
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
