/* Catalog slide (slide-cuoi.html): lọc theo nhóm + popup xem slide chạy thật.
   Lưới card đã sinh sẵn trong HTML (scripts/build-slides.js); JS chỉ ẩn/hiện + mở popup.
   URL: ?nhom=wedding|be|nguoi-lon|sang-trong|… lọc sẵn · ?pid=<slug> mở popup ngay. */
(function () {
  'use strict';

  var cards = Array.prototype.slice.call(document.querySelectorAll('.sl-card'));
  var chips = document.querySelectorAll('.sl-filters .sl-chip');
  var subWrap = document.getElementById('slSub');
  var subs = subWrap ? subWrap.querySelectorAll('.sl-chip') : [];
  var empty = document.getElementById('slEmpty');
  var modal = document.getElementById('slModal');
  var frame = document.getElementById('slFrame');
  var params = new URLSearchParams(location.search);
  var WEDDING_GROUPS = ['sang-trong', 'truyen-thong', 'lang-man', 'dem-lung-linh', 'toi-gian', 'vui-nhon'];

  var state = { main: 'all', sub: 'all' };

  function setActive(list, attr, value) {
    Array.prototype.forEach.call(list, function (b) { b.classList.toggle('active', b.getAttribute(attr) === value); });
  }

  function apply() {
    var shown = 0;
    cards.forEach(function (c) {
      var kind = c.dataset.kind, group = c.dataset.group;
      var ok = state.main === 'all'
        || (state.main === 'wedding' ? kind === 'wedding' && (state.sub === 'all' || group === state.sub) : group === state.main);
      c.hidden = !ok;
      if (ok) shown++;
    });
    if (subWrap) subWrap.hidden = state.main !== 'wedding';
    if (empty) empty.hidden = shown > 0;
    setActive(chips, 'data-filter', state.main);
    setActive(subs, 'data-sub', state.sub);
  }

  function syncUrl() {
    var nhom = state.main === 'wedding' && state.sub !== 'all' ? state.sub : (state.main === 'all' ? '' : state.main);
    if (nhom) params.set('nhom', nhom); else params.delete('nhom');
    var q = params.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);
  }

  Array.prototype.forEach.call(chips, function (b) {
    b.addEventListener('click', function () { state.main = b.dataset.filter; state.sub = 'all'; apply(); syncUrl(); });
  });
  Array.prototype.forEach.call(subs, function (b) {
    b.addEventListener('click', function () { state.sub = b.dataset.sub; apply(); syncUrl(); });
  });

  var nhom = params.get('nhom');
  if (nhom) {
    if (WEDDING_GROUPS.indexOf(nhom) !== -1) { state.main = 'wedding'; state.sub = nhom; } else state.main = nhom;
  }
  apply();

  // ---------- Popup ----------
  var lastFocus = null;
  function open(card) {
    var link = card.querySelector('h3 a');
    var url = link.getAttribute('href');
    document.getElementById('slModalTitle').textContent = link.textContent;
    document.getElementById('slModalDesc').textContent = card.querySelector('.sl-card-body p').textContent;
    document.getElementById('slModalGroup').textContent = card.querySelector('.sl-tag').textContent;
    document.getElementById('slModalOpen').href = url;
    frame.src = url;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('sl-noscroll');
    modal.querySelector('.sl-modal-close').focus();
    params.set('pid', card.dataset.slug);
    syncUrl();
    if (window.gtag) window.gtag('event', 'view_slide', { slide: card.dataset.slug });
  }
  function close() {
    modal.hidden = true;
    frame.src = 'about:blank';
    document.body.classList.remove('sl-noscroll');
    params.delete('pid');
    syncUrl();
    if (lastFocus) lastFocus.focus();
  }

  cards.forEach(function (c) {
    c.querySelectorAll('[data-open]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); open(c); });
    });
  });
  modal.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });

  var pid = params.get('pid');
  if (pid) {
    var target = cards.filter(function (c) { return c.dataset.slug === pid; })[0];
    if (target) open(target);
  }
})();
