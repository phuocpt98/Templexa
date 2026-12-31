#!/usr/bin/env node
/**
 * Sinh trang cau-hoi-thuong-gap.html từ assets/data/faq.json.
 * Một nguồn dữ liệu → HTML hiển thị (details/summary) + JSON-LD FAQPage khớp 1:1.
 *
 * Mỗi item: { q, a, aHtml? } — `a` là text thuần (dùng cho JSON-LD, llms-full.txt);
 * `aHtml` (tuỳ chọn) là bản HTML đã escape sẵn + link nội bộ, chỉ dùng để HIỂN THỊ.
 * Khi sửa `a` nhớ sửa `aHtml` tương ứng. Link blog ghi dạng `blogs/<slug>.html`
 * (tương đối từ gốc — đúng cho cả 4 trang nhúng FAQ ở gốc site).
 *
 *   node scripts/build-faq.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://templexa.vn';
const PAGE = 'cau-hoi-thuong-gap.html';
// Cloudflare Pages phục vụ clean URL (…/cau-hoi-thuong-gap, không .html) — mọi URL tuyệt đối dùng dạng này
const PAGE_URL = `${SITE}/cau-hoi-thuong-gap`;
const cleanUrl = (file) => file === 'index.html' ? `${SITE}/` : `${SITE}/${file.replace(/\.html$/, '')}`;
const faq = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/faq.json'), 'utf8'));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (s) => s.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60);

const allItems = faq.groups.flatMap(g => g.items);
const ansHtml = (it) => it.aHtml || esc(it.a);   // hiển thị: ưu tiên bản có link; JSON-LD luôn dùng it.a thuần

// ---------- JSON-LD ----------
const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${PAGE_URL}#faq`,
    'inLanguage': 'vi',
    'dateModified': faq.updated,
    'mainEntity': allItems.map(it => ({
        '@type': 'Question',
        'name': it.q,
        'acceptedAnswer': { '@type': 'Answer', 'text': it.a },
    })),
};
const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'Trang chủ', 'item': `${SITE}/` },
        { '@type': 'ListItem', 'position': 2, 'name': 'Câu hỏi thường gặp', 'item': PAGE_URL },
    ],
};
const webpage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': PAGE_URL,
    'name': 'Câu hỏi thường gặp về thiệp cưới online — Templexa',
    'description': `Giải đáp ${allItems.length} câu hỏi về thiệp cưới online: tính năng thiệp, cách gửi cho khách, RSVP, QR mừng cưới, thiệp thôi nôi, sinh nhật.`,
    'inLanguage': 'vi',
    'dateModified': faq.updated,
    'isPartOf': { '@type': 'WebSite', 'name': 'Templexa', 'url': SITE },
    'about': { '@type': 'Thing', 'name': 'Thiệp cưới online' },
    'speakable': { '@type': 'SpeakableSpecification', 'cssSelector': ['.faq-answer'] },
};

// ---------- HTML ----------
const chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';

const toc = faq.groups.map(g =>
    `<a href="#${g.id}" class="faq-toc-chip">${esc(g.title)}</a>`).join('\n                ');

const groupsHTML = faq.groups.map(g => `
            <section class="faq-group" id="${g.id}">
                <h2>${esc(g.title)}</h2>
                <div class="svc-faq-list">
${g.items.map(it => `                    <details class="svc-faq-item faq-item" id="${slug(it.q)}">
                        <summary><h3>${esc(it.q)}</h3>${chevron}</summary>
                        <div class="svc-faq-answer faq-answer"><p>${ansHtml(it)}</p></div>
                    </details>`).join('\n')}
                </div>
            </section>`).join('\n');

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Câu Hỏi Thường Gặp Về Thiệp Cưới Online — Templexa</title>
    <meta name="description" content="Giải đáp ${allItems.length} câu hỏi về thiệp cưới online: tính năng thiệp, cách gửi cho khách, RSVP, QR mừng cưới, thiệp thôi nôi, sinh nhật.">
    <meta name="keywords" content="thiệp cưới online là gì, tính năng thiệp cưới online, cách làm thiệp cưới online, thiệp mời online, thiệp thôi nôi online, RSVP thiệp cưới">
    <meta name="author" content="Templexa Studio">
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
    <meta name="theme-color" content="#6366F1">
    <link rel="canonical" href="${PAGE_URL}">

    <meta property="og:type" content="article">
    <meta property="og:title" content="Câu Hỏi Thường Gặp Về Thiệp Cưới Online — Templexa">
    <meta property="og:description" content="Thiệp cưới online có tính năng gì, làm mất bao lâu, gửi cho khách thế nào? ${allItems.length} câu trả lời ngắn gọn từ Templexa.">
    <meta property="og:image" content="${SITE}/assets/images/og-image.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:url" content="${PAGE_URL}">
    <meta property="og:site_name" content="Templexa">
    <meta property="og:locale" content="vi_VN">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Câu Hỏi Thường Gặp Về Thiệp Cưới Online — Templexa">
    <meta name="twitter:description" content="${allItems.length} câu trả lời ngắn gọn về thiệp cưới online: tính năng, thời gian, cách gửi.">
    <meta name="twitter:image" content="${SITE}/assets/images/og-image.png">

    <!-- FAQ Structured Data — sinh tự động từ assets/data/faq.json (node scripts/build-faq.js) -->
    <script type="application/ld+json">
${JSON.stringify(faqSchema, null, 4)}
    </script>
    <script type="application/ld+json">
${JSON.stringify(breadcrumb, null, 4)}
    </script>
    <script type="application/ld+json">
${JSON.stringify(webpage, null, 4)}
    </script>

    <link rel="icon" href="./favicon.ico" sizes="48x48">
    <link rel="icon" type="image/svg+xml" href="./assets/images/favicon.svg">
    <link rel="icon" type="image/png" sizes="32x32" href="./favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="./favicon-16x16.png">
    <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
    <link rel="manifest" href="./site.webmanifest">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="./assets/css/style.css">
    <!-- Google Analytics -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-D8ZC2MYYVY"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'G-D8ZC2MYYVY');
    </script>
</head>
<body>
    <!-- Header -->
    <header class="header">
        <div class="container container-header">
            <a href="index.html" class="logo">
                <img src="./assets/images/logo_v2.svg" alt="Templexa" class="logo-icon">
            </a>
            <nav class="nav" id="navMenu">
                <ul class="nav-menu">
                    <li><a href="index.html">Trang chủ</a></li>
                    <li><a href="thiep-online.html">Mẫu thiệp</a></li>
                    <li><a href="slide-cuoi.html">Slide/Video</a></li>
                    <li><a href="nhac-cuoi.html">Nhạc cưới</a></li>
                    <li><a href="blogs/index.html">Blog</a></li>
                    <li><a href="tien-ich.html">Tiện ích</a></li>
                    <li><a href="contact.html">Liên hệ</a></li>
                </ul>
            </nav>
            <button class="dark-mode-toggle" id="darkModeToggle" aria-label="Toggle dark mode">
                <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
                <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none">
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
            </button>
            <button class="hamburger" id="hamburgerBtn" aria-label="Menu">
                <span></span><span></span><span></span>
            </button>
        </div>
    </header>
    <div class="mobile-overlay" id="mobileOverlay"></div>

    <!-- Hero -->
    <section class="products-hero">
        <div class="container container-section">
            <nav class="breadcrumb faq-breadcrumb" aria-label="Breadcrumb">
                <a href="index.html">Trang chủ</a><span>/</span><span>Câu hỏi thường gặp</span>
            </nav>
            <h1 class="hero-reveal"><span class="gradient-text">Câu Hỏi Thường Gặp</span><br>Về Thiệp Cưới Online</h1>
            <p class="hero-reveal">${allItems.length} câu trả lời ngắn gọn về tính năng, thời gian làm thiệp, cách gửi cho khách, RSVP, QR mừng cưới và các loại thiệp mời online của Templexa. Cập nhật ${faq.updated.split('-').reverse().join('/')}.</p>
            <div class="faq-toc hero-reveal">
                ${toc}
            </div>
        </div>
    </section>

    <!-- FAQ groups -->
    <main class="products-section faq-page">
        <div class="container container-section">
${groupsHTML}

            <section class="faq-cta">
                <h2>Chưa thấy câu trả lời bạn cần?</h2>
                <p>Nhắn Zalo, Templexa phản hồi trong vài phút vào giờ làm việc — hoặc xem thử hơn 150 mẫu thiệp rồi liên hệ trao đổi.</p>
                <div class="faq-cta-actions">
                    <a href="https://zalo.me/0334884895" target="_blank" rel="noopener" class="btn-terracotta">Chat Zalo 0334 884 895</a>
                    <a href="thiep-online.html" class="btn-gold-outline">Xem mẫu thiệp</a>
                </div>
                <p class="faq-inline-more">Đọc cẩm nang: <a href="blogs/thiep-cuoi-online-la-gi.html">thiệp cưới online là gì, khác thiệp giấy ở đâu</a> · <a href="blogs/rsvp-dam-cuoi-la-gi.html">cách thu RSVP đám cưới</a> · <a href="blogs/loi-moi-day-thang-thoi-noi.html">lời mời đầy tháng, thôi nôi</a></p>
            </section>
        </div>
    </main>

    <!-- Footer -->
    <footer class="footer">
        <div class="container container-footer">
            <div class="footer-grid">
                <div class="footer-brand">
                    <a href="index.html" class="logo">
                        <img src="./assets/images/logo_v2.svg" alt="Templexa" class="logo-icon">
                    </a>
                    <p>Trang giới thiệu mẫu thiệp cưới, thiệp sự kiện online và tính năng thiệp. Kèm kho mẫu website để xem demo trực tiếp.</p>
                </div>
                <div class="footer-col">
                    <h4>Thiệp Cưới Online</h4>
                    <ul>
                        <li><a href="thiep-cuoi.html">Thiệp cưới online</a></li>
                        <li><a href="thiep-cuoi-sang-trong.html">Thiệp cưới sang trọng</a></li>
                        <li><a href="thiep-cuoi-truyen-thong.html">Thiệp cưới truyền thống</a></li>
                        <li><a href="thiep-cuoi-hoa.html">Thiệp cưới hoa</a></li>
                        <li><a href="thiep-cuoi-hien-dai.html">Thiệp cưới hiện đại</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h4>Thiệp Mời Sự Kiện</h4>
                    <ul>
                        <li><a href="thiep-moi-online.html">Thiệp mời online (dịp khác)</a></li>
                        <li><a href="thiep-sinh-nhat.html">Thiệp sinh nhật</a></li>
                        <li><a href="thiep-thoi-noi-day-thang.html">Thiệp đầy tháng, thôi nôi</a></li>
                        <li><a href="thiep-ky-niem-ngay-cuoi.html">Thiệp kỷ niệm ngày cưới</a></li>
                        <li><a href="thiep-moi-hop-lop.html">Thiệp mời họp lớp</a></li>
                        <li><a href="thiep-tot-nghiep.html">Thiệp mời tốt nghiệp</a></li>
                        <li><a href="thiep-moi-su-kien.html">Thiệp mời sự kiện</a></li>
                        <li><a href="thiep-to-tinh.html">Thiệp tỏ tình</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h4>Mẫu Website</h4>
                    <ul>
                        <li><a href="products.html?category=onepage">One page</a></li>
                        <li><a href="products.html?category=e-commerce">E-commerce</a></li>
                        <li><a href="products.html?category=portfolio">Portfolio</a></li>
                        <li><a href="products.html?category=education">Giáo dục</a></li>
                        <li><a href="contact.html#web-design">Thiết kế web</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h4>Hỗ Trợ &amp; Liên Hệ</h4>
                    <ul>
                        <li><a href="contact.html#tinh-nang">Tính năng thiệp</a></li>
                        <li><a href="xem-ngay-cuoi-dep.html">Xem ngày cưới đẹp</a></li>
                        <li><a href="blogs/index.html">Blogs</a></li>
                        <li><a href="cau-hoi-thuong-gap.html">Câu hỏi thường gặp</a></li>
                        <li><a href="contact.html#contactForm">Liên hệ trao đổi</a></li>
                        <li><a href="https://zalo.me/0334884895" target="_blank" rel="noopener">Zalo 0334 884 895</a></li>
                        <li><a href="mailto:templexa.contact@gmail.com">templexa.contact@gmail.com</a></li>
                        <li><a href="https://www.tiktok.com/@templexa" target="_blank" rel="noopener">TikTok @templexa</a></li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2025 Templexa Studio. All rights reserved.</p>
            </div>
        </div>
    </footer>

    <script src="./assets/js/main.js"></script>
    <script>
        // Mở sẵn câu hỏi nếu URL có #hash trỏ tới nó
        (function () {
            var el = location.hash && document.getElementById(location.hash.slice(1));
            if (el && el.tagName === 'DETAILS') el.open = true;
        })();
    </script>
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, PAGE), html);
console.log(`✓ ${PAGE}: ${faq.groups.length} nhóm, ${allItems.length} câu hỏi`);

// ---------- Nhúng FAQ vào các trang khác (marker <!-- FAQ:START/END --> và <!-- FAQ-LD:START/END -->) ----------
const INLINE = {
    'thiep-online.html': {
        title: 'Câu hỏi thường gặp về thiệp cưới online',
        intro: 'Giải đáp nhanh về tính năng, thời gian làm thiệp và cách gửi thiệp mời online của Templexa.',
        questions: [
            'Thiệp cưới online là gì?',
            'Thiệp cưới online của Templexa có những tính năng nào?',
            'Làm thiệp cưới online mất bao lâu?',
            'Gửi thiệp cưới online cho khách bằng cách nào?',
            'Xem mẫu thiệp cưới online ở đâu?',
            'Khách có cần cài app để xem thiệp online không?',
            'Thiệp thôi nôi, đầy tháng online có những gì?',
            'Link thiệp cưới online có thời hạn không?',
        ],
    },
    'index.html': {
        title: 'Câu hỏi thường gặp',
        intro: 'Những điều cặp đôi hay hỏi khi xem mẫu và tính năng thiệp cưới online.',
        questions: [
            'Thiệp cưới online là gì?',
            'Thiệp cưới online của Templexa có những tính năng nào?',
            'Làm thiệp cưới online mất bao lâu?',
            'Làm thiệp cưới online cần chuẩn bị những gì?',
            'Link thiệp cưới online dùng được bao lâu?',
        ],
    },
    'xem-ngay-cuoi-dep.html': {
        title: 'Câu hỏi thường gặp khi xem ngày cưới',
        intro: 'Kim lâu, hoang ốc, tam tai là gì và phạm thì có cưới được không.',
        sectionClass: 'xn-faq',
        questions: [
            'Xem ngày cưới đẹp ở đâu miễn phí?',
            'Kim lâu là gì và tính thế nào?',
            'Hoang ốc và tam tai khác nhau thế nào?',
            'Phạm kim lâu thì có cưới được không?',
            'Chọn được ngày cưới rồi thì làm thiệp thế nào?',
        ],
    },
};

function findItem(qText) {
    const it = allItems.find(i => i.q === qText);
    if (!it) throw new Error('Không tìm thấy câu hỏi trong faq.json: ' + qText);
    return it;
}

function inlineSection(cfg, items) {
    return `<!-- FAQ:START — sinh tự động từ assets/data/faq.json (node scripts/build-faq.js), đừng sửa tay -->
    <section class="products-section faq-inline${cfg.sectionClass ? ' ' + cfg.sectionClass : ''}" id="faq">
        <div class="container container-section">
            <div class="section-header">
                <h2>${esc(cfg.title)}</h2>
                <p>${esc(cfg.intro)}</p>
            </div>
            <div class="svc-faq-list">
${items.map(it => `                <details class="svc-faq-item faq-item">
                    <summary><h3>${esc(it.q)}</h3>${chevron}</summary>
                    <div class="svc-faq-answer faq-answer"><p>${ansHtml(it)}</p></div>
                </details>`).join('\n')}
            </div>
            <p class="faq-inline-more"><a href="cau-hoi-thuong-gap.html">Xem tất cả ${allItems.length} câu hỏi thường gặp →</a></p>
        </div>
    </section>
    <!-- FAQ:END -->`;
}

function inlineLd(pageFile, items) {
    const ld = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${cleanUrl(pageFile)}#faq`,
        'inLanguage': 'vi',
        'mainEntity': items.map(it => ({ '@type': 'Question', 'name': it.q, 'acceptedAnswer': { '@type': 'Answer', 'text': it.a } })),
    };
    return `<!-- FAQ-LD:START -->\n    <script type="application/ld+json">\n${JSON.stringify(ld, null, 4)}\n    </script>\n    <!-- FAQ-LD:END -->`;
}

for (const [file, cfg] of Object.entries(INLINE)) {
    const fp = path.join(ROOT, file);
    if (!fs.existsSync(fp)) continue;
    let html = fs.readFileSync(fp, 'utf8');
    const items = cfg.questions.map(findItem);
    const rxSec = /<!-- FAQ:START[\s\S]*?<!-- FAQ:END -->/;
    const rxLd = /<!-- FAQ-LD:START -->[\s\S]*?<!-- FAQ-LD:END -->/;
    if (!rxSec.test(html) || !rxLd.test(html)) { console.warn(`⚠ ${file}: thiếu marker FAQ — bỏ qua`); continue; }
    html = html.replace(rxSec, inlineSection(cfg, items)).replace(rxLd, inlineLd(file, items));
    fs.writeFileSync(fp, html);
    console.log(`✓ ${file}: nhúng ${items.length} câu hỏi`);
}
