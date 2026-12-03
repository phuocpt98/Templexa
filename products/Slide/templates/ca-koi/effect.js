/*
 * Mẫu cưới "Đôi Cá Koi" (ca-koi) — đợt 4.
 *
 * Tông: nhìn TỪ TRÊN XUỐNG mặt hồ nước ngọc bích thẫm. Đáy hồ sỏi mờ, vân nắng (caustics) gợn trôi trên đáy và trên
 * lưng cá, lá sen xanh có gân xoè ôm các góc/mép, hoa sen + nụ hồng, vài cánh sen trôi. ĐÔI CÁ KOI (kohaku đỏ-trắng
 * và ogon vàng kim) bơi lượn vòng quanh khối chữ theo một quỹ đạo "vuông bo" (siêu elip) nằm NGOÀI vùng chữ, đan
 * qua nhau như đuổi nhau; thân uốn theo đường bơi, đuôi và vây ngực phất mềm; thỉnh thoảng chạm mặt nước tạo gợn
 * tròn. Vài cá nhỏ mờ bơi xa ở mép (dưới lá sen). Chữ trắng; nệm tối (2, 14, 14) — CSS lo phần chính.
 *
 * CHUYỂN CẢNH = XOÁY NƯỚC CÁ KOI: đôi koi cùng một đàn koi khác (từ ngoài khung lao vào) bơi vút nhanh dần thành vòng
 * xoáy quanh tâm màn, kéo cả mặt hồ xoắn ốc: lá sen, hoa, cánh hoa bị cuốn trọn MỘT vòng elip (bán kính trong quay
 * trước — xoắn theo bán kính), vân nắng bị xoắn theo vành, bọt trắng và các cánh tay xoáy sáng xoay quanh phễu tối.
 * Xoáy lắng xuống, từ tâm toả ra VÒNG GỢN SÓNG lớn — sau mặt sóng là SẮC HỒ MỚI (ngọc bích → lam đêm có đèn lồng
 * phản chiếu → hổ phách hoàng hôn, xoay vòng); đàn koi lạ bơi toả ra ngoài khung, đôi koi về lại quỹ đạo.
 * Nhịp gốc (q = giây sau mốc, nhịp 1.4 s; CHAM = 1.5 dời mốc): cá tăng tốc 0–0.3, xoáy đỉnh 0.3–0.7, xoáy tắt hẳn
 * ở 1.0 (giữa màn sạch), sóng sắc mới toả 0.72 → 2.07, đàn koi lạ ra khỏi khung trước 1.8.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` (video xuất ra phải giống hệt màn chiếu). Không Math.random trong draw.
 * ⚠️ Lá sen / vân nắng / đôi koi quay ĐÚNG số nguyên vòng mỗi lần xoáy (2π, 1 vòng quỹ đạo, nhịp đuôi 4 vòng) — nên
 *    mốc rời danh sách hay rơi khỏi 8 mốc gần nhất cũng không làm gì nhảy chỗ, và bố cục lúc yên luôn như thiết kế.
 * ⚠️ Vân nắng xoắn theo vành = cắt thành 10 vành tròn, mỗi vành xoay một góc. Mọi vành cùng về 2π lúc kết thúc nên
 *    đường nối giữa các vành biến mất khi yên. Chỉ vẽ theo vành lúc có xoáy (nặng gấp ~10 lần).
 * ⚠️ Sóng sắc mới của các mốc là các vòng tròn ĐỒNG TÂM, mốc sau luôn nhỏ hơn mốc trước → mỗi sắc chiếm một vành
 *    khuyên; lớp cộng sáng (vân nắng) và lớp nhân màu (ánh trời) phải vẽ đúng vành của nó, không vẽ chồng.
 * ⚠️ Lớp ánh trời (multiply) phủ cả đáy hồ — màu đáy của sắc đêm / hổ phách đã chọn sẵn tính tới lớp này.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;      // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc)
  var XOAY = 1.15;     // đôi koi bơi thêm đúng 1 vòng quỹ đạo trong quãng này
  var XLA = 1.3;       // lá sen / cánh hoa quay trọn 2π trong quãng này (vành trong đi trước)
  var LAN0 = 0.72;     // sóng sắc mới bắt đầu toả từ tâm
  var LAN = 1.35;      // ... và phủ hết khung sau chừng ấy giây
  var VET = 2.3;       // sau quãng này mốc không còn vẽ gì
  var NB = 16;         // số đốt thân cá
  var NF = 8;          // số khung vân nắng vẽ sẵn (vòng lặp)

  /* Ba sắc hồ. nen = [sâu, giữa, sáng] (đáy hồ); soi = màu sỏi; cau = màu vân nắng; ca = độ đậm vân nắng;
     mu = màu nhân (ánh trời phủ lên lá, cá, đáy) hoặc null. */
  var SAC = [
    { nen: [[2, 20, 22], [6, 50, 50], [20, 92, 84]], soi: [110, 160, 140], cau: [185, 255, 232], ca: 0.21, mu: null, quang: [120, 230, 200, 0.12] },
    { nen: [[4, 10, 34], [12, 30, 74], [30, 66, 128]], soi: [100, 120, 170], cau: [150, 196, 255], ca: 0.16, mu: 'rgb(132, 150, 214)', quang: [170, 200, 255, 0.1] },
    { nen: [[2, 12, 18], [6, 34, 42], [40, 70, 64]], soi: [150, 160, 140], cau: [255, 192, 96], ca: 0.24, mu: null, quang: [255, 130, 40, 0.6] }
  ];

  /* Kiểu cá. than = màu thân; dom = [vị trí dọc thân 0..1, lệch ngang −1..1, bán kính dọc, bán kính ngang (theo L), màu];
     vay = màu vây 'r, g, b'. */
  var KIEU = [
    { ten: 'kohaku', than: '#f6f0e6', vay: '255, 246, 238', dom: [
      [0.1, 0, 0.07, 0.062, '#d8301c'], [0.33, 0.25, 0.1, 0.06, '#d8301c'], [0.42, -0.35, 0.08, 0.05, '#d33a1e'],
      [0.6, 0.12, 0.09, 0.055, '#d8301c'], [0.76, -0.1, 0.05, 0.035, '#cf3a22']] },
    { ten: 'ogon', than: '#f2b23a', vay: '255, 214, 130', dom: [
      [0.08, 0, 0.06, 0.05, '#ffe7a8'], [0.45, 0, 0.16, 0.03, '#ffd36a'], [0.7, 0, 0.08, 0.025, '#e88f22']] },
    { ten: 'showa', than: '#1d1d22', vay: '235, 225, 220', dom: [
      [0.12, 0.1, 0.07, 0.06, '#d63a20'], [0.36, -0.3, 0.09, 0.05, '#f2ede4'], [0.5, 0.3, 0.1, 0.055, '#d63a20'],
      [0.68, -0.2, 0.07, 0.04, '#f2ede4']] },
    { ten: 'cam', than: '#ef7a2a', vay: '255, 200, 150', dom: [
      [0.3, 0.3, 0.08, 0.04, '#fbe6d0'], [0.55, -0.25, 0.07, 0.04, '#fbe6d0']] },
    { ten: 'bachkim', than: '#e6ebee', vay: '240, 246, 250', dom: [
      [0.45, 0, 0.2, 0.025, '#b9c6cf']] },
    { ten: 'sanke', than: '#f5efe6', vay: '255, 246, 238', dom: [
      [0.25, 0.1, 0.09, 0.06, '#d8301c'], [0.5, -0.2, 0.08, 0.05, '#d8301c'], [0.4, 0.45, 0.03, 0.025, '#1a1a1e'],
      [0.62, 0.35, 0.025, 0.02, '#1a1a1e'], [0.7, -0.4, 0.03, 0.02, '#1a1a1e']] }
  ];

  function sgnpow(v, p) {
    return v < 0 ? -Math.pow(-v, p) : Math.pow(v, p);
  }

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

  function rgb(c, a) {
    return 'rgba(' + Math.round(c[0]) + ', ' + Math.round(c[1]) + ', ' + Math.round(c[2]) + ', ' + (a === undefined ? 1 : a) + ')';
  }

  /* ── Lớp tĩnh ──────────────────────────────────────────────────────────────────────────────────────────────────── */

  /** Đáy hồ một sắc: mảng sâu/nông theo nhiễu, nắng chếch góc trên trái, sỏi mờ chìm dưới làn nước. */
  function dungNen(W, H, sac, u, rand) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var BW = 160;
    var BH = Math.max(40, Math.round(BW * H / W));
    var nho = E.makeCanvas(BW, BH);
    var gn = nho.getContext('2d');
    var img = gn.createImageData(BW, BH);
    var d = img.data;
    var n0 = sac.nen[0];
    var n1 = sac.nen[1];
    var n2 = sac.nen[2];
    for (var j = 0; j < BH; j++) {
      for (var i = 0; i < BW; i++) {
        var x = i / BW;
        var y = j / BH;
        var n = fbm(x * 3.2, y * 3.2 * BH / BW, 5);
        var dx = x - 0.28;
        var dy = (y - 0.22) * BH / BW;
        var nang = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * 1.25);
        var v = Math.max(0, Math.min(1, n * 0.85 + nang * 0.5 - 0.12));
        var p = (j * BW + i) * 4;
        for (var k = 0; k < 3; k++) {
          d[p + k] = v < 0.5 ? n0[k] + (n1[k] - n0[k]) * v * 2 : n1[k] + (n2[k] - n1[k]) * (v - 0.5) * 2;
        }
        d[p + 3] = 255;
      }
    }
    gn.putImageData(img, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(nho, 0, 0, W, H);
    // ánh trời phản chiếu loang trên mặt nước (góc trên phải)
    var qg = g.createRadialGradient(W * 0.78, H * 0.18, 0, W * 0.78, H * 0.18, Math.max(W, H) * 0.85);
    qg.addColorStop(0, rgb(sac.quang, sac.quang[3]));
    qg.addColorStop(0.5, rgb(sac.quang, sac.quang[3] * 0.35));
    qg.addColorStop(1, rgb(sac.quang, 0));
    g.fillStyle = qg;
    g.fillRect(0, 0, W, H);

    // sỏi: vẽ ở nửa độ phân giải rồi phóng lên cho mềm như nhìn qua nước
    var SW = Math.ceil(W / 2);
    var SH = Math.ceil(H / 2);
    var soi = E.makeCanvas(SW, SH);
    var gs = soi.getContext('2d');
    var so = Math.round(W * H / (u * u) * 0.9);
    for (var s = 0; s < so; s++) {
      var px = rand() * SW;
      var py = rand() * SH;
      var r = (0.18 + Math.pow(rand(), 2) * 0.55) * u;
      var ro = r * (0.6 + rand() * 0.35);
      var goc = rand() * Math.PI;
      gs.fillStyle = 'rgba(0, 0, 0, ' + (0.03 + rand() * 0.05).toFixed(3) + ')';
      gs.beginPath();
      gs.ellipse(px + r * 0.18, py + r * 0.22, r, ro, goc, 0, TAU);
      gs.fill();
      var sang = 0.6 + rand() * 0.5;
      gs.fillStyle = rgb([sac.soi[0] * sang, sac.soi[1] * sang, sac.soi[2] * sang], (0.03 + rand() * 0.06).toFixed(3));
      gs.beginPath();
      gs.ellipse(px, py, r, ro, goc, 0, TAU);
      gs.fill();
    }
    g.drawImage(soi, 0, 0, W, H);
    // làn nước phủ lên sỏi (sỏi chìm), mép khung sâu hơn
    g.fillStyle = rgb(sac.nen[1], 0.3);
    g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(W * 0.45, H * 0.42, Math.min(W, H) * 0.25, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    vg.addColorStop(0, rgb(sac.nen[0], 0));
    vg.addColorStop(1, rgb(sac.nen[0], 0.6));
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Mặt nạ vân nắng: NF khung Voronoi có hạt nhân đi vòng tròn (khung cuối nối khung đầu), sáng ở đường ranh ô. */
  function dungCau(D, rand) {
    var CW = Math.ceil(D / 3);
    var G = 15;
    var cs = CW / G;
    var hat = [];
    for (var i = 0; i < G * G; i++) hat.push([0.2 + rand() * 0.6, 0.2 + rand() * 0.6, rand() * TAU, 0.18 + rand() * 0.14]);
    var mod = new Float32Array(CW * CW);
    var WX = new Float32Array(CW * CW);
    var WY = new Float32Array(CW * CW);
    for (var y0 = 0; y0 < CW; y0++) {
      for (var x0 = 0; x0 < CW; x0++) {
        var o0 = y0 * CW + x0;
        mod[o0] = 0.12 + 0.88 * Math.min(1, Math.max(0, fbm(x0 / CW * 3, y0 / CW * 3, 41) * 2 - 0.55));
        WX[o0] = x0 + (vnoise(x0 / cs * 0.55, y0 / cs * 0.55, 3) - 0.5) * cs * 1.1;
        WY[o0] = y0 + (vnoise(x0 / cs * 0.55, y0 / cs * 0.55, 9) - 0.5) * cs * 1.1;
      }
    }
    var khung = [];
    for (var f = 0; f < NF; f++) {
      var hx = new Float32Array(G * G);
      var hy = new Float32Array(G * G);
      for (var k = 0; k < G * G; k++) {
        var h = hat[k];
        var a = h[2] + TAU * f / NF;
        hx[k] = ((k % G) + h[0]) * cs + Math.cos(a) * h[3] * cs;
        hy[k] = (Math.floor(k / G) + h[1]) * cs + Math.sin(a) * h[3] * cs;
      }
      var c = E.makeCanvas(CW, CW);
      var g = c.getContext('2d');
      var img = g.createImageData(CW, CW);
      var d = img.data;
      for (var y = 0; y < CW; y++) {
        for (var x = 0; x < CW; x++) {
          var wx = WX[y * CW + x];
          var wy = WY[y * CW + x];
          var ci = Math.floor(wx / cs);
          var cj = Math.floor(wy / cs);
          var f1 = 1e9;
          var f2 = 1e9;
          for (var oj = -1; oj <= 1; oj++) {
            var jj = cj + oj;
            if (jj < 0 || jj >= G) continue;
            for (var oi = -1; oi <= 1; oi++) {
              var ii = ci + oi;
              if (ii < 0 || ii >= G) continue;
              var q = jj * G + ii;
              var ex = hx[q] - wx;
              var ey = hy[q] - wy;
              var dd = Math.sqrt(ex * ex + ey * ey);
              if (dd < f1) {
                f2 = f1;
                f1 = dd;
              } else if (dd < f2) f2 = dd;
            }
          }
          var gap = f2 - f1;
          var v = Math.exp(-gap / (cs * 0.045)) + 0.14 * Math.exp(-gap / (cs * 0.2));
          var p = (y * CW + x) * 4;
          d[p] = d[p + 1] = d[p + 2] = 255;
          d[p + 3] = Math.min(255, v * mod[y * CW + x] * 230);
        }
      }
      g.putImageData(img, 0, 0);
      khung.push(c);
    }
    return khung;
  }

  function nhuomCau(mat, mau) {
    var c = E.makeCanvas(mat.width, mat.height);
    var g = c.getContext('2d');
    g.drawImage(mat, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = rgb(mau);
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  /** Lá sen nhìn từ trên: tròn có khía chữ V, gân xoè từ tâm, viền sáng, vài giọt nước; bóng mềm đổ xuống đáy. */
  function dungLa(R, mau, rand) {
    var S = Math.ceil(R * 2.6);
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var o = S / 2;
    var bg = g.createRadialGradient(o + R * 0.12, o + R * 0.18, R * 0.6, o + R * 0.12, o + R * 0.18, R * 1.2);
    bg.addColorStop(0, 'rgba(0, 6, 8, .5)');
    bg.addColorStop(1, 'rgba(0, 6, 8, 0)');
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    var kh = 0.14;
    var pha = rand() * TAU;
    function vien() {
      g.beginPath();
      g.moveTo(o, o);
      for (var a = kh; a <= TAU - kh + 1e-6; a += 0.03) {
        var r = R * (1 + 0.022 * Math.sin(a * 7 + pha) + 0.012 * Math.sin(a * 15 + pha * 2));
        g.lineTo(o + Math.cos(a) * r, o + Math.sin(a) * r);
      }
      g.closePath();
    }
    vien();
    var lg = g.createRadialGradient(o - R * 0.25, o - R * 0.3, R * 0.05, o, o, R * 1.05);
    lg.addColorStop(0, mau[0]);
    lg.addColorStop(0.6, mau[1]);
    lg.addColorStop(1, mau[2]);
    g.fillStyle = lg;
    g.fill();
    g.save();
    vien();
    g.clip();
    // gân xoè
    g.lineCap = 'round';
    for (var v = 0; v < 19; v++) {
      var av = kh + (v + 0.5) / 19 * (TAU - 2 * kh);
      g.strokeStyle = 'rgba(205, 240, 170, .26)';
      g.lineWidth = Math.max(1, R * 0.02);
      g.beginPath();
      g.moveTo(o, o);
      g.quadraticCurveTo(o + Math.cos(av + 0.05) * R * 0.5, o + Math.sin(av + 0.05) * R * 0.5, o + Math.cos(av) * R * 0.95, o + Math.sin(av) * R * 0.95);
      g.stroke();
      g.strokeStyle = 'rgba(10, 50, 30, .18)';
      g.lineWidth = Math.max(1, R * 0.012);
      g.beginPath();
      g.moveTo(o + Math.cos(av + 0.03) * R * 0.08, o + Math.sin(av + 0.03) * R * 0.08);
      g.quadraticCurveTo(o + Math.cos(av + 0.08) * R * 0.5, o + Math.sin(av + 0.08) * R * 0.5, o + Math.cos(av + 0.03) * R * 0.95, o + Math.sin(av + 0.03) * R * 0.95);
      g.stroke();
    }
    // mép lá hơi cong lên, sẫm vành trong
    g.strokeStyle = 'rgba(12, 50, 28, .35)';
    g.lineWidth = R * 0.12;
    vien();
    g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(178, 226, 138, .6)';
    g.lineWidth = Math.max(1, R * 0.028);
    vien();
    g.stroke();
    // tâm lá
    g.fillStyle = 'rgba(210, 236, 160, .55)';
    g.beginPath();
    g.arc(o, o, R * 0.045, 0, TAU);
    g.fill();
    // giọt nước
    for (var k = 0; k < 3; k++) {
      var ga = rand() * TAU;
      var gr = R * (0.3 + rand() * 0.5);
      var gx = o + Math.cos(ga) * gr;
      var gy = o + Math.sin(ga) * gr;
      var rr = R * (0.025 + rand() * 0.025);
      g.fillStyle = 'rgba(10, 40, 20, .35)';
      g.beginPath();
      g.arc(gx + rr * 0.3, gy + rr * 0.4, rr, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(235, 255, 240, .75)';
      g.beginPath();
      g.arc(gx - rr * 0.25, gy - rr * 0.25, rr * 0.45, 0, TAU);
      g.fill();
    }
    return c;
  }

  function canhSen(g, R, dai, rong, mau) {
    var lg = g.createLinearGradient(0, 0, R * dai, 0);
    lg.addColorStop(0, mau[0]);
    lg.addColorStop(0.55, mau[1]);
    lg.addColorStop(1, mau[2]);
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(R * 0.06, 0);
    g.bezierCurveTo(R * dai * 0.3, -rong * R, R * dai * 0.85, -rong * R * 0.8, R * dai, 0);
    g.bezierCurveTo(R * dai * 0.85, rong * R * 0.8, R * dai * 0.3, rong * R, R * 0.06, 0);
    g.fill();
    g.strokeStyle = 'rgba(180, 40, 90, .35)';
    g.lineWidth = Math.max(1, R * 0.014);
    g.stroke();
    g.strokeStyle = 'rgba(255, 240, 246, .35)';
    g.beginPath();
    g.moveTo(R * 0.15, 0);
    g.lineTo(R * dai * 0.85, 0);
    g.stroke();
  }

  /** Hoa sen nở nhìn từ trên: ba tầng cánh hồng, đài sen vàng, nhị toả. */
  function dungHoa(R) {
    var S = Math.ceil(R * 2.7);
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var o = S / 2;
    var bg = g.createRadialGradient(o + R * 0.1, o + R * 0.16, R * 0.4, o + R * 0.1, o + R * 0.16, R * 1.25);
    bg.addColorStop(0, 'rgba(0, 6, 8, .45)');
    bg.addColorStop(1, 'rgba(0, 6, 8, 0)');
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    g.translate(o, o);
    var tang = [[10, 1, 0.34, 0, ['#fff2f4', '#f6aac2', '#dc4a7c']], [9, 0.8, 0.32, 0.35, ['#fff6f6', '#f8b8cc', '#e25a88']],
      [7, 0.56, 0.28, 0.15, ['#fffafa', '#fbc8d6', '#ea7aa0']]];
    tang.forEach(function (tg) {
      for (var p = 0; p < tg[0]; p++) {
        g.save();
        g.rotate((p + tg[3]) / tg[0] * TAU);
        canhSen(g, R, tg[1], tg[2], tg[4]);
        g.restore();
      }
    });
    var dg = g.createRadialGradient(-R * 0.04, -R * 0.04, 0, 0, 0, R * 0.2);
    dg.addColorStop(0, '#f4e690');
    dg.addColorStop(1, '#b8b040');
    g.lineCap = 'round';
    g.strokeStyle = '#ffd75a';
    g.lineWidth = Math.max(1, R * 0.02);
    for (var k = 0; k < 30; k++) {
      var a = k / 30 * TAU;
      g.beginPath();
      g.moveTo(Math.cos(a) * R * 0.17, Math.sin(a) * R * 0.17);
      g.lineTo(Math.cos(a + 0.08) * R * 0.28, Math.sin(a + 0.08) * R * 0.28);
      g.stroke();
    }
    g.fillStyle = dg;
    g.beginPath();
    g.arc(0, 0, R * 0.18, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(120, 110, 30, .7)';
    for (var m = 0; m < 7; m++) {
      var am = m / 7 * TAU;
      var rm = m === 6 ? 0 : R * 0.09;
      g.beginPath();
      g.arc(m === 6 ? 0 : Math.cos(am) * rm, m === 6 ? 0 : Math.sin(am) * rm, R * 0.025, 0, TAU);
      g.fill();
    }
    return c;
  }

  /** Nụ sen: búp hồng thon nằm nghiêng trên mặt nước, đài xanh ở gốc. */
  function dungNu(R) {
    var S = Math.ceil(R * 2.4);
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var o = S / 2;
    g.translate(o - R * 0.5, o);
    g.fillStyle = 'rgba(0, 6, 8, .3)';
    g.beginPath();
    g.ellipse(R * 0.55, R * 0.14, R * 0.6, R * 0.3, 0, 0, TAU);
    g.fill();
    canhSen(g, R, 1.15, 0.36, ['#f8c4d4', '#ef8cae', '#d23a6e']);
    g.save();
    g.rotate(0.22);
    canhSen(g, R * 0.95, 1.05, 0.22, ['#fde0e8', '#f4a2bc', '#de5486']);
    g.restore();
    g.fillStyle = '#3f8a44';
    g.beginPath();
    g.ellipse(R * 0.12, 0, R * 0.16, R * 0.2, 0, 0, TAU);
    g.fill();
    return c;
  }

  function dungCanh(R) {
    var c = E.makeCanvas(R * 2.2, R * 1.2);
    var g = c.getContext('2d');
    g.translate(R * 0.05, R * 0.6);
    canhSen(g, R, 1.9, 0.42, ['#fde4ec', '#f6a6c0', '#e06690']);
    return c;
  }

  /** Quỹ đạo "vuông bo" (siêu elip) lấy mẫu đều theo độ dài cung — cá bơi đều tốc, thân cách đốt đều. */
  function dungQuyDao(A, B, n) {
    var M = 1440;
    var xs = [];
    var ys = [];
    var cum = [0];
    for (var i = 0; i <= M; i++) {
      var th = i / M * TAU;
      xs.push(A * sgnpow(Math.cos(th), 2 / n));
      ys.push(B * sgnpow(Math.sin(th), 2 / n));
      if (i) cum.push(cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]));
    }
    var P = cum[M];
    var K = 720;
    var X = new Float32Array(K);
    var Y = new Float32Array(K);
    var j = 0;
    for (var k = 0; k < K; k++) {
      var L = k / K * P;
      while (cum[j + 1] < L) j++;
      var f = (L - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]);
      X[k] = xs[j] + (xs[j + 1] - xs[j]) * f;
      Y[k] = ys[j] + (ys[j + 1] - ys[j]) * f;
    }
    return { X: X, Y: Y, P: P, K: K };
  }

  var tmp = { x: 0, y: 0 };
  function diem(qd, s, out) {
    s -= Math.floor(s);
    var f = s * qd.K;
    var i = Math.floor(f);
    var r = f - i;
    var i2 = (i + 1) % qd.K;
    out.x = qd.X[i] + (qd.X[i2] - qd.X[i]) * r;
    out.y = qd.Y[i] + (qd.Y[i2] - qd.Y[i]) * r;
    return out;
  }

  /* ── Cá ─────────────────────────────────────────────────────────────────────────────────────────────────────────── */

  var PX = new Float32Array(NB + 1);
  var PY = new Float32Array(NB + 1);
  var NX = new Float32Array(NB + 1);
  var NY = new Float32Array(NB + 1);
  var WJ = new Float32Array(NB + 1);

  function doRong(v) {
    if (v < 0.17) return 0.5 + 0.5 * Math.sin(v / 0.17 * Math.PI / 2);
    if (v < 0.38) return 1;
    return 1 - Math.pow((v - 0.38) / 0.62, 1.25) * 0.88;
  }

  /** Dựng các đốt thân: đầu ở sHead trên quỹ đạo phóng sc; thân nối đuôi theo đường bơi, uốn sóng ngang. */
  function dungThan(s, qd, sHead, dir, sc, L, weave, wph, ph) {
    var ds = L / NB / (qd.P * sc);
    var j;
    for (j = 0; j <= NB; j++) {
      var sj = sHead - dir * j * ds;
      diem(qd, sj, tmp);
      PX[j] = s.cx + tmp.x * sc;
      PY[j] = s.cy + tmp.y * sc;
      WJ[j] = sj;
    }
    for (j = 0; j <= NB; j++) {
      var a = j > 0 ? j - 1 : 0;
      var b = j < NB ? j + 1 : NB;
      var tx = PX[a] - PX[b];
      var ty = PY[a] - PY[b];
      var l = Math.hypot(tx, ty) || 1;
      NX[j] = -ty / l;
      NY[j] = tx / l;
    }
    for (j = 0; j <= NB; j++) {
      var v = j / NB;
      var lech = weave * L * 0.32 * Math.sin(TAU * 6 * WJ[j] + wph) +
        L * 0.05 * Math.sin(ph - j * 0.5) * (0.12 + Math.pow(v, 1.4));
      PX[j] += NX[j] * lech;
      PY[j] += NY[j] * lech;
    }
    // pháp tuyến lại theo thân đã uốn; bề rộng từng đốt
    for (j = 0; j <= NB; j++) {
      var a2 = j > 0 ? j - 1 : 0;
      var b2 = j < NB ? j + 1 : NB;
      var tx2 = PX[a2] - PX[b2];
      var ty2 = PY[a2] - PY[b2];
      var l2 = Math.hypot(tx2, ty2) || 1;
      NX[j] = -ty2 / l2;
      NY[j] = tx2 / l2;
      WJ[j] = L * 0.105 * doRong(j / NB);
    }
  }

  function duongThan() {
    var p = new Path2D();
    var tx = NY[0];
    var ty = -NX[0];
    var w0 = WJ[0];
    var mx = PX[0] + tx * w0 * 0.9;
    var my = PY[0] + ty * w0 * 0.9;
    p.moveTo(mx, my);
    p.quadraticCurveTo(PX[0] + NX[0] * w0 + tx * w0 * 0.8, PY[0] + NY[0] * w0 + ty * w0 * 0.8, PX[0] + NX[0] * w0, PY[0] + NY[0] * w0);
    var j;
    for (j = 1; j < NB; j++) {
      var x1 = PX[j] + NX[j] * WJ[j];
      var y1 = PY[j] + NY[j] * WJ[j];
      var x2 = PX[j + 1] + NX[j + 1] * WJ[j + 1];
      var y2 = PY[j + 1] + NY[j + 1] * WJ[j + 1];
      p.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2);
    }
    p.lineTo(PX[NB] - NX[NB] * WJ[NB], PY[NB] - NY[NB] * WJ[NB]);
    for (j = NB - 1; j > 0; j--) {
      var x3 = PX[j] - NX[j] * WJ[j];
      var y3 = PY[j] - NY[j] * WJ[j];
      var x4 = PX[j - 1] - NX[j - 1] * WJ[j - 1];
      var y4 = PY[j - 1] - NY[j - 1] * WJ[j - 1];
      p.quadraticCurveTo(x3, y3, (x3 + x4) / 2, (y3 + y4) / 2);
    }
    p.quadraticCurveTo(PX[0] - NX[0] * w0 + tx * w0 * 0.8, PY[0] - NY[0] * w0 + ty * w0 * 0.8, mx, my);
    p.closePath();
    return p;
  }

  /** Vẽ một con koi từ các đốt đã dựng. ph = pha nhịp đuôi; bong = độ lệch bóng xuống đáy (px). */
  function veCa(ctx, L, K, alpha, ph, bong) {
    if (alpha < 0.01) return;
    var than = duongThan();
    ctx.save();
    ctx.globalAlpha = alpha;
    // bóng trên đáy hồ
    if (bong > 0) {
      ctx.save();
      ctx.translate(bong * 0.55, bong);
      ctx.fillStyle = 'rgba(0, 8, 10, .32)';
      ctx.fill(than);
      ctx.restore();
    }
    // đuôi: hai thuỳ mỏng phất theo nhịp
    var bx = PX[NB];
    var by = PY[NB];
    var hx = PX[NB] - PX[NB - 2];
    var hy = PY[NB] - PY[NB - 2];
    var hl = Math.hypot(hx, hy) || 1;
    hx /= hl;
    hy /= hl;
    var phat = Math.sin(ph - NB * 0.5 - 0.8) * 0.35;
    function quay(x, y, a) {
      var c = Math.cos(a);
      var s = Math.sin(a);
      return [x * c - y * s, x * s + y * c];
    }
    var t1 = quay(hx, hy, 0.5 + phat);
    var t2 = quay(hx, hy, -0.5 + phat);
    var tm = quay(hx, hy, phat * 1.3);
    var dl = L * 0.25;
    ctx.fillStyle = 'rgba(' + K.vay + ', .5)';
    ctx.beginPath();
    ctx.moveTo(bx - hx * L * 0.03, by - hy * L * 0.03);
    ctx.quadraticCurveTo(bx + t1[0] * dl * 0.55, by + t1[1] * dl * 0.55, bx + t1[0] * dl, by + t1[1] * dl);
    ctx.quadraticCurveTo(bx + tm[0] * dl * 0.6, by + tm[1] * dl * 0.6, bx + t2[0] * dl, by + t2[1] * dl);
    ctx.quadraticCurveTo(bx + t2[0] * dl * 0.55, by + t2[1] * dl * 0.55, bx - hx * L * 0.03, by - hy * L * 0.03);
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + K.vay + ', .35)';
    ctx.lineWidth = Math.max(0.6, L * 0.006);
    ctx.beginPath();
    for (var r = -2; r <= 2; r++) {
      var tr = quay(hx, hy, r * 0.22 + phat * (1 + Math.abs(r) * 0.1));
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + tr[0] * dl * 0.85, by + tr[1] * dl * 0.85);
    }
    ctx.stroke();
    // vây ngực: hai quạt mềm, vỗ ngược pha nhau
    var ip = 4;
    for (var sd = -1; sd <= 1; sd += 2) {
      var vx = PX[ip] + NX[ip] * WJ[ip] * 0.75 * sd;
      var vy = PY[ip] + NY[ip] * WJ[ip] * 0.75 * sd;
      var bxx = PX[ip] - PX[ip - 2];
      var byy = PY[ip] - PY[ip - 2];
      var bl = Math.hypot(bxx, byy) || 1;
      var vo = 0.25 * Math.sin(ph * 0.55 + (sd > 0 ? 0 : 1.6));
      var ang = Math.atan2(byy / bl, bxx / bl) - sd * (0.95 + vo);
      var dx = Math.cos(ang);
      var dy = Math.sin(ang);
      var fl = L * 0.17;
      ctx.fillStyle = 'rgba(' + K.vay + ', .55)';
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(vx + dx * fl * 0.6 - dy * fl * 0.35 * sd, vy + dy * fl * 0.6 + dx * fl * 0.35 * sd, vx + dx * fl, vy + dy * fl);
      ctx.quadraticCurveTo(vx + dx * fl * 0.5 + dy * fl * 0.15 * sd, vy + dy * fl * 0.5 - dx * fl * 0.15 * sd, vx, vy);
      ctx.fill();
    }
    // thân
    ctx.fillStyle = K.than;
    ctx.fill(than);
    ctx.save();
    ctx.clip(than);
    for (var k = 0; k < K.dom.length; k++) {
      var dm = K.dom[k];
      var fj = dm[0] * NB;
      var j0 = Math.floor(fj);
      var j1 = Math.min(NB, j0 + 1);
      var fr = fj - j0;
      var cx = PX[j0] + (PX[j1] - PX[j0]) * fr;
      var cy = PY[j0] + (PY[j1] - PY[j0]) * fr;
      var nx = NX[j0];
      var ny = NY[j0];
      var wj = WJ[j0];
      ctx.fillStyle = dm[4];
      ctx.beginPath();
      ctx.ellipse(cx + nx * dm[1] * wj, cy + ny * dm[1] * wj, dm[2] * L, dm[3] * L, Math.atan2(-nx, ny), 0, TAU);
      ctx.fill();
    }
    // tối mép thân (khối tròn), sáng sống lưng
    ctx.strokeStyle = 'rgba(0, 0, 0, .26)';
    ctx.lineWidth = L * 0.05;
    ctx.stroke(than);
    ctx.strokeStyle = 'rgba(255, 255, 255, .2)';
    ctx.lineWidth = L * 0.035;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(PX[1], PY[1]);
    for (var j = 2; j <= NB * 0.7; j++) ctx.lineTo(PX[j], PY[j]);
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

  /* ── Hàm thời gian của một mốc (nhịp gốc) ─────────────────────────────────────────────────────────────────────── */

  function keo(q) { // cá + lá bị kéo vào tâm
    return E.smooth(q / 0.42) * (1 - E.smooth((q - 0.55) / 0.42));
  }
  function xoayManh(q) { // độ mạnh xoáy (bọt, cánh tay sáng, phễu) — tắt hẳn ở 1.0
    return E.smooth(q / 0.3) * (1 - E.smooth((q - 0.62) / 0.38));
  }
  function banKinhSong(s, q) {
    var x = E.clamp01((q - LAN0) / LAN);
    return s.Rmax * (1 - Math.pow(1 - x, 2.2));
  }

  /** Vòng tròn méo mềm (mặt sóng sắc mới): bán kính R gợn theo góc, đổi dần theo q. */
  function vongMeo(g, cx, cy, R, q, seed) {
    g.beginPath();
    for (var k = 0; k <= 96; k++) {
      var a = k / 96 * TAU;
      var r = R * (1 + 0.04 * Math.sin(5 * a + 2.1 * q + seed) + 0.024 * Math.sin(9 * a - 3.3 * q + seed * 2) +
        0.02 * Math.sin(3 * a + 1.3 * q + seed * 3));
      if (k) g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      else g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.closePath();
  }

  E.define('ca-koi', {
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
      s.cx = w / 2;
      s.cy = h / 2;
      s.D = Math.ceil(Math.hypot(w, h) + u * 10);
      s.Rmax = Math.hypot(w, h) / 2 * 1.34; // mép nhoè + gợn méo vẫn phải phủ hết bốn góc
      s.T = E.makeCanvas(W, H);
      s.T2 = E.makeCanvas(W, H);
      s.matTi = 1 / 6;
      s.matNho = E.makeCanvas(W / 6, H / 6);
      s.mat = [];

      s.nen = SAC.map(function (sac) { return dungNen(W, H, sac, u, s.rand); });
      var mat = dungCau(s.D, rand);
      s.cau = SAC.map(function (sac) {
        return mat.map(function (m) { return nhuomCau(m, sac.cau); });
      });

      // quỹ đạo đôi koi — ngoài vùng chữ
      s.L = u * (s.portrait ? 18 : 21);
      s.qd = s.portrait ? dungQuyDao(w * 0.45, h * 0.36, 6) : dungQuyDao(w * 0.385, h * 0.37, 4);

      var RL = Math.round(u * 14);
      s.la = [dungLa(RL, ['#8cc464', '#4f9a48', '#2b6c3c'], rand), dungLa(RL, ['#74b066', '#3a8650', '#1f5a3e'], rand),
        dungLa(RL, ['#9cc86a', '#5a9e44', '#36703a'], rand)];
      s.RL = RL;
      s.hoa = dungHoa(Math.round(u * 6));
      s.nu = dungNu(Math.round(u * 3.2));
      s.canh = dungCanh(Math.max(4, Math.round(u * 1.3)));
      s.bot = E.glow(Math.max(3, u * 0.9), [[0, 'rgba(240, 255, 250, .95)'], [0.4, 'rgba(210, 250, 240, .35)'], [1, 'rgba(200, 245, 235, 0)']]);
      s.den = E.glow(Math.max(4, u * 3), [[0, 'rgba(255, 226, 160, .9)'], [0.22, 'rgba(255, 150, 70, .45)'], [1, 'rgba(255, 90, 40, 0)']]);

      // vật trên mặt hồ: [x, y (phần khung), cỡ (u), loại: 0..2 lá, 3 hoa, 4 nụ]
      var vat = s.portrait ? [
        [0.1, 0.06, 13, 0], [0.38, -0.02, 8, 1], [0.93, 0.11, 12, 2], [1.03, 0.31, 7, 0], [-0.03, 0.24, 8, 1],
        [0.04, 0.8, 9, 2], [0.9, 0.94, 14, 0], [0.6, 1.02, 8, 1], [0.13, 0.98, 11, 0], [1.02, 0.7, 7, 2],
        [0.2, 0.11, 5, 3], [0.81, 0.9, 5.5, 3], [0.04, 0.16, 3.2, 4], [0.95, 0.79, 3.2, 4], [0.66, 0.05, 3, 4]
      ] : [
        [0.06, 0.12, 13, 0], [0.18, -0.02, 9, 1], [-0.01, 0.43, 8, 2], [0.95, 0.08, 11, 2], [0.85, -0.03, 7, 0],
        [1.01, 0.56, 9, 1], [0.92, 0.92, 13, 0], [0.79, 1.03, 8, 2], [0.07, 0.9, 12, 1], [0.23, 1.04, 7, 0],
        [0.6, 1.05, 6, 2], [0.42, -0.05, 6, 0],
        [0.14, 0.21, 5, 3], [0.88, 0.82, 5.5, 3], [0.03, 0.29, 3.2, 4], [0.97, 0.3, 3.2, 4], [0.2, 0.87, 3, 4]
      ];
      s.vat = vat.map(function (v) {
        return { x: v[0] * w, y: v[1] * h, r: v[2] * u, loai: v[3], goc: rand() * TAU, pha: rand() * TAU };
      });
      // cánh sen trôi — ngoài vùng chữ
      var canh = [];
      var thu = 0;
      var zx = s.portrait ? 0.46 : 0.34;
      var zy = s.portrait ? 0.25 : 0.32;
      while (canh.length < Math.round(14 * day) && thu++ < 3000) {
        var x = rand();
        var y = rand();
        if (Math.abs(x - 0.5) < zx && Math.abs(y - 0.5) < zy) continue;
        canh.push({ x: x * w, y: y * h, goc: rand() * TAU, pha: rand() * TAU, sp: 0.15 + rand() * 0.25, to: 0.7 + rand() * 0.5 });
      }
      s.canhTroi = canh;
      // đèn lồng phản chiếu (sắc lam đêm)
      var den = s.portrait ? [[0.2, 0.12], [0.5, 0.07], [0.8, 0.16], [0.15, 0.86], [0.5, 0.92], [0.85, 0.84], [0.04, 0.52], [0.96, 0.44]]
        : [[0.1, 0.38], [0.07, 0.64], [0.9, 0.3], [0.93, 0.6], [0.33, 0.1], [0.69, 0.09], [0.5, 0.93], [0.27, 0.88], [0.76, 0.9]];
      s.denLong = den.map(function (d) { return { x: d[0] * w, y: d[1] * h, pha: rand() * TAU, to: 0.75 + rand() * 0.5 }; });
      // cá nhỏ xa mờ: quỹ đạo phóng to (mép khung), tốc độ, chiều
      s.caXa = [];
      for (i = 0; i < 4; i++) {
        s.caXa.push({ s0: rand(), sc: 1.16 + rand() * 0.12, v: (0.011 + rand() * 0.008) * (i % 2 ? -1 : 1), kieu: [3, 4, 1, 5][i], to: 0.45 + rand() * 0.15 });
      }
      // bọt xoáy (dùng chung cho mọi mốc, lệch pha theo mốc bằng hash2)
      var bot = [];
      for (i = 0; i < Math.round(240 * day); i++) {
        bot.push({ r: 0.08 + Math.pow(rand(), 0.8) * 0.95, a: rand() * TAU, to: rand(), pha: rand() * TAU });
      }
      s.botXoay = bot;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var cx = s.cx;
      var cy = s.cy;
      var i;
      var j;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var B = Math.min(1, s.burst);

      /* ── Các mốc còn chạy ── */
      var act = [];
      for (i = 0; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 > 0 && q0 < VET) act.push({ i: i, q: q0, k: (goc + i + 1) % SAC.length, g: goc + i + 1 });
      }
      // sắc nền: trước mốc sớm nhất mà sóng chưa phủ hết
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < LAN0 + LAN) {
          dau = i;
          break;
        }
      }
      var vung = [{ k: (goc + dau) % SAC.length, r: Infinity }];
      for (i = dau; i < drops.length; i++) {
        var qv = t - drops[i];
        if (qv > LAN0 && qv < LAN0 + LAN) vung.push({ k: (goc + i + 1) % SAC.length, r: banKinhSong(s, qv), q: qv, g: goc + i + 1 });
      }
      /* Mặt nạ sắc mới của từng mốc: đĩa méo, mép NHOÈ rộng (≥ 16% bán kính) — vẽ ở 1/6 độ phân giải rồi phóng lên. */
      for (i = 1; i < vung.length; i++) {
        var Vm = vung[i];
        if (!s.mat[i - 1]) s.mat[i - 1] = E.makeCanvas(w, h);
        var gm = s.matNho.getContext('2d');
        gm.setTransform(1, 0, 0, 1, 0, 0);
        gm.clearRect(0, 0, s.matNho.width, s.matNho.height);
        gm.setTransform(s.matTi, 0, 0, s.matTi, 0, 0);
        var mem = Math.max(Vm.r * 0.16, u * 4);
        for (var b = 0; b <= 8; b++) {
          var rb0 = Vm.r - mem * b / 8;
          if (rb0 <= 0) break;
          gm.fillStyle = b === 8 ? '#fff' : 'rgba(255, 255, 255, .26)';
          vongMeo(gm, cx, cy, rb0, Vm.q, Vm.g);
          gm.fill();
        }
        var gM = s.mat[i - 1].getContext('2d');
        gM.clearRect(0, 0, w, h);
        gM.imageSmoothingQuality = 'high';
        gM.drawImage(s.matNho, 0, 0, w, h);
      }
      /** Vẽ một lớp theo sắc: sắc nền ở ngoài, sắc mới HOÀ dần vào qua mặt nạ nhoè (T = cũ·(1−m) + mới·m),
          rồi đặt T lên khung bằng kiểu hoà `mode`. */
      function veTron(fn, mode) {
        var trong = mode === 'lighter' ? 'lighter' : 'source-over';
        if (vung.length === 1) {
          ctx.save();
          ctx.globalCompositeOperation = mode;
          fn(ctx, vung[0].k);
          ctx.restore();
          return;
        }
        var T = s.T.getContext('2d');
        var T2 = s.T2.getContext('2d');
        T.setTransform(1, 0, 0, 1, 0, 0);
        T.globalAlpha = 1;
        T.globalCompositeOperation = 'source-over';
        T.clearRect(0, 0, w, h);
        T.save();
        T.globalCompositeOperation = trong;
        fn(T, vung[0].k);
        T.restore();
        for (var vi = 1; vi < vung.length; vi++) {
          T2.globalCompositeOperation = 'source-over';
          T2.globalAlpha = 1;
          T2.clearRect(0, 0, w, h);
          T2.save();
          T2.globalCompositeOperation = trong;
          fn(T2, vung[vi].k);
          T2.restore();
          T2.globalCompositeOperation = 'destination-in';
          T2.drawImage(s.mat[vi - 1], 0, 0);
          T2.globalCompositeOperation = 'source-over';
          T.globalCompositeOperation = 'destination-out';
          T.drawImage(s.mat[vi - 1], 0, 0);
          T.globalCompositeOperation = 'lighter';
          T.drawImage(s.T2, 0, 0);
          T.globalCompositeOperation = 'source-over';
        }
        ctx.save();
        ctx.globalCompositeOperation = mode;
        ctx.drawImage(s.T, 0, 0);
        ctx.restore();
      }

      var keoMax = 0;
      var manh = 0;
      for (i = 0; i < act.length; i++) {
        keoMax = Math.max(keoMax, keo(act[i].q));
        manh += xoayManh(act[i].q);
      }
      keoMax *= B;
      manh = Math.min(1, manh) * B;

      /** Góc xoay (rad) của vật ở bán kính chuẩn hoá rho: mỗi mốc cuốn trọn 2π, vành trong đi trước. */
      function gocXoay(rho, dur, tre) {
        var a = 0;
        for (var k = 0; k < act.length; k++) a += TAU * E.smooth((act[k].q - tre * Math.min(rho, 1.4)) / dur);
        return a;
      }
      var coXoay = false;
      for (i = 0; i < act.length; i++) if (act[i].q < XLA + 0.35) coXoay = true;

      /* ── 1. Đáy hồ ── */
      veTron(function (g, k) { g.drawImage(s.nen[k], 0, 0); }, 'source-over');

      /* ── 2. Cá (dưới mặt nước) ── */
      var dichCa = 0;
      var nhip = 0;
      for (i = 0; i < act.length; i++) {
        var ef = E.smooth(act[i].q / XOAY);
        dichCa += ef;
        nhip += 4 * TAU * ef;
      }
      var scCa = 1 - 0.42 * keoMax;
      var phCa = t * 6 + nhip;
      // cá nhỏ xa mờ
      for (i = 0; i < s.caXa.length; i++) {
        var cf = s.caXa[i];
        dungThan(s, s.qd, cf.s0 + cf.v * t + dichCa * (cf.v > 0 ? 1 : -1), cf.v > 0 ? 1 : -1, cf.sc * scCa, s.L * cf.to, 0.25, i * 2, phCa * 0.8 + i);
        veCa(ctx, s.L * cf.to, KIEU[cf.kieu], 0.32, phCa * 0.8 + i, u * 0.5);
      }
      // đàn koi lạ của từng mốc: lao vào từ ngoài khung, xoáy quanh tâm, rồi toả ra
      for (i = 0; i < act.length; i++) {
        var A = act[i];
        if (A.q > 1.85) continue;
        var vao = 1 - E.smooth(A.q / 0.4);
        var ra = E.smooth((A.q - 0.95) / 0.75);
        var env = E.smooth(A.q / 0.22) * (1 - E.smooth((A.q - 1.25) / 0.55)) * B;
        if (env < 0.01) continue;
        for (j = 0; j < 6; j++) {
          var hs = E.hash2(A.g * 7 + 3, j);
          var kk = 0.62 + E.hash2(A.g, j + 11) * 0.6;
          var vong = 1.15 + E.hash2(A.g + 5, j) * 0.7;
          var scD = kk * (1 - 0.4 * keo(A.q)) + vao * 0.9 + ra * 1.1;
          var Ld = s.L * (0.72 + E.hash2(A.g + 9, j) * 0.3);
          var phD = t * 7 + j * 1.7 + 30 * E.smooth(A.q / XOAY);
          dungThan(s, s.qd, j / 6 + hs * 0.08 + vong * E.smooth(A.q / XOAY), 1, scD, Ld, 0.15, j * 1.3, phD);
          veCa(ctx, Ld, KIEU[(j + A.g) % KIEU.length], env * 0.95, phD, u * 0.8);
        }
      }
      // đôi koi: đan qua nhau trên cùng quỹ đạo
      var sChinh = 0.12 + t / 36 + dichCa;
      dungThan(s, s.qd, sChinh - 0.05, 1, scCa, s.L * 0.96, -0.55, 0.6, phCa + 1.3);
      veCa(ctx, s.L * 0.96, KIEU[1], 1, phCa + 1.3, u * 0.9);
      dungThan(s, s.qd, sChinh, 1, scCa, s.L, 0.55, 0.6, phCa);
      veCa(ctx, s.L, KIEU[0], 1, phCa, u * 0.9);

      /* ── 3. Vân nắng (đè lên đáy và lưng cá) — xoắn theo vành khi có xoáy ── */
      var fi = t * 1.1;
      var f0 = Math.floor(fi);
      var fk = fi - f0;
      // ⚠️ Trang thật: khung rAF đầu tiên có thể cho t hơi ÂM (mốc khung sớm hơn lúc dựng hiệu ứng) → f0 = −1 và
      // s.cau[k][−1] = undefined làm drawImage văng lỗi. Ép chỉ số về [0, NF).
      f0 = ((f0 % NF) + NF) % NF;
      var D = s.D;
      var trx = Math.sin(t * 0.07) * u * 3;
      var tr_y = Math.cos(t * 0.053) * u * 2;
      function veCauGoc(g, k, a) {
        var sac = SAC[k];
        g.save();
        g.translate(cx, cy);
        if (a) g.rotate(a);
        g.translate(trx, tr_y);
        g.globalAlpha = sac.ca * (1 - fk) * (1 - 0.45 * manh);
        g.drawImage(s.cau[k][f0 % NF], -D / 2, -D / 2, D, D);
        g.globalAlpha = sac.ca * fk * (1 - 0.45 * manh);
        g.drawImage(s.cau[k][(f0 + 1) % NF], -D / 2, -D / 2, D, D);
        g.restore();
      }
      veTron(function (g, k) {
        if (!coXoay) {
          veCauGoc(g, k, 0);
          return;
        }
        var NR = 10;
        var R0 = D / 2;
        for (var r = 0; r < NR; r++) {
          var ri = R0 * r / NR;
          var ro = R0 * (r + 1) / NR;
          g.save();
          g.beginPath();
          g.arc(cx, cy, ro + 1, 0, TAU);
          if (ri > 0) g.arc(cx, cy, ri, 0, TAU, true);
          g.clip();
          veCauGoc(g, k, gocXoay((ri + ro) / 2 / (Math.min(w, h) / 2), XOAY, 0.22));
          g.restore();
        }
      }, 'lighter');

      /* ── 4. Mặt hồ: lá sen, hoa, cánh hoa — cuốn theo xoáy elip ── */
      var hw = w / 2;
      var hh = h / 2;
      function bienDoi(x, y) {
        var nx = (x - cx) / hw;
        var ny = (y - cy) / hh;
        var rho = Math.sqrt(nx * nx + ny * ny);
        var a = coXoay ? gocXoay(rho, XLA, 0.2) : 0;
        var sc = 1 - 0.3 * keoMax;
        var c = Math.cos(a);
        var sn = Math.sin(a);
        tmp.x = cx + (nx * c - ny * sn) * sc * hw;
        tmp.y = cy + (nx * sn + ny * c) * sc * hh;
        return a;
      }
      for (i = 0; i < s.vat.length; i++) {
        var vt = s.vat[i];
        var ax = bienDoi(vt.x + Math.sin(t * 0.21 + vt.pha) * u * 0.4, vt.y + Math.cos(t * 0.17 + vt.pha) * u * 0.4);
        var spr = vt.loai < 3 ? s.la[vt.loai] : vt.loai === 3 ? s.hoa : s.nu;
        var ref = vt.loai < 3 ? s.RL : vt.loai === 3 ? u * 6 : u * 3.2;
        var k2 = vt.r / ref;
        ctx.save();
        ctx.translate(tmp.x, tmp.y);
        ctx.rotate(vt.goc + ax + Math.sin(t * 0.13 + vt.pha) * 0.05);
        ctx.drawImage(spr, -spr.width / 2 * k2, -spr.height / 2 * k2, spr.width * k2, spr.height * k2);
        ctx.restore();
      }
      for (i = 0; i < s.canhTroi.length; i++) {
        var ct = s.canhTroi[i];
        var ac = bienDoi(ct.x + Math.sin(t * ct.sp + ct.pha) * u * 2.2, ct.y + Math.cos(t * ct.sp * 0.8 + ct.pha) * u * 1.6);
        ctx.save();
        ctx.translate(tmp.x, tmp.y);
        ctx.rotate(ct.goc + ac * 1.2 + Math.sin(t * ct.sp * 0.7 + ct.pha) * 0.6);
        ctx.globalAlpha = 0.92;
        var cw = s.canh.width * ct.to;
        var chh = s.canh.height * ct.to;
        ctx.drawImage(s.canh, -cw / 2, -chh / 2, cw, chh);
        ctx.restore();
      }

      /* ── 5. Ánh trời của từng sắc (nhân màu) + đèn lồng phản chiếu ── */
      var coMu = vung.length > 1 || SAC[vung[0].k].mu;
      if (coMu) {
        veTron(function (g, k) {
          g.fillStyle = SAC[k].mu || '#ffffff';
          g.fillRect(0, 0, w, h);
        }, 'multiply');
      }
      var coDen = false;
      for (i = 0; i < vung.length; i++) if (vung[i].k === 1) coDen = true;
      if (coDen) veTron(function (g, k) {
        if (k !== 1) return;
        var Rd = s.den.width / 2;
        for (var d = 0; d < s.denLong.length; d++) {
          var dl = s.denLong[d];
          var lung = 0.5 + 0.5 * Math.sin(t * 1.3 + dl.pha);
          g.globalAlpha = 0.55 + 0.3 * lung;
          var sx = Rd * dl.to * (0.85 + 0.15 * Math.sin(t * 2.1 + dl.pha * 2));
          var sy = Rd * dl.to * (1.9 + 0.3 * lung);
          g.drawImage(s.den, dl.x - sx, dl.y - sy * 0.6, sx * 2, sy * 2);
          g.globalAlpha = 0.35 + 0.25 * lung;
          g.drawImage(s.den, dl.x - sx * 0.35, dl.y - sy * 0.5 + Math.sin(t * 1.7 + dl.pha) * u * 0.6, sx * 0.7, sy * 0.5);
        }
      }, 'lighter');

      /* ── 6. Xoáy nước: phễu tối, cánh tay sáng xoắn ốc, bọt trắng ── */
      var Rm = Math.min(w, h) / 2;
      if (manh > 0.004) {
        var ph = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rm * 0.75);
        ph.addColorStop(0, 'rgba(0, 10, 12, ' + (0.55 * manh).toFixed(3) + ')');
        ph.addColorStop(0.5, 'rgba(0, 10, 12, ' + (0.25 * manh).toFixed(3) + ')');
        ph.addColorStop(1, 'rgba(0, 10, 12, 0)');
        ctx.fillStyle = ph;
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (i = 0; i < act.length; i++) {
          var Ax = act[i];
          var mi = xoayManh(Ax.q) * B;
          if (mi < 0.004) continue;
          var quayTay = 9 * E.smooth(Ax.q / XOAY) + Ax.g * 1.3;
          var co = 1 - 0.35 * keo(Ax.q);
          // cánh tay xoắn ốc: ba lượt nét (rộng mờ → mảnh sáng)
          var luot = [[u * 2.4, 0.07], [u * 0.9, 0.16], [u * 0.3, 0.42]];
          for (var lu = 0; lu < luot.length; lu++) {
            ctx.lineWidth = luot[lu][0];
            for (var arm = 0; arm < 5; arm++) {
              ctx.beginPath();
              for (var pp = 0; pp <= 26; pp++) {
                var fr = pp / 26;
                var rr = Rm * co * (0.1 + fr * 1.55);
                var aa = quayTay + arm * TAU / 5 - 2.1 * Math.log(rr / (Rm * 0.1));
                var px = cx + Math.cos(aa) * rr;
                var py = cy + Math.sin(aa) * rr;
                if (pp) ctx.lineTo(px, py);
                else ctx.moveTo(px, py);
              }
              ctx.strokeStyle = 'rgba(210, 252, 240, ' + (luot[lu][1] * mi).toFixed(3) + ')';
              ctx.stroke();
            }
          }
          // bọt: vệt ngắn theo dòng xoáy (vị trí ở q và q − 0.05)
          var Rb = s.bot.width / 2;
          for (var nh = 0; nh < 3; nh++) {
            ctx.beginPath();
            for (j = nh; j < s.botXoay.length; j += 3) {
              var bt = s.botXoay[j];
              var r0 = bt.r * Rm * 1.5 * (1 - 0.55 * keo(Ax.q));
              var om = 7 / (0.3 + bt.r);
              var a1 = bt.a + E.hash2(Ax.g, j) * TAU + om * E.smooth(Ax.q / XOAY);
              var a0 = bt.a + E.hash2(Ax.g, j) * TAU + om * E.smooth((Ax.q - 0.05) / XOAY);
              ctx.moveTo(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0);
              ctx.lineTo(cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0);
            }
            ctx.strokeStyle = 'rgba(236, 255, 250, ' + ((0.25 + nh * 0.2) * mi).toFixed(3) + ')';
            ctx.lineWidth = u * (0.14 + nh * 0.1);
            ctx.stroke();
          }
          for (j = 0; j < s.botXoay.length; j += 6) {
            var b2 = s.botXoay[j];
            var r2 = b2.r * Rm * 1.5 * (1 - 0.55 * keo(Ax.q));
            var a2 = b2.a + E.hash2(Ax.g, j) * TAU + 7 / (0.3 + b2.r) * E.smooth(Ax.q / XOAY);
            var rb = Rb * (0.6 + b2.to * 1.2);
            ctx.globalAlpha = mi * (0.4 + 0.5 * b2.to);
            ctx.drawImage(s.bot, cx + Math.cos(a2) * r2 - rb, cy + Math.sin(a2) * r2 - rb, rb * 2, rb * 2);
          }
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      }

      /* ── 7. Vòng gợn sóng mang sắc mới + gợn khi cá chạm mặt nước ── */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < act.length; i++) {
        var Aq = act[i];
        if (Aq.q <= LAN0) continue;
        var x = E.clamp01((Aq.q - LAN0) / LAN);
        var R = banKinhSong(s, Aq.q);
        var am = E.smooth((Aq.q - LAN0) / 0.14) * (1 - E.smooth((x - 0.72) / 0.28)) * (0.6 + 0.4 * E.smooth(R / (Rm * 0.8))) * B;
        if (am < 0.004) continue;
        var mc = SAC[Aq.k].cau;
        var mx = [(mc[0] + 235) / 2, (mc[1] + 255) / 2, (mc[2] + 250) / 2];
        // mép màu mới: một nét gợn mảnh, mờ, méo theo mặt sóng (không phải viền trắng)
        if (R > 4) {
          ctx.lineWidth = Math.max(1, u * 0.16);
          vongMeo(ctx, cx, cy, R * 0.97, Aq.q, Aq.g);
          ctx.strokeStyle = rgb(mx, (0.3 * am).toFixed(3));
          ctx.stroke();
          ctx.lineWidth = u * 1.6;
          ctx.strokeStyle = rgb(mc, (0.07 * am).toFixed(3));
          ctx.stroke();
        }
        // gợn chạy TRƯỚC mép màu + vài gợn mờ phía sau
        ctx.lineWidth = Math.max(1, u * 0.12);
        var buoc = u * 3 + R * 0.06;
        var vongs = [[1, 0.22], [2, 0.13], [3, 0.07], [-1.5, 0.12], [-3, 0.06]];
        for (j = 0; j < vongs.length; j++) {
          var rv = R * 0.97 + buoc * vongs[j][0];
          if (rv < 3) continue;
          vongMeo(ctx, cx, cy, rv, Aq.q * 1.1 + j, Aq.g + j * 0.7);
          ctx.strokeStyle = rgb(mx, (vongs[j][1] * am).toFixed(3));
          ctx.stroke();
        }
      }
      // gợn tròn khi đôi koi ngoi lên chạm mặt nước
      ctx.lineWidth = Math.max(1, u * 0.12);
      for (var m = 0; m < 2; m++) {
        var CK = 7.3;
        var lech = m * 3.1;
        var slot = Math.floor((t + lech) / CK);
        for (var sl = slot - 1; sl <= slot; sl++) {
          var te = sl * CK - lech + 0.8 + E.hash2(sl, m + 40) * 3;
          var tuoi = t - te;
          if (tuoi < 0 || tuoi > 2.6) continue;
          var dte = 0;
          var kte = 0;
          for (j = 0; j < drops.length; j++) {
            if (te > drops[j]) {
              dte += E.smooth((te - drops[j]) / XOAY);
              kte = Math.max(kte, keo(te - drops[j]));
            }
          }
          diem(s.qd, 0.12 + te / 36 + dte - m * 0.05, tmp);
          var sct = 1 - 0.42 * kte * B;
          var gx = cx + tmp.x * sct;
          var gy = cy + tmp.y * sct;
          var ag = Math.pow(1 - tuoi / 2.6, 1.5) * E.smooth(tuoi / 0.15) * 0.4;
          for (var rg = 0; rg < 3; rg++) {
            var rgr = u * (1.2 + Math.max(0, tuoi - rg * 0.28) * 8);
            ctx.strokeStyle = 'rgba(225, 255, 248, ' + (ag * (1 - rg * 0.28)).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(gx, gy, rgr, 0, TAU);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      /* ── 8. Nệm tối nhẹ sau chữ + tối bốn góc ── */
      var nem = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.38);
      nem.addColorStop(0, 'rgba(2, 14, 14, .3)');
      nem.addColorStop(0.6, 'rgba(2, 14, 14, .12)');
      nem.addColorStop(1, 'rgba(2, 14, 14, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.38, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(1, 8, 10, 0)');
      vig.addColorStop(1, 'rgba(1, 8, 10, .45)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
