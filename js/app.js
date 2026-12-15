/**
 * ============================================================================
 * IQRA — Main SPA Controller (v2.0 — 16 Revisions + Turbo 2 + Dynamic Palette)
 * ============================================================================
 */
(function () {
  var PALETTE_PRESETS = [
    { id: 'emerald-gold', name: 'Obsidian Emerald & Gold (Standar IQRA)', primary: '#042f2e', secondary: '#065f46', accent: '#c8a253' },
    { id: 'royal-navy-gold', name: 'Royal Navy & Champagne Gold', primary: '#0f172a', secondary: '#1e3a8a', accent: '#d4af37' },
    { id: 'madinah-olive', name: 'Olive Madinah & Warm Amber', primary: '#1c2b1e', secondary: '#365314', accent: '#d97706' },
    { id: 'andalusia-teal', name: 'Andalusia Deep Teal & Bronze', primary: '#134e4a', secondary: '#0f766e', accent: '#e09f3e' },
    { id: 'marwah-burgundy', name: 'Marwah Plum & Antique Gold', primary: '#2d132c', secondary: '#511845', accent: '#d4af37' }
  ];

  var JENJANG_OPTS = ['TK / PAUD', 'SD / MI', 'SMP / MTs', 'SMA / MA', 'Pesantren'];

  var state = {
    view: 'landing',
    page: 'dashboard',
    loginMode: 'kode',
    loginRole: 'SUPER_ADMIN',
    selectedClassId: '',
    selectedJenjangFilter: '',
    santriViewMode: 'cards',
    selectedSantriId: '',
    setoranTab: 'harian',
    manajemenTab: 'pengajar',
    settingsTab: 'identitas',
    mgMode: 'scope',
    ujiJuzAwal: 30,
    ujiJuzAkhir: 30,
    ujiSurahAwal: 78,
    ujiSurahAkhir: 114,
    selectedCalDate: new Date().toISOString().slice(0, 10),
    calMonthYm: new Date().toISOString().slice(0, 7),
    calScopeFilter: 'all',
    calShowMrj: true,
    santriCalYm: new Date().toISOString().slice(0, 7),
    examTimerSec: 0,
    examTimerId: null,
    syncCountdownId: null,
    examLocked: false,
    mushafShowId: true,
    mushafFontSize: 22,
    mushafViewMode: 'mushaf',
    examTiles: [],
    chartInstance: null,
    landingData: null,
    lastLandingSavedMsg: '',
    mediaBlobUrl: '',
    mediaMime: 'audio/webm',
    mediaRecorder: null,
    mediaChunks: [],
    pembinaanPhotoDataUrl: '',
    searchQuery: ''
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function initials(name) {
    var parts = String(name || 'IQ').trim().split(/\s+/);
    return ((parts[0] || '')[0] || 'I').toUpperCase() + ((parts[1] || parts[0] || '')[0] || 'Q').toUpperCase();
  }

  var DEFAULT_LP_PROGRAMS = [
    { no: '01', judul: 'Ziyadah Harian', deskripsi: 'Pencatatan hafalan baru per juz, surah, ayat, dan halaman dengan kalkulasi predikat otomatis.' },
    { no: '02', judul: "Jadwal Muraja'ah", deskripsi: 'Penjadwalan pengulangan otomatis setiap 3 dan 7 hari plus kalender akademik terpusat.' },
    { no: '03', judul: "Tasmi' & Mode Ujian", deskripsi: 'Ujian acak ayat/surah, timer setoran, serta pedoman mushaf otomatis.' },
    { no: '04', judul: 'Hafalan Bersama Orang Tua', deskripsi: 'Rekaman voice note atau video 10-20 menit dari rumah yang langsung bisa diputar Pengajar.' },
    { no: '05', judul: 'Rapor & Sertifikat Resmi', deskripsi: 'Export rapor PDF/Excel instan dan sertifikat kelulusan diterbitkan langsung oleh Super Admin.' },
    { no: '06', judul: 'Pembinaan & Adab', deskripsi: 'Laporan kedisiplinan lengkap dengan bukti foto yang langsung masuk ke akun orang tua dan WA.' }
  ];

  var DEFAULT_LP_KEUNGGULAN = [
    { badge: 'RBAC', deskripsi: 'Akses ketat: kelas lain & akun santri lain terkunci otomatis' },
    { badge: 'TURBO', deskripsi: 'Cache bertingkat & antrean latar agar tetap gesit tanpa lag' },
    { badge: '20M', deskripsi: 'Dukungan unggah rekaman hafalan rumah 10-20 menit ke Drive' },
    { badge: 'FONNTE', deskripsi: 'Notifikasi WhatsApp otomatis dengan template pesan bebas edit' },
    { badge: 'JENJANG', deskripsi: 'Adaptif untuk TK, SD, SMP, SMA, Yayasan, maupun Pesantren' }
  ];

  function toast(msg, type) {
    var c = $('#toast-container');
    if (!c) return;
    var t = type || 'info';
    var icoMap = { success: '&#10003;', error: '!', warning: '&#9888;', info: 'i' };
    var el = document.createElement('div');
    el.className = 'toast toast-' + t;
    el.innerHTML = '<span class="toast-ico" aria-hidden="true">' + (icoMap[t] || 'i') + '</span><span>' + esc(msg) + '</span>';
    c.appendChild(el);
    setTimeout(function () { el.remove(); }, 4200);
  }

  var loaderHideTimer = null;
  function showLoadingOverlay(title, sub) {
    var ov = $('#iqra-loading-overlay');
    if (!ov) return;
    if (loaderHideTimer) { clearTimeout(loaderHideTimer); loaderHideTimer = null; }
    if ($('#iqra-loader-title') && title) $('#iqra-loader-title').textContent = title;
    if ($('#iqra-loader-sub') && sub) $('#iqra-loader-sub').textContent = sub;
    ov.classList.remove('is-hidden');
  }

  function hideLoadingOverlay(delayMs) {
    var ov = $('#iqra-loading-overlay');
    if (!ov) return;
    if (loaderHideTimer) clearTimeout(loaderHideTimer);
    loaderHideTimer = setTimeout(function () {
      ov.classList.add('is-hidden');
      loaderHideTimer = null;
    }, Math.max(0, Number(delayMs || 0)));
  }

  function showLandingSavedNotice(message) {
    var msg = message || 'Perubahan Landing Page berhasil disimpan & disinkronkan!';
    state.lastLandingSavedMsg = msg;
    toast(msg, 'success');
    var slot = $('#landing-saved-banner-slot');
    if (slot) {
      slot.innerHTML =
        '<div class="landing-saved-banner" role="status">' +
          '<div><strong>&#10003; Berhasil Diperbarui:</strong> ' + esc(msg) + '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-banner-preview-lp">Lihat Hasil di Landing Page</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="btn-banner-close-lp">Tutup</button>' +
          '</div>' +
        '</div>';
      if ($('#btn-banner-preview-lp')) {
        $('#btn-banner-preview-lp').addEventListener('click', function () {
          state.lastLandingSavedMsg = '';
          switchView('landing');
        });
      }
      if ($('#btn-banner-close-lp')) {
        $('#btn-banner-close-lp').addEventListener('click', function () {
          state.lastLandingSavedMsg = '';
          slot.innerHTML = '';
        });
      }
    }
  }

  function openModal(title, html, sizeMode) {
    $('#modal-title').textContent = title;
    $('#modal-body').innerHTML = html;
    var box = $('#modal-root .modal-box');
    if (box) {
      box.classList.toggle('modal-wide', sizeMode === true || sizeMode === 'wide');
      box.classList.toggle('modal-exam-xl', sizeMode === 'exam-xl');
    }
    $('#modal-root').classList.remove('hidden');
  }

  function setExamLock(locked) {
    state.examLocked = Boolean(locked);
    var clsBtn = $('#modal-close');
    if (clsBtn) clsBtn.classList.toggle('hidden', state.examLocked);
    var lkBar = $('#exam-lock-bar');
    if (lkBar) {
      lkBar.style.borderColor = state.examLocked ? '#dc2626' : 'rgba(245, 158, 11, 0.55)';
      lkBar.style.background = state.examLocked ? 'rgba(220, 38, 38, 0.12)' : 'rgba(245, 158, 11, 0.14)';
    }
    var lkBadge = $('#exam-lock-status');
    if (lkBadge) {
      lkBadge.className = 'badge ' + (state.examLocked ? 'badge-red' : 'badge-amber');
      lkBadge.textContent = state.examLocked ? 'TERKUNCI — Sedang Menguji Santri' : 'Belum Dikunci';
    }
    var lkBtn = $('#btn-uj-lock');
    if (lkBtn) lkBtn.classList.toggle('hidden', state.examLocked);
  }

  function showQuranBlockModal(res) {
    var msg = (res && res.message) || 'Nilai Juz atau Surah melebihi batas Al-Qur\'an (30 Juz, 114 Surah).';
    toast(msg, 'error');
    var modalRoot = $('#modal-root');
    if (modalRoot && modalRoot.classList.contains('hidden')) {
      openModal((res && res.title) || 'Pemblokiran Validasi Mushaf Al-Qur\'an',
        '<div class="access-deny-pop">' +
          '<div class="deny-icon-ring"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg></div>' +
          '<strong style="font-size:16px">Input Melebihi Batas Pedoman Al-Qur\'an</strong>' +
          '<p class="text-muted" style="margin:0">' + esc(msg) + '</p>' +
          '<button type="button" class="btn btn-primary" id="btn-qblock-ok">Mengerti</button>' +
        '</div>'
      );
      if ($('#btn-qblock-ok')) $('#btn-qblock-ok').addEventListener('click', function () { closeModal(true); });
    }
  }

  function closeModal(forceUnlock) {
    if (state.examLocked && !forceUnlock) {
      toast('Mode Ujian sedang dikunci! Klik "Akhiri Ujian Santri & Simpan Nilai" untuk keluar.', 'warning');
      return;
    }
    state.examLocked = false;
    var clsBtn = $('#modal-close');
    if (clsBtn) clsBtn.classList.remove('hidden');
    if (state.examModalTimerActive && state.examTimerId) {
      clearInterval(state.examTimerId);
      state.examTimerId = null;
      state.examModalTimerActive = false;
    }
    $('#modal-root').classList.add('hidden');
    var box = $('#modal-root .modal-box');
    if (box) {
      box.classList.remove('modal-wide');
      box.classList.remove('modal-exam-xl');
    }
  }

  function generateClientKode(prefix, nama, tglLahir) {
    var clean = String(nama || '').toLowerCase()
      .replace(/\b(ustadzah|ustadz|ust|kyai|kh|hj|h|dr|drs|ir|ananda|sdr|bpk|ibu|lc|spdi|mpd|spd)\b\.?/gi, ' ')
      .replace(/[^a-z\s]/g, ' ')
      .trim();
    var words = clean ? clean.split(/\s+/).filter(Boolean) : [];
    var init = '';
    if (words.length >= 2) {
      init = words.slice(0, 4).map(function (w) { return w[0].toUpperCase(); }).join('');
    } else if (words.length === 1) {
      init = words[0].slice(0, 3).toUpperCase();
      while (init.length < 2) init += 'X';
    } else {
      var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
      for (var i = 0; i < 3; i++) init += chars[Math.floor(Math.random() * chars.length)];
    }
    var dt = String(tglLahir || '').trim();
    var num = '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(dt)) {
      num = words.length <= 1 ? (dt.slice(8, 10) + dt.slice(5, 7)) : dt.slice(2, 4);
    } else if (/^\d{4}$/.test(dt)) {
      num = dt.slice(2, 4);
    } else {
      num = String(new Date().getFullYear()).slice(2, 4);
    }
    return 'IQR-' + (prefix || 'SNT') + '-' + init + num;
  }

  function getDefaultAcademicTerm() {
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    if (m >= 7) return { semester: 'Ganjil', tahunAjaran: y + '/' + (y + 1) };
    return { semester: 'Genap', tahunAjaran: (y - 1) + '/' + y };
  }

  function parseSemesterField(semStr) {
    var def = getDefaultAcademicTerm();
    var s = String(semStr || '').trim();
    var sem = /genap/i.test(s) ? 'Genap' : (/ganjil/i.test(s) ? 'Ganjil' : def.semester);
    var m = s.match(/(\d{4}\s*\/\s*\d{4})/);
    var ta = m ? m[1].replace(/\s+/g, '') : def.tahunAjaran;
    return { sem: sem, ta: ta };
  }

  function showAccessDenied(msg, triggerEl) {
    if (triggerEl) {
      triggerEl.classList.remove('shake-deny');
      void triggerEl.offsetWidth;
      triggerEl.classList.add('shake-deny');
    }
    openModal('Akses Ditolak (403)',
      '<div class="access-deny-pop">' +
        '<div class="deny-icon-ring"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg></div>' +
        '<strong style="font-size:17px">Akses Terkunci</strong>' +
        '<p class="text-muted" style="margin:0">' + esc(msg) + '</p>' +
        '<button type="button" class="btn btn-primary" id="btn-deny-ok">Mengerti</button>' +
      '</div>'
    );
    $('#btn-deny-ok').addEventListener('click', closeModal);
  }

  function readAndCompressImage(file, maxW, quality) {
    return new Promise(function (resolve) {
      if (!file) { resolve(''); return; }
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var w = img.width;
          var h = img.height;
          if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
          var canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality || 0.78));
        };
        img.onerror = function () { resolve(ev.target.result); };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function blobToDataUrl(blob) {
    return new Promise(function (resolve) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.readAsDataURL(blob);
    });
  }

  async function persistMediaFile(dataUrlOrBlob, folder, fileName) {
    if (!window.IQRA_API.isLiveMode()) {
      return (typeof dataUrlOrBlob === 'string') ? dataUrlOrBlob : await blobToDataUrl(dataUrlOrBlob);
    }
    var dataUrl = (typeof dataUrlOrBlob === 'string') ? dataUrlOrBlob : await blobToDataUrl(dataUrlOrBlob);
    var parts = dataUrl.split(',');
    var mime = (parts[0].match(/:(.*?);/) || [])[1] || 'application/octet-stream';
    var up = await window.IQRA_API.T('media.uploadBase64', { folder: folder, fileName: fileName, mimeType: mime, base64: parts[1] });
    return up.success ? up.data.url : dataUrl;
  }

  // =========================================================================
  // DYNAMIC GLOBAL PALETTE & LIGHT/DARK THEME (Point 7)
  // =========================================================================
  function applyPalette(cfg) {
    if (!cfg) return;
    var root = document.documentElement;
    if (cfg.theme_primary || cfg.THEME_PRIMARY) root.style.setProperty('--primary', cfg.theme_primary || cfg.THEME_PRIMARY);
    if (cfg.theme_secondary || cfg.THEME_SECONDARY) root.style.setProperty('--secondary', cfg.theme_secondary || cfg.THEME_SECONDARY);
    if (cfg.theme_accent || cfg.THEME_ACCENT) root.style.setProperty('--accent', cfg.theme_accent || cfg.THEME_ACCENT);
    if (cfg.theme_radius || cfg.THEME_RADIUS) root.style.setProperty('--radius-md', cfg.theme_radius || cfg.THEME_RADIUS);
  }

  function applyHeroBrightness(bright) {
    var val = Math.min(100, Math.max(20, Number(bright != null ? bright : 50)));
    var bgEl = $('#lp-hero-bg');
    var scrimEl = $('.lp-hero-scrim');
    if (bgEl) {
      bgEl.style.opacity = Math.min(1, Math.max(0.22, val / 100)).toFixed(2);
      bgEl.style.filter = 'brightness(' + (0.65 + (val / 100) * 0.7).toFixed(2) + ')';
    }
    if (scrimEl) {
      var scrimAlpha = Math.max(0.18, Math.min(0.92, 1.02 - val / 108)).toFixed(2);
      scrimEl.style.opacity = scrimAlpha;
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('iqra_theme', theme);
  }

  function initTheme() {
    applyTheme(localStorage.getItem('iqra_theme') || 'light');
    $$('[data-toggle-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(cur);
        if (state.view === 'app' && state.page === 'dashboard') renderDashboard();
      });
    });
  }

  // =========================================================================
  // VIEW SWITCHER & LANDING PAGE (Points 2, 3, 4, 6, 14)
  // =========================================================================
  function switchView(name) {
    state.view = name;
    $('#view-landing').classList.toggle('hidden', name !== 'landing');
    $('#view-login').classList.toggle('hidden', name !== 'login');
    $('#view-app').classList.toggle('hidden', name !== 'app');
    window.scrollTo(0, 0);
    if (name === 'landing') loadLanding();
    if (name === 'login') {
      if (state.refreshGoogleLogin) state.refreshGoogleLogin();
      window.IQRA_API.hangatkan('login');
    }
    if (name === 'app') initAppShell();
  }

  var LANDING_CACHE_KEY = 'iqra_landing_cache_v1';
  var LB_TEXT_CACHE_KEY = 'iqra_lb_text_cache_v1';
  function saveLandingCache(d) {
    try { if (d) localStorage.setItem(LANDING_CACHE_KEY, JSON.stringify(d)); } catch (e) {}
  }
  function loadLandingCache() {
    try {
      var raw = localStorage.getItem(LANDING_CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function saveLbTextCache(lb) {
    try { if (lb && typeof lb === 'object') localStorage.setItem(LB_TEXT_CACHE_KEY, JSON.stringify(lb)); } catch (e) {}
  }
  function loadLbTextCache() {
    try {
      var raw = localStorage.getItem(LB_TEXT_CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function setImgNoFlicker(container, url, altText, styleAttr) {
    if (!container || !url) return;
    var prev = container.getAttribute('data-img-src');
    if (prev === url && container.querySelector('img')) return;
    container.setAttribute('data-img-src', url);
    container.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(altText || '') + '"' + (styleAttr ? ' style="' + styleAttr + '"' : '') + ' />';
  }

  function renderLandingHof(d) {
    var sec = $('#hof-section');
    if (!sec) return;
    var items = Array.isArray(d.hof_items) ? d.hof_items : [];
    var isAktif = d.hof_aktif === true || String(d.hof_aktif == null ? 'true' : d.hof_aktif).toLowerCase() === 'true';
    var navLinks = $$('a[href="#hof-section"]');
    navLinks.forEach(function (a) { a.classList.toggle('hidden', !isAktif || !items.length); });
    if (!isAktif || !items.length) {
      sec.classList.add('hidden');
      return;
    }
    sec.classList.remove('hidden');

    var pos = d.hof_position || 'after-stats';
    if (sec.getAttribute('data-pos') !== pos) {
      var anchorMap = {
        'after-stats': { el: $('.lp-stats-wrap'), mode: 'afterend' },
        'after-about': { el: $('#tentang'), mode: 'afterend' },
        'after-program': { el: $('#program'), mode: 'afterend' },
        'after-asatidz': { el: $('#asatidz'), mode: 'afterend' },
        'before-contact': { el: $('#kontak'), mode: 'beforebegin' }
      };
      var tgt = anchorMap[pos] || anchorMap['after-stats'];
      if (tgt && tgt.el && tgt.el.parentNode) {
        tgt.el.insertAdjacentElement(tgt.mode, sec);
        sec.setAttribute('data-pos', pos);
      }
    }

    var hofTitle = d.hof_title || 'SANTRI BERPRESTASI';
    var hofSub = d.hof_subtitle || 'Daftar Kehormatan Tahfidz';
    var hofSig = JSON.stringify({ t: hofTitle, s: hofSub, nm: d.nama_lembaga, lg: d.logo_lembaga, items: items });
    if (sec.getAttribute('data-sig') === hofSig) return;
    sec.setAttribute('data-sig', hofSig);

    var crestHtml = d.logo_lembaga
      ? '<img src="' + esc(d.logo_lembaga) + '" alt="Logo Lembaga" />'
      : '<span style="font-weight:800;color:#fde68a;font-size:15px">IQRA</span>';

    sec.innerHTML =
      '<div class="hof-backdrop-panels" aria-hidden="true"></div>' +
      '<div class="hof-container">' +
        '<div class="hof-top-bar">' +
          '<div class="hof-top-left">' +
            '<div class="hof-crest">' + crestHtml + '</div>' +
            '<div>' +
              '<div class="hof-inst-kicker">' + esc(d.nama_lembaga || 'Lembaga Tahfidz IQRA') + '</div>' +
              '<div class="hof-inst-sub">' + esc((d.tipe_lembaga || 'Lembaga') + ' Tahfidz Terpadu') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="hof-top-right"><span>IQRA HALL OF FAME</span></div>' +
        '</div>' +
        '<div class="hof-stage-grid">' +
          items.map(function (it, idx) {
            var nm = it.nama || 'Santri';
            var ft = it.foto_url || '';
            return '<article class="hof-card">' +
              '<div class="hof-ghost-frame" aria-hidden="true">' + (ft ? '<img src="' + esc(ft) + '" alt="" />' : '') + '</div>' +
              '<div class="hof-portrait-wrap">' +
                '<span class="hof-rank-pill">#' + (idx + 1) + '</span>' +
                (ft ? '<img src="' + esc(ft) + '" alt="' + esc(nm) + '" />' : '<div class="hof-portrait-fallback">' + initials(nm) + '</div>') +
              '</div>' +
              '<div class="hof-nameplate">' +
                '<div class="hof-name-text" title="' + esc(nm) + '">' + esc(nm) + '</div>' +
                '<div class="hof-submeta">' +
                  '<span class="hof-origin">' + esc(it.asal || '-') + '</span>' +
                  '<span class="hof-hafalan-pill">' + esc(it.hafalan || it.jumlah_hafalan || '-') + '</span>' +
                '</div>' +
                (it.prestasi ? '<div class="hof-prestasi">' + esc(it.prestasi) + '</div>' : '') +
              '</div>' +
            '</article>';
          }).join('') +
        '</div>' +
        '<div class="hof-footer-headline">' +
          '<div class="hof-script-title">' + esc(hofSub) + '</div>' +
          '<div class="hof-bold-title">' + esc(hofTitle) + '</div>' +
        '</div>' +
      '</div>';
  }

  function applyBranding(d) {
    if (!d) return;
    state.landingData = d;
    saveLandingCache(d);
    if (d.lb_config) saveLbTextCache(d.lb_config);
    applyPalette(d);

    $('#lp-inst-name').textContent = d.nama_lembaga;
    $('#lp-about-name').textContent = d.nama_lembaga;
    $('#lp-about-type').textContent = (d.tipe_lembaga || 'Lembaga') + ' Tahfidz Terpadu';
    $('#lp-about-desc').textContent = d.tentang_lembaga || '';
    $('#lp-footer-inst').textContent = d.nama_lembaga;
    $('#lp-hero-title').textContent = d.hero_title;
    $('#lp-hero-highlight').textContent = d.hero_highlight;
    $('#lp-hero-subtitle').textContent = d.hero_subtitle;
    $('#lp-contact-phone').textContent = d.telepon;
    $('#lp-contact-email').textContent = d.email;
    $('#lp-contact-addr').textContent = d.alamat;
    var waBtn = $('#lp-wa-btn');
    if (waBtn) {
      var waNum = String(d.telepon || '').replace(/\D+/g, '');
      if (waNum.indexOf('0') === 0) waNum = '62' + waNum.slice(1);
      if (waNum.length >= 8) {
        waBtn.setAttribute('href', 'https://wa.me/' + waNum);
        waBtn.setAttribute('target', '_blank');
        waBtn.setAttribute('rel', 'noopener');
      } else {
        waBtn.setAttribute('href', '#kontak');
        waBtn.removeAttribute('target');
        waBtn.removeAttribute('rel');
      }
    }

    var heroSec = $('#beranda');
    if (heroSec) heroSec.classList.toggle('has-hero-bg', Boolean(d.hero_bg_url));
    var bgEl = $('#lp-hero-bg');
    var bright = Number(d.hero_brightness != null ? d.hero_brightness : 50);
    if (bgEl) {
      var nextBg = d.hero_bg_url ? 'url("' + d.hero_bg_url + '")' : 'none';
      if (bgEl.getAttribute('data-bg-url') !== nextBg) {
        bgEl.setAttribute('data-bg-url', nextBg);
        bgEl.style.backgroundImage = nextBg;
      }
    }
    applyHeroBrightness(bright);

    var progHead = $('#lp-program-heading');
    if (progHead) progHead.textContent = d.lp_program_title || 'Program & Modul Tahfidz';
    var progGrid = $('#lp-program-grid');
    if (progGrid) {
      var progItems = (Array.isArray(d.lp_programs) && d.lp_programs.length) ? d.lp_programs : DEFAULT_LP_PROGRAMS;
      var progSig = JSON.stringify(progItems);
      if (progGrid.getAttribute('data-sig') !== progSig) {
        progGrid.setAttribute('data-sig', progSig);
        progGrid.innerHTML = progItems.map(function (it, idx) {
          var num = it.no || String(idx + 1).padStart(2, '0');
          return '<article class="program-card">' +
            '<div class="prog-ico">' + esc(num) + '</div>' +
            '<h3>' + esc(it.judul || 'Program Tahfidz') + '</h3>' +
            '<p>' + esc(it.deskripsi || '') + '</p>' +
          '</article>';
        }).join('');
      }
    }

    var keungHead = $('#lp-keunggulan-heading');
    if (keungHead) keungHead.textContent = d.lp_keunggulan_title || 'Keunggulan Arsitektur IQRA';
    var pillarsRow = $('#lp-pillars-row');
    if (pillarsRow) {
      var keungItems = (Array.isArray(d.lp_keunggulan) && d.lp_keunggulan.length) ? d.lp_keunggulan : DEFAULT_LP_KEUNGGULAN;
      var keungSig = JSON.stringify(keungItems);
      if (pillarsRow.getAttribute('data-sig') !== keungSig) {
        pillarsRow.setAttribute('data-sig', keungSig);
        pillarsRow.innerHTML = keungItems.map(function (it) {
          return '<div class="pillar-item">' +
            '<span class="pillar-num">' + esc(it.badge || 'IQRA') + '</span>' +
            '<p>' + esc(it.deskripsi || '') + '</p>' +
          '</div>';
        }).join('');
      }
    }

    if (d.logo_lembaga) {
      setImgNoFlicker($('#lp-inst-logo'), d.logo_lembaga, 'Logo ' + (d.nama_lembaga || ''), '');
      setImgNoFlicker($('#sb-inst-logo'), d.logo_lembaga, 'Logo', 'width:32px;height:32px;object-fit:contain;border-radius:6px;');
    }
    $('#sb-inst-name').textContent = d.nama_lembaga;

    if (d.stats) {
      $('#lp-stat-santri').textContent = d.stats.santri;
      $('#lp-stat-pengajar').textContent = d.stats.pengajar;
      $('#lp-stat-halaqah').textContent = d.stats.halaqah;
      $('#lp-stat-target').textContent = d.stats.target_juz + ' Juz';
    }

    var grid = $('#lp-asatidz-grid');
    if (grid) {
      var asatidzList = d.asatidz || [];
      var asatidzSig = JSON.stringify(asatidzList.map(function (a) { return [a.id, a.nama, a.jabatan, a.sanad, a.foto_url]; }));
      if (grid.getAttribute('data-sig') !== asatidzSig) {
        grid.setAttribute('data-sig', asatidzSig);
        grid.innerHTML = asatidzList.length
          ? asatidzList.map(function (a) {
            return '<article class="asatidz-card">' +
              '<div class="asatidz-vstrip"><span>' + esc(a.nama) + '</span></div>' +
              '<div class="asatidz-avatar-stage">' +
                (a.foto_url ? '<img src="' + esc(a.foto_url) + '" alt="' + esc(a.nama) + '" />' : '<div class="asatidz-monogram">' + initials(a.nama) + '</div>') +
              '</div>' +
              '<div class="asatidz-info-bar"><strong>' + esc(a.jabatan) + '</strong><span>' + esc(a.sanad) + '</span></div>' +
            '</article>';
          }).join('')
          : '<div class="empty-state" style="grid-column:1/-1"><h3>Belum ada data pengajar</h3><p>Super Admin dapat menambahkan asatidz di menu Pengajar &amp; Kelas.</p></div>';
      }
    }

    var galGrid = $('#lp-galeri-grid');
    if (galGrid) {
      var galList = d.galeri || [];
      var galSig = JSON.stringify(galList);
      if (galGrid.getAttribute('data-sig') !== galSig) {
        galGrid.setAttribute('data-sig', galSig);
        galGrid.innerHTML = galList.length
          ? galList.map(function (g) {
            return '<article class="gallery-card"><img src="' + esc(g.foto_url) + '" alt="' + esc(g.judul) + '" /><div class="gallery-caption"><strong>' + esc(g.judul) + '</strong><span>' + esc(g.tanggal) + (g.keterangan ? ' &bull; ' + esc(g.keterangan) : '') + '</span></div></article>';
          }).join('')
          : '<div class="empty-state" style="grid-column:1/-1"><h3>Galeri kegiatan belum diisi</h3><p>Super Admin dapat mengunggah foto kegiatan tahfidz di Pengaturan.</p></div>';
      }
    }

    renderLandingHof(d);
  }

  async function loadLanding(force) {
    var cached = loadLandingCache();
    if (cached && !force) applyBranding(cached);
    var res = await window.IQRA_API.Q('landing.public', {}, { paksa: true });
    if (res.success && res.data) {
      applyBranding(res.data);
      saveLandingCache(res.data);
    }
  }

  // =========================================================================
  // LOGIN 3 PERAN + PESAN GAGAL DETAIL + LUPA SANDI KE SUPER ADMIN
  // =========================================================================
  function initLogin() {
    var roleLabelsId = {
      SUPER_ADMIN: 'Super Admin Lembaga',
      PENGAJAR: 'Ustadz / Ustadzah (Pengajar)',
      SANTRI_ORANG_TUA: 'Orang Tua / Santri'
    };
    var roleHints = {
      SUPER_ADMIN: 'Contoh: IQR-ADM-001',
      PENGAJAR: 'Contoh: IQR-UST-AF95',
      SANTRI_ORANG_TUA: 'Contoh: IQR-SNT-MAF12'
    };

    function refreshLoginLabels() {
      var isEmail = state.loginMode === 'email';
      $('#login-id-label').textContent = isEmail ? 'Alamat Email (' + (roleLabelsId[state.loginRole] || '') + ')' : 'Kode Unik (' + (roleLabelsId[state.loginRole] || '') + ')';
      $('#login-identifier').placeholder = isEmail ? 'nama@lembaga.sch.id' : (roleHints[state.loginRole] || 'Contoh: IQR-ADM-001');
      $('#login-pass-wrap').classList.toggle('hidden', !isEmail);
    }

    $$('[data-login-role]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.loginRole = btn.getAttribute('data-login-role');
        $$('[data-login-role]').forEach(function (b) {
          var act = b === btn;
          b.classList.toggle('active', act);
          b.setAttribute('aria-selected', act ? 'true' : 'false');
        });
        var errEl = $('#login-error');
        if (errEl) errEl.classList.add('hidden');
        refreshLoginLabels();
      });
    });

    $$('[data-login-mode]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        state.loginMode = tab.getAttribute('data-login-mode');
        $$('[data-login-mode]').forEach(function (t) {
          var act = t === tab;
          t.classList.toggle('active', act);
          t.setAttribute('aria-selected', act ? 'true' : 'false');
        });
        refreshLoginLabels();
      });
    });
    refreshLoginLabels();

    if ($('#btn-forgot-pass')) {
      $('#btn-forgot-pass').addEventListener('click', function () {
        openModal('Lupa Kata Sandi / Kode Akses',
          '<form id="form-forgot-req" class="form-stack">' +
            '<div class="notice-info" style="font-size:12.5px">Hanya akun yang sudah <strong>terdaftar resmi</strong> di lembaga yang dapat mengajukan reset sandi. Nama, Peran, dan Email / Kode Unik akan diverifikasi otomatis oleh sistem agar tidak ada pengajuan palsu.</div>' +
            '<div class="field-group"><label>Nama Lengkap Sesuai Data Lembaga</label><input class="input" id="fg-nama" required placeholder="Contoh: Ustadz Ahmad Fauzi / Muhammad Al-Fatih" /></div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Peran Akun</label><select class="select" id="fg-role">' +
                '<option value="PENGAJAR" ' + (state.loginRole === 'PENGAJAR' ? 'selected' : '') + '>Ustadz / Ustadzah</option>' +
                '<option value="SANTRI_ORANG_TUA" ' + (state.loginRole === 'SANTRI_ORANG_TUA' ? 'selected' : '') + '>Orang Tua / Santri</option>' +
                '<option value="SUPER_ADMIN" ' + (state.loginRole === 'SUPER_ADMIN' ? 'selected' : '') + '>Super Admin</option>' +
              '</select></div>' +
              '<div class="field-group"><label>No. WhatsApp / HP</label><input class="input" id="fg-hp" placeholder="0812xxxx" /></div>' +
            '</div>' +
            '<div class="field-group"><label>Email atau Kode Unik Terdaftar (Wajib)</label><input class="input" id="fg-idf" required placeholder="nama@lembaga.sch.id atau IQR-..." value="' + esc($('#login-identifier').value) + '" /></div>' +
            '<div class="field-group"><label>Catatan Tambahan</label><input class="input" id="fg-cat" placeholder="Contoh: Lupa password email saat login di HP baru" /></div>' +
            '<p id="fg-err" class="form-error hidden" role="alert"></p>' +
            '<button type="submit" class="btn btn-primary w-full" id="fg-submit-btn">Verifikasi &amp; Kirim ke Super Admin</button>' +
          '</form>'
        );
        $('#form-forgot-req').addEventListener('submit', async function (e) {
          e.preventDefault();
          var errBox = $('#fg-err');
          if (errBox) errBox.classList.add('hidden');
          var r = await window.IQRA_API.T('auth.forgotRequest', {
            nama: $('#fg-nama').value.trim(),
            role_diminta: $('#fg-role').value,
            no_hp: $('#fg-hp').value.trim(),
            identifier: $('#fg-idf').value.trim(),
            catatan: $('#fg-cat').value.trim()
          });
          if (r.success) {
            toast('Akun terverifikasi! Permintaan reset terkirim ke Super Admin.', 'success');
            closeModal();
          } else {
            if (errBox) {
              errBox.textContent = r.message || 'Data tidak cocok dengan akun terdaftar.';
              errBox.classList.remove('hidden');
            }
            toast(r.message || 'Gagal mengirim permintaan reset.', 'error');
          }
        });
      });
    }

    $('#login-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      var errEl = $('#login-error');
      errEl.classList.add('hidden');
      var idf = $('#login-identifier').value.trim();
      var pwd = $('#login-password').value;
      if (!idf) {
        errEl.textContent = 'Mohon masukkan ' + (state.loginMode === 'email' ? 'alamat email' : 'kode unik akses') + ' Anda.';
        errEl.classList.remove('hidden');
        return;
      }
      if (state.loginMode === 'email' && !pwd) {
        errEl.textContent = 'Mohon masukkan kata sandi akun Anda sebelum menekan tombol masuk.';
        errEl.classList.remove('hidden');
        return;
      }

      var subBtn = $('#login-submit-btn');
      var origBtnHtml = subBtn ? subBtn.innerHTML : 'Masuk Aplikasi';
      if (subBtn) {
        subBtn.disabled = true;
        subBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span>Memverifikasi Akun...';
      }
      showLoadingOverlay('Memverifikasi Akun IQRA', 'Menyinkronkan akses ' + (roleLabelsId[state.loginRole] || 'Portal') + '...');
      try {
        var res = await window.IQRA_API.T('auth.login', {
          mode: state.loginMode, expected_role: state.loginRole, identifier: idf, password: pwd
        }, { sesudah: [['auth.boot', {}], ['dash.data', {}]] });

        if (!res.success) {
          hideLoadingOverlay(0);
          errEl.textContent = res.message || 'Login gagal. Periksa kembali kode unik, email, kata sandi, dan pilihan peran.';
          errEl.classList.remove('hidden');
          return;
        }
        if (res.sesudah && res.sesudah[0] && res.sesudah[0].ok) {
          window.IQRA_API.saveBootCache(res.sesudah[0].data);
          applyBranding(res.sesudah[0].data.branding);
        }
        var greetMap = { SUPER_ADMIN: 'Super Admin', PENGAJAR: 'Ustadz/Ustadzah', SANTRI_ORANG_TUA: 'Orang Tua / Santri' };
        showLoadingOverlay('Login Berhasil!', 'Membuka Dashboard ' + res.data.user.nama + '...');
        switchView('app');
        hideLoadingOverlay(380);
        toast('Selamat datang, ' + (greetMap[res.data.user.role] || '') + ' ' + res.data.user.nama, 'success');
      } catch (err) {
        hideLoadingOverlay(0);
        errEl.textContent = 'Terjadi kendala koneksi saat masuk. Silakan coba lagi.';
        errEl.classList.remove('hidden');
      } finally {
        if (subBtn) {
          subBtn.disabled = false;
          subBtn.innerHTML = origBtnHtml;
        }
      }
    });

    // Google Identity Services (GIS) Auth Client
    var gisInited = false;
    async function initGoogleSignIn() {
      var wrap = $('#google-login-wrap');
      var slot = $('#google-btn-slot');
      if (!wrap || !slot) return;
      var r = await window.IQRA_API.Q('auth.config', {});
      if (!r.success || !r.data || !r.data.google_enabled || !r.data.google_client_id) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      var clientId = r.data.google_client_id;
      var tries = 0;
      function mountGis() {
        if (window.google && window.google.accounts && window.google.accounts.id) {
          if (!gisInited) {
            window.google.accounts.id.initialize({
              client_id: clientId,
              callback: async function (resp) {
                if (!resp || !resp.credential) return;
                var errEl = $('#login-error');
                if (errEl) errEl.classList.add('hidden');
                showLoadingOverlay('Memverifikasi Akun Google', 'Mencocokkan email terdaftar dengan Portal IQRA...');
                var authRes = await window.IQRA_API.T('auth.google', {
                  credential: resp.credential, expected_role: state.loginRole
                }, { sesudah: [['auth.boot', {}], ['dash.data', {}]] });
                if (!authRes.success) {
                  hideLoadingOverlay(0);
                  if (errEl) {
                    errEl.textContent = authRes.message || 'Login Google gagal.';
                    errEl.classList.remove('hidden');
                  }
                  return;
                }
                if (authRes.sesudah && authRes.sesudah[0] && authRes.sesudah[0].ok) {
                  window.IQRA_API.saveBootCache(authRes.sesudah[0].data);
                  applyBranding(authRes.sesudah[0].data.branding);
                }
                showLoadingOverlay('Login Berhasil!', 'Membuka Dashboard ' + authRes.data.user.nama + '...');
                switchView('app');
                hideLoadingOverlay(380);
                toast('Selamat datang, ' + authRes.data.user.nama, 'success');
              }
            });
            gisInited = true;
          }
          slot.innerHTML = '';
          window.google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', width: 280, text: 'signin_with' });
          return;
        }
        if (tries++ < 25) setTimeout(mountGis, 250);
      }
      mountGis();
    }
    initGoogleSignIn();
    state.refreshGoogleLogin = initGoogleSignIn;
  }

  // =========================================================================
  // APP SHELL, PERSISTENT BOOT & PREFETCH (Points 13 + Turbo 2 §4.3-4.4)
  // =========================================================================
  function getPageQueries(page) {
    if (page === 'dashboard') return [['dash.data', {}]];
    if (page === 'santri') return [['santri.dir', { kelas_id: state.selectedClassId }]];
    if (page === 'hafalan-ortu') return [['ortu.list', {}]];
    if (page === 'pembinaan') return [['pembinaan.list', {}]];
    if (page === 'leaderboard') return [['leaderboard.list', {}]];
    if (page === 'manajemen') return [['users.list', {}], ['kelas.list', {}]];
    if (page === 'pengaturan') return [['settings.get', {}], ['wa.templates', {}], ['landing.public', {}]];
    return [];
  }

  function applyShellBoot(bootData) {
    if (!bootData) return;
    if (bootData.branding) applyBranding(bootData.branding);
    var qBadge = $('#badge-ortu-queue');
    if (qBadge && bootData.ortuPending != null) {
      qBadge.textContent = bootData.ortuPending;
      qBadge.classList.toggle('hidden', bootData.ortuPending <= 0);
    }
    var mgmtBtn = $('#sidebar-nav .nav-item[data-page="manajemen"]');
    if (mgmtBtn && bootData.resetPending != null) {
      var rBadge = $('#badge-reset-req');
      if (!rBadge) {
        rBadge = document.createElement('span');
        rBadge.id = 'badge-reset-req';
        rBadge.className = 'nav-badge hidden';
        mgmtBtn.appendChild(rBadge);
      }
      rBadge.textContent = bootData.resetPending;
      rBadge.classList.toggle('hidden', bootData.resetPending <= 0);
    }
  }

  function openChangePasswordModal() {
    var user = window.IQRA_API.getUser();
    if (!user) return;
    openModal('Ganti Kata Sandi Akun (' + esc(user.nama) + ')',
      '<form id="form-chg-pass" class="form-stack">' +
        '<p class="text-muted" style="margin:0;font-size:13px">Anda dapat membuat atau mengganti kata sandi untuk login via Email &amp; Sandi. Jika ini pertama kali mengatur kata sandi dan akun belum memiliki sandi lama, kolom Sandi Lama dapat dikosongkan.</p>' +
        '<div class="field-group"><label>Kode Unik Akun</label><input class="input" value="' + esc(user.kode_unik || '-') + '" readonly /></div>' +
        '<div class="field-group"><label>Kata Sandi Lama</label><input type="password" class="input" id="cp-old" placeholder="Kosongkan jika belum pernah punya sandi" /></div>' +
        '<div class="field-group"><label>Kata Sandi Baru (Min. 6 karakter)</label><input type="password" class="input" id="cp-new" required minlength="6" placeholder="Masukkan kata sandi baru" /></div>' +
        '<div class="field-group"><label>Konfirmasi Kata Sandi Baru</label><input type="password" class="input" id="cp-conf" required minlength="6" placeholder="Ulangi kata sandi baru" /></div>' +
        '<p id="cp-err" class="form-error hidden"></p>' +
        '<button type="submit" class="btn btn-primary w-full">Simpan Kata Sandi Baru</button>' +
      '</form>'
    );
    $('#form-chg-pass').addEventListener('submit', async function (e) {
      e.preventDefault();
      var errEl = $('#cp-err');
      errEl.classList.add('hidden');
      var n1 = $('#cp-new').value;
      var n2 = $('#cp-conf').value;
      if (n1.length < 6) { errEl.textContent = 'Kata sandi baru minimal 6 karakter.'; errEl.classList.remove('hidden'); return; }
      if (n1 !== n2) { errEl.textContent = 'Konfirmasi kata sandi baru tidak cocok.'; errEl.classList.remove('hidden'); return; }
      var r = await window.IQRA_API.T('auth.changePassword', { old_password: $('#cp-old').value, new_password: n1 });
      if (r.success) {
        toast('Kata sandi akun berhasil diperbarui!', 'success');
        closeModal();
      } else {
        errEl.textContent = r.message || 'Gagal mengganti kata sandi.';
        errEl.classList.remove('hidden');
      }
    });
  }

  function initAppShell() {
    var user = window.IQRA_API.getUser();
    if (!user) { switchView('login'); return; }
    var roleLabels = { SUPER_ADMIN: 'Super Admin', PENGAJAR: 'Pengajar', SANTRI_ORANG_TUA: 'Santri & Orang Tua' };
    var welcomePrefix = {
      SUPER_ADMIN: 'Selamat Datang, Super Admin',
      PENGAJAR: 'Assalamu\'alaikum, Ustadz/Ustadzah',
      SANTRI_ORANG_TUA: 'Ahlan wa Sahlan, Wali / Ananda'
    };
    var rawNama = String(user.nama || '').trim();
    var hasRoleWord = (user.role === 'SUPER_ADMIN' && /^super\s*admin/i.test(rawNama)) ||
      (user.role === 'PENGAJAR' && /^ustadz/i.test(rawNama));
    var greetLine = hasRoleWord
      ? ('Selamat Datang, ' + rawNama)
      : ((welcomePrefix[user.role] || 'Selamat Datang,') + ' ' + rawNama);
    $('#tb-greeting').textContent = greetLine;
    $('#tb-role-pill').textContent = roleLabels[user.role] || user.role;
    $('#tb-avatar').textContent = initials(user.nama);
    $('#tb-avatar').title = 'Klik untuk Ganti Kata Sandi';
    if (!$('#tb-avatar').dataset.cpBound) {
      $('#tb-avatar').dataset.cpBound = '1';
      $('#tb-avatar').style.cursor = 'pointer';
      $('#tb-avatar').addEventListener('click', openChangePasswordModal);
    }
    if ($('#btn-change-pass') && !$('#btn-change-pass').dataset.cpBound) {
      $('#btn-change-pass').dataset.cpBound = '1';
      $('#btn-change-pass').addEventListener('click', openChangePasswordModal);
    }

    $$('#view-app [data-roles]').forEach(function (el) {
      var allowed = el.getAttribute('data-roles').split(',');
      el.classList.toggle('hidden', allowed.indexOf(user.role) === -1);
    });
    if (user.role === 'SANTRI_ORANG_TUA') state.selectedSantriId = user.id;

    // 0-Wait Boot dari sessionStorage jika tersedia, lalu segarkan diam-diam
    var cachedBoot = window.IQRA_API.loadBootCache();
    if (cachedBoot) applyShellBoot(cachedBoot);

    navigateApp(state.page || 'dashboard');

    window.IQRA_API.Q('auth.boot', {}, { paksa: true }).then(function (r) {
      if (r.success) {
        window.IQRA_API.saveBootCache(r.data);
        applyShellBoot(r.data);
      }
    });

    // Prefetch idle halaman teratas per peran
    var preList = [['santri.dir', {}], ['ortu.list', {}], ['pembinaan.list', {}], ['leaderboard.list', {}]];
    if (user.role === 'SUPER_ADMIN') preList.push(['users.list', {}], ['kelas.list', {}]);
    window.IQRA_API.prefetch(preList, false);
  }

  function navigateApp(page) {
    var user = window.IQRA_API.getUser();
    if (!user) { switchView('login'); return; }
    if (state.examTimerId) { clearInterval(state.examTimerId); state.examTimerId = null; }
    if (state.syncCountdownId) { clearInterval(state.syncCountdownId); state.syncCountdownId = null; }

    if (page === 'setoran' && user.role === 'SANTRI_ORANG_TUA') {
      renderForbidden('Halaman Input Setoran hanya untuk Super Admin dan Pengajar.');
      return;
    }
    if ((page === 'pengaturan' || page === 'manajemen') && user.role !== 'SUPER_ADMIN') {
      renderForbidden('Halaman ini khusus untuk Super Admin lembaga.');
      return;
    }

    state.page = page;
    $$('#sidebar-nav .nav-item').forEach(function (item) {
      item.classList.toggle('active', item.getAttribute('data-page') === page);
    });
    closeMobileSidebar();

    if (page === 'dashboard') renderDashboard();
    else if (page === 'santri') renderSantriDirectory();
    else if (page === 'setoran') renderSetoranPage();
    else if (page === 'hafalan-ortu') renderHafalanOrtuPage();
    else if (page === 'progres') renderProgresPage();
    else if (page === 'leaderboard') renderLeaderboardPage();
    else if (page === 'pembinaan') renderPembinaanPage();
    else if (page === 'manajemen') renderManajemenPage();
    else if (page === 'pengaturan') renderPengaturanPage();
  }

  function renderForbidden(msg) {
    $('#app-content').innerHTML =
      '<div class="empty-state">' +
        '<h3>403 - Akses Ditolak</h3><p>' + esc(msg) + '</p>' +
        '<button type="button" class="btn btn-primary" id="btn-back-dash">Kembali ke Dashboard</button>' +
      '</div>';
    $('#btn-back-dash').addEventListener('click', function () { navigateApp('dashboard'); });
  }

  // =========================================================================
  // HELPER MINI-GAME PILIH ANGKA UJIAN ACAK (Point 4)
  // =========================================================================
  function buildShuffledExamTiles(juzAwal, juzAkhir, surahAwal, surahAkhir, count) {
    var pool = window.getSurahsInJuzRange ? window.getSurahsInJuzRange(juzAwal, juzAkhir) : [];
    var s1 = Number(surahAwal || 0);
    var s2 = Number(surahAkhir || 0);
    if (pool.length && s1 && s2) {
      var minS = Math.min(s1, s2), maxS = Math.max(s1, s2);
      var sub = pool.filter(function (s) { return s.no >= minS && s.no <= maxS; });
      if (sub.length) pool = sub;
    }
    if (!pool.length) {
      pool = window.QURAN_SURAHS.filter(function (s) { return s.no >= (s1 || 78) && s.no <= (s2 || 114); });
    }
    if (!pool.length) pool = window.QURAN_SURAHS.slice(77);
    var shuffled = pool.slice();
    for (var i = shuffled.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
    }
    var tiles = [];
    for (var k = 0; k < (count || 12); k++) {
      var s = shuffled[k % shuffled.length];
      var aMin = s.juz_awal_ayat || 1;
      var aMax = s.juz_akhir_ayat || s.ayat;
      var randAyat = aMin + Math.floor(Math.random() * Math.max(1, aMax - aMin + 1));
      tiles.push({ num: k + 1, surah: s, ayat: randAyat, revealed: false });
    }
    return tiles;
  }

  function openStudentMinigameModal(sesi) {
    var tiles = buildShuffledExamTiles(sesi.juz_awal, sesi.juz_akhir, sesi.surah_awal, sesi.surah_akhir, sesi.jumlah_kotak || 12);
    var sAwalObj = window.QURAN_SURAHS.find(function (x) { return x.no === Number(sesi.surah_awal); });
    var sAkhirObj = window.QURAN_SURAHS.find(function (x) { return x.no === Number(sesi.surah_akhir); });
    openModal('Mini-Game Ujian Tahfidz — Pilih Angka Soal Acak',
      '<div class="form-stack">' +
        '<p class="text-muted" style="margin:0">Rentang Ujian Semester: <strong>Juz ' + sesi.juz_awal + '–' + sesi.juz_akhir + '</strong> (' + esc(sAwalObj ? sAwalObj.nama : '') + ' s.d. ' + esc(sAkhirObj ? sAkhirObj.nama : '') + '). Pilih salah satu kotak angka di bawah ini:</p>' +
        '<div id="stu-mg-grid" class="minigame-grid">' +
          tiles.map(function (t, idx) {
            return '<button type="button" class="mystery-tile" data-stu-tile="' + idx + '"><span class="tile-num">' + t.num + '</span><span class="tile-sub">Pilih Angka</span></button>';
          }).join('') +
        '</div>' +
        '<div id="stu-mg-result" class="hidden card" style="background:var(--surface-alt);text-align:center"></div>' +
      '</div>',
      false
    );
    $$('[data-stu-tile]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-stu-tile'));
        var t = tiles[idx];
        btn.classList.add('revealed');
        btn.innerHTML = '<span class="tile-num">' + esc(t.surah.nama) + '</span><span class="tile-sub">Ayat ' + t.ayat + ' (Juz ' + t.surah.juz + ')</span>';
        var resBox = $('#stu-mg-result');
        resBox.classList.remove('hidden');
        resBox.innerHTML = '<strong style="font-size:16px">Kotak #' + t.num + ': QS. ' + esc(t.surah.nama) + ' (' + esc(t.surah.arab) + ')</strong><p style="margin:4px 0 0">Mulai bacaan dari <strong>Ayat ' + t.ayat + '</strong> &bull; Juz ' + t.surah.juz + '</p>';
      });
    });
  }

  // =========================================================================
  // PAGE: DASHBOARD & SINKRONISASI KALENDER + COUNTDOWN UJIAN (Points 4 & 12)
  // =========================================================================
  async function renderDashboard() {
    var user = window.IQRA_API.getUser();
    var root = $('#app-content');
    var res = await window.IQRA_API.Q('dash.data', {});
    if (!res.success) { toast(res.message, 'error'); return; }
    var d = res.data;

    var qBadge = $('#badge-ortu-queue');
    qBadge.textContent = d.metrics.antrean_verifikasi;
    qBadge.classList.toggle('hidden', d.metrics.antrean_verifikasi <= 0);

    var hasActiveTimer = Boolean(d.ujian_aktif && d.ujian_aktif.aktif === 'TRUE' && Number(d.ujian_aktif.akhir_ms || 0) > Date.now());
    var hasScheduledToday = Boolean(d.jadwal_ujian_hari_ini);
    var isExamOccurring = hasActiveTimer || hasScheduledToday;
    var pesanUjian = d.pesan_notif_ujian || "Sedang berlangsung Ujian Tahfidz — Semangat untuk seluruh Asatidz dan Santri, semoga dimudahkan dan meraih hasil Mumtaz!";

    var ujianBannerHtml = '';
    if (user.role === 'SUPER_ADMIN') {
      if (isExamOccurring) {
        ujianBannerHtml =
          '<div id="admin-exam-notice" class="exam-countdown-banner">' +
            '<div style="flex:1"><span class="badge badge-gold">UJIAN TAHFIDZ SEDANG BERLANGSUNG</span>' +
              '<strong style="display:block;font-size:16px;margin-top:6px">' + esc(pesanUjian) + '</strong>' +
              (d.jadwal_ujian_hari_ini ? '<span style="font-size:12px;opacity:0.88">Jadwal Kalender: ' + esc(d.jadwal_ujian_hari_ini.judul) + '</span>' : '') +
            '</div>' +
            '<div><button type="button" class="btn btn-gold btn-sm" id="btn-edit-exam-msg">Edit Kata-Kata</button></div>' +
          '</div>';
      }
    } else if (user.role === 'PENGAJAR') {
      if (isExamOccurring) {
        var uPgj = d.ujian_aktif;
        ujianBannerHtml =
          '<div class="exam-countdown-banner">' +
            '<div><span class="badge badge-gold">SESI UJIAN TAHFIDZ</span>' +
              '<strong style="display:block;font-size:16px;margin-top:4px">' +
                (hasActiveTimer ? 'Countdown Ujian Aktif (Juz ' + uPgj.juz_awal + '–' + uPgj.juz_akhir + ')' : esc(d.jadwal_ujian_hari_ini.judul)) +
              '</strong>' +
              '<span style="font-size:12px;opacity:0.88">' + esc(pesanUjian) + '</span>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">' +
              (hasActiveTimer ? '<div class="countdown-clock" id="sync-exam-clock">--:--</div>' : '') +
              '<button type="button" class="btn btn-gold" id="btn-go-ujian">Buka Mode Ujian &amp; Form Penilaian</button>' +
            '</div>' +
          '</div>';
      }
    } else if (isExamOccurring) {
      var uSnt = d.ujian_aktif;
      ujianBannerHtml =
        '<div class="exam-countdown-banner">' +
          '<div><span class="badge badge-gold">UJIAN TAHFIDZ SEDANG BERLANGSUNG</span>' +
            '<strong style="display:block;font-size:17px;margin-top:4px">' +
              (hasActiveTimer ? 'Sesi Ujian Semester (Juz ' + uSnt.juz_awal + '–' + uSnt.juz_akhir + ')' : esc(d.jadwal_ujian_hari_ini.judul)) +
            '</strong>' +
            '<span style="font-size:12px;opacity:0.88">' + esc(pesanUjian) + '</span>' +
          '</div>' +
          (hasActiveTimer
            ? '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div class="countdown-clock" id="sync-exam-clock">--:--</div><button type="button" class="btn btn-gold" id="btn-open-stu-mg">Buka Mini-Game Angka</button></div>'
            : '<span class="badge badge-emerald">Terjadwal Hari Ini</span>') +
        '</div>';
    }

    var CAL_CAT_META = {
      ziyadah: { label: 'Ziyadah / Hafalan Baru', color: '#10b981' },
      murajaah: { label: "Muraja'ah", color: '#0ea5e9' },
      ujian: { label: "Ujian / Tasmi'", color: '#ef4444' },
      libur: { label: 'Hari Libur', color: '#f97316' },
      kegiatan: { label: 'Kegiatan / Event', color: '#a855f7' },
      agenda: { label: 'Agenda Lembaga', color: '#c8a253' }
    };
    function calCatInfo(kat) {
      return CAL_CAT_META[String(kat || '').toLowerCase()] || CAL_CAT_META.agenda;
    }

    var allEvents = (d.kalender_akademik || []).slice();
    var mrjList = d.kalender_murajaah || [];
    var kelasListDash = d.kelas_list || [];
    var kelasNameMap = {};
    kelasListDash.forEach(function (kl) { kelasNameMap[String(kl.id)] = kl.nama_kelas; });

    var events = allEvents.filter(function (ev) {
      if (state.calScopeFilter !== 'kelas') return true;
      var sc = String(ev.kelas_id || 'ALL').trim() || 'ALL';
      return sc !== 'ALL' || String(ev.kategori) === 'ujian';
    });

    var ym = state.calMonthYm || new Date().toISOString().slice(0, 7);
    var ymParts = ym.split('-');
    var calYear = Number(ymParts[0]) || new Date().getFullYear();
    var calMonth = Number(ymParts[1]) || (new Date().getMonth() + 1);
    var firstDow = new Date(calYear, calMonth - 1, 1).getDay();
    var daysInMonth = new Date(calYear, calMonth, 0).getDate();
    var monthNamesId = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var calMonthLabel = (monthNamesId[calMonth - 1] || '') + ' ' + calYear;

    var eventByDate = {};
    events.forEach(function (ev) {
      if (!eventByDate[ev.tanggal]) eventByDate[ev.tanggal] = [];
      eventByDate[ev.tanggal].push(ev);
    });
    if (state.calShowMrj !== false) {
      mrjList.forEach(function (m) {
        if (state.calScopeFilter === 'kelas' && m.kelas_id && !kelasNameMap[String(m.kelas_id)]) return;
        if (!eventByDate[m.tanggal_jadwal]) eventByDate[m.tanggal_jadwal] = [];
        var isDoneMrj = String(m.status) === 'Selesai';
        eventByDate[m.tanggal_jadwal].push({
          id: m.id,
          tanggal: m.tanggal_jadwal,
          judul: "Muraja'ah " + m.surah + (m.ayat ? ' (' + m.ayat + ')' : '') + (m.santri_nama ? ' — ' + m.santri_nama : ''),
          kategori: 'murajaah',
          warna: isDoneMrj ? '#10b981' : '#0ea5e9',
          kelas_id: m.kelas_id || 'ALL',
          keterangan: 'Pengingat otomatis H+' + m.interval_hari + ' setelah Ziyadah • Status: ' + (m.status || 'Terjadwal'),
          auto: true,
          mrjId: m.id,
          mrjStatus: m.status || 'Terjadwal'
        });
      });
    }

    var calDays = '';
    for (var pad = 0; pad < firstDow; pad++) {
      calDays += '<span class="cal-pad" aria-hidden="true"></span>';
    }
    for (var day = 1; day <= daysInMonth; day++) {
      var dd = (day < 10 ? '0' + day : String(day));
      var iso = ym + '-' + dd;
      var dayEvs = eventByDate[iso] || [];
      var primaryCol = dayEvs.length ? (dayEvs[0].warna || calCatInfo(dayEvs[0].kategori).color) : '';
      var cls = 'cal-day';
      if (dayEvs.length) cls += ' has-ev';
      if (iso === state.selectedCalDate) cls += ' selected';
      var dotsHtml = dayEvs.length
        ? '<span class="cal-dots">' + dayEvs.slice(0, 4).map(function (e) {
            var c = e.warna || calCatInfo(e.kategori).color;
            return '<i class="cal-dot" style="background:' + esc(c) + '"></i>';
          }).join('') + '</span>'
        : '<span class="cal-dots"></span>';
      var tip = dayEvs.map(function (e) { return e.judul; }).join(' | ') || iso;
      calDays += '<button type="button" class="' + cls + '" style="' + (primaryCol ? '--ev-color:' + esc(primaryCol) : '') + '" data-cal-date="' + iso + '" title="' + esc(tip) + '">' +
        '<span class="cal-day-num">' + dd + '</span>' + dotsHtml +
      '</button>';
    }

    var selectedEvs = eventByDate[state.selectedCalDate] || [];
    var calHeaderActions = '';
    if (user.role === 'SUPER_ADMIN') {
      calHeaderActions = '<button type="button" class="btn btn-primary btn-sm" id="btn-add-cal">+ Tambah Agenda</button>';
    } else if (user.role === 'PENGAJAR') {
      calHeaderActions = '<button type="button" class="btn btn-primary btn-sm" id="btn-add-cal-pgj">+ Jadwal Kelas</button>';
    } else {
      calHeaderActions = '<span class="badge badge-emerald">Sinkron Pusat &amp; Kelas</span>';
    }

    var podiumHtml = '';
    if (d.leaderboard_aktif && d.leaderboard.length) {
      var top3 = d.leaderboard.slice(0, 3);
      var labels = ["1st Ahlul Qur'an", '2nd Bintang Halaqah', '3rd Santri Teladan'];
      podiumHtml =
        '<div class="card"><div class="card-head"><h2>Santri Berprestasi (Leaderboard)</h2><span class="badge badge-gold">Aktif</span></div>' +
          '<div class="podium-grid">' + top3.map(function (item, idx) {
            return '<div class="podium-card podium-' + (idx + 1) + '"><div class="podium-avatar">' + initials(item.nama) + '</div><div class="podium-name">' + esc(item.nama) + '</div><div class="podium-score">' + item.rata_skor + '</div><div class="podium-rank">' + labels[idx] + '</div></div>';
          }).join('') + '</div></div>';
    }

    root.innerHTML =
      ujianBannerHtml +
      '<div class="metrics-grid">' +
        '<div class="metric-card"><div class="metric-meta"><span>Total Santri Terpantau</span><strong>' + d.metrics.total_santri + '</strong></div><div class="metric-ico">SNT</div></div>' +
        '<div class="metric-card"><div class="metric-meta"><span>Total Setoran Tercatat</span><strong>' + d.metrics.setoran_hari_ini + '</strong></div><div class="metric-ico">STR</div></div>' +
        '<div class="metric-card"><div class="metric-meta"><span>Antrean Verifikasi Ortu</span><strong>' + d.metrics.antrean_verifikasi + '</strong></div><div class="metric-ico">VRF</div></div>' +
        '<div class="metric-card"><div class="metric-meta"><span>Rata-rata Nilai</span><strong>' + d.metrics.rata_skor + '</strong></div><div class="metric-ico">AVG</div></div>' +
      '</div>' +
      '<div class="dash-2col">' +
        '<div class="dash-col">' +
          '<div class="card">' +
            '<div class="card-head"><h2>Kalender Akademik &amp; Muraja\'ah</h2>' + calHeaderActions + '</div>' +
            '<div class="cal-head-nav">' +
              '<div class="cal-month-nav">' +
                '<button type="button" class="btn btn-outline btn-sm" id="cal-prev-m" aria-label="Bulan sebelumnya">&lsaquo;</button>' +
                '<span class="cal-month-label">' + esc(calMonthLabel) + '</span>' +
                '<button type="button" class="btn btn-outline btn-sm" id="cal-next-m" aria-label="Bulan berikutnya">&rsaquo;</button>' +
              '</div>' +
              ((user.role === 'PENGAJAR' || user.role === 'SANTRI_ORANG_TUA') ? (
                '<div class="cal-filter-row">' +
                  '<button type="button" class="pill-tab ' + (state.calScopeFilter === 'all' ? 'active' : '') + '" data-cal-scope="all">Utama + Kelas</button>' +
                  '<button type="button" class="pill-tab ' + (state.calScopeFilter === 'kelas' ? 'active' : '') + '" data-cal-scope="kelas">Fokus Kelas (Ujian Ikut Utama)</button>' +
                  '<label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--text-muted);margin-left:6px"><input type="checkbox" id="cal-toggle-mrj" ' + (state.calShowMrj !== false ? 'checked' : '') + ' /> Pengingat H+3/H+7</label>' +
                '</div>'
              ) : (
                '<div class="cal-filter-row">' +
                  '<label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--text-muted)"><input type="checkbox" id="cal-toggle-mrj" ' + (state.calShowMrj !== false ? 'checked' : '') + ' /> Tampilkan Pengingat Muraja\'ah H+3/H+7</label>' +
                '</div>'
              )) +
            '</div>' +
            '<div class="cal-grid"><div class="cal-dow">Min</div><div class="cal-dow">Sen</div><div class="cal-dow">Sel</div><div class="cal-dow">Rab</div><div class="cal-dow">Kam</div><div class="cal-dow">Jum</div><div class="cal-dow">Sab</div>' + calDays + '</div>' +
            '<div class="cal-legend">' +
              '<span><i class="dot dot-ziyadah"></i>Ziyadah</span>' +
              '<span><i class="dot dot-murajaah"></i>Muraja\'ah</span>' +
              '<span><i class="dot dot-ujian"></i>Ujian / Tasmi\'</span>' +
              '<span><i class="dot dot-libur"></i>Hari Libur</span>' +
              '<span><i class="dot dot-kegiatan"></i>Kegiatan</span>' +
              '<span><i class="dot dot-agenda"></i>Agenda</span>' +
            '</div>' +
            '<div class="cal-agenda-box">' +
              '<strong style="font-size:13px">Agenda Tanggal ' + esc(state.selectedCalDate) + '</strong>' +
              (selectedEvs.length ? selectedEvs.map(function (ev) {
                var meta = calCatInfo(ev.kategori);
                var evColor = ev.warna || meta.color;
                var scopeKey = String(ev.kelas_id || 'ALL').trim() || 'ALL';
                var scopeLabel = scopeKey === 'ALL' ? 'Kalender Utama' : ('Kelas: ' + (kelasNameMap[scopeKey] || scopeKey));
                var canDel = !ev.auto && (
                  user.role === 'SUPER_ADMIN' ||
                  (user.role === 'PENGAJAR' && scopeKey !== 'ALL' && String(ev.kategori) !== 'ujian')
                );
                return '<div class="cal-ev-item" style="--ev-color:' + esc(evColor) + '">' +
                  '<div style="min-width:0">' +
                    '<div class="cal-ev-badges">' +
                      '<span class="cal-cat-pill" style="--ev-color:' + esc(evColor) + '">' + esc(meta.label) + '</span>' +
                      '<span class="cal-scope-badge">' + esc(scopeLabel) + '</span>' +
                    '</div>' +
                    '<strong style="font-size:13.5px;display:block">' + esc(ev.judul) + '</strong>' +
                    (ev.keterangan ? '<p class="text-muted" style="margin:2px 0 0;font-size:12px">' + esc(ev.keterangan) + '</p>' : '') +
                    (ev.dibuat_oleh ? '<small class="text-muted" style="font-size:11px">Oleh: ' + esc(ev.dibuat_oleh) + '</small>' : '') +
                  '</div>' +
                  (canDel ? '<button type="button" class="btn btn-outline-danger btn-sm" data-del-cal="' + esc(ev.id) + '">Hapus</button>' : '') +
                  (ev.mrjId ? '<button type="button" class="btn ' + (ev.mrjStatus === 'Selesai' ? 'btn-outline' : 'btn-primary') + ' btn-sm" data-done-mrj="' + esc(ev.mrjId) + '">' + (ev.mrjStatus === 'Selesai' ? 'Sudah Muraja\'ah' : 'Tandai Selesai') + '</button>' : '') +
                '</div>';
              }).join('') : '<p class="text-muted" style="margin:0;font-size:12px">Tidak ada agenda khusus pada tanggal ini.</p>') +
            '</div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="card-head"><h2>Aktivitas Setoran Terbaru</h2><button type="button" class="btn btn-outline btn-sm" id="dash-go-pbn">Laporan Pembinaan</button></div>' +
            '<div class="feed-list">' +
              (d.aktivitas_terbaru.length ? d.aktivitas_terbaru.map(function (a) {
                var pr = window.hitungPredikat(a.skor_akhir);
                return '<div class="feed-item"><div><strong>' + esc(a.surah) + ' (Juz ' + a.juz + ', Ayat ' + esc(a.ayat) + ')</strong><p>' + esc(a.jenis) + ' oleh ' + esc(a.pengajar_nama) + ' &bull; ' + esc(a.tanggal) + '</p></div><span class="badge ' + pr.cls + '">' + esc(a.predikat) + '</span></div>';
              }).join('') : '<p class="text-muted">Belum ada setoran tercatat.</p>') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="dash-col">' +
          '<div class="card"><div class="card-head"><h2>Perkembangan Setoran per Bulan (Halaman)</h2></div><div style="height:220px"><canvas id="dash-chart"></canvas></div></div>' +
          podiumHtml +
        '</div>' +
      '</div>';

    $$('[data-cal-date]').forEach(function (btn) {
      btn.addEventListener('click', function () { state.selectedCalDate = btn.getAttribute('data-cal-date'); renderDashboard(); });
    });
    function shiftCalMonth(delta) {
      var dt = new Date(calYear, calMonth - 1 + delta, 1);
      var mStr = String(dt.getMonth() + 1).padStart(2, '0');
      state.calMonthYm = dt.getFullYear() + '-' + mStr;
      renderDashboard();
    }
    if ($('#cal-prev-m')) $('#cal-prev-m').addEventListener('click', function () { shiftCalMonth(-1); });
    if ($('#cal-next-m')) $('#cal-next-m').addEventListener('click', function () { shiftCalMonth(1); });
    $$('[data-cal-scope]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.calScopeFilter = btn.getAttribute('data-cal-scope') || 'all';
        renderDashboard();
      });
    });
    if ($('#cal-toggle-mrj')) {
      $('#cal-toggle-mrj').addEventListener('change', function (e) {
        state.calShowMrj = e.target.checked;
        renderDashboard();
      });
    }
    $$('[data-done-mrj]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var r = await window.IQRA_API.T('murajaah.markDone', { id: btn.getAttribute('data-done-mrj') }, { sesudah: [['dash.data', {}]] });
        if (r.success) {
          toast('Status pengingat muraja\'ah diperbarui.', 'success');
          renderDashboard();
        }
      });
    });

    if ($('#btn-add-cal')) {
      $('#btn-add-cal').addEventListener('click', function () {
        openModal('Tambah Agenda Kalender Utama (Multi-Warna & Sinkron)',
          '<form id="form-cal" class="form-stack">' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Tanggal</label><input type="date" class="input" id="cal-tgl" value="' + esc(state.selectedCalDate) + '" required /></div>' +
              '<div class="field-group"><label>Warna Penanda Kalender</label><input type="color" class="input" id="cal-warna" value="#10b981" style="height:42px;padding:4px" /></div>' +
            '</div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Kategori Kegiatan</label><select class="select" id="cal-kat">' +
                '<option value="ziyadah">Ziyadah / Hafalan Baru</option>' +
                '<option value="murajaah">Muraja\'ah</option>' +
                '<option value="ujian">Ujian / Tasmi\'</option>' +
                '<option value="libur">Hari Libur</option>' +
                '<option value="kegiatan">Kegiatan / Event / Wisuda</option>' +
                '<option value="agenda">Agenda Lainnya</option>' +
              '</select></div>' +
              '<div class="field-group"><label>Target Sinkronisasi</label><select class="select" id="cal-kelas">' +
                '<option value="ALL">Semua Akun (Kalender Utama)</option>' +
                kelasListDash.map(function (kl) {
                  return '<option value="' + esc(kl.id) + '">Khusus Kelas: ' + esc(kl.nama_kelas) + '</option>';
                }).join('') +
              '</select></div>' +
            '</div>' +
            '<div class="field-group"><label>Judul Agenda</label><input class="input" id="cal-judul" required placeholder="Misal: Pekan Ziyadah Juz 30 / Libur Tengah Semester" /></div>' +
            '<div class="field-group"><label>Keterangan</label><textarea class="textarea" id="cal-ket" placeholder="Informasi waktu, tempat, atau catatan..."></textarea></div>' +
            '<button type="submit" class="btn btn-primary w-full">Simpan &amp; Sinkronkan ke Semua Akun</button>' +
          '</form>'
        );
        $('#cal-kat').addEventListener('change', function () {
          $('#cal-warna').value = calCatInfo($('#cal-kat').value).color;
        });
        $('#form-cal').addEventListener('submit', async function (e) {
          e.preventDefault();
          var r = await window.IQRA_API.T('kalender.save', {
            tanggal: $('#cal-tgl').value,
            kategori: $('#cal-kat').value,
            warna: $('#cal-warna').value,
            kelas_id: $('#cal-kelas').value || 'ALL',
            judul: $('#cal-judul').value,
            keterangan: $('#cal-ket').value
          }, { sesudah: [['dash.data', {}]] });
          if (r.success) {
            state.selectedCalDate = $('#cal-tgl').value;
            state.calMonthYm = String($('#cal-tgl').value || '').slice(0, 7) || state.calMonthYm;
            toast('Agenda kalender multi-warna tersinkron ke semua akun.', 'success');
            closeModal();
            renderDashboard();
          }
        });
      });
    }

    if ($('#btn-add-cal-pgj')) {
      $('#btn-add-cal-pgj').addEventListener('click', function () {
        if (!kelasListDash.length) {
          toast('Anda belum memiliki kelas ampuan untuk dijadwalkan.', 'error');
          return;
        }
        openModal('Atur Jadwal Kelas (Opsional)',
          '<form id="form-cal-pgj" class="form-stack">' +
            '<div class="notice-info" style="font-size:12.5px"><strong>Catatan Penting:</strong> Jadwal Ujian / Tasmi\' selalu mengikuti <strong>Kalender Utama Super Admin</strong> dan tidak dapat diubah per kelas.</div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Tanggal</label><input type="date" class="input" id="cal-pgj-tgl" value="' + esc(state.selectedCalDate) + '" required /></div>' +
              '<div class="field-group"><label>Warna Penanda</label><input type="color" class="input" id="cal-pgj-warna" value="#10b981" style="height:42px;padding:4px" /></div>' +
            '</div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Kategori Jadwal Kelas</label><select class="select" id="cal-pgj-kat">' +
                '<option value="ziyadah">Ziyadah / Hafalan Baru</option>' +
                '<option value="murajaah">Muraja\'ah Kelas</option>' +
                '<option value="kegiatan">Kegiatan Kelas</option>' +
                '<option value="libur">Libur Khusus Kelas</option>' +
              '</select></div>' +
              '<div class="field-group"><label>Pilih Kelas Ampuan</label><select class="select" id="cal-pgj-kelas" required>' +
                kelasListDash.map(function (kl) {
                  return '<option value="' + esc(kl.id) + '">' + esc(kl.nama_kelas) + '</option>';
                }).join('') +
              '</select></div>' +
            '</div>' +
            '<div class="field-group"><label>Judul Jadwal</label><input class="input" id="cal-pgj-judul" required placeholder="Misal: Target Ziyadah Surah An-Naba 1-20" /></div>' +
            '<div class="field-group"><label>Keterangan</label><textarea class="textarea" id="cal-pgj-ket" placeholder="Catatan khusus untuk santri &amp; orang tua di kelas ini..."></textarea></div>' +
            '<button type="submit" class="btn btn-primary w-full">Simpan Jadwal Kelas</button>' +
          '</form>'
        );
        $('#cal-pgj-kat').addEventListener('change', function () {
          $('#cal-pgj-warna').value = calCatInfo($('#cal-pgj-kat').value).color;
        });
        $('#form-cal-pgj').addEventListener('submit', async function (e) {
          e.preventDefault();
          var r = await window.IQRA_API.T('kalender.save', {
            tanggal: $('#cal-pgj-tgl').value,
            kategori: $('#cal-pgj-kat').value,
            warna: $('#cal-pgj-warna').value,
            kelas_id: $('#cal-pgj-kelas').value,
            judul: $('#cal-pgj-judul').value,
            keterangan: $('#cal-pgj-ket').value
          }, { sesudah: [['dash.data', {}]] });
          if (r.success) {
            state.selectedCalDate = $('#cal-pgj-tgl').value;
            state.calMonthYm = String($('#cal-pgj-tgl').value || '').slice(0, 7) || state.calMonthYm;
            toast('Jadwal kelas berhasil disimpan dan tersinkron ke orang tua/santri kelas tersebut.', 'success');
            closeModal();
            renderDashboard();
          }
        });
      });
    }

    $$('[data-del-cal]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var r = await window.IQRA_API.T('kalender.delete', { id: b.getAttribute('data-del-cal') }, { sesudah: [['dash.data', {}]] });
        if (r.success) { toast('Agenda dihapus.', 'info'); renderDashboard(); }
      });
    });

    $('#dash-go-pbn').addEventListener('click', function () { navigateApp('pembinaan'); });
    drawDashboardChart();

    if ($('#btn-edit-exam-msg')) {
      $('#btn-edit-exam-msg').addEventListener('click', function () {
        openModal('Edit Pesan Notifikasi Ujian',
          '<form id="form-exam-msg" class="form-stack">' +
            '<div class="field-group"><label>Kata-Kata Notifikasi Ujian (Muncul saat Jadwal / Sesi Ujian Berlangsung)</label>' +
              '<textarea class="textarea" id="in-exam-msg" rows="3" required>' + esc(pesanUjian) + '</textarea>' +
            '</div>' +
            '<button type="submit" class="btn btn-primary w-full">Simpan Notifikasi Ujian</button>' +
          '</form>'
        );
        $('#form-exam-msg').addEventListener('submit', async function (e) {
          e.preventDefault();
          var r = await window.IQRA_API.T('settings.save', {
            PESAN_NOTIF_UJIAN: $('#in-exam-msg').value.trim()
          }, { sesudah: [['dash.data', {}]] });
          if (r.success) {
            toast('Kata-kata notifikasi ujian diperbarui!', 'success');
            closeModal();
            renderDashboard();
          }
        });
      });
    }

    if ($('#btn-go-ujian')) {
      $('#btn-go-ujian').addEventListener('click', function () {
        state.setoranTab = 'ujian';
        navigateApp('setoran');
      });
    }

    if (hasActiveTimer && d.ujian_aktif) {
      var uAktif = d.ujian_aktif;
      function updateSyncClock() {
        var el = $('#sync-exam-clock');
        if (!el) { clearInterval(state.syncCountdownId); state.syncCountdownId = null; return; }
        var rem = Math.max(0, Math.floor((Number(uAktif.akhir_ms) - Date.now()) / 1000));
        var m = String(Math.floor(rem / 60)).padStart(2, '0');
        var s = String(rem % 60).padStart(2, '0');
        el.textContent = rem > 0 ? (m + ':' + s) : '00:00 (Selesai)';
        if (rem <= 0 && state.syncCountdownId) {
          clearInterval(state.syncCountdownId);
          state.syncCountdownId = null;
        }
      }
      updateSyncClock();
      if (state.syncCountdownId) clearInterval(state.syncCountdownId);
      state.syncCountdownId = setInterval(updateSyncClock, 1000);
      if ($('#btn-open-stu-mg')) {
        $('#btn-open-stu-mg').addEventListener('click', function () { openStudentMinigameModal(uAktif); });
      }
    }

    if (user.role === 'SANTRI_ORANG_TUA' && isExamOccurring && typeof window.openQiroExamMode === 'function') {
      var examSessionKey = 'iqra_qiro_exam_shown_' + ((d.ujian_aktif && d.ujian_aktif.id) || (d.jadwal_ujian_hari_ini && d.jadwal_ujian_hari_ini.id) || new Date().toISOString().slice(0, 10));
      var alreadyShownExam = false;
      try { alreadyShownExam = sessionStorage.getItem(examSessionKey) === '1'; } catch (e) {}
      if (!alreadyShownExam) {
        try { sessionStorage.setItem(examSessionKey, '1'); } catch (e) {}
        var qiroInfo = {
          judul: (d.jadwal_ujian_hari_ini && d.jadwal_ujian_hari_ini.judul) || 'Ujian Tahfidz Semester',
          juz_awal: d.ujian_aktif ? d.ujian_aktif.juz_awal : null,
          juz_akhir: d.ujian_aktif ? d.ujian_aktif.juz_akhir : null,
          hasActiveTimer: hasActiveTimer,
          pesan: pesanUjian
        };
        setTimeout(function () {
          if (state.view === 'app' && state.page === 'dashboard') {
            window.openQiroExamMode(
              qiroInfo,
              hasActiveTimer && d.ujian_aktif ? function () { openStudentMinigameModal(d.ujian_aktif); } : null
            );
          }
        }, 420);
      }
    }
  }

  function drawDashboardChart() {
    var ctx = $('#dash-chart');
    if (!ctx || typeof Chart === 'undefined') return;
    if (state.chartInstance) state.chartInstance.destroy();
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    var tickColor = isDark ? '#94a3b8' : '#4b5563';
    var pri = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#042f2e';
    var acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#c8a253';
    state.chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Agu', 'Sep', 'Okt', 'Nov', 'Des'],
        datasets: [
          { label: 'Ziyadah', data: [14, 18, 22, 25, 29], backgroundColor: isDark ? '#0f766e' : pri, borderRadius: 6 },
          { label: "Muraja'ah", data: [10, 14, 19, 21, 24], backgroundColor: acc, borderRadius: 6 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: tickColor } } },
        scales: {
          x: { ticks: { color: tickColor }, grid: { display: false } },
          y: { ticks: { color: tickColor }, grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' } }
        }
      }
    });
  }

  // =========================================================================
  // PAGE: DATA SANTRI PER KELAS (Locked Classes + Illuminated Child UX)
  // =========================================================================
  async function renderSantriDirectory() {
    var user = window.IQRA_API.getUser();
    var root = $('#app-content');
    var res = await window.IQRA_API.Q('santri.dir', { kelas_id: state.selectedClassId });
    if (!res.success) {
      if (res.code === 403) { showAccessDenied(res.message); state.selectedClassId = ''; return; }
      toast(res.message, 'error'); return;
    }
    var classes = res.data.classes || [];
    var santriList = res.data.santri || [];
    state.selectedClassId = res.data.active_kelas_id || '';

    root.innerHTML =
      '<div class="page-header">' +
        '<div><h1>Kelas &amp; Data Santri</h1><p>' +
          (user.role === 'SANTRI_ORANG_TUA'
            ? 'Hanya kelas dan akun ananda yang menyala dan dapat dibuka; kelas serta akun santri lain terkunci demi privasi.'
            : (user.role === 'PENGAJAR' ? 'Anda hanya dapat membuka kelas yang Anda ampu pada semester ini.' : 'Kelola seluruh kelas dan pantau capaian santri.')) +
        '</p></div>' +
        (user.role === 'SUPER_ADMIN' ? '<button type="button" class="btn btn-primary" id="btn-go-mgmt">+ Kelola Pengajar, Kelas &amp; Santri</button>' : '') +
      '</div>' +
      '<div class="filter-toolbar">' +
        '<div class="pill-group" id="class-pills">' +
          classes.map(function (c) {
            var lockIcon = c.unlocked ? '' : '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>';
            return '<button type="button" class="filter-pill ' + (c.id === state.selectedClassId ? 'active ' : '') + (c.unlocked ? '' : 'locked') + '" data-cls="' + esc(c.id) + '" data-unlocked="' + (c.unlocked ? '1' : '0') + '">' + lockIcon + esc(c.nama_kelas) + ' <small>(' + esc(c.jenjang || 'Umum') + ')</small></button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center">' +
          '<input type="search" id="santri-search" class="input" style="width:210px;min-height:36px" placeholder="Cari nama santri..." />' +
          (user.role !== 'SANTRI_ORANG_TUA' ? '<button type="button" class="btn btn-outline btn-sm" id="btn-toggle-view">' + (state.santriViewMode === 'cards' ? 'Tampilan Tabel' : 'Tampilan Kartu') + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div id="santri-list-container"></div>';

    function paintSantri(filterText) {
      var q = String(filterText || '').toLowerCase();
      var items = santriList.filter(function (s) { return s.nama.toLowerCase().indexOf(q) !== -1; });
      var box = $('#santri-list-container');
      if (!items.length) {
        box.innerHTML = '<div class="empty-state"><h3>Belum ada santri di kelas ini</h3><p>Super Admin dapat menambahkan santri atau melakukan import CSV di menu Pengajar &amp; Kelas.</p></div>';
        return;
      }

      if (state.santriViewMode === 'table' && user.role !== 'SANTRI_ORANG_TUA') {
        box.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Nama Santri</th><th>Jenjang</th><th>Kode Unik</th><th>Capaian Juz</th><th>Status</th><th>Predikat</th><th>Aksi</th></tr></thead><tbody>' +
          items.map(function (s) {
            return '<tr><td><button type="button" class="btn btn-ghost btn-sm" style="padding:2px 4px;font-weight:700" data-act-prog="' + esc(s.id) + '" title="Buka Progres &amp; Kalender Santri">' + esc(s.nama) + '</button></td><td>' + esc(s.jenjang || '-') + '</td><td><code>' + esc(s.kode_unik) + '</code></td><td>' + s.total_juz + ' / 30 Juz</td><td><span class="badge badge-emerald">' + esc(s.status_terakhir) + '</span></td><td>' + esc(s.predikat_terakhir) + '</td><td><button type="button" class="btn btn-primary btn-sm" data-act-setor="' + esc(s.id) + '">Setor</button> <button type="button" class="btn btn-outline btn-sm" data-act-prog="' + esc(s.id) + '">Progres &amp; Kalender</button></td></tr>';
          }).join('') + '</tbody></table></div>';
      } else {
        box.innerHTML = '<div class="santri-angled-grid">' +
          items.map(function (s) {
            var isLocked = !s.unlocked;
            var isIllum = user.role === 'SANTRI_ORANG_TUA' && s.unlocked;
            var pct = isLocked ? 0 : Math.min(100, Math.round((s.total_juz / 30) * 100));
            return '<article class="santri-card ' + (isLocked ? 'locked' : '') + (isIllum ? ' illuminated' : '') + '" data-card-locked="' + (isLocked ? '1' : '0') + '">' +
              (isLocked ? '<div class="santri-lock-overlay"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg><span>Akun Terkunci</span></div>' : '') +
              '<div class="santri-stage"><div class="santri-angled-frame"><div class="santri-angled-inner">' +
                '<span class="santri-vlabel">' + (isLocked ? 'TERKUNCI' : ('JUZ ' + s.total_juz + ' &bull; ' + esc(s.predikat_terakhir === '-' ? 'BARU' : s.predikat_terakhir.split(' ')[0]))) + '</span>' +
                '<div class="santri-portrait-circle">' + (!isLocked && s.foto_url ? '<img src="' + esc(s.foto_url) + '" alt="' + esc(s.nama) + '" />' : initials(s.nama)) + '</div>' +
              '</div></div></div>' +
              '<div class="santri-body">' +
                '<div class="santri-head-row"><div><strong style="cursor:pointer;text-decoration:underline dotted" data-act-prog="' + esc(s.id) + '" title="Klik untuk buka Progres &amp; Kalender Muraja\'ah">' + esc(s.nama) + '</strong><div class="santri-code">' + (isLocked ? 'Privasi Dilindungi' : esc(s.kode_unik)) + '</div></div><span class="badge ' + (isLocked ? 'badge-red' : 'badge-emerald') + '">' + esc(s.status_terakhir) + '</span></div>' +
                '<div><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px"><span>Capaian Hafalan</span><strong>' + (isLocked ? '•••' : (s.total_juz + ' / 30 Juz')) + '</strong></div><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>' +
                '<div class="santri-actions">' +
                  (user.role !== 'SANTRI_ORANG_TUA'
                    ? '<button type="button" class="btn btn-primary btn-sm" data-act-setor="' + esc(s.id) + '">Setor</button><button type="button" class="btn btn-outline btn-sm" data-act-prog="' + esc(s.id) + '">Progres</button><button type="button" class="btn btn-outline-danger btn-sm" data-act-lapor="' + esc(s.id) + '" title="Laporan Pembinaan">!</button>'
                    : (isIllum ? '<button type="button" class="btn btn-primary btn-sm" style="grid-column:1/-1" data-act-prog="' + esc(s.id) + '">Buka Progres Ananda</button>' : '<button type="button" class="btn btn-outline btn-sm" style="grid-column:1/-1" data-locked-btn="1">Terkunci</button>')) +
                '</div>' +
              '</div>' +
            '</article>';
          }).join('') + '</div>';
      }

      $$('[data-act-setor]', box).forEach(function (b) { b.addEventListener('click', function () { state.selectedSantriId = b.getAttribute('data-act-setor'); navigateApp('setoran'); }); });
      $$('[data-act-prog]', box).forEach(function (b) { b.addEventListener('click', function () { state.selectedSantriId = b.getAttribute('data-act-prog'); navigateApp('progres'); }); });
      $$('[data-act-lapor]', box).forEach(function (b) { b.addEventListener('click', function () { state.selectedSantriId = b.getAttribute('data-act-lapor'); navigateApp('pembinaan'); }); });
      $$('[data-card-locked="1"]', box).forEach(function (card) {
        card.addEventListener('click', function (e) {
          e.stopPropagation();
          showAccessDenied('Akun santri ini bukan akun anak Anda. Anda hanya diperbolehkan mengakses akun anak Anda sendiri.', card);
        });
      });
    }

    paintSantri('');
    $$('#class-pills [data-cls]').forEach(function (pill) {
      pill.addEventListener('click', function () {
        if (pill.getAttribute('data-unlocked') === '0') {
          showAccessDenied('Kelas ini bukan kelas yang Anda ampu / bukan kelas anak Anda.', pill);
          return;
        }
        state.selectedClassId = pill.getAttribute('data-cls');
        renderSantriDirectory();
      });
    });
    $('#santri-search').addEventListener('input', function (e) { paintSantri(e.target.value); });
    if ($('#btn-toggle-view')) {
      $('#btn-toggle-view').addEventListener('click', function () { state.santriViewMode = state.santriViewMode === 'cards' ? 'table' : 'cards'; renderSantriDirectory(); });
    }
    if ($('#btn-go-mgmt')) {
      $('#btn-go-mgmt').addEventListener('click', function () { navigateApp('manajemen'); });
    }
  }

  // =========================================================================
  // NEW MODULE: MANAJEMEN PENGAJAR, KELAS, JENJANG & SANTRI (Points 1, 11, 16)
  // =========================================================================
  async function renderManajemenPage() {
    var root = $('#app-content');
    var uRes = await window.IQRA_API.Q('users.list', {});
    var cRes = await window.IQRA_API.Q('kelas.list', {});
    var rRes = await window.IQRA_API.Q('auth.resetList', {});
    var users = uRes.success ? uRes.data : [];
    var classes = cRes.success ? cRes.data : [];
    var resetList = rRes.success ? rRes.data : [];
    var pendingReset = resetList.filter(function (x) { return String(x.status || '').toUpperCase() === 'MENUNGGU'; }).length;
    var pengajarList = users.filter(function (u) { return u.role === 'PENGAJAR'; });
    var santriList = users.filter(function (u) { return u.role === 'SANTRI_ORANG_TUA'; });

    var classNameMap = {};
    classes.forEach(function (c) { classNameMap[c.id] = c.nama_kelas; });

    var tabBody = '';
    if (state.manajemenTab === 'pengajar') {
      tabBody =
        '<div class="card">' +
          '<div class="card-head"><h2>Daftar Pengajar (Ustadz / Ustadzah)</h2><button type="button" class="btn btn-primary btn-sm" id="btn-add-pgj">+ Tambah Pengajar &amp; Kelas Ajar</button></div>' +
          '<div class="table-wrap"><table><thead><tr><th>Pengajar</th><th>Kode Login</th><th>Email</th><th>Jenjang</th><th>Kelas Diampu (1 Semester)</th><th>Tampil di Landing</th><th>Aksi</th></tr></thead><tbody>' +
            pengajarList.map(function (p) {
              var kNames = String(p.kelas_ids || '').split(',').filter(Boolean).map(function (id) { return classNameMap[id] || id; }).join(', ');
              var showLp = String(p.tampil_landing || 'TRUE').toUpperCase() !== 'FALSE';
              return '<tr><td><strong>' + esc(p.nama) + '</strong><br/><small class="text-muted">' + esc(p.jabatan) + '</small></td><td><code>' + esc(p.kode_unik) + '</code></td><td>' + esc(p.email) + '</td><td>' + esc(p.jenjang || '-') + '</td><td>' + esc(kNames || 'Belum ditugaskan') + '</td>' +
                '<td><button type="button" class="btn btn-sm ' + (showLp ? 'btn-primary' : 'btn-outline') + '" data-toggle-landing-pgj="' + esc(p.id) + '" title="Klik untuk ubah tampil/sembunyi di Landing Page">' + (showLp ? 'Tampil' : 'Sembunyi') + '</button></td>' +
                '<td><button type="button" class="btn btn-outline btn-sm" data-edit-pgj="' + esc(p.id) + '">Edit</button> <button type="button" class="btn btn-outline-danger btn-sm" data-del-usr="' + esc(p.id) + '">Hapus</button></td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>';
    } else if (state.manajemenTab === 'kelas') {
      tabBody =
        '<div class="card">' +
          '<div class="card-head"><h2>Kelas / Halaqah, Jenjang &amp; Kewajiban Semester</h2>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-outline btn-sm" id="btn-switch-sem">Ganti Semester Otomatis</button>' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-add-kls">+ Tambah Kelas</button>' +
            '</div>' +
          '</div>' +
          '<div class="table-wrap"><table><thead><tr><th>Nama Kelas</th><th>Jenjang</th><th>Semester</th><th>Kewajiban Juz / Surah</th><th>Kapasitas</th><th>Aksi</th></tr></thead><tbody>' +
            classes.map(function (c) {
              var sA = window.QURAN_SURAHS.find(function (x) { return x.no === Number(c.wajib_surah_awal || 78); });
              var sB = window.QURAN_SURAHS.find(function (x) { return x.no === Number(c.wajib_surah_akhir || 114); });
              return '<tr><td><strong>' + esc(c.nama_kelas) + '</strong></td><td><span class="badge badge-gold">' + esc(c.jenjang || '-') + '</span></td><td>' + esc(c.semester || '-') + '</td>' +
                '<td>Juz ' + (c.wajib_juz_awal || 30) + '–' + (c.wajib_juz_akhir || 30) + ' (' + esc(sA ? sA.nama : 'An-Naba') + ' s.d. ' + esc(sB ? sB.nama : 'An-Nas') + ')</td>' +
                '<td>' + c.kapasitas + ' Santri</td>' +
                '<td><button type="button" class="btn btn-outline btn-sm" data-edit-kls="' + esc(c.id) + '">Edit</button> <button type="button" class="btn btn-outline-danger btn-sm" data-del-kls="' + esc(c.id) + '">Hapus</button></td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>';
    } else if (state.manajemenTab === 'reset') {
      tabBody =
        '<div class="card">' +
          '<div class="card-head"><h2>Permintaan Reset Kata Sandi &amp; Lupa Akses</h2><span class="badge ' + (pendingReset ? 'badge-red' : 'badge-emerald') + '">' + pendingReset + ' Menunggu</span></div>' +
          '<div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Pemohon</th><th>Peran</th><th>Email / Kode</th><th>No. WA</th><th>Catatan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
            (resetList.length ? resetList.map(function (rq) {
              var isWait = String(rq.status || '').toUpperCase() === 'MENUNGGU';
              return '<tr><td>' + esc(String(rq.waktu || '').slice(0, 16).replace('T', ' ')) + '</td>' +
                '<td><strong>' + esc(rq.nama) + '</strong></td>' +
                '<td>' + esc(rq.role_diminta || '-') + '</td>' +
                '<td><code>' + esc(rq.identifier || '-') + '</code></td>' +
                '<td>' + esc(rq.no_hp || '-') + '</td>' +
                '<td>' + esc(rq.catatan || '-') + '</td>' +
                '<td><span class="badge ' + (isWait ? 'badge-amber' : 'badge-emerald') + '">' + esc(rq.status) + '</span></td>' +
                '<td><div style="display:flex;gap:6px;flex-wrap:wrap">' + (isWait
                  ? '<button type="button" class="btn btn-primary btn-sm" data-resolve-rst="' + esc(rq.id) + '">Reset Sandi</button>'
                  : '<span class="text-muted" style="font-size:11.5px;align-self:center">Oleh ' + esc(rq.ditangani_oleh || 'Admin') + '</span>') +
                  '<button type="button" class="btn btn-outline-danger btn-sm" data-del-rst="' + esc(rq.id) + '">Hapus</button></div></td></tr>';
            }).join('') : '<tr><td colspan="8" style="text-align:center">Belum ada permintaan reset kata sandi dari pengguna.</td></tr>') +
          '</tbody></table></div>' +
        '</div>';
    } else {
      tabBody =
        '<div class="card">' +
          '<div class="card-head"><h2>Data Santri &amp; Import Massal</h2><div style="display:flex;gap:8px"><button type="button" class="btn btn-outline btn-sm" id="btn-bulk-snt">Import CSV / Excel</button><button type="button" class="btn btn-primary btn-sm" id="btn-add-snt">+ Tambah Santri</button></div></div>' +
          '<div class="table-wrap"><table><thead><tr><th>Nama Santri</th><th>Jenjang</th><th>Kelas</th><th>Kode Login Ortu/Anak</th><th>No. WA Ortu</th><th>Aksi</th></tr></thead><tbody>' +
            santriList.map(function (s) {
              return '<tr><td><strong>' + esc(s.nama) + '</strong></td><td>' + esc(s.jenjang || '-') + '</td><td>' + esc(classNameMap[s.kelas_ids] || s.kelas_ids) + '</td><td><code>' + esc(s.kode_unik) + '</code></td><td>' + esc(s.no_wa_ortu || '-') + '</td><td><button type="button" class="btn btn-outline-danger btn-sm" data-del-usr="' + esc(s.id) + '">Hapus</button></td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>';
    }

    root.innerHTML =
      '<div class="page-header">' +
        '<div><h1>Pengajar, Kelas &amp; Santri</h1><p>Buat akun Ustadz/Ustadzah beserta kelas ajar 1 semester, atur jenjang (TK/SD/SMP/SMA/Pesantren), dan kelola santri.</p></div>' +
      '</div>' +
      '<div class="pill-group" style="margin-bottom:18px">' +
        '<button type="button" class="filter-pill ' + (state.manajemenTab === 'pengajar' ? 'active' : '') + '" data-mtab="pengajar">1. Akun Pengajar &amp; Penugasan Kelas</button>' +
        '<button type="button" class="filter-pill ' + (state.manajemenTab === 'kelas' ? 'active' : '') + '" data-mtab="kelas">2. Kelas &amp; Jenjang</button>' +
        '<button type="button" class="filter-pill ' + (state.manajemenTab === 'santri' ? 'active' : '') + '" data-mtab="santri">3. Santri &amp; Import Massal</button>' +
        '<button type="button" class="filter-pill ' + (state.manajemenTab === 'reset' ? 'active' : '') + '" data-mtab="reset">4. Permintaan Reset Sandi' + (pendingReset ? ' (' + pendingReset + ')' : '') + '</button>' +
      '</div>' + tabBody;

    $$('[data-mtab]').forEach(function (b) { b.addEventListener('click', function () { state.manajemenTab = b.getAttribute('data-mtab'); renderManajemenPage(); }); });

    $$('[data-resolve-rst]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var rq = resetList.find(function (x) { return x.id === btn.getAttribute('data-resolve-rst'); });
        if (!rq) return;
        openModal('Atur Ulang Kata Sandi (' + esc(rq.nama) + ')',
          '<form id="form-rst-resolve" class="form-stack">' +
            '<div class="card" style="background:var(--surface-alt);padding:12px;font-size:13px">' +
              '<strong>Pemohon:</strong> ' + esc(rq.nama) + ' (' + esc(rq.role_diminta || '-') + ')<br/>' +
              '<strong>Identifier:</strong> <code>' + esc(rq.identifier || '-') + '</code> &bull; <strong>WA:</strong> ' + esc(rq.no_hp || '-') + '<br/>' +
              '<strong>Catatan:</strong> ' + esc(rq.catatan || '-') +
            '</div>' +
            '<div class="field-group"><label>Kata Sandi Baru untuk Akun Ini</label><input class="input" id="rst-new-pass" placeholder="Kosongkan untuk sandi acak otomatis (Contoh: iqra4821)" /></div>' +
            '<button type="submit" class="btn btn-primary w-full">Tetapkan Sandi &amp; Selesaikan Permintaan</button>' +
          '</form>'
        );
        $('#form-rst-resolve').addEventListener('submit', async function (e) {
          e.preventDefault();
          var r = await window.IQRA_API.T('auth.resetResolve', {
            id: rq.id,
            new_password: $('#rst-new-pass').value.trim()
          }, { sesudah: [['auth.resetList', {}], ['auth.boot', {}]] });
          if (r.success) {
            var info = r.data || {};
            closeModal();
            openModal('Sandi Baru Ditetapkan',
              '<div class="form-stack">' +
                '<p style="margin:0">' + (info.user_found
                  ? 'Kata sandi untuk <strong>' + esc(info.identifier) + '</strong> telah diperbarui:'
                  : 'Permintaan ditandai selesai. (Catatan: akun dengan identifier tersebut tidak cocok otomatis, berikan sandi ini atau cek kode unik di daftar pengguna):') + '</p>' +
                '<div class="card" style="background:var(--surface-alt);text-align:center;padding:14px"><strong style="font-size:20px;letter-spacing:0.06em"><code>' + esc(info.temp_password) + '</code></strong></div>' +
                '<p class="text-muted" style="margin:0;font-size:12.5px">Silakan kirimkan sandi sementara ini kepada pemohon melalui WhatsApp (' + esc(rq.no_hp || '-') + '). Pemohon dapat menggantinya setelah berhasil masuk.</p>' +
                '<button type="button" class="btn btn-primary w-full" id="btn-rst-done">Tutup</button>' +
              '</div>'
            );
            $('#btn-rst-done').addEventListener('click', function () { closeModal(); renderManajemenPage(); });
            if (r.sesudah && r.sesudah[1] && r.sesudah[1].ok) {
              window.IQRA_API.saveBootCache(r.sesudah[1].data);
              applyShellBoot(r.sesudah[1].data);
            }
          } else {
            toast(r.message || 'Gagal memproses reset sandi.', 'error');
          }
        });
      });
    });

    $$('[data-del-rst]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var r = await window.IQRA_API.T('auth.resetDelete', { id: btn.getAttribute('data-del-rst') }, { sesudah: [['auth.resetList', {}], ['auth.boot', {}]] });
        if (r.success) {
          if (r.sesudah && r.sesudah[1] && r.sesudah[1].ok) {
            window.IQRA_API.saveBootCache(r.sesudah[1].data);
            applyShellBoot(r.sesudah[1].data);
          }
          toast('Permintaan reset dihapus.', 'info');
          renderManajemenPage();
        } else {
          toast(r.message || 'Gagal menghapus permintaan.', 'error');
        }
      });
    });

    function openPengajarModal(editObj) {
      var assigned = editObj ? String(editObj.kelas_ids || '').split(',').map(function (s) { return s.trim(); }) : [];
      var autoKodePgj = editObj ? (editObj.kode_unik || generateClientKode('UST', editObj.nama, editObj.tanggal_lahir)) : generateClientKode('UST', '', '');
      openModal(editObj ? 'Edit Akun Pengajar' : 'Buat Akun Pengajar & Kelas Ajar',
        '<form id="form-pgj" class="form-stack">' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Nama Lengkap &amp; Gelar</label><input class="input" id="pg-nama" required value="' + esc(editObj ? editObj.nama : '') + '" placeholder="Ustadz Ahmad Fauzi, Lc." /></div>' +
            '<div class="field-group"><label>Jabatan</label><input class="input" id="pg-jab" value="' + esc(editObj ? editObj.jabatan : 'Pengajar Tahfidz') + '" /></div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Tanggal Lahir (Opsional — untuk Kode Unik)</label><input type="date" class="input" id="pg-tgllahir" value="' + esc(editObj ? (editObj.tanggal_lahir || '') : '') + '" /></div>' +
            '<div class="field-group"><label>Kode Unik Login Pengajar (Inisial + Tgl/Tahun)</label>' +
              '<div style="display:flex;gap:8px">' +
                '<input class="input" id="pg-kode" value="' + esc(autoKodePgj) + '" ' + (editObj ? 'readonly' : '') + ' required style="font-family:monospace;font-weight:700" />' +
                (!editObj ? '<button type="button" class="btn btn-outline btn-sm" id="btn-pg-regen">Dari Nama</button>' : '') +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Email Login</label><input type="email" class="input" id="pg-email" value="' + esc(editObj ? editObj.email : '') + '" /></div>' +
            '<div class="field-group"><label>Kata Sandi (untuk login email)</label><input type="password" class="input" id="pg-pass" placeholder="Opsional jika pakai kode unik" /></div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Jenjang</label><select class="select" id="pg-jenjang">' + JENJANG_OPTS.map(function (j) { return '<option ' + (editObj && editObj.jenjang === j ? 'selected' : '') + '>' + j + '</option>'; }).join('') + '</select></div>' +
            '<div class="field-group"><label>Sanad / Kualifikasi</label><input class="input" id="pg-sanad" value="' + esc(editObj ? editObj.catatan_profil : 'Hafizh 30 Juz') + '" /></div>' +
          '</div>' +
          '<div class="field-group"><label>Foto Profil (Tampil di Landing Page Asatidz)</label><input type="file" id="pg-foto" accept="image/*" class="input" /></div>' +
          '<label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">' +
            '<input type="checkbox" id="pg-tampil-landing" ' + (!editObj || String(editObj.tampil_landing || 'TRUE').toUpperCase() !== 'FALSE' ? 'checked' : '') + ' /> Tampilkan di Landing Page (Pimpinan &amp; Jajaran Asatidz)' +
          '</label>' +
          '<div class="field-group"><label>Pilih Kelas yang Diampu (1 Semester)</label>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px;padding:10px;border:1px solid var(--border);border-radius:8px">' +
              classes.map(function (c) {
                var chk = assigned.indexOf(c.id) !== -1 ? 'checked' : '';
                return '<label style="display:flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" name="pg_kelas" value="' + esc(c.id) + '" ' + chk + ' /> ' + esc(c.nama_kelas) + '</label>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<button type="submit" class="btn btn-primary w-full">Simpan Akun Pengajar</button>' +
        '</form>'
      );
      if ($('#btn-pg-regen')) {
        var pgKodeManual = false;
        $('#pg-kode').addEventListener('input', function () { pgKodeManual = true; });
        var refreshPgKode = function () {
          if (pgKodeManual) return;
          $('#pg-kode').value = generateClientKode('UST', $('#pg-nama').value, $('#pg-tgllahir') ? $('#pg-tgllahir').value : '');
        };
        $('#pg-nama').addEventListener('input', refreshPgKode);
        if ($('#pg-tgllahir')) $('#pg-tgllahir').addEventListener('change', refreshPgKode);
        $('#btn-pg-regen').addEventListener('click', function () {
          pgKodeManual = false;
          refreshPgKode();
        });
      }
      var fotoData = editObj ? (editObj.foto_url || '') : '';
      $('#pg-foto').addEventListener('change', async function (e) {
        if (e.target.files[0]) fotoData = await readAndCompressImage(e.target.files[0], 600, 0.8);
      });
      $('#form-pgj').addEventListener('submit', async function (e) {
        e.preventDefault();
        var selKelas = $$('input[name="pg_kelas"]:checked').map(function (c) { return c.value; }).join(',');
        var finalFoto = fotoData && fotoData.indexOf('data:') === 0 && window.IQRA_API.isLiveMode()
          ? await persistMediaFile(fotoData, 'logo', 'asatidz_' + Date.now() + '.jpg') : fotoData;
        var kodeInput = $('#pg-kode') ? $('#pg-kode').value.trim() : '';
        var r = await window.IQRA_API.T('users.save', {
          id: editObj ? editObj.id : undefined, role: 'PENGAJAR',
          nama: $('#pg-nama').value, jabatan: $('#pg-jab').value, email: $('#pg-email').value,
          tanggal_lahir: $('#pg-tgllahir') ? $('#pg-tgllahir').value : '',
          kode_unik: editObj ? undefined : kodeInput,
          password: $('#pg-pass').value, jenjang: $('#pg-jenjang').value,
          catatan_profil: $('#pg-sanad').value, kelas_ids: selKelas, foto_url: finalFoto,
          tampil_landing: $('#pg-tampil-landing') && $('#pg-tampil-landing').checked ? 'TRUE' : 'FALSE'
        }, { sesudah: [['users.list', {}], ['landing.public', {}]] });
        if (r.success) {
          var finalKode = (r.data && r.data.kode_unik) || (editObj && editObj.kode_unik) || kodeInput;
          toast('Akun pengajar tersimpan. Kode Login: ' + finalKode, 'success');
          closeModal();
          renderManajemenPage();
        }
        else toast(r.message, 'error');
      });
    }

    if ($('#btn-add-pgj')) $('#btn-add-pgj').addEventListener('click', function () { openPengajarModal(null); });
    $$('[data-toggle-landing-pgj]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var obj = users.find(function (u) { return u.id === b.getAttribute('data-toggle-landing-pgj'); });
        if (!obj) return;
        var nextVal = String(obj.tampil_landing || 'TRUE').toUpperCase() === 'FALSE' ? 'TRUE' : 'FALSE';
        var r = await window.IQRA_API.T('users.save', {
          id: obj.id, role: obj.role, nama: obj.nama, email: obj.email,
          kelas_ids: obj.kelas_ids, jenjang: obj.jenjang, no_wa_ortu: obj.no_wa_ortu,
          jabatan: obj.jabatan, catatan_profil: obj.catatan_profil, aktif: obj.aktif || 'TRUE',
          tampil_landing: nextVal
        }, { sesudah: [['users.list', {}], ['landing.public', {}]] });
        if (r.success) {
          toast(nextVal === 'TRUE' ? (obj.nama + ' ditampilkan di Landing Page.') : (obj.nama + ' disembunyikan dari Landing Page.'), 'success');
          renderManajemenPage();
        } else {
          toast(r.message || 'Gagal mengubah tampilan Landing Page.', 'error');
        }
      });
    });
    $$('[data-edit-pgj]').forEach(function (b) {
      b.addEventListener('click', function () {
        var obj = users.find(function (u) { return u.id === b.getAttribute('data-edit-pgj'); });
        if (obj) openPengajarModal(obj);
      });
    });

    function openKelasModal(editKls) {
      var surahOpt = function (selNo) {
        return window.QURAN_SURAHS.map(function (s) {
          return '<option value="' + s.no + '" ' + (s.no === Number(selNo) ? 'selected' : '') + '>' + s.no + '. ' + esc(s.nama) + ' (Juz ' + s.juz + ')</option>';
        }).join('');
      };
      var parsedTerm = parseSemesterField(editKls ? editKls.semester : '');
      openModal(editKls ? 'Edit Kelas & Kewajiban Semester' : 'Tambah Kelas / Halaqah Baru',
        '<form id="form-kls" class="form-stack">' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Nama Kelas / Halaqah</label><input class="input" id="kl-nama" required value="' + esc(editKls ? editKls.nama_kelas : '') + '" placeholder="Contoh: Halaqah Abu Bakar (5 SD)" /></div>' +
            '<div class="field-group"><label>Pilih Jenjang</label><select class="select" id="kl-jenjang">' + JENJANG_OPTS.map(function (j) { return '<option ' + (editKls && editKls.jenjang === j ? 'selected' : '') + '>' + j + '</option>'; }).join('') + '</select></div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Semester</label><select class="select" id="kl-sem"><option value="Ganjil" ' + (parsedTerm.sem === 'Ganjil' ? 'selected' : '') + '>Ganjil</option><option value="Genap" ' + (parsedTerm.sem === 'Genap' ? 'selected' : '') + '>Genap</option></select></div>' +
            '<div class="field-group"><label>Tahun Ajaran</label><input class="input" id="kl-ta" value="' + esc(parsedTerm.ta) + '" placeholder="2026/2027" required pattern="\\d{4}/\\d{4}" /></div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Kapasitas Santri</label><input type="number" class="input" id="kl-kap" value="' + (editKls ? editKls.kapasitas : 20) + '" /></div>' +
            '<div class="field-group"><label>Target Juz Program</label><input type="number" min="1" max="30" class="input" id="kl-juz" value="' + (editKls ? editKls.target_juz : 5) + '" /><small class="text-muted" style="font-size:11px">Total target juz hafalan untuk program kelas ini (misal 3 atau 30 juz), berbeda dengan kewajiban per 1 semester di bawah.</small></div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Kewajiban Semester: Dari Juz</label><input type="number" min="1" max="30" class="input" id="kl-j1" value="' + (editKls ? (editKls.wajib_juz_awal || 30) : 30) + '" /></div>' +
            '<div class="field-group"><label>Sampai Juz</label><input type="number" min="1" max="30" class="input" id="kl-j2" value="' + (editKls ? (editKls.wajib_juz_akhir || 30) : 30) + '" /></div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Kewajiban Surah Awal (Rapor)</label><select class="select" id="kl-s1">' + surahOpt(editKls ? (editKls.wajib_surah_awal || 78) : 78) + '</select></div>' +
            '<div class="field-group"><label>Kewajiban Surah Akhir (Rapor)</label><select class="select" id="kl-s2">' + surahOpt(editKls ? (editKls.wajib_surah_akhir || 114) : 114) + '</select></div>' +
          '</div>' +
          '<button type="submit" class="btn btn-primary w-full">Simpan Kelas &amp; Kewajiban Semester</button>' +
        '</form>'
      );
      $('#form-kls').addEventListener('submit', async function (e) {
        e.preventDefault();
        var semLabel = ($('#kl-sem').value || 'Ganjil') + ' ' + ($('#kl-ta').value.trim() || getDefaultAcademicTerm().tahunAjaran);
        var r = await window.IQRA_API.T('kelas.save', {
          id: editKls ? editKls.id : undefined,
          nama_kelas: $('#kl-nama').value, jenjang: $('#kl-jenjang').value, semester: semLabel,
          kapasitas: $('#kl-kap').value, target_juz: $('#kl-juz').value,
          wajib_juz_awal: $('#kl-j1').value, wajib_juz_akhir: $('#kl-j2').value,
          wajib_surah_awal: $('#kl-s1').value, wajib_surah_akhir: $('#kl-s2').value
        }, { sesudah: [['kelas.list', {}]] });
        if (r.success) { toast('Kelas & kewajiban semester tersimpan.', 'success'); closeModal(); renderManajemenPage(); }
      });
    }

    if ($('#btn-switch-sem')) {
      $('#btn-switch-sem').addEventListener('click', function () {
        var firstSem = parseSemesterField(classes[0] ? classes[0].semester : '');
        var defTerm = getDefaultAcademicTerm();
        var nextSem = firstSem.sem === 'Ganjil' ? 'Genap' : 'Ganjil';
        openModal('Ganti Semester & Tahun Ajaran Otomatis',
          '<form id="form-switch-sem" class="form-stack">' +
            '<p class="text-muted" style="margin:0;font-size:13px">Ubah status semester dan tahun ajaran untuk <strong>seluruh ' + classes.length + ' kelas</strong> sekaligus dengan 1 klik saat pergantian semester tiba.</p>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Semester Aktif Baru</label><select class="select" id="sw-sem"><option value="Ganjil" ' + (nextSem === 'Ganjil' ? 'selected' : '') + '>Ganjil</option><option value="Genap" ' + (nextSem === 'Genap' ? 'selected' : '') + '>Genap</option></select></div>' +
              '<div class="field-group"><label>Tahun Ajaran</label><input class="input" id="sw-ta" value="' + esc(firstSem.ta || defTerm.tahunAjaran) + '" placeholder="2026/2027" required pattern="\\d{4}/\\d{4}" /></div>' +
            '</div>' +
            '<button type="submit" class="btn btn-primary w-full">Terapkan ke Semua Kelas Sekarang</button>' +
          '</form>'
        );
        $('#form-switch-sem').addEventListener('submit', async function (e) {
          e.preventDefault();
          var r = await window.IQRA_API.T('kelas.switchSemester', {
            semester: $('#sw-sem').value,
            tahun_ajaran: $('#sw-ta').value.trim()
          }, { sesudah: [['kelas.list', {}]] });
          if (r.success) {
            toast('Seluruh kelas (' + (r.data ? r.data.updatedCount : classes.length) + ') berhasil dipindahkan ke Semester ' + (r.data ? r.data.semester : '') + '!', 'success');
            closeModal();
            renderManajemenPage();
          } else {
            toast(r.message || 'Gagal mengganti semester.', 'error');
          }
        });
      });
    }

    if ($('#btn-add-kls')) $('#btn-add-kls').addEventListener('click', function () { openKelasModal(null); });
    $$('[data-edit-kls]').forEach(function (b) {
      b.addEventListener('click', function () {
        var obj = classes.find(function (c) { return c.id === b.getAttribute('data-edit-kls'); });
        if (obj) openKelasModal(obj);
      });
    });

    if ($('#btn-add-snt')) {
      $('#btn-add-snt').addEventListener('click', function () {
        var initSntKode = generateClientKode('SNT', '', '');
        openModal('Tambah Santri (Kode Akses Bersama Anak & Ortu)',
          '<form id="form-snt" class="form-stack">' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Nama Lengkap Santri</label><input class="input" id="sn-nama" required placeholder="Contoh: Muhammad Al-Fatih" /></div>' +
              '<div class="field-group"><label>Tanggal Lahir (Opsional — untuk Kode Unik)</label><input type="date" class="input" id="sn-tgllahir" /></div>' +
            '</div>' +
            '<div class="field-group"><label>Kode Unik Login Anak &amp; Orang Tua (Inisial Nama + Tgl/Tahun)</label>' +
              '<div style="display:flex;gap:8px"><input class="input" id="sn-kode" value="' + esc(initSntKode) + '" required style="font-family:monospace;font-weight:700" /><button type="button" class="btn btn-outline btn-sm" id="btn-sn-regen">Dari Nama</button></div>' +
            '</div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Jenjang</label><select class="select" id="sn-jenjang">' + JENJANG_OPTS.map(function (j) { return '<option>' + j + '</option>'; }).join('') + '</select></div>' +
              '<div class="field-group"><label>Kelas / Halaqah</label><select class="select" id="sn-kls">' + classes.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nama_kelas) + '</option>'; }).join('') + '</select></div>' +
            '</div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Email Login (Opsional)</label><input type="email" class="input" id="sn-email" /></div>' +
              '<div class="field-group"><label>No. WA Orang Tua (Fonnte)</label><input class="input" id="sn-wa" placeholder="62812..." /></div>' +
            '</div>' +
            '<button type="submit" class="btn btn-primary w-full">Simpan &amp; Terbitkan Kode Unik</button>' +
          '</form>'
        );
        var snKodeManual = false;
        $('#sn-kode').addEventListener('input', function () { snKodeManual = true; });
        var refreshSnKode = function () {
          if (snKodeManual) return;
          $('#sn-kode').value = generateClientKode('SNT', $('#sn-nama').value, $('#sn-tgllahir').value);
        };
        $('#sn-nama').addEventListener('input', refreshSnKode);
        $('#sn-tgllahir').addEventListener('change', refreshSnKode);
        $('#btn-sn-regen').addEventListener('click', function () { snKodeManual = false; refreshSnKode(); });
        $('#form-snt').addEventListener('submit', async function (e) {
          e.preventDefault();
          var r = await window.IQRA_API.T('users.save', {
            role: 'SANTRI_ORANG_TUA', nama: $('#sn-nama').value, jenjang: $('#sn-jenjang').value,
            tanggal_lahir: $('#sn-tgllahir').value,
            kode_unik: $('#sn-kode').value.trim(),
            kelas_ids: $('#sn-kls').value, email: $('#sn-email').value, no_wa_ortu: $('#sn-wa').value
          }, { sesudah: [['users.list', {}]] });
          if (r.success) { toast('Santri ditambahkan! Kode Login: ' + r.data.kode_unik, 'success'); closeModal(); renderManajemenPage(); }
          else toast(r.message || 'Gagal menambahkan santri.', 'error');
        });
      });
    }

    if ($('#btn-bulk-snt')) {
      $('#btn-bulk-snt').addEventListener('click', function () {
        openModal('Import Massal CSV / Excel',
          '<div class="form-stack">' +
            '<p class="text-muted" style="margin:0">Kolom file: <strong>nama, role, email, jenjang, no_wa_ortu</strong>. Kode unik login dibuat otomatis.</p>' +
            '<div class="field-group"><label>Kelas Default</label><select class="select" id="imp-kls">' + classes.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nama_kelas) + '</option>'; }).join('') + '</select></div>' +
            '<input type="file" id="imp-file" accept=".csv,.xlsx,.xls" class="input" />' +
            '<button type="button" class="btn btn-primary" id="btn-run-imp">Proses Import</button>' +
          '</div>'
        );
        $('#btn-run-imp').addEventListener('click', function () {
          var f = $('#imp-file').files[0];
          if (!f) { toast('Pilih file terlebih dahulu.', 'warning'); return; }
          var fr = new FileReader();
          fr.onload = async function (ev) {
            var wb = XLSX.read(ev.target.result, { type: 'binary' });
            var rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]).map(function (r) {
              return { nama: r.nama || r.Nama, role: r.role || 'SANTRI_ORANG_TUA', email: r.email || '', jenjang: r.jenjang || '', kelas_ids: r.kelas_ids || $('#imp-kls').value, no_wa_ortu: r.no_wa_ortu || '' };
            });
            var res = await window.IQRA_API.T('users.bulkImport', { rows: rows }, { sesudah: [['users.list', {}]] });
            if (res.success) { toast(res.data.count + ' pengguna berhasil diimpor.', 'success'); closeModal(); renderManajemenPage(); }
          };
          fr.readAsBinaryString(f);
        });
      });
    }

    $$('[data-del-usr]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var r = await window.IQRA_API.T('users.delete', { id: b.getAttribute('data-del-usr') }, { sesudah: [['users.list', {}]] });
        if (r.success) { toast('Akun dihapus.', 'info'); renderManajemenPage(); }
      });
    });
    $$('[data-del-kls]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var r = await window.IQRA_API.T('kelas.delete', { id: b.getAttribute('data-del-kls') }, { sesudah: [['kelas.list', {}]] });
        if (r.success) { toast('Kelas dihapus.', 'info'); renderManajemenPage(); }
      });
    });
  }

  // =========================================================================
  // PAGE: SETORAN (SMART MUSHAF, PENILAIAN HARIAN) + MODE UJIAN MINI-GAME
  // =========================================================================
  async function renderSetoranPage() {
    if (state.examTimerId) { clearInterval(state.examTimerId); state.examTimerId = null; }
    var root = $('#app-content');
    var dirRes = await window.IQRA_API.Q('santri.dir', {});
    var uRes = await window.IQRA_API.Q('ujian.getActive', {}, { paksa: true });
    var activeUjian = uRes.success ? uRes.data : null;

    var santriList = (dirRes.success ? dirRes.data.santri : []).filter(function (s) { return s.unlocked; });
    var classes = (dirRes.success ? dirRes.data.classes : []).filter(function (c) { return c.unlocked; });
    var defClass = classes[0] || { wajib_juz_awal: 30, wajib_juz_akhir: 30, wajib_surah_awal: 78, wajib_surah_akhir: 114 };

    var juzOpts = '';
    for (var jn = 1; jn <= 30; jn++) {
      juzOpts += '<option value="' + jn + '" ' + (jn === Number(defClass.wajib_juz_awal || 30) ? 'selected' : '') + '>Juz ' + jn + '</option>';
    }

    var surahOptsByNo = function (selNo) {
      return window.QURAN_SURAHS.map(function (s) {
        return '<option value="' + s.no + '" ' + (s.no === Number(selNo) ? 'selected' : '') + '>' + s.no + '. ' + esc(s.nama) + ' (Juz ' + s.juz + ')</option>';
      }).join('');
    };

    if (state.setoranTab === 'peer') state.setoranTab = 'harian';
    var isUjian = state.setoranTab === 'ujian';
    var isPenilaian = state.setoranTab === 'penilaian';
    var hasLiveExam = Boolean(activeUjian && activeUjian.aktif === 'TRUE' && Number(activeUjian.akhir_ms || 0) > Date.now());
    var scopeJ1 = Number((activeUjian && activeUjian.juz_awal) ? activeUjian.juz_awal : (state.ujiJuzAwal || defClass.wajib_juz_awal || 30));
    var scopeJ2 = Number((activeUjian && activeUjian.juz_akhir) ? activeUjian.juz_akhir : (state.ujiJuzAkhir || defClass.wajib_juz_akhir || 30));
    var scopeS1 = Number((activeUjian && activeUjian.surah_awal) ? activeUjian.surah_awal : (state.ujiSurahAwal || defClass.wajib_surah_awal || 78));
    var scopeS2 = Number((activeUjian && activeUjian.surah_akhir) ? activeUjian.surah_akhir : (state.ujiSurahAkhir || defClass.wajib_surah_akhir || 114));

    var mushafCenterHtml =
      '<div class="mushaf-center-col">' +
        '<div class="mushaf-pedoman-box" id="mushaf-pedoman-box" style="--mushaf-font-size:' + (state.mushafFontSize || 24) + 'px">' +
          '<div class="mushaf-pedoman-head">' +
            '<div><strong style="font-size:13.5px;display:block">Pedoman Mushaf Al-Qur\'an</strong><small class="text-muted" style="font-size:11px">Rasm Utsmani &bull; Sinkron Otomatis</small></div>' +
            '<div class="mushaf-controls">' +
              '<button type="button" class="mushaf-size-btn ' + (state.mushafViewMode !== 'ayat' ? 'active' : '') + '" id="mushaf-view-mode" title="Ganti tampilan Mushaf atau Kartu Ayat">' + (state.mushafViewMode !== 'ayat' ? 'Mode Mushaf' : 'Per Ayat') + '</button>' +
              '<button type="button" class="mushaf-size-btn" id="mushaf-font-dec" title="Perkecil huruf Arab">A-</button>' +
              '<button type="button" class="mushaf-size-btn" id="mushaf-font-inc" title="Perbesar huruf Arab">A+</button>' +
              '<label style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;color:var(--text-muted);cursor:pointer"><input type="checkbox" id="mushaf-show-id" ' + (state.mushafShowId ? 'checked' : '') + ' /> Terjemah</label>' +
              '<button type="button" class="mushaf-size-btn" id="mushaf-toggle-vis" title="Sembunyikan atau tampilkan ayat">Lipat</button>' +
            '</div>' +
          '</div>' +
          '<div id="mushaf-pedoman-body" class="text-muted" style="font-size:12px">Memuat ayat pedoman...</div>' +
        '</div>' +
      '</div>';

    var rightPanelHtml = isUjian ? (
      '<div class="dash-col">' +
        '<div class="predicate-live-box"><span class="badge badge-gold">Predikat Otomatis Ujian</span><div class="predicate-score-big" id="live-score">0</div><strong id="live-pred">Belum Dinilai</strong><p id="live-ket" style="margin:4px 0 0;font-size:12px;color:#cbd5e1">Masukkan skor penilaian (0–100) untuk menghitung predikat</p></div>' +
        '<div class="card form-stack">' +
          '<div class="card-head"><h2>Countdown Ujian</h2>' +
            '<span id="uj-status-badge" class="badge ' + (hasLiveExam ? 'badge-emerald' : 'badge-amber') + '">' + (hasLiveExam ? 'Countdown Aktif' : 'Siap Diatur') + '</span>' +
          '</div>' +
          '<div class="timer-display" id="exam-timer">15:00</div>' +
          '<div class="field-group"><label>Pilih Cepat Durasi Ujian (Menit)</label>' +
            '<div class="pill-group" id="uj-preset-pills">' +
              [5, 10, 15, 20, 30, 45, 60].map(function (m) {
                var act = Number(activeUjian ? activeUjian.durasi_menit : 15) === m;
                return '<button type="button" class="filter-pill ' + (act ? 'active' : '') + '" data-uj-min="' + m + '">' + m + ' mnt</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Target Sinkron Santri</label><select class="select" id="uj-target"><option value="ALL">Semua Kelas Diampu</option>' +
              santriList.map(function (s) { return '<option value="' + esc(s.id) + '" ' + (activeUjian && activeUjian.santri_id === s.id ? 'selected' : '') + '>' + esc(s.nama) + '</option>'; }).join('') +
            '</select></div>' +
            '<div class="field-group"><label>Durasi Kustom (Menit)</label><input type="number" min="1" max="180" class="input" id="uj-durasi" value="' + (activeUjian ? activeUjian.durasi_menit : 15) + '" /></div>' +
          '</div>' +
          '<p class="text-muted" style="margin:0;font-size:12px">Cakupan Juz &amp; Surah ujian mengikuti pengaturan di Form Penilaian Ujian (sebelah kiri) saat Countdown diaktifkan.</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-uj-start">Aktifkan &amp; Mulai Hitung Mundur</button>' +
            '<button type="button" class="btn btn-outline-danger btn-sm" id="btn-uj-stop">Nonaktifkan Countdown</button>' +
          '</div>' +
        '</div>' +
        '<div class="card form-stack">' +
          '<div class="card-head"><h2>Mini-Game Pilih Angka Soal Acak</h2><button type="button" class="btn btn-outline btn-sm" id="btn-mg-shuffle">Acak Ulang Angka</button></div>' +
          '<div class="pill-group" id="mg-mode-pills">' +
            '<button type="button" class="filter-pill ' + (state.mgMode !== 'all' ? 'active' : '') + '" data-mg-mode="scope">Acak Sesuai Cakupan Ujian</button>' +
            '<button type="button" class="filter-pill ' + (state.mgMode === 'all' ? 'active' : '') + '" data-mg-mode="all">Acak Bebas (30 Juz)</button>' +
          '</div>' +
          '<div id="mg-guide-banner" style="padding:10px 12px;border-radius:8px;background:rgba(200,162,83,0.14);border:1px solid rgba(200,162,83,0.45);font-size:12.5px;color:var(--text)"></div>' +
          '<div id="mg-grid" class="minigame-grid"></div>' +
          '<div id="mg-picked-box" class="hidden" style="background:var(--surface-alt);padding:10px 12px;border-radius:8px;border:1px solid var(--border)"></div>' +
        '</div>' +
      '</div>'
    ) : (
      '<div class="dash-col">' +
        '<div class="predicate-live-box"><span class="badge badge-gold">Predikat Otomatis</span><div class="predicate-score-big" id="live-score">0</div><strong id="live-pred">Belum Dinilai</strong><p id="live-ket" style="margin:4px 0 0;font-size:12px;color:#cbd5e1">Masukkan skor penilaian (0–100) untuk menghitung predikat</p></div>' +
        '<div class="card"><div class="card-head"><h2>Timer Setoran</h2></div><div class="timer-display" id="exam-timer">00:00</div>' +
          '<div style="display:flex;gap:8px;margin-bottom:14px"><button type="button" class="btn btn-primary btn-sm" id="t-start">Mulai</button><button type="button" class="btn btn-outline btn-sm" id="t-pause">Jeda</button><button type="button" class="btn btn-ghost btn-sm" id="t-reset">Reset</button></div>' +
          '<div style="display:flex;gap:6px"><button type="button" class="btn btn-outline btn-sm" id="btn-rand-ayat">Cuplikan Acak</button></div>' +
          '<div class="verse-prompt-box" id="exam-prompt" dir="rtl" lang="ar">اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ</div>' +
        '</div>' +
      '</div>'
    );

    var santriOptsHtml = santriList.length
      ? santriList.map(function (s) { return '<option value="' + esc(s.id) + '" ' + (s.id === state.selectedSantriId ? 'selected' : '') + '>' + esc(s.nama) + '</option>'; }).join('')
      : '<option value="">-- Belum ada data santri aktif --</option>';

    var leftFormHtml = isUjian ? (
      '<form id="form-setoran" class="card form-stack">' +
        '<div class="card-head"><h2>Form Penilaian Khusus Ujian Tahfidz</h2><span class="badge badge-emerald">Otomatis Masuk Rapor</span></div>' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label>Santri Peserta Ujian</label><select class="select" id="st-santri" required>' +
            santriOptsHtml +
          '</select></div>' +
          '<div class="field-group"><label>Jenis Ujian Resmi</label><select class="select" id="st-jenis">' +
            '<option selected>Tasmi\' / Ujian Juz</option>' +
            '<option>Ujian Semester</option>' +
            '<option>Ujian Akhir Program</option>' +
          '</select></div>' +
        '</div>' +
        '<div class="card" style="background:var(--surface-alt);padding:12px">' +
          '<strong style="display:block;font-size:12.5px;margin-bottom:8px;color:var(--accent)">1. Cakupan Materi Ujian (Tersinkron ke Mini-Game &amp; Santri)</strong>' +
          '<div class="form-grid-2" style="margin-bottom:8px">' +
            '<div class="field-group"><label>Dari Juz (1–30)</label><input type="number" min="1" max="30" class="input" id="uj-j1" value="' + scopeJ1 + '" /></div>' +
            '<div class="field-group"><label>Sampai Juz (1–30)</label><input type="number" min="1" max="30" class="input" id="uj-j2" value="' + scopeJ2 + '" /></div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Dari Surah</label><select class="select" id="uj-s1">' + surahOptsByNo(scopeS1) + '</select></div>' +
            '<div class="field-group"><label>Sampai Surah</label><select class="select" id="uj-s2">' + surahOptsByNo(scopeS2) + '</select></div>' +
          '</div>' +
        '</div>' +
        '<div class="form-grid-3">' +
          '<div class="field-group"><label>2. Surah yang Diuji (Soal Terpilih)</label><select class="select" id="uj-soal-surah"></select></div>' +
          '<div class="field-group"><label>Ayat Awal</label><input type="number" min="1" class="input" id="st-ayat-awal" value="1" required /></div>' +
          '<div class="field-group"><label>Ayat Akhir</label><input type="number" min="1" class="input" id="st-ayat-akhir" value="40" required /></div>' +
        '</div>' +
        '<div id="st-mushaf-hint" style="font-size:12px;padding:7px 10px;border-radius:8px;background:var(--surface-alt);border:1px solid var(--border);color:var(--text-muted)"></div>' +
        '<div class="form-grid-3">' +
          '<div class="field-group"><label>Jumlah Kesalahan / Lupa (-2 Poin)</label><input type="number" min="0" max="50" class="input st-score" id="uj-salah" value="0" /></div>' +
          '<div class="field-group"><label>Status Kelulusan Ujian</label><select class="select" id="st-status"><option>Sangat Lancar</option><option>Lancar</option><option>Perlu Muraja\'ah</option></select></div>' +
          '<div class="field-group"><label>Ayat / Maqra\' yang Diperbaiki</label><input class="input" id="st-err" placeholder="Misal: QS. An-Naba ayat 14" /></div>' +
        '</div>' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label>Kelancaran &amp; Hafalan (0-100)</label><input type="number" min="0" max="100" class="input st-score" id="st-nhaf" value="0" /></div>' +
          '<div class="field-group"><label>Tajwid &amp; Makhraj (0-100)</label><input type="number" min="0" max="100" class="input st-score" id="st-ntaj" value="0" /></div>' +
          '<div class="field-group"><label>Fashahah &amp; Waqaf (0-100)</label><input type="number" min="0" max="100" class="input st-score" id="st-nkel" value="0" /></div>' +
          '<div class="field-group"><label>Adab Majelis Ujian (0-100)</label><input type="number" min="0" max="100" class="input st-score" id="st-nadab" value="0" /></div>' +
        '</div>' +
        '<div class="field-group"><label>Catatan Penguji</label><textarea class="textarea" id="st-note" placeholder="Catatan evaluasi resmi penguji untuk Rapor Semester..."></textarea></div>' +
        '<label style="display:flex;align-items:center;gap:8px;font-size:13px"><input type="checkbox" id="st-wa" checked /> Antrekan hasil ujian ke WhatsApp Orang Tua (Fonnte)</label>' +
        '<button type="submit" class="btn btn-primary btn-lg">Simpan Nilai Ujian ke Rapor Semester</button>' +
      '</form>'
    ) : (
      '<form id="form-setoran" class="card form-stack">' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label>Pilih Santri</label><select class="select" id="st-santri" required>' +
            santriOptsHtml +
          '</select></div>' +
          '<div class="field-group"><label>Jenis Setoran</label><select class="select" id="st-jenis">' +
            '<option ' + (state.setoranTab === 'harian' ? 'selected' : '') + '>Ziyadah</option>' +
            '<option>Muroja\'ah</option>' +
            '<option ' + (isPenilaian ? 'selected' : '') + '>Penilaian Harian</option>' +
          '</select></div>' +
        '</div>' +
        '<div class="form-grid-3">' +
          '<div class="field-group"><label>1. Pilih Juz (1–30)</label><select class="select" id="st-juz">' + juzOpts + '</select></div>' +
          '<div class="field-group"><label>2. Surah Awal</label><select class="select" id="st-surah-awal"></select></div>' +
          '<div class="field-group"><label>Surah Akhir</label><select class="select" id="st-surah-akhir"></select></div>' +
        '</div>' +
        '<div id="st-mushaf-hint" style="font-size:12px;padding:7px 10px;border-radius:8px;background:var(--surface-alt);border:1px solid var(--border);color:var(--text-muted)"></div>' +
        '<div class="form-grid-3">' +
          '<div class="field-group"><label>3. Ayat Awal</label><input type="number" min="1" class="input" id="st-ayat-awal" value="1" required /></div>' +
          '<div class="field-group"><label>Ayat Akhir</label><input type="number" min="1" class="input" id="st-ayat-akhir" value="40" required /></div>' +
          (isPenilaian
            ? '<div class="field-group"><label>Kehadiran Harian</label><select class="select" id="st-kehadiran"><option>Hadir</option><option>Izin</option><option>Sakit</option><option>Alfa</option></select></div>'
            : '<div class="field-group"><label>Halaman Mushaf</label><input class="input" id="st-hal" value="582" /></div>') +
        '</div>' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label>Hafalan (0-100)</label><input type="number" min="0" max="100" class="input st-score" id="st-nhaf" value="0" /></div>' +
          '<div class="field-group"><label>Tajwid (0-100)</label><input type="number" min="0" max="100" class="input st-score" id="st-ntaj" value="0" /></div>' +
          '<div class="field-group"><label>Kelancaran (0-100)</label><input type="number" min="0" max="100" class="input st-score" id="st-nkel" value="0" /></div>' +
          '<div class="field-group"><label>Adab (0-100)</label><input type="number" min="0" max="100" class="input st-score" id="st-nadab" value="0" /></div>' +
        '</div>' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label>Status Hafalan</label><select class="select" id="st-status"><option>Sangat Lancar</option><option>Lancar</option><option>Sedang</option><option>Perlu Muraja\'ah</option><option>Belum</option></select></div>' +
          '<div class="field-group"><label>Catatan Kesalahan Ayat</label><input class="input" id="st-err" placeholder="Misal: Ayat 12 Mad" /></div>' +
        '</div>' +
        '<div class="field-group"><label>Catatan Pengajar</label><textarea class="textarea" id="st-note" placeholder="Evaluasi kelancaran atau target berikutnya..."></textarea></div>' +
        '<label style="display:flex;align-items:center;gap:8px;font-size:13px"><input type="checkbox" id="st-wa" checked /> Antrekan notifikasi WhatsApp otomatis ke Orang Tua (Fonnte)</label>' +
        '<button type="submit" class="btn btn-primary btn-lg">Simpan &amp; Sahkan ' + (isPenilaian ? 'Penilaian Harian' : 'Setoran') + '</button>' +
      '</form>'
    );

    var ujianLauncherHtml =
      '<div class="card form-stack" style="text-align:center;padding:32px 20px">' +
        '<div style="max-width:560px;margin:0 auto">' +
          '<span class="badge ' + (hasLiveExam ? 'badge-emerald' : 'badge-gold') + '">' + (hasLiveExam ? 'Sesi Countdown Sedang Aktif' : 'Ruang Ujian Pop-Up Tersinkron') + '</span>' +
          '<h2 style="margin:12px 0 8px">Mode Ujian &amp; Penilaian Tasmi\' Terpadu</h2>' +
          '<p class="text-muted" style="margin:0 0 18px">Saat Mode Ujian dipilih, ruang penilaian otomatis terbuka dalam tampilan Pop-Up terfokus beserta Countdown Ujian, Mini-Game Acak Surah, Predikat Otomatis, dan sinkronisasi langsung ke Rapor Santri.</p>' +
          '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary btn-lg" id="btn-open-exam-modal">Buka Pop-Up Ruang Ujian Sekarang</button>' +
            '<button type="button" class="btn btn-outline" id="btn-back-harian">Kembali ke Setoran Harian</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    root.innerHTML =
      '<div class="page-header"><div><h1>Input Setoran, Penilaian Harian &amp; Mode Ujian</h1><p>Pilih Juz untuk menyaring Surah &amp; rentang Ayat secara otomatis sesuai Mushaf Standar Utsmani.</p></div></div>' +
      '<div class="pill-group" style="margin-bottom:18px">' +
        '<button type="button" class="filter-pill ' + (state.setoranTab === 'harian' ? 'active' : '') + '" data-stab="harian">Setoran Harian (Ziyadah &amp; Muroja\'ah)</button>' +
        '<button type="button" class="filter-pill ' + (state.setoranTab === 'penilaian' ? 'active' : '') + '" data-stab="penilaian">Penilaian Harian (Hadir &amp; Adab)</button>' +
        '<button type="button" class="filter-pill ' + (state.setoranTab === 'ujian' ? 'active' : '') + '" data-stab="ujian">Mode Ujian (Form Ujian &amp; Countdown)</button>' +
      '</div>' +
      (isUjian ? ujianLauncherHtml : ('<div class="exam-3col">' + leftFormHtml + mushafCenterHtml + rightPanelHtml + '</div>'));

    $$('[data-stab]').forEach(function (b) { b.addEventListener('click', function () { state.setoranTab = b.getAttribute('data-stab'); renderSetoranPage(); }); });
    if ($('#btn-back-harian')) $('#btn-back-harian').addEventListener('click', function () { state.setoranTab = 'harian'; renderSetoranPage(); });

    function launchExamPopup() {
      if (state.examTimerId) { clearInterval(state.examTimerId); state.examTimerId = null; }
      openModal(
        'Ruang Ujian Tahfidz Resmi — Tersinkron Rapor & Countdown',
        '<div class="exam-lock-bar" id="exam-lock-bar">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<span id="exam-lock-status" class="badge badge-amber">Belum Dikunci</span>' +
            '<span class="text-muted">Kunci sesi saat menguji santri agar tidak keluar sebelum Ustadz mengakhiri ujian.</span>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-uj-lock">Kunci Sesi Ujian Santri</button>' +
            '<button type="button" class="btn btn-danger btn-sm" id="btn-uj-finish-exit">Akhiri Ujian Santri &amp; Simpan Nilai</button>' +
          '</div>' +
        '</div>' +
        '<div id="ujian-popup-saved-banner" class="hidden" style="margin-bottom:12px;padding:12px 14px;border-radius:10px;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.45);font-size:13px;font-weight:600"></div>' +
        '<div class="exam-3col">' + leftFormHtml + mushafCenterHtml + rightPanelHtml + '</div>',
        'exam-xl'
      );
      state.examModalTimerActive = true;
      setExamLock(false);
      bindSetoranWorkspace();
    }
    if (isUjian && $('#btn-open-exam-modal')) {
      $('#btn-open-exam-modal').addEventListener('click', launchExamPopup);
      launchExamPopup();
      return;
    }
    bindSetoranWorkspace();

    function bindSetoranWorkspace() {
    var mushafRenderSeq = 0;
    async function renderMushafPedoman() {
      var bodyEl = $('#mushaf-pedoman-body');
      if (!bodyEl) return;
      var sObj = null;
      if (isUjian && $('#uj-soal-surah')) {
        var sNo = Number($('#uj-soal-surah').value || 78);
        sObj = window.QURAN_SURAHS.find(function (s) { return s.no === sNo; });
      } else if ($('#st-surah-awal')) {
        var sName = $('#st-surah-awal').value;
        sObj = window.QURAN_SURAHS.find(function (s) { return s.nama === sName; });
      }
      if (!sObj) { bodyEl.innerHTML = '<span class="text-muted">Pilih surah untuk melihat teks Al-Qur\'an Rasm Utsmani.</span>'; return; }
      var a1 = Math.max(1, Number($('#st-ayat-awal') ? $('#st-ayat-awal').value : 1));
      var a2 = Math.min(sObj.ayat, Math.max(a1, Number($('#st-ayat-akhir') ? $('#st-ayat-akhir').value : sObj.ayat)));
      var mySeq = ++mushafRenderSeq;
      bodyEl.innerHTML = '<div style="font-size:12px" class="text-muted">Memuat QS. ' + esc(sObj.nama) + ' ayat ' + a1 + '–' + a2 + ' sesuai pedoman Rasm Utsmani...</div>';
      var verses = window.fetchSurahMushaf ? await window.fetchSurahMushaf(sObj.no) : null;
      if (mySeq !== mushafRenderSeq) return;
      if (!verses || !verses.length) {
        bodyEl.innerHTML = '<div style="font-size:12px"><strong>QS. ' + sObj.no + '. ' + esc(sObj.nama) + ' (' + esc(sObj.arab) + ')</strong> &bull; Ayat ' + a1 + '–' + a2 + ' (Total ' + sObj.ayat + ' ayat).<br/><span class="text-muted">Teks ayat lengkap membutuhkan koneksi internet saat pertama kali membuka surah ini.</span></div>';
        return;
      }
      var slice = verses.filter(function (v) { return v.no >= a1 && v.no <= a2; });
      var showId = state.mushafShowId !== false;
      var arNum = function (n) { return window.toArabicDigits ? window.toArabicDigits(n) : String(n); };
      var cleanAr = function (txt, vNo) {
        return window.stripLeadingBismillah ? window.stripLeadingBismillah(txt, sObj.no, vNo) : txt;
      };
      // Bismillah hanya ditampilkan di awal surah (ayat 1), KECUALI Al-Fatihah (sudah ayat 1) dan At-Taubah (tanpa Bismillah)
      var bismillah = (sObj.no !== 1 && sObj.no !== 9 && a1 === 1)
        ? '<div class="mushaf-bismillah" dir="rtl" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : '';
      var surahBanner =
        '<div class="mushaf-surah-banner">' +
          '<div style="font-size:12px;color:var(--text-muted)"><strong>QS. ' + sObj.no + '. ' + esc(sObj.nama) + '</strong> &bull; Juz ' + (sObj.juz || '-') + ' &bull; Ayat ' + a1 + '–' + a2 + '</div>' +
          '<span class="mushaf-surah-banner-ar" dir="rtl" lang="ar">سُورَةُ ' + esc(sObj.arab) + '</span>' +
        '</div>';
      var useFlowMushaf = state.mushafViewMode !== 'ayat' && !showId;
      var bodyContent = '';
      if (useFlowMushaf) {
        bodyContent =
          '<div class="mushaf-page-flow" dir="rtl" lang="ar">' +
            slice.slice(0, 300).map(function (v) {
              return esc(cleanAr(v.ar, v.no)) + ' <span class="mushaf-ayah-rosette">&#1757;' + arNum(v.no) + '</span> ';
            }).join('') +
            (slice.length > 300 ? '<div class="text-muted" dir="ltr" style="font-family:var(--font-body);font-size:11.5px;text-align:center;margin-top:8px">Menampilkan 300 ayat. Persempit Ayat Awal–Akhir bila perlu.</div>' : '') +
          '</div>';
      } else {
        bodyContent =
          '<div class="mushaf-ayah-list">' +
            slice.slice(0, 300).map(function (v) {
              return '<div class="mushaf-ayah-item">' +
                '<p class="mushaf-ayah-ar" dir="rtl" lang="ar">' + esc(cleanAr(v.ar, v.no)) + ' <span class="mushaf-ayah-num">&#1757;' + arNum(v.no) + '</span></p>' +
                (showId && v.id ? '<p class="mushaf-ayah-id">' + v.no + '. ' + esc(v.id) + '</p>' : '') +
              '</div>';
            }).join('') +
            (slice.length > 300 ? '<div class="text-muted" style="font-size:11.5px;text-align:center">Menampilkan 300 ayat. Persempit Ayat Awal–Akhir untuk sisanya.</div>' : '') +
          '</div>';
      }
      bodyEl.innerHTML = surahBanner + bismillah + bodyContent;
    }
    if ($('#mushaf-view-mode')) {
      $('#mushaf-view-mode').addEventListener('click', function () {
        state.mushafViewMode = state.mushafViewMode === 'ayat' ? 'mushaf' : 'ayat';
        if (state.mushafViewMode === 'mushaf' && state.mushafShowId && $('#mushaf-show-id')) {
          state.mushafShowId = false;
          $('#mushaf-show-id').checked = false;
        }
        $('#mushaf-view-mode').textContent = state.mushafViewMode === 'ayat' ? 'Per Ayat' : 'Mode Mushaf';
        $('#mushaf-view-mode').classList.toggle('active', state.mushafViewMode !== 'ayat');
        renderMushafPedoman();
      });
    }
    if ($('#mushaf-show-id')) {
      $('#mushaf-show-id').addEventListener('change', function (e) {
        state.mushafShowId = e.target.checked;
        renderMushafPedoman();
      });
    }
    if ($('#mushaf-font-dec')) {
      $('#mushaf-font-dec').addEventListener('click', function () {
        state.mushafFontSize = Math.max(16, (state.mushafFontSize || 22) - 2);
        var box = $('#mushaf-pedoman-box');
        if (box) box.style.setProperty('--mushaf-font-size', state.mushafFontSize + 'px');
      });
    }
    if ($('#mushaf-font-inc')) {
      $('#mushaf-font-inc').addEventListener('click', function () {
        state.mushafFontSize = Math.min(34, (state.mushafFontSize || 22) + 2);
        var box = $('#mushaf-pedoman-box');
        if (box) box.style.setProperty('--mushaf-font-size', state.mushafFontSize + 'px');
      });
    }
    if ($('#mushaf-toggle-vis')) {
      $('#mushaf-toggle-vis').addEventListener('click', function () {
        var b = $('#mushaf-pedoman-body');
        if (!b) return;
        var hid = b.classList.toggle('hidden');
        $('#mushaf-toggle-vis').textContent = hid ? 'Buka' : 'Lipat';
      });
    }

    // Smart Mushaf Sync (Harian / Penilaian / Peer)
    var currentJuzSurahs = [];
    function syncMushafByJuz(keepSurahName) {
      if (!$('#st-juz')) return;
      var juzNo = Number($('#st-juz').value || 30);
      currentJuzSurahs = window.getSurahsInJuz ? window.getSurahsInJuz(juzNo) : [];
      var opts = currentJuzSurahs.map(function (s) {
        return '<option value="' + esc(s.nama) + '" data-no="' + s.no + '" data-min="' + s.juz_awal_ayat + '" data-max="' + s.juz_akhir_ayat + '" data-total="' + s.ayat + '">' +
          s.no + '. ' + esc(s.nama) + ' (' + s.juz_awal_ayat + '–' + s.juz_akhir_ayat + ')</option>';
      }).join('');
      $('#st-surah-awal').innerHTML = opts;
      $('#st-surah-akhir').innerHTML = opts;
      if (keepSurahName && currentJuzSurahs.some(function (x) { return x.nama === keepSurahName; })) {
        $('#st-surah-awal').value = keepSurahName;
        $('#st-surah-akhir').value = keepSurahName;
      }
      syncAyatBoundsFromSurah(true);
    }

    function syncAyatBoundsFromSurah(syncEndSurah) {
      if (!$('#st-surah-awal')) return;
      if (syncEndSurah && $('#st-surah-akhir')) $('#st-surah-akhir').value = $('#st-surah-awal').value;
      var sName = $('#st-surah-awal').value;
      var sObj = currentJuzSurahs.find(function (s) { return s.nama === sName; }) || window.QURAN_SURAHS.find(function (s) { return s.nama === sName; });
      if (!sObj) return;
      var minA = sObj.juz_awal_ayat || 1;
      var maxA = sObj.juz_akhir_ayat || sObj.ayat;
      $('#st-ayat-awal').min = 1;
      $('#st-ayat-awal').max = sObj.ayat;
      $('#st-ayat-akhir').min = 1;
      $('#st-ayat-akhir').max = sObj.ayat;
      $('#st-ayat-awal').value = minA;
      $('#st-ayat-akhir').value = maxA;
      var hintEl = $('#st-mushaf-hint');
      if (hintEl && $('#st-juz')) {
        var firstS = currentJuzSurahs[0], lastS = currentJuzSurahs[currentJuzSurahs.length - 1];
        hintEl.innerHTML = '<strong>Mushaf Pintar Juz ' + $('#st-juz').value + ':</strong> Terdeteksi <strong>' + currentJuzSurahs.length + ' Surah</strong> (' +
          esc(firstS ? firstS.nama : '') + ' s.d. ' + esc(lastS ? lastS.nama : '') + '). QS. ' + esc(sObj.nama) + ' memiliki total <strong>' + sObj.ayat + ' ayat</strong> (batas di juz ini: ' + minA + '–' + maxA + '; ubah Ayat Awal/Akhir bebas untuk surah panjang).';
      }
      renderMushafPedoman();
    }

    if (!isUjian && $('#st-juz')) {
      $('#st-juz').addEventListener('change', function () { syncMushafByJuz(false); });
      $('#st-surah-awal').addEventListener('change', function () { syncAyatBoundsFromSurah(true); });
      syncMushafByJuz(false);
    }

    function recalc() {
      var n1 = Number($('#st-nhaf').value || 0);
      var n2 = Number($('#st-ntaj').value || 0);
      var n3 = Number($('#st-nkel').value || 0);
      var n4 = Number($('#st-nadab').value || 0);
      if (n1 === 0 && n2 === 0 && n3 === 0 && n4 === 0) {
        $('#live-score').textContent = '0';
        $('#live-pred').textContent = 'Belum Dinilai';
        $('#live-ket').textContent = 'Masukkan skor penilaian (0–100) untuk menghitung predikat';
        return 0;
      }
      var rawAvg = (n1 + n2 + n3 + n4) / 4;
      var salah = (isUjian && $('#uj-salah')) ? Number($('#uj-salah').value || 0) : 0;
      var finalScore = Math.max(0, Math.min(100, Math.round(rawAvg - 2 * salah)));
      var p = window.hitungPredikat(finalScore);
      $('#live-score').textContent = finalScore;
      $('#live-pred').textContent = p.predikat;
      $('#live-ket').innerHTML = isUjian
        ? ((finalScore >= 75 ? 'LULUS UJIAN' : 'PERLU MENGULANG') + ' &bull; ' + esc(p.keterangan))
        : esc(p.keterangan);
      return finalScore;
    }
    $$('.st-score').forEach(function (inp) { inp.addEventListener('input', recalc); });
    recalc();

    if (isUjian) {
      var durDirty = false;
      var liveSession = hasLiveExam ? activeUjian : null;

      function getScopeSurahPool() {
        if (state.mgMode === 'all') return window.QURAN_SURAHS.slice();
        var j1 = Number($('#uj-j1').value || 1), j2 = Number($('#uj-j2').value || 30);
        if (j1 > j2) { var t = j1; j1 = j2; j2 = t; }
        var pool = window.getSurahsInJuzRange ? window.getSurahsInJuzRange(j1, j2) : window.QURAN_SURAHS.slice();
        var s1 = Number($('#uj-s1').value || 0), s2 = Number($('#uj-s2').value || 0);
        if (pool.length && s1 && s2) {
          var minS = Math.min(s1, s2), maxS = Math.max(s1, s2);
          var sub = pool.filter(function (s) { return s.no >= minS && s.no <= maxS; });
          if (sub.length) pool = sub;
        }
        return pool.length ? pool : window.QURAN_SURAHS.slice();
      }

      function syncSoalAyatBounds(customAyatAwal, customAyatAkhir) {
        var soalEl = $('#uj-soal-surah');
        if (!soalEl) return;
        var sNo = Number(soalEl.value || 78);
        var sObj = window.QURAN_SURAHS.find(function (s) { return s.no === sNo; });
        if (!sObj) return;
        var minA = customAyatAwal != null ? Number(customAyatAwal) : (sObj.juz_awal_ayat || 1);
        var maxA = customAyatAkhir != null ? Number(customAyatAkhir) : (sObj.juz_akhir_ayat || sObj.ayat);
        $('#st-ayat-awal').min = 1;
        $('#st-ayat-awal').max = sObj.ayat;
        $('#st-ayat-akhir').min = 1;
        $('#st-ayat-akhir').max = sObj.ayat;
        $('#st-ayat-awal').value = Math.max(1, Math.min(sObj.ayat, minA));
        $('#st-ayat-akhir').value = Math.max(1, Math.min(sObj.ayat, maxA));
        var hintEl = $('#st-mushaf-hint');
        if (hintEl) {
          hintEl.innerHTML = '<strong>Mushaf Pintar Soal Ujian:</strong> QS. <strong>' + esc(sObj.nama) + '</strong> (Juz ' + (sObj.juz || 30) + ') &bull; Total <strong>' + sObj.ayat + ' ayat</strong>. Cakupan aktif: ' +
            (state.mgMode === 'all' ? 'Acak Bebas 30 Juz (114 Surah)' : ('Juz ' + $('#uj-j1').value + '–' + $('#uj-j2').value)) + '.';
        }
        renderMushafPedoman();
      }

      function syncSoalSurahDropdown(preferNo, customAyatA, customAyatB) {
        var pool = getScopeSurahPool();
        if (preferNo && !pool.some(function (s) { return s.no === Number(preferNo); })) {
          pool = window.QURAN_SURAHS.slice();
        }
        var soalEl = $('#uj-soal-surah');
        if (!soalEl) return;
        var curVal = preferNo != null ? String(preferNo) : soalEl.value;
        soalEl.innerHTML = pool.map(function (s) {
          return '<option value="' + s.no + '">' + s.no + '. ' + esc(s.nama) + ' (Juz ' + s.juz + ', ' + s.ayat + ' Ayat)</option>';
        }).join('');
        if (curVal && pool.some(function (s) { return String(s.no) === String(curVal); })) {
          soalEl.value = String(curVal);
        } else if (pool[0]) {
          soalEl.value = String(pool[0].no);
        }
        syncSoalAyatBounds(customAyatA, customAyatB);
      }

      function updateMgGuideBanner() {
        var gEl = $('#mg-guide-banner');
        if (!gEl) return;
        if (state.mgMode === 'all') {
          gEl.innerHTML = '<strong>Mode Acak Bebas (30 Juz Penuh &bull; 114 Surah)</strong><br/><span class="text-muted">Klik salah satu kotak angka di bawah untuk mengundi surah &amp; ayat secara acak dari seluruh Al-Qur\'an; pilihan langsung masuk ke Form Nilai Ujian.</span>';
          return;
        }
        var pool = getScopeSurahPool();
        var j1 = Number($('#uj-j1').value || 1), j2 = Number($('#uj-j2').value || 30);
        if (j1 > j2) { var t = j1; j1 = j2; j2 = t; }
        var sAwalName = pool[0] ? pool[0].nama : '';
        var sAkhirName = pool[pool.length - 1] ? pool[pool.length - 1].nama : '';
        gEl.innerHTML = '<strong>Petunjuk Mini-Game: Cakupan Juz ' + (j1 === j2 ? j1 : (j1 + '–' + j2)) + ' (' + pool.length + ' Surah: ' +
          esc(sAwalName) + ' s.d. ' + esc(sAkhirName) + ')</strong><br/><span class="text-muted">Klik kotak angka di bawah untuk mengundi soal dari cakupan ujian; hasil undian otomatis mengisi Surah &amp; Ayat pada Form Nilai Ujian.</span>';
      }

      function syncExamJuzToSurah(keepCurrentRange) {
        var j1 = Number($('#uj-j1').value || 1), j2 = Number($('#uj-j2').value || 30);
        if (j1 > j2) { var tmp = j1; j1 = j2; j2 = tmp; }
        state.ujiJuzAwal = j1;
        state.ujiJuzAkhir = j2;
        var pool = window.getSurahsInJuzRange ? window.getSurahsInJuzRange(j1, j2) : [];
        if (pool.length) {
          var opts = pool.map(function (s) {
            return '<option value="' + s.no + '">' + s.no + '. ' + esc(s.nama) + ' (' + s.juz_awal_ayat + '–' + s.juz_akhir_ayat + ')</option>';
          }).join('');
          $('#uj-s1').innerHTML = opts;
          $('#uj-s2').innerHTML = opts;
          if (keepCurrentRange && pool.some(function (s) { return s.no === scopeS1; })) $('#uj-s1').value = String(scopeS1);
          else $('#uj-s1').value = String(pool[0].no);
          if (keepCurrentRange && pool.some(function (s) { return s.no === scopeS2; })) $('#uj-s2').value = String(scopeS2);
          else $('#uj-s2').value = String(pool[pool.length - 1].no);
          state.ujiSurahAwal = Number($('#uj-s1').value);
          state.ujiSurahAkhir = Number($('#uj-s2').value);
        }
        syncSoalSurahDropdown();
        updateMgGuideBanner();
      }

      function applyTileToExamForm(t) {
        if (!t || !t.surah) return;
        syncSoalSurahDropdown(t.surah.no, t.ayat, t.surah.juz_akhir_ayat || t.surah.ayat);
      }

      function paintMinigame() {
        updateMgGuideBanner();
        if (state.mgMode === 'all') {
          state.examTiles = buildShuffledExamTiles(1, 30, 1, 114, 12);
        } else {
          state.examTiles = buildShuffledExamTiles($('#uj-j1').value, $('#uj-j2').value, $('#uj-s1').value, $('#uj-s2').value, 12);
        }
        var mgGrid = $('#mg-grid');
        mgGrid.innerHTML = state.examTiles.map(function (t, idx) {
          return '<button type="button" class="mystery-tile" data-mg-idx="' + idx + '"><span class="tile-num">' + t.num + '</span><span class="tile-sub">Buka Soal</span></button>';
        }).join('');
        $('#mg-picked-box').classList.add('hidden');
        $$('[data-mg-idx]', mgGrid).forEach(function (btn) {
          btn.addEventListener('click', function () {
            var idx = Number(btn.getAttribute('data-mg-idx'));
            var t = state.examTiles[idx];
            t.revealed = true;
            btn.classList.add('revealed');
            btn.innerHTML = '<span class="tile-num">' + esc(t.surah.nama) + '</span><span class="tile-sub">Ayat ' + t.ayat + ' (Juz ' + t.surah.juz + ')</span>';
            applyTileToExamForm(t);
            var pBox = $('#mg-picked-box');
            pBox.classList.remove('hidden');
            pBox.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
              '<div><strong>Kotak #' + t.num + ': QS. ' + esc(t.surah.nama) + ' (' + esc(t.surah.arab) + ')</strong><br/><small>Mulai Ayat ' + t.ayat + ' &bull; Juz ' + t.surah.juz + ' &bull; Sudah disinkronkan ke Form Nilai</small></div>' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-apply-mg">Terapkan Ulang</button></div>';
            $('#btn-apply-mg').addEventListener('click', function () {
              applyTileToExamForm(t);
              toast('Surah ujian ' + t.surah.nama + ' (Ayat ' + t.ayat + ') diterapkan ke form nilai ujian.', 'info');
            });
          });
        });
      }

      syncExamJuzToSurah(true);
      paintMinigame();
      $('#btn-mg-shuffle').addEventListener('click', paintMinigame);
      $$('[data-mg-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.mgMode = btn.getAttribute('data-mg-mode');
          $$('[data-mg-mode]').forEach(function (b) { b.classList.toggle('active', b === btn); });
          syncSoalSurahDropdown();
          paintMinigame();
        });
      });
      $('#uj-j1').addEventListener('change', function () {
        if (window.validateQuranInput) {
          var v1 = window.validateQuranInput($('#uj-j1').value);
          if (!v1.ok) { showQuranBlockModal(v1); $('#uj-j1').value = 30; }
        }
        syncExamJuzToSurah(false); paintMinigame();
      });
      $('#uj-j2').addEventListener('change', function () {
        if (window.validateQuranInput) {
          var v2 = window.validateQuranInput($('#uj-j2').value);
          if (!v2.ok) { showQuranBlockModal(v2); $('#uj-j2').value = 30; }
        }
        syncExamJuzToSurah(false); paintMinigame();
      });
      ['#uj-s1', '#uj-s2'].forEach(function (sel) {
        $(sel).addEventListener('change', function () {
          state.ujiSurahAwal = Number($('#uj-s1').value);
          state.ujiSurahAkhir = Number($('#uj-s2').value);
          syncSoalSurahDropdown();
          paintMinigame();
        });
      });
      if ($('#uj-soal-surah')) {
        $('#uj-soal-surah').addEventListener('change', function () { syncSoalAyatBounds(); });
      }

      function setDurationMinutes(m) {
        durDirty = true;
        $('#uj-durasi').value = m;
        $$('[data-uj-min]').forEach(function (p) { p.classList.toggle('active', Number(p.getAttribute('data-uj-min')) === Number(m)); });
        if ($('#exam-timer')) $('#exam-timer').textContent = String(Math.max(1, Number(m || 15))).padStart(2, '0') + ':00';
      }
      $$('[data-uj-min]').forEach(function (btn) {
        btn.addEventListener('click', function () { setDurationMinutes(btn.getAttribute('data-uj-min')); });
      });
      $('#uj-durasi').addEventListener('input', function () { setDurationMinutes($('#uj-durasi').value); });

      function tickAdminClock() {
        var el = $('#exam-timer');
        if (!el) return;
        if (liveSession && liveSession.aktif === 'TRUE' && !durDirty) {
          var rem = Math.max(0, Math.floor((Number(liveSession.akhir_ms) - Date.now()) / 1000));
          var mm = String(Math.floor(rem / 60)).padStart(2, '0');
          var ss = String(rem % 60).padStart(2, '0');
          el.textContent = rem > 0 ? (mm + ':' + ss) : '00:00 (Selesai)';
          if (rem <= 0 && $('#uj-status-badge')) {
            $('#uj-status-badge').className = 'badge badge-amber';
            $('#uj-status-badge').textContent = 'Waktu Selesai';
          }
        } else {
          el.textContent = String(Math.max(1, Number($('#uj-durasi').value || 15))).padStart(2, '0') + ':00';
        }
      }
      tickAdminClock();
      state.examTimerId = setInterval(tickAdminClock, 1000);

      $('#btn-uj-start').addEventListener('click', async function () {
        var targetVal = $('#uj-target').value;
        var durVal = Math.max(1, Number($('#uj-durasi').value || 15));
        var r = await window.IQRA_API.T('ujian.saveSession', {
          aktif: 'TRUE',
          santri_id: targetVal === 'ALL' ? '' : targetVal,
          kelas_id: targetVal === 'ALL' ? 'ALL' : '',
          durasi_menit: durVal,
          juz_awal: $('#uj-j1').value, juz_akhir: $('#uj-j2').value,
          surah_awal: $('#uj-s1').value, surah_akhir: $('#uj-s2').value,
          jumlah_kotak: 12
        }, { sesudah: [['dash.data', {}]] });
        if (r.success) {
          liveSession = (r.data && r.data.akhir_ms) ? r.data : { aktif: 'TRUE', durasi_menit: durVal, akhir_ms: Date.now() + durVal * 60000 };
          durDirty = false;
          if ($('#uj-status-badge')) {
            $('#uj-status-badge').className = 'badge badge-emerald';
            $('#uj-status-badge').textContent = 'Countdown Aktif';
          }
          setExamLock(true);
          tickAdminClock();
          toast('Countdown ujian (' + durVal + ' menit) aktif & Mode Ujian dikunci hingga Ustadz mengakhiri ujian!', 'success');
        }
      });
      if ($('#btn-uj-lock')) {
        $('#btn-uj-lock').addEventListener('click', function () {
          if (!$('#st-santri') || !$('#st-santri').value) {
            toast('Pilih santri peserta ujian terlebih dahulu sebelum mengunci sesi.', 'warning');
            return;
          }
          setExamLock(true);
          toast('Sesi Ujian Santri dikunci. Klik "Akhiri Ujian Santri & Simpan Nilai" setelah selesai menguji.', 'info');
        });
      }
      if ($('#btn-uj-finish-exit')) {
        $('#btn-uj-finish-exit').addEventListener('click', function () {
          if ($('#form-setoran')) {
            $('#form-setoran').setAttribute('data-finish-exit', '1');
            if (typeof $('#form-setoran').requestSubmit === 'function') $('#form-setoran').requestSubmit();
            else $('#form-setoran').dispatchEvent(new Event('submit', { cancelable: true }));
          }
        });
      }
      $('#btn-uj-stop').addEventListener('click', async function () {
        var r = await window.IQRA_API.T('ujian.saveSession', { aktif: 'FALSE' }, { sesudah: [['dash.data', {}]] });
        if (r.success) {
          liveSession = null;
          durDirty = false;
          if ($('#uj-status-badge')) {
            $('#uj-status-badge').className = 'badge badge-amber';
            $('#uj-status-badge').textContent = 'Nonaktif';
          }
          tickAdminClock();
          toast('Countdown ujian dinonaktifkan.', 'info');
        }
      });
    } else {
      $('#t-start').addEventListener('click', function () {
        if (state.examTimerId) return;
        state.examTimerId = setInterval(function () {
          state.examTimerSec++;
          var m = String(Math.floor(state.examTimerSec / 60)).padStart(2, '0');
          var s = String(state.examTimerSec % 60).padStart(2, '0');
          if ($('#exam-timer')) $('#exam-timer').textContent = m + ':' + s;
        }, 1000);
      });
      $('#t-pause').addEventListener('click', function () { clearInterval(state.examTimerId); state.examTimerId = null; });
      $('#t-reset').addEventListener('click', function () { clearInterval(state.examTimerId); state.examTimerId = null; state.examTimerSec = 0; $('#exam-timer').textContent = '00:00'; });
      $('#btn-rand-ayat').addEventListener('click', function () {
        var item = window.EXAM_PROMPTS[Math.floor(Math.random() * window.EXAM_PROMPTS.length)];
        $('#exam-prompt').innerHTML = item.teks + '<div style="font-family:var(--font-body);font-size:12px;color:var(--text-muted);text-align:left;margin-top:6px">QS. ' + esc(item.surah) + ' ayat ' + item.ayat + '</div>';
      });
    }

    ['#st-ayat-awal', '#st-ayat-akhir'].forEach(function (sel) {
      if ($(sel)) {
        $(sel).addEventListener('change', function () { renderMushafPedoman(); });
      }
    });

    $('#form-setoran').addEventListener('submit', async function (e) {
      e.preventDefault();
      var shouldEndAndUnlock = isUjian && $('#form-setoran').getAttribute('data-finish-exit') === '1';
      $('#form-setoran').removeAttribute('data-finish-exit');
      var computedScore = recalc();
      var hasAnyScore = Number($('#st-nhaf').value || 0) > 0 || Number($('#st-ntaj').value || 0) > 0 || Number($('#st-nkel').value || 0) > 0 || Number($('#st-nadab').value || 0) > 0;
      if (!hasAnyScore) {
        toast('Mohon isi skor penilaian (0–100) terlebih dahulu sebelum menyimpan.', 'warning');
        return;
      }
      var santriIdVal = $('#st-santri').value;
      if (!santriIdVal) {
        toast('Belum ada santri yang dipilih.', 'warning');
        return;
      }
      var sesList = [['dash.data', {}], ['leaderboard.list', {}]];
      if (isUjian) sesList.push(['progres.detail', { santri_id: santriIdVal }]);

      var submitJuz = 30, submitS1 = '', submitS2 = '', submitSurahNo = '';
      if (isUjian && $('#uj-soal-surah')) {
        var sObj = window.QURAN_SURAHS.find(function (s) { return String(s.no) === String($('#uj-soal-surah').value); });
        submitS1 = sObj ? sObj.nama : 'An-Naba';
        submitS2 = submitS1;
        submitSurahNo = sObj ? sObj.no : $('#uj-soal-surah').value;
        submitJuz = Number(sObj ? sObj.juz : 30);
      } else {
        submitJuz = Number($('#st-juz') ? $('#st-juz').value : 30);
        submitS1 = $('#st-surah-awal') ? $('#st-surah-awal').value : '';
        submitS2 = $('#st-surah-akhir') ? $('#st-surah-akhir').value : submitS1;
      }

      if (window.validateQuranInput) {
        var chk = window.validateQuranInput(submitJuz, submitSurahNo || submitS1, $('#st-ayat-awal').value, $('#st-ayat-akhir').value);
        if (!chk.ok) {
          showQuranBlockModal(chk);
          return;
        }
      }

      var res = await window.IQRA_API.T('setoran.save', {
        santri_id: santriIdVal,
        jenis: $('#st-jenis').value,
        juz: submitJuz,
        surah_no: submitSurahNo,
        surah_awal: submitS1,
        surah_akhir: submitS2,
        ayat_awal: $('#st-ayat-awal').value,
        ayat_akhir: $('#st-ayat-akhir').value,
        ayat: $('#st-ayat-awal').value + '-' + $('#st-ayat-akhir').value,
        halaman: $('#st-hal') ? $('#st-hal').value : '',
        kehadiran: $('#st-kehadiran') ? $('#st-kehadiran').value : 'Hadir',
        mode_penilaian: isUjian ? 'ujian' : 'lengkap',
        jumlah_kesalahan: ($('#uj-salah') && isUjian) ? Number($('#uj-salah').value || 0) : 0,
        skor_akhir: computedScore,
        nilai_hafalan: $('#st-nhaf').value, nilai_tajwid: $('#st-ntaj').value,
        nilai_kelancaran: $('#st-nkel').value, nilai_adab: $('#st-nadab').value,
        status_hafalan: $('#st-status').value, kesalahan_ayat: $('#st-err').value,
        catatan_guru: $('#st-note').value, durasi_detik: state.examTimerSec,
        is_peer: false, kirim_wa: $('#st-wa').checked
      }, { sesudah: sesList });
      if (res.success) {
        if (shouldEndAndUnlock) {
          await window.IQRA_API.T('ujian.saveSession', { aktif: 'FALSE' }, { sesudah: [['dash.data', {}]] });
          setExamLock(false);
        }
        var msgOk = (isUjian ? 'Nilai Ujian masuk ke Rapor' : (isPenilaian ? 'Penilaian Harian' : 'Setoran')) + ' tersimpan dengan predikat ' + res.data.predikat;
        toast(msgOk, 'success');
        if (isUjian && $('#ujian-popup-saved-banner')) {
          var sOpt = $('#st-santri').selectedOptions && $('#st-santri').selectedOptions[0];
          var sNama = sOpt ? sOpt.textContent : 'Santri';
          $('#ujian-popup-saved-banner').classList.remove('hidden');
          $('#ujian-popup-saved-banner').innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
              '<div>&#10004; <strong>Hasil Ujian Tersinkron:</strong> ' + esc(sNama) + ' &bull; ' + esc(submitS1) + ' (Ayat ' + esc($('#st-ayat-awal').value + '-' + $('#st-ayat-akhir').value) + ')<br/>Skor Akhir: <strong>' + computedScore + ' (' + esc(res.data.predikat) + ')</strong> &bull; Otomatis masuk ke Rapor &amp; Akun Santri.</div>' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-uj-see-rapor">Tutup &amp; Lihat Rapor</button>' +
            '</div>';
          if ($('#btn-uj-see-rapor')) {
            $('#btn-uj-see-rapor').addEventListener('click', function () {
              state.selectedSantriId = santriIdVal;
              closeModal(true);
              navigateApp('progres');
            });
          }
        }
      } else {
        toast(res.message, 'error');
      }
    });
    }
  }

  // =========================================================================
  // PAGE: HAFALAN BERSAMA ORANG TUA (Playable Audio/Video di Pengajar — Point 5)
  // =========================================================================
  function renderMediaPlayerHtml(url, tipe) {
    if (!url) return '<p class="text-muted" style="margin:0;font-size:12px">Tidak ada lampiran media.</p>';
    if (url.indexOf('drive.google.com/file/d/') !== -1) {
      return '<iframe src="' + esc(url) + '" width="100%" height="180" style="border:1px solid var(--border);border-radius:8px" allow="autoplay"></iframe>';
    }
    if (tipe === 'video' || url.indexOf('data:video/') === 0) {
      return '<video controls style="width:100%;max-height:240px;border-radius:8px;background:#000" src="' + esc(url) + '"></video>';
    }
    return '<audio controls style="width:100%;height:38px" src="' + esc(url) + '"></audio>';
  }

  async function renderHafalanOrtuPage() {
    var user = window.IQRA_API.getUser();
    var root = $('#app-content');
    var res = await window.IQRA_API.Q('ortu.list', {});
    var list = res.success ? res.data : [];
    var isOrtu = user.role === 'SANTRI_ORANG_TUA';
    var surahOpts = window.QURAN_SURAHS.map(function (s) {
      return '<option value="' + esc(s.nama) + '" data-juz="' + s.juz + '">' + s.no + '. ' + esc(s.nama) + ' (Juz ' + s.juz + ')</option>';
    }).join('');

    var ortuFormHtml = isOrtu ? (
      '<form id="form-ortu-submit" class="card form-stack" style="margin-bottom:20px">' +
        '<div class="card-head"><h2>Kirim Hafalan Bersama Orang Tua</h2><span class="badge badge-gold">Dukungan 10-20 Menit</span></div>' +
        '<div class="form-grid-3">' +
          '<div class="field-group"><label>Surah</label><select class="select" id="ho-surah">' + surahOpts + '</select></div>' +
          '<div class="field-group"><label>Ayat</label><input class="input" id="ho-ayat" value="1-15" required /></div>' +
          '<div class="field-group"><label>Pra-Nilai Orang Tua (0-100)</label><input type="number" min="0" max="100" class="input" id="ho-pranilai" value="90" required /></div>' +
        '</div>' +
        '<div class="field-group"><label>Rekam Voice Note atau Unggah Video/Audio (10-20 Menit)</label>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-rec-start">Rekam Voice Note</button>' +
            '<button type="button" class="btn btn-danger btn-sm hidden" id="btn-rec-stop">Hentikan Rekaman</button>' +
            '<input type="file" id="ho-file" accept="audio/*,video/*" class="input" style="max-width:280px;min-height:34px;padding:6px" />' +
          '</div>' +
          '<div id="ho-preview-wrap" class="hidden" style="margin-top:10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
            '<div id="ho-preview-player" style="flex:1;min-width:240px"></div>' +
            '<button type="button" class="btn btn-outline-danger btn-sm" id="btn-rec-clear">Hapus / Ulangi Rekaman</button>' +
          '</div>' +
        '</div>' +
        '<div class="field-group"><label>Catatan Pendampingan Orang Tua</label><textarea class="textarea" id="ho-catatan" placeholder="Catatan latihan bersama di rumah..."></textarea></div>' +
        '<button type="submit" class="btn btn-primary">Kirim ke Pengajar untuk Diverifikasi</button>' +
      '</form>'
    ) : '';

    root.innerHTML =
      '<div class="page-header"><div><h1>Hafalan Bersama Orang Tua</h1><p>' +
        (isOrtu ? 'Rekam voice note/video anak, beri pra-nilai, dan pantau pengesahan pengajar.' : 'Putar rekaman voice note/video kiriman orang tua lalu tekan Sahkan Bacaan atau Ulangi Bacaan.') +
      '</p></div></div>' + ortuFormHtml +
      '<div class="card"><div class="card-head"><h2>Daftar Kiriman &amp; Pemutar Media</h2></div>' +
        (list.length ? '<div class="feed-list">' + list.map(function (h) {
          var badgeCls = h.status === 'Disahkan' ? 'badge-emerald' : (h.status === 'Perlu Diulang' ? 'badge-red' : 'badge-amber');
          return '<div class="feed-item" style="flex-direction:column;gap:10px">' +
            '<div style="display:flex;justify-content:space-between;width:100%;gap:10px;flex-wrap:wrap">' +
              '<div><strong>' + esc(h.santri_nama) + ' - QS. ' + esc(h.surah) + ' (' + esc(h.ayat) + ')</strong><p>' + esc(h.tanggal) + ' | Pra-Nilai Ortu: <strong>' + h.pra_nilai_ortu + '</strong> | Catatan: ' + esc(h.catatan_ortu || '-') + '</p></div>' +
              '<span class="badge ' + badgeCls + '">' + esc(h.status) + '</span>' +
            '</div>' +
            '<div style="width:100%">' + renderMediaPlayerHtml(h.media_url, h.media_tipe) + '</div>' +
            (h.catatan_pengajar ? '<div style="font-size:12.5px;background:var(--surface-alt);padding:8px 12px;border-radius:8px;width:100%"><strong>Catatan Pengajar (Nilai ' + h.nilai_pengajar + ' - ' + esc(h.predikat_pengajar) + '):</strong> ' + esc(h.catatan_pengajar) + '</div>' : '') +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              (isOrtu && h.status !== 'Disahkan' ? '<button type="button" class="btn btn-outline-danger btn-sm" data-del-ho="' + esc(h.id) + '">Hapus / Ulangi</button>' : '') +
              (!isOrtu && h.status === 'Menunggu Verifikasi' ? '<button type="button" class="btn btn-primary btn-sm" data-rev-ho="' + esc(h.id) + '">Periksa &amp; Sahkan / Ulangi</button>' : '') +
            '</div>' +
          '</div>';
        }).join('') + '</div>' : '<div class="empty-state"><h3>Belum ada kiriman hafalan</h3><p>Kiriman rekaman hafalan dari orang tua akan muncul di sini.</p></div>') +
      '</div>';

    if (isOrtu) {
      $('#btn-rec-start').addEventListener('click', async function () {
        try {
          var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          state.mediaChunks = [];
          state.mediaRecorder = new MediaRecorder(stream);
          state.mediaRecorder.ondataavailable = function (ev) { state.mediaChunks.push(ev.data); };
          state.mediaRecorder.onstop = async function () {
            var blob = new Blob(state.mediaChunks, { type: 'audio/webm' });
            state.mediaMime = 'audio/webm';
            state.mediaBlobUrl = await blobToDataUrl(blob);
            $('#ho-preview-player').innerHTML = renderMediaPlayerHtml(state.mediaBlobUrl, 'audio');
            $('#ho-preview-wrap').classList.remove('hidden');
            stream.getTracks().forEach(function (t) { t.stop(); });
          };
          state.mediaRecorder.start();
          $('#btn-rec-start').classList.add('hidden');
          $('#btn-rec-stop').classList.remove('hidden');
          toast('Perekaman dimulai...', 'info');
        } catch (err) { toast('Izin mikrofon ditolak atau tidak tersedia.', 'warning'); }
      });
      $('#btn-rec-stop').addEventListener('click', function () {
        if (state.mediaRecorder) state.mediaRecorder.stop();
        $('#btn-rec-stop').classList.add('hidden');
        $('#btn-rec-start').classList.remove('hidden');
      });
      $('#btn-rec-clear').addEventListener('click', function () {
        state.mediaBlobUrl = ''; $('#ho-preview-wrap').classList.add('hidden'); $('#ho-file').value = '';
      });
      $('#ho-file').addEventListener('change', async function (e) {
        var f = e.target.files[0];
        if (!f) return;
        state.mediaMime = f.type || 'audio/mpeg';
        state.mediaBlobUrl = f.size <= 3500000 ? await blobToDataUrl(f) : URL.createObjectURL(f);
        var isVid = state.mediaMime.indexOf('video/') === 0;
        $('#ho-preview-player').innerHTML = renderMediaPlayerHtml(state.mediaBlobUrl, isVid ? 'video' : 'audio');
        $('#ho-preview-wrap').classList.remove('hidden');
      });
      $('#form-ortu-submit').addEventListener('submit', async function (e) {
        e.preventDefault();
        var opt = $('#ho-surah').selectedOptions[0];
        var mediaUrl = state.mediaBlobUrl;
        if (mediaUrl && mediaUrl.indexOf('data:') === 0 && window.IQRA_API.isLiveMode()) {
          mediaUrl = await persistMediaFile(mediaUrl, 'media', 'ortu_' + Date.now() + '.webm');
        }
        var r = await window.IQRA_API.T('ortu.submit', {
          juz: Number(opt ? opt.getAttribute('data-juz') : 30), surah: $('#ho-surah').value,
          ayat: $('#ho-ayat').value, pra_nilai_ortu: $('#ho-pranilai').value,
          catatan_ortu: $('#ho-catatan').value, media_url: mediaUrl,
          media_tipe: state.mediaMime.indexOf('video/') === 0 ? 'video' : 'audio'
        }, { sesudah: [['ortu.list', {}]] });
        if (r.success) { toast('Rekaman hafalan terkirim ke Pengajar.', 'success'); state.mediaBlobUrl = ''; renderHafalanOrtuPage(); }
        else toast(r.message, 'error');
      });
    }

    $$('[data-del-ho]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var r = await window.IQRA_API.T('ortu.delete', { id: b.getAttribute('data-del-ho') }, { sesudah: [['ortu.list', {}]] });
        if (r.success) { toast('Rekaman dihapus.', 'info'); renderHafalanOrtuPage(); }
      });
    });

    $$('[data-rev-ho]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-rev-ho');
        var item = list.find(function (x) { return x.id === id; });
        openModal('Verifikasi Hafalan Bersama Orang Tua',
          '<form id="form-rev-ho" class="form-stack">' +
            '<div><label style="font-size:12px;font-weight:700;display:block;margin-bottom:6px">Putar Rekaman Santri:</label>' + renderMediaPlayerHtml(item ? item.media_url : '', item ? item.media_tipe : 'audio') + '</div>' +
            '<div class="field-group"><label>Nilai Final Pengajar (0-100)</label><input type="number" min="0" max="100" class="input" id="rv-skor" value="' + (item ? item.pra_nilai_ortu : 94) + '" required /></div>' +
            '<div class="field-group"><label>Catatan Pengajar (Otomatis masuk akun anak/orang tua)</label><textarea class="textarea" id="rv-note" required placeholder="Tulis koreksi tajwid atau apresiasi..."></textarea></div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button type="button" class="btn btn-primary" id="btn-sahkan">Sahkan Bacaan</button><button type="button" class="btn btn-outline-danger" id="btn-ulangi">Ulangi Bacaan</button></div>' +
          '</form>'
        );
        async function submitDecision(keputusan) {
          var r = await window.IQRA_API.T('ortu.review', {
            id: id, keputusan: keputusan, nilai_pengajar: $('#rv-skor').value, catatan_pengajar: $('#rv-note').value
          }, { sesudah: [['ortu.list', {}]] });
          if (r.success) { toast('Status bacaan diperbarui: ' + keputusan, 'success'); closeModal(); renderHafalanOrtuPage(); }
          else toast(r.message, 'error');
        }
        $('#btn-sahkan').addEventListener('click', function () { submitDecision('Disahkan'); });
        $('#btn-ulangi').addEventListener('click', function () { submitDecision('Perlu Diulang'); });
      });
    });
  }

  // =========================================================================
  // HELPERS SERTIFIKAT A4 & RAPOR SEMESTER RESMI (Points 2, 3, 7, 8)
  // =========================================================================
  function scoreToLetterGrade(skor) {
    if (skor == null || skor === '' || isNaN(Number(skor))) return '-';
    var n = Number(skor);
    if (n >= 95) return 'A+';
    if (n >= 90) return 'A';
    if (n >= 85) return 'B';
    if (n >= 80) return 'B-';
    if (n >= 75) return 'C';
    if (n >= 70) return 'D';
    return 'E';
  }

  function buildSemesterRaporData(d) {
    var kls = d.kelas || { nama_kelas: '7A', semester: '1', wajib_juz_awal: 30, wajib_juz_akhir: 30, wajib_surah_awal: 78, wajib_surah_akhir: 114 };
    var rm = d.rapor_meta || {};
    var sStart = Number(kls.wajib_surah_awal || 78);
    var sEnd = Number(kls.wajib_surah_akhir || 114);
    var wajibSurahs = window.QURAN_SURAHS.filter(function (s) { return s.no >= sStart && s.no <= sEnd; });
    if (!wajibSurahs.length) wajibSurahs = window.QURAN_SURAHS.slice(77);

    var examRecords = (d.setoran || []).filter(function (st) {
      return /ujian|tasmi/i.test(String(st.jenis || ''));
    });
    var dailyRecords = (d.setoran || []).filter(function (st) {
      return !/ujian|tasmi/i.test(String(st.jenis || ''));
    });

    var surahNoByName = {};
    window.QURAN_SURAHS.forEach(function (s) { surahNoByName[s.nama.toLowerCase()] = s.no; });

    function findMatchForSurah(list, sNo) {
      return list.find(function (st) {
        var raw = String(st.surah || '').split(' s.d. ')[0].trim().toLowerCase();
        var endRaw = String(st.surah_akhir || raw).trim().toLowerCase();
        var n1 = surahNoByName[raw] || 0;
        var n2 = surahNoByName[endRaw] || n1;
        return (n1 && sNo >= Math.min(n1, n2) && sNo <= Math.max(n1, n2));
      });
    }

    var modeTasmi = rm.mode_nilai_tasmi === 'manual' ? 'manual' : 'auto';
    var modeHarian = rm.mode_nilai_harian === 'manual' ? 'manual' : 'auto';
    var tasmiManualMap = {};
    var harianManualMap = {};
    try { if (rm.nilai_tasmi_manual) tasmiManualMap = JSON.parse(rm.nilai_tasmi_manual); } catch (e) {}
    try { if (rm.nilai_harian_manual) harianManualMap = JSON.parse(rm.nilai_harian_manual); } catch (e) {}

    var rows = wajibSurahs.map(function (s, idx) {
      var mExam = findMatchForSurah(examRecords, s.no);
      var mDaily = findMatchForSurah(dailyRecords, s.no);
      var autoTasmi = mExam ? mExam.skor_akhir : '-';
      var autoHarian = mDaily ? mDaily.skor_akhir : '-';
      var manT = tasmiManualMap[String(s.no)];
      var manH = harianManualMap[String(s.no)];
      var nilaiTasmi = (modeTasmi === 'manual' && manT !== undefined && manT !== '') ? manT : autoTasmi;
      var nilaiHarian = (modeHarian === 'manual' && manH !== undefined && manH !== '') ? manH : autoHarian;
      var refSkor = (nilaiTasmi !== '-' && nilaiTasmi !== '') ? nilaiTasmi : nilaiHarian;
      var pred = (refSkor !== '-' && refSkor !== '') ? scoreToLetterGrade(refSkor) : '-';
      return {
        no: idx + 1,
        surahNo: s.no,
        nama: s.nama,
        nilai: nilaiTasmi,
        nilaiTasmi: nilaiTasmi,
        nilaiHarian: nilaiHarian,
        predikat: pred
      };
    });

    var latestExam = examRecords[0] || null;
    var filledCount = rows.filter(function (r) { return r.nilaiTasmi !== '-'; }).length;
    var pencapaianQuran = latestExam ? (latestExam.surah + ' : ' + latestExam.ayat) : 'Belum mengikuti Ujian / Tasmi\'';
    var defaultKetQuran = filledCount >= rows.length ? 'Mencapai target' : 'Belum memenuhi target';
    return {
      kls: kls, rows: rows, wajibSurahs: wajibSurahs,
      modeTasmi: modeTasmi, tasmiManualMap: tasmiManualMap,
      modeHarian: modeHarian, harianManualMap: harianManualMap,
      pencapaianQuran: pencapaianQuran, defaultKetQuran: defaultKetQuran, examCount: examRecords.length
    };
  }

  function hexToRgbTuple(hex, fallback) {
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || '').trim());
    if (!m) return fallback || [4, 47, 46];
    return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
  }

  function renderRaporSheetHtml(d, santri) {
    var rc = d.rapor_config || {};
    var rm = d.rapor_meta || {};
    var calc = buildSemesterRaporData(d);
    var half = Math.ceil(calc.rows.length / 2);
    var leftRows = calc.rows.slice(0, half);
    var rightRows = calc.rows.slice(half);
    var tglStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    function tableHtml(list) {
      return '<table class="rapor-tbl"><thead><tr><th style="width:24px">No.</th><th>Surat</th><th style="width:38px">Tasmi\'</th><th style="width:38px">Harian</th><th style="width:40px">Pred</th></tr></thead><tbody>' +
        list.map(function (r) {
          return '<tr><td class="c">' + r.no + '</td><td>' + esc(r.nama) + '</td><td class="c">' + esc(r.nilaiTasmi) + '</td><td class="c">' + esc(r.nilaiHarian) + '</td><td class="c">' + esc(r.predikat) + '</td></tr>';
        }).join('') +
      '</tbody></table>';
    }

    var logoHtml = rc.logo_lembaga
      ? '<img src="' + esc(rc.logo_lembaga) + '" class="rapor-kop-logo" alt="Logo" />'
      : '<div style="width:72px;height:72px;display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 40 48" width="54" height="64" fill="none"><path d="M20 2C11 9 4 15 4 25V46H36V25C36 15 29 9 20 2Z" fill="#042f2e"/><path d="M20 6C13 11.5 7.5 16.5 7.5 25V42.5H32.5V25C32.5 16.5 27 11.5 20 6Z" stroke="#c8a253" stroke-width="2"/><path d="M20 13L13.5 26L16.5 34V46H23.5V34L26.5 26L20 13Z" fill="#faf9f6"/></svg></div>';

    var kopBlockHtml = rc.kop_img_url
      ? '<div style="border-bottom:2px solid #0f172a;margin-bottom:10px;padding-bottom:6px"><img src="' + esc(rc.kop_img_url) + '" class="rapor-kop-banner" alt="Kop Surat Rapor" /></div>'
      : '<div class="rapor-kop">' + logoHtml +
          '<div class="rapor-kop-text">' +
            '<div class="yayasan">' + esc(rc.yayasan_nama || 'YAYASAN PENDIDIKAN ISLAM') + '</div>' +
            '<div class="lembaga">' + esc(rc.nama_lembaga || 'Lembaga Tahfidz') + '</div>' +
            '<div class="alamat">' + esc(rc.alamat || '') + (rc.telepon ? ' Telp. ' + esc(rc.telepon) : '') + '<br/>' + esc(rc.alamat_baris2 || '') + '</div>' +
          '</div>' +
        '</div>';

    var koordTtdHtml = rc.koord_ttd_url
      ? '<img src="' + esc(rc.koord_ttd_url) + '" class="rapor-sign-img" alt="TTD Koordinator" />'
      : '<div class="rapor-sign-space"></div>';
    var kepsekTtdHtml = rc.kepsek_ttd_url
      ? '<img src="' + esc(rc.kepsek_ttd_url) + '" class="rapor-sign-img" alt="TTD Kepala Sekolah" />'
      : '<div class="rapor-sign-space"></div>';

    return '<div class="rapor-scroll-wrap"><div class="rapor-sheet" id="rapor-sheet-el">' +
      kopBlockHtml +
      '<div class="rapor-id-grid">' +
        '<table class="rapor-id-table"><tr><td style="width:130px">Nama Peserta Didik</td><td>: <strong>' + esc(santri.nama) + '</strong></td></tr><tr><td>NISN / Kode</td><td>: ' + esc(rm.nisn || santri.kode_unik || '-') + '</td></tr></table>' +
        '<table class="rapor-id-table"><tr><td style="width:75px">Kelas</td><td>: ' + esc(calc.kls.nama_kelas || '-') + '</td></tr><tr><td>Semester</td><td>: ' + esc(rm.semester || calc.kls.semester || '1') + '</td></tr></table>' +
      '</div>' +
      '<div class="rapor-sec-title">A. Tahfidz — Nilai Ujian Tasmi\' &amp; Keseharian (Kewajiban Juz ' + (calc.kls.wajib_juz_awal || 30) + '–' + (calc.kls.wajib_juz_akhir || 30) + ')</div>' +
      '<div class="rapor-split-tables">' + tableHtml(leftRows) + tableHtml(rightRows) + '</div>' +
      '<div class="rapor-mid-grid">' +
        '<div><div class="rapor-sec-title" style="margin-top:0">' + esc(rm.ummi_judul || 'B. UMMI / Tahsin') + '</div>' +
          '<table class="rapor-tbl"><thead><tr><th style="width:28px">No</th><th>Jilid</th><th style="width:45px">Nilai</th><th style="width:52px">Predikat</th></tr></thead>' +
          '<tbody><tr><td class="c">1</td><td>' + esc(rm.ummi_jilid || 'ALQURAN') + '</td><td class="c">' + esc(rm.ummi_nilai || '-') + '</td><td class="c">' + esc(rm.ummi_predikat || '-') + '</td></tr></tbody></table></div>' +
        '<div><div class="rapor-sec-title" style="margin-top:0">Catatan Siswa</div>' +
          '<div class="rapor-note-box">' + esc(rm.catatan_siswa || 'Terus jaga kedisiplinan setoran ziyadah dan muroja\'ah harian.') + '</div></div>' +
      '</div>' +
      '<table class="rapor-tbl" style="margin-top:12px"><thead><tr><th style="width:28px">No</th><th>Kompetensi</th><th>Target</th><th>Pencapaian</th><th>Keterangan</th></tr></thead><tbody>' +
        '<tr><td class="c">1</td><td>Al-Qur\'an</td><td>Juz ' + (calc.kls.wajib_juz_awal || 30) + (calc.kls.wajib_juz_akhir && calc.kls.wajib_juz_akhir !== calc.kls.wajib_juz_awal ? '–' + calc.kls.wajib_juz_akhir : '') + '</td><td>' + esc(calc.pencapaianQuran) + '</td><td>' + esc(rm.ket_quran || calc.defaultKetQuran) + '</td></tr>' +
        '<tr><td class="c">2</td><td>UMMI / Tahsin</td><td>' + esc(rm.target_ummi || 'Remaja & Dewasa') + '</td><td>' + esc(rm.pencapaian_ummi || 'Alquran') + '</td><td>' + esc(rm.ket_ummi || 'Mencapai target') + '</td></tr>' +
      '</tbody></table>' +
      '<div class="rapor-sign-top">' +
        '<div class="rapor-sign-col">Mengetahui,<br/>Orang Tua / Wali<div class="rapor-sign-space"></div><u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u></div>' +
        '<div class="rapor-sign-col">' + esc(rc.kota || 'Yogyakarta') + ', ' + tglStr + '<br/>' + esc(rc.koord_jabatan || "Koordinator Al-Qur'an") + koordTtdHtml + '<u><strong>' + esc(rc.koord_nama || '-') + '</strong></u></div>' +
      '</div>' +
      '<div class="rapor-sign-bottom">Mengetahui,<br/>' + esc(rc.kepsek_jabatan || 'Kepala Sekolah') + kepsekTtdHtml + '<u><strong>' + esc(rc.kepsek_nama || '-') + '</strong></u></div>' +
    '</div></div>';
  }

  function exportCertificatePdf(cert, santri, branding) {
    if (!window.jspdf) { toast('Library PDF sedang dimuat...', 'warning'); return; }
    var doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    if (cert.custom_file_url && cert.custom_file_url.indexOf('data:image/') === 0) {
      doc.addImage(cert.custom_file_url, 'JPEG', 0, 0, 297, 210);
      doc.save('Sertifikat_' + santri.nama.replace(/\s+/g, '_') + '.pdf');
      toast('Sertifikat PDF berhasil diekspor.', 'success');
      return;
    }
    var rgbPri = hexToRgbTuple(cert.warna_utama || '#042f2e', [4, 47, 46]);
    var rgbAcc = hexToRgbTuple(cert.warna_aksen || '#065f46', [6, 95, 70]);
    var rgbBg = hexToRgbTuple(cert.warna_latar || '#faf4e6', [250, 244, 230]);
    var certHeading = cert.judul_sertifikat || 'Sertifikat';
    var kopText = cert.kop_teks || ((branding && branding.nama_lembaga) || 'LEMBAGA TAHFIDZ IQRA');
    var kopImg = cert.kop_img_url || (branding && branding.logo_lembaga) || '';

    doc.setFillColor(rgbBg[0], rgbBg[1], rgbBg[2]);
    doc.rect(0, 0, 297, 210, 'F');
    doc.setFillColor(rgbPri[0], rgbPri[1], rgbPri[2]);
    doc.rect(0, 0, 74, 210, 'F');
    doc.setFillColor(rgbAcc[0], rgbAcc[1], rgbAcc[2]);
    doc.rect(58, 0, 14, 210, 'F');
    doc.setDrawColor(200, 162, 83);
    doc.setLineWidth(2.2);
    doc.line(74, 0, 74, 210);
    doc.setLineWidth(0.8);
    doc.rect(4, 4, 289, 202);

    doc.setTextColor(243, 210, 133);
    doc.setFontSize(11);
    doc.text('SYAHADAH TAHFIDZ', 14, 192);

    var topTextY = 22;
    if (kopImg && kopImg.indexOf('data:image/') === 0) {
      try { doc.addImage(kopImg, 'PNG', 173, 10, 24, 16); topTextY = 32; } catch (e) {}
    }

    doc.setTextColor(rgbPri[0], rgbPri[1], rgbPri[2]);
    doc.setFontSize(12);
    doc.text(String(kopText).toUpperCase(), 185, topTextY, { align: 'center' });

    doc.setTextColor(rgbAcc[0], rgbAcc[1], rgbAcc[2]);
    doc.setFontSize(34);
    doc.text(String(certHeading), 185, 58, { align: 'center' });
    doc.setFontSize(12);
    doc.setTextColor(75, 85, 99);
    doc.text('diberikan kepada:', 185, 70, { align: 'center' });

    doc.setFontSize(22);
    doc.setTextColor(rgbPri[0], rgbPri[1], rgbPri[2]);
    doc.text(String(santri.nama || '').toUpperCase(), 185, 88, { align: 'center' });
    doc.setDrawColor(rgbAcc[0], rgbAcc[1], rgbAcc[2]);
    doc.setLineWidth(0.7);
    doc.line(115, 93, 255, 93);

    doc.setFontSize(12.5);
    doc.text('Atas kelulusannya dalam ujian ' + (cert.judul_ujian || 'Tahfidz'), 185, 108, { align: 'center' });
    doc.text('dengan nilai ' + cert.skor + ' (' + cert.predikat + ') pada tanggal ' + cert.tanggal_terbit + '.', 185, 117, { align: 'center' });

    doc.setFontSize(11);
    doc.text(cert.ttd_jabatan || 'Pimpinan / Mudir Lembaga', 185, 148, { align: 'center' });
    if (cert.ttd_img_url && cert.ttd_img_url.indexOf('data:image/') === 0) {
      try { doc.addImage(cert.ttd_img_url, 'JPEG', 165, 152, 40, 20); } catch (e) {}
    }
    doc.line(145, 176, 225, 176);
    doc.text(cert.ttd_nama || cert.penerbit || 'Pengasuh Pondok', 185, 183, { align: 'center' });

    doc.save('Sertifikat_A4_' + santri.nama.replace(/\s+/g, '_') + '.pdf');
    toast('Sertifikat PDF (A4 Landscape) berhasil diekspor.', 'success');
  }

  function exportRaporPdf(d, santri) {
    if (!window.jspdf) { toast('Library PDF sedang dimuat...', 'warning'); return; }
    var doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    var rc = d.rapor_config || {};
    var rm = d.rapor_meta || {};
    var calc = buildSemesterRaporData(d);
    var tglStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    var startMetaY = 38;
    if (rc.kop_img_url && rc.kop_img_url.indexOf('data:image/') === 0) {
      try { doc.addImage(rc.kop_img_url, 'PNG', 14, 8, 182, 26); } catch (e) {}
      doc.setDrawColor(51, 65, 85);
      doc.setLineWidth(0.35);
      doc.line(14, 36, 196, 36);
      startMetaY = 42;
    } else {
      if (rc.logo_lembaga && rc.logo_lembaga.indexOf('data:image/') === 0) {
        try { doc.addImage(rc.logo_lembaga, 'PNG', 14, 10, 18, 18); } catch (e) {}
      }
      doc.setFontSize(11);
      doc.text(String(rc.yayasan_nama || 'YAYASAN PENDIDIKAN ISLAM').toUpperCase(), 108, 15, { align: 'center' });
      doc.setFontSize(15);
      doc.text(String(rc.nama_lembaga || 'LEMBAGA TAHFIDZ').toUpperCase(), 108, 22, { align: 'center' });
      doc.setFontSize(8.5);
      doc.text((rc.alamat || '') + (rc.telepon ? ' Telp. ' + rc.telepon : ''), 108, 27, { align: 'center' });
      doc.setDrawColor(51, 65, 85);
      doc.setLineWidth(0.35);
      doc.line(14, 31, 196, 31);
    }

    doc.setFontSize(9.5);
    doc.text('Nama Peserta Didik : ' + santri.nama, 14, startMetaY);
    doc.text('NISN / Kode        : ' + (rm.nisn || santri.kode_unik || '-'), 14, startMetaY + 5);
    doc.text('Kelas    : ' + (calc.kls.nama_kelas || '-'), 135, startMetaY);
    doc.text('Semester : ' + (rm.semester || calc.kls.semester || '1'), 135, startMetaY + 5);

    var secY = startMetaY + 12;
    doc.setFontSize(10);
    doc.text('A. Tahfidz — Ujian Tasmi\' & Keseharian (Kewajiban Juz ' + (calc.kls.wajib_juz_awal || 30) + '-' + (calc.kls.wajib_juz_akhir || 30) + ')', 14, secY);

    var half = Math.ceil(calc.rows.length / 2);
    var leftRows = calc.rows.slice(0, half);
    var rightRows = calc.rows.slice(half);
    var rowH = Math.min(4.8, Math.max(3.6, 98 / Math.max(1, half)));

    function drawThinGridTable(headers, colWidths, rowsData, startX, startY, cellH) {
      if (!rowsData.length) return startY;
      var totalW = colWidths.reduce(function (a, b) { return a + b; }, 0);
      var totalH = (rowsData.length + 1) * cellH;
      doc.setFillColor(241, 245, 249);
      doc.rect(startX, startY, totalW, cellH, 'F');
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.1);
      doc.rect(startX, startY, totalW, totalH, 'S');
      var cx = startX;
      for (var ci = 0; ci < colWidths.length - 1; ci++) {
        cx += colWidths[ci];
        doc.line(cx, startY, cx, startY + totalH);
      }
      for (var ri = 1; ri <= rowsData.length; ri++) {
        var cy = startY + ri * cellH;
        doc.line(startX, cy, startX + totalW, cy);
      }
      doc.setFontSize(7.8);
      doc.setTextColor(15, 23, 42);
      var hx = startX;
      headers.forEach(function (h, i) {
        doc.text(String(h), hx + 1.8, startY + cellH - 1.3);
        hx += colWidths[i];
      });
      rowsData.forEach(function (rowVals, rIdx) {
        var ry = startY + (rIdx + 1) * cellH;
        var rx = startX;
        rowVals.forEach(function (val, cIdx) {
          doc.text(String(val == null ? '-' : val).slice(0, 26), rx + 1.8, ry + cellH - 1.2);
          rx += colWidths[cIdx];
        });
      });
      return startY + totalH;
    }

    var tblStartY = secY + 3;
    var leftEndY = drawThinGridTable(['No', 'Surat', 'Tasmi', 'Harian', 'Pred'], [8, 38, 14, 14, 14], leftRows.map(function (r) { return [r.no, r.nama, r.nilaiTasmi, r.nilaiHarian, r.predikat]; }), 14, tblStartY, rowH);
    var rightEndY = drawThinGridTable(['No', 'Surat', 'Tasmi', 'Harian', 'Pred'], [8, 38, 14, 14, 14], rightRows.map(function (r) { return [r.no, r.nama, r.nilaiTasmi, r.nilaiHarian, r.predikat]; }), 108, tblStartY, rowH);

    var afterY = Math.max(leftEndY, rightEndY) + 6;
    doc.setFontSize(9.5);
    doc.text(rm.ummi_judul || 'B. UMMI / Tahsin', 14, afterY);
    doc.text('Catatan Siswa', 108, afterY);

    var endUmmiY = drawThinGridTable(
      ['No', 'Jilid', 'Nilai', 'Predikat'],
      [10, 46, 15, 17],
      [['1', rm.ummi_jilid || 'ALQURAN', rm.ummi_nilai || '-', rm.ummi_predikat || '-']],
      14, afterY + 2, 5.5
    );
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.1);
    doc.rect(108, afterY + 2, 88, 18, 'S');
    doc.setFontSize(8);
    doc.text(doc.splitTextToSize(rm.catatan_siswa || 'Terus tingkatkan hafalan.', 82), 111, afterY + 7);

    var komY = Math.max(endUmmiY, afterY + 20) + 5;
    var targetJuzStr = 'Juz ' + (calc.kls.wajib_juz_awal || 30) + (calc.kls.wajib_juz_akhir && calc.kls.wajib_juz_akhir !== calc.kls.wajib_juz_awal ? '-' + calc.kls.wajib_juz_akhir : '');
    var endKomY = drawThinGridTable(
      ['No', 'Kompetensi', 'Target', 'Pencapaian', 'Keterangan'],
      [10, 28, 34, 62, 48],
      [
        ['1', "Al-Qur'an", targetJuzStr, calc.pencapaianQuran, rm.ket_quran || calc.defaultKetQuran],
        ['2', 'UMMI / Tahsin', rm.target_ummi || 'Remaja & Dewasa', rm.pencapaian_ummi || 'Alquran', rm.ket_ummi || 'Mencapai target']
      ],
      14, komY, 6
    );

    var sigY = Math.min(244, endKomY + 10);
    doc.setFontSize(9);
    doc.text('Mengetahui,', 40, sigY, { align: 'center' });
    doc.text('Orang Tua / Wali', 40, sigY + 5, { align: 'center' });
    doc.text('_______________________', 40, sigY + 21, { align: 'center' });

    doc.text((rc.kota || 'Yogyakarta') + ', ' + tglStr, 165, sigY, { align: 'center' });
    doc.text(rc.koord_jabatan || "Koordinator Al-Qur'an", 165, sigY + 5, { align: 'center' });
    if (rc.koord_ttd_url && rc.koord_ttd_url.indexOf('data:image/') === 0) {
      try { doc.addImage(rc.koord_ttd_url, 'PNG', 149, sigY + 7, 32, 11); } catch (e) {}
    }
    doc.text(rc.koord_nama || '-', 165, sigY + 21, { align: 'center' });

    doc.text('Mengetahui, ' + (rc.kepsek_jabatan || 'Kepala Sekolah'), 105, sigY + 29, { align: 'center' });
    if (rc.kepsek_ttd_url && rc.kepsek_ttd_url.indexOf('data:image/') === 0) {
      try { doc.addImage(rc.kepsek_ttd_url, 'PNG', 89, sigY + 31, 32, 11); } catch (e) {}
    }
    doc.text(rc.kepsek_nama || '-', 105, sigY + 45, { align: 'center' });

    doc.save('Rapor_Semester_' + santri.nama.replace(/\s+/g, '_') + '.pdf');
    toast('Rapor Semester PDF (A4) berhasil diekspor.', 'success');
  }

  // =========================================================================
  // PAGE: PROGRES, RAPOR SEMESTER & SERTIFIKAT A4 (Points 2, 3, 7, 8, 9)
  // =========================================================================
  function renderCertificatePreview(cert, santri, branding) {
    var tema = cert.tema_template || 'gontor-emerald';
    var cPri = cert.warna_utama || '#042f2e';
    var cAcc = cert.warna_aksen || '#065f46';
    var cBg = cert.warna_latar || '#faf4e6';
    var cHead = cert.judul_sertifikat || 'Sertifikat';
    var kopTeks = cert.kop_teks || ((branding && branding.nama_lembaga) || 'Lembaga Tahfidz');
    var kopImg = cert.kop_img_url || (branding && branding.logo_lembaga) || '';
    var inner;
    if (cert.custom_file_url) {
      inner = '<div class="cert-preview"><img src="' + esc(cert.custom_file_url) + '" alt="Sertifikat Kustom" style="width:100%;height:100%;object-fit:contain;border-radius:8px;border:1px solid var(--border)" /></div>';
    } else if (tema === 'gontor-emerald') {
      inner = '<div id="cert-preview-box" class="cert-preview cert-gontor-emerald" style="background:' + esc(cBg) + '">' +
        '<div class="cert-wave-col">' +
          '<svg class="cert-wave-svg" viewBox="0 0 200 340" preserveAspectRatio="none" aria-hidden="true">' +
            '<path d="M0 0 H155 Q195 170 135 340 H0 Z" fill="' + esc(cPri) + '"/>' +
            '<path d="M0 0 H120 Q160 170 95 340 H0 Z" fill="' + esc(cAcc) + '" opacity="0.72"/>' +
            '<path d="M155 0 Q195 170 135 340" stroke="#c8a253" stroke-width="5" fill="none"/>' +
          '</svg>' +
          '<div style="position:relative;z-index:2;color:#f3d285;font-size:11px;font-weight:700;letter-spacing:0.08em">SYAHADAH TAHFIDZ</div>' +
        '</div>' +
        '<div class="cert-cream-col">' +
          '<svg class="cert-fanoos" viewBox="0 0 80 120" width="66" height="96" fill="none" aria-hidden="true">' +
            '<line x1="26" y1="0" x2="26" y2="34" stroke="#c8a253" stroke-width="1.5"/>' +
            '<path d="M26 34 L16 48 V78 L26 90 L36 78 V48 Z" fill="#f3d285" stroke="#9e7b31" stroke-width="1.4"/>' +
            '<line x1="58" y1="0" x2="58" y2="20" stroke="#c8a253" stroke-width="1.2"/>' +
            '<path d="M58 20 L51 30 V50 L58 58 L65 50 V30 Z" fill="#f3d285" stroke="#9e7b31" stroke-width="1.2"/>' +
          '</svg>' +
          '<div class="cert-top-logos">' +
            (kopImg ? '<img src="' + esc(kopImg) + '" alt="Kop Sertifikat" style="height:34px;object-fit:contain" />' : '') +
            '<span style="font-family:var(--font-display);font-weight:700;font-size:12px;color:' + esc(cPri) + '">' + esc(kopTeks) + '</span>' +
          '</div>' +
          '<div>' +
            '<h3 class="cert-main-title" style="color:' + esc(cAcc) + '">' + esc(cHead) + '</h3>' +
            '<p style="margin:4px 0 0;font-size:12px;color:#4b5563">diberikan kepada:</p>' +
            '<div class="cert-recipient-name" style="color:' + esc(cPri) + ';border-bottom-color:' + esc(cAcc) + '">' + esc(santri.nama).toUpperCase() + '</div>' +
            '<p style="margin:4px auto;max-width:460px;font-size:13px;color:' + esc(cPri) + '">Atas kelulusannya dalam ujian <strong>' + esc(cert.judul_ujian) + '</strong> dengan nilai <strong>' + cert.skor + ' (' + esc(cert.predikat) + ')</strong> pada tanggal ' + esc(cert.tanggal_terbit) + '.</p>' +
          '</div>' +
          '<div class="cert-sign-area">' +
            '<span>' + esc(cert.ttd_jabatan || 'Pimpinan / Mudir Lembaga') + '</span>' +
            (cert.ttd_img_url ? '<img src="' + esc(cert.ttd_img_url) + '" alt="Tanda tangan" style="height:44px;object-fit:contain" />' : '<div style="height:32px"></div>') +
            '<strong style="border-top:1px solid ' + esc(cAcc) + ';padding-top:4px;color:' + esc(cPri) + '">' + esc(cert.ttd_nama || cert.penerbit || 'Pengasuh Pondok') + '</strong>' +
          '</div>' +
        '</div>' +
      '</div>';
    } else {
      var customStyle = cert.warna_latar ? ('background:' + esc(cBg) + ';color:' + esc(cPri) + ';border-color:' + esc(cAcc) + ';') : '';
      inner = '<div id="cert-preview-box" class="cert-preview cert-' + esc(tema) + '" style="' + customStyle + '">' +
        (kopImg ? '<img src="' + esc(kopImg) + '" alt="Kop" style="height:36px;object-fit:contain;margin-bottom:4px" />' : '') +
        '<span style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase">' + esc(kopTeks) + ' &bull; ' + esc(cHead) + '</span>' +
        '<h3>' + esc(santri.nama) + '</h3>' +
        '<p style="margin:6px 0">' + esc(cert.judul_ujian) + ' &bull; Skor <strong>' + cert.skor + '</strong> (' + esc(cert.predikat) + ')</p>' +
        '<span style="font-size:11px;opacity:0.8">' + esc(cert.ttd_jabatan || '') + ' ' + esc(cert.ttd_nama || '') + ' &bull; ' + esc(cert.tanggal_terbit) + '</span>' +
      '</div>';
    }
    return '<div class="cert-a4-wrap">' + inner + '</div>';
  }

  async function renderProgresPage() {
    var user = window.IQRA_API.getUser();
    var root = $('#app-content');
    var isSuperAdmin = user.role === 'SUPER_ADMIN';
    var canEditRapor = isSuperAdmin || user.role === 'PENGAJAR';

    var santriChoices = [];
    if (canEditRapor) {
      var dirRes = await window.IQRA_API.Q('santri.dir', {});
      if (dirRes.success && dirRes.data && dirRes.data.santri) {
        santriChoices = dirRes.data.santri.filter(function (s) { return s.unlocked; });
      }
    }

    var targetId = user.role === 'SANTRI_ORANG_TUA'
      ? user.id
      : (state.selectedSantriId || (santriChoices[0] ? santriChoices[0].id : 'USR-SNT-1'));
    var res = await window.IQRA_API.Q('progres.detail', { santri_id: targetId });
    if (!res.success) {
      if (res.code === 403) { showAccessDenied(res.message); return; }
      renderForbidden(res.message); return;
    }
    var d = res.data;
    var santri = d.santri || user;

    var doneJuzMap = {};
    d.setoran.forEach(function (s) { doneJuzMap[s.juz] = (doneJuzMap[s.juz] || 0) + 1; });
    var totalJuz = Object.keys(doneJuzMap).length;
    var estBulan = Math.max(1, Math.round((30 - totalJuz) * 1.2));

    var juzTiles = '';
    for (var j = 1; j <= 30; j++) {
      var cls = doneJuzMap[j] >= 2 ? 'done' : (doneJuzMap[j] ? 'partial' : '');
      juzTiles += '<div class="juz-tile ' + cls + '">Juz ' + j + '</div>';
    }

    var badges = [
      { code: 'J30', name: "Bintang Juz 'Amma", desc: 'Menyelesaikan setoran Juz 30', unlocked: Boolean(doneJuzMap[30]) },
      { code: 'MTZ', name: 'Bintang Mumtaz', desc: 'Meraih predikat Mumtaz (95-100)', unlocked: d.setoran.some(function (s) { return Number(s.skor_akhir) >= 95; }) },
      { code: 'IST', name: 'Pejuang 30 Hari', desc: 'Konsisten setor tanpa putus', unlocked: d.setoran.length >= 3 },
      { code: 'KQR', name: "Keluarga Qur'ani", desc: 'Aktif Hafalan Bersama Orang Tua', unlocked: true }
    ];

    var latestCert = d.sertifikat[0] || { judul_ujian: 'Kelulusan Tahfidz Juz 30', skor: 95, predikat: 'Mumtaz', tema_template: 'gontor-emerald', tanggal_terbit: '2026-12-09', ttd_jabatan: 'Mudir Lembaga', ttd_nama: 'Pimpinan Pondok' };

    var pickerHtml = (canEditRapor && santriChoices.length)
      ? '<div style="display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap">' +
          '<label for="prog-santri-pick" style="font-size:12.5px;font-weight:600;color:var(--text-muted)">Pilih Santri:</label>' +
          '<select id="prog-santri-pick" class="select" style="width:260px;min-height:36px">' +
            santriChoices.map(function (sc) {
              return '<option value="' + esc(sc.id) + '" ' + (sc.id === santri.id ? 'selected' : '') + '>' + esc(sc.nama) + ' (' + esc(sc.kode_unik) + ')</option>';
            }).join('') +
          '</select>' +
        '</div>'
      : '';

    var sYm = state.santriCalYm || new Date().toISOString().slice(0, 7);
    var sYmParts = sYm.split('-');
    var sYear = Number(sYmParts[0]) || new Date().getFullYear();
    var sMonth = Number(sYmParts[1]) || (new Date().getMonth() + 1);
    var sFirstDow = new Date(sYear, sMonth - 1, 1).getDay();
    var sDaysCount = new Date(sYear, sMonth, 0).getDate();
    var monthNamesSantri = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var sCalLabel = (monthNamesSantri[sMonth - 1] || '') + ' ' + sYear;
    var sEventsByDate = {};
    (d.setoran || []).forEach(function (st) {
      var tgl = String(st.tanggal || '').slice(0, 10);
      if (!tgl) return;
      if (!sEventsByDate[tgl]) sEventsByDate[tgl] = [];
      var isU = String(st.jenis || '').toLowerCase().indexOf('tasmi') !== -1 || String(st.jenis || '').toLowerCase().indexOf('ujian') !== -1;
      sEventsByDate[tgl].push({ color: isU ? '#ef4444' : '#10b981', label: st.jenis + ': ' + st.surah + ' (' + st.ayat + ')' });
    });
    var mrjItems = (d.murajaah || []).slice().sort(function (a, b) {
      return String(a.tanggal_jadwal || '').localeCompare(String(b.tanggal_jadwal || ''));
    });
    mrjItems.forEach(function (m) {
      var tgl = String(m.tanggal_jadwal || '').slice(0, 10);
      if (!tgl) return;
      if (!sEventsByDate[tgl]) sEventsByDate[tgl] = [];
      sEventsByDate[tgl].push({ color: String(m.status) === 'Selesai' ? '#10b981' : '#0ea5e9', label: "Muraja'ah H+" + m.interval_hari + ': ' + m.surah });
    });
    var sCalCells = '';
    for (var sp = 0; sp < sFirstDow; sp++) sCalCells += '<span class="cal-pad" aria-hidden="true"></span>';
    for (var sd = 1; sd <= sDaysCount; sd++) {
      var sdd = (sd < 10 ? '0' + sd : String(sd));
      var sIso = sYm + '-' + sdd;
      var evs = sEventsByDate[sIso] || [];
      var sCol = evs.length ? evs[0].color : '';
      var sDots = evs.length ? '<span class="cal-dots">' + evs.slice(0, 4).map(function (x) { return '<i class="cal-dot" style="background:' + esc(x.color) + '"></i>'; }).join('') + '</span>' : '<span class="cal-dots"></span>';
      sCalCells += '<div class="cal-day ' + (evs.length ? 'has-ev' : '') + '" style="' + (sCol ? '--ev-color:' + esc(sCol) : '') + '" title="' + esc(evs.map(function (x) { return x.label; }).join(' | ') || sIso) + '"><span class="cal-day-num">' + sdd + '</span>' + sDots + '</div>';
    }
    var mrjPendingCount = mrjItems.filter(function (m) { return String(m.status) !== 'Selesai'; }).length;
    var santriCalCardHtml =
      '<div class="card" style="margin-bottom:20px">' +
        '<div class="card-head"><h2>Kalender Khusus Santri &amp; Pengingat Muraja\'ah (H+3 &amp; H+7)</h2><span class="badge ' + (mrjPendingCount ? 'badge-amber' : 'badge-emerald') + '">' + mrjPendingCount + ' Pengingat Aktif</span></div>' +
        '<div class="dash-2col">' +
          '<div>' +
            '<div class="cal-head-nav">' +
              '<div class="cal-month-nav">' +
                '<button type="button" class="btn btn-outline btn-sm" id="snt-cal-prev">&lsaquo;</button>' +
                '<span class="cal-month-label">' + esc(sCalLabel) + '</span>' +
                '<button type="button" class="btn btn-outline btn-sm" id="snt-cal-next">&rsaquo;</button>' +
              '</div>' +
            '</div>' +
            '<div class="cal-grid"><div class="cal-dow">Min</div><div class="cal-dow">Sen</div><div class="cal-dow">Sel</div><div class="cal-dow">Rab</div><div class="cal-dow">Kam</div><div class="cal-dow">Jum</div><div class="cal-dow">Sab</div>' + sCalCells + '</div>' +
            '<div class="cal-legend"><span><i class="dot dot-ziyadah"></i>Setoran / Selesai</span><span><i class="dot dot-murajaah"></i>Jadwal Muraja\'ah H+3/H+7</span><span><i class="dot dot-ujian"></i>Ujian / Tasmi\'</span></div>' +
          '</div>' +
          '<div>' +
            '<strong style="display:block;font-size:13.5px;margin-bottom:10px">Jadwal Otomatis H+3 &amp; H+7 (' + esc(santri.nama) + ')</strong>' +
            '<div class="feed-list">' +
              (mrjItems.length ? mrjItems.slice().reverse().slice(0, 12).map(function (m) {
                var isDone = String(m.status) === 'Selesai';
                return '<div class="feed-item" style="align-items:center">' +
                  '<div style="min-width:0"><strong>' + esc(m.surah) + ' (' + esc(m.ayat) + ')</strong><p>Tanggal: <strong>' + esc(m.tanggal_jadwal) + '</strong> &bull; H+' + m.interval_hari + ' hari</p></div>' +
                  '<div style="display:flex;gap:6px;align-items:center;flex-shrink:0">' +
                    '<span class="badge ' + (isDone ? 'badge-emerald' : 'badge-blue') + '">' + esc(m.status || 'Terjadwal') + '</span>' +
                    '<button type="button" class="btn ' + (isDone ? 'btn-outline' : 'btn-primary') + ' btn-sm" data-snt-done-mrj="' + esc(m.id) + '">' + (isDone ? 'Ulang' : 'Selesai') + '</button>' +
                  '</div>' +
                '</div>';
              }).join('') : '<p class="text-muted" style="font-size:12.5px">Belum ada pengingat otomatis. Jadwal H+3 &amp; H+7 otomatis terbuat setiap kali santri menyelesaikan setoran Ziyadah baru.</p>') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    root.innerHTML =
      '<div class="page-header">' +
        '<div><h1>Progres, Rapor &amp; Sertifikat: ' + esc(santri.nama) + '</h1><p>Kode Akses: <code>' + esc(santri.kode_unik) + '</code> | Estimasi Khatam: <strong>' + estBulan + ' Bulan lagi</strong></p>' + pickerHtml + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" id="btn-export-pdf">Export Rapor PDF</button>' +
          '<button type="button" class="btn btn-outline" id="btn-export-xls">Export Excel</button>' +
          (isSuperAdmin ? '<button type="button" class="btn btn-gold" id="btn-issue-cert">+ Terbitkan / Edit Sertifikat</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="card" style="margin-bottom:20px"><div class="card-head"><h2>Peta Capaian 30 Juz</h2><span class="badge badge-emerald">' + totalJuz + ' / 30 Juz Berjalan</span></div><div class="juz-grid">' + juzTiles + '</div></div>' +
      santriCalCardHtml +
      '<div class="card" style="margin-bottom:20px"><div class="card-head"><h2>Lencana Pencapaian (Badges)</h2></div><div class="badges-grid">' +
        badges.map(function (b) {
          return '<div class="badge-medal ' + (b.unlocked ? 'unlocked' : 'locked') + '"><div class="medal-ring">' + b.code + '</div><strong style="display:block;font-size:13px">' + esc(b.name) + '</strong><span class="text-muted" style="font-size:11.5px">' + esc(b.desc) + '</span></div>';
        }).join('') +
      '</div></div>' +
      '<div class="card" style="margin-bottom:20px">' +
        '<div class="card-head"><h2>Rapor Semester Resmi (Ujian Tasmi\' &amp; Nilai Keseharian)</h2>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            (canEditRapor ? '<button type="button" class="btn btn-outline btn-sm" id="btn-edit-rapor">Edit Data Rapor, Kop &amp; TTD</button>' : '') +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-prev-rapor">Preview Rapor &amp; Cetak</button>' +
          '</div>' +
        '</div>' +
        '<div id="rapor-inline-slot">' + renderRaporSheetHtml(d, santri) + '</div>' +
      '</div>' +
      '<div class="card" style="margin-bottom:20px">' +
        '<div class="card-head"><h2>Sertifikat Kelulusan Santri (Ukuran Standar A4)</h2>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            (isSuperAdmin
              ? '<select id="cert-theme-pick" class="select" style="width:210px;min-height:34px"><option value="gontor-emerald">Tema: Gontor Emerald</option><option value="klasik-emas">Tema: Klasik Emas</option><option value="minimalis-emerald">Tema: Minimalis Emerald</option><option value="formal-pesantren">Tema: Formal Pesantren</option></select>'
              : '<span class="badge badge-gold">Diterbitkan Super Admin</span>') +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-prev-cert">Preview Penuh &amp; Cetak</button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-pdf-cert">Export Sertifikat PDF</button>' +
          '</div>' +
        '</div>' +
        '<div id="cert-render-slot">' + renderCertificatePreview(latestCert, santri, state.landingData) + '</div>' +
      '</div>' +
      '<div class="card"><div class="card-head"><h2>Riwayat Setoran, Penilaian Harian &amp; Ujian</h2></div>' +
        '<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Surah &amp; Ayat</th><th>Skor</th><th>Predikat</th><th>Catatan</th></tr></thead><tbody>' +
          (d.setoran.length ? d.setoran.map(function (s) {
            var p = window.hitungPredikat(s.skor_akhir);
            return '<tr><td>' + esc(s.tanggal) + '</td><td>' + esc(s.jenis) + (s.kehadiran && s.kehadiran !== 'Hadir' ? ' (' + esc(s.kehadiran) + ')' : '') + '</td><td><strong>' + esc(s.surah) + '</strong> (' + esc(s.ayat) + ')</td><td>' + s.skor_akhir + '</td><td><span class="badge ' + p.cls + '">' + esc(s.predikat) + '</span></td><td>' + esc(s.catatan_guru || '-') + '</td></tr>';
          }).join('') : '<tr><td colspan="6" style="text-align:center">Belum ada riwayat setoran.</td></tr>') +
        '</tbody></table></div>' +
      '</div>';

    if ($('#prog-santri-pick')) {
      $('#prog-santri-pick').addEventListener('change', function (e) {
        state.selectedSantriId = e.target.value;
        renderProgresPage();
      });
    }
    function shiftSantriCal(delta) {
      var dt = new Date(sYear, sMonth - 1 + delta, 1);
      state.santriCalYm = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
      renderProgresPage();
    }
    if ($('#snt-cal-prev')) $('#snt-cal-prev').addEventListener('click', function () { shiftSantriCal(-1); });
    if ($('#snt-cal-next')) $('#snt-cal-next').addEventListener('click', function () { shiftSantriCal(1); });
    $$('[data-snt-done-mrj]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var r = await window.IQRA_API.T('murajaah.markDone', { id: btn.getAttribute('data-snt-done-mrj') }, { sesudah: [['progres.detail', { santri_id: santri.id }], ['dash.data', {}]] });
        if (r.success) {
          toast('Jadwal muraja\'ah diperbarui.', 'success');
          renderProgresPage();
        }
      });
    });

    if (isSuperAdmin && $('#cert-theme-pick')) {
      $('#cert-theme-pick').value = latestCert.tema_template || 'gontor-emerald';
      $('#cert-theme-pick').addEventListener('change', function (e) {
        latestCert.tema_template = e.target.value;
        $('#cert-render-slot').innerHTML = renderCertificatePreview(latestCert, santri, state.landingData);
      });
    }

    function openCertPreviewModal() {
      openModal('Preview Cetak Sertifikat (A4 Landscape)',
        '<div class="form-stack">' +
          '<div class="no-print" style="display:flex;gap:8px;justify-content:flex-end">' +
            '<button type="button" class="btn btn-outline" id="md-print-cert">Cetak (Print)</button>' +
            '<button type="button" class="btn btn-primary" id="md-pdf-cert">Unduh PDF (A4)</button>' +
          '</div>' +
          renderCertificatePreview(latestCert, santri, state.landingData) +
        '</div>', true);
      $('#md-print-cert').addEventListener('click', function () { window.print(); });
      $('#md-pdf-cert').addEventListener('click', function () { exportCertificatePdf(latestCert, santri, state.landingData); });
    }

    function openRaporPreviewModal() {
      openModal('Preview Cetak Rapor Tahfidz Semester (A4)',
        '<div class="form-stack">' +
          '<div class="no-print" style="display:flex;gap:8px;justify-content:flex-end">' +
            '<button type="button" class="btn btn-outline" id="md-print-rapor">Cetak (Print)</button>' +
            '<button type="button" class="btn btn-primary" id="md-pdf-rapor">Unduh PDF (A4)</button>' +
          '</div>' +
          renderRaporSheetHtml(d, santri) +
        '</div>', true);
      $('#md-print-rapor').addEventListener('click', function () { window.print(); });
      $('#md-pdf-rapor').addEventListener('click', function () { exportRaporPdf(d, santri); });
    }

    // Point 14: Selalu Preview dulu sebelum Export PDF (baik Rapor maupun Sertifikat)
    $('#btn-prev-cert').addEventListener('click', openCertPreviewModal);
    $('#btn-pdf-cert').addEventListener('click', openCertPreviewModal);
    $('#btn-prev-rapor').addEventListener('click', openRaporPreviewModal);
    $('#btn-export-pdf').addEventListener('click', openRaporPreviewModal);

    if (canEditRapor && $('#btn-edit-rapor')) {
      $('#btn-edit-rapor').addEventListener('click', function () {
        var rm = d.rapor_meta || {};
        var rc = d.rapor_config || {};
        var calcEdit = buildSemesterRaporData(d);
        openModal('Edit Data Rapor, Kop Lembaga &amp; Nilai Otomatis / Manual',
          '<form id="form-edit-rapor" class="form-stack">' +
            (isSuperAdmin ? (
              '<div class="field-group"><label>Upload Kop Surat Resmi Rapor (PNG/JPG Banner, Opsional)</label>' +
                '<input type="file" id="er-kop-img" accept="image/*" class="input" />' +
                (rc.kop_img_url
                  ? '<div id="er-kop-prev" style="margin-top:6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><img src="' + esc(rc.kop_img_url) + '" alt="Kop Rapor" style="max-height:48px;border:1px solid var(--border);border-radius:4px" /><button type="button" class="btn btn-outline-danger btn-sm" id="btn-del-rapor-kop">Hapus Kop Gambar</button></div>'
                  : '<div id="er-kop-prev" class="hidden" style="margin-top:6px"></div>') +
              '</div>' +
              '<div class="form-grid-2">' +
                '<div class="field-group"><label>Nama Yayasan (Kop Rapor Teks)</label><input class="input" id="er-yay" value="' + esc(rc.yayasan_nama || '') + '" /></div>' +
                '<div class="field-group"><label>Kota Penandatanganan</label><input class="input" id="er-kota" value="' + esc(rc.kota || '') + '" /></div>' +
              '</div>' +
              '<div class="form-grid-2">' +
                '<div class="field-group"><label>Nama Koordinator Al-Qur\'an</label><input class="input" id="er-koord" value="' + esc(rc.koord_nama || '') + '" /></div>' +
                '<div class="field-group"><label>Nama Kepala Sekolah / Mudir</label><input class="input" id="er-kepsek" value="' + esc(rc.kepsek_nama || '') + '" /></div>' +
              '</div>' +
              '<div class="form-grid-2">' +
                '<div class="field-group"><label>Upload TTD Koordinator (PNG/JPG)</label><input type="file" id="er-koord-ttd" accept="image/*" class="input" /></div>' +
                '<div class="field-group"><label>Upload TTD Kepala Sekolah (PNG/JPG)</label><input type="file" id="er-kepsek-ttd" accept="image/*" class="input" /></div>' +
              '</div>'
            ) : '') +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Mode Nilai Ujian Tasmi\'</label><select class="select" id="er-mode-tasmi"><option value="auto" ' + (calcEdit.modeTasmi !== 'manual' ? 'selected' : '') + '>Otomatis dari Ujian / Tasmi\'</option><option value="manual" ' + (calcEdit.modeTasmi === 'manual' ? 'selected' : '') + '>Isi Sendiri (Manual)</option></select></div>' +
              '<div class="field-group"><label>Mode Nilai Keseharian</label><select class="select" id="er-mode-harian"><option value="auto" ' + (calcEdit.modeHarian !== 'manual' ? 'selected' : '') + '>Otomatis dari Ziyadah / Harian</option><option value="manual" ' + (calcEdit.modeHarian === 'manual' ? 'selected' : '') + '>Isi Sendiri (Manual)</option></select></div>' +
            '</div>' +
            '<div id="er-manual-tasmi-wrap" class="' + (calcEdit.modeTasmi === 'manual' ? '' : 'hidden') + '">' +
              '<label style="font-size:12px;font-weight:700;display:block;margin-bottom:6px">Isi Nilai Ujian Tasmi\' per Surah (0–100):</label>' +
              '<div class="rapor-manual-grid">' +
                calcEdit.rows.map(function (r) {
                  var v = r.nilaiTasmi === '-' ? '' : r.nilaiTasmi;
                  return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px"><span>' + r.no + '. ' + esc(r.nama) + '</span><input type="number" min="0" max="100" class="input er-t-val" data-sno="' + r.surahNo + '" value="' + esc(v) + '" style="width:74px;min-height:34px;padding:4px 8px" placeholder="-" /></div>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div id="er-manual-harian-wrap" class="' + (calcEdit.modeHarian === 'manual' ? '' : 'hidden') + '">' +
              '<label style="font-size:12px;font-weight:700;display:block;margin-bottom:6px">Isi Nilai Keseharian per Surah (0–100):</label>' +
              '<div class="rapor-manual-grid">' +
                calcEdit.rows.map(function (r) {
                  var v = r.nilaiHarian === '-' ? '' : r.nilaiHarian;
                  return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px"><span>' + r.no + '. ' + esc(r.nama) + '</span><input type="number" min="0" max="100" class="input er-h-val" data-sno="' + r.surahNo + '" value="' + esc(v) + '" style="width:74px;min-height:34px;padding:4px 8px" placeholder="-" /></div>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>NISN / Nomor Induk</label><input class="input" id="er-nisn" value="' + esc(rm.nisn || santri.kode_unik || '') + '" /></div>' +
              '<div class="field-group"><label>Semester</label><input class="input" id="er-sem" value="' + esc(rm.semester || '1') + '" /></div>' +
            '</div>' +
            '<div class="form-grid-3">' +
              '<div class="field-group"><label>Bagian B (UMMI / Tahsin)</label><input class="input" id="er-uj" value="' + esc(rm.ummi_jilid || 'ALQURAN') + '" /></div>' +
              '<div class="field-group"><label>Nilai Bagian B</label><input class="input" id="er-un" value="' + esc(rm.ummi_nilai || '85') + '" /></div>' +
              '<div class="field-group"><label>Predikat Bagian B</label><input class="input" id="er-up" value="' + esc(rm.ummi_predikat || 'B') + '" /></div>' +
            '</div>' +
            '<div class="form-grid-3">' +
              '<div class="field-group"><label>Target Bagian B</label><input class="input" id="er-tu" value="' + esc(rm.target_ummi || 'Remaja & Dewasa') + '" /></div>' +
              '<div class="field-group"><label>Pencapaian Bagian B</label><input class="input" id="er-pu" value="' + esc(rm.pencapaian_ummi || 'Alquran') + '" /></div>' +
              '<div class="field-group"><label>Keterangan Al-Qur\'an</label><input class="input" id="er-kq" value="' + esc(rm.ket_quran || '') + '" placeholder="Otomatis jika kosong" /></div>' +
            '</div>' +
            '<div class="field-group"><label>Catatan Siswa</label><textarea class="textarea" id="er-cat">' + esc(rm.catatan_siswa || '') + '</textarea></div>' +
            '<button type="submit" class="btn btn-primary w-full">Simpan Data Rapor</button>' +
          '</form>'
        );
        if ($('#er-mode-tasmi')) {
          $('#er-mode-tasmi').addEventListener('change', function (e) {
            $('#er-manual-tasmi-wrap').classList.toggle('hidden', e.target.value !== 'manual');
          });
        }
        if ($('#er-mode-harian')) {
          $('#er-mode-harian').addEventListener('change', function (e) {
            $('#er-manual-harian-wrap').classList.toggle('hidden', e.target.value !== 'manual');
          });
        }
        var kopImgUrl = rc.kop_img_url || '';
        var koordTtdUrl = rc.koord_ttd_url || '';
        var kepsekTtdUrl = rc.kepsek_ttd_url || '';
        if ($('#er-kop-img')) {
          $('#er-kop-img').addEventListener('change', async function (e) {
            if (e.target.files[0]) {
              kopImgUrl = await readAndCompressImage(e.target.files[0], 1100, 0.85);
              var pv = $('#er-kop-prev');
              if (pv) {
                pv.classList.remove('hidden');
                pv.innerHTML = '<img src="' + esc(kopImgUrl) + '" alt="Kop Rapor" style="max-height:48px;border:1px solid var(--border);border-radius:4px" /> <span class="text-muted" style="font-size:12px">Siap disimpan</span>';
              }
            }
          });
        }
        if ($('#btn-del-rapor-kop')) {
          $('#btn-del-rapor-kop').addEventListener('click', function () {
            kopImgUrl = '';
            if ($('#er-kop-prev')) $('#er-kop-prev').innerHTML = '<span class="text-muted" style="font-size:12px">Kop gambar dihapus (akan pakai kop teks saat disimpan).</span>';
          });
        }
        if ($('#er-koord-ttd')) {
          $('#er-koord-ttd').addEventListener('change', async function (e) {
            if (e.target.files[0]) koordTtdUrl = await readAndCompressImage(e.target.files[0], 360, 0.85);
          });
        }
        if ($('#er-kepsek-ttd')) {
          $('#er-kepsek-ttd').addEventListener('change', async function (e) {
            if (e.target.files[0]) kepsekTtdUrl = await readAndCompressImage(e.target.files[0], 360, 0.85);
          });
        }
        $('#form-edit-rapor').addEventListener('submit', async function (e) {
          e.preventDefault();
          if (isSuperAdmin && $('#er-yay')) {
            await window.IQRA_API.T('settings.save', {
              YAYASAN_NAMA: $('#er-yay').value, RAPOR_KOTA: $('#er-kota').value,
              RAPOR_KOORD_NAMA: $('#er-koord').value, RAPOR_KEPSEK_NAMA: $('#er-kepsek').value,
              RAPOR_KOORD_TTD: koordTtdUrl, RAPOR_KEPSEK_TTD: kepsekTtdUrl,
              RAPOR_KOP_IMG: kopImgUrl
            });
          }
          var tMap = {};
          $$('.er-t-val').forEach(function (inp) { if (inp.value !== '') tMap[inp.getAttribute('data-sno')] = Number(inp.value); });
          var hMap = {};
          $$('.er-h-val').forEach(function (inp) { if (inp.value !== '') hMap[inp.getAttribute('data-sno')] = Number(inp.value); });
          var r = await window.IQRA_API.T('rapor.saveMeta', {
            santri_id: santri.id, nisn: $('#er-nisn').value, semester: $('#er-sem').value,
            ummi_jilid: $('#er-uj').value, ummi_nilai: $('#er-un').value, ummi_predikat: $('#er-up').value,
            target_ummi: $('#er-tu').value, pencapaian_ummi: $('#er-pu').value, ket_quran: $('#er-kq').value,
            mode_nilai_tasmi: $('#er-mode-tasmi') ? $('#er-mode-tasmi').value : 'auto',
            nilai_tasmi_manual: JSON.stringify(tMap),
            mode_nilai_harian: $('#er-mode-harian') ? $('#er-mode-harian').value : 'auto',
            nilai_harian_manual: JSON.stringify(hMap),
            catatan_siswa: $('#er-cat').value
          }, { sesudah: [['progres.detail', { santri_id: santri.id }]] });
          if (r.success) { toast('Data rapor, Kop & TTD berhasil diperbarui!', 'success'); closeModal(); renderProgresPage(); }
        });
      });
    }

    $('#btn-export-xls').addEventListener('click', function () {
      if (typeof XLSX === 'undefined') { toast('Library Excel sedang dimuat...', 'warning'); return; }
      var ws = XLSX.utils.json_to_sheet(d.setoran);
      var wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Riwayat_Tahfidz');
      XLSX.writeFile(wb, 'Rekap_Tahfidz_' + santri.nama.replace(/\s+/g, '_') + '.xlsx');
      toast('File Excel diekspor.', 'success');
    });

    if (isSuperAdmin && $('#btn-issue-cert')) {
      $('#btn-issue-cert').addEventListener('click', function () {
        var curKopTeks = latestCert.kop_teks || ((state.landingData && state.landingData.nama_lembaga) || 'Pesantren Tahfidz Al-Hikmah');
        openModal('Terbitkan / Edit Sertifikat Santri (Khusus Super Admin)',
          '<form id="form-cert" class="form-stack">' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Judul Besar Sertifikat</label><input class="input" id="ct-head" value="' + esc(latestCert.judul_sertifikat || 'Sertifikat') + '" required /></div>' +
              '<div class="field-group"><label>Teks Kop Lembaga pada Sertifikat</label><input class="input" id="ct-kop-teks" value="' + esc(curKopTeks) + '" /></div>' +
            '</div>' +
            '<div class="field-group"><label>Judul Kelulusan</label><input class="input" id="ct-judul" value="' + esc(latestCert.judul_ujian || 'Kelulusan Tahfidz Juz 30') + '" required /></div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Skor Ujian</label><input type="number" min="70" max="100" class="input" id="ct-skor" value="' + esc(latestCert.skor || 96) + '" required /></div>' +
              '<div class="field-group"><label>Tema Template</label><select class="select" id="ct-tema">' +
                ['gontor-emerald', 'klasik-emas', 'minimalis-emerald', 'formal-pesantren'].map(function (tm) {
                  return '<option value="' + tm + '" ' + ((latestCert.tema_template || 'gontor-emerald') === tm ? 'selected' : '') + '>' + tm + '</option>';
                }).join('') +
              '</select></div>' +
            '</div>' +
            '<div class="form-grid-3">' +
              '<div class="field-group"><label>Warna Utama</label><input type="color" class="input" id="ct-c1" value="' + esc(latestCert.warna_utama || '#042f2e') + '" style="height:42px;padding:3px" /></div>' +
              '<div class="field-group"><label>Warna Aksen</label><input type="color" class="input" id="ct-c2" value="' + esc(latestCert.warna_aksen || '#065f46') + '" style="height:42px;padding:3px" /></div>' +
              '<div class="field-group"><label>Warna Latar</label><input type="color" class="input" id="ct-c3" value="' + esc(latestCert.warna_latar || '#faf4e6') + '" style="height:42px;padding:3px" /></div>' +
            '</div>' +
            '<div style="text-align:right"><button type="button" class="btn btn-ghost btn-sm" id="btn-ct-reset-color">Reset Warna Standar Gontor Emerald</button></div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Jabatan Penanda Tangan</label><input class="input" id="ct-jab" value="' + esc(latestCert.ttd_jabatan || 'Mudir Pesantren') + '" /></div>' +
              '<div class="field-group"><label>Nama Penanda Tangan</label><input class="input" id="ct-ttd-nama" value="' + esc(latestCert.ttd_nama || 'KH. Ahmad Fauzi, Lc.') + '" /></div>' +
            '</div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Upload Kop / Logo Khusus Sertifikat (Opsional)</label><input type="file" id="ct-kop-img" accept="image/*" class="input" /></div>' +
              '<div class="field-group"><label>Upload Tanda Tangan Digital (PNG/JPG)</label><input type="file" id="ct-ttd-img" accept="image/*" class="input" /></div>' +
            '</div>' +
            '<div class="field-group"><label>Atau Upload Gambar Sertifikat Jadi (Opsional)</label><input type="file" id="ct-custom" accept="image/*" class="input" /></div>' +
            '<button type="submit" class="btn btn-primary w-full">Terbitkan &amp; Simpan Desain Sertifikat</button>' +
          '</form>'
        );
        var ttdUrl = latestCert.ttd_img_url || '';
        var kopUrl = latestCert.kop_img_url || '';
        var customUrl = '';
        $('#btn-ct-reset-color').addEventListener('click', function () {
          $('#ct-c1').value = '#042f2e';
          $('#ct-c2').value = '#065f46';
          $('#ct-c3').value = '#faf4e6';
        });
        $('#ct-kop-img').addEventListener('change', async function (e) { if (e.target.files[0]) kopUrl = await readAndCompressImage(e.target.files[0], 700, 0.85); });
        $('#ct-ttd-img').addEventListener('change', async function (e) { if (e.target.files[0]) ttdUrl = await readAndCompressImage(e.target.files[0], 400, 0.85); });
        $('#ct-custom').addEventListener('change', async function (e) { if (e.target.files[0]) customUrl = await readAndCompressImage(e.target.files[0], 1100, 0.85); });
        $('#form-cert').addEventListener('submit', async function (e) {
          e.preventDefault();
          var r = await window.IQRA_API.T('sertifikat.issue', {
            santri_id: santri.id, santri_nama: santri.nama,
            judul_sertifikat: $('#ct-head').value, kop_teks: $('#ct-kop-teks').value, kop_img_url: kopUrl,
            warna_utama: $('#ct-c1').value, warna_aksen: $('#ct-c2').value, warna_latar: $('#ct-c3').value,
            judul_ujian: $('#ct-judul').value, skor: $('#ct-skor').value, tema_template: $('#ct-tema').value,
            ttd_jabatan: $('#ct-jab').value, ttd_nama: $('#ct-ttd-nama').value,
            ttd_img_url: ttdUrl, custom_file_url: customUrl
          }, { sesudah: [['progres.detail', { santri_id: santri.id }]] });
          if (r.success) { toast('Sertifikat diterbitkan & desain diperbarui!', 'success'); closeModal(); renderProgresPage(); }
        });
      });
    }
  }

  // =========================================================================
  // PAGE: LEADERBOARD TOP 12 - IQRA CHAMPIONS (Read-Only kecuali Super Admin)
  // =========================================================================
  async function renderLeaderboardPage() {
    var user = window.IQRA_API.getUser();
    var root = $('#app-content');
    var res = await window.IQRA_API.Q('leaderboard.list', {});
    if (!res.success) { toast(res.message, 'error'); return; }
    var d = res.data;
    var isSuperAdmin = user.role === 'SUPER_ADMIN';

    if (!d.aktif && !isSuperAdmin) {
      root.innerHTML =
        '<div class="empty-state"><h3>Leaderboard Sedang Dinonaktifkan</h3>' +
        '<p>Pengelola lembaga menonaktifkan tampilan peringkat untuk sementara waktu.</p></div>';
      return;
    }

    var allItems = d.items || [];
    var classes = d.classes || [];
    var hasServerLbCfg = Boolean(d.lb_config && (d.lb_config.page_title || d.lb_config.arena_brand));
    if (hasServerLbCfg) saveLbTextCache(d.lb_config);
    var lbCfg = d.lb_config || loadLbTextCache() || {};
    var lbTitle = lbCfg.page_title || 'Leaderboard Santri Berprestasi';
    var lbDesc = lbCfg.page_desc || (isSuperAdmin ? 'Anda dapat mengatur visibilitas & tulisan Leaderboard untuk seluruh akun lembaga.' : 'Mode Lihat Saja (Read-Only) — Apresiasi capaian santri lintas jenjang dan halaqah.');
    var lbTop = lbCfg.arena_top || 'TOP 12';
    var lbBrand = lbCfg.arena_brand || 'IQRA CHAMPIONS';
    var lbBadge = lbCfg.arena_badge || 'Nilai & Capaian Juz Terbaik';
    var jenjangs = [];
    allItems.forEach(function (it) {
      if (it.jenjang && jenjangs.indexOf(it.jenjang) === -1) jenjangs.push(it.jenjang);
    });

    root.innerHTML =
      '<div class="page-header">' +
        '<div><h1 id="lb-page-title">' + esc(lbTitle) + '</h1><p id="lb-page-desc">' + esc(lbDesc) + '</p></div>' +
        (isSuperAdmin
          ? '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
              '<button type="button" class="btn btn-outline btn-sm" id="btn-edit-lb-text">Edit Tulisan Leaderboard</button>' +
              '<label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;background:var(--surface);padding:8px 14px;border-radius:10px;border:1px solid var(--border)"><input type="checkbox" id="lb-admin-toggle" ' + (d.aktif ? 'checked' : '') + ' /> Tampilkan Leaderboard</label>' +
            '</div>'
          : '<span class="badge badge-gold">Read-Only</span>') +
      '</div>' +
      '<div class="pill-group" style="margin-bottom:18px;align-items:center">' +
        '<button type="button" class="filter-pill active" data-lb-jen="ALL">Semua Jenjang</button>' +
        jenjangs.map(function (j) { return '<button type="button" class="filter-pill" data-lb-jen="' + esc(j) + '">' + esc(j) + '</button>'; }).join('') +
        '<select id="lb-kelas-pick" class="select" style="width:230px;min-height:36px;margin-left:auto"><option value="ALL">Semua Kelas / Halaqah</option>' +
          classes.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nama_kelas) + '</option>'; }).join('') +
        '</select>' +
      '</div>' +
      '<div class="lb-arena">' +
        '<div class="lb-arena-header">' +
          '<div class="lb-arena-title"><span id="lb-arena-top" class="lb-arena-topnum">' + esc(lbTop) + '</span><span id="lb-arena-brand" class="lb-arena-brand">' + esc(lbBrand) + '</span></div>' +
          '<span id="lb-arena-badge" class="badge badge-gold">' + esc(lbBadge) + '</span>' +
        '</div>' +
        '<div id="lb-cards-slot" class="lb-champions-grid"></div>' +
      '</div>';

    if (!hasServerLbCfg && isSuperAdmin) {
      window.IQRA_API.Q('settings.get', {}).then(function (sRes) {
        if (!sRes || !sRes.success || !sRes.data || !sRes.data.config) return;
        var c = sRes.data.config;
        var syncedLb = {
          page_title: c.LB_PAGE_TITLE || lbTitle,
          page_desc: c.LB_PAGE_DESC || lbDesc,
          arena_top: c.LB_ARENA_TOP || lbTop,
          arena_brand: c.LB_ARENA_BRAND || lbBrand,
          arena_badge: c.LB_ARENA_BADGE || lbBadge
        };
        saveLbTextCache(syncedLb);
        if ($('#lb-page-title')) $('#lb-page-title').textContent = syncedLb.page_title;
        if ($('#lb-page-desc')) $('#lb-page-desc').textContent = syncedLb.page_desc;
        if ($('#lb-arena-top')) $('#lb-arena-top').textContent = syncedLb.arena_top;
        if ($('#lb-arena-brand')) $('#lb-arena-brand').textContent = syncedLb.arena_brand;
        if ($('#lb-arena-badge')) $('#lb-arena-badge').textContent = syncedLb.arena_badge;
      });
    }

    var selJenjang = 'ALL';
    var selKelas = 'ALL';

    function paintCards() {
      var list = allItems.filter(function (it) {
        if (selJenjang !== 'ALL' && it.jenjang !== selJenjang) return false;
        if (selKelas !== 'ALL' && it.kelas_id !== selKelas) return false;
        return true;
      }).slice(0, 12);

      var slot = $('#lb-cards-slot');
      if (!list.length) {
        slot.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:36px;color:#cbd5e1">Belum ada data santri untuk filter ini.</div>';
        return;
      }

      slot.innerHTML = list.map(function (it, idx) {
        var rank = idx + 1;
        var crestSvg = '<svg viewBox="0 0 28 32" width="24" height="28" fill="none" aria-hidden="true">' +
          '<path d="M14 2C8 6 3 10 3 17v13h22V17c0-7-5-11-11-15z" fill="' + (rank <= 3 ? '#c8a253' : 'rgba(255,255,255,0.16)') + '" stroke="#fde68a" stroke-width="1.3"/>' +
          '<path d="M14 8l-4 8 2 5v9h4v-9l2-5-4-8z" fill="#042f2e"/></svg>';
        var portrait = it.foto_url
          ? '<img src="' + esc(it.foto_url) + '" alt="' + esc(it.nama) + '" />'
          : '<div class="champ-portrait-monogram">' + esc(initials(it.nama)) + '</div>';
        return '<article class="champ-card ' + (rank <= 3 ? 'champ-top3' : '') + '">' +
          '<div class="champ-rank-crest">' + crestSvg + '<span class="champ-rank-badge">#' + rank + '</span></div>' +
          '<div class="champ-portrait">' + portrait + '</div>' +
          '<div class="champ-footer">' +
            '<div class="champ-name">' + esc(it.nama) + '</div>' +
            '<div class="champ-class">' + esc(it.kelas_nama) + (it.jenjang ? ' &bull; ' + esc(it.jenjang) : '') + '</div>' +
            '<div class="champ-meta"><span>' + it.total_juz + ' Juz</span>&bull;<span>' + it.total_setoran + ' Setor</span></div>' +
            '<div><span class="champ-score-pill">Skor ' + it.rata_skor + ' &bull; ' + esc(it.predikat.split(' ')[0]) + '</span></div>' +
          '</div>' +
        '</article>';
      }).join('');
    }

    paintCards();

    $$('[data-lb-jen]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selJenjang = btn.getAttribute('data-lb-jen');
        $$('[data-lb-jen]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        paintCards();
      });
    });

    $('#lb-kelas-pick').addEventListener('change', function (e) {
      selKelas = e.target.value;
      paintCards();
    });

    if (isSuperAdmin && $('#lb-admin-toggle')) {
      $('#lb-admin-toggle').addEventListener('change', async function (e) {
        var r = await window.IQRA_API.T('settings.save', {
          LEADERBOARD_AKTIF: e.target.checked ? 'TRUE' : 'FALSE'
        }, { sesudah: [['leaderboard.list', {}], ['dash.data', {}], ['landing.public', {}]] });
        if (r.success) toast('Status Leaderboard diperbarui.', 'success');
      });
    }
    if (isSuperAdmin && $('#btn-edit-lb-text')) {
      $('#btn-edit-lb-text').addEventListener('click', function () {
        openModal('Edit Tulisan & Header Leaderboard',
          '<form id="form-lb-text" class="form-stack">' +
            '<div class="field-group"><label>Judul Halaman Leaderboard</label><input class="input" id="lbc-title" required value="' + esc(lbTitle) + '" /></div>' +
            '<div class="field-group"><label>Deskripsi / Subjudul</label><textarea class="textarea" id="lbc-desc">' + esc(lbDesc) + '</textarea></div>' +
            '<div class="form-grid-3">' +
              '<div class="field-group"><label>Label Angka (Kiri)</label><input class="input" id="lbc-top" value="' + esc(lbTop) + '" /></div>' +
              '<div class="field-group"><label>Judul Utama Arena</label><input class="input" id="lbc-brand" value="' + esc(lbBrand) + '" /></div>' +
              '<div class="field-group"><label>Lencana Kanan</label><input class="input" id="lbc-badge" value="' + esc(lbBadge) + '" /></div>' +
            '</div>' +
            '<button type="submit" class="btn btn-primary w-full">Simpan Tulisan Leaderboard</button>' +
          '</form>'
        );
        $('#form-lb-text').addEventListener('submit', async function (e) {
          e.preventDefault();
          var subBtn = $('#form-lb-text button[type="submit"]');
          var origTxt = subBtn ? subBtn.textContent : '';
          if (subBtn) { subBtn.disabled = true; subBtn.textContent = 'Menyimpan...'; }
          var newLb = {
            page_title: $('#lbc-title').value.trim() || 'Leaderboard Santri Berprestasi',
            page_desc: $('#lbc-desc').value.trim(),
            arena_top: $('#lbc-top').value.trim() || 'TOP 12',
            arena_brand: $('#lbc-brand').value.trim() || 'IQRA CHAMPIONS',
            arena_badge: $('#lbc-badge').value.trim() || 'Nilai & Capaian Juz Terbaik'
          };
          try {
            var r = await window.IQRA_API.T('settings.save', {
              LB_PAGE_TITLE: newLb.page_title,
              LB_PAGE_DESC: newLb.page_desc,
              LB_ARENA_TOP: newLb.arena_top,
              LB_ARENA_BRAND: newLb.arena_brand,
              LB_ARENA_BADGE: newLb.arena_badge
            }, { sesudah: [['leaderboard.list', {}], ['settings.get', {}], ['landing.public', {}]] });
            if (r.success) {
              saveLbTextCache(newLb);
              await window.IQRA_API.Q('leaderboard.list', {}, { paksa: true });
              toast('Tulisan Leaderboard berhasil disimpan permanen!', 'success');
              closeModal();
              renderLeaderboardPage();
            } else {
              toast(r.message || 'Gagal menyimpan tulisan Leaderboard.', 'error');
            }
          } finally {
            if (subBtn) { subBtn.disabled = false; subBtn.textContent = origTxt; }
          }
        });
      });
    }
  }

  // =========================================================================
  // PAGE: LAPORAN PEMBINAAN & BUKTI FOTO (Point 5)
  // =========================================================================
  async function renderPembinaanPage() {
    var user = window.IQRA_API.getUser();
    var root = $('#app-content');
    var res = await window.IQRA_API.Q('pembinaan.list', {});
    var list = res.success ? res.data : [];
    var canCreate = user.role === 'SUPER_ADMIN' || user.role === 'PENGAJAR';

    var createHtml = '';
    if (canCreate) {
      var dirRes = await window.IQRA_API.Q('santri.dir', {});
      var santriList = (dirRes.success ? dirRes.data.santri : []).filter(function (s) { return s.unlocked; });
      createHtml =
        '<form id="form-pembinaan" class="card form-stack" style="margin-bottom:20px">' +
          '<div class="card-head"><h2>Buat Laporan Pembinaan / Kedisiplinan</h2></div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Pilih Santri</label><select class="select" id="pb-santri">' +
              santriList.map(function (s) { return '<option value="' + esc(s.id) + '" ' + (s.id === state.selectedSantriId ? 'selected' : '') + '>' + esc(s.nama) + '</option>'; }).join('') +
            '</select></div>' +
            '<div class="field-group"><label>Kategori</label><select class="select" id="pb-kat"><option>Jarang Hafalan</option><option>Kurang Semangat / Malas</option><option>Pelanggaran Tata Tertib</option><option>Apresiasi Adab</option></select></div>' +
          '</div>' +
          '<div class="field-group"><label>Catatan Lengkap</label><textarea class="textarea" id="pb-note" required placeholder="Jelaskan kendala hafalan atau pelanggaran..."></textarea></div>' +
          '<div class="field-group"><label>Bukti Foto (Langsung Terlihat di Akun Orang Tua)</label><input type="file" id="pb-foto" accept="image/*" class="input" /><img id="pb-foto-prev" class="hidden" style="max-width:240px;border-radius:8px;margin-top:8px" alt="Pratinjau Bukti Foto" /></div>' +
          '<label style="display:flex;align-items:center;gap:8px;font-size:13px"><input type="checkbox" id="pb-wa" checked /> Antrekan ringkasan ke WhatsApp Orang Tua (Fonnte)</label>' +
          '<button type="submit" class="btn btn-primary">Kirim Laporan ke Akun Orang Tua</button>' +
        '</form>';
    }

    root.innerHTML =
      '<div class="page-header"><div><h1>Laporan Pembinaan &amp; Kedisiplinan</h1><p>Bukti foto dan catatan progres kedisiplinan santri langsung tersinkron antara Pengajar dan Orang Tua.</p></div></div>' +
      createHtml +
      '<div class="card"><div class="card-head"><h2>Riwayat Laporan Pembinaan</h2></div>' +
        (list.length ? '<div class="feed-list">' + list.map(function (p) {
          var badge = p.kategori === 'Apresiasi Adab' ? 'badge-emerald' : (p.kategori === 'Pelanggaran Tata Tertib' ? 'badge-red' : 'badge-amber');
          return '<div class="feed-item" style="flex-direction:column;gap:8px">' +
            '<div style="display:flex;justify-content:space-between;width:100%;flex-wrap:wrap;gap:8px">' +
              '<div><strong>' + esc(p.santri_nama) + '</strong><p>' + esc(p.tanggal) + ' oleh ' + esc(p.pelapor_nama) + '</p></div>' +
              '<span class="badge ' + badge + '">' + esc(p.kategori) + '</span>' +
            '</div>' +
            '<p style="margin:0;color:var(--text)">' + esc(p.catatan) + '</p>' +
            (p.bukti_foto_url ? '<img src="' + esc(p.bukti_foto_url) + '" data-lightbox="' + esc(p.bukti_foto_url) + '" alt="Bukti foto pembinaan" style="max-width:280px;border-radius:8px;border:1px solid var(--border);cursor:zoom-in" />' : '') +
            '<div>' + (p.dibaca_ortu === 'TRUE'
              ? '<span class="badge badge-emerald">Sudah Diketahui Orang Tua (' + esc(p.waktu_dibaca) + ')</span>'
              : (user.role === 'SANTRI_ORANG_TUA'
                ? '<button type="button" class="btn btn-primary btn-sm" data-read-pb="' + esc(p.id) + '">Tandai Sudah Dibaca / Diketahui</button>'
                : '<span class="badge badge-amber">Belum dibaca Orang Tua</span>')) +
            '</div>' +
          '</div>';
        }).join('') + '</div>' : '<div class="empty-state"><h3>Tidak ada laporan pembinaan</h3><p>Semua berjalan tertib dan kondusif.</p></div>') +
      '</div>';

    $$('[data-lightbox]').forEach(function (img) {
      img.addEventListener('click', function () {
        openModal('Bukti Foto Laporan', '<img src="' + esc(img.getAttribute('data-lightbox')) + '" alt="Bukti Foto" style="width:100%;border-radius:10px" />');
      });
    });

    if (canCreate) {
      state.pembinaanPhotoDataUrl = '';
      $('#pb-foto').addEventListener('change', async function (e) {
        if (!e.target.files[0]) return;
        state.pembinaanPhotoDataUrl = await readAndCompressImage(e.target.files[0], 900, 0.8);
        $('#pb-foto-prev').src = state.pembinaanPhotoDataUrl;
        $('#pb-foto-prev').classList.remove('hidden');
      });
      $('#form-pembinaan').addEventListener('submit', async function (e) {
        e.preventDefault();
        var fotoUrl = state.pembinaanPhotoDataUrl;
        if (fotoUrl && fotoUrl.indexOf('data:') === 0 && window.IQRA_API.isLiveMode()) {
          fotoUrl = await persistMediaFile(fotoUrl, 'pembinaan', 'bukti_' + Date.now() + '.jpg');
        }
        var r = await window.IQRA_API.T('pembinaan.create', {
          santri_id: $('#pb-santri').value, kategori: $('#pb-kat').value,
          catatan: $('#pb-note').value, bukti_foto_url: fotoUrl, kirim_wa: $('#pb-wa').checked
        }, { sesudah: [['pembinaan.list', {}]] });
        if (r.success) { toast('Laporan pembinaan terkirim ke Orang Tua.', 'success'); renderPembinaanPage(); }
        else toast(r.message, 'error');
      });
    }

    $$('[data-read-pb]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var r = await window.IQRA_API.T('pembinaan.markRead', { id: b.getAttribute('data-read-pb') }, { sesudah: [['pembinaan.list', {}]] });
        if (r.success) { toast('Laporan ditandai sudah diketahui.', 'success'); renderPembinaanPage(); }
      });
    });
  }

  // =========================================================================
  // PAGE: PENGATURAN SUPER ADMIN (Landing CMS, Galeri, Palet Warna, Fonnte)
  // =========================================================================
  async function renderPengaturanPage() {
    var root = $('#app-content');
    var sRes = await window.IQRA_API.Q('settings.get', {});
    var tRes = await window.IQRA_API.Q('wa.templates', {});
    var lRes = await window.IQRA_API.Q('landing.public', {});
    var uRes = await window.IQRA_API.Q('users.list', { role: 'SANTRI_ORANG_TUA' });
    var cRes = await window.IQRA_API.Q('kelas.list', {});
    var dbRes = state.settingsTab === 'keamanan' ? await window.IQRA_API.Q('db.status', {}) : null;
    if (!sRes.success) { renderForbidden(sRes.message); return; }

    var cfg = sRes.data.config;
    var sec = sRes.data.secrets.FONNTE_TOKEN;
    var tpls = tRes.success ? tRes.data : [];
    var galeri = (lRes.success && lRes.data.galeri) ? lRes.data.galeri : [];
    var santriTargets = uRes.success ? uRes.data : [];
    var kelasTargets = cRes.success ? cRes.data : [];

    var activeJenjangs = String(cfg.JENJANG_AKTIF || '').split(',').map(function (s) { return s.trim(); });

    var bodyHtml = '';
    if (state.settingsTab === 'identitas') {
      var lpProgList = DEFAULT_LP_PROGRAMS.slice();
      if (cfg.LP_PROGRAMS) {
        try { var pParsed = JSON.parse(cfg.LP_PROGRAMS); if (Array.isArray(pParsed) && pParsed.length) lpProgList = pParsed; } catch (e) {}
      }
      var lpKeungList = DEFAULT_LP_KEUNGGULAN.slice();
      if (cfg.LP_KEUNGGULAN) {
        try { var kParsed = JSON.parse(cfg.LP_KEUNGGULAN); if (Array.isArray(kParsed) && kParsed.length) lpKeungList = kParsed; } catch (e) {}
      }
      bodyHtml =
        '<form id="form-cfg" class="card form-stack">' +
          '<div class="card-head"><h2>Identitas Lembaga, Jenjang &amp; Landing Page CMS</h2></div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Nama Sekolah / Yayasan / Pesantren</label><input class="input" id="cfg-nama" value="' + esc(cfg.NAMA_LEMBAGA) + '" /></div>' +
            '<div class="field-group"><label>Tipe Lembaga</label><select class="select" id="cfg-tipe"><option ' + (cfg.TIPE_LEMBAGA === 'Sekolah' ? 'selected' : '') + '>Sekolah</option><option ' + (cfg.TIPE_LEMBAGA === 'Yayasan' ? 'selected' : '') + '>Yayasan</option><option ' + (cfg.TIPE_LEMBAGA === 'Pesantren' ? 'selected' : '') + '>Pesantren</option></select></div>' +
          '</div>' +
          '<div class="field-group"><label>Pilihan Jenjang Aktif</label><div style="display:flex;flex-wrap:wrap;gap:12px">' +
            ['TK', 'SD', 'SMP', 'SMA', 'Pesantren'].map(function (j) {
              return '<label style="display:flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" name="cfg_jenjang" value="' + j + '" ' + (activeJenjangs.indexOf(j) !== -1 ? 'checked' : '') + ' /> ' + j + '</label>';
            }).join('') +
          '</div></div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Upload Logo Lembaga (Terpisah dari Logo IQRA)</label><input type="file" id="cfg-logo" accept="image/*" class="input" /></div>' +
            '<div class="field-group"><label>Upload Foto Background Hero Landing Page</label><input type="file" id="cfg-hero-bg" accept="image/*" class="input" /></div>' +
          '</div>' +
          '<div class="field-group">' +
            '<label>Kecerahan Foto Background Hero (<span id="cfg-bright-val">' + esc(cfg.HERO_BRIGHTNESS || '50') + '%</span>)</label>' +
            '<input type="range" id="cfg-hero-bright" min="20" max="100" value="' + esc(cfg.HERO_BRIGHTNESS || '50') + '" class="w-full" />' +
            '<div id="cfg-hero-preview" style="margin-top:8px;position:relative;height:96px;border-radius:10px;overflow:hidden;border:1px solid var(--border);background:var(--primary)">' +
              '<div id="cfg-hero-prev-bg" style="position:absolute;inset:0;background-size:cover;background-position:center;background-image:' + (cfg.HERO_BG_URL ? 'url(\'' + esc(cfg.HERO_BG_URL) + '\')' : 'none') + '"></div>' +
              '<div id="cfg-hero-prev-scrim" style="position:absolute;inset:0;background:rgba(4,47,46,0.75)"></div>' +
              '<div style="position:relative;z-index:2;padding:14px 16px;color:#fff"><strong>Pratinjau Kecerahan Hero Landing Page</strong><br/><small style="opacity:0.85">Geser slider untuk melihat kecerahan latar secara langsung</small></div>' +
            '</div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div class="field-group"><label>Judul Hero</label><input class="input" id="cfg-ht" value="' + esc(cfg.HERO_TITLE) + '" /></div>' +
            '<div class="field-group"><label>Sorotan Emas Hero</label><input class="input" id="cfg-hh" value="' + esc(cfg.HERO_HIGHLIGHT) + '" /></div>' +
          '</div>' +
          '<div class="field-group"><label>Subjudul Hero</label><textarea class="textarea" id="cfg-hs">' + esc(cfg.HERO_SUBTITLE) + '</textarea></div>' +
          '<div class="field-group"><label>Tentang Lembaga</label><textarea class="textarea" id="cfg-tentang">' + esc(cfg.TENTANG_LEMBAGA || '') + '</textarea></div>' +
          '<div class="card" style="background:var(--surface-alt);padding:14px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
              '<div><strong style="font-size:13.5px">Edit Bagian "Program &amp; Modul Tahfidz" (Landing Page)</strong><p class="text-muted" style="margin:2px 0 0;font-size:12px">Tampil horizontal di HP dan bebas ubah judul maupun deskripsi tiap kartu.</p></div>' +
              '<button type="button" class="btn btn-outline btn-sm" id="btn-add-lp-prog">+ Tambah Modul</button>' +
            '</div>' +
            '<div class="field-group" style="margin-bottom:10px"><label>Judul Bagian Program</label><input class="input" id="cfg-lp-prog-title" value="' + esc(cfg.LP_PROGRAM_TITLE || 'Program & Modul Tahfidz') + '" /></div>' +
            '<div id="cfg-lp-prog-list" class="form-stack"></div>' +
          '</div>' +
          '<div class="card" style="background:var(--surface-alt);padding:14px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
              '<div><strong style="font-size:13.5px">Edit Bagian "Keunggulan Arsitektur IQRA" (Landing Page)</strong><p class="text-muted" style="margin:2px 0 0;font-size:12px">Tampil horizontal di HP dan bebas ubah label maupun kalimat keunggulannya.</p></div>' +
              '<button type="button" class="btn btn-outline btn-sm" id="btn-add-lp-keung">+ Tambah Keunggulan</button>' +
            '</div>' +
            '<div class="field-group" style="margin-bottom:10px"><label>Judul Bagian Keunggulan</label><input class="input" id="cfg-lp-keung-title" value="' + esc(cfg.LP_KEUNGGULAN_TITLE || 'Keunggulan Arsitektur IQRA') + '" /></div>' +
            '<div id="cfg-lp-keung-list" class="form-stack"></div>' +
          '</div>' +
          '<div class="form-grid-3">' +
            '<div class="field-group"><label>Telepon / WA</label><input class="input" id="cfg-tel" value="' + esc(cfg.TELEPON) + '" /></div>' +
            '<div class="field-group"><label>Email</label><input class="input" id="cfg-em" value="' + esc(cfg.EMAIL) + '" /></div>' +
            '<div class="field-group"><label>Alamat</label><input class="input" id="cfg-al" value="' + esc(cfg.ALAMAT) + '" /></div>' +
          '</div>' +
          '<div class="field-group"><label>Pesan Notifikasi Ujian (Tampil di Dashboard Super Admin saat Ujian Berlangsung)</label>' +
            '<input class="input" id="cfg-exam-msg" value="' + esc(cfg.PESAN_NOTIF_UJIAN || "Sedang berlangsung Ujian Tahfidz — Semangat untuk seluruh Asatidz dan Santri, semoga dimudahkan dan meraih hasil Mumtaz!") + '" />' +
          '</div>' +
          '<label style="display:flex;align-items:center;gap:8px;font-size:13px"><input type="checkbox" id="cfg-lb" ' + (cfg.LEADERBOARD_AKTIF === 'TRUE' ? 'checked' : '') + ' /> Aktifkan Fitur Leaderboard Santri</label>' +
          '<button type="submit" class="btn btn-primary btn-lg">Simpan Perubahan Landing Page &amp; Lembaga</button>' +
        '</form>';
    } else if (state.settingsTab === 'palet') {
      bodyHtml =
        '<div class="card form-stack">' +
          '<div class="card-head"><h2>Palet Warna &amp; Implementasi Desain UI/UX Global (Super Admin)</h2><span class="badge badge-gold">Berubah Seketika ke Seluruh Aplikasi</span></div>' +
          '<p class="text-muted" style="margin:0">Unggah gambar referensi desain UI/UX agar sistem mengekstrak palet warna secara otomatis, pilih preset resmi, atau kembalikan ke desain awal IQRA kapan saja.</p>' +
          '<div class="card" style="background:var(--surface-alt);padding:14px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
              '<div style="flex:1;min-width:220px"><strong style="display:block;font-size:13.5px">Upload Referensi Desain UI/UX (Otomatis Ekstrak Tema)</strong><span class="text-muted" style="font-size:12px">Mendukung screenshot landing page, aplikasi, atau palet warna JPG/PNG.</span></div>' +
              '<input type="file" id="pal-ref-upload" accept="image/*" class="input" style="max-width:280px" />' +
            '</div>' +
            (cfg.UI_REF_IMAGE ? '<div id="pal-ref-preview" style="margin-top:10px;display:flex;align-items:center;gap:10px"><img src="' + esc(cfg.UI_REF_IMAGE) + '" alt="Referensi UI/UX" style="height:56px;border-radius:6px;border:1px solid var(--border)" /><span class="text-muted" style="font-size:12px">Desain UI/UX referensi sedang aktif.</span></div>' : '<div id="pal-ref-preview" class="hidden" style="margin-top:10px"></div>') +
          '</div>' +
          '<div class="palette-grid">' +
            PALETTE_PRESETS.map(function (p) {
              return '<button type="button" class="palette-card ' + (cfg.THEME_PRESET === p.id ? 'active' : '') + '" data-preset="' + esc(p.id) + '">' +
                '<div class="swatch-row"><span class="swatch-dot" style="background:' + p.primary + '"></span><span class="swatch-dot" style="background:' + p.secondary + '"></span><span class="swatch-dot" style="background:' + p.accent + '"></span></div>' +
                '<strong style="font-size:13px;color:var(--text)">' + esc(p.name) + '</strong>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="form-grid-3">' +
            '<div class="field-group"><label>Warna Primary</label><input type="color" class="input" id="pal-pri" value="' + esc(cfg.THEME_PRIMARY || '#042f2e') + '" style="height:46px;padding:4px" /></div>' +
            '<div class="field-group"><label>Warna Secondary</label><input type="color" class="input" id="pal-sec" value="' + esc(cfg.THEME_SECONDARY || '#065f46') + '" style="height:46px;padding:4px" /></div>' +
            '<div class="field-group"><label>Warna Accent (Sorotan)</label><input type="color" class="input" id="pal-acc" value="' + esc(cfg.THEME_ACCENT || '#c8a253') + '" style="height:46px;padding:4px" /></div>' +
          '</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary" id="btn-save-pal">Terapkan Desain ke Seluruh Sistem</button>' +
            '<button type="button" class="btn btn-outline" id="btn-reset-pal">Kembalikan ke Desain Awal IQRA</button>' +
          '</div>' +
        '</div>';
    } else if (state.settingsTab === 'galeri') {
      bodyHtml =
        '<div class="dash-2col">' +
          '<form id="form-galeri" class="card form-stack">' +
            '<div class="card-head"><h2>Tambah Foto Kegiatan ke Landing Page</h2></div>' +
            '<div class="field-group"><label>Judul Kegiatan</label><input class="input" id="gal-judul" required placeholder="Misal: Wisuda Tahfidz Angkatan V" /></div>' +
            '<div class="field-group"><label>Tanggal</label><input type="date" class="input" id="gal-tgl" value="' + new Date().toISOString().slice(0, 10) + '" /></div>' +
            '<div class="field-group"><label>Keterangan Singkat</label><input class="input" id="gal-ket" placeholder="Aula Pondok / Halaman Sekolah" /></div>' +
            '<div class="field-group"><label>Upload Foto Kegiatan</label><input type="file" id="gal-file" accept="image/*" class="input" required /></div>' +
            '<button type="submit" class="btn btn-primary">Publikasikan ke Landing Page</button>' +
          '</form>' +
          '<div class="card"><div class="card-head"><h2>Galeri Aktif (' + galeri.length + ')</h2></div>' +
            '<div class="feed-list">' + galeri.map(function (g) {
              return '<div class="feed-item"><div style="display:flex;gap:10px;align-items:center"><img src="' + esc(g.foto_url) + '" alt="' + esc(g.judul) + '" style="width:64px;height:48px;object-fit:cover;border-radius:6px" /><div><strong>' + esc(g.judul) + '</strong><p>' + esc(g.tanggal) + '</p></div></div><button type="button" class="btn btn-outline-danger btn-sm" data-del-gal="' + esc(g.id) + '">Hapus</button></div>';
            }).join('') + '</div>' +
          '</div>' +
        '</div>';
    } else if (state.settingsTab === 'fonnte') {
      bodyHtml =
        '<div class="dash-2col">' +
          '<div class="dash-col">' +
            '<div class="card form-stack">' +
              '<div class="card-head"><h2>Integrasi WhatsApp Fonnte</h2><span class="badge ' + (sec.ada ? 'badge-emerald' : 'badge-amber') + '">' + (sec.ada ? 'Tersimpan: ' + esc(sec.tersamar) : 'Belum Diatur') + '</span></div>' +
              '<div class="field-group"><label>API Token Fonnte (Aman di Script Properties)</label><input type="password" class="input" id="fn-token" placeholder="Masukkan token Fonnte..." /></div>' +
              '<div style="display:flex;gap:8px"><button type="button" class="btn btn-primary btn-sm" id="btn-save-fn">Simpan Token</button><button type="button" class="btn btn-outline btn-sm" id="btn-test-fn">Uji Kirim WA</button></div>' +
            '</div>' +
            '<div class="card form-stack">' +
              '<div class="card-head"><h2>Kirim Pesan WA ke Santri / Orang Tua</h2></div>' +
              '<div class="form-grid-2">' +
                '<div class="field-group"><label>Mode Tujuan</label><select class="select" id="wa-target-mode"><option value="santri">Pilih Nama Murid</option><option value="kelas">Semua Murid di Kelas</option></select></div>' +
                '<div class="field-group" id="wa-santri-wrap"><label>Pilih Nama Murid</label><select class="select" id="wa-target-santri">' +
                  santriTargets.map(function (s) { return '<option value="' + esc(s.id) + '" data-nama="' + esc(s.nama) + '" data-kelas="' + esc(s.kelas_ids) + '">' + esc(s.nama) + ' (' + esc(s.no_wa_ortu || 'No WA kosong') + ')</option>'; }).join('') +
                '</select></div>' +
                '<div class="field-group hidden" id="wa-kelas-wrap"><label>Pilih Kelas</label><select class="select" id="wa-target-kelas">' +
                  kelasTargets.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nama_kelas) + '</option>'; }).join('') +
                '</select></div>' +
              '</div>' +
              '<div class="field-group"><label>Isi Pesan (Otomatis Terisi Nama Murid)</label><textarea class="textarea" id="wa-direct-msg" style="min-height:90px"></textarea></div>' +
              '<button type="button" class="btn btn-primary" id="btn-send-direct-wa">Kirim Pesan WhatsApp (Fonnte)</button>' +
            '</div>' +
          '</div>' +
          '<div class="card form-stack">' +
            '<div class="card-head"><h2>Editor Template Pesan Otomatis</h2></div>' +
            '<div class="field-group"><label>Peruntukan Informasi</label><select class="select" id="tpl-select">' + tpls.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.nama_template) + '</option>'; }).join('') + '</select></div>' +
            '<div class="var-chips">' + ['{{nama_lembaga}}', '{{nama_santri}}', '{{kelas}}', '{{surah}}', '{{predikat}}', '{{catatan}}'].map(function (v) { return '<button type="button" class="var-chip" data-ins-var="' + v + '">' + v + '</button>'; }).join('') + '</div>' +
            '<textarea class="textarea" id="tpl-body" style="min-height:110px"></textarea>' +
            '<div class="wa-bubble" id="tpl-preview"></div>' +
            '<button type="button" class="btn btn-primary" id="btn-save-tpl">Simpan Template</button>' +
          '</div>' +
        '</div>';
    } else if (state.settingsTab === 'hof') {
      var hofLp = lRes.success ? lRes.data : {};
      var hofItems = Array.isArray(hofLp.hof_items) ? hofLp.hof_items.slice() : [];
      if (!hofItems.length && cfg.HOF_ITEMS) {
        try { hofItems = JSON.parse(cfg.HOF_ITEMS); } catch (e) {}
      }
      var curPos = cfg.HOF_POSITION || hofLp.hof_position || 'after-stats';
      var isHofOn = String(cfg.HOF_AKTIF == null ? (hofLp.hof_aktif != null ? hofLp.hof_aktif : 'true') : cfg.HOF_AKTIF).toLowerCase() === 'true';
      bodyHtml =
        '<div class="dash-2col">' +
          '<div class="card form-stack">' +
            '<div class="card-head"><h2>Pengaturan Tampilan &amp; Posisi Hall of Fame</h2><span class="badge ' + (isHofOn ? 'badge-emerald' : 'badge-amber') + '">' + (isHofOn ? 'Aktif di Landing' : 'Disembunyikan') + '</span></div>' +
            '<p class="text-muted" style="margin:0;font-size:12.5px">Etalase khusus santri paling berprestasi di halaman depan (Landing Page). Bebas ubah siapa yang ditampilkan, asal, jumlah hafalan, foto, dan letak posisinya.</p>' +
            '<label style="display:flex;align-items:center;gap:8px;font-size:13px"><input type="checkbox" id="hof-aktif" ' + (isHofOn ? 'checked' : '') + ' /> Tampilkan Leaderboard Berprestasi di Landing Page</label>' +
            '<div class="field-group"><label>Letak / Posisi di Halaman Depan</label><select class="select" id="hof-pos">' +
              [
                { v: 'after-stats', l: 'Tepat di Bawah Hero & Statistik (Rekomendasi)' },
                { v: 'after-about', l: 'Di Bawah Bagian Tentang Lembaga' },
                { v: 'after-program', l: 'Di Bawah Program & Modul Tahfidz' },
                { v: 'after-asatidz', l: 'Di Bawah Jajaran Asatidz' },
                { v: 'before-contact', l: 'Di Atas Bagian Kontak & Pendaftaran' }
              ].map(function (o) {
                return '<option value="' + o.v + '" ' + (curPos === o.v ? 'selected' : '') + '>' + o.l + '</option>';
              }).join('') +
            '</select></div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Judul Kaligrafi Atas</label><input class="input" id="hof-sub" value="' + esc(cfg.HOF_SUBTITLE || hofLp.hof_subtitle || 'Daftar Kehormatan Tahfidz') + '" /></div>' +
              '<div class="field-group"><label>Judul Besar Bawah (Uppercase)</label><input class="input" id="hof-title" value="' + esc(cfg.HOF_TITLE || hofLp.hof_title || 'SANTRI BERPRESTASI') + '" /></div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-primary" id="btn-save-hof-meta">Simpan Pengaturan Hall of Fame</button>' +
              '<button type="button" class="btn btn-outline" id="btn-preview-hof">Lihat di Landing Page</button>' +
            '</div>' +
          '</div>' +
          '<div class="card form-stack">' +
            '<div class="card-head"><h2>Daftar Santri Tampil (' + hofItems.length + ')</h2><button type="button" class="btn btn-primary btn-sm" id="btn-add-hof">+ Tambah Santri Berprestasi</button></div>' +
            '<div class="feed-list">' +
              (hofItems.length ? hofItems.map(function (it, idx) {
                return '<div class="feed-item" style="align-items:center">' +
                  '<div style="display:flex;gap:10px;align-items:center;min-width:0">' +
                    (it.foto_url
                      ? '<img src="' + esc(it.foto_url) + '" alt="' + esc(it.nama) + '" style="width:46px;height:56px;object-fit:cover;border-radius:6px;flex-shrink:0" />'
                      : '<div style="width:46px;height:56px;border-radius:6px;background:var(--primary);color:#fde68a;display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0">' + initials(it.nama) + '</div>') +
                    '<div style="min-width:0">' +
                      '<strong>#' + (idx + 1) + ' ' + esc(it.nama) + '</strong>' +
                      '<p style="margin:2px 0 0;font-size:12px">' + esc(it.asal || '-') + ' &bull; <strong>' + esc(it.hafalan || it.jumlah_hafalan || '-') + '</strong></p>' +
                      (it.prestasi ? '<small style="color:var(--accent);font-weight:600">' + esc(it.prestasi) + '</small>' : '') +
                    '</div>' +
                  '</div>' +
                  '<div style="display:flex;gap:4px;flex-wrap:wrap;flex-shrink:0">' +
                    '<button type="button" class="btn btn-outline btn-sm" data-hof-up="' + idx + '" title="Naikkan">&uarr;</button>' +
                    '<button type="button" class="btn btn-outline btn-sm" data-hof-down="' + idx + '" title="Turunkan">&darr;</button>' +
                    '<button type="button" class="btn btn-outline btn-sm" data-hof-edit="' + idx + '">Edit</button>' +
                    '<button type="button" class="btn btn-outline-danger btn-sm" data-hof-del="' + idx + '">Hapus</button>' +
                  '</div>' +
                '</div>';
              }).join('') : '<div class="empty-state" style="padding:20px"><h3>Daftar Masih Kosong</h3><p>Klik "+ Tambah Santri Berprestasi" untuk menampilkan santri pilihan di Landing Page.</p></div>') +
            '</div>' +
          '</div>' +
        '</div>';
    } else {
      var gSec = (sRes.data.secrets && sRes.data.secrets.GOOGLE_CLIENT_ID) ? sRes.data.secrets.GOOGLE_CLIENT_ID : { ada: false, nilai_publik: '' };
      var sSec = (sRes.data.secrets && sRes.data.secrets.SESSION_SECRET) ? sRes.data.secrets.SESSION_SECRET : { ada: true };
      var emUser = (sRes.data.secrets && sRes.data.secrets.EMERGENCY_USER) ? sRes.data.secrets.EMERGENCY_USER : 'darurat';
      var originUrl = (window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : 'https://USERNAME.github.io';
      bodyHtml =
        '<div class="dash-2col">' +
          '<div class="dash-col">' +
            '<div class="card form-stack">' +
              '<div class="card-head"><h2>Google OAuth Client ID (Auth Client)</h2><span class="badge ' + (gSec.ada ? 'badge-emerald' : 'badge-amber') + '">' + (gSec.ada ? 'Aktif' : 'Belum Diatur') + '</span></div>' +
              '<p class="text-muted" style="margin:0;font-size:12.5px">Aktifkan tombol <strong>Masuk dengan Google</strong> di halaman Login. Token Google diverifikasi langsung oleh server GAS dan dicocokkan dengan email pengguna aktif.</p>' +
              '<div class="field-group"><label>Authorized JavaScript Origin (Salin ke Google Cloud Console)</label>' +
                '<div style="display:flex;gap:8px"><input class="input" id="oauth-origin-val" readonly value="' + esc(originUrl) + '" /><button type="button" class="btn btn-outline btn-sm" id="btn-copy-origin">Salin</button></div>' +
              '</div>' +
              '<div class="field-group"><label>Google Client ID (Script Properties)</label>' +
                '<input class="input" id="sec-google-cid" value="' + esc(gSec.nilai_publik || '') + '" placeholder="Contoh: 1234567890-xxxx.apps.googleusercontent.com" />' +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
                '<button type="button" class="btn btn-primary btn-sm" id="btn-save-gcid">Simpan Client ID</button>' +
                '<button type="button" class="btn btn-outline-danger btn-sm" id="btn-del-gcid">Hapus Client ID</button>' +
              '</div>' +
            '</div>' +
            '<div class="card form-stack">' +
              '<div class="card-head"><h2>Pemisahan Database Spreadsheet (4 File Terpisah)</h2><span class="badge ' + ((dbRes && dbRes.success && dbRes.data.mode === 'terpisah') ? 'badge-emerald' : 'badge-amber') + '">' + ((dbRes && dbRes.success && dbRes.data.mode === 'terpisah') ? '4 Database Terpisah Aktif' : 'Mode 1 File Gabungan') + '</span></div>' +
              '<p class="text-muted" style="margin:0;font-size:12.5px">Pisahkan database secara otomatis agar beban baca/tulis jauh lebih ringan saat santri dan pengajar bertambah: <strong>Database Utama</strong>, <strong>Database Pengajar</strong>, <strong>Database Santri &amp; Rapor</strong>, serta <strong>Database Hafalan &amp; Ujian</strong>.</p>' +
              '<div class="feed-list">' +
                ((dbRes && dbRes.success && dbRes.data.shards) ? dbRes.data.shards.map(function (sh) {
                  return '<div class="feed-item" style="align-items:center">' +
                    '<div style="min-width:0"><strong>' + esc(sh.nama) + '</strong><p style="margin:2px 0 0;font-size:11.5px">Tabel: <code>' + esc((sh.sheets || []).join(', ')) + '</code></p></div>' +
                    '<div style="display:flex;gap:6px;align-items:center;flex-shrink:0">' +
                      '<span class="badge ' + (sh.aktif ? 'badge-emerald' : 'badge-amber') + '">' + (sh.aktif ? 'Aktif' : 'Belum Dipisah') + '</span>' +
                      (sh.url ? '<a class="btn btn-outline btn-sm" href="' + esc(sh.url) + '" target="_blank" rel="noopener">Buka Sheet</a>' : '') +
                    '</div>' +
                  '</div>';
                }).join('') : '') +
              '</div>' +
              '<div><button type="button" class="btn btn-primary btn-sm" id="btn-split-db">' + ((dbRes && dbRes.success && dbRes.data.mode === 'terpisah') ? 'Sinkronkan Ulang 4 Database' : 'Pisahkan Database ke 4 Spreadsheet Sekarang') + '</button></div>' +
            '</div>' +
            '<div class="card form-stack">' +
              '<div class="card-head"><h2>Keamanan Script Properties</h2><span class="badge badge-emerald">Terproteksi</span></div>' +
              '<div class="feed-list">' +
                '<div class="feed-item"><div><strong>SESSION_SECRET (HMAC-SHA256)</strong><p>Dibangkitkan otomatis saat setupAppEnvironment() untuk tanda tangan sesi.</p></div><span class="badge ' + (sSec.ada ? 'badge-emerald' : 'badge-amber') + '">' + (sSec.ada ? 'Aktif' : 'Siap Auto') + '</span></div>' +
                '<div class="feed-item"><div><strong>Akses Darurat Admin</strong><p>Username: <code>' + esc(emUser) + '</code> (Lockout 15 menit setelah 5x salah)</p></div><span class="badge badge-blue">Terlindungi</span></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="card form-stack">' +
            '<div class="card-head"><h2>Migrasi &amp; Sinkronisasi Database Spreadsheet</h2><span class="badge badge-gold">Read-Only App Lama</span></div>' +
            '<p class="text-muted" style="margin:0;font-size:12.5px">Impor &amp; sinkronkan data dari Spreadsheet IQRA versi lama secara idempoten (berbasis nama header, tanpa menyentuh file sumber). Lakukan <strong>Pindai (Dry-Run)</strong> terlebih dahulu sebelum sinkronisasi delta.</p>' +
            '<div class="field-group"><label>ID atau URL Spreadsheet Sumber (Lama)</label>' +
              '<input class="input" id="mig-src-id" placeholder="Tempelkan URL atau ID Spreadsheet Google lama..." />' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-outline" id="btn-mig-scan">1. Pindai (Dry-Run)</button>' +
              '<button type="button" class="btn btn-primary" id="btn-mig-run">2. Jalankan Sinkronisasi Delta</button>' +
            '</div>' +
            '<div id="mig-result-slot"></div>' +
          '</div>' +
        '</div>';
    }

    root.innerHTML =
      '<div class="page-header"><div><h1>Pengaturan &amp; Tampilan Super Admin</h1><p>Kontrol penuh identitas lembaga, foto background &amp; galeri landing page, Hall of Fame, palet warna global, WhatsApp Fonnte, OAuth &amp; Migrasi Database.</p></div></div>' +
      '<div class="pill-group" style="margin-bottom:18px">' +
        '<button type="button" class="filter-pill ' + (state.settingsTab === 'identitas' ? 'active' : '') + '" data-cfgtab="identitas">1. Identitas &amp; Landing CMS</button>' +
        '<button type="button" class="filter-pill ' + (state.settingsTab === 'palet' ? 'active' : '') + '" data-cfgtab="palet">2. Palet Warna Global</button>' +
        '<button type="button" class="filter-pill ' + (state.settingsTab === 'galeri' ? 'active' : '') + '" data-cfgtab="galeri">3. Galeri Foto Kegiatan</button>' +
        '<button type="button" class="filter-pill ' + (state.settingsTab === 'fonnte' ? 'active' : '') + '" data-cfgtab="fonnte">4. WhatsApp Fonnte</button>' +
        '<button type="button" class="filter-pill ' + (state.settingsTab === 'keamanan' ? 'active' : '') + '" data-cfgtab="keamanan">5. Keamanan, OAuth &amp; Migrasi</button>' +
        '<button type="button" class="filter-pill ' + (state.settingsTab === 'hof' ? 'active' : '') + '" data-cfgtab="hof">6. Leaderboard Landing (Hall of Fame)</button>' +
      '</div>' +
      '<div id="landing-saved-banner-slot"></div>' + bodyHtml;

    if (state.lastLandingSavedMsg) {
      var prevMsg = state.lastLandingSavedMsg;
      state.lastLandingSavedMsg = '';
      var bSlot = $('#landing-saved-banner-slot');
      if (bSlot) {
        bSlot.innerHTML =
          '<div class="landing-saved-banner" role="status">' +
            '<div><strong>&#10003; Berhasil Diperbarui:</strong> ' + esc(prevMsg) + '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-banner-preview-lp">Lihat Hasil di Landing Page</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="btn-banner-close-lp">Tutup</button>' +
            '</div>' +
          '</div>';
        if ($('#btn-banner-preview-lp')) $('#btn-banner-preview-lp').addEventListener('click', function () { switchView('landing'); });
        if ($('#btn-banner-close-lp')) $('#btn-banner-close-lp').addEventListener('click', function () { bSlot.innerHTML = ''; });
      }
    }

    $$('[data-cfgtab]').forEach(function (b) { b.addEventListener('click', function () { state.settingsTab = b.getAttribute('data-cfgtab'); renderPengaturanPage(); }); });

    if (state.settingsTab === 'identitas') {
      var upLogo = cfg.LOGO_LEMBAGA || '';
      var upHeroBg = cfg.HERO_BG_URL || '';

      function renderProgCmsRows() {
        var box = $('#cfg-lp-prog-list');
        if (!box) return;
        box.innerHTML = lpProgList.map(function (it, i) {
          return '<div class="cms-list-row" data-prog-idx="' + i + '">' +
            '<div class="form-grid-3">' +
              '<div class="field-group"><label>Nomor / Kode</label><input class="input lp-p-no" value="' + esc(it.no || String(i + 1).padStart(2, '0')) + '" /></div>' +
              '<div class="field-group"><label>Judul Modul</label><input class="input lp-p-judul" value="' + esc(it.judul || '') + '" /></div>' +
              '<div class="field-group" style="justify-content:flex-end"><label>&nbsp;</label><button type="button" class="btn btn-outline-danger btn-sm" data-del-lp-prog="' + i + '">Hapus Modul</button></div>' +
            '</div>' +
            '<div class="field-group"><label>Deskripsi Singkat</label><input class="input lp-p-desc" value="' + esc(it.deskripsi || '') + '" /></div>' +
          '</div>';
        }).join('');
        $$('[data-del-lp-prog]', box).forEach(function (btn) {
          btn.addEventListener('click', function () {
            collectProgCmsRows();
            var idx = Number(btn.getAttribute('data-del-lp-prog'));
            if (lpProgList.length <= 1) { toast('Minimal harus ada 1 modul program.', 'warning'); return; }
            lpProgList.splice(idx, 1);
            renderProgCmsRows();
          });
        });
      }
      function collectProgCmsRows() {
        var rows = $$('#cfg-lp-prog-list [data-prog-idx]');
        if (!rows.length) return lpProgList;
        lpProgList = rows.map(function (row, i) {
          return {
            no: (row.querySelector('.lp-p-no').value || String(i + 1).padStart(2, '0')).trim(),
            judul: (row.querySelector('.lp-p-judul').value || '').trim(),
            deskripsi: (row.querySelector('.lp-p-desc').value || '').trim()
          };
        }).filter(function (x) { return x.judul || x.deskripsi; });
        return lpProgList;
      }
      function renderKeungCmsRows() {
        var box = $('#cfg-lp-keung-list');
        if (!box) return;
        box.innerHTML = lpKeungList.map(function (it, i) {
          return '<div class="cms-list-row" data-keung-idx="' + i + '">' +
            '<div class="form-grid-3">' +
              '<div class="field-group"><label>Label / Badge</label><input class="input lp-k-badge" value="' + esc(it.badge || '') + '" /></div>' +
              '<div class="field-group"><label>Deskripsi Keunggulan</label><input class="input lp-k-desc" value="' + esc(it.deskripsi || '') + '" /></div>' +
              '<div class="field-group" style="justify-content:flex-end"><label>&nbsp;</label><button type="button" class="btn btn-outline-danger btn-sm" data-del-lp-keung="' + i + '">Hapus</button></div>' +
            '</div>' +
          '</div>';
        }).join('');
        $$('[data-del-lp-keung]', box).forEach(function (btn) {
          btn.addEventListener('click', function () {
            collectKeungCmsRows();
            var idx = Number(btn.getAttribute('data-del-lp-keung'));
            if (lpKeungList.length <= 1) { toast('Minimal harus ada 1 poin keunggulan.', 'warning'); return; }
            lpKeungList.splice(idx, 1);
            renderKeungCmsRows();
          });
        });
      }
      function collectKeungCmsRows() {
        var rows = $$('#cfg-lp-keung-list [data-keung-idx]');
        if (!rows.length) return lpKeungList;
        lpKeungList = rows.map(function (row) {
          return {
            badge: (row.querySelector('.lp-k-badge').value || 'IQRA').trim(),
            deskripsi: (row.querySelector('.lp-k-desc').value || '').trim()
          };
        }).filter(function (x) { return x.badge || x.deskripsi; });
        return lpKeungList;
      }
      renderProgCmsRows();
      renderKeungCmsRows();
      if ($('#btn-add-lp-prog')) {
        $('#btn-add-lp-prog').addEventListener('click', function () {
          collectProgCmsRows();
          lpProgList.push({ no: String(lpProgList.length + 1).padStart(2, '0'), judul: 'Program Baru', deskripsi: 'Deskripsi singkat modul tahfidz...' });
          renderProgCmsRows();
        });
      }
      if ($('#btn-add-lp-keung')) {
        $('#btn-add-lp-keung').addEventListener('click', function () {
          collectKeungCmsRows();
          lpKeungList.push({ badge: 'UNGGUL', deskripsi: 'Keunggulan baru aplikasi lembaga...' });
          renderKeungCmsRows();
        });
      }

      function syncHeroPreview(val, imgUrl) {
        var bVal = Math.min(100, Math.max(20, Number(val != null ? val : 50)));
        if ($('#cfg-bright-val')) $('#cfg-bright-val').textContent = bVal + '%';
        if ($('#cfg-hero-prev-bg')) {
          if (imgUrl !== undefined) $('#cfg-hero-prev-bg').style.backgroundImage = imgUrl ? 'url("' + imgUrl + '")' : 'none';
          $('#cfg-hero-prev-bg').style.opacity = Math.min(1, Math.max(0.22, bVal / 100)).toFixed(2);
          $('#cfg-hero-prev-bg').style.filter = 'brightness(' + (0.65 + (bVal / 100) * 0.7).toFixed(2) + ')';
        }
        if ($('#cfg-hero-prev-scrim')) {
          $('#cfg-hero-prev-scrim').style.opacity = Math.max(0.18, Math.min(0.92, 1.02 - bVal / 108)).toFixed(2);
        }
        applyHeroBrightness(bVal);
      }
      syncHeroPreview($('#cfg-hero-bright').value, upHeroBg);
      $('#cfg-logo').addEventListener('change', async function (e) { if (e.target.files[0]) upLogo = await readAndCompressImage(e.target.files[0], 400, 0.85); });
      $('#cfg-hero-bg').addEventListener('change', async function (e) {
        if (e.target.files[0]) {
          upHeroBg = await readAndCompressImage(e.target.files[0], 1400, 0.8);
          syncHeroPreview($('#cfg-hero-bright').value, upHeroBg);
        }
      });
      $('#cfg-hero-bright').addEventListener('input', function (e) { syncHeroPreview(e.target.value); });
      $('#form-cfg').addEventListener('submit', async function (e) {
        e.preventDefault();
        var subBtn = $('#form-cfg button[type="submit"]');
        var origText = subBtn ? subBtn.innerHTML : '';
        if (subBtn) { subBtn.disabled = true; subBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span>Menyimpan Perubahan Landing Page...'; }
        try {
          var finalLogo = upLogo;
          var finalHeroBg = upHeroBg;
          if (window.IQRA_API.isLiveMode()) {
            if (finalLogo && finalLogo.indexOf('data:image/') === 0) {
              finalLogo = await persistMediaFile(finalLogo, 'logo', 'logo_' + Date.now() + '.jpg');
              upLogo = finalLogo;
            }
            if (finalHeroBg && finalHeroBg.indexOf('data:image/') === 0) {
              finalHeroBg = await persistMediaFile(finalHeroBg, 'logo', 'hero_' + Date.now() + '.jpg');
              upHeroBg = finalHeroBg;
            }
          }
          collectProgCmsRows();
          collectKeungCmsRows();
          var jenjangStr = $$('input[name="cfg_jenjang"]:checked').map(function (c) { return c.value; }).join(',');
          var r = await window.IQRA_API.T('settings.save', {
            NAMA_LEMBAGA: $('#cfg-nama').value, TIPE_LEMBAGA: $('#cfg-tipe').value, JENJANG_AKTIF: jenjangStr,
            LOGO_LEMBAGA: finalLogo, HERO_BG_URL: finalHeroBg, HERO_BRIGHTNESS: $('#cfg-hero-bright').value,
            HERO_TITLE: $('#cfg-ht').value, HERO_HIGHLIGHT: $('#cfg-hh').value,
            HERO_SUBTITLE: $('#cfg-hs').value, TENTANG_LEMBAGA: $('#cfg-tentang').value,
            LP_PROGRAM_TITLE: $('#cfg-lp-prog-title') ? $('#cfg-lp-prog-title').value : 'Program & Modul Tahfidz',
            LP_PROGRAMS: JSON.stringify(lpProgList),
            LP_KEUNGGULAN_TITLE: $('#cfg-lp-keung-title') ? $('#cfg-lp-keung-title').value : 'Keunggulan Arsitektur IQRA',
            LP_KEUNGGULAN: JSON.stringify(lpKeungList),
            TELEPON: $('#cfg-tel').value, EMAIL: $('#cfg-em').value, ALAMAT: $('#cfg-al').value,
            PESAN_NOTIF_UJIAN: $('#cfg-exam-msg').value,
            LEADERBOARD_AKTIF: $('#cfg-lb').checked ? 'TRUE' : 'FALSE'
          }, { sesudah: [['landing.public', {}], ['leaderboard.list', {}], ['dash.data', {}]] });
          if (r.success) {
            if (r.sesudah && r.sesudah[0] && r.sesudah[0].ok) {
              applyBranding(r.sesudah[0].data);
              saveLandingCache(r.sesudah[0].data);
            }
            showLandingSavedNotice('Landing Page, foto hero, Program Tahfidz & Keunggulan berhasil diperbarui dan tersimpan permanen!');
            loadLanding(true);
            var appContent = $('#app-content');
            if (appContent) appContent.scrollTo({ top: 0, behavior: 'smooth' });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            toast(r.message || 'Gagal menyimpan perubahan Landing Page.', 'error');
          }
        } finally {
          if (subBtn) { subBtn.disabled = false; subBtn.innerHTML = origText; }
        }
      });
    } else if (state.settingsTab === 'palet') {
      var chosenPreset = cfg.THEME_PRESET || 'emerald-gold';
      var upRefImg = cfg.UI_REF_IMAGE || '';
      var chosenRadius = cfg.THEME_RADIUS || '12px';

      function toHex(r, g, b) {
        return '#' + [r, g, b].map(function (x) {
          return Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
        }).join('');
      }
      function extractPaletteFromImage(dataUrl) {
        return new Promise(function (resolve) {
          var img = new Image();
          img.onload = function () {
            var c = document.createElement('canvas');
            c.width = 64; c.height = 64;
            var ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, 64, 64);
            var px = ctx.getImageData(0, 0, 64, 64).data;
            var buckets = {};
            for (var i = 0; i < px.length; i += 4) {
              if (px[i + 3] < 128) continue;
              var r = px[i], g = px[i + 1], b = px[i + 2];
              var max = Math.max(r, g, b), min = Math.min(r, g, b);
              if (max > 242 && min > 242) continue;
              if (max < 15) continue;
              var key = Math.floor(r / 32) + ',' + Math.floor(g / 32) + ',' + Math.floor(b / 32);
              if (!buckets[key]) buckets[key] = { r: 0, g: 0, b: 0, n: 0, sat: 0 };
              buckets[key].r += r; buckets[key].g += g; buckets[key].b += b;
              buckets[key].n++;
              buckets[key].sat += (max - min);
            }
            var list = Object.keys(buckets).map(function (k) {
              var o = buckets[k];
              var mr = o.r / o.n, mg = o.g / o.n, mb = o.b / o.n;
              var lum = 0.299 * mr + 0.587 * mg + 0.114 * mb;
              return { r: mr, g: mg, b: mb, n: o.n, avgSat: o.sat / o.n, lum: lum };
            });
            if (!list.length) { resolve({ primary: '#042f2e', secondary: '#065f46', accent: '#c8a253' }); return; }
            var byPop = list.slice().sort(function (a, b) { return b.n - a.n; });
            var dom = byPop[0];
            var darkCand = list.slice().sort(function (a, b) { return a.lum - b.lum; })[0] || dom;
            var priR = dom.lum > 110 ? darkCand.r * 0.65 : dom.r * 0.72;
            var priG = dom.lum > 110 ? darkCand.g * 0.65 : dom.g * 0.72;
            var priB = dom.lum > 110 ? darkCand.b * 0.65 : dom.b * 0.72;
            var sec = byPop[1] || dom;
            var accCand = list.slice().sort(function (a, b) { return (b.avgSat + b.lum * 0.25) - (a.avgSat + a.lum * 0.25); })[0] || sec;
            resolve({
              primary: toHex(priR, priG, priB),
              secondary: toHex(sec.r * 0.9, sec.g * 0.9, sec.b * 0.9),
              accent: toHex(Math.max(accCand.r, 80), Math.max(accCand.g, 80), accCand.b)
            });
          };
          img.onerror = function () { resolve({ primary: '#042f2e', secondary: '#065f46', accent: '#c8a253' }); };
          img.src = dataUrl;
        });
      }

      if ($('#pal-ref-upload')) {
        $('#pal-ref-upload').addEventListener('change', async function (e) {
          var file = e.target.files[0];
          if (!file) return;
          upRefImg = await readAndCompressImage(file, 480, 0.75);
          var pal = await extractPaletteFromImage(upRefImg);
          chosenPreset = 'custom-ref';
          chosenRadius = '14px';
          $('#pal-pri').value = pal.primary;
          $('#pal-sec').value = pal.secondary;
          $('#pal-acc').value = pal.accent;
          applyPalette({ theme_primary: pal.primary, theme_secondary: pal.secondary, theme_accent: pal.accent, theme_radius: chosenRadius });
          var prev = $('#pal-ref-preview');
          if (prev) {
            prev.classList.remove('hidden');
            prev.innerHTML = '<img src="' + esc(upRefImg) + '" alt="Referensi" style="height:56px;border-radius:6px;border:1px solid var(--border)" />' +
              '<span style="font-size:12px">Palet diekstrak otomatis: <code>' + pal.primary + '</code>, <code>' + pal.secondary + '</code>, <code>' + pal.accent + '</code>. Klik Terapkan untuk menyimpan.</span>';
          }
          toast('Desain UI/UX diekstrak ke pratinjau! Klik Terapkan untuk menyimpan permanen.', 'info');
        });
      }

      $$('[data-preset]').forEach(function (card) {
        card.addEventListener('click', function () {
          var p = PALETTE_PRESETS.find(function (x) { return x.id === card.getAttribute('data-preset'); });
          if (!p) return;
          chosenPreset = p.id;
          $('#pal-pri').value = p.primary; $('#pal-sec').value = p.secondary; $('#pal-acc').value = p.accent;
          applyPalette({ theme_primary: p.primary, theme_secondary: p.secondary, theme_accent: p.accent, theme_radius: chosenRadius });
          $$('[data-preset]').forEach(function (c) { c.classList.toggle('active', c === card); });
        });
      });

      $('#btn-save-pal').addEventListener('click', async function () {
        var finalRef = upRefImg;
        if (finalRef && finalRef.indexOf('data:image/') === 0 && window.IQRA_API.isLiveMode()) {
          finalRef = await persistMediaFile(finalRef, 'logo', 'ref_ui_' + Date.now() + '.jpg');
          upRefImg = finalRef;
        }
        var patch = {
          THEME_PRESET: chosenPreset,
          THEME_PRIMARY: $('#pal-pri').value,
          THEME_SECONDARY: $('#pal-sec').value,
          THEME_ACCENT: $('#pal-acc').value,
          THEME_RADIUS: chosenRadius,
          UI_REF_IMAGE: finalRef
        };
        applyPalette(patch);
        var r = await window.IQRA_API.T('settings.save', patch, { sesudah: [['landing.public', {}]] });
        if (r.success) {
          if (r.sesudah && r.sesudah[0] && r.sesudah[0].ok) {
            applyBranding(r.sesudah[0].data);
            saveLandingCache(r.sesudah[0].data);
          }
          showLandingSavedNotice('Desain & palet warna global berhasil diterapkan ke Landing Page dan seluruh aplikasi!');
        } else {
          toast(r.message || 'Gagal menyimpan palet warna.', 'error');
        }
      });

      $('#btn-reset-pal').addEventListener('click', async function () {
        var defPatch = {
          THEME_PRESET: 'emerald-gold',
          THEME_PRIMARY: '#042f2e',
          THEME_SECONDARY: '#065f46',
          THEME_ACCENT: '#c8a253',
          THEME_RADIUS: '12px',
          UI_REF_IMAGE: ''
        };
        applyPalette(defPatch);
        var r = await window.IQRA_API.T('settings.save', defPatch, { sesudah: [['landing.public', {}]] });
        if (r.success) {
          toast('Desain dikembalikan ke tema awal IQRA (Emerald & Gold).', 'success');
          renderPengaturanPage();
        }
      });
    } else if (state.settingsTab === 'galeri') {
      var galFoto = '';
      $('#gal-file').addEventListener('change', async function (e) { if (e.target.files[0]) galFoto = await readAndCompressImage(e.target.files[0], 1000, 0.8); });
      $('#form-galeri').addEventListener('submit', async function (e) {
        e.preventDefault();
        var finalGal = galFoto;
        if (finalGal && finalGal.indexOf('data:image/') === 0 && window.IQRA_API.isLiveMode()) {
          finalGal = await persistMediaFile(finalGal, 'galeri', 'galeri_' + Date.now() + '.jpg');
        }
        var r = await window.IQRA_API.T('galeri.save', {
          judul: $('#gal-judul').value, tanggal: $('#gal-tgl').value, keterangan: $('#gal-ket').value, foto_url: finalGal
        }, { sesudah: [['landing.public', {}]] });
        if (r.success) {
          if (r.sesudah && r.sesudah[0] && r.sesudah[0].ok) {
            applyBranding(r.sesudah[0].data);
            saveLandingCache(r.sesudah[0].data);
          }
          showLandingSavedNotice('Foto kegiatan berhasil ditambahkan ke Galeri Landing Page!');
          renderPengaturanPage();
        } else {
          toast(r.message || 'Gagal mengunggah foto kegiatan.', 'error');
        }
      });
      $$('[data-del-gal]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var r = await window.IQRA_API.T('galeri.delete', { id: b.getAttribute('data-del-gal') }, { sesudah: [['landing.public', {}]] });
          if (r.success) {
            if (r.sesudah && r.sesudah[0] && r.sesudah[0].ok) {
              applyBranding(r.sesudah[0].data);
              saveLandingCache(r.sesudah[0].data);
            }
            toast('Foto galeri dihapus.', 'info');
            renderPengaturanPage();
          }
        });
      });
    } else if (state.settingsTab === 'fonnte') {
      $('#btn-save-fn').addEventListener('click', async function () {
        var val = $('#fn-token').value.trim();
        if (!val) { toast('Masukkan token Fonnte terlebih dahulu.', 'warning'); return; }
        var r = await window.IQRA_API.T('secret.save', { key: 'FONNTE_TOKEN', value: val });
        if (r.success) { toast('Token Fonnte tersimpan aman di Script Properties.', 'success'); renderPengaturanPage(); }
      });
      $('#btn-test-fn').addEventListener('click', async function () {
        var r = await window.IQRA_API.T('wa.testSend', { target: cfg.TELEPON });
        toast(r.success ? 'Uji kirim Fonnte berhasil.' : r.message, r.success ? 'success' : 'error');
      });
      function syncTpl() {
        var cur = tpls.find(function (t) { return t.id === $('#tpl-select').value; });
        if (cur) { $('#tpl-body').value = cur.isi_pesan; updatePrev(); syncDirectWaMsg(); }
      }
      function syncDirectWaMsg() {
        var opt = $('#wa-target-santri') ? $('#wa-target-santri').selectedOptions[0] : null;
        var sNama = opt ? opt.getAttribute('data-nama') : '{{nama_santri}}';
        var sKelas = opt ? opt.getAttribute('data-kelas') : '{{kelas}}';
        if ($('#wa-target-mode') && $('#wa-target-mode').value === 'kelas') { sNama = '{{nama_santri}}'; sKelas = '{{kelas}}'; }
        $('#wa-direct-msg').value = $('#tpl-body').value
          .replace(/\{\{nama_lembaga\}\}/g, cfg.NAMA_LEMBAGA).replace(/\{\{nama_santri\}\}/g, sNama)
          .replace(/\{\{kelas\}\}/g, sKelas).replace(/\{\{surah\}\}/g, 'Hafalan Semester')
          .replace(/\{\{predikat\}\}/g, 'Mumtaz').replace(/\{\{catatan\}\}/g, 'Semoga istiqomah.');
      }
      function updatePrev() {
        $('#tpl-preview').textContent = $('#tpl-body').value
          .replace(/\{\{nama_lembaga\}\}/g, cfg.NAMA_LEMBAGA).replace(/\{\{nama_santri\}\}/g, 'Muhammad Al-Fatih')
          .replace(/\{\{kelas\}\}/g, 'Halaqah Abu Bakar').replace(/\{\{surah\}\}/g, 'An-Naba (1-40)')
          .replace(/\{\{predikat\}\}/g, 'Mumtaz (97)').replace(/\{\{catatan\}\}/g, 'Bacaan lancar dan makhraj jelas.');
      }
      $('#wa-target-mode').addEventListener('change', function (e) {
        var byKelas = e.target.value === 'kelas';
        $('#wa-santri-wrap').classList.toggle('hidden', byKelas);
        $('#wa-kelas-wrap').classList.toggle('hidden', !byKelas);
        syncDirectWaMsg();
      });
      $('#wa-target-santri').addEventListener('change', syncDirectWaMsg);
      $('#btn-send-direct-wa').addEventListener('click', async function () {
        var mode = $('#wa-target-mode').value;
        var payload = mode === 'kelas'
          ? { kelas_id: $('#wa-target-kelas').value, pesan: $('#wa-direct-msg').value }
          : { santri_id: $('#wa-target-santri').value, pesan: $('#wa-direct-msg').value };
        var r = await window.IQRA_API.T('wa.sendToSantri', payload);
        if (r.success) toast('Pesan WA diantrekan untuk ' + r.data.queued + ' penerima.', 'success');
        else toast(r.message, 'error');
      });
      $('#tpl-select').addEventListener('change', syncTpl);
      $('#tpl-body').addEventListener('input', function () { updatePrev(); syncDirectWaMsg(); });
      $$('[data-ins-var]').forEach(function (c) { c.addEventListener('click', function () { $('#tpl-body').value += ' ' + c.getAttribute('data-ins-var'); updatePrev(); }); });
      $('#btn-save-tpl').addEventListener('click', async function () {
        var r = await window.IQRA_API.T('wa.saveTemplate', { id: $('#tpl-select').value, isi_pesan: $('#tpl-body').value }, { sesudah: [['wa.templates', {}]] });
        if (r.success) toast('Template WhatsApp diperbarui.', 'success');
      });
      syncTpl();
    } else if (state.settingsTab === 'hof') {
      async function persistHofPatch(extraPatch, okMsg) {
        var payload = Object.assign({
          HOF_AKTIF: $('#hof-aktif') && $('#hof-aktif').checked ? 'TRUE' : 'FALSE',
          HOF_POSITION: $('#hof-pos') ? $('#hof-pos').value : 'after-stats',
          HOF_SUBTITLE: $('#hof-sub') ? $('#hof-sub').value : 'Daftar Kehormatan Tahfidz',
          HOF_TITLE: $('#hof-title') ? $('#hof-title').value : 'SANTRI BERPRESTASI',
          HOF_ITEMS: JSON.stringify(hofItems)
        }, extraPatch || {});
        var r = await window.IQRA_API.T('settings.save', payload, { sesudah: [['landing.public', {}]] });
        if (r.success) {
          if (r.sesudah && r.sesudah[0] && r.sesudah[0].ok) {
            applyBranding(r.sesudah[0].data);
            saveLandingCache(r.sesudah[0].data);
          }
          showLandingSavedNotice(okMsg || 'Leaderboard Hall of Fame Landing Page berhasil diperbarui!');
          renderPengaturanPage();
        } else {
          toast(r.message || 'Gagal menyimpan Hall of Fame.', 'error');
        }
      }

      function openHofItemModal(editIdx) {
        var cur = editIdx != null ? hofItems[editIdx] : null;
        var curHaf = cur ? (cur.hafalan || cur.jumlah_hafalan || '') : '';
        openModal(cur ? 'Edit Santri Berprestasi (Landing Page)' : 'Tambah Santri Berprestasi (Landing Page)',
          '<form id="form-hof-item" class="form-stack">' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Nama Santri Tampil</label><input class="input" id="hi-nama" required value="' + esc(cur ? cur.nama : '') + '" placeholder="Contoh: Muhammad Al-Fatih" /></div>' +
              '<div class="field-group"><label>Asal / Kelas / Daerah</label><input class="input" id="hi-asal" value="' + esc(cur ? cur.asal : '') + '" placeholder="Contoh: Halaqah Abu Bakar &bull; Yogyakarta" /></div>' +
            '</div>' +
            '<div class="form-grid-2">' +
              '<div class="field-group"><label>Jumlah Hafalan</label><input class="input" id="hi-haf" required value="' + esc(curHaf) + '" placeholder="Contoh: 15 Juz Mutqin" /></div>' +
              '<div class="field-group"><label>Predikat / Prestasi / Lencana</label><input class="input" id="hi-pres" value="' + esc(cur ? cur.prestasi : '') + '" placeholder="Contoh: Juara 1 MHQ Nasional &bull; Mumtaz" /></div>' +
            '</div>' +
            '<div class="field-group"><label>Upload Foto Portrait Santri (JPG/PNG, Disarankan Rasio 3:4)</label><input type="file" id="hi-foto" accept="image/*" class="input" /></div>' +
            '<button type="submit" class="btn btn-primary w-full">' + (cur ? 'Simpan Perubahan' : 'Tambahkan ke Hall of Fame') + '</button>' +
          '</form>'
        );
        var fotoUrl = cur ? (cur.foto_url || '') : '';
        $('#hi-foto').addEventListener('change', async function (e) {
          if (e.target.files[0]) fotoUrl = await readAndCompressImage(e.target.files[0], 600, 0.82);
        });
        $('#form-hof-item').addEventListener('submit', async function (e) {
          e.preventDefault();
          var finalFoto = fotoUrl && fotoUrl.indexOf('data:') === 0 && window.IQRA_API.isLiveMode()
            ? await persistMediaFile(fotoUrl, 'logo', 'hof_' + Date.now() + '.jpg')
            : fotoUrl;
          var hafVal = $('#hi-haf').value.trim();
          var itemObj = {
            id: cur ? cur.id : ('HOF-' + Date.now()),
            nama: $('#hi-nama').value.trim(),
            asal: $('#hi-asal').value.trim(),
            hafalan: hafVal,
            jumlah_hafalan: hafVal,
            prestasi: $('#hi-pres').value.trim(),
            foto_url: finalFoto
          };
          if (editIdx != null) hofItems[editIdx] = itemObj;
          else hofItems.push(itemObj);
          closeModal();
          await persistHofPatch({}, cur ? 'Data santri berprestasi diperbarui!' : 'Santri berprestasi ditambahkan ke Landing Page!');
        });
      }

      if ($('#btn-save-hof-meta')) {
        $('#btn-save-hof-meta').addEventListener('click', function () {
          persistHofPatch({}, 'Tampilan & posisi Leaderboard Landing Page disimpan!');
        });
      }
      if ($('#btn-preview-hof')) {
        $('#btn-preview-hof').addEventListener('click', function () {
          switchView('landing');
          setTimeout(function () {
            var el = $('#hof-section');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        });
      }
      if ($('#btn-add-hof')) $('#btn-add-hof').addEventListener('click', function () { openHofItemModal(null); });
      $$('[data-hof-edit]').forEach(function (b) {
        b.addEventListener('click', function () { openHofItemModal(Number(b.getAttribute('data-hof-edit'))); });
      });
      $$('[data-hof-up]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = Number(b.getAttribute('data-hof-up'));
          if (i <= 0) return;
          var tmp = hofItems[i - 1]; hofItems[i - 1] = hofItems[i]; hofItems[i] = tmp;
          persistHofPatch({}, 'Urutan diperbarui.');
        });
      });
      $$('[data-hof-down]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = Number(b.getAttribute('data-hof-down'));
          if (i >= hofItems.length - 1) return;
          var tmp = hofItems[i + 1]; hofItems[i + 1] = hofItems[i]; hofItems[i] = tmp;
          persistHofPatch({}, 'Urutan diperbarui.');
        });
      });
      $$('[data-hof-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = Number(b.getAttribute('data-hof-del'));
          hofItems.splice(i, 1);
          persistHofPatch({}, 'Santri dihapus dari Leaderboard Landing Page.');
        });
      });
    } else {
      if ($('#btn-split-db')) {
        $('#btn-split-db').addEventListener('click', function () {
          openModal('Konfirmasi Pemisahan Database (4 Spreadsheet)',
            '<div class="form-stack">' +
              '<p style="margin:0">Sistem akan memisahkan data ke <strong>4 file Google Spreadsheet</strong> di dalam folder Drive IQRA agar aplikasi jauh lebih cepat &amp; ringan saat data santri membesar:</p>' +
              '<ul style="margin:0;padding-left:18px;font-size:13px">' +
                '<li><strong>Database Utama:</strong> Config Lembaga, Admin, Kelas, Kalender, Galeri, Template WA</li>' +
                '<li><strong>Database Pengajar:</strong> Akun &amp; profil Ustadz/Ustadzah</li>' +
                '<li><strong>Database Santri:</strong> Akun Santri/Wali, Data Rapor, dan Sertifikat</li>' +
                '<li><strong>Database Hafalan &amp; Ujian:</strong> Setoran, Hafalan Orang Tua, Pembinaan, Muraja\'ah, Ujian</li>' +
              '</ul>' +
              '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px">' +
                '<button type="button" class="btn btn-outline" id="btn-cancel-split">Batal</button>' +
                '<button type="button" class="btn btn-primary" id="btn-confirm-split">Ya, Pisahkan Sekarang</button>' +
              '</div>' +
            '</div>'
          );
          $('#btn-cancel-split').addEventListener('click', closeModal);
          $('#btn-confirm-split').addEventListener('click', async function () {
            var btn = $('#btn-confirm-split');
            btn.disabled = true; btn.textContent = 'Memproses Pemisahan Database...';
            var r = await window.IQRA_API.T('db.split', {}, {
              sesudah: [['db.status', {}], ['users.list', {}], ['santri.dir', {}], ['landing.public', {}]]
            });
            closeModal();
            if (r.success) {
              toast('Database berhasil dipisahkan menjadi 4 Spreadsheet khusus!', 'success');
              renderPengaturanPage();
            } else {
              toast(r.message || 'Gagal memisahkan database.', 'error');
            }
          });
        });
      }
      if ($('#btn-copy-origin')) {
        $('#btn-copy-origin').addEventListener('click', function () {
          var v = $('#oauth-origin-val').value;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(v).then(function () { toast('Origin disalin: ' + v, 'success'); });
          } else {
            $('#oauth-origin-val').select();
            toast('Origin siap disalin (Ctrl+C).', 'info');
          }
        });
      }
      if ($('#btn-save-gcid')) {
        $('#btn-save-gcid').addEventListener('click', async function () {
          var val = $('#sec-google-cid').value.trim();
          if (!val) { toast('Masukkan Google Client ID terlebih dahulu.', 'warning'); return; }
          var r = await window.IQRA_API.T('secret.save', { key: 'GOOGLE_CLIENT_ID', value: val }, { sesudah: [['auth.config', {}]] });
          if (r.success) {
            toast('Google Client ID tersimpan aman di Script Properties.', 'success');
            if (state.refreshGoogleLogin) state.refreshGoogleLogin();
            renderPengaturanPage();
          }
        });
      }
      if ($('#btn-del-gcid')) {
        $('#btn-del-gcid').addEventListener('click', async function () {
          var r = await window.IQRA_API.T('secret.save', { key: 'GOOGLE_CLIENT_ID', value: '__HAPUS__' }, { sesudah: [['auth.config', {}]] });
          if (r.success) {
            toast('Google Client ID dihapus.', 'info');
            if (state.refreshGoogleLogin) state.refreshGoogleLogin();
            renderPengaturanPage();
          }
        });
      }
      async function runMigrasi(modeAction) {
        var src = $('#mig-src-id').value.trim();
        if (!src) { toast('Masukkan ID atau URL Spreadsheet lama.', 'warning'); return; }
        var slot = $('#mig-result-slot');
        slot.innerHTML = '<p class="text-muted">Memproses ' + (modeAction === 'migrasi.pindai' ? 'pemindaian Dry-Run' : 'sinkronisasi delta') + '...</p>';
        var r = await window.IQRA_API.T(modeAction, { source_id: src });
        if (!r.success) {
          slot.innerHTML = '<p class="form-error">' + esc(r.message) + '</p>';
          toast(r.message, 'error');
          return;
        }
        var d = r.data;
        var rowsHtml = (d.results || []).map(function (it) {
          return '<tr><td><strong>' + esc(it.sheet) + '</strong></td>' +
            '<td style="text-align:center">' + it.inserted + '</td>' +
            '<td style="text-align:center">' + it.updated + '</td>' +
            '<td style="text-align:center">' + it.skipped + '</td>' +
            '<td>' + (it.missing ? '<span class="badge badge-amber">Tab Tidak Ada</span>' : '<span class="badge badge-emerald">Siap</span>') + '</td></tr>';
        }).join('');
        slot.innerHTML =
          '<div class="card" style="background:var(--surface-alt);padding:12px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">' +
              '<strong>' + (d.dryRun ? 'Hasil Pindai (Dry-Run — Belum Menulis)' : 'Sinkronisasi Delta Selesai') + '</strong>' +
              (d.simulated ? '<span class="badge badge-amber">Simulasi Pratinjau</span>' : '<span class="badge badge-emerald">Terhubung Sheets</span>') +
            '</div>' +
            '<div class="table-wrap"><table><thead><tr><th>Sheet</th><th>Tambah</th><th>Perbarui</th><th>Lewati</th><th>Status</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' +
          '</div>';
        toast(d.dryRun ? 'Pemindaian Dry-Run selesai.' : 'Sinkronisasi database selesai!', 'success');
      }
      if ($('#btn-mig-scan')) $('#btn-mig-scan').addEventListener('click', function () { runMigrasi('migrasi.pindai'); });
      if ($('#btn-mig-run')) $('#btn-mig-run').addEventListener('click', function () { runMigrasi('migrasi.jalankan'); });
    }
  }

  // =========================================================================
  // BOOTSTRAP, PERSISTENT SESSION & PREFETCH NIAT
  // =========================================================================
  function closeMobileSidebar() {
    $('#app-sidebar').classList.remove('open');
    $('#sidebar-backdrop').classList.add('hidden');
  }

  function bootstrap() {
    initTheme();
    var cachedLp = loadLandingCache();
    if (cachedLp) applyBranding(cachedLp);
    initLogin();

    $$('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        var dest = b.getAttribute('data-go');
        if (dest === 'login' && window.IQRA_API.getUser()) switchView('app');
        else switchView(dest);
      });
    });

    $$('#sidebar-nav .nav-item[data-page]').forEach(function (item) {
      var pg = item.getAttribute('data-page');
      item.addEventListener('click', function () { navigateApp(pg); });
      ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
        item.addEventListener(ev, function () {
          var q = getPageQueries(pg);
          if (q.length) window.IQRA_API.prefetch(q, true);
        }, { passive: true });
      });
    });

    if ($('#btn-refresh-data')) {
      $('#btn-refresh-data').addEventListener('click', function () {
        window.IQRA_API.invalidateAll();
        navigateApp(state.page);
        toast('Data disegarkan dari server.', 'info');
      });
    }

    // Konfirmasi sebelum keluar agar tidak gampang logout tidak sengaja (Point 13)
    $('#btn-logout').addEventListener('click', function () {
      openModal('Konfirmasi Keluar Akun',
        '<div class="form-stack">' +
          '<p style="margin:0">Apakah Anda yakin ingin keluar dari Portal IQRA? Sesi Anda tetap aman tersimpan jika tidak keluar.</p>' +
          '<div style="display:flex;gap:10px;justify-content:flex-end">' +
            '<button type="button" class="btn btn-outline" id="btn-cancel-out">Batal</button>' +
            '<button type="button" class="btn btn-danger" id="btn-confirm-out">Ya, Keluar</button>' +
          '</div>' +
        '</div>'
      );
      $('#btn-cancel-out').addEventListener('click', closeModal);
      $('#btn-confirm-out').addEventListener('click', function () {
        closeModal();
        window.IQRA_API.clearSession();
        toast('Anda telah keluar dari Portal IQRA.', 'info');
        switchView('landing');
      });
    });

    $('#lp-mobile-toggle').addEventListener('click', function () {
      var menu = $('#lp-mobile-menu');
      var hidden = menu.classList.toggle('hidden');
      $('#lp-mobile-toggle').setAttribute('aria-expanded', hidden ? 'false' : 'true');
    });

    $('#btn-sidebar-open').addEventListener('click', function () {
      $('#app-sidebar').classList.add('open');
      $('#sidebar-backdrop').classList.remove('hidden');
    });
    $('#sidebar-backdrop').addEventListener('click', closeMobileSidebar);
    $('#modal-close').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); closeMobileSidebar(); } });

    window.IQRA_API.setRefreshListener(function () {
      if (state.view === 'app') navigateApp(state.page);
    });

    // Point 15: PWA Install Button (HP & Desktop) + Service Worker
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
        try { reg.update(); } catch (e) {}
      }).catch(function () {});
    }
    var deferredPwaPrompt = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPwaPrompt = e;
    });
    function handleInstallPwa() {
      if (deferredPwaPrompt) {
        deferredPwaPrompt.prompt();
        deferredPwaPrompt.userChoice.then(function () { deferredPwaPrompt = null; });
        return;
      }
      openModal('Install Aplikasi IQRA (HP & Desktop)',
        '<div class="form-stack">' +
          '<p style="margin:0">Anda dapat memasang aplikasi IQRA ke layar utama HP maupun Desktop agar lebih cepat dibuka seperti aplikasi native:</p>' +
          '<div class="card" style="background:var(--surface-alt);padding:12px">' +
            '<strong>1. Android (Chrome / Edge)</strong><br/>' +
            '<span class="text-muted" style="font-size:12.5px">Ketuk ikon menu <strong>&#8942;</strong> di pojok kanan atas browser, lalu pilih <strong>Install app / Tambahkan ke Layar Utama</strong>.</span>' +
          '</div>' +
          '<div class="card" style="background:var(--surface-alt);padding:12px">' +
            '<strong>2. iPhone / iPad (Safari)</strong><br/>' +
            '<span class="text-muted" style="font-size:12.5px">Ketuk tombol <strong>Bagikan (Share &#8679;)</strong> di bilah bawah Safari, lalu pilih <strong>Add to Home Screen / Tambah ke Layar Utama</strong>.</span>' +
          '</div>' +
          '<div class="card" style="background:var(--surface-alt);padding:12px">' +
            '<strong>3. Laptop / PC Desktop (Chrome / Edge)</strong><br/>' +
            '<span class="text-muted" style="font-size:12.5px">Klik ikon <strong>Install (&oplus; / komputer dengan panah)</strong> di sisi kanan address bar browser Anda.</span>' +
          '</div>' +
        '</div>'
      );
    }
    ['#btn-install-pwa', '#btn-install-pwa-mobile', '#btn-install-pwa-hero', '#btn-install-pwa-sidebar'].forEach(function (sel) {
      var btn = $(sel);
      if (btn) btn.addEventListener('click', handleInstallPwa);
    });

    // Auto-restore sesi aktif + animasi splash loading mulus (khususnya saat masuk dari HP)
    var isMobileEntry = window.innerWidth <= 768;
    showLoadingOverlay(
      isMobileEntry ? 'Selamat Datang di IQRA' : 'Memuat Portal IQRA',
      isMobileEntry ? 'Menyesuaikan tampilan mobile & menyinkronkan data...' : 'Menyiapkan tampilan & menyinkronkan data...'
    );
    var safetyHide = setTimeout(function () { hideLoadingOverlay(0); }, 2800);
    if (window.IQRA_API.getUser() && window.location.hash !== '#landing') {
      switchView('app');
      clearTimeout(safetyHide);
      hideLoadingOverlay(isMobileEntry ? 450 : 240);
    } else {
      loadLanding().finally(function () {
        clearTimeout(safetyHide);
        hideLoadingOverlay(isMobileEntry ? 380 : 180);
      });
    }
    window.IQRA_API.hangatkan('boot');
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
