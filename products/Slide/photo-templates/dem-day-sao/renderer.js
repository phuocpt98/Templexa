/*
 * Mẫu slide ảnh "Đêm đầy sao – Van Gogh" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin cưới
 * (templates/dem-day-sao/effect.js): bầu trời nét cọ cuộn xoáy trôi không ngừng, sao có quầng vòng tròn, trăng lưỡi liềm
 * lồng trong hai chiếc nhẫn cưới, cây bách như ngọn lửa, ngôi làng lên đèn với nhà thờ tháp nhọn, đôi cô dâu chú rể nắm
 * tay trên đồi. Mỗi lần sang cảnh mới: chuông nhà thờ ngân, bồ câu bay lên, sao chổi vẽ trái tim quanh vòng xoáy.
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall`, thả mốc đổi cảnh ở đầu mỗi cảnh.
 * Chữ đặt đúng chỗ trời thưa nét của hiệu ứng: khung ngang các cảnh chữ (mở đầu, tiêu đề câu chuyện, ngày cưới, gia đình,
 * cảm ơn) vẽ trong NỬA PHẢI (textScene — bên trái là cây bách + vòng xoáy lớn); khung dọc chữ giữa màn, mở đầu / ngày
 * cưới / gia đình dời xuống dưới trái tim sao chổi.
 * Ảnh in trên nền vải canvas ngà viền vàng nhạt, 4 góc khung là ngôi sao Van Gogh (lõi vàng + một vòng quầng).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: tranh hiện ra 2 giây rồi mới có mốc chuyển cảnh đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0a1645');
    sky.addColorStop(0.7, '#1b3a86');
    sky.addColorStop(1, '#0c1a42');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    g.lineCap = 'round';
    for (var i = 0; i < 900; i++) {
      var x = K.hash(i * 3.1) * W;
      var y = K.hash(i * 5.3) * H * 0.75;
      g.strokeStyle = ['#2651ad', '#3669bf', '#5389cc', '#7aabd6'][i % 4];
      g.lineWidth = R.u * 0.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + R.u * 3, y + R.u * 0.6 * Math.sin(i));
      g.stroke();
    }
    return c;
  }

  /** Cảnh chữ mặc định của photo-kit đặt vào chỗ trời thưa nét của hiệu ứng.
   *  Khung ngang: vẽ trong NỬA PHẢI (x từ 0,44 W, rộng 0,54 W); stack = xếp chồng như khung dọc (gia đình 2 họ, lời cảm
   *  ơn) cho vừa nửa màn; shrink = thu cỡ chữ (R.u); landTop / landK = dịch xuống landTop·H rồi nén chiều cao còn landK.
   *  Khung dọc: portTop / portK tương tự — dời chữ xuống dưới trái tim sao chổi (hiệu ứng vẽ ở 0,12–0,26 H). */
  function textScene(name, o) {
    o = o || {};
    return function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      ctx.save();
      if (P) {
        ctx.translate(0, H * (o.portTop || 0));
        R.H = H * (o.portK || 1);
      } else {
        ctx.translate(W * 0.44, H * (o.landTop || 0));
        R.W = W * 0.54;
        R.H = H * (o.landK || 1);
        if (o.stack) R.portrait = true;
        if (o.shrink) R.u = u * o.shrink;
      }
      try {
        K.SCENES[name](ctx, R, s, lt, dur);
      } finally {
        R.W = W;
        R.H = H;
        R.u = u;
        R.portrait = P;
        ctx.restore();
      }
    };
  }

  /** Lời cảm ơn: ảnh bìa mờ phủ cả màn như bản gốc; khung ngang chữ trong nửa phải (xếp như khung dọc cho đoạn văn rộng
   *  hơn, dịch lên cho chữ ký khỏi sát mép dưới) */
  var halfThanks = textScene('thanks', { stack: true, shrink: 0.85, landTop: -0.05 });
  function thanksHalf(ctx, R, s, lt, dur) {
    if (R.portrait) return K.SCENES.thanks(ctx, R, s, lt, dur);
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
    halfThanks(ctx, R, s2, lt, dur);
  }

  /** Ngôi sao Van Gogh nhỏ: lõi vàng + một vòng quầng */
  function vgStar(ctx, x, y, r, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6c8';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.3, 0, K.TAU);
    ctx.fill();
    ctx.strokeStyle = '#f6d451';
    ctx.lineWidth = r * 0.16;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.42, 0, K.TAU);
    ctx.stroke();
    ctx.globalAlpha = a * 0.8;
    ctx.lineWidth = r * 0.14;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.8, 0, K.TAU);
    ctx.stroke();
  }

  K.define('dem-day-sao', {
    ink: '#fff6d6',
    inkSoft: '#e2ecef',
    accent: '#f6d451',
    accentDeep: '#ffe08a',
    line: '246, 214, 110',
    metal: [[0, '#fff8dc'], [0.45, '#f6d86a'], [0.62, '#fffbe8'], [1, '#e0b545']],
    shine: '255, 244, 200',
    textGlow: 'rgba(246, 196, 70, .5)',
    // chữ trên nền nét cọ nhiều màu: bóng xanh đêm đậm để luôn đọc rõ
    textHalo: 'rgba(4, 8, 30, .94)',
    /* Cảnh ngày cưới rơi đúng vào vùng xoáy sáng nhất của bức tranh — chữ trắng trên đó không đọc nổi,
       nên hạ nền xuống bằng một nệm xanh đêm mờ (user báo chữ ngày khó nhìn, 2026-10-01). */
    textScrim: 'rgba(6, 12, 42, .62)',
    paper: '#f5efdc',
    paperStroke: 'rgba(246, 214, 110, .4)',
    blank: '#132456',
    blankLine: '120, 160, 220',
    blankText: '220, 232, 245',
    blankLabel: '170, 190, 220',
    shadow: 'rgba(4, 10, 40, .7)',
    shadowAlpha: 0.55,
    portraitShadowAlpha: 0.55,
    mark: 'star',
    portrait: 'circle',
    vignette: '4, 8, 28',
    wash: '8, 16, 48',

    scenes: {
      opening: textScene('opening', { portTop: 0.08, portK: 0.88 }),
      storyTitle: textScene('storyTitle'),
      date: textScene('date', { portTop: 0.08, portK: 0.88 }),
      family: textScene('family', { stack: true, shrink: 0.74, landTop: 0.02, landK: 0.9, portTop: 0.13, portK: 0.84 }),
      thanks: thanksHalf
    },

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['dem-day-sao'];
      var effect = null;
      try {
        // khung dọc: trái tim sao chổi lên cao + nhỏ lại cho khỏi chạm chữ (bộ khung ảnh đặt chữ cao hơn màn thông tin)
        effect = tpl ? tpl.createEffect(canvas, { manual: true, width: R.W, height: R.H, density: (R.preview ? 0.55 : 1) * R.density, heartY: 0.155, heartSize: 0.26 }) : null;
      } catch (err) {
        effect = null;
      }
      R.starry = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.starry && R.starry.effect) R.starry.effect.destroy();
      R.starry = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.starry;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Mốc chuyển cảnh đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
      // Cảnh bắt đầu lúc tranh còn đang hiện ra (mở màn) thì hoãn tới FIRST_DROP như màn hình thông tin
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
      ctx.strokeStyle = 'rgba(246, 214, 110, .32)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: ngôi sao Van Gogh nhấp nháy nhẹ
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p, i) {
        vgStar(ctx, p[0], p[1], u * 1.1 * (0.92 + 0.08 * Math.sin(wall * 1.3 + i * 1.7)), 0.95);
      });
      ctx.restore();
    }
  });
})(window);
