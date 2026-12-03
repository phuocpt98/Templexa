// ============================================
// PRODUCTS PAGE — Search, Filter, Render, Paginate + Product Popup
// ============================================

// ============================================
// LANDING_MAP — bộ lọc (category/style/event) → trang landing tĩnh tương ứng.
// 12 landing lọc nay là file HTML riêng (thiep-cuoi.html, thiep-cuoi-sang-trong.html…)
// sinh bởi scripts/build-landing.js. Bảng dưới dùng cho 2 việc:
//   1. canonical của hub khi đang bật bộ lọc  → trỏ về landing tĩnh
//   2. href thật cho chip lọc (crawler thấy link, người dùng vẫn lọc bằng JS)
// ============================================
/* LANDING-MAP:START — sinh bởi scripts/build-landing.js, đừng sửa tay */
const LANDING_MAP = {
    'wedding': 'thiep-cuoi',
    'wedding|style:luxury': 'thiep-cuoi-sang-trong',
    'wedding|style:traditional': 'thiep-cuoi-truyen-thong',
    'wedding|style:floral': 'thiep-cuoi-hoa',
    'wedding|style:modern': 'thiep-cuoi-hien-dai',
    'other': 'thiep-moi-online',
    'other|event:holiday': 'thiep-moi-su-kien',
    'other|event:confession': 'thiep-to-tinh',
    'other|event:birthday': 'thiep-sinh-nhat',
    'other|event:anniversary': 'thiep-ky-niem-ngay-cuoi',
    'other|event:reunion': 'thiep-moi-hop-lop',
    'other|event:thoi-noi': 'thiep-thoi-noi-day-thang',
    'other|event:graduation': 'thiep-tot-nghiep',
};
/* LANDING-MAP:END */

const landingHref = (slug) => slug + '.html';

// ============================================
// SEO cho trang lọc theo danh mục (?category=)
// ------------------------------------------------------------------
// Các URL ?category= nằm trong sitemap nhưng trước đây dùng chung title,
// description và canonical với trang gốc -> Google thấy 6 trang y hệt nhau,
// gộp lại và loại phần còn lại khỏi index. Nay mỗi danh mục tự khai
// title/description riêng và canonical trỏ đúng chính nó.
// ============================================
(function () {
    const SEO = {
        'thiep-online': {
            wedding: {
                title: 'Thiệp Cưới Online Đẹp — Mẫu Thiệp Mời Cưới Điện Tử | Templexa',
                desc: 'Bộ sưu tập mẫu thiệp cưới online đẹp, gửi qua Zalo/Facebook. Có đếm ngược, xác nhận tham dự, gửi lời chúc, nhạc nền. Xem demo và đặt riêng theo tên cô dâu chú rể.',
                h1: '<span class="gradient-text">Thiệp Cưới Online</span><br>Mẫu Thiệp Mời Cưới Điện Tử Đẹp',
                intro: 'Bộ sưu tập <strong>thiệp cưới online</strong> cho lễ thành hôn, vu quy và đính hôn. Mỗi mẫu đều có đếm ngược ngày cưới, xác nhận tham dự và sổ lưu bút gửi lời chúc. Gửi link qua Zalo hoặc Facebook, khách mở trên điện thoại là xem được ngay.',
            },
            other: {
                title: 'Thiệp Mời Online — Sinh Nhật, Thôi Nôi, Kỷ Niệm, Họp Lớp | Templexa',
                desc: 'Mẫu thiệp mời online cho sinh nhật, thôi nôi, đầy tháng, kỷ niệm ngày cưới, họp lớp, giỗ tổ. Gửi link là xong, không cần in ấn.',
                h1: '<span class="gradient-text">Thiệp Mời Online</span><br>Sinh Nhật, Thôi Nôi, Kỷ Niệm, Họp Lớp',
                intro: 'Thiệp mời điện tử cho mọi dịp ngoài đám cưới: <strong>sinh nhật</strong>, thôi nôi, đầy tháng, kỷ niệm ngày cưới, họp lớp và tất niên. Không cần in ấn, không cần đi phát — gửi một đường link là xong.',
            },
        },
        'products': {
            onepage: {
                title: 'Mẫu Website Onepage — Landing Page Một Trang | Templexa',
                desc: 'Kho mẫu website onepage / landing page một trang, tải nhanh, chuẩn mobile. Xem demo trực tiếp trước khi đặt.',
            },
            'e-commerce': {
                title: 'Mẫu Website Bán Hàng — Giao Diện E-commerce | Templexa',
                desc: 'Mẫu website bán hàng online: trang danh mục, chi tiết sản phẩm, giỏ hàng. Xem demo trực tiếp trước khi đặt.',
            },
            portfolio: {
                title: 'Mẫu Website Portfolio — Hồ Sơ Năng Lực Cá Nhân | Templexa',
                desc: 'Mẫu website portfolio cho freelancer, nhiếp ảnh, thiết kế: trưng bày dự án, hồ sơ năng lực. Xem demo trực tiếp.',
            },
            education: {
                title: 'Mẫu Website Giáo Dục — Trung Tâm, Khoá Học | Templexa',
                desc: 'Mẫu website cho trung tâm giáo dục, khoá học, gia sư: giới thiệu chương trình, lịch khai giảng, đăng ký học.',
                h1: 'Mẫu <span class="gradient-text">Website Giáo Dục</span><br>Trung Tâm, Khoá Học, Gia Sư',
                intro: 'Giao diện website cho trung tâm giáo dục và lớp học: giới thiệu chương trình, đội ngũ giảng viên, lịch khai giảng và biểu mẫu đăng ký học. Xem demo trực tiếp trước khi đặt.',
            },
        },
    };

    // Bổ sung h1 + intro cho 3 danh mục web còn lại
    Object.assign(SEO['products'].onepage, {
        h1: 'Mẫu <span class="gradient-text">Website Onepage</span><br>Landing Page Một Trang',
        intro: 'Giao diện website một trang, cuộn từ đầu tới cuối là hết nội dung. Tải nhanh, chuẩn mobile, hợp cho trang giới thiệu dịch vụ, sự kiện hoặc ra mắt sản phẩm.',
    });
    Object.assign(SEO['products']['e-commerce'], {
        h1: 'Mẫu <span class="gradient-text">Website Bán Hàng</span><br>Giao Diện E-commerce',
        intro: 'Giao diện website bán hàng online: trang danh mục, chi tiết sản phẩm, giỏ hàng và thanh toán. Xem demo trực tiếp trước khi đặt.',
    });
    Object.assign(SEO['products'].portfolio, {
        h1: 'Mẫu <span class="gradient-text">Website Portfolio</span><br>Hồ Sơ Năng Lực Cá Nhân',
        intro: 'Giao diện portfolio cho freelancer, nhiếp ảnh gia và nhà thiết kế: trưng bày dự án, hồ sơ năng lực và thông tin liên hệ. Xem demo trực tiếp.',
    });

    // Bộ lọc con của thiệp: ?style= (thiệp cưới) và ?event= (dịp khác).
    // Mỗi bộ lọc nhắm một từ khoá riêng, không dùng chung title với trang gốc.
    const SUB = {
        style: {
            luxury:      { t: 'Thiệp Cưới Sang Trọng — Mẫu Thiệp Cưới Online Cao Cấp | Templexa',
                           d: 'Mẫu thiệp cưới online phong cách sang trọng: tông vàng đồng, ánh kim, hoạ tiết cổ điển. Xem demo trực tiếp, đặt riêng theo tên cô dâu chú rể.',
                           h1: '<span class="gradient-text">Thiệp Cưới Sang Trọng</span><br>Tông Vàng Đồng, Ánh Kim Cao Cấp',
                           intro: 'Những mẫu <strong>thiệp cưới sang trọng</strong> mang hơi hướng tiệc cưới cao cấp: tông vàng đồng, ánh kim, hoạ tiết cổ điển và khung viền tinh xảo. Hợp với tiệc tổ chức ở khách sạn hoặc trung tâm hội nghị.' },
            traditional: { t: 'Thiệp Cưới Truyền Thống — Song Hỷ, Long Phụng, Đỏ Vàng | Templexa',
                           d: 'Mẫu thiệp cưới online truyền thống Việt Nam: chữ Song Hỷ, long phụng, tông đỏ vàng. Hợp lễ gia tiên, dạm ngõ, ăn hỏi.',
                           h1: '<span class="gradient-text">Thiệp Cưới Truyền Thống</span><br>Song Hỷ, Long Phụng, Đỏ Vàng',
                           intro: 'Thiệp cưới online theo phong cách <strong>truyền thống Việt Nam</strong>: chữ Song Hỷ, hoạ tiết long phụng, tông đỏ vàng may mắn. Phù hợp cho lễ gia tiên, dạm ngõ và ăn hỏi.' },
            floral:      { t: 'Thiệp Cưới Hoa — Mẫu Thiệp Cưới Online Hoa Lá Nhẹ Nhàng | Templexa',
                           d: 'Mẫu thiệp cưới online hoạ tiết hoa lá, màu nước, tông pastel nhẹ nhàng. Có đếm ngược, xác nhận tham dự, gửi lời chúc.',
                           h1: '<span class="gradient-text">Thiệp Cưới Hoa</span><br>Màu Nước Nhẹ Nhàng, Tông Pastel',
                           intro: '<strong>Thiệp cưới hoa</strong> vẽ theo lối màu nước, tông pastel nhẹ nhàng. Hợp với tiệc cưới ngoài trời, tiệc vườn và những cặp đôi thích sự mềm mại, nữ tính.' },
            modern:      { t: 'Thiệp Cưới Hiện Đại — Mẫu Thiệp Cưới Online Tối Giản | Templexa',
                           d: 'Mẫu thiệp cưới online phong cách hiện đại, bố cục thoáng, hiệu ứng mượt. Gửi qua Zalo/Facebook, không cần in ấn.',
                           h1: '<span class="gradient-text">Thiệp Cưới Hiện Đại</span><br>Bố Cục Tối Giản, Hiệu Ứng Mượt',
                           intro: '<strong>Thiệp cưới hiện đại</strong> với bố cục thoáng, ít hoạ tiết, tập trung vào ảnh cưới và hiệu ứng chuyển động mượt. Dành cho cặp đôi thích sự gọn gàng, tinh tế.' },
        },
        event: {
            holiday:     { t: 'Thiệp Mời Sự Kiện Online — Tất Niên, Khai Trương, Liên Hoan | Templexa',
                           d: 'Mẫu thiệp mời online cho sự kiện: tất niên, khai trương, liên hoan, gặp mặt. Gửi link là xong, khách xác nhận tham dự ngay trên thiệp.',
                           h1: '<span class="gradient-text">Thiệp Mời Sự Kiện</span><br>Tất Niên, Khai Trương, Liên Hoan',
                           intro: '<strong>Thiệp mời sự kiện</strong> online cho tiệc tất niên, khai trương, liên hoan và gặp mặt cuối năm. Có xác nhận tham dự để bạn nắm số lượng khách trước khi đặt tiệc.' },
            confession:  { t: 'Thiệp Tỏ Tình Online — Lời Tỏ Tình Dễ Thương Gửi Qua Link | Templexa',
                           d: 'Mẫu thiệp tỏ tình online dễ thương, có hiệu ứng và nhạc nền. Gửi link qua Zalo/Messenger, bất ngờ và riêng tư.',
                           h1: '<span class="gradient-text">Thiệp Tỏ Tình Online</span><br>Gửi Riêng Qua Một Đường Link',
                           intro: 'Những trang <strong>tỏ tình online</strong> nhỏ xinh có hiệu ứng và nhạc nền, gửi riêng qua Zalo hoặc Messenger. Chỉ người nhận mở link mới xem được — bất ngờ và kín đáo.' },
            birthday:    { t: 'Thiệp Sinh Nhật Online — Mẫu Thiệp Mời Sinh Nhật Đẹp | Templexa',
                           d: 'Mẫu thiệp mời sinh nhật online có nhạc, đếm ngược và xác nhận tham dự. Gửi qua Zalo/Facebook, không cần in.',
                           h1: '<span class="gradient-text">Thiệp Sinh Nhật Online</span><br>Mẫu Thiệp Mời Sinh Nhật Đẹp',
                           intro: '<strong>Thiệp mời sinh nhật</strong> điện tử có nhạc nền, đếm ngược và xác nhận tham dự. Gửi vào nhóm chat là cả hội cùng nhận, không cần in thiệp giấy.' },
            anniversary: { t: 'Thiệp Kỷ Niệm Ngày Cưới Online — Mẫu Thiệp Mời Đẹp | Templexa',
                           d: 'Mẫu thiệp mời online cho lễ kỷ niệm ngày cưới, đám cưới bạc, đám cưới vàng. Có timeline chuyện tình và album ảnh.',
                           h1: '<span class="gradient-text">Thiệp Kỷ Niệm Ngày Cưới</span><br>Đám Cưới Bạc, Đám Cưới Vàng',
                           intro: 'Thiệp mời cho lễ <strong>kỷ niệm ngày cưới</strong>, đám cưới bạc và đám cưới vàng. Có timeline chặng đường chung và album ảnh gia đình qua năm tháng.' },
            reunion:     { t: 'Thiệp Mời Họp Lớp Online — Mẫu Thiệp Họp Lớp, Gặp Mặt | Templexa',
                           d: 'Mẫu thiệp mời họp lớp online, có xác nhận tham dự và điểm danh. Gửi vào nhóm Zalo/Facebook là cả lớp nhận được.',
                           h1: '<span class="gradient-text">Thiệp Mời Họp Lớp</span><br>Gặp Mặt Bạn Cũ Sau Nhiều Năm',
                           intro: '<strong>Thiệp mời họp lớp</strong> online có xác nhận tham dự và điểm danh, giúp ban tổ chức biết ai đến, ai vắng. Gửi vào nhóm Zalo lớp là xong.' },
            'thoi-noi':  { t: 'Thiệp Thôi Nôi, Đầy Tháng Online — Mẫu Thiệp Mời Bé | Templexa',
                           d: 'Mẫu thiệp mời thôi nôi, đầy tháng cho bé: hình minh hoạ dễ thương, album ảnh, xác nhận tham dự. Gửi qua Zalo.',
                           h1: '<span class="gradient-text">Thiệp Thôi Nôi, Đầy Tháng</span><br>Mẫu Thiệp Mời Cho Bé',
                           intro: 'Thiệp mời <strong>thôi nôi</strong> và đầy tháng cho bé với hình minh hoạ dễ thương, album ảnh và xác nhận tham dự. Gửi qua Zalo cho họ hàng, ông bà xem trên điện thoại rất dễ.' },
            graduation:  { t: 'Thiệp Mời Tốt Nghiệp Online — Lễ Tốt Nghiệp Đại Học | Templexa',
                           d: 'Mẫu thiệp mời tốt nghiệp online cho lễ tốt nghiệp đại học, lễ tri ân lớp, mầm non: đếm ngược, bản đồ, xác nhận tham dự. Gửi qua Zalo.',
                           h1: '<span class="gradient-text">Thiệp Mời Tốt Nghiệp Online</span><br>Lễ Tốt Nghiệp Đại Học, Mầm Non',
                           intro: '<strong>Thiệp mời tốt nghiệp</strong> online cho lễ trao bằng đại học, lễ tri ân của lớp và lễ ra trường mầm non. Có chương trình lễ, bản đồ hội trường và xác nhận tham dự.' },
        },
    };

    // Cloudflare Pages phục vụ clean URL (/thiep-online) nhưng local có thể là /thiep-online.html — chấp nhận cả hai
    const page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
    const table = SEO[page];
    if (!table) return;

    const qs = new URLSearchParams(location.search);
    const cat = qs.get('category');
    const base = 'https://templexa.vn/' + page;   // canonical dạng clean URL, không .html

    // Bộ lọc con thắng bộ lọc danh mục khi cả hai cùng có
    let entry = null;
    let query = '';
    let landing = null;
    for (const key of ['style', 'event']) {
        const val = qs.get(key);
        const hit = val && SUB[key] && SUB[key][val];
        if (hit) {
            entry = { title: hit.t, desc: hit.d, h1: hit.h1, intro: hit.intro };
            query = (cat ? 'category=' + encodeURIComponent(cat) + '&' : '') + key + '=' + encodeURIComponent(val);
            landing = LANDING_MAP[cat + '|' + key + ':' + val] || null;
            break;
        }
    }
    if (!entry && cat && table[cat]) {
        entry = table[cat];
        query = 'category=' + encodeURIComponent(cat);
    }
    // Bộ lọc đang bật có trang landing tĩnh riêng (thiep-cuoi-sang-trong.html…)
    // → canonical trỏ về đó để gom tín hiệu, thay vì tự trỏ URL query string.
    if (!landing && cat && page === 'thiep-online') landing = LANDING_MAP[cat] || null;

    // canonical + og:url: landing tĩnh nếu có, còn lại tự trỏ URL đang xem
    const selfUrl = landing ? 'https://templexa.vn/' + landing : (query ? base + '?' + query : base);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = selfUrl;
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = selfUrl;

    if (!entry) return;

    document.title = entry.title;
    const set = (sel, prop, val) => {
        const el = document.querySelector(sel);
        if (el) el[prop] = val;
    };
    set('meta[name="description"]', 'content', entry.desc);
    set('meta[property="og:title"]', 'content', entry.title);
    set('meta[property="og:description"]', 'content', entry.desc);
    set('meta[name="twitter:title"]', 'content', entry.title);
    set('meta[name="twitter:description"]', 'content', entry.desc);

    // H1 + đoạn giới thiệu hiển thị trên trang.
    // Trước đây mọi bộ lọc dùng chung một H1 nên không khớp từ khoá của title,
    // và trang lọc gần như chỉ có lưới ảnh — Google thiếu chữ để hiểu trang nói gì.
    const heroTitle = document.getElementById('heroTitle');
    if (heroTitle && entry.h1) heroTitle.innerHTML = entry.h1;
    const heroIntro = document.getElementById('heroIntro');
    if (heroIntro && entry.intro) heroIntro.innerHTML = entry.intro;
})();


(function () {
    const grid = document.getElementById('productsGrid');
    const emptyState = document.getElementById('productsEmpty');
    const paginationEl = document.getElementById('pagination');
    const searchInput = document.getElementById('searchInput');
    const categoryFiltersEl = document.getElementById('categoryFilters');
    const typeFiltersEl = document.getElementById('typeFilters');
    const filtersToggle = document.getElementById('filtersToggle');
    const filtersWrapper = document.getElementById('filtersWrapper');

    if (!grid) return;

    // ── Trang landing tĩnh (thiep-cuoi.html, thiep-cuoi-sang-trong.html…) ──
    // Bộ lọc nằm sẵn trong HTML qua data-landing-*, không lấy từ query string.
    // Trên landing, chip lọc là link thật → để trình duyệt điều hướng sang
    // landing khác thay vì lọc tại chỗ (mỗi bộ lọc có một URL riêng).
    const ds = document.body.dataset;
    const LANDING = ds.landing ? {
        slug: ds.landing,
        category: ds.landingCategory || 'all',
        style: ds.landingStyle || 'all',
        event: ds.landingEvent || 'all',
    } : null;

    // ── Popup elements ─────────────────────────
    const popupOverlay = document.getElementById('productPopup');
    const popupBody = document.getElementById('popupBody');
    const popupClose = document.getElementById('popupClose');
    const popupModalForm = document.getElementById('popupModalForm');
    const popupModalSuccess = document.getElementById('popupModalSuccess');

    // ── Chip lọc là <a href> thật ─────────────────────────────────────────
    // Trước 09/2026 chip là <button> nên 12 landing lọc không có link nội bộ nào
    // trỏ tới (audit lỗ hổng #3). Nay chip trỏ thẳng vào landing tĩnh:
    //  - trên hub  : JS chặn điều hướng, lọc tại chỗ như cũ
    //  - trên landing: để trình duyệt đi tới landing tương ứng
    function categoryHref(id) {
        // products.html và trang admin dùng chung danh mục web → href về products.html
        if (isProductsListingPage || pageName === 'products-admin') {
            return id === 'all' ? 'products.html' : 'products.html?category=' + encodeURIComponent(id);
        }
        if (id === 'all') return 'thiep-online.html';
        return LANDING_MAP[id] ? landingHref(LANDING_MAP[id]) : 'thiep-online.html?category=' + encodeURIComponent(id);
    }
    function subHref(key, val) {
        if (val === 'all') return categoryHref(currentCategory);
        var slug = LANDING_MAP[currentCategory + '|' + key + ':' + val];
        return slug ? landingHref(slug)
            : 'thiep-online.html?category=' + encodeURIComponent(currentCategory) + '&' + key + '=' + encodeURIComponent(val);
    }

    // ── Two-level filter: show category on type hover ──
    function showCategoryFor(type) {
        const allowed = getAllowedCategories(type);
        const cats = CATEGORIES.filter(c => allowed.includes(c.id));
        categoryFiltersEl.innerHTML = cats.map(cat =>
            `<a class="filter-btn${cat.id === currentCategory ? ' active' : ''}" href="${categoryHref(cat.id)}" data-category="${cat.id}">${cat.label}</a>`
        ).join('');
        // Re-bind category click
        categoryFiltersEl.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (LANDING) return;   // landing: để link tự điều hướng
                e.preventDefault();
                currentCategory = btn.dataset.category;
                currentStyle = 'all'; currentEvent = 'all';
                currentPage = 1;
                render();
                if (filtersWrapper) filtersWrapper.classList.add('category-locked');
            });
        });
        if (filtersWrapper) {
            filtersWrapper.classList.remove('category-locked');
            filtersWrapper.classList.add('category-open');
        }
    }

    function hideCategoryRow() {
        if (filtersWrapper) {
            filtersWrapper.classList.remove('category-open');
        }
    }

    // ── Mobile dropdown toggle ───────────────────
    if (filtersToggle && filtersWrapper) {
        filtersToggle.addEventListener('click', function (e) {
            e.stopPropagation();
            filtersToggle.classList.toggle('open');
            filtersWrapper.classList.toggle('open');
        });

        document.addEventListener('click', function (e) {
            if (!filtersWrapper.classList.contains('open')) return;
            // Don't close if clicking a filter button (target may be removed by re-render)
            if (e.target.closest('.filter-btn')) return;
            if (!filtersWrapper.contains(e.target) && !filtersToggle.contains(e.target)) {
                filtersToggle.classList.remove('open');
                filtersWrapper.classList.remove('open');
            }
        });
    }

    // ── Legacy URL redirects ──
    const urlParams = new URLSearchParams(window.location.search);
    // Tên trang không đuôi .html: production (Cloudflare clean URL) là /products, local có thể là /products.html
    const pageName = (window.location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
    const isProductsPath = pageName === 'products';
    // Redirect products.html?type=invitation → thiep-online.html
    if (isProductsPath && urlParams.get('type') === 'invitation') {
        urlParams.delete('type');
        var remaining = urlParams.toString();
        window.location.replace('thiep-online.html' + (remaining ? '?' + remaining : ''));
        return;
    }
    // Redirect products.html?category=wedding|other → thiep-online.html?category=X
    var invitationCategoryParam = urlParams.get('category');
    if (isProductsPath && (invitationCategoryParam === 'wedding' || invitationCategoryParam === 'other')) {
        window.location.replace('thiep-online.html?category=' + invitationCategoryParam);
        return;
    }
    if (urlParams.get('category') === 'invitation') {
        urlParams.delete('category');
        urlParams.set('type', 'invitation');
        history.replaceState(null, '', '?' + urlParams.toString());
    }
    if (urlParams.get('type') === 'trending') {
        urlParams.set('type', 'invitation');
        history.replaceState(null, '', '?' + urlParams.toString());
    }

    let currentCategory = urlParams.get('category') || 'all';
    let currentType = urlParams.get('type') || 'all';
    let currentSearch = urlParams.get('search') || '';
    let currentStyle = urlParams.get('style') || 'all';
    let currentEvent = urlParams.get('event') || 'all';
    let currentPage = parseInt(urlParams.get('page')) || 1;
    if (LANDING) {
        currentType = 'invitation';
        currentCategory = LANDING.category;
        currentStyle = LANDING.style;
        currentEvent = LANDING.event;
    }
    const subFiltersEl = document.getElementById('subFilters');
    const subFiltersGroup = document.getElementById('subFiltersGroup');
    const subFiltersLabel = document.getElementById('subFiltersLabel');
    let perPage = 9;

    if (currentSearch && searchInput) {
        searchInput.value = currentSearch;
    }

    // ── Render filters ──────────────────────────
    // Detect if type filter is hidden (e.g. thiep-online.html)
    const typeFilterHidden = typeFiltersEl && typeFiltersEl.parentElement && typeFiltersEl.parentElement.style.display === 'none';
    // products.html (kho web/google-sheet) — KHÔNG phải thiep-online.html (typeFilterHidden=false)
    // và KHÔNG phải products-admin.html (path khác 'products.html')
    const isProductsListingPage = !typeFilterHidden && isProductsPath;

    // ── Loại bỏ sản phẩm/loại/danh mục thiệp mời khỏi products.html (không đụng thiep-online.html / products-admin.html) ──
    function excludeInvitation(list) {
        return isProductsListingPage ? list.filter(p => p.type !== 'invitation') : list;
    }

    function getAllowedCategories(type) {
        var allowed = TYPE_CATEGORIES[type] || TYPE_CATEGORIES['all'];
        if (isProductsListingPage) {
            allowed = allowed.filter(id => id !== 'wedding' && id !== 'other');
        }
        return allowed;
    }

    // ── Chip hàng 2: phong cách (thiệp cưới) / sự kiện (thiệp khác) — chỉ trên thiep-online ──
    function renderSubFilters() {
        if (!subFiltersEl || !subFiltersGroup || currentType !== 'invitation') {
            if (subFiltersGroup) subFiltersGroup.style.display = 'none';
            return;
        }
        const pool = filterProducts({ category: currentCategory, type: 'invitation', search: currentSearch });
        let key, labels, current;
        if (currentCategory === 'wedding') { key = 'style'; labels = STYLE_LABELS; current = currentStyle; }
        else if (currentCategory === 'other') { key = 'event'; labels = EVENT_LABELS; current = currentEvent; }
        else { subFiltersGroup.style.display = 'none'; return; }

        const counts = {};
        pool.forEach(p => { if (p[key]) counts[p[key]] = (counts[p[key]] || 0) + 1; });
        const keys = Object.keys(labels).filter(k => counts[k]);
        if (keys.length < 2) { subFiltersGroup.style.display = 'none'; return; }

        subFiltersLabel.textContent = key === 'style' ? 'Phong cách' : 'Sự kiện';
        subFiltersGroup.style.display = '';
        subFiltersEl.innerHTML = [`<a class="filter-btn${current === 'all' ? ' active' : ''}" href="${subHref(key, 'all')}" data-sub="all">Tất cả</a>`]
            .concat(keys.map(k => `<a class="filter-btn${current === k ? ' active' : ''}" href="${subHref(key, k)}" data-sub="${k}">${labels[k]} <span class="filter-count">${counts[k]}</span></a>`))
            .join('');
        subFiltersEl.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (LANDING) return;   // landing: để link tự điều hướng
                e.preventDefault();
                if (key === 'style') currentStyle = btn.dataset.sub; else currentEvent = btn.dataset.sub;
                currentPage = 1;
                render();
            });
        });
    }

    function renderFilters() {
        // Category filters — chỉ hiện categories phù hợp với type đang chọn
        const allowedCats = getAllowedCategories(currentType);
        const visibleCategories = CATEGORIES.filter(cat => allowedCats.includes(cat.id));

        categoryFiltersEl.innerHTML = visibleCategories.map(cat =>
            `<a class="filter-btn${cat.id === currentCategory ? ' active' : ''}" href="${categoryHref(cat.id)}" data-category="${cat.id}">${cat.label}</a>`
        ).join('');

        // Type filters — bỏ "Thiệp mời" trên products.html
        const visibleTypes = isProductsListingPage ? TYPES.filter(t => t.id !== 'invitation') : TYPES;
        typeFiltersEl.innerHTML = visibleTypes.map(t =>
            `<button class="filter-btn${t.id === currentType ? ' active' : ''}" data-type="${t.id}">${t.label}</button>`
        ).join('');

        // Event listeners — category
        categoryFiltersEl.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (LANDING) return;   // landing: để link tự điều hướng
                e.preventDefault();
                currentCategory = btn.dataset.category;
                currentStyle = 'all'; currentEvent = 'all';
                currentPage = 1;
                render();
                if (filtersWrapper) filtersWrapper.classList.add('category-locked');
            });
        });

        renderSubFilters();

        // When type filter is hidden, always show category row
        if (typeFilterHidden) {
            if (filtersWrapper) {
                filtersWrapper.classList.add('category-open', 'category-locked');
            }
            return;
        }

        // Event listeners — type (click + hover to show categories)
        typeFiltersEl.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentType = btn.dataset.type;
                const newAllowed = getAllowedCategories(currentType);
                if (!newAllowed.includes(currentCategory)) {
                    currentCategory = 'all';
                }
                currentPage = 1;
                render();
            });

            // Hover → show categories for this type
            btn.addEventListener('mouseenter', () => {
                showCategoryFor(btn.dataset.type);
            });
        });

        // Hide category row when mouse leaves the entire filter area
        if (filtersWrapper) {
            filtersWrapper.addEventListener('mouseleave', hideCategoryRow);
        }
    }

    // ── Render product cards ────────────────────
    function renderProducts(products) {
        if (products.length === 0) {
            grid.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        grid.style.display = '';
        emptyState.style.display = 'none';

        const isInvitation = document.body.classList.contains('invitation-theme');

        grid.innerHTML = products.map((p, idx) => {
            const categoryLabel = CATEGORIES.find(c => c.id === p.category)?.label || p.category;
            let badgeHTML = '';
            const isAdmin = window.location.pathname.includes('products-admin');
            if (isAdmin) {
                if (p.isPublic === false) badgeHTML = '<span class="product-badge hot">HIDDEN</span>';
                else badgeHTML = '<span class="product-badge new">PUBLIC</span>';
            } else {
                if (p.status === 'bestseller') badgeHTML = '<span class="product-badge bestseller">BEST SELLER</span>';
                else if (p.status === 'trending') badgeHTML = '<span class="product-badge trending">TRENDING</span>';
                else if (p.status === 'hot') badgeHTML = '<span class="product-badge hot">HOT</span>';
                else if (typeof isNewProduct === 'function' && isNewProduct(p)) badgeHTML = '<span class="product-badge new">NEW</span>';
            }
            if (p.price === 'free' && p.type !== 'invitation') badgeHTML += '<span class="product-badge free" style="top:auto;bottom:12px;right:12px;">FREE</span>';

            const showMobile = isInvitation || (p.type === 'invitation' && window.location.pathname.includes('products-admin'));
            const imgSrc = (showMobile && p.mobileView) || p.thumbnail;
            const variantCount = Array.isArray(p.variants) ? p.variants.length : 0;

            // Sub-label: thiệp cưới → phong cách, thiệp khác → sự kiện, còn lại → danh mục
            let subLabel = categoryLabel;
            if (p.type === 'invitation') {
                if (p.category === 'wedding' && p.style && typeof STYLE_LABELS !== 'undefined') subLabel = 'Thiệp cưới · ' + (STYLE_LABELS[p.style] || p.style);
                else if (p.event && typeof EVENT_LABELS !== 'undefined') subLabel = EVENT_LABELS[p.event] || categoryLabel;
            }
            if (variantCount > 1) subLabel += ` · ${variantCount} phiên bản`;

            // Mobile shot dọc 780×1688 (tỉ lệ 390×844) → khai báo kích thước để không nhảy layout (CLS);
            // thumbnail web/sheet có tỉ lệ khác nên không ép. 4 card đầu tải ngay, còn lại lazy — khớp build-landing.js.
            const imgSize = (showMobile && p.mobileView) ? ' width="390" height="844"' : '';
            const imgLoad = idx < 4 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';

            return `
                <a href="${p.type === 'invitation' ? 'thiep-online' : 'products'}.html?pid=${p.id}" class="product-card${p.type === 'invitation' ? ' product-card-invitation' : ''}" data-product-id="${p.id}"${p.demoUrl ? ` data-demo-url="${p.demoUrl}"` : ''}>
                    <div class="product-card-image">
                        <img src="${imgSrc}" alt="${p.name}"${imgSize} ${imgLoad}>
                        ${badgeHTML}
                    </div>
                    <div class="product-card-info">
                        <h3>${p.name}</h3>
                        <p>${subLabel}</p>
                    </div>
                </a>
            `;
        }).join('');
    }

    // ── Render pagination ───────────────────────
    function renderPagination(totalPages) {
        if (totalPages <= 1) {
            paginationEl.innerHTML = '';
            return;
        }

        let html = '';

        // First page
        html += `<button ${currentPage === 1 ? 'disabled' : ''} data-page="1">&laquo; Trang đầu</button>`;
        // Previous
        html += `<button ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">&lsaquo;</button>`;

        // Page numbers
        const maxVisible = 5;
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible - 1);
        if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

        for (let i = start; i <= end; i++) {
            html += `<button class="${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }

        if (end < totalPages) {
            html += `<span style="color:var(--text-tertiary)">...</span>`;
        }

        // Next
        html += `<button ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">&rsaquo;</button>`;
        // Last page
        html += `<button ${currentPage === totalPages ? 'disabled' : ''} data-page="${totalPages}">Trang cuối &raquo;</button>`;

        paginationEl.innerHTML = html;

        paginationEl.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = Number(btn.dataset.page);
                if (page && page !== currentPage) {
                    currentPage = page;
                    render();
                    window.scrollTo({ top: grid.offsetTop - 100, behavior: 'smooth' });
                }
            });
        });
    }

    // ── Update URL params ──────────────────────
    function updateURL() {
        const params = new URLSearchParams();
        // Landing tĩnh: bộ lọc đã nằm trong đường dẫn, không lặp lại ở query string
        // (nếu ghi thì URL hiển thị lệch canonical của trang).
        if (!LANDING) {
            if (currentCategory !== 'all') params.set('category', currentCategory);
            if (currentType !== 'all') params.set('type', currentType);
            if (currentStyle !== 'all') params.set('style', currentStyle);
            if (currentEvent !== 'all') params.set('event', currentEvent);
        }
        if (currentSearch) params.set('search', currentSearch);
        if (currentPage > 1) params.set('page', currentPage);
        // Preserve pid if popup is open
        var existingPid = new URLSearchParams(window.location.search).get('pid');
        if (existingPid) params.set('pid', existingPid);
        const qs = params.toString();
        history.replaceState(null, '', qs ? '?' + qs : window.location.pathname);
    }


    // ============================================
    // PRODUCT POPUP
    // ============================================
    let popupCurrentProduct = null;
    let popupCurrentIndex = 0;

    function openPopup() {
        popupOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closePopup() {
        popupOverlay.classList.remove('active');
        document.body.style.overflow = '';
        popupCurrentProduct = null;
        setPopupURL(null);
    }

    function openModal(modal) {
        modal.classList.add('active');
    }

    function closeModal(modal) {
        modal.classList.remove('active');
        // Restore popup scroll lock if popup is still open
        if (popupOverlay.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        }
    }

    // ── Popup close handlers ────────────────────
    popupClose.addEventListener('click', closePopup);

    popupOverlay.addEventListener('click', function (e) {
        if (e.target === popupOverlay) closePopup();
    });

    // ── Modal close handlers ────────────────────
    document.getElementById('popupModalFormClose').addEventListener('click', function () { closeModal(popupModalForm); });
    document.getElementById('popupModalSuccessClose').addEventListener('click', function () { closeModal(popupModalSuccess); });
    document.getElementById('popupModalSuccessBtn').addEventListener('click', function () { closeModal(popupModalSuccess); });

    [popupModalForm, popupModalSuccess].forEach(function (modal) {
        modal.addEventListener('click', function (e) {
            if (e.target === modal) closeModal(modal);
        });
    });

    // ── Escape key ──────────────────────────────
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (popupModalForm.classList.contains('active')) {
            closeModal(popupModalForm);
        } else if (popupModalSuccess.classList.contains('active')) {
            closeModal(popupModalSuccess);
        } else if (popupOverlay.classList.contains('active')) {
            closePopup();
        }
    });

    // ── Checkbox toggle submit button ───────────
    var popupForm = document.getElementById('popupTemplateForm');
    var popupSubscribeBox = popupForm.querySelector('input[name="subscribe"]');
    var popupSubmitBtn = popupForm.querySelector('.modal-submit');
    popupSubscribeBox.addEventListener('change', function () {
        popupSubmitBtn.disabled = !this.checked;
    });

    // ── Form submit ─────────────────────────────
    popupForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        popupSubmitBtn.disabled = true;
        popupSubmitBtn.textContent = 'Đang gửi...';

        var formData = {
            email: popupForm.email.value,
            name: popupForm.name.value,
            phone: popupForm.phone.value,
            reference: popupCurrentProduct
                ? window.location.origin + window.location.pathname.replace(/[^/]*$/, '') + (popupCurrentProduct.type === 'invitation' ? 'thiep-online' : 'products') + '?pid=' + popupCurrentProduct.id
                : window.location.href,
            service: '',
            note: '',
            status: 'submit',
        };

        await submitToGoogleSheet(formData);

        popupSubmitBtn.disabled = false;
        popupSubmitBtn.innerHTML = 'Gửi và Nhận mẫu <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>';

        closeModal(popupModalForm);
        openModal(popupModalSuccess);
        popupForm.reset();
        popupSubscribeBox.checked = true;
        popupSubmitBtn.disabled = false;
    });

    // ── Gallery navigation inside popup ─────────
    function popupGoToImage(index) {
        if (!popupCurrentProduct) return;
        var images = popupCurrentProduct.images;
        popupCurrentIndex = (index + images.length) % images.length;

        var mainImg = popupBody.querySelector('#popupMainImg');
        if (mainImg) mainImg.src = images[popupCurrentIndex];

        popupBody.querySelectorAll('.gallery-thumb').forEach(function (t) { t.classList.remove('active'); });
        var activeThumb = popupBody.querySelector('.gallery-thumb[data-index="' + popupCurrentIndex + '"]');
        if (activeThumb) activeThumb.classList.add('active');
    }

    function initPopupGallery() {
        popupBody.querySelectorAll('.gallery-thumb').forEach(function (thumb) {
            thumb.addEventListener('click', function () { popupGoToImage(Number(thumb.dataset.index)); });
        });

        var btnPrev = popupBody.querySelector('#popupGalleryPrev');
        var btnNext = popupBody.querySelector('#popupGalleryNext');
        if (btnPrev) btnPrev.addEventListener('click', function () { popupGoToImage(popupCurrentIndex - 1); });
        if (btnNext) btnNext.addEventListener('click', function () { popupGoToImage(popupCurrentIndex + 1); });
    }

    // ── Update URL with product ID ──────────────
    function setPopupURL(productId) {
        var params = new URLSearchParams(window.location.search);
        if (productId) {
            params.set('pid', productId);
        } else {
            params.delete('pid');
        }
        var qs = params.toString();
        history.replaceState(null, '', qs ? '?' + qs : window.location.pathname);
    }

    // ── Render popup content ────────────────────
    function renderPopup(product) {
        popupCurrentProduct = product;
        popupCurrentIndex = 0;
        setPopupURL(product.id);

        var categoryLabel = CATEGORIES.find(function (c) { return c.id === product.category; });
        categoryLabel = categoryLabel ? categoryLabel.label : product.category;

        var priceClass = product.price === 'free' ? 'free' : 'paid';
        var priceLabel = product.price === 'free' ? 'FREE' : product.price;

        var featuresHTML = (product.features || []).map(function (f) {
            return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>' + f + '</li>';
        }).join('');

        var images = product.images || [product.thumbnail];
        if (product.type === 'invitation' && product.mobileView) {
            images = [product.mobileView].concat(images.filter(function (i) { return i !== product.mobileView; }));
        }

        var variantsHTML = '';
        if (Array.isArray(product.variants) && product.variants.length > 1) {
            var isSample = product.variants.some(function (v) { return v.kind === 'sample'; });
            if (isSample) {
                // Cùng template: lưới thumbnail các thiệp đã làm từ mẫu này
                variantsHTML = '<div class="sample-list" id="popupVariants">' +
                    '<p class="sample-list-title">Thiệp đã làm từ mẫu này <span>(' + (product.variants.length - 1) + ')</span></p>' +
                    '<div class="sample-grid">' +
                    product.variants.map(function (v) {
                        return '<button type="button" class="sample-item' + (v.id === product.id ? ' active' : '') + '" data-variant-id="' + v.id + '" title="' + v.label + '">' +
                            '<img src="' + v.thumbnail + '" alt="' + v.label + '" loading="lazy"><span>' + v.label + '</span></button>';
                    }).join('') + '</div></div>';
            } else {
                variantsHTML = '<div class="variant-chips" id="popupVariants"><span class="variant-chips-label">Phiên bản:</span>' +
                    product.variants.map(function (v) {
                        return '<button type="button" class="variant-chip' + (v.id === product.id ? ' active' : '') + '" data-variant-id="' + v.id + '">' + v.label + '</button>';
                    }).join('') + '</div>';
            }
        }

        var thumbsHTML = images.map(function (img, i) {
            return '<div class="gallery-thumb' + (i === 0 ? ' active' : '') + '" data-index="' + i + '"><img src="' + img + '" alt="Thumb ' + (i + 1) + '"></div>';
        }).join('');

        var galleryArrows = images.length > 1
            ? '<button class="gallery-arrow prev" id="popupGalleryPrev" aria-label="Ảnh trước"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg></button>'
            + '<button class="gallery-arrow next" id="popupGalleryNext" aria-label="Ảnh tiếp"><svg viewBox="0 0 24 24"><polyline points="9 6 15 12 9 18"></polyline></svg></button>'
            : '';

        var isLoiNhan = product.category === 'loi-nhan';
        var isDigitalCard = product.category === 'digital-card';
        var isFreeProduct = isLoiNhan || isDigitalCard;
        var demoBtn = product.demoUrl
            ? '<a href="preview.html?id=' + product.id + '" target="_blank" class="btn-outline"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>' + (isFreeProduct ? 'Xem trước' : 'Xem demo') + '</a>'
            : '';

        var customBtn = isFreeProduct
            ? '<a href="https://zalo.me/0334884895" target="_blank" rel="noopener" class="btn-custom">Liên hệ Zalo — thiết kế riêng</a>'
            : product.type === 'invitation'
            ? '<a href="contact.html#pricing-section" class="btn-custom">Bảng giá dịch vụ</a>'
            : '<a href="contact.html" class="btn-custom">Yêu cầu tùy chỉnh</a>';

        popupBody.innerHTML =
            '<div class="popup-header">' +
                '<h2>' + product.name + '</h2>' +
                '<p>' + categoryLabel + '</p>' +
            '</div>' +
            '<div class="popup-layout">' +
                '<div class="popup-gallery">' +
                    '<div class="gallery-main">' +
                        galleryArrows +
                        '<img src="' + images[0] + '" alt="' + product.name + '" id="popupMainImg">' +
                    '</div>' +
                    (images.length > 1 ? '<div class="gallery-thumbs">' + thumbsHTML + '</div>' : '') +
                    variantsHTML +
                '</div>' +
                '<div class="popup-sidebar">' +
                    (priceLabel ? '<span class="price-badge ' + priceClass + '">' + priceLabel + '</span>' : '') +
                    (isFreeProduct
                        ? '<button class="btn-primary" id="popupBtnGetTemplate">Tạo QR ngay <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></button>'
                        // Nhắn Facebook Page (ref = mẫu đang xem → Page biết khách hỏi mẫu nào)
                        : '<a class="btn-primary btn-fb-msg" href="https://m.me/templexa?ref=mau-' + product.id + '" target="_blank" rel="noopener" aria-label="Liên hệ Facebook Page Templexa về mẫu này">Liên hệ Facebook <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21.95V14h2.66l.4-3.1H13.5V8.92c0-.9.25-1.5 1.54-1.5h1.64V4.65a22 22 0 0 0-2.39-.12c-2.37 0-3.99 1.44-3.99 4.1v2.27H7.62V14h2.68v7.95z"/></svg></a>' +
                          '<a class="btn-primary btn-zalo-msg" href="https://zalo.me/0334884895" target="_blank" rel="noopener" aria-label="Liên hệ Zalo Templexa về mẫu này">Liên hệ Zalo <img src="assets/images/zalo-icon.ico" alt="" width="20" height="20"></a>') +
                    demoBtn +
                    '<p class="sidebar-features-title">Tính năng nổi bật</p>' +
                    '<ul class="sidebar-features">' + featuresHTML + '</ul>' +
                    customBtn +
                '</div>' +
            '</div>';

        // Init gallery
        initPopupGallery();
        popupCurrentProduct.images = images;

        // Đổi phiên bản → render lại popup với entry variant (giữ variants của master)
        popupBody.querySelectorAll('.variant-chip, .sample-item').forEach(function (chip) {
            chip.addEventListener('click', function () {
                var vid = Number(chip.dataset.variantId);
                if (vid === product.id) return;
                var v = getProductById(vid);
                if (!v) return;
                renderPopup(Object.assign({}, v, { variants: product.variants, name: v.name }));
            });
        });

        // "Tạo QR ngay" (lời nhắn QR / digital card) → sang công cụ tạo; mẫu thường dùng nút "Nhắn tin" (link m.me)
        var btnGetTemplate = popupBody.querySelector('#popupBtnGetTemplate');
        if (btnGetTemplate) {
            btnGetTemplate.addEventListener('click', function () {
                if (product.category === 'loi-nhan' && product.demoUrl) {
                    var slugMap = {'giay-trang':'plain','thu-tay':'letter','chibi-yeu-thuong':'chibi-love','hoa-la':'floral'};
                    var slugMatch = product.demoUrl.match(/loi-nhan\/([^/?]+)/);
                    var tplId = slugMatch && slugMap[slugMatch[1]] ? slugMap[slugMatch[1]] : 'plain';
                    window.location.href = 'tao-loi-nhan.html?tpl=' + tplId;
                } else if (product.category === 'digital-card' && product.demoUrl) {
                    var dcSlugMap = {'minimal':'minimal','dark':'dark','gradient':'gradient'};
                    var dcMatch = product.demoUrl.match(/card\/([^/?]+)/);
                    var dcTpl = dcMatch && dcSlugMap[dcMatch[1]] ? dcSlugMap[dcMatch[1]] : 'minimal';
                    window.location.href = 'tao-digital-card.html?tpl=' + dcTpl;
                } else {
                    openModal(popupModalForm);
                }
            });
        }
    }

    // ── Show loading in popup ───────────────────
    function showPopupLoading() {
        popupBody.innerHTML =
            '<div class="popup-loading">' +
                '<div style="text-align:center;opacity:0.5">' +
                    '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 11-6.219-8.56"></path></svg>' +
                    '<p style="margin-top:12px;color:var(--text-tertiary)">Đang tải...</p>' +
                '</div>' +
            '</div>';
    }

    // ── Prefetch on hover ─────────────────────────
    grid.addEventListener('mouseenter', function (e) {
        var card = e.target.closest('.product-card');
        if (!card || !card.dataset.productId) return;
        ProductDetail.prefetch(card.dataset.productId);
    }, true);

    // ── Click handler on product cards ──────────
    grid.addEventListener('click', function (e) {
        var card = e.target.closest('.product-card');
        if (!card) return;

        e.preventDefault();

        var productId = card.dataset.productId;
        if (!productId) return;

        // Show popup with loading
        showPopupLoading();
        openPopup();

        // Fetch full product detail
        ProductDetail.getFullProduct(productId).then(function (product) {
            if (!product) {
                popupBody.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text-tertiary)">Không tìm thấy sản phẩm</div>';
                return;
            }
            renderPopup(product);
        }).catch(function () {
            // Fallback: use summary data
            var summary = getProductById(productId);
            if (summary) {
                renderPopup(Object.assign({}, summary, {
                    images: [summary.thumbnail],
                    features: [],
                }));
            } else {
                popupBody.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text-tertiary)">Không thể tải sản phẩm</div>';
            }
        });
    });

    // ── Main render ─────────────────────────────
    // ── Update nav "Dịch Vụ" link based on type ──
    function updateServiceNavLink() {
        var href = currentType === 'invitation' ? 'contact.html#pricing-section' : 'contact.html';
        document.querySelectorAll('.nav-menu a').forEach(function (a) {
            if (a.textContent.trim() === 'Dịch Vụ') a.href = href;
        });
    }

    function render() {
        perPage = currentType === 'invitation' ? 16 : 9;

        // Toggle invitation theme trước khi render
        if (currentType === 'invitation') {
            document.body.classList.add('invitation-theme');
        } else {
            document.body.classList.remove('invitation-theme');
        }

        // Update nav link cho Dịch Vụ
        updateServiceNavLink();

        renderCore();
    }

    function renderCore() {
        // Giữ trạng thái dropdown mobile trước khi rebuild
        const wasOpen = filtersWrapper && filtersWrapper.classList.contains('open');

        const filtered = excludeInvitation(filterProducts({
            category: currentCategory,
            type: currentType,
            search: currentSearch,
            style: currentStyle,
            event: currentEvent,
        }));

        const { items, totalPages } = paginateProducts(filtered, currentPage, perPage);

        updateURL();
        renderFilters();
        renderProducts(items);
        renderPagination(totalPages);

        // Khôi phục trạng thái dropdown sau render
        if (wasOpen && filtersWrapper && filtersToggle) {
            filtersWrapper.classList.add('open');
            filtersToggle.classList.add('open');
        }
    }

    // ── Search debounce ─────────────────────────
    let searchTimeout;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentSearch = searchInput.value.trim();
            currentPage = 1;
            render();
        }, 300);
    });

    // Init
    render();

    // ── Auto-open popup if ?pid= exists ─────────
    // ?id= là alias cho link cũ product-detail?id= (trang đó đã bỏ 09/2026, _redirects đưa về đây)
    var pidParam = urlParams.get('pid') || urlParams.get('id');
    if (pidParam) {
        showPopupLoading();
        openPopup();
        ProductDetail.getFullProduct(pidParam).then(function (product) {
            if (!product) {
                popupBody.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text-tertiary)">Không tìm thấy sản phẩm</div>';
                return;
            }
            // Mở nhầm hub (thiệp trên products.html hoặc web trên thiep-online.html) → sang đúng hub.
            // 12 landing tĩnh cũng là hub thiệp nên popup ?pid= mở tại chỗ, không chuyển trang.
            var wantInvitation = product.type === 'invitation';
            var onInvitationHub = pageName === 'thiep-online' || !!LANDING;
            if (wantInvitation !== onInvitationHub) {
                window.location.replace((wantInvitation ? 'thiep-online' : 'products') + '.html?pid=' + product.id);
                return;
            }
            if (!urlParams.get('pid')) setPopupURL(product.id);
            renderPopup(product);
        }).catch(function () {
            var summary = getProductById(pidParam);
            if (summary) {
                renderPopup(Object.assign({}, summary, {
                    images: [summary.thumbnail],
                    features: [],
                }));
            } else {
                popupBody.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text-tertiary)">Không thể tải sản phẩm</div>';
            }
        });
    }
})();
