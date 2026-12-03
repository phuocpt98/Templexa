/*
 * Mẫu cưới "Thiên Hà Ngọc Bích" (thien-ha-ngoc) — user đặt 2026-10-27: "3 mẫu slide thông tin cưới liên quan tới sao
 * lấp lánh, thiên hà…, hiệu ứng chuyển cảnh đẹp mắt, tone màu tự chọn".
 *
 * Tông: nền XANH LỤC THẪM gần đen + tay xoắn NGỌC BÍCH / XANH NGỌC + lõi và bụi VÀNG KIM.
 * ⚠️ Khác mẫu "Vũ trụ" (vu-tru: thiên hà tím hồng nhìn thẳng, có hành tinh, sao chổi): ở đây thiên hà nằm NGHIÊNG
 *    trong không gian 3 chiều, quay chậm; lúc chuyển cảnh thì phần lõi quay nhanh hơn rìa (tay xoắn cuộn chặt lại)
 *    rồi nhả ra như cũ.
 * ⚠️ ĐỪNG cho quay vi sai VĨNH VIỄN (mỗi bán kính một tốc độ góc không đổi): tay xoắn cuộn chặt dần theo thời gian —
 *    sau chừng mười giây cả thiên hà thành một cái thanh hình chữ S (đã vấp 2026-10-27; thiên văn gọi là "bài toán
 *    cuộn tay xoắn" — thiên hà thật giữ được tay nhờ sóng mật độ, tức HÌNH tay quay như một khối). Nên: cả khối quay
 *    đều, phần vi sai chỉ là một nhịp có giới hạn trong lúc chuyển cảnh.
 *
 * CHUYỂN CẢNH = THIÊN HÀ XOAY NHANH: bẻ cong đồng hồ quay (tw += TUA * smooth) — cả thiên hà cuộn vút một đoạn rồi chậm
 * lại; LÕI VÀNG đập sáng một nhịp và một VÒNG BỤI VÀNG chạy từ lõi ra dọc mặt đĩa, hạt nào nó đi qua thì loé vàng.
 * ⚠️ Mốc đã rơi khỏi danh sách 8 mốc vẫn cộng trọn TUA (ev.dropsGone) — không thì tới mốc thứ 9 thiên hà quay giật lùi.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.3;
  var BUNG = 3.0;       // một nhịp chuyển cảnh kéo dài chừng ấy giây
  var TUA = 16;         // quay thêm chừng ấy "giây quay" trong một nhịp (~0,8 rad)
  var NGHIENG = 0.46;   // mặt đĩa nhìn nghiêng: trục đứng co còn 46%
  var GOC = -0.3;       // trục lớn của thiên hà xoay nghiêng trên màn
  var XOAN = 2.7;       // độ cuộn của tay xoắn (log)

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function buildStars(W, H, rand, so, sangMax) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    for (var i = 0; i < so; i++) {
      var m = Math.pow(rand(), 4);
      var a = Math.min(1, (0.05 + m * 1.1) * sangMax);
      var am = rand();
      var mau = am < 0.2 ? '196, 255, 236' : am > 0.9 ? '255, 230, 170' : '244, 255, 250';
      g.fillStyle = 'rgba(' + mau + ', ' + a.toFixed(3) + ')';
      g.fillRect(Math.floor(rand() * W), Math.floor(rand() * H), 1, 1);
    }
    return c;
  }

  function buildFlare(R) {
    R = Math.max(2, Math.round(R) || 2);
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 250, .95)');
    q.addColorStop(0.16, 'rgba(255, 220, 140, .5)');
    q.addColorStop(1, 'rgba(255, 200, 120, 0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(R, R, R, 0, TAU);
    g.fill();
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 244, 214, .85)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.045, R - d[1] * R - d[0] * R * 0.045,
        d[0] * R * 2 + d[1] * R * 0.09, d[1] * R * 2 + d[0] * R * 0.09);
    });
    return c;
  }

  /* Sắc hạt theo khoảng cách tới lõi: lõi vàng trắng → vàng kim → ngọc bích → xanh ngọc → xanh lam ở rìa.
     Mỗi hạt thuộc một NHÓM (sắc × bậc sáng) cố định — mỗi khung chỉ đổi fillStyle vài chục lần. */
  var SAC = ['255, 246, 220', '255, 214, 130', '110, 240, 190', '70, 210, 200', '120, 190, 255'];
  var BAC = 4;

  function sacTheoR(r, rand) {
    if (r < 0.07) return 0;
    if (r < 0.16) return rand() < 0.7 ? 1 : 0;
    if (r < 0.55) return rand() < 0.12 ? 1 : (rand() < 0.62 ? 2 : 3);
    return rand() < 0.5 ? 3 : 4;
  }

  var QUAY = 0.05;      // tốc độ góc của cả khối (rad / giây quay)

  /* ── Nhiễu fbm cho TINH VÂN NỀN (dùng hàm băm E.hash2 — sin(x*12.98…) phóng to nổi vân ngang) ── */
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
    for (var o = 0; o < 5; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  /** Tinh vân nền rất mờ ở các góc (ngọc lục bảo, chút vàng và tím), độ phân giải thấp rồi phóng lên. */
  function buildNebula(NW, NH, w, h) {
    NW = Math.max(1, NW | 0);
    NH = Math.max(1, NH | 0);
    var c = E.makeCanvas(NW, NH);
    var g = c.getContext('2d');
    var img = g.createImageData(NW, NH);
    var d = img.data;
    var S = Math.min(w, h);
    var dam = [[0.08, 0.12, 0.42, [20, 120, 100], [120, 240, 200]], [0.95, 0.88, 0.42, [20, 90, 110], [110, 220, 230]],
      [0.92, 0.1, 0.3, [120, 90, 30], [255, 210, 140]], [0.06, 0.92, 0.3, [20, 80, 90], [120, 220, 210]]];
    for (var j = 0; j < NH; j++) {
      var v = j / (NH - 1);
      for (var i = 0; i < NW; i++) {
        var u = i / (NW - 1);
        var n = fbm(u * 3.4 * w / h, v * 3.4, 41);
        var n2 = fbm(u * 7 * w / h + 5, v * 7 + 9, 83);
        var bui = 1 - 0.75 * Math.max(0, Math.min(1, (n2 - 0.55) / 0.13));
        var R = 0, G = 0, B = 0, A = 0;
        for (var k = 0; k < dam.length; k++) {
          var dx = (u - dam[k][0]) * w / S;
          var dy = (v - dam[k][1]) * h / S;
          var m = Math.exp(-(dx * dx + dy * dy) / (dam[k][2] * dam[k][2]));
          if (m < 0.02) continue;
          var dens = Math.max(0, Math.min(1, (n * 0.8 + m * 0.55 - 0.6) / 0.36)) * bui;
          if (dens <= 0) continue;
          var a = dens * dens;
          R += (dam[k][3][0] + (dam[k][4][0] - dam[k][3][0]) * dens) * a;
          G += (dam[k][3][1] + (dam[k][4][1] - dam[k][3][1]) * dens) * a;
          B += (dam[k][3][2] + (dam[k][4][2] - dam[k][3][2]) * dens) * a;
          A += a;
        }
        if (A <= 0) continue;
        var p = (j * NW + i) * 4;
        d[p] = R / A;
        d[p + 1] = G / A;
        d[p + 2] = B / A;
        d[p + 3] = Math.min(1, A * 0.32) * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  E.define('thien-ha-ngoc', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;

      var nen = E.makeCanvas(W, H);
      var g = nen.getContext('2d');
      var troi = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75);
      troi.addColorStop(0, '#06201c');
      troi.addColorStop(0.5, '#041512');
      troi.addColorStop(1, '#02090a');
      g.fillStyle = troi;
      g.fillRect(0, 0, W, H);
      var neb = buildNebula(Math.round(W / 6), Math.round(H / 6), W, H);
      g.save();
      g.globalCompositeOperation = 'lighter';
      if ('filter' in g) g.filter = 'blur(' + Math.max(4, Math.round(W / 90)) + 'px)';
      g.globalAlpha = 0.45;   // tinh vân góc chỉ là phông — đậm quá thì nhoè thành cục
      g.drawImage(neb, 0, 0, W, H);
      if ('filter' in g) g.filter = 'none';
      g.globalAlpha = 0.4;
      g.drawImage(neb, 0, 0, W, H);
      g.restore();
      g.drawImage(buildStars(W, H, rand, Math.round(3800 * day), 0.55), 0, 0);
      s.nen = nen;

      // bán kính thiên hà trên màn (theo trục lớn) — khổ dọc thì bám bề ngang
      s.RG = s.portrait ? w * 0.7 : Math.max(w * 0.46, h * 0.75);

      /* Hạt của thiên hà: 72% bám HAI TAY XOẮN (log), còn lại rải đều thành mặt đĩa mờ. Bán kính rải theo hàm mũ —
         dày ở lõi, thưa dần ra rìa. Góc lệch khỏi tay xoắn thu hẹp dần ra ngoài để tay sắc nét ở giữa đĩa. */
      var hat = [];
      var so = Math.round(5200 * day);
      for (i = 0; i < so; i++) {
        /* ⚠️ GIEO LẠI hạt rơi quá rìa, đừng kẹp về 1: kẹp là dồn cả trăm hạt lên đúng vòng r = 1, ra hai cái vành
           cung sáng kỳ quặc ở hai đầu thiên hà. */
        var r = -Math.log(1 - rand() * 0.985) * 0.33;
        while (r > 1) r = -Math.log(1 - rand() * 0.985) * 0.33;
        var th;
        if (rand() < 0.72) {
          var tay = rand() < 0.5 ? 0 : Math.PI;
          var lech = (rand() + rand() + rand() - 1.5) * (0.5 / (1 + r * 2.2));
          th = tay + Math.log(r / 0.04 + 1) * XOAN + lech;
        } else {
          th = rand() * TAU;
        }
        var m = Math.pow(rand(), 2.2);
        var sac = sacTheoR(r, rand);
        var bac = Math.min(BAC - 1, Math.floor((0.25 + m * 0.75) * BAC * (r < 0.16 ? 1 : 0.9)));
        hat.push({ r: r, th: th, z: (rand() - 0.5) * 0.05 * (1 - r), sac: sac, bac: bac, to: m > 0.85 ? 2 : 1.3, mo: i % 5 === 0 });
      }
      s.hat = hat;
      /* VỆT BỤI TỐI chạy dọc MÉP TRONG tay xoắn + ĐỐM HÌNH THÀNH SAO (hồng tím, xanh lam) dọc tay — hai thứ làm thiên
         hà trông như ảnh chụp thật thay vì hai dải chấm đều. Dùng E.hash2 cho khỏi ăn dãy rand (giữ nguyên bố cục cũ). */
      var bui = [];
      for (i = 0; i < Math.round(1500 * day); i++) {
        var rb = 0.08 + Math.pow(E.hash2(i, 11), 0.8) * 0.78;
        var tayb = E.hash2(i, 13) < 0.5 ? 0 : Math.PI;
        bui.push({ r: rb, th: tayb + Math.log(rb / 0.04 + 1) * XOAN - 0.2 + (E.hash2(i, 17) - 0.5) * 0.09,
          to: 1.2 + E.hash2(i, 19) * 1.3, a: 0.12 + E.hash2(i, 23) * 0.2 });   // nhạt + nhỏ: đậm là thành chấm bẩn
      }
      s.bui = bui;
      var dom = [];
      for (i = 0; i < 46; i++) {
        var rd = 0.16 + E.hash2(i, 31) * 0.72;
        var tayd = E.hash2(i, 37) < 0.5 ? 0 : Math.PI;
        dom.push({ r: rd, th: tayd + Math.log(rd / 0.04 + 1) * XOAN + (E.hash2(i, 41) - 0.5) * 0.18,
          hong: E.hash2(i, 43) < 0.62, to: 0.5 + E.hash2(i, 47) * 0.9, pha: E.hash2(i, 53) * TAU });
      }
      s.dom = dom;
      s.nhom = [];
      for (i = 0; i < SAC.length * BAC; i++) s.nhom.push([]);

      s.spLoi = E.glow(Math.max(32, Math.round(s.RG * 0.32)), [[0, 'rgba(255, 222, 140, .95)'], [0.14, 'rgba(255, 176, 70, .55)'],
        [0.45, 'rgba(200, 150, 70, .14)'], [1, 'rgba(120, 200, 160, 0)']]);
      s.spNhan = E.glow(Math.max(8, Math.round(s.RG * 0.05)), [[0, 'rgba(255, 252, 236, 1)'], [0.3, 'rgba(255, 226, 160, .6)'], [1, 'rgba(255, 200, 110, 0)']]);
      s.spHong = E.glow(24, [[0, 'rgba(255, 170, 220, 1)'], [0.3, 'rgba(255, 110, 190, .45)'], [1, 'rgba(255, 90, 170, 0)']]);
      s.spLam = E.glow(24, [[0, 'rgba(200, 230, 255, 1)'], [0.3, 'rgba(120, 180, 255, .45)'], [1, 'rgba(100, 160, 255, 0)']]);
      s.spDia = E.glow(64, [[0, 'rgba(90, 220, 180, .22)'], [0.6, 'rgba(60, 170, 170, .08)'], [1, 'rgba(60, 170, 170, 0)']]);
      s.spQuang = E.glow(16, [[0, 'rgba(110, 240, 200, .9)'], [0.5, 'rgba(70, 200, 190, .3)'], [1, 'rgba(70, 200, 190, 0)']]);
      s.spQuangVang = E.glow(16, [[0, 'rgba(255, 220, 150, .9)'], [0.5, 'rgba(255, 200, 120, .3)'], [1, 'rgba(255, 200, 120, 0)']]);
      s.spBui = E.glow(Math.max(3, Math.round(s.u * 0.32)), [[0, 'rgba(255, 240, 190, 1)'], [0.4, 'rgba(255, 210, 120, .4)'], [1, 'rgba(255, 200, 110, 0)']]);
      s.flare = buildFlare(Math.max(14, Math.round(s.u * 2)));

      var nhay = [];
      for (i = 0; i < (s.portrait ? 14 : 22); i++) {
        nhay.push({ x: rand(), y: rand(), pha: rand() * TAU, sp: 0.35 + rand() * 0.9, r: 0.45 + rand() * 0.75 });
      }
      s.nhay = nhay;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var cx = w / 2;
      var cy = h / 2;

      // ── BẺ CONG ĐỒNG HỒ QUAY + nhịp đập của lõi + vòng bụi vàng ──
      var drops = ev && ev.drops ? ev.drops : [];
      var tw = t + TUA * (ev.dropsGone || 0);
      var dap = 0;
      var vong = -1;     // bán kính (0..1.2) của vòng bụi vàng đang chạy ra, -1 = không có
      var vongA = 0;
      for (i = 0; i < drops.length; i++) {
        var q = (t - drops[i]) / BUNG;
        if (q <= 0) continue;
        tw += TUA * E.smooth(Math.min(1, q));
        if (q < 1) {
          dap = Math.max(dap, Math.sin(Math.PI * E.smooth(q)) * (1 - q * 0.4));
          vong = q * 1.25;
          vongA = E.smooth(q / 0.08) * (1 - E.smooth((q - 0.5) / 0.5));
        }
      }
      dap *= s.burst;
      vongA *= s.burst;

      ctx.drawImage(s.nen, 0, 0);

      var RG = s.RG;
      var cg = Math.cos(GOC);
      var sg = Math.sin(GOC);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // mặt đĩa mờ (elip nghiêng) + lõi vàng
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(GOC);
      ctx.scale(1, NGHIENG);
      ctx.globalAlpha = 0.8 + dap * 0.3;
      ctx.drawImage(s.spDia, -RG * 1.05, -RG * 1.05, RG * 2.1, RG * 2.1);
      ctx.restore();
      /* vệt bụi tối dọc mép trong tay xoắn — vẽ CHỒNG MÀU tối (không cộng sáng), trước lõi và trước hạt sao */
      var gocB = QUAY * tw;
      var cuonB = 0.75 * dap;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgb(2, 14, 12)';
      for (i = 0; i < s.bui.length; i++) {
        var pb = s.bui[i];
        var thb = pb.th + gocB + cuonB * (1 - pb.r) * (1 - pb.r);
        var bx0 = Math.cos(thb) * pb.r * RG;
        var by0 = Math.sin(thb) * pb.r * RG * NGHIENG;
        ctx.globalAlpha = pb.a;
        ctx.fillRect(cx + bx0 * cg - by0 * sg, cy + bx0 * sg + by0 * cg, pb.to, pb.to);
      }
      ctx.globalCompositeOperation = 'lighter';
      var rl = s.spLoi.width / 2 * (1 + dap * 0.35);
      ctx.globalAlpha = Math.min(1, 0.55 + dap * 0.45);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(GOC);
      ctx.scale(1, 0.62);
      ctx.drawImage(s.spLoi, -rl, -rl, rl * 2, rl * 2);
      // nhân sáng nhỏ ở tâm
      var rn = s.spNhan.width / 2 * (1 + dap * 0.5);
      ctx.globalAlpha = Math.min(1, 0.75 + dap * 0.25);
      ctx.drawImage(s.spNhan, -rn, -rn, rn * 2, rn * 2);
      ctx.restore();

      /* ── HẠT SAO CỦA THIÊN HÀ ──
         Mỗi hạt quay quanh lõi với tốc độ góc riêng omega(r) (quay vi sai) → tay xoắn cuộn dần. Chiếu: vòng tròn trên
         mặt đĩa → elip nghiêng (trục đứng co NGHIENG) rồi xoay GOC trên màn. Vẽ toạ độ thực (không làm tròn) — hạt
         chuyển động liên tục, khử răng cưa tự làm mượt, không có chuyện cả nghìn hạt nhảy một điểm ảnh cùng lúc. */
      var nhom = s.nhom;
      for (i = 0; i < nhom.length; i++) nhom[i].length = 0;
      var goc = QUAY * tw;
      var cuon = 0.75 * dap;          // lõi quay vượt lên trước rìa tối đa 0,75 rad rồi nhả ra
      var soHat = Math.round(s.hat.length * Math.max(0.5, ev && ev.detail ? ev.detail : 1));
      var vangX = [];
      var quangX = [];
      for (i = 0; i < soHat; i++) {
        var p = s.hat[i];
        var th = p.th + goc + cuon * (1 - p.r) * (1 - p.r);
        var ox = Math.cos(th) * p.r * RG;
        var oy = (Math.sin(th) * p.r + p.z) * RG * NGHIENG;
        var X = cx + ox * cg - oy * sg;
        var Y = cy + ox * sg + oy * cg;
        if (X < -2 || X > w + 2 || Y < -2 || Y > h + 2) continue;
        nhom[p.sac * BAC + p.bac].push(X, Y, p.to);
        // cứ năm hạt một hạt mang thêm một quầng mờ — các quầng chồng lên nhau thành ánh sáng dọc tay xoắn
        if (p.mo) quangX.push(X, Y, p.sac);
        // vòng bụi vàng đi qua → hạt loé vàng
        if (vong >= 0) {
          var dd = (p.r - vong) / 0.035;
          if (dd > -2.5 && dd < 2.5 && i % 2 === 0) vangX.push(X, Y, Math.exp(-dd * dd));
        }
      }
      var Rq = s.spQuang.width / 2 * (s.RG / 520);
      for (var qi = 0; qi < quangX.length; qi += 3) {
        ctx.globalAlpha = quangX[qi + 2] < 2 ? 0.08 : 0.13;
        ctx.drawImage(quangX[qi + 2] < 2 ? s.spQuangVang : s.spQuang, quangX[qi] - Rq, quangX[qi + 1] - Rq, Rq * 2, Rq * 2);
      }
      ctx.globalAlpha = 1;
      for (var sc = 0; sc < SAC.length; sc++) {
        for (var b = 0; b < BAC; b++) {
          var ds = nhom[sc * BAC + b];
          if (!ds.length) continue;
          ctx.globalAlpha = 1;
          ctx.fillStyle = 'rgba(' + SAC[sc] + ', ' + Math.min(1, (b + 1) / BAC * 1.05).toFixed(3) + ')';
          for (var j = 0; j < ds.length; j += 3) ctx.fillRect(ds[j], ds[j + 1], ds[j + 2], ds[j + 2]);
        }
      }
      // đốm hình thành sao: hồng tím / xanh lam, nhịp thở chậm so le
      var Rd = Math.max(3, s.RG * 0.022);
      for (i = 0; i < s.dom.length; i++) {
        var pd = s.dom[i];
        var thd = pd.th + goc + cuon * (1 - pd.r) * (1 - pd.r);
        var dx0 = Math.cos(thd) * pd.r * RG;
        var dy0 = Math.sin(thd) * pd.r * RG * NGHIENG;
        var rr = Rd * pd.to * (0.85 + 0.15 * Math.sin(t * 0.7 + pd.pha));
        ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 0.5 + pd.pha);
        ctx.drawImage(pd.hong ? s.spHong : s.spLam, cx + dx0 * cg - dy0 * sg - rr, cy + dx0 * sg + dy0 * cg - rr * NGHIENG * 1.6, rr * 2, rr * 2 * NGHIENG * 1.6);
      }
      ctx.globalAlpha = 1;
      if (vangX.length && vongA > 0.01) {
        var Rb = s.spBui.width / 2;
        for (var k = 0; k < vangX.length; k += 3) {
          ctx.globalAlpha = Math.min(1, vangX[k + 2] * vongA * 0.75);
          ctx.drawImage(s.spBui, vangX[k] - Rb, vangX[k + 1] - Rb, Rb * 2, Rb * 2);
        }
      }

      // sao bốn cánh lấp lánh vàng
      var Rf = s.flare.width / 2;
      for (i = 0; i < s.nhay.length; i++) {
        var f = s.nhay[i];
        var kk = 0.5 + 0.5 * Math.sin(t * f.sp + f.pha);
        kk = kk * kk * kk;
        var scf = f.r * (0.35 + kk * 0.75);
        ctx.globalAlpha = 0.1 + kk * 0.85;
        ctx.drawImage(s.flare, f.x * w - Rf * scf, f.y * h - Rf * scf, Rf * 2 * scf, Rf * 2 * scf);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── nệm tối giữa khung (lõi vàng nằm ngay sau chữ) + tối bốn góc ──
      var nem = ctx.createRadialGradient(cx, h * 0.52, 0, cx, h * 0.52, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(2, 12, 10, .5)');
      nem.addColorStop(0.6, 'rgba(2, 12, 10, .22)');
      nem.addColorStop(1, 'rgba(2, 12, 10, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.3, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(1, 6, 6, 0)');
      vig.addColorStop(1, 'rgba(1, 6, 6, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
