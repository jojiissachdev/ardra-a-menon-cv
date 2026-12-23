/**
 * Shared interactive controller for Ardra A Menon's CV Studio.
 * - Left sidebar theme switcher with Professional (10) & ATS (10) tabs
 * - Persistent theme selection across both index.html and ats.html
 * - Automatic photo loader from ./photo/ (Professional CV only, monogram fallback)
 * - Inline Edit Mode with per-view localStorage persistence + Reset
 * - Print / Save as PDF with theme-aware suggested filename
 */

(function () {
  'use strict';

  const sheet = document.querySelector('.cv-sheet');
  if (!sheet) return;

  const currentView = sheet.getAttribute('data-cv-view') || 'professional'; // 'professional' | 'ats'
  const basePdfTitle = sheet.getAttribute('data-pdf-title') || document.title;
  const contentStorageKey = `ardra_cv_content_${currentView}`;
  const proThemeKey = 'ardra_cv_theme_professional';
  const atsThemeKey = 'ardra_cv_theme_ats';
  const sidebarCollapsedKey = 'ardra_cv_sidebar_collapsed';

  const PRO_THEMES = [
    { id: 'pro-1', num: '01', name: 'Executive Teal', desc: 'Original header & right rail', swatch: 'linear-gradient(135deg,#0a3440,#166073)' },
    { id: 'pro-2', num: '02', name: 'Obsidian Split Rail', desc: 'Dark left sidebar, circle photo', swatch: 'linear-gradient(135deg,#131b26,#d4a359)' },
    { id: 'pro-3', num: '03', name: 'Swiss Grid Editorial', desc: 'Crimson stripe, sharp grid', swatch: 'linear-gradient(135deg,#b91c1c,#111111)' },
    { id: 'pro-4', num: '04', name: 'Academic Ivory Serif', desc: 'Centered masthead, ivory paper', swatch: 'linear-gradient(135deg,#3b4d3b,#8c6d3f)' },
    { id: 'pro-5', num: '05', name: 'Midnight Sapphire', desc: 'Angled navy banner, cards', swatch: 'linear-gradient(135deg,#1e3a8a,#38bdf8)' },
    { id: 'pro-6', num: '06', name: 'Botanical Sage Cards', desc: 'Floating Bento rounded cards', swatch: 'linear-gradient(135deg,#2d6a4f,#95d5b2)' },
    { id: 'pro-7', num: '07', name: 'Slate Monochrome', desc: 'Minimal Scandinavian layout', swatch: 'linear-gradient(135deg,#18181b,#a1a1aa)' },
    { id: 'pro-8', num: '08', name: 'Royal Burgundy Ribbon', desc: 'Edge ribbon, left photo header', swatch: 'linear-gradient(135deg,#6d213c,#b08968)' },
    { id: 'pro-9', num: '09', name: 'Nordic Ocean Grid', desc: 'Centered top-grid, balanced', swatch: 'linear-gradient(135deg,#0369a1,#7dd3fc)' },
    { id: 'pro-10', num: '10', name: 'Lab Blueprint', desc: 'Grid header & monospace tags', swatch: 'linear-gradient(135deg,#0c2c33,#14b8a6)' },
    { id: 'pro-11', num: '11', name: 'Terracotta Editorial', desc: 'Offset photo & warm cream top', swatch: 'linear-gradient(135deg,#b4532a,#e6b89c)' },
    { id: 'pro-12', num: '12', name: 'Emerald Split Right', desc: 'Dark emerald right sidebar', swatch: 'linear-gradient(135deg,#0b3b2e,#d4af37)' },
    { id: 'pro-13', num: '13', name: 'Imperial Plum Luxe', desc: 'Pill headings & gold ring', swatch: 'linear-gradient(135deg,#3b0764,#d6b370)' },
    { id: 'pro-14', num: '14', name: 'Graphite Neon Lab', desc: 'Dark header & cyan accents', swatch: 'linear-gradient(135deg,#18181b,#06b6d4)' },
    { id: 'pro-15', num: '15', name: 'Sandstone Minimalist', desc: 'Warm taupe centered portrait', swatch: 'linear-gradient(135deg,#7c6248,#e9dfd1)' },
    { id: 'pro-16', num: '16', name: 'Cobalt Press', desc: 'Broadsheet masthead & rules', swatch: 'linear-gradient(135deg,#111827,#1d4ed8)' },
    { id: 'pro-17', num: '17', name: 'Coral Studio Modern', desc: 'Blush header, circle photo', swatch: 'linear-gradient(135deg,#be4d5c,#ffe4e6)' },
    { id: 'pro-18', num: '18', name: 'Carbon Tech Split', desc: 'Charcoal & amber highlights', swatch: 'linear-gradient(135deg,#292524,#f59e0b)' },
    { id: 'pro-19', num: '19', name: 'Lavender Clinical', desc: 'Calm indigo-lavender header', swatch: 'linear-gradient(135deg,#4338ca,#c7d2fe)' },
    { id: 'pro-20', num: '20', name: 'Bronze Dossier', desc: 'Espresso & antique bronze', swatch: 'linear-gradient(135deg,#21160e,#b08d57)' }
  ];

  const ATS_THEMES = [
    { id: 'ats-1', num: '01', name: 'Classic Executive', desc: 'Original centered navy serif', swatch: 'linear-gradient(135deg,#0e2e44,#64748b)' },
    { id: 'ats-2', num: '02', name: 'Left-Aligned Modern', desc: 'Bold sans, left accent bar', swatch: 'linear-gradient(135deg,#0f4c5c,#1e293b)' },
    { id: 'ats-3', num: '03', name: 'Harvard Academic', desc: 'Pure black serif, classic rules', swatch: 'linear-gradient(135deg,#000000,#404040)' },
    { id: 'ats-4', num: '04', name: 'Split Masthead Clean', desc: 'Name left, contact right', swatch: 'linear-gradient(135deg,#1d3557,#457b9d)' },
    { id: 'ats-5', num: '05', name: 'Subtle Shaded Bars', desc: 'Soft gray section bands', swatch: 'linear-gradient(135deg,#243b53,#cbd5e1)' },
    { id: 'ats-6', num: '06', name: 'Double-Rule Editorial', desc: 'Serif framed double rules', swatch: 'linear-gradient(135deg,#2d4235,#8ea396)' },
    { id: 'ats-7', num: '07', name: 'Compact Tech Sans', desc: 'Sharp sans, accent underline', swatch: 'linear-gradient(135deg,#1e40af,#60a5fa)' },
    { id: 'ats-8', num: '08', name: 'Bordered Frame', desc: 'Hairline frame, dotted rules', swatch: 'linear-gradient(135deg,#3f2a3a,#a692a1)' },
    { id: 'ats-9', num: '09', name: 'Teal Scientific', desc: 'Clean biomedical single column', swatch: 'linear-gradient(135deg,#0f766e,#5eead4)' },
    { id: 'ats-10', num: '10', name: 'Monochrome Swiss', desc: 'Bold B&W architectural rules', swatch: 'linear-gradient(135deg,#111111,#737373)' },
    { id: 'ats-11', num: '11', name: 'Centered Serif Minimal', desc: 'Pure airy classic serif', swatch: 'linear-gradient(135deg,#222222,#bfbfbf)' },
    { id: 'ats-12', num: '12', name: 'Left Accent Stripe', desc: 'Full-height teal edge stripe', swatch: 'linear-gradient(135deg,#0f4c5c,#94c5d0)' },
    { id: 'ats-13', num: '13', name: 'Uppercase Tracked Pro', desc: 'Wide-tracked consulting style', swatch: 'linear-gradient(135deg,#1f2937,#9ca3af)' },
    { id: 'ats-14', num: '14', name: 'Dark Header Strip', desc: 'Solid charcoal text header', swatch: 'linear-gradient(135deg,#1e293b,#475569)' },
    { id: 'ats-15', num: '15', name: 'Classic Legal Serif', desc: 'Centered ruled headings', swatch: 'linear-gradient(135deg,#1c1917,#a8a29e)' },
    { id: 'ats-16', num: '16', name: 'Amber Executive Line', desc: 'Warm bronze header underline', swatch: 'linear-gradient(135deg,#78350f,#d97706)' },
    { id: 'ats-17', num: '17', name: 'Pill Section Badges', desc: 'Bordered rounded labels', swatch: 'linear-gradient(135deg,#0f172a,#94a3b8)' },
    { id: 'ats-18', num: '18', name: 'Indigo Academic', desc: 'Serif title, clean sans body', swatch: 'linear-gradient(135deg,#312e81,#818cf8)' },
    { id: 'ats-19', num: '19', name: 'Forest Minimal Grid', desc: 'Pine green dashed dividers', swatch: 'linear-gradient(135deg,#1b4332,#749b87)' },
    { id: 'ats-20', num: '20', name: 'High-Contrast Press', desc: 'Heavy black top press rule', swatch: 'linear-gradient(135deg,#000000,#525252)' }
  ];

  const PHOTO_CANDIDATES = [
    'photo/profile.jpg',
    'photo/profile.jpeg',
    'photo/profile.png',
    'photo/profile.webp',
    'photo/photo.jpg',
    'photo/photo.jpeg',
    'photo/photo.png',
    'photo/photo.webp'
  ];

  const editToggleBtn = document.getElementById('btn-edit');
  const resetBtn = document.getElementById('btn-reset');
  const printBtn = document.getElementById('btn-print');
  const sidebarToggleBtn = document.getElementById('btn-sidebar-toggle');
  const sidebarCloseBtn = document.getElementById('btn-sidebar-close');
  const sidebarBackdrop = document.getElementById('cv-sidebar-backdrop');
  const toastEl = document.getElementById('cv-toast');

  const proListEl = document.getElementById('theme-list-pro');
  const atsListEl = document.getElementById('theme-list-ats');
  const tabBtns = document.querySelectorAll('.cv-tab-btn');
  const photoStatusDot = document.getElementById('photo-status-dot');
  const photoStatusText = document.getElementById('photo-status-text');

  const originalHTML = sheet.innerHTML;
  let toastTimer = null;

  function safeGet(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch (err) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      // Ignore restricted storage errors
    }
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  /* ---------- Theme Rendering & Switching ---------- */

  function getActiveTheme(view) {
    if (view === 'ats') {
      const saved = safeGet(atsThemeKey, 'ats-1');
      return ATS_THEMES.some((t) => t.id === saved) ? saved : 'ats-1';
    }
    const saved = safeGet(proThemeKey, 'pro-1');
    return PRO_THEMES.some((t) => t.id === saved) ? saved : 'pro-1';
  }

  function applyTheme(themeId) {
    sheet.setAttribute('data-theme', themeId);
    safeSet(currentView === 'ats' ? atsThemeKey : proThemeKey, themeId);
    renderThemeLists();
  }

  function buildThemeButton(theme, isSelected, targetView) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cv-theme-item' + (isSelected ? ' is-selected' : '');
    btn.setAttribute('data-theme-id', theme.id);
    btn.setAttribute('aria-pressed', String(isSelected));
    btn.innerHTML =
      `<span class="cv-theme-num">${theme.num}</span>` +
      `<span class="cv-theme-swatch" style="background:${theme.swatch};" aria-hidden="true"></span>` +
      `<span class="cv-theme-info">` +
        `<span class="cv-theme-name">${theme.name}</span>` +
        `<span class="cv-theme-desc">${theme.desc}</span>` +
      `</span>`;

    btn.addEventListener('click', () => {
      if (targetView === currentView) {
        applyTheme(theme.id);
        showToast(`${theme.num}. ${theme.name} applied`);
        document.body.classList.remove('sidebar-mobile-open');
      } else {
        safeSet(targetView === 'ats' ? atsThemeKey : proThemeKey, theme.id);
        window.location.href = targetView === 'ats' ? 'ats.html' : 'index.html';
      }
    });

    return btn;
  }

  function renderThemeLists() {
    const activePro = getActiveTheme('professional');
    const activeAts = getActiveTheme('ats');

    if (proListEl) {
      proListEl.innerHTML = '';
      PRO_THEMES.forEach((theme) => {
        proListEl.appendChild(
          buildThemeButton(theme, theme.id === activePro, 'professional')
        );
      });
    }

    if (atsListEl) {
      atsListEl.innerHTML = '';
      ATS_THEMES.forEach((theme) => {
        atsListEl.appendChild(
          buildThemeButton(theme, theme.id === activeAts, 'ats')
        );
      });
    }
  }

  function switchSidebarTab(tabName) {
    tabBtns.forEach((btn) => {
      const isActive = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    if (proListEl) proListEl.classList.toggle('is-active', tabName === 'professional');
    if (atsListEl) atsListEl.classList.toggle('is-active', tabName === 'ats');
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchSidebarTab(btn.getAttribute('data-tab'));
    });
  });

  /* ---------- Sidebar Collapse / Mobile Drawer ---------- */

  function isMobileViewport() {
    return window.matchMedia('(max-width: 1120px)').matches;
  }

  function toggleSidebar() {
    if (isMobileViewport()) {
      document.body.classList.toggle('sidebar-mobile-open');
    } else {
      const nextCollapsed = !document.body.classList.contains('sidebar-collapsed');
      document.body.classList.toggle('sidebar-collapsed', nextCollapsed);
      safeSet(sidebarCollapsedKey, String(nextCollapsed));
    }
  }

  if (sidebarToggleBtn) {
    sidebarToggleBtn.addEventListener('click', toggleSidebar);
  }

  if (sidebarCloseBtn) {
    sidebarCloseBtn.addEventListener('click', () => {
      if (isMobileViewport()) {
        document.body.classList.remove('sidebar-mobile-open');
      } else {
        document.body.classList.add('sidebar-collapsed');
        safeSet(sidebarCollapsedKey, 'true');
      }
    });
  }

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', () => {
      document.body.classList.remove('sidebar-mobile-open');
    });
  }

  /* ---------- Photo Auto-Loader (Professional CV only) ---------- */

  function setPhotoStatus(found, filename) {
    if (!photoStatusDot || !photoStatusText) return;
    photoStatusDot.classList.toggle('is-found', found);
    if (found) {
      photoStatusText.innerHTML = `Photo loaded: <code>${filename}</code>`;
    } else if (currentView === 'ats') {
      photoStatusText.innerHTML = 'ATS mode excludes photos for clean parsing.';
    } else {
      photoStatusText.innerHTML = 'No photo found. Place <code>profile.jpg</code> in <code>CV/photo/</code> (keeping <strong>AM</strong> monogram).';
    }
  }

  function loadProfilePhoto() {
    if (currentView !== 'professional') {
      setPhotoStatus(false, '');
      return;
    }

    const slot = sheet.querySelector('.pro-monogram');
    const imgEl = slot ? slot.querySelector('.pro-photo-img') : null;
    if (!slot || !imgEl) return;

    let idx = 0;

    function tryNext() {
      if (idx >= PHOTO_CANDIDATES.length) {
        slot.classList.remove('has-photo');
        setPhotoStatus(false, '');
        return;
      }

      const candidate = PHOTO_CANDIDATES[idx++];
      const probe = new Image();
      probe.onload = () => {
        imgEl.src = candidate;
        slot.classList.add('has-photo');
        setPhotoStatus(true, candidate);
      };
      probe.onerror = tryNext;
      probe.src = candidate;
    }

    tryNext();
  }

  /* ---------- Content Persistence & Edit Mode ---------- */

  function updateResetVisibility() {
    if (!resetBtn) return;
    const hasSaved = Boolean(safeGet(contentStorageKey, ''));
    resetBtn.classList.toggle('is-visible', hasSaved);
  }

  function restoreSavedContent() {
    const saved = safeGet(contentStorageKey, '');
    if (saved) {
      sheet.innerHTML = saved;
    }
    updateResetVisibility();
  }

  function saveContent() {
    safeSet(contentStorageKey, sheet.innerHTML);
    updateResetVisibility();
  }

  function setEditMode(enabled) {
    document.body.classList.toggle('is-edit-mode', enabled);
    const editables = sheet.querySelectorAll('[data-editable="true"]');
    editables.forEach((el) => {
      el.setAttribute('contenteditable', enabled ? 'true' : 'false');
      if (enabled) {
        el.setAttribute('spellcheck', 'true');
      } else {
        el.removeAttribute('spellcheck');
      }
    });

    if (editToggleBtn) {
      editToggleBtn.classList.toggle('is-editing', enabled);
      editToggleBtn.setAttribute('aria-pressed', String(enabled));
      const label = editToggleBtn.querySelector('.cv-btn-label');
      if (label) {
        label.textContent = enabled ? 'Done Editing' : 'Edit Text';
      }
    }

    if (enabled) {
      showToast('Edit mode on — click any text to update it');
    } else {
      saveContent();
      showToast('Changes saved locally');
    }
  }

  let saveTimer = null;
  sheet.addEventListener('input', () => {
    if (!document.body.classList.contains('is-edit-mode')) return;
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveContent, 300);
  });

  sheet.addEventListener('click', (event) => {
    if (document.body.classList.contains('is-edit-mode')) {
      const anchor = event.target.closest('a');
      if (anchor) event.preventDefault();
    }
  });

  if (editToggleBtn) {
    editToggleBtn.addEventListener('click', () => {
      setEditMode(!document.body.classList.contains('is-edit-mode'));
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const confirmed = window.confirm('Reset all local edits on this CV view back to the original version?');
      if (!confirmed) return;

      try {
        localStorage.removeItem(contentStorageKey);
      } catch (err) {
        // Ignore
      }

      if (document.body.classList.contains('is-edit-mode')) {
        setEditMode(false);
      }

      sheet.innerHTML = originalHTML;
      updateResetVisibility();
      loadProfilePhoto();
      showToast('Restored original CV content');
    });
  }

  /* ---------- Print / Save PDF ---------- */

  function triggerPrint() {
    if (document.body.classList.contains('is-edit-mode')) {
      setEditMode(false);
    }

    const activeTheme = sheet.getAttribute('data-theme') || '';
    const previousTitle = document.title;
    document.title = activeTheme ? `${basePdfTitle}_${activeTheme}` : basePdfTitle;

    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };

    window.addEventListener('afterprint', restoreTitle);
    window.print();

    window.setTimeout(() => {
      document.title = previousTitle;
    }, 1500);
  }

  if (printBtn) {
    printBtn.addEventListener('click', triggerPrint);
  }

  /* ---------- Initialize ---------- */

  if (!isMobileViewport() && safeGet(sidebarCollapsedKey, 'false') === 'true') {
    document.body.classList.add('sidebar-collapsed');
  }

  restoreSavedContent();
  switchSidebarTab(currentView);
  applyTheme(getActiveTheme(currentView));
  loadProfilePhoto();
})();
