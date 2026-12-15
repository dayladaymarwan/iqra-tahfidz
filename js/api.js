/**
 * ============================================================================
 * IQRA API Client — GAS Scale Turbo 2 (SWR + Batch + Dedupe + _sesudah + Prefetch)
 * + Mode Pratinjau Lokal lengkap yang meniru aturan RBAC server 1:1
 * ============================================================================
 */
(function () {
  var DB_KEY = 'iqra_local_db_v2';
  var TOKEN_KEY = 'iqra_session_token';
  var USER_KEY = 'iqra_session_user';
  var SEGAR_MS = 30000;

  var BACA = {
    'landing.public': 1, 'auth.config': 1, 'auth.boot': 1, 'auth.resetList': 1, 'dash.data': 1, 'kelas.list': 1,
    'users.list': 1, 'santri.dir': 1, 'progres.detail': 1, 'ortu.list': 1,
    'pembinaan.list': 1, 'kalender.list': 1, 'ujian.getActive': 1, 'leaderboard.list': 1,
    'settings.get': 1, 'wa.templates': 1, 'notif.kuras': 1, 'db.status': 1
  };

  function isLiveMode() {
    return Boolean(window.IQRA_CONFIG && window.IQRA_CONFIG.GAS_URL && window.IQRA_CONFIG.GAS_URL.indexOf('https://script.google.com/') === 0);
  }

  // Generate sample playable WAV audio DataURL so Pengajar can listen immediately in preview mode
  function sampleWavDataUrl() {
    try {
      var sampleRate = 8000;
      var duration = 1.2;
      var numSamples = Math.floor(sampleRate * duration);
      var buffer = new ArrayBuffer(44 + numSamples);
      var view = new DataView(buffer);
      function writeStr(off, s) { for (var i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); }
      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + numSamples, true);
      writeStr(8, 'WAVEfmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate, true);
      view.setUint16(32, 1, true);
      view.setUint16(34, 8, true);
      writeStr(36, 'data');
      view.setUint32(40, numSamples, true);
      for (var i = 0; i < numSamples; i++) {
        var freq = i < numSamples / 2 ? 440 : 523.25;
        view.setUint8(44 + i, 128 + Math.round(35 * Math.sin((2 * Math.PI * freq * i) / sampleRate)));
      }
      var bytes = new Uint8Array(buffer);
      var bin = '';
      for (var j = 0; j < bytes.length; j++) bin += String.fromCharCode(bytes[j]);
      return 'data:audio/wav;base64,' + btoa(bin);
    } catch (e) {
      return '';
    }
  }

  function sampleSvgPhoto(label, bg) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">' +
      '<rect width="600" height="400" fill="' + (bg || '#042f2e') + '"/>' +
      '<circle cx="500" cy="90" r="60" fill="#c8a253" opacity="0.22"/>' +
      '<path d="M0 320 Q180 260 360 310 T600 280 L600 400 L0 400 Z" fill="#065f46" opacity="0.7"/>' +
      '<text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#faf9f6" font-family="Georgia,serif" font-size="26" font-weight="bold">' + label + '</text>' +
      '<text x="50%" y="58%" dominant-baseline="middle" text-anchor="middle" fill="#c8a253" font-family="sans-serif" font-size="14">Dokumentasi Lembaga IQRA</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  var MEM_FALLBACK_DB = null;
  function seedLocalDB() {
    if (MEM_FALLBACK_DB) return MEM_FALLBACK_DB;
    var existing = localStorage.getItem(DB_KEY);
    if (existing) {
      try { return JSON.parse(existing); } catch (e) { /* reset below */ }
    }
    var db = {
      config: {
        NAMA_LEMBAGA: 'Pesantren Tahfidz Al-Hikmah',
        TIPE_LEMBAGA: 'Pesantren',
        JENJANG_AKTIF: 'TK,SD,SMP,SMA,Pesantren',
        LOGO_LEMBAGA: '',
        HERO_BG_URL: sampleSvgPhoto('Masjid & Halaqah Tahfidz Al-Hikmah', '#042f2e'),
        HERO_BRIGHTNESS: '50',
        HERO_TITLE: "Monitoring Hafalan Al-Qur'an",
        HERO_HIGHLIGHT: 'Terukur & Mutqin',
        HERO_SUBTITLE: "Platform resmi pencatatan ziyadah, jadwal muraja'ah otomatis, verifikasi hafalan bersama orang tua, dan penerbitan sertifikat digital.",
        TENTANG_LEMBAGA: 'Lembaga pembinaan tahfidz terstruktur lintas jenjang (TK, SD, SMP, SMA, hingga Pesantren) dengan pengawasan asatidz bersanad dan pelaporan real-time kepada wali santri.',
        TELEPON: '+62 812-3456-7890',
        EMAIL: 'info@alhikmah.sch.id',
        ALAMAT: 'Jl. Pendidikan Islam No. 45, Yogyakarta',
        ALAMAT_BARIS2: 'Kecamatan Umbulharjo, Kota Yogyakarta',
        YAYASAN_NAMA: 'YAYASAN PENDIDIKAN AL-HIKMAH',
        RAPOR_KOTA: 'Yogyakarta',
        RAPOR_KOORD_JABATAN: "Koordinator Al-Qur'an",
        RAPOR_KOORD_NAMA: 'Ustadz Ridwan Hakim',
        RAPOR_KOORD_TTD: '',
        RAPOR_KEPSEK_JABATAN: 'Kepala Sekolah / Mudir',
        RAPOR_KEPSEK_NAMA: 'KH. Ahmad Fauzi, Lc.',
        RAPOR_KEPSEK_TTD: '',
        RAPOR_KOP_IMG: '',
        LEADERBOARD_AKTIF: 'TRUE',
        LB_PAGE_TITLE: 'Leaderboard Santri Berprestasi',
        LB_PAGE_DESC: 'Apresiasi capaian santri lintas jenjang dan halaqah.',
        LB_ARENA_TOP: 'TOP 12',
        LB_ARENA_BRAND: 'IQRA CHAMPIONS',
        LB_ARENA_BADGE: 'Nilai & Capaian Juz Terbaik',
        HOF_AKTIF: 'TRUE',
        HOF_POSITION: 'after-stats',
        HOF_TITLE: 'Santri Berprestasi',
        HOF_SUBTITLE: 'HALL OF FAME TAHFIDZ',
        HOF_ITEMS: JSON.stringify([
          { id: 'HOF-1', nama: 'Muhammad Al-Fatih', asal: 'Kelas 7A • SMP', hafalan: '5 Juz (Mutqin)', jumlah_hafalan: '5 Juz (Mutqin)', prestasi: 'Juara 1 Tasmi\' Kubro', foto_url: '' },
          { id: 'HOF-2', nama: 'Aisyah Humaira', asal: 'Kelas 8A • SMP', hafalan: '10 Juz (Mumtaz)', jumlah_hafalan: '10 Juz (Mumtaz)', prestasi: 'Terbaik Tajwid & Fashahah', foto_url: '' },
          { id: 'HOF-3', nama: 'Zaid bin Tsabit', asal: 'Halaqah Abu Bakar', hafalan: '7 Juz (Istiqomah)', jumlah_hafalan: '7 Juz (Istiqomah)', prestasi: 'Teladan Muraja\'ah Pagi', foto_url: '' },
          { id: 'HOF-4', nama: 'Fatimah Az-Zahra', asal: 'Kelas 8B • Pesantren', hafalan: '15 Juz (Syahadah)', jumlah_hafalan: '15 Juz (Syahadah)', prestasi: 'Bintang Ahlul Qur\'an', foto_url: '' }
        ]),
        TARGET_JUZ_PROGRAM: '30',
        THEME_PRESET: 'emerald-gold',
        THEME_PRIMARY: '#042f2e',
        THEME_SECONDARY: '#065f46',
        THEME_ACCENT: '#c8a253',
        THEME_RADIUS: '12px',
        UI_REF_IMAGE: '',
        PESAN_NOTIF_UJIAN: "Sedang berlangsung Ujian Tahfidz — Semangat untuk seluruh Asatidz dan Santri, semoga dimudahkan dan meraih hasil Mumtaz!",
        GOOGLE_CLIENT_ID: '',
        FONNTE_SET: false,
        FONNTE_MASKED: ''
      },
      classes: [
        { id: 'KLS-ABU', nama_kelas: 'Halaqah Abu Bakar (7A)', jenjang: 'SMP / MTs', semester: 'Ganjil 2026/2027', kapasitas: 20, target_juz: 5, wajib_juz_awal: 30, wajib_juz_akhir: 30, wajib_surah_awal: 78, wajib_surah_akhir: 114 },
        { id: 'KLS-UMR', nama_kelas: 'Halaqah Umar (8A)', jenjang: 'SMP / MTs', semester: 'Ganjil 2026/2027', kapasitas: 20, target_juz: 10, wajib_juz_awal: 29, wajib_juz_akhir: 29, wajib_surah_awal: 67, wajib_surah_akhir: 77 },
        { id: 'KLS-SD1', nama_kelas: 'Halaqah Cilik (4 SD)', jenjang: 'SD / MI', semester: 'Ganjil 2026/2027', kapasitas: 18, target_juz: 3, wajib_juz_awal: 30, wajib_juz_akhir: 30, wajib_surah_awal: 93, wajib_surah_akhir: 114 }
      ],
      users: [
        { id: 'USR-ADM-1', nama: 'Super Admin Al-Hikmah', role: 'SUPER_ADMIN', email: 'admin@alhikmah.sch.id', kode_unik: 'IQR-ADM-001', kelas_ids: '', jenjang: 'Semua Jenjang', jabatan: 'Administrator Sistem', catatan_profil: 'Pengelola Pusat', aktif: 'TRUE' },
        { id: 'USR-PGJ-1', nama: 'Ustadz Ahmad Fauzi, Lc.', role: 'PENGAJAR', email: 'fauzi@alhikmah.sch.id', kode_unik: 'IQR-PGJ-001', kelas_ids: 'KLS-ABU', jenjang: 'SMP / MTs', jabatan: 'Mudir & Pembimbing', catatan_profil: "Sanad Qira'at 'Asyarah", foto_url: '', aktif: 'TRUE' },
        { id: 'USR-PGJ-2', nama: 'Ustadzah Aisyah Nur', role: 'PENGAJAR', email: 'aisyah@alhikmah.sch.id', kode_unik: 'IQR-PGJ-002', kelas_ids: 'KLS-UMR,KLS-SD1', jenjang: 'SD / MI', jabatan: 'Koordinator Tahfidz', catatan_profil: 'Syahadah 30 Juz Mutqin', foto_url: '', aktif: 'TRUE' },
        { id: 'USR-PGJ-3', nama: 'Ustadz Ridwan Hakim', role: 'PENGAJAR', email: 'ridwan@alhikmah.sch.id', kode_unik: 'IQR-PGJ-003', kelas_ids: 'KLS-ABU', jenjang: 'SMP / MTs', jabatan: "Penguji Tasmi'", catatan_profil: 'Hafizh 30 Juz', foto_url: '', aktif: 'TRUE' },
        { id: 'USR-PGJ-4', nama: 'Ustadz Salman Al-Farisi', role: 'PENGAJAR', email: 'salman@alhikmah.sch.id', kode_unik: 'IQR-PGJ-004', kelas_ids: 'KLS-UMR', jenjang: 'Pesantren', jabatan: 'Musyrif Halaqah', catatan_profil: "Riwayat Hafs 'an 'Ashim", foto_url: '', aktif: 'TRUE' },
        { id: 'USR-SNT-1', nama: 'Muhammad Al-Fatih', role: 'SANTRI_ORANG_TUA', email: 'fatih@ortu.id', kode_unik: 'IQR-SNT-001', kelas_ids: 'KLS-ABU', jenjang: 'SMP / MTs', no_wa_ortu: '628123456001', aktif: 'TRUE' },
        { id: 'USR-SNT-2', nama: 'Aisyah Humaira', role: 'SANTRI_ORANG_TUA', email: 'humaira@ortu.id', kode_unik: 'IQR-SNT-002', kelas_ids: 'KLS-ABU', jenjang: 'SMP / MTs', no_wa_ortu: '628123456002', aktif: 'TRUE' },
        { id: 'USR-SNT-3', nama: 'Zaid bin Tsabit', role: 'SANTRI_ORANG_TUA', email: 'zaid@ortu.id', kode_unik: 'IQR-SNT-003', kelas_ids: 'KLS-ABU', jenjang: 'SMP / MTs', no_wa_ortu: '628123456003', aktif: 'TRUE' },
        { id: 'USR-SNT-4', nama: 'Fatimah Az-Zahra', role: 'SANTRI_ORANG_TUA', email: 'fatimah@ortu.id', kode_unik: 'IQR-SNT-004', kelas_ids: 'KLS-UMR', jenjang: 'SMP / MTs', no_wa_ortu: '628123456004', aktif: 'TRUE' },
        { id: 'USR-SNT-5', nama: 'Bilal Al-Habsyi', role: 'SANTRI_ORANG_TUA', email: 'bilal@ortu.id', kode_unik: 'IQR-SNT-005', kelas_ids: 'KLS-SD1', jenjang: 'SD / MI', no_wa_ortu: '628123456005', aktif: 'TRUE' },
        { id: 'USR-SNT-6', nama: 'Umar Abdurrahman', role: 'SANTRI_ORANG_TUA', email: 'umar@ortu.id', kode_unik: 'IQR-SNT-006', kelas_ids: 'KLS-ABU', jenjang: 'SMP / MTs', no_wa_ortu: '628123456006', aktif: 'TRUE' },
        { id: 'USR-SNT-7', nama: 'Khadijah Salma', role: 'SANTRI_ORANG_TUA', email: 'khadijah@ortu.id', kode_unik: 'IQR-SNT-007', kelas_ids: 'KLS-UMR', jenjang: 'Pesantren', no_wa_ortu: '628123456007', aktif: 'TRUE' },
        { id: 'USR-SNT-8', nama: 'Hasan Al-Banna', role: 'SANTRI_ORANG_TUA', email: 'hasan@ortu.id', kode_unik: 'IQR-SNT-008', kelas_ids: 'KLS-UMR', jenjang: 'SMA / MA', no_wa_ortu: '628123456008', aktif: 'TRUE' },
        { id: 'USR-SNT-9', nama: 'Hafsah Muthmainnah', role: 'SANTRI_ORANG_TUA', email: 'hafsah@ortu.id', kode_unik: 'IQR-SNT-009', kelas_ids: 'KLS-ABU', jenjang: 'SMP / MTs', no_wa_ortu: '628123456009', aktif: 'TRUE' },
        { id: 'USR-SNT-10', nama: 'Mus\'ab Al-Khoir', role: 'SANTRI_ORANG_TUA', email: 'musab@ortu.id', kode_unik: 'IQR-SNT-010', kelas_ids: 'KLS-SD1', jenjang: 'SD / MI', no_wa_ortu: '628123456010', aktif: 'TRUE' },
        { id: 'USR-SNT-11', nama: 'Maryam Az-Zalfa', role: 'SANTRI_ORANG_TUA', email: 'maryam@ortu.id', kode_unik: 'IQR-SNT-011', kelas_ids: 'KLS-SD1', jenjang: 'SD / MI', no_wa_ortu: '628123456011', aktif: 'TRUE' },
        { id: 'USR-SNT-12', nama: 'Usman Al-Ghani', role: 'SANTRI_ORANG_TUA', email: 'usman@ortu.id', kode_unik: 'IQR-SNT-012', kelas_ids: 'KLS-UMR', jenjang: 'Pesantren', no_wa_ortu: '628123456012', aktif: 'TRUE' }
      ],
      kalender: [
        { id: 'KAL-1', tanggal: '2026-12-10', judul: 'Target Ziyadah Awal Bulan', kategori: 'ziyadah', keterangan: 'Target +2 halaman hafalan baru', dibuat_oleh: 'Super Admin', kelas_id: 'ALL', warna: '#10b981' },
        { id: 'KAL-2', tanggal: '2026-12-12', judul: "Muraja'ah Akbar Juz 30", kategori: 'murajaah', keterangan: 'Wajib seluruh santri pukul 07.30 WIB', dibuat_oleh: 'Super Admin', kelas_id: 'ALL', warna: '#0ea5e9' },
        { id: 'KAL-3', tanggal: '2026-12-15', judul: "Ujian Tasmi' Akhir Semester", kategori: 'ujian', keterangan: 'Penguji: Dewan Asatidz Tahfidz (Mengikat Semua Kelas)', dibuat_oleh: 'Super Admin', kelas_id: 'ALL', warna: '#ef4444' },
        { id: 'KAL-4', tanggal: '2026-12-18', judul: 'Libur Persiapan Ujian', kategori: 'libur', keterangan: 'Tidak ada setoran wajib, fokus muraja\'ah mandiri', dibuat_oleh: 'Super Admin', kelas_id: 'ALL', warna: '#f97316' },
        { id: 'KAL-5', tanggal: '2026-12-20', judul: 'Wisuda & Pembagian Sertifikat', kategori: 'kegiatan', keterangan: 'Aula Utama Pesantren Al-Hikmah', dibuat_oleh: 'Super Admin', kelas_id: 'ALL', warna: '#a855f7' }
      ],
      galeri: [
        { id: 'GAL-1', judul: 'Tasmi\' Kubro 5 Juz', tanggal: '2026-11-20', foto_url: sampleSvgPhoto("Tasmi' Kubro Santri", '#065f46'), keterangan: 'Pelaksanaan tasmi\' disaksikan wali santri.' },
        { id: 'GAL-2', judul: 'Halaqah Pagi Ba\'da Subuh', tanggal: '2026-11-28', foto_url: sampleSvgPhoto("Halaqah Ba'da Subuh", '#042f2e'), keterangan: 'Setoran ziyadah harian bersama musyrif.' },
        { id: 'GAL-3', judul: 'Penerimaan Syahadah Mutqin', tanggal: '2026-12-03', foto_url: sampleSvgPhoto('Wisuda Tahfidz 2026', '#0f5132'), keterangan: 'Apresiasi santri berprestasi akhir semester.' }
      ],
      setoran: [
        { id: 'STR-1', santri_id: 'USR-SNT-1', pengajar_nama: 'Ustadz Ahmad Fauzi, Lc.', tanggal: '2026-12-09', jenis: 'Ziyadah', kehadiran: 'Hadir', juz: 30, surah: 'An-Naba', ayat: '1-40', halaman: '582', skor_akhir: 97, predikat: 'Mumtaz', status_hafalan: 'Sangat Lancar', catatan_guru: 'Makhraj jelas dan tartil.' },
        { id: 'STR-2', santri_id: 'USR-SNT-1', pengajar_nama: 'Ustadz Ahmad Fauzi, Lc.', tanggal: '2026-12-09', jenis: "Tasmi' / Ujian", kehadiran: 'Hadir', juz: 30, surah: 'An-Naba', ayat: '1-40', halaman: '582', skor_akhir: 97, predikat: 'Mumtaz', status_hafalan: 'Sangat Lancar', catatan_guru: 'Lulus ujian Juz 30 An-Naba.' },
        { id: 'STR-3', santri_id: 'USR-SNT-1', pengajar_nama: 'Ustadz Ahmad Fauzi, Lc.', tanggal: '2026-12-09', jenis: 'Ujian Juz', kehadiran: 'Hadir', juz: 30, surah: "An-Nazi'at", ayat: '1-46', halaman: '583', skor_akhir: 93, predikat: 'Mumtaz (dengan catatan kecil)', status_hafalan: 'Lancar', catatan_guru: 'Baik.' },
        { id: 'STR-4', santri_id: 'USR-SNT-1', pengajar_nama: 'Ustadz Ahmad Fauzi, Lc.', tanggal: '2026-12-09', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 30, surah: 'Al-Insyiqaq', ayat: '1-25', halaman: '589', skor_akhir: 86, predikat: 'Jayyid Jiddan', status_hafalan: 'Lancar', catatan_guru: 'Lancar.' },
        { id: 'STR-5', santri_id: 'USR-SNT-1', pengajar_nama: 'Ustadz Ahmad Fauzi, Lc.', tanggal: '2026-12-09', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 30, surah: 'Al-Ikhlas', ayat: '1-4', halaman: '604', skor_akhir: 98, predikat: 'Mumtaz', status_hafalan: 'Sangat Lancar', catatan_guru: 'Tartil sempurna.' },
        { id: 'STR-6', santri_id: 'USR-SNT-2', pengajar_nama: 'Ustadz Ahmad Fauzi, Lc.', tanggal: '2026-12-09', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 29, surah: 'Al-Mulk', ayat: '1-30', halaman: '562', skor_akhir: 95, predikat: 'Mumtaz', status_hafalan: 'Lancar', catatan_guru: 'Perhatikan panjang mad wajib.' },
        { id: 'STR-7', santri_id: 'USR-SNT-3', pengajar_nama: 'Ustadz Ahmad Fauzi, Lc.', tanggal: '2026-12-08', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 30, surah: 'Abasa', ayat: '1-42', halaman: '585', skor_akhir: 91, predikat: 'Mumtaz (dengan catatan kecil)', status_hafalan: 'Lancar', catatan_guru: 'Bagus, tingkatkan tempo.' },
        { id: 'STR-8', santri_id: 'USR-SNT-4', pengajar_nama: 'Ustadzah Aisyah Nur', tanggal: '2026-12-08', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 29, surah: 'Al-Qalam', ayat: '1-52', halaman: '564', skor_akhir: 96, predikat: 'Mumtaz', status_hafalan: 'Sangat Lancar', catatan_guru: 'Siap ujian akhir Juz 29.' },
        { id: 'STR-9', santri_id: 'USR-SNT-5', pengajar_nama: 'Ustadzah Aisyah Nur', tanggal: '2026-12-08', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 30, surah: 'Ad-Duha', ayat: '1-11', halaman: '596', skor_akhir: 89, predikat: 'Jayyid Jiddan', status_hafalan: 'Lancar', catatan_guru: 'Bagus.' },
        { id: 'STR-10', santri_id: 'USR-SNT-6', pengajar_nama: 'Ustadz Ahmad Fauzi, Lc.', tanggal: '2026-12-07', jenis: 'Ujian Juz', kehadiran: 'Hadir', juz: 30, surah: 'Al-Ala', ayat: '1-19', halaman: '591', skor_akhir: 92, predikat: 'Mumtaz (dengan catatan kecil)', status_hafalan: 'Lancar', catatan_guru: 'Tajwid rapi.' },
        { id: 'STR-11', santri_id: 'USR-SNT-7', pengajar_nama: 'Ustadz Salman Al-Farisi', tanggal: '2026-12-07', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 29, surah: 'Nuh', ayat: '1-28', halaman: '570', skor_akhir: 94, predikat: 'Mumtaz (dengan catatan kecil)', status_hafalan: 'Sangat Lancar', catatan_guru: 'Mutqin.' },
        { id: 'STR-12', santri_id: 'USR-SNT-8', pengajar_nama: 'Ustadz Salman Al-Farisi', tanggal: '2026-12-06', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 29, surah: 'Al-Jinn', ayat: '1-28', halaman: '572', skor_akhir: 90, predikat: 'Mumtaz (dengan catatan kecil)', status_hafalan: 'Lancar', catatan_guru: 'Baik.' },
        { id: 'STR-13', santri_id: 'USR-SNT-9', pengajar_nama: 'Ustadz Ridwan Hakim', tanggal: '2026-12-06', jenis: 'Ujian Juz', kehadiran: 'Hadir', juz: 30, surah: 'Al-Gasyiyah', ayat: '1-26', halaman: '592', skor_akhir: 87, predikat: 'Jayyid Jiddan', status_hafalan: 'Lancar', catatan_guru: 'Lancar.' },
        { id: 'STR-14', santri_id: 'USR-SNT-10', pengajar_nama: 'Ustadzah Aisyah Nur', tanggal: '2026-12-05', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 30, surah: 'Asy-Syarh', ayat: '1-8', halaman: '596', skor_akhir: 85, predikat: 'Jayyid Jiddan', status_hafalan: 'Lancar', catatan_guru: 'Terus berlatih.' },
        { id: 'STR-15', santri_id: 'USR-SNT-11', pengajar_nama: 'Ustadzah Aisyah Nur', tanggal: '2026-12-05', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 30, surah: 'Al-Qadr', ayat: '1-5', halaman: '598', skor_akhir: 84, predikat: 'Jayyid', status_hafalan: 'Lancar', catatan_guru: 'Bagus.' },
        { id: 'STR-16', santri_id: 'USR-SNT-12', pengajar_nama: 'Ustadz Salman Al-Farisi', tanggal: '2026-12-04', jenis: "Tasmi'", kehadiran: 'Hadir', juz: 29, surah: 'Al-Mursalat', ayat: '1-50', halaman: '580', skor_akhir: 83, predikat: 'Jayyid', status_hafalan: 'Lancar', catatan_guru: 'Baik.' }
      ],
      hafalanOrtu: [
        { id: 'HOT-1', santri_id: 'USR-SNT-1', santri_nama: 'Muhammad Al-Fatih', tanggal: '2026-12-09 07:30', juz: 30, surah: "An-Nazi'at", ayat: '1-26', media_tipe: 'audio', media_url: sampleWavDataUrl(), durasi_detik: 640, pra_nilai_ortu: 92, catatan_ortu: 'Lancar diulang 3x bersama ayah di rumah.', status: 'Menunggu Verifikasi', nilai_pengajar: '', predikat_pengajar: '', catatan_pengajar: '' }
      ],
      pembinaan: [
        { id: 'PBN-1', santri_id: 'USR-SNT-1', santri_nama: 'Muhammad Al-Fatih', pelapor_nama: 'Ustadz Ahmad Fauzi, Lc.', tanggal: '2026-12-08 15:20', kategori: 'Jarang Hafalan', catatan: 'Dua hari terakhir belum menyetor ziyadah baru. Mohon dukungan muraja\'ah dari rumah.', bukti_foto_url: sampleSvgPhoto('Catatan Kehadiran Halaqah', '#7f1d1d'), dibaca_ortu: 'FALSE', waktu_dibaca: '' }
      ],
      murajaah: [
        { id: 'MRJ-1', santri_id: 'USR-SNT-1', tanggal_jadwal: '2026-12-12', juz: 30, surah: 'An-Naba', ayat: '1-40', interval_hari: 3, status: 'Terjadwal' },
        { id: 'MRJ-2', santri_id: 'USR-SNT-1', tanggal_jadwal: '2026-12-16', juz: 30, surah: 'An-Naba', ayat: '1-40', interval_hari: 7, status: 'Terjadwal' }
      ],
      sertifikat: [
        { id: 'SRT-1', santri_id: 'USR-SNT-1', santri_nama: 'Muhammad Al-Fatih', judul_ujian: 'Kelulusan Tahfidz Juz 30', skor: 97, predikat: 'Mumtaz', tema_template: 'gontor-emerald', ttd_jabatan: 'Mudir Pesantren Al-Hikmah', ttd_nama: 'KH. Ahmad Fauzi, Lc.', ttd_img_url: '', custom_file_url: '', tanggal_terbit: '2026-12-01', penerbit: 'Super Admin Al-Hikmah' }
      ],
      raporMeta: [
        { id: 'RPR-1', santri_id: 'USR-SNT-1', nisn: '0092608232', semester: '1', ummi_judul: 'B. UMMI / Tahsin', ummi_jilid: 'ALQURAN', ummi_nilai: '85', ummi_predikat: 'B', catatan_siswa: 'Alhamdulillah, target UMMI tercapai dengan baik. Terus tingkatkan muraja\'ah Juz 30 menjelang tasmi\'.', target_ummi: 'Remaja & Dewasa', pencapaian_ummi: 'Alquran', ket_ummi: 'Mencapai target', ket_quran: 'Dalam proses khatam Juz 30' }
      ],
      ujianSesi: null,
      waTemplates: [
        { id: 'TPL-1', kode_event: 'PENGINGAT_MURAJAAH', nama_template: "Pengingat Muraja'ah", isi_pesan: "Assalamu'alaikum Wr. Wb.\n[{{nama_lembaga}}] Mengingatkan jadwal muraja'ah ananda *{{nama_santri}}* ({{kelas}}) hari ini: {{surah}}.", aktif: 'TRUE' },
        { id: 'TPL-2', kode_event: 'SETORAN_DISAHKAN', nama_template: 'Setoran Disahkan', isi_pesan: "Assalamu'alaikum Wr. Wb.\nAlhamdulillah, setoran ananda *{{nama_santri}}* ({{surah}}) telah *DISAHKAN* dengan predikat *{{predikat}}*.\nCatatan: {{catatan}}", aktif: 'TRUE' },
        { id: 'TPL-3', kode_event: 'ULANGI_BACAAN', nama_template: 'Perlu Ulangi Bacaan', isi_pesan: "Assalamu'alaikum Wr. Wb.\nMohon pendampingan orang tua untuk mengulang bacaan ananda *{{nama_santri}}* pada {{surah}}.\nCatatan Pengajar: {{catatan}}", aktif: 'TRUE' },
        { id: 'TPL-4', kode_event: 'LAPORAN_PEMBINAAN', nama_template: 'Laporan Pembinaan / Kedisiplinan', isi_pesan: "Assalamu'alaikum Wr. Wb.\n[{{nama_lembaga}}] Laporan pembinaan ananda *{{nama_santri}}* ({{kelas}}).\nKategori: *{{predikat}}*\nCatatan: {{catatan}}", aktif: 'TRUE' },
        { id: 'TPL-5', kode_event: 'KELULUSAN_SERTIFIKAT', nama_template: 'Kelulusan & Sertifikat', isi_pesan: "Assalamu'alaikum Wr. Wb.\nBarakallahu fiikum! Ananda *{{nama_santri}}* dinyatakan LULUS {{surah}} dengan predikat *{{predikat}}*. Sertifikat digital tersedia di Portal IQRA.", aktif: 'TRUE' }
      ],
      resetRequests: []
    };
    saveLocalDB(db);
    return db;
  }

  function roleLabelLocal(r) {
    if (r === 'SUPER_ADMIN') return 'Super Admin';
    if (r === 'PENGAJAR') return 'Ustadz / Ustadzah';
    if (r === 'SANTRI_ORANG_TUA') return 'Orang Tua / Santri';
    return r || 'Pengguna';
  }

  function saveLocalDB(db) {
    MEM_FALLBACK_DB = db;
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { /* quota fallback in MEM_FALLBACK_DB */ }
  }

  function getUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; }
  }

  function setSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    Data.hapusSemua();
    try { sessionStorage.clear(); } catch (e) {}
  }

  function allowedKelasFor(user) {
    if (!user || user.role === 'SUPER_ADMIN') return null;
    return String(user.kelas_ids || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function localOk(data) { return { ok: true, data: data, ms: 12, v: '2.0-local' }; }
  function localErr(code, msg) { return { ok: false, error: { code: code, message: msg }, ms: 12, v: '2.0-local' }; }

  async function localDispatch(action, data, tokenOverride) {
    var db = seedLocalDB();
    var user = getUser();
    if (tokenOverride && tokenOverride.indexOf('local.') === 0) {
      var tokUid = tokenOverride.split('.')[1];
      user = db.users.find(function (u) { return u.id === tokUid; }) || user;
    }
    data = data || {};

    if (action === 'landing.public') {
      var santri = db.users.filter(function (u) { return u.role === 'SANTRI_ORANG_TUA'; });
      var asatidz = db.users.filter(function (u) {
        return u.role === 'PENGAJAR' && u.aktif !== 'FALSE' && String(u.tampil_landing || 'TRUE').toUpperCase() !== 'FALSE';
      }).map(function (p) {
        return { id: p.id, nama: p.nama, jabatan: p.jabatan || 'Pengajar', sanad: p.catatan_profil || 'Pembimbing Halaqah', jenjang: p.jenjang || '', foto_url: p.foto_url || '' };
      });
      var hofItems = [];
      try { hofItems = JSON.parse(db.config.HOF_ITEMS || '[]'); } catch (e) {}
      var lpPrograms = null;
      try { var pp = JSON.parse(db.config.LP_PROGRAMS || 'null'); if (Array.isArray(pp) && pp.length) lpPrograms = pp; } catch (e) {}
      var lpKeunggulan = null;
      try { var pk = JSON.parse(db.config.LP_KEUNGGULAN || 'null'); if (Array.isArray(pk) && pk.length) lpKeunggulan = pk; } catch (e) {}
      return localOk({
        nama_lembaga: db.config.NAMA_LEMBAGA, tipe_lembaga: db.config.TIPE_LEMBAGA, jenjang_aktif: db.config.JENJANG_AKTIF,
        logo_lembaga: db.config.LOGO_LEMBAGA, hero_bg_url: db.config.HERO_BG_URL, hero_brightness: Number(db.config.HERO_BRIGHTNESS || 50), hero_title: db.config.HERO_TITLE,
        hero_highlight: db.config.HERO_HIGHLIGHT, hero_subtitle: db.config.HERO_SUBTITLE, tentang_lembaga: db.config.TENTANG_LEMBAGA,
        lp_program_title: db.config.LP_PROGRAM_TITLE || 'Program & Modul Tahfidz',
        lp_programs: lpPrograms,
        lp_keunggulan_title: db.config.LP_KEUNGGULAN_TITLE || 'Keunggulan Arsitektur IQRA',
        lp_keunggulan: lpKeunggulan,
        telepon: db.config.TELEPON, email: db.config.EMAIL, alamat: db.config.ALAMAT,
        leaderboard_aktif: db.config.LEADERBOARD_AKTIF === 'TRUE',
        lb_config: {
          page_title: db.config.LB_PAGE_TITLE || 'Leaderboard Santri Berprestasi',
          page_desc: db.config.LB_PAGE_DESC || 'Apresiasi capaian santri lintas jenjang dan halaqah.',
          arena_top: db.config.LB_ARENA_TOP || 'TOP 12',
          arena_brand: db.config.LB_ARENA_BRAND || 'IQRA CHAMPIONS',
          arena_badge: db.config.LB_ARENA_BADGE || 'Nilai & Capaian Juz Terbaik'
        },
        hof_aktif: db.config.HOF_AKTIF !== 'FALSE',
        hof_position: db.config.HOF_POSITION || 'after-stats',
        hof_title: db.config.HOF_TITLE || 'Santri Berprestasi',
        hof_subtitle: db.config.HOF_SUBTITLE || 'HALL OF FAME TAHFIDZ',
        hof_items: hofItems,
        theme_preset: db.config.THEME_PRESET, theme_primary: db.config.THEME_PRIMARY,
        theme_secondary: db.config.THEME_SECONDARY, theme_accent: db.config.THEME_ACCENT,
        theme_radius: db.config.THEME_RADIUS || '12px', ui_ref_image: db.config.UI_REF_IMAGE || '',
        stats: { santri: santri.length, pengajar: asatidz.length, halaqah: db.classes.length, target_juz: Number(db.config.TARGET_JUZ_PROGRAM || 30) },
        asatidz: asatidz,
        galeri: db.galeri.slice().reverse()
      });
    }

    if (action === 'auth.config') {
      var cid = String(db.config.GOOGLE_CLIENT_ID || '').trim();
      return localOk({ google_client_id: cid, google_enabled: !!cid });
    }

    if (action === 'auth.google') {
      return localErr('AUTH_PREVIEW', 'Login Google OAuth aktif setelah aplikasi terhubung ke backend Google Apps Script (Live URL).');
    }

    if (action === 'auth.forgotRequest') {
      var reqNama = String(data.nama || '').trim();
      var reqIdf = String(data.identifier || '').trim();
      var roleDiminta = String(data.role_diminta || '').trim();
      if (!reqNama || !reqIdf) return localErr('VALIDATION', 'Nama lengkap dan Email / Kode Unik terdaftar wajib diisi.');
      var idfLow = reqIdf.toLowerCase();
      var matchedU = db.users.find(function (u) {
        if (String(u.aktif || 'TRUE').toUpperCase() === 'FALSE') return false;
        return (u.email && String(u.email).toLowerCase().trim() === idfLow) ||
               (u.kode_unik && String(u.kode_unik).toLowerCase().trim() === idfLow);
      });
      if (!matchedU) {
        return localErr('NOT_FOUND', 'Akun dengan Email / Kode Unik "' + reqIdf + '" tidak terdaftar di lembaga. Hanya akun resmi yang sudah didaftarkan Super Admin yang dapat mengajukan reset sandi.');
      }
      if (roleDiminta && String(matchedU.role) !== roleDiminta) {
        return localErr('ROLE_MISMATCH', 'Peran yang dipilih tidak sesuai dengan data akun terdaftar.');
      }
      var inToks = reqNama.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 2; });
      var dbNmLow = String(matchedU.nama || '').toLowerCase();
      if (!inToks.some(function (t) { return dbNmLow.indexOf(t) !== -1; })) {
        return localErr('VALIDATION', 'Nama lengkap tidak cocok dengan data akun terdaftar.');
      }
      if (!db.resetRequests) db.resetRequests = [];
      var dupPending = db.resetRequests.find(function (rq) {
        return String(rq.status || '').toUpperCase() === 'MENUNGGU' &&
          (String(rq.identifier || '').toLowerCase() === idfLow ||
           (matchedU.email && String(rq.identifier || '').toLowerCase() === String(matchedU.email).toLowerCase()) ||
           (matchedU.kode_unik && String(rq.identifier || '').toLowerCase() === String(matchedU.kode_unik).toLowerCase()));
      });
      if (dupPending) {
        return localErr('DUPLICATE', 'Permintaan reset sandi untuk akun ini sudah terkirim dan masih menunggu diproses oleh Super Admin.');
      }
      var rr = {
        id: 'RST-' + Date.now(), waktu: new Date().toISOString().slice(0, 16).replace('T', ' '),
        nama: matchedU.nama, identifier: matchedU.email || matchedU.kode_unik || reqIdf, role_diminta: matchedU.role,
        no_hp: data.no_hp || matchedU.no_wa_ortu || '', catatan: data.catatan || '', status: 'Menunggu', ditangani_oleh: '', waktu_selesai: ''
      };
      db.resetRequests.push(rr);
      saveLocalDB(db);
      return localOk({ submitted: true, id: rr.id });
    }

    if (action === 'auth.login') {
      var mode = data.mode || 'kode';
      var expectedRole = String(data.expected_role || '').trim();
      var idf = String(data.identifier || '').trim();
      var pwd = String(data.password || '').trim();
      if (!idf) return localErr('VALIDATION', mode === 'email' ? 'Mohon masukkan alamat email dan kata sandi Anda.' : 'Mohon masukkan Kode Unik akses Anda.');
      var found = db.users.find(function (u) {
        return mode === 'email'
          ? String(u.email || '').toLowerCase() === idf.toLowerCase()
          : String(u.kode_unik || '').toUpperCase() === idf.toUpperCase();
      });
      if (!found) {
        return localErr('AUTH_FAILED', mode === 'email'
          ? ('Alamat email "' + idf + '" belum terdaftar. Gunakan tab Kode Unik atau hubungi Super Admin.')
          : ('Kode Unik "' + idf + '" tidak terdaftar di sistem lembaga.'));
      }
      if (String(found.aktif) === 'FALSE') {
        return localErr('AUTH_INACTIVE', 'Akun Anda berstatus nonaktif. Silakan hubungi Super Admin lembaga.');
      }
      if (expectedRole && found.role !== expectedRole) {
        return localErr('ROLE_MISMATCH', 'Akun ini terdaftar sebagai ' + roleLabelLocal(found.role) + ', bukan ' + roleLabelLocal(expectedRole) + '. Silakan pilih tab akses masuk yang sesuai.');
      }
      if (mode === 'email') {
        if (found.local_password) {
          if (!pwd) return localErr('VALIDATION', 'Masukkan kata sandi Anda.');
          if (pwd !== found.local_password) return localErr('AUTH_FAILED', 'Kata sandi salah. Periksa kembali atau gunakan fitur Lupa Kata Sandi.');
        } else if (pwd && pwd.toUpperCase() !== String(found.kode_unik || '').toUpperCase()) {
          return localErr('AUTH_FAILED', 'Kata sandi awal belum diubah; gunakan Kode Unik (' + found.kode_unik + ') sebagai sandi atau masuk lewat tab Kode Unik.');
        }
      }
      var tok = 'local.' + found.id + '.' + Date.now();
      setSession(tok, found);
      return localOk({ token: tok, user: found });
    }

    if (!user) return localErr('AUTH_REQUIRED', 'Sesi tidak valid. Silakan login kembali.');

    if (action === 'auth.boot') {
      var lp = (await localDispatch('landing.public', {})).data;
      var qCount = db.hafalanOrtu.filter(function (q) { return q.status === 'Menunggu Verifikasi'; }).length;
      var rCount = user.role === 'SUPER_ADMIN' ? (db.resetRequests || []).filter(function (x) { return x.status === 'Menunggu'; }).length : 0;
      return localOk({ user: user, branding: lp, ortuPending: qCount, resetPending: rCount });
    }

    if (action === 'auth.resetList') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Hanya Super Admin.');
      return localOk((db.resetRequests || []).slice().reverse());
    }
    if (action === 'auth.resetResolve') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Hanya Super Admin.');
      var reqItem = (db.resetRequests || []).find(function (r) { return r.id === data.id; });
      if (!reqItem) return localErr('NOT_FOUND', 'Permintaan reset tidak ditemukan.');
      var tmpPass = String(data.new_password || '').trim() || ('IQR' + Math.random().toString(36).slice(2, 8).toUpperCase());
      if (tmpPass.length < 6) return localErr('VALIDATION', 'Kata sandi sementara minimal 6 karakter.');
      var tgtU = db.users.find(function (u) {
        return String(u.email || '').toLowerCase() === reqItem.identifier.toLowerCase() || String(u.kode_unik || '').toLowerCase() === reqItem.identifier.toLowerCase();
      });
      if (tgtU) tgtU.local_password = tmpPass;
      reqItem.status = 'Selesai';
      reqItem.ditangani_oleh = user.nama;
      reqItem.waktu_selesai = new Date().toISOString().slice(0, 16).replace('T', ' ');
      saveLocalDB(db);
      return localOk({ resolved: true, temp_password: tmpPass, user_found: !!tgtU, identifier: reqItem.identifier });
    }
    if (action === 'auth.resetDelete') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Hanya Super Admin.');
      db.resetRequests = (db.resetRequests || []).filter(function (r) { return r.id !== data.id; });
      saveLocalDB(db);
      return localOk({ deleted: true });
    }
    if (action === 'auth.changePassword') {
      var npw = String(data.new_password || '').trim();
      var opw = String(data.old_password || '').trim();
      if (npw.length < 6) return localErr('VALIDATION', 'Kata sandi baru minimal 6 karakter.');
      var curU = db.users.find(function (u) { return u.id === user.id; });
      if (!curU) return localErr('NOT_FOUND', 'Akun tidak ditemukan.');
      if (curU.local_password && opw !== curU.local_password) return localErr('AUTH_FAILED', 'Kata sandi lama tidak sesuai.');
      curU.local_password = npw;
      saveLocalDB(db);
      return localOk({ changed: true });
    }

    if (action === 'dash.data') {
      var allowed = allowedKelasFor(user);
      var visSantri = db.users.filter(function (u) {
        if (u.role !== 'SANTRI_ORANG_TUA') return false;
        if (user.role === 'SANTRI_ORANG_TUA') return u.id === user.id;
        return !allowed || allowed.indexOf(u.kelas_ids) !== -1;
      });
      var ids = visSantri.map(function (s) { return s.id; });
      var mySet = db.setoran.filter(function (s) { return ids.indexOf(s.santri_id) !== -1; });
      var myQ = db.hafalanOrtu.filter(function (q) { return ids.indexOf(q.santri_id) !== -1 && q.status === 'Menunggu Verifikasi'; });
      var myP = db.pembinaan.filter(function (p) { return ids.indexOf(p.santri_id) !== -1; });
      var avg = mySet.length ? Math.round(mySet.reduce(function (a, b) { return a + Number(b.skor_akhir || 0); }, 0) / mySet.length) : 0;
      var lb = db.config.LEADERBOARD_AKTIF === 'TRUE'
        ? db.users.filter(function (u) { return u.role === 'SANTRI_ORANG_TUA'; }).map(function (s) {
          var ss = db.setoran.filter(function (x) { return x.santri_id === s.id; });
          var a = ss.length ? Math.round(ss.reduce(function (p, c) { return p + Number(c.skor_akhir || 0); }, 0) / ss.length) : 0;
          return { santri_id: s.id, nama: s.nama, kelas_id: s.kelas_ids, total_setoran: ss.length, rata_skor: a, predikat: a ? window.hitungPredikat(a).predikat : '-' };
        }).sort(function (a, b) { return b.rata_skor - a.rata_skor; })
        : [];
      var nowU = Date.now();
      var ujAktif = (db.ujianSesi && db.ujianSesi.aktif === 'TRUE' && Number(db.ujianSesi.akhir_ms || 0) > nowU) ? db.ujianSesi : null;
      if (ujAktif && user.role === 'SANTRI_ORANG_TUA') {
        var matchUj = ujAktif.santri_id === user.id || ujAktif.kelas_id === user.kelas_ids || ujAktif.kelas_id === 'ALL';
        if (!matchUj) ujAktif = null;
      }
      var alwDash = allowedKelasFor(user);
      var visCal = (db.kalender || []).filter(function (k) {
        var kl = String(k.kelas_id || 'ALL').trim() || 'ALL';
        if (user.role === 'SUPER_ADMIN') return true;
        if (kl === 'ALL') return true;
        if (user.role === 'SANTRI_ORANG_TUA') return String(user.kelas_ids || '') === kl;
        return !alwDash || alwDash.indexOf(kl) !== -1;
      }).map(function (k) {
        var kat = String(k.kategori || 'agenda').toLowerCase();
        var colMap = { ziyadah: '#10b981', murajaah: '#0ea5e9', ujian: '#ef4444', libur: '#f97316', kegiatan: '#a855f7', agenda: '#c8a253' };
        return Object.assign({}, k, { kategori: kat, kelas_id: String(k.kelas_id || 'ALL').trim() || 'ALL', warna: k.warna || colMap[kat] || '#c8a253' });
      });
      var visClassesDash = alwDash
        ? db.classes.filter(function (c) { return alwDash.indexOf(c.id) !== -1; })
        : db.classes;

      var todayIso = new Date().toISOString().slice(0, 10);
      var jadwalUjianHariIni = visCal.find(function (k) {
        var scope = String(k.kelas_id || 'ALL').trim() || 'ALL';
        return k.kategori === 'ujian' && scope === 'ALL' && k.tanggal === todayIso;
      }) || null;
      var uMapLocal = {};
      db.users.forEach(function (u) { uMapLocal[u.id] = u; });
      var myMrjLocal = db.murajaah.filter(function (m) { return ids.indexOf(m.santri_id) !== -1; }).map(function (m) {
        var su = uMapLocal[m.santri_id];
        return Object.assign({}, m, { santri_nama: su ? su.nama : 'Santri', kelas_id: su ? (su.kelas_ids || '') : '' });
      });
      return localOk({
        metrics: { total_santri: visSantri.length, setoran_hari_ini: mySet.length, antrean_verifikasi: myQ.length, rata_skor: avg, rata_predikat: avg ? window.hitungPredikat(avg).predikat : '-' },
        ujian_aktif: ujAktif,
        jadwal_ujian_hari_ini: jadwalUjianHariIni,
        pesan_notif_ujian: db.config.PESAN_NOTIF_UJIAN || "Sedang berlangsung Ujian Tahfidz — Semangat untuk seluruh Asatidz dan Santri, semoga dimudahkan dan meraih hasil Mumtaz!",
        kalender_akademik: visCal,
        kelas_list: visClassesDash.map(function (c) { return { id: c.id, nama_kelas: c.nama_kelas, jenjang: c.jenjang }; }),
        kalender_murajaah: myMrjLocal.slice(-100),
        aktivitas_terbaru: mySet.slice().reverse().slice(0, 6),
        pembinaan_terbaru: myP.slice().reverse().slice(0, 5),
        leaderboard_aktif: db.config.LEADERBOARD_AKTIF === 'TRUE',
        lb_config: {
          page_title: db.config.LB_PAGE_TITLE || 'Leaderboard Santri Berprestasi',
          page_desc: db.config.LB_PAGE_DESC || 'Apresiasi capaian santri lintas jenjang dan halaqah.',
          arena_top: db.config.LB_ARENA_TOP || 'TOP 12',
          arena_brand: db.config.LB_ARENA_BRAND || 'IQRA CHAMPIONS',
          arena_badge: db.config.LB_ARENA_BADGE || 'Nilai & Capaian Juz Terbaik'
        },
        leaderboard: lb
      });
    }

    if (action === 'kelas.list') {
      var alwK = allowedKelasFor(user);
      return localOk(db.classes.map(function (c) { return Object.assign({}, c, { unlocked: !alwK || alwK.indexOf(c.id) !== -1 }); }));
    }

    if (action === 'kelas.save') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Hanya Super Admin yang dapat mengelola kelas.');
      if (data.id) {
        var cEx = db.classes.find(function (x) { return x.id === data.id; });
        if (cEx) Object.assign(cEx, data);
        saveLocalDB(db);
        return localOk(cEx);
      }
      var nc = {
        id: 'KLS-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
        nama_kelas: data.nama_kelas, jenjang: data.jenjang || 'Pesantren',
        semester: data.semester || 'Ganjil 2026/2027', kapasitas: Number(data.kapasitas || 20),
        target_juz: Number(data.target_juz || 5),
        wajib_juz_awal: Number(data.wajib_juz_awal || 30), wajib_juz_akhir: Number(data.wajib_juz_akhir || 30),
        wajib_surah_awal: Number(data.wajib_surah_awal || 78), wajib_surah_akhir: Number(data.wajib_surah_akhir || 114)
      };
      db.classes.push(nc);
      saveLocalDB(db);
      return localOk(nc);
    }

    if (action === 'kelas.delete') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Akses ditolak.');
      db.classes = db.classes.filter(function (c) { return c.id !== data.id; });
      saveLocalDB(db);
      return localOk({ deleted: true });
    }

    if (action === 'kelas.switchSemester') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Hanya Super Admin.');
      var semTipe = String(data.semester || '').trim();
      var ta = String(data.tahun_ajaran || '').trim();
      if (semTipe !== 'Ganjil' && semTipe !== 'Genap') return localErr('VALIDATION', 'Semester hanya boleh Ganjil atau Genap.');
      if (!/^\d{4}\/\d{4}$/.test(ta)) return localErr('VALIDATION', 'Format Tahun Ajaran harus YYYY/YYYY.');
      var lbl = semTipe + ' ' + ta;
      db.classes.forEach(function (c) { c.semester = lbl; });
      saveLocalDB(db);
      return localOk({ updatedCount: db.classes.length, semester: lbl });
    }

    if (action === 'users.list') {
      if (user.role === 'SANTRI_ORANG_TUA') return localErr('FORBIDDEN', 'Akses ditolak.');
      var uList = db.users.filter(function (u) { return !data.role || u.role === data.role; });
      return localOk(uList);
    }

    if (action === 'users.save') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Hanya Super Admin yang dapat mengelola akun.');
      if (data.id) {
        var uEx = db.users.find(function (x) { return x.id === data.id; });
        if (uEx) Object.assign(uEx, data);
        saveLocalDB(db);
        return localOk(uEx);
      }
      var pref = data.role === 'PENGAJAR' ? 'UST' : (data.role === 'SUPER_ADMIN' ? 'ADM' : 'SNT');
      var usedKodes = {};
      db.users.forEach(function (u) { if (u.kode_unik) usedKodes[String(u.kode_unik).toUpperCase()] = 1; });
      function buildLocalBase(nm, tgl) {
        var clean = String(nm || '').toLowerCase().replace(/\b(ustadzah|ustadz|ust|kyai|kh|hj|h|dr|drs|ir|ananda|sdr|bpk|ibu|lc|spdi|mpd|spd)\b\.?/gi, ' ').replace(/[^a-z\s]/g, ' ').trim();
        var w = clean ? clean.split(/\s+/).filter(Boolean) : [];
        var init = w.length >= 2 ? w.slice(0, 4).map(function (x) { return x[0].toUpperCase(); }).join('') : (w.length === 1 ? w[0].slice(0, 3).toUpperCase().padEnd(2, 'X') : 'USR');
        var dt = String(tgl || '').trim();
        var num = /^\d{4}-\d{2}-\d{2}$/.test(dt) ? (w.length <= 1 ? dt.slice(8, 10) + dt.slice(5, 7) : dt.slice(2, 4)) : String(new Date().getFullYear()).slice(2, 4);
        return 'IQR-' + pref + '-' + init + num;
      }
      var kode = String(data.kode_unik || '').trim().toUpperCase();
      if (!kode || usedKodes[kode]) {
        var baseKode = buildLocalBase(data.nama, data.tanggal_lahir);
        kode = baseKode;
        var sq = 2;
        while (usedKodes[kode]) { kode = baseKode + (sq++); }
      }
      var nu = {
        id: 'USR-' + Date.now(), nama: data.nama, role: data.role || 'SANTRI_ORANG_TUA',
        email: data.email || '', kode_unik: kode, local_password: data.password || '', kelas_ids: data.kelas_ids || '',
        jenjang: data.jenjang || '', no_wa_ortu: data.no_wa_ortu || '',
        jabatan: data.jabatan || '', catatan_profil: data.catatan_profil || '',
        foto_url: data.foto_url || '', aktif: 'TRUE',
        tampil_landing: String(data.tampil_landing || 'TRUE').toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE'
      };
      db.users.push(nu);
      saveLocalDB(db);
      return localOk(nu);
    }

    if (action === 'users.delete') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Akses ditolak.');
      db.users = db.users.filter(function (u) { return u.id !== data.id; });
      saveLocalDB(db);
      return localOk({ deleted: true });
    }

    if (action === 'users.bulkImport') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Akses ditolak.');
      var added = [];
      (data.rows || []).forEach(function (r) {
        if (!r.nama) return;
        var pref = r.role === 'PENGAJAR' ? 'UST' : 'SNT';
        var kode = r.kode_unik || ('IQR-' + pref + '-' + (String(r.nama || 'USR').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'USR') + Math.floor(10 + Math.random() * 89));
        var nu = { id: 'USR-' + Date.now() + '-' + added.length, nama: r.nama, role: r.role || 'SANTRI_ORANG_TUA', email: r.email || '', kode_unik: kode, kelas_ids: r.kelas_ids || (db.classes[0] ? db.classes[0].id : ''), jenjang: r.jenjang || '', no_wa_ortu: r.no_wa_ortu || '', jabatan: r.jabatan || '', catatan_profil: r.catatan_profil || '', foto_url: '', aktif: 'TRUE' };
        db.users.push(nu);
        added.push(nu);
      });
      saveLocalDB(db);
      return localOk({ count: added.length, items: added });
    }

    if (action === 'santri.dir') {
      var alwS = allowedKelasFor(user);
      var classesOut = db.classes.map(function (c) {
        return Object.assign({}, c, { unlocked: !alwS || alwS.indexOf(c.id) !== -1 });
      });
      var kId = data.kelas_id || '';
      if (kId && alwS && alwS.indexOf(kId) === -1) {
        return localErr('FORBIDDEN', 'Akses ditolak! Kelas ini tidak termasuk dalam hak akses Anda.');
      }
      if (!kId) {
        var firstOpen = classesOut.find(function (c) { return c.unlocked; });
        if (firstOpen) kId = firstOpen.id;
      }
      var santriOut = db.users.filter(function (u) {
        if (u.role !== 'SANTRI_ORANG_TUA') return false;
        return kId ? u.kelas_ids === kId : (!alwS || alwS.indexOf(u.kelas_ids) !== -1);
      }).map(function (s) {
        var own = user.role !== 'SANTRI_ORANG_TUA' || s.id === user.id;
        if (!own) {
          return { id: s.id, nama: s.nama, kelas_ids: s.kelas_ids, jenjang: s.jenjang || '', unlocked: false, kode_unik: 'TERKUNCI', total_juz: 0, total_setoran: 0, status_terakhir: 'Terkunci', predikat_terakhir: 'Terkunci' };
        }
        var ss = db.setoran.filter(function (x) { return x.santri_id === s.id; });
        var last = ss[ss.length - 1];
        var jMap = {};
        ss.forEach(function (x) { jMap[x.juz] = true; });
        return { id: s.id, nama: s.nama, kode_unik: s.kode_unik, kelas_ids: s.kelas_ids, jenjang: s.jenjang || '', no_wa_ortu: s.no_wa_ortu || '', foto_url: s.foto_url || '', unlocked: true, total_juz: Object.keys(jMap).length, total_setoran: ss.length, status_terakhir: last ? last.status_hafalan : 'Belum', predikat_terakhir: last ? last.predikat : '-' };
      });
      return localOk({ active_kelas_id: kId, classes: classesOut, santri: santriOut });
    }

    if (action === 'setoran.save') {
      if (user.role === 'SANTRI_ORANG_TUA') return localErr('FORBIDDEN', 'Akses ditolak.');
      if (window.validateQuranInput) {
        var vq = window.validateQuranInput(data.juz, data.surah_no || data.surah_awal || data.surah, data.ayat_awal, data.ayat_akhir);
        if (!vq.ok) return localErr('VALIDATION', vq.message);
      }
      var skor = Number(data.skor_akhir || 0);
      if (data.mode_penilaian === 'lengkap') {
        skor = Math.round((Number(data.nilai_hafalan) + Number(data.nilai_tajwid) + Number(data.nilai_kelancaran) + Number(data.nilai_adab)) / 4);
      } else if (data.mode_penilaian === 'ujian') {
        if (data.skor_akhir !== undefined && data.skor_akhir !== null && data.skor_akhir !== '') {
          skor = Math.max(0, Math.min(100, Math.round(Number(data.skor_akhir))));
        } else {
          var avgUj = (Number(data.nilai_hafalan || 0) + Number(data.nilai_tajwid || 0) + Number(data.nilai_kelancaran || 0) + Number(data.nilai_adab || 0)) / 4;
          skor = Math.max(0, Math.min(100, Math.round(avgUj - 2 * Number(data.jumlah_kesalahan || 0))));
        }
      }
      var pr = window.hitungPredikat(skor);
      var sAwal = data.surah_awal || data.surah || '';
      var sAkhir = data.surah_akhir || sAwal;
      var aAwal = data.ayat_awal || '';
      var aAkhir = data.ayat_akhir || '';
      var ayatLbl = data.ayat || (aAwal && aAkhir ? (aAwal + '-' + aAkhir) : (aAwal || '1'));
      var surahLbl = (sAkhir && sAkhir !== sAwal) ? (sAwal + ' s.d. ' + sAkhir) : sAwal;
      var obj = Object.assign({ id: 'STR-' + Date.now(), pengajar_nama: user.nama, tanggal: new Date().toISOString().slice(0, 10), kehadiran: data.kehadiran || 'Hadir', skor_akhir: skor, predikat: pr.predikat }, data, {
        surah: surahLbl, surah_akhir: sAkhir, ayat: ayatLbl, ayat_awal: aAwal, ayat_akhir: aAkhir, kehadiran: data.kehadiran || 'Hadir'
      });
      db.setoran.push(obj);
      if (obj.jenis === 'Ziyadah') {
        [3, 7].forEach(function (d) {
          var dt = new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
          db.murajaah.push({ id: 'MRJ-' + Date.now() + d, santri_id: obj.santri_id, tanggal_jadwal: dt, juz: obj.juz, surah: obj.surah, ayat: obj.ayat, interval_hari: d, status: 'Terjadwal' });
        });
      }
      saveLocalDB(db);
      return localOk(obj);
    }

    if (action === 'leaderboard.list') {
      var kMap = {};
      db.classes.forEach(function (c) { kMap[c.id] = c; });
      var lbItems = db.users.filter(function (u) {
        return u.role === 'SANTRI_ORANG_TUA' && u.aktif !== 'FALSE';
      }).map(function (s) {
        var list = db.setoran.filter(function (x) { return x.santri_id === s.id; });
        var avg = list.length ? Math.round(list.reduce(function (a, b) { return a + Number(b.skor_akhir || 0); }, 0) / list.length) : 0;
        var jMap = {};
        list.forEach(function (x) { jMap[x.juz] = 1; });
        var kl = kMap[s.kelas_ids] || {};
        var pred = window.hitungPredikat(avg);
        return {
          santri_id: s.id,
          nama: s.nama,
          kelas_id: s.kelas_ids,
          kelas_nama: kl.nama_kelas || 'Halaqah',
          jenjang: s.jenjang || kl.jenjang || '',
          foto_url: s.foto_url || '',
          total_juz: Object.keys(jMap).length,
          total_setoran: list.length,
          rata_skor: avg,
          predikat: pred.predikat,
          poin: avg * 10 + Object.keys(jMap).length * 5 + list.length
        };
      }).sort(function (a, b) {
        return b.poin - a.poin || b.rata_skor - a.rata_skor;
      });
      return localOk({
        aktif: db.config.LEADERBOARD_AKTIF !== 'FALSE',
        classes: db.classes,
        items: lbItems,
        lb_config: {
          page_title: db.config.LB_PAGE_TITLE || 'Leaderboard Santri Berprestasi',
          page_desc: db.config.LB_PAGE_DESC || 'Apresiasi capaian santri lintas jenjang dan halaqah.',
          arena_top: db.config.LB_ARENA_TOP || 'TOP 12',
          arena_brand: db.config.LB_ARENA_BRAND || 'IQRA CHAMPIONS',
          arena_badge: db.config.LB_ARENA_BADGE || 'Nilai & Capaian Juz Terbaik'
        }
      });
    }

    if (action === 'progres.detail') {
      var targetId = data.santri_id || user.id;
      if (user.role === 'SANTRI_ORANG_TUA' && targetId !== user.id) {
        return localErr('FORBIDDEN', 'Akses ditolak! Anda hanya dapat membuka akun anak Anda sendiri.');
      }
      var sObj = db.users.find(function (u) { return u.id === targetId; });
      var kObj = sObj ? db.classes.find(function (c) { return c.id === sObj.kelas_ids; }) : null;
      var rMeta = (db.raporMeta || []).find(function (r) { return r.santri_id === targetId; }) || null;
      return localOk({
        santri: sObj,
        kelas: kObj,
        rapor_meta: rMeta,
        rapor_config: {
          yayasan_nama: db.config.YAYASAN_NAMA || 'YAYASAN PENDIDIKAN AL-HIKMAH',
          nama_lembaga: db.config.NAMA_LEMBAGA,
          alamat: db.config.ALAMAT,
          alamat_baris2: db.config.ALAMAT_BARIS2 || '',
          telepon: db.config.TELEPON,
          logo_lembaga: db.config.LOGO_LEMBAGA || '',
          kota: db.config.RAPOR_KOTA || 'Yogyakarta',
          koord_jabatan: db.config.RAPOR_KOORD_JABATAN || "Koordinator Al-Qur'an",
          koord_nama: db.config.RAPOR_KOORD_NAMA || 'Ustadz Ridwan Hakim',
          koord_ttd_url: db.config.RAPOR_KOORD_TTD || '',
          kepsek_jabatan: db.config.RAPOR_KEPSEK_JABATAN || 'Kepala Sekolah / Mudir',
          kepsek_nama: db.config.RAPOR_KEPSEK_NAMA || 'KH. Ahmad Fauzi, Lc.',
          kepsek_ttd_url: db.config.RAPOR_KEPSEK_TTD || '',
          kop_img_url: db.config.RAPOR_KOP_IMG || ''
        },
        setoran: db.setoran.filter(function (x) { return x.santri_id === targetId; }).reverse(),
        murajaah: db.murajaah.filter(function (x) { return x.santri_id === targetId; }),
        sertifikat: db.sertifikat.filter(function (x) { return x.santri_id === targetId; }).reverse(),
        pembinaan: db.pembinaan.filter(function (x) { return x.santri_id === targetId; }).reverse()
      });
    }

    if (action === 'rapor.saveMeta') {
      if (user.role === 'SANTRI_ORANG_TUA') return localErr('FORBIDDEN', 'Akses ditolak.');
      if (!db.raporMeta) db.raporMeta = [];
      var rEx = db.raporMeta.find(function (r) { return r.santri_id === data.santri_id; });
      if (rEx) Object.assign(rEx, data);
      else db.raporMeta.push(Object.assign({ id: 'RPR-' + Date.now() }, data));
      saveLocalDB(db);
      return localOk(rEx || db.raporMeta[db.raporMeta.length - 1]);
    }

    if (action === 'ujian.getActive') {
      var nowM2 = Date.now();
      var uSesi = (db.ujianSesi && db.ujianSesi.aktif === 'TRUE' && Number(db.ujianSesi.akhir_ms || 0) > nowM2) ? db.ujianSesi : null;
      if (uSesi && user.role === 'SANTRI_ORANG_TUA') {
        if (!(uSesi.santri_id === user.id || uSesi.kelas_id === user.kelas_ids || uSesi.kelas_id === 'ALL')) uSesi = null;
      }
      return localOk(uSesi);
    }

    if (action === 'ujian.saveSession') {
      if (user.role === 'SANTRI_ORANG_TUA') return localErr('FORBIDDEN', 'Akses ditolak.');
      if (data.aktif === 'FALSE') {
        db.ujianSesi = null;
        saveLocalDB(db);
        return localOk({ aktif: 'FALSE' });
      }
      var dur = Number(data.durasi_menit || 15);
      var nowM = Date.now();
      db.ujianSesi = {
        id: 'UJN-' + Date.now(), aktif: 'TRUE', santri_id: data.santri_id || '',
        kelas_id: data.kelas_id || 'ALL', durasi_menit: dur, mulai_ms: nowM,
        akhir_ms: nowM + dur * 60000, juz_awal: Number(data.juz_awal || 30), juz_akhir: Number(data.juz_akhir || 30),
        surah_awal: Number(data.surah_awal || 78), surah_akhir: Number(data.surah_akhir || 114),
        jumlah_kotak: Number(data.jumlah_kotak || 12), dibuat_oleh: user.nama
      };
      saveLocalDB(db);
      return localOk(db.ujianSesi);
    }

    if (action === 'ortu.list') {
      var listH = db.hafalanOrtu.slice().reverse();
      if (user.role === 'SANTRI_ORANG_TUA') listH = listH.filter(function (x) { return x.santri_id === user.id; });
      else if (user.role === 'PENGAJAR') {
        var alwH = allowedKelasFor(user);
        var sIds = db.users.filter(function (u) { return alwH.indexOf(u.kelas_ids) !== -1; }).map(function (u) { return u.id; });
        listH = listH.filter(function (x) { return sIds.indexOf(x.santri_id) !== -1; });
      }
      return localOk(listH);
    }

    if (action === 'ortu.submit') {
      var nh = {
        id: 'HOT-' + Date.now(), santri_id: user.role === 'SANTRI_ORANG_TUA' ? user.id : data.santri_id,
        santri_nama: user.nama, tanggal: new Date().toISOString().slice(0, 16).replace('T', ' '),
        juz: Number(data.juz || 30), surah: data.surah, ayat: data.ayat, media_tipe: data.media_tipe || 'audio',
        media_url: data.media_url || '', durasi_detik: Number(data.durasi_detik || 0),
        pra_nilai_ortu: Number(data.pra_nilai_ortu || 0), catatan_ortu: data.catatan_ortu || '',
        status: 'Menunggu Verifikasi', nilai_pengajar: '', predikat_pengajar: '', catatan_pengajar: ''
      };
      db.hafalanOrtu.push(nh);
      saveLocalDB(db);
      return localOk(nh);
    }

    if (action === 'ortu.delete') {
      db.hafalanOrtu = db.hafalanOrtu.filter(function (x) { return x.id !== data.id; });
      saveLocalDB(db);
      return localOk({ deleted: true });
    }

    if (action === 'ortu.review') {
      var item = db.hafalanOrtu.find(function (x) { return x.id === data.id; });
      if (!item) return localErr('NOT_FOUND', 'Data tidak ditemukan.');
      var prR = window.hitungPredikat(data.nilai_pengajar);
      item.status = data.keputusan === 'Disahkan' ? 'Disahkan' : 'Perlu Diulang';
      item.nilai_pengajar = Number(data.nilai_pengajar);
      item.predikat_pengajar = prR.predikat;
      item.catatan_pengajar = data.catatan_pengajar || '';
      if (item.status === 'Disahkan') {
        db.setoran.push({
          id: 'STR-' + Date.now(), santri_id: item.santri_id, pengajar_nama: user.nama,
          tanggal: new Date().toISOString().slice(0, 10), jenis: "Muroja'ah", juz: item.juz, surah: item.surah, ayat: item.ayat,
          skor_akhir: item.nilai_pengajar, predikat: prR.predikat, status_hafalan: 'Lancar',
          catatan_guru: '[Hafalan Bersama Orang Tua] ' + item.catatan_pengajar
        });
      }
      saveLocalDB(db);
      return localOk({ status: item.status });
    }

    if (action === 'pembinaan.list') {
      var lp = db.pembinaan.slice().reverse();
      if (user.role === 'SANTRI_ORANG_TUA') lp = lp.filter(function (x) { return x.santri_id === user.id; });
      return localOk(lp);
    }

    if (action === 'pembinaan.create') {
      if (user.role === 'SANTRI_ORANG_TUA') return localErr('FORBIDDEN', 'Akses ditolak.');
      var sTarget = db.users.find(function (u) { return u.id === data.santri_id; });
      var np = {
        id: 'PBN-' + Date.now(), santri_id: data.santri_id, santri_nama: sTarget ? sTarget.nama : '',
        pelapor_nama: user.nama, tanggal: new Date().toISOString().slice(0, 16).replace('T', ' '),
        kategori: data.kategori, catatan: data.catatan, bukti_foto_url: data.bukti_foto_url || '',
        dibaca_ortu: 'FALSE', waktu_dibaca: ''
      };
      db.pembinaan.push(np);
      saveLocalDB(db);
      return localOk(np);
    }

    if (action === 'pembinaan.markRead') {
      var pIt = db.pembinaan.find(function (x) { return x.id === data.id; });
      if (pIt) { pIt.dibaca_ortu = 'TRUE'; pIt.waktu_dibaca = new Date().toISOString().slice(0, 16).replace('T', ' '); }
      saveLocalDB(db);
      return localOk({ read: true });
    }

    if (action === 'kalender.list') {
      var alwKal = allowedKelasFor(user);
      var kCol = { ziyadah: '#10b981', murajaah: '#0ea5e9', ujian: '#ef4444', libur: '#f97316', kegiatan: '#a855f7', agenda: '#c8a253' };
      return localOk((db.kalender || []).filter(function (k) {
        var kl = String(k.kelas_id || 'ALL').trim() || 'ALL';
        if (user.role === 'SUPER_ADMIN') return true;
        if (kl === 'ALL') return true;
        if (user.role === 'SANTRI_ORANG_TUA') return String(user.kelas_ids || '') === kl;
        return !alwKal || alwKal.indexOf(kl) !== -1;
      }).map(function (k) {
        var kat = String(k.kategori || 'agenda').toLowerCase();
        return Object.assign({}, k, { kategori: kat, kelas_id: String(k.kelas_id || 'ALL').trim() || 'ALL', warna: k.warna || kCol[kat] || '#c8a253' });
      }));
    }
    if (action === 'kalender.save') {
      if (user.role === 'SANTRI_ORANG_TUA') return localErr('FORBIDDEN', 'Akses ditolak.');
      var kat = String(data.kategori || 'agenda').toLowerCase().trim();
      var kIdSave = String(data.kelas_id || 'ALL').trim() || 'ALL';
      var colMapSave = { ziyadah: '#10b981', murajaah: '#0ea5e9', ujian: '#ef4444', libur: '#f97316', kegiatan: '#a855f7', agenda: '#c8a253' };
      var warna = String(data.warna || '').trim() || colMapSave[kat] || '#c8a253';
      if (user.role === 'PENGAJAR') {
        if (kat === 'ujian') return localErr('FORBIDDEN', 'Jadwal Ujian wajib mengikuti Kalender Utama dari Super Admin.');
        if (kIdSave === 'ALL') return localErr('FORBIDDEN', 'Pengajar hanya dapat mengatur jadwal khusus kelas ampuan, bukan Kalender Utama.');
        var alwPgj = allowedKelasFor(user) || [];
        if (alwPgj.indexOf(kIdSave) === -1) return localErr('FORBIDDEN', 'Akses ditolak: kelas ini bukan kelas ampuan Anda.');
      }
      var nk = {
        id: data.id || ('KAL-' + Date.now()),
        tanggal: data.tanggal,
        judul: data.judul,
        kategori: kat,
        keterangan: data.keterangan || '',
        dibuat_oleh: user.nama,
        kelas_id: kIdSave,
        warna: warna
      };
      if (data.id) {
        var idxK = db.kalender.findIndex(function (x) { return x.id === data.id; });
        if (idxK !== -1) {
          if (user.role === 'PENGAJAR' && (db.kalender[idxK].kategori === 'ujian' || !db.kalender[idxK].kelas_id || db.kalender[idxK].kelas_id === 'ALL' || (allowedKelasFor(user) || []).indexOf(db.kalender[idxK].kelas_id) === -1)) {
            return localErr('FORBIDDEN', 'Pengajar tidak dapat mengubah jadwal Kalender Utama / Ujian.');
          }
          db.kalender[idxK] = nk;
        }
      } else {
        db.kalender.push(nk);
      }
      saveLocalDB(db);
      return localOk(nk);
    }
    if (action === 'kalender.delete') {
      if (user.role === 'SANTRI_ORANG_TUA') return localErr('FORBIDDEN', 'Akses ditolak.');
      if (user.role === 'PENGAJAR') {
        var targetK = db.kalender.find(function (k) { return k.id === data.id; });
        var alwDel = allowedKelasFor(user) || [];
        if (!targetK || targetK.kategori === 'ujian' || !targetK.kelas_id || targetK.kelas_id === 'ALL' || alwDel.indexOf(targetK.kelas_id) === -1) {
          return localErr('FORBIDDEN', 'Pengajar hanya dapat menghapus jadwal kelas ampuannya (bukan Kalender Utama / Ujian).');
        }
      }
      db.kalender = db.kalender.filter(function (k) { return k.id !== data.id; });
      saveLocalDB(db);
      return localOk({ deleted: true });
    }

    if (action === 'murajaah.markDone') {
      var mRow = db.murajaah.find(function (m) { return m.id === data.id; });
      if (!mRow) return localErr('NOT_FOUND', 'Jadwal muraja\'ah tidak ditemukan.');
      if (user.role === 'SANTRI_ORANG_TUA' && mRow.santri_id !== user.id) return localErr('FORBIDDEN', 'Akses ditolak.');
      mRow.status = data.status || (mRow.status === 'Selesai' ? 'Terjadwal' : 'Selesai');
      saveLocalDB(db);
      return localOk({ id: mRow.id, status: mRow.status });
    }

    if (action === 'galeri.save') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Akses ditolak.');
      var ng = { id: 'GAL-' + Date.now(), judul: data.judul, tanggal: data.tanggal || new Date().toISOString().slice(0, 10), foto_url: data.foto_url || sampleSvgPhoto(data.judul, '#065f46'), keterangan: data.keterangan || '' };
      db.galeri.push(ng);
      saveLocalDB(db);
      return localOk(ng);
    }
    if (action === 'galeri.delete') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Akses ditolak.');
      db.galeri = db.galeri.filter(function (g) { return g.id !== data.id; });
      saveLocalDB(db);
      return localOk({ deleted: true });
    }

    if (action === 'sertifikat.issue') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Hanya Super Admin yang dapat memilih tema atau menerbitkan sertifikat.');
      var sc = db.users.find(function (u) { return u.id === data.santri_id; });
      var cert = {
        id: 'SRT-' + Date.now(), santri_id: data.santri_id, santri_nama: sc ? sc.nama : '',
        judul_ujian: data.judul_ujian,
        judul_sertifikat: data.judul_sertifikat || 'Sertifikat',
        skor: Number(data.skor || 95), predikat: window.hitungPredikat(data.skor || 95).predikat,
        tema_template: data.tema_template || 'gontor-emerald',
        kop_teks: data.kop_teks || '',
        kop_img_url: data.kop_img_url || '',
        warna_utama: data.warna_utama || '#042f2e',
        warna_aksen: data.warna_aksen || '#c8a253',
        warna_latar: data.warna_latar || '#faf4e6',
        ttd_jabatan: data.ttd_jabatan || 'Mudir Lembaga', ttd_nama: data.ttd_nama || user.nama,
        ttd_img_url: data.ttd_img_url || '', custom_file_url: data.custom_file_url || '',
        tanggal_terbit: new Date().toISOString().slice(0, 10), penerbit: user.nama
      };
      db.sertifikat.push(cert);
      saveLocalDB(db);
      return localOk(cert);
    }

    if (action === 'settings.get') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Akses ditolak.');
      var cidVal = String(db.config.GOOGLE_CLIENT_ID || '');
      return localOk({
        config: db.config,
        secrets: {
          FONNTE_TOKEN: { ada: db.config.FONNTE_SET, tersamar: db.config.FONNTE_MASKED },
          GOOGLE_CLIENT_ID: { ada: !!cidVal, tersamar: cidVal ? (cidVal.slice(0, 8) + '••••••' + cidVal.slice(-6)) : '', nilai_publik: cidVal },
          SESSION_SECRET: { ada: true },
          EMERGENCY_USER: 'darurat (Aktif di Live Server)'
        }
      });
    }
    if (action === 'settings.save') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Akses ditolak.');
      Object.assign(db.config, data);
      saveLocalDB(db);
      return localOk({ saved: true });
    }
    if (action === 'secret.save') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Akses ditolak.');
      var secKey = String(data.key || 'FONNTE_TOKEN');
      if (secKey === 'GOOGLE_CLIENT_ID') {
        if (data.value === '__HAPUS__') {
          db.config.GOOGLE_CLIENT_ID = '';
          saveLocalDB(db);
          return localOk({ ada: false, tersamar: '', nilai_publik: '' });
        }
        var gVal = String(data.value || '').trim();
        db.config.GOOGLE_CLIENT_ID = gVal;
        saveLocalDB(db);
        return localOk({ ada: !!gVal, tersamar: gVal ? (gVal.slice(0, 8) + '••••••' + gVal.slice(-6)) : '', nilai_publik: gVal });
      }
      if (data.value === '__HAPUS__') { db.config.FONNTE_SET = false; db.config.FONNTE_MASKED = ''; }
      else if (data.value) { db.config.FONNTE_SET = true; db.config.FONNTE_MASKED = data.value.slice(0, 4) + '••••••' + data.value.slice(-3); }
      saveLocalDB(db);
      return localOk({ ada: db.config.FONNTE_SET, tersamar: db.config.FONNTE_MASKED });
    }
    if (action === 'migrasi.pindai' || action === 'migrasi.jalankan') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Hanya Super Admin yang dapat menjalankan migrasi database.');
      if (!String(data.source_id || '').trim()) return localErr('VALIDATION', 'Masukkan ID atau URL Spreadsheet lama terlebih dahulu.');
      var isDry = action === 'migrasi.pindai';
      var simTables = ['Config_Lembaga', 'Kelas_Halaqah', 'Users', 'Setoran_Hafalan', 'Hafalan_OrangTua', 'Laporan_Pembinaan', 'Jadwal_Murajaah', 'Kalender_Akademik', 'Galeri_Kegiatan', 'Template_Pesan_WA', 'Sertifikat', 'Rapor_Santri'];
      var simRes = simTables.map(function (name, i) {
        return { sheet: name, inserted: isDry ? ((i % 3) + 1) : ((i % 3) + 1), updated: i % 2, skipped: 0 };
      });
      return localOk({ dryRun: isDry, results: simRes, simulated: true });
    }
    if (action === 'db.status' || action === 'db.split') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Hanya Super Admin.');
      if (action === 'db.split') {
        db.config.DB_SHARD_MODE = 'terpisah';
        saveLocalDB(db);
      }
      var splitOn = db.config.DB_SHARD_MODE === 'terpisah';
      return localOk({
        mode: splitOn ? 'terpisah' : 'tunggal',
        simulated: true,
        shards: [
          { key: 'UTAMA', nama: 'Database Utama (Lembaga, Kelas & Pengaturan)', id: 'LOCAL-DB-UTAMA', url: '', sheets: ['Config_Lembaga', 'Users', 'Kelas_Halaqah', 'Kalender_Akademik', 'Galeri_Kegiatan', 'Template_Pesan_WA', 'Permintaan_Reset_Sandi', 'Antrian_Notif', 'Audit_Log'], aktif: true },
          { key: 'PENGAJAR', nama: 'Database Khusus Pengajar', id: splitOn ? 'LOCAL-DB-PENGAJAR' : '', url: '', sheets: ['Data_Pengajar'], aktif: splitOn },
          { key: 'SANTRI', nama: 'Database Khusus Santri, Rapor & Sertifikat', id: splitOn ? 'LOCAL-DB-SANTRI' : '', url: '', sheets: ['Data_Santri', 'Rapor_Santri', 'Sertifikat'], aktif: splitOn },
          { key: 'HAFALAN', nama: 'Database Transaksi Hafalan, Ujian & Pembinaan', id: splitOn ? 'LOCAL-DB-HAFALAN' : '', url: '', sheets: ['Setoran_Hafalan', 'Hafalan_OrangTua', 'Laporan_Pembinaan', 'Jadwal_Murajaah', 'Ujian_Sesi'], aktif: splitOn }
        ]
      });
    }
    if (action === 'wa.templates') return localOk(db.waTemplates);
    if (action === 'wa.saveTemplate') {
      var t = db.waTemplates.find(function (x) { return x.id === data.id; });
      if (t) t.isi_pesan = data.isi_pesan;
      saveLocalDB(db);
      return localOk({ saved: true });
    }
    if (action === 'wa.testSend') return localOk({ sent: true, message: 'Simulasi Fonnte ke ' + data.target + ' berhasil.' });
    if (action === 'wa.sendToSantri') {
      if (user.role !== 'SUPER_ADMIN') return localErr('FORBIDDEN', 'Akses ditolak.');
      var sTargets = db.users.filter(function (u) { return u.role === 'SANTRI_ORANG_TUA'; });
      if (data.santri_id && data.santri_id !== 'ALL') sTargets = sTargets.filter(function (u) { return u.id === data.santri_id; });
      else if (data.kelas_id && data.kelas_id !== 'ALL') sTargets = sTargets.filter(function (u) { return u.kelas_ids === data.kelas_id; });
      var sentCount = sTargets.filter(function (u) { return !!u.no_wa_ortu; }).length;
      return localOk({ queued: sentCount, recipients: sTargets.map(function (x) { return x.nama; }) });
    }
    if (action === 'notif.kuras') return localOk({ processed: 0 });

    return localErr('NOT_FOUND', 'Action tidak dikenal: ' + action);
  }

  // =========================================================================
  // TURBO 2 DATA LAYER: SWR + Dedupe + Epoch + Batcher + SessionStorage
  // =========================================================================
  function hashData(d) {
    var s = JSON.stringify(d);
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h;
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var a = arguments, s = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(s, a); }, ms);
    };
  }

  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  var kurasNotif = debounce(function () {
    API.panggil('notif.kuras', {}, { diam: true }).catch(function () {});
  }, 600);

  var API = {
    lastMs: 0,
    versiServer: '',
    _kirim: async function (req, o, coba) {
      if (!isLiveMode()) {
        if (req.action === 'batch') {
          var calls = (req.payload && req.payload.calls) || [];
          var arr = await Promise.all(calls.map(function (c) { return localDispatch(c.action, c.payload, req.token); }));
          return localOk(arr);
        }
        var ses = req.payload && req.payload._sesudah;
        if (ses) delete req.payload._sesudah;
        var res = await localDispatch(req.action, req.payload, req.token);
        if (res.ok && ses) {
          var tok = (res.data && res.data.token) || req.token;
          res.sesudah = await Promise.all(ses.map(function (c) { return localDispatch(c[0], c[1], tok); }));
        }
        return res;
      }

      var ctrl = window.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = BACA[req.action] || req.action === 'batch';
      try {
        var r = await fetch(window.IQRA_CONFIG.GAS_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(req),
          redirect: 'follow',
          signal: ctrl ? ctrl.signal : undefined
        });
        clearTimeout(batas);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var resJson = JSON.parse(await r.text());
        if (!resJson.ok && resJson.error && resJson.error.code === 'SERVER_BUSY' && coba < 2) {
          await jeda(700 * (coba + 1));
          return API._kirim(req, o, coba + 1);
        }
        return resJson;
      } catch (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) {
          await jeda(600 * (coba + 1));
          return API._kirim(req, o, coba + 1);
        }
        return { ok: false, error: { code: 'JARINGAN', message: err.name === 'AbortError' ? 'Server tidak merespons (batas waktu).' : 'Koneksi gagal.' } };
      }
    },
    panggil: async function (action, payload, o) {
      o = o || {};
      var req = { action: action, token: localStorage.getItem(TOKEN_KEY) || '', payload: Object.assign({}, payload || {}) };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      var res = await API._kirim(req, o, 0);
      if (res.tokenBaru) localStorage.setItem(TOKEN_KEY, res.tokenBaru);
      if (res.ms != null) API.lastMs = res.ms;
      if (res.v) API.versiServer = res.v;
      if (res.nq > 0) kurasNotif();
      if (res.ok && action === 'auth.login' && res.data && res.data.token) {
        setSession(res.data.token, res.data.user);
      }
      if (!res.ok && res.error && res.error.code === 'AUTH_REQUIRED' && action !== 'auth.login') {
        clearSession();
      }
      if (res.ok && !BACA[action] && action !== 'batch') {
        Data.setelahTulis(o.sesudah, res.sesudah);
      }
      return res;
    },
    hangatkan: function (lingkup) {
      if (!isLiveMode()) return;
      try {
        var k = 'warm_' + lingkup;
        var t = +sessionStorage.getItem(k) || 0;
        if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, String(Date.now()));
        fetch(window.IQRA_CONFIG.GAS_URL + '?w=' + encodeURIComponent(lingkup), { mode: 'no-cors' }).catch(function () {});
      } catch (e) {}
    }
  };

  var Data = {
    c: {},
    inflight: {},
    epoch: 0,
    dipakai: {},
    antre: null,
    onRefreshCallback: null,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {};
      var k = this.kunci(a, p);
      var e = this.c[k];
      var segar = o.ttl == null ? SEGAR_MS : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
        return Promise.resolve({ ok: true, data: e.d, cached: true });
      }
      return this._jaringan(a, p, k, false, o.paksa);
    },
    _jaringan: function (a, p, k, latar, paksa) {
      var self = this;
      var ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var payloadSend = Object.assign({}, p || {});
      if (paksa) payloadSend._fresh = true;
      var pr = this._antre(a, payloadSend, latar).then(function (res) {
        delete self.inflight[k];
        if (!res.ok) return res;
        if (ep !== self.epoch && latar) return res;
        var lama = self.c[k];
        var h = hashData(res.data);
        self.c[k] = { d: res.data, t: Date.now(), h: h };
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k] && typeof self.onRefreshCallback === 'function') {
          self.onRefreshCallback(a);
        }
        return res;
      });
      this.inflight[k] = pr;
      return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      return new Promise(function (ok) {
        if (!self.antre) {
          self.antre = [];
          setTimeout(function () { self._kirimAntre(); }, 0);
        }
        self.antre.push({ a: a, p: p, ok: ok, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre;
      this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) {
          var j = paket[0];
          API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok);
          continue;
        }
        (function (paket) {
          API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
            .then(function (res) {
              if (!res.ok) {
                paket.forEach(function (j) { j.ok(res); });
                return;
              }
              var arr = res.data || [];
              paket.forEach(function (j, idx) { j.ok(arr[idx] || { ok: false, error: { code: 'BATCH', message: 'Kosong' } }); });
            });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++;
      var c = this.c;
      var self = this;
      Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
      (hasil || []).forEach(function (r, i) {
        var q = minta && minta[i];
        if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) };
      });
      this.simpanSesiSegera();
    },
    hapusSemua: function () {
      this.c = {};
      this.inflight = {};
      this.epoch++;
    },
    prefetch: function (daftar, segera) {
      var self = this;
      var fn = function () {
        daftar.forEach(function (x) {
          var k = self.kunci(x[0], x[1]);
          if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true);
        });
      };
      if (segera) fn();
      else if (window.requestIdleCallback) window.requestIdleCallback(fn, { timeout: 2000 });
      else setTimeout(fn, 700);
    },
    simpanSesiSegera: function () {
      var u = getUser();
      if (!u) return;
      try {
        var o = {};
        Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; });
        sessionStorage.setItem('swr_' + u.id, JSON.stringify(o));
      } catch (e) {}
    },
    simpanSesi: debounce(function () {
      Data.simpanSesiSegera();
    }, 800),
    pulihkanSesi: function (uid) {
      try {
        var o = JSON.parse(sessionStorage.getItem('swr_' + uid) || '{}');
        Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; });
      } catch (e) {}
    }
  };

  window.IQRA_API = {
    isLiveMode: isLiveMode,
    getUser: getUser,
    clearSession: clearSession,
    hangatkan: API.hangatkan,
    saveBootCache: function (bootData) {
      var u = getUser();
      if (!u) return;
      try { sessionStorage.setItem('boot_' + u.id, JSON.stringify(bootData)); } catch (e) {}
    },
    loadBootCache: function () {
      var u = getUser();
      if (!u) return null;
      Data.pulihkanSesi(u.id);
      try { return JSON.parse(sessionStorage.getItem('boot_' + u.id) || 'null'); } catch (e) { return null; }
    },
    setRefreshListener: function (fn) { Data.onRefreshCallback = fn; },
    prefetch: function (daftar, segera) { Data.prefetch(daftar, segera); },
    invalidateAll: function () { Data.hapusSemua(); },
    Q: async function (action, payload, opts) {
      var r = await Data.ambil(action, payload, opts);
      return r.ok
        ? { success: true, data: r.data, cached: !!r.cached }
        : { success: false, code: (r.error && r.error.code === 'FORBIDDEN') ? 403 : 400, message: (r.error && r.error.message) || 'Gagal memuat data.' };
    },
    T: async function (action, payload, opts) {
      var r = await API.panggil(action, payload, opts);
      return r.ok
        ? { success: true, data: r.data, sesudah: r.sesudah }
        : { success: false, code: (r.error && r.error.code === 'FORBIDDEN') ? 403 : 400, message: (r.error && r.error.message) || 'Operasi gagal.' };
    },
    call: async function (action, payload, opts) {
      return BACA[action] ? window.IQRA_API.Q(action, payload, opts) : window.IQRA_API.T(action, payload, opts);
    }
  };
})();
