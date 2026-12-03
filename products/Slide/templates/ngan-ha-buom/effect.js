/*
 * Mẫu cưới "Bướm Ngân Hà" (ngan-ha-buom) — user gửi ảnh mẫu 2026-10-25: trời vũ trụ TÍM HỒNG, một dải ngân hà mây
 * bụi màu hồng tím vắt chéo từ trái trên xuống phải dưới, sao trắng li ti dày đặc, vài ngôi loé bốn cánh. Thêm:
 *   - BƯỚM KHÔNG GIAN vỗ cánh bay khắp khung (assets/js/butterfly-kit.js — dáng 3 chiều lấy từ mẫu "Đêm trăng bên
 *     hồ", cánh màu vũ trụ, nhịp vỗ đập nhanh nâng chậm như bướm thật);
 *   - CHỮ DO BƯỚM TẠO RA (assets/js/butterfly-text.js): bướm bay tới đậu lên nét chữ, rắc bụi sáng vẽ dần nên chữ, rồi
 *     cất cánh bay đi để lại chữ. Trên màn chiếu bướm chữ vẽ ở canvas phủ `fx-buom` NẰM TRÊN chữ (bướm đậu lên chữ);
 *     ở video thì bộ xuất tự dựng qua `stars.bo` trong video.js.
 *
 * Cách dựng trời sao học từ mẫu "Dải Ngân Hà" (templates/dai-ngan-ha/effect.js — đọc phần ⚠️ ở đó):
 *   dải ngân hà CHÍNH LÀ sao dày đặc dồn quanh trục dải; lõi sao là MỘT ĐIỂM ẢNH ĐẶC; khác cỡ bằng ĐỘ SÁNG;
 *   dải dựng ở độ phân giải thấp đúng tỉ lệ khung rồi vẽ 1:1; hạt mịn là lớp riêng ở đúng cỡ màn; chuyển cảnh là
 *   BẺ CONG ĐỒNG HỒ (tw += TUA * smooth) chứ không nhân vào tốc độ.
 * ⚠️ Mọi chuyển động tính THẲNG từ t — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;
  var BUNG = 3.2;          // một nhịp chuyển cảnh kéo dài bấy nhiêu giây
  var TUA = 4.5;           // tua thêm bấy nhiêu giây đường đi trong nhịp ấy (trời trôi nhanh lên rồi chậm lại)

  /* Trục dải: đi từ (0, TRUC_A) bên trái xuống (1, TRUC_A + TRUC_B) bên phải, uốn nhẹ. DÙNG CHUNG cho lớp mây và
     chỗ rắc sao — lệch nhau là sao một nơi, mây một nẻo. */
  var TRUC_A = 0.22;
  var TRUC_B = 0.5;
  var TRUC_CONG = 0.06;

  /* Hạt chữ — KHỚP template.css (nhb-in 3600ms, --i * 220ms; nhb-out 1150ms, --i * 25ms) và `stars` của video.js */
  var HAT_MOI_DONG = 240;
  var NHIP_DONG = 0.22;
  var NHIP_TAN = 0.025;

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function trucY(u) {
    return TRUC_A + TRUC_B * u + Math.sin(u * 2.6 + 0.4) * TRUC_CONG;
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /** Một tầng sao (xem dai-ngan-ha: lõi một điểm ảnh đặc, độ sáng luỹ thừa 4, sao dồn quanh trục dải). */
  function buildStars(W, H, rand, so, sangMax, toNhat, domDai, chiLayDiem) {
    var c = chiLayDiem ? null : E.makeCanvas(W, H);
    var g = c ? c.getContext('2d') : null;
    var ds = [];
    for (var i = 0; i < so; i++) {
      var x, y;
      if (rand() < domDai) {
        var ok = false;
        for (var thu = 0; thu < 12 && !ok; thu++) {
          var uu = rand();
          var ng = (rand() + rand() + rand() - 1.5) * 0.17;
          x = Math.floor(uu * W);
          y = Math.floor((trucY(uu) + ng) * H);
          ok = y >= 0 && y < H;
        }
        if (!ok) { x = Math.floor(rand() * W); y = Math.floor(rand() * H); }
      } else {
        x = Math.floor(rand() * W);
        y = Math.floor(rand() * H);
      }
      var m = Math.pow(rand(), 4);
      var a = Math.min(1, (0.05 + m * 1.15) * sangMax);
      // sắc: đa số trắng, một ít hồng phấn và tím oải hương — như ảnh mẫu
      var am = rand();
      var mau = am < 0.16 ? '255, 214, 240' : am > 0.88 ? '222, 208, 255' : '252, 248, 255';
      if (chiLayDiem) {
        /* ox/oy: phần lẻ dưới điểm ảnh RIÊNG mỗi ngôi (lấy bằng hàm băm, không ăn vào dãy rand) — xem veSaoSang. */
        ds.push({ x: x, y: y, ox: E.hash2(i, 71), oy: E.hash2(i, 73), a: a, mau: mau,
          r: m > 0.8 ? 0.7 + (m - 0.8) / 0.2 * toNhat : 0, pha: rand() * TAU, sp: 0.3 + rand() * 1.1 });
        continue;
      }
      if (m > 0.82 && toNhat > 1) {
        var r = 0.7 + (m - 0.82) / 0.18 * toNhat;
        g.fillStyle = 'rgba(' + mau + ', ' + (a * 0.16).toFixed(3) + ')';
        g.beginPath();
        g.arc(x + 0.5, y + 0.5, r * 1.9, 0, TAU);
        g.fill();
      }
      g.fillStyle = 'rgba(' + mau + ', ' + a.toFixed(3) + ')';
      g.fillRect(x, y, 1, 1);
    }
    return chiLayDiem ? ds : c;
  }

  /* ⚠️ Mỗi ngôi tự làm tròn vị trí cho lõi sao nét — nhưng toạ độ gốc là SỐ NGUYÊN và cả tầng trôi cùng một độ dời,
     nên trước đây CẢ NGHÌN NGÔI bước một điểm ảnh trong CÙNG MỘT KHUNG: đo được khung nhọn gấp 3,6 lần hai khung kề
     (user báo "sao giật", 2026-10-25). Cộng phần lẻ riêng (ox/oy) để mỗi ngôi bước vào một lúc khác nhau. */
  function veSaoSang(ctx, ds, w, h, dx, dy, t, manh) {
    for (var i = 0; i < ds.length; i++) {
      var n = ds[i];
      var x = Math.round(wrap(n.x + n.ox + dx, w));
      var y = Math.round(wrap(n.y + n.oy + dy, h));
      var a = n.a * manh * (0.62 + 0.38 * Math.sin(t * n.sp + n.pha));
      if (n.r > 0) {
        ctx.fillStyle = 'rgba(' + n.mau + ', ' + (a * 0.18).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x + 0.5, y + 0.5, n.r * 1.9, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(' + n.mau + ', ' + (a * 0.5).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x + 0.5, y + 0.5, n.r, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(' + n.mau + ', ' + a.toFixed(3) + ')';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  /**
   * DẢI MÂY NGÂN HÀ hồng tím: dựng ở độ phân giải thấp ĐÚNG TỈ LỆ KHUNG, vẽ 1:1 lên khung.
   * Mây là những cụm nhỏ dày (không phải vài cục to — cục to ra vệt khói bôi), kèm mấy VỆT BỤI TỐI chạy dọc thân dải
   * như ảnh mẫu (một vệt sẫm vắt theo chiều dải ở mép trên) và vài vệt cắt ngang.
   */
  function buildBand(NW, NH, seed, day, sang0) {
    NW = Math.max(1, Math.round(NW) || 1);
    NH = Math.max(1, Math.round(NH) || 1);
    var c = E.makeCanvas(NW, NH);
    var g = c.getContext('2d');
    var img = g.createImageData(NW, NH);
    var d = img.data;
    var i, j, k;
    var cuc = [];
    for (i = 0; i < 140; i++) {
      cuc.push({
        u: E.hash2(seed + 90, i) * 1.1 - 0.05,
        n: (E.hash2(seed + 91, i) - 0.5) * 1.6,
        r: 0.02 + E.hash2(seed + 92, i) * 0.045,
        k: (E.hash2(seed + 93, i) - 0.45) * 0.9
      });
    }
    var doc = [];   // vệt bụi chạy DỌC thân dải
    for (i = 0; i < 4; i++) {
      doc.push({
        off: (E.hash2(seed, i * 5 + 1) - 0.5) * 1.2,
        w: 0.1 + E.hash2(seed, i * 5 + 2) * 0.16,
        sau: 0.35 + E.hash2(seed, i * 5 + 3) * 0.45,
        lan: 3 + E.hash2(seed, i * 5 + 4) * 5,
        u0: E.hash2(seed, i * 5 + 5)
      });
    }
    var cat = [];   // vệt bụi cắt ngang
    for (i = 0; i < 5; i++) {
      cat.push({ u: E.hash2(seed + 7, i), w: 0.02 + E.hash2(seed + 8, i) * 0.04, sau: 0.3 + E.hash2(seed + 9, i) * 0.4 });
    }
    for (j = 0; j < NH; j++) {
      var v = j / (NH - 1);
      for (i = 0; i < NW; i++) {
        var u = i / (NW - 1);
        var ngang = (v - trucY(u)) / day;            // lệch khỏi trục, theo bề dày dải
        var sang = Math.exp(-ngang * ngang * 1.6) * sang0;
        for (k = 0; k < cuc.length; k++) {
          var du = (u - cuc[k].u) * NW / NH * 0.6;
          var dn = (ngang - cuc[k].n) * day;
          var dd = (du * du + dn * dn) / (cuc[k].r * cuc[k].r);
          if (dd < 4) sang *= 1 + cuc[k].k * Math.exp(-dd);
        }
        for (k = 0; k < doc.length; k++) {
          var e = (ngang - doc[k].off - Math.sin(u * doc[k].lan + doc[k].u0 * 6) * 0.25) / (doc[k].w / day * 0.5);
          // vệt dọc đứt đoạn: chỉ sẫm trên một khúc của thân dải
          var khuc = Math.exp(-Math.pow((u - doc[k].u0) / 0.35, 2));
          sang *= 1 - doc[k].sau * Math.exp(-e * e) * khuc;
        }
        for (k = 0; k < cat.length; k++) {
          var ec = (u - cat[k].u + ngang * 0.04) / cat[k].w;
          sang *= 1 - cat[k].sau * Math.exp(-ec * ec);
        }
        if (sang < 0) sang = 0;
        var p = (j * NW + i) * 4;
        var am = Math.min(1, Math.abs(ngang) * 0.8);
        // lõi hồng phấn sáng, mép ngả tím mận
        d[p] = 236 - am * 70;
        d[p + 1] = 178 - am * 80;
        d[p + 2] = 226 - am * 40;
        d[p + 3] = Math.min(1, sang) * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Lớp hạt mịn ở ĐÚNG CỠ MÀN (trộn vào dải độ phân giải thấp là vón cục). */
  function buildGrain(W, H, seed) {
    W = Math.max(1, Math.round(W) || 1);
    H = Math.max(1, Math.round(H) || 1);
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var img = g.createImageData(W, H);
    var d = img.data;
    for (var j = 0; j < H; j++) {
      var v = j / H;
      for (var i = 0; i < W; i++) {
        var hv = E.hash2(i + seed, j);
        // hạt dày hơn trong lòng dải
        var ng = (v - trucY(i / W)) / 0.2;
        var nguong = 0.9 - 0.1 * Math.exp(-ng * ng);
        if (hv < nguong) continue;
        var p = (j * W + i) * 4;
        var a = (hv - nguong) / (1 - nguong);
        d[p] = 250; d[p + 1] = 232; d[p + 2] = 252;
        d[p + 3] = a * a * 110;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Ngôi sao loé bốn cánh (như mấy ngôi trong ảnh mẫu). */
  function buildFlare(R) {
    R = Math.max(2, Math.round(R) || 2);
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R * 0.45);
    q.addColorStop(0, 'rgba(255, 255, 255, .95)');
    q.addColorStop(0.25, 'rgba(255, 220, 248, .45)');
    q.addColorStop(1, 'rgba(230, 180, 255, 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(255, 250, 255, .9)';
    [[1, 0.06], [0.06, 1]].forEach(function (k) {
      g.beginPath();
      g.moveTo(R - R * k[0], R);
      g.quadraticCurveTo(R, R, R, R - R * k[1]);
      g.quadraticCurveTo(R, R, R + R * k[0], R);
      g.quadraticCurveTo(R, R, R, R + R * k[1]);
      g.quadraticCurveTo(R, R, R - R * k[0], R);
      g.fill();
    });
    return c;
  }

  function veTang(ctx, anh, w, h, dx, dy, alpha) {
    var ox = wrap(dx, w);
    var oy = wrap(dy, h);
    ctx.globalAlpha = alpha;
    ctx.drawImage(anh, ox - w, oy - h, w, h);
    ctx.drawImage(anh, ox, oy - h, w, h);
    ctx.drawImage(anh, ox - w, oy, w, h);
    ctx.drawImage(anh, ox, oy, w, h);
    ctx.globalAlpha = 1;
  }

  // ── Đàn bướm bay khắp khung ──────────────────────────────────────────────

  /** Một điểm ngẫu nhiên trên cạnh khung (lùi ra ngoài `m`), cạnh chọn theo `canh` 0..3. */
  function diemCanh(canh, f, w, h, m) {
    if (canh === 0) return [f * w, -m];
    if (canh === 1) return [w + m, f * h];
    if (canh === 2) return [f * w, h + m];
    return [-m, f * h];
  }

  /**
   * Vị trí con bướm nền tại t — bay TỪNG CHẶNG (user 2026-10-25: "một vài con bay ở vị trí cố định và quanh vị trí
   * đó, muốn bay nhiều hướng ngẫu nhiên và có sự uốn lượn"). Bản đầu dùng đường Lissajous quanh tâm khung — tần số
   * nhỏ nên con nào cũng quanh quẩn một vùng.
   * Mỗi chặng: vào từ một cạnh ngẫu nhiên, đi qua HAI điểm ngẫu nhiên trong khung theo đường cong, ra ở một cạnh KHÁC;
   * dọc đường uốn lượn sang hai bên vài nhịp, lúc gần lúc xa. Hết chặng (đã ra khỏi khung) thì chặng sau bắt đầu
   * ngoài khung theo hướng mới — chỗ nối nằm ngoài màn nên không thấy nhảy.
   * Hàm thuần theo t (băm theo số chặng) để video xuất ra giống hệt màn chiếu. Trả [x, y, z].
   */
  function buomNen(b, t, w, h, u) {
    var tt = t + b.off;
    var k = Math.floor(tt / b.D);
    var q = tt / b.D - k;
    var hs = function (j) { return E.hash2(b.id * 977 + k, j); };
    var m = u * 7;
    var c0 = Math.floor(hs(1) * 4);
    var c1 = (c0 + 1 + Math.floor(hs(2) * 3)) % 4;            // cạnh ra KHÁC cạnh vào
    var S = diemCanh(c0, 0.1 + 0.8 * hs(3), w, h, m);
    var T = diemCanh(c1, 0.1 + 0.8 * hs(4), w, h, m);
    var A = [w * (0.08 + 0.84 * hs(5)), h * (0.08 + 0.84 * hs(6))];
    var B = [w * (0.08 + 0.84 * hs(7)), h * (0.08 + 0.84 * hs(8))];
    var e = q;
    var mt = 1 - e;
    var x = mt * mt * mt * S[0] + 3 * mt * mt * e * A[0] + 3 * mt * e * e * B[0] + e * e * e * T[0];
    var y = mt * mt * mt * S[1] + 3 * mt * mt * e * A[1] + 3 * mt * e * e * B[1] + e * e * e * T[1];
    // tiếp tuyến -> pháp tuyến để uốn lượn sang hai bên đường bay
    var dx = 3 * mt * mt * (A[0] - S[0]) + 6 * mt * e * (B[0] - A[0]) + 3 * e * e * (T[0] - B[0]);
    var dy = 3 * mt * mt * (A[1] - S[1]) + 6 * mt * e * (B[1] - A[1]) + 3 * e * e * (T[1] - B[1]);
    var dl = Math.hypot(dx, dy) || 1;
    var nhipLuon = 3 + Math.floor(hs(9) * 4);                  // 3–6 nhịp lượn mỗi chặng
    var bienDo = u * (2.5 + hs(10) * 3.5);
    var luon = Math.sin(q * Math.PI * nhipLuon + hs(11) * TAU) * bienDo
      + Math.sin(t * 2.3 + b.ph) * u * 0.35;                   // chao nhẹ theo nhịp cánh
    x += (-dy / dl) * luon;
    y += (dx / dl) * luon;
    /* gần / xa: một nhịp dài theo chặng + một nhịp ngắn riêng mỗi con — bay VỀ PHÍA người xem rồi RA XA nhiều lần,
       nhờ vậy thấy được cả mặt trước lẫn sau lưng con bướm (user 2026-10-25: "xoay ngang, dọc, trước, sau"). */
    var z = 0.5 + 0.32 * Math.sin(q * Math.PI * (1 + hs(12) * 2) + hs(13) * TAU) + 0.22 * Math.sin(t * 0.55 + b.ph * 1.7);
    return [x, y, z < 0 ? 0 : z > 1 ? 1 : z];
  }

  /**
   * TƯ THẾ con bướm nền (user 2026-10-25: "bay lượn, xoay ngang, dọc, trước, sau với nhiều góc độ hình dáng hơn").
   * Bản trước giữ mặt cánh / dáng thân gần như cố định cho mỗi con, nên con nào cũng chỉ được nhìn từ một kiểu góc.
   *   - mặt cánh (face) và dáng thân (upright) TRÔI CHẬM theo thời gian: lúc chính diện xoè cánh, lúc chỉ thấy cạnh
   *     cánh, lúc thân dựng đứng, lúc nằm ngang theo hướng bay;
   *   - nghiêng người theo KHÚC QUANH (lượn vòng thì nghiêng hẳn) + một nhịp chao lớn;
   *   - vận tốc theo chiều sâu lớn hơn: bay về phía người xem thì thấy từ phía trước, bay ra xa thì thấy lưng;
   *   - mỗi chặng khoảng một nửa số con LỘN MỘT VÒNG trên không ở một chỗ ngẫu nhiên.
   * Hàm thuần theo t (băm theo số chặng) — video ra giống hệt màn chiếu.
   */
  function tuThe(B, b, t, p0, p1, p2, w, h) {
    var turn = Math.atan2(p0[1] - p1[1], p0[0] - p1[0]) - Math.atan2(p1[1] - p2[1], p1[0] - p2[0]);
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    var face = 0.55 + 0.45 * Math.sin(t * 0.37 + b.ph * 1.3);
    var upright = 0.45 + 0.45 * Math.sin(t * 0.29 + b.ph * 2.1);
    var bank = turn * 3 + Math.sin(t * 0.53 + b.ph) * 0.8;
    var tt = t + b.off;
    var k = Math.floor(tt / b.D);
    var q = tt / b.D - k;
    if (E.hash2(b.id * 977 + k, 21) < 0.55) {
      var r0 = 0.2 + 0.6 * E.hash2(b.id * 977 + k, 22);
      var rq = (q - r0) / 0.07;
      if (rq > 0) bank += TAU * E.smooth(rq);       // xong vòng thì cộng đủ 2π = như cũ, không giật
    }
    return B.frameOf(p0[0] - p1[0], p0[1] - p1[1], (p0[2] - p1[2]) * (w + h) * 0.9, bank, face, upright);
  }

  // ── Lớp CHỮ do bướm tạo ra (chỉ ở màn chiếu thật) ────────────────────────

  /**
   * Canvas phủ `fx-buom` cho bướm chữ. Gắn lên CHÍNH phần tử canvas hiệu ứng (`canvas.__lopBuom`) chứ không gắn vào
   * `s`: khung chung dựng lại `s` mỗi lần đổi cỡ màn.
   * ⚠️ Đặt NGAY SAU #stage (NẰM TRÊN chữ): bướm đậu LÊN chữ. Đặt dưới chữ thì chữ che mất bướm.
   * ⚠️ Chỉ khi đúng là canvas `.fx` của trang chiếu: trang quản trị "xuất video hiệu ứng" / Studio Admin cũng gọi
   *    createEffect chế độ chạy thật, chèn vào đó là lạc một ô trống vào bố cục của họ (bài học Sao rơi V2).
   */
  function lopBuom(s) {
    var cv = s.canvas;
    if (s.manual || !cv || !cv.parentNode || !cv.classList.contains('fx')) return null;
    if (!window.SlideButterflyText || !window.SlideStarText) return null;
    if (!cv.__lopBuom) {
      var c = document.createElement('canvas');
      c.className = 'fx fx-buom';
      c.setAttribute('aria-hidden', 'true');
      c.style.pointerEvents = 'none';
      var san = document.getElementById('stage');
      var sau = san && san.parentNode === cv.parentNode ? san : cv;
      sau.parentNode.insertBefore(c, sau.nextSibling);
      cv.__lopBuom = { cv: c, ctx: c.getContext('2d'), bo: null, co: '', ban: false };
    }
    var lop = cv.__lopBuom;
    var cw = lop.cv.clientWidth || window.innerWidth;
    var ch = lop.cv.clientHeight || window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.max(1, Math.round(cw * dpr));
    var H = Math.max(1, Math.round(ch * dpr));
    var khoa = W + 'x' + H;
    if (khoa !== lop.co) {
      // đổi cỡ màn: dựng bộ bướm MỚI — bướm đang bay theo toạ độ cũ mà giữ lại là đậu lệch chỗ
      lop.co = khoa;
      lop.cv.width = W;
      lop.cv.height = H;
      var doc = ch > cw * 1.25;
      var u = doc ? Math.min(cw * 0.0145, ch * 0.0115) : Math.min(cw * 0.01, ch * 0.0178);
      lop.bo = window.SlideButterflyText.tao({ co: u / 19.2 });
      lop.ban = true;
    }
    return lop;
  }

  function veLopBuom(s, t) {
    var cv = s.canvas;
    var lop = cv && cv.__lopBuom;
    if (!lop) return;
    lopBuom(s);
    var g = lop.ctx;
    if (!lop.bo || !lop.bo.con()) {
      if (lop.ban) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, lop.cv.width, lop.cv.height);
        lop.ban = false;
      }
      return;
    }
    var dpr = lop.cv.width / (lop.cv.clientWidth || window.innerWidth);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, lop.cv.width, lop.cv.height);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    lop.bo.ve(g, t);
    lop.ban = true;
  }

  function gieoChu(lop, node, t, kieu) {
    var ST = window.SlideStarText;
    var dong = node.querySelectorAll('.sc-line');
    for (var i = 0; i < dong.length; i++) {
      var el = dong[i];
      var k = parseFloat(el.style.getPropertyValue('--i'));
      if (!isFinite(k)) k = i;
      var diem = ST.mocTuDong(el, null, HAT_MOI_DONG);
      if (!diem.length) continue;
      lop.bo.them(diem, { t0: t + k * (kieu === 'ra' ? NHIP_TAN : NHIP_DONG), kieu: kieu });
    }
  }

  E.define('ngan-ha-buom', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;
      s.tang = [
        { anh: buildStars(W, H, rand, Math.round(5600 * day), 0.5, 0, 0.62), toc: 0.2 },
        { anh: buildStars(W, H, rand, Math.round(2800 * day), 0.72, 0, 0.55), toc: 0.6 },
        { anh: buildStars(W, H, rand, Math.round(1100 * day), 0.92, 1.0, 0.42), toc: 1.4 }
      ];
      s.saoSang = buildStars(W, H, rand, Math.round(460 * day), 1, 1.4, 0.3, true);
      s.hat = buildGrain(W, H, 29);
      var NW = 300;
      var NH = Math.max(40, Math.round(NW * h / w));
      s.bandChinh = buildBand(NW, NH, 17, 0.17, 1);
      s.bandMo = buildBand(NW, NH, 53, 0.36, 0.55);   // quầng tím rộng ôm lấy dải chính
      s.flare = buildFlare(Math.round(Math.max(30, u * 3)));

      var nhay = [];
      for (i = 0; i < (s.portrait ? 12 : 18); i++) {
        nhay.push({ x: 0.04 + rand() * 0.92, y: 0.04 + rand() * 0.92, pha: rand() * TAU, sp: 0.35 + rand() * 0.8, r: 0.35 + rand() * 0.75 });
      }
      s.nhay = nhay;

      // đàn bướm nền: mỗi con bay từng chặng qua khung theo hướng ngẫu nhiên, uốn lượn, lúc gần lúc xa
      s.buom = [];
      var nb = s.portrait ? 6 : 9;
      for (i = 0; i < nb; i++) {
        var D = 12 + rand() * 6;               // một chặng bay qua khung mất 12–18 giây (thong thả như bướm thật)
        s.buom.push({
          id: i + 1,
          color: i % 3,
          shape: (i * 3 + 1) % 4,
          D: D,
          off: rand() * D * 4,                 // so le: mỗi con đang ở một chỗ khác nhau trên chặng của nó
          ph: rand() * TAU,
          hz: 5.5 + rand() * 2.5,
          size: u * (1.0 + rand() * 0.5),
          face: 0.7 + rand() * 0.25,
          upright: 0.35 + rand() * 0.4
        });
      }
      // vùng chữ giữa khung — bướm nền bay qua đây thì mờ bớt cho chữ dễ đọc
      s.vungChu = s.portrait ? { rx: w * 0.44, ry: h * 0.24 } : { rx: w * 0.3, ry: h * 0.3 };
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      // chuyển cảnh = bẻ cong đồng hồ (xem dai-ngan-ha): trời trôi nhanh lên rồi chậm lại, không bao giờ lùi
      /* ⚠️ Mốc đã rơi khỏi danh sách (effect-2d chỉ giữ 8 mốc) vẫn phải tính TRỌN quãng tua của nó — bỏ đi là đồng
         hồ lùi lại TUA giây, sao giật ngược về chỗ cũ rồi chạy lại (đo được vọt 43× ở mốc thứ 10, 2026-10-25). */
      var tw = t + TUA * (ev.dropsGone || 0);
      var bung = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = E.clamp01((t - ev.drops[i]) / BUNG);
        if (t >= ev.drops[i]) tw += TUA * E.smooth(q);
        if (q > 0 && q < 1) bung = Math.max(bung, Math.sin(q * Math.PI));
      }

      // ── trời tím đêm ──
      var troi = ctx.createLinearGradient(0, 0, w * 0.4, h);
      troi.addColorStop(0, '#120819');
      troi.addColorStop(0.5, '#1d0f28');
      troi.addColorStop(1, '#13091b');
      ctx.fillStyle = troi;
      ctx.fillRect(0, 0, w, h);

      // ── dải mây ngân hà hồng tím: nghiêng qua lại rất khẽ, thở nhẹ ──
      var nghieng = Math.sin(tw * 0.04) * 0.01;
      var tho = 0.5 + Math.sin(tw * 0.08) * 0.05 + bung * 0.12;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(w / 2, h / 2);
      ctx.rotate(nghieng);
      var kx = w * 1.06;
      var ky = h * 1.06;
      ctx.globalAlpha = Math.min(1, tho * 0.5);
      ctx.drawImage(s.bandMo, -kx / 2, -ky / 2, kx, ky);
      ctx.globalAlpha = Math.min(1, tho);
      ctx.drawImage(s.bandChinh, -kx / 2, -ky / 2, kx, ky);
      ctx.restore();

      // ── các tầng sao trôi dọc trục dải (thị sai: gần nhanh, xa chậm) ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.tang.length; i++) {
        var tg = s.tang[i];
        veTang(ctx, tg.anh, w, h, tw * tg.toc * u * 0.26, tw * tg.toc * u * 0.12 + Math.sin(tw * 0.03 + i) * u, 1);
      }
      veSaoSang(ctx, s.saoSang, w, h, tw * 2.4 * u * 0.26, tw * 2.4 * u * 0.12, t, 1 + bung * 0.15);
      veTang(ctx, s.hat, w, h, tw * u * 0.05, tw * u * 0.024, 0.6 + bung * 0.1);
      ctx.restore();

      // ── sao loé bốn cánh, nhịp so le ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var R = s.flare.width / 2;
      for (i = 0; i < s.nhay.length; i++) {
        var n = s.nhay[i];
        var k = Math.pow(0.5 + 0.5 * Math.sin(tw * n.sp + n.pha), 3);
        var sc = n.r * (0.35 + k * 0.75);
        ctx.globalAlpha = 0.15 + k * 0.8;
        ctx.drawImage(s.flare, n.x * w - R * sc, n.y * h - R * sc, R * 2 * sc, R * 2 * sc);
      }
      ctx.restore();

      // ── nệm tối giữa khung + tối bốn góc (chữ trắng phải đọc được trên dải mây sáng) ──
      var nem = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.4);
      nem.addColorStop(0, 'rgba(12, 4, 18, .42)');
      nem.addColorStop(0.6, 'rgba(12, 4, 18, .18)');
      nem.addColorStop(1, 'rgba(12, 4, 18, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(8, 2, 12, 0)');
      vig.addColorStop(1, 'rgba(8, 2, 12, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // ── đàn bướm không gian bay khắp khung ──
      var B = window.SlideButterfly;
      if (B && !(s.opts && s.opts.quiet)) {
        var sp = B.spark();
        var nb = Math.round(s.buom.length * Math.max(0.5, ev.detail));
        for (i = 0; i < nb; i++) {
          var b = s.buom[i];
          var p0 = buomNen(b, t, w, h, u);
          var p1 = buomNen(b, t - 0.08, w, h, u);
          var p2 = buomNen(b, t - 0.16, w, h, u);
          var z = p0[2];
          var size = b.size * (0.45 + 0.6 * z);
          var ex = (p0[0] - w / 2) / s.vungChu.rx;
          var ey = (p0[1] - h / 2) / s.vungChu.ry;
          var chua = 0.35 + 0.65 * E.smooth((Math.sqrt(ex * ex + ey * ey) - 0.6) / 0.6);
          var alpha = (0.55 + 0.45 * z) * chua;
          var pha = t * b.hz + b.ph / TAU;
          var y0 = p0[1] + B.bobAt(pha) * size * 0.2;
          // vệt bụi phấn
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (var kk = 1; kk <= 6; kk++) {
            var pk = buomNen(b, t - kk * 0.07, w, h, u);
            var fa = alpha * 0.4 * (1 - kk / 7) * (0.45 + 0.55 * Math.sin(t * 8 - kk * 1.3 + b.ph));
            if (fa < 0.02) continue;
            var rr = size * (0.3 - kk * 0.03);
            ctx.globalAlpha = fa;
            ctx.drawImage(sp, pk[0] - rr, pk[1] - rr, rr * 2, rr * 2);
          }
          ctx.restore();
          var fr = tuThe(B, b, t, p0, p1, p2, w, h);
          B.draw(ctx, b, p0[0], y0, size, fr, B.flapAt(pha), alpha);
        }
      }

      // lớp bướm tạo chữ (canvas phủ, chỉ có ở màn chiếu thật)
      veLopBuom(s, t);
    },

    /* show.js gọi ngay sau khi gắn cảnh mới (đã fitAll). `tRaw` là đồng hồ CHƯA nhân tốc độ — đổi sang đồng hồ
       của draw() bằng s.speed, không thì bướm và chữ lệch nhịp khi khách chỉnh tốc độ. */
    chuHien: function (s, node, tRaw, animate) {
      if (!animate) return;   // cảnh tĩnh (xem trước đứng im, ảnh chụp) không có chữ chạy vào
      var lop = lopBuom(s);
      if (!lop) return;
      var t = tRaw * (s.speed || 1);
      /* ⚠️ Cảnh ĐẦU thường gắn lúc phông viết tay CHƯA TẢI XONG: đo lúc ấy là đo phông dự phòng (rộng hơn hẳn) —
         bướm đậu lệch khỏi nét chữ (đã vấp ở Sao rơi V2 đợt 10). Đợi phông xong mới đo, giữ nguyên mốc t. */
      var F = document.fonts;
      if (F && F.status !== 'loaded' && F.ready) {
        F.ready.then(function () {
          if (!node.isConnected || node.classList.contains('is-leaving')) return;
          gieoChu(lop, node, t, 'vao');
        });
        return;
      }
      gieoChu(lop, node, t, 'vao');
    },

    chuTan: function (s, node, tRaw) {
      var lop = lopBuom(s);
      if (!lop) return;
      gieoChu(lop, node, tRaw * (s.speed || 1), 'ra');
    },

    dongLai: function (s) {
      var cv = s && s.canvas;
      var lop = cv && cv.__lopBuom;
      if (!lop) return;
      if (lop.bo) lop.bo.xoa();
      if (lop.cv.parentNode) lop.cv.parentNode.removeChild(lop.cv);
      cv.__lopBuom = null;
    }
  });
})();
