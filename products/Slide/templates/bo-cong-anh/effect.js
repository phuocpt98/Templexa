/*
 * Mẫu cưới "Bồ Công Anh Ánh Sao" (bo-cong-anh) — user đặt 2026-10-27 (đợt 3, 10 mẫu chủ đề sao / lung linh):
 * "Hạt bồ công anh phát sáng bay như sao; đổi cảnh, cơn gió cuốn hạt khắp trời."
 *
 * Tông: ĐÊM XANH LỤC THẪM (teal-đen) có trời sao + một dải bụi ngân hà xanh ngọc mờ; đồi cỏ tối hai lớp ở chân khung.
 * Hoa bồ công anh phát sáng vàng ấm / trắng ngà; chữ trắng phông Corinthia (template.css).
 *
 * Nền: hai cụm bồ công anh mọc ở hai góc dưới (khổ dọc: rải dọc đáy, hoa thấp dưới khối chữ). Mỗi hoa = cuống mảnh
 * + quả cầu tơ: từng sợi tơ vẽ thật (đường mảnh từ nhuỵ ra, đầu sợi xoè chùm ô dù nhỏ + đốm sáng). Hoa đung đưa nhẹ.
 * Thỉnh thoảng một hạt tơ rời hoa bay lên lơ lửng, lắc lư, sáng như một vì sao rồi tan trên trời.
 *
 * CHUYỂN CẢNH = CƠN GIÓ THỔI TRỤI HOA (user 2026-10-28: "bông trên bồ công anh sẽ bay hết, sau đó mọc lại"):
 * một cơn gió quét ngang (lần lẻ trái → phải, lần chẵn phải → trái), thấy qua vài vệt sáng mờ mềm (đã bỏ vòng lộn
 * nhào — trông lạ). Trong ~0,5 s TẤT CẢ hoa bị thổi trụi theo thác dọc chiều gió: quả cầu bừng sáng một nhịp rồi
 * toàn bộ hạt tơ bung toả, chỉ còn cuống trơ + nhuỵ sáng nhỏ; cuống rạp mạnh theo gió.
 * Hạt bay theo Bezier ease-out (quyDao): đầu sợi → kéo ngang giữa khung → vùng trời TRÊN khối chữ, nên đám mây
 * hạt phủ vùng chữ ~0,2–0,9 s sau mốc rồi vút lên, xoáy vòng nhỏ, trôi xuôi gió, loé sao lấp lánh như dải ngân
 * hà và bay khỏi mép trên / tắt dần (giữa khung lặng từ ~1,3 s, chữ mới hiện ở ~1,0 s).
 * Rồi hoa MỌC LẠI: cuống thẳng lên êm, từng sợi tơ dài dần ra từ nhuỵ (lệch nhau tới MOC_LECH giây), đốm sáng đầu
 * sợi bừng lên — quả cầu đầy lại xong ở ~3,7 s sau mốc.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 * ⚠️ Mốc sát nhau: trạng thái MỘT sợi tơ = chuỗi các lần bị thổi, tính lần lượt qua từng mốc: lúc bị thổi lần i nó
 *    đang mọc tới đâu (vrel) thì hạt bay ra mang đúng độ sáng ấy, sợi trên hoa phai về 0 trong NHA giây rồi mọc lại.
 *    Thời điểm bị thổi của mốc sau ép ≥ mốc trước (gió đổi chiều nên hoa phía xuôi gió của mốc trước có thể bị
 *    mốc sau thổi SỚM hơn) — không ép thì chuỗi đảo thứ tự, sợi tơ nhảy hình.
 * ⚠️ Hạt "lơ lửng" lúc yên mà đang bay khi gió tới: bị đẩy theo gió và phai hẳn trong đời của chính nó — không kéo
 *    về chỗ cũ (kéo về = giật).
 * ⚠️ Hạt bay vẽ bằng một sprite dựng sẵn + setTransform; nhớ trả transform về (1,0,0,1,0,0) trước khi vẽ tiếp.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  // User 2026-10-28: chuyển cảnh "hơi nhanh" → chậm lại 1.5 lần (effect-2d dời mốc; mọi hằng số giờ bên dưới vẫn viết
  // theo nhịp gốc 1.4 s). Chữ cảnh mới hiện ở 0.72 × DROP × CHAM ≈ 1.5 s sau mốc.
  var CHAM = 1.5;
  var TRE = 0.08;     // gió chạm mép khung đón gió sau mốc chừng ấy giây
  var FRONT = 0.4;     // hoa cuối (xuôi gió) bị thổi trụi muộn hơn hoa đầu chừng ấy giây — thổi gần như cùng lúc
  var NHA = 0.12;      // sợi tơ trên hoa phai về 0 trong chừng ấy giây khi hạt bị thổi đi (hạt bay hiện lên cùng nhịp)
  var MOC_LAI = 1.25;  // hạt bị thổi rồi thì sau chừng ấy giây (+ lệch MOC_LECH) sợi mới bắt đầu mọc lại
  var MOC_LECH = 0.9;
  var LON = 1.0;       // một sợi tơ mọc dài hết cỡ trong chừng ấy giây → hoa đầy lại ở ~3,7 s sau mốc
  var BAY = 5.2;       // một hạt bị thổi chắc chắn đã tắt hẳn sau chừng ấy giây (doi tối đa 3.4 + phai 1.2)
  var LEN_TROI = 1.05; // hạt vút từ hoa lên vùng trời trên khối chữ trong chừng ấy giây
  var VET = 0.9;       // vệt gió quét hết bề ngang trong chừng ấy giây
  var GIO = 3.6;       // vệt gió + hoa ngả rạp của một mốc lặng hẳn sau chừng ấy giây

  /* ── Nhiễu fbm cho dải bụi ngân hà ── */
  function vnoise(x, y, seed) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var a = E.hash2(xi + seed * 1013, yi);
    var b = E.hash2(xi + 1 + seed * 1013, yi);
    var c = E.hash2(xi + seed * 1013, yi + 1);
    var d = E.hash2(xi + 1 + seed * 1013, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbm(x, y, seed) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < 4; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  /** Mặt đồi gần (cỏ, hoa mọc trên đó) và đồi xa, theo x điểm ảnh. */
  function datGan(s, x) {
    var n = x / s.w;
    return s.h * (s.G0 + 0.016 * Math.sin(n * 5.1 + 1.2) + 0.011 * Math.sin(n * 11.3 + 0.4));
  }

  function datXa(s, x) {
    var n = x / s.w;
    return s.h * (s.F0 + 0.03 * Math.sin(n * 3.3 + 2.1) + 0.012 * Math.sin(n * 8.7) + 0.006 * Math.sin(n * 19 + 1));
  }

  /** 1 ở ngoài khối chữ, 0 ở giữa khối chữ (mềm ở mép). */
  function ngoaiChu(s, x, y) {
    var dx = Math.abs(x - s.w * 0.5) / (s.w * (s.portrait ? 0.42 : 0.3));
    var dy = Math.abs(y - s.h * 0.5) / (s.h * (s.portrait ? 0.22 : 0.28));
    return E.smooth((Math.max(dx, dy) - 0.8) / 0.4);
  }

  /** Lớp nền tĩnh: trời teal-đen + dải ngân hà + sao + quầng chân trời + đồi xa. */
  function buildNen(s) {
    var w = s.w;
    var h = s.h;
    var rand = s.rand;
    var P = s.portrait;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var troi = g.createLinearGradient(0, 0, 0, h);
    troi.addColorStop(0, '#020a0d');
    troi.addColorStop(0.45, '#04171a');
    troi.addColorStop(0.75, '#08261f');
    troi.addColorStop(1, '#0b3027');
    g.fillStyle = troi;
    g.fillRect(0, 0, w, h);

    // dải bụi ngân hà xanh ngọc chéo trên cao (dựng ở độ phân giải thấp rồi phóng — mềm sẵn)
    var NW = 220;
    var NH = Math.max(40, Math.round(NW * h / w));
    var nb = E.makeCanvas(NW, NH);
    var gn = nb.getContext('2d');
    var img = gn.createImageData(NW, NH);
    var d = img.data;
    var i;
    var j;
    function tamDai(xn) { return P ? 0.06 + xn * 0.2 : 0.06 + xn * 0.3; }
    for (j = 0; j < NH; j++) {
      var yn = j / (NH - 1);
      for (i = 0; i < NW; i++) {
        var xn = i / (NW - 1);
        var kc = (yn - tamDai(xn)) / (P ? 0.09 : 0.13);
        var vung = Math.exp(-kc * kc);
        if (vung < 0.02) continue;
        var n = fbm(xn * 5, yn * 5 * h / w * (P ? 0.6 : 1), 41);
        var dens = Math.max(0, (n - 0.36) / 0.4) * vung;
        var toi = fbm(xn * 9 + 3, yn * 9, 77);
        dens *= 1 - 0.65 * Math.max(0, (toi - 0.55) / 0.2);
        if (dens <= 0) continue;
        var p = (j * NW + i) * 4;
        var lam = fbm(xn * 3, yn * 3, 5);
        // xanh ngọc ↔ xanh lam lục, chỗ đặc ngả chút vàng lục ấm
        d[p] = 26 + lam * 30 + dens * 40;
        d[p + 1] = 104 + lam * 30 + dens * 44;
        d[p + 2] = 112 + (1 - lam) * 40;
        d[p + 3] = Math.min(1, dens * 0.6) * 255;
      }
    }
    gn.putImageData(img, 0, 0);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.55;
    g.drawImage(nb, 0, 0, w, h);
    g.globalAlpha = 1;

    // sao tĩnh: thưa khắp trời + dày theo dải ngân hà, mờ dần về chân trời
    var so = Math.round(2400 * (0.55 + s.density * 0.75));
    for (i = 0; i < so; i++) {
      var x = rand() * w;
      var y;
      if (rand() < 0.45) {
        y = (tamDai(x / w) + (rand() + rand() + rand() - 1.5) * (P ? 0.07 : 0.1)) * h;
      } else {
        y = Math.pow(rand(), 1.25) * h * 0.86;
      }
      if (y < 0 || y > h * 0.9) continue;
      var cao = 1 - y / (h * 0.9);
      var m = Math.pow(rand(), 4);
      var a = Math.min(1, (0.08 + m * 1.0) * (0.3 + 0.7 * cao));
      var mau = rand() < 0.22 ? '255, 236, 196' : rand() < 0.4 ? '200, 255, 236' : '244, 252, 250';
      g.fillStyle = 'rgba(' + mau + ', ' + a.toFixed(3) + ')';
      var r = m > 0.5 ? 2 : 1;
      g.fillRect(Math.floor(x), Math.floor(y), r, r);
    }
    g.globalCompositeOperation = 'source-over';

    // quầng sáng lục nhạt sát chân trời
    g.save();
    g.translate(w * 0.5, h * (P ? 0.9 : 0.86));
    g.scale(1, 0.3);
    var qu = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h) * 0.75);
    qu.addColorStop(0, 'rgba(70, 160, 130, .30)');
    qu.addColorStop(0.45, 'rgba(50, 130, 110, .12)');
    qu.addColorStop(1, 'rgba(50, 130, 110, 0)');
    g.fillStyle = qu;
    g.fillRect(-w * 2, -h * 3, w * 4, h * 6);
    g.restore();

    // đồi xa
    g.beginPath();
    g.moveTo(0, h);
    for (var xx = 0; xx <= w + 4; xx += 4) g.lineTo(xx, datXa(s, xx));
    g.lineTo(w, h);
    g.closePath();
    var dg = g.createLinearGradient(0, h * (s.F0 - 0.05), 0, h);
    dg.addColorStop(0, '#07201b');
    dg.addColorStop(1, '#030d0b');
    g.fillStyle = dg;
    g.fill();
    // viền sáng mảnh trên sống đồi xa
    g.beginPath();
    for (xx = 0; xx <= w + 4; xx += 4) {
      if (xx === 0) g.moveTo(xx, datXa(s, xx));
      else g.lineTo(xx, datXa(s, xx));
    }
    g.strokeStyle = 'rgba(120, 210, 180, .14)';
    g.lineWidth = Math.max(1, s.u * 0.12);
    g.stroke();
    return c;
  }

  /** Lớp tiền cảnh: đồi gần + cỏ lá + lá bồ công anh răng cưa ở gốc hai cụm; cỏ bắt ánh vàng của hoa. */
  function buildTruoc(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var rand = s.rand;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var MAU = '#020907';
    g.fillStyle = MAU;
    g.beginPath();
    g.moveTo(0, h);
    for (var x = 0; x <= w + 4; x += 4) g.lineTo(x, datGan(s, x));
    g.lineTo(w, h);
    g.closePath();
    g.fill();
    // cỏ: lá nhọn mảnh, cao hơn ở hai góc (chỗ hoa mọc)
    var buoc = Math.max(1.5, u * 0.32);
    for (x = -u; x < w + u; x += buoc * (0.5 + rand())) {
      var gy = datGan(s, x) + u * 0.4;
      var goc = Math.abs(x / w - 0.5) * 2;
      var cao = u * (0.5 + Math.pow(rand(), 1.6) * (1.2 + goc * 2.6));
      var ng = (rand() - 0.5) * cao * 0.9;
      var bw = Math.max(0.8, u * (0.08 + rand() * 0.1));
      g.beginPath();
      g.moveTo(x - bw, gy);
      g.quadraticCurveTo(x + ng * 0.3, gy - cao * 0.6, x + ng, gy - cao);
      g.quadraticCurveTo(x + ng * 0.25 + bw * 0.3, gy - cao * 0.55, x + bw, gy);
      g.closePath();
      g.fill();
    }
    // lá bồ công anh (răng cưa) ở gốc từng cây
    for (var k = 0; k < s.hoa.length; k++) {
      var H = s.hoa[k];
      var soLa = 3 + Math.floor(rand() * 3);
      for (var l = 0; l < soLa; l++) {
        var huong = (l % 2 ? 1 : -1) * (0.75 + rand() * 0.55);
        var dai = u * (2.2 + rand() * 2.2) * (H.R / (u * 3.4));
        var rong = dai * 0.1;
        g.save();
        g.translate(H.bx + (rand() - 0.5) * u * 0.6, H.by - u * 0.3);
        g.rotate(-Math.PI / 2 + huong * 1.2);
        // lá thuôn, mép có ba thuỳ nhỏ cong ngược về gốc (kiểu lá bồ công anh), uốn võng nhẹ
        var vong = dai * 0.1 * (huong > 0 ? 1 : -1);
        g.beginPath();
        g.moveTo(0, 0);
        var rang = 3;
        for (var z = 0; z < rang; z++) {
          var a0 = (z + 0.15) / rang;
          var a1 = (z + 1) / rang;
          var w0 = rong * Math.sin(a0 * Math.PI * 0.9 + 0.15);
          g.quadraticCurveTo(dai * (a0 + 0.12), -w0 * 0.45 + vong * a0 * a0, dai * (a1 - 0.08), -w0 * 1.25 + vong * a1 * a1);
          g.lineTo(dai * (a1 - 0.02), -w0 * 0.5 + vong * a1 * a1);
        }
        g.quadraticCurveTo(dai * 1.02, vong, dai * 1.06, vong);
        for (z = rang - 1; z >= 0; z--) {
          var b0 = (z + 0.15) / rang;
          var b1 = (z + 1) / rang;
          var w1 = rong * Math.sin(b0 * Math.PI * 0.9 + 0.15);
          g.lineTo(dai * (b1 - 0.08), w1 * 1.25 + vong * b1 * b1);
          g.quadraticCurveTo(dai * (b0 + 0.12), w1 * 0.45 + vong * b0 * b0, dai * b0, w1 * 0.3 + vong * b0 * b0);
        }
        g.closePath();
        g.fill();
        g.restore();
      }
    }
    // ánh vàng ấm của hoa phả lên ngọn cỏ (chỉ tô lên phần đã có hình — source-atop)
    g.globalCompositeOperation = 'source-atop';
    for (k = 0; k < s.cum.length; k++) {
      var C = s.cum[k];
      var q = g.createRadialGradient(C.x, C.y, 0, C.x, C.y, C.r);
      q.addColorStop(0, 'rgba(90, 80, 44, .3)');
      q.addColorStop(0.5, 'rgba(50, 60, 38, .1)');
      q.addColorStop(1, 'rgba(40, 60, 40, 0)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
    }
    // viền sáng lục rất nhẹ trên mép đồi
    var vg = g.createLinearGradient(0, h * (s.G0 - 0.06), 0, h * (s.G0 + 0.03));
    vg.addColorStop(0, 'rgba(40, 90, 70, .5)');
    vg.addColorStop(1, 'rgba(40, 90, 70, 0)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    // quầng sáng ấm toả trên mặt cỏ quanh hai cụm
    g.globalCompositeOperation = 'lighter';
    for (k = 0; k < s.cum.length; k++) {
      var C2 = s.cum[k];
      var q2 = g.createRadialGradient(C2.x, C2.y, 0, C2.x, C2.y, C2.r * 1.1);
      q2.addColorStop(0, 'rgba(255, 210, 130, .07)');
      q2.addColorStop(1, 'rgba(255, 210, 130, 0)');
      g.fillStyle = q2;
      g.fillRect(0, 0, w, h);
    }
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  /** Sprite một hạt tơ bay: chùm tơ ô dù xoè lên + cuống mảnh + hạt nhỏ ở dưới; tâm sprite = tâm chùm tơ. */
  function buildHat(Rs) {
    Rs = Math.max(6, Math.round(Rs));
    var c = E.makeCanvas(Rs * 2, Rs * 2);
    var g = c.getContext('2d');
    var halo = g.createRadialGradient(Rs, Rs, 0, Rs, Rs, Rs);
    halo.addColorStop(0, 'rgba(255, 226, 160, .32)');
    halo.addColorStop(0.18, 'rgba(255, 214, 140, .12)');
    halo.addColorStop(0.5, 'rgba(255, 200, 120, .06)');
    halo.addColorStop(1, 'rgba(255, 200, 120, 0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, Rs * 2, Rs * 2);
    g.lineCap = 'round';
    // cuống mảnh xuống hạt
    g.strokeStyle = 'rgba(255, 240, 210, .55)';
    g.lineWidth = Math.max(0.7, Rs * 0.035);
    g.beginPath();
    g.moveTo(Rs, Rs);
    g.lineTo(Rs, Rs + Rs * 0.62);
    g.stroke();
    g.fillStyle = 'rgba(255, 210, 140, .9)';
    g.beginPath();
    g.ellipse(Rs, Rs + Rs * 0.68, Rs * 0.035, Rs * 0.09, 0, 0, TAU);
    g.fill();
    // chùm tơ ô dù
    var soTia = 15;
    g.lineWidth = Math.max(0.6, Rs * 0.028);
    for (var i = 0; i < soTia; i++) {
      var a = -Math.PI + 0.3 + (Math.PI - 0.6) * i / (soTia - 1);
      var dai = Rs * (0.46 + 0.1 * Math.sin(i * 2.7));
      g.strokeStyle = 'rgba(255, 248, 232, .78)';
      g.beginPath();
      g.moveTo(Rs, Rs);
      g.quadraticCurveTo(Rs + Math.cos(a) * dai * 0.55, Rs + Math.sin(a) * dai * 0.45 - dai * 0.08,
        Rs + Math.cos(a) * dai, Rs + Math.sin(a) * dai);
      g.stroke();
      g.fillStyle = 'rgba(255, 252, 240, .9)';
      g.beginPath();
      g.arc(Rs + Math.cos(a) * dai, Rs + Math.sin(a) * dai, Math.max(0.5, Rs * 0.03), 0, TAU);
      g.fill();
    }
    var nhan = g.createRadialGradient(Rs, Rs, 0, Rs, Rs, Rs * 0.16);
    nhan.addColorStop(0, 'rgba(255, 255, 245, 1)');
    nhan.addColorStop(0.5, 'rgba(255, 226, 160, .7)');
    nhan.addColorStop(1, 'rgba(255, 210, 140, 0)');
    g.fillStyle = nhan;
    g.fillRect(0, 0, Rs * 2, Rs * 2);
    return c;
  }

  /** Sao lấp lánh: lõi sáng + quầng + bốn tia mảnh. */
  function buildSao(R, mau) {
    R = Math.max(4, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R * 0.6);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.15, 'rgba(' + mau + ', .6)');
    q.addColorStop(0.5, 'rgba(' + mau + ', .12)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(' + mau + ', 0)');
      lg.addColorStop(0.5, 'rgba(255, 255, 250, .8)');
      lg.addColorStop(1, 'rgba(' + mau + ', 0)');
      g.fillStyle = lg;
      var mong = Math.max(0.6, R * 0.035);
      g.fillRect(R - d[0] * R - d[1] * mong, R - d[1] * R - d[0] * mong,
        d[0] * R * 2 + d[1] * mong * 2, d[1] * R * 2 + d[0] * mong * 2);
    });
    return c;
  }

  /** Ba dòng gió của mốc thứ g (đếm từ đầu): chiều, độ cao đầu/cuối, sóng lượn, vòng xoáy lộn nhào. */
  function dongGio(s, g) {
    if (s.dong[g]) return s.dong[g];
    var dir = g % 2 ? 1 : -1;
    var P = s.portrait;
    var h = s.h;
    var CF = P ? [[0.86, 0.22], [0.8, 0.5], [0.9, 0.7]] : [[0.8, 0.2], [0.7, 0.44], [0.86, 0.66]];
    var arr = [];
    for (var k = 0; k < 3; k++) {
      var r = function (n) { return E.hash2(g * 31 + k * 7 + 3, n); };
      arr.push({
        dir: dir,
        y0: h * (CF[k][0] + (r(1) - 0.5) * 0.05),
        y1: h * (CF[k][1] + (r(2) - 0.5) * 0.1),
        A: h * (0.02 + r(3) * 0.03),
        f: 3 + r(4) * 4,
        ph: r(5) * TAU,
        pl: 0.2 + k * 0.2 + (r(6) - 0.5) * 0.14,
        pw: 0.17 + r(7) * 0.06,
        Rl: 0   // bản đầu có vòng lộn nhào — bị chê lạ, bỏ
      });
    }
    s.dong[g] = arr;
    return arr;
  }

  /** Toạ độ trên dòng gió tại tham số p (0 = mép đón gió, 1 = mép xuôi gió). Ghi vào o. */
  function theoDong(s, st, p, o) {
    var b = E.smooth((p - st.pl) / st.pw);
    var th = TAU * b;
    var x = st.dir > 0 ? p * s.w : s.w - p * s.w;
    o.x = x + st.dir * st.Rl * Math.sin(th);
    o.y = st.y0 + (st.y1 - st.y0) * p + st.A * Math.sin(p * st.f + st.ph) - st.Rl * (1 - Math.cos(th));
  }

  /**
   * Đường bay của một hạt bị thổi (ab giây sau khi rời hoa), ghi vào o; trả về độ "lên tới trời" 0..1.
   * Bezier bậc hai: đầu sợi → điểm kéo ngang giữa khung (xuôi gió) → một chỗ trên vùng trời TRÊN khối chữ;
   * tốc độ giảm dần (ease-out) nên hạt lướt qua vùng chữ nhanh (~0,2–0,9 s sau mốc) rồi lượn chậm trên cao,
   * xoáy vòng nhỏ + trôi xuôi gió như một dải ngân hà.
   */
  function quyDao(s, dir, sd, sx, sy, gx, gy, ab, o) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var P = s.portrait;
    var tx = (dir > 0 ? 0.04 + 0.92 * sd.tx : 0.96 - 0.92 * sd.tx) * w;
    var ty = h * (P ? -0.02 + sd.ty * 0.26 : -0.03 + sd.ty * 0.23);
    var kx = sx + (tx - sx) * 0.45 + dir * w * 0.14;
    var ky = h * (P ? 0.5 + sd.cy * 0.22 : 0.44 + sd.cy * 0.26);
    var x1 = Math.min(1, ab / LEN_TROI);
    var e = 1 - Math.pow(1 - x1, 2.4);
    var m = 1 - e;
    var x = m * m * sx + 2 * m * e * kx + e * e * tx;
    var y = m * m * sy + 2 * m * e * ky + e * e * ty;
    // bung toả khỏi quả cầu theo hướng sợi lúc vừa rời hoa
    var bung = E.smooth(ab / 0.22) * m * m;
    x += gx * bung;
    y += gy * bung;
    // trên trời: trôi xuôi gió, xoáy vòng, bay lên từ từ
    var sau = Math.max(0, ab - LEN_TROI * 0.7);
    var kk = E.smooth(sau / 1.2);
    var xo = sd.xoay * ab + sd.pha;
    o.x = x + dir * u * (2 + sd.tx * 4) * sau + Math.cos(xo) * u * 2.6 * kk;
    o.y = y + Math.sin(xo) * u * 2.2 * kk - u * (2.4 + sd.cy * 4) * sau * (1 + sau * 0.6);
    return e;
  }

  /** Sợi tơ: giá trị tại τ của đoạn bắt đầu bằng lần bị thổi ở R (lúc đó đang mọc tới V), bắt đầu mọc lại ở G. */
  function doanTo(R, V, G, tau) {
    var phai = V * (1 - E.clamp01((tau - R) / NHA));
    var moc = E.smooth((tau - G) / LON);
    return phai > moc ? phai : moc;
  }

  E.define('bo-cong-anh', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var P = s.portrait;
      var day = 0.55 + s.density * 0.75;
      var i;
      var k;
      s.G0 = P ? 0.945 : 0.935;
      s.F0 = P ? 0.895 : 0.86;
      s.dong = {};

      /* Hoa: [x gốc, y đầu hoa, bán kính đầu (theo u), độ nghiêng thân]. Ngang: hai cụm hai góc dưới, đầu hoa
         ở ngoài |x−0.5w| < 0.3w. Dọc: chữ chiếm gần hết bề ngang nên đầu hoa nằm dưới 0.76h. */
      var DS = P ? [
        [0.1, 0.785, 3.7, 0.02], [0.24, 0.845, 3.0, -0.03], [0.035, 0.87, 2.5, 0.01], [0.33, 0.895, 2.1, 0.03],
        [0.9, 0.775, 3.9, -0.02], [0.77, 0.835, 3.1, 0.03], [0.965, 0.865, 2.5, -0.01], [0.665, 0.9, 2.1, -0.03]
      ] : [
        [0.06, 0.6, 4.3, 0.012], [0.125, 0.71, 3.5, 0.02], [0.03, 0.8, 2.9, -0.01], [0.17, 0.82, 2.5, 0.025],
        [0.945, 0.585, 4.5, -0.015], [0.88, 0.69, 3.4, -0.02], [0.975, 0.79, 2.8, 0.01], [0.835, 0.83, 2.5, -0.025]
      ];
      var soSoi = Math.round(36 + 20 * Math.min(1.6, day));
      s.hoa = [];
      for (k = 0; k < DS.length; k++) {
        var bx = DS[k][0] * w;
        var by = datGan(s, bx) + u * 0.8;
        var hy = DS[k][1] * h;
        var R = DS[k][2] * u * (P ? 1.35 : 1);
        var hx = bx + DS[k][3] * w;
        var soi = [];
        for (i = 0; i < soSoi; i++) {
          var len = 0.48 + 0.52 * Math.sqrt(rand());
          soi.push({
            goc: (i + rand() * 0.8) / soSoi * TAU,
            len: len,
            lop: len > 0.8 ? 1 : 0,
            rj: rand(),         // lệch giây bị thổi
            gj: rand(),         // lệch giây mọc lại
            chon: rand(),       // gió yếu (burst < 1) thì chỉ hạt chon < burst bị thổi
            tx: rand(),                 // chỗ dừng trên trời (ngang)
            ty: rand(),                 // chỗ dừng trên trời (cao)
            cy: rand(),                 // điểm kéo giữa khung (cao)
            xoay: (rand() < 0.5 ? -1 : 1) * (0.7 + rand() * 1.4),
            pha: rand() * TAU,
            doi: 1.8 + rand() * 1.6,    // tản mờ sau chừng ấy giây
            sao: rand() < 0.5 ? 0.5 + rand() * 0.5 : 0,   // hạt loé sao trên trời
            co: 0.55 + rand() * 0.45
          });
        }
        s.hoa.push({
          bx: bx, by: by, hx: hx, hy: hy, L: by - hy, lech: hx - bx, R: R,
          pha: rand() * TAU, sp: 0.5 + rand() * 0.35, pha2: rand() * TAU, soi: soi,
          trai: bx < w * 0.5
        });
      }
      // hai quầng cụm (cho cỏ bắt ánh)
      s.cum = P ? [{ x: w * 0.18, y: h * 0.93, r: w * 0.3 }, { x: w * 0.82, y: h * 0.93, r: w * 0.3 }]
        : [{ x: w * 0.09, y: h * 0.92, r: w * 0.16 }, { x: w * 0.91, y: h * 0.92, r: w * 0.16 }];

      s.nen = buildNen(s);
      s.truoc = buildTruoc(s);

      // hạt lơ lửng lúc yên: mỗi khe một chu kỳ, mỗi chu kỳ rời một hoa bay lên
      var khe = [];
      for (i = 0; i < Math.round(13 * day); i++) {
        khe.push({ P: 8 + rand() * 6, lech: rand() * 14, pha: rand() * TAU, lac: 0.6 + rand() * 0.6, co: 0.6 + rand() * 0.4 });
      }
      s.khe = khe;

      // sao lớn lấp lánh — tránh khối chữ và chân trời
      var lon = [];
      var thu = 0;
      while (lon.length < (P ? 30 : 42) && thu++ < 3000) {
        var x = rand() * w;
        var y = Math.pow(rand(), 1.3) * h * (P ? 0.72 : 0.68);
        if (ngoaiChu(s, x, y) < 0.95) continue;
        lon.push({ x: x, y: y, pha: rand() * TAU, sp: 0.5 + rand() * 1.3, r: 0.3 + rand() * 0.7, mau: rand() < 0.5 ? 0 : 1 });
      }
      s.lon = lon;
      var Rf = Math.max(8, Math.round(u * 2));
      s.saoSpr = [buildSao(Rf, '255, 226, 170'), buildSao(Rf, '190, 255, 230')];

      s.hatSpr = buildHat(u * 2.6);
      s.dau = E.glow(Math.max(3, u * 0.55), [[0, 'rgba(255, 252, 238, 1)'], [0.3, 'rgba(255, 232, 170, .55)'], [1, 'rgba(255, 210, 140, 0)']]);
      s.nhuy = E.glow(Math.max(4, u * 1.1), [[0, 'rgba(255, 246, 214, 1)'], [0.3, 'rgba(255, 210, 120, .6)'], [1, 'rgba(255, 190, 100, 0)']]);
      s.quang = E.glow(Math.max(8, u * 6), [[0, 'rgba(255, 214, 140, .32)'], [0.35, 'rgba(255, 200, 120, .12)'], [1, 'rgba(255, 190, 110, 0)']]);

      // mảng phẳng chứa hạt bay mỗi khung (dùng lại, không cấp phát mới mỗi khung)
      s.bayN = 0;
      s.bay = new Float32Array(6 * (s.hoa.length * soSoi * 8 + 16));
      s.o = { x: 0, y: 0 };
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var k;
      var cx = w / 2;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var bk = Math.min(1, s.burst);
      var o = s.o;
      var bay = s.bay;
      var nb = 0;

      ctx.drawImage(s.nen, 0, 0);

      // mốc còn hiệu lực + dòng gió của nó
      var moc = [];
      for (i = 0; i < drops.length; i++) {
        var gg = goc + i + 1;
        moc.push({ t: drops[i], g: gg, dir: gg % 2 ? 1 : -1, dong: dongGio(s, gg) });
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      /* ── sao lớn lấp lánh ── */
      for (i = 0; i < s.lon.length; i++) {
        var st = s.lon[i];
        var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
        var nhon = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp * 0.41 + st.pha * 2), 12);
        var sc = st.r * (0.4 + nh * 0.4 + nhon * 0.55);
        var spr = s.saoSpr[st.mau];
        var Rr = spr.width / 2 * sc;
        ctx.globalAlpha = Math.min(1, 0.22 + nh * 0.5 + nhon * 0.4);
        ctx.drawImage(spr, st.x - Rr, st.y - Rr, Rr * 2, Rr * 2);
      }

      /* ── hoa: vị trí đầu hoa (đung đưa + ngả rạp theo gió) ── */
      var hoa = s.hoa;
      var dauX = [];
      var dauY = [];
      var lac = [];
      for (k = 0; k < hoa.length; k++) {
        var H = hoa[k];
        var th = 0.045 * Math.sin(t * H.sp + H.pha) + 0.025 * Math.sin(t * H.sp * 2.3 + H.pha2);
        for (i = 0; i < moc.length; i++) {
          var q = t - moc[i].t;
          if (q <= 0 || q > GIO) continue;
          var ph = moc[i].dir > 0 ? H.hx / w : 1 - H.hx / w;
          var tf = TRE + ph * FRONT;
          // rạp mạnh lúc gió giật, giữ cong ~1 s rồi thẳng lại êm trong lúc hoa mọc lại
          var env = E.smooth((q - tf + 0.12) / 0.25) * (1 - E.smooth((q - tf - 0.7) / 1.7));
          var giat = E.smooth((q - tf + 0.12) / 0.2) * (1 - E.smooth((q - tf - 0.05) / 0.5));
          th += moc[i].dir * bk * (env * (0.26 + 0.05 * Math.sin(t * 9 + H.pha)) + giat * 0.14);
        }
        var cs = Math.cos(th);
        var sn = Math.sin(th);
        dauX.push(H.bx + H.lech * cs + H.L * sn);
        dauY.push(H.by + H.lech * sn - H.L * cs);
        lac.push(th);
      }

      /* ── hạt lơ lửng lúc yên (sau hoa về chiều sâu nhưng vẽ trước cho gọn: cùng lớp lighter) ── */
      var spH = s.hatSpr;
      var Rh = spH.width / 2;
      for (i = 0; i < s.khe.length; i++) {
        var kh = s.khe[i];
        var n = Math.floor((t + kh.lech) / kh.P);
        var ts = n * kh.P - kh.lech;
        var a = t - ts;
        var hh = Math.floor(E.hash2(i * 17 + 5, n) * hoa.length);
        var Hh = hoa[hh];
        var gx = Hh.hx + Math.cos(E.hash2(i, n) * TAU) * Hh.R * 0.7;
        var gy = Hh.hy + Math.sin(E.hash2(i, n) * TAU) * Hh.R * 0.7;
        var ra = Hh.trai ? -1 : 1;
        var x = gx + ra * u * (0.25 + E.hash2(i, n + 99) * 0.9) * a + Math.sin(a * kh.lac + kh.pha) * u * 2.2;
        var y = gy - h * (0.045 + E.hash2(i + 50, n) * 0.025) * a - u * 0.6 * a * a * 0.05;
        var al = E.smooth(a / 1.2) * (1 - E.smooth((a - kh.P + 2.4) / 2.2));
        // gió tới khi hạt đang bay: cuốn theo chiều gió, phai hẳn trong đời của hạt
        for (k = 0; k < moc.length; k++) {
          var dt = moc[k].t;
          if (dt <= ts || dt > ts + kh.P) continue;
          var qq = t - dt;
          if (qq <= 0) break;
          var cuon = E.smooth((qq - TRE) / 2.2);
          x += moc[k].dir * w * 0.9 * cuon * cuon;
          y -= h * 0.12 * cuon;
          al *= 1 - E.smooth((qq - 0.3) / 1.3);
          break;
        }
        al *= (0.15 + 0.85 * ngoaiChu(s, x, y)) * (0.75 + 0.25 * Math.sin(t * 3.1 + kh.pha));
        if (al < 0.02) continue;
        var nghi = 0.25 * Math.sin(a * kh.lac * 1.3 + kh.pha);
        var c1 = Math.cos(nghi) * kh.co;
        var s1 = Math.sin(nghi) * kh.co;
        ctx.globalAlpha = Math.min(1, al);
        ctx.setTransform(c1, s1, -s1, c1, x, y);
        ctx.drawImage(spH, -Rh, -Rh);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      /* ── cuống hoa ── */
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.lineCap = 'round';
      for (k = 0; k < hoa.length; k++) {
        var Hs = hoa[k];
        var cs2 = Math.cos(lac[k] * 0.4);
        var sn2 = Math.sin(lac[k] * 0.4);
        var kx = Hs.bx + Hs.lech * 0.25 * cs2 + Hs.L * 0.55 * sn2;
        var ky = Hs.by + Hs.lech * 0.25 * sn2 - Hs.L * 0.55 * cs2;
        ctx.beginPath();
        ctx.moveTo(Hs.bx, Hs.by);
        ctx.quadraticCurveTo(kx, ky, dauX[k], dauY[k]);
        ctx.strokeStyle = 'rgba(150, 196, 150, .5)';
        ctx.lineWidth = Math.max(1, u * 0.16 * (Hs.R / (u * 3.5)));
        ctx.stroke();
      }

      /* ── quả cầu tơ ── */
      ctx.globalCompositeOperation = 'lighter';
      var spD = s.dau;
      var Rd = spD.width / 2;
      for (k = 0; k < hoa.length; k++) {
        var Hd = hoa[k];
        var R = Hd.R;
        var X = dauX[k];
        var Y = dauY[k];
        var soi = Hd.soi;
        var day = 0;
        var loe = 0;   // quả cầu bừng sáng lúc bị thổi tung
        var GR = [];
        for (i = 0; i < soi.length; i++) {
          var sd = soi[i];
          // chuỗi các lần bị thổi của sợi này (xem ⚠️ ở đầu tệp)
          var segR = -1;
          var segV = 1;
          var segG = 0;
          var Rtruoc = -1e9;
          for (var m = 0; m < moc.length; m++) {
            var M = moc[m];
            if (sd.chon >= bk) continue;
            var phs = M.dir > 0 ? Hd.hx / w : 1 - Hd.hx / w;
            var Rm = M.t + TRE + phs * FRONT + sd.rj * 0.14;
            if (Rm < Rtruoc + 0.05) Rm = Rtruoc + 0.05;
            Rtruoc = Rm;
            if (Rm > t) break;
            var vrel = segR < 0 ? 1 : doanTo(segR, segV, segG, Rm);
            var ab = t - Rm;
            if (ab < BAY && vrel > 0.02) {
              // hạt bay của lần thổi này
              var gocS = sd.goc + lac[k];
              var cgs = Math.cos(gocS);
              var sgs = Math.sin(gocS);
              var sx0 = X + cgs * R * sd.len;
              var sy0 = Y + sgs * R * sd.len;
              var len = quyDao(s, M.dir, sd, sx0, sy0, cgs * R * 1.6, sgs * R * 1.6 - R * 0.6, ab, o);
              var fx = o.x;
              var fy = o.y;
              var fa = vrel * E.smooth(ab / NHA) * (1 - E.smooth((ab - sd.doi) / 1.2));
              loe += vrel * Math.exp(-((ab - 0.08) / 0.16) * ((ab - 0.08) / 0.16));
              if (fa > 0.02 && nb < bay.length - 6) {
                var lap2 = 0.5 + 0.5 * Math.sin(t * (3 + Math.abs(sd.xoay) * 2) + sd.pha * 3);
                bay[nb++] = fx;
                bay[nb++] = fy;
                bay[nb++] = fa * (0.45 + 0.55 * ngoaiChu(s, fx, fy)) * (0.7 + 0.3 * lap2);
                bay[nb++] = M.dir * (0.5 + 0.3 * Math.sin(ab * 2.2 + sd.pha)) * E.smooth(ab / 0.4);
                bay[nb++] = sd.co * (1 - 0.4 * len);
                bay[nb++] = sd.sao * len * Math.pow(lap2, 6);
              }
            }
            segR = Rm;
            segV = vrel;
            segG = Rm + MOC_LAI + sd.gj * MOC_LECH;
          }
          var gr = segR < 0 ? 1 : doanTo(segR, segV, segG, t);
          GR.push(gr);
          day += gr;
        }
        var du = day / soi.length;
        // quầng ấm sau quả cầu + nhuỵ
        var spQ = s.quang;
        var Rq = R * 1.9;
        ctx.globalAlpha = 0.35 + 0.65 * du;
        ctx.drawImage(spQ, X - Rq, Y - Rq, Rq * 2, Rq * 2);
        loe = Math.min(1, loe / soi.length * 1.6);
        if (loe > 0.01) {
          var Rl2 = R * 3.4;
          ctx.globalAlpha = loe;
          ctx.drawImage(spQ, X - Rl2, Y - Rl2, Rl2 * 2, Rl2 * 2);
        }
        var Rn = s.nhuy.width / 2 * (R / (u * 3.5));
        ctx.globalAlpha = 0.85;
        ctx.drawImage(s.nhuy, X - Rn, Y - Rn, Rn * 2, Rn * 2);
        // sợi tơ: hai lớp sâu (lớp sau ngắn + mờ), mỗi lớp một path
        for (var lp = 0; lp < 2; lp++) {
          ctx.beginPath();
          for (i = 0; i < soi.length; i++) {
            var sv = soi[i];
            if (sv.lop !== lp || GR[i] < 0.01) continue;
            var ga = sv.goc + lac[k];
            var cg = Math.cos(ga);
            var sg = Math.sin(ga);
            var L1 = R * sv.len * GR[i];
            var r0 = R * 0.1;
            ctx.moveTo(X + cg * r0, Y + sg * r0);
            var ex = X + cg * Math.max(r0, L1);
            var ey = Y + sg * Math.max(r0, L1);
            ctx.lineTo(ex, ey);
            // chùm ô dù nhỏ ở đầu sợi (xoè ra khi sợi đã gần dài hết)
            var ft = R * 0.16 * E.smooth((GR[i] - 0.55) / 0.45);
            if (ft > 0.3) {
              for (var z = -2; z <= 2; z++) {
                var az = ga + z * 0.32;
                ctx.moveTo(ex, ey);
                ctx.lineTo(ex + Math.cos(az) * ft, ey + Math.sin(az) * ft);
              }
            }
          }
          ctx.globalAlpha = lp ? 0.62 : 0.34;
          ctx.strokeStyle = 'rgba(255, 246, 226, 1)';
          ctx.lineWidth = Math.max(0.6, u * (lp ? 0.06 : 0.045));
          ctx.stroke();
        }
        // đốm sáng đầu sợi
        for (i = 0; i < soi.length; i++) {
          var sw = soi[i];
          var hien = E.smooth((GR[i] - 0.5) / 0.5);
          if (hien < 0.02) continue;
          var gb = sw.goc + lac[k];
          var Lb = R * sw.len * GR[i];
          var tx = X + Math.cos(gb) * Lb;
          var ty = Y + Math.sin(gb) * Lb;
          var lap = 0.75 + 0.25 * Math.sin(t * (1.5 + sw.xoay * 0.4) + sw.pha);
          ctx.globalAlpha = hien * (sw.lop ? 0.9 : 0.5) * lap;
          var rd = Rd * (sw.lop ? 1 : 0.7) * (R / (u * 3.5) * 0.5 + 0.5);
          ctx.drawImage(spD, tx - rd, ty - rd, rd * 2, rd * 2);
        }
      }

      ctx.restore();

      /* ── tiền cảnh: đồi gần + cỏ + lá (che gốc cuống) ── */
      ctx.drawImage(s.truoc, 0, 0);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      /* ── vệt gió: dải sáng mờ cong chạy trên ba dòng, đầu vệt = mặt gió ── */
      for (var mi = 0; mi < moc.length; mi++) {
        var Mg = moc[mi];
        var qg = t - Mg.t;
        if (qg <= 0 || qg > GIO) continue;
        var envg = E.smooth(qg / 0.25) * (1 - E.smooth((qg - 0.7) / 0.9)) * bk;
        if (envg < 0.01) continue;
        var pf = qg / VET * 1.3 - 0.05;
        for (k = 0; k < 3; k++) {
          var sg2 = Mg.dong[k];
          var pDau = Math.min(1.15, pf - k * 0.06);
          var pDuoi = Math.max(-0.15, pDau - 0.6);
          if (pDau <= pDuoi + 0.02) continue;
          for (var vi = 0; vi < 2; vi++) {
            var lechV = (vi ? 1 : -1) * h * (0.018 + k * 0.006);
            ctx.beginPath();
            var x0 = 0;
            var y0 = 0;
            for (var b = 0; b <= 36; b++) {
              var pb = pDuoi + (pDau - pDuoi) * b / 36;
              theoDong(s, sg2, pb, o);
              var yb = o.y + lechV + Math.sin(pb * 9 + vi * 2 + k) * h * 0.008;
              if (b === 0) {
                ctx.moveTo(o.x, yb);
                x0 = o.x;
                y0 = yb;
              } else ctx.lineTo(o.x, yb);
            }
            var lgv = ctx.createLinearGradient(x0, y0, o.x, yb);
            lgv.addColorStop(0, 'rgba(200, 245, 225, 0)');
            lgv.addColorStop(0.75, 'rgba(220, 248, 230, .5)');
            lgv.addColorStop(1, 'rgba(255, 244, 214, 0)');
            ctx.strokeStyle = lgv;
            ctx.globalAlpha = envg * 0.13;
            ctx.lineWidth = u * 1.8;
            ctx.stroke();
            ctx.globalAlpha = envg * 0.22;
            ctx.lineWidth = u * 0.45;
            ctx.stroke();
            ctx.globalAlpha = envg * 0.4;
            ctx.lineWidth = Math.max(0.8, u * 0.08);
            ctx.stroke();
          }
        }
      }

      /* ── hạt bị gió cuốn ── */
      for (i = 0; i < nb; i += 6) {
        var ba = bay[i + 2];
        var gq = bay[i + 3];
        var co = bay[i + 4];
        var c2 = Math.cos(gq) * co;
        var s2 = Math.sin(gq) * co;
        ctx.globalAlpha = Math.min(1, ba);
        ctx.setTransform(c2, s2, -s2, c2, bay[i], bay[i + 1]);
        ctx.drawImage(spH, -Rh, -Rh);
        // hạt loé sao trên trời (dải ngân hà hạt tơ)
        if (bay[i + 5] > 0.03) {
          var Rs2 = s.saoSpr[0].width / 2 * 0.55;
          ctx.globalAlpha = Math.min(1, ba * bay[i + 5] * 1.4);
          ctx.drawImage(s.saoSpr[0], -Rs2, -Rs2 - Rh * 0.0, Rs2 * 2, Rs2 * 2);
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.restore();

      /* ── nệm tối sau chữ + tối bốn góc (nhẹ, để hoa ở góc dưới vẫn sáng) ── */
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(2, 10, 12, .5)');
      nem.addColorStop(0.6, 'rgba(2, 10, 12, .2)');
      nem.addColorStop(1, 'rgba(2, 10, 12, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.4, cx, h * 0.5, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(1, 6, 7, 0)');
      vig.addColorStop(1, 'rgba(1, 6, 7, .38)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
