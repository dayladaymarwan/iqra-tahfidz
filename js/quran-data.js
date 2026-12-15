/**
 * Master Data 114 Surah Al-Qur'an (Juz utama, jumlah ayat, level kesulitan)
 * + Cuplikan ayat populer untuk Mode Ujian Acak Ayat/Surah
 */
window.QURAN_SURAHS = [
  [1,'Al-Fatihah','الفاتحة',1,7,'Pendek'],[2,'Al-Baqarah','البقرة',1,286,'Panjang'],[3,'Ali Imran','آل عمران',3,200,'Panjang'],
  [4,'An-Nisa','النساء',4,176,'Panjang'],[5,'Al-Ma\'idah','المائدة',6,120,'Panjang'],[6,'Al-An\'am','الأنعام',7,165,'Panjang'],
  [7,'Al-A\'raf','الأعراف',8,206,'Panjang'],[8,'Al-Anfal','الأنفال',9,75,'Sedang'],[9,'At-Taubah','التوبة',10,129,'Panjang'],
  [10,'Yunus','يونس',11,109,'Panjang'],[11,'Hud','هود',11,123,'Panjang'],[12,'Yusuf','يوسف',12,111,'Panjang'],
  [13,'Ar-Ra\'d','الرعد',13,43,'Sedang'],[14,'Ibrahim','إبراهيم',13,52,'Sedang'],[15,'Al-Hijr','الحجر',14,99,'Sedang'],
  [16,'An-Nahl','النحل',14,128,'Panjang'],[17,'Al-Isra','الإسراء',15,111,'Panjang'],[18,'Al-Kahf','الكهف',15,110,'Panjang'],
  [19,'Maryam','مريم',16,98,'Sedang'],[20,'Taha','طه',16,135,'Panjang'],[21,'Al-Anbiya','الأنبياء',17,112,'Panjang'],
  [22,'Al-Hajj','الحج',17,78,'Sedang'],[23,'Al-Mu\'minun','المؤمنون',18,118,'Panjang'],[24,'An-Nur','النور',18,64,'Sedang'],
  [25,'Al-Furqan','الفرقان',18,77,'Sedang'],[26,'Asy-Syu\'ara','الشعراء',19,227,'Panjang'],[27,'An-Naml','النمل',19,93,'Sedang'],
  [28,'Al-Qasas','القصص',20,88,'Sedang'],[29,'Al-Ankabut','العنكبوت',20,69,'Sedang'],[30,'Ar-Rum','الروم',21,60,'Sedang'],
  [31,'Luqman','لقمان',21,34,'Sedang'],[32,'As-Sajdah','السجدة',21,30,'Sedang'],[33,'Al-Ahzab','الأحزاب',21,73,'Sedang'],
  [34,'Saba','سبأ',22,54,'Sedang'],[35,'Fatir','فاطر',22,45,'Sedang'],[36,'Yasin','يس',22,83,'Sedang'],
  [37,'As-Saffat','الصافات',23,182,'Panjang'],[38,'Sad','ص',23,88,'Sedang'],[39,'Az-Zumar','الزمر',23,75,'Sedang'],
  [40,'Ghafir','غافر',24,85,'Sedang'],[41,'Fussilat','فصلت',24,54,'Sedang'],[42,'Asy-Syura','الشورى',25,53,'Sedang'],
  [43,'Az-Zukhruf','الزخرف',25,89,'Sedang'],[44,'Ad-Dukhan','الدخان',25,59,'Sedang'],[45,'Al-Jasiyah','الجاثية',25,37,'Sedang'],
  [46,'Al-Ahqaf','الأحقاف',26,35,'Sedang'],[47,'Muhammad','محمد',26,38,'Sedang'],[48,'Al-Fath','الفتح',26,29,'Sedang'],
  [49,'Al-Hujurat','الحجرات',26,18,'Pendek'],[50,'Qaf','ق',26,45,'Sedang'],[51,'Az-Zariyat','الذاريات',26,60,'Sedang'],
  [52,'At-Tur','الطور',27,49,'Sedang'],[53,'An-Najm','النجم',27,62,'Sedang'],[54,'Al-Qamar','القمر',27,55,'Sedang'],
  [55,'Ar-Rahman','الرحمن',27,78,'Sedang'],[56,'Al-Waqi\'ah','الواقعة',27,96,'Sedang'],[57,'Al-Hadid','الحديد',27,29,'Sedang'],
  [58,'Al-Mujadilah','المجادلة',28,22,'Pendek'],[59,'Al-Hasyr','الحشر',28,24,'Pendek'],[60,'Al-Mumtahanah','الممتحنة',28,13,'Pendek'],
  [61,'As-Saff','الصف',28,14,'Pendek'],[62,'Al-Jumu\'ah','الجمعة',28,11,'Pendek'],[63,'Al-Munafiqun','المنافقون',28,11,'Pendek'],
  [64,'At-Tagabun','التغابن',28,18,'Pendek'],[65,'At-Talaq','الطلاق',28,12,'Pendek'],[66,'At-Tahrim','التحريم',28,12,'Pendek'],
  [67,'Al-Mulk','الملك',29,30,'Sedang'],[68,'Al-Qalam','القلم',29,52,'Sedang'],[69,'Al-Haqqah','الحاقة',29,52,'Sedang'],
  [70,'Al-Ma\'arij','المعارج',29,44,'Sedang'],[71,'Nuh','نوح',29,28,'Pendek'],[72,'Al-Jinn','الجن',29,28,'Pendek'],
  [73,'Al-Muzzammil','المزمل',29,20,'Pendek'],[74,'Al-Muddassir','المدثر',29,56,'Sedang'],[75,'Al-Qiyamah','القيامة',29,40,'Sedang'],
  [76,'Al-Insan','الإنسان',29,31,'Sedang'],[77,'Al-Mursalat','المرسلات',29,50,'Sedang'],[78,'An-Naba','النبأ',30,40,'Sedang'],
  [79,'An-Nazi\'at','النازعات',30,46,'Sedang'],[80,'Abasa','عبس',30,42,'Sedang'],[81,'At-Takwir','التكوير',30,29,'Pendek'],
  [82,'Al-Infitar','الانفطار',30,19,'Pendek'],[83,'Al-Mutaffifin','المطففين',30,36,'Sedang'],[84,'Al-Insyiqaq','الانشقاق',30,25,'Pendek'],
  [85,'Al-Buruj','البروج',30,22,'Pendek'],[86,'At-Tariq','الطارق',30,17,'Pendek'],[87,'Al-A\'la','الأعلى',30,19,'Pendek'],
  [88,'Al-Gasyiyah','الغاشية',30,26,'Pendek'],[89,'Al-Fajr','الفجر',30,30,'Pendek'],[90,'Al-Balad','البلد',30,20,'Pendek'],
  [91,'Asy-Syams','الشمس',30,15,'Pendek'],[92,'Al-Lail','الليل',30,21,'Pendek'],[93,'Ad-Duha','الضحى',30,11,'Pendek'],
  [94,'Asy-Syarh','الشرح',30,8,'Pendek'],[95,'At-Tin','التين',30,8,'Pendek'],[96,'Al-\'Alaq','العلق',30,19,'Pendek'],
  [97,'Al-Qadr','القدر',30,5,'Pendek'],[98,'Al-Bayyinah','البينة',30,8,'Pendek'],[99,'Az-Zalzalah','الزلزلة',30,8,'Pendek'],
  [100,'Al-Adiyat','العاديات',30,11,'Pendek'],[101,'Al-Qari\'ah','القارعة',30,11,'Pendek'],[102,'At-Takasur','التكاثر',30,8,'Pendek'],
  [103,'Al-Asr','العصر',30,3,'Pendek'],[104,'Al-Humazah','الهمزة',30,9,'Pendek'],[105,'Al-Fil','الفيل',30,5,'Pendek'],
  [106,'Quraisy','قريش',30,4,'Pendek'],[107,'Al-Ma\'un','الماعون',30,7,'Pendek'],[108,'Al-Kausar','الكوثر',30,3,'Pendek'],
  [109,'Al-Kafirun','الكافرون',30,6,'Pendek'],[110,'An-Nasr','النصر',30,3,'Pendek'],[111,'Al-Lahab','المسد',30,5,'Pendek'],
  [112,'Al-Ikhlas','الإخلاص',30,4,'Pendek'],[113,'Al-Falaq','الفلق',30,5,'Pendek'],[114,'An-Nas','الناس',30,6,'Pendek']
].map(function (s) {
  return { no: s[0], nama: s[1], arab: s[2], juz: s[3], ayat: s[4], kesulitan: s[5] };
});

window.EXAM_PROMPTS = [
  { surah: 'An-Naba', ayat: 1, teks: 'عَمَّ يَتَسَاءَلُونَ ۝ عَنِ النَّبَإِ الْعَظِيمِ' },
  { surah: 'Al-Mulk', ayat: 1, teks: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ' },
  { surah: 'Al-\'Alaq', ayat: 1, teks: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ۝ خَلَقَ الْإِنسَانَ مِنْ عَلَقٍ' },
  { surah: 'Ar-Rahman', ayat: 1, teks: 'الرَّحْمَٰنُ ۝ عَلَّمَ الْقُرْآنَ ۝ خَلَقَ الْإِنسَانَ' },
  { surah: 'Al-A\'la', ayat: 1, teks: 'سَبِّحِ اسْمَ رَبِّكَ الْأَعْلَى ۝ الَّذِي خَلَقَ فَسَوَّىٰ' },
  { surah: 'Yasin', ayat: 1, teks: 'يس ۝ وَالْقُرْآنِ الْحَكِيمِ ۝ إِنَّكَ لَمِنَ الْمُرْسَلِينَ' }
];

window.hitungPredikat = function (skor) {
  var n = Number(skor);
  if (n >= 95) return { predikat: 'Mumtaz', keterangan: 'Hafalan sempurna, tajwid sangat baik', cls: 'badge-emerald', lulus: true };
  if (n >= 90) return { predikat: 'Mumtaz (dengan catatan kecil)', keterangan: 'Hampir sempurna', cls: 'badge-emerald', lulus: true };
  if (n >= 85) return { predikat: 'Jayyid Jiddan', keterangan: 'Sangat bagus', cls: 'badge-blue', lulus: true };
  if (n >= 80) return { predikat: 'Jayyid', keterangan: 'Bagus', cls: 'badge-blue', lulus: true };
  if (n >= 75) return { predikat: 'Maqbul', keterangan: 'Cukup / diterima', cls: 'badge-amber', lulus: true };
  if (n >= 70) return { predikat: 'Maqbul (dengan catatan)', keterangan: 'Perlu perbaikan', cls: 'badge-amber', lulus: true };
  return { predikat: 'Rasib / Tidak Lulus', keterangan: 'Perlu diulang', cls: 'badge-red', lulus: false };
};

/**
 * Pemetaan Presisi 30 Juz Al-Qur'an (Mushaf Standar Utsmani) -> Batas Surah & Ayat Awal/Akhir.
 * Memungkinkan sinkronisasi pintar Juz -> Surah -> Rentang Ayat secara otomatis.
 */
window.QURAN_JUZ_MAP = {
  1:  { s1: 1,  a1: 1,   s2: 2,   a2: 141 },
  2:  { s1: 2,  a1: 142, s2: 2,   a2: 252 },
  3:  { s1: 2,  a1: 253, s2: 3,   a2: 92 },
  4:  { s1: 3,  a1: 93,  s2: 4,   a2: 23 },
  5:  { s1: 4,  a1: 24,  s2: 4,   a2: 147 },
  6:  { s1: 4,  a1: 148, s2: 5,   a2: 81 },
  7:  { s1: 5,  a1: 82,  s2: 6,   a2: 110 },
  8:  { s1: 6,  a1: 111, s2: 7,   a2: 87 },
  9:  { s1: 7,  a1: 88,  s2: 8,   a2: 40 },
  10: { s1: 8,  a1: 41,  s2: 9,   a2: 92 },
  11: { s1: 9,  a1: 93,  s2: 11,  a2: 5 },
  12: { s1: 11, a1: 6,   s2: 12,  a2: 52 },
  13: { s1: 12, a1: 53,  s2: 14,  a2: 52 },
  14: { s1: 15, a1: 1,   s2: 16,  a2: 128 },
  15: { s1: 17, a1: 1,   s2: 18,  a2: 74 },
  16: { s1: 18, a1: 75,  s2: 20,  a2: 135 },
  17: { s1: 21, a1: 1,   s2: 22,  a2: 78 },
  18: { s1: 23, a1: 1,   s2: 25,  a2: 20 },
  19: { s1: 25, a1: 21,  s2: 27,  a2: 55 },
  20: { s1: 27, a1: 56,  s2: 29,  a2: 45 },
  21: { s1: 29, a1: 46,  s2: 33,  a2: 30 },
  22: { s1: 33, a1: 31,  s2: 36,  a2: 27 },
  23: { s1: 36, a1: 28,  s2: 39,  a2: 31 },
  24: { s1: 39, a1: 32,  s2: 41,  a2: 46 },
  25: { s1: 41, a1: 47,  s2: 45,  a2: 37 },
  26: { s1: 46, a1: 1,   s2: 51,  a2: 30 },
  27: { s1: 51, a1: 31,  s2: 57,  a2: 29 },
  28: { s1: 58, a1: 1,   s2: 66,  a2: 12 },
  29: { s1: 67, a1: 1,   s2: 77,  a2: 50 },
  30: { s1: 78, a1: 1,   s2: 114, a2: 6 }
};

window.getSurahsInJuz = function (juz) {
  var j = Number(juz);
  var bounds = window.QURAN_JUZ_MAP[j];
  if (!bounds) return [];
  return window.QURAN_SURAHS.filter(function (s) {
    return s.no >= bounds.s1 && s.no <= bounds.s2;
  }).map(function (s) {
    return {
      no: s.no,
      nama: s.nama,
      arab: s.arab,
      juz: j,
      ayat: s.ayat,
      kesulitan: s.kesulitan,
      juz_awal_ayat: s.no === bounds.s1 ? bounds.a1 : 1,
      juz_akhir_ayat: s.no === bounds.s2 ? bounds.a2 : s.ayat
    };
  });
};

window.getSurahsInJuzRange = function (juzAwal, juzAkhir) {
  var j1 = Math.max(1, Math.min(30, Number(juzAwal) || 1));
  var j2 = Math.max(1, Math.min(30, Number(juzAkhir) || 30));
  if (j1 > j2) { var t = j1; j1 = j2; j2 = t; }
  var byNo = {};
  for (var j = j1; j <= j2; j++) {
    window.getSurahsInJuz(j).forEach(function (s) {
      if (!byNo[s.no]) {
        byNo[s.no] = Object.assign({}, s);
      } else {
        byNo[s.no].juz_awal_ayat = Math.min(byNo[s.no].juz_awal_ayat, s.juz_awal_ayat);
        byNo[s.no].juz_akhir_ayat = Math.max(byNo[s.no].juz_akhir_ayat, s.juz_akhir_ayat);
      }
    });
  }
  return Object.keys(byNo).map(function (k) { return byNo[k]; }).sort(function (a, b) { return a.no - b.no; });
};

/**
 * Validasi & Pemblokiran Batas Mushaf Al-Qur'an (Max 30 Juz, 114 Surah, & Ayat per Surah)
 */
window.validateQuranInput = function (juzVal, surahNoOrName, ayatAwal, ayatAkhir) {
  var j = Number(juzVal);
  if (juzVal !== null && juzVal !== undefined && juzVal !== '' && (isNaN(j) || j < 1 || j > 30 || Math.floor(j) !== j)) {
    return {
      ok: false,
      title: 'Batas Juz Al-Qur\'an (1–30)',
      message: 'Al-Qur\'an Al-Karim hanya terdiri dari 30 Juz (Juz 1 s.d. Juz 30). Nilai Juz "' + juzVal + '" melebihi atau di luar pedoman mushaf dan diblokir.'
    };
  }
  var sObj = null;
  if (surahNoOrName !== null && surahNoOrName !== undefined && surahNoOrName !== '') {
    var num = Number(surahNoOrName);
    if (!isNaN(num) && String(surahNoOrName).trim() !== '') {
      if (num < 1 || num > 114 || Math.floor(num) !== num) {
        return {
          ok: false,
          title: 'Batas Surah Al-Qur\'an (1–114)',
          message: 'Al-Qur\'an Al-Karim hanya terdiri dari 114 Surah (QS. 1 Al-Fatihah s.d. QS. 114 An-Nas). Nomor Surah "' + surahNoOrName + '" tidak valid.'
        };
      }
      sObj = window.QURAN_SURAHS.find(function (s) { return s.no === num; });
    } else {
      var low = String(surahNoOrName).trim().toLowerCase();
      sObj = window.QURAN_SURAHS.find(function (s) { return s.nama.toLowerCase() === low; });
      if (!sObj) {
        return {
          ok: false,
          title: 'Surah Tidak Terdaftar (114 Surah)',
          message: 'Al-Qur\'an hanya memiliki 114 Surah standar. Surah "' + surahNoOrName + '" tidak ditemukan dalam daftar mushaf.'
        };
      }
    }
  }
  if (sObj && (ayatAwal !== undefined || ayatAkhir !== undefined)) {
    var a1 = Number(ayatAwal || 1);
    var a2 = Number(ayatAkhir || a1);
    if (isNaN(a1) || isNaN(a2) || a1 < 1 || a2 < 1 || a1 > sObj.ayat || a2 > sObj.ayat) {
      return {
        ok: false,
        title: 'Batas Ayat Surah ' + sObj.nama,
        message: 'QS. ' + sObj.nama + ' (Surah ke-' + sObj.no + ') hanya memiliki ' + sObj.ayat + ' ayat (Ayat 1 s.d. ' + sObj.ayat + '). Rentang ayat yang dimasukkan tidak valid.'
      };
    }
    if (a1 > a2) {
      return {
        ok: false,
        title: 'Rentang Ayat Tidak Valid',
        message: 'Ayat awal (' + a1 + ') tidak boleh lebih besar daripada Ayat akhir (' + a2 + ') pada QS. ' + sObj.nama + '.'
      };
    }
  }
  return { ok: true, juz: j || 30, surah: sObj, ayatAwal: Number(ayatAwal || 1), ayatAkhir: Number(ayatAkhir || (sObj ? sObj.ayat : 1)) };
};

window.OFFLINE_MUSHAF_FALLBACK = {
  1: [
    { no: 1, ar: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', id: 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.' },
    { no: 2, ar: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', id: 'Segala puji bagi Allah, Tuhan seluruh alam,' },
    { no: 3, ar: 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', id: 'Yang Maha Pengasih, Maha Penyayang,' },
    { no: 4, ar: 'مَٰلِكِ يَوْمِ ٱلدِّينِ', id: 'Pemilik hari pembalasan.' },
    { no: 5, ar: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', id: 'Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami mohon pertolongan.' },
    { no: 6, ar: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', id: 'Tunjukilah kami jalan yang lurus,' },
    { no: 7, ar: 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ', id: '(yaitu) jalan orang-orang yang telah Engkau beri nikmat kepadanya; bukan (jalan) mereka yang dimurkai, dan bukan (pula jalan) mereka yang sesat.' }
  ],
  112: [
    { no: 1, ar: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ', id: 'Katakanlah (Muhammad), "Dialah Allah, Yang Maha Esa.' },
    { no: 2, ar: 'ٱللَّهُ ٱلصَّمَدُ', id: 'Allah tempat meminta segala sesuatu.' },
    { no: 3, ar: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', id: '(Allah) tidak beranak dan tidak pula diperanakkan.' },
    { no: 4, ar: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌ', id: 'Dan tidak ada sesuatu yang setara dengan Dia."' }
  ],
  113: [
    { no: 1, ar: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ', id: 'Katakanlah, "Aku berlindung kepada Tuhan yang menguasai subuh (fajar),' },
    { no: 2, ar: 'مِن شَرِّ مَا خَلَقَ', id: 'dari kejahatan (makhluk yang) Dia ciptakan,' },
    { no: 3, ar: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', id: 'dan dari kejahatan malam apabila telah gelap gulita,' },
    { no: 4, ar: 'وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ', id: 'dan dari kejahatan (perempuan-perempuan) penyihir yang meniup pada buhul-buhul (talinya),' },
    { no: 5, ar: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', id: 'dan dari kejahatan orang yang dengki apabila dia dengki."' }
  ],
  114: [
    { no: 1, ar: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ', id: 'Katakanlah, "Aku berlindung kepada Tuhannya manusia,' },
    { no: 2, ar: 'مَلِكِ ٱلنَّاسِ', id: 'Raja manusia,' },
    { no: 3, ar: 'إِلَٰهِ ٱلنَّاسِ', id: 'sembahan manusia,' },
    { no: 4, ar: 'مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ', id: 'dari kejahatan (bisikan) setan yang bersembunyi,' },
    { no: 5, ar: 'ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ', id: 'yang membisikkan (kejahatan) ke dalam dada manusia,' },
    { no: 6, ar: 'مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ', id: 'dari (golongan) jin dan manusia."' }
  ]
};

window.toArabicDigits = function (num) {
  var digits = '٠١٢٣٤٥٦٧٨٩';
  return String(num == null ? '' : num).replace(/\d/g, function (d) { return digits[Number(d)]; });
};

window.stripLeadingBismillah = function (arText, surahNo, ayahNo) {
  var txt = String(arText || '').replace(/^\uFEFF/, '').trim();
  if (Number(surahNo) === 1 || Number(surahNo) === 9 || Number(ayahNo) !== 1 || !txt) return txt;
  var words = txt.split(/\s+/);
  if (words.length < 4) return txt;
  var norm = function (w) {
    return w.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا');
  };
  if (norm(words[0]) === 'بسم' && norm(words[1]) === 'الله' && norm(words[2]) === 'الرحمن' && norm(words[3]) === 'الرحيم') {
    var rest = words.slice(4).join(' ').trim();
    return rest || txt;
  }
  return txt;
};

window.fetchSurahMushaf = async function (surahNo) {
  var no = Number(surahNo);
  if (!no || no < 1 || no > 114) return null;
  var cacheKey = 'iqra_mushaf_s_' + no + '_v2';
  try {
    var cached = localStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);
  } catch (e) {}
  try {
    var resp = await fetch('https://api.alquran.cloud/v1/surah/' + no + '/editions/quran-uthmani,id.indonesian');
    if (resp.ok) {
      var json = await resp.json();
      if (json && json.data && json.data[0] && Array.isArray(json.data[0].ayahs)) {
        var arAyahs = json.data[0].ayahs;
        var idAyahs = (json.data[1] && json.data[1].ayahs) || [];
        var list = arAyahs.map(function (a, i) {
          return {
            no: a.numberInSurah,
            juz: a.juz,
            page: a.page,
            ar: window.stripLeadingBismillah(a.text, no, a.numberInSurah),
            id: idAyahs[i] ? idAyahs[i].text : ''
          };
        });
        try { localStorage.setItem(cacheKey, JSON.stringify(list)); } catch (e) {}
        return list;
      }
    }
  } catch (e) {}
  return window.OFFLINE_MUSHAF_FALLBACK[no] || null;
};
