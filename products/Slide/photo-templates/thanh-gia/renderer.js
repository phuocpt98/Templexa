/*
 * Mẫu slide ảnh "Thánh giá ánh sáng" — dành cho đôi uyên ương Công giáo, dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở
 * màn hình thông tin cưới (templates/thanh-gia/effect.js): thánh giá trắng ngà phát sáng trên đường chân trời rực vàng,
 * bụi sáng bay lên, mặt sàn phản chiếu. Mỗi lần sang cảnh mới thánh giá bừng sáng, vầng sáng lan toả ra khắp màn và sóng
 * sáng chạy dọc chân trời. Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall`, thả mốc chuyển cảnh ở đầu mỗi cảnh.
 * THÁNH GIÁ KHÔNG BỊ ẢNH CHE: mọi cảnh (ảnh lẫn chữ) vẽ gọn trong một vùng tránh thánh giá — khung ngang là phần bên
 * phải, khung dọc là phần dưới thánh giá (hiệu ứng nhận opts.crossBottom để thu ngắn thánh giá, chừa chỗ cho ảnh).
 * Ảnh in viền ngà ánh vàng, 4 góc khung là thánh giá nhỏ phát sáng; ảnh cô dâu chú rể khung tròn.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới có mốc chuyển cảnh đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;
  var IDS = ['opening', 'couple', 'storyTitle', 'story', 'segment', 'date', 'family', 'thanks'];

  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var H0 = H * (R.portrait ? 0.84 : 0.8);
    var sky = g.createLinearGradient(0, 0, 0, H0);
    sky.addColorStop(0, '#040303');
    sky.addColorStop(1, '#1d140b');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H0);
    g.fillStyle = '#0a0703';
    g.fillRect(0, H0, W, H - H0);
    g.fillStyle = 'rgba(255, 232, 186, .75)';
    g.fillRect(0, H0 - Math.max(1, R.u * 0.06), W, Math.max(1, R.u * 0.12));
    return c;
  }

  /** Vùng nội dung tránh thánh giá: khung ngang = phần bên phải, khung dọc = phần dưới thánh giá */
  function area(R) {
    return R.portrait
      ? { x: 0, y: R.H * 0.3, w: R.W, h: R.H * 0.53 }
      : { x: R.W * 0.42, y: 0, w: R.W * 0.56, h: R.H };
  }

  /** Vẽ cảnh mặc định của photo-kit gọn trong vùng nội dung (vùng gần vuông nên dùng bố cục ngang).
   *  hk: nén chiều cao — cảnh cô dâu chú rể lấy cỡ ảnh theo CHIỀU CAO, để nguyên thì 2 ảnh tròn chồng lên nhau trong
   *  vùng hẹp này. */
  function inArea(name, hk) {
    return function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = area(R);
      var pad = R.u * 1.5;
      ctx.save();
      ctx.beginPath();
      ctx.rect(a.x - pad, a.y - pad, a.w + pad * 2, a.h + pad * 2);
      ctx.clip();
      ctx.translate(a.x, a.y);
      R.W = a.w;
      R.H = a.h * (hk || 1);
      R.portrait = false;
      try {
        K.SCENES[name](ctx, R, s, lt, dur);
      } finally {
        R.W = W;
        R.H = H;
        R.portrait = P;
        ctx.restore();
      }
    };
  }

  var SCENES = {};
  IDS.forEach(function (id) { SCENES[id] = inArea(id); });
  SCENES.couple = inArea('couple', 0.6);

  /** Thánh giá nhỏ phát sáng (4 góc khung) — cùng hình với dấu ở đầu vạch của mẫu thông tin */
  function cross(ctx, x, y, h, a) {
    var w = h * 0.68;
    var s = h * 0.15;
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe3ad';
    ctx.fillRect(x - s / 2, y - h / 2, s, h);
    ctx.fillRect(x - w / 2, y - h / 2 + h * 0.26, w, s);
  }

  K.define('thanh-gia', {
    ink: '#fffaf0',
    inkSoft: '#f1e0bf',
    accent: '#ffe3ad',
    accentDeep: '#ffeecb',
    line: '255, 224, 170',
    metal: [[0, '#fffdf6'], [0.45, '#f6dfae'], [0.62, '#fffaf0'], [1, '#dcb87c']],
    shine: '255, 244, 214',
    textGlow: 'rgba(255, 190, 100, .5)',
    // chữ trên nền có bụi sáng: bóng tối mềm để luôn đọc rõ
    textHalo: 'rgba(6, 3, 1, .92)',
    paper: '#fdf6e8',
    paperStroke: 'rgba(255, 224, 170, .35)',
    blank: '#1b1409',
    blankLine: '224, 196, 140',
    blankText: '246, 232, 200',
    blankLabel: '214, 192, 148',
    shadow: 'rgba(255, 196, 110, .45)',
    shadowAlpha: 0.42,
    portraitShadowAlpha: 0.5,
    mark: 'diamond',
    portrait: 'circle',
    vignette: '6, 3, 1',
    wash: '10, 6, 2',

    scenes: SCENES,

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['thanh-gia'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          // khung dọc: thánh giá ngắn lại (chân ở 0,27 chiều cao) để phần dưới đủ chỗ cho ảnh
          crossBottom: 0.27
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.holy = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.holy && R.holy.effect) R.holy.effect.destroy();
      R.holy = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.holy;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Mốc chuyển cảnh đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
      // Cảnh bắt đầu lúc nền còn hiện dần (mở màn) thì hoãn tới FIRST_DROP như màn hình thông tin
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
      ctx.strokeStyle = 'rgba(255, 224, 170, .3)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: thánh giá nhỏ, sáng nhẹ theo nhịp thở của thánh giá lớn
      var pulse = 0.85 + 0.15 * Math.sin(wall * 0.9);
      ctx.shadowColor = 'rgba(255, 190, 100, .85)';
      ctx.shadowBlur = u * 0.8;
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        cross(ctx, p[0], p[1], u * 1.3, 0.95 * pulse);
      });
      ctx.restore();
    }
  });
})(window);
