/*
 * Mẫu "Dải sao uốn lượn" (sao-luon) — user đặt hàng 2026-10-04:
 *   "phong cách thiết kế giống với Slide 'Màn sao rơi', tuy nhiên sao sẽ có hiệu ứng uốn lượn hơn
 *    và sao sẽ được tập trung ở 2 cạnh trái phải".
 *
 * Giữ NGÔN NGỮ của mẫu `sao-roi`: màn đêm gần như đen, sao trắng bạc, cột sáng mảnh soi từ trên xuống.
 * Khác hẳn ở CHỖ SAO ĐỨNG và CÁCH SAO ĐI:
 *   - `sao-roi` dồn sao thành dải TRẦN và thảm SÀN (trên – dưới), sao gần như đứng yên;
 *   - mẫu này dồn sao thành HAI DẢI DỌC bám mép TRÁI và PHẢI, mỗi dải là một đường UỐN LƯỢN hình rắn,
 *     sao TRÔI DỌC theo đường ấy nên cả dải lượn liên tục. Giữa khung để trống hẳn cho chữ / ảnh.
 *
 * Trong cảnh có: nền đêm hơi sáng ở giữa, một lớp sao nền mờ NƯỚNG SẴN phủ cả khung (cho khỏi đen trơn),
 * hai dải sao uốn lượn ở hai mép, quầng sáng mờ chạy dọc xương sống mỗi dải, mấy cột sáng mảnh dạt
 * về hai bên, và ít hạt sáng trôi rất chậm.
 *
 * Chuyển cảnh (user đặt thêm 2026-10-04, muốn thấy rõ): BỐN NGÔI SAO BĂNG lao xuống dọc hai dải, kéo
 * theo vệt đuôi thon dần; cùng lúc một ĐỢT SÁNG chạy DỌC hai dải từ trên xuống làm sao bừng lên rồi tắt,
 * biên độ uốn nở rộng ra một nhịp và cả khung sáng lên.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ `t` nên video xuất ra
 * giống hệt màn chiếu.
 *
 * ⚠️ `s.density` của effect-2d là MỘT SỐ (hệ số), KHÔNG phải hàm như `R.count()` của photo-kit.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.5;       // quãng chuyển cảnh của khung chung
  var SURGE = 2.6;      // đợt sáng chạy hết một dải mất 2,6 giây

  var SAO_BANG = 4;     // số ngôi sao băng mỗi lần chuyển cảnh
  var BANG_SONG = 1.15; // mỗi ngôi sống 1,15 giây
  var NEN_TREN = '#070a14';
  var NEN_GIUA = '#121a2e';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  /* Băm tất định — sao băng phải sinh ra TỪ `t` chứ không từ Math.random(), không thì video xuất ra
     khác hẳn màn chiếu (khung chung dựng lại từng khung hình theo đúng một mốc `t`). */
  function bam(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function easeOut3(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 3);
  }

  /* ── Đường xương sống của một dải ─────────────────────────────────────────
     `v` = vị trí dọc 0..1 (0 trên, 1 dưới). Cộng BA sóng hình sin lệch tần số: một sóng dài tạo dáng
     uốn lớn, một sóng vừa, một sóng ngắn gợn thêm. Chỉ một sóng thì ra hình chữ S đều đặn, nhìn ra
     cái lò xo chứ không ra dải sao lượn.
     ⚠️ Biên độ còn NỞ THEO `v` nữa — dải phình ở giữa khung, thắt lại ở hai đầu, nhờ vậy nhìn như một
     dải lụa chứ không phải một ống tròn đều. */
  function xuongSong(s, side, v, t, no) {
    var W = s.w;
    var goc = side < 0 ? W * s.mep : W * (1 - s.mep);
    var phoi = 0.55 + 0.45 * Math.sin(v * Math.PI);     // nở ở giữa, thắt hai đầu
    var bien = s.bien * phoi * (1 + no * 0.55);
    var ph = side < 0 ? 0 : 2.1;                         // hai dải lệch pha, không soi gương nhau
    return goc + side * bien * (
      Math.sin(v * 2.1 * TAU + t * 0.21 + ph) * 0.62
      + Math.sin(v * 3.7 * TAU - t * 0.15 + ph * 1.7) * 0.26
      + Math.sin(v * 6.3 * TAU + t * 0.33 + ph * 0.6) * 0.12
    );
  }

  /* Lớp sao nền NƯỚNG MỘT LẦN: rải thưa khắp khung, mờ hẳn, chỉ để nền khỏi đen trơn.
     ⚠️ Vẽ mấy trăm chấm này mỗi khung hình là phí — chúng không chuyển động, chỉ lấp lánh bằng cách
     cả lớp đổi opacity. */
  /** Trời đêm: hơi sáng ở giữa, thẫm dần ra mép. Đứng yên nên nướng một lần. */
  function nuongTroi(s) {
    var c = E.makeCanvas(s.w, s.h);
    var g = c.getContext('2d');
    var bg = g.createRadialGradient(s.w / 2, s.h * 0.46, 0, s.w / 2, s.h * 0.46, Math.max(s.w, s.h) * 0.78);
    bg.addColorStop(0, NEN_GIUA);
    bg.addColorStop(1, NEN_TREN);
    g.fillStyle = bg;
    g.fillRect(0, 0, s.w, s.h);
    return c;
  }

  function nuongNen(s) {
    var W = s.w;
    var H = s.h;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var n = Math.round(420 * s.density);
    for (var i = 0; i < n; i++) {
      var x = s.rand() * W;
      var y = s.rand() * H;
      /* Thưa hẳn ở giữa khung: chỗ ấy dành cho chữ và ảnh. Càng xa trục giữa càng dày. */
      var xa = Math.abs(x / W - 0.5) * 2;
      if (s.rand() > 0.18 + 0.82 * xa * xa) continue;
      var r = 0.4 + s.rand() * s.rand() * 1.5;
      g.globalAlpha = 0.12 + s.rand() * 0.4;
      g.fillStyle = s.rand() < 0.22 ? '#cfd9ff' : '#ffffff';
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  E.define('sao-luon', {
    dropDuration: DROP,

    layout: function (s) {
      var W = s.w;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);
      /* Khổ DỌC hẹp ngang nên hai dải phải nép sát mép hơn và mỏng lại, không thì chúng ăn vào giữa
         khung và đè lên chữ. */
      s.mep = s.portrait ? 0.135 : 0.115;
      s.bien = W * (s.portrait ? 0.062 : 0.052);
      s.day = W * (s.portrait ? 0.05 : 0.042);

      /* ⚠️ NỀN PHẢI NƯỚNG SẴN, ĐỪNG TẠO + TÔ GRADIENT TOÀN KHUNG MỖI KHUNG HÌNH.
         Ở 1920×1080 một lượt `createRadialGradient` + `fillRect` cả khung là phần đắt nhất của cả hàm vẽ,
         mà cái nền ấy ĐỨNG YÊN. Nướng riêng thành hai lớp: `nenTroi` (trời, vẽ đặc) và `nen` (lớp sao mờ,
         vẽ chồng với opacity thở) — hai lượt `drawImage`, không gradient nào cả. */
      s.nenTroi = nuongTroi(s);
      s.nen = nuongNen(s);

      // ── sao của hai dải ──
      var n = Math.round((s.portrait ? 620 : 760) * s.density);
      var sao = [];
      for (i = 0; i < n * 2; i++) {
        /* Dày ở xương sống, thưa dần ra mép dải: lấy TRUNG BÌNH ba số ngẫu nhiên rồi dời về 0 là ra
           phân bố hình chuông. Rải đều thì dải ra một vệt chữ nhật, mất hẳn dáng dải lụa. */
        var off = (s.rand() + s.rand() + s.rand()) / 3 * 2 - 1;
        sao.push({
          side: i < n ? -1 : 1,
          v: s.rand(),
          off: off,
          sp: 0.018 + s.rand() * 0.055,                  // tốc độ trôi dọc theo đường
          lac: 0.3 + s.rand() * 1.4,                     // nhịp lắc ngang riêng của từng hạt
          ph: s.rand() * TAU,
          /* ⚠️ Bán kính này hợp với cách vẽ `arc`. Lúc thử sprite mềm (đã bỏ) phải nới rộng ra vì
             sprite mờ ở mép; giữ số nới đó mà quay về `arc` là hạt to bệt, dải mất vẻ mảnh. */
          r: 0.5 + s.rand() * s.rand() * 2.2 + (s.rand() < 0.045 ? 1.6 : 0),
          bri: 0.4 + s.rand() * 0.6,
          /* ⚠️ NHÁY CHẬM THÔI. Để tần số cao (tới 3 rad/s) thì mỗi khung hình cả nghìn hạt đổi độ sáng
             một nhịp lớn — đo ra 1,35 điểm ảnh đổi/khung, gấp 6 lần mẫu `vuon-dem` (0,23). Mắt đọc cái
             đó là RUNG, không phải lấp lánh (user báo "giật cục" 2026-10-04). */
          nhay: 0.25 + s.rand() * 1.05,                  // tần số nhấp nháy
          am: s.rand() < 0.2                             // một phần hơi ngả xanh
        });
      }
      s.sao = sao;

      /* Cột sáng mảnh — mượn ý của `sao-roi` nhưng DẠT HẲN về hai bên để không cắt ngang vùng chữ.
         Khai sẵn vị trí, không sinh ngẫu nhiên mỗi khung. */
      var cot = [];
      var nCot = s.portrait ? 4 : 6;
      for (i = 0; i < nCot; i++) {
        var sd = i % 2 === 0 ? -1 : 1;
        var k = Math.floor(i / 2) / Math.max(1, Math.floor(nCot / 2) - 1);
        cot.push({
          side: sd,
          x: sd < 0 ? 0.04 + k * 0.17 : 0.96 - k * 0.17,
          w: W * (0.035 + s.rand() * 0.055),
          a: 0.08 + s.rand() * 0.12,
          sp: 0.1 + s.rand() * 0.22,
          ph: s.rand() * TAU
        });
      }
      s.cot = cot;

      // hạt sáng to trôi rất chậm, chỉ vài hạt, cho chiều sâu
      var bui = [];
      var nBui = Math.round((s.portrait ? 7 : 10) * s.density);
      for (i = 0; i < nBui; i++) {
        bui.push({
          x: s.rand(),
          y: s.rand(),
          sp: 0.004 + s.rand() * 0.012,
          r: W * (0.0012 + s.rand() * 0.0035),
          ph: s.rand() * TAU,
          a: 0.1 + s.rand() * 0.22
        });
      }
      s.bui = bui;

      /* Sprite dùng chung — dựng MỘT LẦN ở đây, đừng gọi trong draw().
         `E.glow` có bộ nhớ đệm nhưng khoá đệm là `bán kính + JSON.stringify(stops)`, nên gọi mỗi khung
         hình là chạy `JSON.stringify` ba lần mỗi khung, không công cán gì. */
      s.spCot = E.glow(64, [[0, 'rgba(150, 170, 255, 1)'], [0.45, 'rgba(120, 140, 230, .35)'], [1, 'rgba(120, 140, 230, 0)']]);
      s.spSong = E.glow(64, [[0, 'rgba(146, 170, 255, 1)'], [0.38, 'rgba(110, 134, 225, .3)'], [1, 'rgba(110, 134, 225, 0)']]);
      s.spBui = E.glow(32, [[0, 'rgba(210, 222, 255, 1)'], [0.4, 'rgba(160, 180, 255, .3)'], [1, 'rgba(160, 180, 255, 0)']]);
    },

    draw: function (ctx, s, t, ev) {
      var W = s.w;
      var H = s.h;
      var i;

      // ── nền: hai lượt drawImage, không gradient ──
      ctx.drawImage(s.nenTroi, 0, 0);

      // lớp sao nền nướng sẵn, cả lớp thở chậm
      ctx.save();
      ctx.globalAlpha = 0.55 + 0.2 * Math.sin(t * 0.17);
      ctx.drawImage(s.nen, 0, 0);
      ctx.restore();

      /* ĐỢT SÁNG lúc chuyển cảnh: `song` là vị trí dọc (0..1) của sóng đang chạy, `manh` là độ mạnh.
         Hết SURGE giây thì `song` vượt 1 và không còn hạt nào trúng sóng nữa. */
      /* ⚠️ `ev.drops` là MẢNG các mốc (8 mốc gần nhất), KHÔNG phải một số. Bản cũ viết `t - ev.drops`:
         mảng rỗng lúc mở màn ra `t - 0` → hiệu ứng chuyển cảnh chạy ngay từ giây 0 rồi bị mốc đầu tiên
         (~2s) cắt ngang làm lại từ đầu — biên độ uốn nảy vọt trong MỘT khung, hai dải sao giật ngang
         (user báo 2026-10-26 "hiệu ứng đầu tiên bị giật khung hình"); từ mốc thứ hai `t - [a,b]` = NaN nên
         không còn chuyển cảnh nào nữa. Lấy mốc CUỐI. */
      var dsDrop = ev && ev.drops;
      var tuDrop = dsDrop && dsDrop.length ? t - dsDrop[dsDrop.length - 1] : -1;
      var song = tuDrop >= 0 && tuDrop < SURGE ? tuDrop / SURGE : -1;
      /* Độ mạnh LÊN DẦN 0,45s rồi mới tắt dần — vọt 0 → 1 trong một khung thì biên độ uốn (`no`) đổi
         55% ngay lập tức, cả nghìn hạt nhảy ngang cùng lúc. */
      var manh = (tuDrop >= 0 ? E.smooth(E.clamp01(tuDrop / 0.45)) * Math.max(0, 1 - tuDrop / SURGE) : 0) * s.burst;
      var no = manh;   // biên độ uốn nở ra một nhịp khi chuyển cảnh

      // ── cột sáng mảnh dạt về hai bên ──
      // ⚠️ ĐỪNG tạo gradient trong vòng lặp mỗi khung hình — sprite dựng sẵn ở layout(), chỉ kéo giãn.
      var spCot = s.spCot;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.cot.length; i++) {
        var c = s.cot[i];
        var tho = 0.55 + 0.45 * Math.sin(t * c.sp + c.ph);
        var cx = c.x * W + Math.sin(t * 0.07 + c.ph) * W * 0.012;
        ctx.globalAlpha = c.a * tho * (0.6 + manh * 0.7) * (s.quiet ? 0.6 : 1);
        ctx.drawImage(spCot, cx - c.w, -H * 0.1, c.w * 2, H * 1.2);
      }
      ctx.restore();

      /* ── quầng sáng mờ chạy dọc xương sống mỗi dải ────────────────────────
         ⚠️ ĐỪNG VẼ BẰNG `stroke` MỘT NÉT DÀY. Nét dày có MÉP CỨNG, lại chồng qua chế độ `lighter` thành
         một DẢI XÁM phẳng lì — nhìn ra cái băng sơn chứ không ra quầng sáng, và còn đè chìm cả sao bên
         trong (đã vấp 2026-10-04). Thay bằng cách ĐÓNG DẤU mấy chục quầng sáng tròn dọc đường: mép tự
         nhoè vào nhau, không còn biên nào cả. Sprite có bộ nhớ đệm sẵn nên đóng dấu rất rẻ. */
      var spSong = s.spSong;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var sd2 = -1; sd2 <= 1; sd2 += 2) {
        for (var k = 0; k <= 34; k++) {
          var v = k / 34;
          var x = xuongSong(s, sd2, v, t, no);
          var y = v * H;
          // quầng phình ở giữa dải, thu lại ở hai đầu — cùng nhịp với biên độ uốn
          var rq = s.day * (1.4 + 0.8 * Math.sin(v * Math.PI));
          var a = 0.075 + manh * 0.16;
          // đợt sáng chuyển cảnh chạy qua thì đoạn đó bừng hẳn lên
          if (song >= 0) {
            var dd = (v - song) / 0.12;
            a *= 1 + 2.6 * Math.exp(-dd * dd) * s.burst;
          }
          ctx.globalAlpha = a;
          ctx.drawImage(spSong, x - rq, y - rq, rq * 2, rq * 2);
        }
      }
      ctx.restore();

      // ── sao của hai dải ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.sao.length; i++) {
        var p = s.sao[i];
        var pv = wrap(p.v + t * p.sp, 1);
        var py = pv * H;
        var px = xuongSong(s, p.side, pv, t, no)
          + p.off * s.day * (0.8 + 0.2 * Math.sin(t * p.lac + p.ph));

        // hiện dần ở hai đầu dải cho khỏi "nảy" ra lúc vòng lại
        var hien = Math.min(1, pv / 0.07) * Math.min(1, (1 - pv) / 0.07);
        var tw = 0.55 + 0.45 * Math.sin(t * p.nhay + p.ph * 3.1);
        var bri = p.bri * hien * tw;

        /* Sóng chuyển cảnh: hạt nào ĐANG ở ngay vị trí sóng thì bừng lên. Dùng hàm chuông hẹp theo
           khoảng cách dọc giữa hạt và sóng. */
        if (song >= 0) {
          var d2 = (pv - song) / 0.1;
          bri *= 1 + 3.4 * Math.exp(-d2 * d2) * s.burst;
        }
        if (bri <= 0.01) continue;

        /* ⚠️ ĐÃ THỬ VẼ SAO BẰNG SPRITE MỀM RỒI BỎ (2026-10-04): ĐO RA CHẬM HƠN 2,4 LẦN
           (1,31 → 3,56 ms/khung ở 1920×1080) mà độ rung KHÔNG giảm (1,35 → 1,34). Lý do: `arc` + `fill`
           của canvas VỐN ĐÃ khử răng cưa, nên hạt nhích dưới một điểm ảnh đã mượt sẵn — không có cái
           "bật/tắt giữa hai ô lưới" nào để mà chữa. Đừng thử lại. */
        ctx.globalAlpha = Math.min(1, bri);
        ctx.fillStyle = p.am ? '#b9c9ff' : '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // ── hạt sáng to trôi chậm ──
      var spBui = s.spBui;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.bui.length; i++) {
        var b = s.bui[i];
        var by = wrap(b.y - t * b.sp, 1.1) - 0.05;
        var bx = b.x * W + Math.sin(t * 0.12 + b.ph) * W * 0.02;
        /* Giữa khung là chữ (hoặc ẢNH khi mẫu slide ảnh gọi với `quiet`) — hạt to bay qua đó rất chướng,
           nên mờ hẳn khi lọt vào khoảng giữa. */
        var xa = Math.abs(bx / W - 0.5) * 2;
        var ne = s.quiet ? Math.min(1, Math.max(0, (xa - 0.45) / 0.3)) : 0.35 + 0.65 * Math.min(1, xa / 0.6);
        ctx.globalAlpha = b.a * ne * (0.6 + 0.4 * Math.sin(t * 0.5 + b.ph)) * (1 + manh);
        ctx.drawImage(spBui, bx - b.r * 3, by * H - b.r * 3, b.r * 6, b.r * 6);
      }
      ctx.restore();

      /* ── CHUYỂN CẢNH: sao băng lao xuống dọc hai dải ─────────────────────
         Mỗi ngôi lệch nhau một nhịp nên chúng rơi so le chứ không đồng loạt. Đuôi là mấy chục chấm
         thon dần vẽ ngược lại dọc đường bay — rẻ hơn hẳn so với tô một hình thang có gradient.
         ⚠️ Mọi thông số sinh ra từ `bam(i)` + `ev.drops`, KHÔNG dùng Math.random(): khung chung dựng
         video bằng cách gọi lại render(t) ở từng mốc, dùng số ngẫu nhiên là mỗi khung một kiểu. */
      if (tuDrop >= 0 && tuDrop < BANG_SONG + SAO_BANG * 0.16 + 0.4) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < SAO_BANG; i++) {
          var tre = i * 0.16;
          var k = (tuDrop - tre) / BANG_SONG;
          if (k <= 0 || k >= 1) continue;
          var sdB = i % 2 === 0 ? -1 : 1;
          var h1 = bam(i * 3.1 + 1);
          var h2 = bam(i * 7.7 + 2);
          // đi từ trên khung xuống, hơi dạt ra phía mép — bay trong vùng của dải, không cắt ngang chữ
          var x0 = W * (sdB < 0 ? 0.05 + h1 * 0.16 : 0.95 - h1 * 0.16);
          var y0 = -H * 0.08;
          var x1 = x0 + sdB * W * (0.03 + h2 * 0.05);
          var y1 = H * (0.72 + h2 * 0.34);
          var e = easeOut3(k);
          var hx = x0 + (x1 - x0) * e;
          var hy = y0 + (y1 - y0) * e;
          // mờ dần ở cuối đời
          var mo = Math.min(1, k / 0.12) * (1 - E.clamp01((k - 0.68) / 0.32));
          var dai = H * 0.16;
          var goc = Math.atan2(y1 - y0, x1 - x0);
          var nDuoi = 16;
          for (var q = 0; q < nDuoi; q++) {
            var kq = q / nDuoi;
            var rq2 = (1 - kq) * (1 - kq);
            var qx = hx - Math.cos(goc) * dai * kq;
            var qy = hy - Math.sin(goc) * dai * kq;
            var rad = s.day * 0.26 * (0.35 + rq2);
            ctx.globalAlpha = mo * s.burst * (0.1 + 0.75 * rq2);
            ctx.drawImage(s.spBui, qx - rad, qy - rad, rad * 2, rad * 2);
          }
          // đầu sao sáng hẳn
          var rh = s.day * 0.3;
          ctx.globalAlpha = Math.min(1, mo * s.burst * 1.1);
          ctx.drawImage(s.spBui, hx - rh, hy - rh, rh * 2, rh * 2);
        }
        ctx.restore();
      }

      // ── chuyển cảnh: cả khung sáng lên một nhịp rất nhẹ ──
      if (manh > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = manh * 0.08;
        ctx.fillStyle = '#5d6ea8';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  });
})();
