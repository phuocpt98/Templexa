/*
 * Mẫu cưới "Rừng Đom Đóm" (dom-dom) — đợt 6 (2026-11-11), màn thông tin cưới, chủ đề tuỳ chọn.
 *
 * Tông: RỪNG ĐÊM xanh lục thẫm. Ba lớp cây có sương xen giữa (xa: thân mảnh mờ trong sương; giữa: thân sẫm hai bên;
 * gần: hai, ba thân cổ thụ to có vỏ sần, rêu, ánh viền vàng chanh hắt từ đom đóm), tán lá rủ mép trên, dây leo,
 * nấm phát quang ở gốc cây, con suối uốn khúc dưới chân phản chiếu đom đóm, dương xỉ tiền cảnh đung đưa hai góc dưới.
 * Đom đóm vàng chanh bay chập chờn theo đường cong (tổng các sóng sin), nhấp nháy thở; con gần là đốm bokeh to mờ.
 * Giữa màn (chỗ chữ / ảnh) lúc yên thoáng: đom đóm bay vào đó tự mờ đi, thân cây giữa và gần chỉ đứng hai bên.
 *
 * CHUYỂN CẢNH = DÒNG SÔNG ĐOM ĐÓM: cả rừng đom đóm (chính những con đang bay, cộng ngàn đốm bụi sáng) bị hút về, xoáy
 * thành một DẢI NGÂN HÀ SỐNG hai nhánh xoắn ốc phủ kín màn (thân dải có quầng sáng như sông, lõi giữa sáng rực), dải
 * quay dần; rồi lõi mở rộng ra thành vòng (giữa màn sạch trước chữ), dải toả bung ra ngoài và đom đóm bay về chỗ cũ.
 * Mỗi cảnh đổi SẮC RỪNG + MÀU ĐOM ĐÓM (vàng chanh → vàng mật → bạc hà, xoay vòng) và chiều xoáy (lẻ thuận, chẵn ngược).
 *
 * Nhịp gốc 1.4 s (cham = 1.5 do effect-2d dời mốc): tụ 0 → 0.45, dải đầy 0.35 → 0.85, lõi mở 0.5 → 1.0,
 * toả + đom đóm về 0.7 → 1.65, hết hẳn ở TONG = 1.8.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`; vị trí trong dải là hàm của (t − mốc) nên hai mốc sát nhau chỉ lerp chồng
 *    lên nhau theo thứ tự (nền gốc → mốc 1 → mốc 2), không nhảy.
 * ⚠️ Chỉ số mảng ép ((i % N) + N) % N — t ở khung đầu có thể hơi âm.
 * ⚠️ Nền tối + `.stage::before` tối giữa màn: dải sáng chỉ đi qua giữa màn trong lúc chuyển cảnh, lõi mở ra trước ~1.0 s.
 * ⚠️ Ba bộ nền (mỗi sắc một bộ) dựng chung một hạt giống ngẫu nhiên → cây cối trùng khít, chỉ đổi màu khi hoà sắc.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;
  var TONG = 1.8;       // sau chừng ấy giây (nhịp gốc) mốc không còn vẽ gì
  var XOAN = 2.3;       // độ cuộn của nhánh xoắn ốc

  /* Ba sắc rừng (cảnh đầu tiên sau mốc mở màn là chỉ số 1 = vàng chanh): đom đóm 'r, g, b', lõi đom đóm, sương, 4 nấc trời (đỉnh, giữa, sâu trong rừng, đất), nấm */
  var SAC = [
    { ff: '130, 255, 196', loi: '228, 255, 242', suong: [26, 104, 84], troi: ['#010806', '#02140f', '#08302a', '#010806'], nam: '170, 210, 255' },
    { ff: '206, 255, 92', loi: '250, 255, 210', suong: [34, 108, 70], troi: ['#010705', '#02130b', '#082c1c', '#010704'], nam: '120, 255, 214' },
    { ff: '255, 210, 90', loi: '255, 248, 214', suong: [70, 98, 44], troi: ['#030703', '#0b1909', '#1f3112', '#040803'], nam: '255, 190, 120' }
  ];

  function vong(i, n) {
    return ((i % n) + n) % n;
  }

  function hex(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }

  function tron(a, b, k) {
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ', ' + Math.round(a[1] + (b[1] - a[1]) * k) + ', ' +
      Math.round(a[2] + (b[2] - a[2]) * k) + ')';
  }

  /** 0 trong khối chữ giữa màn, 1 ra ngoài — đom đóm / bụi bay vào giữa thì mờ đi. */
  function matNa(s, x, y) {
    var dx = (x - s.w * 0.5) / (s.w * s.bx);
    var dy = (y - s.h * 0.5) / (s.h * s.by);
    return E.smooth((Math.sqrt(dx * dx + dy * dy) - 0.75) / 0.55);
  }

  /** Một chiếc lá thuôn (hai đường cong) — dùng cho tán lá, dây leo, lá dương xỉ. */
  function la(g, x, y, dai, rong, goc) {
    g.save();
    g.translate(x, y);
    g.rotate(goc);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(dai * 0.45, -rong, dai, 0);
    g.quadraticCurveTo(dai * 0.45, rong, 0, 0);
    g.fill();
    g.restore();
  }

  /** Thân cây: nở gốc, nghiêng nhẹ, đổ bóng hình trụ, vỏ sần, rêu, ánh viền phía đom đóm. */
  function thanCay(g, o, sac, rand) {
    var N = 28;
    var trai = [];
    var phai = [];
    var k;
    for (k = 0; k <= N; k++) {
      var v = k / N;                       // 0 ngọn (trên khung) → 1 gốc
      var y = E.lerp(o.y0, o.y1, v);
      var cx = E.lerp(o.xt, o.xb, v) + Math.sin(v * 5 + o.pha) * o.wb * 0.08;
      var nua = E.lerp(o.wt, o.wb, v) * 0.5;
      var no = Math.pow(Math.max(0, (v - 0.86) / 0.14), 2.2) * o.wb * 0.75;   // rễ bành ra ở gốc
      trai.push([cx - nua - no * (0.8 + 0.4 * Math.sin(o.pha * 3)), y]);
      phai.push([cx + nua + no * (0.8 + 0.4 * Math.cos(o.pha * 2)), y]);
    }
    g.save();
    g.beginPath();
    g.moveTo(trai[0][0], trai[0][1]);
    for (k = 1; k <= N; k++) g.lineTo(trai[k][0], trai[k][1]);
    for (k = N; k >= 0; k--) g.lineTo(phai[k][0], phai[k][1]);
    g.closePath();
    var x0 = Math.min(trai[N][0], trai[0][0]);
    var x1 = Math.max(phai[N][0], phai[0][0]);
    var tru = g.createLinearGradient(x0, 0, x1, 0);
    tru.addColorStop(0, o.toi);
    tru.addColorStop(o.sang ? 0.3 : 0.6, o.mau);
    tru.addColorStop(1, o.toi);
    g.fillStyle = tru;
    g.fill();
    g.clip();
    if (o.van) {
      // vỏ sần: vệt dọc lượn sóng sẫm / sáng xen kẽ + vài vết nứt ngang
      var so = Math.round((x1 - x0) / 3);
      for (k = 0; k < so; k++) {
        var bx = x0 + rand() * (x1 - x0);
        g.strokeStyle = rand() < 0.65 ? 'rgba(0, 0, 0, ' + (0.25 + rand() * 0.3).toFixed(2) + ')' : 'rgba(120, 150, 110, ' + (0.05 + rand() * 0.07).toFixed(2) + ')';
        g.lineWidth = 0.8 + rand() * 2;
        g.beginPath();
        var ph = rand() * TAU;
        var len = 0.2 + rand() * 0.6;
        var ya = o.y0 + rand() * (o.y1 - o.y0) * (1 - len);
        for (var j = 0; j <= 12; j++) {
          var yy = ya + (o.y1 - o.y0) * len * j / 12;
          var xx = bx + Math.sin(yy * 0.02 + ph) * 3 + (yy - o.y0) / (o.y1 - o.y0) * (o.xb - o.xt) * 0.5;
          if (j) g.lineTo(xx, yy); else g.moveTo(xx, yy);
        }
        g.stroke();
      }
      for (k = 0; k < 10; k++) {
        g.strokeStyle = 'rgba(0, 0, 0, .3)';
        g.lineWidth = 1;
        var cy = o.y0 + rand() * (o.y1 - o.y0);
        g.beginPath();
        g.moveTo(x0, cy);
        g.quadraticCurveTo((x0 + x1) / 2, cy + (rand() - 0.5) * 8, x1, cy + (rand() - 0.5) * 6);
        g.stroke();
      }
      // rêu: mảng xanh mềm bám ở phía sáng, dày về gốc
      for (k = 0; k < 26; k++) {
        var mv = Math.pow(rand(), 0.6);
        var my = E.lerp(o.y0, o.y1, mv);
        var mx = E.lerp(o.xt, o.xb, mv) + (rand() - 0.6) * o.wb * 0.7;
        var mr = o.wb * (0.08 + rand() * 0.18);
        var rg = g.createRadialGradient(mx, my, 0, mx, my, mr);
        rg.addColorStop(0, 'rgba(70, 120, 50, .28)');
        rg.addColorStop(1, 'rgba(70, 120, 50, 0)');
        g.fillStyle = rg;
        g.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
      }
    }
    if (o.vien) {
      // ánh viền đom đóm hắt lên mép quay về giữa màn
      var benPhai = o.vien > 0;
      var xr = benPhai ? x1 : x0;
      var bw = (x1 - x0) * 0.35;
      var vg = g.createLinearGradient(xr, 0, benPhai ? xr - bw : xr + bw, 0);
      vg.addColorStop(0, 'rgba(' + sac.ff + ', .3)');
      vg.addColorStop(0.25, 'rgba(' + sac.ff + ', .1)');
      vg.addColorStop(1, 'rgba(' + sac.ff + ', 0)');
      g.fillStyle = vg;
      g.fillRect(x0 - 2, o.y0, x1 - x0 + 4, o.y1 - o.y0);
      var dg = g.createLinearGradient(0, o.y0, 0, o.y1);
      dg.addColorStop(0, 'rgba(0, 0, 0, .55)');
      dg.addColorStop(0.35, 'rgba(0, 0, 0, 0)');
      g.fillStyle = dg;
      g.fillRect(x0 - 2, o.y0, x1 - x0 + 4, o.y1 - o.y0);
    }
    g.restore();
  }

  /** Bờ suối: tâm và nửa bề rộng theo độ sâu v (0 xa → 1 sát mép dưới). */
  function suoi(s, v) {
    var w = s.w;
    return {
      c: w * 0.5 + w * (s.portrait ? 0.1 : 0.07) * Math.sin(v * 4.4 + 0.9) * (0.3 + v),
      r: w * (s.portrait ? (0.025 + 0.3 * Math.pow(v, 1.3)) : (0.02 + 0.3 * Math.pow(v, 1.35)))
    };
  }

  function duongSuoi(s, ctx) {
    var GY = s.GY;
    var k;
    ctx.beginPath();
    for (k = 0; k <= 30; k++) {
      var v = k / 30;
      var b = suoi(s, v);
      var y = GY + (s.h - GY) * v;
      if (k) ctx.lineTo(b.c - b.r, y); else ctx.moveTo(b.c - b.r, y);
    }
    for (k = 30; k >= 0; k--) {
      var v2 = k / 30;
      var b2 = suoi(s, v2);
      ctx.lineTo(b2.c + b2.r, GY + (s.h - GY) * v2);
    }
    ctx.closePath();
  }

  /** Nền của một sắc: trời, ba lớp cây + sương, đất, suối, tán lá, dây leo, nấm. */
  function dungNen(s, sac) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var GY = s.GY;
    var rand = E.mulberry32(5150);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var k;
    var sg = sac.suong;
    var sau = hex(sac.troi[2]);
    var den = [1, 6, 4];

    var tr = g.createLinearGradient(0, 0, 0, h);
    tr.addColorStop(0, sac.troi[0]);
    tr.addColorStop(0.32, sac.troi[1]);
    tr.addColorStop(GY / h - 0.02, sac.troi[2]);
    tr.addColorStop(GY / h + 0.04, sac.troi[3]);
    tr.addColorStop(1, sac.troi[3]);
    g.fillStyle = tr;
    g.fillRect(0, 0, w, h);
    // ánh sâu trong rừng (nhiều đom đóm xa), ép dẹt theo chân trời
    g.save();
    g.translate(w * 0.5, GY * 0.9);
    g.scale(1, 0.5);
    var qu = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.55);
    qu.addColorStop(0, 'rgba(' + sg.join(',') + ', .4)');
    qu.addColorStop(0.5, 'rgba(' + sg.join(',') + ', .12)');
    qu.addColorStop(1, 'rgba(' + sg.join(',') + ', 0)');
    g.fillStyle = qu;
    g.fillRect(-w, -w, w * 2, w * 2);
    g.restore();

    function suongPhu(a) {
      var m = g.createLinearGradient(0, 0, 0, GY + u * 4);
      m.addColorStop(0, 'rgba(' + sg.join(',') + ', 0)');
      m.addColorStop(0.55, 'rgba(' + sg.join(',') + ', ' + (a * 0.4).toFixed(3) + ')');
      m.addColorStop(1, 'rgba(' + sg.join(',') + ', ' + a.toFixed(3) + ')');
      g.fillStyle = m;
      g.fillRect(0, 0, w, GY + u * 4);
    }

    // lớp xa: hai tầng thân mảnh rải ngẫu nhiên, càng xa càng chìm vào sương
    for (var tang = 0; tang < 2; tang++) {
      var soXa = (s.portrait ? 6 : 15) + tang * (s.portrait ? 2 : 4);
      for (k = 0; k < soXa; k++) {
        var xx = (k + rand()) / soXa * w;
        var ww = u * (tang ? 0.9 + rand() * 1.4 : 0.4 + rand() * 0.7);
        var chim = tang ? 0.22 + rand() * 0.25 : 0.05 + rand() * 0.12;
        thanCay(g, { xt: xx + (rand() - 0.5) * u * 2, xb: xx, y0: -u, y1: GY - u * (tang ? 0 : 0.6), wt: ww * 0.8, wb: ww * 1.15, pha: rand() * 9,
          mau: tron(sau, den, chim), toi: tron(sau, den, chim + 0.25) }, sac, rand);
      }
      if (!tang) suongPhu(0.18);
    }
    suongPhu(0.26);
    // lớp giữa: thân sẫm hơn, đứng hai bên
    var soGiua = s.portrait ? 6 : 10;
    for (k = 0; k < soGiua; k++) {
      var ben = k % 2 ? 1 : -1;
      var xg = w * 0.5 + ben * w * (s.portrait ? 0.3 + rand() * 0.2 : 0.22 + rand() * 0.27);
      var wg = u * (1.6 + rand() * 1.8);
      thanCay(g, { xt: xg + (rand() - 0.5) * u * 3, xb: xg, y0: -u, y1: GY + u * 0.6, wt: wg * 0.75, wb: wg, pha: rand() * 9,
        mau: tron(sau, den, 0.45), toi: tron(sau, den, 0.75), van: false, vien: -ben }, sac, rand);
    }
    suongPhu(0.12);

    // đất: mép trên gồ ghề, tối dần xuống
    g.beginPath();
    g.moveTo(0, h);
    for (k = 0; k <= 40; k++) {
      var gx = k / 40 * w;
      g.lineTo(gx, GY - u * (0.4 + 0.8 * Math.abs(Math.sin(k * 1.7))) * (0.6 + rand() * 0.6));
    }
    g.lineTo(w, h);
    g.closePath();
    var dg = g.createLinearGradient(0, GY - u, 0, h);
    dg.addColorStop(0, tron(hex(sac.troi[3]), sg, 0.25));
    dg.addColorStop(0.45, sac.troi[3]);
    dg.addColorStop(1, '#010302');
    g.fillStyle = dg;
    g.fill();
    // sương là là mặt đất: mép đất mềm đi, không thành vạch cứng
    var sl = g.createLinearGradient(0, GY - u * 3, 0, GY + (h - GY) * 0.35);
    sl.addColorStop(0, 'rgba(' + sg.join(',') + ', 0)');
    sl.addColorStop(0.3, 'rgba(' + sg.join(',') + ', .26)');
    sl.addColorStop(1, 'rgba(' + sg.join(',') + ', 0)');
    g.fillStyle = sl;
    g.fillRect(0, GY - u * 3, w, (h - GY) * 0.35 + u * 3);

    // suối: mặt nước lấy ánh sâu trong rừng, xa sáng hơn gần
    g.save();
    duongSuoi(s, g);
    var nu = g.createLinearGradient(0, GY, 0, h);
    nu.addColorStop(0, tron(sau, sg, 0.75));
    nu.addColorStop(0.35, tron(sau, sg, 0.2));
    nu.addColorStop(1, tron(sau, den, 0.7));
    g.fillStyle = nu;
    g.fill();
    g.clip();
    // phản chiếu thân cây xa: vệt dọc mờ
    for (k = 0; k < 40; k++) {
      g.fillStyle = 'rgba(0, 0, 0, ' + (0.08 + rand() * 0.14).toFixed(3) + ')';
      g.fillRect(rand() * w, GY, u * (0.3 + rand() * 1.2), (h - GY) * (0.2 + rand() * 0.5));
    }
    // gợn nước: nét ngang ngắn ánh sương
    for (k = 0; k < 160; k++) {
      var v = Math.pow(rand(), 1.3);
      var b = suoi(s, v);
      var ry = GY + (h - GY) * v;
      var rx = b.c + (rand() * 2 - 1) * b.r * 0.9;
      var rl = u * (0.6 + rand() * 2.4) * (0.4 + v * 1.4);
      g.fillStyle = 'rgba(' + sg.join(',') + ', ' + (0.12 + rand() * 0.2 * (1 - v)).toFixed(3) + ')';
      g.fillRect(rx - rl / 2, ry, rl, Math.max(1, u * 0.08 * (0.5 + v)));
    }
    g.restore();
    // đá + cỏ dọc hai bờ
    for (k = 0; k < 70; k++) {
      var v3 = 0.04 + Math.pow(rand(), 0.8) * 0.96;
      var b3 = suoi(s, v3);
      var y3 = GY + (h - GY) * v3;
      var x3 = b3.c + (rand() < 0.5 ? -1 : 1) * b3.r * (0.95 + rand() * 0.15);
      var r3 = u * (0.25 + rand() * 0.9) * (0.4 + v3 * 1.3);
      g.fillStyle = tron([4, 14, 10], sg, 0.12 + rand() * 0.1);
      g.beginPath();
      g.ellipse(x3, y3, r3 * 1.4, r3 * 0.7, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(' + sg.join(',') + ', .16)';
      g.beginPath();
      g.ellipse(x3 - r3 * 0.2, y3 - r3 * 0.35, r3 * 0.9, r3 * 0.25, 0, 0, TAU);
      g.fill();
    }
    // cỏ dọc chân trời
    g.lineCap = 'round';
    for (k = 0; k < 420; k++) {
      var cxg = rand() * w;
      var cyg = GY - u * 0.3 + Math.pow(rand(), 2) * (h - GY) * 0.9;
      var vv = (cyg - GY) / (h - GY);
      var bs = suoi(s, Math.max(0, vv));
      if (Math.abs(cxg - bs.c) < bs.r * 1.05) continue;
      var cl = u * (0.5 + rand() * 1.3) * (0.6 + vv * 2);
      g.strokeStyle = tron([3, 10, 6], sg, 0.08 + rand() * 0.16 * (1 - vv));
      g.lineWidth = Math.max(1, u * 0.12 * (0.6 + vv));
      g.beginPath();
      g.moveTo(cxg, cyg);
      g.quadraticCurveTo(cxg + (rand() - 0.5) * cl * 0.6, cyg - cl * 0.6, cxg + (rand() - 0.5) * cl, cyg - cl);
      g.stroke();
    }

    // lớp gần: cổ thụ to, vỏ sần, viền sáng phía trong
    s.thanGan.forEach(function (o) {
      thanCay(g, { xt: o.xt, xb: o.xb, y0: -u * 2, y1: o.y1, wt: o.wt, wb: o.wb, pha: o.pha,
        mau: tron([16, 32, 22], sg, 0.16), toi: '#020604', van: true, sang: o.vien > 0, vien: o.vien }, sac, rand);
    });

    // nấm phát quang ở gốc cây gần
    s.nam.forEach(function (n) {
      var rr = n.r;
      var gl = g.createRadialGradient(n.x, n.y - rr, 0, n.x, n.y - rr, rr * 5);
      gl.addColorStop(0, 'rgba(' + sac.nam + ', .3)');
      gl.addColorStop(1, 'rgba(' + sac.nam + ', 0)');
      g.fillStyle = gl;
      g.fillRect(n.x - rr * 5, n.y - rr * 6, rr * 10, rr * 10);
      g.fillStyle = 'rgba(' + sac.nam + ', .35)';
      g.fillRect(n.x - rr * 0.12, n.y - rr * 1.1, rr * 0.24, rr * 1.1);
      var mu = g.createLinearGradient(0, n.y - rr * 1.7, 0, n.y - rr);
      mu.addColorStop(0, 'rgba(' + sac.nam + ', .95)');
      mu.addColorStop(1, 'rgba(' + sac.nam + ', .35)');
      g.fillStyle = mu;
      g.beginPath();
      g.ellipse(n.x, n.y - rr * 1.1, rr * 0.75, rr * 0.55, 0, Math.PI, TAU);
      g.fill();
    });

    // tán lá rủ mép trên: chùm lá sẫm, vài lá hứng ánh đom đóm
    for (k = 0; k < (s.portrait ? 520 : 720); k++) {
      var lx = rand() * w;
      var tam = Math.abs(lx / w - 0.5);
      var sauLa = s.h * (0.04 + 0.12 * Math.pow(rand(), 2) * (0.4 + tam * 2));
      var ly = Math.pow(rand(), 1.6) * sauLa;
      var hong = rand();
      g.fillStyle = hong < 0.12 ? 'rgba(' + sac.ff + ', .1)' : tron([1, 6, 4], sg, rand() * 0.14);
      la(g, lx, ly, u * (1.2 + rand() * 2.2), u * (0.35 + rand() * 0.5), Math.PI * 0.5 + (rand() - 0.5) * 2.4);
    }
    // dây leo rủ xuống (chỉ hai bên)
    for (k = 0; k < (s.portrait ? 6 : 9); k++) {
      var ben2 = k % 2 ? 1 : -1;
      var dx0 = w * 0.5 + ben2 * w * (0.18 + rand() * 0.32);
      var dl = h * (0.12 + rand() * 0.22);
      var pv = rand() * TAU;
      g.strokeStyle = 'rgba(3, 10, 6, .9)';
      g.lineWidth = Math.max(1, u * 0.12);
      g.beginPath();
      for (var j = 0; j <= 20; j++) {
        var yv = dl * j / 20;
        var xv = dx0 + Math.sin(j * 0.4 + pv) * u * 0.8;
        if (j) g.lineTo(xv, yv); else g.moveTo(xv, yv);
        if (j % 2 === 1) {
          g.stroke();
          g.fillStyle = tron([2, 9, 5], sg, 0.1 + rand() * 0.1);
          la(g, xv, yv, u * (0.8 + rand() * 0.6), u * 0.32, Math.PI * 0.5 + (j % 4 === 1 ? 0.9 : -0.9));
          g.beginPath();
          g.moveTo(xv, yv);
        }
      }
      g.stroke();
    }
    return c;
  }

  /** Lá dương xỉ: cuống cong, lá chét so le nhỏ dần về ngọn, mép trên hứng sáng. Gốc ở (0, giữa). */
  function dungDuongXi(s, rand) {
    var L = Math.round(s.u * 26);
    var H = Math.round(L * 0.5);
    var c = E.makeCanvas(L, H);
    var g = c.getContext('2d');
    var my = H * 0.62;
    function diem(t) {
      return [t * L * 0.98, my - Math.pow(t, 2.2) * H * 0.42 + Math.sin(t * 3) * H * 0.03];
    }
    var N = 34;
    for (var k = 1; k < N; k++) {
      var tt = k / N;
      var p = diem(tt);
      var q = diem(Math.min(1, tt + 0.01));
      var huong = Math.atan2(q[1] - p[1], q[0] - p[0]);
      var dai = L * 0.17 * Math.pow(Math.sin(Math.PI * Math.min(1, tt * 1.05 + 0.04)), 0.8) * (1.05 - tt * 0.45);
      for (var ben = -1; ben <= 1; ben += 2) {
        var goc = huong + ben * (1.05 - tt * 0.35);
        var lg = g.createLinearGradient(p[0], p[1], p[0] + Math.cos(goc) * dai, p[1] + Math.sin(goc) * dai);
        lg.addColorStop(0, '#05140b');
        lg.addColorStop(1, ben < 0 ? '#21452a' : '#0d2716');
        g.fillStyle = lg;
        la(g, p[0], p[1] + ben * 0.5, dai, dai * 0.2, goc);
      }
    }
    g.strokeStyle = '#08190e';
    g.lineWidth = Math.max(1.2, s.u * 0.22);
    g.beginPath();
    for (var j = 0; j <= 30; j++) {
      var d = diem(j / 30);
      if (j) g.lineTo(d[0], d[1]); else g.moveTo(d[0], d[1]);
    }
    g.stroke();
    return { c: c, oy: my };
  }

  /** Vị trí trên dải ngân hà đom đóm của mốc D, cho hạt có toạ độ dải (sr, nhanh, lech, lechR). */
  function trenDai(s, D, sr, nhanh, lech, lechR, out) {
    var RD = s.RD;
    var r0 = sr * RD;
    var r = r0 + D.lo * (1 - sr) + lechR * RD * (0.05 + 0.1 * sr);
    r *= (1 + 0.75 * (1 - D.G)) * (1 + 1.1 * D.R);
    var quay = D.dir * (0.9 * D.q + 0.35 * D.q * D.q) * Math.pow(0.32 / (sr + 0.12), 0.55);
    var th = nhanh * Math.PI + XOAN * Math.log(1 + sr * 9) * D.dir + lech + quay - D.dir * 1.1 * (1 - D.G);
    var ex = Math.cos(th) * r * s.kx;
    var ey = Math.sin(th) * r * s.ky;
    out[0] = s.w * 0.5 + ex * s.cn - ey * s.sn;
    out[1] = s.h * 0.5 + ex * s.sn + ey * s.cn;
  }

  E.define('dom-dom', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;
      var P = s.portrait;
      s.GY = Math.round(h * (P ? 0.8 : 0.77));
      s.bx = P ? 0.42 : 0.3;
      s.by = P ? 0.22 : 0.28;
      // hình dải ngân hà: elip nghiêng phủ cả màn
      s.RD = Math.sqrt(w * w + h * h) * 0.5 * (P ? 0.95 : 1.0);
      s.kx = P ? 0.62 : 1;
      s.ky = P ? 1 : 0.6;
      var ng = P ? 0.2 : -0.2;
      s.cn = Math.cos(ng);
      s.sn = Math.sin(ng);

      // cổ thụ gần: hai bên mép
      s.thanGan = P ? [
        { xt: w * 0.02, xb: w * 0.06, y1: h + u * 2, wt: u * 7, wb: u * 9, pha: 1.3, vien: 1 },
        { xt: w * 0.99, xb: w * 0.95, y1: h + u * 2, wt: u * 6, wb: u * 8, pha: 4.1, vien: -1 },
        { xt: w * 0.84, xb: w * 0.82, y1: h * 0.86, wt: u * 2.6, wb: u * 3.4, pha: 2.2, vien: -1 }
      ] : [
        { xt: w * 0.035, xb: w * 0.055, y1: h + u * 2, wt: u * 8, wb: u * 10, pha: 1.3, vien: 1 },
        { xt: w * 0.155, xb: w * 0.165, y1: h * 0.88, wt: u * 3, wb: u * 4, pha: 2.7, vien: 1 },
        { xt: w * 0.965, xb: w * 0.94, y1: h + u * 2, wt: u * 7, wb: u * 9.5, pha: 4.1, vien: -1 },
        { xt: w * 0.845, xb: w * 0.85, y1: h * 0.86, wt: u * 2.6, wb: u * 3.4, pha: 5.2, vien: -1 }
      ];
      s.nam = [];
      s.thanGan.forEach(function (o) {
        for (var k = 0; k < 4; k++) {
          s.nam.push({ x: o.xb + (o.vien > 0 ? 1 : -1) * o.wb * (0.6 + k * 0.28 + rand() * 0.2), y: Math.min(o.y1, h * 0.93) - u * (0.2 + rand() * 0.8), r: u * (0.4 + rand() * 0.45) });
        }
      });

      s.nen = SAC.map(function (sac) { return dungNen(s, sac); });

      // sương trôi: dải mờ quanh chân trời, dựng ở độ phân giải thấp rồi phóng to
      s.suongTroi = SAC.map(function (sac) {
        var MW = 320;
        var MH = 80;
        var c = E.makeCanvas(MW, MH);
        var g = c.getContext('2d');
        var r2 = E.mulberry32(77);
        for (var k = 0; k < 70; k++) {
          var x = r2() * MW;
          var y = MH * (0.35 + r2() * 0.4);
          var rr = MH * (0.15 + r2() * 0.3);
          var gl = g.createRadialGradient(x, y, 0, x, y, rr);
          gl.addColorStop(0, 'rgba(' + sac.suong.join(',') + ', .36)');
          gl.addColorStop(1, 'rgba(' + sac.suong.join(',') + ', 0)');
          g.fillStyle = gl;
          g.save();
          g.translate(x, y);
          g.scale(2.4, 1);
          g.translate(-x, -y);
          g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
          g.restore();
        }
        return c;
      });

      // sprite đom đóm theo từng sắc: chấm thường, bokeh gần, ánh tia
      var R = Math.max(6, Math.round(u * 2.2));
      s.dom = SAC.map(function (sac) {
        var tia = E.makeCanvas(R * 4, R * 4);
        var tg = tia.getContext('2d');
        var C = R * 2;
        [[1, 0], [0, 1]].forEach(function (d) {
          var lg = tg.createLinearGradient(C - d[0] * C, C - d[1] * C, C + d[0] * C, C + d[1] * C);
          lg.addColorStop(0, 'rgba(' + sac.ff + ', 0)');
          lg.addColorStop(0.5, 'rgba(' + sac.loi + ', .8)');
          lg.addColorStop(1, 'rgba(' + sac.ff + ', 0)');
          tg.fillStyle = lg;
          var dd = Math.max(1, R * 0.07);
          tg.fillRect(C - d[0] * C - d[1] * dd, C - d[1] * C - d[0] * dd, d[0] * C * 2 + d[1] * dd * 2, d[1] * C * 2 + d[0] * dd * 2);
        });
        return {
          cham: E.glow(R, [[0, 'rgba(' + sac.loi + ', 1)'], [0.1, 'rgba(' + sac.loi + ', .95)'], [0.22, 'rgba(' + sac.ff + ', .62)'],
            [0.5, 'rgba(' + sac.ff + ', .16)'], [1, 'rgba(' + sac.ff + ', 0)']]),
          bokeh: E.glow(R * 2, [[0, 'rgba(' + sac.ff + ', .3)'], [0.55, 'rgba(' + sac.ff + ', .22)'], [0.8, 'rgba(' + sac.ff + ', .1)'], [1, 'rgba(' + sac.ff + ', 0)']]),
          may: E.glow(R * 3, [[0, 'rgba(' + sac.ff + ', .5)'], [0.35, 'rgba(' + sac.ff + ', .2)'], [1, 'rgba(' + sac.ff + ', 0)']]),
          loi: E.glow(R * 6, [[0, 'rgba(' + sac.loi + ', .85)'], [0.18, 'rgba(' + sac.ff + ', .45)'], [0.5, 'rgba(' + sac.ff + ', .12)'], [1, 'rgba(' + sac.ff + ', 0)']]),
          tia: tia
        };
      });
      s.R = R;

      // đom đóm: lớp 0 xa / 1 giữa / 2 gần (bokeh); nhà ở ngoài khối chữ là chính
      var dd = [];
      var so = [Math.round(100 * day), Math.round(80 * day), Math.round(14 * day)];
      for (var L = 0; L < 3; L++) {
        for (i = 0; i < so[L]; i++) {
          var x;
          var y;
          var thu = 0;
          do {
            x = rand() * w;
            y = L === 0 ? h * (0.15 + rand() * 0.65) : L === 1 ? h * (0.08 + rand() * 0.86) : h * (0.05 + rand() * 0.9);
            thu++;
          } while (thu < 30 && (matNa(s, x, y) < (L === 2 ? 0.95 : 0.5) || (L === 2 && Math.abs(x / w - 0.5) < 0.3)));
          var bien = [1.5, 4, 7][L] * u;
          dd.push({
            L: L, x: x, y: y,
            ax: bien * (0.5 + rand()), bx: bien * 0.5 * rand(), ay: bien * (0.4 + rand() * 0.8), by: bien * 0.4 * rand(),
            f1: 0.12 + rand() * 0.3, f2: 0.25 + rand() * 0.45, f3: 0.1 + rand() * 0.3, f4: 0.3 + rand() * 0.4,
            p1: rand() * TAU, p2: rand() * TAU, p3: rand() * TAU, p4: rand() * TAU,
            sp: 0.9 + rand() * 1.6, ph: rand() * TAU, co: [0.4, 0.75, 1.1][L] * (0.7 + rand() * 0.6),
            sr: Math.pow(rand(), 0.8), nhanh: rand() < 0.5 ? 0 : 1, lech: (rand() + rand() - 1) * 0.35, lechR: rand() + rand() - 1,
            tia: L === 1 && rand() < 0.35
          });
        }
      }
      s.dd = dd;

      // bụi sáng của dải (xuất hiện khi chuyển cảnh)
      var bui = [];
      for (i = 0; i < Math.round(1400 * day); i++) {
        var halo = rand() < 0.3;
        bui.push({
          sr: halo ? 0.1 + rand() * 0.9 : Math.pow(rand(), 0.75),
          nhanh: rand() < 0.5 ? 0 : 1,
          lech: halo ? rand() * TAU : (rand() + rand() + rand() - 1.5) * 0.42,
          lechR: (rand() + rand() - 1) * (halo ? 3 : 1),
          sp: 3 + rand() * 7, ph: rand() * TAU, to: Math.pow(rand(), 3), sang: rand() < 0.3, a: halo ? 0.5 : 1
        });
      }
      s.bui = bui;
      // thân dải: quầng lớn dọc hai nhánh
      var may = [];
      for (i = 0; i < 96; i++) {
        may.push({ sr: 0.05 + (i % 48) / 48 * 0.95 + rand() * 0.02, nhanh: i < 48 ? 0 : 1, lech: (rand() - 0.5) * 0.2, lechR: rand() - 0.5, co: 0.7 + rand() * 0.6 });
      }
      s.may = may;

      // dương xỉ tiền cảnh hai góc dưới
      s.xi = dungDuongXi(s, rand);
      var la2 = [];
      var goc = [[0.0, 1.0], [1.0, 1.0]];
      goc.forEach(function (gc, ben) {
        for (var k = 0; k < (P ? 6 : 7); k++) {
          var trai = ben === 0;
          var g0 = -0.15 - k * 0.2 - rand() * 0.1;          // toả từ ngang lên gần đứng
          la2.push({ x: w * gc[0] + (trai ? 1 : -1) * u * (1 + rand() * 4), y: h * gc[1] + u * (1 + rand() * 1.5),
            goc: trai ? g0 : Math.PI - g0, lat: !trai, dai: u * (16 + rand() * 10) * (P ? 1.05 : 1), pha: rand() * TAU, sp: 0.5 + rand() * 0.4 });
        }
      });
      s.la = la2;
      s.tam = [0, 0];
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var burst = Math.min(1, s.burst);
      var NS = SAC.length;

      /* ── mốc đang chạy + trọng số sắc (nền gốc → mốc 1 → mốc 2, hoà chồng theo thứ tự) ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < TONG) {
          dau = i;
          break;
        }
      }
      var tso = [0, 0, 0];
      tso[vong(goc + dau, NS)] = 1;
      var dang = [];
      for (i = dau; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0) continue;
        var gi = goc + i + 1;
        var fs = E.smooth((q - 0.3) / 0.65);
        for (k = 0; k < NS; k++) tso[k] *= 1 - fs;
        tso[vong(gi, NS)] += fs;
        var G = E.smooth(q / 0.45);
        var Rr = E.smooth((q - 0.7) / 0.95);
        dang.push({
          q: q, G: G, R: Rr, pal: vong(gi, NS), dir: gi % 2 ? 1 : -1,
          lo: s.RD * (0.03 + 0.6 * E.smooth((q - 0.5) / 0.5)),
          V: E.smooth(q / 0.38) * (1 - E.smooth((q - 0.8) / 0.95)) * burst,
          m: E.smooth(q / 0.5) * (1 - E.smooth((q - 0.7) / 0.95)) * burst
        });
      }

      /* ── nền ── */
      var veNen = false;
      for (k = 0; k < NS; k++) {
        if (tso[k] < 0.004) continue;
        ctx.globalAlpha = veNen ? tso[k] : 1;
        ctx.drawImage(s.nen[k], 0, 0);
        veNen = true;
      }
      // sương trôi chậm quanh chân trời
      var mx = -w * 0.2 + Math.sin(t * 0.045) * w * 0.12;
      for (k = 0; k < NS; k++) {
        if (tso[k] < 0.004) continue;
        // sương dựng đậm rồi vẽ mờ: kênh alpha 8 bit không bị bậc thang thành vạch ngang khi phóng to
        ctx.globalAlpha = tso[k] * 0.25;
        ctx.drawImage(s.suongTroi[k], mx, s.GY - h * 0.3, w * 1.5, h * 0.4);
        ctx.drawImage(s.suongTroi[k], -mx - w * 0.3, s.GY - h * 0.18, w * 1.5, h * 0.28);
      }
      ctx.globalAlpha = 1;

      /* ── vị trí đom đóm (bay cong + bị hút vào dải) ── */
      var dd = s.dd;
      var P = s.tam;
      var vt = s.vt || (s.vt = []);
      var m = 0;
      for (k = 0; k < dang.length; k++) m = Math.max(m, dang[k].m);
      for (i = 0; i < dd.length; i++) {
        var f = dd[i];
        var x = f.x + f.ax * Math.sin(t * f.f1 + f.p1) + f.bx * Math.sin(t * f.f2 + f.p2);
        var y = f.y + f.ay * Math.sin(t * f.f3 + f.p3) + f.by * Math.cos(t * f.f4 + f.p4);
        for (k = 0; k < dang.length; k++) {
          var D = dang[k];
          if (D.m <= 0) continue;
          trenDai(s, D, f.sr, f.nhanh, f.lech, f.lechR, P);
          x += (P[0] - x) * D.m;
          y += (P[1] - y) * D.m;
        }
        var nh = 0.5 + 0.5 * Math.sin(t * f.sp + f.ph);
        var sang = 0.1 + 0.9 * nh * nh * nh;
        var mn = matNa(s, x, y);
        mn = mn + (1 - mn) * m * 0.8;
        vt[i] = [x, y, sang * (0.15 + 0.85 * mn) * (f.L === 0 ? 0.75 : 1)];
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      /* ── phản chiếu xuống suối (cắt theo mặt nước) ── */
      ctx.save();
      duongSuoi(s, ctx);
      ctx.clip();
      var GY = s.GY;
      for (k = 0; k < NS; k++) {
        if (tso[k] < 0.01) continue;
        var spr = s.dom[k].cham;
        for (i = 0; i < dd.length; i++) {
          var p = vt[i];
          if (p[1] > GY || dd[i].L === 2) continue;
          var ry = GY + (GY - p[1]) * 0.55;
          if (ry > h) continue;
          var rx = p[0] + Math.sin(t * 1.7 + ry * 0.05) * u * 0.35;
          var rr = s.R * dd[i].co * 0.9;
          ctx.globalAlpha = Math.min(1, p[2] * 0.4 * tso[k]);
          ctx.drawImage(spr, rx - rr, ry - rr * 0.6, rr * 2, rr * 1.2);
        }
      }
      ctx.restore();

      /* ── dải ngân hà đom đóm: quầng thân + lõi + bụi ── */
      for (k = 0; k < dang.length; k++) {
        var Dk = dang[k];
        if (Dk.V <= 0) continue;
        var bo = s.dom[Dk.pal];
        // cả rừng bừng sáng theo
        ctx.globalAlpha = 0.07 * Dk.V;
        ctx.fillStyle = 'rgb(' + SAC[Dk.pal].ff + ')';
        ctx.fillRect(0, 0, w, h);
        // lõi giữa: sáng rực lúc dải đầy, tắt khi lõi mở thành vòng
        var lop = Dk.V * (1 - E.smooth((Dk.q - 0.45) / 0.45));
        if (lop > 0) {
          var Rl = s.RD * 0.42 * (0.6 + 0.4 * Dk.G);
          ctx.globalAlpha = Math.min(1, 0.5 * lop);
          ctx.save();
          ctx.translate(w * 0.5, h * 0.5);
          ctx.rotate(Math.atan2(s.sn, s.cn));
          ctx.scale(s.kx, s.ky);
          ctx.drawImage(bo.loi, -Rl, -Rl, Rl * 2, Rl * 2);
          ctx.restore();
        }
        // thân dải: quầng to dọc hai nhánh xoắn
        var Rm = bo.may.width / 2;
        for (i = 0; i < s.may.length; i++) {
          var mm = s.may[i];
          trenDai(s, Dk, mm.sr, mm.nhanh, mm.lech, mm.lechR, P);
          var rq = u * (5 + 11 * mm.sr) * mm.co * (1 + 0.5 * Dk.R);
          var aq = 0.2 * Dk.V * Dk.G * (0.4 + 0.6 * matNa(s, P[0], P[1]) * Dk.R + 0.6 * (1 - Dk.R));
          if (aq <= 0) continue;
          ctx.globalAlpha = Math.min(1, aq);
          ctx.drawImage(bo.may, P[0] - rq, P[1] - rq, rq * 2, rq * 2);
        }
        // bụi sáng: ngàn đốm nhỏ lấp lánh trong dải
        var mau = SAC[Dk.pal];
        var Rb = s.R;
        var mnDk = E.smooth((Dk.q - 0.6) / 0.4);
        for (i = 0; i < s.bui.length; i++) {
          var b = s.bui[i];
          trenDai(s, Dk, b.sr, b.nhanh, b.lech, b.lechR, P);
          if (P[0] < -u * 2 || P[0] > w + u * 2 || P[1] < -u * 2 || P[1] > h + u * 2) continue;
          var lap = 0.5 + 0.5 * Math.sin(Dk.q * b.sp + b.ph);
          var mk = matNa(s, P[0], P[1]);
          var ab = Dk.V * b.a * (0.35 + 0.65 * lap * lap) * (1 - mnDk + mnDk * mk) * (1 - 0.4 * Dk.R);
          if (ab <= 0.001) continue;
          ctx.globalAlpha = Math.min(1, ab);
          if (b.to > 0.45) {
            var rb = Rb * (0.3 + b.to * 0.45) * (0.7 + 0.5 * lap);
            ctx.drawImage(bo.cham, P[0] - rb, P[1] - rb, rb * 2, rb * 2);
          } else {
            ctx.fillStyle = 'rgb(' + (b.sang ? mau.loi : mau.ff) + ')';
            var r1 = Math.max(0.8, u * (0.07 + b.to * 0.2));
            ctx.fillRect(P[0] - r1, P[1] - r1, r1 * 2, r1 * 2);
          }
        }
      }

      /* ── đom đóm ── */
      for (k = 0; k < NS; k++) {
        if (tso[k] < 0.01) continue;
        var bk = s.dom[k];
        var Rc = s.R;
        for (i = 0; i < dd.length; i++) {
          var fi = dd[i];
          var pi = vt[i];
          var a = pi[2] * tso[k];
          if (a < 0.01) continue;
          if (fi.L === 2) {
            // bokeh gần: đốm to mờ, mất nét
            var rk = Rc * 2 * fi.co * (0.9 + 0.2 * a);
            ctx.globalAlpha = Math.min(1, a * 0.75);
            ctx.drawImage(bk.bokeh, pi[0] - rk, pi[1] - rk, rk * 2, rk * 2);
            continue;
          }
          var rc = Rc * fi.co * (0.75 + 0.45 * a + 0.4 * m);
          ctx.globalAlpha = Math.min(1, a);
          ctx.drawImage(bk.cham, pi[0] - rc, pi[1] - rc, rc * 2, rc * 2);
          if (fi.tia && a > 0.55) {
            var rt = Rc * fi.co * 1.6 * (a - 0.4);
            ctx.globalAlpha = Math.min(1, (a - 0.55) * 2.2);
            ctx.drawImage(bk.tia, pi[0] - rt, pi[1] - rt, rt * 2, rt * 2);
          }
        }
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      /* ── dương xỉ tiền cảnh: đung đưa nhẹ quanh gốc ── */
      var xi = s.xi;
      for (i = 0; i < s.la.length; i++) {
        var lf = s.la[i];
        var sc = lf.dai / xi.c.width;
        ctx.save();
        ctx.translate(lf.x, lf.y);
        ctx.rotate(lf.goc + Math.sin(t * lf.sp + lf.pha) * 0.035 + Math.sin(t * lf.sp * 2.3 + lf.pha * 2) * 0.012);
        ctx.scale(sc, lf.lat ? -sc : sc);
        ctx.drawImage(xi.c, 0, -xi.oy);
        ctx.restore();
      }

      /* ── nệm tối nhẹ sau chữ + tối bốn góc ── */
      var cx = w * 0.5;
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.38);
      nem.addColorStop(0, 'rgba(2, 12, 6, .3)');
      nem.addColorStop(0.6, 'rgba(2, 12, 6, .12)');
      nem.addColorStop(1, 'rgba(2, 12, 6, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.38, cx, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(1, 5, 3, 0)');
      vig.addColorStop(1, 'rgba(1, 5, 3, .55)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
