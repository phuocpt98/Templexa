// ============================================
// CONTACT PAGE — Feature groups render + Form validation & submit
// Web chỉ giới thiệu mẫu/tính năng; liên hệ để trao đổi riêng (không gói, không giá, không tạo đơn).
// ============================================

(function () {
    const featureGrid = document.getElementById('featureGrid');
    const webFeatureGrid = document.getElementById('webFeatureGrid');
    const consultForm = document.getElementById('consultForm');
    const needSelect = consultForm?.querySelector('select[name="need"]');

    const invitationGroups = (typeof INVITATION_FEATURE_GROUPS !== 'undefined') ? INVITATION_FEATURE_GROUPS : [];
    const webGroups = (typeof WEB_FEATURE_GROUPS !== 'undefined') ? WEB_FEATURE_GROUPS : [];

    function featuresHTML(group) {
        return group.features.map(f => `
                <li>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    ${f}
                </li>
            `).join('');
    }

    function groupCardHTML(group) {
        return `
            <div class="feature-card${group.highlighted ? ' highlighted' : ''}" data-group-id="${group.id}">
                <div class="feature-card-header">
                    <h3>${group.name}</h3>
                </div>
                <p class="feature-desc">${group.description}</p>
                <button type="button" class="feature-cta" data-group="${group.id}">Liên hệ trao đổi</button>
                <ul class="feature-list">${featuresHTML(group)}</ul>
            </div>
        `;
    }

    function renderFeatureGrid(grid, groups, needValue) {
        if (!grid) return;
        grid.innerHTML = groups.map(groupCardHTML).join('');
        grid.querySelectorAll('.feature-cta').forEach(btn => {
            btn.addEventListener('click', () => {
                if (needSelect && needValue) needSelect.value = needValue;
                const formSection = document.getElementById('contactForm');
                if (formSection) formSection.scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    renderFeatureGrid(featureGrid, invitationGroups, 'Thiệp cưới');
    renderFeatureGrid(webFeatureGrid, webGroups, 'Thiết kế website');

    // ── Tab switcher (Thiệp online / Thiết kế web) ──────────
    // Link cũ ?service=thiep-basic|thiep-pro|thiep-custom và ?service=basic|pro|premium|custom
    // vẫn mở đúng tab + cuộn tới section tính năng (không còn gói để chọn).
    const WEB_SERVICE_IDS = ['basic', 'pro', 'premium', 'custom'];
    const THIEP_SERVICE_IDS = ['thiep-basic', 'thiep-pro', 'thiep-custom'];

    const thiepPanel = document.getElementById('tinh-nang');
    const webPanel = document.getElementById('web-design');
    const tabButtons = document.querySelectorAll('.svc-tab');

    function setTab(tab, updateUrl) {
        const isWeb = tab === 'web';
        if (webPanel) webPanel.classList.toggle('tab-hidden', !isWeb);
        if (thiepPanel) thiepPanel.classList.toggle('tab-hidden', isWeb);
        tabButtons.forEach(btn => {
            const active = btn.dataset.tab === tab;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (updateUrl) {
            const params = new URLSearchParams(window.location.search);
            params.set('tab', tab);
            history.replaceState(null, '', window.location.pathname + '?' + params.toString() + window.location.hash);
        }
    }

    const urlParams = new URLSearchParams(window.location.search);
    const serviceParam = urlParams.get('service');
    const initialHash = window.location.hash;

    function resolveInitialTab() {
        const tabParam = urlParams.get('tab');
        if (tabParam === 'web' || tabParam === 'thiep') return tabParam;
        if (initialHash === '#web-design') return 'web';
        if (serviceParam) {
            if (WEB_SERVICE_IDS.includes(serviceParam)) return 'web';
            if (THIEP_SERVICE_IDS.includes(serviceParam)) return 'thiep';
        }
        return 'thiep';
    }

    setTab(resolveInitialTab(), false);

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => setTab(btn.dataset.tab, true));
    });

    // Link cũ: ?service=... hoặc #pricing-section → cuộn tới section tính năng tương ứng
    if (serviceParam && needSelect) {
        needSelect.value = WEB_SERVICE_IDS.includes(serviceParam) ? 'Thiết kế website' : 'Thiệp cưới';
    }
    const legacyTarget = (initialHash === '#pricing-section' || THIEP_SERVICE_IDS.includes(serviceParam))
        ? thiepPanel
        : (initialHash === '#web-design' || WEB_SERVICE_IDS.includes(serviceParam)) ? webPanel : null;
    if (legacyTarget) {
        requestAnimationFrame(() => legacyTarget.scrollIntoView({ behavior: 'smooth' }));
    }

    // ── Smooth scroll for anchor links ──────────
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ── Form submission (gửi liên hệ trao đổi, không tạo đơn) ──
    if (consultForm) {
        consultForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = consultForm.querySelector('.modal-submit');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Đang gửi...';

            const invitationType = consultForm.invitationType ? consultForm.invitationType.value : '';
            const noteValue = invitationType
                ? `[Loại thiệp: ${invitationType}] ${consultForm.note.value}`.trim()
                : consultForm.note.value;

            const formData = {
                email: consultForm.email.value,
                phone: consultForm.phone.value,
                reference: consultForm.reference.value,
                service: consultForm.need ? consultForm.need.value : '',
                note: noteValue,
                status: 'liên hệ trao đổi',
            };

            const result = await submitToGoogleSheet(formData);

            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Gửi Liên Hệ Trao Đổi <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>';

            if (result.success) {
                consultForm.reset();
                const successMsg = document.createElement('div');
                successMsg.className = 'form-msg-success';
                successMsg.textContent = 'Đã gửi liên hệ! Templexa sẽ phản hồi bạn sớm nhất để trao đổi.';
                consultForm.appendChild(successMsg);
                setTimeout(() => successMsg.remove(), 5000);
            } else {
                const errorMsg = document.createElement('div');
                errorMsg.className = 'form-msg-error';
                errorMsg.textContent = result.message;
                consultForm.appendChild(errorMsg);
                setTimeout(() => errorMsg.remove(), 5000);
            }
        });
    }
})();
