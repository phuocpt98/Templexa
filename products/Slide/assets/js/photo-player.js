/*
 * Trang chiếu slide ảnh cưới (xem-slide.php).
 * Mẫu vẽ toàn bộ khung hình lên 1 canvas theo đồng hồ t (photo-templates/<id>/renderer.js); dòng thời gian dựng từ dữ
 * liệu slide (album-data.js) và lặp lại khi hết vòng.
 * Bản xem trước (?preview=1, nhúng trong sua-slide.php) nhận dữ liệu đang sửa qua postMessage, nhảy tới cảnh đang sửa
 * và dựng video khi trang sửa yêu cầu — dùng chung ảnh đã tải, vẽ bằng một renderer riêng đúng kích thước video.
 */
(function () {
  'use strict';

  var A = window.SlideAlbum;
  var K = window.SlidePhotoKit;
  var Wd = window.SlideWedding;
  var cfg = window.SLIDE_PHOTO;
  var body = document.body;
  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d', { alpha: false });

  var EDIT_HOLD_MS = 6000; // xem trước: đứng yên ở cảnh đang sửa
  var VIDEO_SIZES = { landscape: [1920, 1080], portrait: [1080, 1920] };
  var COMBINING = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');

  var photos = cfg.photos || {};
  var data = prepare(cfg.data);
  var tl = A.timeline(data, manifestOf(data.template), photos, { preview: cfg.preview });

  /* Hạng mục của từng mẫu (cfg.manifests[...].kind) -> normalize dùng đúng bộ trường */
  function kindsOf() {
    var m = {};
    Object.keys(cfg.manifests || {}).forEach(function (id) { m[id] = (cfg.manifests[id] || {}).kind || 'wedding'; });
    return m;
  }

  function prepare(raw) {
    var d = A.normalize(raw, null, kindsOf());
    return cfg.preview ? A.withPlaceholders(d) : d;
  }

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  // ── Ảnh (tải kèm CORS: ảnh nằm ở domain builder, canvas xuất video phải đọc được điểm ảnh) ──
  var images = {};

  function entryFor(url) {
    var entry = images[url];
    if (entry) return entry;
    entry = images[url] = { img: new Image(), ready: false, failed: false };
    entry.promise = new Promise(function (resolve) {
      entry.img.onload = function () {
        var done = function () {
          entry.ready = true;
          resolve(true);
        };
        if (entry.img.decode) entry.img.decode().then(done, done);
        else done();
      };
      entry.img.onerror = function () {
        entry.failed = true;
        resolve(false);
      };
    });
    if (location.protocol !== 'file:') entry.img.crossOrigin = 'anonymous';
    entry.img.decoding = 'async';
    entry.img.src = url;
    return entry;
  }

  function imageIn(map, file) {
    var meta = file && map[file];
    if (!meta) return null;
    var entry = entryFor(meta.url);
    return entry.ready ? entry.img : null;
  }

  function preload(files, map) {
    map = map || photos;
    return Promise.all(files.map(function (file) {
      return map[file] ? entryFor(map[file].url).promise : Promise.resolve(true);
    }));
  }

  function sceneFiles(scene) {
    var files = [];
    if (scene.id === 'couple') files.push(data.groomPhoto, data.bridePhoto);
    if (scene.id === 'story') files.push(scene.item.photo);
    // slot.file có thể kèm vùng cắt ("<file>|x,y,w,h") — tải ảnh thì dùng tên file thật
    if (scene.slots) scene.slots.forEach(function (slot) { files.push(slot.src || A.baseFile(slot.file)); });
    if (scene.cover) files.push(scene.cover);
    return files.filter(Boolean);
  }

  // ── Font: mặc định của mẫu (Google Fonts nạp trong <head>) hoặc font khách chọn (assets/font của builder) ──
  var faces = {};

  function familyOf(file, fallback) {
    return file ? '"' + Wd.fontFamily(file) + '", ' + fallback : fallback;
  }

  /** Font mặc định theo mẫu (cfg.fonts[id]), thay bằng font khách chọn nếu có */
  function fontsFor(d) {
    var base = cfg.fonts[d.template] || cfg.fonts[cfg.template];
    var body = familyOf(d.fontBody, base.body);
    /* title / date / parents: phông riêng từng phần (user 2026-10-27, mục "Nâng cao" của thẻ Font chữ) — không chọn
       thì theo phông "chữ còn lại". photo-kit.js dùng ở các cảnh mặc định (mở đầu, ngày, gia đình). */
    return { name: familyOf(d.fontName, base.name), body: body, ui: base.ui,
      title: familyOf(d.fontTitle, body), date: familyOf(d.fontDate, body), parents: familyOf(d.fontParents, body) };
  }

  /**
   * Màu nền của mẫu đang chiếu. Dùng để hạ độ đậm hiệu ứng: phủ lại chính màu nền thì hiệu ứng dịu đi
   * mà không làm cảnh bị xám. Lấy từ body vì xem-slide.php đã đặt `background: <mẫu>.bg` ở đó.
   */
  var bgColor = (function () {
    var cached = null;
    return function () {
      if (cached === null) {
        try {
          cached = getComputedStyle(document.body).backgroundColor || '#000';
        } catch (e) {
          cached = '#000';
        }
      }
      return cached;
    };
  })();

  function templateOf(id) {
    return window.SlidePhotoTemplates[id] || window.SlidePhotoTemplates[cfg.template];
  }

  /** Bố cục + thời lượng theo mẫu (mỗi mẫu có thể có cách xếp ảnh riêng) */
  function manifestOf(id) {
    return cfg.manifests[id] || cfg.manifests[cfg.template];
  }

  function loadFace(file) {
    if (!file || !window.FontFace || !document.fonts) return Promise.resolve();
    if (!faces[file]) {
      faces[file] = new FontFace(Wd.fontFamily(file), 'url("' + cfg.fontBase + encodeURIComponent(file) + '")').load().then(function (face) {
        document.fonts.add(face);
      }, function () {});
    }
    return faces[file];
  }

  /** Canvas chỉ vẽ đúng font khi font đã tải xong — tải trước mọi kiểu chữ mẫu dùng */
  function loadFonts(d) {
    var f = fontsFor(d);
    // Phông riêng của logo lồng chữ cái (user đặt hàng 2026-10-02) — '' = dùng phông tên của mẫu
    // Nạp CẢ BA phông của logo (chữ 1, chữ 2, dấu &) — MG.loadAll lo, khỏi liệt kê tay
    if (d.mono && window.SlideMonogram) window.SlideMonogram.loadAll(d);
    return Promise.all([loadFace(d.fontName), loadFace(d.fontBody), loadFace(d.fontTitle), loadFace(d.fontDate), loadFace(d.fontParents)]).then(function () {
      if (!document.fonts || !document.fonts.load) return null;
      var sample = 'Aa Ăă Ơơ Ưư Đđ & 0123';
      return Promise.all(['400 48px ' + f.name, '500 24px ' + f.body, '600 24px ' + f.body, 'italic 500 24px ' + f.body, '500 16px ' + f.ui,
        '600 24px ' + f.title, '600 24px ' + f.date, '500 24px ' + f.date, '600 24px ' + f.parents].map(function (spec) {
        return document.fonts.load(spec, sample).catch(function () {});
      }));
    });
  }

  /* Ảnh riêng thay logo lồng chữ cái (gói Pro, user đặt hàng 2026-10-02).
     Tải MỘT lần cho cả trang; chưa tải xong thì monoImg() trả null và bộ vẽ tự dùng logo chữ,
     khung hình sau ảnh về là hiện ra — canvas vẽ lại liên tục nên không cần báo gì thêm. */
  var monoImgEl = null;
  if (window.SLIDE_MONO_IMG) {
    monoImgEl = new Image();
    // ⚠️ Cùng lý do với ảnh của khách ở trên: không có CORS là canvas nhiễm, không xuất được video.
    if (location.protocol !== 'file:') monoImgEl.crossOrigin = 'anonymous';
    monoImgEl.decoding = 'async';
    monoImgEl.src = window.SLIDE_MONO_IMG;
  }
  function monoImg() {
    return monoImgEl && monoImgEl.complete && monoImgEl.naturalWidth ? monoImgEl : null;
  }

  var renderer = null;
  var fontKey = '';
  // Đổi phông nào (kể cả phông riêng từng phần) cũng phải dựng lại bộ phông của renderer
  function fontKeyOf(d) {
    return [d.template, d.fontName, d.fontBody, d.fontTitle, d.fontDate, d.fontParents].join('|');
  }

  /** Dựng renderer cho mẫu của `data` (đổi mẫu ở trang sửa: huỷ renderer cũ — mẫu WebGL trả lại GPU) */
  function useTemplate() {
    if (renderer && renderer.destroy) renderer.destroy();
    renderer = templateOf(data.template).create({ image: function (file) { return imageIn(photos, file); }, fonts: fontsFor(data), preview: cfg.preview, bg: bgColor(), monoImg: monoImg });
    fontKey = fontKeyOf(data);
  }
  useTemplate();
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', function () { renderer.invalidate(); });
  }

  // ── Khung hình ───────────────────────────────────────────────────────────
  var W = 1;
  var H = 1;

  function resize() {
    var cw = canvas.clientWidth || window.innerWidth;
    var ch = canvas.clientHeight || window.innerHeight;
    var scale = Math.min(window.devicePixelRatio || 1, 2);
    var longest = Math.max(cw, ch) * scale;
    if (longest > 2560) scale *= 2560 / longest; // TV 4K: đủ nét mà không nặng máy
    W = Math.max(1, Math.round(cw * scale));
    H = Math.max(1, Math.round(ch * scale));
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
  }
  resize();
  window.addEventListener('resize', resize);

  var clock = 0; // thời điểm trong vòng chiếu (quay về 0 khi hết vòng, nhảy khi chuyển cảnh)
  var wall = 0;  // đồng hồ nền chạy liên tục — hiệu ứng nền không bị giật khi slide lặp / tua
  var last = 0;
  var started = false;
  var paused = false;
  var holdUntil = 0;
  var exporting = false;
  var sceneIndex = -1;

  /* ── TIẾNG CỦA TỪNG PHÂN CẢNH (gói Pro — user đặt hàng 2026-10-13) ──────────────────────
     `cfg.audioBase` rỗng = slide không có tiếng nào (hoặc chủ slide đã hết Pro, máy chủ đã gỡ).
     ⚠️ Trình duyệt KHÔNG cho tự phát tiếng khi chưa có cú chạm nào của người xem — `play()` trả về
        lời hứa bị từ chối. Nuốt lỗi ấy đi: slide vẫn chạy bình thường, và tới cảnh sau (lúc ấy
        thường đã có cú chạm "bật nhạc" / toàn màn hình) thì tiếng tự phát được. */
  var AUD_BASE = cfg.audioBase || '';
  var audKho = {};
  var audDang = null;

  function audEl(file) {
    if (!audKho[file]) {
      var a = new Audio(AUD_BASE + file);
      a.preload = 'auto';
      audKho[file] = a;
    }
    return audKho[file];
  }

  function audDung() {
    if (audDang) {
      try { audDang.pause(); } catch (e) { /* thẻ đã bị thu hồi */ }
      audDang = null;
      if (music && music.duck) music.duck(false);
    }
  }

  function audPhat(scene, offset) {
    audDung();
    /* ⚠️ KHUNG XEM TRƯỚC (trong trang sửa) KHÔNG tự phát tiếng: trình duyệt chặn tiếng tự chạy
       trong iframe chưa có cú chạm nào của chính nó, nên có lúc kêu có lúc không — nghe một kiểu
       may rủi còn khó hiểu hơn là im hẳn. Ở đó trang sửa lo phát khi khách bấm "Xem"
       (photo-editor.js), vì cú bấm ấy nằm ở trang mẹ nên luôn được phép. */
    var one = AUD_BASE && !cfg.preview && data.sceneAudio ? data.sceneAudio[scene.focus] : null;
    if (!one || !one.file || paused || exporting) return;
    var a = audEl(one.file);
    try { a.currentTime = Math.max(0, Math.min(offset || 0, (a.duration || 0) - 0.05)); } catch (e) { /* chưa tải xong */ }
    audDang = a;
    var p = a.play();
    if (p && p.catch) p.catch(function () { audDang = null; });
    if (music && music.duck) music.duck(true);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (exporting) return; // nhường máy cho việc dựng video
    // một cảnh + tắt chuyển cảnh: cảnh chạy theo `wall` (photo-kit draw) nên đợi tải xong mới tính giờ, kẻo mất đoạn vào
    if (started || !(data.noTrans && tl.scenes.length === 1)) wall += dt;
    if (started && !paused && now >= holdUntil) clock += dt;
    if (tl.total > 0 && clock >= tl.total) clock %= tl.total;
    renderer.draw(ctx, W, H, clock, tl, data, wall);
    var idx = A.sceneIndexAt(tl, clock);
    if (idx !== sceneIndex) {
      sceneIndex = idx;
      // Vào cảnh mới: phát tiếng của cảnh ấy từ đúng chỗ đang chiếu (tua giữa chừng thì vào giữa)
      audPhat(tl.scenes[idx], clock - tl.scenes[idx].start);
      if (cfg.preview && window.parent !== window) {
        window.parent.postMessage({ source: 'photo-preview', type: 'scene', index: idx, focus: tl.scenes[idx].focus }, location.origin);
      }
    }
  }

  function seek(idx, offset) {
    var n = tl.scenes.length;
    var scene = tl.scenes[((idx % n) + n) % n];
    clock = scene.start + (offset || 0);
    /* ⚠️ Tua xong phải để `sceneIndex` lệch đi thì vòng vẽ kế tiếp mới nhận ra "đã sang cảnh khác"
       và phát lại tiếng từ đầu; không thì nhảy tới cảnh có tiếng mà im lặng. */
    audDung();
    sceneIndex = -1;
  }

  function start() {
    if (started) return;
    started = true;
    body.classList.add('is-ready');
    preload(A.usedFiles(data));
  }

  var firstFiles = [];
  tl.scenes.slice(0, 4).forEach(function (scene) { firstFiles = firstFiles.concat(sceneFiles(scene)); });
  Promise.race([
    Promise.all([loadFonts(data), preload(firstFiles)]),
    wait(cfg.preview ? 1500 : 6000)
  ]).then(function () {
    renderer.invalidate();
    start();
  });
  requestAnimationFrame(frame);


  /**
   * TRỘN TIẾNG CHO VIDEO TẢI VỀ: nhạc nền chạy dưới, mỗi đoạn tiếng của phân cảnh đặt đúng giây
   * cảnh ấy bắt đầu (lặp lại ở từng vòng slide), nhạc nền tự NHỎ LẠI trong lúc có tiếng.
   * Trả về đúng một đường tiếng dài bằng video -> bộ mã hoá (video-encode.js) không phải đổi gì.
   *
   * ⚠️ Vì sao phải trộn sẵn thành MỘT buffer: `SlideVideoEncode` nhận đúng một nguồn tiếng và tự
   *    lặp nó cho đủ độ dài video. Đưa buffer dài đúng bằng video thì vòng lặp ấy không bao giờ
   *    chạy tới — nhạc và lời giữ nguyên chỗ đã xếp.
   * ⚠️ Đoạn tiếng nào tải / giải mã hỏng thì BỎ QUA chứ không làm hỏng cả video: khách thà mất một
   *    câu nói còn hơn mất cả tệp.
   */
  function tronTieng(music, etl, duration, passes, dl) {
    /* ⚠️ Dữ liệu phải TRUYỀN VÀO: `exportData` là biến cục bộ của startExport(), đọc thẳng ở đây
       là ReferenceError ngay lúc dựng video — mà lỗi ấy chỉ nổ khi slide CÓ tiếng phân cảnh nên
       rất dễ lọt. */

    var nhac = music && music.buffer ? music : null;
    var ds = [];
    (etl.scenes || []).forEach(function (sc) {
      var one = AUD_BASE && dl && dl.sceneAudio ? dl.sceneAudio[sc.focus] : null;
      if (one && one.file) ds.push({ file: one.file, at: sc.start });
    });
    var Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!ds.length || !Ctx || !(duration > 0)) return Promise.resolve(nhac);

    var rate = nhac ? nhac.buffer.sampleRate : 48000;
    var kho = {};
    // Lấy LẦN LƯỢT: một tệp dùng ở nhiều cảnh chỉ tải một lần
    var day = ds.reduce(function (chain, item) {
      return chain.then(function () {
        if (kho[item.file] !== undefined) return null;
        kho[item.file] = null;
        return fetch(AUD_BASE + item.file, { credentials: 'same-origin' })
          .then(function (r) { return r.ok ? r.arrayBuffer() : Promise.reject(new Error('HTTP ' + r.status)); })
          .then(function (buf) { return new Ctx(2, 1, rate).decodeAudioData(buf); })
          .then(function (b) { kho[item.file] = b; }, function () { /* bỏ qua đoạn hỏng */ });
      });
    }, Promise.resolve());

    return day.then(function () {
      var co = ds.some(function (item) { return kho[item.file]; });
      if (!co) return nhac;
      var ctx = new Ctx(2, Math.max(1, Math.ceil(duration * rate)), rate);
      var duoi = ctx.createGain();   // chỗ nhạc nền đi qua, để còn hạ xuống
      duoi.gain.setValueAtTime(1, 0);
      duoi.connect(ctx.destination);
      if (nhac) {
        var src = ctx.createBufferSource();
        src.buffer = nhac.buffer;
        src.loop = true;
        src.loopStart = Math.max(0, nhac.start || 0);
        src.loopEnd = nhac.end > src.loopStart ? nhac.end : nhac.buffer.duration;
        src.connect(duoi);
        src.start(0, Math.max(0, nhac.start || 0));
      }
      var DUOI = 0.25;   // nhạc nền còn 25% trong lúc có lời
      for (var p = 0; p < passes; p++) {
        for (var i = 0; i < ds.length; i++) {
          var b = kho[ds[i].file];
          if (!b) continue;
          var at = p * etl.total + ds[i].at;
          if (at >= duration) continue;
          var s2 = ctx.createBufferSource();
          s2.buffer = b;
          s2.connect(ctx.destination);
          s2.start(at);
          if (nhac) {
            var het = Math.min(duration, at + b.duration);
            duoi.gain.setValueAtTime(1, Math.max(0, at - 0.3));
            duoi.gain.linearRampToValueAtTime(DUOI, at);
            duoi.gain.setValueAtTime(DUOI, Math.max(at, het - 0.25));
            duoi.gain.linearRampToValueAtTime(1, Math.min(duration, het + 0.35));
          }
        }
      }
      return ctx.startRendering().then(function (buf) {
        return { buffer: buf, start: 0, end: 0, seconds: buf.duration, count: 1 };
      }, function () { return nhac; });
    });
  }

  // ── Xuất video (chỉ gọi từ bản xem trước) ─────────────────────────────────
  var exportScripts = null;
  var exportJob = null;
  var logoLoad = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var tag = document.createElement('script');
      tag.src = src;
      tag.onload = resolve;
      tag.onerror = function () { reject(new Error('không tải được ' + src.split('?')[0])); };
      document.head.appendChild(tag);
    });
  }

  function reply(id, payload) {
    payload.source = 'photo-preview';
    payload.id = id;
    window.parent.postMessage(payload, location.origin);
  }

  /* Logo + chữ góc trái: bản vẽ DÙNG CHUNG nằm ở photo-kit (K.drawBrand) để phần mềm dựng video
     trên máy tính vẽ đúng cái logo ấy. Ở đây chỉ bơm cài đặt của trang vào. */
  function drawBrand(g, w, h, logo) {
    K.drawBrand(g, w, h, logo, { show: cfg.brandShow, label: cfg.brand, size: cfg.brandSize });
  }

  function slug(value) {
    return String(value || '').normalize('NFD').replace(COMBINING, '').replace(/[đĐ]/g, 'd').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function fileName(d, dims, mime) {
    var names = (d.brideFirst ? [d.bride, d.groom] : [d.groom, d.bride]).map(slug).filter(Boolean).join('-') || 'cuoi';
    /* Hai cỡ mặc định giữ nguyên đuôi "ngang" / "doc"; khung hình khác (gói Pro) kèm số điểm ảnh vì lúc đó
       "ngang" không phân biệt được 16:9 với 4:3 */
    var tag = dims[0] === 1920 && dims[1] === 1080 ? 'ngang'
      : (dims[0] === 1080 && dims[1] === 1920 ? 'doc' : dims[0] + 'x' + dims[1]);
    return 'slide-anh-cuoi-' + names + '-' + tag + (mime.indexOf('webm') !== -1 ? '.webm' : '.mp4');
  }

  function cancelled() {
    var err = new Error('Đã huỷ');
    err.cancelled = true;
    return err;
  }

  /** Số chẵn trong khoảng cho phép — H.264 không nhận cạnh lẻ (cùng luật với video-size.js) */
  function evenPx(n, fallback) {
    var v = Math.round(Number(n) || 0);
    if (!v) return fallback;
    if (v < 240) v = 240;
    if (v > 3840) v = 3840;
    return v - (v % 2);
  }

  /** Video dài nhất được phép: trình duyệt thì theo bộ nhớ của khổ hình, có ống ghi tệp thì theo máy chủ. */
  function tranCuaVideo(dims) {
    var E = window.SlideVideoEncode;
    if (window.__slideFileSink) return +(exportMsg && exportMsg.maxSeconds) || E.MUSIC_MAX_SECONDS;
    return E.maxSeconds(dims[0], dims[1]);
  }
  /* Nhạc xin bao nhiêu giây. Khách Pro (`longToServer`): xin TRỌN bài để biết video thật dài bao nhiêu — dài quá sức
     trình duyệt thì trang sửa chuyển sang máy chủ (server-render.js), chứ không cắt ngắn như gói thường. */
  function tranNhac(dims) {
    if (!window.__slideFileSink && exportMsg && exportMsg.longToServer) return window.SlideVideoEncode.MUSIC_MAX_SECONDS;
    return tranCuaVideo(dims);
  }
  var exportMsg = null;

  function startExport(msg) {
    exportMsg = msg;
    var job = { id: msg.id, cancelled: false };
    if (exportJob) exportJob.cancelled = true;
    exportJob = job;
    /* Máy chủ dựng video (gói Pro, slide_render/worker.js) không có trang sửa đứng sau nên không gửi `data` /
       `photos` — dùng đúng bản đã lưu mà trang này nhận từ máy chủ. */
    var exportData = A.normalize(msg.data || cfg.data, null, kindsOf());
    /* ỐNG GHI RA TỆP: chỉ có khi trang chạy trong Chrome ẩn của máy chủ (hoặc 27Big Slide Studio). Có ống thì
       MP4 chảy thẳng xuống ổ đĩa, hết trần bộ nhớ của trình duyệt; trần độ dài khi ấy là `msg.maxSeconds`
       do máy chủ đặt. Trên trình duyệt thật biến này không có — mọi thứ chạy y như cũ. */
    var sink = window.__slideFileSink || null;
    var map = msg.photos || photos;
    var files = A.usedFiles(exportData).filter(function (file) { return map[file]; });
    // Gói Pro gửi kèm khung hình tự chọn (assets/js/video-size.js); không có thì đúng hai cỡ cũ
    var preset = VIDEO_SIZES[msg.orientation] || VIDEO_SIZES.landscape;
    var dims = [evenPx(msg.width, preset[0]), evenPx(msg.height, preset[1])];
    // nhạc: trang sửa gửi lựa chọn (YouTube / file từ máy / không nhạc); không gửi thì theo link YouTube của slide
    var musicSrc = msg.music || (exportData.music ? { mode: 'youtube', id: exportData.music, start: exportData.musicStart, end: exportData.musicEnd } : { mode: 'none' });
    /* ⚠️ Chỗ này TRƯỚC ĐÂY âm thầm hạ xuống "không nhạc": khách chọn nhạc YouTube mà thiếu link
       hoặc thiếu đường lấy nhạc thì video ra im lặng, KHÔNG MỘT LỜI GIẢI THÍCH (user hỏi
       "sao tải video về lại không có tiếng nhỉ" 2026-10-09). Nay giữ lại lý do để báo cho khách. */
    /* ⚠️ Slide KHÔNG có nhạc nền mà CÓ tiếng phân cảnh thì vẫn phải dựng đường tiếng: trước đây
       `withMusic = false` là cả nhánh nhạc bị bỏ qua và video ra câm, dù khách đã thu lời cho từng
       cảnh. `coTiengCanh` giữ cho nhánh ấy vẫn chạy. */
    var coTiengCanh = !!(cfg.audioBase && exportData.sceneAudio
      && Object.keys(exportData.sceneAudio).length);
    var musicSkip = '';
    if (musicSrc.mode === 'youtube' && !musicSrc.id) {
      musicSkip = 'slide chưa có link YouTube nào được lưu — dán link ở mục “Nhạc nền” rồi tạo lại link trình chiếu';
      musicSrc = { mode: 'none' };
    } else if (musicSrc.mode === 'youtube' && !cfg.musicApi) {
      musicSkip = 'khung xem trước chưa bật đường lấy nhạc — tải lại trang rồi thử lại';
      musicSrc = { mode: 'none' };
    }
    var withMusic = musicSrc.mode !== 'none';
    reply(job.id, { type: 'export-progress', phase: withMusic ? 'music-' + musicSrc.mode : 'prepare', done: 0, total: 1 });
    if (musicSkip) reply(job.id, { type: 'export-music-fail', message: musicSkip });
    if (!exportScripts) {
      exportScripts = (cfg.exportAssets || []).reduce(function (chain, src) {
        return chain.then(function () { return loadScript(src); });
      }, Promise.resolve());
    }
    // Không có logo (gói Pro chỉ để chữ, hoặc ẩn hẳn) thì khỏi tải ảnh
    if (!logoLoad) {
      logoLoad = cfg.brandShow === false || !cfg.logo
        ? Promise.resolve(null)
        : entryFor(cfg.logo).promise.then(function (ok) { return ok ? images[cfg.logo].img : null; });
    }
    var musicLoad = withMusic ? exportScripts.then(function () {
      /* `maxSeconds`: video không thể dài hơn trần bộ nhớ của khổ hình đang chọn, nên xin nhạc dài
         hơn thế là xin phần sẽ bỏ đi — mà lại làm máy chủ từ chối cả bài vì quá 20 phút. */
      return window.SlideVideoEncode.loadMusic(musicSrc,
        { api: cfg.musicApi, ticket: cfg.musicTicket || '', maxSeconds: tranNhac(dims) });
    }).then(function (m) {
      /* Báo NGAY khi biết là hỏng, đừng đợi tới lúc xuất xong: dựng video có khi mất mấy phút,
         để khách ngồi chờ rồi mới nói "không có nhạc" là phí cả lượt. */
      if (m && m.error) reply(job.id, { type: 'export-music-fail', message: m.error });
      return m;
    }) : Promise.resolve(null);

    Promise.all([exportScripts, loadFonts(exportData), preload(files, map), logoLoad, musicLoad]).then(function (results) {
      if (job.cancelled) throw cancelled();
      if (!window.SlideVideoEncode || !window.SlideVideoEncode.supported()) throw new Error('trình duyệt này chưa hỗ trợ xuất video');
      var failed = files.filter(function (file) { return entryFor(map[file].url).failed; });
      if (failed.length) throw new Error('không tải được ' + failed.length + ' ảnh — kiểm tra kết nối mạng rồi thử lại');

      var etl = A.timeline(exportData, manifestOf(exportData.template), map, { preview: false });
      var out = document.createElement('canvas');
      out.width = dims[0];
      out.height = dims[1];
      var octx = out.getContext('2d', { alpha: false });
      var r = templateOf(exportData.template).create({ image: function (file) { return imageIn(map, file); }, fonts: fontsFor(exportData), preview: false, bg: bgColor(), monoImg: monoImg });
      var logo = results[3];
      var music = results[4];
      /* ĐỘ DÀI VIDEO ĐI THEO NHẠC (user đặt hàng 2026-10-07): quay đủ vòng slide để phủ hết bài nhạc,
         làm tròn LÊN trọn vòng. Gói miễn phí `maxPasses = 1` nên giữ nguyên nếp cũ (đúng 1 vòng).
         ⚠️ Lấy độ dài nhạc từ bản ĐÃ GIẢI MÃ (music.seconds), không phải từ ô "Từ … đến …" — bài
            YouTube thì tới lúc này mới biết dài bao nhiêu. */
      var vong = { musicSeconds: music && !music.error ? music.seconds : 0, maxPasses: msg.maxPasses || 0 };
      var passes = A.videoPasses(etl, vong);
      var duration = A.videoSeconds(etl, vong);
      /* ⚠️ CẮT BỚT CHO VỪA BỘ NHỚ. Nhạc dài + gói Pro (không giới hạn vòng) ra video rất dài, mà
         cả file MP4 nằm trong MỘT ArrayBuffer — quá 1 GB là trình duyệt không cấp phát nổi và việc
         xuất chết lặng: thanh tiến trình chạy rồi thôi, không có file nào (user báo 2026-10-09,
         đo ở scratchpad/do-bo-nho-mp4.js). Thà đưa khách video ngắn hơn CÓ NHẠC còn hơn không gì. */
      var tranGiay = tranCuaVideo(dims);
      /* Khách Pro: quá sức trình duyệt thì KHÔNG cắt — báo `tooLong` để trang sửa chuyển sang máy chủ dựng. */
      if (!sink && msg.longToServer && duration > tranGiay) {
        var dai = new Error('video dài ' + Math.round(duration / 60) + ' phút, quá sức trình duyệt');
        dai.tooLong = true;
        dai.seconds = duration;
        throw dai;
      }
      if (duration > tranGiay && passes > 1) {
        var vuaDu = Math.max(1, Math.floor(tranGiay / etl.total));
        if (vuaDu < passes) {
          var phutCu = Math.round(duration / 60);
          passes = vuaDu;
          duration = A.videoSeconds(etl, { musicSeconds: vong.musicSeconds, maxPasses: passes });
          reply(job.id, { type: 'export-note', message: sink
            ? 'Bài nhạc dài nên video lẽ ra ' + phutCu + ' phút — máy chủ dựng tối đa ' + Math.round(tranGiay / 60)
              + ' phút, nên đã cắt còn ' + passes + ' vòng slide, dài ' + Math.round(duration / 60) + ' phút'
            : 'Bài nhạc dài nên video lẽ ra ' + phutCu
            + ' phút — quá sức bộ nhớ trình duyệt (cả file phải nằm gọn trong bộ nhớ), nên đã cắt còn '
            + passes + ' vòng slide, dài ' + Math.round(duration / 60) + ' phút; nhạc dừng theo video. '
            + 'Muốn video dài hơn: chọn khung hình nhỏ hơn ở trên, hoặc cắt ngắn đoạn nhạc ở mục “Nhạc nền”' });
        }
      }
      /* Một vòng slide thôi mà vẫn quá sức thì cắt kiểu gì cũng không cứu được — nói thẳng ngay
         bây giờ, đừng để khách ngồi chờ mười phút rồi nhận về con số không. */
      if (duration > tranGiay) {
        throw new Error(sink
          ? 'slide này dài ' + Math.round(duration / 60) + ' phút, quá ' + Math.round(tranGiay / 60) + ' phút máy chủ dựng được. Giảm bớt số phần ảnh rồi thử lại'
          : 'slide này dài ' + Math.round(duration / 60) + ' phút nên video vượt quá bộ nhớ '
          + 'trình duyệt (trần khoảng ' + Math.round(tranGiay / 60) + ' phút ở khung hình đang chọn). '
          + 'Chọn khung hình nhỏ hơn, hoặc giảm bớt số phần ảnh');
      }
      exporting = true;
      audDung();   // đang nghe thử trong khung xem trước thì tắt, không thu cả tiếng ấy vào máy
      return tronTieng(music, etl, duration, passes, exportData).then(function (track) {
      return window.SlideVideoEncode.encode({
        canvas: out,
        duration: duration,
        job: job,
        audio: track && track.buffer ? track : null,
        sink: sink,
        paint: function (t) {
          /* ⚠️ Đồng hồ CẢNH quay vòng theo `etl.total`, còn đồng hồ NỀN (tham số cuối) phải chạy
             THẲNG MỘT MẠCH — y như trang chiếu. Cho cả hai cùng quay vòng là hiệu ứng nền giật
             một cái mỗi khi hết vòng. */
          var tt = etl.total > 0 ? t % etl.total : t;
          r.draw(octx, out.width, out.height, tt, etl, exportData, t);
          drawBrand(octx, out.width, out.height, logo);
        },
        onProgress: function (done, total) {
          reply(job.id, { type: 'export-progress', phase: 'encode', done: done, total: total });
        }
      }).then(function (res) {
        r.destroy();
        // musicError: slide có nhạc mà video không có tiếng — lý do để trang sửa báo lại
        var musicError = musicSkip
          || ((!withMusic && !coTiengCanh) || res.audio ? '' : (music && music.error)
            || 'trình duyệt này chưa ghép được tiếng vào video (dùng Chrome hoặc Edge bản mới)');
        return { blob: res.blob, mime: res.mime, seconds: duration, passes: passes, name: fileName(exportData, dims, res.mime), music: !!res.audio, realtime: !!res.realtime, musicError: musicError };
      }, function (err) {
        r.destroy();
        throw err;
      });
      });
    }).then(function (res) {
      reply(job.id, { type: 'export-done', blob: res.blob, name: res.name, mime: res.mime, seconds: res.seconds, passes: res.passes, music: res.music, musicError: res.musicError });
    }, function (err) {
      if (!window.SlideVideoEncode) exportScripts = null; // lần sau thử tải lại
      reply(job.id, { type: 'export-error', cancelled: !!(err && err.cancelled), message: (err && err.message) || String(err),
        tooLong: !!(err && err.tooLong), seconds: (err && err.seconds) || 0 });
    }).then(function () {
      if (exportJob === job) exportJob = null;
      exporting = false;
      last = 0;
    });
  }

  // ── Xem trước trong trang sửa ─────────────────────────────────────────────
  if (cfg.preview) {
    var lastFocus = '';

    /** Thời điểm trong cảnh mà mọi thứ đã hiện đủ — khung xem trước dừng ở đó khi đang sửa */
    var holdPoint = function (scene) {
      if (scene.id === 'segment') return scene.layout === 'film' ? scene.dur * 0.45 : Math.min(3.2, 0.9 + scene.slots.length * 0.45);
      if (scene.id === 'thanks') return 4.4;
      if (scene.id === 'opening' || scene.id === 'bdOpening') return 3.1;
      if (scene.id === 'bdParty') return 3.2;   // mốc cuối vào lúc 1,8 + 1,3 giây
      return 2.8;
    };

    window.addEventListener('message', function (e) {
      var msg = e.data;
      if (e.origin !== location.origin || !msg || msg.source !== 'photo-editor') return;
      if (msg.type === 'export') return startExport(msg);
      if (msg.type === 'export-cancel') {
        if (exportJob && exportJob.id === msg.id) exportJob.cancelled = true;
        return;
      }
      if (msg.type !== 'update') return;
      if (msg.photos) photos = msg.photos;
      var prevTemplate = data.template;
      data = prepare(msg.data);
      var key = fontKeyOf(data);
      if (key !== fontKey) {
        if (data.template !== prevTemplate) {
          useTemplate();
        } else {
          fontKey = key;
          renderer.setFonts(fontsFor(data));
        }
        loadFonts(data).then(function () { renderer.invalidate(); });
      }
      tl = A.timeline(data, manifestOf(data.template), photos, { preview: true });
      var idx = msg.focus ? A.focusIndex(tl, msg.focus) : -1;
      if (data.template !== prevTemplate || (msg.fromStart && idx === 0)) {
        // đổi mẫu / bấm chip "Mở đầu": chiếu lại từ đầu slide như khách vừa mở trang chiếu (user yêu cầu 2026-09-22) —
        // cả đồng hồ nền, để mẫu chạy đủ màn mở đầu (sao ngưng tụ, chòm sao hiện dần…); không đứng chờ ở cảnh đang sửa.
        // Cùng mẫu thì dựng lại renderer: hiệu ứng nền nhớ các lần sao rơi theo đồng hồ nền, lùi đồng hồ thì phải bắt đầu sạch
        if (data.template === prevTemplate) useTemplate();
        clock = 0;
        wall = 0;
        holdUntil = 0;
        sceneIndex = -1;
        if (msg.focus) lastFocus = msg.focus;
      } else if (msg.focus) {
        if (idx !== -1 && (msg.focus !== lastFocus || msg.jump)) {
          var scene = tl.scenes[idx];
          // chip cảnh / nút "Xem": chiếu từ đầu cảnh cho thấy hiệu ứng chuyển cảnh (user yêu cầu 2026-09-22);
          // đang sửa ô nhập / ảnh thì tua tới lúc mọi thứ đã hiện đủ để thấy ngay kết quả
          seek(idx, msg.fromStart ? 0 : Math.max(0, Math.min(holdPoint(scene), scene.dur - 1.3)));
        }
        lastFocus = msg.focus;
        /* ⚠️ Chỉ đứng chờ khi THẬT SỰ có cảnh ấy. Focus lạ (idx === -1) mà vẫn khoá đồng hồ thì
           khung xem trước đứng im ở giây 0 suốt 6 giây, chỉ thấy hiệu ứng nền chạy — đúng lỗi user báo
           2026-10-02 ở slide sinh nhật. */
        if (idx !== -1) holdUntil = performance.now() + (msg.jump ? 0 : EDIT_HOLD_MS);
      }
      if (clock >= tl.total) clock = 0;
      preload(A.usedFiles(data));
      start();
    });
    return;
  }

  // ── Điều khiển (chỉ ở trang chiếu thật) ──────────────────────────────────
  var music = data.music && window.SlideYouTubeMusic
    ? window.SlideYouTubeMusic.setup({ videoId: data.music,
      ids: (data.musicList || []).map(function (m) { return m.id; }),
      start: data.musicStart, end: data.musicEnd, mountId: 'ytPlayer', hint: document.getElementById('musicHint') })
    : null;

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function toggleFullscreen() {
    var d = document;
    var rootEl = d.documentElement;
    var fn = isFullscreen() ? (d.exitFullscreen || d.webkitExitFullscreen) : (rootEl.requestFullscreen || rootEl.webkitRequestFullscreen);
    if (!fn) return;
    var result = fn.call(isFullscreen() ? d : rootEl);
    if (result && result.catch) result.catch(function () {});
  }

  function togglePause() {
    paused = !paused;
    body.classList.toggle('is-paused', paused);
  }

  // Mini game (assets/js/game-overlay.js) mượn hai nút này: tạm dừng slide khi mini game mở và tắt / bật nhạc
  // slide theo công tắc của quản trò. body[data-music] là trạng thái thật của trình phát YouTube (yt-music.js).
  window.SlideShowControl = {
    hasMusic: function () { return !!music; },
    musicState: function () { return body.getAttribute('data-music') || ''; },
    setMusic: function (on) {
      if (!music) return;
      var state = body.getAttribute('data-music');
      if (on && state !== 'on') music.toggle();
      else if (!on && state === 'on') music.toggle();
    },
    setPaused: function (on) {
      if (!!on !== paused) togglePause();
    }
  };

  function step(dir) {
    seek(A.sceneIndexAt(tl, clock) + dir, 0);
  }

  document.getElementById('controls').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'prev') step(-1);
    else if (act === 'next') step(1);
    else if (act === 'pause') togglePause();
    else if (act === 'fullscreen') toggleFullscreen();
    else if (act === 'music' && music) music.toggle();
  });

  document.addEventListener('dblclick', function (e) {
    if (!e.target.closest('#controls, .brand-mark')) toggleFullscreen();
  });

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if (k === 'f' || k === 'F') toggleFullscreen();
    else if (k === ' ' || k === 'k' || k === 'K') {
      e.preventDefault();
      togglePause();
    } else if (k === 'ArrowRight' || k === 'PageDown') step(1); // bút trình chiếu gửi PageDown/PageUp
    else if (k === 'ArrowLeft' || k === 'PageUp') step(-1);
    else if ((k === 'm' || k === 'M') && music) music.toggle();
  });

  function syncFullscreen() {
    body.classList.toggle('is-fullscreen', isFullscreen());
  }
  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('webkitfullscreenchange', syncFullscreen);

  // Ẩn nút + con trỏ khi không động chuột
  var idleTimer = 0;
  function wake() {
    body.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { body.classList.add('is-idle'); }, 3000);
  }
  ['mousemove', 'mousedown', 'touchstart', 'keydown'].forEach(function (type) {
    document.addEventListener(type, wake, { passive: true });
  });
  wake();

  // Giữ màn hình không tắt trong lúc trình chiếu
  var wakeLock = null;
  function keepAwake() {
    if (wakeLock || !navigator.wakeLock || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(function (lock) {
      wakeLock = lock;
      lock.addEventListener('release', function () { wakeLock = null; });
    }).catch(function () {});
  }
  document.addEventListener('visibilitychange', keepAwake);
  document.addEventListener('click', keepAwake);
  keepAwake();
})();
