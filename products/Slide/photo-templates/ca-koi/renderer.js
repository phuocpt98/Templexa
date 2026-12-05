/*
 * Mẫu slide ảnh cưới "Đôi Cá Koi" (ca-koi) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (mặt hồ ngọc bích nhìn từ trên xuống, lá sen, hoa sen, đôi koi lượn) + chuyển cảnh (xoáy nước cá koi, sóng sắc hồ
 * mới toả từ tâm) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Bảy bố cục lấy HỒ SEN + CÁ KOI làm ý chính; tông ngọc bích thẫm, lá sen xanh, sen hồng, koi đỏ trắng (kohaku) / vàng kim (ogon):
 *   la-sen     1 ảnh  ảnh tròn nằm trên một lá sen lớn (mép lá có khe chữ V), đôi koi bơi vòng quanh lá; tên đôi bên dưới
 *   bong-sen   1 ảnh  bông sen nở: hai tầng cánh hồng xoè dần ra quanh ảnh tròn, vòng nhị vàng; tên đôi bên dưới
 *   am-duong   2 ảnh  hai ảnh tròn như hai mắt âm dương, mỗi ảnh một con koi bơi vòng ôm lấy, ngược pha nhau thành chữ S
 *   go-nuoc    3 ảnh  ba ảnh tròn như ba giọt nước rơi, vòng gợn sóng toả ra liên tục quanh mỗi ảnh
 *   cua-go     4 ảnh  ô cửa sổ gỗ bốn cánh kính (song gỗ, diềm chấn song trên, bậu cửa) nhìn ra hồ
 *   la-troi    5 ảnh  năm lá sen trôi (một lá lớn giữa, bốn lá nhỏ), mỗi lá đỡ một ảnh tròn; một koi lượn qua bên dưới
 *   buoc-da    6 ảnh  sáu bậc đá so le bắc qua hồ, ảnh bo góc nằm trên mặt đá; đôi koi bơi luồn giữa các bậc
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Cá koi vẽ cùng kiểu với effect (thân theo đốt, đốm, vây, đuôi phất) nhưng đường bơi là HÀM của s (đầu → đuôi) để bám
 *    quỹ đạo tròn / bầu dục quanh ảnh; cá luôn bơi NGOÀI vùng ảnh, không đè lên mặt người.
 * ⚠️ Lá sen + hoa sen vẽ sẵn một lần thành ảnh trong setup (R.laSen, R.hoaSen), mỗi khung chỉ drawImage + xoay.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var VANG = '255, 210, 140';                                        // ánh vàng ogon (viền giữa)
  var NGOC = '60, 200, 168';                                         // ngọc bích (quầng ngoài)
  var KEM = '250, 255, 244';                                         // chỉ sáng trong
  var NB = 12;                                                       // số đốt thân cá

  // kiểu cá (giống effect): than = màu thân, vay = màu vây, dom = [vị trí dọc 0..1, lệch ngang, bán kính dọc, ngang (theo L), màu]
  var KOI = [
    { than: '#f6f0e6', vay: '255, 246, 238', dom: [[0.1, 0, 0.07, 0.062, '#d8301c'], [0.33, 0.25, 0.1, 0.06, '#d8301c'],
      [0.42, -0.35, 0.08, 0.05, '#d33a1e'], [0.6, 0.12, 0.09, 0.055, '#d8301c'], [0.76, -0.1, 0.05, 0.035, '#cf3a22']] },
    { than: '#f2b23a', vay: '255, 214, 130', dom: [[0.08, 0, 0.06, 0.05, '#ffe7a8'], [0.45, 0, 0.16, 0.03, '#ffd36a'],
      [0.7, 0, 0.08, 0.025, '#e88f22']] }
  ];

  var PX = new Float64Array(NB + 1);
  var PY = new Float64Array(NB + 1);
  var NX = new Float64Array(NB + 1);
  var NY = new Float64Array(NB + 1);
  var WJ = new Float64Array(NB + 1);

  /* ── Cá koi ────────────────────────────────────────────────────────── */

  function doRong(v) {
    if (v < 0.17) return 0.5 + 0.5 * Math.sin(v / 0.17 * PI / 2);
    if (v < 0.38) return 1;
    return 1 - Math.pow((v - 0.38) / 0.62, 1.25) * 0.88;
  }

  function phapTuyen() {
    for (var j = 0; j <= NB; j++) {
      var a = j > 0 ? j - 1 : 0;
      var b = j < NB ? j + 1 : NB;
      var tx = PX[a] - PX[b];
      var ty = PY[a] - PY[b];
      var l = Math.hypot(tx, ty) || 1;
      NX[j] = -ty / l;
      NY[j] = tx / l;
    }
  }

  /**
   * Một con koi dài L, đường bơi `duong(s, out)` (s = 0 ở đầu → 1 ở đuôi, ghi toạ độ vào out[0], out[1]).
   * ph = pha nhịp đuôi (tính từ lt); kieu = 0 kohaku / 1 ogon.
   */
  function koi(ctx, R, duong, L, ph, kieu, alpha) {
    if (alpha <= 0.01) return;
    var Kc = KOI[kieu];
    var o = [0, 0];
    var j;
    for (j = 0; j <= NB; j++) {
      duong(j / NB, o);
      PX[j] = o[0];
      PY[j] = o[1];
    }
    phapTuyen();
    for (j = 0; j <= NB; j++) {
      var v = j / NB;
      var lech = L * 0.05 * Math.sin(ph - j * 0.5) * (0.12 + Math.pow(v, 1.4));
      PX[j] += NX[j] * lech;
      PY[j] += NY[j] * lech;
    }
    phapTuyen();
    for (j = 0; j <= NB; j++) WJ[j] = L * 0.105 * doRong(j / NB);
    // đường viền thân
    ctx.save();
    ctx.globalAlpha = alpha;
    function than() {
      ctx.beginPath();
      var tx = NY[0];
      var ty = -NX[0];
      var w0 = WJ[0];
      ctx.moveTo(PX[0] + tx * w0 * 0.9, PY[0] + ty * w0 * 0.9);
      ctx.quadraticCurveTo(PX[0] + NX[0] * w0 + tx * w0 * 0.8, PY[0] + NY[0] * w0 + ty * w0 * 0.8, PX[0] + NX[0] * w0, PY[0] + NY[0] * w0);
      for (var i = 1; i < NB; i++) {
        var x1 = PX[i] + NX[i] * WJ[i];
        var y1 = PY[i] + NY[i] * WJ[i];
        ctx.quadraticCurveTo(x1, y1, (x1 + PX[i + 1] + NX[i + 1] * WJ[i + 1]) / 2, (y1 + PY[i + 1] + NY[i + 1] * WJ[i + 1]) / 2);
      }
      ctx.lineTo(PX[NB] - NX[NB] * WJ[NB], PY[NB] - NY[NB] * WJ[NB]);
      for (i = NB - 1; i > 0; i--) {
        var x3 = PX[i] - NX[i] * WJ[i];
        var y3 = PY[i] - NY[i] * WJ[i];
        ctx.quadraticCurveTo(x3, y3, (x3 + PX[i - 1] - NX[i - 1] * WJ[i - 1]) / 2, (y3 + PY[i - 1] - NY[i - 1] * WJ[i - 1]) / 2);
      }
      ctx.quadraticCurveTo(PX[0] - NX[0] * w0 + tx * w0 * 0.8, PY[0] - NY[0] * w0 + ty * w0 * 0.8, PX[0] + tx * w0 * 0.9, PY[0] + ty * w0 * 0.9);
      ctx.closePath();
    }
    // bóng cá trên đáy hồ
    var bong = L * 0.09;
    ctx.save();
    ctx.translate(bong * 0.55, bong);
    ctx.fillStyle = 'rgba(0, 8, 10, .32)';
    than();
    ctx.fill();
    ctx.restore();
    // đuôi: hai thuỳ mỏng phất theo nhịp
    var bx = PX[NB];
    var by = PY[NB];
    var hx = PX[NB] - PX[NB - 2];
    var hy = PY[NB] - PY[NB - 2];
    var hl = Math.hypot(hx, hy) || 1;
    hx /= hl;
    hy /= hl;
    var phat = Math.sin(ph - NB * 0.5 - 0.8) * 0.35;
    function quay(a) { return [hx * Math.cos(a) - hy * Math.sin(a), hx * Math.sin(a) + hy * Math.cos(a)]; }
    var t1 = quay(0.5 + phat);
    var t2 = quay(-0.5 + phat);
    var tm = quay(phat * 1.3);
    var dl = L * 0.25;
    ctx.fillStyle = 'rgba(' + Kc.vay + ', .5)';
    ctx.beginPath();
    ctx.moveTo(bx - hx * L * 0.03, by - hy * L * 0.03);
    ctx.quadraticCurveTo(bx + t1[0] * dl * 0.55, by + t1[1] * dl * 0.55, bx + t1[0] * dl, by + t1[1] * dl);
    ctx.quadraticCurveTo(bx + tm[0] * dl * 0.6, by + tm[1] * dl * 0.6, bx + t2[0] * dl, by + t2[1] * dl);
    ctx.quadraticCurveTo(bx + t2[0] * dl * 0.55, by + t2[1] * dl * 0.55, bx - hx * L * 0.03, by - hy * L * 0.03);
    ctx.fill();
    // vây ngực: hai quạt mềm vỗ ngược pha
    var ip = 4;
    for (var sd = -1; sd <= 1; sd += 2) {
      var vx = PX[ip] + NX[ip] * WJ[ip] * 0.75 * sd;
      var vy = PY[ip] + NY[ip] * WJ[ip] * 0.75 * sd;
      var bxx = PX[ip] - PX[ip - 2];
      var byy = PY[ip] - PY[ip - 2];
      var ang = Math.atan2(byy, bxx) - sd * (0.95 + 0.25 * Math.sin(ph * 0.55 + (sd > 0 ? 0 : 1.6)));
      var dx = Math.cos(ang);
      var dy = Math.sin(ang);
      var fl = L * 0.17;
      ctx.fillStyle = 'rgba(' + Kc.vay + ', .55)';
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(vx + dx * fl * 0.6 - dy * fl * 0.35 * sd, vy + dy * fl * 0.6 + dx * fl * 0.35 * sd, vx + dx * fl, vy + dy * fl);
      ctx.quadraticCurveTo(vx + dx * fl * 0.5 + dy * fl * 0.15 * sd, vy + dy * fl * 0.5 - dx * fl * 0.15 * sd, vx, vy);
      ctx.fill();
    }
    // thân + đốm
    ctx.fillStyle = Kc.than;
    than();
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (var k = 0; k < Kc.dom.length; k++) {
      var dm = Kc.dom[k];
      var j0 = Math.floor(dm[0] * NB);
      ctx.fillStyle = dm[4];
      ctx.beginPath();
      ctx.ellipse(PX[j0] + NX[j0] * dm[1] * WJ[j0], PY[j0] + NY[j0] * dm[1] * WJ[j0], dm[2] * L, dm[3] * L, Math.atan2(-NX[j0], NY[j0]), 0, TAU);
      ctx.fill();
    }
    // tối mép thân (khối tròn), sáng sống lưng
    ctx.strokeStyle = 'rgba(0, 0, 0, .26)';
    ctx.lineWidth = L * 0.05;
    than();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, .2)';
    ctx.lineWidth = L * 0.035;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(PX[1], PY[1]);
    for (j = 2; j <= NB * 0.7; j++) ctx.lineTo(PX[j], PY[j]);
    ctx.stroke();
    ctx.restore();
    // mắt
    ctx.fillStyle = 'rgba(20, 16, 14, .85)';
    for (var e = -1; e <= 1; e += 2) {
      ctx.beginPath();
      ctx.arc(PX[1] + NX[1] * WJ[1] * 0.72 * e, PY[1] + NY[1] * WJ[1] * 0.72 * e, Math.max(0.8, L * 0.011), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Đường bơi trên quỹ đạo bầu dục (cx, cy, rx, ry): đầu ở góc `goc`, thân dài L nối đuôi theo chiều `chieu` (±1). */
  function quyDao(cx, cy, rx, ry, goc, L, chieu) {
    var d = L / ((rx + ry) / 2);
    return function (s, o) {
      var g = goc - chieu * s * d;
      o[0] = cx + Math.cos(g) * rx;
      o[1] = cy + Math.sin(g) * ry;
    };
  }

  /** Đường bơi thẳng hơi lượn sóng: đầu ở (x, y), hướng `goc`. */
  function duongThang(x, y, goc, L, lt, seed) {
    var c = Math.cos(goc);
    var s0 = Math.sin(goc);
    return function (s, o) {
      var lech = Math.sin(lt * 0.8 + seed - s * 2.2) * L * 0.12 * s;
      o[0] = x - c * s * L - s0 * lech;
      o[1] = y - s0 * s * L + c * lech;
    };
  }

  /* ── Lá sen, hoa sen, gợn nước ─────────────────────────────────────── */

  /** Lá sen nhìn từ trên (khe chữ V ở góc 0), bán kính 1 = D/2.6; vẽ một lần. */
  function dungLa(D) {
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    var o = D / 2;
    var Rl = D / 2.6;
    var kh = 0.14;
    var bg = g.createRadialGradient(o + Rl * 0.12, o + Rl * 0.18, Rl * 0.6, o + Rl * 0.12, o + Rl * 0.18, Rl * 1.25);
    bg.addColorStop(0, 'rgba(0, 6, 8, .5)');
    bg.addColorStop(1, 'rgba(0, 6, 8, 0)');
    g.fillStyle = bg;
    g.fillRect(0, 0, D, D);
    function vien() {
      g.beginPath();
      g.moveTo(o, o);
      for (var a = kh; a <= TAU - kh + 1e-6; a += 0.03) {
        var r = Rl * (1 + 0.022 * Math.sin(a * 7 + 1.3) + 0.012 * Math.sin(a * 15 + 2.1));
        g.lineTo(o + Math.cos(a) * r, o + Math.sin(a) * r);
      }
      g.closePath();
    }
    vien();
    var lg = g.createRadialGradient(o - Rl * 0.25, o - Rl * 0.3, Rl * 0.05, o, o, Rl * 1.05);
    lg.addColorStop(0, '#6fb04c');
    lg.addColorStop(0.6, '#2f7a3a');
    lg.addColorStop(1, '#1d5a2e');
    g.fillStyle = lg;
    g.fill();
    g.save();
    vien();
    g.clip();
    g.lineCap = 'round';
    for (var v = 0; v < 19; v++) {
      var av = kh + (v + 0.5) / 19 * (TAU - 2 * kh);
      g.strokeStyle = 'rgba(205, 240, 170, .26)';
      g.lineWidth = Math.max(1, Rl * 0.02);
      g.beginPath();
      g.moveTo(o, o);
      g.quadraticCurveTo(o + Math.cos(av + 0.05) * Rl * 0.5, o + Math.sin(av + 0.05) * Rl * 0.5, o + Math.cos(av) * Rl * 0.95, o + Math.sin(av) * Rl * 0.95);
      g.stroke();
    }
    g.strokeStyle = 'rgba(12, 50, 28, .35)';
    g.lineWidth = Rl * 0.12;
    vien();
    g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(178, 226, 138, .6)';
    g.lineWidth = Math.max(1, Rl * 0.028);
    vien();
    g.stroke();
    return c;
  }

  /** Cánh sen thon (gốc ở gốc toạ độ, mũi theo trục x), dài `dai`, nửa rộng `rong`. */
  function canhSen(g, dai, rong) {
    g.moveTo(dai * 0.06, 0);
    g.bezierCurveTo(dai * 0.3, -rong, dai * 0.85, -rong * 0.8, dai, 0);
    g.bezierCurveTo(dai * 0.85, rong * 0.8, dai * 0.3, rong, dai * 0.06, 0);
  }

  /** Hoa sen nở nhìn từ trên (ba tầng cánh, đài vàng), bán kính hoa = D/2.7; vẽ một lần. */
  function dungHoa(D) {
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    var o = D / 2;
    var Rh = D / 2.7;
    g.translate(o, o);
    [[10, 1, 0.34, 0, ['#fff2f4', '#f6aac2', '#dc4a7c']], [9, 0.8, 0.32, 0.35, ['#fff6f6', '#f8b8cc', '#e25a88']],
      [7, 0.56, 0.28, 0.15, ['#fffafa', '#fbc8d6', '#ea7aa0']]].forEach(function (tg) {
      var lg = g.createLinearGradient(0, 0, Rh * tg[1], 0);
      lg.addColorStop(0, tg[4][0]);
      lg.addColorStop(0.55, tg[4][1]);
      lg.addColorStop(1, tg[4][2]);
      for (var p = 0; p < tg[0]; p++) {
        g.save();
        g.rotate((p + tg[3]) / tg[0] * TAU);
        g.beginPath();
        canhSen(g, Rh * tg[1], Rh * tg[2]);
        g.fillStyle = lg;
        g.fill();
        g.strokeStyle = 'rgba(180, 40, 90, .35)';
        g.lineWidth = Math.max(1, Rh * 0.014);
        g.stroke();
        g.restore();
      }
    });
    var dg = g.createRadialGradient(-Rh * 0.04, -Rh * 0.04, 0, 0, 0, Rh * 0.2);
    dg.addColorStop(0, '#f4e690');
    dg.addColorStop(1, '#b8b040');
    g.fillStyle = dg;
    g.beginPath();
    g.arc(0, 0, Rh * 0.18, 0, TAU);
    g.fill();
    return c;
  }

  /** Vẽ lá sen tâm (cx, cy), bán kính r, khe chữ V quay về góc `goc`. */
  function la(ctx, R, cx, cy, r, goc, alpha) {
    if (alpha <= 0.01) return;
    var D = r * 2.6;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(goc);
    ctx.drawImage(R.laSen, -D / 2, -D / 2, D, D);
    ctx.restore();
  }

  function hoa(ctx, R, cx, cy, r, goc, alpha) {
    if (alpha <= 0.01) return;
    var D = r * 2.7;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(goc);
    ctx.drawImage(R.hoaSen, -D / 2, -D / 2, D, D);
    ctx.restore();
  }

  /** Vòng gợn nước toả từ r0 ra r1, `so` vòng nối đuôi, chu kỳ `chuKy` giây. */
  function gon(ctx, R, cx, cy, r0, r1, lt, alpha, chuKy, so, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = Math.max(1, R.u * 0.16);
    for (var i = 0; i < so; i++) {
      var k = ((lt + (seed || 0)) / chuKy + i / so) % 1;
      ctx.strokeStyle = 'rgba(190, 250, 230, ' + (alpha * 0.45 * Math.pow(1 - k, 1.5)).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(cx, cy, r0 + (r1 - r0) * k, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Tên đôi trên vệt nệm nước sẫm (lá sen ở mép làm nền rối). */
  function tenNem(ctx, R, x, y, lt, dur, tre) {
    if (!K.coupleNames(R.data)) return;
    var u = R.u;
    var en = K.enter(lt, tre - 0.2, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      ctx.save();
      ctx.globalAlpha = en * 0.8;
      var rx = Math.min(R.W * 0.44, u * 26);
      var ry = u * (R.portrait ? 4.6 : 4);
      var gr = ctx.createRadialGradient(x, y, 0, x, y, rx);
      gr.addColorStop(0, 'rgba(2, 16, 18, .85)');
      gr.addColorStop(0.6, 'rgba(2, 16, 18, .5)');
      gr.addColorStop(1, 'rgba(2, 16, 18, 0)');
      ctx.fillStyle = gr;
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      ctx.translate(-x, -y);
      ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
      ctx.restore();
    }
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  function boGoc(x, y, w, h, r) {
    return function (g) {
      r = Math.min(r, w / 2, h / 2);
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
  }

  /** Bậc đá: khối đá xám bầu bĩnh bao quanh hộp (x, y, w, h), mép lượn theo hash. */
  function da(ctx, R, x, y, w, h, alpha, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var cx = x + w / 2;
    var cy = y + h / 2;
    var rx = w / 2 + u * 1.8;
    var ry = h / 2 + u * 1.8;
    ctx.save();
    ctx.globalAlpha = alpha;
    function hinh(dx, dy) {
      ctx.beginPath();
      for (var i = 0; i < 24; i++) {
        var g = i / 24 * TAU;
        var c = Math.cos(g);
        var s = Math.sin(g);
        // siêu elip (gần chữ nhật bo) + lồi lõm nhẹ
        var k = 1 + (K.hash(seed + i * 1.37) - 0.5) * 0.05;
        var px = cx + Math.sign(c) * Math.pow(Math.abs(c), 0.45) * rx * k + dx;
        var py = cy + Math.sign(s) * Math.pow(Math.abs(s), 0.45) * ry * k + dy;
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.closePath();
    }
    ctx.fillStyle = 'rgba(0, 10, 12, .45)';
    hinh(u * 0.8, u * 1.2);
    ctx.fill();
    var gr = ctx.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, '#9aa49c');
    gr.addColorStop(0.5, '#6c7670');
    gr.addColorStop(1, '#3e4844');
    ctx.fillStyle = gr;
    hinh(0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 236, 226, .35)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.stroke();
    // rêu xanh ở một góc đá
    ctx.fillStyle = 'rgba(90, 140, 70, .55)';
    ctx.beginPath();
    ctx.ellipse(x + (K.hash(seed) > 0.5 ? w : 0), y + h, u * 2.4, u * 1.2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Song gỗ (thanh ngang hoặc dọc) màu gụ, mép bắt ánh. */
  function go(ctx, R, x, y, w, h, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    var ngang = w > h;
    var gr = ngang ? ctx.createLinearGradient(0, y, 0, y + h) : ctx.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, '#8a5434');
    gr.addColorStop(0.45, '#5e3220');
    gr.addColorStop(1, '#2e160e');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(' + VANG + ', .35)';
    if (ngang) ctx.fillRect(x, y, w, Math.max(1, R.u * 0.12));
    else ctx.fillRect(x, y, Math.max(1, R.u * 0.12), h);
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* LÁ SEN: ảnh tròn trên một lá sen lớn, đôi koi bơi vòng quanh lá; hoa sen nép mép lá; tên đôi bên dưới. */
    'la-sen': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var ri = P ? W * 0.34 : H * 0.29;
      var rl = ri * 1.2;
      var cx = W / 2;
      var cy = P ? H * 0.39 : H * 0.44;
      var rx = P ? W * 0.43 : rl * 1.55;
      var ry = P ? rl * 1.42 : rl * 1.1;
      // đôi koi bơi quanh lá (vẽ trước lá: cá lặn dưới mép lá khi lướt qua)
      var g0 = lt * 0.32 + s.slots[0].index;
      for (var i = 0; i < 2; i++) {
        koi(ctx, R, quyDao(cx, cy, rx, ry, g0 + i * PI, rl * 0.72, 1), rl * 0.72, lt * 5 + i * 2, i, a);
      }
      la(ctx, R, cx, cy, rl, -PI / 2 + 0.6 + Math.sin(lt * 0.2) * 0.05, a);
      S.khung(ctx, R, s.slots[0], S.tron(cx, cy, ri), cx - ri, cy - ri, ri * 2, ri * 2, lt, dur, a, 0.9);
      hoa(ctx, R, cx + Math.cos(0.75) * rl * 1.02, cy + Math.sin(0.75) * rl * 1.02, rl * 0.24, lt * 0.05, a);
      gon(ctx, R, cx, cy, rl * 1.02, rl * 1.35, lt, a * 0.7, 4, 2, 0);
      tenNem(ctx, R, W / 2, P ? H * 0.83 : H * 0.925, lt, dur, 1.4);
    },

    /* BÔNG SEN: hai tầng cánh sen hồng xoè dần ra quanh ảnh tròn, vòng nhị vàng ôm mép ảnh; lá sen hai bên; tên đôi. */
    'bong-sen': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = P ? W * 0.3 : H * 0.25;
      var cx = W / 2;
      var cy = P ? H * 0.4 : H * 0.43;
      var no = K.easeOut((lt - 0.2) / 2.2);
      la(ctx, R, cx - r * (P ? 1.05 : 2.05), cy + r * (P ? 1.45 : 0.7), r * 0.85, 2.2, a * 0.95);
      la(ctx, R, cx + r * (P ? 1.1 : 2.1), cy - r * (P ? 1.35 : 0.55), r * 0.7, -0.9, a * 0.95);
      // hai tầng cánh: tầng ngoài xoè rộng, tầng trong ngắn hơn, lệch nửa cánh
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(cx, cy);
      [[12, 1.55, 0.3, 0, ['#fde4ec', '#f39ab8', '#d8487a']], [12, 1.32, 0.27, 0.5, ['#fff2f5', '#f7b4c8', '#e2648e']]].forEach(function (tg, t) {
        var dai = r * (1 + (tg[1] - 1) * (0.35 + 0.65 * no));
        var lg = ctx.createLinearGradient(0, 0, dai, 0);
        lg.addColorStop(0, tg[4][0]);
        lg.addColorStop(0.6, tg[4][1]);
        lg.addColorStop(1, tg[4][2]);
        for (var p = 0; p < tg[0]; p++) {
          ctx.save();
          ctx.rotate((p + tg[3]) / tg[0] * TAU + lt * 0.02 * (t ? -1 : 1));
          ctx.beginPath();
          canhSen(ctx, dai, r * tg[2]);
          ctx.fillStyle = lg;
          ctx.fill();
          ctx.strokeStyle = 'rgba(180, 40, 90, .35)';
          ctx.lineWidth = Math.max(1, u * 0.1);
          ctx.stroke();
          ctx.restore();
        }
      });
      ctx.restore();
      S.khung(ctx, R, s.slots[0], S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 0.9);
      // vòng nhị vàng quanh mép ảnh
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#ffd75a';
      ctx.lineWidth = Math.max(1, u * 0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (var k = 0; k < 48; k++) {
        var g = k / 48 * TAU;
        var dd = 1.04 + 0.05 * Math.sin(k * 2.7 + lt * 2);
        ctx.moveTo(cx + Math.cos(g) * r * 1.02, cy + Math.sin(g) * r * 1.02);
        ctx.lineTo(cx + Math.cos(g + 0.04) * r * (dd + 0.04), cy + Math.sin(g + 0.04) * r * (dd + 0.04));
      }
      ctx.stroke();
      ctx.restore();
      S.saoVien(ctx, R, cx, cy, r * 1.7, r * 1.6, lt, 9, a * 0.6, 6);
      tenNem(ctx, R, W / 2, P ? H * 0.79 : H * 0.925, lt, dur, 1.6);
    },

    /* ÂM DƯƠNG: hai ảnh tròn như hai mắt âm dương, mỗi ảnh một con koi bơi vòng ôm lấy, ngược pha nhau thành chữ S. */
    'am-duong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var r = P ? W * 0.28 : H * 0.28;
      var d = P ? W * 0.37 : H * 0.36;
      var g0 = lt * 0.35;
      s.slots.forEach(function (slot, i) {
        var dau = i ? 1 : -1;
        var cx = P ? W / 2 - dau * W * 0.06 : W / 2 + dau * d;
        var cy = P ? H / 2 + dau * d : H * 0.48 + dau * H * 0.04;
        var a = S.hien(lt, dur, i * 0.2);
        gon(ctx, R, cx, cy, r * 1.05, r * 1.55, lt, a * 0.8, 4.5, 3, i * 2.2);
        // koi bơi vòng: cá trước ở nửa trên, cá sau ở nửa dưới → hai đuôi đuổi nhau thành nét S
        koi(ctx, R, quyDao(cx, cy, r * 1.22, r * 1.22, g0 + i * PI, r * 1.05, 1), r * 1.05, lt * 5 + i * 2.4, i, a);
        S.khung(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 0.85);
      });
    },

    /* GỢN NƯỚC: ba ảnh tròn như ba giọt nước vừa rơi, vòng gợn toả ra liên tục quanh mỗi ảnh. */
    'go-nuoc': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var r = P ? W * 0.255 : H * 0.215;
        var cx = P ? W * (i % 2 ? 0.64 : 0.36) : W * (0.2 + i * 0.3);
        var cy = P ? H * (0.2 + i * 0.3) : H * (i % 2 ? 0.55 : 0.43);
        var a = S.hien(lt, dur, i * 0.22);
        // cú chạm nước lúc ảnh hiện: vòng sáng mạnh nở nhanh
        var cham = K.clamp((lt - 0.35 - i * 0.22) / 1.2, 0, 1);
        if (cham > 0 && cham < 1) gon(ctx, R, cx, cy, r * (0.6 + cham * 1.1), r * (0.6 + cham * 1.1) + 1, 0, (1 - cham) * 1.6, 1, 1, 0);
        gon(ctx, R, cx, cy, r * 1.04, r * 1.65, lt, a, 3.4, 3, i * 1.1);
        S.khung(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 0.85);
      });
    },

    /* CỬA GỖ: ô cửa sổ gỗ bốn cánh kính nhìn ra hồ; diềm chấn song trên, bậu cửa dưới, hoa sen nhỏ đặt bậu. */
    'cua-go': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var pw = P ? W * 0.39 : W * 0.245;
      var ph = P ? H * 0.27 : H * 0.33;
      var song = u * 1.5;
      var khung = u * 2.2;
      var diem = u * 3.2;
      var tw = pw * 2 + song + khung * 2;
      var th = ph * 2 + song + khung * 2 + diem;
      var x0 = W / 2 - tw / 2;
      var y0 = (H - th) / 2 - u;
      S.quang(ctx, R, W / 2, y0 + th / 2, Math.max(tw, th) * 1.05, a * 0.5);
      s.slots.forEach(function (slot, i) {
        var x = x0 + khung + (i % 2) * (pw + song);
        var y = y0 + diem + khung + Math.floor(i / 2) * (ph + song);
        S.anh(ctx, R, slot, function (g) { g.rect(x, y, pw, ph); }, x, y, pw, ph, lt, dur, S.hien(lt, dur, i * 0.12));
      });
      // khung ngoài, song chữ thập, diềm chấn song trên
      go(ctx, R, x0, y0, tw, diem + khung, a);
      go(ctx, R, x0, y0 + th - khung, tw, khung, a);
      go(ctx, R, x0, y0, khung, th, a);
      go(ctx, R, x0 + tw - khung, y0, khung, th, a);
      go(ctx, R, x0 + khung + pw, y0 + diem, song, th - diem, a);
      go(ctx, R, x0, y0 + diem + khung + ph, tw, song, a);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = 'rgba(' + VANG + ', .5)';
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.beginPath();
      var o = diem * 0.62;
      for (var xx = x0 + khung + o * 0.3; xx + o < x0 + tw - khung; xx += o * 1.15) ctx.rect(xx, y0 + (diem + khung - o) / 2, o, o);
      ctx.stroke();
      ctx.restore();
      // bậu cửa nhô ra + hoa sen đặt bậu
      go(ctx, R, x0 - u * 1.6, y0 + th, tw + u * 3.2, u * 1.5, a);
      hoa(ctx, R, x0 + tw - u * 4, y0 + th - u * 0.5, u * 3.4, 0.3, a);
      S.vien(ctx, R, function (g) { g.rect(x0, y0, tw, th); }, a * 0.5, 0.6);
    },

    /* LÁ TRÔI: năm lá sen trôi, mỗi lá đỡ một ảnh tròn (lá giữa lớn nhất); một koi lượn qua bên dưới. */
    'la-troi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      // koi bơi xuyên màn từ trái sang phải, lặn dưới các lá
      var di = K.clamp(lt / dur, 0, 1);
      var L = P ? W * 0.28 : H * 0.28;
      var hx = -L + (W + L * 2.4) * di;
      var hy = P ? H * (0.62 - 0.1 * di) : H * (0.88 - 0.25 * di);
      koi(ctx, R, duongThang(hx, hy, P ? -0.32 : -0.24, L, lt, 2), L, lt * 5, 1, S.hien(lt, dur) * 0.9);
      var vi = P ? [[0.5, 0.465, 0.26], [0.27, 0.15, 0.165], [0.73, 0.19, 0.165], [0.27, 0.78, 0.165], [0.73, 0.82, 0.165]]
        : [[0.5, 0.46, 0.25], [0.17, 0.29, 0.155], [0.83, 0.3, 0.155], [0.24, 0.74, 0.155], [0.76, 0.72, 0.155]];
      s.slots.forEach(function (slot, i) {
        var v = vi[i];
        var r = v[2] * (P ? W : H);
        var cx = W * v[0] + Math.sin(lt * 0.3 + i * 1.7) * u * 0.9;
        var cy = H * v[1] + Math.cos(lt * 0.26 + i * 2.3) * u * 0.7;
        var a = S.hien(lt, dur, i * 0.12);
        la(ctx, R, cx, cy, r * 1.22, i * 1.9 + lt * 0.04 * (i % 2 ? 1 : -1), a);
        S.khung(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, i ? 0.7 : 0.9);
      });
      hoa(ctx, R, W * (P ? 0.86 : 0.62), H * (P ? 0.62 : 0.84), u * (P ? 4.2 : 3.8), lt * 0.04, S.hien(lt, dur, 0.5));
    },

    /* BẬC ĐÁ: sáu bậc đá so le bắc qua hồ, ảnh bo góc nằm trên mặt đá; đôi koi bơi luồn giữa các bậc. */
    'buoc-da': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      // đôi koi bơi vòng bầu dục quanh giữa màn, lặn dưới các bậc đá
      var g0 = lt * 0.28;
      var L = P ? W * 0.24 : H * 0.24;
      for (var i = 0; i < 2; i++) {
        koi(ctx, R, quyDao(W / 2, H / 2, P ? W * 0.1 : W * 0.33, P ? H * 0.36 : H * 0.05, g0 + i * PI, L, 1), L, lt * 5 + i * 2, i, a0);
      }
      s.slots.forEach(function (slot, i) {
        var cot = P ? i % 2 : i % 3;
        var hang = P ? Math.floor(i / 2) : Math.floor(i / 3);
        var w = P ? W * 0.37 : W * 0.2;
        var h = P ? H * 0.19 : H * 0.3;
        var cx = P ? W * (cot ? 0.73 : 0.27) : W * (0.18 + cot * 0.32);
        var cy = P ? H * (0.17 + hang * 0.32) + (cot ? H * 0.03 : -H * 0.01) : H * (0.27 + hang * 0.46) + (cot % 2 ? H * 0.03 : -H * 0.02);
        var x = cx - w / 2;
        var y = cy - h / 2;
        var a = S.hien(lt, dur, i * 0.1);
        gon(ctx, R, cx, cy, Math.max(w, h) * 0.62, Math.max(w, h) * 0.85, lt, a * 0.6, 4, 2, i * 1.3);
        da(ctx, R, x, y, w, h, a, slot.index * 3 + i);
        S.khung(ctx, R, slot, boGoc(x, y, w, h, u * 1.6), x, y, w, h, lt, dur, a, 0.6);
      });
    }
  };

  S.dinh('ca-koi', {
    effect: 'ca-koi',
    mau: [VANG, NGOC, KEM],
    nen: ['#02161a', '#06302e', '#145a50'],
    layouts: LAYOUTS,
    setup: function (R) {
      R.laSen = dungLa(360);
      R.hoaSen = dungHoa(300);
    },
    theme: {
      ink: '#fbfff8',
      inkSoft: '#d8ece0',
      accent: '#ffcf9e',
      accentDeep: '#ffe2b8',
      line: '255, 210, 140',
      metal: [[0, '#fffbea'], [0.32, '#ffe0a0'], [0.62, '#f0a050'], [1, '#fff4dc']],
      shine: '255, 246, 226',
      textGlow: 'rgba(60, 200, 168, .4)',
      textHalo: 'rgba(2, 16, 18, .92)',
      paper: '#0a2a2a',
      paperStroke: 'rgba(255, 210, 140, .5)',
      printRadius: 0.5,
      blank: '#0c2e2e',
      blankLine: '255, 210, 140',
      blankText: '250, 255, 244',
      blankLabel: '216, 236, 224',
      shadow: 'rgba(0, 8, 10, .8)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '2, 14, 16',
      wash: '6, 40, 40'
    }
  });
})(window);
