/*
 * Mẫu slide ảnh cưới "Đôi uyên ương" (uyen-uong) — bản slide ảnh của màn thông tin cùng tên. Nền (trời trắng ngà có quầng
 * nắng, mặt hồ bạc nửa dưới với lá sen, đôi uyên ương bồng bềnh cùng bóng nước, cánh hoa trắng rơi) + chuyển cảnh (vòng
 * sóng lan ra giữa hai con chim, cánh hoa bay lên, mặt hồ sáng bừng) là effect của màn thông tin.
 *
 * Mẫu NỀN SÁNG (`sang: true`): viền khung là nét bạc lam đặc + bóng xám xanh mờ, không phát quang cộng sáng.
 * Bảy bố cục lấy HỒ SEN làm ý chính — lá sen, gợn sóng tròn, quạt lụa, cầu đá, thuỷ tạ, tranh lụa; tông trắng bạc, xanh
 * lá sen nhạt, gỗ nâu nhạt, điểm hồng phấn ở hoa sen:
 *   la-sen      1 ảnh  ảnh nằm trên một lá sen tròn (gân toả, khía chữ V, búp sen hồng nép mép lá), gợn sóng tròn lan ra;
 *                      tên đôi trên dải lụa trắng phía dưới
 *   quat-tron   1 ảnh  quạt tròn lụa trắng: ảnh là mặt quạt, vành tre, cán tre, tua hồng đung đưa
 *   cau-da      2 ảnh  cầu đá hai nhịp: ảnh trong hai lòng vòm, lan can trên mặt cầu, bóng vòm gợn dưới nước
 *   gon-song    3 ảnh  ba ảnh tròn như ba giọt nước rơi xuống hồ, mỗi ảnh có vòng gợn sóng lan ra (lệch nhịp nhau)
 *   bon-la-sen  4 ảnh  bốn lá sen to nhỏ trôi bồng bềnh so le trên mặt hồ
 *   thuy-ta     5 ảnh  nhà thuỷ tạ: năm ô cửa vòm trên vách trắng cột gỗ, mái ngói xám cong đầu đao, chân cột soi bóng
 *                      (khổ dọc: hai tầng 2 + 3)
 *   tranh-lua   6 ảnh  sáu bức tranh lụa treo trên hai sào tre (khổ dọc ba sào), trục cuộn gỗ ở chân, đung đưa rất khẽ
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Gợn sóng là vòng tròn lan đều tính từ (lt / chu kỳ) % 1 — không dùng hạt ngẫu nhiên, video giống hệt màn chiếu.
 * ⚠️ Bóng nước dưới cầu / thuỷ tạ chỉ là NÉT (không lật ảnh) — ảnh lật gương sẽ ngược chữ, ngược mặt.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var BAC = '150, 170, 192';
  var BONG = '64, 84, 108';
  var TRANG = '255, 253, 248';
  var MUC = '#3f4d5c';
  var GO = '#9a8068';
  var GO_DAM = '#6e5846';
  var HONG = '232, 170, 170';

  /* ───────────── hồ sen ───────────── */

  /**
   * Lá sen tròn quanh ảnh: vành lá từ r tới r·1,14 (khía chữ V ở góc `khia`), gân toả, mép lá sẫm. Vẽ TRƯỚC ảnh — ảnh đè
   * lên lòng lá. `alpha` độ hiện.
   */
  function laSen(ctx, R, cx, cy, r, khia, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var ro = r * 1.14;
    var w = 0.16;
    ctx.save();
    ctx.globalAlpha = alpha;
    // bóng lá trên mặt nước (cùng hình khía, dời xuống)
    ctx.fillStyle = 'rgba(' + BONG + ', .12)';
    ctx.beginPath();
    vanh(ctx, cx + u * 0.6, cy + u * 1.4, r, ro, khia, w);
    ctx.fill();
    var gr = ctx.createRadialGradient(cx - ro * 0.3, cy - ro * 0.35, r * 0.4, cx, cy, ro);
    gr.addColorStop(0, '#d2dfcc');
    gr.addColorStop(0.75, '#a7bda3');
    gr.addColorStop(1, '#86a08a');
    ctx.fillStyle = gr;
    ctx.beginPath();
    vanh(ctx, cx, cy, r, ro, khia, w);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80, 110, 86, .55)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.stroke();
    // gân lá toả từ tâm (chỉ lộ ở vành)
    ctx.strokeStyle = 'rgba(235, 243, 230, .7)';
    ctx.lineWidth = Math.max(1, u * 0.09);
    ctx.beginPath();
    for (var i = 0; i < 22; i++) {
      var g = khia + w + (i + 0.5) / 22 * (TAU - 2 * w);
      ctx.moveTo(cx + Math.cos(g) * r * 0.97, cy + Math.sin(g) * r * 0.97);
      ctx.lineTo(cx + Math.cos(g) * ro * 0.97, cy + Math.sin(g) * ro * 0.97);
    }
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Vành lá (r·0,97 → ro) chừa khía chữ V quanh góc `khia`, nửa độ mở `w`. Chỉ là VÀNH, không phải hình quạt kín: lúc ảnh
   * đang mờ dần mà lá kín cả lòng thì khía hiện thành một nêm sáng cắt ngang ảnh.
   */
  function vanh(ctx, cx, cy, r, ro, khia, w) {
    ctx.arc(cx, cy, ro, khia + w, khia - w + TAU);
    ctx.lineTo(cx + Math.cos(khia) * r * 0.97, cy + Math.sin(khia) * r * 0.97);
    ctx.closePath();
    ctx.moveTo(cx + r * 0.97, cy);
    ctx.arc(cx, cy, r * 0.97, 0, TAU, true);
  }

  /** Búp sen hồng nhỏ: năm cánh ôm nhau, chóp hồng phấn, cuống ngắn. (x, y) là gốc búp, cao `h`. */
  function bupSen(ctx, R, x, y, h, alpha, lac) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(lac || 0);
    ctx.strokeStyle = '#8fa894';
    ctx.lineWidth = Math.max(1.5, h * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, h * 0.5);
    ctx.stroke();
    [[-0.5, 0.75], [0.5, 0.75], [-0.22, 0.95], [0.22, 0.95], [0, 1]].forEach(function (c) {
      ctx.save();
      ctx.rotate(c[0] * 0.55);
      var gr = ctx.createLinearGradient(0, 0, 0, -h * c[1]);
      gr.addColorStop(0, '#fbf6f2');
      gr.addColorStop(0.6, '#f6e2e0');
      gr.addColorStop(1, 'rgb(' + HONG + ')');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-h * 0.3, -h * c[1] * 0.5, 0, -h * c[1]);
      ctx.quadraticCurveTo(h * 0.3, -h * c[1] * 0.5, 0, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(190, 130, 130, .45)';
      ctx.lineWidth = Math.max(1, h * 0.02);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  /** Gợn sóng tròn: `so` vòng lan từ r0 tới r1 theo chu kỳ `ck`, mờ dần khi lan; nét trắng + nét bạc lam mảnh. */
  function gonSong(ctx, R, cx, cy, r0, r1, lt, alpha, so, ck, pha, dep) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    for (var i = 0; i < so; i++) {
      var k = ((lt + (pha || 0)) / ck + i / so) % 1;
      var rr = r0 + (r1 - r0) * k;
      var a = alpha * Math.pow(1 - k, 1.6) * K.smooth(k / 0.15);
      if (a <= 0.01) continue;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rr, rr * (dep || 1), 0, 0, TAU);
      ctx.lineWidth = Math.max(1.5, u * 0.35);
      ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.85 * a).toFixed(3) + ')';
      ctx.stroke();
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.strokeStyle = 'rgba(' + BAC + ', ' + (0.8 * a).toFixed(3) + ')';
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Tên đôi trên một dải lụa trắng bo tròn viền chỉ bạc (nền trời trắng có quầng nắng, chữ mực cần nền phẳng). */
  function tenLua(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 7;
    var h = cap.height + u * 2.4;
    ctx.save();
    ctx.globalAlpha = en;
    ctx.fillStyle = 'rgba(' + BONG + ', .1)';
    K.roundRectPath(ctx, x - w / 2 + u * 0.4, y - h / 2 + u * 0.8, w, h, h / 2);
    ctx.fill();
    K.roundRectPath(ctx, x - w / 2, y - h / 2, w, h, h / 2);
    ctx.fillStyle = 'rgba(255, 254, 250, .93)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + BAC + ', .9)';
    ctx.lineWidth = Math.max(1.5, u * 0.16);
    ctx.stroke();
    K.roundRectPath(ctx, x - w / 2 + u * 0.55, y - h / 2 + u * 0.55, w - u * 1.1, h - u * 1.1, h / 2 - u * 0.55);
    ctx.strokeStyle = 'rgba(192, 138, 104, .55)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /** Lối vào: món đồ nổi lên (dời xuống → về chỗ) trong 1,1 giây. */
  function noi(R, lt, tre) {
    return (1 - K.easeOut((lt - 0.2 - (tre || 0)) / 1.1)) * R.u * 2.5;
  }

  /** Một lá sen có ảnh, bồng bềnh: lá + ảnh + viền + búp sen tuỳ chọn. */
  function laAnh(ctx, R, slot, cx, cy, r, lt, dur, tre, bup) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var u = R.u;
    var y = cy + noi(R, lt, tre) + Math.sin(lt * 0.8 + slot.index * 1.3) * u * 0.35;
    var khia = -PI / 2 + (K.hash(slot.index * 2.7) - 0.5) * 1.6 + (K.hash(slot.index) < 0.5 ? PI * 0.6 : -PI * 0.6);
    gonSong(ctx, R, cx, y, r * 1.18, r * 1.75, lt, a * 0.8, 2, 5, slot.index * 1.1);
    laSen(ctx, R, cx, y, r, khia, a);
    S.anh(ctx, R, slot, S.tron(cx, y, r), cx - r, y - r, r * 2, r * 2, lt, dur, a);
    S.vien(ctx, R, S.tron(cx, y, r), a, 0.5);
    if (bup) bupSen(ctx, R, cx + Math.cos(bup) * r * 1.06, y + Math.sin(bup) * r * 1.06, r * 0.32, a * K.smooth((lt - 0.6 - tre) / 0.8), Math.sin(lt * 0.9) * 0.05 + 0.15);
  }

  /** Mái ngói xám cong đầu đao từ x0 tới x1, chân mái ở y, cao h: mặt ngói có rãnh dọc, bờ nóc sẫm, hai đầu đao vểnh. */
  function maiNgoi(ctx, R, x0, x1, y, h, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var w = x1 - x0;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x0 - u * 1.5, y - h * 0.35);
    ctx.quadraticCurveTo(x0 + w * 0.06, y + h * 0.05, x0 + w * 0.14, y);
    ctx.lineTo(x1 - w * 0.14, y);
    ctx.quadraticCurveTo(x1 - w * 0.06, y + h * 0.05, x1 + u * 1.5, y - h * 0.35);
    ctx.lineTo(x1 - w * 0.1, y - h * 0.82);
    ctx.lineTo(x0 + w * 0.1, y - h * 0.82);
    ctx.closePath();
    var gr = ctx.createLinearGradient(0, y - h, 0, y);
    gr.addColorStop(0, '#6b7886');
    gr.addColorStop(1, '#9aa6b2');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(60, 72, 86, .35)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.beginPath();
    for (var x = x0; x <= x1; x += u * 1.4) {
      ctx.moveTo(x, y - h);
      ctx.lineTo(x + (x - (x0 + x1) / 2) * 0.08, y + u);
    }
    ctx.stroke();
    ctx.restore();
    // bờ nóc
    ctx.fillStyle = '#4e5a68';
    ctx.fillRect(x0 + w * 0.08, y - h * 0.92, w * 0.84, h * 0.14);
    // diềm mái
    ctx.fillStyle = '#f2efe8';
    ctx.fillRect(x0 + w * 0.1, y, w * 0.8, u * 0.6);
    ctx.restore();
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* LÁ SEN: ảnh trên lá sen tròn giữa hồ, gợn sóng lan ra, búp sen hồng nép mép lá; tên đôi trên dải lụa. */
    'la-sen': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var slot = s.slots[0];
      var r = P ? W * 0.38 : H * 0.33;
      laAnh(ctx, R, slot, W / 2, P ? H * 0.4 : H * 0.42, r, lt, dur, 0, PI * 0.2);
      tenLua(ctx, R, W / 2, P ? H * 0.71 : H * 0.905, lt, dur, 1.4);
    },

    /* QUẠT TRÒN LỤA: ảnh là mặt quạt tròn lụa trắng, vành tre, cán tre, tua hồng đung đưa. */
    'quat-tron': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var r = P ? W * 0.38 : H * 0.31;
      var cx = W / 2;
      var cy = (P ? H * 0.36 : H * 0.38) + noi(R, lt, 0);
      var a = S.hien(lt, dur);
      if (a <= 0.01) return;
      var lua = u * 1.6;
      var can = r * (P ? 0.62 : 0.46);
      var lac = Math.sin(lt * 0.7) * 0.012;
      ctx.save();
      ctx.translate(cx, cy + r + can);
      ctx.rotate(lac);
      ctx.translate(-cx, -(cy + r + can));
      S.quang(ctx, R, cx, cy, r * 2.3, a);
      // cán tre: thân nâu nhạt, đốt tre, đầu núm
      ctx.save();
      ctx.globalAlpha = a;
      var gc = ctx.createLinearGradient(cx - u, 0, cx + u, 0);
      gc.addColorStop(0, GO_DAM);
      gc.addColorStop(0.45, '#c9b08e');
      gc.addColorStop(1, GO);
      ctx.fillStyle = gc;
      ctx.fillRect(cx - u * 0.8, cy + r - u, u * 1.6, can + u);
      ctx.fillStyle = GO_DAM;
      ctx.fillRect(cx - u * 0.9, cy + r + can * 0.5, u * 1.8, u * 0.35);
      ctx.beginPath();
      ctx.arc(cx, cy + r + can, u * 1.05, 0, TAU);
      ctx.fill();
      ctx.restore();
      // tua hồng: dây + núm + chùm sợi đung đưa (xoay quanh núm)
      var tx = cx;
      var ty = cy + r + can + u;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(tx, ty);
      ctx.rotate(Math.sin(lt * 1.1) * 0.12);
      ctx.strokeStyle = 'rgb(' + HONG + ')';
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, u * 2.2);
      for (var i = -4; i <= 4; i++) {
        ctx.moveTo(i * u * 0.12, u * 2.8);
        ctx.lineTo(i * u * 0.28, u * 6.2);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgb(214, 140, 140)';
      ctx.beginPath();
      ctx.ellipse(0, u * 2.6, u * 0.6, u * 0.75, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      // mặt lụa (vành lụa trắng quanh ảnh) + vành tre
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(' + BONG + ', .12)';
      ctx.beginPath();
      ctx.arc(cx + u * 0.5, cy + u * 1.2, r + lua, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 254, 250, .96)';
      ctx.beginPath();
      ctx.arc(cx, cy, r + lua, 0, TAU);
      ctx.fill();
      ctx.restore();
      S.anh(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = 'rgba(' + BAC + ', .9)';
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.beginPath();
      ctx.arc(cx, cy, r + u * 0.25, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = GO;
      ctx.lineWidth = u * 0.7;
      ctx.beginPath();
      ctx.arc(cx, cy, r + lua + u * 0.3, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 240, 210, .6)';
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.beginPath();
      ctx.arc(cx, cy, r + lua + u * 0.3, PI * 1.05, PI * 1.45);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    },

    /* CẦU ĐÁ HAI NHỊP: ảnh trong hai lòng vòm cầu đá, lan can trên mặt cầu, bóng vòm gợn dưới nước. */
    'cau-da': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var aC = S.hien(lt, dur) * K.smooth((lt - 0.1) / 0.6);
      var vw = P ? W * 0.38 : W * 0.3;                                    // bề ngang lòng vòm
      var vh = P ? H * 0.44 : H * 0.55;
      var xs = P ? [0.27, 0.73] : [0.3, 0.7];
      var nuoc = P ? H * 0.765 : H * 0.725;                              // mặt nước = chân vòm (khớp mặt hồ của nền)
      var yd = nuoc - vh;                                                // đỉnh lòng vòm
      var x0 = P ? W * 0.045 : W * 0.04;
      var x1 = W - x0;
      var doc = P ? W * 0.02 : W * 0.06;                                 // hai đầu cầu dốc xuống mặt nước
      var vanhDa = u * 1.6;                                              // bề dày vành đá vòm
      var mat = yd - vanhDa - (P ? H * 0.03 : H * 0.045);                // mặt cầu ở giữa
      var cong = P ? H * 0.02 : H * 0.035;                               // độ võng mặt cầu về hai đầu
      function yMat(x) {
        var q = (x - W / 2) / ((x1 - x0) / 2 - doc);
        var y = mat + cong * Math.min(1, q * q);
        var ra = Math.max(0, Math.abs(x - W / 2) - ((x1 - x0) / 2 - doc)) / doc;
        return y + (nuoc - u * 2 - y) * ra * ra;
      }
      if (aC > 0.01) {
        // thân cầu: khối đá trừ hai lòng vòm (evenodd)
        ctx.save();
        ctx.globalAlpha = aC;
        ctx.beginPath();
        ctx.moveTo(x0, nuoc);
        for (var k = 0; k <= 24; k++) {
          var xx = x0 + (x1 - x0) * k / 24;
          ctx.lineTo(xx, yMat(xx));
        }
        ctx.lineTo(x1, nuoc);
        ctx.closePath();
        xs.forEach(function (f) { vom(ctx, f * W, yd, vw, vh); });
        var gr = ctx.createLinearGradient(0, mat, 0, nuoc);
        gr.addColorStop(0, '#eceae4');
        gr.addColorStop(1, '#cfccc4');
        ctx.fillStyle = gr;
        ctx.fill('evenodd');
        ctx.save();
        ctx.clip('evenodd');
        // mạch đá: hàng gạch so le
        ctx.strokeStyle = 'rgba(120, 116, 106, .16)';
        ctx.lineWidth = Math.max(1, u * 0.08);
        ctx.beginPath();
        var bh = u * 2.2;
        for (var y = mat - cong, hang = 0; y < nuoc; y += bh, hang++) {
          ctx.moveTo(x0, y);
          ctx.lineTo(x1, y);
          for (var x = x0 + (hang % 2 ? u * 2.4 : 0); x < x1; x += u * 4.8) {
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + bh);
          }
        }
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = 'rgba(' + BONG + ', .45)';
        ctx.lineWidth = Math.max(1, u * 0.14);
        ctx.stroke();
        // vành đá vòm: viên đá hình nêm xếp quanh cung, viên khoá to ở đỉnh
        xs.forEach(function (f) {
          var cx = f * W;
          var rv = vw / 2;
          var cy = yd + rv;
          ctx.fillStyle = '#e2ded5';
          ctx.beginPath();
          ctx.arc(cx, cy, rv + vanhDa, PI, 0);
          ctx.lineTo(cx + rv, cy);
          ctx.arc(cx, cy, rv, 0, PI, true);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(110, 106, 96, .45)';
          ctx.lineWidth = Math.max(1, u * 0.1);
          ctx.stroke();
          ctx.beginPath();
          for (var n = 1; n < 15; n++) {
            var g = PI + n / 15 * PI;
            ctx.moveTo(cx + Math.cos(g) * rv, cy + Math.sin(g) * rv);
            ctx.lineTo(cx + Math.cos(g) * (rv + vanhDa), cy + Math.sin(g) * (rv + vanhDa));
          }
          ctx.stroke();
          ctx.fillStyle = '#d6d1c6';
          ctx.fillRect(cx - u * 1.1, yd - vanhDa - u * 0.5, u * 2.2, vanhDa + u * 0.9);
          ctx.strokeRect(cx - u * 1.1, yd - vanhDa - u * 0.5, u * 2.2, vanhDa + u * 0.9);
        });
        // lan can: tay vịn + trụ
        ctx.strokeStyle = '#b9b5ab';
        ctx.lineWidth = u * 0.5;
        ctx.beginPath();
        for (var j = 0; j <= 24; j++) {
          var xl = x0 + u + (x1 - x0 - u * 2) * j / 24;
          if (j) ctx.lineTo(xl, yMat(xl) - u * 2.2);
          else ctx.moveTo(xl, yMat(xl) - u * 2.2);
        }
        ctx.stroke();
        ctx.fillStyle = '#c4c0b6';
        for (var t = 0; t <= 12; t++) {
          var xt = x0 + u + (x1 - x0 - u * 2) * t / 12;
          ctx.fillRect(xt - u * 0.35, yMat(xt) - u * 2.8, u * 0.7, u * 2.8);
        }
        ctx.restore();
        // bóng vòm dưới nước: nửa vòm úp ngược bằng nét, gợn ngang
        ctx.save();
        ctx.globalAlpha = aC * 0.45;
        ctx.strokeStyle = 'rgba(' + BONG + ', .55)';
        ctx.lineWidth = Math.max(1, u * 0.18);
        xs.forEach(function (f, i) {
          for (var m = 0; m < 5; m++) {
            var yy = nuoc + u * 1.2 + m * u * 1.5;
            var rr = vw / 2 * (1 - m * 0.06);
            var dx = Math.sin(lt * 1.2 + m * 1.3 + i) * u * 0.6;
            ctx.beginPath();
            ctx.ellipse(f * W + dx, yy, rr, u * 0.4, 0, 0, PI);
            ctx.stroke();
          }
        });
        ctx.restore();
      }
      s.slots.forEach(function (slot, i) {
        var tre = 0.2 + i * 0.15;
        var a = S.hien(lt, dur, tre);
        var cx = xs[i] * W;
        var hinh = function (g) { vom(g, cx, yd, vw, vh); };
        S.anh(ctx, R, slot, hinh, cx - vw / 2, yd, vw, vh, lt, dur, a);
        S.vien(ctx, R, hinh, a, 0.5);
      });
      gonSong(ctx, R, W / 2, nuoc + u * 2, W * 0.08, W * 0.3, lt, aC * 0.6, 2, 6, 0, 0.12);
    },

    /* BA VÒNG GỢN SÓNG: ba ảnh tròn như ba giọt nước rơi xuống hồ, mỗi ảnh một chùm gợn sóng lệch nhịp. */
    'gon-song': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.3, 0.21, 0.24], [0.68, 0.5, 0.26], [0.3, 0.79, 0.24]]     // [cx, cy, r (phần W)]
        : [[0.17, 0.4, 0.12], [0.5, 0.58, 0.145], [0.83, 0.4, 0.12]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var tre = i * 0.22;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var r = c[2] * W;
        var cx = c[0] * W;
        var cy = c[1] * H + noi(R, lt, tre);
        // giọt nước rơi chạm mặt → vòng gợn đầu tiên toả mạnh, sau đó gợn đều
        var cham = K.smooth((lt - 0.3 - tre) / 0.3);
        gonSong(ctx, R, cx, cy, r * 1.04, r * 1.55, lt, a * cham, 3, 3.6, i * 1.2);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(' + BONG + ', .12)';
        ctx.beginPath();
        ctx.arc(cx + u * 0.5, cy + u * 1.2, r * 1.03, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, .95)';
        ctx.beginPath();
        ctx.arc(cx, cy, r + u * 0.9, 0, TAU);
        ctx.fill();
        ctx.restore();
        S.anh(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
        S.vien(ctx, R, S.tron(cx, cy, r + u * 0.9), a, 0.5);
        // ánh nước: vệt sáng cong ở mép trên trái
        ctx.save();
        ctx.globalAlpha = a * 0.7;
        ctx.strokeStyle = 'rgba(255, 255, 255, .8)';
        ctx.lineCap = 'round';
        ctx.lineWidth = u * 0.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r - u * 1.2, PI * 1.1, PI * 1.35);
        ctx.stroke();
        ctx.restore();
      });
    },

    /* BỐN LÁ SEN: bốn lá sen to nhỏ trôi bồng bềnh so le, búp sen nép mép hai lá. */
    'bon-la-sen': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var o = P
        ? [[0.29, 0.16, 0.2], [0.71, 0.38, 0.205], [0.29, 0.61, 0.205], [0.71, 0.83, 0.2]]      // [cx, cy, r (phần W)]
        : [[0.13, 0.35, 0.095], [0.37, 0.63, 0.11], [0.63, 0.35, 0.105], [0.87, 0.63, 0.095]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        laAnh(ctx, R, slot, c[0] * W, c[1] * H, c[2] * W, lt, dur, i * 0.15, i % 2 ? null : PI * (i ? 0.75 : 0.25));
      });
    },

    /* THUỶ TẠ: năm ô cửa vòm trên vách trắng cột gỗ, mái ngói cong đầu đao, chân cột soi xuống hồ (khổ dọc hai tầng 2 + 3). */
    'thuy-ta': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var aN = S.hien(lt, dur) * K.smooth((lt - 0.1) / 0.6);
      // tầng: [y vách trên, y vách dưới, số cửa, x trái, x phải]
      var tang = P
        ? [[H * 0.15, H * 0.43, 2, W * 0.1, W * 0.9], [H * 0.52, H * 0.82, 3, W * 0.04, W * 0.96]]
        : [[H * 0.22, H * 0.8, 5, W * 0.05, W * 0.95]];
      var mai = P ? H * 0.075 : H * 0.13;
      var cot = u * 1.3;
      var o = [];
      tang.forEach(function (t, ti) {
        if (aN > 0.01) {
          ctx.save();
          ctx.globalAlpha = aN;
          // vách trắng + bóng
          ctx.fillStyle = 'rgba(' + BONG + ', .12)';
          ctx.fillRect(t[3] + u * 0.5, t[0] + u * 1.2, t[4] - t[3], t[1] - t[0]);
          ctx.fillStyle = '#f7f5f0';
          ctx.fillRect(t[3], t[0], t[4] - t[3], t[1] - t[0]);
          // sàn gỗ dưới chân tầng
          ctx.fillStyle = GO;
          ctx.fillRect(t[3] - u * 0.8, t[1], t[4] - t[3] + u * 1.6, u * 1.1);
          ctx.restore();
          maiNgoi(ctx, R, t[3] - u, t[4] + u, t[0] + u * 0.3, mai, aN);
        }
        var n = t[2];
        var gw = (t[4] - t[3] - cot * (n + 1)) / n;
        for (var k = 0; k < n; k++) {
          var x = t[3] + cot + k * (gw + cot);
          o.push([x, t[0] + u * 2, gw, t[1] - t[0] - u * 3.2]);
          if (aN > 0.01) {
            ctx.save();
            ctx.globalAlpha = aN;
            ctx.fillStyle = GO_DAM;
            ctx.fillRect(x - cot, t[0], cot * 0.7, t[1] - t[0]);
            if (k === n - 1) ctx.fillRect(x + gw + cot * 0.3, t[0], cot * 0.7, t[1] - t[0]);
            ctx.restore();
          }
        }
        // cột chân thuỷ tạ cắm xuống nước (tầng dưới cùng)
        if (ti === tang.length - 1 && aN > 0.01) {
          ctx.save();
          ctx.globalAlpha = aN;
          ctx.fillStyle = GO_DAM;
          var cc = P ? 4 : 6;
          for (var m = 0; m < cc; m++) {
            var xc = t[3] + u * 2 + (t[4] - t[3] - u * 4) * m / (cc - 1);
            ctx.fillRect(xc - u * 0.4, t[1] + u * 1.1, u * 0.8, u * 3.2);
            // bóng cột gợn dưới nước
            ctx.globalAlpha = aN * 0.3;
            for (var q = 0; q < 3; q++) {
              ctx.fillRect(xc - u * 0.4 + Math.sin(lt * 1.4 + q + m) * u * 0.3, t[1] + u * (4.6 + q * 0.9), u * 0.8, u * 0.5);
            }
            ctx.globalAlpha = aN;
          }
          ctx.restore();
        }
      });
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var tre = 0.2 + i * 0.1;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var hinh = function (g) { vom(g, c[0] + c[2] / 2, c[1], c[2], c[3]); };
        S.anh(ctx, R, slot, hinh, c[0], c[1], c[2], c[3], lt, dur, a);
        S.vien(ctx, R, hinh, a, 0.45);
      });
    },

    /* TRANH LỤA: sáu bức tranh lụa treo trên sào tre (khổ ngang hai sào × 3, khổ dọc ba sào × 2), trục cuộn gỗ ở chân. */
    'tranh-lua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cot = P ? 2 : 3;
      var hang = P ? 3 : 2;
      var tw = P ? W * 0.4 : W * 0.25;
      var th = P ? H * 0.24 : H * 0.375;
      var gx = P ? W * 0.07 : W * 0.04;
      var yS = P ? [H * 0.055, H * 0.365, H * 0.675] : [H * 0.075, H * 0.53];
      var aS = S.hien(lt, dur) * K.smooth((lt - 0.1) / 0.5);
      var xa = W / 2 - (tw * cot + gx * (cot - 1)) / 2;
      // sào tre
      if (aS > 0.01) {
        ctx.save();
        ctx.globalAlpha = aS;
        yS.forEach(function (y) {
          var gr = ctx.createLinearGradient(0, y - u * 0.5, 0, y + u * 0.5);
          gr.addColorStop(0, '#d8c6a4');
          gr.addColorStop(1, GO);
          ctx.fillStyle = gr;
          ctx.fillRect(xa - u * 3, y - u * 0.5, tw * cot + gx * (cot - 1) + u * 6, u);
          ctx.fillStyle = GO_DAM;
          for (var k = 0; k < 5; k++) ctx.fillRect(xa - u * 3 + (tw * cot + gx * (cot - 1) + u * 6) * (k + 0.5) / 5, y - u * 0.55, u * 0.3, u * 1.1);
        });
        ctx.restore();
      }
      s.slots.forEach(function (slot, i) {
        var c = i % cot;
        var r = Math.floor(i / cot);
        var tre = i * 0.1;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var x = xa + c * (tw + gx);
        var ys = yS[r];
        var y = ys + u * 2.2;
        var lac = Math.sin(lt * 0.8 + i * 1.7) * 0.01;
        ctx.save();
        ctx.translate(x + tw / 2, ys);
        ctx.rotate(lac);
        ctx.translate(-(x + tw / 2), -ys - noi(R, lt, tre) * 0.6);
        ctx.save();
        ctx.globalAlpha = a;
        // dây treo
        ctx.strokeStyle = GO_DAM;
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.beginPath();
        ctx.moveTo(x + tw * 0.2, y);
        ctx.lineTo(x + tw / 2, ys);
        ctx.lineTo(x + tw * 0.8, y);
        ctx.stroke();
        // nền lụa + bóng
        ctx.fillStyle = 'rgba(' + BONG + ', .12)';
        ctx.fillRect(x + u * 0.4, y + u * 1, tw, th);
        ctx.fillStyle = '#fbfaf6';
        ctx.fillRect(x, y, tw, th);
        ctx.strokeStyle = 'rgba(' + BAC + ', .7)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.strokeRect(x + u * 0.35, y + u * 0.35, tw - u * 0.7, th - u * 0.7);
        // thanh trên + trục cuộn dưới (đầu trục nhô hai bên)
        ctx.fillStyle = GO;
        ctx.fillRect(x - u * 0.3, y - u * 0.4, tw + u * 0.6, u * 0.6);
        ctx.fillStyle = GO_DAM;
        ctx.fillRect(x - u * 0.9, y + th - u * 0.2, tw + u * 1.8, u * 0.9);
        ctx.restore();
        var px = x + u * 1;
        var py = y + u * 1.3;
        var pw = tw - u * 2;
        var ph = th - u * 2.9;
        S.anh(ctx, R, slot, function (g) { g.rect(px, py, pw, ph); }, px, py, pw, ph, lt, dur, a);
        S.vien(ctx, R, function (g) { g.rect(px, py, pw, ph); }, a, 0.35);
        ctx.restore();
      });
    }
  };

  /** Vòm cửa: chữ nhật đầu tròn (bán kính = nửa bề ngang), đỉnh ở y. */
  function vom(g, cx, y, w, h) {
    var r = w / 2;
    g.moveTo(cx - r, y + h);
    g.lineTo(cx - r, y + r);
    g.arc(cx, y + r, r, PI, 0);
    g.lineTo(cx + r, y + h);
    g.closePath();
  }

  S.dinh('uyen-uong', {
    effect: 'uyen-uong',
    sang: true,
    mau: [BAC, BONG, TRANG],
    nen: ['#f8f6f1', '#f1f2f2', '#dfe6ec'],
    layouts: LAYOUTS,
    theme: {
      ink: '#34414f',
      inkSoft: '#525e6d',
      accent: '#c08a68',
      accentDeep: '#3f4d5c',
      line: '112, 134, 160',
      metal: [[0, '#3f4d5c'], [0.45, '#2a3542'], [0.72, '#5a6b7e'], [1, '#34414f']],
      shine: '255, 252, 245',
      textGlow: 'rgba(252, 251, 248, .9)',
      textHalo: 'rgba(250, 249, 246, .9)',
      paper: '#fdfcf9',
      paperStroke: 'rgba(64, 84, 108, .18)',
      printRadius: 0.4,
      blank: '#e8ecef',
      blankLine: '112, 134, 160',
      blankText: '63, 77, 92',
      blankLabel: '82, 94, 109',
      shadow: 'rgba(40, 56, 76, .35)',
      shadowAlpha: 0.35,
      portraitShadowAlpha: 0.35,
      mark: 'heart',
      portrait: 'circle',
      vignette: '200, 208, 216',
      wash: '244, 245, 246'
    }
  });
})(window);
