/* ==========================================================================
   KANSO — POMODORO STUDY STUDIO
   Interactive Timer Engine, Study Tasks, Active Recall, Analytics & Motion
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'kanso_pomodoro_v1';
  const RING_RADIUS = 152;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  const PRESETS = {
    classic: { focus: 25, shortBreak: 5, longBreak: 15 },
    deep: { focus: 50, shortBreak: 10, longBreak: 20 },
    sprint: { focus: 15, shortBreak: 3, longBreak: 10 },
  };

  const I18N = {
    id: {
      brandSub: 'Pomodoro Studio',
      exitZen: 'Keluar Zen',
      modeFocus: 'Fokus',
      modeShortBreak: 'Istirahat Singkat',
      modeLongBreak: 'Istirahat Panjang',
      currentlyStudying: 'Sedang dipelajari:',
      noActiveTask: 'Pilih atau tambahkan target belajar',
      start: 'Mulai Fokus',
      startBreak: 'Mulai Istirahat',
      pause: 'Jeda',
      resume: 'Lanjutkan',
      minShort: 'mnt',
      hintPlayPause: 'Mulai/Jeda',
      hintZen: 'Zen',
      tabTasks: 'Target',
      tabRecall: 'Recall',
      tabStats: 'Statistik',
      tasksTitle: 'Rencana Belajar',
      clearDone: 'Bersihkan',
      emptyTasksTitle: 'Belum ada target belajar',
      emptyTasksDesc: 'Pecah materi besar menjadi sesi kecil 25 menit agar fokus tetap tajam.',
      recallTitle: 'Catatan Active Recall',
      recallSub: 'Tulis ulang inti materi tanpa melihat buku di akhir sesi.',
      recallTipBadge: 'Tips Retensi',
      savedStatus: 'Tersimpan',
      saveNote: 'Simpan ke Log',
      savedInsights: 'Log Pemahaman',
      statsTitle: 'Statistik Fokus',
      statsSub: 'Konsistensi kecil setiap hari menghasilkan lompatan besar.',
      statTodayMin: 'Fokus Hari Ini',
      statSessions: 'Sesi Selesai',
      statStreak: 'Streak Belajar',
      statTotalHours: 'Total Belajar',
      daysUnit: 'hari',
      hoursUnit: 'jam',
      dailyGoal: 'Target Harian',
      weeklyChart: 'Aktivitas 7 Hari Terakhir',
      soundTitle: 'Pusat Suara',
      soundSub: 'Kendali seluruh audio: ambient, lonceng, detak, & klik.',
      soundMaster: 'Aktifkan Fitur Suara',
      soundMasterHint: 'Semua suara nonaktif sampai kamu menyalakannya di sini.',
      soundAmbientLabel: 'Ambient Fokus',
      soundEffectsLabel: 'Notifikasi & Efek Suara',
      soundOff: 'Hening',
      soundRain: 'Hujan Halus',
      soundBrown: 'Brown Noise',
      soundDrone: 'Warm Pad',
      soundCafe: 'Cafe Hangat',
      soundAlpha: 'Alpha Flow',
      tickSound: 'Detak halus setiap detik',
      uiSounds: 'Suara klik tombol',
      settingsTitle: 'Pengaturan Studio',
      settingsSub: 'Sesuaikan ritme Pomodoro dengan gaya belajarmu.',
      durationsLabel: 'Durasi Sesi (Menit)',
      cycleSettingsLabel: 'Siklus & Target',
      longBreakInterval: 'Sesi sebelum Istirahat Panjang',
      dailyGoalSetting: 'Target Sesi Harian',
      automationLabel: 'Otomatisasi & Audio',
      autoStartBreak: 'Mulai istirahat secara otomatis',
      autoStartFocus: 'Mulai fokus berikutnya otomatis',
      chimeEnabled: 'Lonceng lembut saat sesi selesai',
      languageLabel: 'Bahasa Antarmuka',
      testChime: 'Tes Lonceng',
      saveSettings: 'Simpan Perubahan',
      guideEyebrow: 'METODE PEMBELAJARAN',
      guideTitle: 'Panduan Pomodoro Efektif',
      guideIntro: 'Dikembangkan oleh Francesco Cirillo, Pomodoro Technique memecah waktu belajar menjadi blok fokus intens yang diselingi jeda teratur agar otak tetap segar dan memori jangka panjang terbentuk optimal.',
      guideStep1Title: 'Tetapkan Satu Tujuan Jelas',
      guideStep1Desc: 'Pilih satu topik spesifik di panel Target. Hindari multitasking—otak belajar paling cepat saat fokus tunggal.',
      guideStep2Title: 'Fokus Penuh 25 Menit',
      guideStep2Desc: 'Aktifkan Mode Zen dan buka Pusat Suara bila ingin menambahkan ambient sound. Bila muncul distraksi, catat cepat lalu lanjutkan kembali.',
      guideStep3Title: 'Active Recall 1 Menit',
      guideStep3Desc: 'Tepat saat sesi selesai, tulis 2 kalimat ringkasan di tab Recall tanpa membuka catatan. Ini melipatgandakan daya ingat!',
      guideStep4Title: 'Istirahat Singkat 5 Menit',
      guideStep4Desc: 'Jauhi layar sejenak, minum air, atau regangkan bahu agar otak mengonsolidasi informasi baru.',
      guideStep5Title: 'Istirahat Panjang setelah 4 Siklus',
      guideStep5Desc: 'Setelah 4 sesi Pomodoro, nikmati jeda 15–20 menit untuk memulihkan energi kognitif sepenuhnya.',
      guideShortcutsTitle: 'Pintasan Keyboard',
      shortcutPlay: 'Mulai / Jeda',
      shortcutReset: 'Reset Timer',
      shortcutMode: 'Ganti Mode',
      shortcutZen: 'Mode Zen',
      shortcutSound: 'Pusat Suara',
      guideCta: 'Siap Mulai Belajar',
      sessionOf: (cur, total) => `SESI ${cur} DARI ${total}`,
      shortBreakBadge: 'JEDA SINGKAT · RECHARGE',
      longBreakBadge: 'ISTIRAHAT PANJANG · RESTORE',
      etaSummary: (remSessions, mins) =>
        remSessions === 0
          ? 'Semua target selesai — luar biasa!'
          : `${remSessions} sesi tersisa · ±${mins} mnt`,
      toastFocusDone: 'Sesi fokus selesai! Saatnya tulis 1 catatan recall dan istirahat.',
      toastBreakDone: 'Istirahat selesai! Siap masuk sesi fokus berikutnya?',
      toastSettingsSaved: 'Pengaturan berhasil disimpan.',
      toastAdded5: '+5 menit ditambahkan ke sesi saat ini.',
      toastNoteSaved: 'Catatan Active Recall tersimpan ke log!',
      toastSoundOn: 'Fitur suara aktif.',
      toastSoundOff: 'Semua suara dinonaktifkan.',
      toastSoundRequired: 'Aktifkan fitur suara dulu di Pusat Suara.',
      toastPreset: (label) => `Preset belajar ${label} aktif.`,
      daysShort: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
      mottos: {
        focus: [
          'Satu langkah tenang menuju pemahaman mendalam.',
          'Fokus tunggal melahirkan kejelasan pikiran.',
          'Hadir penuh di materi ini, satu menit demi satu menit.',
          'Kualitas fokus mengalahkan lamanya waktu belajar.',
        ],
        shortBreak: [
          'Tarik napas dalam, rilekskan mata dan bahumu.',
          'Jeda singkat membantu otak mengunci memori baru.',
          'Minum segelas air dan jauhkan pandangan dari layar.',
        ],
        longBreak: [
          'Kerja keras yang solid! Nikmati waktu pemulihanmu.',
          'Otakmu baru saja membangun jalur neural baru.',
          'Regangkan tubuh dan segarkan pikiran sepenuhnya.',
        ],
      },
      recallPrompts: [
        'Jelaskan konsep yang baru kamu pelajari dalam 2 kalimat sederhana seolah mengajarkannya ke teman.',
        'Apa 1 hal terpenting dari sesi ini yang kemungkinan besar muncul di ujian atau praktik nyata?',
        'Bagian mana yang masih terasa samar dan perlu kamu ulas lagi pada sesi berikutnya?',
        'Bagaimana konsep baru ini terhubung dengan materi yang sudah kamu pahami sebelumnya?',
      ],
    },
    en: {
      brandSub: 'Pomodoro Studio',
      exitZen: 'Exit Zen',
      modeFocus: 'Focus',
      modeShortBreak: 'Short Break',
      modeLongBreak: 'Long Break',
      currentlyStudying: 'Studying now:',
      noActiveTask: 'Select or add a study objective',
      start: 'Start Focus',
      startBreak: 'Start Break',
      pause: 'Pause',
      resume: 'Resume',
      minShort: 'min',
      hintPlayPause: 'Play/Pause',
      hintZen: 'Zen',
      tabTasks: 'Tasks',
      tabRecall: 'Recall',
      tabStats: 'Stats',
      tasksTitle: 'Study Plan',
      clearDone: 'Clear Done',
      emptyTasksTitle: 'No study tasks yet',
      emptyTasksDesc: 'Break complex topics into crisp 25-minute focus blocks.',
      recallTitle: 'Active Recall Notes',
      recallSub: 'Summarize key concepts from memory right after a session.',
      recallTipBadge: 'Retention Tip',
      savedStatus: 'Saved',
      saveNote: 'Save to Log',
      savedInsights: 'Saved Insights',
      statsTitle: 'Focus Analytics',
      statsSub: 'Small daily focus blocks compound into mastery.',
      statTodayMin: 'Today Focus',
      statSessions: 'Completed',
      statStreak: 'Study Streak',
      statTotalHours: 'Total Study',
      daysUnit: 'days',
      hoursUnit: 'hrs',
      dailyGoal: 'Daily Goal',
      weeklyChart: 'Last 7 Days Activity',
      soundTitle: 'Sound Center',
      soundSub: 'Control all audio: ambient, chime, tick, & button clicks.',
      soundMaster: 'Enable Sound',
      soundMasterHint: 'All audio stays completely off until you enable it here.',
      soundAmbientLabel: 'Ambient Focus',
      soundEffectsLabel: 'Notifications & Effects',
      soundOff: 'Silence',
      soundRain: 'Soft Rain',
      soundBrown: 'Brown Noise',
      soundDrone: 'Warm Pad',
      soundCafe: 'Warm Cafe',
      soundAlpha: 'Alpha Flow',
      tickSound: 'Subtle mechanical tick',
      uiSounds: 'Button click sounds',
      settingsTitle: 'Studio Settings',
      settingsSub: 'Tailor your Pomodoro cadence to match your study flow.',
      durationsLabel: 'Session Durations (Minutes)',
      cycleSettingsLabel: 'Cycle & Goal',
      longBreakInterval: 'Sessions before Long Break',
      dailyGoalSetting: 'Daily Session Goal',
      automationLabel: 'Automation & Audio',
      autoStartBreak: 'Auto-start breaks',
      autoStartFocus: 'Auto-start next focus',
      chimeEnabled: 'Gentle chime on completion',
      languageLabel: 'Interface Language',
      testChime: 'Preview Chime',
      saveSettings: 'Save Changes',
      guideEyebrow: 'STUDY METHOD',
      guideTitle: 'Effective Pomodoro Guide',
      guideIntro: 'Created by Francesco Cirillo, the Pomodoro Technique divides study time into focused blocks paired with regular breaks to keep your mind sharp and strengthen long-term memory.',
      guideStep1Title: 'Pick One Clear Objective',
      guideStep1Desc: 'Choose a single specific topic in the Tasks panel. Avoid multitasking—your brain learns fastest with single-task focus.',
      guideStep2Title: 'Deep Focus for 25 Minutes',
      guideStep2Desc: 'Use Zen Mode and open the Sound Center if you want ambient audio. When distractions pop up, jot them down and return to focus.',
      guideStep3Title: '1-Minute Active Recall',
      guideStep3Desc: 'Right after a session ends, write a 2-sentence summary in the Recall tab without peeking at your notes to boost retention.',
      guideStep4Title: 'Take a 5-Minute Short Break',
      guideStep4Desc: 'Step away from the screen, drink water, or stretch your shoulders so your brain can consolidate what you learned.',
      guideStep5Title: 'Long Break after 4 Cycles',
      guideStep5Desc: 'After 4 Pomodoro sessions, enjoy a 15–20 minute break to fully recharge your cognitive energy.',
      guideShortcutsTitle: 'Keyboard Shortcuts',
      shortcutPlay: 'Start / Pause',
      shortcutReset: 'Reset Timer',
      shortcutMode: 'Switch Mode',
      shortcutZen: 'Zen Mode',
      shortcutSound: 'Sound Center',
      guideCta: 'Ready to Study',
      sessionOf: (cur, total) => `SESSION ${cur} OF ${total}`,
      shortBreakBadge: 'SHORT BREAK · RECHARGE',
      longBreakBadge: 'LONG BREAK · RESTORE',
      etaSummary: (remSessions, mins) =>
        remSessions === 0
          ? 'All study targets complete — brilliant!'
          : `${remSessions} sessions left · ~${mins} min`,
      toastFocusDone: 'Focus block complete! Capture a quick recall note and take a breather.',
      toastBreakDone: 'Break complete! Ready to dive into the next focus session?',
      toastSettingsSaved: 'Settings saved.',
      toastAdded5: '+5 minutes added to current session.',
      toastNoteSaved: 'Active Recall insight saved to log!',
      toastSoundOn: 'Sound enabled.',
      toastSoundOff: 'All sounds turned off.',
      toastSoundRequired: 'Enable Sound first in the Sound Center.',
      toastPreset: (label) => `Study preset ${label} applied.`,
      daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      mottos: {
        focus: [
          'One calm step at a time toward deep mastery.',
          'Single-task focus brings effortless clarity.',
          'Stay present with this concept, minute by minute.',
          'Depth of focus always beats hours of distraction.',
        ],
        shortBreak: [
          'Take a slow breath and soften your shoulders.',
          'Short breaks let your brain consolidate memory.',
          'Sip some water and rest your eyes from the screen.',
        ],
        longBreak: [
          'Solid deep work! Enjoy a full mental recharge.',
          'Your brain just forged stronger neural pathways.',
          'Stretch, walk around, and return refreshed.',
        ],
      },
      recallPrompts: [
        'Explain the concept you just studied in 2 simple sentences as if teaching a friend.',
        'What is the single most important takeaway from this block?',
        'Which sub-topic still feels fuzzy and deserves another pass next session?',
        'How does this new idea connect to something you already understand?',
      ],
    },
  };

  /* ------------------------------------------------------------------------
     STATE MANAGEMENT & PERSISTENCE
     ------------------------------------------------------------------------ */

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createDefaultState() {
    return {
      theme: 'alabaster',
      lang: 'id',
      settings: {
        focus: 25,
        shortBreak: 5,
        longBreak: 15,
        longInterval: 4,
        dailyGoal: 6,
        autoStartBreak: false,
        autoStartFocus: false,
        soundEnabled: false,
        chime: true,
        tick: false,
        uiSounds: true,
      },
      activePreset: 'classic',
      mode: 'focus',
      cycleIndex: 0, // completed focus sessions in current cycle (0..longInterval-1)
      selectedTaskId: 'seed-1',
      tasks: [
        {
          id: 'seed-1',
          title: 'Ringkas konsep inti & buat peta pikiran bab utama',
          tag: 'Teori',
          est: 2,
          donePomos: 0,
          completed: false,
        },
        {
          id: 'seed-2',
          title: 'Kerjakan latihan soal tanpa melihat catatan (Active Recall)',
          tag: 'Latihan',
          est: 2,
          donePomos: 0,
          completed: false,
        },
        {
          id: 'seed-3',
          title: 'Review kesalahan & catat poin penting di tab Recall',
          tag: 'Review',
          est: 1,
          donePomos: 0,
          completed: false,
        },
      ],
      recalls: [],
      stats: {
        // 'YYYY-MM-DD': { minutes: number, sessions: number }
        history: {},
      },
      promptIndex: 0,
      ambientSound: 'none',
      ambientVolume: 45,
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        settings: { ...def.settings, ...(parsed.settings || {}) },
        stats: {
          history: (parsed.stats && parsed.stats.history) || {},
        },
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : def.tasks,
        recalls: Array.isArray(parsed.recalls) ? parsed.recalls : [],
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     RUNTIME TIMER STATE
     ------------------------------------------------------------------------ */

  const timer = {
    isRunning: false,
    totalMs: state.settings[state.mode] * 60 * 1000,
    remainingMs: state.settings[state.mode] * 60 * 1000,
    endTimestamp: 0,
    lastDisplayedSec: -1,
    lastVisualTick: 0,
    rafId: null,
    intervalId: null,
  };

  let composerEst = 2;
  let composerTag = 'Teori';
  let currentDigits = ['2', '5', '0', '0'];

  /* ------------------------------------------------------------------------
     DOM REFERENCES
     ------------------------------------------------------------------------ */

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const dom = {
    html: document.documentElement,
    body: document.body,
    favicon: $('#dynamic-favicon'),
    modeSwitcher: $('.mode-switcher'),
    modeSlider: $('#mode-slider'),
    modeTabs: $$('.mode-tab'),
    presetChips: $$('.preset-chip'),
    themeSwatches: $$('.theme-swatch'),
    activeTaskLabel: $('#active-task-label'),
    dialTicks: $('#dial-ticks'),
    ringProgress: $('#ring-progress'),
    ringHeadGroup: $('#ring-head-group'),
    phaseBadge: $('#timer-phase-badge'),
    digitSlots: {
      m1: $('[data-slot="m1"]'),
      m2: $('[data-slot="m2"]'),
      s1: $('[data-slot="s1"]'),
      s2: $('[data-slot="s2"]'),
    },
    motto: $('#timer-motto'),
    cycleDots: $('#cycle-dots'),
    btnToggle: $('#btn-toggle'),
    toggleIcon: $('#toggle-icon'),
    toggleLabel: $('#toggle-label'),
    btnReset: $('#btn-reset'),
    btnSkip: $('#btn-skip'),
    btnAdd5: $('#btn-add-5'),
    btnZen: $('#btn-zen'),
    btnZenExit: $('#btn-zen-exit'),
    btnSettings: $('#btn-settings'),
    btnGuide: $('#btn-guide'),
    btnSoundDrawer: $('#btn-sound-drawer'),
    soundBackdrop: $('#sound-backdrop'),
    soundPopover: $('#sound-popover'),
    btnCloseSound: $('#btn-close-sound'),
    masterSoundRow: $('.master-sound-row'),
    toggleSoundMaster: $('#toggle-sound-master'),
    soundBody: $('#sound-body'),
    soundTiles: $$('.sound-tile'),
    ambientVolume: $('#ambient-volume'),
    ambientVolVal: $('#ambient-vol-val'),
    toggleChimeSound: $('#toggle-chime-sound'),
    toggleTick: $('#toggle-tick'),
    toggleUiSounds: $('#toggle-ui-sounds'),
    panelTabs: $$('.panel-tab'),
    panelIndicator: $('#panel-tab-indicator'),
    panelViews: $$('.panel-view'),
    taskCountBadge: $('#task-count-badge'),
    tasksEtaText: $('#tasks-eta-text'),
    btnClearDone: $('#btn-clear-done'),
    taskForm: $('#task-form'),
    taskInput: $('#task-input'),
    estDec: $('#est-dec'),
    estInc: $('#est-inc'),
    estVal: $('#est-val'),
    tagPills: $$('.tag-pill'),
    taskList: $('#task-list'),
    tasksEmpty: $('#tasks-empty'),
    recallPromptText: $('#recall-prompt-text'),
    btnShufflePrompt: $('#btn-shuffle-prompt'),
    recallTextarea: $('#recall-textarea'),
    recallCharCount: $('#recall-char-count'),
    btnSaveRecall: $('#btn-save-recall'),
    recallCountBadge: $('#recall-count-badge'),
    recallList: $('#recall-list'),
    statTodayMin: $('#stat-today-minutes'),
    statTodaySessions: $('#stat-today-sessions'),
    statStreak: $('#stat-streak'),
    statTotalHours: $('#stat-total-hours'),
    dailyGoalText: $('#daily-goal-text'),
    dailyGoalFill: $('#daily-goal-fill'),
    weeklyBarChart: $('#weekly-bar-chart'),
    chartWeeklyTotal: $('#chart-weekly-total'),
    settingsModal: $('#settings-modal'),
    guideModal: $('#guide-modal'),
    inputFocusMin: $('#input-focus-min'),
    inputShortMin: $('#input-short-min'),
    inputLongMin: $('#input-long-min'),
    inputLongInterval: $('#input-long-interval'),
    inputDailyGoal: $('#input-daily-goal'),
    toggleAutoBreak: $('#toggle-auto-break'),
    toggleAutoFocus: $('#toggle-auto-focus'),
    toggleSettingsSoundMaster: $('#toggle-settings-sound-master'),
    settingsChimeRow: $('#settings-chime-row'),
    toggleChime: $('#toggle-chime'),
    langBtns: $$('.lang-btn'),
    btnTestChime: $('#btn-test-chime'),
    btnSaveSettings: $('#btn-save-settings'),
    toastContainer: $('#toast-container'),
    celebrationCanvas: $('#celebration-canvas'),
  };

  /* ------------------------------------------------------------------------
     SVG DIAL TICKS GENERATION (60 precision watch-style ticks)
     ------------------------------------------------------------------------ */

  function buildDialTicks() {
    const ns = 'http://www.w3.org/2000/svg';
    const frag = document.createDocumentFragment();
    const cx = 180;
    const cy = 180;
    const outerR = 171;

    for (let i = 0; i < 60; i++) {
      const isMajor = i % 5 === 0;
      const innerR = isMajor ? 163 : 166.5;
      const angle = (i * 6 - 90) * (Math.PI / 180);
      const x1 = cx + innerR * Math.cos(angle);
      const y1 = cy + innerR * Math.sin(angle);
      const x2 = cx + outerR * Math.cos(angle);
      const y2 = cy + outerR * Math.sin(angle);

      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', x1.toFixed(2));
      line.setAttribute('y1', y1.toFixed(2));
      line.setAttribute('x2', x2.toFixed(2));
      line.setAttribute('y2', y2.toFixed(2));
      line.setAttribute('class', isMajor ? 'dial-tick major' : 'dial-tick');
      frag.appendChild(line);
    }

    dom.dialTicks.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     TRANSLATION / I18N
     ------------------------------------------------------------------------ */

  function t(key) {
    const dict = I18N[state.lang] || I18N.id;
    return dict[key] !== undefined ? dict[key] : key;
  }

  function applyLanguage() {
    dom.html.lang = state.lang;
    $$('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') el.textContent = val;
    });

    dom.langBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });

    dom.taskInput.placeholder =
      state.lang === 'id'
        ? 'Tulis materi atau target belajar...'
        : 'Add a study topic or focus objective...';

    dom.recallTextarea.placeholder =
      state.lang === 'id'
        ? 'Ringkasan poin penting yang baru saya pahami hari ini...'
        : 'Summarize the key concepts you just mastered without peeking...';

    const recallLen = dom.recallTextarea.value.length;
    dom.recallCharCount.textContent =
      state.lang === 'id' ? `${recallLen} karakter` : `${recallLen} chars`;

    updateToggleButton();
    updatePhaseAndMotto();
    updateActiveTaskBanner();
    updateRecallPrompt();
    renderTasks();
    renderRecalls();
    renderStats();
    requestAnimationFrame(positionModeSlider);
  }

  /* ------------------------------------------------------------------------
     THEME & MODE VISUAL SYNC
     ------------------------------------------------------------------------ */

  function applyTheme(themeName) {
    state.theme = themeName;
    dom.html.setAttribute('data-theme', themeName);
    dom.themeSwatches.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themePick === themeName);
    });
    saveState();
    updateFavicon();
  }

  function positionModeSlider() {
    const activeTab = dom.modeTabs.find((tab) => tab.dataset.mode === state.mode);
    if (!activeTab || !dom.modeSwitcher) return;
    const padLeft = parseFloat(getComputedStyle(dom.modeSwitcher).paddingLeft) || 5;
    const left = activeTab.offsetLeft - padLeft;
    const width = activeTab.offsetWidth;
    dom.modeSlider.style.width = `${width}px`;
    dom.modeSlider.style.transform = `translateX(${left}px)`;
  }

  function updateFavicon() {
    const accent = getComputedStyle(dom.html).getPropertyValue('--accent').trim() || '#df5442';
    const encodedAccent = encodeURIComponent(accent);
    const svg = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='28' fill='${encodedAccent}'/%3E%3Ccircle cx='32' cy='32' r='17' fill='none' stroke='%23FFFFFF' stroke-width='5' stroke-linecap='round' stroke-dasharray='80 120'/%3E%3C/svg%3E`;
    dom.favicon.setAttribute('href', svg);
  }

  /* ------------------------------------------------------------------------
     SMOOTH ROLLING DIGITS & CONTINUOUS RING RENDERER
     ------------------------------------------------------------------------ */

  function formatTimeParts(totalSeconds) {
    const safeSec = Math.max(0, totalSeconds);
    const mins = Math.floor(safeSec / 60);
    const secs = safeSec % 60;
    const mm = String(mins).padStart(2, '0');
    const ss = String(secs).padStart(2, '0');
    return [mm[0], mm[1], ss[0], ss[1], `${mm}:${ss}`];
  }

  function animateDigitSlot(slotEl, newChar, instant = false) {
    const currentEl = slotEl.querySelector('.digit-val:not(.is-leaving)');
    if (currentEl && currentEl.textContent === newChar) return;

    if (instant || !currentEl) {
      slotEl.innerHTML = `<span class="digit-val">${newChar}</span>`;
      return;
    }

    currentEl.classList.add('is-leaving');
    const nextEl = document.createElement('span');
    nextEl.className = 'digit-val is-entering';
    nextEl.textContent = newChar;
    slotEl.appendChild(nextEl);

    setTimeout(() => {
      if (currentEl.parentNode === slotEl) {
        currentEl.remove();
      }
      nextEl.classList.remove('is-entering');
    }, 330);
  }

  function renderDigits(totalSeconds, instant = false) {
    const [m1, m2, s1, s2, formatted] = formatTimeParts(totalSeconds);
    const next = [m1, m2, s1, s2];
    const keys = ['m1', 'm2', 's1', 's2'];

    keys.forEach((k, idx) => {
      if (instant || next[idx] !== currentDigits[idx]) {
        animateDigitSlot(dom.digitSlots[k], next[idx], instant);
      }
    });
    currentDigits = next;

    // Update browser tab title dynamically
    const modeLabel =
      state.mode === 'focus'
        ? t('modeFocus')
        : state.mode === 'shortBreak'
        ? t('modeShortBreak')
        : t('modeLongBreak');
    document.title = timer.isRunning
      ? `${formatted} · ${modeLabel} — Kanso`
      : `Kanso — Pomodoro Study Studio`;
  }

  function renderRingProgress(remainingMs, totalMs) {
    const ratio = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
    // Elapsed progress goes from 0 -> 1 so ring fills cleanly clockwise, OR empties gracefully.
    // Showing remaining ratio (starts full at 1.0, smoothly sweeps down, or fills up?
    // Actually filling up from 0% to 100% or sweeping remaining smoothly from 100% -> 0%:
    // Let's keep remaining arc luminous (starts full = 0 offset, sweeps clockwise smoothly to empty)
    // Wait: sweeping elapsed = 1 - ratio gives a super rewarding sense of progress toward completion!
    const progress = 1 - ratio;
    const offset = RING_CIRCUMFERENCE * (1 - progress);
    dom.ringProgress.style.strokeDashoffset = `${offset.toFixed(2)}`;

    const angleDeg = progress * 360;
    dom.ringHeadGroup.style.transform = `rotate(${angleDeg.toFixed(3)}deg)`;
  }

  /* ------------------------------------------------------------------------
     CORE TIMER ENGINE (HIGH-PRECISION 60-120FPS RAF)
     ------------------------------------------------------------------------ */

  function setMode(newMode, opts = {}) {
    const { autoStart = false, silent = false } = opts;
    pauseTimer(true);
    state.mode = newMode;
    dom.html.setAttribute('data-mode', newMode);

    dom.modeTabs.forEach((tab) => {
      const isMatch = tab.dataset.mode === newMode;
      tab.classList.toggle('active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
    positionModeSlider();

    timer.totalMs = state.settings[newMode] * 60 * 1000;
    timer.remainingMs = timer.totalMs;
    timer.lastDisplayedSec = Math.ceil(timer.remainingMs / 1000);

    renderDigits(timer.lastDisplayedSec, true);
    renderRingProgress(timer.remainingMs, timer.totalMs);
    updatePhaseAndMotto();
    renderCycleDots();
    updateToggleButton();
    updateFavicon();
    saveState();

    if (!silent) window.KansoAudio.playClick(580);
    if (autoStart) startTimer();
  }

  function updatePhaseAndMotto() {
    const mottos = I18N[state.lang].mottos[state.mode];
    const mottoIdx = (state.cycleIndex + (state.mode === 'focus' ? 0 : 1)) % mottos.length;
    dom.motto.textContent = mottos[mottoIdx];

    if (state.mode === 'focus') {
      const cur = (state.cycleIndex % state.settings.longInterval) + 1;
      dom.phaseBadge.textContent = I18N[state.lang].sessionOf(cur, state.settings.longInterval);
    } else if (state.mode === 'shortBreak') {
      dom.phaseBadge.textContent = t('shortBreakBadge');
    } else {
      dom.phaseBadge.textContent = t('longBreakBadge');
    }
  }

  function renderCycleDots() {
    const total = state.settings.longInterval;
    const completed = state.cycleIndex % total;
    dom.cycleDots.innerHTML = '';

    for (let i = 0; i < total; i++) {
      const dot = document.createElement('span');
      dot.className = 'cycle-dot';
      if (i < completed) {
        dot.classList.add('done');
      } else if (i === completed && state.mode === 'focus') {
        dot.classList.add('current');
      }
      dom.cycleDots.appendChild(dot);
    }
  }

  function updateToggleButton() {
    const isBreak = state.mode !== 'focus';
    if (timer.isRunning) {
      dom.toggleLabel.textContent = t('pause');
      dom.toggleIcon.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4.2" height="16" rx="1.6"></rect>
          <rect x="13.8" y="4" width="4.2" height="16" rx="1.6"></rect>
        </svg>`;
    } else {
      const isPartial = timer.remainingMs < timer.totalMs - 900 && timer.remainingMs > 0;
      dom.toggleLabel.textContent = isPartial
        ? t('resume')
        : isBreak
        ? t('startBreak')
        : t('start');
      dom.toggleIcon.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.2-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z"></path>
        </svg>`;
    }
  }

  function syncTimerStep(forceVisual = false) {
    if (!timer.isRunning) return;

    const now = Date.now();
    const remaining = Math.max(0, timer.endTimestamp - now);
    timer.remainingMs = remaining;

    if (!document.hidden && (forceVisual || now - timer.lastVisualTick >= 100)) {
      timer.lastVisualTick = now;
      renderRingProgress(remaining, timer.totalMs);
    }

    const displaySec = Math.ceil(remaining / 1000);
    if (displaySec !== timer.lastDisplayedSec) {
      timer.lastDisplayedSec = displaySec;
      renderDigits(displaySec, document.hidden);
      if (state.settings.soundEnabled && state.settings.tick && displaySec > 0) {
        window.KansoAudio.playTick();
      }
    }

    if (remaining <= 0) {
      handleSessionComplete();
    }
  }

  function tickLoop() {
    if (!timer.isRunning) return;
    syncTimerStep(false);
    if (timer.isRunning && !document.hidden) {
      timer.rafId = requestAnimationFrame(tickLoop);
    } else {
      timer.rafId = null;
    }
  }

  function startTimer() {
    if (timer.isRunning) return;
    if (timer.remainingMs <= 0) {
      timer.remainingMs = timer.totalMs;
    }
    timer.isRunning = true;
    timer.endTimestamp = Date.now() + timer.remainingMs;
    timer.lastVisualTick = 0;
    dom.body.classList.add('is-running');
    window.KansoAudio.playClick(640);
    updateToggleButton();
    if (!document.hidden) {
      timer.rafId = requestAnimationFrame(tickLoop);
    }
    if (!timer.intervalId) {
      timer.intervalId = setInterval(() => syncTimerStep(false), 500);
    }
  }

  function pauseTimer(silent = false) {
    if (!timer.isRunning) return;
    timer.isRunning = false;
    if (timer.rafId) {
      cancelAnimationFrame(timer.rafId);
      timer.rafId = null;
    }
    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }
    timer.remainingMs = Math.max(0, timer.endTimestamp - Date.now());
    dom.body.classList.remove('is-running');
    if (!silent) window.KansoAudio.playClick(420);
    updateToggleButton();
    renderDigits(Math.ceil(timer.remainingMs / 1000), true);
    renderRingProgress(timer.remainingMs, timer.totalMs);
  }

  function toggleTimer() {
    if (timer.isRunning) pauseTimer();
    else startTimer();
  }

  function resetTimer() {
    pauseTimer(true);
    timer.totalMs = state.settings[state.mode] * 60 * 1000;
    timer.remainingMs = timer.totalMs;
    timer.lastDisplayedSec = Math.ceil(timer.remainingMs / 1000);
    renderDigits(timer.lastDisplayedSec, false);
    renderRingProgress(timer.remainingMs, timer.totalMs);
    updateToggleButton();
    window.KansoAudio.playClick(380);
  }

  function addFiveMinutes() {
    const delta = 5 * 60 * 1000;
    timer.totalMs += delta;
    timer.remainingMs += delta;
    if (timer.isRunning) {
      timer.endTimestamp += delta;
    }
    const sec = Math.ceil(timer.remainingMs / 1000);
    timer.lastDisplayedSec = sec;
    renderDigits(sec, false);
    renderRingProgress(timer.remainingMs, timer.totalMs);
    window.KansoAudio.playClick(700);
    showToast(t('toastAdded5'));
  }

  function recordCompletedFocusSession() {
    const today = getTodayKey();
    if (!state.stats.history[today]) {
      state.stats.history[today] = { minutes: 0, sessions: 0 };
    }
    const mins = Math.round(timer.totalMs / 60000);
    state.stats.history[today].minutes += mins;
    state.stats.history[today].sessions += 1;

    // Increment active task pomodoro counter
    if (state.selectedTaskId) {
      const task = state.tasks.find((item) => item.id === state.selectedTaskId);
      if (task && !task.completed) {
        task.donePomos += 1;
      }
    }

    state.cycleIndex += 1;
    saveState();
    renderTasks();
    renderStats();
  }

  function handleSessionComplete(skipped = false) {
    pauseTimer(true);

    if (!skipped && state.settings.chime) {
      window.KansoAudio.playChime();
    }

    if (state.mode === 'focus') {
      if (!skipped) {
        recordCompletedFocusSession();
        launchCelebration();
        showToast(t('toastFocusDone'));
      } else {
        state.cycleIndex += 1;
        saveState();
      }

      const isLongBreakNext = state.cycleIndex > 0 && state.cycleIndex % state.settings.longInterval === 0;
      const nextMode = isLongBreakNext ? 'longBreak' : 'shortBreak';
      setMode(nextMode, { autoStart: !skipped && state.settings.autoStartBreak, silent: true });
    } else {
      if (!skipped) {
        showToast(t('toastBreakDone'));
      }
      setMode('focus', { autoStart: !skipped && state.settings.autoStartFocus, silent: true });
    }
  }

  /* ------------------------------------------------------------------------
     PRESETS
     ------------------------------------------------------------------------ */

  function applyPreset(presetKey) {
    const preset = PRESETS[presetKey];
    if (!preset) return;
    state.activePreset = presetKey;
    state.settings.focus = preset.focus;
    state.settings.shortBreak = preset.shortBreak;
    state.settings.longBreak = preset.longBreak;

    syncPresetChips();
    setMode(state.mode, { silent: true });
    window.KansoAudio.playClick(620);
    showToast(I18N[state.lang].toastPreset(`${preset.focus}/${preset.shortBreak}`));
  }

  function syncPresetChips() {
    dom.presetChips.forEach((chip) => {
      const key = chip.dataset.preset;
      const p = PRESETS[key];
      const matches =
        p &&
        state.settings.focus === p.focus &&
        state.settings.shortBreak === p.shortBreak;
      chip.classList.toggle('active', matches);
    });
  }

  /* ------------------------------------------------------------------------
     STUDY TASKS
     ------------------------------------------------------------------------ */

  function updateActiveTaskBanner() {
    const active = state.tasks.find((item) => item.id === state.selectedTaskId && !item.completed);
    if (active) {
      dom.activeTaskLabel.textContent = `${active.title} (${active.donePomos}/${active.est})`;
    } else {
      const firstOpen = state.tasks.find((item) => !item.completed);
      if (firstOpen) {
        state.selectedTaskId = firstOpen.id;
        dom.activeTaskLabel.textContent = `${firstOpen.title} (${firstOpen.donePomos}/${firstOpen.est})`;
      } else {
        dom.activeTaskLabel.textContent = t('noActiveTask');
      }
    }
  }

  function renderTasks() {
    const list = dom.taskList;
    list.innerHTML = '';

    const openTasks = state.tasks.filter((item) => !item.completed);
    dom.taskCountBadge.textContent = String(openTasks.length);

    const remainingSessions = openTasks.reduce(
      (sum, item) => sum + Math.max(1, item.est - item.donePomos),
      0
    );
    const estMinutes = remainingSessions * state.settings.focus;
    dom.tasksEtaText.textContent = I18N[state.lang].etaSummary(remainingSessions, estMinutes);

    dom.tasksEmpty.hidden = state.tasks.length > 0;

    state.tasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item';
      if (task.id === state.selectedTaskId && !task.completed) li.classList.add('is-selected');
      if (task.completed) li.classList.add('is-done');
      li.dataset.id = task.id;

      li.innerHTML = `
        <button type="button" class="task-check" aria-label="Tandai selesai">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </button>
        <div class="task-body">
          <div class="task-title"></div>
          <div class="task-meta">
            <span class="task-tag"></span>
            <span class="task-pomo-count">${task.donePomos} / ${task.est} 🍅</span>
          </div>
        </div>
        <button type="button" class="task-del" aria-label="Hapus target">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      `;

      li.querySelector('.task-title').textContent = task.title;
      li.querySelector('.task-tag').textContent = task.tag;

      // Select task on click
      li.addEventListener('click', (e) => {
        if (e.target.closest('.task-check') || e.target.closest('.task-del')) return;
        if (task.completed) return;
        state.selectedTaskId = task.id;
        saveState();
        renderTasks();
        updateActiveTaskBanner();
        window.KansoAudio.playClick(540);
      });

      // Toggle complete
      li.querySelector('.task-check').addEventListener('click', () => {
        task.completed = !task.completed;
        if (task.completed) {
          window.KansoAudio.playClick(760);
          launchCelebration(24);
        } else {
          window.KansoAudio.playClick(460);
        }
        saveState();
        renderTasks();
        updateActiveTaskBanner();
      });

      // Delete task
      li.querySelector('.task-del').addEventListener('click', () => {
        state.tasks = state.tasks.filter((item) => item.id !== task.id);
        if (state.selectedTaskId === task.id) state.selectedTaskId = null;
        saveState();
        renderTasks();
        updateActiveTaskBanner();
      });

      list.appendChild(li);
    });

    updateActiveTaskBanner();
  }

  /* ------------------------------------------------------------------------
     ACTIVE RECALL NOTES
     ------------------------------------------------------------------------ */

  function updateRecallPrompt() {
    const prompts = I18N[state.lang].recallPrompts;
    dom.recallPromptText.textContent = prompts[state.promptIndex % prompts.length];
  }

  function renderRecalls() {
    dom.recallCountBadge.textContent = String(state.recalls.length);
    dom.recallList.innerHTML = '';

    if (state.recalls.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = `<p class="empty-desc">${
        state.lang === 'id'
          ? 'Belum ada catatan recall. Tulis inti materi setelah sesi fokus untuk memperkuat memori!'
          : 'No recall notes yet. Write a 2-sentence summary after your session to boost retention!'
      }</p>`;
      dom.recallList.appendChild(empty);
      return;
    }

    state.recalls.forEach((entry) => {
      const card = document.createElement('article');
      card.className = 'recall-item';
      card.innerHTML = `
        <div class="recall-item-top">
          <span class="recall-item-task"></span>
          <span>${entry.time}</span>
        </div>
        <div class="recall-item-text"></div>
      `;
      card.querySelector('.recall-item-task').textContent = entry.task;
      card.querySelector('.recall-item-text').textContent = entry.text;
      dom.recallList.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     ANALYTICS & 7-DAY BAR CHART
     ------------------------------------------------------------------------ */

  function computeStreak() {
    const history = state.stats.history;
    let streak = 0;
    const cursor = new Date();

    // Check today; if 0 today, allow checking from yesterday
    const todayRec = history[getTodayKey()];
    if (!todayRec || todayRec.sessions === 0) {
      cursor.setDate(cursor.getDate() - 1);
    }

    for (let i = 0; i < 365; i++) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${d}`;
      if (history[key] && history[key].sessions > 0) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  function renderStats() {
    const history = state.stats.history;
    const todayKey = getTodayKey();
    const today = history[todayKey] || { minutes: 0, sessions: 0 };

    let totalMinutes = 0;
    Object.values(history).forEach((entry) => {
      totalMinutes += entry.minutes || 0;
    });

    dom.statTodayMin.textContent = String(today.minutes);
    dom.statTodaySessions.textContent = String(today.sessions);
    dom.statStreak.textContent = String(computeStreak());
    dom.statTotalHours.textContent = (totalMinutes / 60).toFixed(1);

    // Daily goal bar
    const goal = Math.max(1, state.settings.dailyGoal);
    const pct = Math.min(100, Math.round((today.sessions / goal) * 100));
    const unitWord = state.lang === 'id' ? 'sesi' : 'sessions';
    dom.dailyGoalText.textContent = `${today.sessions} / ${goal} ${unitWord}`;
    dom.dailyGoalFill.style.width = `${pct}%`;

    // 7-day bar chart
    const days = [];
    let weeklyTotal = 0;
    let maxMins = 25;
    const dayNames = I18N[state.lang].daysShort;

    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const mins = (history[key] && history[key].minutes) || 0;
      weeklyTotal += mins;
      if (mins > maxMins) maxMins = mins;
      days.push({
        label: dayNames[d.getDay()],
        mins,
        isToday: offset === 0,
      });
    }

    dom.chartWeeklyTotal.textContent = `${weeklyTotal} ${t('minShort')}`;
    dom.weeklyBarChart.innerHTML = '';

    days.forEach((day) => {
      const col = document.createElement('div');
      col.className = `bar-col${day.isToday ? ' is-today' : ''}`;
      const heightPct = day.mins === 0 ? 4 : Math.max(10, Math.round((day.mins / maxMins) * 100));
      col.innerHTML = `
        <span class="bar-tooltip">${day.mins}m</span>
        <div class="bar-track">
          <div class="bar-fill" style="height: ${heightPct}%"></div>
        </div>
        <span class="bar-day">${day.label}</span>
      `;
      dom.weeklyBarChart.appendChild(col);
    });
  }

  /* ------------------------------------------------------------------------
     CELEBRATION MICRO-PARTICLES (TASTEFUL CANVAS BURST)
     ------------------------------------------------------------------------ */

  let particles = [];
  let particleRaf = null;

  function launchCelebration(count = 36) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const canvas = dom.celebrationCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const safeCount = window.innerWidth <= 600 ? Math.min(count, 20) : Math.min(count, 36);
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const style = getComputedStyle(dom.html);
    const colors = [
      style.getPropertyValue('--accent').trim() || '#df5442',
      style.getPropertyValue('--accent-start').trim() || '#e86b54',
      '#f5b971',
      '#78c2ad',
      '#8ea8e6',
    ];

    const originX = window.innerWidth <= 980 ? canvas.width * 0.5 : canvas.width * 0.42;
    const originY = canvas.height * 0.42;

    for (let i = 0; i < safeCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.2 + Math.random() * 6.0;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        size: 3 + Math.random() * 4.2,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.012,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.16,
      });
    }

    if (!particleRaf) animateParticles();
  }

  function animateParticles() {
    const canvas = dom.celebrationCanvas;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter((p) => p.alpha > 0.02);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.985;
      p.alpha -= p.decay;
      p.rot += p.vRot;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65, 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      }
      ctx.restore();
    });

    if (particles.length > 0) {
      particleRaf = requestAnimationFrame(animateParticles);
    } else {
      canvas.width = 0;
      canvas.height = 0;
      particleRaf = null;
    }
  }

  /* ------------------------------------------------------------------------
     TOASTS, MODALS & SOUND POPOVER
     ------------------------------------------------------------------------ */

  function showToast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast-dot"></span><span></span>`;
    el.querySelector('span:last-child').textContent = message;
    dom.toastContainer.appendChild(el);

    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 280);
    }, 3200);
  }

  function openModal(modalEl) {
    closeSoundPopover();
    modalEl.hidden = false;
  }

  function closeModal(modalEl) {
    modalEl.hidden = true;
  }

  function toggleSoundPopover() {
    const willOpen = dom.soundPopover.hidden;
    dom.soundPopover.hidden = !willOpen;
    dom.soundBackdrop.hidden = !willOpen;
    dom.btnSoundDrawer.classList.toggle('is-active', willOpen);
    dom.btnSoundDrawer.setAttribute('aria-expanded', String(willOpen));
  }

  function closeSoundPopover() {
    dom.soundPopover.hidden = true;
    dom.soundBackdrop.hidden = true;
    dom.btnSoundDrawer.classList.remove('is-active');
    dom.btnSoundDrawer.setAttribute('aria-expanded', 'false');
  }

  function syncSoundControlsUI() {
    const enabled = Boolean(state.settings.soundEnabled);

    dom.toggleSoundMaster.checked = enabled;
    dom.toggleSettingsSoundMaster.checked = enabled;
    dom.masterSoundRow.classList.toggle('is-on', enabled);

    dom.soundBody.classList.toggle('is-disabled', !enabled);
    dom.soundBody.setAttribute('aria-disabled', String(!enabled));
    dom.soundTiles.forEach((tile) => {
      tile.disabled = !enabled;
      tile.classList.toggle('active', tile.dataset.sound === state.ambientSound);
    });
    dom.ambientVolume.disabled = !enabled;
    dom.toggleChimeSound.disabled = !enabled;
    dom.toggleTick.disabled = !enabled;
    dom.toggleUiSounds.disabled = !enabled;

    dom.toggleChimeSound.checked = Boolean(state.settings.chime);
    dom.toggleChime.checked = Boolean(state.settings.chime);
    dom.toggleChime.disabled = !enabled;
    dom.settingsChimeRow.classList.toggle('is-disabled', !enabled);
    dom.btnTestChime.classList.toggle('is-muted', !enabled);

    dom.toggleTick.checked = Boolean(state.settings.tick);
    dom.toggleUiSounds.checked = Boolean(state.settings.uiSounds);

    dom.btnSoundDrawer.classList.toggle('sound-enabled', enabled);
    dom.btnSoundDrawer.classList.toggle(
      'sound-playing',
      enabled && state.ambientSound !== 'none'
    );

    window.KansoAudio.setUiSounds(state.settings.uiSounds);
    window.KansoAudio.setVolume(state.ambientVolume / 100);
    window.KansoAudio.setEnabled(enabled);
  }

  function setMasterSoundEnabled(on, notify = true) {
    const next = Boolean(on);
    state.settings.soundEnabled = next;
    syncSoundControlsUI();
    saveState();
    if (next) {
      window.KansoAudio.playClick(620);
      if (notify) showToast(t('toastSoundOn'));
    } else if (notify) {
      showToast(t('toastSoundOff'));
    }
  }

  function toggleZenMode() {
    const active = dom.body.classList.toggle('zen-mode');
    dom.btnZen.classList.toggle('is-active', active);
    closeSoundPopover();
    window.KansoAudio.playClick(active ? 660 : 480);
    setTimeout(positionModeSlider, 220);
  }

  /* ------------------------------------------------------------------------
     COMPANION PANEL TABS
     ------------------------------------------------------------------------ */

  function switchCompanionPanel(panelName) {
    const indexMap = { tasks: 0, notes: 1, stats: 2 };
    const idx = indexMap[panelName] ?? 0;

    dom.panelIndicator.style.transform = `translateX(${idx * 100}%)`;
    dom.panelTabs.forEach((tab) => {
      const match = tab.dataset.panel === panelName;
      tab.classList.toggle('active', match);
      tab.setAttribute('aria-selected', String(match));
    });

    dom.panelViews.forEach((view) => {
      view.classList.toggle('active', view.id === `panel-${panelName}`);
    });

    if (panelName === 'stats') renderStats();
  }

  /* ------------------------------------------------------------------------
     SETTINGS SYNC
     ------------------------------------------------------------------------ */

  function populateSettingsModal() {
    dom.inputFocusMin.value = state.settings.focus;
    dom.inputShortMin.value = state.settings.shortBreak;
    dom.inputLongMin.value = state.settings.longBreak;
    dom.inputLongInterval.value = state.settings.longInterval;
    dom.inputDailyGoal.value = state.settings.dailyGoal;
    dom.toggleAutoBreak.checked = state.settings.autoStartBreak;
    dom.toggleAutoFocus.checked = state.settings.autoStartFocus;
    syncSoundControlsUI();
  }

  function saveSettingsFromModal() {
    const clamp = (val, min, max, fallback) => {
      const n = parseInt(val, 10);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
    };

    const prevModeDuration = state.settings[state.mode];
    state.settings.focus = clamp(dom.inputFocusMin.value, 1, 120, 25);
    state.settings.shortBreak = clamp(dom.inputShortMin.value, 1, 45, 5);
    state.settings.longBreak = clamp(dom.inputLongMin.value, 1, 60, 15);
    state.settings.longInterval = clamp(dom.inputLongInterval.value, 2, 8, 4);
    state.settings.dailyGoal = clamp(dom.inputDailyGoal.value, 1, 20, 6);
    state.settings.autoStartBreak = dom.toggleAutoBreak.checked;
    state.settings.autoStartFocus = dom.toggleAutoFocus.checked;
    state.settings.chime = dom.toggleChime.checked;

    syncSoundControlsUI();
    syncPresetChips();
    renderCycleDots();
    renderStats();
    renderTasks();

    if (!timer.isRunning && prevModeDuration !== state.settings[state.mode]) {
      setMode(state.mode, { silent: true });
    } else {
      saveState();
    }

    closeModal(dom.settingsModal);
    showToast(t('toastSettingsSaved'));
  }

  /* ------------------------------------------------------------------------
     EVENT LISTENERS & SHORTCUTS
     ------------------------------------------------------------------------ */

  function bindEvents() {
    // Mode switcher
    dom.modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        if (tab.dataset.mode === state.mode) return;
        setMode(tab.dataset.mode);
      });
    });

    // Presets
    dom.presetChips.forEach((chip) => {
      chip.addEventListener('click', () => applyPreset(chip.dataset.preset));
    });

    // Themes
    dom.themeSwatches.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.themePick);
        window.KansoAudio.playClick(600);
      });
    });

    // Timer controls
    dom.btnToggle.addEventListener('click', toggleTimer);
    dom.btnReset.addEventListener('click', resetTimer);
    dom.btnSkip.addEventListener('click', () => handleSessionComplete(true));
    dom.btnAdd5.addEventListener('click', addFiveMinutes);

    // Zen mode
    dom.btnZen.addEventListener('click', toggleZenMode);
    dom.btnZenExit.addEventListener('click', toggleZenMode);

    // Sound popover & dedicated master sound switch
    dom.btnSoundDrawer.addEventListener('click', toggleSoundPopover);
    dom.btnCloseSound.addEventListener('click', closeSoundPopover);
    dom.soundBackdrop.addEventListener('click', closeSoundPopover);

    dom.toggleSoundMaster.addEventListener('change', (e) => {
      setMasterSoundEnabled(e.target.checked, true);
    });

    dom.toggleSettingsSoundMaster.addEventListener('change', (e) => {
      setMasterSoundEnabled(e.target.checked, true);
    });

    dom.soundTiles.forEach((tile) => {
      tile.addEventListener('click', () => {
        if (!state.settings.soundEnabled) return;
        const sound = tile.dataset.sound;
        state.ambientSound = sound;
        dom.soundTiles.forEach((tEl) => tEl.classList.toggle('active', tEl === tile));
        dom.btnSoundDrawer.classList.toggle('sound-playing', sound !== 'none');
        window.KansoAudio.setVolume(state.ambientVolume / 100);
        window.KansoAudio.setAmbient(sound);
        saveState();
      });
    });

    dom.ambientVolume.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      state.ambientVolume = val;
      dom.ambientVolVal.textContent = `${val}%`;
      window.KansoAudio.setVolume(val / 100);
      saveState();
    });

    dom.toggleChimeSound.addEventListener('change', (e) => {
      state.settings.chime = e.target.checked;
      dom.toggleChime.checked = state.settings.chime;
      saveState();
    });

    dom.toggleTick.addEventListener('change', (e) => {
      state.settings.tick = e.target.checked;
      saveState();
    });

    dom.toggleUiSounds.addEventListener('change', (e) => {
      state.settings.uiSounds = e.target.checked;
      window.KansoAudio.setUiSounds(state.settings.uiSounds);
      saveState();
      if (state.settings.uiSounds) window.KansoAudio.playClick(580);
    });

    // Companion panel tabs
    dom.panelTabs.forEach((tab) => {
      tab.addEventListener('click', () => switchCompanionPanel(tab.dataset.panel));
    });

    // Task Composer
    dom.estDec.addEventListener('click', () => {
      composerEst = Math.max(1, composerEst - 1);
      dom.estVal.textContent = String(composerEst);
    });
    dom.estInc.addEventListener('click', () => {
      composerEst = Math.min(12, composerEst + 1);
      dom.estVal.textContent = String(composerEst);
    });
    dom.tagPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        composerTag = pill.dataset.tag;
        dom.tagPills.forEach((p) => p.classList.toggle('active', p === pill));
      });
    });

    dom.taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = dom.taskInput.value.trim();
      if (!title) return;
      const newTask = {
        id: `task-${Date.now()}`,
        title,
        tag: composerTag,
        est: composerEst,
        donePomos: 0,
        completed: false,
      };
      state.tasks.unshift(newTask);
      state.selectedTaskId = newTask.id;
      dom.taskInput.value = '';
      saveState();
      renderTasks();
      window.KansoAudio.playClick(640);
    });

    dom.btnClearDone.addEventListener('click', () => {
      const before = state.tasks.length;
      state.tasks = state.tasks.filter((item) => !item.completed);
      if (state.tasks.length !== before) {
        saveState();
        renderTasks();
        window.KansoAudio.playClick(450);
      }
    });

    // Active Recall Notes
    dom.btnShufflePrompt.addEventListener('click', () => {
      state.promptIndex = (state.promptIndex + 1) % I18N[state.lang].recallPrompts.length;
      updateRecallPrompt();
      saveState();
    });

    dom.recallTextarea.addEventListener('input', () => {
      const len = dom.recallTextarea.value.length;
      dom.recallCharCount.textContent =
        state.lang === 'id' ? `${len} karakter` : `${len} chars`;
    });

    dom.btnSaveRecall.addEventListener('click', () => {
      const text = dom.recallTextarea.value.trim();
      if (!text) return;
      const activeTask = state.tasks.find((item) => item.id === state.selectedTaskId);
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      state.recalls.unshift({
        id: `rec-${Date.now()}`,
        task: activeTask ? activeTask.title : t('modeFocus'),
        text,
        time: timeStr,
      });
      dom.recallTextarea.value = '';
      dom.recallCharCount.textContent = state.lang === 'id' ? '0 karakter' : '0 chars';
      saveState();
      renderRecalls();
      window.KansoAudio.playClick(680);
      showToast(t('toastNoteSaved'));
    });

    // Modals
    dom.btnSettings.addEventListener('click', () => {
      populateSettingsModal();
      openModal(dom.settingsModal);
    });
    dom.btnGuide.addEventListener('click', () => openModal(dom.guideModal));

    $$('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.getAttribute('data-close-modal'));
        if (target) closeModal(target);
      });
    });

    [dom.settingsModal, dom.guideModal].forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal(overlay);
      });
    });

    dom.langBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        saveState();
        applyLanguage();
      });
    });

    dom.btnTestChime.addEventListener('click', () => {
      if (!state.settings.soundEnabled) {
        showToast(t('toastSoundRequired'));
        return;
      }
      window.KansoAudio.playChime();
    });

    dom.btnSaveSettings.addEventListener('click', saveSettingsFromModal);

    // Resume visual sync smoothly when returning to the tab
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && timer.isRunning) {
        syncTimerStep(true);
        if (!timer.rafId) {
          timer.rafId = requestAnimationFrame(tickLoop);
        }
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

      if (e.key === 'Escape') {
        closeModal(dom.settingsModal);
        closeModal(dom.guideModal);
        closeSoundPopover();
        if (dom.body.classList.contains('zen-mode')) toggleZenMode();
        return;
      }

      if (isTyping || !dom.settingsModal.hidden || !dom.guideModal.hidden) return;

      if (e.code === 'Space') {
        e.preventDefault();
        toggleTimer();
      } else if (e.key === 'r' || e.key === 'R') {
        resetTimer();
      } else if (e.key === '1') {
        setMode('focus');
      } else if (e.key === '2') {
        setMode('shortBreak');
      } else if (e.key === '3') {
        setMode('longBreak');
      } else if (e.key === 'z' || e.key === 'Z') {
        toggleZenMode();
      } else if (e.key === 'm' || e.key === 'M') {
        toggleSoundPopover();
      }
    });

    window.addEventListener('resize', () => {
      positionModeSlider();
    });
  }

  /* ------------------------------------------------------------------------
     INITIALIZE STUDIO
     ------------------------------------------------------------------------ */

  function init() {
    buildDialTicks();
    applyTheme(state.theme);

    // Sound always starts off until explicitly turned on via the dedicated Sound menu
    state.settings.soundEnabled = false;
    state.ambientSound = 'none';
    dom.ambientVolume.value = String(state.ambientVolume);
    dom.ambientVolVal.textContent = `${state.ambientVolume}%`;
    syncSoundControlsUI();

    syncPresetChips();
    setMode(state.mode, { silent: true });
    applyLanguage();
    renderRecalls();
    renderStats();
    bindEvents();

    // Ensure segmented slider aligns after fonts load
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => positionModeSlider());
    }
    requestAnimationFrame(positionModeSlider);
  }

  init();
})();
