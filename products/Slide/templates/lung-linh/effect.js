/*
 * Mẫu cưới "Lung Linh Bokeh" (lung-linh) — user đặt 2026-10-27 (đợt 10 mẫu): chủ đề sao / lấp lánh / lung linh.
 * Mô tả khách thấy: "Đốm sáng bokeh vàng champagne lung linh; đổi cảnh, ống kính lấy nét lại."
 *
 * Tông: SẢNH TIỆC TỐI — nền nâu đen ấm, quầng hổ phách mờ ở góc; đốm bokeh vàng champagne, hồng đào nhạt, vài đốm
 * trắng ấm. Chữ trắng ngà (template.css), phông Ephesis.
 *
 * Nền: ba lớp đốm bokeh (xa: nhỏ, dày; giữa; gần: to, thưa, rất mờ). Mỗi đốm như bokeh ống kính thật — lòng mờ, MÉP
 * SÁNG HƠN giữa, viền hơi loe; một phần là lục giác (lá khẩu). Đốm trôi lên rất chậm, lắc ngang, thở sáng. Xen giữa là
 * các ánh sao bốn cánh nhỏ, sắc nét, thỉnh thoảng loé. Vùng chữ ở giữa: đốm mờ hẳn đi (mặt nạ elip mềm).
 *
 * CHUYỂN CẢNH = "TIM BOKEH" (2026-10-28 thay cho "kéo nét" — user thấy chưa ấn tượng):
 *   0 → 0.55 s  đốm lớp xa + giữa từ khắp khung lao về theo đường CONG, lệch nhịp, TĂNG TỐC, kết thành MỘT viền TIM
 *               lớn bằng bokeh + sao bốn cánh lấp lánh, ôm ngoài khối chữ; đốm lớp gần lùi mờ cho tim nổi.
 *   ~0.68 s     tim đập một nhịp (phình 8.5%, bướu Gauss σ 0.1 s), quầng viền ấm bừng theo.
 *   0.85 s      NỔ: đốm bung ra mọi hướng (theo hướng tâm → điểm trên viền) kéo vệt lấp lánh, loé sáng toả tròn ở
 *               giữa; sắc bokeh đổi sang bảng của cảnh mới (champagne → hồng đào → hổ phách ánh bạc → ngọc trai ấm).
 *   → ~1.4 s    giữa khung đã yên (chữ mới hiện ~1.0 s); đốm nhả dần về đúng chỗ trôi của nó trước HET = 2.6 s.
 * Cách làm: vị trí đốm = chỗ trôi(t), rồi với từng mốc còn chạy: pos = lerp(pos, đích_mốc, W_mốc(q)) + lệch cong
 * vuông góc ∝ sin(πW). W đi 0 → 1 → 0 nên đốm rời chỗ và về chỗ liền mạch; hai mốc sát nhau thì mốc sau kéo đốm TỪ
 * chỗ mốc trước đang giữ — không nhảy hình. Đích = điểm viền tim (chia đều theo độ dài cung) × nhịp đập + quãng bung.
 * Sắc: trọng số trên bảng màu, gập lần lượt qua các mốc (w = w·(1−M) + onehot·M).
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu. Vệt lấp lánh lúc bung = vị trí của
 *    chính đốm đó ở t − 0.022·k (tính lại, không lưu khung trước).
 * ⚠️ Đốm trôi lên rồi quay vòng xuống đáy: lề quay vòng phải lớn hơn bán kính đốm, không thì hiện/biến ở mép khung.
 *    Lúc đốm đang thuộc tim mà chỗ trôi của nó quay vòng thì đích vẫn kéo nó đi — chỉ vị trí sau khi nhả mới nhảy, mà
 *    lúc ấy W≈0 nên không thấy (quay vòng xảy ra ngoài khung).
 * ⚠️ Vẽ 'lighter' trên nền tối: đốm chồng nhau cộng sáng rất nhanh — alpha từng đốm phải thấp.
 * ⚠️ Không dùng ctx.filter (kể cả trong layout — Safari cũ bỏ qua): mép mềm của sprite làm bằng nhiều nét chồng.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  // User 2026-10-28: chuyển cảnh "hơi nhanh" → chậm lại 1.5 lần (effect-2d dời mốc; mọi hằng số giờ bên dưới vẫn viết
  // theo nhịp gốc 1.4 s). Chữ cảnh mới hiện ở 0.72 × DROP × CHAM ≈ 1.5 s sau mốc.
  var CHAM = 1.5;
  var TU = 0.55;        // tim kết xong
  var NO = 0.85;        // giây nổ
  var HET = 2.6;        // sau mốc chừng ấy giây đốm đã về hẳn chỗ trôi
  var SR = 64;          // bán kính sprite bokeh dựng sẵn (điểm ảnh) — vẽ co giãn bằng drawImage

  /* Bảng sắc bokeh xoay vòng theo cảnh: 3 tông chính mỗi bảng ('r, g, b'); tông thứ 4 là trắng ấm chung. */
  var SAC = [
    ['255, 204, 128', '255, 226, 170', '240, 178, 96'],    // vàng champagne
    ['255, 164, 136', '255, 198, 172', '242, 140, 128'],   // hồng đào
    ['255, 172, 72', '232, 234, 244', '255, 200, 120'],    // hổ phách ánh bạc
    ['255, 228, 196', '248, 196, 168', '255, 212, 144']    // ngọc trai ấm
  ];
  var TRANG = '255, 244, 228';
  /* Quầng màu nền (rất mờ) đổi theo sắc cảnh */
  var QUANG = ['200, 130, 60', '200, 100, 90', '210, 120, 40', '200, 150, 120'];

  function hinh(g, cx, cy, r, luc, rot) {
    g.beginPath();
    if (!luc) {
      g.arc(cx, cy, r, 0, TAU);
      return;
    }
    for (var k = 0; k < 6; k++) {
      var a = rot + k * TAU / 6;
      var x = cx + Math.cos(a) * r;
      var y = cy + Math.sin(a) * r;
      if (k === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
  }

  /** Đốm bokeh NÉT: lòng mờ, mép sáng, viền loe mềm (nhiều nét chồng thay cho blur). */
  function buildBokeh(mau, luc) {
    var c = E.makeCanvas(SR * 2, SR * 2);
    var g = c.getContext('2d');
    var r = SR * 0.84;
    var rot = luc ? 0.26 : 0;
    var lg = g.createRadialGradient(SR, SR, 0, SR, SR, r);
    lg.addColorStop(0, 'rgba(' + mau + ', .4)');
    lg.addColorStop(0.6, 'rgba(' + mau + ', .46)');
    lg.addColorStop(0.9, 'rgba(' + mau + ', .58)');
    lg.addColorStop(1, 'rgba(' + mau + ', .66)');
    g.fillStyle = lg;
    hinh(g, SR, SR, r, luc, rot);
    g.fill();
    g.globalCompositeOperation = 'lighter';
    // mép sáng: nét mảnh đậm + mấy nét rộng nhạt dần ra ngoài (loe)
    var NET = [[0.035, 0.22], [0.07, 0.12], [0.12, 0.06], [0.2, 0.035]];
    for (var k = 0; k < NET.length; k++) {
      g.lineWidth = SR * NET[k][0];
      g.strokeStyle = 'rgba(' + mau + ', ' + NET[k][1] + ')';
      hinh(g, SR, SR, r - SR * 0.02, luc, rot);
      g.stroke();
    }
    // chút ánh lệch tâm (như phản xạ thấu kính) cho đốm có chiều sâu
    var hl = g.createRadialGradient(SR - r * 0.3, SR - r * 0.32, 0, SR - r * 0.3, SR - r * 0.32, r * 0.7);
    hl.addColorStop(0, 'rgba(255, 250, 240, .1)');
    hl.addColorStop(1, 'rgba(255, 250, 240, 0)');
    g.fillStyle = hl;
    hinh(g, SR, SR, r, luc, rot);
    g.fill();
    return c;
  }

  /** Sao bốn cánh sắc nhọn: lõi trắng, quầng màu, hai cánh dài + hai cánh chéo ngắn. */
  function buildSao(R, mau) {
    R = Math.max(8, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R * 0.5);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.12, 'rgba(255, 246, 228, .8)');
    q.addColorStop(0.35, 'rgba(' + mau + ', .24)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    function canh(goc, dai, rong, a) {
      g.save();
      g.translate(R, R);
      g.rotate(goc);
      var lg = g.createLinearGradient(-dai, 0, dai, 0);
      lg.addColorStop(0, 'rgba(' + mau + ', 0)');
      lg.addColorStop(0.38, 'rgba(' + mau + ', ' + (a * 0.35).toFixed(3) + ')');
      lg.addColorStop(0.5, 'rgba(255, 252, 244, ' + a + ')');
      lg.addColorStop(0.62, 'rgba(' + mau + ', ' + (a * 0.35).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(' + mau + ', 0)');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(-dai, 0);
      g.quadraticCurveTo(0, -rong * 0.15, 0, -rong);
      g.quadraticCurveTo(0, -rong * 0.15, dai, 0);
      g.quadraticCurveTo(0, rong * 0.15, 0, rong);
      g.quadraticCurveTo(0, rong * 0.15, -dai, 0);
      g.fill();
      g.restore();
    }
    canh(0, R * 0.98, R * 0.075, 1);
    canh(Math.PI / 2, R * 0.98, R * 0.075, 1);
    canh(Math.PI / 4, R * 0.42, R * 0.05, 0.55);
    canh(-Math.PI / 4, R * 0.42, R * 0.05, 0.55);
    return c;
  }

  /** Nền tĩnh: nâu đen ấm, quầng hổ phách ở góc, vài vầng bokeh xa rất to rất mờ nướng sẵn. */
  function buildNen(W, H, rand, portrait) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var M = Math.max(W, H);
    var lg = g.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, '#120b08');
    lg.addColorStop(0.55, '#170e09');
    lg.addColorStop(1, '#0d0806');
    g.fillStyle = lg;
    g.fillRect(0, 0, W, H);
    var QU = portrait
      ? [[0.1, 0.12, 0.7, '150, 86, 40', 0.32], [0.95, 0.9, 0.75, '140, 70, 52', 0.3], [0.85, 0.2, 0.45, '120, 74, 40', 0.18]]
      : [[0.06, 0.88, 0.62, '150, 86, 40', 0.34], [0.96, 0.12, 0.55, '140, 70, 52', 0.28], [0.8, 0.95, 0.4, '120, 74, 40', 0.2]];
    QU.forEach(function (Q) {
      var rg = g.createRadialGradient(Q[0] * W, Q[1] * H, 0, Q[0] * W, Q[1] * H, Q[2] * M);
      rg.addColorStop(0, 'rgba(' + Q[3] + ', ' + Q[4] + ')');
      rg.addColorStop(0.5, 'rgba(' + Q[3] + ', ' + (Q[4] * 0.35).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(' + Q[3] + ', 0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, W, H);
    });
    // vầng bokeh rất xa (to, cực mờ) — cho nền có chiều sâu, không động
    g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 26; i++) {
      var x = rand() * W;
      var y = rand() * H;
      var dx = (x / W - 0.5) / 0.36;
      var dy = (y / H - 0.5) / 0.3;
      if (dx * dx + dy * dy < 1) continue;
      var r = M * (0.03 + rand() * 0.05);
      var mau = rand() < 0.5 ? '230, 170, 100' : '220, 140, 120';
      var bg = g.createRadialGradient(x, y, 0, x, y, r);
      bg.addColorStop(0, 'rgba(' + mau + ', .05)');
      bg.addColorStop(0.8, 'rgba(' + mau + ', .07)');
      bg.addColorStop(1, 'rgba(' + mau + ', 0)');
      g.fillStyle = bg;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    return c;
  }

  /* ── Đường cong của một mốc theo q (giây sau mốc) ── */
  function xung(q, c, r) {    // một bướu Gauss quanh c
    var z = (q - c) / r;
    return Math.exp(-z * z);
  }
  /** Mức kéo đốm khỏi chỗ trôi (0..1), đốm có độ trễ `tre`: tụ TĂNG TỐC về tim, giữ, rồi nhả dần về chỗ trôi. */
  function keo(q, tre) {
    if (q <= 0 || q >= HET) return 0;
    var v = (q - tre) / (TU - tre);
    v = v < 0 ? 0 : v > 1 ? 1 : v;
    var tu = v * v * (3 - 2 * v) * (0.35 + 0.65 * v);   // nhân thêm v: chậm lúc rời chỗ, vọt về cuối
    return tu * (1 - E.smooth((q - NO - 0.1) / (HET - NO - 0.25)));
  }
  /** Quãng bung (phần của bán kính bung) — vọt nhanh rồi chậm dần. */
  function bung(q) {
    if (q <= NO) return 0;
    // nhân smooth để vận tốc lúc nổ tăng dần qua ~3 khung — vọt từ 0 lên tối đa trong một khung là giật
    return (1 - Math.exp(-(q - NO) / 0.16)) * E.smooth((q - NO) / 0.1);
  }
  /* Tim đập MỘT nhịp. ⚠️ Bướu phải rộng (σ ≥ 3 khung ở 30 hình/giây): bản cũ hai nhịp σ 0.05 s đổi tốc trong
     một khung, đo giật sl-giat ra 3.4×. */
  function nhip(q) {
    return 0.085 * xung(q, 0.68, 0.1);
  }
  function phaSac(q) {        // sắc mới bung ra cùng cú nổ
    return E.smooth((q - NO + 0.04) / 0.28);
  }

  /** Viền tim tham số: x = 16 sin³θ, y = −(13cosθ − 5cos2θ − 2cos3θ − cos4θ); trả về (x, y) chuẩn hoá ~[-1, 1]. */
  function timXY(th) {
    var sn = Math.sin(th);
    var y = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th));
    return [sn * sn * sn, (y - 2.5) / 14.5];
  }

  /** n góc θ chia đều theo ĐỘ DÀI CUNG (đốm rải đều dọc viền, không dồn ở chỗ lõm / mũi tim). */
  function bangTheta(n) {
    var M = 600;
    var dai = [0];
    var p = timXY(0);
    for (var i = 1; i <= M; i++) {
      var q = timXY(i / M * TAU);
      dai.push(dai[i - 1] + Math.sqrt((q[0] - p[0]) * (q[0] - p[0]) + (q[1] - p[1]) * (q[1] - p[1])));
      p = q;
    }
    var out = [];
    var k = 0;
    for (var j = 0; j < n; j++) {
      var muc = (j + 0.5) / n * dai[M];
      while (k < M - 1 && dai[k + 1] < muc) k++;
      var f = (muc - dai[k]) / Math.max(1e-6, dai[k + 1] - dai[k]);
      out.push((k + f) / M * TAU);
    }
    return out;
  }

  /** Viền tim phát sáng dựng sẵn (cỡ khung): nhiều nét chồng rộng dần, ấm. */
  function buildTimSang(W, H, kx, ky) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.translate(W / 2, H / 2);
    g.beginPath();
    for (var i = 0; i <= 240; i++) {
      var p = timXY(i / 240 * TAU);
      if (i === 0) g.moveTo(p[0] * kx, p[1] * ky);
      else g.lineTo(p[0] * kx, p[1] * ky);
    }
    g.closePath();
    g.lineJoin = 'round';
    g.fillStyle = 'rgba(255, 170, 120, .04)';   // lòng tim ấm rất nhẹ
    g.fill();
    g.globalCompositeOperation = 'lighter';
    var m = Math.min(W, H);
    var NET = [[0.16, 0.022], [0.1, 0.036], [0.06, 0.055], [0.03, 0.085], [0.012, 0.15]];
    for (var k = 0; k < NET.length; k++) {
      g.lineWidth = m * NET[k][0];
      g.strokeStyle = 'rgba(255, 200, 140, ' + NET[k][1] + ')';
      g.stroke();
    }
    return c;
  }

  E.define('lung-linh', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;
      var W = Math.round(w);
      var H = Math.round(h);

      s.nen = buildNen(W, H, rand, s.portrait);
      // vùng chữ (nửa trục elip, theo phần khung)
      s.zx = s.portrait ? 0.5 : 0.36;
      s.zy = s.portrait ? 0.27 : 0.33;
      // cỡ tim: ôm ngoài khối chữ (ngang ±0.3w × ±0.28h; dọc ±0.42w × ±0.22h)
      s.kx = w * (s.portrait ? 0.44 : 0.37);
      s.ky = h * (s.portrait ? 0.33 : 0.41);
      s.timSang = buildTimSang(W, H, s.kx, s.ky);

      // sprite: [sắc][tông] → [tròn, lục giác]
      s.spr = SAC.map(function (bang) {
        return bang.concat([TRANG]).map(function (mau) {
          return [buildBokeh(mau, false), buildBokeh(mau, true)];
        });
      });
      var Rs = Math.max(12, Math.round(u * 3.2));
      s.sao = SAC.map(function (bang) { return buildSao(Rs, bang[0]); });
      s.saoNho = buildSao(Math.max(8, Math.round(u * 1.6)), '255, 226, 180');
      s.hat = E.glow(Math.max(6, Math.round(u * 0.9)), [[0, 'rgba(255, 250, 236, 1)'], [0.3, 'rgba(255, 214, 160, .5)'], [1, 'rgba(255, 190, 130, 0)']]);
      s.quang = QUANG.map(function (mau) {
        return E.glow(Math.round(Math.max(w, h) * 0.42), [[0, 'rgba(' + mau + ', .5)'], [0.5, 'rgba(' + mau + ', .18)'], [1, 'rgba(' + mau + ', 0)']]);
      });
      s.loe = E.glow(Math.round(Math.max(w, h) * 0.5), [[0, 'rgba(255, 228, 176, .95)'], [0.22, 'rgba(255, 186, 110, .42)'], [0.6, 'rgba(240, 150, 80, .1)'], [1, 'rgba(240, 150, 80, 0)']]);

      /* Ba lớp đốm: [số lượng, bán kính u (min, max), alpha, tốc độ trôi u/s, biên lắc u] */
      var LOP = [
        [Math.round(64 * day), 0.7, 1.7, 0.62, 0.22, 1.2],
        [Math.round(34 * day), 1.9, 3.6, 0.46, 0.38, 2.2],
        [Math.round(11 * day), 5.2, 9.5, 0.2, 0.62, 3.4]
      ];
      var dom = [];
      for (var l = 0; l < LOP.length; l++) {
        var L = LOP[l];
        var so = Math.round(L[0] * (s.portrait ? 0.85 : 1));
        for (i = 0; i < so; i++) {
          var x = rand();
          var y = rand();
          // dồn bớt khỏi vùng chữ: thử lại một lần nếu rơi vào giữa
          var dx = (x - 0.5) / s.zx;
          var dy = (y - 0.5) / s.zy;
          if (dx * dx + dy * dy < 0.8 && rand() < 0.6) {
            x = rand();
            y = rand();
          }
          var tong = rand();
          dom.push({
            lop: l,
            x: x,
            y: y,
            r: L[1] + Math.pow(rand(), 1.6) * (L[2] - L[1]),
            a: L[3] * (0.7 + rand() * 0.5),
            vy: L[4] * (0.7 + rand() * 0.6),
            ax: L[5] * (0.5 + rand()),
            fx: 0.05 + rand() * 0.09,
            ph: rand() * TAU,
            sp: 0.35 + rand() * 0.7,
            tong: tong < 0.14 ? 3 : Math.floor(rand() * 3),
            luc: rand() < 0.28 ? 1 : 0,
            vaoTim: l < 2,                 // đốm lớp gần (to) không vào tim — chỉ lùi mờ đi
            tre: rand() * 0.2,             // rời chỗ lệch nhịp
            cong: (rand() - 0.5) * 0.9,    // độ cong đường bay
            hr: 0.45 + rand() * 0.75,      // bán kính đốm khi nằm trên viền tim (u)
            lech: (rand() - 0.5) * 1.6,    // dày viền: lệch theo pháp tuyến (u)
            gb: (rand() - 0.5) * 0.7,      // lệch góc khi bung
            xa: 0.55 + rand() * 0.9,       // bung xa bao nhiêu
            sao: rand() < 0.4              // lấp lánh sao bốn cánh trên viền tim
          });
        }
      }
      // gán điểm trên viền tim: chia đều độ dài cung, xáo thứ tự để đường bay đan chéo nhau
      var vao = dom.filter(function (d) { return d.vaoTim; });
      var ths = bangTheta(vao.length);
      for (i = ths.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = ths[i];
        ths[i] = ths[j];
        ths[j] = tmp;
      }
      vao.forEach(function (d, k) {
        var p = timXY(ths[k]);
        var p2 = timXY(ths[k] + 0.002);
        var tx = (p2[0] - p[0]) * s.kx;
        var ty = (p2[1] - p[1]) * s.ky;
        var tl = Math.sqrt(tx * tx + ty * ty) || 1;
        d.tx = p[0] * s.kx + (ty / tl) * d.lech * u;   // toạ độ so với tâm khung
        d.ty = p[1] * s.ky - (tx / tl) * d.lech * u;
        var gocB = Math.atan2(d.ty, d.tx) + d.gb;
        d.bx = Math.cos(gocB);
        d.by = Math.sin(gocB);
      });
      s.dom = dom;

      // ánh sao nhỏ sắc nét lấp lánh — tránh vùng chữ
      var sao = [];
      var thu = 0;
      while (sao.length < Math.round((s.portrait ? 22 : 28) * day) && thu++ < 3000) {
        var sx = rand();
        var sy = rand();
        var ex = (sx - 0.5) / (s.zx * 1.1);
        var ey = (sy - 0.5) / (s.zy * 1.1);
        if (ex * ex + ey * ey < 1) continue;
        sao.push({ x: sx * w, y: sy * h, ph: rand() * TAU, sp: 0.4 + rand() * 0.9, r: 0.45 + rand() * 0.75, nhon: 6 + Math.floor(rand() * 10) });
      }
      s.saoLe = sao;
      s.vt = { x: 0, y: 0, r: 0, k: 0 };
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var k;
      var cx = w / 2;
      var cy = h / 2;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var NS = SAC.length;
      var manh = Math.min(1, s.burst);
      var BUNG = Math.min(w, h) * 0.34;

      /* ── Gập các mốc: trọng số sắc + các hệ số toàn khung ── */
      var trongSo = [];
      for (k = 0; k < NS; k++) trongSo.push(0);
      trongSo[goc % NS] = 1;
      var moc = [];
      var tim = 0;        // viền tim sáng hiện bao nhiêu
      var dap = 0;        // nhịp đập
      var loe = 0;        // loé sáng lúc nổ
      var gan = 0;        // lớp đốm gần lùi mờ
      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0) continue;
        var m = phaSac(q);
        if (m > 0) {
          for (k = 0; k < NS; k++) trongSo[k] *= 1 - m;
          trongSo[(goc + i + 1) % NS] += m;
        }
        if (q < HET) {
          moc.push(q);
          tim = Math.max(tim, E.smooth((q - 0.25) / 0.3) * (1 - E.smooth((q - NO + 0.04) / 0.18)));
          dap = Math.max(dap, nhip(q));
          loe = Math.max(loe, E.smooth((q - NO + 0.06) / 0.14) * (1 - E.smooth((q - NO + 0.02) / 0.36)));
          gan = Math.max(gan, E.smooth(q / 0.3) * (1 - E.smooth((q - NO) / 0.8)));
        }
      }
      tim *= manh;
      loe *= manh;
      dap *= manh;
      var sacs = [];
      for (k = 0; k < NS; k++) if (trongSo[k] > 0.004) sacs.push(k);

      /** Vị trí đốm d ở giây tt: chỗ trôi, rồi lần lượt kéo qua từng mốc — mốc sau xuất phát từ chỗ mốc trước đang
          giữ đốm (không nhảy cóc). Ghi vào s.vt: x, y, r (bán kính), k (mức "đang thuộc tim" 0..1). */
      var vt = s.vt;
      function viTri(d, tt) {
        var rr = d.r * u;
        var le = rr * 1.2 + u * 3;
        var span = h + le * 2;
        var yy = d.y * span - tt * d.vy * u;
        var x = d.x * w + Math.sin(tt * d.fx * TAU + d.ph) * d.ax * u;
        var y = ((yy % span) + span) % span - le;
        var r = rr;
        var kk = 0;
        if (d.vaoTim) {
          for (var j = 0; j < drops.length; j++) {
            var qq = tt - drops[j];
            if (qq <= 0 || qq >= HET) continue;
            var W = keo(qq, d.tre) * manh;
            if (W <= 0) continue;
            var sc = 1 + nhip(qq) * manh;
            var bd = bung(qq) * BUNG * d.xa;
            var X = cx + d.tx * sc + d.bx * bd;
            var Y = cy + d.ty * sc + d.by * bd;
            // đường cong: lệch vuông góc hướng bay, lớn nhất giữa chặng
            var dx = X - x;
            var dy = Y - y;
            var bc = Math.sin(Math.PI * W) * d.cong;
            x += dx * W - dy * bc;
            y += dy * W + dx * bc;
            r += (d.hr * u - r) * W;
            kk = Math.max(kk, W);
          }
        }
        vt.x = x;
        vt.y = y;
        vt.r = r;
        vt.k = kk;
      }

      ctx.drawImage(s.nen, 0, 0);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // quầng màu nền theo sắc cảnh (rất mờ)
      var Q = s.quang[0].width / 2;
      var VT = s.portrait ? [[0.15, 0.1], [0.85, 0.92]] : [[0.1, 0.85], [0.9, 0.15]];
      for (var si = 0; si < sacs.length; si++) {
        ctx.globalAlpha = trongSo[sacs[si]] * 0.32;
        for (var vi = 0; vi < VT.length; vi++) {
          var qx = VT[vi][0] * w + Math.sin(t * 0.07 + vi * 2) * w * 0.04;
          var qy = VT[vi][1] * h + Math.cos(t * 0.06 + vi) * h * 0.04;
          ctx.drawImage(s.quang[sacs[si]], qx - Q, qy - Q, Q * 2, Q * 2);
        }
      }

      // viền tim phát sáng, đập theo nhịp
      if (tim > 0.01) {
        var sc0 = 1 + dap;
        ctx.globalAlpha = Math.min(1, tim * (0.55 + dap * 7));
        ctx.drawImage(s.timSang, cx - cx * sc0, cy - cy * sc0, w * sc0, h * sc0);
      }

      /* ── Đốm bokeh ── */
      var Rsao = s.sao[0].width / 2;
      var Rh = s.hat.width / 2;
      var saoVe = [];
      var coVet = false;
      for (k = 0; k < moc.length; k++) if (moc[k] > NO && moc[k] < NO + 0.55) coVet = true;
      for (i = 0; i < s.dom.length; i++) {
        var d = s.dom[i];
        viTri(d, t);
        var x = vt.x;
        var y = vt.y;
        var kt = vt.k;
        var Rd = vt.r / 0.84;  // sprite: hình chiếm 0.84 bán kính

        // mặt nạ vùng chữ — đốm đang thuộc tim thì bỏ mặt nạ (tim ôm ngoài khối chữ)
        var ex = (x - cx) / (w * s.zx);
        var ey = (y - cy) / (h * s.zy);
        var dz = Math.sqrt(ex * ex + ey * ey);
        var vung = 0.14 + 0.86 * E.smooth((dz - 0.45) / 0.65);
        vung = E.lerp(vung, 1, kt);

        var tho = 0.66 + 0.34 * Math.sin(t * d.sp + d.ph);
        var al = E.lerp(d.a * tho * vung, 0.85 + dap * 2, kt);   // trên viền tim: sáng rõ
        if (d.lop === 2) al *= 1 - 0.75 * gan * manh;           // đốm gần lùi mờ cho tim nổi
        if (y < -Rd || y > h + Rd || x < -Rd || x > w + Rd) continue;
        if (al > 0.004) {
          for (si = 0; si < sacs.length; si++) {
            ctx.globalAlpha = Math.min(1, al * trongSo[sacs[si]]);
            ctx.drawImage(s.spr[sacs[si]][d.tong][d.luc], x - Rd, y - Rd, Rd * 2, Rd * 2);
          }
        }
        // vệt lấp lánh sau đốm lúc bung (vị trí ở mấy khoảnh khắc trước)
        if (coVet && kt > 0.05) {
          for (var v = 1; v <= 4; v++) {
            viTri(d, t - v * 0.022);
            var rv = Rh * (0.9 - v * 0.12) * (0.7 + 0.5 * d.hr);
            ctx.globalAlpha = Math.min(1, kt * (1 - v / 5) * 0.55 * manh);
            ctx.drawImage(s.hat, vt.x - rv, vt.y - rv, rv * 2, rv * 2);
          }
        }
        if (d.sao && kt > 0.05) saoVe.push(x, y, kt, d.ph);
      }

      // sao bốn cánh trên viền tim / theo mảnh bung — vẽ sau để nằm trên bokeh
      for (i = 0; i < saoVe.length; i += 4) {
        var lap = 0.6 + 0.4 * Math.sin(t * 11 + saoVe[i + 3] * 5);
        var Rx = Rsao * (0.45 + 0.35 * lap) * (1 + dap * 3);
        var a2 = saoVe[i + 2] * (0.5 + 0.5 * lap);
        for (si = 0; si < sacs.length; si++) {
          ctx.globalAlpha = Math.min(1, a2 * trongSo[sacs[si]]);
          ctx.drawImage(s.sao[sacs[si]], saoVe[i] - Rx, saoVe[i + 1] - Rx, Rx * 2, Rx * 2);
        }
      }

      // ánh sao nhỏ lấp lánh nền (mờ bớt khi tim hiện)
      var Rn = s.saoNho.width / 2;
      for (i = 0; i < s.saoLe.length; i++) {
        var sl = s.saoLe[i];
        var nh = 0.5 + 0.5 * Math.sin(t * sl.sp + sl.ph);
        var nhon = Math.pow(0.5 + 0.5 * Math.sin(t * sl.sp * 0.43 + sl.ph * 1.7), sl.nhon);
        var aS = (0.25 + 0.45 * nh + 0.3 * nhon) * (1 - 0.6 * tim);
        if (aS < 0.02) continue;
        var rS = Rn * sl.r * (0.5 + 0.3 * nh + 0.6 * nhon);
        ctx.globalAlpha = Math.min(1, aS);
        ctx.drawImage(s.saoNho, sl.x - rS, sl.y - rS, rS * 2, rS * 2);
      }
      ctx.restore();

      // ── nệm tối sau chữ + tối bốn góc ──
      var nem = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(14, 9, 6, .5)');
      nem.addColorStop(0.6, 'rgba(14, 9, 6, .2)');
      nem.addColorStop(1, 'rgba(14, 9, 6, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.36, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(6, 3, 2, 0)');
      vig.addColorStop(1, 'rgba(6, 3, 2, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // loé sáng toả tròn lúc nổ — vẽ SAU nệm tối, không thì nệm dìm nó thành vầng xám đục
      if (loe > 0.01) {
        var Rl = s.loe.width / 2 * (0.5 + 0.9 * (1 - loe));
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, loe * 0.6);
        ctx.drawImage(s.loe, cx - Rl, cy - Rl, Rl * 2, Rl * 2);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
    }
  });
})();
