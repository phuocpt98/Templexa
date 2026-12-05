/*
 * Mẫu cưới "Hộp Nhạc Vũ Công" (hop-nhac) — đợt 6 (2026-11-11): 10 mẫu màn thông tin cưới, chủ đề tuỳ chọn.
 *
 * Tông: NHUNG MẬN tối (mận chín → rượu vang → tím mận, xoay vòng theo cảnh) + VÀNG HỒNG (rose gold) + hồng phấn.
 * Chữ hồng ngà (template.css) nằm giữa màn.
 *
 * Nền lúc yên: phông nhung rủ nếp dọc, một luồng đèn rọi mềm từ trên xuống chiếc hộp; trên cùng là riềm rèm nhung
 * võng (3–4 nhịp) viền tua vàng, giữa các nhịp có quả tua rủ. Dưới đáy, giữa màn: CHIẾC HỘP NHẠC mạ vàng hồng —
 * mặt trước chạm nổi (khung viền kép, huy chương hoa hồng xoắn, dây lá cuộn, đá hồng ở bốn góc), gờ nắp, chân cầu,
 * chìa vặn dây cót hình cánh bướm bên phải quay chậm; nắp mở ngửa ra sau để lộ gương soi viền vàng có vệt sáng trôi.
 * Trong lòng hộp lót nhung, cô vũ công sứ đứng mũi chân trên đế tròn, chân co passé, váy tutu xoè có diềm sóng,
 * xoay chậm quanh trục (dựng 3D thật: khớp tay chân quay theo góc, chi trước/sau xếp theo chiều sâu, đổ bóng ba lớp).
 * Nốt nhạc vàng hồng bay lên từ hộp, toả ra hai bên rồi trôi lên; bụi lấp lánh nhấp nháy có tia, đốm bokeh trôi.
 * Giữa màn để thoáng (5 mẫu này còn làm nền cho slide ảnh) — cụm hộp nhạc chỉ chiếm dải đáy.
 *
 * CHUYỂN CẢNH = HỘP NHẠC BẬT NẮP: nắp khẽ khép lại lấy đà rồi BẬT ngửa ra sau, nảy hai nhịp; lòng hộp loé sáng,
 * một quạt tia nắng vàng trào lên trời; bảy dải RUY BĂNG lụa (mặt phải bóng, mặt trái tối, xoắn lật thật) cùng hàng
 * chục nốt nhạc và bụi kim tuyến phun lên như đài phun rồi cuốn thành một CƠN XOÁY lớn kín màn (xoáy nghiêng có
 * chiều sâu: vòng trước to sáng, vòng sau nhỏ tối); vũ công xoay tít (4 vòng, nhanh dần rồi chậm lại) và nhón cao
 * lên. Xoáy nở bung ra ngoài mép, giữa màn sạch trước khi chữ hiện; nhung đổi sắc, vũ công đổi tư thế tay
 * (5th en haut → à la seconde → tay bốn), váy đổi màu — rồi lặng xuống.
 * Nhịp gốc 1.4 s (CHAM = 1.5 làm chậm): nắp bật ở 0.12–0.32; xoáy phủ màn 0.3–0.85; nở bung từ 0.55, giữa màn sạch
 * ~0.95; mọi thứ gắn với mốc tắt êm trước DUR = 1.7.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu. Góc xoay vũ công = t·tốc độ +
 *    Σ 4 vòng·smooth(q) mỗi mốc: mốc rơi khỏi danh sách đóng góp đúng bội số 2π nên góc không nhảy.
 * ⚠️ Hai mốc sát nhau: nền / tư thế / màu váy xâu chuỗi (sắc trước mốc sớm nhất → lần lượt hoà tới sắc từng mốc);
 *    ruy băng, nốt, tia sáng của MỖI mốc tự vẽ và tự tắt theo hệ số bao riêng.
 * ⚠️ Nền tối: quạt tia sáng đi qua giữa màn chỉ chốc lát, độ đậm vừa phải (lớp .stage::before đè lên vẫn ổn).
 * ⚠️ `t` khung đầu có thể hơi âm: mọi chỉ số mảng ép ((i % N) + N) % N.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;
  var DUR = 1.7;         // (nhịp gốc) sau chừng ấy giây mốc thôi được vẽ — mọi hệ số bao đã về 0
  var LAG = 0.5;        // ruy băng: đuôi đi sau đầu chừng ấy giây trên cùng quỹ đạo
  var NSEG = 56;         // số khúc mỗi dải ruy băng
  var XOAY_CHAM = 0.75;  // rad/s — vũ công xoay lúc yên
  var VONG = 4;          // số vòng xoay thêm mỗi lần chuyển cảnh (số nguyên → góc không nhảy)
  var NAP0 = 1.66;       // rad (~95°) — nắp mở lúc yên

  /* Ba sắc nhung: [tối, giữa, sáng, sàn] */
  var SAC = [
    [[24, 6, 20], [78, 18, 52], [140, 52, 92], [20, 7, 16]],
    [[26, 5, 12], [86, 18, 36], [150, 54, 72], [22, 7, 10]],
    [[18, 8, 28], [62, 22, 72], [118, 64, 132], [16, 8, 22]]
  ];
  /* Ba màu váy tutu: [mặt trên, bóng dưới] */
  var VAY = [
    [[250, 206, 218], [196, 120, 148]],
    [[252, 226, 196], [200, 150, 110]],
    [[226, 210, 250], [150, 120, 190]]
  ];
  /* Tư thế tay (x, y, z theo chiều cao tượng): [khuỷu phải, bàn tay phải, khuỷu trái, bàn tay trái] */
  var TU_THE = [
    [0.12, 0.80, 0.03, 0.03, 0.905, 0.03, -0.12, 0.80, 0.03, -0.03, 0.905, 0.03],
    [0.155, 0.685, 0.03, 0.27, 0.665, 0.05, -0.155, 0.685, 0.03, -0.27, 0.665, 0.05],
    [0.12, 0.80, 0.02, 0.03, 0.905, 0.02, -0.11, 0.65, 0.09, -0.17, 0.60, 0.17]
  ];
  var RUY_MAU = [[236, 168, 156], [246, 212, 150], [250, 192, 208], [206, 96, 128], [252, 236, 226], [228, 150, 120], [240, 180, 196]];

  function mod(i, n) {
    return ((i % n) + n) % n;
  }

  function rgb(c, k, a) {
    return 'rgba(' + Math.round(Math.min(255, c[0] * k)) + ', ' + Math.round(Math.min(255, c[1] * k)) + ', ' +
      Math.round(Math.min(255, c[2] * k)) + ', ' + (a === undefined ? 1 : a) + ')';
  }

  function tron(a, b, k) {
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }

  /* ── Phông nhung: nếp dọc + đèn rọi + riềm rèm võng viền tua vàng + sàn ─────────────────────────────────────── */
  function buildNen(W, H, sac, B, portrait, seed) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var img = g.createImageData(W, H);
    var d = img.data;
    var i;
    var j;
    // nếp vải theo x (vài sóng sin chồng nhau, lệch pha theo seed — giống nhau giữa các sắc để hoà sắc không lệch nếp)
    var nep = new Float32Array(W);
    var lam = W / (portrait ? 7 : 11);
    for (i = 0; i < W; i++) {
      var x = i / lam;
      var v = 0.5 + 0.28 * Math.sin(x * TAU + 0.7) + 0.14 * Math.sin(x * TAU * 2.13 + 2.1) + 0.08 * Math.sin(x * TAU * 0.47 + 4.0);
      v = Math.max(0, Math.min(1, v));
      nep[i] = v;
    }
    var yCuoi = B.ySan;
    for (j = 0; j < H; j++) {
      var yy = j / H;
      for (i = 0; i < W; i++) {
        var xx = i / W - 0.5;
        // đèn rọi: cột sáng mềm từ trên xuống, đậm dần về phía hộp
        var den = 0.3 + 0.7 * Math.exp(-xx * xx / (portrait ? 0.16 : 0.09)) * (0.45 + 0.55 * yy);
        var n = nep[i];
        var sang = n * den;
        var hl = Math.pow(n, 5) * den * 0.85;
        var p = (j * W + i) * 4;
        d[p] = sac[0][0] + (sac[1][0] - sac[0][0]) * sang + (sac[2][0] - sac[1][0]) * hl;
        d[p + 1] = sac[0][1] + (sac[1][1] - sac[0][1]) * sang + (sac[2][1] - sac[1][1]) * hl;
        d[p + 2] = sac[0][2] + (sac[1][2] - sac[0][2]) * sang + (sac[2][2] - sac[1][2]) * hl;
        d[p + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);

    // sàn bóng tối dưới chân hộp
    var san = g.createLinearGradient(0, yCuoi, 0, H);
    san.addColorStop(0, rgb(sac[3], 1.6));
    san.addColorStop(0.08, rgb(sac[3], 1.15));
    san.addColorStop(1, rgb(sac[3], 0.55));
    g.fillStyle = san;
    g.fillRect(0, yCuoi, W, H - yCuoi);
    var mepSan = g.createLinearGradient(0, yCuoi - H * 0.02, 0, yCuoi + H * 0.006);
    mepSan.addColorStop(0, 'rgba(0, 0, 0, 0)');
    mepSan.addColorStop(1, 'rgba(0, 0, 0, .35)');
    g.fillStyle = mepSan;
    g.fillRect(0, yCuoi - H * 0.02, W, H * 0.026);
    g.fillStyle = 'rgba(255, 200, 190, .1)';
    g.fillRect(0, yCuoi, W, Math.max(1, H * 0.002));
    // vũng sáng của đèn rọi trên sàn
    g.save();
    g.translate(W / 2, yCuoi + (H - yCuoi) * 0.35);
    g.scale(1, 0.16);
    var vung = g.createRadialGradient(0, 0, 0, 0, 0, B.BW * 1.3);
    vung.addColorStop(0, 'rgba(255, 196, 170, .22)');
    vung.addColorStop(1, 'rgba(255, 196, 170, 0)');
    g.fillStyle = vung;
    g.fillRect(-B.BW * 1.4, -B.BW * 1.4, B.BW * 2.8, B.BW * 2.8);
    g.restore();

    veRiem(g, W, H, sac, portrait);

    // tối bốn góc (nướng sẵn — nệm giữa màn vẽ nhẹ mỗi khung)
    var vig = g.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.3, W / 2, H * 0.55, Math.max(W, H) * 0.78);
    vig.addColorStop(0, 'rgba(8, 2, 8, 0)');
    vig.addColorStop(1, 'rgba(8, 2, 8, .55)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Riềm rèm: thanh vàng trên cùng, các nhịp nhung võng có nếp cong, tua vàng dọc mép, quả tua giữa các nhịp. */
  function veRiem(g, W, H, sac, portrait) {
    var n = portrait ? 3 : 4;
    var nhip = W / n;
    var dinh = H * (portrait ? 0.03 : 0.045);
    var vong = H * (portrait ? 0.055 : 0.085);
    var tua = H * (portrait ? 0.016 : 0.024);
    var k;
    var x;
    function day(x0, x1, xx, f) {
      var p = (xx - x0) / (x1 - x0);
      return dinh * f + vong * f * Math.sin(Math.PI * Math.max(0, Math.min(1, p)));
    }
    for (k = 0; k < n; k++) {
      var x0 = k * nhip - nhip * 0.06;
      var x1 = (k + 1) * nhip + nhip * 0.06;
      // bóng đổ của nhịp lên phông
      g.beginPath();
      g.moveTo(x0, 0);
      for (x = x0; x <= x1 + 0.5; x += 4) g.lineTo(x, day(x0, x1, x, 1) + H * 0.018);
      g.lineTo(x1, 0);
      g.closePath();
      g.fillStyle = 'rgba(6, 0, 6, .35)';
      g.fill();
      // thân nhịp nhung
      g.beginPath();
      g.moveTo(x0, 0);
      for (x = x0; x <= x1 + 0.5; x += 4) g.lineTo(x, day(x0, x1, x, 1));
      g.lineTo(x1, 0);
      g.closePath();
      var gr = g.createLinearGradient(0, 0, 0, dinh + vong);
      gr.addColorStop(0, rgb(sac[0], 1));
      gr.addColorStop(0.55, rgb(sac[1], 0.95));
      gr.addColorStop(0.85, rgb(sac[2], 0.9));
      gr.addColorStop(1, rgb(sac[1], 0.7));
      g.fillStyle = gr;
      g.fill();
      // nếp cong trong nhịp: vệt sáng rộng + vệt tối hẹp
      g.save();
      g.clip();
      for (var f = 0.35; f < 1; f += 0.17) {
        g.beginPath();
        for (x = x0; x <= x1 + 0.5; x += 4) {
          var yy = day(x0, x1, x, f);
          if (x === x0) g.moveTo(x, yy);
          else g.lineTo(x, yy);
        }
        g.lineWidth = H * 0.012;
        g.strokeStyle = rgb(sac[2], 1, 0.22);
        g.stroke();
        g.translate(0, H * 0.008);
        g.lineWidth = H * 0.004;
        g.strokeStyle = 'rgba(10, 0, 8, .35)';
        g.stroke();
        g.translate(0, -H * 0.008);
      }
      g.restore();
      // tua vàng dọc mép võng
      for (x = x0 + 1; x <= x1 - 1; x += 2) {
        var ym = day(x0, x1, x, 1);
        var lay = 0.5 + 0.5 * Math.sin(x * 1.7);
        g.fillStyle = 'rgba(' + Math.round(200 + 50 * lay) + ', ' + Math.round(150 + 50 * lay) + ', ' + Math.round(96 + 40 * lay) + ', .9)';
        g.fillRect(x, ym, 1.2, tua * (0.8 + 0.2 * Math.sin(x * 0.9)));
      }
      // dây viền vàng ngay trên tua
      g.beginPath();
      for (x = x0; x <= x1 + 0.5; x += 3) {
        var y2 = day(x0, x1, x, 1);
        if (x === x0) g.moveTo(x, y2);
        else g.lineTo(x, y2);
      }
      g.lineWidth = Math.max(1.5, H * 0.005);
      g.strokeStyle = 'rgba(244, 204, 150, .95)';
      g.stroke();
      g.lineWidth = Math.max(0.8, H * 0.0018);
      g.strokeStyle = 'rgba(255, 240, 210, .9)';
      g.stroke();
    }
    // thanh vàng trên cùng
    var thanh = g.createLinearGradient(0, 0, 0, dinh * 0.55);
    thanh.addColorStop(0, '#7a4a30');
    thanh.addColorStop(0.4, '#f2cc98');
    thanh.addColorStop(0.7, '#c98e5c');
    thanh.addColorStop(1, '#5a3020');
    g.fillStyle = thanh;
    g.fillRect(0, 0, W, dinh * 0.55);
    // quả tua giữa các nhịp
    for (k = 1; k < n; k++) {
      veQuaTua(g, k * nhip, dinh * 0.5, H * (portrait ? 0.11 : 0.16), H);
    }
  }

  function veQuaTua(g, x, y0, dai, H) {
    var r = dai * 0.09;
    // dây
    g.strokeStyle = 'rgba(230, 180, 120, .9)';
    g.lineWidth = Math.max(1, H * 0.0025);
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x, y0 + dai * 0.3);
    g.stroke();
    // núm
    var cy = y0 + dai * 0.3 + r;
    var gr = g.createRadialGradient(x - r * 0.4, cy - r * 0.4, 0, x, cy, r * 1.2);
    gr.addColorStop(0, '#fff0d0');
    gr.addColorStop(0.45, '#e2a868');
    gr.addColorStop(1, '#6a3a20');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x, cy, r, r * 1.15, 0, 0, TAU);
    g.fill();
    // cổ
    g.fillStyle = '#c88a50';
    g.fillRect(x - r * 0.75, cy + r * 0.95, r * 1.5, r * 0.5);
    // đuôi tua
    var y1 = cy + r * 1.4;
    for (var i = -10; i <= 10; i++) {
      var k = i / 10;
      var lay = 0.5 + 0.5 * Math.cos(i * 1.3);
      g.strokeStyle = 'rgba(' + Math.round(196 + 56 * lay) + ', ' + Math.round(140 + 60 * lay) + ', ' + Math.round(80 + 50 * lay) + ', .9)';
      g.lineWidth = Math.max(0.8, H * 0.0014);
      g.beginPath();
      g.moveTo(x + k * r * 0.7, y1);
      g.quadraticCurveTo(x + k * r * 1.1, y1 + dai * 0.3, x + k * r * 1.5, y0 + dai);
      g.stroke();
    }
  }

  /* ── Hộp nhạc (thân tĩnh, dựng một lần) ────────────────────────────────────────────────────────────────────── */
  /** Điểm 3D (px thật) → màn: x ngang, y cao, z sâu (−D3/2 sau … +D3/2 trước). */
  function chieu(B, x, y, z) {
    var f = (B.D3 / 2 - z) / B.D3;
    return [B.cx + x * (1 - f * B.PK), B.yT - f * B.DZ - y * (1 - f * B.PK * 0.5)];
  }

  function emboss(g, ve, lw) {
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.translate(lw * 0.6, lw * 0.8);
    g.strokeStyle = 'rgba(80, 26, 26, .55)';
    g.lineWidth = lw;
    ve();
    g.stroke();
    g.translate(-lw * 1.2, -lw * 1.4);
    g.strokeStyle = 'rgba(255, 238, 222, .75)';
    g.lineWidth = lw * 0.8;
    ve();
    g.stroke();
    g.restore();
  }

  function kim(g, x0, y0, x1, y1, stops) {
    var gr = g.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
    return gr;
  }

  var KIM_DOC = [[0, '#f8dccb'], [0.12, '#eab49f'], [0.5, '#c98473'], [0.82, '#9c5852'], [1, '#6e3638']];

  function buildHop(B, W, H) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var cx = B.cx;
    var BW = B.BW;
    var BH = B.BH;
    var yT = B.yT;
    var yB = yT + BH;
    var L = BW / 2;
    var lw = Math.max(1, BH * 0.022);

    // bóng đổ xuống sàn
    g.save();
    g.translate(cx, yB + BH * 0.13);
    g.scale(1, 0.15);
    var bo = g.createRadialGradient(0, 0, 0, 0, 0, BW * 0.68);
    bo.addColorStop(0, 'rgba(0, 0, 0, .7)');
    bo.addColorStop(0.6, 'rgba(0, 0, 0, .35)');
    bo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = bo;
    g.fillRect(-BW, -BW, BW * 2, BW * 2);
    g.restore();

    // chân cầu
    [-1, 1].forEach(function (sx) {
      var fx = cx + sx * L * 0.86;
      var fy = yB + BH * 0.05;
      var r = BH * 0.12;
      var gr = g.createRadialGradient(fx - r * 0.4, fy - r * 0.5, 0, fx, fy, r * 1.1);
      gr.addColorStop(0, '#fff0e4');
      gr.addColorStop(0.4, '#dea08a');
      gr.addColorStop(1, '#5e2c2e');
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(fx, fy, r * 1.05, r, 0, 0, TAU);
      g.fill();
    });

    // đế (gờ dưới)
    var deY = yB - BH * 0.12;
    g.fillStyle = kim(g, 0, deY, 0, yB + BH * 0.02, [[0, '#f4cfbd'], [0.35, '#d89482'], [1, '#6a3434']]);
    g.beginPath();
    g.roundRect ? g.roundRect(cx - L * 1.05, deY, L * 2.1, BH * 0.15, BH * 0.04) : g.rect(cx - L * 1.05, deY, L * 2.1, BH * 0.15);
    g.fill();

    // mặt trên (vành) + lòng hộp
    var mL = L * 1.03;
    var a0 = chieu(B, -mL, 0, B.D3 / 2);
    var a1 = chieu(B, mL, 0, B.D3 / 2);
    var a2 = chieu(B, mL, 0, -B.D3 / 2);
    var a3 = chieu(B, -mL, 0, -B.D3 / 2);
    g.fillStyle = kim(g, 0, a3[1], 0, a0[1], [[0, '#b8766a'], [0.5, '#e8b4a0'], [1, '#f6d6c6']]);
    g.beginPath();
    g.moveTo(a0[0], a0[1]);
    g.lineTo(a1[0], a1[1]);
    g.lineTo(a2[0], a2[1]);
    g.lineTo(a3[0], a3[1]);
    g.closePath();
    g.fill();
    var th = BW * 0.045;
    var b0 = chieu(B, -mL + th, 0, B.D3 / 2 - th);
    var b1 = chieu(B, mL - th, 0, B.D3 / 2 - th);
    var b2 = chieu(B, mL - th, 0, -B.D3 / 2 + th);
    var b3 = chieu(B, -mL + th, 0, -B.D3 / 2 + th);
    B.miengY = (b0[1] + b3[1]) / 2;
    B.miengW = b1[0] - b0[0];
    B.miengH = b0[1] - b3[1];
    g.fillStyle = kim(g, 0, b3[1], 0, b0[1], [[0, '#a8406a'], [0.35, '#6a1c40'], [1, '#22060f']]);
    g.beginPath();
    g.moveTo(b0[0], b0[1]);
    g.lineTo(b1[0], b1[1]);
    g.lineTo(b2[0], b2[1]);
    g.lineTo(b3[0], b3[1]);
    g.closePath();
    g.fill();
    // thành trong phía sau sáng hơn (vải lót bắt đèn), mép trước tối
    g.fillStyle = 'rgba(255, 170, 200, .16)';
    g.fillRect(b3[0], b3[1], b2[0] - b3[0], (b0[1] - b3[1]) * 0.28);
    // gờ vành trước (mép dày)
    g.fillStyle = kim(g, 0, yT - BH * 0.05, 0, yT + BH * 0.1, [[0, '#fff0e2'], [0.3, '#f0bea8'], [1, '#a4605a']]);
    g.beginPath();
    g.roundRect ? g.roundRect(cx - L * 1.04, yT - BH * 0.04, L * 2.08, BH * 0.14, BH * 0.03) : g.rect(cx - L * 1.04, yT - BH * 0.04, L * 2.08, BH * 0.14);
    g.fill();

    // mặt trước kim loại
    var fy0 = yT + BH * 0.1;
    var fy1 = deY;
    g.fillStyle = kim(g, 0, fy0, 0, fy1, KIM_DOC);
    g.fillRect(cx - L, fy0, L * 2, fy1 - fy0);
    // vệt bóng ngang của kim loại
    g.fillStyle = kim(g, cx - L, 0, cx + L, 0, [[0, 'rgba(255, 236, 226, 0)'], [0.22, 'rgba(255, 236, 226, .28)'],
      [0.34, 'rgba(255, 236, 226, 0)'], [0.7, 'rgba(255, 236, 226, 0)'], [0.8, 'rgba(255, 236, 226, .14)'], [1, 'rgba(60, 20, 20, .25)']]);
    g.fillRect(cx - L, fy0, L * 2, fy1 - fy0);

    // khung viền kép chạm nổi
    var ins = BH * 0.11;
    function khung(d) {
      return function () {
        g.beginPath();
        if (g.roundRect) g.roundRect(cx - L + d, fy0 + d, L * 2 - d * 2, fy1 - fy0 - d * 2, BH * 0.06);
        else g.rect(cx - L + d, fy0 + d, L * 2 - d * 2, fy1 - fy0 - d * 2);
      };
    }
    emboss(g, khung(ins), lw * 1.3);
    emboss(g, khung(ins * 1.55), lw * 0.8);

    // huy chương giữa: bầu dục lõm + hoa hồng xoắn
    var my = (fy0 + fy1) / 2;
    var rx = BH * 0.34;
    var ry = (fy1 - fy0) * 0.3;
    g.fillStyle = kim(g, 0, my - ry, 0, my + ry, [[0, '#a8605a'], [0.5, '#d89a86'], [1, '#f2c8b4']]);
    g.beginPath();
    g.ellipse(cx, my, rx, ry, 0, 0, TAU);
    g.fill();
    emboss(g, function () {
      g.beginPath();
      g.ellipse(cx, my, rx, ry, 0, 0, TAU);
    }, lw * 1.2);
    emboss(g, function () {
      g.beginPath();
      for (var k = 0; k <= 60; k++) {
        var a = k / 60 * TAU * 2.6;
        var r = ry * 0.68 * (1 - k / 72);
        var px = cx + Math.cos(a) * r * 1.05;
        var py = my + Math.sin(a) * r * 0.85;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
    }, lw * 0.9);
    // dây lá cuộn hai bên
    [-1, 1].forEach(function (sx) {
      var x0 = cx + sx * rx * 1.15;
      var span = L - ins * 1.55 - rx * 1.35;
      emboss(g, function () {
        g.beginPath();
        g.moveTo(x0, my);
        g.bezierCurveTo(x0 + sx * span * 0.3, my - ry * 0.9, x0 + sx * span * 0.55, my + ry * 0.9, x0 + sx * span * 0.85, my);
        // xoắn ốc đầu cuộn
        var ex = x0 + sx * span * 0.85;
        for (var k = 0; k <= 24; k++) {
          var a = k / 24 * TAU * 1.1;
          var r = ry * 0.42 * (1 - k / 28);
          g.lineTo(ex + sx * Math.sin(a) * r, my - ry * 0.42 + Math.cos(a) * r);
        }
      }, lw * 0.9);
      // lá nhỏ dọc dây
      for (var k = 1; k <= 3; k++) {
        var px = x0 + sx * span * (0.18 + k * 0.2);
        var py = my + (k % 2 ? -1 : 1) * ry * 0.45;
        emboss(g, function () {
          g.beginPath();
          g.ellipse(px, py, BH * 0.06, BH * 0.025, (k % 2 ? -0.6 : 0.6) * sx, 0, TAU);
        }, lw * 0.7);
      }
    });
    // đá hồng bốn góc khung
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) {
      var gx = cx + p[0] * (L - ins * 1.55);
      var gy = p[1] < 0 ? fy0 + ins * 1.55 : fy1 - ins * 1.55;
      var r = BH * 0.045;
      var gr = g.createRadialGradient(gx - r * 0.35, gy - r * 0.35, 0, gx, gy, r);
      gr.addColorStop(0, '#fff4f8');
      gr.addColorStop(0.35, '#f78fb0');
      gr.addColorStop(1, '#8a1c44');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(gx, gy, r, 0, TAU);
      g.fill();
    });
    // viền mép trái phải: tối dần (cho khối tròn)
    g.fillStyle = kim(g, cx - L, 0, cx - L + BW * 0.06, 0, [[0, 'rgba(60, 18, 22, .45)'], [1, 'rgba(60, 18, 22, 0)']]);
    g.fillRect(cx - L, fy0, BW * 0.06, fy1 - fy0);
    g.fillStyle = kim(g, cx + L, 0, cx + L - BW * 0.06, 0, [[0, 'rgba(60, 18, 22, .55)'], [1, 'rgba(60, 18, 22, 0)']]);
    g.fillRect(cx + L - BW * 0.06, fy0, BW * 0.06, fy1 - fy0);
    // ổ chìa vặn bên phải
    var kx = cx + L;
    var ky = my;
    g.fillStyle = kim(g, 0, ky - BH * 0.06, 0, ky + BH * 0.06, [[0, '#f6d0b8'], [1, '#7a4038']]);
    g.beginPath();
    g.ellipse(kx + BW * 0.008, ky, BW * 0.012, BH * 0.07, 0, 0, TAU);
    g.fill();
    B.khoaX = kx + BW * 0.012;
    B.khoaY = ky;
    return c;
  }

  /* ── Nốt nhạc (sprite) ───────────────────────────────────────────────────────────────────────────────────── */
  function buildNot(R, loai, mau) {
    var S = Math.ceil(R * 3);
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var o = S / 2;
    var q = g.createRadialGradient(o, o, 0, o, o, o);
    q.addColorStop(0, 'rgba(' + mau[2] + ', .38)');
    q.addColorStop(0.5, 'rgba(' + mau[2] + ', .1)');
    q.addColorStop(1, 'rgba(' + mau[2] + ', 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, S, S);
    g.translate(o - R * 0.5, o - R * 0.5);
    var k = R / 1;  // đơn vị: chiều cao nốt ≈ R
    var gr = g.createLinearGradient(0, 0, R, R);
    gr.addColorStop(0, mau[0]);
    gr.addColorStop(1, mau[1]);
    g.fillStyle = gr;
    g.strokeStyle = gr;
    g.lineCap = 'round';
    function dau(x, y) {
      g.beginPath();
      g.ellipse(x * k, y * k, 0.2 * k, 0.14 * k, -0.45, 0, TAU);
      g.fill();
    }
    function than(x, y0, y1) {
      g.lineWidth = Math.max(1, 0.055 * k);
      g.beginPath();
      g.moveTo(x * k, y0 * k);
      g.lineTo(x * k, y1 * k);
      g.stroke();
    }
    if (loai === 1) {
      dau(0.12, 0.92);
      dau(0.78, 0.8);
      than(0.3, 0.88, 0.14);
      than(0.96, 0.76, 0.02);
      g.beginPath();
      g.moveTo(0.27 * k, 0.1 * k);
      g.lineTo(0.99 * k, -0.02 * k);
      g.lineTo(0.99 * k, 0.12 * k);
      g.lineTo(0.27 * k, 0.24 * k);
      g.closePath();
      g.fill();
    } else {
      dau(0.3, 0.86);
      than(0.48, 0.82, 0.02);
      if (loai === 0) {
        g.lineWidth = Math.max(1, 0.07 * k);
        g.beginPath();
        g.moveTo(0.48 * k, 0.03 * k);
        g.bezierCurveTo(0.6 * k, 0.22 * k, 0.86 * k, 0.26 * k, 0.74 * k, 0.6 * k);
        g.stroke();
      }
    }
    // ánh sáng mép trên đầu nốt
    g.fillStyle = 'rgba(255, 250, 240, .7)';
    g.beginPath();
    g.ellipse((loai === 1 ? 0.08 : 0.26) * k, (loai === 1 ? 0.88 : 0.82) * k, 0.07 * k, 0.035 * k, -0.45, 0, TAU);
    g.fill();
    return c;
  }

  /** Sao lấp lánh 4 tia (sprite). */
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
      lg.addColorStop(0.5, 'rgba(255, 244, 236, .9)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.035, R - d[1] * R - d[0] * R * 0.035,
        d[0] * R * 2 + d[1] * R * 0.07, d[1] * R * 2 + d[0] * R * 0.07);
    });
    return c;
  }

  /** Quạt tia sáng trào lên từ miệng hộp (gốc ở giữa cạnh dưới sprite). */
  function buildTia(Lr, rand) {
    var Wc = Math.ceil(Lr * 1.8);
    var Hc = Math.ceil(Lr);
    var c = E.makeCanvas(Wc, Hc);
    var g = c.getContext('2d');
    var ox = Wc / 2;
    var oy = Hc;
    g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 30; i++) {
      var a = (rand() - 0.5) * 1.75;
      var rong = 0.012 + rand() * 0.045;
      var dai = Lr * (0.55 + rand() * 0.45);
      var lg = g.createLinearGradient(ox, oy, ox + Math.sin(a) * dai, oy - Math.cos(a) * dai);
      var al = 0.14 + rand() * 0.2;
      lg.addColorStop(0, 'rgba(255, 226, 180, ' + al.toFixed(3) + ')');
      lg.addColorStop(0.5, 'rgba(255, 190, 170, ' + (al * 0.45).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255, 180, 170, 0)');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(ox, oy);
      g.lineTo(ox + Math.sin(a - rong) * dai, oy - Math.cos(a - rong) * dai);
      g.lineTo(ox + Math.sin(a + rong) * dai, oy - Math.cos(a + rong) * dai);
      g.closePath();
      g.fill();
    }
    var q = g.createRadialGradient(ox, oy, 0, ox, oy, Lr * 0.5);
    q.addColorStop(0, 'rgba(255, 236, 200, .55)');
    q.addColorStop(0.4, 'rgba(255, 190, 170, .16)');
    q.addColorStop(1, 'rgba(255, 180, 170, 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, Wc, Hc);
    return c;
  }

  /* ── Vũ công ─────────────────────────────────────────────────────────────────────────────────────────────── */
  var DA = { toi: '#b8807c', vua: '#f0d2ca', sang: '#fff4ee' };
  var AO = { toi: '#a04a62', vua: '#e48ea2', sang: '#ffd8e0' };
  var GIAY = { toi: '#b8707e', vua: '#f2b8c2', sang: '#fff0f2' };

  /** Chi hình trụ thuôn: ba lượt tô (bóng → màu → ánh) lệch về phía đèn (trên-trái). */
  function chi(ctx, a, b, ra, rb, bo) {
    var lx = -0.5;
    var ly = -0.7;
    function ve(r1, r2, ox, oy, mau) {
      var dx = b[0] - a[0];
      var dy = b[1] - a[1];
      var l = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / l;
      var ny = dx / l;
      ctx.fillStyle = mau;
      ctx.beginPath();
      ctx.moveTo(a[0] + ox + nx * r1, a[1] + oy + ny * r1);
      ctx.lineTo(b[0] + ox + nx * r2, b[1] + oy + ny * r2);
      ctx.lineTo(b[0] + ox - nx * r2, b[1] + oy - ny * r2);
      ctx.lineTo(a[0] + ox - nx * r1, a[1] + oy - ny * r1);
      ctx.closePath();
      ctx.moveTo(a[0] + ox + r1, a[1] + oy);
      ctx.arc(a[0] + ox, a[1] + oy, r1, 0, TAU);
      ctx.moveTo(b[0] + ox + r2, b[1] + oy);
      ctx.arc(b[0] + ox, b[1] + oy, r2, 0, TAU);
      ctx.fill();
    }
    ve(ra, rb, 0, 0, bo.toi);
    ve(ra * 0.74, rb * 0.74, lx * ra * 0.22, ly * ra * 0.22, bo.vua);
    ctx.globalAlpha *= 0.7;
    ve(ra * 0.26, rb * 0.26, lx * ra * 0.45, ly * ra * 0.45, bo.sang);
    ctx.globalAlpha /= 0.7;
  }

  /** Vẽ vũ công: chân trụ ở (bx, by), cao S px, quay θ; pose = 12 số; vay = [mặt trên, bóng]. */
  function veVuCong(ctx, bx, by, S, th, pose, vay) {
    var cs = Math.cos(th);
    var sn = Math.sin(th);
    function P(x, y, z) {
      var X = x * cs + z * sn;
      var Z = -x * sn + z * cs;
      return [bx + X * S, by - y * S + Z * S * 0.14, Z];
    }
    // đế tròn xoay theo
    ctx.save();
    var dr = S * 0.085;
    var de = ctx.createLinearGradient(bx - dr, 0, bx + dr, 0);
    de.addColorStop(0, '#7a4234');
    de.addColorStop(0.35, '#f4cda8');
    de.addColorStop(1, '#8a4a3a');
    ctx.fillStyle = de;
    ctx.beginPath();
    ctx.ellipse(bx, by + S * 0.022, dr, dr * 0.3, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fbe2c8';
    ctx.beginPath();
    ctx.ellipse(bx, by + S * 0.01, dr * 0.92, dr * 0.26, 0, 0, TAU);
    ctx.fill();
    // vạch khía trên đế quay theo θ
    ctx.fillStyle = 'rgba(150, 80, 60, .6)';
    for (var k = 0; k < 8; k++) {
      var a = th + k / 8 * TAU;
      if (Math.sin(a) < 0) continue;
      ctx.beginPath();
      ctx.arc(bx + Math.cos(a) * dr * 0.75, by + S * 0.01 + Math.sin(a) * dr * 0.2, Math.max(0.7, S * 0.006), 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    var w = S * 0.001;
    var mui = P(0, 0.0, 0);
    var coChan = P(0, 0.07, 0);
    var goi = P(0, 0.27, 0);
    var hongP = P(0.03, 0.47, 0);
    var hongT = P(-0.03, 0.47, 0);
    var goiT = P(-0.16, 0.37, 0.08);
    var banT = P(-0.005, 0.285, 0.035);
    var eo = P(0, 0.52, 0);
    var nguc = P(0, 0.63, 0.005);
    var vaiP = P(0.065, 0.685, 0);
    var vaiT = P(-0.065, 0.685, 0);
    var co = P(0, 0.72, 0);
    var dauC = P(0, 0.775, 0.005);
    var bui = P(0, 0.81, -0.035);
    var khP = P(pose[0], pose[1], pose[2]);
    var tayP = P(pose[3], pose[4], pose[5]);
    var khT = P(pose[6], pose[7], pose[8]);
    var tayT = P(pose[9], pose[10], pose[11]);

    function veChanCo() {
      chi(ctx, hongT, goiT, 40 * w, 28 * w, DA);
      chi(ctx, goiT, banT, 27 * w, 15 * w, DA);
      chi(ctx, banT, banT, 16 * w, 16 * w, GIAY);
    }
    function veChanTru() {
      chi(ctx, hongP, goi, 42 * w, 27 * w, DA);
      chi(ctx, goi, coChan, 26 * w, 14 * w, DA);
      chi(ctx, coChan, mui, 15 * w, 10 * w, GIAY);
    }
    // chân co ở sau chân trụ thì vẽ trước
    if (goiT[2] < 0) {
      veChanCo();
      veChanTru();
    } else {
      veChanTru();
      veChanCo();
    }

    // váy tutu: bóng dưới + 3 lớp diềm sóng quay theo θ
    var hy = P(0, 0.47, 0);
    var R = S * 0.21;
    var tilt = 0.3;
    function diem(rr, lech, mau, alpha, song) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = mau;
      ctx.beginPath();
      for (var k = 0; k <= 48; k++) {
        var a = k / 48 * TAU;
        var r = rr * (1 + song * Math.cos(a * 14 + th * 14));
        var px = hy[0] + Math.cos(a) * r;
        var py = hy[1] + lech + Math.sin(a) * r * tilt;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    diem(R * 1.0, S * 0.03, rgb(vay[1], 0.8), 0.95, 0.05);
    diem(R * 0.98, S * 0.012, rgb(vay[1], 1), 1, 0.06);
    diem(R * 0.94, 0, rgb(vay[0], 0.92), 1, 0.055);
    diem(R * 0.8, -S * 0.006, rgb(vay[0], 1.0), 1, 0.045);
    diem(R * 0.55, -S * 0.01, rgb(vay[0], 1.06), 0.9, 0.03);
    // ánh viền trên mặt váy (đèn từ trên-trái)
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = 'rgba(255, 246, 240, 1)';
    ctx.lineWidth = Math.max(0.8, S * 0.008);
    ctx.beginPath();
    ctx.ellipse(hy[0], hy[1] - S * 0.004, R * 0.85, R * 0.85 * tilt, 0, Math.PI * 1.05, Math.PI * 1.75);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // hạt kim sa vàng trên váy quay theo
    ctx.fillStyle = 'rgba(255, 226, 160, .9)';
    for (var m = 0; m < 10; m++) {
      var am = th + m / 10 * TAU;
      if (Math.sin(am) < -0.2) continue;
      var rm = R * (0.62 + 0.25 * ((m * 7) % 3) / 2);
      ctx.fillRect(hy[0] + Math.cos(am) * rm - S * 0.004, hy[1] + Math.sin(am) * rm * tilt - S * 0.004, S * 0.008, S * 0.008);
    }

    // tay ở sau thân vẽ trước
    var tayPSau = (khP[2] + tayP[2]) < 0;
    var tayTSau = (khT[2] + tayT[2]) < 0;
    function veTay(vai, kh, tay) {
      chi(ctx, vai, kh, 14 * w, 11 * w, DA);
      chi(ctx, kh, tay, 10.5 * w, 7 * w, DA);
    }
    if (tayPSau) veTay(vaiP, khP, tayP);
    if (tayTSau) veTay(vaiT, khT, tayT);

    // thân áo (corset): eo → ngực
    chi(ctx, eo, nguc, 44 * w, 54 * w, AO);
    // cổ áo + vai trần
    chi(ctx, vaiT, vaiP, 20 * w, 20 * w, DA);
    chi(ctx, nguc, nguc, 40 * w, 40 * w, AO);
    // viền ren vàng ngang ngực
    ctx.strokeStyle = 'rgba(255, 214, 160, .85)';
    ctx.lineWidth = Math.max(0.7, S * 0.006);
    ctx.beginPath();
    ctx.moveTo(nguc[0] - 40 * w * S / S, nguc[1] - S * 0.022);
    ctx.quadraticCurveTo(nguc[0], nguc[1] - S * 0.004, nguc[0] + 40 * w, nguc[1] - S * 0.022);
    ctx.stroke();
    chi(ctx, co, co, 13 * w, 13 * w, DA);
    chi(ctx, co, dauC, 12 * w, 12 * w, DA);
    // đầu (búi tóc ở sau đầu thì vẽ trước đầu)
    var rd = S * 0.047;
    var sauX = -sn;  // hướng sau lưng trên màn
    var tocG = ctx.createRadialGradient(dauC[0] - rd * 0.3, dauC[1] - rd * 0.6, 0, dauC[0], dauC[1], rd * 1.2);
    tocG.addColorStop(0, '#8a5a48');
    tocG.addColorStop(1, '#2e1614');
    function veBui() {
      ctx.fillStyle = tocG;
      ctx.beginPath();
      ctx.arc(bui[0], bui[1], rd * 0.48, 0, TAU);
      ctx.fill();
    }
    if (bui[2] < 0) veBui();
    var gd = ctx.createRadialGradient(dauC[0] - rd * 0.35, dauC[1] - rd * 0.4, 0, dauC[0], dauC[1], rd * 1.1);
    gd.addColorStop(0, '#fff6f0');
    gd.addColorStop(0.5, '#f0d2ca');
    gd.addColorStop(1, '#b07c78');
    ctx.fillStyle = gd;
    ctx.beginPath();
    ctx.ellipse(dauC[0], dauC[1], rd * 0.9, rd, 0, 0, TAU);
    ctx.fill();
    // tóc: chỏm phía sau đầu (lệch theo hướng sau lưng) + búi
    ctx.fillStyle = tocG;
    ctx.beginPath();
    ctx.ellipse(dauC[0] + sauX * rd * 0.28, dauC[1] - rd * 0.22, rd * 0.86, rd * 0.78, 0, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    ctx.fill();
    if (bui[2] >= 0) veBui();
    // vương miện nhỏ: chấm sáng vàng trên đỉnh
    ctx.fillStyle = 'rgba(255, 236, 190, .95)';
    ctx.beginPath();
    ctx.arc(dauC[0] - sauX * rd * 0.3, dauC[1] - rd * 0.85, Math.max(0.8, rd * 0.16), 0, TAU);
    ctx.fill();

    if (!tayPSau) veTay(vaiP, khP, tayP);
    if (!tayTSau) veTay(vaiT, khT, tayT);
  }

  /* ── Quỹ đạo xoáy dùng chung cho ruy băng / nốt / kim tuyến ─────────────────────────────────────────────── */
  function xoay(s, D, tau, rf, phi, om, out) {
    if (tau < 0) tau = 0;
    var b = E.smooth(tau / 0.26);
    var a = phi + D.chieu * om * tau;
    var R = rf * (0.3 + 0.7 * E.smooth(tau / 0.45)) * D.no;
    var sx = s.xcx + Math.cos(a) * R * s.RX;
    var sy = s.xcy + Math.sin(a) * R * s.RY;
    var mx = s.B.cx;
    var my = s.B.miengY;
    var cyv = my - s.h * 0.42;
    var ib = 1 - b;
    out[0] = ib * ib * mx + 2 * ib * b * mx + b * b * sx;
    out[1] = ib * ib * my + 2 * ib * b * cyv + b * b * sy;
    out[2] = Math.sin(a) * b;   // chiều sâu: >0 phía trước (dưới), to và sáng hơn
    return out;
  }

  E.define('hop-nhac', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;
      var P = s.portrait;

      // hộp nhạc
      /* ⚠️ Cả cụm (đỉnh nắp, tay vũ công) phải nằm DƯỚI vùng chữ: ngang ≥ ~0.82h (dòng ngày thật ở 0.72–0.75h),
         dọc ≥ ~0.74h. Ngang: hộp nhỏ, nông (D3 = 0.3·BW) và đặt sát đáy. */
      var BW = P ? w * 0.46 : w * 0.15;
      var B = {
        cx: w / 2,
        BW: BW,
        BH: P ? h * 0.056 : h * 0.05,
        yT: P ? h * 0.9 : h * 0.93,
        D3: BW * (P ? 0.4 : 0.3),
        PK: 0.1
      };
      B.DZ = B.D3 * 0.34;
      B.ySan = B.yT + B.BH * 0.25;
      s.B = B;
      s.hop = buildHop(B, W, H);
      s.nen = SAC.map(function (sac, k) {
        return buildNen(W, H, sac, B, P, k);
      });
      s.S = P ? h * 0.13 : h * 0.1;      // chiều cao vũ công
      s.chanY = B.miengY + B.miengH * 0.05;  // mũi chân trên đế

      // xoáy
      s.xcx = w / 2;
      s.xcy = h * (P ? 0.5 : 0.48);
      s.RX = P ? w * 0.72 : w * 0.6;
      s.RY = P ? h * 0.44 : h * 0.62;

      s.tia = buildTia(P ? h * 0.75 : h * 0.95, rand);
      s.flare = [buildFlare(u * 2.2, '255, 214, 196'), buildFlare(u * 2.2, '255, 226, 170')];
      s.hatSang = buildFlare(u * 1.1, '255, 220, 180');
      s.bokeh = [
        E.glow(u * 3.2, [[0, 'rgba(255, 196, 170, .32)'], [0.65, 'rgba(255, 186, 170, .14)'], [0.8, 'rgba(255, 186, 170, .05)'], [1, 'rgba(255, 186, 170, 0)']]),
        E.glow(u * 3.2, [[0, 'rgba(255, 220, 160, .28)'], [0.65, 'rgba(255, 210, 150, .12)'], [0.8, 'rgba(255, 210, 150, .04)'], [1, 'rgba(255, 210, 150, 0)']])
      ];
      s.glowMieng = E.glow(Math.max(B.BW * 0.6, 8), [[0, 'rgba(255, 220, 190, .9)'], [0.35, 'rgba(255, 170, 170, .35)'], [1, 'rgba(255, 150, 170, 0)']]);
      s.haoQuang = E.glow(s.S * 0.6, [[0, 'rgba(255, 226, 210, .5)'], [0.5, 'rgba(255, 180, 190, .15)'], [1, 'rgba(255, 170, 190, 0)']]);
      var MAU_NOT = [['#fff0d8', '#d69a62', '255, 210, 150'], ['#ffe2dc', '#c8786c', '255, 180, 170']];
      s.notS = [];
      for (i = 0; i < 6; i++) s.notS.push(buildNot(u * 2.1, i % 3, MAU_NOT[Math.floor(i / 3)]));

      function ngoaiGiua(x, y) {
        return P ? !(Math.abs(x - 0.5) < 0.44 && Math.abs(y - 0.5) < 0.24) : !(Math.abs(x - 0.5) < 0.32 && Math.abs(y - 0.5) < 0.3);
      }
      // sao lấp lánh lúc yên
      var lap = [];
      var thu = 0;
      while (lap.length < Math.round((P ? 30 : 40) * day) && thu++ < 4000) {
        var x = rand();
        var y = 0.06 + rand() * 0.8;
        if (!ngoaiGiua(x, y)) continue;
        lap.push({ x: x * w, y: y * h, pha: rand() * TAU, sp: 0.6 + rand() * 1.4, r: 0.3 + rand() * 0.6, mau: Math.floor(rand() * 2) });
      }
      s.lap = lap;
      // bụi nhũ trôi chậm (điểm nhỏ)
      var bui = [];
      for (i = 0; i < Math.round(110 * day); i++) {
        bui.push({ x: rand(), y: rand(), vx: (rand() - 0.5) * 0.008, vy: -0.004 - rand() * 0.01, pha: rand() * TAU, sp: 1 + rand() * 3, r: 0.5 + rand() });
      }
      s.bui = bui;
      // bokeh
      var bk = [];
      thu = 0;
      while (bk.length < (P ? 12 : 16) && thu++ < 3000) {
        var bx = rand();
        var by = 0.1 + rand() * 0.75;
        if (!ngoaiGiua(bx, by)) continue;
        bk.push({ x: bx * w, y: by * h, ax: (0.01 + rand() * 0.02) * w, ay: (0.01 + rand() * 0.02) * h, sp: 0.08 + rand() * 0.12, pha: rand() * TAU, r: 0.6 + rand() * 0.9, mau: Math.floor(rand() * 2) });
      }
      s.bk = bk;
      // nốt nhạc lúc yên
      var ny = [];
      for (i = 0; i < (P ? 10 : 12); i++) {
        ny.push({ off: i / (P ? 10 : 12) * 9 + rand() * 0.6, ben: i % 2 ? 1 : -1, loai: Math.floor(rand() * 6), to: 0.7 + rand() * 0.5, lac: rand() * TAU, mo: 0.75 + rand() * 0.4 });
      }
      s.notYen = ny;

      // hạt của chuyển cảnh
      var rb = [];
      for (i = 0; i < 12; i++) {
        rb.push({ phi: i / 12 * TAU * 2 + rand() * 0.4, om: 4.4 + rand() * 1.6, rf: 0.2 + (i % 6) / 5 * 0.72 + rand() * 0.05, d: rand() * 0.1,
          rong: u * (2.0 + rand() * 1.4), mau: RUY_MAU[i % RUY_MAU.length], xo: 3 + rand() * 2.5, xp: rand() * TAU });
      }
      s.ruy = rb;
      var nt = [];
      for (i = 0; i < Math.round(80 * day); i++) {
        nt.push({ phi: rand() * TAU, om: 3.8 + rand() * 2.4, rf: 0.2 + Math.pow(rand(), 0.7) * 0.85, d: rand() * 0.2, loai: Math.floor(rand() * 6),
          to: 0.7 + rand() * 0.8, quay: (rand() - 0.5) * 6, pha: rand() * TAU });
      }
      s.notX = nt;
      var kt = [];
      for (i = 0; i < Math.round(260 * day); i++) {
        kt.push({ phi: rand() * TAU, om: 3.6 + rand() * 2.8, rf: 0.12 + rand() * 0.95, d: rand() * 0.2, pha: rand() * TAU, sp: 8 + rand() * 14,
          to: Math.pow(rand(), 3), mau: rand() < 0.5 ? 0 : 1 });
      }
      s.kimTuyen = kt;
      s.tmp = [0, 0, 0];
      s.pts = [];
      for (i = 0; i <= NSEG; i++) s.pts.push([0, 0, 0, 0]);
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var B = s.B;
      var i;
      var k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev && ev.dropsGone ? ev.dropsGone : 0;
      var burst = Math.min(1, s.burst);

      /* ── Xâu chuỗi các mốc: nền, tư thế, màu váy ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < DUR) {
          dau = i;
          break;
        }
      }
      var nenGoc = mod(goc + dau, SAC.length);
      ctx.globalAlpha = 1;
      ctx.drawImage(s.nen[nenGoc], 0, 0);
      var pose = TU_THE[mod(goc + dau, TU_THE.length)].slice();
      var vay0 = VAY[mod(goc + dau, VAY.length)];
      var vay = [vay0[0].slice(), vay0[1].slice()];
      var dang = [];
      var xoayThem = 0;
      var nhon = 0;
      for (i = dau; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0) continue;
        var gi = goc + i + 1;
        var kn = E.smooth((q - 0.32) / 0.6);
        if (kn > 0.001) {
          ctx.globalAlpha = kn;
          ctx.drawImage(s.nen[mod(gi, SAC.length)], 0, 0);
          ctx.globalAlpha = 1;
        }
        var kp = E.smooth((q - 0.25) / 0.65);
        var tp = TU_THE[mod(gi, TU_THE.length)];
        for (k = 0; k < 12; k++) pose[k] += (tp[k] - pose[k]) * kp;
        var vm = VAY[mod(gi, VAY.length)];
        vay[0] = tron(vay[0], vm[0], kp);
        vay[1] = tron(vay[1], vm[1], kp);
        xoayThem += VONG * TAU * E.smooth(q / 1.35);
        nhon = Math.max(nhon, Math.sin(Math.PI * E.smooth(q / 1.4)));
        dang.push({
          q: q,
          chieu: gi % 2 ? 1 : -1,
          no: 1 + 3.2 * E.smooth((q - 0.5) / 0.45),
          env: E.smooth(q / 0.1) * E.smooth((1.25 - q) / 0.4) * burst,
          sang: E.smooth(q / 0.22) * E.smooth((1.15 - q) / 0.6) * burst,
          g: gi
        });
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      /* ── Bokeh trôi + bụi nhũ + sao lấp lánh (lúc yên) ── */
      for (i = 0; i < s.bk.length; i++) {
        var b = s.bk[i];
        var bx = b.x + Math.sin(t * b.sp + b.pha) * b.ax;
        var by = b.y + Math.cos(t * b.sp * 0.8 + b.pha) * b.ay;
        var sp = s.bokeh[b.mau];
        var R = sp.width / 2 * b.r;
        ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 0.5 + b.pha);
        ctx.drawImage(sp, bx - R, by - R, R * 2, R * 2);
      }
      ctx.fillStyle = 'rgba(255, 220, 190, 1)';
      for (i = 0; i < s.bui.length; i++) {
        var d = s.bui[i];
        var x = mod(d.x + d.vx * t, 1) * w;
        var y = mod(d.y + d.vy * t, 1) * h;
        var la = 0.5 + 0.5 * Math.sin(t * d.sp + d.pha);
        ctx.globalAlpha = 0.12 + la * la * 0.5;
        var rr = Math.max(0.6, u * 0.09 * d.r);
        ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      for (i = 0; i < s.lap.length; i++) {
        var st = s.lap[i];
        var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
        var nn = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp * 0.41 + st.pha * 2), 12);
        var fl = s.flare[st.mau];
        var Rf = fl.width / 2 * st.r * (0.4 + nh * 0.45 + nn * 0.65);
        ctx.globalAlpha = Math.min(1, 0.2 + nh * 0.5 + nn * 0.4);
        ctx.drawImage(fl, st.x - Rf, st.y - Rf, Rf * 2, Rf * 2);
      }
      ctx.restore();

      /* ── Nắp hộp (gương soi) ── */
      var nap = NAP0;
      var loeGuong = 0;
      var sangMieng = 0.3 + 0.08 * Math.sin(t * 1.3);
      for (i = 0; i < dang.length; i++) {
        var D = dang[i];
        var qq = D.q;
        var lay = Math.pow(Math.sin(Math.PI * E.clamp01(qq / 0.26)), 2);
        var qb = Math.max(0, qq - 0.3);
        var bat = E.smooth((qq - 0.1) / 0.2) * Math.exp(-qb * 2.6) * Math.cos(qb * 8) * E.smooth((1.65 - qq) / 0.4);
        nap += (-0.16 * lay + 0.36 * bat) * burst;
        loeGuong = Math.max(loeGuong, D.sang);
        sangMieng = Math.max(sangMieng, 0.3 + 0.9 * D.sang);
      }
      veNap(ctx, s, t, nap, loeGuong);
      ctx.drawImage(s.hop, 0, 0);
      // chìa vặn cánh bướm quay
      veChia(ctx, s, t * 1.1 + xoayThem * 0.25);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // lòng hộp toả sáng
      var gm = s.glowMieng;
      ctx.globalAlpha = Math.min(1, sangMieng);
      ctx.drawImage(gm, B.cx - B.miengW * 0.6, B.miengY - B.miengH * 2.2, B.miengW * 1.2, B.miengH * 4);
      // quạt tia sáng trào lên
      for (i = 0; i < dang.length; i++) {
        var Dt = dang[i];
        if (Dt.sang < 0.005) continue;
        var sc = 0.35 + 0.75 * E.smooth(Dt.q / 0.45);
        ctx.save();
        ctx.translate(B.cx, B.miengY);
        ctx.rotate(Math.sin(Dt.q * 1.6 + Dt.g) * 0.06);
        ctx.scale(sc, sc);
        ctx.globalAlpha = Dt.sang * 0.85;
        ctx.drawImage(s.tia, -s.tia.width / 2, -s.tia.height);
        ctx.restore();
      }
      ctx.restore();

      /* ── Vũ công ── */
      var th = t * XOAY_CHAM + xoayThem;
      var S = s.S;
      var chanY = s.chanY - S * 0.12 * nhon * burst;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.35 + 0.65 * loeGuong;
      var hq = s.haoQuang;
      ctx.drawImage(hq, B.cx - hq.width / 2, chanY - S * 0.5 - hq.height / 2);
      ctx.restore();
      // trụ lò xo nối đế với lòng hộp khi nhón lên
      if (chanY < s.chanY - 0.5) {
        ctx.strokeStyle = 'rgba(240, 200, 160, .9)';
        ctx.lineWidth = Math.max(1, S * 0.012);
        ctx.beginPath();
        ctx.moveTo(B.cx, s.chanY + S * 0.02);
        ctx.lineTo(B.cx, chanY + S * 0.02);
        ctx.stroke();
      }
      veVuCong(ctx, B.cx, chanY, S, th, pose, vay);

      /* ── Nốt nhạc lúc yên: bay lên từ hộp, toả hai bên rồi trôi lên ── */
      var PER = 9;
      var Xs = s.portrait ? w * 0.45 : w * 0.38;
      var Ys = s.portrait ? h * 0.82 : h * 0.78;
      for (i = 0; i < s.notYen.length; i++) {
        var n = s.notYen[i];
        var kk = mod((t + n.off) / PER, 1);
        var al = E.smooth(kk / 0.12) * E.smooth((1 - kk) / 0.3) * 0.85;
        if (al < 0.01) continue;
        var nx = B.cx + n.ben * (0.08 + 0.92 * E.smooth(Math.min(1, kk * 2.3))) * Xs + Math.sin(t * 1.1 + n.lac) * u * 1.2;
        var nyy = B.miengY - Math.pow(kk, 1.25) * Ys;
        veNot(ctx, s.notS[n.loai], nx, nyy, n.to * (0.6 + 0.4 * E.smooth(kk / 0.2)), Math.sin(t * 0.9 + n.lac) * 0.35, al);
      }

      /* ── Chuyển cảnh: ruy băng, nốt nhạc, kim tuyến xoáy kín màn ── */
      var tmp = s.tmp;
      for (var di = 0; di < dang.length; di++) {
        var Dx = dang[di];
        if (Dx.env < 0.004) continue;
        veRuyBang(ctx, s, Dx, tmp);
        // nốt nhạc
        for (i = 0; i < s.notX.length; i++) {
          var nt = s.notX[i];
          var ta = Dx.q - nt.d;
          if (ta <= 0) continue;
          var pphi = nt.phi + Dx.g * 1.7;
          xoay(s, Dx, ta, nt.rf, pphi, nt.om, tmp);
          var an = Dx.env * E.smooth(ta / 0.1);
          if (an < 0.01) continue;
          veNot(ctx, s.notS[nt.loai], tmp[0], tmp[1], nt.to * (0.75 + 0.45 * tmp[2]) * (0.6 + 0.4 * E.smooth(ta / 0.3)),
            Math.sin(Dx.q * nt.quay + nt.pha) * 0.6, an * (0.75 + 0.25 * tmp[2]));
        }
        // kim tuyến
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var Rh = s.hatSang.width / 2;
        for (i = 0; i < s.kimTuyen.length; i++) {
          var kt = s.kimTuyen[i];
          var tb = Dx.q - kt.d;
          if (tb <= 0) continue;
          xoay(s, Dx, tb, kt.rf, kt.phi + Dx.g * 2.3, kt.om, tmp);
          var lp = 0.5 + 0.5 * Math.sin(Dx.q * kt.sp + kt.pha);
          lp *= lp;
          var ak = Dx.env * E.smooth(tb / 0.08) * (0.3 + 0.7 * lp) * (0.7 + 0.3 * tmp[2]);
          if (ak < 0.02) continue;
          ctx.globalAlpha = Math.min(1, ak);
          if (kt.to > 0.5) {
            var rh = Rh * (0.6 + kt.to) * (0.6 + 0.6 * lp);
            ctx.drawImage(s.hatSang, tmp[0] - rh, tmp[1] - rh, rh * 2, rh * 2);
          } else {
            ctx.fillStyle = kt.mau ? 'rgba(255, 220, 170, 1)' : 'rgba(255, 196, 206, 1)';
            var rk = Math.max(0.7, u * (0.08 + kt.to * 0.18));
            ctx.fillRect(tmp[0] - rk, tmp[1] - rk, rk * 2, rk * 2);
          }
        }
        ctx.restore();
      }

      /* ── Nệm tối nhẹ sau chữ ── */
      var cx = w / 2;
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.34);
      nem.addColorStop(0, 'rgba(16, 6, 14, .32)');
      nem.addColorStop(0.6, 'rgba(16, 6, 14, .12)');
      nem.addColorStop(1, 'rgba(16, 6, 14, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
    }
  });

  function veNot(ctx, sp, x, y, sc, rot, al) {
    var c = Math.cos(rot) * sc;
    var sn = Math.sin(rot) * sc;
    ctx.globalAlpha = Math.min(1, al);
    ctx.setTransform(c, sn, -sn, c, x, y);
    ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  }

  /** Nắp mở ở góc α: mặt trong là gương viền vàng hồng, vệt sáng trôi; loe = loé gương khi chuyển cảnh. */
  function veNap(ctx, s, t, al, loe) {
    var B = s.B;
    var L = B.BW / 2 * 1.03;
    var y0 = B.BH * 0.06;
    var zh = -B.D3 / 2;
    var ca = Math.cos(al);
    var sa = Math.sin(al);
    function LP(uu, vv) {
      // uu: -1..1 ngang; vv: 0 bản lề → 1 mép xa
      var z = zh + B.D3 * ca * vv;
      var y = y0 + B.D3 * sa * vv;
      return chieu(B, uu * L, y, z);
    }
    var h0 = LP(-1, 0);
    var h1 = LP(1, 0);
    var f1 = LP(1, 1);
    var f0 = LP(-1, 1);
    // bề dày mép xa
    var dy = B.BH * 0.1;
    ctx.fillStyle = kim(ctx, 0, f0[1] - dy, 0, f0[1], [[0, '#fff0e2'], [1, '#b06e62']]);
    ctx.beginPath();
    ctx.moveTo(f0[0], f0[1]);
    ctx.lineTo(f1[0], f1[1]);
    ctx.lineTo(f1[0], f1[1] - dy);
    ctx.lineTo(f0[0], f0[1] - dy);
    ctx.closePath();
    ctx.fill();
    // khung kim loại mặt trong
    ctx.fillStyle = kim(ctx, 0, f0[1], 0, h0[1], [[0, '#d89884'], [0.5, '#f0c4b0'], [1, '#9a5a52']]);
    ctx.beginPath();
    ctx.moveTo(h0[0], h0[1]);
    ctx.lineTo(h1[0], h1[1]);
    ctx.lineTo(f1[0], f1[1]);
    ctx.lineTo(f0[0], f0[1]);
    ctx.closePath();
    ctx.fill();
    // gương bầu dục bo góc
    var pts = [];
    for (var k = 0; k < 44; k++) {
      var a = k / 44 * TAU;
      var cu = Math.cos(a);
      var cv = Math.sin(a);
      var ex = 0.82 * Math.sign(cu) * Math.pow(Math.abs(cu), 0.55);
      var ey = 0.5 + 0.38 * Math.sign(cv) * Math.pow(Math.abs(cv), 0.55);
      pts.push(LP(ex, ey));
    }
    function duongGuong() {
      ctx.beginPath();
      for (var j = 0; j < pts.length; j++) {
        if (j === 0) ctx.moveTo(pts[j][0], pts[j][1]);
        else ctx.lineTo(pts[j][0], pts[j][1]);
      }
      ctx.closePath();
    }
    var top = f0[1];
    var bot = h0[1];
    ctx.save();
    duongGuong();
    ctx.fillStyle = kim(ctx, 0, top, 0, bot, [[0, '#4a2440'], [0.45, '#7a4a68'], [0.7, '#5a2c48'], [1, '#2a0e22']]);
    ctx.fill();
    ctx.clip();
    // vệt sáng chéo trôi chậm trên gương
    var vt = 0.5 + 0.45 * Math.sin(t * 0.35);
    var cxm = (h0[0] + h1[0]) / 2;
    var wv = h1[0] - h0[0];
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(cxm + (vt - 0.5) * wv, (top + bot) / 2);
    ctx.rotate(-0.5);
    var sv = ctx.createLinearGradient(-wv * 0.12, 0, wv * 0.12, 0);
    var am = 0.16 + 0.5 * loe;
    sv.addColorStop(0, 'rgba(255, 220, 230, 0)');
    sv.addColorStop(0.5, 'rgba(255, 230, 236, ' + am.toFixed(3) + ')');
    sv.addColorStop(1, 'rgba(255, 220, 230, 0)');
    ctx.fillStyle = sv;
    ctx.fillRect(-wv * 0.12, -wv, wv * 0.24, wv * 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (loe > 0.005) {
      ctx.globalAlpha = loe * 0.55;
      ctx.fillStyle = 'rgba(255, 214, 200, 1)';
      ctx.fillRect(0, top - 2, s.w, bot - top + 4);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // viền gương chạm nổi
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(110, 40, 40, .6)';
    ctx.lineWidth = Math.max(1, B.BH * 0.04);
    duongGuong();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 236, 220, .85)';
    ctx.lineWidth = Math.max(0.8, B.BH * 0.018);
    ctx.translate(-0.6, -0.8);
    duongGuong();
    ctx.stroke();
    ctx.restore();
    // mép khung tối hai bên cho khối
    ctx.strokeStyle = 'rgba(70, 24, 26, .5)';
    ctx.lineWidth = Math.max(1, B.BH * 0.03);
    ctx.beginPath();
    ctx.moveTo(h0[0], h0[1]);
    ctx.lineTo(f0[0], f0[1]);
    ctx.moveTo(h1[0], h1[1]);
    ctx.lineTo(f1[0], f1[1]);
    ctx.stroke();
  }

  /** Chìa vặn cánh bướm bên phải hộp: quay quanh trục ngang → hai cánh co giãn chiều cao theo cos. */
  function veChia(ctx, s, a) {
    var B = s.B;
    var x0 = B.khoaX;
    var y0 = B.khoaY;
    var L = B.BW * 0.07;
    var r = B.BH * 0.32;
    ctx.fillStyle = kim(ctx, 0, y0 - r * 0.12, 0, y0 + r * 0.12, [[0, '#ffe6d0'], [1, '#8a4a3c']]);
    ctx.fillRect(x0, y0 - r * 0.09, L, r * 0.18);
    var c = Math.cos(a);
    var mat = c >= 0;
    var hc = Math.abs(c) * 0.85 + 0.15;
    var xc = x0 + L + r * 0.35;
    ctx.fillStyle = mat ? kim(ctx, xc - r * 0.5, 0, xc + r * 0.5, 0, [[0, '#9a5a4a'], [0.4, '#f6d2b8'], [1, '#c0806a']])
      : kim(ctx, xc - r * 0.5, 0, xc + r * 0.5, 0, [[0, '#6a3430'], [0.5, '#c08a76'], [1, '#7a4038']]);
    [-1, 1].forEach(function (sy) {
      ctx.beginPath();
      ctx.ellipse(xc, y0 + sy * r * 0.48 * hc, r * 0.42, r * 0.5 * hc, 0, 0, TAU);
      ctx.fill();
    });
    ctx.fillStyle = '#f0c8a8';
    ctx.beginPath();
    ctx.arc(xc - r * 0.3, y0, r * 0.16, 0, TAU);
    ctx.fill();
  }

  /** Một mốc: bảy dải ruy băng lụa xoắn lật, đuôi đi theo đầu trên quỹ đạo xoáy. */
  function veRuyBang(ctx, s, D, tmp) {
    var pts = s.pts;
    for (var r = 0; r < s.ruy.length; r++) {
      var rb = s.ruy[r];
      var th = D.q - rb.d;
      if (th <= 0) continue;
      var phi = rb.phi + D.g * 0.9;
      for (var j = 0; j <= NSEG; j++) {
        var sj = j / NSEG;
        var ta = th - sj * LAG;
        xoay(s, D, ta, rb.rf, phi, rb.om, tmp);
        var p = pts[j];
        p[0] = tmp[0];
        p[1] = tmp[1];
        p[2] = tmp[2];
        // bề rộng: thuôn hai đầu, chưa ra khỏi hộp thì bằng 0
        p[3] = Math.pow(Math.sin(Math.PI * sj), 0.55) * E.smooth(ta / 0.12) * rb.rong * (0.7 + 0.45 * tmp[2]) * (0.85 + 0.35 * E.smooth((D.no - 1) / 2));
      }
      ctx.globalAlpha = Math.min(1, D.env);
      var prevL = null;
      var prevR = null;
      var prevC = 0;
      for (j = 0; j <= NSEG; j++) {
        var a = pts[j > 0 ? j - 1 : 0];
        var b = pts[j < NSEG ? j + 1 : NSEG];
        var tx = b[0] - a[0];
        var ty = b[1] - a[1];
        var tl = Math.sqrt(tx * tx + ty * ty) || 1;
        var nx = -ty / tl;
        var ny = tx / tl;
        var xo = Math.cos(rb.xp + j / NSEG * rb.xo + D.q * 3);
        var hw = pts[j][3] * (0.12 + 0.88 * Math.abs(xo)) * (xo < 0 ? -1 : 1);
        var L = [pts[j][0] + nx * hw, pts[j][1] + ny * hw];
        var R = [pts[j][0] - nx * hw, pts[j][1] - ny * hw];
        if (prevL) {
          var cm = (xo + prevC) / 2;
          var ac = Math.abs(cm);
          var sau = (pts[j][2] + 1) / 2;
          var k = cm >= 0 ? 0.66 + 0.36 * ac + Math.pow(ac, 10) * 0.4 : 0.56 + 0.22 * ac;
          k *= 0.78 + 0.28 * sau;
          var mau = cm >= 0 ? rgb(rb.mau, k) : rgb([rb.mau[0], rb.mau[1] * 0.84, rb.mau[2] * 0.88], k);
          ctx.fillStyle = mau;
          ctx.strokeStyle = mau;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(prevL[0], prevL[1]);
          ctx.lineTo(L[0], L[1]);
          ctx.lineTo(R[0], R[1]);
          ctx.lineTo(prevR[0], prevR[1]);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        prevL = L;
        prevR = R;
        prevC = xo;
      }
    }
    ctx.globalAlpha = 1;
  }
})();
