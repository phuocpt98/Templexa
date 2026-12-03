/*
 * Mẫu slide ảnh "Biển ánh kim" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin cưới
 * (templates/bien-anh-kim/effect.js): biển hạt vàng gợn sóng tới chân trời, cột sáng vàng giữa chân trời, mưa ánh sáng
 * và bokeh bay lên. Mỗi lần sang cảnh mới: chân trời sáng dần, gợn sóng êm lan trên biển hạt, hạt sáng dâng lên chậm rãi
 * (chuyển cảnh nhẹ nhàng, mượt như bản thông tin). Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall`, thả mốc
 * đổi cảnh ở đầu mỗi cảnh.
 * Chân trời rực sáng ở 0,8 chiều cao nên chữ được nâng lên cho khỏi đè vùng sáng nhất: mở đầu / cô dâu chú rể / ngày
 * cưới / gia đình / tiêu đề câu chuyện vẽ gọn trong 84–90% chiều cao phía trên (lifted), lời cảm ơn dịch lên (ảnh bìa mờ
 * vẫn phủ cả màn).
 * Ảnh in viền ngà ánh vàng, 4 góc khung là sao 4 cánh, ảnh cô dâu chú rể khung tròn.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới có mốc chuyển cảnh đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var H0 = H * (R.portrait ? 0.79 : 0.8);
    var sky = g.createLinearGradient(0, 0, 0, H0);
    sky.addColorStop(0, '#040302');
    sky.addColorStop(1, '#2c1c07');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H0);
    g.fillStyle = '#140d04';
    g.fillRect(0, H0, W, H - H0);
    for (var i = 0; i < 2400; i++) {
      g.globalAlpha = 0.25 + 0.75 * K.hash(i * 7.9);
      g.fillStyle = K.hash(i * 9.7) < 0.5 ? '#f6c56a' : '#fff1c8';
      g.fillRect(K.hash(i * 3.1) * W, H0 + Math.pow(K.hash(i * 2.3), 1.6) * (H - H0), 1.5, 1.5);
    }
    return c;
  }

  /** Cảnh chữ mặc định của photo-kit vẽ gọn trong k phần chiều cao phía trên (vị trí dọc tính theo R.H) */
  function lifted(name, k) {
    return function (ctx, R, s, lt, dur) {
      var H = R.H;
      R.H = H * k;
      try {
        K.SCENES[name](ctx, R, s, lt, dur);
      } finally {
        R.H = H;
      }
    };
  }

  /** Lời cảm ơn: ảnh bìa mờ phủ cả màn như bản gốc, chữ dịch lên (chữ xếp theo u nên không nén được như lifted) */
  function thanksLifted(ctx, R, s, lt, dur) {
    var img = s.cover ? R.image(s.cover) : null;
    if (img) {
      var eb = K.enter(lt, 0, 2) * K.leave(lt, dur, 1.3);
      ctx.globalAlpha = 0.2 * eb;
      K.drawCover(ctx, img, 0, 0, R.W, R.H, K.kenBurns(71, lt, dur, 0.08));
      ctx.globalAlpha = eb;
      ctx.drawImage(R.wash, 0, 0);
      ctx.globalAlpha = 1;
    }
    var s2 = {};
    for (var key in s) s2[key] = s[key];
    s2.cover = null;
    ctx.save();
    ctx.translate(0, -R.H * (R.portrait ? 0.05 : 0.08));
    try {
      K.SCENES.thanks(ctx, R, s2, lt, dur);
    } finally {
      ctx.restore();
    }
  }

  K.define('bien-anh-kim', {
    ink: '#fff7e4',
    inkSoft: '#f0dcb0',
    accent: '#ffd56b',
    accentDeep: '#ffe6a6',
    line: '255, 214, 120',
    metal: [[0, '#fffaf0'], [0.45, '#f5d58a'], [0.62, '#fff6de'], [1, '#d9ae5c']],
    shine: '255, 240, 200',
    textGlow: 'rgba(255, 184, 70, .5)',
    // chữ trên nền có mưa ánh sáng: bóng tối mềm để luôn đọc rõ
    textHalo: 'rgba(8, 4, 0, .92)',
    paper: '#fbf4e4',
    paperStroke: 'rgba(255, 214, 120, .35)',
    blank: '#1d1407',
    blankLine: '220, 180, 110',
    blankText: '245, 226, 180',
    blankLabel: '210, 186, 130',
    shadow: 'rgba(255, 184, 70, .45)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.5,
    mark: 'star',
    portrait: 'circle',
    vignette: '8, 5, 1',
    wash: '12, 8, 2',

    scenes: {
      opening: lifted('opening', 0.9),
      couple: lifted('couple', 0.88),       // tên dưới 2 ảnh tròn mặc định nằm đúng chân trời rực sáng
      storyTitle: lifted('storyTitle', 0.9),
      date: lifted('date', 0.9),
      family: lifted('family', 0.84),
      thanks: thanksLifted
    },

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['bien-anh-kim'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, { manual: true, width: R.W, height: R.H, density: (R.preview ? 0.55 : 1) * R.density }) : null;
      } catch (err) {
        effect = null;
      }
      R.gold = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.gold && R.gold.effect) R.gold.effect.destroy();
      R.gold = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.gold;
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
      ctx.strokeStyle = 'rgba(255, 214, 120, .3)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: sao 4 cánh ánh kim lấp lánh nhẹ
      var pulse = 0.8 + 0.2 * Math.sin(wall * 1.1);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p, i) {
        ctx.globalAlpha = 0.9 * (0.85 + 0.15 * Math.sin(wall * 1.7 + i * 1.6));
        K.markShape(ctx, 'star', p[0], p[1], u * 0.45 * pulse, '#ffe6a6');
      });
      ctx.restore();
    }
  });
})(window);
