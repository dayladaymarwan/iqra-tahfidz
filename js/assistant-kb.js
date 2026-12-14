/**
 * ============================================================================
 * IQRA Virtual Assistant Knowledge Base Lokal — "Qiro"
 * Suara Neural Manusia Asli Bahasa Indonesia (VO Santai & Edukatif) + Fallback
 * ============================================================================
 */
window.IQRA_ASSISTANT_KB = {
  name: 'Qiro',
  subtitle: 'Pemandu Virtual IQRA Tahfidz',
  avatarUrl: 'assets/avatars/qiro-avatar.png',
  welcomeAudio: 'assets/audio/qiro-welcome.mp3?v=2.3.2',
  examAudio: 'assets/audio/qiro-ujian.mp3?v=2.3.2',
  followUpAudio: 'assets/audio/qiro-followup.mp3?v=2.3.2',

  greeting: "Assalamu'alaikum warahmatullahi wabarakatuh! Senang banget bisa menyapa kamu hari ini! Kenalin nih, aku Qiro, sahabat virtualmu di IQRA Tahfidz. Aplikasi ini dirancang buat memudahkan sekolah, yayasan, dan pesantren memantau hafalan Al-Qur'an santri secara seru dan terukur — mulai dari ziyadah & muroja'ah otomatis, ruang ujian pop-up + mini-game, hafalan bareng orang tua, rapor PDF, sertifikat A4, sampai kalender multi-warna!",
  greetingSpeech: "Assalamu'alaikum! Kenalin, aku Qiro, sahabat virtualmu di Iqra Tahfidz. Masih ada lagi yang ingin kamu ketahui? Yuk pilih topik di bawah ini!",

  examGreeting: "Assalamu'alaikum sobat penghafal Al-Qur'an! Aku Qiro hadir buat nyemangatin kamu nih! Hari ini waktunya Ujian Tahfidz di IQRA. Tenang aja ya, tarik napas pelan-pelan, kuatkan fokus, dan bacalah dengan tartil serta percaya diri. Semoga Allah mudahkan lisanmu dan membawa kamu meraih predikat Mumtaz! Semangat terus ya!",
  examSpeech: "Assalamu'alaikum sobat penghafal Al-Qur'an! Aku Qiro. Hari ini waktunya Ujian Tahfidz di Iqra! Tarik napas pelan, kuatkan fokus, semoga meraih predikat Mumtaz! Semangat terus ya!",

  followUpPrompt: 'Nah, masih ada lagi yang ingin kamu ketahui? Yuk pilih topik pertanyaan di bawah ini:',
  followUpSpeech: 'Nah, masih ada lagi yang ingin kamu ketahui tentang Iqra? Yuk pilih topik di bawah ini ya!',

  topics: [
    {
      id: 'apa-itu-iqra',
      q: 'Apa itu Iqra Tahfidz?',
      pose: 'wave',
      audio: 'assets/audio/qiro-apa-itu-iqra.mp3?v=2.3.2',
      a: 'IQRA Tahfidz adalah platform monitoring hafalan Al-Qur\'an berbasis web modern agar pengajar, santri, dan orang tua bisa melihat perkembangan hafalan dengan jelas, rapi, dan akurat. Cocok untuk jenjang TK, SD, SMP, SMA, Yayasan Islam, hingga Pondok Pesantren.',
      speech: 'Iqra Tahfidz adalah platform monitoring hafalan Al-Qur\'an modern untuk TK, SD, SMP, SMA, Yayasan Islam, hingga Pesantren.'
    },
    {
      id: 'tujuan-aplikasi',
      q: 'Apa tujuan aplikasi ini?',
      pose: 'present',
      audio: 'assets/audio/qiro-tujuan-aplikasi.mp3?v=2.3.2',
      a: 'Tujuan utama IQRA adalah menjembatani komunikasi antara pengajar di lembaga dengan orang tua di rumah: capaian juz terpantau jelas, muroja\'ah terjaga otomatis, dan pembuatan rapor maupun sertifikat menjadi super cepat bebas salah tulis manual.',
      speech: 'Tujuan utama Iqra Tahfidz adalah menghadirkan transparansi antara guru dan orang tua serta merapikan jadwal murojaah dan rapor.'
    },
    {
      id: 'fitur-tersedia',
      q: 'Apa saja fitur yang tersedia?',
      pose: 'present',
      audio: 'assets/audio/qiro-fitur-tersedia.mp3?v=2.3.2',
      a: 'Fitur utama IQRA meliputi: (1) Setoran Ziyadah, Muroja\'ah & Penilaian Harian berpredikat otomatis, (2) Pop-Up Ruang Ujian dengan Countdown & Mini-Game Acak Ayat, (3) Hafalan Bersama Orang Tua via Voice Note/Video, (4) Rapor PDF & Sertifikat Digital A4, (5) Leaderboard Champions & Hall of Fame, (6) Laporan Pembinaan berfoto, (7) Kalender Multi-Warna, dan (8) Notifikasi WhatsApp Fonnte.',
      speech: 'Fitur utama Iqra meliputi setoran ziyadah dan muroja\'ah, ruang ujian pop-up, hafalan bersama orang tua, rapor PDF, sertifikat, leaderboard, kalender warna, dan WhatsApp otomatis.'
    },
    {
      id: 'monitoring-hafalan',
      q: 'Bagaimana sistem monitoring hafalan bekerja?',
      pose: 'present',
      audio: 'assets/audio/qiro-monitoring-hafalan.mp3?v=2.3.2',
      a: 'Dengan fitur Mushaf Pintar, pengajar cukup memilih Juz maka daftar Surah dan rentang Ayat-nya langsung tersaring otomatis sesuai standar Utsmani. Nilai Hafalan, Tajwid, Kelancaran, dan Adab langsung dihitung menjadi predikat Mumtaz hingga Rasib dan memperbarui peta 30 Juz santri.',
      speech: 'Sistem monitoring memakai Mushaf Pintar yang otomatis mendeteksi surah dan ayat serta menghitung predikat secara real-time.'
    },
    {
      id: 'fungsi-murojaah',
      q: 'Apa fungsi fitur murojaah?',
      pose: 'speak',
      audio: 'assets/audio/qiro-fungsi-murojaah.mp3?v=2.3.2',
      a: 'Fitur Muroja\'ah menjaga hafalan lama agar tetap mutqin dan tidak mudah lupa. Setiap kali ada setoran Ziyadah baru, sistem otomatis menjadwalkan pengingat muroja\'ah 3 hari dan 7 hari berikutnya langsung di Kalender Akademik.',
      speech: 'Fitur muroja\'ah menjaga hafalan agar tetap mutqin dengan jadwal otomatis tiga dan tujuh hari berikutnya.'
    },
    {
      id: 'guru-memantau',
      q: 'Bagaimana guru memantau perkembangan santri?',
      pose: 'present',
      audio: 'assets/audio/qiro-guru-memantau.mp3?v=2.3.2',
      a: 'Pengajar masuk memakai Kode Unik atau Email khusus guru, dan hanya dapat membuka kelas yang diampunya. Guru bisa melihat grafik tren kelas, mengatur jadwal kalender kelasnya (kecuali ujian), memutar Voice Note orang tua lalu menekan "Sahkan Bacaan", hingga menguji via Pop-Up Ruang Ujian.',
      speech: 'Pengajar masuk dengan kode unik atau email guru untuk memantau kelas ampuan, mengesahkan bacaan rumah, dan menguji santri.'
    },
    {
      id: 'laporan-hafalan',
      q: 'Bagaimana cara melihat laporan hafalan?',
      pose: 'present',
      audio: 'assets/audio/qiro-laporan-hafalan.mp3?v=2.3.2',
      a: 'Buka menu "Progres & Sertifikat". Di sana tersusun lengkap peta capaian 30 Juz, lencana prestasi, seluruh riwayat setoran, Rapor Semester resmi (terisi otomatis dari nilai Ujian/Tasmi\'), serta pratinjau Sertifikat A4 siap cetak dan ekspor PDF/Excel.',
      speech: 'Buka menu Progres dan Sertifikat untuk melihat peta tiga puluh juz, rapor semester PDF, dan sertifikat A empat.'
    },
    {
      id: 'siapa-pengguna',
      q: 'Siapa yang dapat menggunakan aplikasi ini?',
      pose: 'speak',
      audio: 'assets/audio/qiro-siapa-pengguna.mp3?v=2.3.2',
      a: 'Ada 3 peran dengan keamanan akses ketat: (1) Super Admin untuk mengelola lembaga, kelas, database, tampilan, kalender utama, & sertifikat; (2) Ustadz/Ustadzah untuk membimbing dan menilai kelas ampuannya; dan (3) Orang Tua/Santri untuk memantau akun anaknya sendiri secara privat.',
      speech: 'Ada tiga peran utama: Super Admin, Ustadz atau Ustadzah, serta Orang Tua atau Santri.'
    },
    {
      id: 'cara-menggunakan',
      q: 'Bagaimana cara menggunakan aplikasi?',
      pose: 'present',
      audio: 'assets/audio/qiro-cara-menggunakan.mp3?v=2.3.2',
      a: 'Klik "Masuk Portal IQRA", pilih tab peran Anda (Super Admin / Ustadz / Orang Tua), lalu masukkan Kode Unik atau Email & Kata Sandi dari lembaga. Anda juga bisa klik "Install Aplikasi" agar IQRA terpasang praktis di HP maupun komputer.',
      speech: 'Klik Masuk Portal Iqra, pilih peran Anda, masukkan kode unik atau email, dan Anda bisa install aplikasi di HP maupun laptop.'
    },
    {
      id: 'hubungi-admin',
      q: 'Bagaimana cara menghubungi admin?',
      pose: 'wave',
      dynamicContact: true,
      audio: 'assets/audio/qiro-hubungi-admin.mp3?v=2.3.2',
      a: 'Jika lupa kata sandi atau butuh Kode Unik, klik "Lupa Kata Sandi / Kode Akses?" di halaman Login agar laporan langsung masuk ke Super Admin, atau hubungi kontak resmi pada bagian Sekretariat Informasi di halaman depan.',
      speech: 'Klik Lupa Kata Sandi di halaman Login atau hubungi admin lembaga via WhatsApp dan email resmi.'
    }
  ]
};
