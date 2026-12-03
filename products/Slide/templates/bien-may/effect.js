/*
 * Mẫu cưới "Biển Mây Bình Minh" (bien-may) — đợt 4 (2026-10-28):
 * "Biển mây bồng bềnh dưới đỉnh núi; đổi cảnh, sóng mây trùm qua rồi rẽ lối nắng."
 *
 * Tông: RẠNG ĐÔNG trên đỉnh núi kiểu săn mây Tà Xùa / Lảo Thẩn — trời chàm tím phía trên, hồng đào → vàng nhạt sát
 * chân trời; chữ trắng kem phông Love Light (template.css, nệm CSS màu 20, 18, 44).
 *
 * Nền (dựng sẵn trong layout cho TỪNG sắc): trời + sao cuối cùng mờ dần ở đỉnh + quầng mặt trời sắp mọc sau dãy núi
 * (lệch phải, khổ dọc nằm ngay dưới khối chữ) + dãy núi xa mờ sương. Ba dải mây (xa / giữa / gần) là texture fbm
 * TUẦN HOÀN theo chiều ngang, tô bóng theo hướng nắng (mép trên ánh hồng, lõm dưới tím xám), trôi chậm với tốc độ
 * khác nhau; hai lớp đỉnh núi xanh thẫm có viền nắng nhô lên giữa các dải. Biển mây nằm ở nửa dưới; giữa màn là trời
 * + núi tối, không có mảng mây sáng sau chữ. Chim nhỏ bay xa từ quầng nắng ra mép phải.
 *
 * CHUYỂN CẢNH = "SÓNG MÂY": biển mây dâng thành MỘT con sóng mây khổng lồ (đầu sóng cao lệch một bên — lần lẻ bên trái,
 * lần chẵn bên phải), cuộn trào lên phủ kín màn (lõi mây cuộn xoáy + hàng bông mây đầu sóng quay vòng, mép ánh hồng).
 * Dưới lớp mây phủ kín, trời đổi sang SẮC BÌNH MINH MỚI (hồng đào → vàng cam → tím oải hương, xoay vòng). Rồi mây RẼ
 * ĐÔI ở giữa mở một lối: chùm tia nắng vàng (god rays) toả từ chân trời xuyên qua khe, mép khe ánh vàng; hai nửa mây
 * dạt ra hai bên, lắng xuống và tan vào biển mây — cảnh mới hiện ra.
 * Khoảnh khắc tráng lệ: cả màn là một con sóng mây hồng tím cuộn trào, rồi xé đôi cho một chùm nắng vàng bùng qua.
 *
 * Nhịp (GỐC 1.4 s, effect-2d làm chậm CHAM = 1.5 lần): sóng dâng 0 → DANG (phủ kín 0.38–0.6); sắc nền đổi êm trong
 * [DOI0, DOI1] lúc màn đang bị phủ; mây rẽ từ RE, tia nắng đỉnh ~0.75 rồi tắt ở ~1.25; giữa màn sạch ~1.0; hai nửa mây
 * lắng xuống và mờ hẳn ở HET.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 * ⚠️ Mốc sát nhau: nền = sắc của mốc mới nhất đã qua DOI1, rồi CHỒNG (alpha) sắc của các mốc đang trong [DOI0, DOI1];
 *    sóng của từng mốc vẽ theo thứ tự, sóng sau đè sóng trước — không nhảy hình dù sóng có phủ kín hay không.
 * ⚠️ Lớp CSS `.stage::before` (ellipse rgba(20, 18, 44, .56)) nằm ĐÈ lên canvas: mây trắng phủ qua giữa màn sẽ thành
 *    xám bẩn — mây sóng vì thế dùng sắc ĐẬM (hồng gụ / tím / cam đất), không dùng gần trắng.
 * ⚠️ Texture mây là ImageData tô sẵn (fbm 5 tầng) → layout hơi nặng (~0.2 s); draw chỉ drawImage + vài gradient.
 * ⚠️ Pattern lõi sóng dùng pattern.setTransform để cuộn — máy cũ thiếu hàm thì lõi đứng yên (vẫn đẹp, chỉ bớt xoáy).
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;     // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc) — mọi hằng số dưới đây theo nhịp gốc
  var DANG = 0.42;    // đầu sóng vượt hẳn mép trên khung
  var DOI0 = 0.36;    // sắc nền mới bắt đầu hiện (dưới lớp mây)
  var DOI1 = 0.6;     // sắc nền mới hiện đủ
  var RE = 0.55;      // mây bắt đầu rẽ đôi
  var HET = 2.7;      // mọi thứ của một mốc về 0

  /* Ba sắc bình minh. troi: đỉnh → chân trời; quang: quầng mặt trời; may: mây biển (sáng / thân / tối);
     song: mây sóng chuyển cảnh — ĐẬM hơn để lớp nệm CSS không làm xám. */
  var SAC = [
    { // hồng đào
      troi: ['#100e2c', '#221d4e', '#4e3672', '#a8648c', '#ec9e98', '#ffd8b4'],
      quang: '255, 190, 150', loi: '255, 236, 200',
      nui: [12, 30, 48], nuiXa: [92, 70, 112], vien: '255, 176, 150',
      may: { sang: [255, 228, 222], than: [224, 166, 184], toi: [112, 86, 148] },
      song: { sang: [248, 172, 166], than: [168, 98, 138], toi: [70, 46, 100] }
    },
    { // vàng cam
      troi: ['#0e122e', '#1f2452', '#56406e', '#b4687a', '#f4a874', '#ffe4a6'],
      quang: '255, 204, 128', loi: '255, 242, 196',
      nui: [14, 32, 46], nuiXa: [104, 78, 100], vien: '255, 196, 128',
      may: { sang: [255, 230, 196], than: [230, 164, 150], toi: [118, 82, 128] },
      song: { sang: [255, 188, 150], than: [204, 108, 128], toi: [88, 44, 98] }
    },
    { // tím oải hương
      troi: ['#0f0c2e', '#231c58', '#4a3a86', '#8e6cb0', '#d2a2cc', '#f6dce6'],
      quang: '236, 196, 236', loi: '255, 240, 246',
      nui: [14, 26, 54], nuiXa: [86, 74, 130], vien: '236, 186, 230',
      may: { sang: [246, 224, 246], than: [190, 160, 214], toi: [92, 78, 148] },
      song: { sang: [214, 168, 236], than: [134, 98, 176], toi: [56, 42, 108] }
    }
  ];
  var VANG = '255, 210, 130';

  /* ── Nhiễu value noise, tuần hoàn tuỳ chọn theo x (chu kỳ Px) và y (Py) — 0 = không tuần hoàn ── */
  function wrap(i, P) {
    return P ? ((i % P) + P) % P : i;
  }
  function vn(x, y, Px, Py, seed) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var x0 = wrap(xi, Px) + seed * 1013;
    var x1 = wrap(xi + 1, Px) + seed * 1013;
    var y0 = wrap(yi, Py);
    var y1 = wrap(yi + 1, Py);
    var a = E.hash2(x0, y0);
    var b = E.hash2(x1, y0);
    var c = E.hash2(x0, y1);
    var d = E.hash2(x1, y1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }
  function fbm(x, y, Px, Py, seed, oct) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < oct; o++) {
      v += vn(x, y, Px, Py, seed + o * 7) * amp;
      tong += amp;
      x *= 2;
      y *= 2;
      Px *= 2;
      Py *= 2;
      amp *= 0.5;
    }
    return v / tong;
  }
  function kep(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function tron(a, b, k) {
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }
  function hex(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }
  /** Màu mây theo độ sáng 0..1: tối → thân → sáng. */
  function mauMay(m, k) {
    return k < 0.5 ? tron(m.toi, m.than, k * 2) : tron(m.than, m.sang, (k - 0.5) * 2);
  }

  /* ── Dải mây biển: nhiều hàng bông mây dẹt chồng nhau (hàng sau nhỏ, hàng trước to đè lên đáy tối của hàng sau),
     tuần hoàn theo ngang để trôi mãi. Vẽ ở nửa độ phân giải. Vị trí lấy từ hash2 nên mọi sắc giống hệt nhau. ── */
  var SC_DAI = 0.5;
  function dungDai(D, bong, m, hz) {
    var TW = Math.round(D.dispW * SC_DAI);
    var TH = Math.max(8, Math.round(D.hh * SC_DAI));
    var c = E.makeCanvas(TW, TH);
    var g = c.getContext('2d');
    if (D.day) {
      var y0 = (D.pad + D.day * (D.hh - D.pad)) * SC_DAI;
      var gr = g.createLinearGradient(0, y0, 0, TH);
      var c1 = tron(tron(m.toi, m.than, 0.5), hz, D.suong).map(Math.round).join(',');
      var c2 = tron(tron(m.toi, m.than, 0.35), hz, D.suong).map(Math.round).join(',');
      gr.addColorStop(0, 'rgba(' + c1 + ', 0)');
      gr.addColorStop(0.25, 'rgb(' + c1 + ')');
      gr.addColorStop(1, 'rgb(' + c2 + ')');
      g.fillStyle = gr;
      g.fillRect(0, y0, TW, TH);
    }
    for (var r = 0; r < D.rows.length; r++) {
      var row = D.rows[r];
      var rr = row[1] * SC_DAI;
      var buoc = rr * 1.75 * 0.9;
      var n = Math.ceil(TW / buoc);
      buoc = TW / n; // chia đều để chỗ nối tuần hoàn không hở
      for (var k = 0; k < n; k++) {
        var sd = D.seed + r * 31;
        var x = k * buoc + (E.hash2(k, sd) - 0.5) * buoc * 0.6;
        var y = (D.pad + row[0] * (D.hh - D.pad)) * SC_DAI + (E.hash2(k, sd + 1) - 0.5) * rr * 0.8;
        var sz = rr * (0.7 + 0.6 * E.hash2(k, sd + 2));
        var sp = bong[Math.floor(E.hash2(k, sd + 3) * 4) % 4];
        for (var ox = -TW; ox <= TW; ox += TW) {
          var X = x + ox;
          if (X + sz * 2 < 0 || X - sz * 2 > TW) continue;
          g.drawImage(sp, X - sz * 1.8, y - sz, sz * 3.6, sz * 2);
        }
      }
    }
    return c;
  }

  /* ── Lõi sóng mây: texture tuần hoàn hai chiều, đục hoàn toàn ── */
  function matDoLoi(S) {
    var sang = new Float32Array(S * S);
    var n = new Float32Array(S * S);
    var i;
    var j;
    for (j = 0; j < S; j++) {
      for (i = 0; i < S; i++) n[j * S + i] = fbm(i / S * 4, j / S * 4, 4, 4, 71, 5);
    }
    for (j = 0; j < S; j++) {
      for (i = 0; i < S; i++) {
        var tren = n[wrap(j - 5, S) * S + wrap(i + 2, S)];
        sang[j * S + i] = kep(0.48 + (n[j * S + i] - tren) * 4.2 + (n[j * S + i] - 0.5) * 1.1);
      }
    }
    return sang;
  }
  function toLoi(sang, S, m) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var img = g.createImageData(S, S);
    var px = img.data;
    for (var p = 0; p < sang.length; p++) {
      var col = mauMay(m, 0.12 + sang[p] * 0.8);
      px[p * 4] = col[0];
      px[p * 4 + 1] = col[1];
      px[p * 4 + 2] = col[2];
      px[p * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /* ── Bông mây (đầu sóng / mép khe): đĩa mép nhiễu, đỉnh sáng, đáy tối ── */
  var BONG = 128;
  function matDoBong(k) {
    var S = BONG;
    var c = S / 2;
    var a = new Float32Array(S * S);
    var l = new Float32Array(S * S);
    for (var j = 0; j < S; j++) {
      for (var i = 0; i < S; i++) {
        var dx = (i - c) / c;
        var dy = (j - c) / c;
        var r = Math.sqrt(dx * dx + dy * dy);
        if (r > 1.25) continue;
        var n = fbm(i / S * 4 + k * 13, j / S * 4, 0, 0, 50 + k, 4);
        var rr = r + (n - 0.5) * 0.55;
        var al = kep((0.9 - rr) / 0.26);
        if (al <= 0) continue;
        a[j * S + i] = al;
        l[j * S + i] = kep(0.56 - dy * 0.5 + dx * 0.1 + (n - 0.5) * 1.1 - r * 0.12);
      }
    }
    return { a: a, l: l };
  }
  function toBong(md, m, suong, mauSuong, nen) {
    var c = E.makeCanvas(BONG, BONG);
    var g = c.getContext('2d');
    var img = g.createImageData(BONG, BONG);
    var px = img.data;
    for (var p = 0; p < md.a.length; p++) {
      if (md.a[p] <= 0) continue;
      var col = mauMay(m, nen ? nen + md.l[p] * (1 - nen) : md.l[p]);
      if (suong) col = tron(col, mauSuong, suong);
      px[p * 4] = col[0];
      px[p * 4 + 1] = col[1];
      px[p * 4 + 2] = col[2];
      px[p * 4 + 3] = md.a[p] * 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /* ── Núi: mỗi đỉnh là một sườn lõm hai bên lệch nhau, nhân nhiễu sống núi (răng cưa nhỏ, đỉnh phụ); sườn quay về
     mặt trời ửng nắng (từng cột một dải sáng mờ dần xuống), sống núi có viền nắng mảnh. Dựng một lần trong layout. ── */
  function veNui(W, H, dsDinh, chan, mau, mauDinh, vien, sun, u, seed) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var buoc = 2;
    var pts = [];
    var x;
    var i;
    for (x = -buoc * 2; x <= W + buoc * 2; x += buoc) {
      var cao = 0;
      for (var k = 0; k < dsDinh.length; k++) {
        var D = dsDinh[k];
        var z = (x / W - D.x) / (x / W < D.x ? D.wd * (1 - (D.lech || 0)) : D.wd * (1 + (D.lech || 0)));
        var az = Math.abs(z);
        if (az >= 1) continue;
        var rn = fbm(x / W / D.wd * 2.6 + k * 5.3, k * 3.1, 0, 0, seed + k, 5);
        var prof = Math.pow(1 - az, 1.6) * (0.78 + 0.44 * rn);
        cao = Math.max(cao, D.h * prof);
      }
      // chân núi (cao ≈ 0) chìm hẳn xuống dưới biển mây — không để một dải tối chạy ngang cả khung lộ qua kẽ mây
      pts.push([x, chan - cao * H + H * 0.25 * (1 - kep(cao / 0.012))]);
    }
    g.beginPath();
    g.moveTo(-buoc * 2, H);
    for (i = 0; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.lineTo(W + buoc * 2, H);
    g.closePath();
    var gr = g.createLinearGradient(0, chan - H * 0.35, 0, chan + H * 0.06);
    gr.addColorStop(0, 'rgb(' + mauDinh.map(Math.round).join(',') + ')');
    gr.addColorStop(1, 'rgb(' + mau.map(Math.round).join(',') + ')');
    g.fillStyle = gr;
    g.fill();
    g.save();
    g.clip();
    g.globalCompositeOperation = 'lighter';
    // quầng nắng hắt lên chân núi gần mặt trời
    var q = g.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, W * 0.38);
    q.addColorStop(0, 'rgba(' + vien + ', .22)');
    q.addColorStop(0.5, 'rgba(' + vien + ', .06)');
    q.addColorStop(1, 'rgba(' + vien + ', 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    // sườn hướng về mặt trời: mỗi cột một dải sáng từ sống núi mờ dần xuống. Độ dốc lấy trung bình ±12 điểm, không
    // thì răng cưa nhỏ của sống núi thành sọc dọc.
    var NB = 12;
    for (i = NB; i < pts.length - NB; i += 2) {
      var P = pts[i];
      if (P[1] > chan - H * 0.004) continue;
      var doc = (pts[i + NB][1] - pts[i - NB][1]) / (2 * NB * buoc);
      var phia = sun.x > P[0] ? 1 : -1;
      var gan = Math.max(0, 1 - Math.abs(P[0] - sun.x) / (W * 0.75));
      var L = kep(doc * phia * 0.9 + 0.05) * (0.3 + 0.7 * gan);
      if (L < 0.03) continue;
      var dai = H * 0.16;
      var cg = g.createLinearGradient(0, P[1], 0, P[1] + dai);
      cg.addColorStop(0, 'rgba(' + vien + ', ' + (0.2 * L).toFixed(3) + ')');
      cg.addColorStop(1, 'rgba(' + vien + ', 0)');
      g.fillStyle = cg;
      g.fillRect(P[0] - buoc, P[1] + 1, buoc * 2, dai);
    }
    g.restore();
    // viền nắng trên sống núi — sườn quay về phía mặt trời
    g.lineWidth = Math.max(1, u * 0.16);
    g.lineCap = 'round';
    for (i = 1; i < pts.length; i++) {
      var A = pts[i - 1];
      var B = pts[i];
      if (B[1] > chan - H * 0.01) continue;
      var dd = (B[1] - A[1]) / buoc;
      var ph = sun.x > B[0] ? 1 : -1;
      var g2 = Math.max(0, 1 - Math.abs(B[0] - sun.x) / (W * 0.6));
      var al = kep(dd * ph * 1.2 + 0.15) * (0.2 + 0.6 * g2);
      if (al < 0.03) continue;
      g.strokeStyle = 'rgba(' + vien + ', ' + al.toFixed(3) + ')';
      g.beginPath();
      g.moveTo(A[0], A[1]);
      g.lineTo(B[0], B[1]);
      g.stroke();
    }
    return c;
  }

  /** Trời + sao + quầng mặt trời + núi xa (lớp đục dưới cùng) của một sắc. */
  function veNen(W, H, HZ, sac, sun, sao, nuiXa) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var t = sac.troi;
    var gr = g.createLinearGradient(0, 0, 0, HZ);
    gr.addColorStop(0, t[0]);
    gr.addColorStop(0.34, t[1]);
    gr.addColorStop(0.6, t[2]);
    gr.addColorStop(0.8, t[3]);
    gr.addColorStop(0.93, t[4]);
    gr.addColorStop(1, t[5]);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    // dưới chân trời: thân mây (lỡ dải mây hở thì vẫn ra màu mây)
    var duoi = g.createLinearGradient(0, HZ, 0, H);
    duoi.addColorStop(0, t[4]);
    duoi.addColorStop(0.25, 'rgb(' + sac.may.than.join(',') + ')');
    duoi.addColorStop(1, 'rgb(' + sac.may.toi.join(',') + ')');
    g.fillStyle = duoi;
    g.fillRect(0, HZ, W, H - HZ);
    g.globalCompositeOperation = 'lighter';
    g.drawImage(sao, 0, 0);
    // quầng mặt trời sắp mọc: rộng, dẹt theo chân trời + lõi nhỏ
    g.save();
    g.translate(sun.x, sun.y);
    g.scale(1, 0.5);
    var q = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.55);
    q.addColorStop(0, 'rgba(' + sac.quang + ', .7)');
    q.addColorStop(0.25, 'rgba(' + sac.quang + ', .28)');
    q.addColorStop(0.6, 'rgba(' + sac.quang + ', .07)');
    q.addColorStop(1, 'rgba(' + sac.quang + ', 0)');
    g.fillStyle = q;
    g.fillRect(-W, -W, W * 2, W * 2);
    g.restore();
    var loi = g.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, W * 0.07);
    loi.addColorStop(0, 'rgba(' + sac.loi + ', .95)');
    loi.addColorStop(0.4, 'rgba(' + sac.loi + ', .35)');
    loi.addColorStop(1, 'rgba(' + sac.loi + ', 0)');
    g.fillStyle = loi;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(nuiXa, 0, 0);
    return c;
  }

  function veSao(W, H, rand, so) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    for (var i = 0; i < so; i++) {
      var y = Math.pow(rand(), 2.2) * H;
      var cao = 1 - y / H;
      var m = Math.pow(rand(), 4);
      var a = (0.04 + m * 0.9) * Math.pow(cao, 2.5);
      if (a < 0.02) continue;
      g.fillStyle = 'rgba(250, 246, 255, ' + Math.min(1, a).toFixed(3) + ')';
      g.fillRect(Math.floor(rand() * W), Math.floor(y), 1, 1);
    }
    return c;
  }

  /** Lớp sắc phủ biển mây: mây xa mặt trời nguội và tối dần, mây sát mặt trời ửng nắng, dịu bớt dải mây ngay dưới
      khối chữ (chữ trắng phải đọc được ở cả dòng ngày cưới). */
  function vePhu(W, H, s, sac) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var y0 = s.HZ - H * 0.03;
    var sun = s.sun;
    var ngang = g.createLinearGradient(sun.x - W, 0, sun.x + W * 0.4, 0);
    ngang.addColorStop(0, 'rgba(30, 24, 66, .42)');
    ngang.addColorStop(0.55, 'rgba(30, 24, 66, .16)');
    ngang.addColorStop(1, 'rgba(30, 24, 66, 0)');
    var doc = g.createLinearGradient(0, y0, 0, y0 + H * 0.08);
    g.fillStyle = ngang;
    g.fillRect(0, y0, W, H - y0);
    // dải dưới khối chữ
    g.save();
    g.translate(W * 0.5, s.HZ + H * 0.08);
    g.scale(1, 0.35);
    var r = W * (s.portrait ? 0.6 : 0.42);
    var gi = g.createRadialGradient(0, 0, 0, 0, 0, r);
    gi.addColorStop(0, 'rgba(32, 24, 64, .34)');
    gi.addColorStop(0.6, 'rgba(32, 24, 64, .14)');
    gi.addColorStop(1, 'rgba(32, 24, 64, 0)');
    g.fillStyle = gi;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
    // ửng nắng quanh mặt trời
    g.save();
    g.translate(sun.x, sun.y + H * 0.02);
    g.scale(1, 0.4);
    var nq = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.3);
    nq.addColorStop(0, 'rgba(' + sac.quang + ', .3)');
    nq.addColorStop(1, 'rgba(' + sac.quang + ', 0)');
    g.fillStyle = nq;
    g.fillRect(-W, -W, W * 2, W * 2);
    g.restore();
    // chỉ phủ phần biển mây (mép trên mờ dần)
    g.globalCompositeOperation = 'destination-in';
    doc.addColorStop(0, 'rgba(0, 0, 0, 0)');
    doc.addColorStop(1, 'rgba(0, 0, 0, 1)');
    g.fillStyle = doc;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Chùm tia nắng (nửa trên): nêm sáng toả từ tâm — vài nêm rộng mờ làm quầng, nhiều nêm hẹp sáng làm tia. */
  function veTia(R, rand) {
    var c = E.makeCanvas(R * 2, R);
    var g = c.getContext('2d');
    g.globalCompositeOperation = 'lighter';
    for (var k = 0; k < 52; k++) {
      var rong = k < 12 ? 0.08 + rand() * 0.1 : 0.006 + rand() * 0.03;
      var a = -Math.PI * (0.04 + 0.92 * rand());
      var al = k < 12 ? 0.08 + rand() * 0.08 : 0.12 + rand() * 0.3;
      var gr = g.createRadialGradient(R, R, 0, R, R, R);
      gr.addColorStop(0, 'rgba(' + VANG + ', ' + al.toFixed(3) + ')');
      gr.addColorStop(0.4, 'rgba(' + VANG + ', ' + (al * 0.5).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + VANG + ', 0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(R, R);
      g.arc(R, R, R, a - rong, a + rong);
      g.closePath();
      g.fill();
    }
    return c;
  }

  E.define('bien-may', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var W = Math.round(w);
      var H = Math.round(h);
      var doc = s.portrait;
      var day = 0.55 + s.density * 0.75;
      var i;
      var HZ = Math.round(h * (doc ? 0.74 : 0.62));
      s.HZ = HZ;
      s.sun = { x: w * (doc ? 0.68 : 0.76), y: HZ + h * 0.005 };

      var nuiGanDinh = doc
        ? [{ x: 0.05, h: 0.24, wd: 0.36, lech: 0.2 }, { x: 0.26, h: 0.1, wd: 0.2, lech: 0.1 }, { x: 0.97, h: 0.2, wd: 0.32, lech: -0.2 }, { x: 0.78, h: 0.08, wd: 0.18 }]
        : [{ x: 0.07, h: 0.34, wd: 0.21, lech: 0.25 }, { x: 0.2, h: 0.16, wd: 0.12, lech: 0.1 }, { x: 0.93, h: 0.28, wd: 0.17, lech: -0.25 }, { x: 0.82, h: 0.13, wd: 0.11, lech: -0.1 }];
      var nuiGiuaDinh = doc
        ? [{ x: 0.36, h: 0.055, wd: 0.2, lech: 0.2 }, { x: 0.6, h: 0.075, wd: 0.22, lech: -0.15 }, { x: 0.82, h: 0.05, wd: 0.16 }]
        : [{ x: 0.3, h: 0.09, wd: 0.13, lech: 0.3 }, { x: 0.45, h: 0.05, wd: 0.1 }, { x: 0.64, h: 0.105, wd: 0.13, lech: -0.2 }, { x: 0.75, h: 0.065, wd: 0.09 }];
      var nuiXaDinh = [];
      for (i = 0; i < 9; i++) nuiXaDinh.push({ x: i / 8 + (rand() - 0.5) * 0.06, h: 0.02 + rand() * 0.03, wd: 0.1 + rand() * 0.08 });

      var sao = veSao(W, Math.round(HZ * 0.75), rand, Math.round(1800 * day));

      // dải mây biển: đỉnh dải, cao (phần h), các hàng [vị trí trong dải 0..1, bán kính bông (phần h)], sương, tốc độ (u/s)
      var dsDai = doc
        ? [{ y: 0.703, hh: 0.06, rows: [[0.35, 0.008], [0.6, 0.01], [0.85, 0.012]], suong: 0.45, v: 0.25, day: 0.5 },
          { y: 0.718, hh: 0.11, rows: [[0.25, 0.014], [0.5, 0.018], [0.75, 0.022]], suong: 0.22, v: 0.55, day: 0.45 },
          { y: 0.77, hh: 0.23, rows: [[0.1, 0.026], [0.3, 0.032], [0.5, 0.04], [0.72, 0.048], [0.95, 0.056]], suong: 0, v: 1.0, day: 0.4 }]
        : [{ y: 0.575, hh: 0.07, rows: [[0.35, 0.012], [0.6, 0.015], [0.85, 0.018]], suong: 0.45, v: 0.3, day: 0.5 },
          { y: 0.595, hh: 0.15, rows: [[0.25, 0.022], [0.5, 0.028], [0.75, 0.034]], suong: 0.22, v: 0.65, day: 0.45 },
          { y: 0.66, hh: 0.34, rows: [[0.1, 0.04], [0.3, 0.05], [0.5, 0.062], [0.72, 0.075], [0.95, 0.09]], suong: 0, v: 1.2, day: 0.4 }];
      var md = dsDai.map(function (D, k) {
        var pad = D.rows[0][1] * h * 1.3;
        return { y: D.y * h - pad, pad: pad, hh: D.hh * h + pad, dispW: Math.max(w, h) * 1.4, v: D.v * u, suong: D.suong, day: D.day || 0, seed: 300 + k * 97,
          rows: D.rows.map(function (r) { return [r[0], r[1] * h]; }) };
      });
      var mdLoi = matDoLoi(256);
      var mdBong = [0, 1, 2, 3].map(matDoBong);

      s.p = SAC.map(function (sac, k) {
        var hz = hex(sac.troi[4]);
        var nuiXa = veNui(W, H, nuiXaDinh, HZ + h * 0.01, tron(sac.nuiXa, hz, 0.25), tron(sac.nuiXa, hz, 0.4), sac.vien, s.sun, u, 91);
        var P = {
          idx: k,
          phu: vePhu(W, H, s, sac),
          nen: veNen(W, H, HZ, sac, s.sun, sao, nuiXa),
          nuiGiua: veNui(W, H, nuiGiuaDinh, HZ + h * 0.025, tron(sac.nui, sac.nuiXa, 0.45), tron(sac.nui, sac.nuiXa, 0.62), sac.vien, s.sun, u, 92),
          nuiGan: veNui(W, H, nuiGanDinh, HZ + h * (doc ? 0.07 : 0.09), sac.nui, tron(sac.nui, sac.nuiXa, 0.22), sac.vien, s.sun, u, 93),
          dai: md.map(function (D) {
            return dungDai(D, mdBong.map(function (b) {
              return toBong(b, sac.may, D.suong, hz, 0.28);
            }), sac.may, hz);
          }),
          loi: toLoi(mdLoi, 256, sac.song),
          bong: mdBong.map(function (b) {
            return toBong(b, sac.song);
          })
        };
        return P;
      });
      s.dai = md;
      s.tam = E.makeCanvas(W, H);

      // sao cuối cùng còn lấp lánh ở đỉnh trời
      s.saoLon = [];
      for (i = 0; i < (doc ? 16 : 22); i++) {
        s.saoLon.push({ x: rand() * w, y: Math.pow(rand(), 1.6) * h * (doc ? 0.22 : 0.2), pha: rand() * TAU, sp: 0.4 + rand() * 0.9, r: 0.5 + rand() * 0.7 });
      }
      s.spSao = E.glow(Math.max(4, u * 0.6), [[0, 'rgba(255, 250, 255, 1)'], [0.1, 'rgba(255, 250, 255, .8)'], [0.25, 'rgba(236, 226, 255, .22)'], [1, 'rgba(236, 226, 255, 0)']]);

      // chim: một đàn nhỏ, vị trí tương đối trong đàn
      s.chim = [];
      for (i = 0; i < 6; i++) s.chim.push({ dx: (rand() - 0.5) * 7, dy: (rand() - 0.5) * 3, pha: rand() * TAU, sz: 0.7 + rand() * 0.6 });

      // sóng mây
      s.R = Math.max(w, h) * 0.085;
      s.tia = veTia(Math.round(Math.max(w, h) * 0.5), rand);
      s.vang = E.glow(Math.max(8, s.R), [[0, 'rgba(255, 236, 190, .9)'], [0.35, 'rgba(' + VANG + ', .35)'], [1, 'rgba(' + VANG + ', 0)']]);
      s.loiNang = E.glow(Math.max(8, Math.max(w, h) * 0.22), [[0, 'rgba(255, 246, 220, 1)'], [0.2, 'rgba(255, 220, 150, .55)'], [0.55, 'rgba(255, 190, 120, .16)'], [1, 'rgba(255, 190, 120, 0)']]);
      s.xoay = [];
      for (i = 0; i < 26; i++) s.xoay.push({ x: rand(), y: rand(), r: 0.75 + rand() * 0.6, b: Math.floor(rand() * 4), w: 0.6 + rand() * 0.8 });
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;

      /* ── Nền: sắc của mốc mới nhất đã đổi xong, rồi chồng sắc của các mốc đang đổi ── */
      var cuoi = -1;
      for (i = 0; i < drops.length; i++) if (t - drops[i] >= DOI1) cuoi = i;
      veCanh(ctx, s, s.p[(goc + cuoi + 1) % 3], t, 1);
      for (i = cuoi + 1; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 <= DOI0) continue;
        veCanh(ctx, s, s.p[(goc + i + 1) % 3], t, E.smooth((q0 - DOI0) / (DOI1 - DOI0)));
      }

      /* ── Sóng mây của từng mốc còn chạy, mốc sau đè mốc trước ── */
      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0 || q >= HET) continue;
        veSong(ctx, s, q, s.p[(goc + i + 1) % 3], (goc + i) % 2 ? -1 : 1, i);
      }

      /* ── Nệm nhẹ sau chữ + tối bốn góc ── */
      var cx = w / 2;
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(20, 18, 44, .26)');
      nem.addColorStop(0.6, 'rgba(20, 18, 44, .1)');
      nem.addColorStop(1, 'rgba(20, 18, 44, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.36, cx, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(8, 6, 20, 0)');
      vig.addColorStop(1, 'rgba(8, 6, 20, .45)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });

  /** Vẽ cảnh yên của một sắc (alpha < 1 khi đang đổi sắc). */
  function veCanh(ctx, s, P, t, alpha) {
    if (alpha <= 0.002) return;
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var i;
    ctx.globalAlpha = alpha;
    ctx.drawImage(P.nen, 0, 0);

    // sao cuối cùng: thở chậm, mờ dần
    ctx.globalCompositeOperation = 'lighter';
    var R0 = s.spSao.width / 2;
    for (i = 0; i < s.saoLon.length; i++) {
      var st = s.saoLon[i];
      var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
      var R = R0 * st.r * (0.55 + 0.45 * nh);
      ctx.globalAlpha = alpha * (0.2 + 0.6 * nh) * (1 - st.y / (h * 0.3));
      ctx.drawImage(s.spSao, st.x - R, st.y - R, R * 2, R * 2);
    }
    ctx.globalCompositeOperation = 'source-over';

    veChim(ctx, s, t, alpha);

    // dải xa → núi giữa → dải giữa → núi gần → dải gần
    veDai(ctx, s, P, 0, t, alpha);
    ctx.globalAlpha = alpha;
    ctx.drawImage(P.nuiGiua, 0, 0);
    veDai(ctx, s, P, 1, t, alpha);
    ctx.globalAlpha = alpha;
    ctx.drawImage(P.nuiGan, 0, 0);
    veDai(ctx, s, P, 2, t, alpha);
    ctx.globalAlpha = alpha;
    ctx.drawImage(P.phu, 0, 0);
    ctx.globalAlpha = 1;
  }

  function veDai(ctx, s, P, k, t, alpha) {
    var D = s.dai[k];
    var tex = P.dai[k];
    var off = (t * D.v) % D.dispW;
    var y = D.y + Math.sin(t * 0.23 + k * 2.1) * s.u * 0.18;
    ctx.globalAlpha = alpha;
    for (var x = -off; x < s.w; x += D.dispW) ctx.drawImage(tex, x, y, D.dispW + 1, D.hh);
  }

  /** Đàn chim nhỏ bay từ quầng nắng ra mép phải, chu kỳ 19 s; hiện/ẩn mờ dần. */
  function veChim(ctx, s, t, alpha) {
    var CK = 19;
    var tt = t + 6;
    var c = Math.floor(tt / CK);
    var ph = (tt - c * CK) / CK;
    var a = E.smooth(ph / 0.12) * E.smooth((0.8 - ph) / 0.14) * alpha;
    if (a < 0.01) return;
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var lech = E.hash2(c, 7);
    var x0 = s.sun.x - w * 0.04;
    var y0 = s.HZ - h * (0.05 + lech * 0.04);
    var x1 = w * 1.08;
    var y1 = s.HZ - h * (s.portrait ? 0.14 : 0.3);
    var k = ph / 0.8;
    var x = x0 + (x1 - x0) * k;
    var y = y0 + (y1 - y0) * k + Math.sin(k * 3) * h * 0.01;
    var to = u * (0.45 + 0.5 * k);
    ctx.strokeStyle = 'rgba(26, 20, 46, ' + (0.8 * a).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, u * 0.13);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = 0; i < s.chim.length; i++) {
      var b = s.chim[i];
      var bx = x + b.dx * to * 1.4;
      var by = y + b.dy * to;
      var sz = to * b.sz;
      var dap = Math.sin(t * 7 + b.pha) * 0.7;
      ctx.moveTo(bx - sz, by - sz * dap * 0.6);
      ctx.quadraticCurveTo(bx - sz * 0.45, by - sz * (0.15 + dap * 0.3), bx, by);
      ctx.quadraticCurveTo(bx + sz * 0.45, by - sz * (0.15 + dap * 0.3), bx + sz, by - sz * dap * 0.6);
    }
    ctx.stroke();
  }

  /**
   * Sóng mây của một mốc tại q giây (nhịp gốc). P = sắc mới, chieu = ±1 (bên đầu sóng cao), id = chỉ số mốc (đổi pha).
   */
  function veSong(ctx, s, q, P, chieu, id) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var R = s.R;
    var doc = s.portrait;
    var B = Math.min(1, s.burst);
    var i;
    var k;

    var A = E.smooth((HET - q) / 1.0) * (0.35 + 0.65 * B);   // bao chung, lặng mượt về 0 ở HET
    var kd = E.smooth(q / DANG);
    var base = E.lerp(h * 1.24 + R * 1.8, -h * 0.55, kd);        // chân đầu sóng (q = 0: cả đầu sóng nghiêng còn dưới mép)
    var nghieng = (1 - kd) * h * 0.42;                          // đầu sóng lệch một bên lúc dâng
    var lun = h * 1.3 * E.smooth((q - 0.65) / 1.15);            // lắng xuống
    var xk = kep((q - RE) / 0.9);
    var Gq = w * (doc ? 0.56 : 0.42) * (1 - Math.pow(1 - xk, 3)) * E.smooth((q - RE) / 0.14); // nửa bề rộng khe
    var mo = E.smooth((q - RE + 0.14) / 0.14);                  // bông mép khe hiện đủ trước khi khe mở
    var tiaE = E.smooth((q - 0.5) / 0.24) * E.smooth((1.28 - q) / 0.4) * B;
    var xc = w / 2;
    var nguon = { x: xc, y: s.HZ };

    function front(x) {
      return base + nghieng * chieu * (x / w - 0.5) + R * 0.45 * Math.sin(x / w * 5.3 + q * 3.2 + id) + lun;
    }
    function khe(y) {
      return Gq * (0.85 + 0.3 * y / h) + R * 0.25 * Math.sin(y / h * 4 + q * 2 + id) * mo;
    }
    /** Bông mây có tâm gần/trong khe thì mờ dần (thay vì bị cắt thẳng mép). */
    function ngoaiKhe(x, y) {
      return Gq > 0.5 ? kep((Math.abs(x - xc) - khe(y) + R * 0.15) / (R * 0.6)) : 1;
    }

    /* tia nắng + lõi nắng qua khe (vẽ trước, hai nửa mây che phần ngoài khe) */
    if (tiaE > 0.004) {
      ctx.globalCompositeOperation = 'lighter';
      var TR = s.tia.width / 2;
      var phong = Math.max(w, h) * 1.25 / TR * (0.85 + 0.25 * E.smooth((q - 0.5) / 0.8));
      ctx.save();
      ctx.translate(nguon.x, nguon.y);
      ctx.rotate(Math.sin(q * 0.9 + id) * 0.06);
      ctx.scale(phong, phong);
      ctx.globalAlpha = tiaE;
      ctx.drawImage(s.tia, -TR, -TR);
      ctx.restore();
      var Lr = s.loiNang.width / 2 * (0.8 + 0.4 * tiaE);
      ctx.globalAlpha = tiaE * 0.6;
      ctx.drawImage(s.loiNang, nguon.x - Lr, nguon.y - Lr, Lr * 2, Lr * 2);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }

    /* vùng mây (trừ khe) */
    ctx.save();
    var buoc = h / 16;
    var y;
    if (Gq > 0.5) {
      ctx.beginPath();
      ctx.moveTo(-R * 3, -R * 3);
      for (y = -R * 3; y <= h + R * 3; y += buoc) ctx.lineTo(xc - khe(y), y);
      ctx.lineTo(-R * 3, h + R * 3);
      ctx.closePath();
      ctx.moveTo(w + R * 3, -R * 3);
      for (y = -R * 3; y <= h + R * 3; y += buoc) ctx.lineTo(xc + khe(y), y);
      ctx.lineTo(w + R * 3, h + R * 3);
      ctx.closePath();
      ctx.clip();
    }
    var coClip = Gq > 0.5;
    // thân sóng: lõi mây cuộn (pattern trôi lên + lệch ngang theo chiều sóng)
    ctx.beginPath();
    ctx.moveTo(-R * 2, h + R * 3);
    for (var x = -R * 2; x <= w + R * 2; x += w / 24) ctx.lineTo(x, front(x) + R * 0.35);
    ctx.lineTo(w + R * 2, h + R * 3);
    ctx.closePath();
    if (!P.pat) P.pat = ctx.createPattern(P.loi, 'repeat');
    var pat = P.pat;
    var tl = Math.max(w, h) / 256 * 0.9;
    if (pat.setTransform && window.DOMMatrix) {
      pat.setTransform(new DOMMatrix().translateSelf(chieu * q * w * 0.18 + id * 97, -q * h * 0.45 + lun).scaleSelf(tl, tl));
    }
    ctx.fillStyle = pat;
    ctx.globalAlpha = A;
    ctx.fill();
    if (coClip) ctx.restore();

    // bông mây cuộn xoáy trong lòng sóng
    var bong = P.bong;
    var vx = xc;
    var vy = h * 0.55 + lun;
    for (i = 0; i < s.xoay.length; i++) {
      var X = s.xoay[i];
      var gx = (X.x - 0.5) * w * 1.1;
      var gy = (X.y - 0.5) * h * 1.1;
      var goc0 = q * X.w * 1.5 * chieu;
      var px = vx + gx * Math.cos(goc0) - gy * Math.sin(goc0);
      var py = vy + gx * Math.sin(goc0) + gy * Math.cos(goc0) - q * h * 0.2;
      var sau = (py - front(px)) / R;
      var al = kep((sau - 0.6) / 0.8) * ngoaiKhe(px, py);
      if (al <= 0.01) continue;
      var rr = R * X.r * 1.05;
      ctx.globalAlpha = A * al * 0.8;
      ctx.drawImage(bong[X.b], px - rr, py - rr, rr * 2, rr * 2);
    }

    // đầu sóng: hai hàng bông mây quay vòng (cuộn trào), mép trên ánh sáng
    for (var hang = 1; hang >= 0; hang--) {
      var buocX = R * (hang ? 0.95 : 0.8);
      var n = Math.ceil((w + R * 4) / buocX);
      for (k = 0; k < n; k++) {
        var hx = E.hash2(k + hang * 50, id + 3);
        var bx = -R * 2 + k * buocX + (hx - 0.5) * R * 0.4;
        var gq = hx * TAU + q * (3.2 + hx * 2) * chieu;
        var by = front(bx) + hang * R * 0.85;
        var orb = R * (0.22 + 0.15 * hx);
        var ox = bx + Math.cos(gq) * orb;
        var oy = by + Math.sin(gq) * orb * 0.8;
        if (oy < -R * 1.6 || oy > h + R * 1.6) continue;
        var rb = R * (0.85 + 0.5 * E.hash2(k + hang * 50, id + 9)) * (hang ? 1.1 : 1);
        var nk = ngoaiKhe(ox, oy);
        if (nk <= 0.01) continue;
        ctx.globalAlpha = A * nk;
        ctx.drawImage(bong[(k + hang) % 4], ox - rb, oy - rb, rb * 2, rb * 2);
      }
    }
    if (!coClip) ctx.restore();

    /* mép khe: bông mây phồng vào khe + viền vàng của nắng */
    if (mo > 0.01) {
      var nE = Math.ceil((h + R * 2) / (R * 0.75));
      for (var ben = -1; ben <= 1; ben += 2) {
        for (k = 0; k <= nE; k++) {
          var ey = -R + k * R * 0.75 + (E.hash2(k, id + 20 + ben) - 0.5) * R * 0.3;
          var ex = xc + ben * (khe(ey) + R * 0.32);
          var tren = (ey - front(ex)) / R;
          var ae = kep((tren + 0.2) / 0.6);
          if (ae <= 0.01) continue;
          var re = R * (0.8 + 0.35 * E.hash2(k, id + 30 + ben));
          ctx.globalAlpha = A * ae * mo;
          ctx.drawImage(bong[(k + (ben > 0 ? 1 : 0)) % 4], ex - re, ey - re, re * 2, re * 2);
          if (tiaE > 0.01) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = tiaE * ae * 0.26;
            var rv = R * 1.3;
            ctx.drawImage(s.vang, ex - ben * R * 0.45 - rv, ey - rv, rv * 2, rv * 2);
            ctx.globalCompositeOperation = 'source-over';
          }
        }
      }
    }
    ctx.globalAlpha = 1;
  }
})();
