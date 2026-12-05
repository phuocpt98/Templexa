/*
 * Mẫu cưới "Vũ Hội Đèn Chùm" (den-chum) — đợt 6 (2026-11-11), chủ đề tuỳ chọn.
 *
 * Tông: PHÒNG KHIÊU VŨ ĐÊM — tường xanh thẫm (lam ngọc / tím mận / lam lục, xoay theo cảnh), viền vàng sâm panh,
 * chữ ngà (template.css).
 *
 * Nền lúc yên (vẽ sẵn trong layout, mỗi sắc phòng một tấm): trần tối + phào chỉ vàng, rèm nhung hai mép có dây vén
 * tua vàng, cửa sổ vòm kính đêm hai bên (sao lấp lánh ngoài kính), dây pha lê võng dưới trần, sàn đá bóng kẻ ô phối
 * cảnh thật, vũng sáng ấm dưới đèn.
 * Vật thể chính: MỘT ĐÈN CHÙM pha lê lớn treo giữa trên cao (né khối chữ — để giữa màn thoáng cho cả slide ảnh):
 * thân đồng vàng tiện núm (sprite đối xứng xoay), ba tầng tay đèn uốn chữ S có nến + chao, dây hạt pha lê võng giữa
 * các tay, lăng kính treo, giỏ hạt dưới đáy, giọt pha lê lớn cuối cùng. Đèn vẽ 3D mỗi khung (góc φ) nên xoay thật:
 * tay sau tối, tay trước sáng, pha lê loé theo góc. Lúc yên đèn xoay rất chậm, nến lung linh, bụi sâm panh lấp lánh
 * bay lên, vài đốm cầu vồng nhỏ do lăng kính hắt trôi chậm trên tường. Sàn phản chiếu đèn.
 *
 * CHUYỂN CẢNH = ĐÈN CHÙM XOAY, LĂNG KÍNH BUNG: đèn quay nhanh dần (vận tốc v ∝ x(1−x)³ — rời đứng yên êm, đỉnh ở
 * ~0.6 s, hãm dần tới 2.6 s), nến bừng, hàng trăm TIA lăng kính (vàng + dải cầu vồng) phóng ra từ vòng pha lê theo
 * hướng 3D quay cùng đèn, ba QUẦNG CẦU VỒNG nở từ đèn ra kín màn, hàng trăm ĐỐM SÁNG (vàng sâm panh, vài đốm cầu
 * vồng nhạt) quét ngang tường/sàn như quả cầu disco nhưng sang. Lúc tia rực nhất, phòng đổi sắc (xoay vòng 3 sắc).
 * Giữa màn sạch trước ~1.0 s (nhịp gốc), đốm ở mép tắt dần tới 1.5 s, đèn hãm êm tới 2.6 s.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`. Góc đèn φ = xoay nghỉ + Σ VONG·F(q) của mốc còn trong danh sách
 *    + dropsGone·VONG (mốc đã rơi khỏi danh sách đã quay đủ vòng) — thiếu số hạng cuối là tới mốc thứ 9 đèn giật lùi.
 * ⚠️ Mốc sát nhau: mỗi mốc tự vẽ tia/đốm/quầng với hệ số bao riêng; sắc phòng xâu chuỗi như hoang-hon-sao
 *    (sắc trước mốc đang đổi sớm nhất → lần lượt phủ sắc của từng mốc).
 * ⚠️ Nhịp gốc 1.4 s, CHAM = 1.5 (effect-2d dời mốc) — hằng số giờ dưới đây là nhịp gốc.
 * ⚠️ Tia/đốm sáng đi qua giữa màn chỉ trong lúc chuyển cảnh; `.stage::before` (ellipse tối) đè lên làm chúng dịu ở
 *    giữa — đúng ý (chữ vẫn nổi), không cần hạ lớp đó.
 * ⚠️ `t` khung đầu có thể hơi âm: chỉ số mảng ép ((i % N) + N) % N.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;          // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc)

  /* ── Nhịp chuyển cảnh (nhịp gốc, giây sau mốc) ── */
  var QUAY = 2.6;          // đèn quay nhanh rồi hãm hết trong chừng ấy giây
  var VONG = 2.2 * TAU;    // góc quay thêm mỗi lần chuyển cảnh
  var QUAY_NGHI = 0.1;     // rad/giây lúc yên
  var TIA = [0.05, 0.4, 0.68, 1.02];   // tia lăng kính: bắt đầu bật, rực đủ, bắt đầu tắt, tắt hẳn
  var DOM = [0.12, 0.45, 0.95, 1.5];   // đốm sáng quét tường
  var GIUA = [0.55, 0.95];             // đốm thôi được đi qua vùng chữ trong quãng này
  var DOI_SAC = [0.32, 0.9];           // phòng đổi sắc
  var QUANG = [0.06, 0.24, 0.46];      // ba quầng cầu vồng nở ở các giây này
  var QUANG_NO = 1.15;                 // một quầng nở hết trong chừng ấy giây
  var SANG = [0.35, 1.0, 1.9];         // nến bừng: lên đủ, bắt đầu dịu, dịu hẳn
  var HET = 2.6;                       // sau chừng ấy giây mốc không còn vẽ gì riêng

  var TILT = 0.17;         // nhìn đèn từ dưới lên: điểm gần (Z > 0) cao hơn TILT·Z·Rc

  /* Ba sắc phòng: tường (trên → dưới), nhung rèm (tối, sáng), sàn (2 màu ô), ánh ấm, kính cửa sổ */
  var PHONG = [
    { tuong: ['#04071a', '#0a1538', '#11204a', '#0c1838'], vai: ['#060c2c', '#1d3478'], san: ['#060a1c', '#0d1734'], anh: '255, 214, 150', kinh: '70, 110, 190' },
    { tuong: ['#08051a', '#170f36', '#24194c', '#181236'], vai: ['#22061a', '#62183a'], san: ['#0a0718', '#170f2c'], anh: '255, 200, 172', kinh: '120, 96, 186' },
    { tuong: ['#030e18', '#072032', '#0c2e44', '#082232'], vai: ['#031c1a', '#0d4a40'], san: ['#030e16', '#081c28'], anh: '250, 226, 172', kinh: '60, 150, 170' }
  ];
  var DOM_MAU = ['255, 228, 170', '255, 240, 214', '255, 214, 150', '255, 160, 170', '255, 206, 140', '200, 240, 170', '150, 200, 255', '200, 170, 255'];
  var CAU_VONG = ['255, 120, 130', '255, 190, 110', '250, 238, 130', '140, 230, 160', '120, 180, 255', '180, 140, 255'];

  function mod(i, n) {
    return ((i % n) + n) % n;
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  /** Bao hình thang mềm: 0 → 1 trong [a, b], 1 → 0 trong [c, d]. */
  function bao(q, a, b, c, d) {
    return E.smooth((q - a) / (b - a)) * E.smooth((d - q) / (d - c));
  }

  /** Quãng quay 0..1: vận tốc ∝ x(1−x)³ (0 ở hai đầu, đỉnh ở x = 0.25). */
  function quayF(q) {
    var x = clamp01(q / QUAY);
    return (x * x / 2 - x * x * x + 0.75 * x * x * x * x - 0.2 * x * x * x * x * x) / 0.05;
  }

  /* ───────────────────────── Sprite vẽ sẵn ───────────────────────── */

  function buildFlare(R, mau) {
    R = Math.max(3, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.12, 'rgba(' + mau + ', .6)');
    q.addColorStop(0.4, 'rgba(' + mau + ', .12)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 250, 236, .9)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.035, R - d[1] * R - d[0] * R * 0.035,
        d[0] * R * 2 + d[1] * R * 0.07, d[1] * R * 2 + d[0] * R * 0.07);
    });
    return c;
  }

  /** Hạt pha lê tròn: lõi trắng lệch trên-trái, viền lam bạc, mép tối — có khối. */
  function buildBead(R) {
    R = Math.max(2, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R * 0.7, R * 0.65, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.35, 'rgba(246, 249, 255, .95)');
    q.addColorStop(0.7, 'rgba(196, 212, 246, .8)');
    q.addColorStop(0.9, 'rgba(120, 140, 200, .5)');
    q.addColorStop(1, 'rgba(90, 100, 160, 0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(R, R, R, 0, TAU);
    g.fill();
    return c;
  }

  /** Lăng kính treo (giọt pha lê thuôn có mặt cắt): nửa trái sáng, nửa phải tối, sống giữa trắng, ánh cầu vồng nhẹ. */
  function buildPrism(W, H) {
    W = Math.max(4, Math.round(W));
    H = Math.max(8, Math.round(H));
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var vai = 0.42;
    // khoen treo
    g.strokeStyle = 'rgba(230, 200, 130, .9)';
    g.lineWidth = Math.max(1, W * 0.08);
    g.beginPath();
    g.arc(W / 2, H * 0.05, W * 0.12, 0, TAU);
    g.stroke();
    // nửa trái
    var lg = g.createLinearGradient(0, H * 0.1, W / 2, H);
    lg.addColorStop(0, 'rgba(250, 252, 255, .95)');
    lg.addColorStop(0.5, 'rgba(200, 214, 244, .9)');
    lg.addColorStop(1, 'rgba(120, 136, 190, .9)');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(W / 2, H * 0.1);
    g.lineTo(0, H * vai);
    g.lineTo(W / 2, H);
    g.closePath();
    g.fill();
    // nửa phải
    var rg = g.createLinearGradient(W, H * 0.1, W / 2, H);
    rg.addColorStop(0, 'rgba(150, 166, 214, .9)');
    rg.addColorStop(0.45, 'rgba(70, 84, 140, .92)');
    rg.addColorStop(0.75, 'rgba(190, 150, 220, .85)');
    rg.addColorStop(1, 'rgba(60, 70, 120, .9)');
    g.fillStyle = rg;
    g.beginPath();
    g.moveTo(W / 2, H * 0.1);
    g.lineTo(W, H * vai);
    g.lineTo(W / 2, H);
    g.closePath();
    g.fill();
    // mặt vát trên (tam giác sáng) + sống giữa
    g.fillStyle = 'rgba(255, 255, 255, .55)';
    g.beginPath();
    g.moveTo(W / 2, H * 0.1);
    g.lineTo(W * 0.18, H * vai * 0.9);
    g.lineTo(W / 2, H * vai * 1.1);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, .85)';
    g.lineWidth = Math.max(0.6, W * 0.05);
    g.beginPath();
    g.moveTo(W / 2, H * 0.1);
    g.lineTo(W / 2, H * 0.98);
    g.stroke();
    // viền
    g.strokeStyle = 'rgba(230, 238, 255, .6)';
    g.lineWidth = Math.max(0.5, W * 0.04);
    g.beginPath();
    g.moveTo(W / 2, H * 0.1);
    g.lineTo(W, H * vai);
    g.lineTo(W / 2, H);
    g.lineTo(0, H * vai);
    g.closePath();
    g.stroke();
    return c;
  }

  /** Nến trên chao: chao đồng (elip vàng) + thân nến kem có giọt chảy. Neo: giữa đáy chao. */
  function buildCandle(u) {
    var W = Math.max(8, Math.round(u * 1.5));
    var H = Math.max(14, Math.round(u * 2.6));
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var cw = W * 0.3;
    var top = H * 0.05;
    var day = H * 0.78;
    var bg = g.createLinearGradient(W / 2 - cw / 2, 0, W / 2 + cw / 2, 0);
    bg.addColorStop(0, '#b8a888');
    bg.addColorStop(0.35, '#fff8ea');
    bg.addColorStop(0.7, '#e8dcc4');
    bg.addColorStop(1, '#8a7a62');
    g.fillStyle = bg;
    g.fillRect(W / 2 - cw / 2, top, cw, day - top);
    // giọt chảy
    g.fillStyle = 'rgba(255, 250, 238, .9)';
    g.fillRect(W / 2 - cw * 0.35, top, cw * 0.16, H * 0.16);
    g.fillRect(W / 2 + cw * 0.12, top, cw * 0.14, H * 0.09);
    // bấc
    g.fillStyle = '#3a2a1a';
    g.fillRect(W / 2 - 0.5, 0, 1, top + 1);
    // chao
    var cg = g.createLinearGradient(0, 0, W, 0);
    cg.addColorStop(0, '#5a3e18');
    cg.addColorStop(0.3, '#e9c77c');
    cg.addColorStop(0.5, '#fff0bc');
    cg.addColorStop(0.75, '#b48a44');
    cg.addColorStop(1, '#4a3212');
    g.fillStyle = cg;
    g.beginPath();
    g.ellipse(W / 2, day + H * 0.06, W * 0.48, H * 0.08, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(W * 0.3, day + H * 0.1);
    g.lineTo(W * 0.7, day + H * 0.1);
    g.lineTo(W * 0.56, H);
    g.lineTo(W * 0.44, H);
    g.closePath();
    g.fill();
    return c;
  }

  function buildFlame(u) {
    var W = Math.max(6, Math.round(u * 0.7));
    var H = Math.max(10, Math.round(u * 1.4));
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(W / 2, H * 0.68, 0, W / 2, H * 0.6, H * 0.55);
    q.addColorStop(0, 'rgba(255, 255, 250, 1)');
    q.addColorStop(0.3, 'rgba(255, 236, 160, .95)');
    q.addColorStop(0.65, 'rgba(255, 160, 60, .7)');
    q.addColorStop(1, 'rgba(255, 110, 30, 0)');
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(W / 2, 0);
    g.bezierCurveTo(W * 0.95, H * 0.45, W * 0.95, H, W / 2, H);
    g.bezierCurveTo(W * 0.05, H, W * 0.05, H * 0.45, W / 2, 0);
    g.fill();
    return c;
  }

  /** Tia lăng kính: tam giác thuôn (gốc nhọn bên trái), sáng ở gốc mờ dần về ngọn, mép ngang mềm. */
  function buildBeam(L, Bh, mauFn) {
    var c = E.makeCanvas(L, Bh);
    var g = c.getContext('2d');
    mauFn(g, L, Bh);
    g.globalCompositeOperation = 'destination-in';
    var lg = g.createLinearGradient(0, 0, L, 0);
    lg.addColorStop(0, 'rgba(0, 0, 0, .95)');
    lg.addColorStop(0.18, 'rgba(0, 0, 0, .6)');
    lg.addColorStop(0.55, 'rgba(0, 0, 0, .2)');
    lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(0, Bh / 2 - 0.6);
    g.lineTo(L, 0);
    g.lineTo(L, Bh);
    g.lineTo(0, Bh / 2 + 0.6);
    g.closePath();
    g.fill();
    // mép ngang mềm
    var vg = g.createLinearGradient(0, 0, 0, Bh);
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(0.5, 'rgba(0, 0, 0, 1)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = vg;
    g.fillRect(0, 0, L, Bh);
    return c;
  }

  /** Quầng cầu vồng: vành phổ màu mảnh ở mép ngoài + lòng vàng rất nhạt. */
  function buildRing(R) {
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 230, 180, 0)');
    q.addColorStop(0.55, 'rgba(255, 230, 180, .04)');
    q.addColorStop(0.78, 'rgba(255, 220, 170, .08)');
    q.addColorStop(0.81, 'rgba(255, 110, 130, .38)');
    q.addColorStop(0.845, 'rgba(255, 180, 100, .5)');
    q.addColorStop(0.875, 'rgba(250, 238, 130, .5)');
    q.addColorStop(0.905, 'rgba(130, 230, 160, .44)');
    q.addColorStop(0.935, 'rgba(110, 170, 255, .44)');
    q.addColorStop(0.965, 'rgba(176, 130, 255, .34)');
    q.addColorStop(1, 'rgba(176, 130, 255, 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    return c;
  }

  /** Thân đèn (đối xứng xoay → một sprite): xích, nụ trần, trục đồng tiện núm, bát giữa, núm dưới. */
  var THAN = [[0.1, 0.0], [0.1, 0.05], [0.125, 0.085], [0.15, 0.03], [0.2, 0.022], [0.26, 0.022], [0.29, 0.055],
    [0.315, 0.07], [0.34, 0.03], [0.42, 0.022], [0.46, 0.05], [0.5, 0.1], [0.56, 0.135], [0.62, 0.12], [0.66, 0.06],
    [0.72, 0.035], [0.755, 0.07], [0.79, 0.075], [0.815, 0.035], [0.87, 0.018], [0.9, 0.0]];

  function buildColumn(Rc, Hc) {
    var W = Math.ceil(Rc * 0.32) + 4;
    var c = E.makeCanvas(W, Hc);
    var g = c.getContext('2d');
    var ox = W / 2;
    var mg = g.createLinearGradient(-1, 0, 1, 0);
    mg.addColorStop(0, '#3a2610');
    mg.addColorStop(0.25, '#9c7434');
    mg.addColorStop(0.45, '#fbe7a8');
    mg.addColorStop(0.6, '#d8ac5c');
    mg.addColorStop(0.85, '#6a4a1c');
    mg.addColorStop(1, '#2e1e0a');
    g.fillStyle = mg;
    for (var y = Math.floor(THAN[0][0] * Hc); y < THAN[THAN.length - 1][0] * Hc; y++) {
      var yn = y / Hc;
      var r = 0;
      for (var k = 0; k < THAN.length - 1; k++) {
        if (yn >= THAN[k][0] && yn <= THAN[k + 1][0]) {
          var f = (yn - THAN[k][0]) / (THAN[k + 1][0] - THAN[k][0]);
          f = f * f * (3 - 2 * f);
          r = THAN[k][1] + (THAN[k + 1][1] - THAN[k][1]) * f;
          break;
        }
      }
      r *= Rc;
      if (r < 0.4) continue;
      g.setTransform(r, 0, 0, 1, ox, y);
      g.fillRect(-1, 0, 2, 1.05);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    // xích từ trần xuống nụ: mắt xích elip xen thanh dọc
    var mx = Math.max(1.5, Rc * 0.018);
    var buoc = mx * 2.2;
    g.lineWidth = Math.max(1, mx * 0.45);
    for (var j = 0, yy = 0; yy < 0.1 * Hc; j++, yy += buoc) {
      g.strokeStyle = j % 2 ? '#c99a50' : '#f2d898';
      g.beginPath();
      if (j % 2) {
        g.moveTo(ox, yy);
        g.lineTo(ox, yy + buoc * 1.1);
      } else {
        g.ellipse(ox, yy + buoc * 0.55, mx * 0.7, buoc * 0.62, 0, 0, TAU);
      }
      g.stroke();
    }
    return c;
  }

  /* ───────────────────────── Phòng (lớp tĩnh) ───────────────────────── */

  function cuaSo(g, x0, x1, y0, y1, pal, rand, sao) {
    var w = x1 - x0;
    var R = w / 2;
    function path() {
      g.beginPath();
      g.moveTo(x0, y1);
      g.lineTo(x0, y0 + R);
      g.arc(x0 + R, y0 + R, R, Math.PI, 0);
      g.lineTo(x1, y1);
      g.closePath();
    }
    // khung sâu (bóng trong)
    g.save();
    g.lineWidth = w * 0.09;
    g.strokeStyle = 'rgba(2, 3, 10, .55)';
    path();
    g.stroke();
    g.restore();
    g.save();
    path();
    g.clip();
    var kg = g.createLinearGradient(0, y0, 0, y1);
    kg.addColorStop(0, 'rgba(' + pal.kinh + ', .34)');
    kg.addColorStop(0.5, 'rgba(' + pal.kinh + ', .18)');
    kg.addColorStop(1, 'rgba(' + pal.kinh + ', .08)');
    g.fillStyle = '#03050e';
    g.fillRect(x0, y0, w, y1 - y0);
    g.fillStyle = kg;
    g.fillRect(x0, y0, w, y1 - y0);
    // sao ngoài kính (tĩnh, nhỏ) — vài ngôi lớn để lấp lánh ở draw
    for (var i = 0; i < 70; i++) {
      var sx = x0 + rand() * w;
      var sy = y0 + Math.pow(rand(), 1.4) * (y1 - y0) * 0.8;
      g.fillStyle = 'rgba(230, 236, 255, ' + (0.15 + rand() * 0.55).toFixed(2) + ')';
      g.fillRect(sx, sy, 1, 1);
      if (i < 4) sao.push({ x: sx, y: sy, pha: rand() * TAU, sp: 0.6 + rand() * 0.9 });
    }
    // ánh ấm của đèn hắt lên kính (chéo)
    var ag = g.createLinearGradient(x0, y0, x1, y1);
    ag.addColorStop(0, 'rgba(255, 220, 160, 0)');
    ag.addColorStop(0.45, 'rgba(255, 220, 160, .06)');
    ag.addColorStop(0.5, 'rgba(255, 230, 180, .12)');
    ag.addColorStop(0.56, 'rgba(255, 220, 160, 0)');
    g.fillStyle = ag;
    g.fillRect(x0, y0, w, y1 - y0);
    g.restore();
    // song cửa vàng mảnh
    g.save();
    g.strokeStyle = 'rgba(226, 192, 120, .38)';
    g.lineWidth = Math.max(1, w * 0.018);
    g.beginPath();
    g.moveTo(x0 + R, y0);
    g.lineTo(x0 + R, y1);
    for (var k = 1; k < 4; k++) {
      var yy = y0 + R + (y1 - y0 - R) * k / 4;
      g.moveTo(x0, yy);
      g.lineTo(x1, yy);
    }
    g.moveTo(x0, y0 + R);
    g.lineTo(x1, y0 + R);
    g.stroke();
    // khung vàng kép
    g.strokeStyle = 'rgba(236, 204, 136, .62)';
    g.lineWidth = Math.max(1, w * 0.03);
    path();
    g.stroke();
    g.strokeStyle = 'rgba(236, 204, 136, .22)';
    g.lineWidth = Math.max(1, w * 0.012);
    g.save();
    g.translate(x0 + R, y0 + R);
    g.scale(1.12, 1.12);
    g.translate(-(x0 + R), -(y0 + R));
    path();
    g.restore();
    g.stroke();
    // bậu cửa
    g.fillStyle = 'rgba(200, 164, 96, .5)';
    g.fillRect(x0 - w * 0.08, y1, w * 1.16, Math.max(2, w * 0.035));
    g.restore();
  }

  function rem(g, ben, W, H, cw, tieY, pal, u) {
    // ben = 0 trái, 1 phải: vẽ ở trái rồi lật
    g.save();
    if (ben) {
      g.translate(W, 0);
      g.scale(-1, 1);
    }
    g.beginPath();
    g.moveTo(-2, -2);
    g.lineTo(cw * 1.25, -2);
    g.bezierCurveTo(cw * 1.2, tieY * 0.5, cw * 0.85, tieY * 0.85, cw * 0.62, tieY);
    g.bezierCurveTo(cw * 0.8, tieY + (H - tieY) * 0.25, cw * 1.15, H * 0.92, cw * 1.2, H + 2);
    g.lineTo(-2, H + 2);
    g.closePath();
    g.save();
    g.clip();
    // nếp nhung: sọc sáng tối theo bề ngang
    var lg = g.createLinearGradient(0, 0, cw * 1.25, 0);
    var nep = 7;
    for (var i = 0; i <= nep * 2; i++) {
      var f = i / (nep * 2);
      lg.addColorStop(f, i % 2 ? pal.vai[1] : pal.vai[0]);
    }
    g.fillStyle = lg;
    g.fillRect(0, 0, cw * 1.3, H);
    // nếp chụm về dây vén: lớp tối mềm hai đầu
    var vg = g.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, 'rgba(0, 0, 0, .35)');
    vg.addColorStop(tieY / H, 'rgba(0, 0, 0, .05)');
    vg.addColorStop(1, 'rgba(0, 0, 0, .55)');
    g.fillStyle = vg;
    g.fillRect(0, 0, cw * 1.3, H);
    // ánh ấm ở mép trong (đèn rọi)
    var eg = g.createLinearGradient(cw * 0.3, 0, cw * 1.25, 0);
    eg.addColorStop(0, 'rgba(255, 210, 150, 0)');
    eg.addColorStop(1, 'rgba(255, 210, 150, .12)');
    g.fillStyle = eg;
    g.fillRect(0, 0, cw * 1.3, H);
    g.restore();
    // mép rèm vàng
    g.strokeStyle = 'rgba(226, 190, 116, .35)';
    g.lineWidth = Math.max(1, u * 0.12);
    g.stroke();
    // dây vén + tua vàng
    var tx = cw * 0.62;
    var mg = g.createLinearGradient(tx - u, 0, tx + u, 0);
    mg.addColorStop(0, '#6a4a1c');
    mg.addColorStop(0.5, '#f6dc98');
    mg.addColorStop(1, '#7a5622');
    g.strokeStyle = mg;
    g.lineWidth = Math.max(2, u * 0.45);
    g.beginPath();
    g.moveTo(-2, tieY - u * 0.4);
    g.quadraticCurveTo(tx * 0.6, tieY + u * 0.6, tx + u * 0.3, tieY);
    g.stroke();
    g.fillStyle = mg;
    g.beginPath();
    g.arc(tx + u * 0.3, tieY + u * 0.2, u * 0.55, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(tx + u * 0.05, tieY + u * 0.6);
    g.lineTo(tx + u * 0.55, tieY + u * 0.6);
    g.lineTo(tx + u * 0.95, tieY + u * 3.2);
    g.lineTo(tx - u * 0.35, tieY + u * 3.2);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(60, 40, 14, .5)';
    g.lineWidth = 1;
    for (var k = 0; k < 6; k++) {
      var fx = tx - u * 0.25 + k * u * 0.22;
      g.beginPath();
      g.moveTo(fx + u * 0.05, tieY + u * 0.8);
      g.lineTo(fx, tieY + u * 3.1);
      g.stroke();
    }
    g.restore();
  }

  function buildRoom(s, pal, rand) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var cx = w / 2;
    var FY = s.FY;
    var CY = s.CY;

    // tường
    var tg = g.createLinearGradient(0, 0, 0, FY);
    tg.addColorStop(0, pal.tuong[0]);
    tg.addColorStop(0.3, pal.tuong[1]);
    tg.addColorStop(0.8, pal.tuong[2]);
    tg.addColorStop(1, pal.tuong[3]);
    g.fillStyle = tg;
    g.fillRect(0, 0, w, FY + 1);
    // ánh ấm đèn trên tường
    g.save();
    g.translate(cx, s.denY + s.Hc * 0.55);
    g.scale(1, 0.75);
    var qg = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h) * 0.62);
    qg.addColorStop(0, 'rgba(' + pal.anh + ', .26)');
    qg.addColorStop(0.3, 'rgba(' + pal.anh + ', .1)');
    qg.addColorStop(1, 'rgba(' + pal.anh + ', 0)');
    g.fillStyle = qg;
    g.fillRect(-w * 1.5, -h * 2, w * 3, h * 4);
    g.restore();

    // ô tường ốp (boiserie): khung chỉ vàng rất nhạt
    g.strokeStyle = 'rgba(226, 196, 130, .1)';
    g.lineWidth = Math.max(1, u * 0.1);
    var panels = s.portrait ? [[0.2, 0.8, 0.3, 0.72]] : [[0.25, 0.42, 0.3, 0.74], [0.58, 0.75, 0.3, 0.74]];
    panels.forEach(function (p) {
      g.strokeRect(w * p[0], h * p[2], w * (p[1] - p[0]), h * (p[3] - p[2]));
      g.strokeRect(w * p[0] + u * 0.8, h * p[2] + u * 0.8, w * (p[1] - p[0]) - u * 1.6, h * (p[3] - p[2]) - u * 1.6);
    });

    // cửa sổ vòm
    var sao = s.saoCua;
    var cs = s.portrait ? [[0.1, 0.25, 0.3, 0.7], [0.75, 0.9, 0.3, 0.7]] : [[0.075, 0.18, 0.22, 0.74], [0.82, 0.925, 0.22, 0.74]];
    cs.forEach(function (p) {
      cuaSo(g, w * p[0], w * p[1], h * p[2], h * p[3], pal, rand, sao);
    });

    // trần + phào chỉ
    var cg = g.createLinearGradient(0, 0, 0, CY);
    cg.addColorStop(0, 'rgba(1, 2, 8, .85)');
    cg.addColorStop(1, 'rgba(1, 2, 8, .35)');
    g.fillStyle = cg;
    g.fillRect(0, 0, w, CY);
    g.fillStyle = 'rgba(230, 196, 124, .5)';
    g.fillRect(0, CY, w, Math.max(1, u * 0.14));
    g.fillStyle = 'rgba(230, 196, 124, .22)';
    g.fillRect(0, CY + u * 0.9, w, Math.max(1, u * 0.08));
    for (var x = u * 0.3; x < w; x += u * 0.9) {
      g.fillStyle = 'rgba(230, 196, 124, .16)';
      g.fillRect(x, CY + u * 0.3, u * 0.45, u * 0.45);
    }

    // sàn đá bóng kẻ ô phối cảnh: y = HOR + f / Z
    var HOR = h * 0.5;
    var Zw = 5;
    var f = (FY - HOR) * Zw;
    var Zn = f / (h - HOR);
    var sg = g.createLinearGradient(0, FY, 0, h);
    sg.addColorStop(0, pal.san[1]);
    sg.addColorStop(1, pal.san[0]);
    g.fillStyle = sg;
    g.fillRect(0, FY, w, h - FY);
    var o = 0.9;
    for (var zi = 0; zi < 40; zi++) {
      var za = Zn + zi * o;
      var zb = za + o;
      if (za > Zw) break;
      zb = Math.min(zb, Zw);
      var ya = HOR + f / za;
      var yb = HOR + f / zb;
      for (var xi = -30; xi < 30; xi++) {
        if ((xi + zi) % 2 === 0) continue;
        var X0 = xi * o;
        var X1 = X0 + o;
        g.fillStyle = 'rgba(255, 240, 220, .035)';
        g.beginPath();
        g.moveTo(cx + f * X0 / za, ya);
        g.lineTo(cx + f * X1 / za, ya);
        g.lineTo(cx + f * X1 / zb, yb);
        g.lineTo(cx + f * X0 / zb, yb);
        g.closePath();
        g.fill();
      }
    }
    // mạch vàng giữa các ô
    g.strokeStyle = 'rgba(226, 192, 120, .1)';
    g.lineWidth = 1;
    g.beginPath();
    for (var xl = -30; xl <= 30; xl++) {
      g.moveTo(cx + f * xl * o / Zn, h);
      g.lineTo(cx + f * xl * o / Zw, FY);
    }
    g.stroke();
    // vũng sáng ấm dưới đèn + phản chiếu cửa sổ
    g.save();
    g.translate(cx, FY + (h - FY) * 0.3);
    g.scale(1, 0.22);
    var pg = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.5);
    pg.addColorStop(0, 'rgba(' + pal.anh + ', .3)');
    pg.addColorStop(0.4, 'rgba(' + pal.anh + ', .1)');
    pg.addColorStop(1, 'rgba(' + pal.anh + ', 0)');
    g.fillStyle = pg;
    g.fillRect(-w, -h * 3, w * 2, h * 6);
    g.restore();
    cs.forEach(function (p) {
      var x0 = w * p[0];
      var x1 = w * p[1];
      var rg = g.createLinearGradient(0, FY, 0, FY + (h - FY) * 0.8);
      rg.addColorStop(0, 'rgba(' + pal.kinh + ', .16)');
      rg.addColorStop(1, 'rgba(' + pal.kinh + ', 0)');
      g.fillStyle = rg;
      var xm = (x0 + x1) / 2;
      var lech = (xm - cx) * 0.35;
      g.beginPath();
      g.moveTo(x0, FY);
      g.lineTo(x1, FY);
      g.lineTo(x1 + lech, FY + (h - FY) * 0.8);
      g.lineTo(x0 + lech, FY + (h - FY) * 0.8);
      g.closePath();
      g.fill();
    });
    // len chân tường
    g.fillStyle = 'rgba(0, 0, 0, .45)';
    g.fillRect(0, FY - u * 1.1, w, u * 1.1);
    g.fillStyle = 'rgba(230, 196, 124, .45)';
    g.fillRect(0, FY - u * 1.1, w, Math.max(1, u * 0.12));
    g.fillStyle = 'rgba(230, 196, 124, .3)';
    g.fillRect(0, FY, w, Math.max(1, u * 0.1));

    // dây pha lê võng dưới trần (tĩnh, hạt nhỏ)
    var bead = s.beadNho;
    var Rb = bead.width / 2;
    s.chuoi.forEach(function (d) {
      g.globalAlpha = d.a;
      g.drawImage(bead, d.x - Rb * d.r, d.y - Rb * d.r, Rb * 2 * d.r, Rb * 2 * d.r);
    });
    g.globalAlpha = 1;

    // rèm nhung hai mép
    var cw = w * (s.portrait ? 0.075 : 0.055);
    var tieY = h * (s.portrait ? 0.58 : 0.56);
    rem(g, 0, w, h, cw, tieY, pal, u);
    rem(g, 1, w, h, cw, tieY, pal, u);
    // diềm rèm (valance) chạy ngang trên cùng: các múi võng
    var mui = s.portrait ? 4 : 7;
    var vy = CY * 0.95;
    for (var m = 0; m < mui; m++) {
      var xa = w * m / mui;
      var xb = w * (m + 1) / mui;
      var sag = h * (s.portrait ? 0.022 : 0.035);
      var vgr = g.createLinearGradient(0, 0, 0, vy + sag);
      vgr.addColorStop(0, pal.vai[0]);
      vgr.addColorStop(0.7, pal.vai[1]);
      vgr.addColorStop(1, pal.vai[0]);
      g.fillStyle = vgr;
      g.beginPath();
      g.moveTo(xa - 2, -2);
      g.lineTo(xb + 2, -2);
      g.lineTo(xb + 2, vy * 0.6);
      g.quadraticCurveTo((xa + xb) / 2, vy + sag * 2, xa - 2, vy * 0.6);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(232, 198, 124, .5)';
      g.lineWidth = Math.max(1, u * 0.16);
      g.beginPath();
      g.moveTo(xb + 2, vy * 0.6);
      g.quadraticCurveTo((xa + xb) / 2, vy + sag * 2, xa - 2, vy * 0.6);
      g.stroke();
      // núm tua ở điểm nối
      g.fillStyle = 'rgba(240, 210, 140, .8)';
      g.beginPath();
      g.arc(xa, vy * 0.6, u * 0.32, 0, TAU);
      g.fill();
    }
    return c;
  }

  /* ───────────────────────── Đèn chùm 3D ───────────────────────── */

  // tầng: y (theo Hc), bán kính (theo Rc), số tay, tay cong bậc ba (ρ, y) ×4
  var TANG = [
    { y: 0.31, r: 0.42, n: 6, tay: [[0.04, 0.33], [0.18, 0.41], [0.36, 0.38], [0.42, 0.31]], lech: 0.5 },
    { y: 0.57, r: 1.0, n: 10, tay: [[0.08, 0.63], [0.45, 0.78], [0.86, 0.7], [1.0, 0.57]], lech: 0 },
    { y: 0.76, r: 0.6, n: 8, tay: [[0.05, 0.8], [0.3, 0.87], [0.55, 0.84], [0.6, 0.76]], lech: 0.25 }
  ];

  function bez(p, k, f) {
    var a = 1 - f;
    return a * a * a * p[0][k] + 3 * a * a * f * p[1][k] + 3 * a * f * f * p[2][k] + f * f * f * p[3][k];
  }

  /** Vẽ đèn vào g (toạ độ khung đèn: tâm ngang ox, đỉnh 0). */
  function veDen(g, s, phi, t, sang) {
    var Rc = s.Rc;
    var Hc = s.Hc;
    var ox = s.denW / 2;
    var u = s.u;
    var bead = s.bead;
    var Rb = bead.width / 2;
    var pr = s.prism;
    var flare = s.flareDen;
    var Rf = flare.width / 2;
    g.clearRect(0, 0, s.denW, s.denH);

    function X(rho, a) {
      var Z = Math.cos(a);
      return ox + rho * Math.sin(a) * Rc * (1 + 0.05 * Z * rho);
    }
    function Y(rho, a, yn) {
      return yn * Hc - TILT * rho * Math.cos(a) * Rc;
    }

    // quầng ấm sau đèn
    g.globalCompositeOperation = 'lighter';
    var gw = s.glowAm;
    var RG = Rc * (1.25 + 0.25 * sang);
    g.globalAlpha = 0.32 + 0.3 * sang;
    g.drawImage(gw, ox - RG, TANG[1].y * Hc - RG * 0.8, RG * 2, RG * 1.6);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;

    var lop;
    for (lop = 0; lop < 2; lop++) {
      var truoc = lop === 1;
      var ti;
      // vòng tầng: nửa sau = cung dưới (0..π), nửa trước = cung trên
      for (ti = 0; ti < TANG.length; ti++) {
        var T = TANG[ti];
        var ry = TILT * T.r * Rc;
        g.lineWidth = Math.max(1, u * (truoc ? 0.3 : 0.24));
        g.strokeStyle = truoc ? '#d9b46a' : '#7a5a2a';
        g.beginPath();
        g.ellipse(ox, T.y * Hc, T.r * Rc, ry, 0, truoc ? Math.PI : 0, truoc ? TAU : Math.PI);
        g.stroke();
      }
      // tay đèn: một path cho cả lớp, hai nét (tối rộng + ánh vàng mảnh) cho khối ống
      for (var pass = 0; pass < 2; pass++) {
        g.beginPath();
        for (ti = 0; ti < TANG.length; ti++) {
          var T2 = TANG[ti];
          for (var k = 0; k < T2.n; k++) {
            var a = phi + (k + T2.lech) / T2.n * TAU;
            if ((Math.cos(a) >= 0) !== truoc) continue;
            for (var st = 0; st <= 8; st++) {
              var f = st / 8;
              var rho = bez(T2.tay, 0, f);
              var yy = bez(T2.tay, 1, f);
              var px = X(rho, a);
              var py = Y(rho, a, yy) - (pass ? u * 0.08 : 0);
              if (st === 0) g.moveTo(px, py);
              else g.lineTo(px, py);
            }
          }
        }
        if (pass === 0) {
          g.strokeStyle = truoc ? '#6e4e20' : '#3e2c12';
          g.lineWidth = Math.max(1.5, u * (truoc ? 0.42 : 0.34));
        } else {
          g.strokeStyle = truoc ? '#f4d892' : '#9e7c42';
          g.lineWidth = Math.max(0.8, u * (truoc ? 0.16 : 0.12));
        }
        g.stroke();
      }

      // lều hạt trên cùng: từ nụ trần xuống vòng tầng 0
      var lyn;
      for (var m = 0; m < 10; m++) {
        var am = phi * 1 + m / 10 * TAU + 0.3;
        if ((Math.cos(am) >= 0) !== truoc) continue;
        var dm = 0.55 + 0.45 * Math.cos(am);
        for (var b = 1; b <= 5; b++) {
          var fb = b / 6;
          var rb = 0.05 + (0.42 - 0.05) * fb + 0.06 * Math.sin(fb * Math.PI);
          lyn = 0.11 + (0.3 - 0.11) * fb;
          veHat(X(rb, am), Y(rb, am, lyn), 0.55 + 0.25 * fb, dm, am * 3 + b);
        }
      }

      // dây hạt võng giữa các tay + lăng kính treo ở đầu tay
      for (ti = 0; ti < TANG.length; ti++) {
        var T3 = TANG[ti];
        var sv = ti === 1 ? 0.1 : 0.07;
        var nb = ti === 1 ? 8 : 6;
        for (var k2 = 0; k2 < T3.n; k2++) {
          var a0 = phi + (k2 + T3.lech) / T3.n * TAU;
          var a1 = phi + (k2 + 1 + T3.lech) / T3.n * TAU;
          var x0 = Math.sin(a0) * T3.r;
          var z0 = Math.cos(a0) * T3.r;
          var x1 = Math.sin(a1) * T3.r;
          var z1 = Math.cos(a1) * T3.r;
          for (var bb = 1; bb < nb; bb++) {
            var fs = bb / nb;
            var XX = x0 + (x1 - x0) * fs;
            var ZZ = z0 + (z1 - z0) * fs;
            if ((ZZ >= 0) !== truoc) continue;
            var yv = T3.y + 0.02 + sv * 4 * fs * (1 - fs);
            var sx = ox + XX * Rc * (1 + 0.05 * ZZ);
            var sy = yv * Hc - TILT * ZZ * Rc;
            veHat(sx, sy, ti === 1 ? 0.8 : 0.65, 0.55 + 0.45 * ZZ / T3.r, (k2 * 13 + bb) * 0.7 + ti);
          }
          // lăng kính dưới đầu tay
          var Z0 = Math.cos(a0);
          if ((Z0 >= 0) !== truoc) continue;
          var hx = X(T3.r, a0);
          var hy = Y(T3.r, a0, T3.y + 0.02);
          var dk = 0.55 + 0.45 * Z0;
          var pw = pr.width * (ti === 1 ? 1 : 0.8) * (1 + 0.05 * Z0);
          var ph = pr.height * (ti === 1 ? 1 : 0.75) * (1 + 0.05 * Z0);
          g.globalAlpha = 0.55 + 0.45 * dk;
          g.drawImage(pr, hx - pw / 2, hy, pw, ph);
          loe(hx, hy + ph * 0.55, a0 * 2 + ti * 1.7 + k2, dk, 1.2);
        }
      }

      // giỏ hạt dưới đáy: từ vòng tầng 2 chụm về núm đáy
      for (var gm = 0; gm < 12; gm++) {
        var ag = phi + gm / 12 * TAU + 0.13;
        if ((Math.cos(ag) >= 0) !== truoc) continue;
        var dg = 0.55 + 0.45 * Math.cos(ag);
        for (var gb = 1; gb <= 6; gb++) {
          var fg = gb / 7;
          var rg = 0.6 * Math.pow(1 - fg, 1.2) + 0.08 * Math.sin(fg * Math.PI);
          lyn = 0.78 + 0.13 * fg + 0.035 * Math.sin(fg * Math.PI);
          veHat(X(rg, ag), Y(rg, ag, lyn), 0.85 - fg * 0.35, dg, ag * 2 + gb * 1.3);
        }
      }

      // nến + lửa ở đầu tay (tầng 0 và 1)
      for (ti = 0; ti < 2; ti++) {
        var T4 = TANG[ti];
        for (var k3 = 0; k3 < T4.n; k3++) {
          var a3 = phi + (k3 + T4.lech) / T4.n * TAU;
          var Z3 = Math.cos(a3);
          if ((Z3 >= 0) !== truoc) continue;
          var cxn = X(T4.r, a3);
          var cyn = Y(T4.r, a3, T4.y);
          var sc = (ti === 1 ? 1 : 0.8) * (1 + 0.05 * Z3);
          var cn = s.nen;
          var cwn = cn.width * sc;
          var chn = cn.height * sc;
          g.globalAlpha = 0.6 + 0.4 * (0.5 + 0.5 * Z3);
          g.drawImage(cn, cxn - cwn / 2, cyn - chn, cwn, chn);
          // lửa lung linh (dao động mượt, không ngẫu nhiên)
          var lu = s.lua;
          var seed = ti * 31 + k3 * 7;
          var run = 1 + 0.1 * Math.sin(t * 9.3 + seed) + 0.06 * Math.sin(t * 14.1 + seed * 2.3);
          var lw = lu.width * sc * (1 + 0.25 * sang);
          var lh = lu.height * sc * run * (1 + 0.35 * sang);
          var ly = cyn - chn * 0.97;
          g.globalAlpha = 1;
          g.drawImage(lu, cxn - lw / 2, ly - lh, lw, lh);
          g.globalCompositeOperation = 'lighter';
          var Rn = Rc * (0.16 + 0.12 * sang) * sc * (0.9 + 0.1 * run);
          g.globalAlpha = 0.45 + 0.4 * sang;
          g.drawImage(s.glowNen, cxn - Rn, ly - lh * 0.4 - Rn, Rn * 2, Rn * 2);
          g.globalCompositeOperation = 'source-over';
        }
      }

      if (!truoc) {
        // thân đèn nằm giữa hai lớp
        g.globalAlpha = 1;
        g.drawImage(s.than, ox - s.than.width / 2, 0);
      }
    }

    // giọt pha lê lớn cuối đèn
    var dw = pr.width * 1.9;
    var dh = pr.height * 1.9;
    var dy = 0.885 * Hc;
    g.globalAlpha = 1;
    g.drawImage(pr, ox - dw / 2, dy, dw, dh);
    loe(ox, dy + dh * 0.5, phi * 3, 1, 1.8);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';

    function veHat(x, y, r, dk, seed) {
      var rr = Rb * r * (0.92 + 0.08 * dk);
      g.globalAlpha = 0.35 + 0.65 * dk;
      g.drawImage(bead, x - rr, y - rr, rr * 2, rr * 2);
      loe(x, y, seed, dk, 0.8 * r);
    }

    // loé: pha lê bắt ánh khi xoay tới góc nhất định + nhịp lấp lánh riêng
    function loe(x, y, seed, dk, to) {
      var gl = Math.pow(Math.max(0, Math.sin(seed * 2.1 + phi * 2 + t * 0.6)), 12);
      gl = gl * (0.4 + 0.6 * dk) * (1 + sang * 0.6);
      if (gl < 0.06) return;
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = Math.min(1, gl);
      var rr = Rf * to * (0.5 + 0.7 * gl);
      g.drawImage(flare, x - rr, y - rr, rr * 2, rr * 2);
      g.globalCompositeOperation = 'source-over';
    }
  }

  E.define('den-chum', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;

      s.FY = Math.round(h * (s.portrait ? 0.775 : 0.8));
      s.CY = Math.round(h * (s.portrait ? 0.035 : 0.05));
      s.Hc = Math.round(h * (s.portrait ? 0.255 : 0.215));
      s.Rc = Math.round(s.portrait ? w * 0.34 : w * 0.15);
      s.denY = 0;
      s.denW = Math.ceil(s.Rc * 2.7);
      s.denH = Math.ceil(s.Hc * 1.12);
      s.den = E.makeCanvas(s.denW, s.denH);
      s.phan = E.makeCanvas(s.denW, Math.ceil(s.denH * 0.55));
      s.tamC = s.portrait ? h * 0.5 : h * 0.5;

      // sprite
      s.bead = buildBead(Math.max(2.5, u * 0.36));
      s.beadNho = buildBead(Math.max(2, u * 0.22));
      s.prism = buildPrism(Math.max(4, u * 0.62), Math.max(10, u * 2.1));
      s.nen = buildCandle(u * (s.portrait ? 0.95 : 0.85));
      s.lua = buildFlame(u * (s.portrait ? 0.95 : 0.85));
      s.than = buildColumn(s.Rc * (s.portrait ? 0.75 : 1), s.Hc);
      s.flareDen = buildFlare(u * 1.6, '255, 236, 200');
      s.flareVang = buildFlare(u * 1.4, '255, 214, 150');
      s.flareCV = buildFlare(u * 1.4, '210, 190, 255');
      s.glowAm = E.glow(Math.max(8, s.Rc), [[0, 'rgba(255, 230, 180, .55)'], [0.35, 'rgba(255, 200, 130, .18)'], [1, 'rgba(255, 180, 100, 0)']]);
      s.glowNen = E.glow(Math.max(6, u * 3), [[0, 'rgba(255, 240, 200, .9)'], [0.25, 'rgba(255, 196, 120, .35)'], [1, 'rgba(255, 160, 80, 0)']]);
      s.glowLon = E.glow(Math.max(16, Math.round(Math.max(w, h) * 0.4)), [[0, 'rgba(255, 238, 200, .7)'], [0.2, 'rgba(255, 210, 150, .3)'], [0.6, 'rgba(255, 190, 130, .08)'], [1, 'rgba(255, 180, 120, 0)']]);
      s.vong = buildRing(384);
      var BL = 512;
      s.tiaVang = buildBeam(BL, 40, function (g, L, B) {
        g.fillStyle = 'rgba(255, 236, 196, 1)';
        g.fillRect(0, 0, L, B);
      });
      s.tiaCV = buildBeam(BL, 40, function (g, L, B) {
        var cg = g.createLinearGradient(0, 0, 0, B);
        CAU_VONG.forEach(function (m, k) {
          cg.addColorStop(0.15 + 0.7 * k / (CAU_VONG.length - 1), 'rgba(' + m + ', 1)');
        });
        g.fillStyle = cg;
        g.fillRect(0, 0, L, B);
      });
      s.domSp = DOM_MAU.map(function (m) {
        return E.glow(48, [[0, 'rgba(' + m + ', .95)'], [0.5, 'rgba(' + m + ', .7)'], [0.78, 'rgba(' + m + ', .22)'], [1, 'rgba(' + m + ', 0)']]);
      });
      s.bui = E.glow(Math.max(3, u * 0.5), [[0, 'rgba(255, 246, 220, 1)'], [0.35, 'rgba(255, 214, 150, .5)'], [1, 'rgba(255, 200, 130, 0)']]);

      // dây pha lê dưới trần (tĩnh): các múi võng, bỏ khoảng ngay sau đèn cho đỡ rối
      var chuoi = [];
      var so = s.portrait ? 4 : 7;
      for (var m = 0; m < so; m++) {
        var xa = w * m / so;
        var xb = w * (m + 1) / so;
        var y0 = s.CY * 1.25 + u * 0.6;
        var sag = h * (s.portrait ? 0.04 : 0.06);
        var nb = Math.round((xb - xa) / (u * 0.75));
        for (var b = 0; b <= nb; b++) {
          var f = b / nb;
          var bx = xa + (xb - xa) * f;
          if (Math.abs(bx - w / 2) < s.Rc * 0.9) continue;
          chuoi.push({ x: bx, y: y0 + sag * 4 * f * (1 - f), r: 0.8 + 0.4 * Math.sin(f * Math.PI), a: 0.75, pha: rand() * TAU });
        }
        // dây rủ ở điểm nối
        for (var d = 1; d <= 5; d++) chuoi.push({ x: xa, y: y0 + d * u * 0.8, r: 1.1 - d * 0.1, a: 0.8, pha: rand() * TAU });
      }
      s.chuoi = chuoi;
      s.chuoiLoe = chuoi.filter(function () { return rand() < 0.3; });

      s.saoCua = [];
      s.phong = PHONG.map(function (pal) {
        return buildRoom(s, pal, s.rand);
      });

      // tia lăng kính: hướng 3D (λ quanh trục, β cúi xuống), độ dài, bề ngang, loại
      var tia = [];
      for (i = 0; i < Math.round(110 * day); i++) {
        tia.push({
          lam: rand() * TAU,
          beta: -0.35 + Math.pow(rand(), 0.8) * 1.6,
          dai: 0.55 + rand() * 0.6,
          rong: 0.6 + rand() * 1.6,
          cv: rand() < 0.38 ? 1 : 0,
          a: 0.35 + rand() * 0.55,
          vong: rand() * 0.8 + 0.2
        });
      }
      s.tia = tia;

      // đốm sáng phản chiếu (disco sang): hướng trên mặt cầu
      var dom = [];
      for (i = 0; i < Math.round(190 * day); i++) {
        var mau = rand() < 0.68 ? Math.floor(rand() * 3) : 3 + Math.floor(rand() * 5);
        dom.push({ lam: rand() * TAU, tb: -0.25 + rand() * 1.5, r: 0.5 + Math.pow(rand(), 2) * 1.1, mau: mau, a: 0.45 + rand() * 0.55 });
      }
      s.dom = dom;

      // bụi sâm panh bay lên
      var bui = [];
      for (i = 0; i < Math.round(60 * day); i++) {
        var bx2 = rand();
        if (Math.abs(bx2 - 0.5) < 0.3 && rand() < 0.75) bx2 = bx2 < 0.5 ? bx2 * 0.4 : 1 - (1 - bx2) * 0.4;
        bui.push({ x: bx2 * w, y0: rand(), sp: 0.012 + rand() * 0.025, lac: u * (0.5 + rand() * 2), pha: rand() * TAU, to: 0.4 + Math.pow(rand(), 3) * 1.2 });
      }
      s.buiDs = bui;
      s.tam = E.makeCanvas(1, 1);
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var cx = w / 2;
      var i;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = (ev && ev.dropsGone) || 0;
      var manh = Math.min(1, s.burst);
      var NP = PHONG.length;

      /* ── góc đèn + độ bừng sáng ── */
      var phi = QUAY_NGHI * t + goc * VONG;
      var sang = 0;
      for (i = 0; i < drops.length; i++) {
        var q0 = t - drops[i];
        phi += VONG * quayF(q0);
        if (q0 > 0 && q0 < HET) sang += E.smooth(q0 / SANG[0]) * E.smooth((SANG[2] - q0) / (SANG[2] - SANG[1]));
      }
      sang = Math.min(1.2, sang) * manh;

      /* ── nền phòng: sắc trước mốc đang đổi sớm nhất, rồi phủ lần lượt ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < DOI_SAC[1]) {
          dau = i;
          break;
        }
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(s.phong[mod(goc + dau, NP)], 0, 0);
      for (i = dau; i < drops.length; i++) {
        var kq = E.smooth((t - drops[i] - DOI_SAC[0]) / (DOI_SAC[1] - DOI_SAC[0]));
        if (kq <= 0) continue;
        ctx.globalAlpha = kq;
        ctx.drawImage(s.phong[mod(goc + i + 1, NP)], 0, 0);
      }
      ctx.globalAlpha = 1;

      var tamY = s.Hc * TANG[1].y;        // tâm phát sáng của đèn (vòng chính)
      var FY = s.FY;

      // vùng chữ: hệ số né (0 ở giữa, 1 ngoài)
      var ex = s.portrait ? 0.46 * w : 0.34 * w;
      var ey = s.portrait ? 0.26 * h : 0.32 * h;
      function ne(x, y) {
        var dx = (x - cx) / ex;
        var dy = (y - h * 0.5) / ey;
        return E.smooth((dx * dx + dy * dy - 0.55) / 0.6);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // sao ngoài cửa sổ lấp lánh
      for (i = 0; i < s.saoCua.length; i++) {
        var sc0 = s.saoCua[i];
        var nh = Math.pow(0.5 + 0.5 * Math.sin(t * sc0.sp + sc0.pha), 3);
        var Rs = s.flareCV.width / 2 * (0.25 + 0.3 * nh);
        ctx.globalAlpha = 0.25 + 0.5 * nh;
        ctx.drawImage(s.flareCV, sc0.x - Rs, sc0.y - Rs, Rs * 2, Rs * 2);
      }
      // dây pha lê dưới trần loé
      for (i = 0; i < s.chuoiLoe.length; i++) {
        var cl = s.chuoiLoe[i];
        var gl = Math.pow(Math.max(0, Math.sin(t * 0.9 + cl.pha * 3 + phi * 1.5)), 14) * (1 + sang);
        if (gl < 0.05) continue;
        var Rl = s.flareVang.width / 2 * (0.3 + 0.4 * Math.min(1, gl));
        ctx.globalAlpha = Math.min(1, gl);
        ctx.drawImage(s.flareVang, cl.x - Rl, cl.y - Rl, Rl * 2, Rl * 2);
      }

      // đốm cầu vồng nhỏ lúc yên: lăng kính hắt lên tường, trôi theo góc đèn
      var domSp = s.domSp;
      function veDom(D, a, alpha, to) {
        var c = -Math.cos(a);
        var vis = E.smooth((c - 0.05) / 0.3);
        if (vis <= 0) return;
        var den = 0.3 + 0.7 * c;
        var x = cx + w * 0.42 * Math.sin(a) / den;
        var y = tamY + h * 0.62 * D.tb / den;
        var r = u * 1.3 * D.r * to / Math.sqrt(den);
        var sx = r * (1 + 0.6 * Math.abs(Math.sin(a)));
        var sy = r;
        if (y > FY) {
          // xuống sàn: nén dọc theo mặt phẳng sàn
          y = FY + (y - FY) * 0.55;
          sy *= 0.5;
          sx *= 1.2;
        }
        if (x < -sx || x > w + sx || y < -sy || y > h + sy) return;
        var al = alpha * vis * D.a;
        if (al < 0.01) return;
        var sp = domSp[D.mau];
        ctx.globalAlpha = Math.min(1, al);
        ctx.drawImage(sp, x - sx, y - sy, sx * 2, sy * 2);
        return [x, y];
      }
      var nDomNghi = Math.min(36, s.dom.length);
      for (i = 0; i < nDomNghi; i++) {
        var Dn = s.dom[i];
        var an = Dn.lam + phi * 0.9;
        var c0 = -Math.cos(an);
        if (c0 < 0.05) continue;
        var den0 = 0.3 + 0.7 * c0;
        var xn = cx + w * 0.42 * Math.sin(an) / den0;
        var yn = tamY + h * 0.62 * Dn.tb / den0;
        veDom(Dn, an, 0.1 * ne(xn, Math.min(yn, FY)), 0.45);
      }

      // bụi sâm panh bay lên
      var Rbu = s.bui.width / 2;
      for (i = 0; i < s.buiDs.length; i++) {
        var B = s.buiDs[i];
        var pv = B.y0 + t * B.sp;
        pv -= Math.floor(pv);
        var by = FY - pv * FY * 0.92;
        var bx = B.x + Math.sin(t * 0.5 + B.pha) * B.lac;
        var lap = 0.5 + 0.5 * Math.sin(t * 2.3 + B.pha * 5);
        var al = Math.sin(pv * Math.PI) * (0.25 + 0.6 * lap * lap) * ne(bx, by);
        if (al < 0.02) continue;
        ctx.globalAlpha = al;
        var rb = Rbu * B.to * (0.7 + 0.4 * lap);
        ctx.drawImage(s.bui, bx - rb, by - rb, rb * 2, rb * 2);
      }

      /* ── chuyển cảnh: quầng cầu vồng, tia lăng kính, đốm quét ── */
      var cyD = s.denY + tamY;
      var diag = Math.sqrt(w * w + h * h);
      for (var di = 0; di < drops.length; di++) {
        var q = t - drops[di];
        if (q <= 0 || q >= HET) continue;

        // bừng sáng lớn quanh đèn
        var bung = E.smooth(q / 0.3) * E.smooth((1.4 - q) / 0.9) * manh;
        if (bung > 0.01) {
          var RL = s.glowLon.width / 2 * (0.8 + 0.5 * bung);
          ctx.globalAlpha = 0.55 * bung;
          ctx.drawImage(s.glowLon, cx - RL, cyD - RL, RL * 2, RL * 2);
        }

        // quầng cầu vồng nở ra
        for (var qi = 0; qi < QUANG.length; qi++) {
          var qq = (q - QUANG[qi]) / QUANG_NO;
          if (qq <= 0 || qq >= 1) continue;
          var eo = 1 - Math.pow(1 - qq, 2.2);
          var Rq = s.Rc * 0.5 + diag * (0.95 + qi * 0.12) * eo;
          var aq = E.smooth(qq / 0.15) * Math.pow(1 - qq, 1.3) * (0.9 - qi * 0.18) * manh;
          if (aq < 0.01) continue;
          ctx.globalAlpha = aq;
          ctx.drawImage(s.vong, cx - Rq, cyD - Rq, Rq * 2, Rq * 2);
        }

        // tia lăng kính quay theo đèn
        var bt = bao(q, TIA[0], TIA[1], TIA[2], TIA[3]) * manh;
        if (bt > 0.01) {
          var dai0 = diag * (0.35 + 0.75 * E.smooth(q / 0.5));
          for (i = 0; i < s.tia.length; i++) {
            var T = s.tia[i];
            var a = T.lam + phi;
            var cb = Math.cos(T.beta);
            var dx = Math.sin(a) * cb;
            var dz = Math.cos(a) * cb;
            var dy = Math.sin(T.beta) - TILT * dz;
            var l2 = Math.sqrt(dx * dx + dy * dy);
            if (l2 < 0.05) continue;
            var ux = dx / l2;
            var uy = dy / l2;
            var L = dai0 * T.dai * l2 * (T.beta < 0 ? 0.45 : 1);
            var al2 = bt * T.a * (0.45 + 0.55 * (0.5 + 0.5 * dz));
            if (al2 < 0.01) continue;
            var ox = cx + Math.sin(a) * s.Rc * 0.75 * T.vong;
            var oy = cyD - TILT * Math.cos(a) * s.Rc * 0.75 * T.vong;
            var spr = T.cv ? s.tiaCV : s.tiaVang;
            var Wd = u * T.rong * (T.cv ? 2.4 : 1.6) * (0.6 + 0.6 * l2);
            var ks = L / spr.width;
            var kw = Wd / spr.height;
            ctx.globalAlpha = Math.min(1, al2);
            ctx.setTransform(ux * ks, uy * ks, -uy * kw, ux * kw, ox, oy);
            ctx.drawImage(spr, 0, -spr.height / 2);
          }
          ctx.setTransform(1, 0, 0, 1, 0, 0);
        }

        // đốm sáng quét tường / sàn
        var bd = bao(q, DOM[0], DOM[1], DOM[2], DOM[3]) * manh;
        if (bd > 0.01) {
          var choGiua = 1 - E.smooth((q - GIUA[0]) / (GIUA[1] - GIUA[0]));
          for (i = 0; i < s.dom.length; i++) {
            var D = s.dom[i];
            var ad = D.lam + phi;
            var cd = -Math.cos(ad);
            if (cd < 0.05) continue;
            var dd = 0.3 + 0.7 * cd;
            var xd = cx + w * 0.42 * Math.sin(ad) / dd;
            var yd = tamY + h * 0.62 * D.tb / dd;
            var kn = choGiua + (1 - choGiua) * ne(xd, Math.min(yd, FY));
            veDom(D, ad, bd * 0.75 * kn, 1);
          }
        }
      }
      ctx.restore();

      /* ── đèn chùm + phản chiếu sàn ── */
      var gd = s.den.getContext('2d');
      veDen(gd, s, phi, t, sang);
      var dx0 = cx - s.denW / 2;
      ctx.drawImage(s.den, dx0, s.denY);

      var ph = s.phan;
      var gp = ph.getContext('2d');
      gp.globalCompositeOperation = 'copy';
      gp.setTransform(1, 0, 0, -0.5, 0, s.denH * 0.5);
      gp.drawImage(s.den, 0, 0);
      gp.setTransform(1, 0, 0, 1, 0, 0);
      gp.globalCompositeOperation = 'destination-in';
      var mg = gp.createLinearGradient(0, 0, 0, ph.height);
      mg.addColorStop(0, 'rgba(0, 0, 0, .3)');
      mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      gp.fillStyle = mg;
      gp.fillRect(0, 0, ph.width, ph.height);
      gp.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.9;
      ctx.drawImage(ph, dx0, FY + u * 0.3);
      ctx.globalAlpha = 1;

      /* ── nệm tối nhẹ sau chữ + tối bốn góc ── */
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(4, 6, 18, .3)');
      nem.addColorStop(0.6, 'rgba(4, 6, 18, .12)');
      nem.addColorStop(1, 'rgba(4, 6, 18, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.45, Math.min(w, h) * 0.38, cx, h * 0.45, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(2, 3, 10, 0)');
      vig.addColorStop(1, 'rgba(2, 3, 10, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
