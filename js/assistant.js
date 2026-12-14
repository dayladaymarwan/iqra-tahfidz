/**
 * ============================================================================
 * IQRA Virtual Assistant Controller — "Qiro" (Centered Spotlight & Exam Mode)
 * Avatar PNG 3D Anak Muslim Ramah + Suara Neural Manusia Asli (MP3)
 * ============================================================================
 */
(function () {
  var KB = window.IQRA_ASSISTANT_KB;
  if (!KB) return;

  var SESSION_GREET_KEY = 'iqra_qiro_greeted_v2';
  var VOICE_PREF_KEY = 'iqra_qiro_voice_auto_v2';

  var qState = {
    open: false,
    mode: 'guide', // 'guide' | 'exam'
    buffering: false,
    speaking: false,
    loading: false,
    pose: 'idle',
    autoVoice: localStorage.getItem(VOICE_PREF_KEY) !== 'false',
    selectedId: null,
    currentSpeech: KB.greetingSpeech,
    currentAudio: KB.welcomeAudio,
    autoplayBlocked: false,
    speechSession: 0,
    audioEl: null,
    examCallback: null,
    examInfo: null
  };

  function el(id) { return document.getElementById(id); }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function buildQiroAvatar(mini) {
    var src = escHtml(KB.avatarUrl || 'assets/avatars/qiro-avatar.png');
    return '<img src="' + src + '" alt="Qiro Asisten Virtual IQRA" class="qiro-avatar-img ' +
      (mini ? 'qiro-avatar-mini' : 'qiro-avatar-stage-img') + '" draggable="false" />';
  }

  function pickIndonesianMaleOrFriendlyVoice() {
    if (!window.speechSynthesis) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var idVoices = voices.filter(function (v) { return /id[-_]?ID|indonesian/i.test(v.lang + ' ' + v.name); });
    if (!idVoices.length) return null;
    var preferred = idVoices.find(function (v) { return /ardhi|rizal|andika|male|pria|google/i.test(v.name); });
    return preferred || idVoices[0];
  }

  function getAudioPlayer() {
    var player = el('qiro-audio-player') || qState.audioEl;
    if (!player) {
      player = document.createElement('audio');
      player.id = 'qiro-audio-player';
      player.preload = 'auto';
      player.setAttribute('playsinline', '');
      player.style.display = 'none';
      if (document.body) document.body.appendChild(player);
    }
    qState.audioEl = player;
    return player;
  }

  function stopSpeech() {
    qState.speechSession++;
    qState.buffering = false;
    qState.speaking = false;
    qState.autoplayBlocked = false;
    var player = el('qiro-audio-player') || qState.audioEl;
    if (player) {
      try {
        player.onplaying = null;
        player.onended = null;
        player.onerror = null;
        player.pause();
        player.currentTime = 0;
      } catch (e) {}
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    syncAvatarVisual();
  }

  function speakNaturalFallback(text, onDone) {
    var mySess = qState.speechSession;
    if (!text || !window.speechSynthesis) {
      qState.buffering = false;
      qState.speaking = false;
      syncAvatarVisual();
      if (onDone) onDone();
      return;
    }

    var chunks = String(text)
      .split(/(?<=[.!?])\s+/)
      .map(function (c) { return c.trim(); })
      .filter(Boolean);
    if (!chunks.length) chunks = [text];

    qState.buffering = false;
    qState.speaking = true;
    qState.pose = 'speak';
    syncAvatarVisual();

    var voice = pickIndonesianMaleOrFriendlyVoice();
    var idx = 0;

    function speakNext() {
      if (mySess !== qState.speechSession) return;
      if (idx >= chunks.length) {
        qState.speaking = false;
        qState.pose = 'present';
        syncAvatarVisual();
        if (onDone) onDone();
        return;
      }
      var utt = new SpeechSynthesisUtterance(chunks[idx]);
      utt.lang = 'id-ID';
      if (voice) utt.voice = voice;
      utt.pitch = 1.12;
      utt.rate = 0.98;
      utt.volume = 1;
      utt.onend = function () {
        idx++;
        if (idx < chunks.length) setTimeout(speakNext, 110);
        else speakNext();
      };
      utt.onerror = function () {
        qState.speaking = false;
        syncAvatarVisual();
      };
      try {
        try { window.speechSynthesis.resume(); } catch (err) {}
        window.speechSynthesis.speak(utt);
      } catch (e) {
        qState.speaking = false;
        syncAvatarVisual();
      }
    }
    // Jeda singkat agar Chromium tidak membatalkan utterance tepat setelah cancel()
    setTimeout(speakNext, 60);
  }

  function playNaturalAudio(audioUrl, fallbackText, onDone) {
    stopSpeech();
    var mySess = qState.speechSession;

    if (!audioUrl) {
      speakNaturalFallback(fallbackText, onDone);
      return;
    }

    var player = getAudioPlayer();
    var resolvedUrl = audioUrl;
    try {
      resolvedUrl = new URL(audioUrl, document.baseURI).href;
    } catch (e) {}

    player.muted = false;
    player.volume = 1.0;
    if (player.src !== resolvedUrl) {
      player.src = resolvedUrl;
    } else {
      try { player.currentTime = 0; } catch (e) {}
    }

    qState.buffering = true;
    qState.speaking = false;
    qState.pose = 'speak';
    qState.autoplayBlocked = false;
    syncAvatarVisual();

    player.onplaying = function () {
      if (mySess !== qState.speechSession) return;
      qState.buffering = false;
      qState.speaking = true;
      qState.pose = 'speak';
      qState.autoplayBlocked = false;
      syncAvatarVisual();
    };

    player.onended = function () {
      if (mySess !== qState.speechSession) return;
      qState.buffering = false;
      qState.speaking = false;
      qState.pose = 'present';
      syncAvatarVisual();
      if (onDone) onDone();
    };

    player.onerror = function () {
      if (mySess !== qState.speechSession) return;
      qState.buffering = false;
      qState.speaking = false;
      // Fallback ke speechSynthesis hanya jika file audio gagal dimuat
      speakNaturalFallback(fallbackText, onDone);
    };

    try {
      var p = player.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function (err) {
          if (mySess !== qState.speechSession) return;
          qState.buffering = false;
          qState.speaking = false;
          qState.pose = 'wave';
          if (err && err.name === 'AbortError') return;
          // Jika browser memblokir autoplay (misal auto-appear tanpa klik), tampilkan tombol klik agar tetap suara manusia
          if (err && (err.name === 'NotAllowedError' || /user didn't interact|not allowed/i.test(String(err.message || '')))) {
            qState.autoplayBlocked = true;
            syncAvatarVisual();
          } else {
            speakNaturalFallback(fallbackText, onDone);
          }
        });
      }
    } catch (e) {
      qState.buffering = false;
      qState.speaking = false;
      speakNaturalFallback(fallbackText, onDone);
    }
  }

  function resolveAnswer(topic) {
    if (!topic) {
      return {
        text: KB.greeting,
        speech: KB.greetingSpeech,
        audio: KB.welcomeAudio
      };
    }
    var text = topic.a;
    var speech = topic.speech || topic.a;
    if (topic.dynamicContact) {
      var phoneEl = document.getElementById('lp-contact-phone');
      var emailEl = document.getElementById('lp-contact-email');
      var phone = phoneEl ? phoneEl.textContent.trim() : '';
      var email = emailEl ? emailEl.textContent.trim() : '';
      if (phone || email) {
        text += ' Kontak Lembaga: WhatsApp ' + (phone || '-') + ' | Email ' + (email || '-') + '.';
        speech += ' Nomor kontak lembaga yang terdaftar adalah ' + (phone || 'sesuai informasi admin') + '.';
      }
    }
    return {
      text: text,
      speech: speech,
      audio: topic.audio || null
    };
  }

  function syncAvatarVisual() {
    var stage = el('qiro-avatar-stage');
    var fab = el('qiro-fab');
    var wave = el('qiro-voice-wave');
    var btnSpeak = el('qiro-btn-speak');
    var panel = el('qiro-panel');

    if (panel) panel.setAttribute('data-mode', qState.mode);
    if (stage) {
      stage.setAttribute('data-pose', qState.loading ? 'loading' : (qState.speaking ? 'speak' : qState.pose));
      stage.classList.toggle('is-speaking', qState.speaking);
      stage.classList.toggle('is-loading', qState.loading);
    }
    if (fab) fab.classList.toggle('is-speaking', qState.speaking);
    if (wave) wave.classList.toggle('hidden', !qState.speaking);
    if (btnSpeak) {
      btnSpeak.classList.toggle('qiro-pulse-hint', qState.autoplayBlocked);
      if (qState.speaking) {
        btnSpeak.innerHTML = '<span aria-hidden="true">&#9632;</span> Hentikan Suara';
      } else if (qState.buffering) {
        btnSpeak.innerHTML = '<span aria-hidden="true">&#128266;</span> Memuat Suara Qiro...';
      } else if (qState.autoplayBlocked) {
        btnSpeak.innerHTML = '<span aria-hidden="true">&#128266;</span> Klik untuk Dengarkan Suara Qiro';
      } else if (qState.mode === 'exam') {
        btnSpeak.innerHTML = '<span aria-hidden="true">&#128266;</span> Dengarkan Semangat Qiro';
      } else {
        btnSpeak.innerHTML = '<span aria-hidden="true">&#128266;</span> Dengarkan Penjelasan';
      }
    }
  }

  function renderExamActions(info) {
    var examBar = el('qiro-exam-actions');
    if (!examBar) return;
    if (qState.mode !== 'exam') {
      examBar.classList.add('hidden');
      examBar.innerHTML = '';
      return;
    }
    examBar.classList.remove('hidden');
    var rangeTxt = (info && info.juz_awal) ? ('Juz ' + info.juz_awal + (info.juz_akhir && info.juz_akhir !== info.juz_awal ? '–' + info.juz_akhir : '')) : '';
    examBar.innerHTML =
      '<div class="qiro-exam-meta">' +
        '<span class="badge badge-gold">MODE UJIAN AKTIF</span>' +
        (info && info.judul ? '<strong>' + escHtml(info.judul) + '</strong>' : '') +
        (rangeTxt ? '<span>Cakupan: ' + escHtml(rangeTxt) + '</span>' : '') +
      '</div>' +
      '<div class="qiro-exam-btns">' +
        (qState.examCallback ? '<button type="button" class="btn btn-gold" id="qiro-exam-mg-btn">Buka Mini-Game Soal Ujian</button>' : '') +
        '<button type="button" class="btn btn-primary" id="qiro-exam-ready-btn">Siap, Mulai Ujian!</button>' +
      '</div>';

    var mgBtn = el('qiro-exam-mg-btn');
    if (mgBtn && qState.examCallback) {
      mgBtn.addEventListener('click', function () {
        var cb = qState.examCallback;
        togglePanel(false);
        if (cb) cb();
      });
    }
    var readyBtn = el('qiro-exam-ready-btn');
    if (readyBtn) {
      readyBtn.addEventListener('click', function () { togglePanel(false); });
    }
  }

  function showWelcomeIntro(autoPlayVoice) {
    qState.mode = 'guide';
    qState.selectedId = null;
    qState.loading = false;
    qState.pose = 'wave';
    qState.currentSpeech = KB.greetingSpeech;
    qState.currentAudio = KB.welcomeAudio;

    var titleBadge = el('qiro-head-mode-badge');
    if (titleBadge) titleBadge.textContent = 'IQRA GUIDE';

    var ansCard = el('qiro-answer-card');
    var followBox = el('qiro-followup-box');
    if (ansCard) {
      ansCard.innerHTML =
        '<div class="qiro-msg-badge">Assalamu\'alaikum! Kenalan dengan ' + escHtml(KB.name) + '</div>' +
        '<p class="qiro-msg-text">' + escHtml(KB.greeting) + '</p>';
    }
    if (followBox) {
      followBox.classList.remove('hidden');
      followBox.innerHTML = '<strong>' + escHtml(KB.followUpPrompt) + '</strong>';
    }
    document.querySelectorAll('[data-qiro-topic]').forEach(function (b) { b.classList.remove('active'); });
    renderExamActions(null);
    syncAvatarVisual();

    if (autoPlayVoice && qState.autoVoice) {
      playNaturalAudio(KB.welcomeAudio, KB.greetingSpeech);
    }
  }

  function selectTopic(topicId, autoPlayVoice) {
    qState.mode = 'guide';
    var titleBadge = el('qiro-head-mode-badge');
    if (titleBadge) titleBadge.textContent = 'IQRA GUIDE';
    renderExamActions(null);

    if (!topicId) {
      showWelcomeIntro(autoPlayVoice);
      return;
    }

    var topic = KB.topics.find(function (t) { return t.id === topicId; }) || null;
    qState.selectedId = topic ? topic.id : null;
    qState.loading = false;
    qState.pose = topic ? (topic.pose || 'present') : 'wave';

    var ansCard = el('qiro-answer-card');
    var followBox = el('qiro-followup-box');
    var resolved = resolveAnswer(topic);
    qState.currentSpeech = resolved.speech;
    qState.currentAudio = resolved.audio;

    document.querySelectorAll('[data-qiro-topic]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-qiro-topic') === (topic ? topic.id : ''));
    });

    if (ansCard) {
      ansCard.innerHTML =
        '<div class="qiro-msg-badge">' + escHtml(topic ? topic.q : 'Salam Perkenalan ' + KB.name) + '</div>' +
        '<p class="qiro-msg-text">' + escHtml(resolved.text) + '</p>';
    }
    if (followBox) {
      followBox.classList.remove('hidden');
      followBox.innerHTML = '<strong>' + escHtml(KB.followUpPrompt) + '</strong>';
    }
    syncAvatarVisual();

    // Putar audio secara sinkron di dalam event klik agar tidak diblokir kebijakan autoplay browser
    if (autoPlayVoice && qState.autoVoice) {
      playNaturalAudio(resolved.audio, resolved.speech);
    }
  }

  function togglePanel(forceOpen, opts) {
    var shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : !qState.open;
    qState.open = shouldOpen;
    var backdrop = el('qiro-backdrop');
    var panel = el('qiro-panel');
    var pill = el('qiro-pill-hint');

    if (backdrop) backdrop.classList.toggle('hidden', !qState.open);
    if (panel) panel.classList.toggle('hidden', !qState.open);
    if (pill) pill.classList.add('hidden');
    document.body.classList.toggle('qiro-modal-open', qState.open);
    try { sessionStorage.setItem(SESSION_GREET_KEY, '1'); } catch (e) {}

    if (qState.open) {
      if (!opts || !opts.skipWelcome) {
        showWelcomeIntro(true);
      }
    } else {
      stopSpeech();
      qState.mode = 'guide';
      qState.pose = 'idle';
      qState.examCallback = null;
      qState.examInfo = null;
      syncAvatarVisual();
    }
  }

  function openQiroExamMode(ujianInfo, onOpenMinigame) {
    mountAssistant();
    qState.mode = 'exam';
    qState.loading = false;
    qState.pose = 'wave';
    qState.examInfo = ujianInfo || {};
    qState.examCallback = typeof onOpenMinigame === 'function' ? onOpenMinigame : null;
    qState.currentSpeech = KB.examSpeech;
    qState.currentAudio = KB.examAudio;

    togglePanel(true, { skipWelcome: true });

    var titleBadge = el('qiro-head-mode-badge');
    if (titleBadge) titleBadge.textContent = 'SEMANGAT UJIAN';

    var ansCard = el('qiro-answer-card');
    var followBox = el('qiro-followup-box');
    if (ansCard) {
      ansCard.innerHTML =
        '<div class="qiro-msg-badge">Sapaan Semangat Ujian dari ' + escHtml(KB.name) + '</div>' +
        '<p class="qiro-msg-text">' + escHtml(KB.examGreeting) + '</p>' +
        (ujianInfo && ujianInfo.pesan ? '<p class="qiro-msg-note">' + escHtml(ujianInfo.pesan) + '</p>' : '');
    }
    if (followBox) {
      followBox.classList.remove('hidden');
      followBox.innerHTML = '<strong>Butuh info cepat tentang IQRA? Pilih topik di bawah kapan saja:</strong>';
    }

    renderExamActions(ujianInfo);
    syncAvatarVisual();

    if (qState.autoVoice) {
      playNaturalAudio(KB.examAudio, KB.examSpeech);
    }
  }

  function mountAssistant() {
    if (el('qiro-root')) return;
    var wrap = document.createElement('div');
    wrap.id = 'qiro-root';
    wrap.className = 'qiro-root no-print';

    wrap.innerHTML = '' +
      '<!-- Spotlight Overlay di Tengah Layar -->' +
      '<div id="qiro-backdrop" class="qiro-center-backdrop hidden" role="dialog" aria-modal="true" aria-label="Asisten Virtual Qiro IQRA Tahfidz">' +
        '<section id="qiro-panel" class="qiro-center-card hidden" data-mode="guide">' +
          '<header class="qiro-panel-head">' +
            '<div class="qiro-head-id">' +
              '<div id="qiro-head-mode-badge" class="qiro-head-badge">IQRA GUIDE</div>' +
              '<div>' +
                '<strong>' + escHtml(KB.name) + ' &mdash; Pemandu Virtual IQRA</strong>' +
                '<span>Suara Natural Indonesia &amp; Panduan Interaktif</span>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="qiro-close-btn" id="qiro-panel-close" aria-label="Tutup Panel Qiro">&times;</button>' +
          '</header>' +

          '<div class="qiro-center-body">' +
            '<div class="qiro-spotlight-hero">' +
              '<div id="qiro-avatar-stage" class="qiro-avatar-stage" data-pose="wave">' +
                '<div class="qiro-avatar-halo" aria-hidden="true"></div>' +
                buildQiroAvatar(false) +
              '</div>' +

              '<div class="qiro-stage-controls">' +
                '<div class="qiro-wave-row">' +
                  '<span class="qiro-name-chip">Qiro &bull; Sahabat Hafalanmu</span>' +
                  '<div id="qiro-voice-wave" class="qiro-voice-wave hidden" aria-hidden="true">' +
                    '<span></span><span></span><span></span><span></span><span></span>' +
                  '</div>' +
                '</div>' +
                '<div id="qiro-answer-card" class="qiro-answer-card"></div>' +
                '<div id="qiro-exam-actions" class="qiro-exam-actions hidden"></div>' +
                '<div class="qiro-audio-bar">' +
                  '<button type="button" class="btn btn-primary btn-sm" id="qiro-btn-speak">&#128266; Dengarkan Penjelasan</button>' +
                  '<label class="qiro-auto-toggle"><input type="checkbox" id="qiro-auto-voice" ' + (qState.autoVoice ? 'checked' : '') + ' /> Suara otomatis</label>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div id="qiro-followup-box" class="qiro-followup-box hidden"></div>' +

            '<div class="qiro-topics-wrap">' +
              '<div class="qiro-topics-label">Pilih Topik Penjelasan IQRA (Tinggal Klik):</div>' +
              '<div class="qiro-topics-grid">' +
                KB.topics.map(function (t) {
                  return '<button type="button" class="qiro-topic-btn" data-qiro-topic="' + escHtml(t.id) + '">' + escHtml(t.q) + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +
      '</div>' +

      '<!-- Floating Action Button Pojok Kanan Bawah -->' +
      '<div class="qiro-fab-cluster">' +
        '<div id="qiro-pill-hint" class="qiro-pill-hint hidden" role="status">' +
          '<button type="button" class="qiro-pill-trigger" id="qiro-pill-open">Assalamu\'alaikum! Klik Qiro ya</button>' +
          '<button type="button" class="qiro-pill-x" id="qiro-pill-close" aria-label="Tutup petunjuk">&times;</button>' +
        '</div>' +
        '<button type="button" id="qiro-fab" class="qiro-fab" aria-label="Buka Asisten Virtual Qiro" title="Klik Qiro untuk Penjelasan IQRA">' +
          '<span class="qiro-fab-avatar">' + buildQiroAvatar(true) + '</span>' +
          '<span class="qiro-fab-label">' +
            '<strong>' + escHtml(KB.name) + '</strong>' +
            '<small>Pemandu IQRA</small>' +
          '</span>' +
        '</button>' +
      '</div>';

    document.body.appendChild(wrap);

    // Preload audio sambutan di latar agar langsung siap bunyi saat Qiro diklik
    try {
      var prePlayer = getAudioPlayer();
      if (!prePlayer.src && KB.welcomeAudio) {
        prePlayer.src = new URL(KB.welcomeAudio, document.baseURI).href;
      }
    } catch (e) {}

    if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = function () {};
    }

    el('qiro-fab').addEventListener('click', function () { togglePanel(true); });
    el('qiro-panel-close').addEventListener('click', function () { togglePanel(false); });
    el('qiro-backdrop').addEventListener('click', function (e) {
      if (e.target === el('qiro-backdrop')) togglePanel(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && qState.open) togglePanel(false);
    });

    el('qiro-pill-open').addEventListener('click', function () { togglePanel(true); });
    el('qiro-pill-close').addEventListener('click', function () {
      el('qiro-pill-hint').classList.add('hidden');
      try { sessionStorage.setItem(SESSION_GREET_KEY, '1'); } catch (e) {}
    });

    el('qiro-btn-speak').addEventListener('click', function () {
      if (qState.speaking) {
        stopSpeech();
      } else {
        playNaturalAudio(qState.currentAudio || KB.welcomeAudio, qState.currentSpeech || KB.greetingSpeech);
      }
    });

    el('qiro-auto-voice').addEventListener('change', function (e) {
      qState.autoVoice = e.target.checked;
      try { localStorage.setItem(VOICE_PREF_KEY, qState.autoVoice ? 'true' : 'false'); } catch (err) {}
      if (!qState.autoVoice) stopSpeech();
    });

    wrap.querySelectorAll('[data-qiro-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectTopic(btn.getAttribute('data-qiro-topic'), true);
      });
    });

    var alreadyGreeted = false;
    try { alreadyGreeted = sessionStorage.getItem(SESSION_GREET_KEY) === '1'; } catch (e) {}
    if (!alreadyGreeted) {
      setTimeout(function () {
        if (!qState.open && el('qiro-pill-hint')) {
          el('qiro-pill-hint').classList.remove('hidden');
          try { sessionStorage.setItem(SESSION_GREET_KEY, '1'); } catch (e) {}
        }
      }, 1200);
    }
  }

  window.initIqraAssistant = mountAssistant;
  window.openQiroExamMode = openQiroExamMode;
  window.openQiroGuide = function () { togglePanel(true); };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAssistant);
  } else {
    mountAssistant();
  }
})();
